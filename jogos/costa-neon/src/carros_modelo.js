// Modelos dos carros, feitos em código. Uma geometria por modelo e cor; rodas em instâncias.
import * as THREE from 'three';
import { Malha, V } from 'jogo/malha.js';

export const MODELOS = {
  sedan: { nome: 'Maré', L: 4.6, W: 1.86, H: 1.42, eixo: 1.38, roda: 0.34, vmax: 43, acel: 10.5, giro: 1, massa: 1.25, vida: 100 },
  taxi: { nome: 'Táxi Coral', L: 4.6, W: 1.86, H: 1.42, eixo: 1.38, roda: 0.34, vmax: 43, acel: 10.5, giro: 1, massa: 1.25, vida: 100, base: 'sedan' },
  policia: { nome: 'Viatura', L: 4.6, W: 1.86, H: 1.42, eixo: 1.38, roda: 0.34, vmax: 52, acel: 14, giro: 1.08, massa: 1.45, vida: 130, base: 'sedan' },
  esportivo: { nome: 'Falena GT', L: 4.4, W: 1.96, H: 1.14, eixo: 1.32, roda: 0.35, vmax: 58, acel: 18, giro: 1.16, massa: 1.1, vida: 100 },
  conversivel: { nome: 'Brisa', L: 4.5, W: 1.88, H: 1.22, eixo: 1.36, roda: 0.34, vmax: 50, acel: 14, giro: 1.08, massa: 1.1, vida: 100 },
  picape: { nome: 'Jangada 4x4', L: 5.2, W: 2.0, H: 1.82, eixo: 1.62, roda: 0.42, vmax: 40, acel: 10, giro: 0.92, massa: 1.7, vida: 140 },
  van: { nome: 'Kombinha', L: 4.7, W: 1.92, H: 2.02, eixo: 1.4, roda: 0.34, vmax: 34, acel: 8, giro: 0.9, massa: 1.6, vida: 120 },
};
export const CORES = {
  sedan: [0xf2f2f6, 0x2c3e78, 0x8f1f3a, 0x3b3f4c, 0x3fa7a0, 0xc9b28a], taxi: [0xffc21f], policia: [0x14161f],
  esportivo: [0xff2a5f, 0xffd21a, 0x12d8e8, 0xff6a13, 0x7b2bff], conversivel: [0xff7eb6, 0x35d0c0, 0xfff1dc, 0xff4d4d],
  picape: [0xb4392f, 0x2f6fae, 0xe8e0d6, 0x3b5a45], van: [0xf6a35c, 0x58b9c9, 0xe86a92],
};
const PINT = [0.24, 0.35, 0], VID = [0.06, 0.55, 0], PRETO = [0.7, 0.1, 0], CROMO = [0.2, 0.9, 0];

/** perfis: lista de [z, meia largura, y de baixo, y do ombro] */
function corpo(m, perfis, cor) {
  const an = perfis.map(([z, w, y0, y1]) => {
    const h = y1 - y0;
    return [V(w * 0.86, y0, z), V(w * 0.97, y0 + h * 0.18, z), V(w, y0 + h * 0.52, z), V(w * 0.95, y0 + h * 0.86, z), V(w * 0.8, y1, z),
      V(-w * 0.8, y1, z), V(-w * 0.95, y0 + h * 0.86, z), V(-w, y0 + h * 0.52, z), V(-w * 0.97, y0 + h * 0.18, z), V(-w * 0.86, y0, z)];
  });
  m.casco(an, (i, k) => (k === 0 || k === 8 ? 0x1b1722 : k === 9 ? 0x15121b : cor), PINT);
}
/** Cabine: base [z0,z1,w] em y0 e teto [z2,z3,w2] em y1. */
function cabine(m, y0, [a, b, w], y1, [c, d, u], cor, teto = true) {
  const P = [V(w, y0, a), V(w, y0, b), V(-w, y0, b), V(-w, y0, a)], T = [V(u, y1, c), V(u, y1, d), V(-u, y1, d), V(-u, y1, c)], VC = 0x1d2136;
  m.quad(P[1], P[0], T[0], T[1], VC, VID); m.quad(P[3], P[2], T[2], T[3], VC, VID);
  m.quad(P[2], P[1], T[1], T[2], VC, VID); m.quad(P[0], P[3], T[3], T[0], VC, VID);
  if (teto) { const k = 0.05; m.quad(V(u, y1, c), V(-u, y1, c), V(-u, y1, d), V(u, y1, d), cor, PINT); m.quad(V(-u * 0.9, y1 + k, c + 0.12), V(-u * 0.9, y1 + k, d - 0.12), V(u * 0.9, y1 + k, d - 0.12), V(u * 0.9, y1 + k, c + 0.12), cor, PINT);
    for (const s of [1, -1]) { const A = V(s * u, y1, c), B = V(s * u, y1, d), C = V(s * u * 0.9, y1 + k, d - 0.12), D = V(s * u * 0.9, y1 + k, c + 0.12); if (s > 0) m.quad(B, A, D, C, cor, PINT); else m.quad(A, B, C, D, cor, PINT); }
    m.quad(V(-u, y1, d), V(u, y1, d), V(u * 0.9, y1 + k, d - 0.12), V(-u * 0.9, y1 + k, d - 0.12), cor, PINT); m.quad(V(u, y1, c), V(-u, y1, c), V(-u * 0.9, y1 + k, c + 0.12), V(u * 0.9, y1 + k, c + 0.12), cor, PINT);
  }
  // Colunas na cor do carro.
  const barra = (p, q, e) => { const n = 0.045; for (const [dx, dz] of [[n, 0], [0, n]]) m.quad(V(p.x - dx, p.y, p.z - dz), V(p.x + dx, p.y, p.z + dz), V(q.x + dx, q.y, q.z + dz), V(q.x - dx, q.y, q.z - dz), cor, PINT), m.quad(V(p.x + dx, p.y, p.z + dz), V(p.x - dx, p.y, p.z - dz), V(q.x - dx, q.y, q.z - dz), V(q.x + dx, q.y, q.z + dz), cor, PINT); };
  for (let i = 0; i < 4; i++) barra(P[i].clone().multiplyScalar(1.004), T[i].clone().multiplyScalar(1.004));
  for (const s of [1, -1]) { const t = 0.48, z0 = a + (b - a) * t, z1 = c + (d - c) * t; barra(V(s * (w + 0.012), y0, z0), V(s * (u + 0.012), y1, z1)); }
}
function detalhes(m, e, { zf, zt, yf, yt, wf, wt, grade = true, farol = [0.42, 0.16] }) {
  for (const s of [1, -1]) {
    m.caixa(s * wf, yf, zf, farol[0], farol[1], 0.1, 0xfff2cf, [0.3, 0, 2.4], { baixo: true });
    m.caixa(s * wt, yt, -zt, farol[0], farol[1] * 0.9, 0.1, 0xff2030, [0.3, 0, 1.5], { baixo: true });
    m.caixa(s * (e.W / 2 + 0.09), e.H * 0.6, 0.62, 0.2, 0.13, 0.16, 0x1b1722, PRETO, { baixo: true });
    // Caixas de roda.
    for (const z of [e.eixo, -e.eixo]) for (let k = 0; k < 10; k++) {
      const a0 = (k / 10) * Math.PI, a1 = ((k + 1) / 10) * Math.PI, R = e.roda + 0.085, x = s * (e.W / 2 + 0.006), p = (a, r) => V(x, e.roda + Math.sin(a) * r, z + Math.cos(a) * r);
      const A = p(a0, 0), B = p(a0, R), C = p(a1, R);
      if (s > 0) m.tri(A, C, B, 0x120f18, PRETO); else m.tri(A, B, C, 0x120f18, PRETO);
    }
  }
  if (grade) m.caixa(0, yf - 0.02, zf - 0.01, wf * 2 - farol[0] - 0.1, farol[1] + 0.02, 0.1, 0x14121a, PRETO, { baixo: true });
  m.caixa(0, 0.24, zf + 0.02, e.W * 0.84, 0.2, 0.14, 0x1b1722, PRETO, { baixo: true }); m.caixa(0, 0.26, -zt - 0.02, e.W * 0.84, 0.2, 0.14, 0x1b1722, PRETO, { baixo: true });
  m.caixa(0, yt - 0.02, -zt - 0.03, 0.5, 0.14, 0.05, 0xf4f0e6, [0.6, 0, 0.1], { baixo: true });
  for (const s of [0.5, -0.5]) m.em(s, 0.27, -zt - 0.05, 0, Math.PI / 2).cilindro(0, -0.1, 0, 0.05, 0.05, 0.14, 0xc8c4d0, CROMO, 8);
  m.solta();
}
const CONSTROI = {
  sedan(m, e, cor, tipo) {
    corpo(m, [[-2.28, 0.78, 0.34, 0.86], [-2.12, 0.9, 0.24, 0.96], [-1.2, 0.93, 0.2, 0.98], [0.1, 0.93, 0.2, 0.95], [1.1, 0.93, 0.2, 0.92], [2.05, 0.88, 0.24, 0.78], [2.3, 0.74, 0.34, 0.66]], cor);
    cabine(m, 0.93, [-1.62, 1.0, 0.8], 1.38, [-1.0, 0.3, 0.62], tipo === 'policia' ? 0xf4f4f8 : cor);
    detalhes(m, e, { zf: 2.24, zt: 2.24, yf: 0.55, yt: 0.66, wf: 0.6, wt: 0.62 });
    if (tipo === 'taxi') { m.caixa(0, 1.42, -0.35, 0.62, 0.2, 0.26, 0xfff4c0, [0.4, 0, 1.6], { baixo: true }); for (const s of [1, -1]) for (let k = 0; k < 12; k++) m.caixa(s * 0.945, k % 2 ? 0.6 : 0.68, -1 + k * 0.17, 0.02, 0.08, 0.17, 0x14121a, PRETO, { baixo: true }); }
    if (tipo === 'policia') {
      for (const s of [1, -1]) { m.caixa(s * 0.936, 0.36, -0.1, 0.03, 0.5, 1.9, 0xf4f4f8, PINT, { baixo: true }); m.caixa(s * 0.955, 0.58, -0.1, 0.02, 0.12, 1.5, 0x2f6bff, PRETO, { baixo: true }); }
      m.caixa(0, 1.43, -0.35, 1.16, 0.05, 0.3, 0x14121a, PRETO, { baixo: true }); m.caixa(0, 0.36, 2.36, 0.9, 0.36, 0.06, 0x14121a, PRETO, { baixo: true });
    }
  },
  esportivo(m, e, cor) {
    corpo(m, [[-2.2, 0.84, 0.36, 0.8], [-2.0, 0.97, 0.22, 0.88], [-1.25, 0.98, 0.16, 0.9], [-0.3, 0.93, 0.15, 0.76], [0.6, 0.93, 0.15, 0.74], [1.35, 0.97, 0.16, 0.76], [2.0, 0.92, 0.18, 0.56], [2.22, 0.76, 0.26, 0.44]], cor);
    cabine(m, 0.74, [-1.7, 0.98, 0.78], 1.1, [-0.72, 0.02, 0.56], cor);
    detalhes(m, e, { zf: 2.12, zt: 2.17, yf: 0.44, yt: 0.62, wf: 0.66, wt: 0.5, farol: [0.44, 0.1], grade: false });
    m.caixa(0, 0.62, -2.18, 1.5, 0.06, 0.1, 0xff2030, [0.3, 0, 1.6], { baixo: true });
    for (const s of [1, -1]) { m.caixa(s * 0.7, 0.86, -1.95, 0.07, 0.26, 0.2, 0x14121a, PRETO); m.caixa(s * 0.935, 0.34, -0.55, 0.06, 0.26, 0.7, 0x14121a, PRETO, { baixo: true }); m.caixa(s * 0.22, 0.765, 1.2, 0.2, 0.02, 1.5, 0xfdfdff, PINT); }
    m.caixa(0, 1.11, -1.98, 1.78, 0.05, 0.34, cor, PINT, { baixo: true });
  },
  conversivel(m, e, cor) {
    corpo(m, [[-2.24, 0.74, 0.36, 0.84], [-2.05, 0.9, 0.24, 0.94], [-1.2, 0.94, 0.19, 0.95], [0.1, 0.94, 0.19, 0.93], [1.1, 0.94, 0.19, 0.92], [2.0, 0.88, 0.22, 0.8], [2.26, 0.74, 0.32, 0.68]], cor);
    m.caixa(0, 0.94, -0.35, 1.36, 0.015, 1.9, 0x2a1c26, PRETO);
    for (const s of [0.36, -0.36]) { m.caixa(s, 0.95, -0.5, 0.5, 0.1, 0.5, 0xf7ecdc, PRETO); m.caixa(s, 0.95, -0.78, 0.5, 0.42, 0.14, 0xf7ecdc, PRETO, { afina: 0.1 }); m.caixa(s, 0.95, -1.22, 0.5, 0.28, 0.14, 0xf7ecdc, PRETO); }
    m.quad(V(-0.78, 0.93, 0.92), V(0.78, 0.93, 0.92), V(0.66, 1.32, 0.5), V(-0.66, 1.32, 0.5), 0x30344e, VID); m.quad(V(0.78, 0.93, 0.9), V(-0.78, 0.93, 0.9), V(-0.66, 1.32, 0.48), V(0.66, 1.32, 0.48), 0x30344e, VID);
    m.caixa(0, 1.3, 0.49, 1.36, 0.04, 0.06, 0xd8d4e0, CROMO, { baixo: true }); m.caixa(0.36, 1.0, 0.28, 0.34, 0.05, 0.05, 0x14121a, PRETO, { baixo: true });
    detalhes(m, e, { zf: 2.2, zt: 2.2, yf: 0.56, yt: 0.66, wf: 0.58, wt: 0.6 });
  },
  picape(m, e, cor) {
    corpo(m, [[-2.56, 0.9, 0.5, 1.06], [-2.45, 0.99, 0.42, 1.12], [-0.5, 1.0, 0.36, 1.12], [1.2, 1.0, 0.36, 1.14], [2.35, 0.96, 0.42, 1.06], [2.58, 0.84, 0.5, 0.94]], cor);
    cabine(m, 1.12, [-0.62, 1.14, 0.86], 1.78, [-0.46, 0.5, 0.72], cor);
    m.caixa(0, 1.125, -1.6, 1.5, 0.015, 1.7, 0x241d2a, PRETO); for (const s of [1, -1]) m.caixa(s * 0.84, 1.1, -1.6, 0.14, 0.16, 1.9, cor, PINT); m.caixa(0, 1.1, -2.46, 1.7, 0.16, 0.12, cor, PINT);
    detalhes(m, e, { zf: 2.52, zt: 2.52, yf: 0.76, yt: 0.8, wf: 0.68, wt: 0.78, farol: [0.36, 0.22] });
    m.caixa(0, 1.84, 0.1, 1.2, 0.09, 0.12, 0xfff2cf, [0.3, 0, 1.4], { baixo: true });
  },
  van(m, e, cor) {
    corpo(m, [[-2.32, 0.84, 0.36, 1.0], [-2.2, 0.94, 0.26, 1.06], [0, 0.96, 0.22, 1.06], [2.1, 0.94, 0.26, 1.05], [2.3, 0.84, 0.36, 0.98]], cor);
    cabine(m, 1.05, [-2.2, 2.16, 0.88], 1.94, [-2.0, 1.66, 0.76], 0xfdf4ea);
    detalhes(m, e, { zf: 2.26, zt: 2.28, yf: 0.62, yt: 0.7, wf: 0.6, wt: 0.68, farol: [0.3, 0.26], grade: false });
    m.caixa(0, 2.0, -0.2, 0.9, 0.07, 2.7, 0xff7eb6, PINT, { baixo: true, afina: 0.1 }); m.caixa(0, 0.98, 2.2, 1.5, 0.06, 0.12, 0xfdf4ea, PINT);
  },
};
const cache = new Map();
export function geometriaCarro(tipo, cor) {
  const k = tipo + cor;
  if (!cache.has(k)) {
    const e = MODELOS[tipo], m = new Malha();
    CONSTROI[e.base || tipo](m, e, cor, tipo);
    cache.set(k, m.suaviza(34).geo());
  }
  return cache.get(k);
}
export function geometriaRoda() {
  const m = new Malha();
  m.em(0, 0, 0, 0, 0, Math.PI / 2);
  m.cilindro(0, -0.12, 0, 1, 1, 0.24, 0x17141d, [0.85, 0, 0], 18);
  m.em(0, 0, 0, 0, 0, -Math.PI / 2); m.cilindro(0, -0.12, 0, 1, 1, 0.24, 0x17141d, [0.85, 0, 0], 18, true);
  for (const s of [1, -1]) {
    m.em(0, 0, 0, 0, 0, s * -Math.PI / 2); m.cilindro(0, 0.12, 0, 0.66, 0.6, 0.012, 0xc9c5d4, [0.25, 0.9, 0], 16);
    for (let k = 0; k < 5; k++) m.em(0, 0, 0, 0, 0, 0).tri(V(s * 0.136, Math.sin(k * 1.2566) * 0.16, Math.cos(k * 1.2566) * 0.16), V(s * 0.136, Math.sin(k * 1.2566 + s * 0.42) * 0.56, Math.cos(k * 1.2566 + s * 0.42) * 0.56), V(s * 0.136, Math.sin(k * 1.2566 - s * 0.42) * 0.56, Math.cos(k * 1.2566 - s * 0.42) * 0.56), 0x231e2b, [0.7, 0.2, 0]);
  }
  return m.solta().suaviza(40).geo();
}
