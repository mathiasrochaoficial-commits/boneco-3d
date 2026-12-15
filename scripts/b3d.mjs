#!/usr/bin/env node
// boneco-3d: um comando para tudo. Roda em Windows, Mac e Linux só com Node 20+ e Chrome (ou Edge).
//   checar | instalar | novo <pasta> [--demo] [--longo]
// dentro da pasta do vídeo:
//   tempo            tempos estimados pelo roteiro (para montar cenas antes de ter a voz)
//   falas            texto da narração pronto para colar no TTS -> saida/falas.txt
//   voz [arquivos]   tempo real de cada palavra, a partir da narração em voz/ (ou dos arquivos dados)
//   conferir         abre todas as cenas e mostra erros de código, de cue e de ordem
//   fotos [cenas | primeiros N | A-B [passo] | t1 t2 ...] [--grande]   folhas de quadros para olhar
//   som              mistura voz + efeitos + música -> saida/som.wav
//   render [--paginas N] [--de A --ate B]   vídeo final -> saida/<nome>.mp4 (continua de onde parou)
//   legenda          saida/legenda.srt
import { spawn, spawnSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { createHash } from 'node:crypto';
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
import { SR, efeito } from './sons.mjs';

const SKILL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const BASE = process.env.BONECO3D_BASE || path.join(os.homedir(), '.boneco3d');
const req = createRequire(path.join(BASE, 'x.cjs')), NM = path.join(BASE, 'node_modules');
const [cmd, ...args] = process.argv.slice(2), tem = (f) => args.includes(f), val = (f, d) => { const i = args.indexOf(f); return i < 0 ? d : args[i + 1]; };
const morre = (m) => { console.error('ERRO: ' + m); process.exit(1); };
const le = (f) => JSON.parse(fs.readFileSync(f, 'utf8').replace(/^\uFEFF/, '')), grava = (f, o) => fs.writeFileSync(f, JSON.stringify(o, null, 1));
const DEPS = { three: '0.187.0', esbuild: '0.28.2', 'puppeteer-core': '26.2.0', 'sherpa-onnx-node': '2.0.4', '@ffmpeg-installer/ffmpeg': '1.1.0', '@fontsource/archivo-black': '5.3.1' };
const MODELO = path.join(BASE, 'fala'), NOME = 'sherpa-onnx-nemo-parakeet-tdt-0.6b-v3-int8', URLM = `https://github.com/k2-fsa/sherpa-onnx/releases/download/asr-models/${NOME}.tar.bz2`;

const chrome = () => {
  const c = [process.env.CHROME, ...(process.platform === 'win32'
    ? ['PROGRAMFILES', 'PROGRAMFILES(X86)', 'LOCALAPPDATA'].filter((k) => process.env[k]).flatMap((k) => ['Google\\Chrome\\Application\\chrome.exe', 'Microsoft\\Edge\\Application\\msedge.exe'].map((p) => path.join(process.env[k], p)))
    : process.platform === 'darwin' ? ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge']
      : ['/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/usr/bin/microsoft-edge'])];
  return c.find((p) => p && fs.existsSync(p));
};
const ffmpeg = () => { if (process.env.FFMPEG) return process.env.FFMPEG; if (!spawnSync('ffmpeg', ['-version']).error) return 'ffmpeg'; try { return req('@ffmpeg-installer/ffmpeg').path; } catch { return null; } };
const ff = (a, o = {}) => { const r = spawnSync(ffmpeg(), ['-hide_banner', '-nostdin', ...a], { maxBuffer: 2 ** 31 - 1, ...o }); if (r.status !== 0) throw new Error('ffmpeg: ' + String(r.stderr || r.error).split('\n').slice(-6).join('\n')); return r; };

function checar() {
  const d = Object.keys(DEPS).filter((k) => !fs.existsSync(path.join(NM, k))), L = [
    [+process.versions.node.split('.')[0] >= 20, 'Node ' + process.versions.node, 'Node 20 ou mais novo (nodejs.org)'], [chrome(), 'navegador: ' + chrome(), 'Google Chrome ou Edge'],
    [!d.length, 'bibliotecas', 'bibliotecas: ' + d.join(', ')], [ffmpeg(), 'ffmpeg', 'ffmpeg (vem com "instalar")'], [fs.existsSync(path.join(MODELO, 'encoder.int8.onnx')), 'modelo que acha o tempo das palavras', 'modelo que acha o tempo das palavras (490 MB)']];
  L.forEach(([ok, a, b]) => console.log(ok ? '  OK     ' + a : '  FALTA  ' + b)); const falta = L.filter((l) => !l[0]).length; console.log(falta ? 'Rode: instalar' : 'Tudo pronto.'); return !falta;
}
async function instalar() {
  fs.mkdirSync(BASE, { recursive: true }); grava(path.join(BASE, 'package.json'), { name: 'boneco3d-deps', private: true, dependencies: DEPS });
  console.log('instalando bibliotecas...'); const r = spawnSync('npm install --no-fund --no-audit --loglevel=error', { cwd: BASE, stdio: 'inherit', shell: true }); if (r.status) morre('npm install falhou');
  if (!fs.existsSync(path.join(MODELO, 'encoder.int8.onnx'))) {
    console.log('baixando o modelo de fala (490 MB, só na primeira vez)...'); const z = path.join(BASE, 'fala.tar.bz2');
    const c = spawnSync('curl', ['-sSfL', '-o', z, URLM], { stdio: 'inherit' }), t = c.status === 0 && spawnSync('tar', ['-xjf', 'fala.tar.bz2'], { cwd: BASE, stdio: 'inherit' });
    if (t && t.status === 0) { fs.rmSync(MODELO, { recursive: true, force: true }); fs.renameSync(path.join(BASE, NOME), MODELO); fs.rmSync(z, { force: true }); }
    else console.log(`não deu. Baixe ${URLM}, descompacte (7-Zip serve) e deixe os arquivos em ${MODELO}. Sem isso só o comando "voz" não funciona.`);
  }
  checar();
}
function novo() {
  const d = path.resolve(args.find((a) => !a.startsWith('--')) || morre('diga o nome da pasta: novo 001-meu-video')); if (fs.existsSync(d)) morre(d + ' já existe');
  for (const s of ['voz', 'musica', 'imagens', 'saida']) fs.mkdirSync(path.join(d, s), { recursive: true });
  fs.cpSync(path.join(SKILL, 'modelo'), d, { recursive: true }); if (tem('--demo')) fs.cpSync(path.join(SKILL, 'demo'), d, { recursive: true });
  const p = le(path.join(d, 'project.json')); p.nome = path.basename(d); if (tem('--longo')) { p.formato = 'longo'; p.legenda.altura = .85; } grava(path.join(d, 'project.json'), p);
  process.chdir(d); tempo(); console.log('pasta criada: ' + d);
}

// ---------- roteiro e tempos ----------
const norm = (w) => w.toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g, '');
const roteiro = () => { const s = fs.readFileSync('roteiro.md', 'utf8').replace(/\r/g, ''), b = [...s.matchAll(/^## (\d+)[^\n]*\n([\s\S]*?)(?=^## |$(?![\s\S]))/gm)].map((m) => ({ n: +m[1], ws: m[2].replace(/^>.*$/gm, '').replace(/\[[^\]]*\]/g, '').split(/\s+/).filter((w) => norm(w)) })).filter((p) => p.ws.length); if (!b.length) morre('roteiro.md precisa de partes "## 1 Título" com o texto embaixo'); return b; };
function tempo() {
  const c = le('project.json'), ppm = c.ppm || 165; let t = .1; const parts = roteiro().map(({ n, ws }) => {
    const pe = ws.map((w) => Math.max(.16, norm(w).length * .055) + (/[.!?…]$/.test(w) ? .32 : /[,;:]$/.test(w) ? .12 : 0)), k = ws.length / ppm * 60 / pe.reduce((a, b) => a + b, 0);
    const words = ws.map((w, i) => { const s = t; t += pe[i] * k; return { t: w, s: +s.toFixed(3), e: +(s + pe[i] * k * .86).toFixed(3) }; }); t += .1; return { n, words };
  }); grava('timeline.json', { estimado: true, end: +(t + (c.final ?? .8)).toFixed(3), parts }); console.log(`tempo ESTIMADO: ${(t + (c.final ?? .8)).toFixed(1)} s, ${parts.reduce((a, p) => a + p.words.length, 0)} palavras, ${ppm} por minuto`);
}
const pcm = (f, hz) => { const b = ff(['-v', 'error', '-i', f, '-ac', '1', '-ar', String(hz), '-f', 'f32le', '-'], { encoding: 'buffer' }).stdout; return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + (b.length & ~3))); };
const wav = (f, chs) => { const n = chs[0].length, k = chs.length, b = Buffer.alloc(44 + n * k * 2); b.write('RIFF', 0); b.writeUInt32LE(36 + n * k * 2, 4); b.write('WAVEfmt ', 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(k, 22); b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * k * 2, 28); b.writeUInt16LE(k * 2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(n * k * 2, 40); for (let i = 0; i < n; i++) for (let c = 0; c < k; c++) b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, chs[c][i])) * 32767), 44 + (i * k + c) * 2); fs.writeFileSync(f, b); };
function ouve(a) {   // palavras com tempo, em pedaços de até 28 s cortados no silêncio
  const s = req('sherpa-onnx-node'), q = (f) => path.join(MODELO, f), r = new s.OfflineRecognizer({ featConfig: { sampleRate: 16000, featureDim: 80 }, modelConfig: { transducer: { encoder: q('encoder.int8.onnx'), decoder: q('decoder.int8.onnx'), joiner: q('joiner.int8.onnx') }, tokens: q('tokens.txt'), numThreads: Math.min(8, os.availableParallelism()), provider: 'cpu', modelType: 'nemo_transducer' } });
  const W = [], H = 16000; let p = 0; while (p < a.length) {
    let f = Math.min(a.length, p + 28 * H); if (f < a.length) { let m = Infinity, b = f; for (let c = f - 8 * H; c < f - 3200; c += 1600) { let e = 0; for (let i = c; i < c + 3200; i++) e += a[i] * a[i]; if (e < m) { m = e; b = c + 1600; } } f = b; }
    const st = r.createStream(); st.acceptWaveform({ sampleRate: H, samples: a.slice(p, f) }); r.decode(st); const { tokens, timestamps: ts } = r.getResult(st);
    tokens.forEach((k, i) => { const t0 = ts[i], t1 = Math.min(ts[i + 1] ?? (f - p) / H, t0 + .4); if (/^[\s▁]/.test(k) || !i || !W.length) W.push({ t: '', s: p / H + t0, e: p / H + t1 }); W.at(-1).t += k.replace(/[\s▁]/g, ''); if (norm(k)) W.at(-1).e = p / H + t1; }); p = f;
  } return W.filter((w) => norm(w.t));
}
function voz() {
  const A = /\.(mp3|wav|m4a|aac|flac|ogg|opus)$/i; let fs_ = args.filter((a) => A.test(a)); if (!fs_.length) fs_ = fs.readdirSync('voz').filter((f) => A.test(f)).sort((a, b) => a.localeCompare(b, undefined, { numeric: true })).map((f) => path.join('voz', f)); if (!fs_.length) morre('coloque a narração em voz/ (um arquivo só, ou 01.mp3, 02.mp3...)');
  if (!fs.existsSync(path.join(MODELO, 'encoder.int8.onnx'))) morre('falta o modelo de fala: rode "instalar"');
  const c = le('project.json'), acel = c.acelera || 1, pc = fs_.map((f) => pcm(f, SR)), pausa = Math.round((c.pausa ?? .12) * SR), ini = Math.round(.1 * SR), n = pc.reduce((a, b) => a + b.length + pausa, ini); let o = new Float32Array(n), k = ini; for (const b of pc) { o.set(b, k); k += b.length + pausa; } fs.mkdirSync('saida', { recursive: true }); wav('saida/voz.wav', [o]);
  { // narração seca: tira grave de fundo e encurta pausa comprida (mantém um respiro natural)
    const cp = c.corta_pausas ?? .22, antes = n / SR; ff(['-v', 'error', '-y', '-i', 'saida/voz.wav', '-af', 'highpass=f=70' + (cp ? `,silenceremove=stop_periods=-1:stop_duration=${cp}:stop_threshold=-42dB:detection=rms` : ''), '-ar', String(SR), 'saida/voz2.wav']); fs.renameSync('saida/voz2.wav', 'saida/voz.wav'); const dep = pcm('saida/voz.wav', SR).length / SR; if (cp) console.log(`pausas encurtadas: ${antes.toFixed(1)} s -> ${dep.toFixed(1)} s`); }
  if (acel !== 1) { ff(['-v', 'error', '-y', '-i', 'saida/voz.wav', '-af', `atempo=${acel}`, 'saida/voz2.wav']); fs.renameSync('saida/voz2.wav', 'saida/voz.wav'); }
  const a = pcm('saida/voz.wav', 16000), ww = ouve(a), P = roteiro(), sw = P.flatMap((p) => p.ws), X = sw.map(norm), Y = ww.map((w) => norm(w.t)), N = X.length, M = Y.length, dur = a.length / 16000; if (!M) morre('não ouvi nenhuma fala no áudio');
  // alinhamento por distância de edição, com troca barata quando as palavras se parecem
  const sim = (p, q) => { if (p === q) return 0; let i = 0; while (i < p.length && p[i] === q[i]) i++; return 1.1 - .7 * i / Math.max(p.length, q.length); };
  const D = Array.from({ length: N + 1 }, () => new Float32Array(M + 1)); for (let i = 0; i <= N; i++) for (let j = 0; j <= M; j++) D[i][j] = !i ? j * .7 : !j ? i * .7 : Math.min(D[i - 1][j - 1] + sim(X[i - 1], Y[j - 1]), D[i - 1][j] + .7, D[i][j - 1] + .7);
  const T = Array(N).fill(null), dif = []; let i = N, j = M, ig = 0; while (i && j) { const s = sim(X[i - 1], Y[j - 1]); if (Math.abs(D[i][j] - D[i - 1][j - 1] - s) < 1e-4) { T[i - 1] = [ww[j - 1].s, ww[j - 1].e]; if (!s) ig++; else dif.push(`  roteiro "${sw[i - 1]}"  ouvi "${ww[j - 1].t}"`); i--; j--; } else if (Math.abs(D[i][j] - D[i - 1][j] - .7) < 1e-4) { dif.push(`  roteiro "${sw[i - 1]}"  não ouvi`); i--; } else { dif.push(`  a mais na voz: "${ww[j - 1].t}"`); j--; } }
  for (let i = 0; i < N; i++) if (!T[i]) { let b = i; while (b < N && !T[b]) b++; let t0 = i ? T[i - 1][1] : 0, t1 = b < N ? T[b][0] : dur; if (t1 - t0 < .12 * (b - i)) { const a0 = i ? T[i - 1][0] : t0; t0 = i ? (a0 + t1) / 2 : t0; if (i) T[i - 1][1] = Math.min(T[i - 1][1], t0); } for (let k = i; k < b; k++) T[k] = [t0 + (t1 - t0) * (k - i) / (b - i), t0 + (t1 - t0) * (k - i + 1) / (b - i)]; i = b - 1; }
  let q = 0; const parts = P.map(({ n, ws }) => ({ n, words: ws.map((w) => { const [s, e] = T[q++]; return { t: w, s: +s.toFixed(3), e: +Math.max(e, s + .05).toFixed(3) }; }) })); const end = +(dur - (c.pausa ?? .12) + (c.final ?? .8)).toFixed(3); grava('timeline.json', { end, parts });
  console.log(`voz ${dur.toFixed(1)} s, vídeo ${end.toFixed(1)} s, ${Math.round(sw.length / dur * 60)} palavras por minuto; ${ig} de ${N} palavras iguais ao roteiro`); if (dif.length) console.log('confira (número e nome escritos de outro jeito é normal; palavra trocada de verdade pede regravar):\n' + dif.reverse().join('\n'));
}

// ---------- navegador ----------
async function monta() {
  if (!fs.existsSync('project.json')) morre('rode dentro da pasta do vídeo'); const es = req('esbuild'); fs.mkdirSync('saida', { recursive: true });
  const r = await es.build({ entryPoints: ['engine/principal.js'], bundle: true, write: false, outdir: 'saida', nodePaths: [NM], format: 'iife', loader: { '.woff2': 'dataurl', '.woff': 'empty', '.png': 'dataurl', '.jpg': 'dataurl', '.jpeg': 'dataurl', '.webp': 'dataurl' }, charset: 'utf8', logLevel: 'silent' }).catch((e) => morre((e.errors || [{ text: e.message }]).map((x) => `${x.location ? `${x.location.file}:${x.location.line}: ` : ''}${x.text}`).join('\n')));
  const js = r.outputFiles.find((f) => f.path.endsWith('.js')).text, css = r.outputFiles.find((f) => f.path.endsWith('.css'))?.text || ''; const h = path.resolve('saida/.pagina.html'); fs.writeFileSync(h, `<!doctype html><meta charset=utf-8><style>${css}body{margin:0;background:#000}</style><body><script>${js.replaceAll('</script', '<\\/script')}</script>`); return { h, sig: createHash('md5').update(js).digest('hex') };
}
async function navegador() {
  const e = chrome() || morre('não achei o Chrome nem o Edge'); const pp = req('puppeteer-core'); const soft = process.platform === 'linux' && !fs.existsSync('/dev/dri');
  return pp.launch({ executablePath: e, headless: true, protocolTimeout: 600000, args: ['--no-first-run', '--ignore-gpu-blocklist', '--allow-file-access-from-files', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', ...(process.platform === 'linux' ? ['--no-sandbox', '--disable-dev-shm-usage'] : []), ...(soft ? ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] : [])] });
}
async function pagina(b, h) { const p = await b.newPage(); const er = []; p.on('pageerror', (e) => er.push(e.message || String(e))); await p.goto(pathToFileURL(h).href); const i = await p.evaluate(async () => { try { return await window.B3D.pronto(); } catch (e) { return { erro: e.message }; } }).catch((e) => ({ erro: er[0] || e.message })); if (i.erro) throw new Error(i.erro); p.info = i; return p; }
const foto = (p, t, q) => p.evaluate((t, q) => { try { return window.B3D.quadro(t, q); } catch (e) { return 'ERRO ' + e.message; } }, t, q);
const jpg = (d) => Buffer.from(d.slice(d.indexOf(',') + 1), 'base64');

async function conferir() {
  const { h } = await monta(), b = await navegador(); let ruim = 0; try {
    const p = await pagina(b, h), tl = le('timeline.json'); for (const c of p.info.cenas) { let er = ''; for (const k of [.02, .5, .98]) { const r = await foto(p, c.em + c.dur * k, 0); if (typeof r === 'string') { er = r; break; } } if (er) ruim++; console.log(`${c.em.toFixed(2).padStart(7)} s  ${c.dur.toFixed(2)} s  ${c.nome}${er ? '\n         ' + er : ''}${c.dur < .7 ? '   <- curta demais' : c.dur > 4.5 ? '   <- longa: troque o plano ou mova a câmera' : ''}`); }
    const s = await p.evaluate(() => { try { return window.B3D.sons(); } catch (e) { return e.message; } }); if (typeof s === 'string') { ruim++; console.log('sons: ' + s); } else for (const q of s) if (!q.arquivo) try { efeito(q.som); } catch (e) { ruim++; console.log(e.message); }
    console.log(`${p.info.cenas.length} cenas em ${p.info.fim.toFixed(1)} s (média ${(p.info.fim / p.info.cenas.length).toFixed(1)} s), ${ruim ? ruim + ' problema(s)' : 'sem erros'}${tl.estimado ? ' (tempo ESTIMADO)' : ''}`);
  } finally { await b.close(); } if (ruim) process.exitCode = 1;
}
async function fotos() {
  const { h } = await monta(), b = await navegador(); try {
    const p = await pagina(b, h), L = args.filter((a) => !a.startsWith('--')), F = p.info.fim; let ts, n = L[0] || 'cenas';
    if (n === 'cenas') ts = p.info.cenas.flatMap((c) => c.dur > 2.2 ? [c.em + c.dur * .25, c.em + c.dur * .8] : [c.em + c.dur * .6]); else if (n === 'primeiros') { ts = []; for (let t = .3; t < Math.min(F, +L[1] || 10); t += .7) ts.push(t); } else if (/^[\d.]+-[\d.]+$/.test(n)) { const [a, z] = n.split('-').map(Number); ts = []; for (let t = a; t <= Math.min(z, F); t += +L[1] || .5) ts.push(t); } else ts = L.map(Number); if (ts.some(Number.isNaN)) morre('fotos cenas | primeiros 10 | 12-16 0.5 | 3.2 7.9');
    const d = path.join('saida', 'fotos'); fs.rmSync(d, { recursive: true, force: true }); fs.mkdirSync(d, { recursive: true }); const gr = tem('--grande');
    for (let i = 0; i < ts.length; i++) { const r = await foto(p, ts[i], .92); if (r.startsWith('ERRO')) { console.log(ts[i].toFixed(2), r); continue; } fs.writeFileSync(path.join(d, `t${ts[i].toFixed(2).padStart(7, '0')}.jpg`), jpg(r)); }
    if (!gr) { const fl = fs.readdirSync(d).sort(), dei = p.info.W > p.info.H, por = dei ? 12 : 10, col = dei ? 3 : 5; for (let k = 0; k * por < fl.length; k++) {
      const im = fl.slice(k * por, (k + 1) * por).map((f) => [f.slice(1, -4).replace(/^0+(?=\d)/, '') + ' s', 'data:image/jpeg;base64,' + fs.readFileSync(path.join(d, f)).toString('base64')]);
      const s = await p.evaluate(async (im, col, dei) => { const w = dei ? 640 : 400, hh = dei ? 360 : 711, c = document.createElement('canvas'); c.width = col * w; c.height = Math.ceil(im.length / col) * hh; const x = c.getContext('2d'); for (let i = 0; i < im.length; i++) { const g = new Image(); g.src = im[i][1]; await g.decode(); const a = (i % col) * w, b = Math.floor(i / col) * hh; x.drawImage(g, a, b, w - 4, hh - 4); x.font = 'bold 20px sans-serif'; x.fillStyle = '#000'; x.fillRect(a, b, 74, 26); x.fillStyle = '#ffe14a'; x.fillText(im[i][0], a + 6, b + 20); } return c.toDataURL('image/jpeg', .88); }, im, col, dei);
      const o = path.join('saida', `folha-${String(k + 1).padStart(2, '0')}.jpg`); fs.writeFileSync(o, jpg(s)); console.log(o); } for (const f of fs.readdirSync('saida')) { const m = f.match(/^folha-(\d+)\.jpg$/); if (m && (+m[1] - 1) * por >= fl.length) fs.rmSync(path.join('saida', f)); } } else console.log(d);
  } finally { await b.close(); }
}

// ---------- som ----------
const db = (v) => 10 ** (v / 20);
const lufs = (f) => +(String(ff(['-i', f, '-af', 'ebur128', '-f', 'null', '-']).stderr).match(/I:\s+(-?[\d.]+) LUFS/g) || ['-70']).at(-1).match(/-?[\d.]+/)[0];
async function som() {
  const c = le('project.json'), tl = le('timeline.json'), n = Math.round(tl.end * SR), E = new Float32Array(n), D = new Float32Array(n), { h } = await monta(), b = await navegador(); let L; try { const p = await pagina(b, h); L = await p.evaluate(() => window.B3D.sons()); } finally { await b.close(); }
  const v = fs.existsSync('saida/voz.wav') && !tl.estimado ? pcm('saida/voz.wav', SR) : null; if (!v) console.log('AVISO: sem narração ainda; misturando só os efeitos');
  const env = new Float32Array(n); if (v) { const g = db(-17 - lufs('saida/voz.wav')); let e = 0; for (let i = 0; i < n; i++) { const a = (v[i] || 0) * g; E[i] += a; D[i] += a; e = Math.max(Math.abs(a), e * .99992); env[i] = e; } }
  for (const s of L) { const a = s.arquivo ? pcm(s.arquivo, SR) : efeito(s.som), g = db(s.db ?? (s.ate != null ? -32 : -14)), p = s.lado || 0, gl = g * Math.min(1, 1 - p), gr = g * Math.min(1, 1 + p), i0 = Math.round(s.em * SR); const len = s.ate != null ? Math.round((s.ate - s.em) * SR) : a.length, fd = s.ate != null ? Math.min(SR * .4, len / 3) : 0; for (let i = 0; i < len; i++) { const k = i0 + i; if (k < 0) continue; if (k >= n) break; const f = fd ? Math.min(1, i / fd, (len - i) / fd) : 1, q = a[i % a.length] * f * (1 - .35 * Math.min(1, env[k] * 5)); E[k] += q * gl; D[k] += q * gr; } }
  if (c.musica) { if (!fs.existsSync(c.musica)) morre('música não encontrada: ' + c.musica); const m = pcm(c.musica, SR), g = db((c.musica_lufs ?? -27) - lufs(c.musica)); let k2 = 1; for (let i = 0; i < n; i++) { const alvo = 1 - .5 * Math.min(1, env[i] * 6); k2 += (alvo - k2) * .00012; const q = m[i % m.length] * g * k2 * Math.min(1, i / SR, (n - i) / (SR * 1.5)); E[i] += q; D[i] += q; } }
  wav('saida/.pre.wav', [E, D].map((x) => x.map((q) => q * .5))); let g = -14 - lufs('saida/.pre.wav'); for (let k = 0; k < 3; k++) { ff(['-v', 'error', '-y', '-i', 'saida/.pre.wav', '-af', `volume=${g.toFixed(2)}dB,alimiter=limit=0.84:level=false`, '-ar', String(SR), 'saida/som.wav']); const a = lufs('saida/som.wav'); if (Math.abs(a + 14) < .3) break; g += -14 - a; } fs.rmSync('saida/.pre.wav');
  console.log(`saida/som.wav: ${lufs('saida/som.wav')} LUFS, ${tl.end.toFixed(1)} s, ${L.length} sons, música: ${c.musica || 'nenhuma'}`);
}

// ---------- vídeo ----------
async function render() {
  const c = le('project.json'), tl = le('timeline.json'), fps = c.fps || 30, { h, sig } = await monta(), N = Math.ceil(tl.end * fps), SEG = fps * 4, dir = path.join('saida', '.partes'), de = Math.floor((+val('--de', 0)) * fps), ate = Math.min(N, Math.ceil(+val('--ate', tl.end) * fps)), parcial = tem('--de') || tem('--ate');
  const pg = Math.max(1, +val('--paginas', os.availableParallelism() >= 8 ? 3 : os.availableParallelism() >= 4 ? 2 : 1)); fs.mkdirSync(dir, { recursive: true }); const S = []; for (let a = de; a < ate; a += SEG) S.push([a, Math.min(a + SEG, ate)]); const nome = ([a, z]) => path.join(dir, `${sig.slice(0, 10)}-${fps}-${a}-${z}.mp4`);
  for (const f of fs.readdirSync(dir)) if (!f.startsWith(sig.slice(0, 10))) fs.rmSync(path.join(dir, f)); const fila = S.filter((s) => !fs.existsSync(nome(s))); if (fila.length < S.length) console.log(`continuando: ${S.length - fila.length} de ${S.length} partes já prontas`);
  const t0 = Date.now(); let feitos = 0; const total = fila.reduce((a, [x, y]) => a + y - x, 0); const b = await navegador(); try { await Promise.all(Array.from({ length: Math.min(pg, fila.length) }, async () => { const p = await pagina(b, h); for (let s; (s = fila.shift());) {
    const tmp = nome(s).replace('.mp4', '.tmp.mp4'), x = spawn(ffmpeg(), ['-v', 'error', '-y', '-f', 'image2pipe', '-c:v', 'mjpeg', '-r', String(fps), '-i', '-', '-an', '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-vf', 'scale=in_range=pc:out_range=tv,format=yuv420p', '-color_range', 'tv', '-r', String(fps), tmp], { stdio: ['pipe', 'inherit', 'inherit'] }), ok = new Promise((r, j) => { x.on('close', (k) => k ? j(new Error('ffmpeg saiu com ' + k)) : r()); x.on('error', j); }); x.stdin.on('error', () => {});
    for (let f = s[0]; f < s[1]; f++) { const r = await foto(p, f / fps, .95); if (r.startsWith('ERRO')) throw new Error(r.slice(5)); if (!x.stdin.write(jpg(r))) await new Promise((q) => x.stdin.once('drain', q)); feitos++; } x.stdin.end(); await ok; fs.renameSync(tmp, nome(s)); const seg = (Date.now() - t0) / 1000; console.log(`${Math.round(feitos / total * 100)}%  faltam ~${Math.ceil(seg / feitos * (total - feitos) / 60)} min`); } })); } finally { await b.close(); }
  const l = path.join(dir, 'lista.txt'); fs.writeFileSync(l, S.map((s) => `file '${path.resolve(nome(s)).replaceAll('\\', '/').replaceAll("'", "'\\''")}'`).join('\n')); const o = path.join('saida', `${c.nome || 'video'}${parcial ? '-trecho' : ''}.mp4`), as = fs.existsSync('saida/som.wav');
  ff(['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', l, ...(as ? ['-ss', String(de / fps), '-i', 'saida/som.wav', '-map', '0:v', '-map', '1:a', '-c:a', 'aac', '-b:a', '256k'] : []), '-c:v', 'copy', '-t', String((ate - de) / fps), '-movflags', '+faststart', o]); console.log(`${o}: ${((ate - de) / fps).toFixed(1)} s${as ? '' : ' (SEM SOM: rode "som" antes)'}, feito em ${Math.round((Date.now() - t0) / 1000)} s`);
}
function legenda() {
  const W = le('timeline.json').parts.flatMap((p) => p.words), L = []; let g = []; const ts = (t) => { const m = Math.round(t * 1000); return `${String(Math.floor(m / 3600000)).padStart(2, '0')}:${String(Math.floor(m / 60000) % 60).padStart(2, '0')}:${String(Math.floor(m / 1000) % 60).padStart(2, '0')},${String(m % 1000).padStart(3, '0')}`; };
  W.forEach((w, i) => { g.push(w); if (/[.!?]$/.test(w.t) || i === W.length - 1 || g.map((q) => q.t).join(' ').length + 1 + W[i + 1].t.length > 42) { L.push(g); g = []; } }); fs.mkdirSync('saida', { recursive: true }); fs.writeFileSync('saida/legenda.srt', L.map((g, i) => `${i + 1}\n${ts(g[0].s)} --> ${ts(Math.min(g.at(-1).e + .15, L[i + 1]?.[0].s ?? Infinity))}\n${g.map((w) => w.t).join(' ')}\n`).join('\n')); console.log(`saida/legenda.srt: ${L.length} legendas`);
}
function falas() {
  const c = le('project.json'), v = c.voz || {}, P = roteiro(), s = fs.readFileSync('roteiro.md', 'utf8').replace(/\r/g, ''), lim = 1400, B = []; let g = '';
  for (const { n } of P) { const m = s.match(new RegExp(`^## ${n}\\b[^\\n]*\\n([\\s\\S]*?)(?=^## |$(?![\\s\\S]))`, 'm')); const t = m[1].replace(/^>.*$/gm, '').replace(/\s*\n\s*/g, ' ').trim(); if (g && (g + ' ' + t).length > lim) { B.push(g); g = ''; } g = g ? g + ' ' + t : t; } if (g) B.push(g);
  fs.mkdirSync('saida', { recursive: true }); fs.writeFileSync('saida/falas.txt', `VOZ: ${v.nome || 'Riko'}\nESTILO: ${v.estilo || ''}\n\n` + B.map((b, i) => `=== bloco ${String(i + 1).padStart(2, '0')} -> voz/${String(i + 1).padStart(2, '0')}.wav ===\n${b}\n`).join('\n')); console.log(`saida/falas.txt: ${B.length} bloco(s), ${B.join(' ').length} letras, voz ${v.nome || 'Riko'}`);
}
const C = { checar, falas, instalar, novo, tempo, voz, conferir, fotos, som, render, legenda };
if (!C[cmd]) { console.log('comandos: ' + Object.keys(C).join(' | ')); process.exit(cmd ? 1 : 0); }
try { await C[cmd](); } catch (e) { morre(e.message); }
