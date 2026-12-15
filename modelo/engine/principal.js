// Junta tudo: recebe um segundo do vídeo e pinta aquele quadro. O render chama window.B3D.quadro(t).
import * as T from 'three';
import '@fontsource/archivo-black/latin-400.css';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { Cena } from './cena.js';
import { clamp, back, ease, projeto, timeline } from './base.js';
import * as F from '../film/filme.js';

const FILME = F.default, sons = F['sons'];
const deitado = projeto.formato === 'longo', W = deitado ? 1920 : 1080, H = deitado ? 1080 : 1920;
const FIM = timeline.end, R = {};
const cv = document.createElement('canvas'); cv.width = W; cv.height = H; document.body.append(cv); const x = cv.getContext('2d');
const ini = () => FILME.map((c, i) => { const at = typeof c.em === 'function' ? c.em() : c.em; if (!Number.isFinite(at)) throw new Error(`cena ${i + 1} (${c.nome}): "em" não deu um número`); return at; });
let ST, vivas = new Map();
const abre = (i) => {
  if (vivas.has(i)) return vivas.get(i);
  const dur = (ST[i + 1] ?? FIM) - ST[i], s = new Cena({ dur, largura: W, altura: H, inicio: ST[i] });
  let f; try { f = FILME[i].monta(s); } catch (e) { e.message = `cena ${i + 1} (${FILME[i].nome}): ${e.message}`; throw e; }
  if (typeof f !== 'function') throw new Error(`cena ${i + 1} (${FILME[i].nome}): monta(s) precisa devolver uma função (t) => {...}`);
  const v = { s, f }; vivas.set(i, v); while (vivas.size > 3) { const k = vivas.keys().next().value; if (k === i) break; vivas.get(k).s.fecha(); vivas.delete(k); } return v;
};
const pb = document.createElement('canvas'); pb.width = W / 4; pb.height = H / 4; const px = pb.getContext('2d');
const pinta = (i, t, alfa = 1) => {
  const { s, f } = abre(i); const lt = t - ST[i]; try { f(lt, t); } catch (e) { e.message = `cena ${i + 1} (${FILME[i].nome}) em ${lt.toFixed(2)} s: ${e.message}`; throw e; }
  s.cam.updateMatrixWorld(); s.passo(lt); R.r.toneMappingExposure = s.expo; R.r.render(s.scene, s.cam);
  x.globalAlpha = alfa; x.drawImage(R.r.domElement, 0, 0, W, H);
  if (s.brilho > 0) { px.globalCompositeOperation = 'copy'; px.filter = 'brightness(.62) contrast(2.6) blur(7px)'; px.drawImage(R.r.domElement, 0, 0, pb.width, pb.height); px.filter = 'none'; x.globalCompositeOperation = 'lighter'; x.globalAlpha = alfa * s.brilho * .5; x.drawImage(pb, 0, 0, W, H); x.globalCompositeOperation = 'source-over'; }
  x.globalAlpha = 1; return s;
};
// legenda: 1 ou 2 palavras por vez, no meio da tela, com um pulinho
const LEG = []; { const L = projeto.legenda || {}, mx = L.letras ?? 11; let g = []; const todas = timeline.parts.flatMap((p) => p.words); const fecha = () => { if (g.length) LEG.push({ t: g.map((w) => w.t).join(' '), s: g[0].s, e: g.at(-1).e }); g = []; }; todas.forEach((w, i) => { if (g.length && (g.length >= (L.palavras ?? 2) || g.map((q) => q.t).join(' ').length + 1 + w.t.length > mx || /[.,!?;:…]$/.test(g.at(-1).t) || w.s - g.at(-1).e > .3)) fecha(); g.push(w); }); fecha(); LEG.forEach((c, i) => { c.e = i + 1 < LEG.length ? Math.min(LEG[i + 1].s, c.e + .6) : c.e + .4; }); }
const legenda = (t) => {
  const L = projeto.legenda || {}; if (L.ligada === false) return; const c = LEG.find((q) => t >= q.s && t < q.e); if (!c) return;
  const k = back(clamp((t - c.s) / .13)), ta = (L.tamanho ?? 74), txt = L.maiuscula ? c.t.toUpperCase() : c.t;
  x.save(); x.translate(W / 2, H * (L.altura ?? (deitado ? .84 : .7))); x.scale(.8 + .2 * k, .8 + .2 * k); x.font = `${ta}px 'Archivo Black'`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round';
  const mx = x.measureText(txt).width; if (mx > W * .86) x.scale(W * .86 / mx, W * .86 / mx);
  x.shadowColor = 'rgba(0,0,0,.45)'; x.shadowBlur = 14; x.shadowOffsetY = 7; x.lineWidth = ta * .24; x.strokeStyle = '#120d1c'; x.strokeText(txt, 0, 0); x.shadowColor = 'transparent'; x.fillStyle = L.cor || '#fff'; x.fillText(txt, 0, 0); x.restore();
};
let VIN;
window.B3D = {
  W, H, fim: FIM, legendas: LEG,
  async pronto() {
    await Promise.all([document.fonts.load("40px 'Archivo Black'", 'Aãç')]); ST = ini();
    ST.forEach((v, i) => { if (i && v <= ST[i - 1]) throw new Error(`cena ${i + 1} (${FILME[i].nome}) começa em ${v.toFixed(2)} s, antes ou junto da anterior (${ST[i - 1].toFixed(2)} s)`); });
    if (ST.at(-1) >= FIM) throw new Error(`a cena "${FILME.at(-1).nome}" começa em ${ST.at(-1).toFixed(2)} s, depois do fim do vídeo (${FIM.toFixed(2)} s)`);
    const r = R.r = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true, powerPreference: 'high-performance' }); r.setPixelRatio(1); r.setSize(W, H, false); r.shadowMap.enabled = true; r.shadowMap.type = T.PCFShadowMap; r.toneMapping = T.ACESFilmicToneMapping;
    const pm = new T.PMREMGenerator(r); Cena.reflexo = pm.fromScene(new RoomEnvironment(), .04).texture; pm.dispose();
    VIN = x.createRadialGradient(W / 2, H / 2, Math.min(W, H) * .45, W / 2, H / 2, Math.hypot(W, H) * .56); VIN.addColorStop(0, 'rgba(15,5,30,0)'); VIN.addColorStop(1, 'rgba(15,5,30,.42)');
    return { fim: FIM, W, H, cenas: ST.map((s, i) => ({ nome: FILME[i].nome, em: s, dur: (ST[i + 1] ?? FIM) - s })) };
  },
  quadro(t, q) {
    let i = 0; while (i + 1 < ST.length && t >= ST[i + 1] - 1e-4) i++;
    const fu = FILME[i].funde || 0;
    if (i && fu && t - ST[i] < fu) { pinta(i - 1, t); pinta(i, t, ease((t - ST[i]) / fu)); } else pinta(i, t);
    x.fillStyle = VIN; x.fillRect(0, 0, W, H);
    if (FILME[i].sobre) { x.save(); FILME[i].sobre(x, t - ST[i], W, H); x.restore(); }
    legenda(t); return q ? cv.toDataURL('image/jpeg', q) : 0;
  },
  sons: () => (sons ? (typeof sons === 'function' ? sons() : sons) : []).map((s) => ({ ...s, em: typeof s.em === 'function' ? s.em() : s.em, ate: typeof s.ate === 'function' ? s.ate() : s.ate })),
};
