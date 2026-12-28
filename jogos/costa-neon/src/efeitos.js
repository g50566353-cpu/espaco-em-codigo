// Efeitos: marcas de pneu, fumaça, faíscas, fogo, brilhos de luz e objetos derrubáveis da rua.
import * as THREE from 'three';
import { Malha, V } from 'jogo/malha.js';
import { texturaBrilho, texturaLeque, somaComNevoa } from 'jogo/materiais.js';
import { objetos, postes, alturaChao, perto } from 'jogo/mapa.js';
import { acaso, dist } from 'jogo/base.js';

/** Pontos com cor, tamanho em metros e transparência próprios. */
class Nuvem {
  constructor(cena, max, soma, tex) {
    this.max = max; const g = (this.g = new THREE.BufferGeometry());
    this.p = new Float32Array(max * 3); this.c = new Float32Array(max * 4); this.t = new Float32Array(max);
    for (const [k, v, n] of [['position', this.p, 3], ['cor', this.c, 4], ['tam', this.t, 1]]) g.setAttribute(k, new THREE.BufferAttribute(v, n).setUsage(THREE.DynamicDrawUsage));
    const m = new THREE.ShaderMaterial({
      transparent: true, depthWrite: false, blending: soma ? THREE.AdditiveBlending : THREE.NormalBlending, uniforms: { m: { value: tex }, esc: { value: 500 } },
      vertexShader: 'attribute vec4 cor; attribute float tam; varying vec4 v; uniform float esc; void main(){ v = cor; vec4 q = modelViewMatrix*vec4(position,1.0); gl_Position = projectionMatrix*q; gl_PointSize = min(tam*esc/max(-q.z,0.1), 420.0); v.a *= smoothstep(0.4, 2.0, -q.z); }',
      fragmentShader: 'uniform sampler2D m; varying vec4 v; void main(){ float a = texture2D(m, gl_PointCoord).r*v.a; if (a < 0.004) discard; gl_FragColor = vec4(v.rgb, a); }',
    });
    this.o = new THREE.Points(g, m); this.o.frustumCulled = false; this.o.renderOrder = soma ? 6 : 5; cena.add(this.o); this.n = 0; g.setDrawRange(0, 0);
  }
  poe(x, y, z, tam, r, g, b, a) {
    if (this.n >= this.max) return; const i = this.n++;
    this.p[i * 3] = x; this.p[i * 3 + 1] = y; this.p[i * 3 + 2] = z; this.t[i] = tam; this.c[i * 4] = r; this.c[i * 4 + 1] = g; this.c[i * 4 + 2] = b; this.c[i * 4 + 3] = a;
  }
  fecha() { this.g.setDrawRange(0, this.n); for (const k of ['position', 'cor', 'tam']) this.g.attributes[k].needsUpdate = true; this.n = 0; }
}

const T = [0.8, 0, 0], ME = [0.4, 0.6, 0];
const FORMAS = {
  cone: (m) => { m.caixa(0, 0, 0, 0.44, 0.05, 0.44, 0x2a2430, T); m.cilindro(0, 0.05, 0, 0.17, 0.11, 0.24, 0xff6a1a, T, 10); m.cilindro(0, 0.29, 0, 0.11, 0.08, 0.14, 0xffffff, [0.6, 0, 0.3], 10); m.cilindro(0, 0.43, 0, 0.08, 0.03, 0.24, 0xff6a1a, T, 10); },
  lixeira: (m) => { m.cilindro(0, 0, 0, 0.3, 0.34, 0.86, 0x2f8f8a, ME, 12); m.cilindro(0, 0.86, 0, 0.37, 0.2, 0.18, 0xff7eb6, ME, 12); },
  hidrante: (m) => { m.cilindro(0, 0, 0, 0.18, 0.16, 0.1, 0xffd21a, ME, 10); m.cilindro(0, 0.1, 0, 0.12, 0.12, 0.46, 0xff4a3a, ME, 10); m.cilindro(0, 0.56, 0, 0.15, 0.05, 0.16, 0xffd21a, ME, 10); m.caixa(0, 0.32, 0, 0.42, 0.13, 0.13, 0xffd21a, ME, { baixo: true }); },
  jornal: (m) => { m.caixa(0, 0, 0, 0.08, 0.4, 0.08, 0x3a3444, ME); m.caixa(0, 0.38, 0, 0.5, 0.72, 0.42, 0x3f6be0, ME, { baixo: true, afina: 0.08 }); m.caixa(0, 0.72, 0.2, 0.34, 0.26, 0.04, 0xf4ecd8, T, { baixo: true }); },
  banco: (m) => { for (const s of [0.7, -0.7]) m.caixa(s, 0, 0, 0.1, 0.44, 0.46, 0x3a3444, ME); for (let k = 0; k < 3; k++) { m.caixa(0, 0.44, -0.17 + k * 0.17, 1.8, 0.05, 0.13, 0xc98a5a, T, { baixo: true }); m.caixa(0, 0.58 + k * 0.15, -0.27 - k * 0.03, 1.8, 0.12, 0.05, 0xc98a5a, T, { baixo: true }); } },
  guardasol: (m) => { m.cilindro(0, -0.2, 0, 0.03, 0.03, 2.5, 0xffffff, T, 6); for (let k = 0; k < 10; k++) { const a = k * 0.6283, b = a + 0.6283, c = k % 2 ? 0xffffff : 0xff5a8a, A = V(Math.sin(a) * 1.4, 1.95, Math.cos(a) * 1.4), B = V(Math.sin(b) * 1.4, 1.95, Math.cos(b) * 1.4), C = V(0, 2.4, 0); m.tri(A, B, C, c, T); m.tri(B, A, C, c, T); } },
  cadeira: (m) => { m.caixa(0, 0.24, 0.25, 0.6, 0.05, 1.2, 0x35c6c0, T, { baixo: true }); m.em(0, 0.26, -0.35, 0, -0.75).caixa(0, 0, -0.03, 0.6, 0.72, 0.05, 0x35c6c0, T, { baixo: true }); m.solta(); for (const s of [0.26, -0.26]) for (const z of [-0.3, 0.75]) m.caixa(s, 0, z, 0.05, 0.25, 0.05, 0xffffff, T); },
  mesa: (m) => { m.cilindro(0, 0, 0, 0.26, 0.22, 0.04, 0x4a4458, ME, 12); m.cilindro(0, 0.04, 0, 0.035, 0.035, 0.7, 0x4a4458, ME, 7); m.cilindro(0, 0.74, 0, 0.42, 0.42, 0.035, 0xf4ece4, [0.4, 0, 0], 16); m.cilindro(0.12, 0.775, 0.08, 0.035, 0.045, 0.1, 0xffffff, [0.3, 0, 0], 8); m.cilindro(-0.14, 0.775, -0.06, 0.03, 0.036, 0.13, 0xff8a4a, [0.15, 0, 0.2], 8);
    for (const a of [0.5, 3.6]) { m.em(Math.sin(a) * 0.72, 0, Math.cos(a) * 0.72, a); for (const [x, z] of [[-0.17, -0.17], [0.17, -0.17], [-0.17, 0.17], [0.17, 0.17]]) m.tubo(V(x, 0, z), V(x * 0.9, 0.44, z * 0.9), 0.014, 0.014, 0x4a4458, ME, 5); m.caixa(0, 0.44, 0, 0.4, 0.035, 0.4, 0x35c6c0, T, { baixo: true }); m.caixa(0, 0.56, 0.19, 0.38, 0.32, 0.03, 0x35c6c0, T, { baixo: true, afina: 0.1 }); for (const d of [-0.16, 0.16]) m.tubo(V(d, 0.44, 0.18), V(d, 0.6, 0.2), 0.012, 0.012, 0x4a4458, ME, 5); } m.solta(); m.cilindro(0, 0.77, 0, 0.02, 0.02, 1.4, 0xe8e0e8, ME, 6); for (let k = 0; k < 8; k++) { const a = k * 0.7854, b = a + 0.7854, c = k % 2 ? 0xfff4ea : 0xff6f91, A = V(Math.sin(a) * 1.05, 1.95, Math.cos(a) * 1.05), B = V(Math.sin(b) * 1.05, 1.95, Math.cos(b) * 1.05), C = V(0, 2.3, 0); m.tri(A, B, C, c, T); m.tri(B, A, C, c, T); } },
  vaso: (m) => { m.cilindro(0, 0, 0, 0.26, 0.38, 0.5, 0xd98a62, T, 14, false); m.cilindro(0, 0.5, 0, 0.42, 0.42, 0.07, 0xe89a70, T, 14); m.cilindro(0, 0.55, 0, 0.36, 0.36, 0.03, 0x4a3428, T, 12); for (let k = 0; k < 13; k++) { const a = k * 2.4, h = 0.7 + (k % 4) * 0.18, l = 0.34 + (k % 3) * 0.1, s = Math.sin(a), c = Math.cos(a), A = V(s * 0.05, 0.56, c * 0.05), B = V(s * l * 0.6 - c * 0.08, 0.56 + h * 0.75, c * l * 0.6 + s * 0.08), D = V(s * l * 0.6 + c * 0.08, 0.56 + h * 0.75, c * l * 0.6 - s * 0.08), F = V(s * l * 1.25, 0.5 + h * 0.8, c * l * 1.25), g = [0x3f9b57, 0x58b565, 0x2f7f4d][k % 3]; for (const [p, q, r] of [[A, D, B], [A, B, D], [B, D, F], [D, B, F]]) m.tri(p, q, r, g, [0.6, 0, 0]); } },
  maquina: (m) => { m.caixa(0, 0, 0, 0.92, 1.85, 0.74, 0xe0344a, [0.35, 0.2, 0]); m.caixa(-0.1, 0.55, 0.375, 0.62, 1.15, 0.02, 0x9fe8ff, [0.15, 0, 0.55], { baixo: true }); for (let j = 0; j < 4; j++) for (let k = 0; k < 5; k++) m.caixa(-0.34 + k * 0.12, 0.62 + j * 0.27, 0.392, 0.07, 0.17, 0.02, [0xff5a5a, 0xffc23a, 0x3fbf7a, 0x7a5cff, 0xff8fd0][(k + j) % 5], [0.4, 0, 0.35], { baixo: true }); m.caixa(0.33, 1.05, 0.38, 0.16, 0.3, 0.02, 0x1c1824, ME, { baixo: true }); m.caixa(0.33, 1.26, 0.392, 0.1, 0.05, 0.02, 0x4dff9a, [0.4, 0, 1.4], { baixo: true }); m.caixa(-0.1, 0.2, 0.38, 0.6, 0.2, 0.02, 0x1c1824, ME, { baixo: true }); m.caixa(0, 1.72, 0.38, 0.86, 0.1, 0.02, 0xfff4ea, [0.4, 0, 1.2], { baixo: true }); },
  cavalete: (m) => { for (const s of [1, -1]) { m.em(0, 0, s * 0.2, 0, -s * 0.2).caixa(0, 0, 0, 0.62, 1.02, 0.03, 0x6a4028, T, { baixo: true }); m.caixa(0, 0.12, s * 0.018, 0.52, 0.8, 0.02, 0x1f2a28, T, { baixo: true }); for (let k = 0; k < 4; k++) m.caixa(k % 2 ? 0.02 : -0.04, 0.72 - k * 0.15, s * 0.03, 0.34 - k * 0.03, 0.045, 0.012, [0xfff4ea, 0xffc23a, 0xff8fb0, 0x8fe9ff][k], [0.6, 0, 0.2], { baixo: true }); } m.solta(); },
  poste: (m) => { m.cilindro(0, 0, 0, 0.16, 0.14, 0.6, 0x3f3850, ME, 8); m.cilindro(0, 0.6, 0, 0.08, 0.055, 6, 0x3f3850, ME, 8); m.caixa(0, 6.5, 0.8, 0.09, 0.09, 1.7, 0x3f3850, ME, { baixo: true }); m.caixa(0, 6.4, 1.6, 0.26, 0.12, 0.7, 0x3f3850, ME, { baixo: true }); m.caixa(0, 6.36, 1.6, 0.2, 0.05, 0.6, 0xffd9a0, [0.4, 0, 4], { baixo: true }); },
};
const FISICA = { cone: [0.25, 0.03, 0.2], lixeira: [0.35, 0.1, 0.5], hidrante: [0.2, 0.2, 0.5], jornal: [0.32, 0.1, 0.5], banco: [0.6, 0.12, 0.35], guardasol: [0.3, 0.04, 0.4], cadeira: [0.5, 0.06, 0.3], mesa: [0.6, 0.08, 0.7], vaso: [0.38, 0.14, 0.5], maquina: [0.5, 0.3, 0.9], cavalete: [0.35, 0.04, 0.5], poste: [0.2, 0.22, 0.2] };   // raio, perda de velocidade, altura do centro

export class Efeitos {
  constructor(cena, mat) {
    const tex = texturaBrilho();
    this.fumo = new Nuvem(cena, 700, false, tex); this.luz = new Nuvem(cena, 900, true, tex);
    this.part = [];
    // Luz no chão: uma poça por poste aceso e um leque à frente de cada carro ligado.
    const quad = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), chao = (t, cor, n) => { const im = new THREE.InstancedMesh(quad, somaComNevoa(new THREE.MeshBasicMaterial({ map: t, color: cor, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -5 })), n); im.frustumCulled = false; im.count = 0; im.renderOrder = 3; cena.add(im); return im; };
    this.pocas = chao(tex, new THREE.Color(1.0, 0.62, 0.32).multiplyScalar(0.55), 160); this.leques = chao(texturaLeque(), new THREE.Color(1.0, 0.86, 0.62).multiplyScalar(0.7), 48); this.nLeque = 0;
    // Marcas de pneu num anel de quadriláteros: a mais velha some primeiro.
    const N = (this.nMarca = 1800); this.iMarca = 0;
    this.mg = new THREE.BufferGeometry(); this.mp = new Float32Array(N * 12); this.ma = new Float32Array(N * 4); const ix = new Uint16Array(N * 6);
    for (let i = 0; i < N; i++) ix.set([0, 1, 2, 2, 1, 3].map((k) => k + i * 4), i * 6);
    this.mg.setAttribute('position', new THREE.BufferAttribute(this.mp, 3).setUsage(THREE.DynamicDrawUsage)); this.mg.setAttribute('al', new THREE.BufferAttribute(this.ma, 1).setUsage(THREE.DynamicDrawUsage)); this.mg.setIndex(new THREE.BufferAttribute(ix, 1));
    const mm = new THREE.Mesh(this.mg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, side: THREE.DoubleSide, vertexShader: 'attribute float al; varying float v; void main(){ v = al; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }', fragmentShader: 'varying float v; void main(){ gl_FragColor = vec4(0.02,0.012,0.03,v); }' }));
    mm.frustumCulled = false; mm.renderOrder = 2; cena.add(mm);
    this.objs = [...objetos, ...postes.map((p) => ({ tipo: 'poste', ...p }))].map((o) => ({ ...o, y: alturaChao(o.x, o.z), x0: o.x, z0: o.z, a0: o.ang, a: o.ang, rx: 0, rz: 0, vx: 0, vy: 0, vz: 0, wx: 0, wz: 0, solto: false, t: 0, dorme: true }));
    this.grade = new Map(); this.porTipo = {};
    for (const o of this.objs) {
      const k = this.ch(o.x, o.z); if (!this.grade.has(k)) this.grade.set(k, []); this.grade.get(k).push(o);
      (this.porTipo[o.tipo] ||= []).push(o); o.i = this.porTipo[o.tipo].length - 1;
    }
    this.im = {};
    for (const [t, l] of Object.entries(this.porTipo)) { const m = new Malha(); FORMAS[t](m); const im = new THREE.InstancedMesh(m.suaviza(30).geo(), mat, l.length); im.castShadow = im.receiveShadow = true; im.frustumCulled = false; im.count = 0; this.im[t] = im; l.forEach((o) => this.matriz(o)); cena.add(im); }
    this.vivos = new Set(); this.jatos = [];
    this.furos = new THREE.InstancedMesh(new THREE.CircleGeometry(0.055, 8), new THREE.MeshBasicMaterial({ color: 0x140e16, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }), 90); this.furos.count = 0; this.iFuro = 0; this.furos.frustumCulled = false; cena.add(this.furos);
  }
  ch(x, z) { return Math.floor(x / 12) * 1000 + Math.floor(z / 12); }
  matriz(o) { E.set(o.rx, o.a, o.rz, 'YXZ'); M4.compose(P.set(o.x, o.y, o.z), Q.setFromEuler(E), UM); (o.mat ||= new Float32Array(16)).set(M4.elements); this.mexeu = true; }
  /** Só entram na placa de vídeo os objetos próximos. Refaz a lista quando algo se mexe ou a câmera anda 4 m. */
  recorta(foco) {
    if (!this.mexeu && this.rx !== undefined && Math.hypot(foco.x - this.rx, foco.z - this.rz) < 4) return;
    this.mexeu = false; this.rx = foco.x; this.rz = foco.z;
    for (const [t, l] of Object.entries(this.porTipo)) { const im = this.im[t], R = t === 'poste' || t === 'guardasol' ? 230 : 110, R2 = R * R; let n = 0; for (const o of l) { const dx = o.x - foco.x, dz = o.z - foco.z; if (dx * dx + dz * dz < R2) im.instanceMatrix.array.set(o.mat, 16 * n++); } im.count = n; im.instanceMatrix.needsUpdate = true; }
  }
  pertoObj(x, z, fn) { for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) for (const o of this.grade.get(this.ch(x + i * 12, z + j * 12)) || []) if (!o.solto) fn(o); }
  /** Pessoa a pé não atravessa objeto pesado. */
  seguraPe(p) { this.pertoObj(p.x, p.z, (o) => { if (o.tipo === 'cone' || o.tipo === 'cadeira') return; const r = FISICA[o.tipo][0] * 0.8 + 0.28, dx = p.x - o.x, dz = p.z - o.z, d = dist(dx, dz); if (d < r) { p.x = o.x + (dx / d) * r; p.z = o.z + (dz / d) * r; } }); }
  atropelaObjetos(c, aviso) {
    const v = Math.hypot(c.vx, c.vz); if (v < 1.4) return;
    const s = Math.sin(c.a), q = Math.cos(c.a);
    if (c.e.nautico) return; this.pertoObj(c.x, c.z, (o) => {
      const dx = o.x - c.x, dz = o.z - c.z, f = dx * s + dz * q, l = -dx * q + dz * s, [r, perda] = FISICA[o.tipo];
      if (Math.abs(f) > c.e.L / 2 + r || Math.abs(l) > c.e.W / 2 + r || c.y > o.y + 1.4) return;
      o.solto = true; o.dorme = false; o.t = 0; this.vivos.add(o);
      const leve = o.tipo === 'poste' ? 0.25 : 0.95; o.vx = c.vx * leve + acaso(-1, 1); o.vz = c.vz * leve + acaso(-1, 1); o.vy = o.tipo === 'poste' ? 1 : 2.2 + v * 0.16;
      o.a = o.tipo === 'poste' ? Math.atan2(c.vx, c.vz) : o.a; o.wx = o.tipo === 'poste' ? 1.6 + v * 0.06 : acaso(4, 9); o.wz = o.tipo === 'poste' ? 0 : acaso(-6, 6);
      const k = 1 - perda * Math.min(1, 12 / v + 0.3); c.vx *= k; c.vz *= k;
      if (o.tipo === 'hidrante') this.jatos.push({ x: o.x0, z: o.z0, t: 14 });
      aviso(c, o, v);
    });
  }
  passoObjetos(dt, foco) {
    for (const o of this.vivos) {
      o.t += dt;
      if (!o.dorme) {
        const cen = o.tipo === 'poste' ? 0.14 : FISICA[o.tipo][2] * 0.5;
        o.vy -= 20 * dt; o.x += o.vx * dt; o.y += o.vy * dt; o.z += o.vz * dt; o.rx += o.wx * dt; o.rz += o.wz * dt;
        const h = alturaChao(o.x, o.z) + cen;
        if (o.tipo === 'poste' && o.rx > Math.PI / 2 - 0.03) { o.rx = Math.PI / 2 - 0.03; o.wx = 0; }
        if (o.y < h) { o.y = h; o.vy = Math.abs(o.vy) > 2 ? -o.vy * 0.35 : 0; const f = Math.exp(-5 * dt); o.vx *= f; o.vz *= f; if (o.tipo !== 'poste') { o.wx *= Math.exp(-4 * dt); o.wz *= Math.exp(-4 * dt); } if (o.t > 1 && Math.abs(o.vx) + Math.abs(o.vz) + Math.abs(o.vy) < 0.12 && Math.abs(o.wx) < 0.15) o.dorme = true; }
        this.matriz(o);
      }
      if (o.t > 25 && dist(o.x0 - foco.x, o.z0 - foco.z) > 95) { Object.assign(o, { x: o.x0, z: o.z0, y: alturaChao(o.x0, o.z0), a: o.a0, rx: 0, rz: 0, solto: false, dorme: true, vx: 0, vz: 0, vy: 0, wx: 0, wz: 0 }); this.vivos.delete(o); this.matriz(o); }
    }
    this.jatos = this.jatos.filter((j) => { j.t -= dt; if (dist(j.x - foco.x, j.z - foco.z) < 90) for (let k = 0; k < 2; k++) this.solta('agua', j.x, 0.3, j.z, acaso(-0.9, 0.9), acaso(8, 11), acaso(-0.9, 0.9)); return j.t > 0; });
  }

  /** tipo: fumo, escuro, poeira, agua (normais); faisca, fogo, nitro (somam luz) */
  solta(tipo, x, y, z, vx = 0, vy = 0, vz = 0) {
    if (this.part.length > 640) return;
    const D = { fumo: [1.25, 1.5, 4.6, 0.92, 0.8, 0.9, 0.3, 0.5], escuro: [1.8, 0.7, 3.2, 0.1, 0.08, 0.11, 0.6, 1.4], poeira: [1.0, 1.0, 3.6, 0.85, 0.6, 0.5, 0.35, 0.2], agua: [1.0, 0.3, 0.9, 0.75, 0.9, 1, 0.5, -16], pingo: [0.17, 0.05, 0.15, 0.62, 0.7, 0.8, 0.4, -7], faisca: [0.45, 0.14, 0.05, 3, 1.7, 0.6, 1, -14], fogo: [0.6, 1.1, 0.5, 2.4, 0.75, 0.15, 0.75, 3], nitro: [0.16, 0.42, 0.12, 0.5, 1.4, 3.2, 0.9, 0], clarao: [0.05, 0.42, 0.2, 2.6, 1.5, 0.6, 0.9, 0], impacto: [0.13, 0.35, 0.95, 1.6, 1.4, 1.1, 0.75, 0], fumaca: [0.7, 0.16, 0.8, 0.75, 0.7, 0.8, 0.28, 0.4], lasca: [0.6, 0.12, 0.7, 0.72, 0.62, 0.66, 0.6, -1.5], tecido: [0.35, 0.1, 0.3, 0.95, 0.85, 0.9, 0.5, -3] }[tipo];
    this.part.push({ tipo, x, y, z, vx, vy, vz, t: 0, d: D, vida: D[0] * acaso(0.75, 1.25) });
  }
  /** Marca na parede atingida: acha a face mais próxima do ponto. O mais velho dá lugar ao novo. */
  furo(h) {
    let md = 0.3, a = null, x = h.x, z = h.z; perto(h.x, h.z, 0.5, (c) => { if (h.y > c.alt || h.x < c.x0 - 0.2 || h.x > c.x1 + 0.2 || h.z < c.z0 - 0.2 || h.z > c.z1 + 0.2) return; for (const [d, r, px, pz] of [[Math.abs(h.x - c.x0), -Math.PI / 2, c.x0 - 0.02, h.z], [Math.abs(h.x - c.x1), Math.PI / 2, c.x1 + 0.02, h.z], [Math.abs(h.z - c.z0), Math.PI, h.x, c.z0 - 0.02], [Math.abs(h.z - c.z1), 0, h.x, c.z1 + 0.02]]) if (d < md) { md = d; a = r; x = px; z = pz; } });
    if (a === null) return; M4.compose(P.set(x, h.y, z), Q.setFromEuler(E.set(0, a, 0, 'YXZ')), UM); const i = this.iFuro++ % 90; this.furos.setMatrixAt(i, M4); this.furos.count = Math.min(90, this.iFuro); this.furos.instanceMatrix.needsUpdate = true;
  }
  explode(x, y, z) {
    for (let k = 0; k < 34; k++) { const a = acaso(0, 6.28), v = acaso(1, 7); this.solta('fogo', x + acaso(-1, 1), y + acaso(0, 1), z + acaso(-1, 1), Math.cos(a) * v, acaso(1, 7), Math.sin(a) * v); if (k % 2) this.solta('escuro', x, y + 0.8, z, Math.cos(a) * v * 0.5, acaso(1, 4), Math.sin(a) * v * 0.5); this.solta('faisca', x, y + 0.6, z, Math.cos(a) * v * 2, acaso(3, 11), Math.sin(a) * v * 2); }
    this.clarao = 1; this.cx = x; this.cy = y; this.cz = z;
  }
  faiscas(x, y, z, n, vx = 0, vz = 0) { for (let k = 0; k < n; k++) this.solta('faisca', x, y, z, vx * 0.3 + acaso(-5, 5), acaso(1, 5), vz * 0.3 + acaso(-5, 5)); }

  /** Rastro das rodas de trás; quem.rastro guarda o ponto anterior de cada lado. */
  rastro(c, ativo) {
    if (!ativo) { c.rastro = null; return; }
    const s = Math.sin(c.a), q = Math.cos(c.a), novo = [];
    for (const l of [1, -1]) {
      const k = l * (c.e.W / 2 - 0.14), x = c.x - s * c.e.eixo - q * k, z = c.z - q * c.e.eixo + s * k; novo.push([x, z]);
      const a = c.rastro?.[(1 - l) / 2]; if (!a) continue;
      const dx = x - a[0], dz = z - a[1], d = Math.hypot(dx, dz); if (d < 0.22) { novo[novo.length - 1] = a; continue; } if (d > 3) continue;
      const nx = (-dz / d) * 0.12, nz = (dx / d) * 0.12, i = this.iMarca++ % this.nMarca, h = alturaChao(x, z) + 0.02, h0 = alturaChao(a[0], a[1]) + 0.02;
      this.mp.set([a[0] + nx, h0, a[1] + nz, a[0] - nx, h0, a[1] - nz, x + nx, h, z + nz, x - nx, h, z - nz], i * 12); this.ma.fill(Math.min(0.62, 0.25 + Math.abs(c.vl) * 0.05), i * 4, i * 4 + 4); this.sujo = true;
    }
    c.rastro = novo;
  }

  passo(dt) {
    this.part = this.part.filter((p) => { p.t += dt; if (p.t > p.vida) return false; const g = p.d[7]; p.vy += g * dt; const f = Math.exp(-(p.tipo === 'fumo' || p.tipo === 'escuro' || p.tipo === 'poeira' ? 1.8 : 0.4) * dt); p.vx *= f; p.vz *= f; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; if (p.y < 0.05) { p.y = 0.05; p.vy *= -0.3; } return true; });
    this.clarao = Math.max(0, (this.clarao || 0) - dt * 2.2);
  }
  /** Leque de farol no chão, à frente do carro. */
  leque(c, k = 1) { if (this.nLeque >= 48) return; const s = Math.sin(c.a), q = Math.cos(c.a), L = 13, x = c.x + s * (c.e.L / 2 + L / 2 - 0.4), z = c.z + q * (c.e.L / 2 + L / 2 - 0.4); E.set(0, c.a, 0, 'YXZ'); M4.compose(P.set(x, c.y + 0.05, z), Q.setFromEuler(E), S3.set(7.5 * k, 1, L)); this.leques.setMatrixAt(this.nLeque++, M4); }
  desenha(foco) {
    this.recorta(foco);
    this.leques.count = this.nLeque; this.leques.instanceMatrix.needsUpdate = true; this.nLeque = 0; let np = 0;
    for (const p of this.part) { const k = p.t / p.vida, [, t0, t1, r, g, b, a] = p.d, tam = t0 + (t1 - t0) * k, n = SOMA.has(p.tipo) ? this.luz : this.fumo; n.poe(p.x, p.y, p.z, tam, r, g, b, a * (1 - k) * Math.min(1, k * 8 + 0.2)); }
    if (this.clarao > 0) this.luz.poe(this.cx, this.cy + 1, this.cz, 26 * this.clarao, 2.6, 1.3, 0.5, this.clarao);
    for (const o of this.porTipo.poste) { if (o.solto) continue; const dx = o.x - foco.x, dz = o.z - foco.z; if (dx * dx + dz * dz > 32000) continue; const s = Math.sin(o.a), c = Math.cos(o.a); this.luz.poe(o.x + s * 1.6, o.y + 6.3, o.z + c * 1.6, 2.6, 1.3, 0.72, 0.34, 0.55); if (np < 160 && dx * dx + dz * dz < 19000) { M4.makeScale(13, 1, 13).setPosition(o.x + s * 2.4, 0.06, o.z + c * 2.4); this.pocas.setMatrixAt(np++, M4); } }
    this.pocas.count = np; this.pocas.instanceMatrix.needsUpdate = true;
    this.fumo.fecha(); this.luz.fecha();
    if (this.sujo) { this.mg.attributes.position.needsUpdate = this.mg.attributes.al.needsUpdate = true; this.sujo = false; }
  }
  escala(alturaPx, fov) { const e = alturaPx / (2 * Math.tan((fov * Math.PI) / 360)); this.fumo.o.material.uniforms.esc.value = e; this.luz.o.material.uniforms.esc.value = e; }
}
const SOMA = new Set(['faisca', 'fogo', 'nitro', 'clarao', 'impacto']);
const E = new THREE.Euler(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), S3 = new THREE.Vector3(), UM = new THREE.Vector3(1, 1, 1), M4 = new THREE.Matrix4();
