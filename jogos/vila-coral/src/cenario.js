// Tudo o que fica parado na tela: terreno, ruas, quadras, píer, ponte, mar, lago, céu e as cópias dos modelos com detalhe por distância.
import * as THREE from 'three';
import { caustica, geometria, modelo, CEU, LUZES, MAT, U, noite, prepara, sombraLeve } from 'jogo/modelos.js';
import { suave, limitar, mistura, semente } from 'jogo/base.js';
import * as mapa from 'jogo/mapa.js';
import { postes, hortas, fios, letreiros, canteiros, caminhos, moinhos } from 'jogo/povoa.js';
import { cabe, escrita, arredonda } from 'jogo/comercio.js';
const { SOLO, GUIA, XS, ZS, MEIA, MEIO, UTIL, VAGA, BAIA, VAGAS_LADO, PASSEIO, LADO, CALCADA_FORA, LAGO, PISTA, PONTE, PIERES, HELIPONTO, LIM, PASSO, NX, NZ, ALT, NOS, ARESTAS, ACOST, dentro } = mapa;

/** Junta triângulos soltos com cor por vértice. */
class Malha {
  constructor() { this.p = []; this.n = []; this.c = []; this.u = []; this.i = []; }
  quad(a, b, c, d, cor, uv = [0, 0, 1, 0, 1, 1, 0, 1]) {
    const e = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], f = [d[0] - a[0], d[1] - a[1], d[2] - a[2]], n = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]], l = Math.hypot(...n) || 1, k = this.p.length / 3;
    for (const v of [a, b, c, d]) { this.p.push(...v); this.n.push(n[0] / l, n[1] / l, n[2] / l); this.c.push(cor.r, cor.g, cor.b); } this.u.push(...uv); this.i.push(k, k + 1, k + 2, k, k + 2, k + 3);
  }
  /** Bloco com topo e lados até o fundo. */
bloco(x0, x1, z0, z1, y, fundo, cor, lado = cor, ladoX = lado, ladoZ = lado) { this.quad([x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], cor); this.quad([x0, fundo, z1], [x1, fundo, z1], [x1, y, z1], [x0, y, z1], ladoZ); this.quad([x1, fundo, z0], [x0, fundo, z0], [x0, y, z0], [x1, y, z0], ladoZ); this.quad([x1, fundo, z1], [x1, fundo, z0], [x1, y, z0], [x1, y, z1], ladoX); this.quad([x0, fundo, z0], [x0, fundo, z1], [x0, y, z1], [x0, y, z0], ladoX); }
  /** Separa em ladrilhos de `lado` metros, para a câmera só desenhar os que vê. */
  ladrilhos(lado = 480) { const o = new Map(); for (let q = 0; q * 12 < this.p.length; q++) { const a = q * 12, k = Math.floor(this.p[a] / lado) + ',' + Math.floor(this.p[a + 2] / lado); let m = o.get(k); if (!m) o.set(k, (m = new Malha())); const n = m.p.length / 3; for (const [x, w] of [['p', 12], ['n', 12], ['c', 12], ['u', 8]]) for (let i = 0; i < w; i++) m[x].push(this[x][q * w + i]); m.i.push(n, n + 1, n + 2, n, n + 2, n + 3); } return [...o.values()]; }
  geo() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2)); g.setIndex(this.i); g.computeBoundingSphere(); return g; }
}
const C = (h) => new THREE.Color(h), LAMB = (op) => new THREE.MeshLambertMaterial({ vertexColors: true, ...op });
const COR = { areia: C(0xf3dca2), molhada: C(0xd9bd83), grama: C(0x86c957), grama2: C(0x6fb84a), pasto: C(0xa5d264), rocha: C(0x8d95a5), neve: C(0xf4f7fb), terra: C(0xb98a57), savana: C(0xe0c873), mata: C(0x4f9d43), calcada: C(0xd8dde4), guia: C(0xb4bcc8), asfalto: C(0x4a5468), madeira: C(0xc98f4f), madeira2: C(0x9c6a35), algas: C(0x6fae8e), fundo: C(0xd7c48f), roca: C(0x9a6a42), batida: C(0xd9b98a) };
/** Cor do chão de cada bioma. */
export const COR_BIOMA = { savana: C(0xe3c667), gelo: C(0xf1f7fd), pinheiros: C(0x5c9a48), selva: C(0x37963f), bambu: C(0x93cf56), deserto: C(0xdb8a50), pantano: C(0x74ad50) };
const corDaqui = (x, z) => { const c = COR.grama2.clone(), b = mapa.bioma(x, z); return b ? c.lerp(COR_BIOMA[b.b.id], b.w) : c; };

function chao(cena) {
  const r = semente(5), cor = new Float32Array(NX * NZ * 3), c = new THREE.Color(), ruido = (x, z) => Math.sin(x * 0.05 + 1.3 * Math.sin(z * 0.031)) * Math.sin(z * 0.043 + Math.sin(x * 0.027)), h = (i, j) => ALT[limitar(j, 0, NZ - 1) * NX + limitar(i, 0, NX - 1)];
  const nor = new Float32Array(NX * NZ * 3);
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) {
    const k = j * NX + i, x = LIM.x0 + i * PASSO, z = LIM.z0 + j * PASSO, y = ALT[k], d = dentro(x, z), nx = h(i - 1, j) - h(i + 1, j), nz = h(i, j - 1) - h(i, j + 1), l = Math.hypot(nx, 2 * PASSO, nz), incl = 1 - (2 * PASSO) / l; nor[k * 3] = nx / l; nor[k * 3 + 1] = (2 * PASSO) / l; nor[k * 3 + 2] = nz / l;
    c.copy(COR.grama).lerp(COR.grama2, limitar(0.5 + ruido(x, z) * 0.8, 0, 1)); if (z < -40 && x < 160) c.lerp(COR.mata, 0.35 * suave(-40, -120, z)); if (x < -150 && x > -330 && z > -75 && z < 246) c.lerp(COR.pasto, 0.6);
     const bio = mapa.bioma(x, z), frio = bio?.b.id === 'gelo' ? bio.w : 0; if (bio) c.lerp(COR_BIOMA[bio.b.id], bio.w * (0.9 + 0.1 * ruido(x * 1.4, z * 1.4))); if (hortas.some((q) => x > q.x0 - 2 && x < q.x1 + 2 && z > q.z0 - 2 && z < q.z1 + 2)) c.lerp(COR.terra, 0.75);
    if (y > 9) c.lerp(COR.rocha, suave(14, 23, y + ruido(x * 2, z * 2) * 3) * (1 - frio)); c.lerp(COR.rocha, suave(0.12, 0.26, incl) * (1 - frio * 0.55)); if (y > 26) c.lerp(COR.neve, suave(27, 31, y));
    if (d < 50) c.lerp(COR.areia, 1 - suave(30, 46, d + ruido(x * 1.7, z * 1.7) * 5)); if (d < 6) c.lerp(COR.molhada, 1 - suave(-1, 5, d)); if (d < -4) c.lerp(COR.fundo, 1 - suave(-20, -4, d)); if (y < -2.5) { const q = limitar(0.5 + ruido(x * 1.3 + 40, z * 1.3) * 0.9, 0, 1); c.lerp(COR.algas, q * 0.42 * suave(-2.5, -5, y)); c.lerp(COR.rocha, suave(0.1, 0.24, incl) * 0.5); } for (const q of mapa.LAGOS) { const lg = Math.hypot((x - q.x) / q.rx, (z - q.z) / q.rz); if (lg < 1.45) c.lerp(COR.areia, 1 - suave(1.15, 1.45, lg)); } if (frio && d > -6) c.lerp(COR.neve, frio * 0.85);
    const b = 1 + (r() - 0.5) * 0.05; cor[k * 3] = c.r * b; cor[k * 3 + 1] = c.g * b; cor[k * 3 + 2] = c.b * b;
  }
  const mat = LAMB(), P = 24; mat.onBeforeCompile = caustica; mat.customProgramCacheKey = () => 'chao-do-mar'; for (let bj = 0; bj < NZ - 1; bj += P) for (let bi = 0; bi < NX - 1; bi += P) {
    const w = Math.min(P, NX - 1 - bi) + 1, t = Math.min(P, NZ - 1 - bj) + 1, pos = new Float32Array(w * t * 3), nn = new Float32Array(w * t * 3), cc = new Float32Array(w * t * 3), idx = [];
    for (let j = 0; j < t; j++) for (let i = 0; i < w; i++) { const k = j * w + i, K = (bj + j) * NX + bi + i; pos.set([LIM.x0 + (bi + i) * PASSO, ALT[K], LIM.z0 + (bj + j) * PASSO], k * 3); nn.set(nor.subarray(K * 3, K * 3 + 3), k * 3); cc.set(cor.subarray(K * 3, K * 3 + 3), k * 3); if (i + 1 < w && j + 1 < t) idx.push(k, k + w, k + 1, k + 1, k + w, k + w + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nn, 3)); g.setAttribute('color', new THREE.BufferAttribute(cc, 3)); g.setIndex(idx); g.computeBoundingSphere(); let alto = -99; for (let k = 1; k < pos.length; k += 3) alto = Math.max(alto, pos[k]); const m = new THREE.Mesh(g, mat); m.receiveShadow = true; m.submerso = alto < -0.3; m.renderOrder = 2; cena.add(m); m.matrixAutoUpdate = false; longe.push(m);
  }
}
/** Pedaços do cenário que deixam de ser desenhados depois da neblina. */
export const longe = [];
/** A mais de 250 m a água é opaca: o fundo do mar que está debaixo dela não aparece e não precisa ser desenhado, a não ser por quem está mergulhado. */
export function some(cam, far) { const p = cam.position, mar = p.y > 0.5 ? Math.min(far, 252) : far; for (const m of longe) { const e = m.geometry.boundingSphere; m.visible = Math.hypot(e.center.x - p.x, e.center.z - p.z) - e.radius < (m.submerso ? mar : far); } }

/** Textura desenhada na hora: a pista já nasce com as faixas, sem uma segunda superfície por cima do asfalto. */
function textura(w, h, desenha, repete = true) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); desenha(g, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; if (repete) t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t; }
const ASF = '#4b5568';
const dist2 = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
function ruas(cena) {
  const pista = textura(256, 256, (g, w, h) => { g.fillStyle = ASF; g.fillRect(0, 0, w, h); g.fillStyle = '#f2f4f7'; g.fillRect(8, 0, 6, h); g.fillRect(w - 14, 0, 6, h); g.fillStyle = '#ffd75e'; g.fillRect(w / 2 - 4, 0, 8, h * 0.55); });
  const faixa = textura(256, 64, (g, w, h) => { g.fillStyle = ASF; g.fillRect(0, 0, w, h); g.fillStyle = '#f2f4f7'; for (let k = 0; k < 7; k++) g.fillRect(14 + k * 34, 8, 22, h - 16); }, false);
  const P = new Malha(), F = new Malha(), L = new Malha(), O = new Malha(), br = C(0xffffff), S = SOLO, tira = (M, a, b, meia, v0, v1) => { const dx = b[0] - a[0], dz = b[2] - a[2], l = Math.hypot(dx, dz), nx = (-dz / l) * meia, nz = (dx / l) * meia; M.quad([a[0] - nx, a[1], a[2] - nz], [a[0] + nx, a[1], a[2] + nz], [b[0] + nx, b[1], b[2] + nz], [b[0] - nx, b[1], b[2] - nz], br, [0, v0, 1, v0, 1, v1, 0, v1]); };
  for (const e of ARESTAS) if (e.tipo === 'rua') { const a = NOS[e.a], p = (t) => [a.x + e.ux * t, S, a.z + e.uz * t], F0 = mapa.FAIXA_PE - 1.5, F1 = mapa.FAIXA_PE + 1.5; tira(O, p(MEIA), p(F0), MEIA, 0, 1); tira(F, p(F0), p(F1), MEIA, 0, 1); tira(P, p(F1), p(e.L - F1), MEIA, 0, 6); tira(F, p(e.L - F1), p(e.L - F0), MEIA, 0, 1); tira(O, p(e.L - F0), p(e.L - MEIA), MEIA, 0, 1); }
  const liso = C(ASF); for (const z of ZS) for (const x of XS) L.quad([x - MEIA, S, z + MEIA], [x + MEIA, S, z + MEIA], [x + MEIA, S, z - MEIA], [x - MEIA, S, z - MEIA], liso);
  // Estradas, esquinas e calçadas: as peças vêm prontas do mapa, cada uma encostada na vizinha, sem cobrir nenhuma.
  const K = new Malha(), COR_PECA = { guia: COR.guia, passeio: COR.calcada, talude: COR.grama2, terra: COR.terra };
  for (const { m, p: q, uv } of mapa.pecas()) {
    const M = m === 'pista' ? P : m === 'faixa' ? F : m === 'lisa' || m === 'forro' ? O : K, ny = (q[1][2] - q[0][2]) * (q[2][0] - q[0][0]) - (q[1][0] - q[0][0]) * (q[2][2] - q[0][2]), cor = m === 'talude' ? corDaqui(q[1][0], q[1][2]) : COR_PECA[m] || br;
    // De pé é a guia; o que está deitado sempre olha para cima.
    if (m === 'guia' || ny > 0) M.quad(q[0], q[1], q[2], q[3], cor, uv); else M.quad(q[0], q[3], q[2], q[1], cor, uv && [uv[0], uv[1], uv[6], uv[7], uv[4], uv[5], uv[2], uv[3]]);
  }
  const poe = (M, op) => { const mat = new THREE.MeshLambertMaterial(op); for (const q of M.ladrilhos()) { const m = new THREE.Mesh(q.geo(), mat); m.receiveShadow = true; cena.add(m); m.matrixAutoUpdate = false; longe.push(m); } }; poe(P, { map: pista }); poe(F, { map: faixa }); poe(L, { vertexColors: true }); poe(O, { color: ASF }); poe(K, { vertexColors: true, side: THREE.DoubleSide });

  // Quadras: esquinas, baias, calçada em volta e gramado no meio, em peças vizinhas que não se cobrem.
  const B = new Malha(), Q = new Malha(), y = S + GUIA, f = S - 0.2; for (let j = 0; j + 1 < ZS.length; j++) for (let i = 0; i + 1 < XS.length; i++) { const x0 = XS[i] + MEIA, x1 = XS[i + 1] - MEIA, z0 = ZS[j] + MEIA, z1 = ZS[j + 1] - MEIA, c = 0, pr = i === 2 && j === 1, g = pr ? C(0xf0d9ad) : (i + j) % 2 ? C(0x9ad46a) : C(0x8ecb60);
    const cx = XS[i] + LADO / 2, cz = ZS[j] + LADO / 2, m = MEIO, n = MEIO - VAGA, u = UTIL, q = (a, b, c2, d) => Q.bloco(cx + a, cx + b, cz + c2, cz + d, y, f, COR.calcada, COR.guia); void x0; void x1; void z0; void z1; void c;
    q(-n, n, u, n); q(-n, n, -n, -u); q(-n, -u, -u, u); q(u, n, -u, u); for (const s of [1, -1]) { const v = (a, b) => (s > 0 ? [a, b] : [-b, -a]); q(-m, -BAIA, ...v(n, m)); q(BAIA, m, ...v(n, m)); q(...v(n, m), BAIA, n); q(...v(n, m), -n, -BAIA); }
    Q.quad([cx - u, y, cz + u], [cx + u, y, cz + u], [cx + u, y, cz - u], [cx - u, y, cz - u], g);
    for (const [s, ex] of [[1, 0], [-1, 0], [1, 1], [-1, 1]]) { const pt = (t, w) => (ex ? [cx + s * w, S, cz - s * t] : [cx + s * t, S, cz + s * w]); B.quad(pt(-BAIA, m), pt(BAIA, m), pt(BAIA, n), pt(-BAIA, n), br, [0, 0, VAGAS_LADO, 0, VAGAS_LADO, 1, 0, 1]); }
  }
  // Calçada de fora da cidade: contínua, só abre onde uma estrada sai.
  const o = CALCADA_FORA, a0 = MEIA + o, corre = (de, ate, vaos, fn) => { let p = de; for (const [v, w] of vaos.sort((a, b) => a[0] - b[0])) { fn(p, v); p = w; } fn(p, ate); }, sai = (ex, ez) => mapa.SAIDAS.filter((q) => q.ex === ex && q.ez === ez).map((q) => { const c = ex ? q.z : q.x; return [c - (q.antes ? PASSEIO : MEIA), c + (q.depois ? PASSEIO : MEIA)]; });
  for (const s of [1, -1]) { const X = s > 0 ? XS.at(-1) : XS[0], Z = s > 0 ? ZS.at(-1) : ZS[0], v = (c) => (s > 0 ? [c + MEIA, c + a0] : [c - a0, c - MEIA]); corre(ZS[0] - a0, ZS.at(-1) + a0, sai(s, 0), (p, q) => Q.bloco(...v(X), p, q, y, S - 1, COR.calcada, COR.guia, COR.guia, COR.calcada)); corre(XS[0] - MEIA, XS.at(-1) + MEIA, sai(0, s), (p, q) => Q.bloco(p, q, ...v(Z), y, S - 1, COR.calcada, COR.guia, COR.calcada, COR.guia)); }
  for (const s of [1, -1]) { const z = PONTE.z + s * (MEIA + 0.55); Q.bloco(PONTE.x0, PONTE.x1, z - 0.55, z + 0.55, PONTE.y + GUIA, PONTE.y - 0.1, COR.calcada, COR.guia); }
  for (const p of canteiros) Q.bloco(p.x0, p.x1, p.z0, p.z1, S + 0.07, S - 0.4, COR.roca, COR.terra); for (const p of caminhos) Q.bloco(p.x0, p.x1, p.z0, p.z1, S + 0.06, S - 0.4, COR.batida, COR.terra);
  for (const p of mapa.PISOS) Q.bloco(p.x0, p.x1, p.z0, p.z1, p.y, p.y - 0.7, C(p.cor), COR.guia);
  // Pedestal da estrela na praça, píer, pista do aeroporto e heliponto.
  const cx = mapa.praca.x, cz = mapa.praca.z; for (const [R, h0, h1, k] of [[4.6, 0, 0.45, 0xffffff], [3.4, 0.45, 0.9, 0x4fc4cf], [1.1, 0.9, 3.1, 0xffffff]]) for (let s = 0; s < 20; s++) { const p = (q, h) => [cx + Math.sin((q / 20) * 6.2832) * R, y + h, cz + Math.cos((q / 20) * 6.2832) * R]; Q.quad(p(s, h0), p(s + 1, h0), p(s + 1, h1), p(s, h1), C(k)); Q.quad([cx, y + h1, cz], p(s, h1), p(s + 0.5, h1), p(s + 1, h1), C(k)); } mapa.solido({ x: cx, z: cz, r: 4.6, y0: S, y1: y + 0.45 }); mapa.solido({ x: cx, z: cz, r: 3.4, y0: S, y1: y + 0.9 }); mapa.solido({ x: cx, z: cz, r: 1.1, y0: S, y1: y + 6 });
  for (const p of PIERES) { const compr = p.x1 - p.x0 > p.z1 - p.z0, n = Math.round(compr ? p.x1 - p.x0 : p.z1 - p.z0); for (let k = 0; k < n; k++) { const c = k % 2 ? COR.madeira : C(0xd9a566), t = (q) => (compr ? p.x0 : p.z0) + ((q * 1) / n) * (compr ? p.x1 - p.x0 : p.z1 - p.z0); if (compr) Q.bloco(t(k), t(k + 1), p.z0, p.z1, p.y, p.y - 0.25, c, COR.madeira2); else Q.bloco(p.x0, p.x1, t(k), t(k + 1), p.y, p.y - 0.25, c, COR.madeira2); if (k % 5 === 2) for (const s of [0, 1]) { const a = compr ? t(k + 0.5) : s ? p.x1 - 0.3 : p.x0 + 0.3, b = compr ? (s ? p.z1 - 0.3 : p.z0 + 0.3) : t(k + 0.5); const fd = Math.min(-6, mapa.terreno(a, b) - 0.6); Q.bloco(a - 0.16, a + 0.16, b - 0.16, b + 0.16, p.y - 0.26, fd, COR.madeira2); mapa.solido({ x: a, z: b, r: 0.2, y0: fd, y1: p.y - 0.3 }); } } mapa.solido({ x0: p.x0, x1: p.x1, z0: p.z0, z1: p.z1, y0: p.y - 0.25, y1: p.y, pier: true }); }
  poe(Q, { vertexColors: true });
  // Cada vaga é um azulejo da textura: asfalto mais claro com a linha branca em volta, aberta para a rua.
  const vaga = textura(192, 96, (g, w, h) => { g.fillStyle = '#5b667b'; g.fillRect(0, 0, w, h); g.fillStyle = '#f2f4f7'; g.fillRect(0, 0, 3, h); g.fillRect(w - 3, 0, 3, h); g.fillRect(0, 0, w, 5); }); vaga.wrapS = THREE.RepeatWrapping; poe(B, { map: vaga });
  const voo = textura(256, 1024, (g, w, h) => { g.fillStyle = '#5a6375'; g.fillRect(0, 0, w, h); g.fillStyle = '#f6f7f9'; g.fillRect(8, 0, 6, h); g.fillRect(w - 14, 0, 6, h); for (let k = 0; k < 9; k++) g.fillRect(w / 2 - 5, 130 + k * 90, 10, 50); for (const b of [26, h - 86]) for (let k = 0; k < 8; k++) g.fillRect(26 + k * 27, b, 15, 60); }, false), V = new Malha(), my = SOLO + 0.02; V.quad([PISTA.x - 9, my, PISTA.z1], [PISTA.x + 9, my, PISTA.z1], [PISTA.x + 9, my, PISTA.z0], [PISTA.x - 9, my, PISTA.z0], br); poe(V, { map: voo });
  const pt = NOS[mapa.patio], A = new Malha(), cinza = C(0x8f98a8); A.bloco(530, PISTA.x - 9.02, -16, 12, SOLO + 0.02, SOLO - 0.5, cinza); for (const k of [1, -1]) { const a = [PISTA.x + 9 * k, my, PISTA.z1], b = [PISTA.x + 9 * k, my, PISTA.z0], c = [PISTA.x + 14 * k, my - 0.6, PISTA.z0 - 5], d = [PISTA.x + 14 * k, my - 0.6, PISTA.z1 + 5]; if (k > 0) A.quad(a, d, c, b, COR.grama2); else A.quad(b, c, d, a, COR.grama2); const z = k > 0 ? PISTA.z1 : PISTA.z0, e = [PISTA.x - 9, my, z], f = [PISTA.x + 9, my, z], g = [PISTA.x + 14, my - 0.6, z + 5 * k], h = [PISTA.x - 14, my - 0.6, z + 5 * k]; if (k > 0) A.quad(h, g, f, e, COR.grama2); else A.quad(e, f, g, h, COR.grama2); } void pt; poe(A, { vertexColors: true });
  const H = textura(256, 256, (g, w) => { g.fillStyle = '#5a6375'; g.fillRect(0, 0, w, w); g.strokeStyle = '#ffd75e'; g.lineWidth = 12; g.beginPath(); g.arc(128, 128, 104, 0, 7); g.stroke(); g.fillStyle = '#fff'; g.fillRect(82, 70, 22, 116); g.fillRect(152, 70, 22, 116); g.fillRect(100, 116, 56, 22); }, false), hh = new THREE.Mesh(new THREE.CylinderGeometry(HELIPONTO.r, HELIPONTO.r + 0.4, 0.7, 40), [new THREE.MeshLambertMaterial({ color: 0xb4bcc8 }), new THREE.MeshLambertMaterial({ map: H }), new THREE.MeshLambertMaterial({ color: 0xb4bcc8 })]); const yh = mapa.terreno(HELIPONTO.x, HELIPONTO.z); hh.position.set(HELIPONTO.x, yh, HELIPONTO.z); hh.receiveShadow = true; cena.add(hh); HELIPONTO.y = yh + 0.35; mapa.solido({ x: HELIPONTO.x, z: HELIPONTO.z, r: HELIPONTO.r, y0: yh - 1, y1: yh + 0.35 });
}
function ponte(cena) {
  const m = modelo(48), tab = m.col.reduce((a, b) => ((b[3] - b[0]) * (b[5] - b[2]) > (a[3] - a[0]) * (a[5] - a[2]) ? b : a)), sx = (PONTE.x1 - PONTE.x0) / ((tab[3] - tab[0]) * U), sz = (PONTE.meia * 2) / ((tab[5] - tab[2]) * U), sy = 2.1, g = new THREE.Mesh(geometria(48, 0), MAT); g.scale.set(sx, sy, sz); g.position.set((PONTE.x0 + PONTE.x1) / 2, PONTE.y - tab[4] * U * sy, PONTE.z); g.castShadow = g.receiveShadow = true; cena.add(g);
  for (const s of [1, -1]) mapa.solido({ x0: PONTE.x0, x1: PONTE.x1, z0: PONTE.z + s * (PONTE.meia - 0.15) - 0.15, z1: PONTE.z + s * (PONTE.meia - 0.15) + 0.15, y0: PONTE.y - 0.6, y1: PONTE.y + 1.3 });
  for (const c of m.col) { const k = (v, s) => v * U * s; if (c[4] < tab[1] + 0.5 && c[4] - c[1] > 3) mapa.solido({ x0: g.position.x + k(c[0], sx), x1: g.position.x + k(c[3], sx), z0: g.position.z + k(c[2], sz), z1: g.position.z + k(c[5], sz), y0: -9, y1: PONTE.y - 0.8 }); }
}

/** Mar e lago no mesmo desenho: raso claro, fundo escuro, espuma na beira e brilho do sol. */
export class Agua {
  constructor(cena) {
    const w = NX, h = NZ, d = new Uint8Array(w * h); for (let k = 0; k < w * h; k++) d[k] = limitar(((ALT[k] + 11) / 13) * 255, 0, 255); const t = new THREE.DataTexture(d, w, h, THREE.RedFormat); t.magFilter = t.minFilter = THREE.LinearFilter; t.unpackAlignment = 1; t.needsUpdate = true;
    this.u = { t: { value: 0 }, fundo: { value: t }, sol: { value: new THREE.Vector3(0, 1, 0) }, luz: { value: new THREE.Color(1, 1, 1) }, amb: { value: new THREE.Color(1, 1, 1) }, neb: { value: new THREE.Color(1, 1, 1) }, dn: { value: new THREE.Vector2(200, 900) }, nivel: { value: 0 } };
    const mat = (nivel) => new THREE.ShaderMaterial({ transparent: true, depthWrite: true, uniforms: { ...this.u, nivel: { value: nivel } }, vertexShader: 'varying vec3 P; void main(){ vec4 p = modelMatrix*vec4(position,1.0); P = p.xyz; gl_Position = projectionMatrix*viewMatrix*p; }',
      fragmentShader: `varying vec3 P; uniform float t, nivel; uniform sampler2D fundo; uniform vec3 sol, luz, amb, neb; uniform vec2 dn;
      vec2 onda(vec2 p){ float a = t*0.9; return vec2(cos(p.x*0.21+a)+0.6*cos(p.x*0.53+p.y*0.31-a*1.3)+0.35*cos(p.y*1.1+p.x*0.7+a*1.9), cos(p.y*0.24-a*0.8)+0.6*cos(p.y*0.47-p.x*0.35+a*1.1)+0.35*cos(p.x*1.2-p.y*0.8-a*1.7)); }
      void main(){ vec2 uv = (P.xz-vec2(${LIM.x0.toFixed(1)},${LIM.z0.toFixed(1)}))/${PASSO.toFixed(1)}; uv = (uv+0.5)/vec2(${w.toFixed(1)},${h.toFixed(1)}); float dentroG = step(0.0,uv.x)*step(uv.x,1.0)*step(0.0,uv.y)*step(uv.y,1.0); float alt = mix(-11.0, texture2D(fundo, uv).r*13.0-11.0, dentroG), prof = max(0.0, nivel-alt);
        vec3 V = cameraPosition-P; float d = length(V); V /= d; float longe = exp(-d*0.008); vec2 g = onda(P.xz)*0.075*(0.25+0.75*longe); vec3 N = normalize(vec3(-g.x,1.0,-g.y));
        vec3 raso = vec3(0.16,0.78,0.74), fdo = vec3(0.015,0.27,0.50); float k = 1.0-exp(-prof*0.42); vec3 c = mix(raso, fdo, k);
        float dif = max(dot(N,sol),0.0); c *= amb + luz*(0.35+0.65*dif); float fr = pow(1.0-max(dot(N,V),0.0), 4.0); c = mix(c, neb*1.02, fr*0.55);
        vec3 R = reflect(-sol, N); c += luz*pow(max(dot(R,V),0.0), 140.0)*1.6*longe; c += luz*0.05*max(0.0, sin(P.x*1.3+t)*sin(P.z*1.1-t*1.2)-0.55)*longe;
        float beira = prof + 0.16*sin(t*0.8+P.x*0.12+P.z*0.1) + 0.07*sin(P.x*1.7+P.z*1.3); float esp = (1.0-smoothstep(0.10,0.34,beira))*0.85 + (1.0-smoothstep(0.0,0.10,abs(beira-0.72-0.2*sin(t*0.5))))*0.28; c = mix(c, (amb+luz*0.8)*vec3(0.95), clamp(esp,0.0,1.0)*(nivel>0.5?0.5:1.0));
        float a = mix(0.42, 0.97, 1.0-exp(-prof*0.5)); a = max(a, esp*0.8); a = mix(a, 1.0, clamp(d*0.004,0.0,1.0)); c = mix(c, neb + luz*pow(max(dot(-V,sol),0.0), 8.0)*0.33, smoothstep(dn.x, dn.y, d)); gl_FragColor = vec4(c, a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });
    const p = new THREE.PlaneGeometry(5000, 5000, 24, 24); p.rotateX(-Math.PI / 2); const mar = new THREE.Mesh(p, mat(0)); mar.position.set((LIM.x0 + LIM.x1) / 2, 0, (LIM.z0 + LIM.z1) / 2); mar.renderOrder = 1; cena.add(mar);
    const ml = mat(LAGO.y); for (const q of mapa.LAGOS) { const l = new THREE.CircleGeometry(1, 48); l.rotateX(-Math.PI / 2); l.scale(q.rx * 1.3, 1, q.rz * 1.3); const lago = new THREE.Mesh(l, ml); lago.position.set(q.x, q.y, q.z); lago.renderOrder = 1; cena.add(lago); }
  }
}

/** Céu, sol, lua, estrelas, nuvens do pacote e as luzes. hora vai de 0 a 24. */
export class Ceu {
  constructor(cena, renderer, { sombra = 2048, raio = 60, nuvem = 1 } = {}) {
    this.cena = cena; this.r = renderer; this.raio = raio; this.hora = 9; this.u = { ...CEU, tarde: { value: 0 }, sol: { value: new THREE.Vector3(0, 1, 0) }, brilho: { value: C(0xffe9b0) }, noite };
    this.domo = new THREE.Mesh(new THREE.SphereGeometry(1500, 32, 18), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: this.u, vertexShader: 'varying vec3 D; void main(){ D = position; gl_Position = (projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.0)).xyww; }',
      fragmentShader: `varying vec3 D; uniform vec3 cima, baixo, sol, brilho; uniform float noite, tarde; float h(vec3 p){ return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5); }
      void main(){ vec3 d = normalize(D); float a = max(d.y,0.0); vec3 c = mix(baixo, cima, 1.0-exp(-a*3.4)); float s = max(dot(d,sol),0.0); c += brilho*(pow(s,8.0)*0.22+pow(s,90.0)*0.4+pow(s,2.5)*exp(-a*5.0)*0.5*tarde)*(1.0-noite*0.9); c = mix(c, vec3(3.2,2.9,2.1), smoothstep(0.9985,0.9990,s)*(1.0-noite)); float l = max(dot(d,-sol),0.0); c = mix(c, vec3(1.35,1.4,1.6), smoothstep(0.9988,0.9992,l)*noite); c += vec3(0.35,0.42,0.65)*pow(l,60.0)*0.3*noite;
        vec3 q = floor(d*150.0); float e = h(q); vec3 f = fract(d*150.0)-0.5; if (e>0.991 && d.y>0.02) c += vec3(1.0,0.97,0.9)*smoothstep(0.42,0.0,length(f))*noite*(e-0.985)*90.0; gl_FragColor = vec4(c,1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` })); this.domo.frustumCulled = false; this.domo.renderOrder = 9; /* O céu vem por último, no fundo da cena: só é pintado onde nada o cobre. */ cena.add(this.domo);
    this.hemi = new THREE.HemisphereLight(0xdff2ff, 0xa89a78, 1.4); cena.add(this.hemi); this.sol = new THREE.DirectionalLight(0xfff0d2, 3); this.sol.castShadow = sombra > 0; cena.add(this.sol, this.sol.target); const s = this.sol.shadow; s.mapSize.set(sombra || 16, sombra || 16); Object.assign(s.camera, { left: -raio, right: raio, top: raio, bottom: -raio, near: 10, far: 420 }); s.bias = -0.0004; s.normalBias = 0.06;
    cena.fog = new THREE.Fog(0xbfe6f7, 220, 900);
    const mn = prepara(new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0, fog: false }), function nuvem(sh) { sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += vec3(0.32)*(1.0-noite*0.9);'); }), r = semente(9); this.nuvens = new THREE.InstancedMesh(geometria(76, nuvem), mn, 26); this.nuvens.frustumCulled = false; this.ln = Array.from({ length: 26 }, () => ({ x: r.entre(-1300, 1100), z: r.entre(-1300, 700), y: r.entre(110, 190), e: r.entre(8, 18), a: r() * 6, v: r.entre(1.2, 2.6) })); cena.add(this.nuvens);
    this.halo = null;
  }
  passo(dt, foco, perto = foco) {
    const H = this.hora, a = ((H - 6) / 12) * Math.PI, alt = Math.sin(a), dia = suave(-0.12, 0.22, alt), tarde = suave(0.5, 0.02, Math.abs(alt)) * (alt > -0.2 ? 1 : 0), u = this.u;
    noite.value = 1 - dia; const dir = u.sol.value.set(Math.cos(a) * 0.86, alt, 0.42).normalize();
    const mix = (n, d, t) => C(n).lerp(C(d), dia).lerp(C(t), tarde * 0.75); u.tarde.value = tarde; u.brilho.value.set(0xffe9b0).lerp(C(0xff8a3c), tarde); u.cima.value.copy(mix(0x081230, 0x1f7fe0, 0x4a62b8)); u.baixo.value.copy(mix(0x1c2d54, 0xaee0f7, 0xf6b898)); this.cena.fog.color.copy(u.baixo.value);
    // De noite quem ilumina é a lua, do lado oposto; a troca acontece quando as duas estão apagadas.
    const lua = alt < -0.02, L = this.dir || (this.dir = new THREE.Vector3()); L.copy(dir); if (lua) L.negate(); L.y = Math.max(L.y, 0.26); L.normalize(); this.sol.color.copy(lua ? C(0xb2c4f4) : C(0xfff0d0).lerp(C(0xff9a4e), tarde)); this.sol.intensity = lua ? 1 * suave(0.02, 0.25, -alt) : 3.55 * suave(-0.02, 0.17, alt);
    this.hemi.intensity = mistura(1.35, 1.4, dia); this.hemi.color.copy(mix(0x8896cc, 0xcfe8ff, 0xddc4da)); this.hemi.groundColor.copy(mix(0x505878, 0xb9a47a, 0xa58072));
    // A sombra anda em passos do tamanho de um ponto dela: a borda não treme quando a pessoa caminha. A grade é presa a um lugar perto da pessoa;
    // presa ao centro do mapa, ela escorregava a cada quadro com o giro do sol e a sombra fina tremia.
    const s = this.sol.shadow, px = (this.raio * 2) / s.mapSize.x, z = L, x = new THREE.Vector3(0, 1, 0).cross(z).normalize(), y = new THREE.Vector3().crossVectors(z, x), p = foco, A = new THREE.Vector3(Math.round(perto.x / 8) * 8, Math.round(perto.y / 8) * 8, Math.round(perto.z / 8) * 8), rel = (e) => A.dot(e) + Math.round((p.dot(e) - A.dot(e)) / px) * px, cx = rel(x), cy = rel(y), cz = p.dot(z), T = this.sol.target.position; T.set(0, 0, 0).addScaledVector(x, cx).addScaledVector(y, cy).addScaledVector(z, cz); this.sol.position.copy(T).addScaledVector(L, 200);
    const M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Vector3(), o = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0); this.ln.forEach((n, i) => { n.x += n.v * dt; if (n.x > 1200) n.x = -1400; M.compose(o.set(n.x, n.y, n.z), q.setFromAxisAngle(up, n.a), e.setScalar(n.e * suave(-1400, -1200, n.x) * suave(1200, 1000, n.x) + 0.01)); this.nuvens.setMatrixAt(i, M); }); this.nuvens.instanceMatrix.needsUpdate = true;
  }
}

/** Cópias paradas: um InstancedMesh por modelo e nível, refeito quando a câmera anda. */
const PERTO = { predio: [42, 120, 900], natureza: [20, 55, 330], rua: [22, 55, 210], objeto: [16, 40, 120], mar: [13, 32, 92], marco: [26, 60, 110], veiculo: [30, 80, 300] }, CURTO = { 69: 70, 70: 60, 71: 95, 72: 150, 73: 170, 172: 240, 164: 260, 165: 300, 63: 1200, 74: 1100, 67: 700, 50: 700, 51: 900, 79: 260, 300: 320, 302: 420, 303: 90, 307: 220, 310: 420, 311: 150, 312: 100, 313: 150, 314: 150, 317: 200, 318: 200, 319: 260, 322: 60, 324: 800, 325: 420, 340: 170, 341: 170, 342: 150, 343: 130, 344: 130, 345: 100, 346: 90, 347: 90, 350: 170, 366: 100, 348: 240, 349: 240, 351: 160, 356: 110, 361: 170, 363: 90, 364: 120, 333: 420, 336: 170, 335: 170, 337: 260 };
export class Parados {
  constructor(cena, lista, qualidade = 1) {
    this.q = qualidade; this.longe = 1e9; this.sombra = 80; this.fino = 1; this.tipos = []; const por = new Map(); for (const s of lista) (por.get(s.n) || por.set(s.n, []).get(s.n)).push(s); const M = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0);
    for (const [n, l] of por) { const m = modelo(n), d = n >= 340 && n < 351 || n === 366 ? [13, 36, 200] : PERTO[m.cls], t = { n, max: CURTO[n] || d[2], d, itens: l.map((s) => ({ x: s.x, y: s.y, z: s.z, a: s.a, e: s.e, q: new THREE.Quaternion().setFromAxisAngle(up, s.a), r: Math.max(...m.tam) * U * s.e * 0.6, k: 2 })), malhas: [0, 1, 2].map((k) => { const i = new THREE.InstancedMesh(geometria(n, k), MAT, l.length); i.count = 0; i.frustumCulled = false; i.castShadow = (k < 2 || m.cls === 'predio') && n !== 384 && n !== 385;   i.receiveShadow = true; i.instanceMatrix.setUsage(THREE.DynamicDrawUsage); i.somb = 0; i.onBeforeShadow = () => { i.todos = i.count; i.count = i.somb; }; i.onAfterShadow = () => { i.count = i.todos; }; sombraLeve(i, n); cena.add(i); return i; }) }; this.tipos.push(t); }
    this.uP = new THREE.Vector3(1e9, 0, 0); this.uD = new THREE.Vector3(); this.uF = new THREE.Vector3(); this.D = new THREE.Vector3(); this.M = M; this.qq = q; this.t = 9;
  }
  passo(cam, dt, ja = false) {
    this.t += dt; cam.getWorldDirection(this.D); const P = cam.position; if (!ja && this.t < 0.1) return; if (!ja && P.distanceToSquared(this.uP) < 4 && this.D.dot(this.uD) > 0.9985 && (!this.foco || this.foco.distanceToSquared(this.uF) < 16)) return; this.t = 0; this.uP.copy(P); this.uD.copy(this.D); if (this.foco) this.uF.copy(this.foco);
    const meio = Math.atan(Math.tan((cam.fov * Math.PI) / 360) * Math.max(1, cam.aspect)) + 0.2, cs = Math.cos(meio), sn = Math.sin(meio), D = this.D, v = new THREE.Vector3(), e = new THREE.Vector3(), M = this.M;
    // Na passada da sombra só entram as cópias perto da área sombreada; por isso elas vão primeiro na lista.
    const R = this.sombra, F = this.foco || P; for (const t of this.tipos) { const c = [0, 0, 0], mx = t.max * this.q, longe = [[], [], []]; for (const i of t.itens) {
      const dx = i.x - P.x, dy = i.y - P.y, dz = i.z - P.z, d = Math.hypot(dx, dy, dz) - i.r * 0.5; if (d > mx || d > this.longe) continue;
      if (d > 45) { const f = dx * D.x + dy * D.y + dz * D.z, l = Math.sqrt(Math.max(0, dx * dx + dy * dy + dz * dz - f * f)); if (l * cs - f * sn > i.r) continue; }
      // Só troca de nível depois de passar um pouco do limite: parado na divisa, o modelo não fica alternando.
      const a = t.d[0] * this.q * this.fino, b = t.d[1] * this.q; let k = i.k; if (k === 0 ? d > a * 1.12 : k === 1 ? d > b * 1.1 || d < a : d < b) k = d < a ? 0 : d < b ? 1 : 2; i.k = k;
      const s = i.e * suave(mx, mx * 0.88, d); if (s < 0.02) continue; M.compose(v.set(i.x, i.y, i.z), i.q, e.setScalar(s)); if (Math.hypot(i.x - F.x, i.z - F.z) < R + i.r * 3) t.malhas[k].setMatrixAt(c[k]++, M); else longe[k].push(...M.elements); }
      t.malhas.forEach((m, k) => { m.somb = c[k]; const l = longe[k]; if (l.length) { m.instanceMatrix.array.set(l, c[k] * 16); c[k] += l.length / 16; } });
      t.malhas.forEach((m, k) => { if (m.count || c[k]) { m.count = c[k]; m.visible = c[k] > 0; m.instanceMatrix.needsUpdate = true; } }); }
  }
}
/** Mancha de luz pintada, na cor certa (sRGB): o centro é quente e a borda some antes do fim do quadro. */
function mancha(w, h, pinta) { const t = document.createElement('canvas'); t.width = w; t.height = h; pinta(t.getContext('2d'), w, h); const x = new THREE.CanvasTexture(t); x.colorSpace = THREE.SRGBColorSpace; return x; }
const NO_CHAO = { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 };
/** Halos: quadros pequenos sempre de frente para a câmera, um desenho só para todos. Cada um tem lugar (e tamanho) e cor. */
class Halos {
  constructor(cena, max) {
    const g = new THREE.InstancedBufferGeometry().copy(new THREE.PlaneGeometry(1, 1)); this.p = new THREE.InstancedBufferAttribute(new Float32Array(max * 4), 4); this.k = new THREE.InstancedBufferAttribute(new Float32Array(max * 3), 3); g.setAttribute('lugar', this.p); g.setAttribute('cor', this.k); g.instanceCount = 0; this.max = max; this.g = g; this.u = { forca: { value: 1 }, far: { value: 900 } };
    // O halo chega meio metro para perto da câmera, para não cortar a lâmpada no meio.
    this.m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: this.u, vertexShader: 'attribute vec4 lugar; attribute vec3 cor; uniform float far; varying vec2 q; varying vec3 k; void main(){ q = uv-0.5; vec4 v = viewMatrix*vec4(lugar.xyz,1.0); float d = length(v.xyz); k = cor*(1.0-smoothstep(far*0.45, far*0.8, d)); v.xyz *= 1.0-min(0.5, d*0.5)/max(d,0.1); v.xy += position.xy*lugar.w; gl_Position = projectionMatrix*v; }', fragmentShader: 'varying vec2 q; varying vec3 k; uniform float forca; void main(){ float r = length(q)*2.0, a = max(0.0, 1.0-r); gl_FragColor = vec4(k*forca*(a*a*0.55+pow(a,8.0)), 1.0); }' })); this.m.frustumCulled = false; this.m.visible = false; this.m.renderOrder = 5; cena.add(this.m);
  }
  poe(i, x, y, z, tam, r, g, b) { this.p.setXYZW(i, x, y, z, tam); this.k.setXYZ(i, r, g, b); }
  conta(n) { this.g.instanceCount = n; this.m.visible = n > 0; this.p.needsUpdate = this.k.needsUpdate = true; }
}
/** Postes acesos: lâmpada, halo e mancha no chão para todos; os mais perto também iluminam gente, carros, árvores e fachadas. */
class Postes {
  constructor(cena) { const g = new THREE.SphereGeometry(0.34, 10, 8), m = new THREE.MeshBasicMaterial({ color: 0xffdc9a, transparent: true, opacity: 0 }); this.m = new THREE.InstancedMesh(g, m, postes.length); const M = new THREE.Matrix4(); this.h = new Halos(cena, postes.length); postes.forEach((p, i) => { M.makeScale(1, 0.4, 1).setPosition(p.x, p.y + 0.06, p.z); this.m.setMatrixAt(i, M); this.h.poe(i, p.x, p.y, p.z, 3.6, 1, 0.58, 0.22); }); this.h.conta(postes.length); this.m.frustumCulled = false; cena.add(this.m);
    const t = mancha(128, 128, (c) => { const r = c.createRadialGradient(64, 64, 2, 64, 64, 64); for (const [q, a] of [[0, 0.95], [0.2, 0.72], [0.45, 0.36], [0.7, 0.12], [1, 0]]) r.addColorStop(q, `rgba(255,150,58,${a})`); c.fillStyle = r; c.fillRect(0, 0, 128, 128); }), p = new THREE.PlaneGeometry(...(LUZES.leve ? [13, 13] : [17, 17])); p.rotateX(-Math.PI / 2); this.c = new THREE.InstancedMesh(p, new THREE.MeshBasicMaterial({ map: t, opacity: 0, ...NO_CHAO }), postes.length); const e = new THREE.Euler(), o = new THREE.Vector3(), Q = new THREE.Quaternion(), um = new THREE.Vector3(1, 1, 1); postes.forEach((q, i) => { /* Na ladeira a mancha deita na pista; a do poste de estrada olha para o lado da rua. */ M.compose(o.set(q.x, q.chao + 0.05, q.z), Q.setFromEuler(e.set(0, q.a || 0, Math.atan(q.incl || 0) * (q.a === undefined ? 0 : -1), 'YXZ')), um); this.c.setMatrixAt(i, M); }); this.c.frustumCulled = false; this.c.renderOrder = 2; cena.add(this.c); this.l = postes.map(() => ({ p: null, d: 0 })); }
  passo(foco, far) { const n = suave(0.35, 0.8, noite.value); this.m.visible = this.c.visible = this.h.m.visible = n > 0.01; this.m.material.opacity = n; this.c.material.opacity = n * 0.8; this.h.u.forca.value = n * 0.9; this.h.u.far.value = far; if (n < 0.01) return;
    // A força vai a zero antes de o poste sair da lista dos mais perto: nenhuma luz acende ou apaga de repente.
    const N = LUZES.n, L = []; for (const q of postes) { const d = Math.hypot(q.x - foco.x, q.z - foco.z); if (L.length > N && d >= L[N].d) continue; let i = L.length; while (i > 0 && L[i - 1].d > d) i--; L.splice(i, 0, { q, d }); if (L.length > N + 1) L.pop(); } const fim = Math.min(60, L[N]?.d ?? 60); for (let i = 0; i < N; i++) { const v = LUZES.postes.value[i], o = L[i]; if (!v) continue; if (o && o.d < fim) v.set(o.q.x, o.q.y - 0.2, o.q.z, limitar((fim - o.d) / 7, 0, 1)); else v.w = 0; } }
}
/** Faróis e lanternas dos veículos que estão andando ou com alguém dentro: halo na lâmpada e facho deitado na pista. */
export class Farois {
  constructor(cena, max = 36) {
    this.max = max; this.h = new Halos(cena, max * 4); const t = mancha(128, 256, (c, w, h) => { const d = c.createImageData(w, h); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const v = 1 - j / h, larg = 0.2 + 0.3 * v, x = Math.abs(i / w - 0.5) / larg, a = Math.max(0, 1 - x * x) ** 2 * suave(0, 0.1, v) * (1 - v) ** 1.3, k = (j * w + i) * 4; d.data[k] = 255; d.data[k + 1] = 208; d.data[k + 2] = 124; d.data[k + 3] = a * 255; } c.putImageData(d, 0, 0); }), g = new THREE.PlaneGeometry(8.4, 16); g.rotateX(-Math.PI / 2); g.rotateY(Math.PI); g.translate(0, 0, 8);
    this.c = new THREE.InstancedMesh(g, new THREE.MeshBasicMaterial({ map: t, ...NO_CHAO }), max); this.c.frustumCulled = false; this.c.renderOrder = 2; this.c.count = 0; this.c.visible = false; this.c.setColorAt(0, C(0xffffff)); cena.add(this.c); this.v = new THREE.Vector3(); this.M = new THREE.Matrix4(); this.k = C(0xffffff); LUZES.farol.value.w = 0;
  }
  passo(lista, meu, dt, far, foco) {
    const n = suave(0.35, 0.8, noite.value); LUZES.farol.value.w = 0; this.foco = foco; if (n < 0.01) { this.c.visible = this.h.m.visible = false; return; } let j = 0, f = 0; this.h.u.forca.value = n; this.h.u.far.value = far;
    // O veículo de quem joga vem sempre primeiro; dos outros valem os mais perto, e o último da fila perde força antes de sair.
    const F = this.foco, L = lista.filter((c) => !c.e.bicho && (c.e.meio === 'terra' || (c === meu && c.e.meio === 'ar')) && c.corpo.grupo.visible && ((c.acesa || 0) > 0.02 || c.dono || c.trilho || Math.abs(c.v) > 0.6)).map((c) => ({ c, d: c === meu ? -1 : Math.hypot(c.x - F.x, c.z - F.z) })).sort((p, q) => p.d - q.d), lim = L[this.max]?.d ?? 1e9;
    for (const { c, d } of L.slice(0, this.max)) { const e = c.e; if (e.bicho || (e.meio !== 'terra' && !(c === meu && e.meio === 'ar'))) continue; const on = c.dono || c.trilho || Math.abs(c.v) > 0.6 ? 1 : 0; c.acesa = (c.acesa || 0) + (on - (c.acesa || 0)) * Math.min(1, dt * 5); const a = c.acesa * (c === meu ? 1 : limitar((lim - d) / 8, 0, 1)), G = c.corpo.grupo; if (a < 0.02) continue;
      const B = G.matrixWorld, v = this.v, y = limitar(c.H * 0.32, 0.55, 1), fr = c.L / 2 + 0.05, xs = e.duas ? [0] : [-c.W * 0.34, c.W * 0.34], ar = e.meio === 'ar';
      if (!ar) for (const x of xs) { v.set(x, y, fr).applyMatrix4(B); this.h.poe(j++, v.x, v.y, v.z, 1.25, 1 * a, 0.86 * a, 0.6 * a); v.set(x, y + 0.05, -fr).applyMatrix4(B); this.h.poe(j++, v.x, v.y, v.z, 0.7, 0.9 * a, 0.07 * a, 0.04 * a); }
      if (!c.noAr) { this.M.makeTranslation(0, 0.07, fr - 0.1).premultiply(B); this.c.setMatrixAt(f, this.M); this.k.setRGB(a * n, a * n, a * n); this.c.setColorAt(f, this.k); f++; }
      if (c === meu) { v.set(0, ar ? 1.1 : y, fr).applyMatrix4(B); LUZES.farol.value.set(v.x, v.y, v.z, a * 1.4); LUZES.rumo.value.set(0, ar ? -0.12 : -0.02, 1).transformDirection(B); } }
    this.h.conta(j); this.c.count = f; this.c.visible = f > 0; this.c.instanceMatrix.needsUpdate = true; this.c.instanceColor.needsUpdate = true;
  }
}
/** Fios entre os postes: fitas viradas para a câmera que nunca ficam mais finas que um ponto da tela; de longe perdem a cor em vez de piscar. */
class Fios {
  constructor(cena) {
    this.u = { px: { value: 0.002 }, cor: { value: C(0x2a2f38) }, neb: { value: C(0xffffff) } }; this.m = [];
    const mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: this.u, vertexShader: 'attribute vec3 dir; attribute float lado; uniform float px; varying float A; void main(){ vec4 v = modelViewMatrix*vec4(position,1.0); vec3 t = (modelViewMatrix*vec4(dir,0.0)).xyz; float d = length(v.xyz), w = max(0.02, px*d); vec3 n = normalize(cross(t, v.xyz)+vec3(1e-6)); v.xyz += n*lado*w; A = (0.02/w)*(1.0-smoothstep(150.0,230.0,d)); gl_Position = projectionMatrix*v; }', fragmentShader: 'uniform vec3 cor; varying float A; void main(){ gl_FragColor = vec4(cor, min(1.0, A*1.6)); }' });
    const gr = new Map(); for (const f of fios) { const k = Math.floor(f[0][0] / 320) + ',' + Math.floor(f[0][2] / 320); (gr.get(k) || gr.set(k, []).get(k)).push(f); }
    for (const l of gr.values()) { const p = [], d = [], s = [], ix = [], N = 9; for (const [a, b] of l) { const barriga = Math.hypot(a[0] - b[0], a[2] - b[2]) * 0.028, em = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - barriga * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t]; for (let k = 0; k <= N; k++) { const q = em(k / N), r = em((k + 0.5) / N), n = p.length / 3; for (const w of [-1, 1]) { p.push(...q); d.push(r[0] - q[0], r[1] - q[1], r[2] - q[2]); s.push(w); } if (k < N) ix.push(n, n + 1, n + 3, n, n + 3, n + 2); } }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('dir', new THREE.Float32BufferAttribute(d, 3)); g.setAttribute('lado', new THREE.Float32BufferAttribute(s, 1)); g.setIndex(ix); g.computeBoundingSphere(); const m = new THREE.Mesh(g, mat); m.renderOrder = 3; cena.add(m); this.m.push(m); }
  }
  passo(cam, altura) { this.u.px.value = (Math.tan((cam.fov * Math.PI) / 360) / altura) * 0.75; for (const m of this.m) { const e = m.geometry.boundingSphere; m.visible = e.center.distanceTo(cam.position) - e.radius < 232; } }
}
/** Placas de entrada dos biomas, com o nome e quem mora lá. */
const MORA = { savana: 'Leão, elefante, girafa e zebra', gelo: 'Pinguins', pinheiros: 'Urso, raposa, coruja e coelho', selva: 'Onça, macaco, preguiça, arara e tucano', bambu: 'Panda e tigre', deserto: 'Coalas', pantano: 'Capivara, pato, sapo e tartaruga' };
function entradas(cena) {
  const mats = {}; for (const q of letreiros) { const cor = '#' + COR_BIOMA[q.id].getHexString(); const m = (mats[q.id] ||= new THREE.MeshLambertMaterial({ map: escrita(768, 300, (g, W, H) => { g.fillStyle = '#6d4526'; g.fillRect(0, 0, W, H); g.fillStyle = '#fff8e8'; arredonda(g, 14, 14, W - 28, H - 28, 30); g.fill(); g.fillStyle = cor; arredonda(g, 26, 26, W - 52, 26, 13); g.fill(); g.fillStyle = '#4a2d14'; cabe(g, q.nome, W / 2, 128, W - 90, 104); g.fillStyle = '#7a5230'; cabe(g, MORA[q.id], W / 2, 220, W - 90, 46, 800); }) })), b = new THREE.Mesh(new THREE.PlaneGeometry(3.7, 1.45), m); b.position.set(q.x + Math.sin(q.a) * 0.085, q.y + 2.2, q.z + Math.cos(q.a) * 0.085); b.rotation.y = q.a; b.receiveShadow = true; cena.add(b); }
}
/** Pás dos moinhos, girando devagar com o vento. */
class Moinhos {
  constructor(cena) { this.l = moinhos.map((q) => { const o = new THREE.Mesh(geometria(354, 0), MAT); o.position.set(q.x, q.y, q.z); o.scale.setScalar(q.e); o.castShadow = true; o.rotation.order = 'YXZ'; o.rotation.y = q.a; cena.add(o); return o; }); }
  passo(t, cam, far) { this.l.forEach((o, i) => { o.visible = Math.hypot(o.position.x - cam.position.x, o.position.z - cam.position.z) < Math.min(420, far); o.rotation.z = t * 0.55 + i; }); }
}
export function monta(cena) { chao(cena); ruas(cena); ponte(cena); entradas(cena); return { agua: new Agua(cena), postes: new Postes(cena), fios: new Fios(cena), moinhos: new Moinhos(cena) }; }
