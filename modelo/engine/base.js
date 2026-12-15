// Contas, curvas e tempo das palavras.
import TL from '../timeline.json';
import CFG from '../project.json';
export const projeto = CFG, timeline = TL;
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const lerp = (a, b, k) => a + (b - a) * k;
export const ease = (k) => { k = clamp(k); return k * k * (3 - 2 * k); };
export const easeOut = (k) => 1 - (1 - clamp(k)) ** 3;
export const easeIn = (k) => clamp(k) ** 3;
export const back = (k) => { k = clamp(k); const c = 1.70158; return 1 + (c + 1) * (k - 1) ** 3 + c * (k - 1) ** 2; };
export const linear = (k) => clamp(k);
/** vai(t, t0, dur, de, para, curva): anima um número entre dois valores */
export const vai = (t, t0, dur, de, para, f = ease) => lerp(de, para, f((t - t0) / Math.max(dur, 1e-4)));
/** Sorteio fixo: a mesma semente dá sempre o mesmo número, então o vídeo não treme entre renders. */
export const rnd = (s) => { const x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const onda = (t, hz = 1, fase = 0) => Math.sin((t * hz + fase) * Math.PI * 2);
export const tremor = (t, s = 0) => onda(t, 1.3, s) * .5 + onda(t, 2.1, s * 2.3) * .3 + onda(t, 3.7, s * 1.7) * .2;
export const norm = (w) => w.toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g, '');
export const palavras = TL.parts.flatMap((p) => p.words);
/** cue(parte, 'palavra', vez=0): segundo do vídeo em que a palavra começa a ser falada */
export const cue = (n, w, k = 0) => {
  const p = TL.parts.find((x) => x.n === n);
  if (!p) throw new Error(`cue: a parte ${n} não existe no roteiro`);
  const a = p.words.filter((x) => norm(x.t) === norm(w));
  if (!a[k]) throw new Error(`cue(${n}, "${w}", ${k}) não existe. A parte ${n} diz: ${p.words.map((x) => x.t).join(' ')}`);
  return a[k].s;
};
export const inicio = (n) => { const p = TL.parts.find((x) => x.n === n); if (!p) throw new Error(`inicio: a parte ${n} não existe`); return p.words[0].s; };
export const fim = (n) => { const p = TL.parts.find((x) => x.n === n); if (!p) throw new Error(`fim: a parte ${n} não existe`); return p.words.at(-1).e; };
/** 0..1: quanto a boca está aberta agora, seguindo a narração */
export const boca = (t) => {
  for (const w of palavras) if (t >= w.s && t <= w.e) {
    const sil = Math.max(1, Math.round(norm(w.t).length / 2.6)), k = (t - w.s) / Math.max(.05, w.e - w.s);
    return .25 + .75 * Math.abs(Math.sin(k * Math.PI * sil));
  }
  return 0;
};
