import * as B from '../engine/index.js';
import { T, cue, inicio, vai, caixa, macia, cilindro, mat, em, grupo, letreiro, TEX, easeIn, easeOut, back } from '../engine/index.js';
import { DONA, LEO, POVO } from './elenco.js';

// ---------- cenário próprio: o elevador ----------
const visor = (w = .7, h = .34) => letreiro('1', { w, h, fundo: '#1a0f12', cor: '#ff6a3c', borda: '#4a3a36', brilha: 1.1 });
/** cabine por dentro, aberta para a câmera. c.visor, c.botoes, c.portas (na parede do fundo) */
const cabine = ({ portaFundo = false } = {}) => {
  const P = () => mat('#fff', { tex: TEX.madeira('#b5743f', [1, 1]), aspero: .45 }), A = mat('#c6ccd6', { metal: .75, aspero: .28 });
  const g = grupo(caixa(2.4, .1, 2.2, mat('#fff', { tex: TEX.azulejo('#e9dfd0', '#a8433a', [1, 1]), aspero: .4 }), 0, -.1, 0), caixa(2.4, .1, 2.2, '#d9d2c6', 0, 2.6, 0));
  if (!portaFundo) g.add(caixa(2.4, 2.6, .08, P(), 0, 0, -1.1));
  else { g.add(caixa(.5, 2.6, .08, P(), -.95, 0, -1.1), caixa(.5, 2.6, .08, P(), .95, 0, -1.1), caixa(1.4, .45, .08, P(), 0, 2.15, -1.1)); g.portas = [-1, 1].map((k) => { const p = caixa(.7, 2.15, .05, A, k * .35, 0, -1.08); g.add(p); return p; }); g.abre = (v) => g.portas.forEach((p, i) => { p.position.x = (i ? 1 : -1) * (.35 + v * .66); }); }
  for (const k of [-1, 1]) g.add(caixa(.08, 2.6, 2.2, P(), k * 1.2, 0, 0), caixa(.05, .06, 1.9, A, k * 1.12, .95, 0));
  if (!portaFundo) g.add(caixa(2.2, .06, .05, A, 0, .95, -1.02));
  g.add(macia(1.3, .05, .9, mat('#fff4d6', { brilha: 1.6 }), 0, 2.53, 0, .02));
  g.visor = visor(); g.visor.position.set(portaFundo ? 0 : -.1, 2.36, -1.03); g.add(g.visor);
  return g;
};
const painel = () => { const g = grupo(macia(.62, 1.25, .05, mat('#c6ccd6', { metal: .7, aspero: .3 }), 0, -.62, 0, .02)); g.b = []; for (let i = 0; i < 12; i++) { const l = letreiro(String(i + 1), { w: .13, h: .13, fundo: '#f7f1e4', cor: '#2a2333', borda: null, brilha: .001 }); const b = grupo(cilindro(.085, .04, '#59606e', 0, 0, 0), l); b.children[0].rotation.x = Math.PI / 2; b.children[0].position.set(0, 0, .035); l.position.z = .058; b.position.set((i % 2 ? 1 : -1) * .14, -.5 + Math.floor(i / 2) * .19, 0); g.add(b); g.b.push(b); b.luz = l; } g.vis = visor(.4, .2); g.vis.position.set(0, .86, .03); g.add(g.vis); return g; };
/** elevador visto de fora */
const caixaFora = () => { const A = mat('#c9463c', { aspero: .4, metal: .2 }), I = mat('#f3c73e', { aspero: .5 }); const g = grupo(macia(2.4, 2.7, 2.2, A, 0, 0, 0, .08), caixa(2.5, .16, 2.3, I, 0, .1, 0), caixa(2.5, .16, 2.3, I, 0, 2.42, 0), caixa(1.5, 1.9, .06, mat('#ffe9b0', { brilha: .7 }), 0, .45, 1.1), caixa(.05, 1.9, .1, '#3a3340', 0, .45, 1.11)); const l = letreiro('SOBE', { w: .9, h: .3, fundo: '#1d1626', cor: '#ff6a3c', borda: null, brilha: .9 }); l.position.set(0, 2.5, 1.17); g.add(l); return g; };
const torre = (o = {}) => B.predio({ w: 10, h: 30, d: 10, cor: '#3f8f88', s: 2.2, topo: false, ...o });

// ---------- cenas ----------
const fachada = (s) => {
  s.clima('dia').sombra(26); s.poe(B.rua({ comp: 130, sem: ['esq'] }), B.cidadeLonge({ n: 60 })); const t1 = s.poe(torre()); t1.position.set(-13.5, 0, -4);
  for (let z = -40; z < 30; z += 9) s.poe(em(B.arvore({ s: z }), -6, .16, z)); s.poe(em(B.carro({ tipo: 'taxi' }), 2, 0, 3, Math.PI), em(B.carro({ cor: '#3f6fb8' }), -2, 0, -9));
  const e = s.poe(caixaFora()); e.scale.setScalar(.85);
  return (t) => { e.position.set(-8.1, 1 + easeIn(t / s.dur) * 24, -2); s.camera(t, [[0, [1.5, 1.6, 13], [-7.6, 5, -2], 58], [s.dur, [-1.5, 1.2, 10], [-8.2, 24, -2], 64]], { curva: B.ease }); };
};
const dentro = (s) => {
  s.clima('interior').sombra(4); const c = s.poe(cabine()); const l = s.boneco(LEO, { x: -.28, z: -.2 }), p = s.poe(painel()); p.position.set(.86, 1.35, -.75); p.rotation.y = -.5; const ta = s.em(cue(1, 'subir')) - .5;
  return (t) => { const n = 1 + Math.floor(t * 9); c.visor.escreve(String(n)); p.vis.escreve(String(n)); l.atua(t, [[0, 'debochado', 'solto', { olhoY: -.7 }], [.55, 'curioso', 'solto', { olhoY: -1, cabY: -8 }], [ta, 'panico', 'maosCabeca']]); s.camera(t, [[0, [.35, 1.35, 4.2], [0, 1.28, 0], 40], [s.dur, [.1, 1.3, 3.2], [-.1, 1.35, 0], 42]], { mao: .03 }); };
};
const botao = (s) => {
  s.clima('interior').sombra(2); s.expo = .95; s.poe(caixa(5, 4, .1, mat('#fff', { tex: TEX.madeira('#b5743f', [2, 2]), aspero: .45 }), 0, -2, -.1)); const p = s.poe(painel()), ap = s.em(cue(2, 'décimo'));
  const dedo = s.boneco(LEO, { altura: 1.75 }); dedo.fixo = true; dedo.obj.visible = false;
  const m = s.poe(grupo(macia(.13, .13, .5, '#f2a33a', 0, -.065, .34, .06), macia(.12, .12, .16, '#eeb58a', 0, -.06, .06, .055), cilindro(.028, .16, '#eeb58a', 0, 0, 0, .026))); m.children[2].rotation.x = Math.PI / 2; m.children[2].position.set(0, .02, -.08); B.contorno(m, .009); m.rotation.x = .95;
  const alvo = p.b[9];
  return (t) => { const k = t < ap ? easeOut(t / ap) : 1 - easeIn((t - ap - .12) / .35), on = t > ap; m.position.set(alvo.position.x + .05 * (1 - k), alvo.position.y - .1 - .4 * (1 - k), .17 + .35 * (1 - k)); alvo.children[0].position.z = on && t < ap + .14 ? .015 : .035; alvo.luz.material.color.set(on ? '#ff9a1f' : '#ffffff'); alvo.luz.material.emissive.set('#ff8a00'); alvo.luz.material.emissiveIntensity = on ? .7 : 0; p.vis.escreve(String(Math.min(9, 1 + Math.floor(t * 6)))); s.camera(t, [[0, [.5, .5, 1.75], [0, .3, 0], 40], [s.dur, [.2, .42, 1.15], [.06, .34, 0], 40]]); };
};
const passa = (s) => {
  s.clima('interior').sombra(4); const c = s.poe(cabine()); const d = s.boneco(DONA, { x: .5, z: -.45 }), l = s.boneco(LEO, { x: -.45, z: 0 }); l.v.semente = 2; const k = s.em(cue(2, 'direto'));
  return (t) => { c.visor.escreve(String(9 + Math.floor(t * 4))); c.visor.material.emissiveIntensity = t > k - .4 && t % .3 < .15 ? 2 : 1; l.atua(t, [[0, 'confiante', 'cintura', { olhoY: -.8 }], [k - .35, 'susto', 'solto', { olhoY: -.8 }]]); d.atua(t, [[0, 'calmo', 'segura', { vira: -.4 }], [k - .1, 'desconfiado', 'segura', { vira: -.6, olhoX: -.9 }]]); s.camera(t, [[0, [0, 1.5, 4.4], [0, 1.35, -.4], 42], [s.dur, [0, 1.3, 3.7], [0, 1.5, -.4], 42]]); };
};
const numeros = (s) => {
  s.clima('interiorNoite').sombra(3); s.poe(caixa(6, 4, .1, mat('#fff', { tex: TEX.metal('#7b8496', [4, 3]), aspero: .4, metal: .4 }), 0, -2, -.12), macia(2.5, 1.35, .12, '#2a2430', 0, -.67, -.04, .05)); const v = s.poe(visor(2.2, 1.06)); v.position.z = .04; s.luz('#ff6a3c', 5, 0, 0, 1.4, 6);
  const q = [['12', 0], ['20', s.em(cue(3, 'vinte'))], ['50', s.em(cue(3, 'cinquenta'))], ['100', s.em(cue(3, 'cem'))]]; for (const x of [-1.5, 1.5]) s.poe(em(cilindro(.05, .06, '#c9ced6'), x, 0, -.05));
  return (t) => { let i = 0; while (i + 1 < q.length && t >= q[i + 1][1]) i++; const f = t - q[i][1]; v.escreve(q[i][0]); const pu = 1 + .12 * Math.exp(-f * 9); v.scale.setScalar(pu); v.material.emissiveIntensity = 1 + 1.6 * Math.exp(-f * 7); s.camera(t, [[0, [.5, .12, 4.6], [0, 0, 0], 42], [s.dur, [-.3, -.05, 3.9], [0, 0, 0], 42]], { treme: i ? .05 * Math.exp(-f * 6) : 0, gira: (i % 2 ? 1 : -1) * .03 * i }); };
};
const placaDoze = (s) => {
  s.clima('dia').sombra(8); s.poe(B.sala({ w: 7, d: 4, h: 3.7, parede: '#c98a5a', piso: 'azulejo', janela: 0 })); const q = letreiro(['EDIFÍCIO', 'SOSSEGO', '12 ANDARES'], { w: 2.1, h: 1.3, fundo: '#24594f', cor: '#f7e7b5', borda: '#e3b84a' }); q.position.set(.1, 2.62, -1.96); s.poe(caixa(2.2, 1.4, .05, '#5b3a20', .1, 1.92, -1.99), q, em(B.planta({ h: 1.1 }), .95, 0, -1.4), em(B.sofa({ cor: '#a8433a', w: 1.7 }), -2.2, 0, -1.4));
  const d = s.boneco(DONA, { x: -.4, z: -1 }), k = s.em(cue(3, 'doze'));
  return (t) => { d.atua(t, [[0, 'desconfiado', 'solto', { olhoX: .9, olhoY: -.3 }], [k - .15, 'bravo', 'mostra', { olhoX: .7, dX: 205, dY: -800 }]], { fala: true }); s.camera(t, [[0, [.1, 1.5, 5.6], [.05, 1.6, -1], 42], [s.dur, [.1, 1.6, 4.6], [.05, 1.75, -1], 42]]); };
};
const teto = (s) => {
  s.clima('dia').sombra(13, 0, 30, 0); const g = s.poe(torre()); s.poe(B.cidadeLonge({ n: 80, raio: [40, 160], alto: [10, 34] }), B.chao('asfalto', 500)); const lj = s.poe(caixa(10.4, .4, 10.4, mat('#fff', { tex: TEX.concreto('#b9b4aa', [3, 3]) }), 0, 30, 0)); s.poe(caixa(10.4, .8, .3, '#357a74', 0, 30.4, -5.05), caixa(.3, .8, 10.4, '#357a74', -5.05, 30.4, 0), caixa(.3, .8, 10.4, '#357a74', 5.05, 30.4, 0), em(caixa(1.5, 1.1, 1.3, '#9aa0a8'), -3.3, 30.95, -2.6), em(cilindro(1, 1.8, '#8a6a4c'), 3.3, 31.3, -3));
  const e = s.poe(caixaFora()), k = s.em(cue(4, 'arrebenta')) + .15; s.particulas('estilhaco', { em: k, y: 30.5, n: 70, dur: 2, forca: 9, tam: .42, cor: '#b9b4aa' }); s.particulas('poeira', { em: k, y: 30.5, n: 40, dur: .9, forca: 5, tam: .42 }); const bu = s.poe(cilindro(1.9, .03, '#2a2430', 0, 30.4, 0));
  const pb = s.boneco({ ...POVO[3] }, { x: 2.5, y: 30.4, z: 1.9 });
  return (t) => { const f = t - k; e.position.y = f < 0 ? 26 : 28.2 + f * 3.4 + f * f * 1.7; e.rotation.y = f > 0 ? f * .25 : 0; bu.visible = f > 0; lj.position.y = 30.2 + (f < 0 ? Math.sin(t * 70) * .03 : 0); pb.obj.position.y = 30.4 + (f > 0 ? Math.max(0, f * 5 - f * f * 8) : 0); pb.atua(t, [[0, 'curioso', 'solto', { olhoY: 1, olhoX: -.6, vira: -.6 }], [k, 'panico', 'maosAlto', { vira: -.6, olhoY: -1 }]]); s.camera(t, [[0, [4.2, 33.4, 13], [0, 31, 0], 46], [k, [4.2, 33.2, 12.4], [0, 31.2, 0], 46], [s.dur, [5, 32.2, 16], [0, 36.5, 0], 62]], { treme: f > 0 ? .35 * Math.exp(-f * 3) : .02 }); };
};
const povo = (s) => {
  s.clima('dia').sombra(12); s.poe(B.rua({ comp: 110, s: 4 })); s.poe(em(B.carro({ tipo: 'taxi' }), 2.4, 0, -6, Math.PI), em(B.carro({ cor: '#3f6fb8' }), -2.3, 0, -10), em(B.semaforo({ cor: 'vermelho' }), 4.9, .16, -2.5, -.4)); const m = s.multidao(POVO, 22, { area: [7.5, 5], z: -1.6, emo: ['susto', 'curioso', 'panico'], gesto: ['solto', 'apontaCima', 'maosCabeca'] });
  const a = s.boneco(POVO[0], { x: -.75, z: 2.2 }), b = s.boneco(POVO[1], { x: .65, z: 2.5 }), k = s.em(cue(5, 'olhar')); a.ferro = { d: 'celular' };
  return (t) => { m.pula(t, .05, 1.2); a.atua(t, [[0, 'calmo', 'mostra', { olhoY: .7, vira: .5 }], [.55, 'susto', 'mostra', { olhoY: -1, cabY: -14, dX: 215, dY: -800 }]]); b.atua(t, [[0, 'feliz', 'solto'], [.75, 'curioso', 'apontaCima', { olhoY: -1, cabY: -12 }], [k, 'susto', 'apontaCima', { olhoY: -1, cabY: -16 }]]); s.camera(t, [[0, [0, 3.2, 8.4], [0, 1.2, 0], 44], [s.dur, [.1, .75, 6], [0, 1.75, 0], 50]]); };
};
const nuvens = (s) => {
  s.clima('tarde', { nev: ['#f5c79c', 60, 320] }).sombra(6); const N = []; for (let i = 0; i < 26; i++) { const n = B.nuvem({ w: 7 + B.rnd(i) * 10, s: i, cor: '#fff1e4' }); n.position.set((B.rnd(i * 3) - .5) * 60, 0, -6 - B.rnd(i * 5) * 55); n.y0 = B.rnd(i * 7) * 40; N.push(n); s.poe(n); }
  const e = s.poe(caixaFora()); const jan = s.boneco(LEO, { dentro: e, y: .28, z: 1.17, altura: 1.62 }); jan.fixo = true; e.add(caixa(1.62, .62, .1, '#a8342c', 0, .3, 1.2), caixa(1.62, .07, .14, '#f3c73e', 0, .9, 1.2)); s.particulas('poeira', { sempre: true, n: 24, dur: .7, forca: 3, tam: .4, y: -.4, cor: '#ffffff' });
  return (t) => { N.forEach((n) => { n.position.y = ((n.y0 - t * 13) % 40 + 40) % 40 - 18; }); e.rotation.set(Math.sin(t * 2) * .04, -.35 + t * .12, Math.sin(t * 3.1) * .05); jan.atua(t, [[0, 'panico', 'para', { eX: -238, eY: -600 }], [s.dur * .6, 'chorando', 'para', { eX: -238, eY: -600 }]]); s.camera(t, [[0, [3.4, -1.6, 9], [0, 1.6, 0], 48], [s.dur, [-1.8, 2, 7], [0, 1.4, 0], 48]], { mao: .05 }); };
};
const espaco = (s) => {
  s.clima('espaco').sombra(5); const p = s.poe(B.planeta({ r: 26 })); p.position.set(5, -27.5, -34); const e = s.poe(caixaFora()); e.scale.setScalar(.95); s.particulas('estrela', { sempre: true, n: 14, dur: 2.4, forca: 4, tam: .05, y: 1 });
  return (t) => { p.rotation.y = t * .03; e.position.set(0, -2.2 + easeOut(t / s.dur) * 2.2, 0); e.rotation.set(.05, -.4 + t * .1, .07); s.camera(t, [[0, [2, 1.2, 12], [.2, .6, 0], 44], [s.dur, [1, 1.6, 8.6], [0, .9, 0], 44]]); };
};
const porta = (s) => {
  s.clima('espaco', { tinta: '#fff4e4', amb: ['#ffe9cf', '#5a4650', 1.5] }).sombra(4); const c = s.poe(cabine({ portaFundo: true })); s.luz('#ffe2b0', 5, 0, 2.3, .3, 6); const p = s.poe(B.planeta({ r: 9 })); p.position.set(2.2, -5.2, -20); const l = s.boneco(LEO, { x: -.48, z: .1 }), d = s.boneco(DONA, { x: .5, z: -.1 }), k = s.em(cue(7, 'abre')) - .15, f = s.em(cue(7, 'percebe'));
  c.visor.escreve('∞'); return (t) => { const a = easeOut((t - k) / .6); c.abre(a); p.rotation.y = t * .05; l.atua(t, [[0, 'preocupado', 'solto', { vira: .7, olhoX: .6 }], [k + .15, 'susto', 'medo', { vira: .5 }], [f - .5, 'pensando', 'queixo']]); d.atua(t, [[0, 'calmo', 'segura', { vira: -.4 }], [k + .3, 'curioso', 'segura', { vira: -.4 }], [f - .3, 'desconfiado', 'bracosCruzados', { vira: -.7, olhoX: -.9 }]]); s.camera(t, [[0, [0, 1.5, 4.6], [0, 1.25, -.4], 42], [s.dur, [0, 1.35, 3.9], [0, 1.25, -.4], 42]], { treme: t > k && t < k + .3 ? .04 : 0 }); };
};
const final = (s) => {
  s.clima('interior', { tinta: '#fff4e4' }).sombra(3); const c = s.poe(cabine()); c.visor.escreve('∞'); const l = s.boneco(LEO, { x: -.38, z: .1 }), d = s.boneco(DONA, { x: .42, z: -.1 }), k = s.em(cue(7, 'térreo'));
  return (t) => { l.atua(t, [[0, 'pensando', 'solto'], [k - .25, 'susto', 'solto', { vira: .9, olhoX: .9 }], [k + .45, 'panico', 'maosCabeca']]); d.atua(t, [[0, 'desconfiado', 'solto', { vira: -.7 }], [k - .1, 'debochado', 'naoSei', { vira: -.5, olhoX: -.6 }]]); s.camera(t, [[0, [0, 1.5, 4], [0, 1.3, 0], 42], [s.dur, [0, 1.42, 3.3], [.02, 1.32, 0], 42]]); };
};

export default [
  { nome: 'fachada', em: 0, monta: fachada },
  { nome: 'dentro', em: () => cue(1, 'não') - .05, monta: dentro },
  { nome: 'botão', em: () => inicio(2) - .05, monta: botao },
  { nome: 'passa direto', em: () => cue(2, 'ele') - .08, monta: passa },
  { nome: 'números', em: () => inicio(3) - .1, monta: numeros },
  { nome: 'placa 12', em: () => cue(3, 'o') - .05, monta: placaDoze },
  { nome: 'teto', em: () => inicio(4) - .05, monta: teto },
  { nome: 'povo', em: () => inicio(5) - .05, monta: povo },
  { nome: 'nuvens', em: () => inicio(6) - .05, monta: nuvens },
  { nome: 'espaço', em: () => inicio(7) - .4, monta: espaco, funde: .25 },
  { nome: 'porta', em: () => cue(7, 'porta') - .02, monta: porta },
  { nome: 'final', em: () => cue(7, 'ninguém') - .1, monta: final },
];

export const sons = () => [
  { som: 'f_cidade', em: 0, ate: () => cue(1, 'não'), db: -30 }, { som: 'motor', em: .1, db: -18 }, { som: 'f_maquina', em: () => cue(1, 'não'), ate: () => inicio(3), db: -36 },
  { som: 'clique', em: () => cue(2, 'décimo'), db: -8 }, { som: 'sino', em: () => cue(2, 'direto') - .3, db: -18 },
  { som: 'baque', em: () => cue(3, 'vinte'), db: -12 }, { som: 'baque', em: () => cue(3, 'cinquenta'), db: -11 }, { som: 'baque', em: () => cue(3, 'cem'), db: -9 }, { som: 'pop', em: () => cue(3, 'doze') - .1, db: -14 },
  { som: 'explosao', em: () => cue(4, 'arrebenta') + .13, db: -7 }, { som: 'quebra', em: () => cue(4, 'arrebenta') + .15, db: -14 }, { som: 'f_cidade', em: () => inicio(5), ate: () => inicio(6), db: -30 },
  { som: 'vento_rapido', em: () => inicio(6) - .2, db: -14 }, { som: 'f_vento', em: () => inicio(6), ate: () => inicio(7), db: -27 }, { som: 'f_espaco', em: () => inicio(7), ate: () => B.timeline.end, db: -28 },
  { som: 'plim', em: () => cue(7, 'abre') - .15, db: -15 }, { som: 'vento_rapido', em: () => cue(7, 'abre') - .1, db: -20 }, { som: 'batida', em: () => cue(7, 'térreo') + .3, db: -10 },
];
