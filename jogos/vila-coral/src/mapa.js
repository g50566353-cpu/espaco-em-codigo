// A ilha como dados: relevo, ruas, quadras, construções, natureza e colisão. Sem Three.js, para poder ser conferida fora do navegador.
// Medidas em metros. +x é leste, +z é sul. O mar fica em y = 0.
import { semente, suave, limitar, mistura } from 'jogo/base.js';

export const U = 0.27;
export const SOLO = 2.4;                 // altura do chão da cidade
export const LADO = 56, MEIA = 4.5;      // distância entre ruas da cidade e meia largura da pista
export const MEIO = LADO / 2 - MEIA;     // meia largura da quadra, calçada incluída
export const CALCADA = 2.6, GUIA = 0.14;
export const XS = [-140, -84, -28, 28, 84, 140], ZS = [30, 86, 142, 198, 254];
export const LIM = { x0: -440, x1: 700, z0: -410, z1: 420 };
export const LAGO = { x: -112, z: -72, rx: 40, rz: 27, y: 1.5 };
export const PISTA = { x: 566, z0: -72, z1: 132, meia: 9 };
export const PONTE = { x0: 384, x1: 446, z: 30, meia: 5.2, y: 3.2 };
export const PIERES = [{ x0: 226, x1: 231, z0: 262, z1: 352, y: 1.15 }, { x0: 226, x1: 262, z0: 347, z1: 352, y: 1.15 }, { x0: 196, x1: 231, z0: 316, z1: 320.5, y: 1.15 }];
export const HELIPONTO = { x: 520, z: 84, r: 7 };

/* ---------- ruas ---------- */
export const NOS = [], ARESTAS = [];     // nó: {x,z,h,cidade}; aresta: {a,b,tipo,meia}
const no = (x, z, h = SOLO, cidade = false) => { NOS.push({ x, z, h, cidade, viz: [] }); return NOS.length - 1; };
const liga = (a, b, tipo) => { const e = { a, b, tipo, meia: tipo === 'rua' ? MEIA : 4 }; ARESTAS.push(e); NOS[a].viz.push(b); NOS[b].viz.push(a); return e; };
const G = ZS.map((z) => XS.map((x) => no(x, z, SOLO, true)));
export const praca = { x: 0, z: 114 };
for (let j = 0; j < ZS.length; j++) for (let i = 0; i < XS.length; i++) { if (i + 1 < XS.length) liga(G[j][i], G[j][i + 1], 'rua'); if (j + 1 < ZS.length) liga(G[j][i], G[j + 1][i], 'rua'); }
/** Estrada curva entre dois nós que já existem, passando pelos pontos [x, z, altura]. */
function estrada(de, pontos, ate, passo = 9) {
  const P = [NOS[de], ...pontos.map(([x, z, h = SOLO]) => ({ x, z, h })), ...(ate === null ? [] : [NOS[ate]])], q = (i) => P[limitar(i, 0, P.length - 1)]; let ant = de;
  for (let i = 0; i + 1 < P.length; i++) { const [a, b, c, d] = [q(i - 1), q(i), q(i + 1), q(i + 2)], n = Math.max(1, Math.round(Math.hypot(c.x - b.x, c.z - b.z) / passo));
    for (let k = 1; k <= n; k++) { const t = k / n, fim = i + 2 === P.length && k === n, f = (s) => 0.5 * (2 * b[s] + (c[s] - a[s]) * t + (2 * a[s] - 5 * b[s] + 4 * c[s] - d[s]) * t * t + (3 * b[s] - a[s] - 3 * c[s] + d[s]) * t ** 3), id = fim && ate !== null ? ate : no(f('x'), f('z'), mistura(b.h, c.h, t * t * (3 - 2 * t))); liga(ant, id, 'estrada'); ant = id; } }
  return ant;
}
// Volta da ilha: fazenda a oeste, floresta e costa norte, reserva a leste.
const oeste = estrada(G[1][0], [[-190, 92], [-250, 104], [-306, 60], [-314, -10], [-288, -84]], null), noroeste = estrada(oeste, [[-250, -160], [-196, -232], [-120, -282], [-40, -306]], null);
const norte = estrada(noroeste, [[50, -306], [136, -278], [206, -214]], null), nordeste = estrada(norte, [[262, -146], [300, -66], [306, -10]], null), leste = estrada(nordeste, [[312, 30]], null);
estrada(leste, [[300, 78], [252, 132], [196, 142]], G[2][5]);
estrada(G[0][5], [[190, 24], [240, 14], [290, 22]], leste);
estrada(G[0][0], [[-190, 26], [-240, 10], [-286, 2]], (() => { let m = 0; NOS.forEach((n, i) => { if (!n.cidade && Math.hypot(n.x + 316, n.z - 4) < Math.hypot(NOS[m].x + 316, NOS[m].z - 4)) m = i; }); return m; })());
// Subida do morro até o mirante.
export const mirante = estrada(G[0][3], [[30, -20, 3], [24, -66, 5], [58, -112, 10], [96, -162, 17], [84, -220, 23], [32, -252, 27], [-24, -254, 29]], null);
// Ponte e ilha do aeroporto.
const cabeca = estrada(leste, [[348, 30, 2.8], [384, 30, 3.2]], null), outra = estrada(cabeca, [[446, 30, 3.2]], null, 62), aero = estrada(outra, [[470, 30, 2.7], [498, 30]], null); estrada(aero, [[508, 62], [506, 96]], null); export const patio = estrada(aero, [[524, 8], [548, 0]], null);
// Porto: desce da orla até o píer.
export const porto = estrada(G[4][5], [[178, 256, 2.2], [212, 258, 1.7], [228.5, 258, 1.5]], null);

const CEL = 20, GX = -460, GZ = -430, GN = 60, chave = (x, z) => limitar(Math.floor((x - GX) / CEL), 0, GN - 1) + GN * limitar(Math.floor((z - GZ) / CEL), 0, GN - 1);
const celas = Array.from({ length: GN * GN }, () => ({ seg: [], cx: [] }));
const naCaixa = (x0, z0, x1, z1, fn) => { for (let x = Math.floor((x0 - GX) / CEL); x <= Math.floor((x1 - GX) / CEL); x++) for (let z = Math.floor((z0 - GZ) / CEL); z <= Math.floor((z1 - GZ) / CEL); z++) if (x >= 0 && z >= 0 && x < GN && z < GN) fn(celas[x + z * GN]); };
for (const e of ARESTAS) { const a = NOS[e.a], b = NOS[e.b]; e.L = Math.hypot(b.x - a.x, b.z - a.z); e.ux = (b.x - a.x) / e.L; e.uz = (b.z - a.z) / e.L; naCaixa(Math.min(a.x, b.x) - 30, Math.min(a.z, b.z) - 30, Math.max(a.x, b.x) + 30, Math.max(a.z, b.z) + 30, (c) => c.seg.push(e)); }
/** Ponto de rua mais próximo num raio de 30 m: { d, h, e, t } ou null. */
export function rua(x, z, soEstrada = false) {
  let m = null; for (const e of celas[chave(x, z)].seg) { if (soEstrada && e.tipo === 'rua') continue; const a = NOS[e.a], t = limitar((x - a.x) * e.ux + (z - a.z) * e.uz, 0, e.L), d = Math.hypot(a.x + e.ux * t - x, a.z + e.uz * t - z); if (!m || d < m.d) m = { d, t, e }; }
  if (m) m.h = mistura(NOS[m.e.a].h, NOS[m.e.b].h, m.t / m.e.L); return m;
}

/* ---------- relevo ---------- */
export const naCidade = (x, z, f = 0) => x > XS[0] - MEIA - f && x < XS.at(-1) + MEIA + f && z > ZS[0] - MEIA - f && z < ZS.at(-1) + MEIA + f;
const onda = (a) => 1 + 0.035 * Math.sin(a * 3 + 1) + 0.022 * Math.sin(a * 5 + 2.4) + 0.012 * Math.sin(a * 9);
/** Metros para dentro da costa; negativo é mar. */
export function dentro(x, z) { const p = (cx, cz, rx, rz) => { const r = Math.hypot((x - cx) / rx, (z - cz) / rz); return (onda(Math.atan2((z - cz) / rz, (x - cx) / rx)) - r) * Math.min(rx, rz); }; return Math.max(p(0, 0, 404, 356), p(550, 30, 112, 140)); }
const MORROS = [[-30, -206, 128, 30], [-108, -146, 50, 17], [96, -190, 78, 9], [-226, -196, 60, 7], [250, -210, 40, 5], [-346, 100, 36, 4]];
function base(x, z) {
  const i = dentro(x, z); let h = i < 0 ? Math.max(-11, i * 0.13) : i < 26 ? i * 0.058 : mistura(1.5, SOLO, suave(26, 52, i));
  if (i > 20) { const f = suave(20, 60, i); for (const [cx, cz, r, a] of MORROS) { const d = Math.hypot(x - cx, z - cz) / r; if (d < 1) h += a * f * (1 - d * d) ** 2; } if (x < 420) h += f * (1 - suave(90, 40, 0)) * 0.7 * (Math.sin(x * 0.031 + 2) * Math.sin(z * 0.027) + 0.5 * Math.sin(x * 0.071 + z * 0.05)) * suave(0, 60, Math.max(-150 - x, x - 150, 20 - z, z - 262)); }
  const l = Math.hypot((x - LAGO.x) / LAGO.rx, (z - LAGO.z) / LAGO.rz); if (l < 1.5) h = mistura(-1.6, h, suave(0.72, 1.28, l));
  return h;
}
export const PASSO = 5, NX = Math.round((LIM.x1 - LIM.x0) / PASSO) + 1, NZ = Math.round((LIM.z1 - LIM.z0) / PASSO) + 1, ALT = new Float32Array(NX * NZ);
for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) {
  const x = LIM.x0 + i * PASSO, z = LIM.z0 + j * PASSO; let h = base(x, z);
  const fora = Math.max(XS[0] - MEIA - x, x - XS.at(-1) - MEIA, ZS[0] - MEIA - z, z - ZS.at(-1) - MEIA); if (fora < 24) h = mistura(SOLO, h, suave(4, 24, fora));
  if (Math.abs(x - PISTA.x) < 24 && z > PISTA.z0 - 14 && z < PISTA.z1 + 14) h = mistura(SOLO, h, suave(15, 24, Math.abs(x - PISTA.x)));
  const r = rua(x, z, true); if (r && !(x > PONTE.x0 + 4 && x < PONTE.x1 - 4)) h = mistura(r.h, h, suave(8, 27, r.d));
  // Debaixo do asfalto o terreno afunda: a pista e o acostamento cobrem o desnível, e nenhuma superfície fica rente a outra.
  if (r && r.d < 6.2 && !(x > PONTE.x0 + 4 && x < PONTE.x1 - 4)) h = Math.min(h, r.h - 0.42);
  if (fora < 0.6) h = SOLO - 0.5; if (Math.abs(x - PISTA.x) < PISTA.meia + 1 && z > PISTA.z0 - 4 && z < PISTA.z1 + 4) h = SOLO - 0.4;
  ALT[j * NX + i] = h;
}
/** Altura da malha do terreno, no mesmo triângulo que aparece na tela. */
export function terreno(x, z) {
  const u = limitar((x - LIM.x0) / PASSO, 0, NX - 1.001), v = limitar((z - LIM.z0) / PASSO, 0, NZ - 1.001), i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, k = j * NX + i, A = ALT[k], B = ALT[k + 1], C = ALT[k + NX], D = ALT[k + NX + 1];
  return a + b < 1 ? A + (B - A) * a + (C - A) * b : D + (C - D) * (1 - a) + (B - D) * (1 - b);
}
export const ACOST = 7.4;   // onde o acostamento encosta no terreno
export const naQuadra = (x, z) => { for (let j = 0; j + 1 < ZS.length; j++) for (let i = 0; i + 1 < XS.length; i++) if (x > XS[i] + MEIA && x < XS[i + 1] - MEIA && z > ZS[j] + MEIA && z < ZS[j + 1] - MEIA) return { i, j, x: XS[i] + LADO / 2, z: ZS[j] + LADO / 2 }; return null; };
/** Calçada de fora da cidade: faixa ao lado das ruas da borda, aberta nas esquinas. */
export const CALCADA_FORA = 2.6;
const naCalcadaFora = (x, z) => { const cx = x > XS[0] && x < XS.at(-1), cz = z > ZS[0] && z < ZS.at(-1), livre = (l, v) => l.every((q) => Math.abs(q - v) > MEIA); if (cx && livre(XS, x)) { const d = Math.max(ZS[0] - z, z - ZS.at(-1)); return d > MEIA && d < MEIA + CALCADA_FORA; } if (cz && livre(ZS, z)) { const d = Math.max(XS[0] - x, x - XS.at(-1)); return d > MEIA && d < MEIA + CALCADA_FORA; } return false; };
export const naPonte = (x, z, f = 0) => x > PONTE.x0 - 1 && x < PONTE.x1 + 1 && Math.abs(z - PONTE.z) < PONTE.meia + f;
export function alturaChao(x, z) {
  if (naCidade(x, z)) return naQuadra(x, z) ? SOLO + GUIA : SOLO; if (naCidade(x, z, CALCADA_FORA + 0.1) && naCalcadaFora(x, z)) return SOLO + GUIA;
  if (naPonte(x, z)) return PONTE.y; for (const p of PIERES) if (x > p.x0 && x < p.x1 && z > p.z0 && z < p.z1) return p.y;
  let h = terreno(x, z); const r = rua(x, z, true); if (r && r.d < ACOST) h = Math.max(h, r.h - (r.d < 4.2 ? 0 : ((r.d - 4.2) / (ACOST - 4.2)) * 0.5));
  if (Math.abs(x - PISTA.x) < PISTA.meia && z > PISTA.z0 && z < PISTA.z1) h = Math.max(h, SOLO); return h;
}
export const noLago = (x, z) => Math.hypot((x - LAGO.x) / LAGO.rx, (z - LAGO.z) / LAGO.rz) < 1.35;
export const nivelAgua = (x, z) => (noLago(x, z) ? LAGO.y : 0);
/** Profundidade da água no ponto; 0 em terra firme. */
export const fundura = (x, z) => Math.max(0, nivelAgua(x, z) - alturaChao(x, z));
export const ondaMar = (x, z, t) => (noLago(x, z) ? 0.02 : 0.11) * (Math.sin(x * 0.09 + t * 0.9) + Math.sin(z * 0.12 - t * 1.1) * 0.7);

/* ---------- coisas paradas e colisão ---------- */
export const estaticos = [];             // {n,x,y,z,a,e}
export const colisores = [];             // caixa {x0,x1,z0,z1,y0,y1} ou redondo {x,z,r,y0,y1}
export function solido(c) { colisores.push(c); const r = c.r; naCaixa(r ? c.x - r : c.x0, r ? c.z - r : c.z0, r ? c.x + r : c.x1, r ? c.z + r : c.z1, (q) => q.cx.push(c)); return c; }
export function tiraSolido(c) { for (const q of celas) { const i = q.cx.indexOf(c); if (i >= 0) q.cx.splice(i, 1); } }
let marca = 0;
export function perto(x, z, raio, fn) { marca++; naCaixa(x - raio, z - raio, x + raio, z + raio, (q) => { for (const c of q.cx) if (c.m !== marca) { c.m = marca; fn(c); } }); }
/** Empurra um corpo redondo para fora do que é sólido entre os pés e a cabeça. Devolve se encostou. */
export function empurrar(p, raio, y0, y1, passo = 0.45) {
  let bateu = null; for (let v = 0; v < 3; v++) { let mexeu = false; perto(p.x, p.z, raio + 0.1, (c) => {
    if (c.y1 <= y0 + passo || c.y0 >= y1) return; let dx, dz, d;
    if (c.r) { dx = p.x - c.x; dz = p.z - c.z; d = Math.hypot(dx, dz); if (d >= c.r + raio) return; if (d < 1e-4) { dx = 1; dz = 0; d = 1; } p.x = c.x + (dx / d) * (c.r + raio + 1e-3); p.z = c.z + (dz / d) * (c.r + raio + 1e-3); }
    else { const qx = limitar(p.x, c.x0, c.x1), qz = limitar(p.z, c.z0, c.z1); dx = p.x - qx; dz = p.z - qz; d = Math.hypot(dx, dz); if (d >= raio) return;
      if (d < 1e-5) { const l = [p.x - c.x0, c.x1 - p.x, p.z - c.z0, c.z1 - p.z], k = l.indexOf(Math.min(...l)); if (k === 0) p.x = c.x0 - raio; else if (k === 1) p.x = c.x1 + raio; else if (k === 2) p.z = c.z0 - raio; else p.z = c.z1 + raio; } else { p.x = qx + (dx / d) * (raio + 1e-3); p.z = qz + (dz / d) * (raio + 1e-3); } }
    mexeu = true; bateu = c; }); if (!mexeu) break; }
  return bateu;
}
/** Chão para quem está na altura y: também vale o topo das coisas em que dá para subir. */
export function piso(x, z, y, raio = 0.2) { let h = alturaChao(x, z); perto(x, z, raio, (c) => { if (c.y1 > h && c.y1 <= y + 0.46 && (c.r ? Math.hypot(x - c.x, z - c.z) < c.r + raio * 0.5 : x > c.x0 - raio * 0.5 && x < c.x1 + raio * 0.5 && z > c.z0 - raio * 0.5 && z < c.z1 + raio * 0.5)) h = c.y1; }); return h; }
/** Fração livre do segmento (1 = nada no caminho). */
export function raio(x0, y0, z0, x1, y1, z1, folga = 0) {
  let t = 1; const dx = x1 - x0, dy = y1 - y0, dz = z1 - z0; perto((x0 + x1) / 2, (z0 + z1) / 2, Math.max(Math.abs(dx), Math.abs(dz)) / 2 + folga + 0.1, (c) => {
    if (c.r && c.r < 0.6) return; const X0 = c.r ? c.x - c.r : c.x0, X1 = c.r ? c.x + c.r : c.x1, Z0 = c.r ? c.z - c.r : c.z0, Z1 = c.r ? c.z + c.r : c.z1; let a = 0, b = 1;
    for (const [o, d, m, M] of [[x0, dx, X0 - folga, X1 + folga], [y0, dy, c.y0 - folga, c.y1 + folga], [z0, dz, Z0 - folga, Z1 + folga]]) { if (Math.abs(d) < 1e-9) { if (o < m || o > M) return; continue; } let p = (m - o) / d, q = (M - o) / d; if (p > q) [p, q] = [q, p]; a = Math.max(a, p); b = Math.min(b, q); if (a > b) return; }
    if (a < t) t = a; });
  for (let k = 1; k <= 6; k++) { const s = (k / 6) * t, h = alturaChao(x0 + dx * s, z0 + dz * s); if (y0 + dy * s < h + folga * 0.6) { t = Math.max(0, ((k - 1) / 6) * t); break; } }
  return t;
}

/** Caminho pelas ruas entre dois pontos: lista de {x,z} para desenhar no mapa. */
export function rota(x0, z0, x1, z1) {
  const cola = (x, z) => { let m = null; ARESTAS.forEach((e) => { const a = NOS[e.a], t = limitar((x - a.x) * e.ux + (z - a.z) * e.uz, 0, e.L), p = { x: a.x + e.ux * t, z: a.z + e.uz * t }, d = Math.hypot(p.x - x, p.z - z); if (!m || d < m.d) m = { d, e, t, p }; }); return m; }, A = cola(x0, z0), B = cola(x1, z1), ini = { x: x0, z: z0 }, fim = { x: x1, z: z1 };
  if (Math.hypot(x1 - x0, z1 - z0) < 30) return [ini, fim]; if (A.e === B.e) return [ini, A.p, B.p, fim];
  const D = new Float64Array(NOS.length).fill(1e9), de = new Int32Array(NOS.length).fill(-1), aberto = new Set(); const poe = (n, d, p) => { if (d < D[n]) { D[n] = d; de[n] = p; aberto.add(n); } }; poe(A.e.a, A.t, -1); poe(A.e.b, A.e.L - A.t, -1); let alvo = -1, melhor = 1e9;
  while (aberto.size) { let n = -1; for (const k of aberto) if (n < 0 || D[k] < D[n]) n = k; aberto.delete(n); if (D[n] >= melhor) break; if (n === B.e.a && D[n] + B.t < melhor) { melhor = D[n] + B.t; alvo = n; } if (n === B.e.b && D[n] + B.e.L - B.t < melhor) { melhor = D[n] + B.e.L - B.t; alvo = n; } for (const v of NOS[n].viz) poe(v, D[n] + Math.hypot(NOS[v].x - NOS[n].x, NOS[v].z - NOS[n].z), n); }
  // Fora da cidade, quando a volta pela estrada é grande demais, vale cortar pelo campo.
  if (melhor > 3 * Math.hypot(x1 - x0, z1 - z0) && !naCidade((x0 + x1) / 2, (z0 + z1) / 2, 3)) return [ini, fim];
  const l = [fim, B.p]; for (let n = alvo; n >= 0; n = de[n]) l.push({ x: NOS[n].x, z: NOS[n].z }); l.push(A.p, ini); return l.reverse();
}
