// O personagem: um desenho 2D articulado, pintado num canvas e colado num plano dentro do mundo 3D.
// Medidas do desenho: 1000 unidades de altura, pés em y = 0, para cima é negativo, x = 0 no meio do corpo.
import * as T from 'three';
import { back, boca, clamp, ease, lerp, rnd } from './base.js';

export const TINTA = '#1d1626';
const W = 1100, H = 1400, OX = 550, OY = 1300;   // folha de desenho
const PELE = { clara: '#ffdcc0', media: '#eeb58a', morena: '#c98657', escura: '#8c5638', palida: '#f4ebe4' };
const longa = (c) => /^#[0-9a-f]{3}$/i.test(c) ? '#' + [...c.slice(1)].map((x) => x + x).join('') : c;
const escuro = (c0, k = .8, c = longa(c0)) => '#' + [1, 3, 5].map((i) => Math.round(clamp(parseInt(c.slice(i, i + 2), 16) * k, 0, 255)).toString(16).padStart(2, '0')).join('');

/** Visual padrão. Todo personagem é um objeto com estes campos; o que faltar vem daqui. */
export const VISUAL = {
  pele: 'media', cabelo: 'topete', corCabelo: '#4a2c1c', roupa: 'moletom', cor: '#f2a33a', cor2: '#ffffff',
  calca: '#33476b', tenis: '#f5f1ea', chapeu: '', corChapeu: '#d6453d', barba: '', oculos: '', brinco: false, crianca: false, semente: 1,
};

// ---------- poses ----------
const NEUTRA = {
  x: 0, y: 0, lean: 0, cab: 0, cabX: 0, cabY: 0, vira: .25, olhoX: 0, olhoY: 0, abre: 1, pupila: 1, sobY: 0, sobA: 0,
  sorriso: .15, bocaA: 0, bocaL: 1, dentes: 0, suor: 0, choro: 0, cora: 0, raiva: 0, espicha: 0, agacha: 0, treme: 0,
  eX: -128, eY: -262, dX: 128, dY: -262, peX: -52, peY: 0, pdX: 52, pdY: 0, eFrente: 1, dFrente: 1, sentado: 0,
};
export const EMOCAO = {
  calmo: {},
  feliz: { sorriso: .9, sobY: -10, abre: .95, cora: .5 },
  rindo: { sorriso: 1, bocaA: .75, dentes: 1, abre: .08, sobY: -16, cora: .7, cab: -4 },
  confiante: { sorriso: .7, bocaL: .8, abre: .62, sobA: .25, sobY: 2, cab: -3 },
  debochado: { sorriso: .5, bocaL: .65, abre: .5, sobY: -2, sobA: -.1, cab: 5, olhoX: .5 },
  curioso: { abre: 1.12, sobY: -22, sorriso: .05, bocaL: .55, cab: 7 },
  desconfiado: { abre: .48, sobA: .45, sobY: 8, sorriso: -.25, bocaL: .7, olhoX: .7 },
  preocupado: { sobA: -.7, sobY: -8, sorriso: -.45, bocaL: .75, suor: 1, abre: 1.05 },
  susto: { abre: 1.42, pupila: .55, sobY: -38, sobA: -.3, bocaA: .8, bocaL: .7, sorriso: -.2, espicha: .05 },
  panico: { abre: 1.5, pupila: .42, sobY: -40, sobA: -.8, bocaA: 1, bocaL: 1.2, sorriso: -.6, dentes: 1, suor: 1, treme: 1 },
  bravo: { sobA: 1, sobY: 12, abre: .72, sorriso: -.7, raiva: .5 },
  gritando: { sobA: 1, sobY: 10, abre: .8, sorriso: -.5, bocaA: 1, bocaL: 1.25, dentes: 1, raiva: 1, treme: .4 },
  triste: { sobA: -1, sobY: 0, abre: .68, sorriso: -.75, cab: 6, cabY: 10, olhoY: .6 },
  chorando: { sobA: -1, sobY: -6, abre: .3, sorriso: -.9, bocaA: .5, bocaL: 1, choro: 1, cabY: 10 },
  cansado: { abre: .36, sobA: -.35, sobY: 8, sorriso: -.25, cab: 7, cabY: 14, lean: 3 },
  pensando: { olhoX: .6, olhoY: -.85, sobY: -12, sobA: -.15, sorriso: -.1, bocaL: .5, cab: -5 },
  nojo: { abre: .5, sobA: .4, sobY: 5, sorriso: -.8, bocaL: .8, cab: -7, cabX: -12 },
  morto: { abre: -1, sorriso: -.2, bocaL: .8, cab: 12 },
};
export const GESTO = {
  solto: {},
  cintura: { eX: -104, eY: -300, dX: 104, dY: -300 },
  aponta: { dX: 268, dY: -520, lean: 2 },
  apontaCima: { dX: 236, dY: -800 },
  acena: { dX: 225, dY: -760 },
  maosAlto: { eX: -215, eY: -860, dX: 215, dY: -860 },
  comemora: { eX: -190, eY: -880, dX: 190, dY: -880, espicha: .05 },
  maosCabeca: { eX: -178, eY: -740, dX: 178, dY: -740 },
  queixo: { dX: 70, dY: -570, eX: 20, eY: -375 },
  bracosCruzados: { eX: 72, eY: -420, dX: -72, dY: -405 },
  explica: { eX: -190, eY: -440, dX: 190, dY: -470 },
  naoSei: { eX: -235, eY: -500, dX: 235, dY: -500, cab: 8, espicha: -.02 },
  para: { dX: 238, dY: -600, lean: -3 },
  segura: { eX: 35, eY: -430, dX: 135, dY: -430 },
  mostra: { dX: 165, dY: -530 },
  aperta: { dX: 262, dY: -455, lean: 4 },
  volante: { eX: 95, eY: -430, dX: 215, dY: -430 },
  medo: { eX: -35, eY: -540, dX: 55, dY: -540, agacha: .25, lean: -4 },
  corre: { lean: 10 },
};
const mistura = (a, b, k) => { const o = {}; for (const c in { ...a, ...b }) o[c] = lerp(a[c] ?? NEUTRA[c] ?? 0, b[c] ?? NEUTRA[c] ?? 0, k); return o; };
export const pose = (emo = 'calmo', gesto = 'solto', extra = {}) => {
  if (!EMOCAO[emo]) throw new Error(`emoção "${emo}" não existe: ${Object.keys(EMOCAO).join(' ')}`);
  if (!GESTO[gesto]) throw new Error(`gesto "${gesto}" não existe: ${Object.keys(GESTO).join(' ')}`);
  return { ...NEUTRA, ...GESTO[gesto], ...EMOCAO[emo], lean: (GESTO[gesto].lean || 0) + (EMOCAO[emo].lean || 0), ...extra };
};
/** chaves = [[segundo, emoção, gesto, {extras}], ...] -> a pose naquele instante, com antecipação e passada do ponto */
export const atua = (t, chaves, passo = .24) => {
  let i = 0; while (i + 1 < chaves.length && t >= chaves[i + 1][0]) i++;
  const p = (c) => pose(c[1], c[2], c[3]);
  if (i === 0) return p(chaves[0]);
  const k = (t - chaves[i][0]) / (chaves[i][3]?.passo || passo);
  return k >= 1 ? p(chaves[i]) : mistura(p(chaves[i - 1]), p(chaves[i]), back(k));
};
/** ciclo de caminhada ou corrida, somado à pose. dist = metros andados (assim o pé não patina) */
export const anda = (p, dist, correndo = false) => {
  const f = dist / (correndo ? 2.1 : 1.25) * Math.PI * 2, a = correndo ? 150 : 92, sobe = correndo ? 105 : 46;
  const pe = (g) => [Math.cos(g) * a, -Math.max(0, -Math.sin(g)) * sobe];
  const [ax, ay] = pe(f), [bx, by] = pe(f + Math.PI), sw = Math.cos(f) * (correndo ? 120 : 74);
  return { ...p, peX: ax - 14, peY: ay, pdX: bx + 14, pdY: by, eX: -84 - sw, eY: correndo ? -430 : -290, dX: 84 + sw, dY: correndo ? -430 : -290,
    y: p.y - Math.abs(Math.sin(f)) * (correndo ? 34 : 14), lean: p.lean + (correndo ? 11 : 3), vira: .8, cab: p.cab + Math.sin(f * 2) * 1.6 };
};

// ---------- desenho ----------
const cam = (c, f) => { c.beginPath(); f(c); };
const pinta = (c, cor, lw = 13, tinta = TINTA) => { if (cor) { c.fillStyle = cor; c.fill(); } if (lw) { c.lineWidth = lw; c.strokeStyle = tinta; c.stroke(); } };
const elip = (c, x, y, rx, ry, r = 0) => { c.beginPath(); c.ellipse(x, y, Math.max(.1, rx), Math.max(.1, ry), r, 0, 7); };
const corte = (c, caminho, dentro) => { c.save(); c.beginPath(); caminho(c); c.clip(); dentro(); c.restore(); };

const dobra = (ax, ay, bx, by, l1, l2, lado) => {
  const dx = bx - ax, dy = by - ay, d0 = Math.hypot(dx, dy) || 1, d = Math.min(d0, l1 + l2 - 1);
  const ex = ax + dx / d0 * d, ey = ay + dy / d0 * d;
  const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
  return { mx: ax + dx / d0 * a - dy / d0 * h * lado, my: ay + dy / d0 * a + dx / d0 * h * lado, ex, ey };
};
const membro = (c, ax, ay, j, larg, cor, pontaCor, corta = 1) => {
  const tra = () => { c.beginPath(); c.moveTo(ax, ay); c.quadraticCurveTo(lerp(j.mx, (ax + j.ex) / 2, -.35), lerp(j.my, (ay + j.ey) / 2, -.35), j.ex, j.ey); };
  c.lineCap = 'round'; c.lineJoin = 'round';
  tra(); c.lineWidth = larg + 22; c.strokeStyle = TINTA; c.stroke();
  tra(); c.lineWidth = larg; c.strokeStyle = pontaCor; c.stroke();
  if (corta > 0) { const L = 330; c.setLineDash([L * corta, 2000]); tra(); c.lineCap = 'butt'; c.lineWidth = larg; c.strokeStyle = cor; c.stroke(); c.setLineDash([]); elip(c, ax, ay, larg / 2, larg / 2); c.fillStyle = cor; c.fill(); }
};
const mao = (c, x, y, ang, cor, lado) => {
  c.save(); c.translate(x, y); c.rotate(ang);
  elip(c, 16 * lado * -1, -20, 13, 22, -.7 * lado); pinta(c, cor, 11);
  cam(c, () => c.roundRect(-31, -30, 62, 64, 29)); pinta(c, cor, 11);
  c.restore();
};
const pe = (c, x, y, cor, dir) => {
  c.save(); c.translate(x, y); c.scale(dir, 1);
  cam(c, () => { c.moveTo(-34, -46); c.quadraticCurveTo(8, -56, 30, -38); c.quadraticCurveTo(78, -32, 78, -8); c.lineTo(78, 0); c.lineTo(-36, 0); c.closePath(); }); pinta(c, cor, 11);
  cam(c, () => { c.moveTo(-34, -13); c.lineTo(76, -13); }); pinta(c, null, 6);
  c.restore();
};

const TRONCO = (c) => { c.moveTo(-70, -562); c.quadraticCurveTo(0, -584, 70, -562); c.quadraticCurveTo(122, -545, 124, -470); c.quadraticCurveTo(126, -350, 112, -262); c.quadraticCurveTo(0, -232, -112, -262); c.quadraticCurveTo(-126, -350, -124, -470); c.quadraticCurveTo(-122, -545, -70, -562); };
const linha = (c, pts, lw = 8, cor = TINTA) => { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(...p) : c.moveTo(...p)); c.lineWidth = lw; c.strokeStyle = cor; c.lineCap = 'round'; c.stroke(); };
const ROUPA = {   // [manga 0..1, desenho por cima do tronco]
  camiseta: [.42, (c, v, m) => { elip(c, m, -568, 46, 24); c.fillStyle = v.pelex; c.fill(); pinta(c, null, 8); }],
  listrada: [.95, (c, v) => { c.fillStyle = v.cor2; for (let y = -540; y < -230; y += 66) c.fillRect(-150, y, 300, 32); }],
  moletom: [1, (c, v, m) => { elip(c, m, -560, 84, 40); pinta(c, escuro(v.cor, .86), 9); linha(c, [[m - 24, -528], [m - 28, -462]], 8, v.cor2); linha(c, [[m + 24, -528], [m + 22, -470]], 8, v.cor2); cam(c, () => { c.moveTo(m - 70, -270); c.lineTo(m - 52, -372); c.lineTo(m + 52, -372); c.lineTo(m + 70, -270); }); pinta(c, escuro(v.cor, .9), 8); }],
  terno: [1, (c, v, m) => { cam(c, () => { c.moveTo(m - 48, -585); c.lineTo(m, -385); c.lineTo(m + 48, -585); }); pinta(c, '#fbf8f2', 8); cam(c, () => { c.moveTo(m - 13, -552); c.lineTo(m + 13, -552); c.lineTo(m + 19, -430); c.lineTo(m, -396); c.lineTo(m - 19, -430); c.closePath(); }); pinta(c, v.cor2, 6); linha(c, [[m - 52, -570], [m - 76, -490], [m, -385], [m + 76, -490], [m + 52, -570]]); linha(c, [[m, -385], [m, -240]]); elip(c, m + 16, -338, 7, 7); c.fillStyle = TINTA; c.fill(); }],
  jaleco: [1, (c, v, m) => { cam(c, () => { c.moveTo(m - 46, -585); c.lineTo(m, -430); c.lineTo(m + 46, -585); }); pinta(c, v.cor2, 8); linha(c, [[m, -430], [m, -235]]); cam(c, () => c.roundRect(m + 34, -420, 56, 60, 6)); pinta(c, null, 6); linha(c, [[m + 52, -440], [m + 52, -400]], 9, '#d6453d'); for (const y of [-390, -330, -275]) { elip(c, m - 16, y, 6, 6); c.fillStyle = TINTA; c.fill(); } }],
  colete: [1, (c, v) => { c.fillStyle = v.cor2; c.fillRect(-150, -428, 300, 28); c.fillRect(-150, -340, 300, 28); c.fillRect(-84, -600, 26, 400); c.fillRect(58, -600, 26, 400); linha(c, [[0, -575], [0, -240]], 8); }],
  uniforme: [1, (c, v, m) => { linha(c, [[m - 46, -570], [m, -520], [m + 46, -570]]); linha(c, [[m, -520], [m, -240]], 7); cam(c, () => c.roundRect(m + 34, -478, 52, 36, 5)); pinta(c, v.cor2, 6); cam(c, () => c.rect(-150, -300, 300, 30)); pinta(c, escuro(v.cor, .5), 6); cam(c, () => c.rect(m - 20, -304, 40, 38)); pinta(c, '#e8c34a', 6); }],
  militar: [1, (c, v, m) => { c.fillStyle = escuro(v.cor, .72); for (let i = 0; i < 12; i++) { elip(c, rnd(i + v.semente) * 240 - 120, -560 + rnd(i * 3.1) * 320, 34, 20, rnd(i * 7)); c.fill(); } for (const s of [-1, 1]) { cam(c, () => c.roundRect(m + s * 56 - 32, -470, 64, 58, 8)); pinta(c, v.cor, 7); linha(c, [[m + s * 56 - 32, -448], [m + s * 56 + 32, -448]], 6); } cam(c, () => c.rect(-150, -318, 300, 34)); pinta(c, '#3b3226', 7); }],
  vestido: [.35, (c, v, m) => { elip(c, m, -570, 52, 28); c.fillStyle = v.pelex; c.fill(); pinta(c, null, 8); cam(c, () => c.rect(-150, -372, 300, 26)); pinta(c, v.cor2, 6); }],
  avental: [.9, (c, v, m) => { cam(c, () => c.roundRect(m - 70, -500, 140, 300, 14)); pinta(c, v.cor2, 8); linha(c, [[m - 62, -500], [m - 44, -575]], 10, v.cor2); linha(c, [[m + 62, -500], [m + 44, -575]], 10, v.cor2); cam(c, () => c.roundRect(m - 40, -380, 80, 60, 8)); pinta(c, null, 6); }],
  astronauta: [1, (c, v, m) => { cam(c, () => c.roundRect(m - 62, -470, 124, 100, 14)); pinta(c, '#c9ced8', 8); ['#e4483f', '#46b36b', '#3d7be0'].forEach((k, i) => { elip(c, m - 34 + i * 34, -438, 11, 11); pinta(c, k, 5); }); linha(c, [[m - 38, -398], [m + 38, -398]], 9, v.cor); c.fillStyle = v.cor; c.fillRect(-150, -330, 300, 22); linha(c, [[m - 60, -420], [m - 110, -360], [m - 96, -290]], 12, '#8f97a6'); }],
  executivo: [1, (c, v, m) => { linha(c, [[m - 46, -572], [m - 20, -520], [m, -545], [m + 20, -520], [m + 46, -572]]); cam(c, () => { c.moveTo(m - 14, -545); c.lineTo(m + 14, -545); c.lineTo(m + 20, -370); c.lineTo(m, -340); c.lineTo(m - 20, -370); c.closePath(); }); pinta(c, v.cor2, 7); }],
};

// A cabeça é um "pão de forma" arredondado, mais larga embaixo: é a marca registrada deste estilo.
const CABECA = (c) => { c.moveTo(0, -212); c.bezierCurveTo(112, -212, 176, -150, 182, -32); c.bezierCurveTo(192, 92, 140, 158, 0, 158); c.bezierCurveTo(-140, 158, -192, 92, -182, -32); c.bezierCurveTo(-176, -150, -112, -212, 0, -212); };
const CABELO = {   // [atrás, frente]; m = deslocamento do rosto
  careca: [null, null],
  raspado: [null, (c, m) => { c.moveTo(-184, -42); c.bezierCurveTo(-184, -170, -110, -222, 0, -222); c.bezierCurveTo(110, -222, 184, -170, 184, -42); c.quadraticCurveTo(150 + m * .3, -120, 100 + m, -128); c.quadraticCurveTo(m, -146, -100 + m, -128); c.quadraticCurveTo(-150 + m * .3, -120, -184, -42); }],
  topete: [null, (c, m) => { c.moveTo(-190, -30); c.bezierCurveTo(-206, -150, -150, -236, -60, -240); c.bezierCurveTo(-20, -296, 120, -296, 156, -222); c.bezierCurveTo(196, -180, 200, -90, 190, -34); c.quadraticCurveTo(164, -84, 146 + m * .4, -116); c.bezierCurveTo(90 + m, -100, 10 + m, -112, -44 + m, -150); c.quadraticCurveTo(-84 + m, -112, -146 + m * .4, -108); c.quadraticCurveTo(-170, -76, -190, -30); }],
  franja: [null, (c, m) => { c.moveTo(-194, 10); c.bezierCurveTo(-216, -150, -130, -248, 10, -246); c.bezierCurveTo(140, -244, 214, -150, 194, 10); c.quadraticCurveTo(176, -50, 160, -76); c.lineTo(112 + m, -62); c.lineTo(84 + m, -100); c.lineTo(34 + m, -58); c.lineTo(-8 + m, -100); c.lineTo(-56 + m, -60); c.lineTo(-92 + m, -98); c.lineTo(-150, -62); c.quadraticCurveTo(-178, -40, -194, 10); }],
  cacheado: [null, (c, m) => { const b = [[-176, -42, 44], [-178, -112, 50], [-136, -176, 56], [-70, -218, 60], [6, -232, 62], [80, -216, 60], [142, -174, 56], [180, -110, 50], [176, -42, 44]]; b.forEach(([x, y, r]) => { c.moveTo(x + r, y); c.arc(x, y, r, 0, 7); }); c.moveTo(-150, -100); c.lineTo(-40 + m, -126); c.lineTo(60 + m, -122); c.lineTo(150, -100); c.lineTo(90, -220); c.lineTo(-90, -220); }],
  longo: [(c) => { c.moveTo(-176, -110); c.bezierCurveTo(-250, 40, -232, 190, -206, 268); c.quadraticCurveTo(0, 310, 206, 268); c.bezierCurveTo(232, 190, 250, 40, 176, -110); }, (c, m) => { c.moveTo(-196, 60); c.bezierCurveTo(-226, -150, -130, -246, 0, -246); c.bezierCurveTo(130, -246, 226, -150, 196, 60); c.quadraticCurveTo(180, -50, 120 + m, -104); c.quadraticCurveTo(50 + m, -130, 20 + m, -174); c.quadraticCurveTo(-30 + m, -110, -124 + m, -86); c.quadraticCurveTo(-180, -30, -196, 60); }],
  chanel: [(c) => { c.moveTo(-180, -110); c.bezierCurveTo(-246, 20, -240, 110, -214, 152); c.lineTo(214, 152); c.bezierCurveTo(240, 110, 246, 20, 180, -110); }, (c, m) => { c.moveTo(-200, 90); c.bezierCurveTo(-232, -160, -120, -246, 0, -246); c.bezierCurveTo(120, -246, 232, -160, 200, 90); c.quadraticCurveTo(176, 0, 156, -82); c.quadraticCurveTo(m, -118, -156, -82); c.quadraticCurveTo(-176, 0, -200, 90); }],
  coque: [(c) => { c.moveTo(74, -276); c.arc(0, -276, 74, 0, 7); }, (c, m) => { c.moveTo(-190, -20); c.bezierCurveTo(-206, -170, -110, -238, 0, -238); c.bezierCurveTo(110, -238, 206, -170, 190, -20); c.quadraticCurveTo(160, -110, 60 + m, -142); c.quadraticCurveTo(m, -160, -60 + m, -142); c.quadraticCurveTo(-160, -110, -190, -20); }],
  rabo: [(c) => { c.moveTo(-120, -190); c.bezierCurveTo(-270, -230, -320, -60, -262, 90); c.bezierCurveTo(-226, 60, -206, -40, -150, -110); }, (c, m) => { c.moveTo(-190, -20); c.bezierCurveTo(-206, -170, -110, -238, 0, -238); c.bezierCurveTo(110, -238, 206, -170, 190, -20); c.quadraticCurveTo(170, -100, 100 + m, -130); c.quadraticCurveTo(-20 + m, -150, -110 + m, -96); c.quadraticCurveTo(-170, -80, -190, -20); }],
  moicano: [null, (c) => { c.moveTo(-58, -190); c.lineTo(-84, -300); c.lineTo(-34, -262); c.lineTo(-6, -340); c.lineTo(24, -264); c.lineTo(82, -306); c.lineTo(60, -190); c.quadraticCurveTo(0, -216, -58, -190); }],
  idoso: [null, (c) => { for (const s of [-1, 1]) { [[178, -70, 38], [190, -18, 36], [180, 30, 28]].forEach(([x, y, r]) => { c.moveTo(s * x + r, y); c.arc(s * x, y, r, 0, 7); }); } }],
};
const CHAPEU = {
  bone: (c, v, m) => { cam(c, () => { c.moveTo(-192, -96); c.bezierCurveTo(-196, -230, -100, -268, 0, -268); c.bezierCurveTo(100, -268, 196, -230, 192, -96); c.quadraticCurveTo(0, -150, -192, -96); }); pinta(c, v.corChapeu); cam(c, () => { c.moveTo(-70 + m, -128); c.quadraticCurveTo(90 + m * 1.4, -186, 226 + m, -104); c.quadraticCurveTo(230 + m, -76, 196 + m, -78); c.quadraticCurveTo(80 + m, -118, -70 + m, -128); }); pinta(c, escuro(v.corChapeu, .78)); },
  gorro: (c, v) => { elip(c, 0, -290, 38, 36); pinta(c, v.cor2); cam(c, () => { c.moveTo(-190, -100); c.bezierCurveTo(-190, -250, -90, -284, 0, -284); c.bezierCurveTo(90, -284, 190, -250, 190, -100); }); pinta(c, v.corChapeu); cam(c, () => c.roundRect(-204, -146, 408, 66, 30)); pinta(c, escuro(v.corChapeu, .82)); for (let x = -160; x <= 160; x += 40) linha(c, [[x, -134], [x, -92]], 6); },
  quepe: (c, v, m) => { cam(c, () => { c.moveTo(-176, -140); c.quadraticCurveTo(-246, -232, -150, -276); c.quadraticCurveTo(0, -316, 150, -276); c.quadraticCurveTo(246, -232, 176, -140); }); pinta(c, v.corChapeu); cam(c, () => c.rect(-180, -166, 360, 48)); pinta(c, escuro(v.corChapeu, .55)); cam(c, () => { c.moveTo(-120 + m, -118); c.quadraticCurveTo(m, -66, 120 + m, -118); }); pinta(c, TINTA); elip(c, m, -206, 26, 28); pinta(c, '#f0c443', 8); },
  capacete: (c, v) => { cam(c, () => { c.moveTo(-196, -104); c.bezierCurveTo(-196, -250, -100, -284, 0, -284); c.bezierCurveTo(100, -284, 196, -250, 196, -104); }); pinta(c, v.corChapeu); cam(c, () => c.roundRect(-34, -296, 68, 170, 24)); pinta(c, escuro(v.corChapeu, .88), 9); cam(c, () => c.roundRect(-232, -124, 464, 36, 18)); pinta(c, v.corChapeu); },
  militar: (c, v) => { cam(c, () => { c.moveTo(-206, -62); c.bezierCurveTo(-214, -230, -110, -276, 0, -276); c.bezierCurveTo(110, -276, 214, -230, 206, -62); c.quadraticCurveTo(0, -132, -206, -62); }); pinta(c, v.corChapeu); linha(c, [[-186, -120], [0, -158], [186, -120]], 9); },
  chef: (c) => { [[-100, -286, 76], [0, -326, 92], [100, -286, 76]].forEach(([x, y, r]) => { elip(c, x, y, r, r); pinta(c, '#fff'); }); cam(c, () => c.roundRect(-140, -290, 280, 154, 12)); pinta(c, '#fff'); c.fillStyle = '#fff'; c.fillRect(-126, -320, 252, 60); },
  palha: (c, v) => { cam(c, () => { c.moveTo(-130, -150); c.quadraticCurveTo(-126, -290, 0, -290); c.quadraticCurveTo(126, -290, 130, -150); }); pinta(c, '#e9c46a'); cam(c, () => c.rect(-134, -186, 268, 40)); pinta(c, v.corChapeu, 9); elip(c, 0, -138, 290, 44); pinta(c, '#e9c46a'); },
  coroa: (c) => { cam(c, () => { c.moveTo(-130, -170); c.lineTo(-150, -310); c.lineTo(-72, -246); c.lineTo(0, -336); c.lineTo(72, -246); c.lineTo(150, -310); c.lineTo(130, -170); c.closePath(); }); pinta(c, '#f3c73e'); elip(c, 0, -212, 18, 22); pinta(c, '#d6453d', 7); },
  fone: (c, v) => { c.beginPath(); c.arc(0, -40, 214, Math.PI * 1.06, Math.PI * 1.94); c.lineWidth = 44; c.strokeStyle = TINTA; c.stroke(); c.lineWidth = 22; c.strokeStyle = v.corChapeu; c.stroke(); for (const s of [-1, 1]) { cam(c, () => c.roundRect(s * 200 - 34, -70, 68, 120, 30)); pinta(c, v.corChapeu); } },
  astronauta: () => {},
};

const rosto = (c, v, p, m, my, fala) => {
  const ab = p.abre, ex = 72, ey = -8 + my, tam = v.crianca ? 1.12 : 1;
  const pisca = p.abre > .3 ? p._pisca : 1;
  // bochecha
  if (p.cora > .02) { c.globalAlpha = p.cora * .5; c.fillStyle = '#f0635a'; for (const s of [-1, 1]) { elip(c, m + s * 108, 48 + my, 32, 20); c.fill(); } c.globalAlpha = 1; }
  if (p.raiva > .02) { c.globalAlpha = p.raiva * .7; c.fillStyle = '#e02b20'; corte(c, CABECA, () => { const g = c.createLinearGradient(0, -200, 0, 60); g.addColorStop(0, '#e02b20'); g.addColorStop(1, 'rgba(224,43,32,0)'); c.fillStyle = g; c.fillRect(-250, -260, 500, 340); }); c.globalAlpha = 1; }
  for (const s of [-1, 1]) {
    const x = m + s * ex * (1 - Math.abs(m) / 520), k = 1 - s * m / 420;
    if (ab < 0) { linha(c, [[x - 24, ey - 24], [x + 24, ey + 24]], 13); linha(c, [[x + 24, ey - 24], [x - 24, ey + 24]], 13); }
    else if (ab * pisca < .16) { c.beginPath(); p.sorriso > .5 ? c.arc(x, ey + 14, 32 * k, Math.PI * 1.15, Math.PI * 1.85) : c.arc(x, ey - 10, 32 * k, Math.PI * .2, Math.PI * .8); c.lineWidth = 13; c.strokeStyle = TINTA; c.lineCap = 'round'; c.stroke(); }
    else {
      const rx = 40 * k * tam, ry = 46 * tam * Math.min(1.25, .55 + ab * .5);
      const olho = (c2) => c2.ellipse(x, ey, rx, ry, 0, 0, 7);
      cam(c, olho); c.fillStyle = '#fff'; c.fill();
      corte(c, olho, () => {
        elip(c, x + p.olhoX * 17 + m * .06, ey + p.olhoY * 18, 19 * p.pupila * tam, 23 * p.pupila * tam); c.fillStyle = TINTA; c.fill();
        elip(c, x + p.olhoX * 17 - 6, ey + p.olhoY * 18 - 9, 6, 7); c.fillStyle = '#fff'; c.fill();
        const tampa = ry * 2 * clamp(1 - ab * pisca) * .95;
        if (tampa > 1) { c.save(); c.translate(x, ey - ry + tampa); c.rotate(p.sobA * .24 * -s); c.fillStyle = v.pelex; c.fillRect(-90, -160, 180, 160); linha(c, [[-90, 0], [90, 0]], 11); c.restore(); }
      });
      cam(c, olho); pinta(c, null, 10);
    }
    // sobrancelha
    const sy = ey - 70 + p.sobY; c.save(); c.translate(x + s * 2, sy); c.rotate(s * -p.sobA * .42 + s * .05);
    cam(c, () => { c.moveTo(-38, 7); c.quadraticCurveTo(0, -17, 38, 7); }); c.lineWidth = 17; c.lineCap = 'round'; c.strokeStyle = v.cabelo === 'idoso' ? v.corCabelo : escuro(v.corCabelo, .72); c.stroke(); c.restore();
  }
  // nariz
  cam(c, () => { c.moveTo(m * 1.22 - 5, 26 + my); c.quadraticCurveTo(m * 1.22 + (m >= 0 ? 25 : -25), 44 + my, m * 1.22 - 7, 50 + my); }); c.lineWidth = 9; c.strokeStyle = TINTA; c.lineCap = 'round'; c.stroke();
  // barba por baixo da boca
  if (v.barba === 'cheia') { cam(c, () => { c.moveTo(-182, 8); c.bezierCurveTo(-184, 130, -120, 208, 0, 208); c.bezierCurveTo(120, 208, 184, 130, 182, 8); c.quadraticCurveTo(140 + m * .4, 70, 74 + m, 62); c.quadraticCurveTo(m, 46, -74 + m, 62); c.quadraticCurveTo(-140 + m * .4, 70, -182, 8); }); pinta(c, v.corCabelo, 10); }
  // boca
  const mx = m * 1.12, by = 98 + my, w = 58 * p.bocaL, ab2 = Math.max(p.bocaA, fala * .62), cur = p.sorriso * 30;
  if (ab2 > .08) {
    const h = 15 + ab2 * 52;
    const bo = (c2) => { c2.moveTo(mx - w, by - cur * .6); c2.quadraticCurveTo(mx, by - cur * .6 - (p.sorriso < 0 ? h * .8 : 5), mx + w, by - cur * .6); c2.bezierCurveTo(mx + w * .95, by + h, mx - w * .95, by + h, mx - w, by - cur * .6); };
    cam(c, bo); c.fillStyle = '#5d1526'; c.fill();
    corte(c, bo, () => { elip(c, mx, by + h * .92, w * .62, h * .46); c.fillStyle = '#e8616a'; c.fill(); if (p.dentes > .4 || p.sorriso > .3) { c.fillStyle = '#fff'; c.fillRect(mx - w, by - 60 - cur * .5, w * 2, 60 + h * .2); } });
    cam(c, bo); pinta(c, null, 11);
  } else { cam(c, () => { c.moveTo(mx - w, by - cur * .5); c.quadraticCurveTo(mx, by + cur * 1.15, mx + w, by - cur * .5); }); c.lineWidth = 12; c.lineCap = 'round'; c.strokeStyle = TINTA; c.stroke(); }
  if (v.barba === 'bigode') { cam(c, () => { c.moveTo(mx, 62 + my); c.bezierCurveTo(mx + 40, 46 + my, mx + 84, 64 + my, mx + 92, 94 + my); c.bezierCurveTo(mx + 54, 88 + my, mx + 24, 92 + my, mx, 80 + my); c.bezierCurveTo(mx - 24, 92 + my, mx - 54, 88 + my, mx - 92, 94 + my); c.bezierCurveTo(mx - 84, 64 + my, mx - 40, 46 + my, mx, 62 + my); }); pinta(c, v.corCabelo, 8); }
  if (v.barba === 'rala') { c.fillStyle = v.corCabelo; c.globalAlpha = .5; for (let i = 0; i < 26; i++) { const a = .5 + rnd(i) * 2.1; elip(c, Math.cos(a) * 150 + m * .3, 40 + Math.sin(a) * 104, 4, 5); c.fill(); } c.globalAlpha = 1; }
  // óculos
  if (v.oculos) for (const s of [-1, 1]) {
    const x = m + s * ex * (1 - Math.abs(m) / 520);
    cam(c, () => v.oculos === 'redondo' ? c.arc(x, ey, 58, 0, 7) : c.roundRect(x - 60, ey - 44, 120, 88, v.oculos === 'sol' ? 30 : 16));
    if (v.oculos === 'sol') { pinta(c, '#231d2e', 10); linha(c, [[x - 26, ey + 10], [x - 4, ey - 22]], 9, 'rgba(255,255,255,.5)'); } else { c.fillStyle = 'rgba(190,225,255,.22)'; c.fill(); pinta(c, null, 10); }
    linha(c, [[x - s * 58, ey - 6], [m + s * 8, ey - 14]], 10);
  }
  if (p.suor > .05) { const y = -92 + (p._t * 40 % 46); c.globalAlpha = Math.min(1, p.suor); cam(c, () => { c.moveTo(138, y - 44); c.bezierCurveTo(168, y, 168, y + 28, 138, y + 28); c.bezierCurveTo(108, y + 28, 108, y, 138, y - 44); }); pinta(c, '#8fd6ff', 8); c.globalAlpha = 1; }
  if (p.choro > .05) for (const s of [-1, 1]) { const x = m + s * 92; cam(c, () => { c.moveTo(x - 13, ey + 24); c.quadraticCurveTo(x + s * 10, 80, x + s * 4 - 12, 148); c.lineTo(x + s * 4 + 16, 148); c.quadraticCurveTo(x + s * 24, 80, x + 13, ey + 24); }); c.globalAlpha = p.choro * .9; c.fillStyle = '#8fd6ff'; c.fill(); c.globalAlpha = 1; }
};

/** objetos que cabem na mão; (0,0) é a palma */
export const OBJETO = {
  celular: (c) => { cam(c, () => c.roundRect(-34, -104, 68, 124, 12)); pinta(c, '#23222c', 9); cam(c, () => c.roundRect(-25, -94, 50, 102, 5)); c.fillStyle = '#7fd3ff'; c.fill(); },
  cafe: (c) => { cam(c, () => { c.moveTo(-34, -78); c.lineTo(34, -78); c.lineTo(26, 18); c.lineTo(-26, 18); c.closePath(); }); pinta(c, '#fff', 9); cam(c, () => c.rect(-31, -50, 62, 36)); c.fillStyle = '#c67b45'; c.fill(); cam(c, () => c.roundRect(-40, -92, 80, 18, 6)); pinta(c, '#4b342a', 8); },
  papel: (c) => { cam(c, () => c.rect(-58, -130, 116, 150)); pinta(c, '#fff', 9); for (let i = 0; i < 5; i++) linha(c, [[-38, -104 + i * 24], [i % 2 ? 22 : 38, -104 + i * 24]], 6, '#9aa3b5'); },
  martelo: (c) => { linha(c, [[0, 30], [0, -130]], 26); linha(c, [[0, 30], [0, -130]], 12, '#c98e54'); cam(c, () => c.roundRect(-56, -176, 112, 52, 10)); pinta(c, '#9aa3b5', 10); },
  mala: (c) => { cam(c, () => c.roundRect(-84, 14, 168, 120, 14)); pinta(c, '#8a5434', 10); cam(c, () => c.roundRect(-30, -8, 60, 26, 10)); pinta(c, null, 10); linha(c, [[-84, 62], [84, 62]], 7); },
  lanterna: (c) => { cam(c, () => c.roundRect(-18, -60, 36, 90, 8)); pinta(c, '#3a3f4d', 9); cam(c, () => { c.moveTo(-18, -60); c.lineTo(-34, -96); c.lineTo(34, -96); c.lineTo(18, -60); }); pinta(c, '#f5d457', 9); },
  microfone: (c) => { linha(c, [[0, 34], [0, -50]], 30); linha(c, [[0, 34], [0, -50]], 14, '#3a3f4d'); elip(c, 0, -80, 32, 36); pinta(c, '#9aa3b5', 10); },
  binoculo: (c) => { for (const s of [-1, 1]) { cam(c, () => c.roundRect(s * 34 - 28, -70, 56, 92, 12)); pinta(c, '#2f3440', 10); } },
  chave: (c) => { elip(c, 0, -64, 26, 26); pinta(c, '#f0c443', 10); linha(c, [[0, -40], [0, 24], [18, 24]], 16); linha(c, [[0, -40], [0, 24], [18, 24]], 6, '#f0c443'); },
  dinheiro: (c) => { for (let i = 2; i >= 0; i--) { c.save(); c.rotate(i * .2 - .2); cam(c, () => c.roundRect(-30, -134, 60, 124, 5)); pinta(c, '#7cc77f', 8); elip(c, 0, -72, 14, 18); pinta(c, null, 6); c.restore(); } },
};

export function desenha(c, v0, p, fala = 0, ferro = null) {
  const v = { ...VISUAL, ...v0 }; v.pelex = PELE[v.pele] || v.pele;
  const tra = v.roupa === 'astronauta', m = p.vira * 62, my = p.cabY * .4, R = ROUPA[v.roupa];
  if (!R) throw new Error(`roupa "${v.roupa}" não existe: ${Object.keys(ROUPA).join(' ')}`);
  if (!CABELO[v.cabelo]) throw new Error(`cabelo "${v.cabelo}" não existe: ${Object.keys(CABELO).join(' ')}`);
  if (v.chapeu && !CHAPEU[v.chapeu]) throw new Error(`chapéu "${v.chapeu}" não existe: ${Object.keys(CHAPEU).join(' ')}`);
  const corpoCor = tra ? '#f1f3f7' : v.cor, maoCor = tra ? v.cor : v.pelex;
  c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, W, H); c.translate(OX, OY); c.lineJoin = 'round'; c.lineCap = 'round';
  const tx = p.treme ? (rnd(Math.floor(p._t * 24)) - .5) * 12 * p.treme : 0;
  c.translate(p.x + tx, p.y);
  const desce = p.agacha * 170 + (p.sentado ? 150 : 0);
  // pernas (do quadril, sem inclinar)
  const quad = -268 + desce, saia = v.roupa === 'vestido' || v.roupa === 'jaleco';
  const pernas = () => { for (const s of [-1, 1]) {
    const fx = s < 0 ? p.peX : p.pdX, fy = s < 0 ? p.peY : p.pdY;
    const j = dobra(s * 50, quad, fx + (p.sentado ? 120 : 0), fy - 34, 121, 121, p.vira >= 0 ? -1 : 1);
    membro(c, s * 50, quad, j, 52, v.roupa === 'vestido' ? v.pelex : tra ? corpoCor : v.calca, tra ? corpoCor : v.roupa === 'vestido' ? v.pelex : v.calca, 1);
    pe(c, j.ex, j.ey + 34, tra ? v.cor : v.tenis, Math.abs(p.vira) > .5 ? Math.sign(p.vira) : s);
  } };
  pernas();
  // daqui para cima inclina e estica
  c.save(); c.translate(0, quad); c.rotate(p.lean * Math.PI / 180); c.scale(1 - p.espicha * .7 - p._resp * .006, 1 + p.espicha + p._resp * .012); c.translate(0, 268);
  const cabT = (f) => { c.save(); c.translate(p.cabX + p.vira * 10, -712 + p.cabY); c.rotate(p.cab * Math.PI / 180); if (v.crianca) c.scale(1.1, 1.1); f(); c.restore(); };
  const [cAtras, cFrente] = CABELO[v.cabelo];
  cabT(() => { if (cAtras && !(v.chapeu === 'astronauta')) { cam(c, (k) => cAtras(k)); pinta(c, escuro(v.corCabelo, .8)); } });
  const braco = (s) => {
    const hx = s < 0 ? p.eX : p.dX, hy = s < 0 ? p.eY : p.dY, ax = s * 102, ay = -508;
    const cima = hy < ay;
    const j = dobra(ax, ay, hx, hy, 158, 158, cima || hx * s > 150 ? s : -s);
    membro(c, ax, ay, j, 48, corpoCor, R[0] >= .9 ? corpoCor : v.pelex, R[0] >= .9 ? 1 : R[0]);
    const ang = Math.atan2(j.ey - j.my, j.ex - j.mx) - Math.PI / 2;
    const f = ferro && ferro[s < 0 ? 'e' : 'd'];
    if (f) { c.save(); c.translate(j.ex, j.ey); if (f === 'lanterna') c.rotate(ang + Math.PI); (typeof f === 'function' ? f : OBJETO[f])(c); c.restore(); }
    mao(c, j.ex, j.ey, ang, maoCor, s);
    if (tra) { c.save(); c.translate(lerp(j.mx, j.ex, .72), lerp(j.my, j.ey, .72)); c.rotate(ang); linha(c, [[-24, 0], [24, 0]], 14, v.cor); c.restore(); }
  };
  if (!p.eFrente) braco(-1); if (!p.dFrente) braco(1);
  // tronco
  if (tra) { cam(c, () => c.roundRect(-160, -560, 320, 250, 50)); pinta(c, '#c9ced8'); }
  if (saia) { cam(c, () => { c.moveTo(-106, -330); c.lineTo(-150, v.roupa === 'jaleco' ? -150 : -130); c.quadraticCurveTo(0, -104, 150, v.roupa === 'jaleco' ? -150 : -130); c.lineTo(106, -330); }); pinta(c, corpoCor); if (v.roupa === 'jaleco') linha(c, [[0, -300], [0, -132]]); }
  cam(c, TRONCO); pinta(c, corpoCor, 0);
  corte(c, TRONCO, () => { R[1](c, v, m * .35); c.fillStyle = 'rgba(25,10,50,.16)'; c.fillRect(p.vira >= 0 ? -150 : 78, -620, 72, 420); });
  if (saia) { cam(c, () => { c.moveTo(-112, -262); c.quadraticCurveTo(-126, -350, -124, -470); c.quadraticCurveTo(-122, -545, -70, -562); c.quadraticCurveTo(0, -584, 70, -562); c.quadraticCurveTo(122, -545, 124, -470); c.quadraticCurveTo(126, -350, 112, -262); }); pinta(c, null); } else { cam(c, TRONCO); pinta(c, null); }
  const altoE = p.eY < -535, altoD = p.dY < -535;
  if (p.eFrente && !altoE) braco(-1); if (p.dFrente && !altoD) braco(1);
  // cabeça
  cabT(() => {
    if (!cAtras || v.cabelo === 'coque' || v.cabelo === 'rabo') for (const s of [-1, 1]) { elip(c, s * 182 - m * .22, 18, 32, 40); pinta(c, v.pelex); if (v.brinco) { elip(c, s * 190 - m * .2, 66, 12, 12); pinta(c, '#f3c73e', 6); } }
    cam(c, CABECA); pinta(c, v.pelex, 0);
    corte(c, CABECA, () => { c.fillStyle = 'rgba(120,30,50,.13)'; cam(c, () => { const s = p.vira >= 0 ? -1 : 1; c.ellipse(s * 330, 30, 210, 330, 0, 0, 7); }); c.fill(); });
    cam(c, CABECA); pinta(c, null);
    rosto(c, v, p, m, my, fala);
    const comChapeu = v.chapeu && v.chapeu !== 'fone' && v.chapeu !== 'astronauta' && v.chapeu !== 'coroa';
    if (cFrente) { c.save(); if (comChapeu) { c.beginPath(); c.rect(-400, -140, 800, 700); c.clip(); } cam(c, (k) => cFrente(k, m)); pinta(c, v.corCabelo); if (v.cabelo === 'cacheado') { cam(c, (k) => { k.moveTo(-158, -66); k.bezierCurveTo(-190, -240, 190, -240, 158, -66); k.quadraticCurveTo(120, -110, 60 + m, -122); k.quadraticCurveTo(m, -134, -60 + m, -122); k.quadraticCurveTo(-120, -110, -158, -66); }); c.fillStyle = v.corCabelo; c.fill(); } c.restore(); }
    if (v.chapeu) CHAPEU[v.chapeu](c, v, m);
    if (v.chapeu === 'astronauta') { elip(c, 0, -30, 252, 248); c.fillStyle = 'rgba(170,215,255,.2)'; c.fill(); pinta(c, null, 13); c.beginPath(); c.arc(0, -30, 216, Math.PI * 1.1, Math.PI * 1.42); c.lineWidth = 18; c.strokeStyle = 'rgba(255,255,255,.75)'; c.stroke(); cam(c, () => c.roundRect(-150, 186, 300, 42, 20)); pinta(c, v.cor); }
  });
  if (p.eFrente && altoE) braco(-1); if (p.dFrente && altoD) braco(1);
  c.restore();
}

/** O boneco dentro da cena. altura em metros (adulto 1,75). */
export class Boneco {
  constructor(visual, { altura, tinta = '#ffffff', q = 1 } = {}) {
    this.v = { ...VISUAL, ...visual }; this.alt = altura || (this.v.crianca ? 1.2 : 1.75);
    this.cv = document.createElement('canvas'); this.q = q; this.cv.width = W * q; this.cv.height = H * q; this.full = q === 1 ? null : document.createElement('canvas');
    if (this.full) { this.full.width = W; this.full.height = H; }
    this.c = (this.full || this.cv).getContext('2d');
    this.tex = new T.CanvasTexture(this.cv); this.tex.colorSpace = T.SRGBColorSpace; this.tex.anisotropy = 4;
    const u = this.alt / 935, g = new T.PlaneGeometry(W * u, H * u); g.translate(0, (H / 2 - (H - OY)) * u, 0);
    this.mat = new T.MeshBasicMaterial({ map: this.tex, alphaTest: .5, side: T.DoubleSide, color: tinta, toneMapped: false, alphaToCoverage: true });
    this.mesh = new T.Mesh(g, this.mat); this.mesh.castShadow = true;
    this.obj = new T.Group(); this.obj.add(this.mesh); this.obj.userData.boneco = this;
    this.ferro = null; this.ultimo = '';
  }
  /** Redesenha. A atuação anda a 12 quadros por segundo (como desenho animado), a câmera continua lisa. */
  desenha(t, p, { fala = false } = {}) {
    const q = Math.floor(t * 12 + 1e-4) / 12, s = this.v.semente;
    const ciclo = 2.6 + rnd(s) * 1.6, k = (q + s * 1.37) % ciclo;
    const pp = { ...p, _t: q, _resp: Math.sin((q + s) * 2.2), _pisca: k < .09 ? .1 : k < .17 ? .5 : 1 };
    desenha(this.c, this.v, pp, fala ? (fala === true ? boca(q) : fala) : 0, this.ferro);
    if (this.full) { const d = this.cv.getContext('2d'); d.clearRect(0, 0, this.cv.width, this.cv.height); d.drawImage(this.full, 0, 0, this.cv.width, this.cv.height); }
    this.tex.needsUpdate = true;
  }
  /** Vira o plano para a câmera (só no eixo vertical, para o pé ficar no chão). */
  encara(cam) { if (this.fixo) return; const a = new T.Vector3(); this.obj.getWorldPosition(a); const q = new T.Quaternion(); this.obj.parent?.getWorldQuaternion(q); const e = new T.Euler().setFromQuaternion(q, 'YXZ'); this.mesh.rotation.y = Math.atan2(cam.position.x - a.x, cam.position.z - a.z) - e.y; }
}
