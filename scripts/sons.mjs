// Efeitos sonoros feitos por conta (ruído e tons): nada é baixado, nada tem dono.
export const SR = 48000;
const rnd = (s) => { let a = s >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 2147483648 - 1; }; };
const faz = (d, f) => { const n = Math.round(d * SR), o = new Float32Array(n); f(o, n); return o; };
/** ruído filtrado; fc pode mudar no tempo */
const ruido = (o, seed, fc, q, env) => { const r = rnd(seed); let lo = 0, ba = 0; for (let i = 0; i < o.length; i++) { const t = i / SR, f = 2 * Math.sin(Math.PI * Math.min(9000, fc(t)) / SR); lo += f * ba; const hi = r() - lo - q * ba; ba += f * hi; o[i] += ba * env(t); } };
const tom = (o, fr, env, t0 = 0, forma = (p) => Math.sin(p)) => { let p = 0; for (let i = Math.round(t0 * SR); i < o.length; i++) { const t = i / SR - t0; p += 2 * Math.PI * fr(t) / SR; o[i] += forma(p) * env(t); } };
const cai = (a, d) => (t) => Math.min(1, t / a) * Math.exp(-t / d);
const sino = (d) => (t) => Math.sin(Math.PI * Math.min(1, t / d)) ** 2;
export const EFEITOS = {
  vento_rapido: () => faz(.55, (o) => ruido(o, 1, (t) => 500 + 5200 * Math.sin(Math.PI * t / .55), .5, sino(.5))),
  pop: () => faz(.16, (o) => tom(o, (t) => 420 + 900 * Math.exp(-t * 38), cai(.002, .035))),
  clique: () => faz(.06, (o) => { ruido(o, 2, () => 4200, .4, cai(.0005, .007)); tom(o, () => 1700, cai(.0005, .006)); }),
  baque: () => faz(.7, (o) => { tom(o, (t) => 48 + 95 * Math.exp(-t * 22), cai(.002, .2)); ruido(o, 3, () => 900, .6, (t) => .5 * Math.exp(-t / .045)); }),
  explosao: () => faz(2.4, (o) => { ruido(o, 4, (t) => 180 + 3200 * Math.exp(-t * 4), .7, cai(.004, .55)); tom(o, (t) => 34 + 70 * Math.exp(-t * 9), cai(.004, .5)); }),
  quebra: () => faz(1.1, (o) => { const r = rnd(5); for (let k = 0; k < 24; k++) { const t0 = Math.abs(r()) ** 2 * .6, f = 2200 + 2600 * (r() + 1); tom(o, () => f, (t) => .22 * Math.exp(-t / .05), t0); } ruido(o, 6, () => 5200, .4, cai(.001, .11)); }),
  sino: () => faz(1.6, (o) => [1, 2.76, 5.4].forEach((k, i) => tom(o, () => 880 * k, (t) => .6 / (i + 1) * Math.exp(-t * (2.4 + i * 2))))),
  plim: () => faz(.9, (o) => [0, .07, .14].forEach((d, i) => tom(o, () => [1318, 1760, 2637][i], (t) => .5 * Math.exp(-t * 7), d))),
  alarme: () => faz(1.2, (o) => tom(o, (t) => t % .4 < .2 ? 880 : 660, (t) => t < 1.15 ? .5 : 0, 0, (p) => Math.tanh(3 * Math.sin(p)))),
  erro: () => faz(.5, (o) => tom(o, () => 140, (t) => (t < .18 || (t > .25 && t < .45) ? .6 : 0), 0, (p) => Math.sign(Math.sin(p)) * .6)),
  sobe: () => faz(1.6, (o) => { tom(o, (t) => 110 * 2 ** (t * 2), (t) => .4 * (t / 1.6) ** 1.5); ruido(o, 7, (t) => 400 + 4200 * (t / 1.6) ** 2, .5, (t) => .6 * (t / 1.6) ** 2); }),
  desce: () => faz(1, (o) => tom(o, (t) => 900 * 2 ** (-t * 2.6), (t) => .6 * Math.min(1, t * 60) * (1 - t))),
  tique: () => faz(.05, (o) => tom(o, () => 2400, cai(.0004, .006))),
  passo: () => faz(.16, (o) => { tom(o, (t) => 70 + 60 * Math.exp(-t * 40), cai(.002, .035)); ruido(o, 8, () => 1300, .7, (t) => .35 * Math.exp(-t / .02)); }),
  freada: () => faz(1.1, (o) => { tom(o, (t) => 1150 - 260 * t + 40 * Math.sin(t * 90), (t) => .35 * sino(1.1)(t), 0, (p) => Math.tanh(2 * Math.sin(p))); ruido(o, 9, () => 2600, .3, (t) => .4 * sino(1.1)(t)); }),
  buzina: () => faz(.7, (o) => [392, 494].forEach((f) => tom(o, () => f, (t) => t < .62 ? .32 : 0, 0, (p) => Math.tanh(2.5 * Math.sin(p))))),
  motor: () => faz(1.8, (o) => tom(o, (t) => 58 + 70 * t, (t) => .5 * sino(1.8)(t), 0, (p) => Math.tanh(2 * (Math.sin(p) + .5 * Math.sin(p * 2.01))))),
  splash: () => faz(1.1, (o) => ruido(o, 10, (t) => 3400 * Math.exp(-t * 2.4) + 500, .5, cai(.01, .26))),
  batida: () => faz(.9, (o) => [0, .24].forEach((d) => tom(o, (t) => 44 + 40 * Math.exp(-t * 30), cai(.004, .07), d))),
  // fundos contínuos (use com "ate")
  f_cidade: () => faz(12, (o) => { ruido(o, 20, (t) => 340 + 120 * Math.sin(t * Math.PI / 3), .9, () => .8); ruido(o, 21, () => 1500, .8, (t) => .12 + .08 * Math.sin(t * Math.PI / 2)); }),
  f_vento: () => faz(12, (o) => ruido(o, 22, (t) => 480 + 320 * Math.sin(t * Math.PI / 3) + 160 * Math.sin(t * Math.PI), .35, (t) => .6 + .35 * Math.sin(t * Math.PI / 2))),
  f_chuva: () => faz(12, (o) => { ruido(o, 23, () => 5200, .9, () => .6); ruido(o, 24, () => 900, .9, () => .35); }),
  f_sala: () => faz(12, (o) => { ruido(o, 25, () => 190, .9, () => .9); tom(o, () => 60, () => .05); }),
  f_espaco: () => faz(12, (o) => { [55, 82.5, 110].forEach((f, i) => tom(o, () => f, (t) => .25 * (.7 + .3 * Math.sin(t * Math.PI / 6 * (i + 1))))); ruido(o, 26, () => 260, .6, () => .25); }),
  f_maquina: () => faz(12, (o) => { tom(o, () => 50, (t) => .4, 0, (p) => Math.tanh(1.5 * Math.sin(p))); ruido(o, 27, () => 700, .6, (t) => .35 + .12 * Math.sin(t * Math.PI * 4)); }),
};
export const guarda = {};
export const efeito = (n) => { if (!EFEITOS[n]) throw new Error(`som "${n}" não existe: ${Object.keys(EFEITOS).join(' ')}`); if (guarda[n]) return guarda[n]; const o = EFEITOS[n](); let m = 0; for (const v of o) m = Math.max(m, Math.abs(v)); for (let i = 0; i < o.length; i++) o[i] /= m || 1; if (n.startsWith('f_')) { const k = SR / 2; for (let i = 0; i < k; i++) { const a = i / k; o[i] = o[i] * a + o[o.length - k + i] * (1 - a); } return guarda[n] = o.subarray(0, o.length - k); } return guarda[n] = o; };
