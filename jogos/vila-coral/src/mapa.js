// A ilha como dados: relevo, ruas, quadras, construções, natureza e colisão. Sem Three.js, para poder ser conferida fora do navegador.
// Medidas em metros. +x é leste, +z é sul. O mar fica em y = 0.
import { semente, suave, limitar, mistura } from 'jogo/base.js';

import { SOLO, GUIA, LADO, MEIA, CALCADA_FORA, PASSEIO, ACOST, XS, ZS, PONTE, NOS, ARESTAS, SAIDAS, naEsquina } from 'jogo/vias.js';
export * from 'jogo/vias.js';

export const U = 0.27;
export const MEIO = LADO / 2 - MEIA;     // meia largura da quadra, calçada incluída
// Da rua para dentro da quadra: baia de estacionamento, calçada e só então o terreno das casas.
export const VAGA = 2.6, CALCADA = 2.5, BAIA = 17.6, VAGAS_LADO = 6;   // fundo da baia, largura da calçada, meia extensão da baia e vagas por lado
export const UTIL = MEIO - VAGA - CALCADA;                             // meia largura que sobra para as construções
export const LIM = { x0: -860, x1: 700, z0: -1010, z1: 780 };
export const LAGO = { x: -112, z: -72, rx: 40, rz: 27, y: 1.5 };
/** Lagos: o da cachoeira, o bebedouro da savana e a lagoa da selva. */
export const LAGOS = [LAGO, { x: 326, z: -432, rx: 21, rz: 15, y: 1.5 }, { x: -436, z: -366, rx: 22, rz: 15, y: 1.5 }];
export const PISTA = { x: 566, z0: -72, z1: 132, meia: 9 };
export const PIERES = [{ x0: 226, x1: 231, z0: 262.5, z1: 352, y: 1.15 }, { x0: 226, x1: 262, z0: 347, z1: 352, y: 1.15 }, { x0: 196, x1: 231, z0: 316, z1: 320.5, y: 1.15 },
  { x0: 68, x1: 71.6, z0: 458, z1: 491, y: 1.15 }, { x0: 328, x1: 331.6, z0: 538, z1: 573, y: 1.15 }, { x0: -272, x1: -268.4, z0: 512, z1: 547, y: 1.15 }];   // cais das três ilhas
/** Pátios calçados fora da rua, no mesmo nível da calçada: concessionária, imobiliária e bombeiros. */
export const PISOS = [{ x0: -46.5, x1: -9.5, z0: -15, z1: 22.9, y: SOLO + GUIA, cor: 0xc9d3de }, { x0: -88, x1: -80, z0: -2, z1: 22.9, y: SOLO + GUIA, cor: 0xe6d3b1 }, { x0: 64, x1: 104, z0: -17, z1: 22.9, y: SOLO + GUIA, cor: 0xbfc7d2 }];
export const HELIPONTO = { x: 520, z: 84, r: 7 };
export const praca = { x: 0, z: 114 };
/** Ilhas do mar do sul: { id, nome, x, z, rx, rz, alto }. São terreno de verdade, com praia e fundo em volta. */
export const ILHAS = [
  { id: 'farol', nome: 'Ilha do Farol', x: 70, z: 520, rx: 50, rz: 42, alto: 5 },
  { id: 'tesouro', nome: 'Ilha do Tesouro', x: 330, z: 610, rx: 66, rz: 52, alto: 7 },
  { id: 'coqueiros', nome: 'Ilha dos Coqueiros', x: -270, z: 580, rx: 58, rz: 48, alto: 3 },
];
/** Ilhotas de areia no mar (modelo 74): [x, z, escala]. O fundo sobe em volta delas. */
export const ILHOTAS = [[-300, 372, 1.9], [-430, 262, 1.6], [330, 330, 2.2], [636, -330, 1.7]];
/** Terrenos aplainados para construir: a altura vira a da cidade, com uma rampa de `f` metros na borda. */
export const PLANOS = [
  { x0: -106, x1: 14, z0: -20, z1: 26, f: 14 },      // imobiliária e concessionária, ao longo da avenida
  { x0: 50, x1: 118, z0: -20, z1: 26, f: 14 },       // corpo de bombeiros
  { x0: -296, x1: -156, z0: 114, z1: 192, f: 16 }, { x0: -268, x1: -156, z0: 176, z1: 240, f: 16 },   // lavouras e haras
];
/** Relevos do fundo do mar: recifes altos perto do porto e um canyon mais longe. [x, z, raio, altura]. */
export const FUNDOS = [[300, 392, 34, 5], [352, 440, 40, 6], [252, 470, 46, 8], [170, 420, 36, 5], [-40, 430, 44, 6], [-150, 470, 50, 8], [180, 640, 60, 10], [-90, 660, 70, 11], [480, 480, 56, 9], [-420, 460, 60, 8], [120, 700, 60, -7], [420, 700, 70, -6], [0, 590, 40, -5]];

/** Largos planos no fundo, para o naufrágio e a cidade submersa: [x, z, raio, altura]. */
const LARGOS = [[262, 424, 26, -12.2], [60, 650, 46, -12.5]];

/* ---------- biomas ---------- */
/** Cada bioma é uma elipse com nome, cor de mapa e os bichos que moram lá. A mistura na borda é suave. */
export const BIOMAS = [
  { id: 'savana', nome: 'Savana', x: 372, z: -400, rx: 172, rz: 188 },
  { id: 'gelo', nome: 'Terra Gelada', x: -80, z: -816, rx: 270, rz: 138 },
  { id: 'pinheiros', nome: 'Mata dos Pinheiros', x: -30, z: -484, rx: 142, rz: 122 },
  { id: 'selva', nome: 'Selva', x: -450, z: -412, rx: 168, rz: 138 },
  { id: 'bambu', nome: 'Bambuzal', x: -652, z: -170, rx: 118, rz: 112 },
  { id: 'deserto', nome: 'Terra dos Coalas', x: -560, z: 44, rx: 140, rz: 88 },
  { id: 'pantano', nome: 'Pantanal', x: LAGO.x, z: LAGO.z, rx: 74, rz: 54 },
];
/** Bioma do ponto e a força dele (0 a 1); null fora de todos. */
export function bioma(x, z) { let m = null; const o = 0.05 * Math.sin(x * 0.045 + 1.7 * Math.sin(z * 0.031)) + 0.04 * Math.sin(z * 0.06 + x * 0.02); for (const b of BIOMAS) { const w = suave(1.1, 0.86, Math.hypot((x - b.x) / b.rx, (z - b.z) / b.rz) + o); if (w > 0 && (!m || w > m.w)) m = { b, w }; } return m; }

/* ---------- busca por perto ---------- */
const CEL = 20, GX = -880, GZ = -1030, GN = 96, chave = (x, z) => limitar(Math.floor((x - GX) / CEL), 0, GN - 1) + GN * limitar(Math.floor((z - GZ) / CEL), 0, GN - 1);
const celas = Array.from({ length: GN * GN }, () => ({ seg: [], cx: [] }));
const naCaixa = (x0, z0, x1, z1, fn) => { for (let x = Math.floor((x0 - GX) / CEL); x <= Math.floor((x1 - GX) / CEL); x++) for (let z = Math.floor((z0 - GZ) / CEL); z <= Math.floor((z1 - GZ) / CEL); z++) if (x >= 0 && z >= 0 && x < GN && z < GN) fn(celas[x + z * GN]); };
for (const e of ARESTAS) { const a = NOS[e.a], b = NOS[e.b]; naCaixa(Math.min(a.x, b.x) - 30, Math.min(a.z, b.z) - 30, Math.max(a.x, b.x) + 30, Math.max(a.z, b.z) + 30, (c) => c.seg.push(e)); }
/** Ponto de rua mais próximo num raio de 30 m: { d, h, e, t } ou null. */
export function rua(x, z, soEstrada = false) {
  let m = null; for (const e of celas[chave(x, z)].seg) { if (soEstrada && e.tipo === 'rua') continue; const a = NOS[e.a], t = limitar((x - a.x) * e.ux + (z - a.z) * e.uz, 0, e.L), d = Math.hypot(a.x + e.ux * t - x, a.z + e.uz * t - z); if (!m || d < m.d) m = { d, t, e }; }
  if (m) m.h = mistura(NOS[m.e.a].h, NOS[m.e.b].h, m.t / m.e.L); return m;
}
/** Distância até o eixo, contando o arco das esquinas. */
const eixo = (x, z, r) => { const q = naEsquina(x, z); return q ? q.d : r.d; };

/* ---------- relevo ---------- */
export const naCidade = (x, z, f = 0) => x > XS[0] - MEIA - f && x < XS.at(-1) + MEIA + f && z > ZS[0] - MEIA - f && z < ZS.at(-1) + MEIA + f;
const onda = (a) => 1 + 0.035 * Math.sin(a * 3 + 1) + 0.022 * Math.sin(a * 5 + 2.4) + 0.012 * Math.sin(a * 9);
const TERRAS = [[-560, -90, 232, 272], [-430, -430, 262, 222], [-60, -670, 340, 302], [300, -410, 262, 282], [0, -390, 330, 170], [-292, -270, 190, 170]];   // deserto e bambuzal, selva, serra e gelo, savana, pinheiros
/** Metros para dentro da costa; negativo é mar. */
export function dentro(x, z) {
  // `piso`: abaixo disto a terra não muda a resposta. A onda da costa nunca passa de 1,07, então dá para saber antes de calcular seno e arco; esta conta roda mais de um milhão de vezes na abertura.
  const p = (cx, cz, rx, rz, piso = -1e9) => { const u = (x - cx) / rx, w = (z - cz) / rz, r = Math.sqrt(u * u + w * w), k = Math.min(rx, rz); if ((1.07 - r) * k < piso) return -1e9; return (onda(Math.atan2(w, u)) - r) * k; };
  // As terras novas se emendam à ilha antiga com uma união macia, sem quina na praia; a ilha do aeroporto continua separada.
  let m = p(0, 0, 404, 356); if (z < 240 && x < 640) for (const [cx, cz, rx, rz] of TERRAS) { const v = p(cx, cz, rx, rz, m - 60); if (v < -1e8) continue; const h = Math.max(60 - Math.abs(m - v), 0) / 60; m = Math.max(m, v) + h * h * 15; } if (z > 400) for (const q of ILHAS) m = Math.max(m, p(q.x, q.z, q.rx, q.rz, m)); return Math.max(m, p(550, 30, 112, 140, m));
}
const MORROS = [[-30, -206, 128, 30], [-108, -146, 50, 17], [96, -190, 78, 9], [-226, -196, 60, 7], [-346, 100, 36, 4], [-262, -800, 96, 27], [118, -806, 74, 15], [-560, -488, 62, 11], [-352, -350, 46, 8], [482, -470, 56, 9], [262, -330, 50, 5], [66, -500, 62, 9], [-134, -468, 64, 11], [-648, 96, 44, 9], [-560, -120, 60, 7]];
/** Fundo do mar: rampa até 11 m, depois desce devagar até uns 24 m, com dunas, recifes e vales. */
function fundoDoMar(x, z, i) {
  let h = i > -85 ? i * 0.13 : -11.05 - 12 * suave(-85, -330, i); const f = suave(-50, -130, i); if (f) { h += f * (0.9 * Math.sin(x * 0.045 + Math.sin(z * 0.03)) * Math.sin(z * 0.05) + 0.5 * Math.sin(x * 0.11 + z * 0.07)); for (const [cx, cz, r, a] of FUNDOS) { const d = Math.hypot(x - cx, z - cz) / r; if (d < 1) h += a * f * (1 - d * d) ** 2; } }
  for (const [cx, cz, e] of ILHOTAS) { const d = Math.hypot(x - cx, z - cz), r = 3.4 * e; if (d < r * 6) h = Math.max(h, -0.35 - Math.max(0, d - r * 0.6) * 0.5); }
  for (const [cx, cz, r, y] of LARGOS) { const d = Math.hypot(x - cx, z - cz) / r; if (d < 1) h = mistura(y, h, suave(0.6, 1, d)); }
  return Math.max(-27, h);
}
function base(x, z) {
  const i = dentro(x, z); let h = i < 0 ? fundoDoMar(x, z, i) : i < 26 ? i * 0.058 : mistura(1.5, SOLO, suave(26, 52, i));
  if (i > 20) { const f = suave(20, 60, i); for (const [cx, cz, r, a] of MORROS) { const d = Math.hypot(x - cx, z - cz) / r; if (d < 1) h += a * f * (1 - d * d) ** 2; } if (x < 420) h += f * (1 - suave(90, 40, 0)) * 0.7 * (Math.sin(x * 0.031 + 2) * Math.sin(z * 0.027) + 0.5 * Math.sin(x * 0.071 + z * 0.05)) * suave(0, 60, Math.max(-150 - x, x - 150, 20 - z, z - 262)); }
  if (z > 400) for (const q of ILHAS) { const d = Math.hypot((x - q.x) / q.rx, (z - q.z) / q.rz) * 1.35; if (d < 1) h += q.alto * (1 - d * d) ** 2; }
  for (const q of LAGOS) { const l = Math.hypot((x - q.x) / q.rx, (z - q.z) / q.rz); if (l < 1.5) h = mistura(q === LAGO ? -1.6 : -0.9, l < 1.28 ? Math.min(h, SOLO + 0.6) : h, suave(0.72, 1.28, l)); }
  return h;
}
const noVao = (x, z) => x > PONTE.x0 + 4 && x < PONTE.x1 - 4 && Math.abs(z - PONTE.z) < 60;
export const PASSO = 5, NX = Math.round((LIM.x1 - LIM.x0) / PASSO) + 1, NZ = Math.round((LIM.z1 - LIM.z0) / PASSO) + 1, ALT = new Float32Array(NX * NZ);
for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) {
  const x = LIM.x0 + i * PASSO, z = LIM.z0 + j * PASSO; let h = base(x, z);
  const fora = Math.max(XS[0] - MEIA - x, x - XS.at(-1) - MEIA, ZS[0] - MEIA - z, z - ZS.at(-1) - MEIA); if (fora < 24) h = mistura(SOLO, h, suave(4, 24, fora));
  for (const q of PLANOS) { const d = Math.max(q.x0 - x, x - q.x1, q.z0 - z, z - q.z1); if (d < q.f) h = mistura(SOLO, h, suave(0, q.f, d)); }
  if (Math.abs(x - PISTA.x) < 24 && z > PISTA.z0 - 14 && z < PISTA.z1 + 14) h = mistura(SOLO, h, suave(15, 24, Math.abs(x - PISTA.x)));
  const r = rua(x, z, true); if (r && !noVao(x, z)) h = mistura(r.h, h, suave(ACOST, 28, r.d));
  // Debaixo do asfalto o terreno afunda: a pista e o acostamento cobrem o desnível, e nenhuma superfície fica rente a outra.
  if (r && Math.min(r.d, eixo(x, z, r)) < PASSEIO && !noVao(x, z)) h = Math.min(h, r.h - 0.42);
  if (fora < 0.6) h = SOLO - 0.5; if (Math.abs(x - PISTA.x) < PISTA.meia + 1 && z > PISTA.z0 - 4 && z < PISTA.z1 + 4) h = SOLO - 0.4;
  ALT[j * NX + i] = h;
}
/** Altura da malha do terreno, no mesmo triângulo que aparece na tela. */
export function terreno(x, z) {
  const u = limitar((x - LIM.x0) / PASSO, 0, NX - 1.001), v = limitar((z - LIM.z0) / PASSO, 0, NZ - 1.001), i = Math.floor(u), j = Math.floor(v), a = u - i, b = v - j, k = j * NX + i, A = ALT[k], B = ALT[k + 1], C = ALT[k + NX], D = ALT[k + NX + 1];
  return a + b < 1 ? A + (B - A) * a + (C - A) * b : D + (C - D) * (1 - a) + (B - D) * (1 - b);
}
export const naQuadra = (x, z) => { for (let j = 0; j + 1 < ZS.length; j++) for (let i = 0; i + 1 < XS.length; i++) if (x > XS[i] + MEIA && x < XS[i + 1] - MEIA && z > ZS[j] + MEIA && z < ZS[j + 1] - MEIA) return { i, j, x: XS[i] + LADO / 2, z: ZS[j] + LADO / 2 }; return null; };
/** Baia de estacionamento: recorte na calçada, no nível da rua, no meio de cada lado da quadra. */
export const naBaia = (x, z, q = naQuadra(x, z)) => { if (!q) return false; const a = Math.abs(x - q.x), b = Math.abs(z - q.z); return (a > MEIO - VAGA && b < BAIA) || (b > MEIO - VAGA && a < BAIA); };
/** Todas as vagas: { x, z, a, i, j, lado }, com o carro no sentido da mão. */
export const VAGAS = [];
for (let j = 0; j + 1 < ZS.length; j++) for (let i = 0; i + 1 < XS.length; i++) for (const [lado, sx, sz] of [['s', 0, 1], ['n', 0, -1], ['l', 1, 0], ['o', -1, 0]]) for (let k = 0; k < VAGAS_LADO; k++) { const t = -BAIA + ((k + 0.5) * 2 * BAIA) / VAGAS_LADO, f = MEIO - VAGA / 2, cx = XS[i] + LADO / 2, cz = ZS[j] + LADO / 2; VAGAS.push({ x: cx + sx * f + sz * sz * t, z: cz + sz * f + sx * sx * t, a: sz ? (sz > 0 ? -Math.PI / 2 : Math.PI / 2) : sx > 0 ? 0 : Math.PI, i, j, lado }); }
const naCalcadaFora = (x, z) => !naCidade(x, z) && naCidade(x, z, CALCADA_FORA) && !SAIDAS.some((q) => (q.ex ? (x - q.x) * q.ex > 0 && Math.abs(z - q.z) < MEIA : (z - q.z) * q.ez > 0 && Math.abs(x - q.x) < MEIA));
export const naPonte = (x, z, f = 0) => x > PONTE.x0 - 1 && x < PONTE.x1 + 1 && Math.abs(z - PONTE.z) < PONTE.meia + f;
/** Perfil da estrada: pista, calçada e talude até o terreno. */
const perfil = (r, d, z) => { if (d < MEIA) return 0; const e = r.e, fim = (r.t <= 0 && NOS[e.a].viz.length === 1 && NOS[e.a]) || (r.t >= e.L && NOS[e.b].viz.length === 1 && NOS[e.b]); if (!e.calc || (fim && !fim.anel) || (e.cais && z > PONTE_PORTO)) return -((d - MEIA) / 4) * 0.5; return d < PASSEIO ? GUIA : GUIA - ((d - PASSEIO) / (ACOST - PASSEIO)) * (0.5 + GUIA); }, PONTE_PORTO = 258;
export function alturaChao(x, z) {
  if (naCidade(x, z)) { const q = naQuadra(x, z); return q && !naBaia(x, z, q) ? SOLO + GUIA : SOLO; } if (naCalcadaFora(x, z)) { const q = naEsquina(x, z); return q && q.d < MEIA ? SOLO : SOLO + GUIA; }
  if (naPonte(x, z)) return PONTE.y + (Math.abs(z - PONTE.z) > MEIA ? GUIA : 0); for (const p of PIERES) if (x > p.x0 && x < p.x1 && z > p.z0 && z < p.z1) return p.y; if (z > -20 && z < 23) for (const p of PISOS) if (x > p.x0 && x < p.x1 && z > p.z0 && z < p.z1) return p.y;
  let h = terreno(x, z); const r = rua(x, z, true); if (r && r.d < ACOST) { const d = eixo(x, z, r); if (d < ACOST) h = Math.max(h, r.h + perfil(r, d, z)); }
  if (Math.abs(x - PISTA.x) < PISTA.meia && z > PISTA.z0 && z < PISTA.z1) h = Math.max(h, SOLO); return h;
}
export const noLago = (x, z) => { for (const q of LAGOS) if (Math.abs(x - q.x) < 60 && Math.hypot((x - q.x) / q.rx, (z - q.z) / q.rz) < 1.35) return q; return null; };
export const nivelAgua = (x, z) => noLago(x, z)?.y || 0;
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
/** Quem aparece aqui consegue andar para longe? Um jogo salvo antes de um prédio novo pode cair dentro dele. */
export function temSaida(x, z, longe = 12) {
  const passo = 0.5, visto = new Set(['0,0']), fila = [[0, 0]];
  while (fila.length) { const [i, j] = fila.pop(); if (Math.hypot(i, j) * passo > longe) return true; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = i + a, l = j + b, id = k + ',' + l; if (visto.has(id)) continue; visto.add(id); const p = { x: x + k * passo, z: z + l * passo }, y = alturaChao(p.x, p.z), q = { ...p }; empurrar(q, 0.3, y, y + 1.6); if (Math.hypot(q.x - p.x, q.z - p.z) < 0.2) fila.push([k, l]); } }
  return false;
}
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
    if (c.r && (c.r < 0.6 || c.baixo)) return; const X0 = c.r ? c.x - c.r : c.x0, X1 = c.r ? c.x + c.r : c.x1, Z0 = c.r ? c.z - c.r : c.z0, Z1 = c.r ? c.z + c.r : c.z1; let a = 0, b = 1;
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
