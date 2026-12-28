// O que existe na ilha: quadras, construções, mobiliário de rua, fazenda, reserva, praia e mata. Preenche estaticos e colisores do mapa.
import { semente, limitar } from 'jogo/base.js';
import { U, SOLO, GUIA, LADO, MEIA, MEIO, UTIL, VAGA, XS, ZS, LAGO, PISTA, PONTE, PIERES, HELIPONTO, NOS, estaticos, solido, rua, dentro, naCidade, terreno, alturaChao, noLago, mirante, porto, patio } from 'jogo/mapa.js';

const r = semente(2027), CHAO = SOLO + GUIA;
export const lugares = {};               // nome: { x, z, a, y } — porta ou ponto de encontro
export const pegadas = [];               // retângulos ocupados: {x0,x1,z0,z1,n}
export const cercados = [], bancos = [], estrelas = [], postes = [], hortas = [];
const E = { predio: 1.4 }, VERT = 0.25;

/** Põe um modelo no mundo. a em radianos; e é a escala. solida: 'caixas' usa as peças do modelo, número vira um tronco redondo, null atravessa. */
export function poe(modelo, n, x, z, a = 0, e = 1, { solida = 'caixas', y = alturaChao(x, z), pegada = false } = {}) {
  const m = modelo(n), s = { n, x, y, z, a, e }; estaticos.push(s); const k = U * e, S = Math.sin(a), C = Math.cos(a);
  if (typeof solida === 'number') solido({ x, z, r: solida, y0: y - 1, y1: y + (m.mn[1] + m.tam[1]) * k, n });
  else if (solida) for (const c of m.col) {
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
  const calcada = (x, z, a) => { const v = k++ % 7; if (!livreRua(x, z)) return; if (v === 0 || v === 4) { poe(M, 164, x, z, a, 1.05, { solida: 0.16, y: CHAO }); postes.push({ x: x + Math.sin(a) * 1.7, z: z + Math.cos(a) * 1.7, y: CHAO + 5.2 }); } else if (v === 2) poe(M, 170, x, z, a, 0.8, { solida: 0.55, y: CHAO }); else if (v === 5) poe(M, 179, x, z, a, 0.8, { solida: 0.3, y: CHAO }); else if (v === 6) poe(M, 169, x, z, a + Math.PI, 0.7, { solida: 0.8, y: CHAO }); else poe(M, 59, x, z, r() * 6, r.entre(1.3, 1.6), { solida: 0.24, y: CHAO }); };
  for (const x of XS) for (let j = 0; j < 4; j++) for (const s of [1, -1]) for (const t of [13, 28, 43]) { if ((x === XS[0] && s < 0) || (x === XS.at(-1) && s > 0)) continue; calcada(x + s * atras, ZS[j] + t + s, s > 0 ? -Math.PI / 2 : Math.PI / 2); }
  for (const z of ZS) for (let i = 0; i < 5; i++) for (const s of [1, -1]) for (const t of [13, 28, 43]) { if ((z === ZS[0] && s < 0) || (z === ZS.at(-1) && s > 0)) continue; calcada(XS[i] + t - s * 1.4, z + s * atras, s > 0 ? Math.PI : 0); }
  for (const x of XS) for (const z of ZS) { if (x === XS[0] || x === XS.at(-1) || z === ZS[0] || z === ZS.at(-1)) continue; poe(M, 163, x + meio, z + meio, 0, 1, { solida: 0.14, y: CHAO }); poe(M, 163, x - meio, z - meio, Math.PI, 1, { solida: 0.14, y: CHAO }); }
  // Pontos de ônibus do lado de fora do meio-fio, com a frente para a rua.
  const PT = [[-56, ZS[4], 0], [56, ZS[4], 0], [XS[5], 170, Math.PI / 2], [XS[0], 114, -Math.PI / 2], [-56, ZS[0], Math.PI]]; lugares.pontos = [];
  for (const [x, z, a] of PT) { const fx = Math.sin(a), fz = Math.cos(a), px = x + fx * (MEIA + 4.6), pz = z + fz * (MEIA + 4.6); poe(M, 173, px, pz, a + Math.PI, 1.05, { pegada: true, y: Math.max(alturaChao(px, pz), SOLO) }); lugares.pontos.push({ x: x + fx * 2.3, z: z + fz * 2.3, a: a + Math.PI / 2, px: x + fx * (MEIA + 1.6), pz: z + fz * (MEIA + 1.6) }); }
  for (const [x, z, a, n] of [[-147.5, 92.5, 0, 166], [147.5, 135, 0, 167], [147.5, 34.7, -1.5, 168], [290, 36, 1.57, 167], [376, 36.6, -1.57, 168], [-147.5, 34.8, 1.5, 167], [34.8, 22, 3.14, 167], [44, -118, 2.4, 167], [-290, 14, 1.2, 166]]) poe(M, n, x, z, a, 0.95, { solida: 0.12 });
}

function praiaEPorto(M) {
  let k = 0; for (let x = -196; x <= 176; x += 11.5) { k++; let z = 262; while (dentro(x, z) > 15 && z < 420) z += 1; const px = x + r.entre(-2, 2), pz = z - r.entre(0, 3); if (Math.abs(px - 228) < 22) continue; if (k % 3 === 0) poe(M, 177, px, pz, Math.PI + r.entre(-0.4, 0.4) + Math.PI, 1, { solida: 0.35 }); else if (k % 3 === 1) { poe(M, 175, px, pz, r() * 6, 1, { solida: 0.12 }); poe(M, 176, px + 1.5, pz + 0.6, r.entre(-0.3, 0.3), 1, { solida: null }); }
    if (k % 2) poe(M, r.um([61, 62]), px + 5, pz - r.entre(6, 11), r() * 6, r.entre(1.7, 2.3), { solida: 0.3 }); }
  for (const [x, z] of [[-60, 268], [30, 268], [110, 267]]) { poe(M, 174, x, z + 2, 0, 1.15, { pegada: true }); (lugares.barracas ||= []).push({ x, z: z + 5.2, a: 0 }); }
  poe(M, 53, 194, 246, Math.PI / 2, 1.25, { pegada: true }); lugares.porto = { x: 219, z: 262, a: 0 }; for (const [x, z] of [[213, 266], [214.6, 266.2], [213.7, 268], [218, 249]]) poe(M, 148, x, z, r(), 2);
  poe(M, 50, 250, 262, 0.4, 1.3, { pegada: true }); lugares.salvavidas = { x: 243, z: 268, a: -0.5 };
}
function fazenda(M) {
  lugares.fazenda = { x: -222, z: 22, a: 2.4 }; poe(M, 53, -232, 40, Math.PI, 1.5, { pegada: true }); poe(M, 34, -262, 36, Math.PI * 0.5, 1.4, { pegada: true }); poe(M, 52, -200, 42, Math.PI, 1.3, { pegada: true });
  // Pasto cercado, com porteira aberta para a estrada; os bichos ficam dentro.
  const cerca = (x0, z0, x1, z1, abre) => { cercados.push({ x0, z0, x1, z1 }); const w = 15.8 * U, nx = Math.round((x1 - x0) / w), nz = Math.round((z1 - z0) / w); for (let i = 0; i < nx; i++) { const x = x0 + ((i + 0.5) * (x1 - x0)) / nx; for (const z of [z0, z1]) if (!(abre && Math.hypot(x - abre[0], z - abre[1]) < 3.4)) ripa(x, z, 0, (x1 - x0) / nx / w); } for (let i = 0; i < nz; i++) { const z = z0 + ((i + 0.5) * (z1 - z0)) / nz; for (const x of [x0, x1]) if (!(abre && Math.hypot(x - abre[0], z - abre[1]) < 3.4)) ripa(x, z, Math.PI / 2, (z1 - z0) / nz / w); } };
  const ripa = (x, z, a, e) => { const y = terreno(x, z), l = (15.8 * U * e) / 2, C = Math.abs(Math.cos(a)) > 0.5; estaticos.push({ n: 172, x, y: y - 0.05, z, a, e }); solido({ x0: x - (C ? l : 0.1), x1: x + (C ? l : 0.1), z0: z - (C ? 0.1 : l), z1: z + (C ? 0.1 : l), y0: y - 1, y1: y + 1.15, n: 172 }); };
  cerca(-290, -66, -204, -12, [-246, -12]); cerca(-268, 62, -222, 84, [-222, 74]);
  cerca(184, -128, 266, 2, [236, 2]); lugares.reserva = { x: 236, z: 7, a: 0 }; cercados[2].reserva = true;
  hortas.push({ x0: -212, x1: -166, z0: 48, z1: 82 }); for (let i = 0; i < 9; i++) for (let j = 0; j < 7; j++) poe(M, j % 2 ? 72 : 69, -209 + i * 5, 51 + j * 4.6, r() * 6, j % 2 ? 0.55 : 0.8, { solida: null });
  for (let i = 0; i < 4; i++) { const x = -176 - i * 33.1 * U * 1.3, z = 9; poe(M, 165, x, z, 0, 1.3, { solida: null }); solido({ x: x + 14 * U * 1.3, z, r: 0.2, y0: 0, y1: 9 }); }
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
    const x = r.entre(g.x0, g.x1), z = r.entre(g.z0, g.z1), n = r.um(g.l), [e0, e1, s, raio] = ESC[n], q = rua(x, z), i = dentro(x, z); if (i < (n === 61 || n === 62 ? 13 : 32) || (q && q.d < 9.5) || naCidade(x, z, 8) || noLago(x, z) || !cabe(x, z, 2.5) || hortas.some((h) => x > h.x0 - 3 && x < h.x1 + 3 && z > h.z0 - 3 && z < h.z1 + 3)) continue;
    const c = cercados.find((c) => x > c.x0 - 2 && x < c.x1 + 2 && z > c.z0 - 2 && z < c.z1 + 2); if (c && (!c.reserva || r() < 0.65 || x < c.x0 + 5 || x > c.x1 - 5 || z < c.z0 + 5 || z > c.z1 - 5)) continue; if (vizinho(x, z, raio)) continue;
    const decl = Math.max(Math.abs(terreno(x + 2, z) - terreno(x - 2, z)), Math.abs(terreno(x, z + 2) - terreno(x, z - 2))) / 4; if (decl > 0.75) continue; const e = r.entre(e0, e1), y = Math.min(terreno(x, z), terreno(x + 0.5, z), terreno(x - 0.5, z), terreno(x, z + 0.5), terreno(x, z - 0.5)) - 0.03;
    poe(M, n, x, z, r() * 6.28, e, { y, solida: s === 'pedra' ? 0.62 * e : s }); const kk = ch(x, z); (usados.get(kk) || usados.set(kk, []).get(kk)).push([x, z, raio]);
  }
}
/** Ilhotas de areia no mar: o modelo inteiro, com a base cortada escondida debaixo d'água. */
export const ILHOTAS = [[-300, 372, 1.9], [-420, -150, 1.6], [330, 330, 2.2], [120, -396, 1.7]];
function ilhotas(M) { for (const [x, z, e] of ILHOTAS) { const s = poe(M, 74, x, z, x, e, { solida: null, y: 0.12 }); solido({ x, z, r: 12.6 * U * e, y0: -8, y1: 0.12 + 0.5 * U * e, praia: true }); void s; } }

function estrelasPeloMapa() {
  const P = [[0, 114, 5.6], [-112, 86, 0], [112, 170, 0], [-56, 142, 0], [84, 58, 0], [-28, 226, 0], [228.5, 349, 0], [258, 349.5, 0], [-262, 2, 0], [-189, 65, 0], [-248, -40, 0], [LAGO.x, LAGO.z, 1.2], [-70, -56, 0], [-24, -258, 0], [96, -162, 0], [58, -112, 0], [-196, -232, 0], [-288, -84, 0], [-314, -10, 0], [136, -278, 0], [262, -146, 0], [235, -60, 0], [415, 30, 0], [566, 30, 0], [520, 84, 0], [566, 128, 0], [470, 90, 0], [-160, 300, 0], [60, 296, 0], [160, 290, 0], ...ILHOTAS.map(([x, z]) => [x + 5, z + 4, 0.9]), [-40, -306, 0], [312, 78, 0], [250, 130, 0], [30, -20, 0], [-250, 104, 0], [-340, 60, 0]];
  for (const [x, z, y] of P) estrelas.push({ x, z, y: Math.max(alturaChao(x, z), 0) + 1.1 + y });
}
export function povoa(M) { quadras(M); mobiliario(M); praiaEPorto(M); fazenda(M); morroEAeroporto(M); ilhotas(M); mata(M); estrelasPeloMapa(); }
