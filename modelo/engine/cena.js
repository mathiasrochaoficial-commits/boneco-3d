// Cena = um plano do vídeo: céu, luz, bonecos, partículas e câmera.
import * as T from 'three';
import { Boneco, atua, pose } from './boneco.js';
import { clamp, ease, lerp, rnd, tremor } from './base.js';

// céu de cima, céu de baixo, nuvem, quanto de nuvem, sol(cor, força, posição), luz ambiente(céu, chão, força), névoa(cor, perto, longe), tinta dos bonecos, estrelas
export const CLIMA = {
  dia:      { a: '#2f7fd6', b: '#bfe3f7', n: '#ffffff', q: .5, sol: ['#fff1d6', 3.4, [7, 12, 8]], amb: ['#cfe6ff', '#8f7f6a', 1.35], nev: ['#c5dff0', 60, 260], tinta: '#ffffff', est: 0 },
  tarde:    { a: '#5a6fc0', b: '#ffc98a', n: '#ffe2c4', q: .55, sol: ['#ffb066', 3.8, [-9, 5, 6]], amb: ['#ffd3b0', '#6d4b58', 1.1], nev: ['#f5c79c', 45, 230], tinta: '#ffeedd', est: 0 },
  noite:    { a: '#0a1030', b: '#2c3f7c', n: '#45568f', q: .4, sol: ['#8fb0ff', 1.5, [-6, 12, 7]], amb: ['#5a74c8', '#1c1a33', .95], nev: ['#24346a', 35, 200], tinta: '#b9c5ec', est: 1 },
  tempestade: { a: '#2f3a52', b: '#8393a6', n: '#5b677d', q: .95, sol: ['#c2d2e8', 1.5, [4, 12, 7]], amb: ['#93a7c2', '#3c3a44', 1.15], nev: ['#7d8da2', 22, 140], tinta: '#d3deec', est: 0 },
  espaco:   { a: '#04050f', b: '#0d1030', n: '#3a1f55', q: .25, sol: ['#ffffff', 4, [9, 6, 8]], amb: ['#6f7fc0', '#1a1830', .7], nev: null, tinta: '#f2f4ff', est: 2.2 },
  sonho:    { a: '#6a4fd0', b: '#ffb3d1', n: '#ffe6f5', q: .6, sol: ['#ffe3f0', 2.8, [6, 11, 8]], amb: ['#e6ccff', '#7a5a86', 1.4], nev: ['#eab6dc', 45, 220], tinta: '#fff3fb', est: .5 },
  inferno:  { a: '#2a0d14', b: '#e0562a', n: '#7a2a1c', q: .8, sol: ['#ff9a4a', 2.8, [-5, 8, 8]], amb: ['#ff9c70', '#3a1418', 1.1], nev: ['#b8492a', 25, 150], tinta: '#ffdfc8', est: 0 },
  interior: { a: '#8fc3ea', b: '#e3f2fb', n: '#ffffff', q: .4, sol: ['#fff0d8', 2.6, [5, 8, 9]], amb: ['#fff1de', '#8c7468', 1.75], nev: null, tinta: '#fffaf2', est: 0 },
  interiorNoite: { a: '#0a1030', b: '#2c3f7c', n: '#45568f', q: .3, sol: ['#a9c0ff', 1.1, [5, 8, 9]], amb: ['#7f90d0', '#2c2740', 1.15], nev: null, tinta: '#d5dcf5', est: 1 },
};
const ceuMat = (c) => new T.ShaderMaterial({ side: T.BackSide, depthWrite: false, depthTest: false, fog: false, uniforms: { a: { value: new T.Color(c.a) }, b: { value: new T.Color(c.b) }, n: { value: new T.Color(c.n) }, q: { value: c.q }, e: { value: c.est }, t: { value: 0 } },
  vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `varying vec3 d;uniform vec3 a,b,n;uniform float q,e,t;
  float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  float r(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  float fb(vec2 p){float v=0.,k=.5;for(int i=0;i<4;i++){v+=k*r(p);p=p*2.03+7.1;k*=.5;}return v;}
  void main(){vec3 v=normalize(d);float y=clamp(v.y,0.,1.);vec3 c=mix(b,a,pow(y,.55));
  if(e>0.){vec3 g=v*95.;vec3 i=floor(g);float s=h(i.xy+i.z*17.3);vec3 f=fract(g)-.5;float st=step(1.-.016*e,s)*smoothstep(.34,.0,length(f));c+=st*(.5+.8*h(i.yz))*min(1.,e);}
  vec2 p=v.xz/(abs(v.y)+.22)*1.5+vec2(t*.02,0.);float w=fb(p+fb(p*1.6)*.7);float k=smoothstep(1.-q*.62,1.-q*.62+.09,w+.2)*smoothstep(-.02,.16,v.y);
  vec3 nc=mix(n*.8,n,smoothstep(.0,.35,w+.2-(1.-q*.62)));c=mix(c,nc,k*(e>1.5?.45:.92));gl_FragColor=vec4(c,1.);
  #include <colorspace_fragment>
  }` });

export class Cena {
  constructor({ dur, largura, altura, inicio }) {
    this.dur = dur; this.t0 = inicio; this.retrato = altura > largura; this.aspecto = largura / altura;
    this.scene = new T.Scene(); this.cam = new T.PerspectiveCamera(45, this.aspecto, .05, 900); this.cam.position.set(0, 1.5, 6);
    this.scene.environment = Cena.reflexo; this.scene.environmentIntensity = .2; this.bonecos = []; this.fx = []; this.expo = 1; this.brilho = .55; this.clima('dia');
  }
  /** segundo do vídeo -> segundo dentro desta cena */
  em(seg) { return seg - this.t0; }
  clima(nome, extra = {}) {
    if (!CLIMA[nome]) throw new Error(`clima "${nome}" não existe: ${Object.keys(CLIMA).join(' ')}`);
    const c = this.c = { ...CLIMA[nome], ...extra }; (this._luz || []).forEach((o) => this.scene.remove(o));
    const ceu = this.ceu = new T.Mesh(new T.SphereGeometry(400, 32, 20), ceuMat(c)); ceu.renderOrder = -10; ceu.frustumCulled = false;
    const sol = this.sol = new T.DirectionalLight(c.sol[0], c.sol[1]); sol.position.set(...c.sol[2]); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048); sol.shadow.bias = -.0004; sol.shadow.normalBias = .03;
    const amb = this.amb = new T.HemisphereLight(c.amb[0], c.amb[1], c.amb[2]); this.sombra(9);
    this.scene.fog = c.nev ? new T.Fog(c.nev[0], c.nev[1], c.nev[2]) : null; this._luz = [ceu, sol, sol.target, amb]; this.scene.add(...this._luz); return this;
  }
  /** tamanho (metros) da área com sombra nítida, em volta de um ponto */
  sombra(r, x = 0, y = 0, z = 0) { const s = this.sol, p = this.c.sol[2], k = Math.max(2, r * 2.2) / Math.hypot(...p); s.position.set(x + p[0] * k, y + p[1] * k, z + p[2] * k); s.target.position.set(x, y, z); Object.assign(s.shadow.camera, { left: -r, right: r, top: r, bottom: -r, near: .1, far: r * 6 }); s.shadow.camera.updateProjectionMatrix(); return this; }
  poe(...o) { o.flat().forEach((x) => this.scene.add(x)); return o[0]; }
  luz(cor, forca, x, y, z, dist = 12) { const l = new T.PointLight(cor, forca, dist, 1.7); l.position.set(x, y, z); this.scene.add(l); return l; }
  /** põe um boneco na cena e devolve o controle dele */
  boneco(visual, { x = 0, y = 0, z = 0, altura, q, dentro } = {}) {
    const b = new Boneco(visual, { altura, q, tinta: this.c.tinta }); b.obj.position.set(x, y, z); (dentro || this.scene).add(b.obj); this.bonecos.push(b);
    /** atua(t, [[seg, emoção, gesto, extras], ...], { fala, anda: metros, corre }) */
    b.atua = (t, chaves, o = {}) => { let p = atua(t, chaves); if (o.modo) p = o.modo(p); b.desenha(t, p, o); return b; };
    b.em = (x, y, z) => { b.obj.position.set(x, y, z); return b; };
    b.desenha(0, pose()); return b;
  }
  /** plateia: n bonecos simples que pulam ou ficam parados. area = [larg, prof] */
  multidao(visuais, n, { area = [8, 4], x = 0, z = 0, emo = 'calmo', gesto = 'solto', s = 1 } = {}) {
    const g = new T.Group(); g.position.set(x, 0, z); this.scene.add(g); const base = visuais.map((v, i) => { const b = new Boneco({ ...v, semente: i + 3 }, { tinta: this.c.tinta, q: .4 }); b.desenha(0, pose([].concat(emo)[i % [].concat(emo).length], [].concat(gesto)[i % [].concat(gesto).length], { vira: i % 2 ? .4 : -.4 })); return b; });
    g.gente = Array.from({ length: n }, (_, i) => { const b = base[i % base.length], o = new T.Mesh(b.mesh.geometry, b.mat); const c = Math.ceil(Math.sqrt(n * area[0] / area[1])), l = Math.floor(i / c); o.position.set(((i % c + .5) / c - .5 + (rnd(i * 3 + s) - .5) * .09 + (l % 2) * .5 / c) * area[0], 0, ((l + .5) / Math.ceil(n / c) - .5) * area[1]); o.castShadow = true; o.userData.y = o.position.y; g.add(o); return o; });
    g.pula = (t, alt = .12, hz = 1.6) => g.gente.forEach((o, i) => { o.position.y = Math.abs(Math.sin((t * hz + rnd(i) * 1) * Math.PI)) * alt; });
    this.fx.push(() => g.gente.forEach((o) => { const a = new T.Vector3(); o.getWorldPosition(a); o.rotation.y = Math.atan2(this.cam.position.x - a.x, this.cam.position.z - a.z) - g.rotation.y; })); return g;
  }
  /** Partículas calculadas pelo tempo (sem memória). tipo: poeira fumaca faisca estilhaco chuva neve estrela confete bolha */
  particulas(tipo, { em = 0, x = 0, y = 0, z = 0, n = 40, dur = 1.2, forca = 3, tam = .12, cor, area = [14, 9, 12], s = 1, sempre } = {}) {
    const C = { poeira: '#cbb394', fumaca: '#d9dce2', faisca: '#ffc24a', estilhaco: '#8f8a86', chuva: '#b9d6f2', neve: '#ffffff', estrela: '#fff6cf', confete: '#ffffff', bolha: '#cfeeff' }, cai = tipo === 'chuva' || tipo === 'neve', luz = ['faisca', 'estrela'].includes(tipo);
    if (!C[tipo]) throw new Error(`partícula "${tipo}" não existe: ${Object.keys(C).join(' ')}`);
    const geo = tipo === 'estilhaco' ? new T.TetrahedronGeometry(1) : tipo === 'confete' ? new T.PlaneGeometry(1, .6) : tipo === 'chuva' ? new T.BoxGeometry(.1, 5, .1) : new T.IcosahedronGeometry(1, 1);
    const m = luz || cai ? new T.MeshBasicMaterial({ color: cor || C[tipo], transparent: true, opacity: tipo === 'chuva' ? .55 : 1, toneMapped: false }) : new T.MeshStandardMaterial({ color: cor || C[tipo], roughness: 1, flatShading: tipo === 'estilhaco', side: T.DoubleSide, transparent: tipo === 'bolha', opacity: tipo === 'bolha' ? .45 : 1 });
    const I = new T.InstancedMesh(geo, m, n), o = new T.Object3D(); I.frustumCulled = false; I.castShadow = tipo === 'estilhaco'; this.scene.add(I);
    if (tipo === 'confete') for (let i = 0; i < n; i++) I.setColorAt(i, new T.Color(['#e8493f', '#f5c21b', '#3fa7d6', '#59c173', '#b565d8'][i % 5]));
    const R = (i, k) => rnd(i * 12.9 + k * 4.7 + s);
    this.fx.push((t) => { for (let i = 0; i < n; i++) {
      let e = 0;
      if (cai) { const v = tipo === 'chuva' ? 13 : 1.1, h = area[1]; const yy = h - ((R(i, 1) * h + t * v * (.8 + R(i, 2) * .4)) % h); o.position.set(x + (R(i, 3) - .5) * area[0] + (tipo === 'neve' ? Math.sin(t + i) * .3 : 0), y + yy, z + (R(i, 4) - .5) * area[2]); o.rotation.set(0, 0, tipo === 'chuva' ? .08 : 0); e = tipo === 'chuva' ? tam * 1 : tam * (.3 + R(i, 5) * .5); }
      else {
        let k = (t - em) / dur; if (sempre) k = ((t / dur + R(i, 9)) % 1); else k -= R(i, 8) * .12;
        if (k > 0 && k < 1) { const T2 = k * dur, a = R(i, 1) * 6.283, u = tipo === 'fumaca' || tipo === 'bolha' ? .25 : .5 + R(i, 2) * .5, v = forca * (.45 + R(i, 3) * .75), so = tipo === 'fumaca' || tipo === 'bolha', g = so ? -.6 : tipo === 'poeira' ? 1.2 : tipo === 'confete' ? 2.2 : tipo === 'estrela' ? 0 : 7, fr = (1 - Math.exp(-2.2 * T2)) / 2.2;
          const el = tipo === 'estrela' ? R(i, 4) * 3.14 - 1.57 : (so ? 1.1 : .25 + R(i, 4) * 1.1); o.position.set(x + Math.cos(a) * Math.cos(el) * v * fr * 2 * u, y + Math.sin(el) * v * fr * 1.6 - g * T2 * T2 * .5, z + Math.sin(a) * Math.cos(el) * v * fr * 2 * u); if (!so && tipo !== 'estrela') o.position.y = Math.max(o.position.y, Math.min(y, .02));
          o.rotation.set(R(i, 5) * 6 + t * 6 * R(i, 6), R(i, 7) * 6 + t * 5, t * 4 * R(i, 5)); e = tam * (.5 + R(i, 6)) * (so || tipo === 'poeira' ? Math.sin(Math.min(1, k * 1.15) * Math.PI) * (1 + k) : 1 - k * k); }
      }
      if (tipo === 'chuva') o.scale.set(e * .6, e, e * .6); else o.scale.setScalar(Math.max(e, 1e-5)); o.updateMatrix(); I.setMatrixAt(i, o.matrix); } I.instanceMatrix.needsUpdate = true; }); return I;
  }
  /** Câmera por pontos: [[seg, [x,y,z], [olha x,y,z], zoom em graus], ...]. Em vídeo deitado o quadro abre para os lados. */
  camera(t, pts, { mao = .012, treme = 0, gira = 0, curva = ease } = {}) {
    let i = 0; while (i + 2 < pts.length && t >= pts[i + 1][0]) i++; const a = pts[i], b = pts[Math.min(i + 1, pts.length - 1)];
    const k = a === b ? 0 : curva(clamp((t - a[0]) / Math.max(.001, b[0] - a[0]))), L = (p, q) => p.map((v, j) => lerp(v, q[j], k));
    const p = L(a[1], b[1]), o = L(a[2], b[2]), f = lerp(a[3] || 45, b[3] || 45, k), d = Math.hypot(p[0] - o[0], p[1] - o[1], p[2] - o[2]), sh = mao * d * .16 + treme;
    this.cam.position.set(p[0] + tremor(t * (treme ? 5 : .35), 1) * sh, p[1] + tremor(t * (treme ? 5 : .35), 2) * sh, p[2]); this.cam.fov = this.retrato ? f : f * .78; this.cam.aspect = this.aspecto; this.cam.updateProjectionMatrix();
    this.cam.lookAt(o[0] + tremor(t * (treme ? 5 : .3), 3) * sh, o[1] + tremor(t * (treme ? 5 : .3), 4) * sh, o[2]); this.cam.rotateZ(gira + tremor(t * (treme ? 4 : .3), 5) * sh * .05);
  }
  passo(t) { this.ceu.position.copy(this.cam.position); this.ceu.material.uniforms.t.value = t; this.scene.updateMatrixWorld(); this.bonecos.forEach((b) => b.encara(this.cam)); this.fx.forEach((f) => f(t)); }
  fecha() { this.scene.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.isInstancedMesh) o.dispose(); }); this.bonecos.forEach((b) => { b.tex.dispose(); b.mat.dispose(); }); }
}
