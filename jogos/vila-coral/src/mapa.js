// A ilha como dados: relevo, ruas, quadras, construções, natureza e colisão. Sem Three.js, para poder ser conferida fora do navegador.
// Medidas em metros. +x é leste, +z é sul. O mar fica em y = 0.
import { semente, suave, limitar, mistura } from 'jogo/base.js';

export const U = 0.27;
export const SOLO = 2.4;                 // altura do chão da cidade
export const LADO = 56, MEIA = 4.5;      // distância entre ruas da cidade e meia largura da pista
export const MEIO = LADO / 2 - MEIA;     // meia largura da quadra, calçada incluída
export const GUIA = 0.14;
// Da rua para dentro da quadra: baia de estacionamento, calçada e só então o terreno das casas.
export const VAGA = 2.6, CALCADA = 2.5, BAIA = 17.6, VAGAS_LADO = 6;   // fundo da baia, largura da calçada, meia extensão da baia e vagas por lado
export const FAIXA_PE = 8.7;                                            // distância da faixa de pedestres até o centro do cruzamento
export const UTIL = MEIO - VAGA - CALCADA;                             // meia largura que sobra para as construções
export const PASSEIO = 6.2;                                            // nas estradas, a calçada vai da beira da pista (4 m) até aqui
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

// Toda estrada tem calçada dos dois lados, menos no vão da ponte e dentro do pátio dos aviões, que têm piso próprio.
for (const e of ARESTAS) { const a = NOS[e.a], b = NOS[e.b], mx = (a.x + b.x) / 2; e.vao = mx > PONTE.x0 && mx < PONTE.x1 && Math.abs(a.z - PONTE.z) < 2; e.calc = e.tipo === 'estrada' && !e.vao && !(mx > 522 && a.z < 14); }
NOS.forEach((n, i) => { n.anel = n.viz.length === 1 && i !== porto && i !== patio; });   // fim de linha com calçada em volta
const CEL = 20, GX = -460, GZ = -430, GN = 60, chave = (x, z) => limitar(Math.floor((x - GX) / CEL), 0, GN - 1) + GN * limitar(Math.floor((z - GZ) / CEL), 0, GN - 1);
const celas = Array.from({ length: GN * GN }, () => ({ seg: [], cx: [] }));
const naCaixa = (x0, z0, x1, z1, fn) => { for (let x = Math.floor((x0 - GX) / CEL); x <= Math.floor((x1 - GX) / CEL); x++) for (let z = Math.floor((z0 - GZ) / CEL); z <= Math.floor((z1 - GZ) / CEL); z++) if (x >= 0 && z >= 0 && x < GN && z < GN) fn(celas[x + z * GN]); };
for (const e of ARESTAS) { const a = NOS[e.a], b = NOS[e.b]; e.L = Math.hypot(b.x - a.x, b.z - a.z); e.ux = (b.x - a.x) / e.L; e.uz = (b.z - a.z) / e.L; naCaixa(Math.min(a.x, b.x) - 30, Math.min(a.z, b.z) - 30, Math.max(a.x, b.x) + 30, Math.max(a.z, b.z) + 30, (c) => c.seg.push(e)); }
/** Ponto de rua mais próximo num raio de 30 m: { d, h, e, t } ou null. */
export function rua(x, z, soEstrada = false) {
  let m = null; for (const e of celas[chave(x, z)].seg) { if (soEstrada && e.tipo === 'rua') continue; const a = NOS[e.a], t = limitar((x - a.x) * e.ux + (z - a.z) * e.uz, 0, e.L), d = Math.hypot(a.x + e.ux * t - x, a.z + e.uz * t - z); if (!m || d < m.d) m = { d, t, e }; }
  if (m) m.h = mistura(NOS[m.e.a].h, NOS[m.e.b].h, m.t / m.e.L); return m;
}

/**
 * Calçadas das estradas, prontas para virar malha: { faixas: [[p4, p62, p84], ...] por trecho, pontas, voltas }.
 * Cada estrada é seguida de ponta a ponta; a beirada é cortada onde encontra a beirada da vizinha, então duas calçadas nunca se cobrem.
 */
export function calcadas() {
  const W = [4, PASSEIO, ACOST], fim = (i) => NOS[i].cidade || NOS[i].viz.length !== 2, linhas = [], vistas = new Set(), ar = new Map(); for (const e of ARESTAS) { ar.set(e.a + ',' + e.b, e); ar.set(e.b + ',' + e.a, e); }
  NOS.forEach((n, i) => { if (!fim(i)) return; for (const k of n.viz) { let a = i, b = k; const e0 = ar.get(a + ',' + b); if (e0.tipo === 'rua' || vistas.has(e0)) continue; const l = [a]; for (;;) { const e = ar.get(a + ',' + b); vistas.add(e); l.push(b); if (fim(b)) break; const c = NOS[b].viz.find((q) => q !== a); a = b; b = c; } linhas.push(l); } });
  // Beirada a w metros do eixo, do lado s (1 = direita de quem vai), com um pedaço a mais antes da ponta para a emenda.
  const beira = (l, s, w) => { const p = l.map((i, k) => { const n = NOS[i], a = NOS[l[Math.max(0, k - 1)]], b = NOS[l[Math.min(l.length - 1, k + 1)]], u = (o, q) => { const d = Math.hypot(q.x - o.x, q.z - o.z) || 1; return [(q.x - o.x) / d, (q.z - o.z) / d]; }, U1 = k ? u(a, n) : u(n, b), U2 = k < l.length - 1 ? u(n, b) : U1; let mx = -(U1[1] + U2[1]), mz = U1[0] + U2[0]; const m = Math.hypot(mx, mz); mx /= m; mz /= m; const f = (w * s) / Math.max(0.5, -mx * U1[1] + mz * U1[0]); return { x: n.x + mx * f, z: n.z + mz * f, y: n.h }; }); return p; };
  const antes = (p) => { const [a, b] = p, d = Math.hypot(b.x - a.x, b.z - a.z); return [{ x: a.x - ((b.x - a.x) / d) * 6, z: a.z - ((b.z - a.z) / d) * 6, y: a.y }, ...p]; };
  const em = (p, t) => { const i = Math.min(p.length - 2, Math.max(0, Math.floor(t))), f = t - i, a = p[i], b = p[i + 1]; return { x: a.x + (b.x - a.x) * f, z: a.z + (b.z - a.z) * f, y: a.y + (b.y - a.y) * f }; };
  /** Primeiro cruzamento de duas linhas: posição na primeira, contada em nós a partir da ponta. */
  const cruza = (P, Q) => { const p = antes(P), q = antes(Q); for (let i = 0; i + 1 < Math.min(p.length, 9); i++) { let m = null; for (let k = 0; k + 1 < Math.min(q.length, 9); k++) { const a = p[i], b = p[i + 1], c = q[k], d = q[k + 1], rx = b.x - a.x, rz = b.z - a.z, sx = d.x - c.x, sz = d.z - c.z, D = rx * sz - rz * sx; if (Math.abs(D) < 1e-6) continue; const t = ((c.x - a.x) * sz - (c.z - a.z) * sx) / D, u = ((c.x - a.x) * rz - (c.z - a.z) * rx) / D; if (t >= 0 && t <= 1 && u >= 0 && u <= 1 && (m === null || t < m)) m = t; } if (m !== null) return i === 0 ? { ponto: em(p, m), t: 0 } : { ponto: em(p, i + m), t: i + m - 1 }; } return { ponto: P[0], t: 0 }; };
  // Pontas de estrada em cada entroncamento, em ordem de giro.
  const pontas = new Map(); linhas.forEach((l) => { for (const inv of [false, true]) { const q = inv ? [...l].reverse() : l, n = NOS[q[0]], o = NOS[q[1]]; (pontas.get(q[0]) || pontas.set(q[0], []).get(q[0])).push({ l, inv, q, g: Math.atan2(o.z - n.z, o.x - n.x) }); } });
  const corta = (l, inv, s, w) => {
    const q = inv ? [...l].reverse() : l, sq = inv ? -s : s, P = beira(q, sq, w), n = NOS[q[0]];
    if (n.cidade) { const f = MEIA + CALCADA_FORA, o = NOS[q[1]], ex = Math.abs(o.x - n.x) > Math.abs(o.z - n.z); for (let k = 0; k + 1 < P.length; k++) { const v = (p) => (ex ? (p.x - n.x) * Math.sign(o.x - n.x) : (p.z - n.z) * Math.sign(o.z - n.z)), a = v(P[k]), b = v(P[k + 1]); if (b >= f) { const t = limitar((f - a) / (b - a), 0, 1); return { ponto: em(P, k + t), t: k + t }; } } }
    // Na entrada do píer a calçada para antes das tábuas.
    if (q[0] === porto && P[0].z > n.z) { for (let k = 0; k + 1 < P.length; k++) if (P[k + 1].x < PIERES[0].x0 - 0.4) { const t = (P[k].x - PIERES[0].x0 + 0.4) / (P[k].x - P[k + 1].x); return { ponto: em(P, k + t), t: k + t }; } }
    const v = pontas.get(q[0]); if (v.length < 2) return { ponto: P[0], t: 0 }; const eu = v.find((r) => r.l === l && r.inv === inv), viz = v.filter((r) => r !== eu).map((r) => { let g = (r.g - eu.g) * sq; while (g <= 0) g += Math.PI * 2; return { r, g }; }).sort((a, b) => a.g - b.g)[0].r; return cruza(P, beira(viz.q, -sq, w));
  };
  const faixas = [], topos = [];
  for (const l of linhas) for (const s of [1, -1]) {
    const B = W.map((w) => beira(l, s, w)), A = W.map((w) => corta(l, false, s, w)), Z = W.map((w) => { const c = corta(l, true, s, w); return { ponto: c.ponto, t: l.length - 1 - c.t }; });
    for (let k = 0; k + 1 < l.length; k++) { const e = ar.get(l[k] + ',' + l[k + 1]); if (!e.calc) continue; const p = W.map((_, i) => { const a = Math.max(k, A[i].t), b = Math.min(k + 1, Z[i].t); if (a > b) { const m = A[i].t > k + 1 ? A[i].ponto : Z[i].ponto; return [m, m]; } return [a === A[i].t ? A[i].ponto : em(B[i], a), b === Z[i].t ? Z[i].ponto : em(B[i], b)]; }); if (p.every(([a, b]) => Math.hypot(a.x - b.x, a.z - b.z) < 0.02)) continue; faixas.push({ a: p.map((q) => q[0]), b: p.map((q) => q[1]), s });
      const solta = (i, o) => { const n = NOS[i]; return (n.viz.length === 1 && !n.anel) || (n.viz.length === 2 && o !== undefined && !ar.get(i + ',' + o).calc); }; if (solta(l[k], l[k - 1])) topos.push(p.map((q) => q[0])); if (solta(l[k + 1], l[k + 2])) topos.push(p.map((q) => q[1])); }
  }
  return { faixas, topos, voltas: NOS.filter((n) => n.anel).map((n) => { const o = NOS[n.viz[0]]; return { n, a: Math.atan2(n.x - o.x, n.z - o.z) }; }) };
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
export const ACOST = 8.4;   // onde o acostamento encosta no terreno
export const naQuadra = (x, z) => { for (let j = 0; j + 1 < ZS.length; j++) for (let i = 0; i + 1 < XS.length; i++) if (x > XS[i] + MEIA && x < XS[i + 1] - MEIA && z > ZS[j] + MEIA && z < ZS[j + 1] - MEIA) return { i, j, x: XS[i] + LADO / 2, z: ZS[j] + LADO / 2 }; return null; };
/** Baia de estacionamento: recorte na calçada, no nível da rua, no meio de cada lado da quadra. */
export const naBaia = (x, z, q = naQuadra(x, z)) => { if (!q) return false; const a = Math.abs(x - q.x), b = Math.abs(z - q.z); return (a > MEIO - VAGA && b < BAIA) || (b > MEIO - VAGA && a < BAIA); };
/** Todas as vagas: { x, z, a, i, j, lado }, com o carro no sentido da mão. */
export const VAGAS = [];
for (let j = 0; j + 1 < ZS.length; j++) for (let i = 0; i + 1 < XS.length; i++) for (const [lado, sx, sz] of [['s', 0, 1], ['n', 0, -1], ['l', 1, 0], ['o', -1, 0]]) for (let k = 0; k < VAGAS_LADO; k++) { const t = -BAIA + ((k + 0.5) * 2 * BAIA) / VAGAS_LADO, f = MEIO - VAGA / 2, cx = XS[i] + LADO / 2, cz = ZS[j] + LADO / 2; VAGAS.push({ x: cx + sx * f + sz * sz * t, z: cz + sz * f + sx * sx * t, a: sz ? (sz > 0 ? -Math.PI / 2 : Math.PI / 2) : sx > 0 ? 0 : Math.PI, i, j, lado }); }
/** Calçada de fora da cidade: faixa contínua ao lado das ruas da borda, que só abre onde sai uma estrada. */
export const CALCADA_FORA = 2.6;
/** Estradas que saem da cidade: { x, z, ex, ez } com a direção da saída. */
export const SAIDAS = []; NOS.forEach((n) => { if (n.cidade) for (const k of n.viz) { const o = NOS[k]; if (o.cidade) continue; const dx = o.x - n.x, dz = o.z - n.z; SAIDAS.push(Math.abs(dx) > Math.abs(dz) ? { x: n.x, z: n.z, ex: Math.sign(dx), ez: 0 } : { x: n.x, z: n.z, ex: 0, ez: Math.sign(dz) }); } });
const naCalcadaFora = (x, z) => !naCidade(x, z) && naCidade(x, z, CALCADA_FORA) && !SAIDAS.some((q) => (q.ex ? (x - q.x) * q.ex > 0 && Math.abs(z - q.z) < 4 : (z - q.z) * q.ez > 0 && Math.abs(x - q.x) < 4));
export const naPonte = (x, z, f = 0) => x > PONTE.x0 - 1 && x < PONTE.x1 + 1 && Math.abs(z - PONTE.z) < PONTE.meia + f;
/** Perfil da estrada a d metros do eixo: pista, calçada e talude até o terreno. */
const perfil = (r) => { const d = r.d; if (d < 4) return 0; const e = r.e, fim = (r.t <= 0 && NOS[e.a].viz.length === 1 && NOS[e.a]) || (r.t >= e.L && NOS[e.b].viz.length === 1 && NOS[e.b]); if (!e.calc || (fim && !fim.anel)) return d < 4.2 ? 0 : ((4.2 - d) / (ACOST - 4.2)) * 0.5; return d < PASSEIO ? GUIA : GUIA - ((d - PASSEIO) / (ACOST - PASSEIO)) * (0.5 + GUIA); };
export function alturaChao(x, z) {
  if (naCidade(x, z)) { const q = naQuadra(x, z); return q && !naBaia(x, z, q) ? SOLO + GUIA : SOLO; } if (naCalcadaFora(x, z)) return SOLO + GUIA;
  if (naPonte(x, z)) return PONTE.y + (Math.abs(z - PONTE.z) > 4 ? GUIA : 0); for (const p of PIERES) if (x > p.x0 && x < p.x1 && z > p.z0 && z < p.z1) return p.y;
  let h = terreno(x, z); const r = rua(x, z, true); if (r && r.d < ACOST) h = Math.max(h, r.h + perfil(r));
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
