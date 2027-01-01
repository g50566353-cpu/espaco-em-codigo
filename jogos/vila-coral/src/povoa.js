// O que existe na ilha: quadras, construções, mobiliário de rua, fazenda, reserva, praia e mata. Preenche estaticos e colisores do mapa.
import { semente, limitar } from 'jogo/base.js';
import { POSTE } from 'jogo/pecas.js';
import { AUTO, LAR, QUARTEL, TOTEM, BASE, CERQUINHA, SETAS, MASTRO } from 'jogo/predios.js';
import { PLANTAS, PAS } from 'jogo/rural.js';
import { povoaMar } from 'jogo/recifes.js';
import { U, SOLO, GUIA, LADO, MEIA, MEIO, UTIL, VAGA, XS, ZS, LAGO, PISTA, PONTE, PIERES, HELIPONTO, NOS, estaticos, solido, rua, dentro, naCidade, terreno, alturaChao, noLago, mirante, patio, bioma, BIOMAS, LAGOS, fundura, linhas, estacoes, arestaDe, ACOST, PASSEIO, SAIDAS, ESQUINAS, ILHOTAS } from 'jogo/mapa.js';

const r = semente(2027), CHAO = SOLO + GUIA;
export const lugares = {};               // nome: { x, z, a, y } — porta ou ponto de encontro
export const pegadas = [];               // retângulos ocupados: {x0,x1,z0,z1,n}
export const cercados = [], bancos = [], estrelas = [], postes = [], hortas = [];
/** Canteiros de terra e caminhos de chão batido da área rural (retângulos), moinhos com pás e placas da fazenda. */
export const canteiros = [], caminhos = [], moinhos = [], tabuletas = [];
/** Fios entre dois postes e placas de entrada dos biomas. */
export const fios = [], letreiros = [];
const E = { predio: 1.4 }, VERT = 0.25;

/** Casa de praia: entre o piso e o último degrau há um vão de meio metro, onde a pessoa caía e não saía mais. Esta caixa o fecha por baixo. */
const VAOS = { 35: [-2.9, 0, 8.5, 2.9, 2.8, 10.3] };
/** Põe um modelo no mundo. a em radianos; e é a escala. solida: 'caixas' usa as peças do modelo, número vira um tronco redondo, null atravessa. */
export function poe(modelo, n, x, z, a = 0, e = 1, { solida = 'caixas', y = alturaChao(x, z), pegada = false, baixo = false } = {}) {
  const m = modelo(n), s = { n, x, y, z, a, e }; estaticos.push(s); const k = U * e, S = Math.sin(a), C = Math.cos(a);
  if (typeof solida === 'number') solido({ x, z, r: solida, y0: y - 1, y1: y + (m.mn[1] + m.tam[1]) * k, n, baixo });
  else if (solida) for (const c of VAOS[n] ? [...m.col, VAOS[n]] : m.col) {
    const lx = (c[3] - c[0]) * k, ly = (c[4] - c[1]) * k, lz = (c[5] - c[2]) * k, y0 = y + c[1] * k, y1 = y + c[4] * k; if (y1 - y < 0.3 || (y0 - y > 2.4 && lx * lz < 5) || Math.max(lx, lz) < 0.09) continue;
    let X0 = 1e9, X1 = -1e9, Z0 = 1e9, Z1 = -1e9; for (const [px, pz] of [[c[0], c[2]], [c[3], c[2]], [c[0], c[5]], [c[3], c[5]]]) { const wx = x + (px * C + pz * S) * k, wz = z + (-px * S + pz * C) * k; X0 = Math.min(X0, wx); X1 = Math.max(X1, wx); Z0 = Math.min(Z0, wz); Z1 = Math.max(Z1, wz); }
    solido({ x0: X0, x1: X1, z0: Z0, z1: Z1, y0, y1, n });
  }
  if (pegada) { const q = medida(m, a, e); pegadas.push({ x0: x + q.x0, x1: x + q.x1, z0: z + q.z0, z1: z + q.z1, n: m.nome }); }
  return s;
}
export function medida(m, a, e) { const k = U * e, S = Math.sin(a), C = Math.cos(a), o = { x0: 1e9, x1: -1e9, z0: 1e9, z1: -1e9 }; for (const px of [m.mn[0], m.mn[0] + m.tam[0]]) for (const pz of [m.mn[2], m.mn[2] + m.tam[2]]) { const x = (px * C + pz * S) * k, z = (-px * S + pz * C) * k; o.x0 = Math.min(o.x0, x); o.x1 = Math.max(o.x1, x); o.z0 = Math.min(o.z0, z); o.z1 = Math.max(o.z1, z); } return o; }
const cabe = (x, z, f = 1) => !pegadas.some((p) => x > p.x0 - f && x < p.x1 + f && z > p.z0 - f && z < p.z1 + f);

// Quadras: o que dá frente para cada rua. n = norte, s = sul, o = oeste, l = leste. meio é o miolo.
const QUADRAS = [
  [{ s: [32, 34, 32], n: [34, 32], meio: 'quintal' }, { s: [40], n: [33, 37], meio: 'parquinho' }, { s: [41], n: [38, 34], meio: 'jardim' }, { s: [47, 46], n: [52, 32], meio: 'patio' }, { s: [32, 37, 34], n: [33, 34], meio: 'quintal' }],
  [{ s: [37, 33, 32], n: [32, 34, 32], meio: 'quintal' }, { s: [38, 42, 42], n: [39, 38], meio: 'jardim' }, 'praca', { s: [42, 44, 42], n: [39, 38], meio: 'jardim' }, { s: [36, 34], n: [36, 33], meio: 'piscina' }],
  [{ s: [38, 34, 32], n: [33, 32, 37], meio: 'parquinho' }, { s: [43, 42], n: [44, 38], meio: 'patio' }, { s: [39, 39], n: [38, 42, 38], meio: 'jardim' }, { s: [42, 38, 42], n: [43, 42], meio: 'patio' }, { s: [33, 37, 33], n: [37, 32, 34], meio: 'quintal' }],
  [{ s: [35, 35, 35], n: [34, 33, 32], meio: 'quintal' }, { s: [45, 44], n: [37, 42, 37], meio: 'piscina' }, { s: [44, 42, 44], n: [38, 42, 38], meio: 'jardim' }, { s: [44, 45], n: [37, 42, 37], meio: 'piscina' }, { s: [35, 35, 35], n: [32, 33, 34], meio: 'quintal' }],
];
const NOMES = { 40: 'escola', 41: 'hospital', 43: 'mercado', 46: 'oficina', 47: 'posto', 45: 'hotel', 44: 'restaurante', 42: 'loja' };

function quadras(M) {
  for (let j = 0; j < 4; j++) for (let i = 0; i < 5; i++) {
    const q = QUADRAS[j][i], cx = XS[i] + LADO / 2, cz = ZS[j] + LADO / 2, util = UTIL; if (q === 'praca') { praca(M, cx, cz); continue; }
    for (const [lado, a] of [['s', 0], ['n', Math.PI]]) {
      const l = q[lado], w = l.map((n) => M(n).tam[0] * U * E.predio), folga = (util * 2 - w.reduce((x, y) => x + y, 0)) / l.length; if (folga < 0.3) throw new Error(`quadra ${i},${j} ${lado} apertada: ${folga.toFixed(1)}`);
      let x = -util; l.forEach((n, k) => {
        x += folga / 2 + w[k] / 2; const m = M(n), frente = (m.mn[2] + m.tam[2]) * U * E.predio, s = lado === 's' ? 1 : -1, px = cx + x * s, pz = cz + s * (util - frente - 0.7); poe(M, n, px, pz, a, E.predio, { y: CHAO + 0.02, pegada: true });
        const nome = NOMES[n], p = { x: px, z: cz + s * (util - 0.2), a, n }; if (nome) { const c = lugares[nome] ? `${nome}${Object.keys(lugares).filter((z) => z.startsWith(nome)).length + 1}` : nome; lugares[c] = p; } else (lugares.casas ||= []).push(p);
        // Entre uma casa e outra, um arbusto ou uma cerca viva.
        if (k && folga > 1.6) { const ax = cx + (x - w[k] / 2 - folga / 2) * s; poe(M, r.um([72, 72, 71, 69]), ax, cz + s * (util - 3), r() * 6, Math.min(1.3, folga / 1.3), { solida: null }); }
        x += w[k] / 2 + folga / 2;
      });
    }
    miolo(M, q.meio, cx, cz, util);
  }
}
/** Faixa livre entre os fundos das casas de cima e de baixo. */
function miolo(M, tipo, cx, cz, util) {
  const dentroQ = pegadas.filter((p) => Math.abs((p.x0 + p.x1) / 2 - cx) < util && Math.abs((p.z0 + p.z1) / 2 - cz) < util), z0 = Math.max(cz - util, ...dentroQ.filter((p) => p.z1 < cz + 4 && p.z0 < cz - 5).map((p) => p.z1)), z1 = Math.min(cz + util, ...dentroQ.filter((p) => p.z0 > cz - 4 && p.z1 > cz + 5).map((p) => p.z0)), mz = (z0 + z1) / 2, alt = z1 - z0;
  const obj = (n, dx, dz, a, e, op) => { const q = medida(M(n), a, e), x = cx + dx, z = mz + dz; if (z + q.z0 < z0 + 0.3 || z + q.z1 > z1 - 0.3) return null; return poe(M, n, x, z, a, e, { y: CHAO + 0.02, pegada: true, ...op }); };
  if (tipo === 'piscina') { obj(175, -7.5, 0, 0, 0.9, { solida: 0.12 }); obj(175, 7.5, 0, 0, 0.9, { solida: 0.12 }); if (!obj(54, 0, 0, 0, 1.15, { y: CHAO + 0.08 })) obj(54, 0, 0, 0, 0.8, { y: CHAO + 0.08 }); for (const s of [-1, 1]) obj(176, s * 7.5, 1.9, s > 0 ? -0.5 : 0.5, 1, { solida: null, pegada: false }); }
  if (tipo === 'parquinho') { obj(55, 0, 0, 0, Math.min(1.1, (alt - 1) / 4.6)); obj(169, -7, 0, Math.PI / 2, 0.85); obj(169, 7, 0, -Math.PI / 2, 0.85); }
  if (tipo === 'patio') { for (const [n, dx] of [[148, -9.6], [148, -7], [170, 0], [146, 9], [148, 4.5]]) obj(n, dx, r.entre(-0.8, 0.8), r() * 0.4, n === 148 ? 1.6 : 1); }
  if (tipo === 'jardim') { obj(71, 0, 0, 0, 1.5, { solida: null }); obj(169, -4.5, 0, 0, 0.85); obj(169, 4.5, 0, 0, 0.85); }
  for (let k = 0; k < 14; k++) { const x = cx + r.entre(-util + 2, util - 2), z = r.entre(z0 + 1.4, z1 - 1.4); if (alt < 4 || !cabe(x, z, 1.8) || estaticos.some((s) => Math.hypot(s.x - x, s.z - z) < 3.4)) continue; poe(M, 59, x, z, r() * 6, r.entre(1.5, 2), { solida: 0.25, y: CHAO }); }
}
function praca(M, cx, cz) {
  lugares.praca = { x: cx, z: cz + 6, a: 0 };
  for (let k = 0; k < 8; k++) { const a = (k / 8) * Math.PI * 2 + Math.PI / 8; poe(M, 59, cx + Math.sin(a) * 15.5, cz + Math.cos(a) * 15.5, r() * 6, 2.2, { solida: 0.32, y: CHAO }); }
  for (let k = 0; k < 4; k++) { const a = (k / 4) * Math.PI * 2 + Math.PI / 4, x = cx + Math.sin(a) * 9.5, z = cz + Math.cos(a) * 9.5; poe(M, 169, x, z, a + Math.PI, 0.85, { solida: 0.7, y: CHAO }); bancos.push({ x, z, a: a + Math.PI }); poe(M, 71, cx + Math.sin(a) * 13, cz + Math.cos(a) * 13, r() * 6, 1.4, { solida: null, y: CHAO }); }
  poe(M, 174, cx - 14.5, cz, Math.PI / 2, 1.1, { y: CHAO, pegada: true }); poe(M, 174, cx + 14.5, cz, -Math.PI / 2, 1.1, { y: CHAO, pegada: true }); poe(M, 79, cx, cz, 0, 2.4, { solida: null, y: CHAO + 3.3 }); lugares.quiosque = { x: cx - 11.5, z: cz, a: Math.PI / 2 };
}

function mobiliario(M) {
  // Postes, árvores e objetos na calçada, logo atrás das vagas; os semáforos ficam nas esquinas.
  const meio = MEIA + 0.75, atras = MEIA + VAGA + 0.55, livreRua = (x, z) => rua(x, z)?.d > MEIA + 0.3; let k = 0;
  // Um poste de luz no meio de cada lado de quarteirão; nos outros lugares, árvores, lixeira, hidrante e banco em rodízio.
  const calcada = (x, z, a, t) => { if (!livreRua(x, z)) return; if (t === 28) { poe(M, 164, x, z, a, 1.05, { solida: 0.16, y: CHAO }); postes.push({ x: x + Math.sin(a) * 1.7, z: z + Math.cos(a) * 1.7, y: CHAO + 5.2, chao: CHAO }); return; } const v = k++ % 5; if (v === 1) poe(M, 170, x, z, a, 0.8, { solida: 0.55, y: CHAO }); else if (v === 3) poe(M, 179, x, z, a, 0.8, { solida: 0.3, y: CHAO }); else if (v === 4) poe(M, 169, x, z, a + Math.PI, 0.7, { solida: 0.8, y: CHAO }); else poe(M, 59, x, z, r() * 6, r.entre(1.3, 1.6), { solida: 0.24, y: CHAO }); };
  for (const x of XS) for (let j = 0; j < 4; j++) for (const s of [1, -1]) for (const t of [13, 28, 43]) { if ((x === XS[0] && s < 0) || (x === XS.at(-1) && s > 0)) continue; calcada(x + s * atras, ZS[j] + t + s, s > 0 ? -Math.PI / 2 : Math.PI / 2, t); }
  for (const z of ZS) for (let i = 0; i < 5; i++) for (const s of [1, -1]) for (const t of [13, 28, 43]) { if ((z === ZS[0] && s < 0) || (z === ZS.at(-1) && s > 0)) continue; calcada(XS[i] + t - s * 1.4, z + s * atras, s > 0 ? Math.PI : 0, t); }
  for (const x of XS) for (const z of ZS) { if (x === XS[0] || x === XS.at(-1) || z === ZS[0] || z === ZS.at(-1)) continue; poe(M, 163, x + meio, z + meio, 0, 1, { solida: 0.14, y: CHAO }); poe(M, 163, x - meio, z - meio, Math.PI, 1, { solida: 0.14, y: CHAO }); }
  // Pontos de ônibus do lado de fora do meio-fio, com a frente para a rua.
  const PT = [[-56, ZS[4], 0], [56, ZS[4], 0], [XS[5], 170, Math.PI / 2], [XS[0], 114, -Math.PI / 2], [-56, ZS[0], Math.PI]]; lugares.pontos = [];
  for (const [x, z, a] of PT) { const fx = Math.sin(a), fz = Math.cos(a), px = x + fx * (MEIA + 4.6), pz = z + fz * (MEIA + 4.6); poe(M, 173, px, pz, a + Math.PI, 1.05, { pegada: true, y: Math.max(alturaChao(px, pz), SOLO) }); lugares.pontos.push({ x: x + fx * 2.3, z: z + fz * 2.3, a: a + Math.PI / 2, px: x + fx * (MEIA + 1.6), pz: z + fz * (MEIA + 1.6) }); }
  for (const [x, z, a, n] of [[-147.5, 92.5, 0, 166], [147.5, 135, 0, 167], [147.5, 36.4, -1.5, 168], [290, 35.6, 1.57, 167], [376, 36.6, -1.57, 168], [-147.5, 36.4, 1.5, 167], [34.8, 22, 3.14, 167], [44, -118, 2.4, 167], [-288, 7, 1.2, 166]]) poe(M, n, x, z, a, 0.95, { solida: 0.12 });
}

/** Carros à mostra na Auto Coral: { n, tipo, x, y, z, a, venda }. Quem desenha e vende é o comércio. */
export const expostos = [];
/** Postes de setas: { x, z, y }. */
export const guias = [];
/** Avenida norte: imobiliária, concessionária e corpo de bombeiros, cada um no fim de uma rua, para ser visto de longe. */
function avenida(M) {
  const y = CHAO + 0.02, chao = { y }, ocupa = (x0, x1, z0, z1, n) => pegadas.push({ x0, x1, z0, z1, n });
  // Auto Coral.
  poe(M, AUTO, -28, -8, 0, 1, chao); ocupa(-46.6, -9.4, -15.3, 22.8, 'concessionaria'); lugares.autocoral = { x: -28, z: -0.7, a: 0, n: AUTO };
  const base = (x, z, e = 1) => { poe(M, BASE, x, z, 0, e, { ...chao, solida: null }); solido({ x, z, r: 2.95 * e, y0: y - 1, y1: y + 0.28 * e, n: BASE }); return y + 0.28 * e; };
  for (const [tipo, n, x, z, a, e] of [['esportivo', 81, -41.6, 16.4, 0.55, 1], ['moto', 86, -35.2, 16.4, 0.55, 1], ['caminhonete', 82, -20.8, 16.4, -0.55, 1], ['viatura', 89, -14.4, 16.4, -0.55, 1], ['van', 85, -41.6, 8.6, 0.55, 1], ['helicoptero', 92, -15.4, 7.6, -0.4, 1.3]]) expostos.push({ n, tipo, x, z, a, y: base(x, z, e), venda: true });
  expostos.push({ n: 80, x: -38.4, z: -5.4, a: 0.35, y: y + 0.24 }, { n: 81, x: -17.6, z: -5.4, a: -0.35, y: y + 0.24, cor: [0.03, 0.2, 0.62] });
  poe(M, TOTEM, -45, 21.2, 0, 1, chao); expostos.push({ n: 82, x: -45, z: 21.2, a: 0, y: y + 7.13, cor: [0.82, 0.05, 0.06], alto: true }); for (const x of [-32.4, -23.6]) poe(M, 71, x, 12, 0, 1.3, { ...chao, solida: null });
  // Lar Coral, com miniaturas das casas no jardim.
  poe(M, LAR, -84, -7, 0, 1, chao); ocupa(-104.5, -62.5, -14, 22.8, 'imobiliaria'); lugares.larcoral = { x: -84, z: -0.9, a: 0, n: LAR };
  for (const [n, x] of [[32, -99], [35, -92.6], [33, -75.4], [36, -67.6]]) poe(M, n, x, 12, 0, 0.5, { y: SOLO });
  for (const x of [-102.9, -99.9, -96.9, -93.9, -90.9, -77.1, -74.1, -71.1, -68.1, -65.1]) poe(M, CERQUINHA, x, 21.4, 0, 1, { y: SOLO });
  for (const [n, x, z, e] of [[71, -89.6, 4, 1.3], [71, -78.4, 4, 1.3], [59, -102, -2, 2], [59, -65.6, -3, 2], [72, -97, 1.4, 1.2], [72, -71, 1.4, 1.2], [70, -88.9, 9, 1], [70, -79.1, 9, 1], [70, -88.9, 16, 1], [70, -79.1, 16, 1]]) poe(M, n, x, z, r() * 6, e, { y: SOLO, solida: n === 59 ? 0.28 : null });
  // Corpo de bombeiros: as garagens dão para a avenida.
  poe(M, QUARTEL, 84, -4, 0, 1, chao); ocupa(63.6, 104.4, -17.4, 22.8, 'bombeiros'); lugares.bombeiros = { x: 92.9, z: -0.4, a: 0 }; poe(M, MASTRO, 100.6, 14, 0, 1, chao); poe(M, 179, 67, 12, 0, 1, { ...chao, solida: 0.35 }); for (const [x, z] of [[69.4, 5.4], [69.4, 7.6], [98.6, 6], [98.6, 9]]) poe(M, 178, x, z, 0, 1, { ...chao, solida: null });
  // Placas de setas na praça, no caminho de quem acabou de chegar.
  for (const [x, z, h] of [[11.6, 126.6, CHAO], [-33.6, 91.6, CHAO]]) { poe(M, SETAS, x, z, 0, 1, { y: h, solida: 0.2 }); guias.push({ x, z, y: h }); }
}
function praiaEPorto(M) {
  let k = 0; for (let x = -196; x <= 176; x += 11.5) { k++; let z = 262; while (dentro(x, z) > 15 && z < 420) z += 1; const px = x + r.entre(-2, 2), pz = z - r.entre(0, 3); if (Math.abs(px - 228) < 22) continue; if (k % 3 === 0) poe(M, 177, px, pz, Math.PI + r.entre(-0.4, 0.4) + Math.PI, 1, { solida: 0.35 }); else if (k % 3 === 1) { poe(M, 175, px, pz, r() * 6, 1, { solida: 0.12 }); poe(M, 176, px + 1.5, pz + 0.6, r.entre(-0.3, 0.3), 1, { solida: null }); }
    if (k % 2) poe(M, r.um([61, 62]), px + 5, pz - r.entre(6, 11), r() * 6, r.entre(1.7, 2.3), { solida: 0.3 }); }
  for (const [x, z] of [[-60, 268], [30, 268], [110, 267]]) { poe(M, 174, x, z + 2, 0, 1.15, { pegada: true }); (lugares.barracas ||= []).push({ x, z: z + 5.2, a: 0 }); }
  poe(M, 53, 194, 241.5, Math.PI / 2, 1.25, { pegada: true }); lugares.porto = { x: 219, z: 263.8, a: 0 }; for (const [x, z] of [[213, 269], [214.6, 269.2], [213.7, 271], [204, 245]]) poe(M, 148, x, z, r(), 2);
  poe(M, 50, 250, 262, 0.4, 1.3, { pegada: true }); lugares.salvavidas = { x: 243, z: 268, a: -0.5 };
}
function fazenda(M) {
  lugares.fazenda = { x: -222, z: 22, a: 2.4 }; poe(M, 53, -232, 40, Math.PI, 1.5, { pegada: true }); poe(M, 34, -262, 36, Math.PI * 0.5, 1.4, { pegada: true }); poe(M, 52, -200, 42, Math.PI, 1.3, { pegada: true });
  // Pasto cercado, com porteira aberta para a estrada; os bichos ficam dentro.
  const cerca = (x0, z0, x1, z1, abre) => { cercados.push({ x0, z0, x1, z1 }); const w = 15.8 * U, nx = Math.round((x1 - x0) / w), nz = Math.round((z1 - z0) / w); for (let i = 0; i < nx; i++) { const x = x0 + ((i + 0.5) * (x1 - x0)) / nx; for (const z of [z0, z1]) if (!(abre && Math.hypot(x - abre[0], z - abre[1]) < 3.4)) ripa(x, z, 0, (x1 - x0) / nx / w); } for (let i = 0; i < nz; i++) { const z = z0 + ((i + 0.5) * (z1 - z0)) / nz; for (const x of [x0, x1]) if (!(abre && Math.hypot(x - abre[0], z - abre[1]) < 3.4)) ripa(x, z, Math.PI / 2, (z1 - z0) / nz / w); } };
  const ripa = (x, z, a, e) => { const y = terreno(x, z), l = (15.8 * U * e) / 2, C = Math.abs(Math.cos(a)) > 0.5; estaticos.push({ n: 172, x, y: y - 0.05, z, a, e }); solido({ x0: x - (C ? l : 0.1), x1: x + (C ? l : 0.1), z0: z - (C ? 0.1 : l), z1: z + (C ? 0.1 : l), y0: y - 1, y1: y + 1.15, n: 172 }); };
  const S = SOLO, chao = { y: S }, planta = (x0, x1, z0, z1, tipo, passo, nome) => { hortas.push({ x0, x1, z0, z1 }); canteiros.push({ x0, x1, z0, z1 }); const n = Math.floor((x1 - x0) / 4), m = Math.floor((z1 - z0 - 1) / passo) + 1, dx = (x1 - x0 - n * 4) / 2; for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) poe(M, PLANTAS[Array.isArray(tipo) ? tipo[j % tipo.length] : tipo], x0 + dx + 2 + i * 4, z0 + (z1 - z0 - (m - 1) * passo) / 2 + j * passo, (i + j) % 2 ? Math.PI : 0, 1, { solida: null, y: alturaChao(x0 + dx + 2 + i * 4, z0 + j * passo) + 0.06 }); if (nome) tabuletas.push({ x: x0 + 1.2, z: z1 + 0.7, nome }); };
  // A horta da missão continua no lugar: plantas baixas, por onde o trator passa.
  hortas.push({ x0: -212, x1: -166, z0: 48, z1: 82 }); for (let j = 0; j < 12; j++) for (let i = 0; i < 11; i++) { const x = -209 + i * 4, z = 50.4 + j * 2.7; poe(M, PLANTAS[['cenoura', 'repolho', 'alface'][j % 3]], x, z, 0, 1, { solida: null, y: terreno(x, z) + 0.02 }); }

  // Pastos ao norte da estrada: vacas de um lado, ovelhas do outro.
  cerca(-290, -66, -204, -12, [-246, -12]); cerca(-198, -58, -164, -6, [-181, -6]);
  // Chiqueiro e galinheiro, atrás da casa.
  cerca(-268, 60, -222, 84, [-222, 72]);
  // Haras: picadeiro grande ao lado do caminho, loja e baias logo abaixo.
  cerca(-290, 118, -232, 157, [-232, 137]); { const m = M(52); poe(M, 52, -240, 168.4, 0, 1.4, { pegada: true, y: S }); lugares.haras = { x: -240, z: 168.4 + (m.mn[2] + m.tam[2]) * U * 1.4 + 0.5, a: 0, n: 52 }; } poe(M, 53, -268, 167.6, 0, 1.15, { pegada: true, y: S });
  // Bichos pequenos: coelhos e patos.
  cerca(-266, 218, -232, 236, [-232, 227]);

  // Lavouras, duas fileiras de talhões a leste do caminho.
  planta(-217, -190, 118, 143, 'milho', 1.7, 'Milho'); planta(-186, -159, 118, 143, 'girassol', 1.8, 'Girassol'); planta(-217, -190, 147, 171, 'trigo', 1.5, 'Trigo'); planta(-186, -159, 147, 171, 'tomate', 1.8, 'Tomate');
  planta(-217, -190, 185, 207, 'abobora', 2.1, 'Abóbora'); planta(-217, -190, 212, 236, 'cana', 1.8, 'Cana'); planta(-186, -159, 212, 236, 'morango', 1.5, 'Morango');
  // Estufa com alface e morango; o corredor do meio fica livre.
  poe(M, 358, -172.5, 196, 0, 1, { pegada: true, y: S }); hortas.push({ x0: -177, x1: -168, z0: 187, z1: 205 }); for (const dx of [-2.9, -1.6, 1.6, 2.9]) for (let k = 0; k < 4; k++) poe(M, PLANTAS[Math.abs(dx) < 2 ? 'alface' : 'morango'], -172.5 + dx, 189.6 + k * 4.2, Math.PI / 2, 1, { solida: null, y: S + 0.02 });
  // Pomar: laranjeiras e macieiras em linha.
  hortas.push({ x0: -284, x1: -232, z0: 187, z1: 213 }); for (let i = 0; i < 9; i++) for (let j = 0; j < 5; j++) poe(M, i < 5 ? 348 : 349, -281 + i * 5.8, 189.4 + j * 5.4, (i * 7 + j * 3) % 6, 1.1, { solida: 0.2, y: S });
  tabuletas.push({ x: -232.5, z: 187.4, nome: 'Pomar' }, { x: -178.4, z: 206, nome: 'Estufa' });

  // Caminhos de terra batida que ligam tudo, do asfalto até o fim da lavoura.
  caminhos.push({ x0: -226.6, x1: -221.4, z0: 113.4, z1: 176 }, { x0: -290, x1: -159, z0: 176, z1: 181.4 }, { x0: -226.6, x1: -221.4, z0: 181.4, z1: 238 });
  poe(M, 359, -224, 117, Math.PI, 1, { pegada: true, y: S }); lugares.campo = { x: -224, z: 121, a: 0 }; for (const z of [30, 86]) { poe(M, 360, -157, z, Math.PI / 2, 1, { y: S }); }

  // Benfeitorias em volta da casa e objetos espalhados.
  poe(M, 352, -250.5, 45, 0, 1, { pegada: true }); poe(M, 353, -281, 48, 2.6, 1.15, { solida: 2.6, pegada: true }); poe(M, 353, -224, 245, Math.PI, 1.2, { solida: 2.8, pegada: true }); for (const [x, z, a, e, y] of [[-281, 48, 2.6, 1.15, alturaChao(-281, 48)], [-224, 245, Math.PI, 1.2, alturaChao(-224, 245)]]) moinhos.push({ x: x + Math.sin(a) * PAS[2] * e, z: z + Math.cos(a) * PAS[2] * e, y: y + PAS[1] * e, a, e });
  poe(M, 355, -190, 41, 0, 1, { pegada: true }); poe(M, 362, -178, 38.6, Math.PI, 1, { pegada: true }); lugares.barracaDaRoca = { x: -178, z: 36, a: Math.PI }; poe(M, 363, -173, 38, 0.3, 1); poe(M, 357, -263, 65, 0, 1.15, { pegada: true });
  for (const [x, z, a] of [[-203.5, 130, 0.3], [-172.5, 159, -0.4], [-203.5, 224, 0.5], [-189, 57, 0]]) poe(M, 351, x, z, a, 1.15, { solida: 0.25 });
  for (const [x, z, a] of [[-250, -60, 0], [-272, -20, 0], [-181, -52, 0], [-240, 80, 0], [-262, 122, 0], [-250, 232, 0]]) poe(M, 356, x, z, a, 1); for (const [x, z] of [[-226, -58], [-262, -58], [-190, -20], [-280, 124], [-246, 152], [-240, 222]]) poe(M, 364, x, z, 0.2, 1);
  for (const [x, z, a] of [[-229.6, 160, 0.2], [-187.8, 183.4, 1.4]]) poe(M, 361, x, z, a, 1); for (const [x, z, a] of [[-216, 38, 0.3], [-214.6, 40.4, 1.2], [-243, 28, 0], [-196, 30, 0.8], [-256, 174, 0.2], [-254.4, 172.6, 1.1], [-249, 184.6, 0], [-219.4, 182.6, 0.5], [-160.4, 145, 0.9], [-230, 116.6, 0.2]]) poe(M, 318, x, z, a, 1, { solida: 0.75 });
}
function morroEAeroporto(M) {
  const g = NOS[mirante]; lugares.mirante = { x: g.x - 4, z: g.z, a: Math.PI }; poe(M, 51, -52, -262, 0, 1.6, { solida: 1.6 }); poe(M, 50, -40, -246, 0.6, 1.5, { solida: 1.7, pegada: true });
  // As montanhas nevadas ficam na coroa do morro, fincadas no terreno.
  for (const [x, z, e] of [[-30, -200, 5.4], [-62, -190, 3.4], [6, -188, 3]]) { const y = Math.min(...[0, 1, 2, 3, 4, 5].map((k) => terreno(x + Math.sin(k) * 3.6 * e, z + Math.cos(k) * 3.4 * e))) - 1.2; poe(M, 63, x, z, r() * 0.8, e, { solida: 3.5 * e, y }); pegadas.push({ x0: x - 4 * e, x1: x + 4 * e, z0: z - 4 * e, z1: z + 4 * e, n: 'montanha' }); }
  poe(M, 67, LAGO.x + 4, LAGO.z - 33, 0, 4.4, { solida: 'caixas', y: LAGO.y - 0.35, pegada: true }); lugares.lago = { x: LAGO.x + 20, z: LAGO.z + 40, a: Math.PI };
  const p = NOS[patio]; lugares.aeroporto = { x: 520, z: 10, a: 0 }; poe(M, 53, 536, -26, 0, 1.8, { pegada: true }); poe(M, 39, 506, -14, Math.PI / 2, 1.3, { pegada: true }); poe(M, 51, 524, -46, 0, 1.4, { solida: 1.6, pegada: true }); pegadas.push({ x0: HELIPONTO.x - 9, x1: HELIPONTO.x + 9, z0: HELIPONTO.z - 9, z1: HELIPONTO.z + 9, n: 'heliponto' }, { x0: PISTA.x - 14, x1: PISTA.x + 14, z0: PISTA.z0 - 20, z1: PISTA.z1 + 20, n: 'pista' }, { x0: 532, x1: 551, z0: -14, z1: 12, n: 'pátio' }); void p;
  poe(M, 48, (PONTE.x0 + PONTE.x1) / 2, PONTE.z, 0, 1, { solida: null }); estaticos.pop();   // o vão da ponte é montado no cenário, sob medida
}
function mata(M) {
  // Cada região diz o que nasce nela e com que densidade; estrada, água, construção e pista ficam livres.
  const REG = [{ x0: -330, x1: -120, z0: -270, z1: -30, n: 300, l: [60, 60, 60, 59, 72, 73, 69] }, { x0: -60, x1: 200, z0: -300, z1: -40, n: 330, l: [60, 60, 59, 59, 72, 73, 70] }, { x0: 150, x1: 380, z0: -240, z1: 180, n: 190, l: [59, 59, 72, 73, 62, 70, 71] }, { x0: -380, x1: -150, z0: -60, z1: 260, n: 170, l: [59, 59, 72, 70, 71, 73] }, { x0: -150, x1: 150, z0: -70, z1: 18, n: 110, l: [59, 59, 72, 71, 70, 60] }, { x0: 150, x1: 330, z0: 60, z1: 250, n: 110, l: [62, 61, 59, 72, 71] }, { x0: 446, x1: 660, z0: -100, z1: 165, n: 90, l: [61, 62, 72, 73, 72] }, { x0: -200, x1: 200, z0: 262, z1: 330, n: 40, l: [61, 62, 69] }];
  const usados = new Map(), ch = (x, z) => `${Math.floor(x / 6)},${Math.floor(z / 6)}`, vizinho = (x, z, d) => { for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (const o of usados.get(ch(x + a * 6, z + b * 6)) || []) if (Math.hypot(o[0] - x, o[1] - z) < d + o[2]) return true; return false; };
  for (const s of estaticos) { const k = ch(s.x, s.z); (usados.get(k) || usados.set(k, []).get(k)).push([s.x, s.z, 1.5]); }
  const ESC = { 59: [1.8, 2.7, 0.3, 1.8], 60: [1.9, 3, 0.3, 1.6], 61: [1.7, 2.4, 0.3, 2], 62: [1.7, 2.4, 0.3, 2], 72: [1, 1.7, null, 1], 73: [0.8, 2.1, 'pedra', 1.4], 69: [0.9, 1.4, null, 0.8], 70: [0.8, 1.2, null, 0.4], 71: [1, 1.5, null, 1] };
  for (const g of REG) for (let k = 0; k < g.n; k++) {
    const x = r.entre(g.x0, g.x1), z = r.entre(g.z0, g.z1), n = r.um(g.l), [e0, e1, s, raio] = ESC[n], q = rua(x, z), i = dentro(x, z); if (i < (n === 61 || n === 62 ? 13 : 32) || (q && q.d < 11) || naCidade(x, z, 8) || noLago(x, z) || bioma(x, z)?.w > 0.35 || !cabe(x, z, 2.5) || hortas.some((h) => x > h.x0 - 3 && x < h.x1 + 3 && z > h.z0 - 3 && z < h.z1 + 3) || caminhos.some((h) => x > h.x0 - 3 && x < h.x1 + 3 && z > h.z0 - 3 && z < h.z1 + 6)) continue;
    const c = cercados.find((c) => x > c.x0 - 2 && x < c.x1 + 2 && z > c.z0 - 2 && z < c.z1 + 2); if (c && (!c.reserva || r() < 0.65 || x < c.x0 + 5 || x > c.x1 - 5 || z < c.z0 + 5 || z > c.z1 - 5)) continue; if (vizinho(x, z, raio)) continue;
    const decl = Math.max(Math.abs(terreno(x + 2, z) - terreno(x - 2, z)), Math.abs(terreno(x, z + 2) - terreno(x, z - 2))) / 4; if (decl > 0.75) continue; const e = r.entre(e0, e1), y = Math.min(terreno(x, z), terreno(x + 0.5, z), terreno(x - 0.5, z), terreno(x, z + 0.5), terreno(x, z - 0.5)) - 0.03;
    poe(M, n, x, z, r() * 6.28, e, { y, solida: s === 'pedra' ? 0.62 * e : s }); const kk = ch(x, z); (usados.get(kk) || usados.set(kk, []).get(kk)).push([x, z, raio]);
  }
}

/* ---------- estradas e biomas ---------- */
/** Postes de madeira com luz ao longo de todas as estradas e em volta da cidade, ligados por fios. */
function rede(M) {
  const livre = (x, z) => !estaticos.some((s) => Math.abs(s.x - x) < 2.2 && Math.abs(s.z - z) < 2.2 && s.n !== 172) && cabe(x, z, 0.6);
  const finca = (x, z, a, y, incl, ant, vao) => { poe(M, 300, x, z, a, 1, { solida: 0.2, y }); const S = Math.sin(a), C = Math.cos(a), [, ly, lz] = POSTE.lampada; postes.push({ x: x + S * lz, z: z + C * lz, y: y + ly, chao: y - GUIA + 0.1, a, incl }); const p = { x, z, y, a }; if (ant && Math.hypot(ant.x - x, ant.z - z) < vao) for (const s of [-1, 1]) { const f = (q) => [q.x + Math.cos(q.a) * POSTE.braco * s, q.y + POSTE.fio, q.z - Math.sin(q.a) * POSTE.braco * s]; fios.push([f(ant), f(p)]); } return p; };
  const VAO = 33; for (const l of linhas()) {
    const E = estacoes(l), t = E.at(-1).s - E[0].s; if (t < 26) continue; const n = Math.max(1, Math.round((t - 12) / VAO)), lado = 1, d = lado * (PASSEIO - 0.5); let ant = null;
    for (let k = 0; k <= n; k++) {
      let alvo = E[0].s + 7 + (k / n) * (t - 14), feito = null; for (const dt of [0, 2.5, -2.5, 5, -5]) { const s = alvo + dt, i = Math.max(0, E.findIndex((e, j) => j + 1 < E.length && E[j + 1].s >= s)), a = E[i], b = E[i + 1], f = limitar((s - a.s) / (b.s - a.s), 0, 1); if (!a.e.calc || a.e.cais || a.e.vao) continue; const q = (o, w) => o.p[w] + (w === 'x' ? o.n[0] : o.n[1]) * o.f * d, x = q(a, 'x') + (q(b, 'x') - q(a, 'x')) * f, z = q(a, 'z') + (q(b, 'z') - q(a, 'z')) * f, y = a.p.y + (b.p.y - a.p.y) * f; if (!livre(x, z)) continue; feito = finca(x, z, Math.atan2(-a.n[0] * lado, -a.n[1] * lado), y + GUIA, (b.p.y - a.p.y) / (b.s - a.s), ant, VAO * 1.5); break; } ant = feito || ant;
    }
  }
  // Volta da cidade: dois postes por quarteirão na calçada de fora, saltando pontos de ônibus e saídas.
  const o = MEIA + 2.1, X0 = XS[0] - o, X1 = XS.at(-1) + o, Z0 = ZS[0] - o, Z1 = ZS.at(-1) + o;
  const corre = (fixo, l, eixo, a) => { let ant = null; for (let i = 0; i + 1 < l.length; i++) for (const t of [14, 42]) { const c = l[i] + t, x = eixo === 'x' ? c : fixo, z = eixo === 'x' ? fixo : c; if (SAIDAS.some((q) => Math.hypot(q.x - x, q.z - z) < 11) || !livre(x, z)) { continue; } ant = finca(x, z, a, CHAO, 0, ant, 62); } };
  corre(Z0, XS, 'x', 0); corre(Z1, XS, 'x', Math.PI); corre(X0, ZS, 'z', Math.PI / 2); corre(X1, ZS, 'z', -Math.PI / 2);
}
/** Placa de trânsito em cada braço dos entroncamentos de fora da cidade e placa de boas-vindas onde a estrada entra num bioma. */
function sinais(M) {
  const vistos = new Set(); for (const q of ESQUINAS) if (!q.cidade) for (const b of [q.a, q.b]) { const k = q.no + ',' + b.k; if (vistos.has(k)) continue; vistos.add(k); const n = NOS[q.no], t = b.corte + 5, x = n.x + b.u[0] * t + b.u[1] * (MEIA + 0.7), z = n.z + b.u[1] * t - b.u[0] * (MEIA + 0.7); if (rua(x, z).d > MEIA + 0.4 && cabe(x, z, 0.5)) poe(M, vistos.size % 3 ? 166 : 167, x, z, Math.atan2(b.u[0], b.u[1]), 0.95, { solida: 0.12 }); }
  for (const l0 of linhas()) for (const l of [l0, [...l0].reverse()]) { let dentroDe = bioma(NOS[l[0]].x, NOS[l[0]].z)?.b.id; const ar = arestaDe(); for (let i = 1; i < l.length; i++) { const n = NOS[l[i]], b = bioma(n.x, n.z), id = b && b.w > 0.5 ? b.b.id : null; if (id === dentroDe) continue; dentroDe = id; if (!id) continue; const e = ar.get(l[i - 1] + ',' + l[i]), s = e.a === l[i - 1] ? 1 : -1, ux = e.ux * s, uz = e.uz * s, d = ACOST + 2.3, x = n.x - uz * d, z = n.z + ux * d; if (letreiros.some((q) => q.id === id && Math.hypot(q.x - x, q.z - z) < 40) || !cabe(x, z, 2)) continue; const a = Math.atan2(-ux, -uz); poe(M, 319, x, z, a, 1, { pegada: true, y: terreno(x, z) - 0.1 }); letreiros.push({ x, z, y: terreno(x, z) - 0.1, a, id, nome: b.b.nome }); } }
}
/** O que nasce em cada bioma: [modelo, peso, menor escala, maior escala, raio sólido, espaço em volta]. */
const FLORA = {
  savana: { n: 330, l: [[301, 10, 0.9, 1.5, 0.26, 7], [302, 2, 0.9, 1.25, 1.15, 13], [303, 22, 0.8, 1.5, null, 1.6], [309, 4, 0.8, 1.5, 0.6, 4], [73, 3, 0.8, 1.6, 'pedra', 4], [72, 3, 0.8, 1.2, null, 2]] },
  gelo: { n: 330, l: [[306, 14, 0.9, 1.7, 0.24, 4.5], [307, 9, 0.7, 2, 0.75, 4], [73, 3, 0.8, 1.7, 'pedra', 4], [317, 1, 0.9, 1.1, 0.5, 9]] },
  pinheiros: { n: 950, l: [[60, 22, 1.7, 3.1, 0.3, 3.2], [322, 9, 0.8, 1.5, null, 1], [69, 6, 0.9, 1.4, null, 1.2], [323, 2, 0.9, 1.2, 'caixas', 5], [73, 3, 0.8, 1.8, 'pedra', 2.5], [72, 4, 1, 1.5, null, 1.6]] },
  selva: { n: 1250, l: [[310, 9, 0.8, 1.25, 0.5, 5], [59, 6, 1.9, 2.8, 0.3, 3], [61, 5, 1.6, 2.3, 0.3, 3], [69, 14, 1, 2.1, null, 1.1], [72, 6, 1, 1.8, null, 1.5], [71, 4, 1, 1.5, null, 1.4], [323, 2, 0.9, 1.2, 'caixas', 5]] },
  bambu: { n: 950, l: [[304, 26, 0.8, 1.35, 0.6, 2.7], [69, 5, 0.8, 1.3, null, 1.2], [73, 3, 0.8, 1.5, 'pedra', 3], [70, 5, 0.8, 1.2, null, 0.8], [71, 3, 0.9, 1.4, null, 1.6]] },
  deserto: { n: 270, l: [[305, 14, 0.9, 1.5, 0.26, 5.5], [315, 6, 0.7, 1.9, 1, 5], [303, 14, 0.7, 1.2, null, 1.8], [309, 3, 0.7, 1.3, 0.6, 5]] },
  pantano: { n: 150, l: [[62, 5, 1.7, 2.4, 0.3, 4], [69, 8, 0.9, 1.6, null, 1.2], [312, 8, 0.9, 1.4, null, 1.2], [59, 3, 1.7, 2.3, 0.3, 4]] },
  campo: { n: 620, l: [[59, 10, 1.8, 2.7, 0.3, 4], [60, 5, 1.8, 2.7, 0.3, 4], [72, 5, 1, 1.7, null, 1.5], [70, 7, 0.8, 1.2, null, 0.6], [71, 3, 1, 1.5, null, 1.5], [73, 3, 0.8, 2, 'pedra', 2.5]] },
};
function biomas(M) {
  const g = semente(777), perto = new Map(), ch = (x, z) => Math.floor(x / 14) + ',' + Math.floor(z / 14), poeP = (x, z, d) => { const k = ch(x, z); (perto.get(k) || perto.set(k, []).get(k)).push([x, z, d]); }, colado = (x, z, d) => { for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) for (const o of perto.get(Math.floor(x / 14) + a + ',' + (Math.floor(z / 14) + b)) || []) if (Math.hypot(o[0] - x, o[1] - z) < Math.max(d, o[2])) return true; return false; };
  const alto = (n, x, z, a, e, op) => poe(M, n, x, z, a, e, op);
  // Marcos: um lugar para achar em cada bioma.
  const base = (x, z, r0) => Math.min(...[0, 1, 2, 3, 4, 5, 6, 7].map((k) => terreno(x + Math.sin(k * 0.785) * r0, z + Math.cos(k * 0.785) * r0)));
  alto(324, -372, -470, 0.35, 1, { y: base(-372, -470, 8) - 0.05, pegada: true }); lugares.templo = { x: -372, z: -459, a: 0 };
  alto(325, -612, -226, 0.9, 1, { pegada: true }); alto(325, -622, -150, 1.2, 1, { pegada: true }); lugares.bambuzal = { x: -628, z: -160, a: 1.2 };
  for (const [x, z, a] of [[-132, -846, 1.2], [-122, -860, 0.5], [-64, -852, -0.9]]) alto(308, x, z, a, 1, { y: base(x, z, 2.6) - 0.05, pegada: true }); lugares.iglus = { x: -112, z: -846, a: 0 };
  for (const [x, z, e] of [[-266, -806, 5.4], [-306, -786, 3.4], [122, -810, 3.8]]) { alto(63, x, z, g() * 0.8, e, { solida: 3.5 * e, y: base(x, z, 3.5 * e) - 1.2 }); pegadas.push({ x0: x - 4 * e, x1: x + 4 * e, z0: z - 4 * e, z1: z + 4 * e, n: 'montanha' }); }
  alto(50, 438, -384, 0.6, 1.4, { solida: 1.6, pegada: true }); lugares.savana = { x: 430, z: -384, a: -1.5 }; alto(50, -6, -528, 0.4, 1.4, { solida: 1.6, pegada: true }); lugares.pinheiral = { x: -13, z: -528, a: -1.5 };
  alto(32, 32, -452, -Math.PI / 2, 1.4, { pegada: true });
  for (const [x, z, e] of [[-600, 78, 5.5], [-532, 84, 4.2], [-622, -6, 3.4]]) alto(315, x, z, g() * 6, e, { solida: 1.1 * e, y: base(x, z, e) - 0.5, pegada: true });
  for (const s of estaticos) poeP(s.x, s.z, s.n === 172 ? 1.5 : 2.6);
  const planta = (id, l, x, z) => { let s = l.reduce((q, i) => q + i[1], 0) * g(), it = l[0]; for (const i of l) if ((s -= i[1]) <= 0) { it = i; break; } const [n, , e0, e1, sol, esp] = it, b = bioma(x, z); if (id === 'campo' ? b && b.w > 0.3 : !(b && b.b.id === id && b.w > 0.25)) return; const q = rua(x, z), i = dentro(x, z); if (i < 34 || (q && q.d < (n === 302 || n === 315 || n === 310 ? 14 : 11)) || naCidade(x, z, 9) || fundura(x, z) > 0 || (n !== 312 && noLago(x, z)) || !cabe(x, z, 2.5) || cercados.some((c) => x > c.x0 - 3 && x < c.x1 + 3 && z > c.z0 - 3 && z < c.z1 + 3)) return; if (colado(x, z, esp)) return; const t = (a, c) => terreno(x + a, z + c), decl = Math.max(Math.abs(t(2, 0) - t(-2, 0)), Math.abs(t(0, 2) - t(0, -2))) / 4; if (decl > 0.6) return; const e = e0 + (e1 - e0) * g(), y = Math.min(t(0, 0), t(0.6, 0), t(-0.6, 0), t(0, 0.6), t(0, -0.6)) - 0.04; alto(n, x, z, g() * 6.28, e, { y, solida: sol === 'pedra' ? 0.62 * e : typeof sol === 'number' ? sol * e : sol }); poeP(x, z, esp); };
  for (const b of BIOMAS) { const F = FLORA[b.id]; for (let k = 0; k < F.n; k++) { const a = g() * 6.283, r0 = Math.sqrt(g()) * 1.05; planta(b.id, F.l, b.x + Math.sin(a) * b.rx * r0, b.z + Math.cos(a) * b.rz * r0); } }
  for (let k = 0; k < FLORA.campo.n; k++) { const x = -800 + g() * 1360, z = -940 + g() * 1120; if (x > -390 && x < 390 && z > -345) continue; planta('campo', FLORA.campo.l, x, z); }
  // Água: vitórias-régias e taboas nos lagos, corais no recife.
  for (const [x, z] of [[289, 326], [347, 354], [397, 302], [244, 366], [262, 366], [214, 366], [196, 344], [196, 296]]) poe(M, 320, x, z, 0, 1, { solida: 0.6, y: 0 });
  for (const [L, n] of [[LAGOS[0], 14], [LAGOS[1], 0], [LAGOS[2], 12]]) for (let k = 0; k < n; k++) { const a = g() * 6.283, r0 = 0.35 + g() * 0.5, x = L.x + Math.sin(a) * L.rx * r0, z = L.z + Math.cos(a) * L.rz * r0; if (fundura(x, z) < 0.35 || estaticos.some((s) => s.n === 311 && Math.hypot(s.x - x, s.z - z) < 2.4)) continue; alto(311, x, z, g() * 6, 0.8 + g() * 0.6, { solida: null, y: L.y + 0.02 }); }
  for (let k = 0; k < 420; k++) { const x = 236 + g() * 110, z = 262 + g() * 84, f = fundura(x, z); if (f < 1 || f > 2.3 || colado(x, z, 2.2) || PIERES.some((p) => x > p.x0 - 4 && x < p.x1 + 8 && z > p.z0 - 4 && z < p.z1 + 6)) continue; alto(k % 2 ? 313 : 314, x, z, g() * 6, 0.9 + g() * 0.9, { solida: null, y: terreno(x, z) - 0.05 }); poeP(x, z, 2.2); }
}
/** Ilhotas de areia no mar: o modelo inteiro, com a base cortada escondida debaixo d'água. */
export { ILHOTAS };
function ilhotas(M) { for (const [x, z, e] of ILHOTAS) { const s = poe(M, 74, x, z, x, e, { solida: null, y: 0.12 }); solido({ x, z, r: 12.6 * U * e, y0: -8, y1: 0.12 + 0.5 * U * e, praia: true }); void s; } }

function estrelasPeloMapa() {
  const P = [[0, 114, 5.6], [-112, 86, 0], [112, 170, 0], [-56, 142, 0], [84, 58, 0], [-28, 226, 0], [228.5, 349, 0], [258, 349.5, 0], [-262, 2, 0], [-189, 65, 0], [-248, -40, 0], [LAGO.x, LAGO.z, 1.2], [-70, -56, 0], [-24, -258, 0], [96, -162, 0], [58, -112, 0], [-196, -232, 0], [-288, -84, 0], [-314, -10, 0], [136, -278, 0], [262, -146, 0], [235, -60, 0], [415, 30, 0], [566, 30, 0], [520, 84, 0], [566, 128, 0], [470, 90, 0], [-160, 300, 0], [60, 296, 0], [160, 290, 0], ...ILHOTAS.map(([x, z]) => [x + 5, z + 4, 0.9]), [-40, -306, 0], [312, 78, 0], [250, 130, 0], [30, -20, 0], [-250, 104, 0], [-340, 60, 0]];
  // As novas entram sempre no fim: o progresso salvo guarda a posição de cada estrela nesta lista.
  P.push([-372, -470, 3.5], [-612, -226, 0], [-622, -150, 0], [-112, -852, 0], [-60, -905, 0], [122, -770, 0], [-300, -740, 0], [326, -412, 0], [430, -384, 0], [398, -322, 0], [470, -470, 0], [-13, -528, 0], [60, -500, 0], [-134, -468, 0], [-40, -650, 0], [-436, -346, 0], [-560, -488, 0], [-592, -316, 0], [-590, 34, 0], [-600, 60, 0]);
  P.push([70, 496, 0], [54, 536, 0], [330, 580, 0], [356, 626, 0], [-270, 556, 0], [-292, 600, 0]);
  // No fundo do mar a altura é contada do chão, não da superfície.
  const F = []; for (const [x, z] of [[296, 400], [360, 432], [258, 476], [-32, 424], [-144, 476], [60, 657], [120, 712], [424, 696]]) F.push({ x, z, y: terreno(x, z) + 1.9 });
  for (const [x, z, y] of P) estrelas.push({ x, z, y: Math.max(alturaChao(x, z), 0) + 1.1 + y }); estrelas.push(...F);
}
export function povoa(M) { quadras(M); avenida(M); mobiliario(M); praiaEPorto(M); fazenda(M); morroEAeroporto(M); ilhotas(M); mata(M); sinais(M); rede(M); biomas(M); povoaMar(M, poe, { lugares }); estrelasPeloMapa(); }
