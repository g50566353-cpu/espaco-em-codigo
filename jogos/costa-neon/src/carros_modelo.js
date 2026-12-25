// Modelos dos carros, feitos em código: carroceria suave com caixas de roda, vidros, bancos, motorista, faróis e placas.
import * as THREE from 'three';
import { Malha, V } from 'jogo/malha.js';
import { limitar } from 'jogo/base.js';

import { moto, aviao } from 'jogo/aeronautica.js';
import { NAUTICOS } from 'jogo/nautica.js';
export const MODELOS = {
  trilha:{nome:'Vereda 300',duas:true,terra:true,base:'moto',L:2.26,W:.81,H:1.42,eixo:.78,roda:.354,vmax:45,acel:15,giro:.98,massa:.33,vida:95,assento:[0,.46,-.34,1]},
  pista:{nome:'Raio 900 R',duas:true,base:'moto',L:2.26,W:.79,H:1.29,eixo:.78,roda:.335,vmax:65,acel:20.2,giro:.77,massa:.39,vida:79,assento:[0,.42,-.34,1]},
  compacto:{nome:'Pingo 1.4',L:3.76,W:1.7,H:1.5,eixo:1.16,roda:.308,vmax:39,acel:11.4,giro:1.04,massa:1.02,vida:94,assento:[.33,.14,-.12,.87]},
  utilitario:{nome:'Serra Alto 4x4',terra:true,base:'compacto',L:4.96,W:2.06,H:1.89,eixo:1.5,roda:.415,vmax:44,acel:10.6,giro:.95,massa:1.88,vida:155,assento:[.4,.35,-.12,.96]},
  gt:{nome:'Flecha GT',base:'compacto',L:4.56,W:1.94,H:1.34,eixo:1.37,roda:.35,vmax:58,acel:15,giro:1.03,massa:1.38,vida:115,assento:[.36,.04,-.16,.86]},
  moto: { duas:true,nome:'Fagulha 650', L:2.22,W:.79,H:1.29,eixo:.78,roda:.334,vmax:57,acel:18,giro:.84,massa:.36,vida:80,assento:[0,.42,-.34,1] },
  aviao: { nome:'Albatroz 7', L:7.6,W:1.4,H:2.8,eixo:1.6,roda:.25,vmax:69,acel:12,giro:.8,massa:2,vida:165,assento:[.27,.62,.62,.86] },
  // Barcos: calado é a água mínima de que o casco precisa; monta = pilotado como moto.
  lancha: { nome:'Marlim 24', nautico:true, L:7,W:2.44,H:2,eixo:1.6,roda:.3,calado:.55,vmax:30,acel:9.5,giro:1.05,massa:1.7,vida:140,assento:[.46,.5,-.6,.96] },
  patrulha: { nome:'Patrulha do Mar', base:'lancha', nautico:true, L:7,W:2.44,H:2,eixo:1.6,roda:.3,calado:.55,vmax:33,acel:12,giro:1.25,massa:1.9,vida:170,assento:[.46,.5,-.6,.96] },
  jetski: { nome:'Faísca do Mar', nautico:true, monta:true, L:3.1,W:1.08,H:1.12,eixo:.8,roda:.3,calado:.34,vmax:33,acel:14,giro:1.75,massa:.45,vida:90,assento:[0,.2,-.42,1] },
  traineira: { nome:'Traineira Dona Flor', nautico:true, L:9.5,W:3.2,H:4,eixo:1.8,roda:.3,calado:.9,vmax:13,acel:3.6,giro:.8,massa:4.2,vida:260,assento:[0,.66,.7,.98] },
  sedan: { nome: 'Maré', L: 4.6, W: 1.86, H: 1.42, eixo: 1.38, roda: 0.34, vmax: 43, acel: 10.5, giro: 1, massa: 1.25, vida: 100, assento: [0.36, 0.1, -0.1, 0.88] },
  taxi: { nome: 'Táxi Coral', L: 4.6, W: 1.86, H: 1.42, eixo: 1.38, roda: 0.34, vmax: 43, acel: 10.5, giro: 1, massa: 1.25, vida: 100, assento: [0.36, 0.1, -0.1, 0.88], base: 'sedan' },
  policia: { nome: 'Viatura', L: 4.6, W: 1.86, H: 1.42, eixo: 1.38, roda: 0.34, vmax: 52, acel: 14, giro: 1.08, massa: 1.45, vida: 130, assento: [0.36, 0.1, -0.1, 0.88], base: 'sedan' },
  esportivo: { nome: 'Falena GT', L: 4.4, W: 1.96, H: 1.14, eixo: 1.32, roda: 0.35, vmax: 58, acel: 18, giro: 1.16, massa: 1.1, vida: 100, assento: [0.36, -0.03, -0.2, 0.8] },
  conversivel: { nome: 'Brisa', L: 4.5, W: 1.88, H: 1.22, eixo: 1.36, roda: 0.34, vmax: 50, acel: 14, giro: 1.08, massa: 1.1, vida: 100, assento: [0.36, 0.46, -0.44, 0.97] },
  picape: { nome: 'Jangada 4x4', L: 5.2, W: 2.0, H: 1.82, eixo: 1.62, roda: 0.42, vmax: 40, acel: 10, giro: 0.92, massa: 1.7, vida: 140, assento: [0.4, 0.4, 0.12, 0.94] },
  van: { nome: 'Kombinha', L: 4.7, W: 1.92, H: 2.02, eixo: 1.4, roda: 0.34, vmax: 34, acel: 8, giro: 0.9, massa: 1.6, vida: 120, assento: [0.4, 0.53, 1.22, 0.94] },
};
export const CORES = {
  trilha:[0x9acb26,0xeb5b16],pista:[0x3064fe,0xf12648],
  compacto:[0xffffde,0xffb31f,0x196980],utilitario:[0x536747,0xa3aeae,0x29354f],gt:[0x8a3eab,0xf24a20,0x1b779b],
  moto:[0xff5532,0x00dfbc],aviao:[0xff5c1c,0x00aacd],
  lancha:[0x1f8fc4,0xff4f6e,0x14b89a],patrulha:[0x2a4fae],jetski:[0xffc21f,0xff3f7a,0x19d3e6],traineira:[0x2f7f9a,0xc8503a],
  sedan: [0xf2f2f6, 0x2c3e78, 0x8f1f3a, 0x3b3f4c, 0x3fa7a0, 0xc9b28a], taxi: [0xffc21f], policia: [0x14161f],
  esportivo: [0xff2a5f, 0xffd21a, 0x12d8e8, 0xff6a13, 0x7b2bff], conversivel: [0xff7eb6, 0x35d0c0, 0xfff1dc, 0xff4d4d],
  picape: [0xb4392f, 0x2f6fae, 0xe8e0d6, 0x3b5a45], van: [0xf6a35c, 0x58b9c9, 0xe86a92],
};
const PINT = [0.148, 0.52, 0], PRETO = [0.7, 0.1, 0], FENDA = [0.95, 0, 0], CROMO = [0.12, 0.95, 0], LISO = [0.25, 0.3, 0], TEC = [0.85, 0, 0], BX = { baixo: true };

/** Interpola uma lista [z, v…] com curva suave (Catmull-Rom sem passar do ponto). */
function perfil(P, z) {
  let i = 0; while (i < P.length - 2 && z > P[i + 1][0]) i++; const A = P[i], B = P[i + 1], h = B[0] - A[0], t = limitar((z - A[0]) / h, 0, 1), O = P[i - 1] || A, D = P[i + 2] || B, r = [];
  for (let k = 1; k < A.length; k++) { const d = (B[k] - A[k]) / h, da = O === A ? d : (d + (A[k] - O[k]) / (A[0] - O[0])) / 2, db = D === B ? d : (d + (D[k] - B[k]) / (D[0] - B[0])) / 2, lim = (q) => (d === 0 || q * d < 0 ? 0 : Math.sign(d) * Math.min(Math.abs(q), Math.abs(d) * 3)), a = lim(da), b = lim(db), t2 = t * t, t3 = t2 * t; r.push((2 * t3 - 3 * t2 + 1) * A[k] + (t3 - 2 * t2 + t) * h * a + (-2 * t3 + 3 * t2) * B[k] + (t3 - t2) * h * b); }
  return r;
}
/** Meia largura da lateral na posição z e na altura y: a chapa é mais estreita embaixo e no ombro. */
function flanco(P, z, y, bojo = 0.045) { const [w, y0, y1] = perfil(P, z), t = limitar((y - y0) / (y1 - y0), 0, 1); return w * (0.93 + 0.07 * Math.sin(Math.min(1, t * 1.5) * 1.5708)) - (t > 0.6 ? (t - 0.6) ** 2 * 0.62 * w * 0.6 : 0) + (t > 0.46 && t < 0.66 ? bojo * 0.35 : 0); }
/**
 * Carroceria. P: [z, meia largura, y do fundo, y do ombro (linha dos vidros), y do centro do capô].
 * A lateral abre arcos de roda de verdade; portas, capô e mala ganham fendas; a saia fica preta.
 */
function lataria(m, e, P, cor, { portas = [], saia = 0.07, fendas = [], bojo = 0.045, dentro = [9, 9] } = {}) {
  const z0 = P[0][0], z1 = P[P.length - 1][0], R = e.roda + 0.075, NZ = leve ? 9 : 26, NA = leve ? 5 : 12, zs = new Set(); for (let k = 0; k <= NZ; k++) zs.add(+(z0 + ((z1 - z0) * k) / NZ).toFixed(3));
  for (const s of [1, -1]) for (let k = 0; k <= NA; k++) zs.add(+(s * e.eixo + Math.cos((k / NA) * Math.PI) * R).toFixed(3));
  if (leve) portas = fendas = []; for (const f of [...portas, ...fendas]) for (const d of [-0.009, 0.009]) zs.add(+(f + d).toFixed(3));
  const Z = [...zs].sort((a, b) => a - b).filter((z, i, l) => !i || z - l[i - 1] > 0.004), escuro = new THREE.Color(cor).multiplyScalar(0.12).getHex();
  const lado = (z) => {                          // pontos de baixo para cima, até o meio do carro
    const [w, y0, y1, yc] = perfil(P, z); let b = y0; for (const c of [e.eixo, -e.eixo]) { const d = Math.abs(z - c); if (d < R) b = Math.max(b, e.roda + Math.sqrt(R * R - d * d)); } b = Math.min(b, y1 - 0.09);
    const h = y1 - y0, q = (t) => Math.max(b, y0 + h * t), larg = (y) => flanco(P, z, y, bojo);
    const L = (leve ? [b, Math.max(b, y0 + saia), q(0.5), q(0.9)] : [b, Math.max(b, y0 + saia), q(0.34), q(0.52), q(0.64), q(0.82), q(0.94)]).map((y, i) => [larg(y) - (i ? 0 : 0.02), y]);
    if (leve) L.push([w * 0.8, y1 + (yc - y1) * 0.3], [0, yc]); else L.push([w * 0.86, y1 + (yc - y1) * 0.12], [w * 0.62, y1 + (yc - y1) * 0.66], [w * 0.3, y1 + (yc - y1) * 0.95], [0, yc]); return L;
  };
  const S = Z.map(lado), fenda = (z) => portas.some((f) => Math.abs(z - f) < 0.007), corte = (z) => fendas.some((f) => Math.abs(z - f) < 0.007);
  for (let i = 0; i < Z.length - 1; i++) {
    const a = S[i], b = S[i + 1], zm = (Z[i] + Z[i + 1]) / 2, n = a.length;
    for (let k = 0; k < n - 1; k++) {
      if (a[k + 1][1] - a[k][1] < 1e-4 && b[k + 1][1] - b[k][1] < 1e-4 && k < (leve ? 3 : 6)) continue;
      const preto = (k === 0 && saia > 0) , f = (k > 0 && k < 6 && fenda(zm)) || (k > 6 && corte(zm)), forro = !leve && k > 6 && zm > dentro[0] && zm < dentro[1], c = preto ? 0x18151f : forro ? 0x1b1722 : f ? escuro : cor, mt = preto ? PRETO : forro ? TEC : f ? FENDA : PINT;
      for (const s of [1, -1]) { const p = (q, z) => V(s * q[0], q[1], z), A = p(a[k], Z[i]), B = p(b[k], Z[i + 1]), C = p(b[k + 1], Z[i + 1]), D = p(a[k + 1], Z[i]); if (s > 0) m.quad(B, A, D, C, c, mt); else m.quad(A, B, C, D, c, mt); }
    }
  }
  for (const [i, s] of [[0, -1], [Z.length - 1, 1]]) {       // frente e traseira
    const q = S[i], z = Z[i], n = q.length; for (let k = 0; k < n - 1; k++) { const A = V(q[k][0], q[k][1], z), B = V(-q[k][0], q[k][1], z), C = V(-q[k + 1][0], q[k + 1][1], z), D = V(q[k + 1][0], q[k + 1][1], z), c = k ? cor : 0x18151f; if (s > 0) m.quad(B, A, D, C, c, PINT); else m.quad(A, B, C, D, c, PINT); }
  }
  // Fundo e cavidade das rodas: sem isso dá para ver a rua através do carro.
  m.caixa(0, P[2][2] + 0.03, 0, e.W * 0.8, 0.05, e.L * 0.9, 0x0e0c13, FENDA, BX);
  if (leve) { for (const s of [1, -1]) for (const c of [e.eixo, -e.eixo]) m.caixa(s * (e.W / 2 - 0.3), 0.2, c, 0.1, R * 1.5, R * 1.9, 0x0c0a10, FENDA, BX); return; }
  for (const s of [1, -1]) for (const c of [e.eixo, -e.eixo]) {
    const x0 = s * (e.W / 2 - 0.36), x1 = s * (e.W / 2 - 0.012), N = 10, A = (t, x) => V(x, e.roda + Math.sin(t) * (R - 0.004), c + Math.cos(t) * (R - 0.004));
    for (let k = 0; k < N; k++) { const t0 = (k / N) * Math.PI, t1 = ((k + 1) / N) * Math.PI, a = A(t0, x0), b = A(t1, x0), d = A(t1, x1), f = A(t0, x1); if (s > 0) m.quad(a, b, d, f, 0x0c0a10, FENDA); else m.quad(f, d, b, a, 0x0c0a10, FENDA); if (s > 0) m.tri(V(x0, e.roda, c), a, b, 0x0c0a10, FENDA); else m.tri(V(x0, e.roda, c), b, a, 0x0c0a10, FENDA); }
    // Friso do para-lama, em relevo.
    const F = (t, r, x) => V(x, e.roda + Math.sin(t) * r, c + Math.cos(t) * r), xf = s * (perfil(P, c)[0] + 0.004); for (let k = 0; k < 14; k++) { const t0 = 0.12 + (k / 14) * 2.9, t1 = 0.12 + ((k + 1) / 14) * 2.9, a = F(t0, R, xf + s * 0.012), b = F(t1, R, xf + s * 0.012), d = F(t1, R + 0.05, xf - s * 0.02), f = F(t0, R + 0.05, xf - s * 0.02); if (s > 0) m.quad(a, f, d, b, cor, PINT); else m.quad(b, d, f, a, cor, PINT); }
  }
}
/** Verdadeiro enquanto se monta a versão leve, usada de longe. */
let leve = false;
/** Cabine com colunas curvas. Vidros vão para a malha transparente v. */
function cabine(m, v, { y0, y1, base: [a, b, w], teto: [c, d, u], cor, corTeto = cor, meio = 0.5, abaula = 0.045, tresVidros = false, pinta = PINT }) {
  const VC = 0x141a28, VM = [0.03, 0.2, 0], n = leve ? 1 : 5;
  if (leve) v = m;
  const lat = (s, z, t) => { const ww = w + (u - w) * (t + 0.18 * t * (1 - t)); return V(s * ww, y0 + (y1 - y0) * t, z); }, za = (t) => a + (c - a) * t, zb = (t) => b + (d - b) * t;
  // Teto abaulado.
  const N = leve ? 2 : 8, K = leve ? 2 : 6, T = (i, k) => { const p = i / N, q = (k / K) * 2 - 1, z = c + (d - c) * p; return V(q * u * (1 - 0.03 * (2 * p - 1) ** 2), y1 + abaula * (1 - q ** 4) * (1 - (2 * p - 1) ** 6 * 0.9), z); };
  for (let i = 0; i < N; i++) for (let k = 0; k < K; k++) m.quad(T(i, k), T(i + 1, k), T(i + 1, k + 1), T(i, k + 1), corTeto, pinta);
  // Laterais: vidro com moldura e colunas da cor do carro.
  const cols = tresVidros ? [0.33, 0.66] : [meio];
  for (const s of [1, -1]) {
    const Q = (p, q, r, t, c0, mt, M) => (s > 0 ? M.quad(p, q, r, t, c0, mt) : M.quad(q, p, t, r, c0, mt));
    for (let i = 0; i < n; i++) { const t0 = i / n, t1 = (i + 1) / n; Q(lat(s, zb(t0), t0), lat(s, za(t0), t0), lat(s, za(t1), t1), lat(s, zb(t1), t1), VC, VM, v); }
    const barra = (z0, z1, larg, c0 = cor) => { for (let i = 0; i < n; i++) { const t0 = i / n, t1 = (i + 1) / n, A = lat(s, z0 + (z1 - z0) * t0, t0), B = lat(s, z0 + (z1 - z0) * t1, t1), o = s * 0.012; Q(V(A.x + o, A.y, A.z + larg), V(A.x + o, A.y, A.z - larg), V(B.x + o, B.y, B.z - larg), V(B.x + o, B.y, B.z + larg), c0, c0 === cor ? pinta : LISO, m); } };
    barra(a + 0.02, c + 0.05, 0.06); barra(b - 0.02, d - 0.05, 0.045); for (const q of cols) barra(a + (b - a) * q, c + (d - c) * q, 0.035, 0x100e15);
    const tira = (t, h, c0, mt) => Q(V(lat(s, 0, t).x + s * 0.014, y0 + (y1 - y0) * t - h, zb(t)), V(lat(s, 0, t).x + s * 0.014, y0 + (y1 - y0) * t - h, za(t)), V(lat(s, 0, t).x + s * 0.016, y0 + (y1 - y0) * t + h, za(t)), V(lat(s, 0, t).x + s * 0.016, y0 + (y1 - y0) * t + h, zb(t)), c0, mt, m); tira(0.02, 0.02, 0xc8c6d2, CROMO); tira(0.985, 0.03, cor, pinta);
  }
  // Para-brisa e vidro de trás, curvos.
  for (const [zz, s] of [[zb, 1], [za, -1]]) { const G = (t, q) => { const p = lat(1, 0, t); return V(p.x * q, p.y, zz(t) + s * 0.05 * (1 - q * q)); }; for (let i = 0; i < n; i++) for (let k = 0; k < 6; k++) { const q0 = (k / 6) * 2 - 1, q1 = ((k + 1) / 6) * 2 - 1, t0 = i / n, t1 = (i + 1) / n; if (s > 0) v.quad(G(t0, q0), G(t0, q1), G(t1, q1), G(t1, q0), VC, VM); else v.quad(G(t0, q1), G(t0, q0), G(t1, q0), G(t1, q1), VC, VM); } }
  for (let k = 0; k < 2; k++) m.em(-0.1 - k * 0.5 + 0.35, y0 + 0.03, b - 0.02, 0, -0.3, 0).caixa(0, 0, 0, 0.44, 0.012, 0.02, 0x0c0a10, PRETO, BX); m.solta();
}
function interior(m, { y, yb, z, larg = 0.36, tras = true, couro = 0x3b2f42, painel = 0.62, alto = 0.52 }) {
  if (leve) return; m.caixa(0, yb - 0.34, z - 0.25, larg * 4, 0.03, 2.1, 0x14111a, TEC, BX);
  const banco = (x, zz) => { m.caixa(x, yb - 0.3, zz, 0.5, 0.14, 0.5, couro, TEC, { afina: 0.06 }); m.em(x, yb - 0.2, zz - 0.25, 0, -0.18).caixa(0, 0, 0, 0.48, alto, 0.12, couro, TEC, { afina: 0.1 }); m.caixa(0, alto + 0.03, 0, 0.26, 0.16, 0.09, couro, TEC, BX); m.solta(); };
  for (const x of [larg, -larg]) banco(x, z); if (tras) for (const x of [larg, -larg]) banco(x, z - 0.82);
  m.caixa(0, y - 0.1, z + painel, larg * 3.9, 0.16, 0.26, 0x1a1620, TEC, BX); m.caixa(larg, y + 0.05, z + painel - 0.08, 0.3, 0.05, 0.06, 0x39d6ff, [0.4, 0, 0.7], BX);
  m.em(larg, y + 0.0, z + painel - 0.24, 0, -0.42); for (let k = 0; k < 12; k++) { const a = k * 0.5236, b = a + 0.5236; m.tubo(V(Math.cos(a) * 0.17, Math.sin(a) * 0.17, 0), V(Math.cos(b) * 0.17, Math.sin(b) * 0.17, 0), 0.014, 0.014, 0x0e0c12, PRETO, 5); } m.caixa(0, -0.02, 0, 0.3, 0.04, 0.02, 0x0e0c12, PRETO, BX); m.solta();
}
/** Farol com refletor, lanterna, para-choques, placa, maçanetas, retrovisores e escapes. */
function farol(m, x, y, z, l, h, giro = 0) { if (leve) { m.em(x, y, z, giro).caixa(0, -h / 2, 0, l, h, 0.08, 0xfff2d4, [0.3, 0, 2.2], BX); m.solta(); return; } m.em(x, y, z, giro); m.caixa(0, -h / 2 - 0.02, -0.06, l + 0.04, h + 0.04, 0.12, 0x0f0d14, LISO, BX); const n = l > 0.34 ? 2 : 1; for (let k = 0; k < n; k++) { const q = n === 1 ? 0 : (k - 0.5) * l * 0.5; m.em(x + Math.cos(giro) * q, y, z - Math.sin(giro) * q, giro, Math.PI / 2).cilindro(0, 0.045, 0, h * 0.4, h * 0.44, 0.03, 0xd8d4e4, CROMO, 12); m.cilindro(0, 0.066, 0, h * 0.27, h * 0.27, 0.014, 0xfff2d4, [0.2, 0, 2.6], 10); } m.em(x, y, z, giro).caixa(0, h / 2 - 0.012, 0.045, l * 0.96, 0.016, 0.03, 0xfff6e8, [0.3, 0, 1.6], BX); m.solta(); }
function lanterna(m, x, y, z, l, h, giro = 0) { if (leve) { m.em(x, y, z, giro).caixa(0, -h / 2, -0.04, l, h, 0.08, 0xff2030, [0.3, 0, 1.3], BX); m.solta(); return; } m.em(x, y, z, giro).caixa(0, -h / 2 - 0.015, -0.03, l + 0.03, h + 0.03, 0.08, 0x18060c, LISO, BX); m.caixa(0, -h / 2, -0.05, l, h, 0.1, 0x8a0c18, [0.15, 0, 0.35], BX); m.caixa(0, h * 0.18, -0.075, l * 0.94, h * 0.16, 0.06, 0xff2a38, [0.3, 0, 1.9], BX); m.caixa(0, -h * 0.3, -0.075, l * 0.94, h * 0.12, 0.06, 0xff2a38, [0.3, 0, 1.5], BX); m.solta(); }
function placa(m, y, z, s) { m.em(0, y, z, s > 0 ? 0 : Math.PI).caixa(0, -0.07, 0, 0.48, 0.15, 0.02, 0xf4f0ea, [0.5, 0, 0.06], BX); m.caixa(0, 0.045, 0.004, 0.48, 0.034, 0.02, 0x2a58c8, [0.5, 0, 0.1], BX); const letras=['111100100100111','101111111111101','111001111001111','111101101101111','111101111101111','111001010010010'];
  for(let i=0;i<letras.length;i++)for(let j=0;j<15;j++)if(letras[i][j]==='1')
    m.caixa(-.18+i*.065+(j%3)*.013+(i>1?.01:0),.012-Math.floor(j/3)*.016,.012,.013,.016,.004,0x192232,PRETO,BX); m.solta(); }
function acessorios(m, e, P, cor, { espelho = [0.62, 0.98], macanetas = [], ym = 0.74, zf, zt, escapes = 2, choque = 0.3, grade = null, yp = [0.4, 0.56], faixa = [-0.13, -0.05, 0.08], corChoque = cor }) {
  if (leve) { for (const [z, s] of [[zf, 1], [zt, -1]]) m.caixa(0, choque - 0.09, z, e.W * 0.78, 0.15, 0.12, 0x16131c, PRETO, BX); m.caixa(0, yp[1] - 0.07, zt - 0.05, 0.48, 0.15, 0.02, 0xf4f0ea, [0.5, 0, 0.06], BX); return; }
  const wEm = (z) => perfil(P, z)[0];
  for(const lado of [-1,1]){
    const x=lado*(wEm(0)-.024);
    m.caixa(x,.181,0,.063,.078,e.eixo*1.42,0x23202b,PRETO,BX);
    m.caixa(x,.254,0,.068,.015,e.eixo*1.39,0xa9a7a9,CROMO,BX);
    m.caixa(lado*e.W*.321,choque+.045,zt-.067,.22,.034,.044,0xab2029,[.34,.06,.56],BX);
    m.caixa(lado*e.W*.285,choque+.041,zf+.056,.18,.037,.042,0xffdfae,[.12,.02,1.35],BX);
  }
  for (const s of [1, -1]) {
    const x = s * (wEm(espelho[0]) + 0.02); m.tubo(V(x - s * 0.1, espelho[1] - 0.05, espelho[0]), V(x + s * 0.06, espelho[1] + 0.0, espelho[0] - 0.03), 0.018, 0.022, 0x14121a, PRETO, 6); m.bola(x + s * 0.13, espelho[1] + 0.035, espelho[0] - 0.02, 0.105, 0.075, 0.07, cor, PINT, 10, 6); m.caixa(x + s * 0.13, espelho[1] - 0.015, espelho[0] - 0.085, 0.16, 0.1, 0.012, 0xb8c4d8, [0.03, 1, 0], BX);
    for (const z of macanetas) { m.caixa(s * (wEm(z) - 0.004), ym, z, 0.03, 0.028, 0.17, 0xc8c6d2, CROMO, BX); m.caixa(s * (wEm(z) - 0.012), ym - 0.02, z, 0.02, 0.06, 0.2, 0x100e15, FENDA, BX); }
  }
  // Para-choque: uma faixa que abraça os cantos, preta embaixo e da cor do carro em cima.
  for (const [z, s] of [[zf, 1], [zt, -1]]) {
    const ini = Math.min(0.5, Math.abs(z) - e.eixo - e.roda - 0.1), w = (d) => wEm(z - s * d), M = [[w(ini) + 0.004, -ini], [w(ini * 0.6) + 0.014, -ini * 0.6], [w(ini * 0.28) + 0.012, -ini * 0.28], [w(0.03) * 0.985 + 0.01, 0.015], [w(0) * 0.8, 0.05], [w(0) * 0.4, 0.066]], O = [...M, ...M.slice().reverse().map(([x, d]) => [-x, d])];
    const [b0, b1, b2] = faixa, N = [[b0 - 0.012, 0.05], [b0, 0], [b1, 0], [b1 + 0.006, 0.012], [b2, 0.006], [b2 + 0.03, 0.06]], pt = (i, k) => { const [x, d] = O[i], q = N[k][1]; return V(x - Math.sign(x) * q * (d < 0 ? 1 : 0.5), choque + N[k][0], z + s * (d - (d > 0 ? q : q * 0.3))); };
    for (let i = 0; i < O.length - 1; i++) for (let k = 0; k < N.length - 1; k++) { const A = pt(i + 1, k), B = pt(i, k), C = pt(i, k + 1), D = pt(i + 1, k + 1), pr = k < 2 || !corChoque, c0 = pr ? 0x16131c : corChoque, mt = pr ? PRETO : PINT; if (s > 0) m.quad(A, B, C, D, c0, mt); else m.quad(B, A, D, C, c0, mt); }
  }
  if (grade) { const [y, l, h] = grade; m.caixa(0, y - h / 2, zf - 0.02, l, h, 0.07, 0x0b0a0f, FENDA, BX); const n = Math.max(2, Math.round(h / 0.045)); for (let k = 0; k < n; k++) m.caixa(0, y - h / 2 + (k + 0.5) * (h / n) - 0.007, zf - 0.002, l * 0.98, 0.014, 0.06, 0x9a98a6, CROMO, BX); m.em(0, y, zf + 0.04, 0, Math.PI / 2).cilindro(0, 0, 0, 0.055, 0.05, 0.02, 0xe8e6f0, CROMO, 14); m.solta(); }
  placa(m, yp[0], zf + 0.085, 1); placa(m, yp[1], zt - 0.05, -1);
  for (let k = 0; k < escapes; k++) { m.em(escapes === 1 ? 0.5 : k ? 0.5 : -0.5, choque - 0.1, zt - 0.02, 0, -Math.PI / 2).cilindro(0, 0, 0, 0.045, 0.05, 0.12, 0xc8c4d0, CROMO, 12, false); m.cilindro(0, 0.02, 0, 0.038, 0.038, 0.08, 0x08070a, FENDA, 10); m.solta(); }
}
const CONSTROI = {moto,aviao,...NAUTICOS,
  compacto(m,v,e,cor,tipo){
    const suv=tipo==='utilitario',gt=tipo==='gt',a=e.L/2,w=e.W/2,y=suv?1.13:gt?.87:.94,h=e.H-.06;
    const traseira=gt?-1.68:-a+.16,frente=gt?.96:a*.47;
    const P=[[-a,.83*w,.34,y-.14,y-.11],[-a+.14,.96*w,.24,y-.02,y],
      [-e.eixo,w,.22,y,y+.04],[0,w,.2,y,y+.04],[e.eixo,.986*w,.22,y-.044,y],
      [a-.16,.94*w,.24,y-.16,y-.11],[a,.78*w,.32,y-.27,y-.2]];
    lataria(m,e,P,cor,{portas:gt?[-.77,.84]:[-e.eixo+.22,-.12,.74],saia:suv?.14:.067,dentro:[traseira,frente],fendas:[a-.3,-a+.15]});
    cabine(m,v,{y0:y,y1:h,base:[traseira,frente,.91*w],teto:[gt?-.81:traseira+.25,gt?.08:.35,.744*w],cor,corTeto:gt?cor:0x222737,tresVidros:suv});
    interior(m,{y:y-.04,yb:y-.31,z:-.12,larg:e.assento[0],tras:!gt,couro:gt?0x92372b:0x302c33,painel:frente-.11,alto:.64});
    for(const s of [-1,1]){
      farol(m,s*w*.64,y-.313,a-.025,w*.47,gt?.095:.16,s*.22);
      lanterna(m,s*w*.65,y-.22,-a+.013,gt?.36:.29,gt?.12:.26,-s*.14);
      if(suv){
        m.caixa(s*.65,h+.07,-.65,.065,.075,1.87,0xb6bfbe,CROMO,BX);
        m.caixa(s*w,.19,0,.13,.094,1.94,0x1b1a22,PRETO,BX);
        for(const z of [-1.5,.21])m.caixa(s*.65,h-.025,z,.079,.134,.116,0x22212d,PRETO,BX);
      }
      if(gt){
        m.caixa(s*.57,y,-a+.26,.052,.18,.13,0x232131,PRETO,BX);
        m.caixa(s*.56,.22,a-.011,.38,.16,.088,0x211f29,PRETO,BX);
        m.caixa(s*.52,y-.239,-a-.04,.29,.032,.033,0xff9850,[.35,0,1.3],BX);
      }
    }
    if(gt){
      m.caixa(0,y+.17,-a+.23,1.72,.044,.32,0x191b24,PINT,BX);
      m.caixa(0,y-.21,-a-.022,1.15,.046,.045,0xff1429,[.28,0,1.8],BX);
    }else m.caixa(0,h-.013,traseira+.19,1.5*w,.05,.32,cor,PINT,BX);
    acessorios(m,e,P,cor,{espelho:[frente-.18,y+.06],macanetas:gt?[-.51]:[-.78,.08],zf:a,zt:-a,grade:[y-.35,.68,.17],yp:[.38,y-.4],ym:y-.16,choque:suv?.42:.29,corChoque:suv?0x191d28:cor,escapes:gt?2:1});
  },
  sedan(m, v, e, cor, tipo) {
    const P = [[-2.3, 0.7, 0.36, 0.72, 0.78], [-2.2, 0.84, 0.27, 0.86, 0.93], [-1.9, 0.9, 0.22, 0.93, 0.99], [-1.2, 0.925, 0.2, 0.94, 0.99], [0, 0.93, 0.19, 0.93, 0.97], [0.9, 0.93, 0.19, 0.91, 0.96], [1.6, 0.915, 0.2, 0.85, 0.91], [2.1, 0.86, 0.25, 0.72, 0.79], [2.3, 0.72, 0.36, 0.6, 0.66]];
    lataria(m, e, P, cor, { portas: [-0.98, -0.12, 0.84], fendas: [2.0, -1.72], dentro: [-1.66, 1.03] });
    cabine(m, v, { y0: 0.925, y1: 1.375, base: [-1.68, 1.06, 0.82], teto: [-1.0, 0.24, 0.63], cor, corTeto: tipo === 'policia' ? 0xf4f4f8 : cor, meio: 0.44 }); interior(m, { y: 0.88, yb: 0.62, z: -0.12, painel: 0.76, alto: 0.65 });
    for (const s of [1, -1]) { farol(m, s * 0.58, 0.575, 2.285, 0.38, 0.135, s * 0.3); lanterna(m, s * 0.6, 0.7, -2.22, 0.4, 0.15, s * -0.24); m.caixa(s * 0.55, 0.3, 2.345, 0.16, 0.05, 0.05, 0xffe8c0, [0.3, 0, 1.1], BX); }
    acessorios(m, e, P, cor, { espelho: [0.72, 0.98], macanetas: [-0.78, 0.1], zf: 2.31, zt: -2.3, grade: [0.56, 0.7, 0.14], yp: [0.34, 0.5], ym: 0.76 });
    if (tipo === 'taxi') { m.caixa(0, 1.41, -0.35, 0.62, 0.17, 0.24, 0xfff4c0, [0.4, 0, 1.5], { baixo: true, afina: 0.12 }); m.caixa(0, 1.405, -0.35, 0.7, 0.03, 0.3, 0x14121a, PRETO, BX); for (const s of [1, -1]) for (let k = 0; k < 24; k++) m.caixa(s * (perfil(P, -1.05 + k * 0.09)[0] + 0.012), k % 2 ? 0.55 : 0.6, -1.05 + k * 0.09, 0.02, 0.05, 0.09, 0x14121a, PRETO, BX); }
    if (tipo === 'policia') {
      const Y = [0.36, 0.46, 0.55, 0.66, 0.78], N = 12; for (const s of [1, -1]) for (let k = 0; k < N; k++) for (let q = 0; q < 4; q++) { const zz = (i) => -0.92 + (i / N) * 1.8, X = (z, y) => V(s * (flanco(P, z, y) + 0.007), y, z), A = X(zz(k + 1), Y[q]), B = X(zz(k), Y[q]), C = X(zz(k), Y[q + 1]), D = X(zz(k + 1), Y[q + 1]), c = q === 2 ? 0x2f6bff : 0xf4f4f8, mt = q === 2 ? [0.4, 0, 0.35] : PINT; if (s > 0) m.quad(A, B, C, D, c, mt); else m.quad(B, A, D, C, c, mt); }
      m.caixa(0, 1.42, -0.35, 1.18, 0.035, 0.3, 0x14121a, PRETO, BX); m.caixa(0, 1.445, -0.35, 0.2, 0.09, 0.26, 0xd8d8e4, LISO, BX); for (const s of [1, -1]) m.caixa(s * 0.35, 1.445, -0.35, 0.46, 0.1, 0.26, s > 0 ? 0xc81c2c : 0x1c4ae0, [0.15, 0, 0.5], { baixo: true, afina: 0.08 });
      for (const s of [0.36, -0.36]) m.caixa(s, 0.3, 2.42, 0.06, 0.42, 0.08, 0x101016, PRETO, BX); for (const y of [0.36, 0.54, 0.68]) m.tubo(V(-0.62, y, 2.43), V(0.62, y, 2.43), 0.022, 0.022, 0x16161e, PRETO, 6); m.tubo(V(-0.5, 0.95, -1.9), V(-0.5, 1.6, -2.02), 0.008, 0.004, 0x101016, PRETO, 5);
    }
  },
  esportivo(m, v, e, cor) {
    const P = [[-2.2, 0.8, 0.36, 0.68, 0.72], [-2.08, 0.92, 0.26, 0.83, 0.86], [-1.7, 0.98, 0.18, 0.89, 0.88], [-1.25, 0.98, 0.15, 0.9, 0.85], [-0.6, 0.945, 0.14, 0.82, 0.8], [0.1, 0.92, 0.14, 0.74, 0.76], [0.8, 0.935, 0.14, 0.76, 0.75], [1.35, 0.97, 0.15, 0.77, 0.7], [1.85, 0.93, 0.16, 0.62, 0.58], [2.12, 0.82, 0.19, 0.46, 0.46], [2.22, 0.7, 0.25, 0.38, 0.4]];
    lataria(m, e, P, cor, { portas: [-0.62, 0.74], fendas: [1.9], saia: 0.06, dentro: [-1.73, 0.99] });
    cabine(m, v, { y0: 0.76, y1: 1.075, base: [-1.75, 1.02, 0.8], teto: [-0.7, 0.0, 0.56], cor, meio: 0.42, abaula: 0.035 }); interior(m, { y: 0.74, yb: 0.46, z: -0.22, tras: false, alto: 0.53, couro: 0x5a1830, painel: 0.7 });
    for (const s of [1, -1]) {
      farol(m, s * 0.68, 0.455, 2.15, 0.4, 0.085, s * 0.5); m.em(s * 0.66, 0.525, 2.12, s * 0.5).caixa(0, 0, 0, 0.44, 0.012, 0.05, 0x8ff4ff, [0.3, 0, 1.8], BX); m.solta(); lanterna(m, s * 0.58, 0.7, -2.13, 0.56, 0.08, s * -0.16);
      m.caixa(s * 0.955, 0.36, -0.5, 0.06, 0.22, 0.5, 0x0b0a0f, FENDA, { baixo: true, afina: 0.2 }); m.caixa(s * 0.95, 0.18, 0, 0.09, 0.05, 1.7, 0x14121a, PRETO, BX);      // entrada de ar e saia
      m.caixa(s * 0.68, 0.86, -1.95, 0.05, 0.25, 0.18, 0x14121a, PRETO, BX); m.caixa(s * 0.88, 1.03, -1.98, 0.03, 0.16, 0.36, cor, PINT, BX); m.caixa(s * 0.56, 0.22, 2.2, 0.3, 0.13, 0.06, 0x0b0a0f, FENDA, BX);
      for (let k = 0; k < 4; k++) m.em(s * 0.4, 0.775 - k * 0.012, 0.95 + k * 0.1, 0, -0.35).caixa(0, 0, 0, 0.26, 0.012, 0.05, 0x0f0d14, FENDA, BX); m.solta();
    }
    m.caixa(0, 1.1, -1.98, 1.76, 0.035, 0.32, cor, PINT, { baixo: true, afina: 0.03 }); m.caixa(0, 0.68, -2.17, 1.0, 0.03, 0.05, 0xff2a38, [0.3, 0, 1.7], BX); m.caixa(0, 0.2, -2.14, 1.3, 0.12, 0.14, 0x0e0c12, PRETO, BX); for (let k = -3; k <= 3; k++) m.caixa(k * 0.18, 0.14, -2.16, 0.02, 0.16, 0.2, 0x18151f, PRETO, BX); m.caixa(0, 0.12, 2.16, 1.62, 0.03, 0.24, 0x14121a, PRETO, BX);
    acessorios(m, e, P, cor, { espelho: [0.62, 0.84], macanetas: [-0.4], zf: 2.22, zt: -2.18, choque: 0.3, faixa: [-0.1, -0.04, 0.03], corChoque: 0, yp: [0.31, 0.48], ym: 0.62 });
  },
  conversivel(m, v, e, cor) {
    const P = [[-2.25, 0.68, 0.38, 0.74, 0.78], [-2.15, 0.83, 0.27, 0.87, 0.91], [-1.8, 0.92, 0.2, 0.94, 0.95], [-1.42, 0.94, 0.19, 0.95, 0.95], [-1.4, 0.94, 0.19, 0.95, 0.6], [0.66, 0.94, 0.18, 0.92, 0.6], [0.7, 0.94, 0.18, 0.92, 0.95], [1.4, 0.93, 0.19, 0.87, 0.92], [2.0, 0.87, 0.23, 0.76, 0.8], [2.26, 0.72, 0.34, 0.62, 0.66]];
    lataria(m, e, P, cor, { portas: [-0.62, 0.66], fendas: [1.95, -1.6], dentro: [-1.41, 0.67] });
    interior(m, { y: 0.92, yb: 0.92, z: -0.42, couro: 0xf3e6d4, painel: 0.86 }); for (const s of [1, -1]) { m.caixa(s * 0.84, 0.9, -0.36, 0.13, 0.05, 2.04, 0x2a1c26, TEC, BX); m.caixa(s * 0.36, 1.2, -1.36, 0.05, 0.02, 0.05, 0xc8c6d2, CROMO, BX); m.tubo(V(s * 0.2, 0.95, -1.36), V(s * 0.2, 1.2, -1.34), 0.022, 0.022, 0xc8c6d2, CROMO, 7); m.tubo(V(s * 0.52, 0.95, -1.36), V(s * 0.52, 1.2, -1.34), 0.022, 0.022, 0xc8c6d2, CROMO, 7); m.tubo(V(s * 0.2, 1.2, -1.34), V(s * 0.52, 1.2, -1.34), 0.022, 0.022, 0xc8c6d2, CROMO, 7); }
    m.caixa(0, 0.93, -1.62, 1.5, 0.11, 0.38, 0x3a2832, TEC, { afina: 0.14 });                          // capota dobrada
    const G = (t, q) => V(q * (0.8 - t * 0.13), 0.93 + t * 0.4, 0.86 - t * 0.42 + 0.06 * (1 - q * q)); for (let i = 0; i < 4; i++) for (let k = 0; k < 6; k++) { const q0 = (k / 6) * 2 - 1, q1 = ((k + 1) / 6) * 2 - 1; v.quad(G(i / 4, q0), G(i / 4, q1), G((i + 1) / 4, q1), G((i + 1) / 4, q0), 0x24304a, [0.03, 0.2, 0]); v.quad(G(i / 4, q1), G(i / 4, q0), G((i + 1) / 4, q0), G((i + 1) / 4, q1), 0x24304a, [0.03, 0.2, 0]); }
    for (let k = 0; k < 6; k++) m.tubo(G(1, (k / 6) * 2 - 1), G(1, ((k + 1) / 6) * 2 - 1), 0.022, 0.022, 0xd8d4e0, CROMO, 6); for (const s of [1, -1]) m.tubo(G(0, s), G(1, s), 0.026, 0.022, 0xd8d4e0, CROMO, 6);
    for (const s of [1, -1]) { farol(m, s * 0.56, 0.585, 2.245, 0.3, 0.17, s * 0.28); lanterna(m, s * 0.6, 0.72, -2.18, 0.32, 0.15, s * -0.24); m.caixa(s * 0.945, 0.5, 0, 0.018, 0.022, 3.0, 0xe4e2ec, CROMO, BX); }
    acessorios(m, e, P, cor, { espelho: [0.7, 0.98], macanetas: [-0.42], zf: 2.27, zt: -2.25, grade: [0.57, 0.6, 0.16], yp: [0.36, 0.52], ym: 0.74 });
  },
  picape(m, v, e, cor) {
    const P = [[-2.58, 0.88, 0.52, 1.02, 1.04], [-2.5, 0.97, 0.44, 1.12, 1.12], [-0.72, 1.0, 0.38, 1.13, 1.12], [0.4, 1.0, 0.37, 1.13, 1.14], [1.3, 1.0, 0.37, 1.13, 1.2], [2.2, 0.98, 0.42, 1.06, 1.14], [2.5, 0.92, 0.48, 0.96, 1.02], [2.58, 0.86, 0.54, 0.9, 0.95]];
    lataria(m, e, P, cor, { portas: [-0.52, 0.28, 1.06], fendas: [1.24], saia: 0.1, dentro: [-0.64, 1.13] });
    cabine(m, v, { y0: 1.12, y1: 1.76, base: [-0.66, 1.16, 0.88], teto: [-0.5, 0.52, 0.74], cor, meio: 0.46, abaula: 0.04 }); interior(m, { y: 1.12, yb: 0.94, z: 0.1, tras: false, alto: 0.66, painel: 0.72, larg: 0.4 });
    m.caixa(0, 1.115, -1.62, 1.62, 0.03, 1.72, 0x17141c, FENDA, BX); for (let k = 0; k < 9; k++) m.caixa(-0.72 + k * 0.18, 1.14, -1.62, 0.05, 0.014, 1.7, 0x2a2630, PRETO, BX);
    for (const s of [1, -1]) { m.caixa(s * 0.89, 1.1, -1.62, 0.16, 0.2, 1.86, cor, PINT, { baixo: true, afina: 0.05 }); m.caixa(s * 0.89, 1.3, -1.62, 0.17, 0.025, 1.86, 0x14121a, PRETO, BX); farol(m, s * 0.7, 0.78, 2.575, 0.32, 0.2, s * 0.12); lanterna(m, s * 0.86, 0.86, -2.55, 0.16, 0.34, 0); m.tubo(V(s * 0.62, 1.32, -0.78), V(s * 0.62, 1.78, -0.74), 0.035, 0.035, 0x14121a, PRETO, 8); m.caixa(s * 1.0, 0.38, 0.28, 0.16, 0.05, 1.6, 0x14121a, PRETO, BX); }
    m.tubo(V(-0.64, 1.78, -0.74), V(0.64, 1.78, -0.74), 0.035, 0.035, 0x14121a, PRETO, 8); m.caixa(0, 1.1, -2.5, 1.66, 0.2, 0.1, cor, PINT, BX); m.caixa(0, 1.14, -1.3, 0.7, 0.32, 0.5, 0x4a5a6a, LISO, { afina: 0.04 }); m.em(-0.45, 1.36, -1.95, 0.4, Math.PI / 2 * 0).cilindro(0, 0, 0, 0.34, 0.34, 0.22, 0x17141d, [0.9, 0, 0], 16); m.solta();
    for (let k = 0; k < 4; k++) m.em(-0.42 + k * 0.28, 1.86, 0.44, 0, Math.PI / 2).cilindro(0, 0, 0, 0.07, 0.08, 0.05, 0xfff2cf, [0.3, 0, 1.5], 10); m.solta(); m.caixa(0, 1.8, 0.42, 1.2, 0.05, 0.08, 0x14121a, PRETO, BX);
    acessorios(m, e, P, cor, { espelho: [0.86, 1.22], macanetas: [-0.34, 0.46], zf: 2.6, zt: -2.57, choque: 0.52, corChoque: 0, grade: [0.8, 0.98, 0.24], yp: [0.55, 0.72], ym: 0.96, escapes: 1 }); m.tubo(V(-0.7, 0.66, 2.7), V(0.7, 0.66, 2.7), 0.035, 0.035, 0xc8c6d2, CROMO, 8); for (const s of [1, -1]) m.tubo(V(s * 0.5, 0.44, 2.58), V(s * 0.5, 0.92, 2.7), 0.03, 0.03, 0xc8c6d2, CROMO, 7);
  },
  van(m, v, e, cor) {
    const P = [[-2.33, 0.8, 0.38, 0.98, 1.0], [-2.24, 0.91, 0.27, 1.05, 1.06], [-1.6, 0.955, 0.22, 1.06, 1.07], [0, 0.96, 0.21, 1.06, 1.07], [1.6, 0.955, 0.22, 1.06, 1.07], [2.16, 0.92, 0.27, 1.05, 1.06], [2.33, 0.8, 0.38, 0.99, 1.0]];
    lataria(m, e, P, cor, { portas: [-0.72, 0.5, 1.5], bojo: 0.03, dentro: [-2.2, 2.18] });
    cabine(m, v, { y0: 1.055, y1: 1.93, base: [-2.22, 2.2, 0.9], teto: [-2.02, 1.72, 0.78], cor: 0xfdf4ea, meio: 0.6, abaula: 0.07, tresVidros: true }); interior(m, { y: 1.1, yb: 1.06, z: 1.2, tras: true, couro: 0xb86a4a, painel: 0.62, larg: 0.4 });
    for (const s of [1, -1]) { m.em(s * 0.6, 0.66, 2.28, s * 0.12, Math.PI / 2).cilindro(0, 0, 0, 0.17, 0.165, 0.05, 0xe4e2ec, CROMO, 18); m.cilindro(0, 0.045, 0, 0.13, 0.12, 0.014, 0xfff2d4, [0.2, 0, 2.3], 16); m.solta(); lanterna(m, s * 0.72, 0.72, -2.29, 0.16, 0.3, s * -0.16); m.caixa(s * 0.955, 1.01, 0, 0.02, 0.035, 4.0, 0xfdf4ea, PINT, BX); m.tubo(V(s * 0.6, 2.05, -1.7), V(s * 0.6, 2.05, 1.2), 0.022, 0.022, 0xc8c6d2, CROMO, 6); for (const z of [-1.5, -0.2, 1]) m.tubo(V(s * 0.6, 1.94, z), V(s * 0.6, 2.05, z), 0.016, 0.016, 0xc8c6d2, CROMO, 5); }
    m.casco([[-1.75, 0.02], [-1.5, 0.2], [-0.4, 0.29], [0.7, 0.25], [1.3, 0.1], [1.42, 0.01]].map(([z, w]) => Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * 6.283; return V(Math.cos(a) * w, 2.1 + Math.sin(a) * 0.035 + (z > 0.9 ? (z - 0.9) * 0.08 : 0), z); })), (i) => (i % 2 ? 0xff7eb6 : 0xfff1dc), LISO); m.casco([V(0, 0.62, 2.35)].map(() => Array.from({ length: 3 }, (_, i) => V([-0.2, 0.2, 0][i], [0.8, 0.8, 0.52][i], 2.335))).concat([Array.from({ length: 3 }, (_, i) => V([-0.16, 0.16, 0][i], [0.77, 0.77, 0.57][i], 2.36))]), 0xfdf4ea, PINT);
    acessorios(m, e, P, cor, { espelho: [1.86, 1.2], macanetas: [-0.5, 1.3], zf: 2.31, zt: -2.31, yp: [0.42, 0.56], ym: 0.86, escapes: 1 });
  },
};
const cache = new Map();
/** Devolve { lata, vidro, longe }. As peças opacas usam o material geral; os vidros, o transparente. */
export function geometriaCarro(tipo, cor) {
  const k = tipo + cor;
  if (!cache.has(k)) {
    const e = MODELOS[tipo], monta = (l) => { leve = l; const m = new Malha(), v = new Malha(); CONSTROI[e.base || tipo](m, v, e, cor, tipo); leve = false; return [m.suaviza(l ? 50 : 38).geo(), v.vazia ? null : v.suaviza(50).geo()]; };
    const [lata, vidro] = monta(false), [longe] = monta(true); cache.set(k, { lata, vidro, longe });
  }
  return cache.get(k);
}
/** Monta todos os modelos de uma vez, no carregamento, para nada travar no meio do jogo. */
export function aqueceCarros() { for (const [t, l] of Object.entries(CORES)) for (const c of l) geometriaCarro(t, c); return cache; }
/** Roda de raio 1: pneu com ombro redondo e sulcos, aro, cinco raios duplos, disco e pinça. */
export function geometriaRoda(simples = false) {
  if (simples) { const m = new Malha(); for (const s of [1, -1]) { m.em(0, 0, 0, 0, 0, s * -Math.PI / 2).cilindro(0, -0.12, 0, 1, 1, 0.24, 0x17141d, [0.88, 0, 0], 14); m.cilindro(0, 0.12, 0, 0.68, 0.6, 0.012, 0xa9a6b4, [0.25, 0.9, 0], 10); } return m.solta().suaviza(40).geo(); }
  const m = new Malha(), N = 24, PN = [0.88, 0, 0], ARO = [0.22, 0.9, 0], an = (r, x) => Array.from({ length: N }, (_, i) => { const a = (i / N) * 6.28319; return V(x, Math.sin(a) * r, Math.cos(a) * r); });
  m.casco([an(0.7, -0.11), an(0.93, -0.125), an(0.985, -0.1), an(1, -0.05), an(1, -0.034), an(0.97, -0.03), an(0.97, -0.018), an(1, -0.014), an(1, 0.014), an(0.97, 0.018), an(0.97, 0.03), an(1, 0.034), an(1, 0.05), an(0.985, 0.1), an(0.93, 0.125), an(0.7, 0.11)], (i) => (i % 4 === 1 && i > 3 && i < 11 ? 0x0a090c : 0x1b1820), PN, { fecha: false });
  for (const s of [1, -1]) {
    const f = (l) => (s > 0 ? l : [...l].reverse()); m.casco(f([an(0.55, s * 0.02), an(0.64, s * 0.08), an(0.7, s * 0.118), an(0.73, s * 0.112)]), 0xc9c6d4, ARO, { fecha: false }); m.casco(f([an(0.5, s * 0.012), an(0.5, s * 0.03), an(0.16, s * 0.032)]), 0x6a6672, [0.35, 0.8, 0], { fecha: true });
    for (let k = 0; k < 5; k++) for (const d of [-0.13, 0.13]) { const a = k * 1.2566 + d, b = k * 1.2566 + d * 1.5, A = V(s * 0.1, Math.sin(a) * 0.14, Math.cos(a) * 0.14), B = V(s * 0.108, Math.sin(b) * 0.68, Math.cos(b) * 0.68); m.tubo(A, B, 0.045, 0.05, 0xd4d1de, ARO, 5); }
    m.em(0, 0, 0, 0, 0, s * -Math.PI / 2).cilindro(0, 0.09, 0, 0.17, 0.13, 0.03, 0xe6e4ee, ARO, 14); m.solta(); for (let k = 0; k < 5; k++) { const a = k * 1.2566 + 0.6; m.bola(s * 0.112, Math.sin(a) * 0.1, Math.cos(a) * 0.1, 0.012, 0.022, 0.022, 0x56525f, ARO, 5, 3); }
  }
  return m.suaviza(40).geo();
}
