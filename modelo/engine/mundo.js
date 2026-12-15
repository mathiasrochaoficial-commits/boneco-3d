// O mundo 3D: materiais, luz, céu e peças prontas de cenário. Medidas em metros; chão em y = 0.
import * as T from 'three';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { rnd, lerp } from './base.js';
export { T };

// ---------- texturas pintadas na hora ----------
const guarda = new Map();
export const textura = (chave, w, h, pinta, rep) => {
  const k = chave + '|' + (rep || '');
  if (guarda.has(k)) return guarda.get(k);
  const c = document.createElement('canvas'); c.width = w; c.height = h; pinta(c.getContext('2d'), w, h);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8;
  if (rep) { t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(...rep); }
  guarda.set(k, t); return t;
};
const tom = (hex, k) => { const c = new T.Color(hex); c.r *= k; c.g *= k; c.b *= k; return '#' + c.getHexString(); };
const sujeira = (x, w, h, n, f = .07, s = 1) => { for (let i = 0; i < n; i++) { x.fillStyle = rnd(i * 1.7 + s) > .5 ? `rgba(0,0,0,${f * rnd(i + s)})` : `rgba(255,255,255,${f * rnd(i + s)})`; const r = rnd(i * 3.3 + s) * w * .09 + 2; x.beginPath(); x.ellipse(rnd(i * 5.1 + s) * w, rnd(i * 7.7 + s) * h, r, r * (.2 + rnd(i * 9) * .6), rnd(i) * 3, 0, 7); x.fill(); } };
export const TEX = {
  tijolo: (cor = '#a9503c', rep = [1, 1]) => textura('tij' + cor, 512, 512, (x, w, h) => { x.fillStyle = tom(cor, .62); x.fillRect(0, 0, w, h); for (let j = 0; j < 16; j++) for (let i = -1; i < 8; i++) { x.fillStyle = tom(cor, .82 + rnd(i * 13 + j * 7 + 2) * .34); x.fillRect(i * 64 + (j % 2) * 32 + 2, j * 32 + 2, 60, 28); } sujeira(x, w, h, 60); }, rep),
  concreto: (cor = '#b9b4aa', rep = [1, 1]) => textura('con' + cor, 512, 512, (x, w, h) => { x.fillStyle = cor; x.fillRect(0, 0, w, h); sujeira(x, w, h, 260, .09); }, rep),
  asfalto: (rep = [1, 1]) => textura('asf', 512, 512, (x, w, h) => { x.fillStyle = '#5b5a60'; x.fillRect(0, 0, w, h); sujeira(x, w, h, 200, .08, 4); for (let i = 0; i < 2600; i++) { x.fillStyle = rnd(i) > .5 ? 'rgba(255,255,255,.07)' : 'rgba(0,0,0,.12)'; x.fillRect(rnd(i * 2.1) * w, rnd(i * 3.7) * h, 3, 3); } }, rep),
  madeira: (cor = '#a9713f', rep = [1, 1]) => textura('mad' + cor, 512, 512, (x, w, h) => { for (let i = 0; i < 4; i++) { x.fillStyle = tom(cor, .86 + rnd(i + 5) * .28); x.fillRect(i * 128, 0, 128, h); x.strokeStyle = tom(cor, .66); x.lineWidth = 2; for (let k = 0; k < 7; k++) { x.beginPath(); const a = i * 128 + 12 + k * 17; x.moveTo(a, 0); x.bezierCurveTo(a + rnd(k + i) * 16 - 8, h * .3, a + rnd(k * 2 + i) * 16 - 8, h * .7, a, h); x.stroke(); } x.fillStyle = tom(cor, .45); x.fillRect(i * 128, 0, 4, h); } }, rep),
  azulejo: (a = '#f2efe8', b = '#2a2833', rep = [1, 1]) => textura('azu' + a + b, 512, 512, (x, w, h) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { x.fillStyle = (i + j) % 2 ? a : b; x.fillRect(i * 128, j * 128, 128, 128); x.strokeStyle = 'rgba(0,0,0,.25)'; x.lineWidth = 3; x.strokeRect(i * 128, j * 128, 128, 128); } }, rep),
  metal: (cor = '#8d97a8', rep = [1, 1]) => textura('met' + cor, 512, 512, (x, w, h) => { x.fillStyle = cor; x.fillRect(0, 0, w, h); for (let i = 0; i < 300; i++) { x.fillStyle = `rgba(255,255,255,${rnd(i) * .06})`; x.fillRect(0, rnd(i * 3) * h, w, 1 + rnd(i * 2) * 2); } x.strokeStyle = tom(cor, .6); x.lineWidth = 6; x.strokeRect(0, 0, w, h); for (const [a, b] of [[28, 28], [484, 28], [28, 484], [484, 484]]) { x.fillStyle = tom(cor, .6); x.beginPath(); x.arc(a, b, 9, 0, 7); x.fill(); x.fillStyle = tom(cor, 1.3); x.beginPath(); x.arc(a - 2, b - 3, 5, 0, 7); x.fill(); } }, rep),
  grama: (cor = '#6fa64a', rep = [1, 1]) => textura('gra' + cor, 512, 512, (x, w, h) => { x.fillStyle = cor; x.fillRect(0, 0, w, h); for (let i = 0; i < 2400; i++) { x.strokeStyle = tom(cor, .75 + rnd(i) * .55); x.lineWidth = 3; const a = rnd(i * 2.3) * w, b = rnd(i * 4.1) * h; x.beginPath(); x.moveTo(a, b); x.lineTo(a + rnd(i) * 8 - 4, b - 12); x.stroke(); } }, rep),
  terra: (cor = '#8a5f3d', rep = [1, 1]) => textura('ter' + cor, 512, 512, (x, w, h) => { x.fillStyle = cor; x.fillRect(0, 0, w, h); sujeira(x, w, h, 320, .13, 9); }, rep),
  papel: (cor = '#4f7d78', rep = [1, 1]) => textura('pap' + cor, 256, 256, (x, w, h) => { x.fillStyle = cor; x.fillRect(0, 0, w, h); x.fillStyle = tom(cor, .88); for (let i = 0; i < 4; i++) x.fillRect(i * 64, 0, 30, h); }, rep),
  fachada: ({ cor = '#b86a4f', cols = 4, linhas = 6, acesas = .25, noite = false, estilo = 'tijolo', s = 1 } = {}) => textura(['fac', cor, cols, linhas, acesas, noite, estilo, s].join(), cols * 128, linhas * 160, (x, w, h) => {
    x.fillStyle = cor; x.fillRect(0, 0, w, h);
    if (estilo === 'tijolo') for (let j = 0; j < h / 12; j++) for (let i = -1; i < w / 26; i++) { x.fillStyle = tom(cor, .84 + rnd(i * 3 + j * 17 + s) * .26); x.fillRect(i * 26 + (j % 2) * 13, j * 12, 25, 11); } else sujeira(x, w, h, 80, .06, s);
    for (let i = 0; i < cols; i++) for (let j = 0; j < linhas; j++) {
      const a = i * 128, b = j * 160, on = rnd(i * 7 + j * 13 + s * 3) < acesas;
      if (estilo === 'vidro') { const g = x.createLinearGradient(a, b, a + 128, b + 160); on ? (g.addColorStop(0, '#ffe7a6'), g.addColorStop(1, '#ffcf6b')) : (g.addColorStop(0, noite ? '#22304f' : '#a9d3ea'), g.addColorStop(.5, noite ? '#172138' : '#5f97bd'), g.addColorStop(1, noite ? '#22304f' : '#7fb6d6')); x.fillStyle = g; x.fillRect(a + 4, b + 5, 120, 150); continue; }
      x.fillStyle = tom(cor, .55); x.fillRect(a + 26, b + 26, 76, 108); x.fillStyle = '#efe6d6'; x.fillRect(a + 22, b + 132, 84, 10); x.fillRect(a + 22, b + 18, 84, 9);
      const g = x.createLinearGradient(a, b + 30, a + 80, b + 130); on ? (g.addColorStop(0, '#fff0bd'), g.addColorStop(1, '#ffc65e')) : (g.addColorStop(0, noite ? '#2a3858' : '#8fb9d2'), g.addColorStop(.5, noite ? '#1a2440' : '#4f7690'), g.addColorStop(1, noite ? '#26324f' : '#7aa5bf'));
      x.fillStyle = g; x.fillRect(a + 32, b + 32, 64, 96); x.fillStyle = '#efe6d6'; x.fillRect(a + 32, b + 77, 64, 6); x.fillRect(a + 61, b + 32, 6, 96);
    }
  }),
};

// ---------- materiais e formas ----------
export const mat = (cor = '#ffffff', { tex, aspero = .85, metal = 0, brilha = 0, luz, vidro, dupla } = {}) =>
  new T.MeshStandardMaterial({ color: tex ? '#ffffff' : cor, map: tex || null, roughness: aspero, metalness: metal, emissive: brilha ? (luz || cor) : '#000', emissiveMap: brilha && tex ? tex : null, emissiveIntensity: brilha, transparent: !!vidro, opacity: vidro || 1, side: dupla ? T.DoubleSide : T.FrontSide, depthWrite: !vidro });
const M = (m) => typeof m === 'string' ? mat(m) : m;
const pronto = (g, m, x = 0, y = 0, z = 0) => { const o = new T.Mesh(g, Array.isArray(m) ? m.map(M) : M(m)); o.position.set(x, y, z); const t = Array.isArray(m) ? false : M(m).transparent; o.castShadow = !t; o.receiveShadow = true; return o; };
/** caixa apoiada em y (y = base) */
export const caixa = (w, h, d, m, x = 0, y = 0, z = 0) => pronto(new T.BoxGeometry(w, h, d), m, x, y + h / 2, z);
export const macia = (w, h, d, m, x = 0, y = 0, z = 0, r = .06) => pronto(new RoundedBoxGeometry(w, h, d, 3, Math.min(r, w / 2.01, h / 2.01, d / 2.01)), m, x, y + h / 2, z);
export const cilindro = (r, h, m, x = 0, y = 0, z = 0, r2 = r, seg = 24) => pronto(new T.CylinderGeometry(r2, r, h, seg), m, x, y + h / 2, z);
export const bola = (r, m, x = 0, y = 0, z = 0, seg = 28) => pronto(new T.SphereGeometry(r, seg, Math.round(seg * .7)), m, x, y, z);
export const plano = (w, h, m, x = 0, y = 0, z = 0) => pronto(new T.PlaneGeometry(w, h), m, x, y, z);
export const tubo = (pts, r, m) => pronto(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map((p) => new T.Vector3(...p))), 48, r, 10), m);
export const torno = (perfil, m, seg = 32) => pronto(new T.LatheGeometry(perfil.map((p) => new T.Vector2(...p)), seg), m);
/** recorte 2D com espessura: pts em metros, no plano XY */
export const extruda = (pts, d, m, { curva = 0 } = {}) => { const s = new T.Shape(pts.map((p) => new T.Vector2(...p))); const g = new T.ExtrudeGeometry(s, { depth: d, bevelEnabled: curva > 0, bevelSize: curva, bevelThickness: curva, bevelSegments: 3 }); g.translate(0, 0, -d / 2); return pronto(g, m); };
export const grupo = (...f) => { const g = new T.Group(); f.flat().filter(Boolean).forEach((o) => g.add(o)); return g; };
export const em = (o, x = 0, y = 0, z = 0, ry = 0, s = 1) => { o.position.set(x, y, z); o.rotation.y = ry; o.scale.setScalar(s); return o; };
/** contorno de nanquim em volta de um objeto 3D, para ele combinar com o traço dos bonecos */
export const contorno = (obj, esp = .018, cor = '#1d1626') => {
  const alvo = []; obj.traverse((o) => { if (o.isMesh && !o.userData.tinta && !o.material.transparent) alvo.push(o); });
  for (const o of alvo) {
    let g = o.geometry.clone(); for (const a of Object.keys(g.attributes)) if (a !== 'position') g.deleteAttribute(a);
    g = mergeVertices(g, 1e-3); g.computeVertexNormals();
    const p = g.attributes.position, n = g.attributes.normal; for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) + n.getX(i) * esp, p.getY(i) + n.getY(i) * esp, p.getZ(i) + n.getZ(i) * esp);
    const m = new T.Mesh(g, new T.MeshBasicMaterial({ color: cor, side: T.BackSide })); m.userData.tinta = true; o.add(m);
  }
  return obj;
};
/** muitas cópias iguais e baratas: lugares = [[x,y,z,ry,escala], ...] */
export const copias = (malha, lugares) => { const i = new T.InstancedMesh(malha.geometry, malha.material, lugares.length), o = new T.Object3D(); lugares.forEach(([x, y, z, ry = 0, s = 1], k) => { o.position.set(x, y, z); o.rotation.set(0, ry, 0); o.scale.setScalar(s); o.updateMatrix(); i.setMatrixAt(k, o.matrix); }); i.castShadow = i.receiveShadow = true; return i; };

// ---------- texto dentro do mundo ----------
export const letreiro = (linhas, { w = 2, h = 1, fundo = '#c8323c', cor = '#ffffff', borda = '#ffffff', fonte = "'Archivo Black'", brilha = 0, px = 360 } = {}) => {
  const ls = [].concat(linhas), c = document.createElement('canvas'); c.width = Math.round(w * px); c.height = Math.round(h * px);
  const x = c.getContext('2d'), t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8;
  const m = mat('#fff', { tex: t, aspero: .6, brilha }), o = plano(w, h, m); o.castShadow = false;
  o.escreve = (novas) => {
    const l = [].concat(novas).map(String); if (o.txt === l.join('\n')) return o; o.txt = l.join('\n');
    x.fillStyle = fundo; x.fillRect(0, 0, c.width, c.height); const b = Math.min(c.width, c.height) * .045;
    if (borda) { x.strokeStyle = borda; x.lineWidth = b; x.strokeRect(b * 1.3, b * 1.3, c.width - b * 2.6, c.height - b * 2.6); }
    const util = c.height - b * 6; let f = util / l.length * .84; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = cor;
    x.font = `${f}px ${fonte}`; const mx = Math.max(...l.map((s) => x.measureText(s).width)); f *= Math.min(1, (c.width - b * 7) / mx); x.font = `${f}px ${fonte}`;
    l.forEach((s, i) => x.fillText(s, c.width / 2, c.height / 2 + (i - (l.length - 1) / 2) * util / l.length + f * .04)); t.needsUpdate = true; return o;
  };
  return o.escreve(ls);
};
/** tela (monitor, celular, painel) que você redesenha a cada quadro: tela.pinta((ctx,w,h)=>{...}) */
export const tela = (w, h, { brilha = .9, px = 420 } = {}) => { const c = document.createElement('canvas'); c.width = Math.round(w * px); c.height = Math.round(h * px); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; const m = new T.MeshBasicMaterial({ map: t, toneMapped: false, color: new T.Color(brilha, brilha, brilha) }), o = plano(w, h, m); o.castShadow = false; o.pinta = (f) => { const x = c.getContext('2d'); x.save(); f(x, c.width, c.height); x.restore(); t.needsUpdate = true; return o; }; return o; };

// ---------- peças prontas ----------
export const predio = ({ w = 8, h = 14, d = 8, cor = '#b86a4f', estilo = 'tijolo', noite = false, acesas = noite ? .4 : .04, s = 1, topo = true } = {}) => {
  const cols = Math.max(1, Math.round(w / 2)), lin = Math.max(1, Math.round(h / 2.5)), cd = Math.max(1, Math.round(d / 2));
  const f = (c, k) => { const t = TEX.fachada({ cor, cols: Math.min(c, 8), linhas: Math.min(lin, 10), acesas, noite, estilo, s: s + k }).clone(); t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(c / Math.min(c, 8), lin / Math.min(lin, 10)); t.needsUpdate = true; return mat('#fff', { tex: t, aspero: estilo === 'vidro' ? .25 : .85, brilha: noite ? .55 : 0, luz: '#ffffff' }); };
  const fr = f(cols, 0), la = f(cd, 3), te = mat(tom(cor, .7));
  const g = grupo(caixa(w, h, d, [la, la, te, te, fr, fr]));
  if (topo) { g.add(caixa(w + .4, .5, d + .4, tom(cor, .8), 0, h, 0)); if (rnd(s) > .45) g.add(cilindro(.9, 1.6, '#8a6a4c', w * .2, h + 1.1, 0), cilindro(1.05, .8, '#5d4836', w * .2, h + 2.7, 0, .05)); else g.add(caixa(1.6, 1, 1.4, '#9aa0a8', -w * .2, h + .5, 0)); }
  return g;
};
const CORES = ['#b4563f', '#c98a5a', '#8f4a3c', '#3f8f88', '#d8b98c', '#7f8aa0', '#a6a29a', '#5c7f9e'];
/** rua reta ao longo de z, com calçadas e prédios dos dois lados. Passe { noite } e, se quiser, sem:['esq'|'dir'] */
export const rua = ({ comp = 120, larg = 9, noite = false, s = 1, sem = [], alto = [9, 26] } = {}) => {
  const g = grupo(plano(larg, comp, mat('#fff', { tex: TEX.asfalto([larg / 4, comp / 4]), aspero: .95 })));
  g.children[0].rotation.x = -Math.PI / 2;
  const tr = []; for (let z = -comp / 2; z < comp / 2; z += 4) tr.push([0, .012, z]);
  g.add(copias(caixa(.14, .004, 2, '#f1ede2'), tr));
  for (const k of [-1, 1]) {
    const lado = k < 0 ? 'esq' : 'dir';
    g.add(caixa(.12, .006, comp, '#f0c443', k * (larg / 2 - .5), .008, 0), caixa(3.4, .16, comp, mat('#fff', { tex: TEX.concreto('#c9c4b8', [1.5, comp / 2.4]) }), k * (larg / 2 + 1.7), 0, 0), caixa(.18, .19, comp, '#a9a498', k * (larg / 2 + .09), 0, 0));
    if (sem.includes(lado)) continue;
    let z = -comp / 2, i = 0; while (z < comp / 2) { const w = 7 + rnd(s * 9 + i * 3 + k) * 5, h = lerp(alto[0], alto[1], rnd(s * 5 + i * 7 + k) ** 1.6); const p = predio({ w, h, d: 9, cor: CORES[Math.floor(rnd(s + i * 11 + k * 5) * CORES.length)], noite, s: i + s * 3 + k, estilo: rnd(i * 5 + s + k) > .74 ? 'vidro' : 'tijolo' }); p.rotation.y = k < 0 ? Math.PI / 2 : -Math.PI / 2; p.position.set(k * (larg / 2 + 3.4 + 4.5), 0, z + w / 2); g.add(p); z += w + (rnd(i) > .8 ? 2.5 : .15); i++; }
  }
  return g;
};
export const cidadeLonge = ({ n = 70, raio = [70, 170], noite = false, s = 3, alto = [12, 60] } = {}) => { const g = new T.Group(), tipos = [0, 1, 2, 3].map((k) => mat('#fff', { tex: TEX.fachada({ cor: noite ? ['#26304a', '#2f2b47', '#1f2b40', '#33304d'][k] : ['#a9b3c2', '#c2a796', '#8fa3b5', '#b9b0a4'][k], cols: 5, linhas: 10, noite, acesas: noite ? .42 : .02, estilo: k % 2 ? 'vidro' : 'liso', s: k }), brilha: noite ? .6 : 0, luz: '#fff' })); for (let i = 0; i < n; i++) { const a = rnd(i * 3 + s) * 6.283, r = lerp(raio[0], raio[1], rnd(i * 7 + s)), w = 7 + rnd(i * 2 + s) * 9, h = lerp(alto[0], alto[1], rnd(i * 5 + s) ** 2); const b = caixa(w, h, w, tipos[i % 4], Math.sin(a) * r, 0, Math.cos(a) * r); b.rotation.y = rnd(i) * 1.5; b.castShadow = false; g.add(b); } return g; };
/** carro: frente para +z. tipo: 'sedan' | 'suv' | 'taxi' | 'policia'. g.rodas e g.portas para animar */
export const carro = ({ cor = '#d6453d', tipo = 'sedan' } = {}) => {
  if (tipo === 'taxi') cor = '#f5c21b'; if (tipo === 'policia') cor = '#f4f4f2';
  const alto = tipo === 'suv' ? .16 : 0, L = mat(cor, { aspero: .32, metal: .15 }), V = mat('#24313f', { aspero: .12, metal: .3 }), P = mat('#1c1b22', { aspero: .7 });
  const per = [[-2.12, .34], [-2.16, .82 + alto], [-1.95, .96 + alto], [-1.1, 1.0 + alto], [.95, .98 + alto], [1.95, .84 + alto], [2.14, .66], [2.14, .34]];
  const cab = [[-1.62, .94 + alto], [-1.05, 1.44 + alto * 1.6], [.18, 1.48 + alto * 1.6], [1.02, .94 + alto]];
  const c1 = extruda(per, 1.6, L, { curva: .09 }), c2 = extruda(cab, 1.36, V, { curva: .06 });
  const teto = extruda([[-1.02, 1.5 + alto * 1.6], [-.98, 1.54 + alto * 1.6], [.1, 1.57 + alto * 1.6], [.16, 1.52 + alto * 1.6]], 1.4, L, { curva: .03 });
  const g = grupo(c1, c2, teto); for (const x of [-.46, .0]) g.add(caixa(.07, .54 + alto, 1.49, L, x - .02, .96 + alto, 0)); g.children.forEach((o) => { o.rotation.y = -Math.PI / 2; if (o.geometry.type === 'BoxGeometry') { const q = o.position.x; o.position.set(0, o.position.y, q); } });
  g.rodas = []; for (const x of [-1, 1]) for (const z of [-1.32, 1.34]) { const r = grupo(cilindro(.36, .24, P, 0, -.12, 0), cilindro(.2, .26, mat('#c9ced6', { metal: .6, aspero: .35 }), 0, -.13, 0, .2, 10)); r.children.forEach((o) => { o.rotation.z = Math.PI / 2; o.position.set(0, 0, 0); }); for (let k = 0; k < 5; k++) { const b = caixa(.27, .05, .34, '#7b828e'); b.position.set(0, 0, 0); b.rotation.x = k * Math.PI / 5; r.add(b); } r.position.set(x * .78, .36, z); g.add(r); g.rodas.push(r); }
  for (const x of [-1, 1]) { g.add(macia(.42, .16, .08, mat('#fff6d8', { brilha: .7 }), x * .58, .64, 2.2), macia(.4, .14, .08, mat('#e0322c', { brilha: .5 }), x * .6, .74 + alto, -2.22), macia(.2, .15, .12, L, x * .95, .98 + alto, .72)); }
  g.add(caixa(1.2, .16, .06, P, 0, .42, 2.22), caixa(1.6, .2, .1, P, 0, .28, -2.2), caixa(.5, .14, .03, '#f5f5f0', 0, .5, 2.26));
  if (tipo === 'taxi') { const q = letreiro('TAXI', { w: .7, h: .22, fundo: '#fff3c4', cor: '#1d1626', borda: null, brilha: .4 }); q.position.set(0, 1.7, .02); g.add(caixa(.74, .24, .2, '#1d1626', 0, 1.58, -.1), q); }
  if (tipo === 'policia') { g.add(caixa(1.74, .3, 2.0, '#26365c', 0, .58, -.1), macia(.36, .14, .26, mat('#2b63e0', { brilha: 1.4 }), -.25, 1.58, -.3), macia(.36, .14, .26, mat('#e02b2b', { brilha: 1.4 }), .25, 1.58, -.3)); }
  return g;
};
export const arvore = ({ h = 4.5, cor = '#4f9440', s = 1 } = {}) => { const g = grupo(cilindro(.16, h * .5, '#7a5236', 0, 0, 0, .1, 8)); for (let i = 0; i < 7; i++) { const a = i * 2.4 + s, r = h * (.16 + rnd(i + s) * .09); const b = pronto(new T.IcosahedronGeometry(r, 1), mat(tom(cor, .85 + rnd(i * 3 + s) * .35)), Math.cos(a) * h * .15 * (i ? 1 : 0), h * (.56 + rnd(i * 5 + s) * .24), Math.sin(a) * h * .15 * (i ? 1 : 0)); b.material.flatShading = true; g.add(b); } return g; };
export const pinheiro = ({ h = 6, cor = '#2f6b48' } = {}) => grupo(cilindro(.16, h * .25, '#6b4630'), [0, 1, 2, 3].map((i) => cilindro(h * (.24 - i * .05), h * .3, mat(tom(cor, 1 + i * .08)), 0, h * (.16 + i * .18), 0, .02, 9)));
export const poste = ({ h = 5, aceso = false } = {}) => { const g = grupo(cilindro(.14, .4, '#2f3440'), cilindro(.06, h, '#2f3440'), caixa(1.3, .07, .07, '#2f3440', .6, h - .04, 0), macia(.6, .12, .24, mat('#fff2c8', { brilha: aceso ? 2.5 : .1 }), 1.15, h - .14, 0)); if (aceso) { const l = new T.PointLight('#ffcf85', 26, 13, 1.7); l.position.set(1.15, h - .4, 0); g.add(l); } return g; };
export const semaforo = ({ cor = 'verde' } = {}) => { const g = grupo(cilindro(.07, 4, '#2f3440'), macia(.42, 1.15, .32, '#f0b51c', 0, 3.3, .1)); g.luzes = ['vermelho', 'amarelo', 'verde'].map((n, i) => { const b = bola(.12, mat({ vermelho: '#ff3b30', amarelo: '#ffc61a', verde: '#2fd06a' }[n], { brilha: 0 }), 0, 4.2 - i * .34, .26); g.add(b); return b; }); g.liga = (q) => g.luzes.forEach((b, i) => { b.material.emissiveIntensity = ['vermelho', 'amarelo', 'verde'][i] === q ? 2.4 : .04; b.material.color.multiplyScalar(1); }); g.liga(cor); return g; };
export const placa = (txt, o = {}) => { const { w = 1.2, h = .8, alt = 2, ...r } = o; const l = letreiro(txt, { w, h, ...r }); l.position.set(0, alt, .045); const g = grupo(cilindro(.04, alt + h / 2, '#8a9099'), caixa(w + .04, h + .04, .05, '#6f7680', 0, alt - h / 2 - .02, 0), l); g.texto = l; return g; };
export const cone = () => grupo(macia(.42, .05, .42, '#2a2833'), cilindro(.17, .6, '#f2621c', 0, .04, 0, .04), cilindro(.128, .14, '#ffffff', 0, .24, 0, .102));
export const caixote = ({ s = .7, txt } = {}) => { const g = grupo(caixa(s, s * .8, s, mat('#c69a63', { tex: TEX.concreto('#c69a63') })), caixa(s * 1.004, .02, .1, '#e6d3a3', 0, s * .8, 0)); if (txt) { const l = letreiro(txt, { w: s * .7, h: s * .34, fundo: '#c69a63', cor: '#5b3a20', borda: null }); l.position.set(0, s * .4, s / 2 + .006); g.add(l); } return g; };
export const mesa = ({ w = 1.8, d = .85, h = .76, cor = '#9a6437' } = {}) => grupo(macia(w, .06, d, mat(cor, { tex: TEX.madeira(cor) }), 0, h - .06, 0, .02), [-1, 1].flatMap((a) => [-1, 1].map((b) => caixa(.07, h - .06, .07, tom(cor, .7), a * (w / 2 - .08), 0, b * (d / 2 - .08)))));
export const cadeira = ({ cor = '#c8453c' } = {}) => grupo(macia(.5, .09, .5, cor, 0, .44, 0), macia(.5, .62, .08, cor, 0, .55, -.24), cilindro(.04, .4, '#3a3f4d', 0, .06, 0), caixa(.6, .05, .08, '#3a3f4d'), caixa(.08, .05, .6, '#3a3f4d'));
export const sofa = ({ cor = '#3f7f8c', w = 2 } = {}) => grupo(macia(w, .42, .9, cor, 0, .08, 0, .1), macia(w, .62, .26, tom(cor, .9), 0, .42, -.36, .1), [-1, 1].map((k) => macia(.24, .66, .92, tom(cor, .85), k * (w / 2), .08, 0, .1)), [-1, 1].map((k) => macia(w * .46, .16, .62, tom(cor, 1.15), k * w * .235, .48, .08, .07)));
export const cama = ({ cor = '#4a78b8' } = {}) => grupo(macia(1.6, .3, 2.1, '#8a5a38', 0, .1, 0), macia(1.5, .26, 2, '#f4f0e8', 0, .38, 0, .1), macia(1.56, .2, 1.35, cor, 0, .5, .34, .09), [-1, 1].map((k) => macia(.6, .16, .4, '#ffffff', k * .36, .62, -.76, .07)), macia(1.7, 1.1, .1, '#8a5a38', 0, .1, -1.06));
export const estante = ({ w = 1.4, h = 2, s = 1 } = {}) => { const g = grupo(caixa(w, h, .05, '#7a4e2c', 0, 0, -.16), [-1, 1].map((k) => caixa(.05, h, .34, '#8f5d35', k * w / 2, 0, 0))), C = ['#c8453c', '#3f7f8c', '#e3a935', '#5a6fa8', '#6d9b52', '#e8dfcf']; const n = Math.round(h / .42); for (let j = 0; j <= n; j++) { g.add(caixa(w, .04, .34, '#8f5d35', 0, j * (h / n) - (j ? .04 : 0), 0)); if (j === n) break; let x = -w / 2 + .07, i = 0; while (x < w / 2 - .12) { const lw = .04 + rnd(j * 9 + i + s) * .05, lh = .22 + rnd(j * 5 + i * 3 + s) * .1; if (rnd(j * 3 + i * 7 + s) > .14) g.add(caixa(lw, lh, .22, C[Math.floor(rnd(i * 13 + j + s) * 6)], x + lw / 2, j * (h / n) + .03, .02)); x += lw + .008; i++; } } return g; };
export const planta = ({ h = 1.1 } = {}) => grupo(cilindro(.2, .36, '#c9683c', 0, 0, 0, .26), Array.from({ length: 11 }, (_, i) => { const f = pronto(new T.SphereGeometry(.5, 10, 6), mat(i % 2 ? '#3f8f4a' : '#57a85a')); f.scale.set(.15, h * .75, .04); const a = i * 2.39; f.position.set(Math.cos(a) * .14, .36 + h * .3, Math.sin(a) * .14); f.rotation.set(Math.sin(a) * .5, -a, -Math.cos(a) * .5); return f; }));
export const vaso = () => grupo(macia(.36, .42, .5, mat('#fbfaf6', { aspero: .2 }), 0, 0, .06, .12), macia(.46, .07, .62, mat('#fbfaf6', { aspero: .2 }), 0, .4, .1, .03), macia(.48, .5, .22, mat('#fbfaf6', { aspero: .2 }), 0, .42, -.28, .05));
export const monitor = ({ w = .9, h = .55 } = {}) => { const t = tela(w - .05, h - .05); t.position.set(0, .16 + h / 2, .032); t.pinta((x, a, b) => { x.fillStyle = '#16324a'; x.fillRect(0, 0, a, b); }); const g = grupo(macia(w, h, .06, '#22242e', 0, .16, 0, .02), cilindro(.03, .2, '#22242e'), macia(.3, .02, .2, '#22242e', 0, 0, 0, .009), t); g.tela = t; return g; };
export const pedra = ({ r = .6, cor = '#8d8a86', s = 1 } = {}) => { const g = new T.IcosahedronGeometry(r, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const k = .78 + rnd(Math.round(p.getX(i) * 50) + Math.round(p.getY(i) * 70) * 3 + Math.round(p.getZ(i) * 90) * 7 + s) * .4; p.setXYZ(i, p.getX(i) * k, p.getY(i) * k * .8, p.getZ(i) * k); } g.computeVertexNormals(); const m = mat(cor); m.flatShading = true; return pronto(g, m); };
export const montanha = ({ r = 30, h = 24, cor = '#77809a', neve = true, s = 1 } = {}) => { const g = new T.ConeGeometry(r, h, 18, 7), p = g.attributes.position, c = []; for (let i = 0; i < p.count; i++) { const y = p.getY(i), a = Math.round(Math.atan2(p.getZ(i), p.getX(i)) * 100), k = y > h * .49 ? 0 : (rnd(a * .7 + Math.round(y) * 3 + s) - .5); p.setX(i, p.getX(i) * (1 + k * .5)); p.setZ(i, p.getZ(i) * (1 + k * .5)); const q = new T.Color(neve && y > h * .18 + k * 4 ? '#f3f6fb' : tom(cor, 1 + k * .2)); c.push(q.r, q.g, q.b); } g.setAttribute('color', new T.Float32BufferAttribute(c, 3)); g.computeVertexNormals(); const m = new T.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: 1 }), o = pronto(g, m, 0, h / 2, 0); o.castShadow = false; return o; };
/** nuvem fofa em 3D, boa para ficar perto da câmera */
export const nuvem = ({ w = 6, s = 1, cor = '#ffffff' } = {}) => { const m = mat(cor, { aspero: 1, brilha: .25 }); return grupo(Array.from({ length: 9 }, (_, i) => { const k = (i / 8 - .5), r = w * (.1 + .13 * (1 - Math.abs(k * 1.7) ** 2) * (.75 + rnd(i + s) * .5)); const b = bola(r, m, k * w * .86, r * .55 + rnd(i * 3 + s) * w * .05, (rnd(i * 7 + s) - .5) * w * .28, 18); b.scale.y = .78; b.castShadow = false; return b; })); };
export const planeta = ({ r = 10, mar = '#2f7fd0', terra = '#69b35a', nuvens = true, s = 1 } = {}) => {
  const ru = (x, y) => { let v = 0, a = .5, f = 1; for (let k = 0; k < 4; k++) { v += a * Math.sin(x * f * 1.7 + Math.sin(y * f * 2.3 + s + k) * 1.6 + k * 2) * Math.cos(y * f * 1.9 + Math.sin(x * f * 1.3 + k) * 1.4 + s); a *= .55; f *= 1.9; } return v; };
  const esf = (f, fr = 1) => (x, w, h) => { const im = x.createImageData(w, h); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const a = i / w * 6.2832, b = (j / h - .5) * 3.1416, k = (j * w + i) * 4; const q = f((ru(Math.cos(a) * Math.cos(b) * 2 * fr + 5, Math.sin(b) * 2.4 * fr) + ru(Math.sin(a) * Math.cos(b) * 2 * fr + 3, (Math.cos(a) * Math.cos(b) - Math.sin(b)) * 1.7 * fr + 8)) * .72, b); im.data.set(q, k); } x.putImageData(im, 0, 0); };
  const C = (h) => { const c = new T.Color(h); return [c.r, c.g, c.b].map((v) => Math.round(255 * Math.pow(v, 1 / 2.2))); }, A = C(mar), B = C(terra), D = C(tom(terra, 1.25));
  const t = textura('plan' + mar + terra + s, 2048, 1024, esf((v, b) => Math.abs(b) > 1.28 - v * .2 ? [245, 248, 252, 255] : v > .16 ? [...(v > .34 ? D : B), 255] : [...A.map((q) => q * (v > .09 ? 1.18 : 1)), 255]));
  const g = grupo(pronto(new T.SphereGeometry(r, 64, 40), mat('#fff', { tex: t, aspero: .7 })));
  if (nuvens) { const n = textura('nuv' + s, 2048, 1024, esf((v) => [255, 255, 255, Math.max(0, Math.min(1, (v - .2) / .06)) * 225], 2.4)); const o = pronto(new T.SphereGeometry(r * 1.015, 64, 40), new T.MeshStandardMaterial({ map: n, transparent: true, depthWrite: false }));o.rotation.y = 2; o.castShadow = false; g.add(o); g.nuvens = o; }
  const ar = new T.Mesh(new T.SphereGeometry(r * 1.09, 48, 32), new T.ShaderMaterial({ transparent: true, side: T.BackSide, depthWrite: false, blending: T.AdditiveBlending, vertexShader: 'varying vec3 n;varying vec3 v;void main(){n=normalize(normalMatrix*normal);vec4 p=modelViewMatrix*vec4(position,1.);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}', fragmentShader: 'varying vec3 n;varying vec3 v;void main(){float k=pow(clamp(-dot(n,v),0.,1.),2.2)*2.2;gl_FragColor=vec4(.35,.65,1.,1.)*k;}' })); g.add(ar);
  return g;
};
/** quarto/sala aberta para a câmera (sem a parede da frente). janela: largura do vão na parede do fundo (0 = nenhuma) */
export const sala = ({ w = 5, d = 4.5, h = 2.8, parede = '#4f7d78', piso = 'madeira', corPiso = '#a9713f', teto = true, janela = 1.5, texParede } = {}) => {
  const P = () => texParede ? mat('#fff', { tex: texParede }) : mat('#fff', { tex: TEX.papel(parede, [w / 1.2, 1]) }), tp = piso === 'azulejo' ? TEX.azulejo('#f2efe8', '#2a2833', [w / 2, d / 2]) : piso === 'metal' ? TEX.metal(corPiso, [w, d]) : piso === 'concreto' ? TEX.concreto(corPiso, [w / 3, d / 3]) : TEX.madeira(corPiso, [w / 2, d / 3]);
  const g = grupo(caixa(w, .1, d, mat('#fff', { tex: tp, aspero: .7 }), 0, -.1, 0)), z = -d / 2, j = Math.min(janela, w - .6), jh = j ? Math.min(1.35, h - 1.2) : 0, jy = 1;
  if (!j) g.add(caixa(w, h, .12, P(), 0, 0, z - .06));
  else { g.add(caixa((w - j) / 2, h, .12, P(), -(w + j) / 4, 0, z - .06), caixa((w - j) / 2, h, .12, P(), (w + j) / 4, 0, z - .06), caixa(j, jy, .12, P(), 0, 0, z - .06), caixa(j, h - jy - jh, .12, P(), 0, jy + jh, z - .06)); const F = '#f3ece0'; g.add(caixa(j + .16, .09, .2, F, 0, jy - .05, z), caixa(j + .16, .09, .18, F, 0, jy + jh, z), caixa(.08, jh, .18, F, -j / 2, jy, z), caixa(.08, jh, .18, F, j / 2, jy, z), caixa(.05, jh, .08, F, 0, jy, z), caixa(j, .05, .08, F, 0, jy + jh / 2, z)); }
  for (const k of [-1, 1]) g.add(caixa(.12, h, d, P(), k * (w / 2 + .06), 0, 0), caixa(.03, .14, d, '#efe7da', k * (w / 2 - .015), 0, 0)); g.add(caixa(w, .14, .03, '#efe7da', 0, 0, z + .015));
  if (teto) { const t = caixa(w, .1, d, '#e9e2d6', 0, h, 0); t.castShadow = false; g.add(t); }
  return g;
};
/** chão grande. tipo: grama, terra, asfalto, concreto, neve, areia */
export const chao = (tipo = 'grama', tam = 400) => { const r = [tam / 5, tam / 5], t = { grama: () => TEX.grama('#6fa64a', r), terra: () => TEX.terra('#8a5f3d', r), asfalto: () => TEX.asfalto(r), concreto: () => TEX.concreto('#b9b4aa', r), neve: () => TEX.concreto('#eef3f9', r), areia: () => TEX.terra('#dcb878', r) }[tipo]; if (!t) throw new Error('chão: grama terra asfalto concreto neve areia'); const o = plano(tam, tam, mat('#fff', { tex: t(), aspero: 1 })); o.rotation.x = -Math.PI / 2; return o; };
/** corte do solo, para mostrar o que existe embaixo da terra. Topo em y = 0, face virada para +z */
export const corteSolo = ({ w = 24, d = 8, camadas = [['#6b4a2e', .7], ['#b8803f', 1.6], ['#d9b36c', 2.2], ['#8d8378', 3]], vao } = {}) => { const g = new T.Group(); let y = 0; camadas.forEach(([c, h], i) => { const m = mat('#fff', { tex: TEX.terra(c, [w / 5, h / 3]) }); if (vao && y - h < vao.y + vao.h && y > vao.y) { const L = (w / 2 + vao.x - vao.w / 2), R = (w / 2 - vao.x - vao.w / 2); g.add(caixa(L, h, d, m, -w / 2 + L / 2, y - h, -d / 2), caixa(R, h, d, m, w / 2 - R / 2, y - h, -d / 2)); const topo = y - (vao.y + vao.h), fundo = vao.y - (y - h); if (topo > 0) g.add(caixa(vao.w, topo, d, m, vao.x, y - topo, -d / 2)); if (fundo > 0) g.add(caixa(vao.w, fundo, d, m, vao.x, y - h, -d / 2)); } else g.add(caixa(w, h, d, m, 0, y - h, -d / 2)); y -= h; }); for (let i = 0; i < 26; i++) g.add(em(pedra({ r: .1 + rnd(i) * .16, s: i, cor: '#a39a8c' }), (rnd(i * 3) - .5) * w, y * (.1 + rnd(i * 7) * .85), .02)); if (vao) g.add(caixa(vao.w, vao.h, .2, mat('#fff', { tex: TEX.terra('#5a4232', [2, 1]) }), vao.x, vao.y, -d + .1)); if (vao) g.children.filter((o) => Math.abs(o.position.x - vao.x) < vao.w / 2 && o.position.y > vao.y && o.position.y < vao.y + vao.h && o.position.z > 0).forEach((o) => g.remove(o)); return g; };
