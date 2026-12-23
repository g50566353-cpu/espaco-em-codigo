// Construtor de geometria: junta muitas peças numa malha só, para gastar poucas chamadas de desenho.
import * as THREE from 'three';

const cor = new THREE.Color();
const V = (x, y, z) => new THREE.Vector3(x, y, z);

export class Malha {
  constructor() { this.p = []; this.n = []; this.c = []; this.u = []; this.m = []; this.mt = null; }
  /** Matriz aplicada às próximas peças (null = nenhuma). */
  em(x = 0, y = 0, z = 0, ry = 0, rx = 0, rz = 0, s = 1) {
    this.mt = new THREE.Matrix4().compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), V(s, s, s));
    return this;
  }
  solta() { this.mt = null; return this; }
  /** mat = [rugosidade, metal, brilho próprio] */
  tri(a, b, c, hex, mat = [0.8, 0, 0], uv = null) {
    if (this.mt) { a = a.clone().applyMatrix4(this.mt); b = b.clone().applyMatrix4(this.mt); c = c.clone().applyMatrix4(this.mt); }
    const n = b.clone().sub(a).cross(c.clone().sub(a)).normalize();
    cor.set(hex);
    [a, b, c].forEach((v, i) => {
      this.p.push(v.x, v.y, v.z); this.n.push(n.x, n.y, n.z); this.c.push(cor.r, cor.g, cor.b);
      this.m.push(mat[0], mat[1], mat[2]);
      this.u.push(uv ? uv[i][0] : 0, uv ? uv[i][1] : 0);
    });
  }
  /** Quadrilátero a, b, c, d em sentido anti-horário visto de frente. */
  quad(a, b, c, d, hex, mat, uv = [[0, 0], [1, 0], [1, 1], [0, 1]]) {
    this.tri(a, b, c, hex, mat, [uv[0], uv[1], uv[2]]);
    this.tri(a, c, d, hex, mat, [uv[0], uv[2], uv[3]]);
  }
  /** Caixa com base em y. faces: quais desenhar. uvm: metros por repetição da textura. */
  caixa(x, y, z, lx, ly, lz, hex, mat, { baixo = false, topo = true, uvm = null, uo = 0, corTopo = hex, afina = 0 } = {}) {
    const a = lx / 2, b = lz / 2, f = 1 - afina, y1 = y + ly;
    const P = (sx, t, sz) => V(x + sx * a * (t ? f : 1), t ? y1 : y, z + sz * b * (t ? f : 1));
    const uv = (l) => (uvm ? [[uo, 0], [uo + l / uvm[0], 0], [uo + l / uvm[0], ly / uvm[1]], [uo, ly / uvm[1]]] : undefined);
    this.quad(P(-1, 0, 1), P(1, 0, 1), P(1, 1, 1), P(-1, 1, 1), hex, mat, uv(lx));
    this.quad(P(1, 0, 1), P(1, 0, -1), P(1, 1, -1), P(1, 1, 1), hex, mat, uv(lz));
    this.quad(P(1, 0, -1), P(-1, 0, -1), P(-1, 1, -1), P(1, 1, -1), hex, mat, uv(lx));
    this.quad(P(-1, 0, -1), P(-1, 0, 1), P(-1, 1, 1), P(-1, 1, -1), hex, mat, uv(lz));
    if (topo) this.quad(P(-1, 1, 1), P(1, 1, 1), P(1, 1, -1), P(-1, 1, -1), corTopo, mat, uvm ? [[0, 0], [0, 0], [0, 0], [0, 0]] : undefined);
    if (baixo) this.quad(P(-1, 0, -1), P(1, 0, -1), P(1, 0, 1), P(-1, 0, 1), hex, mat);
  }
  /** Chapa deitada, virada para cima. */
  chapa(x, y, z, lx, lz, hex, mat, uv) {
    const a = lx / 2, b = lz / 2;
    this.quad(V(x - a, y, z + b), V(x + a, y, z + b), V(x + a, y, z - b), V(x - a, y, z - b), hex, mat, uv);
  }
  cilindro(x, y, z, r0, r1, h, hex, mat, lados = 10, tampa = true) {
    for (let i = 0; i < lados; i++) {
      const a = (i / lados) * 6.28319, b = ((i + 1) / lados) * 6.28319;
      const A = V(x + Math.sin(a) * r0, y, z + Math.cos(a) * r0), B = V(x + Math.sin(b) * r0, y, z + Math.cos(b) * r0);
      const C = V(x + Math.sin(b) * r1, y + h, z + Math.cos(b) * r1), D = V(x + Math.sin(a) * r1, y + h, z + Math.cos(a) * r1);
      this.quad(A, B, C, D, hex, mat);
      if (tampa && r1 > 0.001) this.tri(V(x, y + h, z), D, C, hex, mat);
    }
  }
  /** Casco por anéis: aneis = [[Vector3…], …], todos com o mesmo número de pontos. */
  casco(aneis, hex, mat, { fecha = true } = {}) {
    const pega = (i, k) => (typeof hex === 'function' ? hex(i, k) : hex);
    for (let i = 0; i < aneis.length - 1; i++) {
      const A = aneis[i], B = aneis[i + 1], n = A.length;
      for (let k = 0; k < n; k++) this.quad(A[k], A[(k + 1) % n], B[(k + 1) % n], B[k], pega(i, k), mat);
    }
    if (fecha) for (const [an, inv] of [[aneis[0], true], [aneis[aneis.length - 1], false]]) {
      const m = an.reduce((s, v) => s.add(v), V(0, 0, 0)).multiplyScalar(1 / an.length);
      for (let k = 0; k < an.length; k++) { const a = an[k], b = an[(k + 1) % an.length]; if (inv) this.tri(m, b, a, pega(0, k), mat); else this.tri(m, a, b, pega(0, k), mat); }
    }
    return this;
  }
  /** Elipsoide: cabeças, capacetes, espelhos, folhagem. */
  bola(x, y, z, rx, ry, rz, hex, mat, n = 8, k = 6, y0 = -1, y1 = 1) {
    const an = [], a0 = Math.asin(y0), a1 = Math.asin(y1);
    for (let i = 0; i <= k; i++) { const t = a0 + ((a1 - a0) * i) / k, c = Math.max(0.001, Math.cos(t)), s = Math.sin(t); an.push(Array.from({ length: n }, (_, j) => { const u = (j / n) * 6.28319; return V(x + Math.sin(u) * c * rx, y + s * ry, z + Math.cos(u) * c * rz); })); }
    return this.casco(an, hex, mat, { fecha: y0 > -0.99 || y1 < 0.99 });
  }
  /** Tubo entre dois pontos. */
  tubo(a, b, r0, r1, hex, mat, n = 6) {
    const d = b.clone().sub(a).normalize(), u = Math.abs(d.y) > 0.9 ? V(1, 0, 0) : V(0, 1, 0), p = u.clone().cross(d).normalize(), q = d.clone().cross(p);
    const an = [[a, r0], [b, r1]].map(([c, r]) => Array.from({ length: n }, (_, j) => { const t = (j / n) * 6.28319; return c.clone().addScaledVector(p, Math.cos(t) * r).addScaledVector(q, Math.sin(t) * r); }));
    return this.casco(an, hex, mat);
  }
  /** Espelha em x (mão direita a partir da esquerda), sem virar as faces do avesso. */
  espelha() {
    for (const l of [this.p, this.n]) for (let i = 0; i < l.length; i += 3) l[i] *= -1;
    for (const [l, n] of [[this.p, 3], [this.n, 3], [this.c, 3], [this.m, 3], [this.u, 2]]) for (let t = 0; t < l.length; t += n * 3) for (let k = 0; k < n; k++) { const a = l[t + n + k]; l[t + n + k] = l[t + n * 2 + k]; l[t + n * 2 + k] = a; }
    return this;
  }
  /** Suaviza as normais entre faces que se encontram com ângulo menor que o limite (graus). */
  suaviza(graus = 40) {
    const lim = Math.cos((graus * Math.PI) / 180), mapa = new Map(), { p, n } = this, q = p.length / 3, novo = n.slice();
    const ch = (i) => `${Math.round(p[i * 3] * 500)},${Math.round(p[i * 3 + 1] * 500)},${Math.round(p[i * 3 + 2] * 500)}`;
    for (let i = 0; i < q; i++) { const k = ch(i); if (!mapa.has(k)) mapa.set(k, []); mapa.get(k).push(i); }
    for (let i = 0; i < q; i++) {
      let x = 0, y = 0, z = 0;
      for (const j of mapa.get(ch(i))) {
        if (n[i * 3] * n[j * 3] + n[i * 3 + 1] * n[j * 3 + 1] + n[i * 3 + 2] * n[j * 3 + 2] < lim) continue;
        x += n[j * 3]; y += n[j * 3 + 1]; z += n[j * 3 + 2];
      }
      const d = Math.hypot(x, y, z) || 1;
      novo[i * 3] = x / d; novo[i * 3 + 1] = y / d; novo[i * 3 + 2] = z / d;
    }
    this.n = novo;
    return this;
  }
  get vazia() { return !this.p.length && !this.feitos; }
  /** Guarda o que já foi montado em vetores compactos (um terço da memória). Só entre uma peça e outra, em malhas grandes. */
  compacta(min = 12000) {
    if (this.p.length < min) return this;
    this.feitos ||= []; this.feitos.push([this.p, this.n, this.c, this.u, this.m].map((l) => new Float32Array(l)));
    this.p = []; this.n = []; this.c = []; this.u = []; this.m = []; return this;
  }
  geo() {
    const g = new THREE.BufferGeometry(), L = ['p', 'n', 'c', 'u', 'm'];
    if (this.feitos) this.compacta(1);
    L.forEach((k, i) => {
      let l = this[k];
      if (this.feitos) { l = new Float32Array(this.feitos.reduce((s, b) => s + b[i].length, 0)); let o = 0; for (const b of this.feitos) { l.set(b[i], o); o += b[i].length; b[i] = null; } } else l = new Float32Array(l);
      g.setAttribute(['position', 'normal', 'color', 'uv', 'aMat'][i], new THREE.BufferAttribute(l, k === 'u' ? 2 : 3));
    });
    this.feitos &&= null;
    g.computeBoundingSphere();
    return g;
  }
}
export { V };
