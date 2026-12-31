// O que existe no fundo do mar e nas ilhas, e onde fica. Só dados e lugares; quem desenha e anima é src/mar.js.
import { ILHAS, PIERES, dentro, fundura, terreno, LIM } from 'jogo/mapa.js';
import { MAR, NADAM } from 'jogo/marinhos.js';

const sorte = (s) => () => { s |= 0; s = (s + 0x6d2b79f5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
/** Lugares do mar para descobrir. O id fica no progresso salvo: não mude os que já existem. `fundo` só conta para quem mergulha. */
export const LOCAIS_MAR = [
  { id: 'recife', nome: 'Recife Coral', x: 300, z: 392, r: 26, fundo: true }, { id: 'naufragio', nome: 'Naufrágio do Porto', x: 262, z: 424, r: 15, fundo: true },
  { id: 'anemonas', nome: 'Jardim das Anêmonas', x: 352, z: 440, r: 28, fundo: true }, { id: 'polvo', nome: 'Pedras do Polvo', x: 246, z: 472, r: 26, fundo: true },
  { id: 'algas', nome: 'Floresta de Algas', x: -40, z: 430, r: 32, fundo: true }, { id: 'tartarugas', nome: 'Enseada das Tartarugas', x: -150, z: 470, r: 34, fundo: true },
  { id: 'cidade', nome: 'Cidade Submersa', x: 60, z: 650, r: 34, fundo: true }, { id: 'fenda', nome: 'Fenda Azul', x: 128, z: 704, r: 34, fundo: true },
  { id: 'vivas', nome: 'Vale das Águas-vivas', x: 430, z: 690, r: 40, fundo: true }, { id: 'arraias', nome: 'Campo das Arraias', x: 0, z: 590, r: 34, fundo: true },
  ...ILHAS.map((q) => ({ id: 'ilha-' + q.id, nome: q.nome, x: q.x, z: q.z, r: Math.min(q.rx, q.rz) * 0.95 })),
];
/** Baús com moedas. O número de cada um é a posição na lista e fica salvo: os novos entram sempre no fim. */
export const BAUS = [[262, 418.4, 0.35, 0.44], [306, 386, 1.2], [344, 452, 4.1], [238, 480, 2.2], [-46, 440, 0.6], [-160, 462, 5.2], [60, 642.5, 0], [84, 668, 2.6], [132, 706, 1.1], [438, 684, 3.3], [8, 596, 4.7], [330, 612, 0.4]].map(([x, z, a, mais = 0], id) => ({ id, x, z, a, mais }));
/** Onde a chave da missão da pérola espera. */
export const CHAVE = [290, 396];
/** Fontes de bolhas: quem encosta enche o fôlego. */
export const FONTES = [[284, 398], [272, 432], [330, 446], [232, 462], [-22, 440], [-136, 482], [40, 656], [78, 642], [118, 690], [146, 716], [414, 676], [452, 704], [-12, 580]];
/** Cardumes: [tipo, x, z, raio, quantos, altura acima do chão]. */
export const CARDUMES = [[1, 300, 390, 13, 26, 3], [3, 288, 380, 7, 16, 1.6], [0, 262, 424, 12, 34, 5], [2, 352, 440, 13, 26, 2.6], [3, 340, 450, 6, 16, 1.4], [0, 252, 470, 15, 34, 4], [1, 236, 356, 9, 18, 2.6], [1, -40, 430, 15, 26, 3.4], [2, -150, 470, 14, 24, 2.6], [0, 60, 650, 17, 34, 6], [2, 70, 640, 9, 20, 2.4], [0, 128, 700, 16, 34, 8], [1, 0, 590, 13, 22, 2.4], [2, 430, 690, 14, 22, 3], [3, 480, 480, 10, 18, 2], [1, -420, 460, 12, 22, 2.6]].map(([tipo, x, z, r, n, y]) => ({ tipo, x, z, r, n, y }));
/** Bichos grandes que nadam em volta de um ponto. prof = metros abaixo da superfície. */
export const NADADORES = [
  ...[0, 1, 2, 3].map((k) => ({ n: NADAM.golfinho, x: 285, z: 450, r: 78 + (k % 2) * 4, prof: 1.7, v: 7.5, fase: k * 0.07, e: 1.15, pula: 1 })), ...[0, 1].map((k) => ({ n: NADAM.golfinho, x: -90, z: 520, r: 74, prof: 1.7, v: 7, fase: 2 + k * 0.08, e: 1.1, pula: 1 })),
  { n: NADAM.baleiaPintada, x: 150, z: 690, r: 34, prof: 8, v: 2, fase: 0, e: 1.35 }, { n: NADAM.baleiaPintada, x: 495, z: 560, r: 40, prof: 5, v: 2.2, fase: 2, e: 1.1 },
  { n: NADAM.arraia, x: 0, z: 592, r: 17, prof: 4.4, v: 2.4, fase: 0, e: 1.2 }, { n: NADAM.arraia, x: 4, z: 586, r: 22, prof: 3.6, v: 2.2, fase: 3, e: 1.0 }, { n: NADAM.arraia, x: 276, z: 440, r: 26, prof: 7, v: 2.6, fase: 1, e: 1.25 }, { n: NADAM.arraia, x: 60, z: 652, r: 25, prof: 6, v: 2.4, fase: 4, e: 1.1 },
  { n: 207, x: 298, z: 394, r: 16, prof: 4, v: 1.4, fase: 0, e: 1.5 }, { n: 207, x: -150, z: 470, r: 12, prof: 3.4, v: 1.3, fase: 1, e: 1.5 }, { n: 207, x: -146, z: 474, r: 19, prof: 4.2, v: 1.4, fase: 3, e: 1.7 }, { n: 207, x: -156, z: 466, r: 8, prof: 4.6, v: 1.1, fase: 5, e: 1.2 }, { n: 207, x: 256, z: 380, r: 13, prof: 4, v: 1.4, fase: 2, e: 1.4 },
];
export const VIVAS = [[430, 690, 26, 12], [300, 420, 20, 4], [128, 700, 20, 5]].flatMap(([x, z, r, n], j) => { const g = sorte(50 + j); return Array.from({ length: n }, () => { const a = g() * 6.283, d = Math.sqrt(g()) * r; return { x: x + Math.sin(a) * d, z: z + Math.cos(a) * d, y: 3 + g() * 4.5, f: g() * 6, e: 0.8 + g() * 0.7 }; }); });
export const POLVOS = [[246, 472, 0.4], [262, 478, 2.4], [92, 646, 4]];
const RECIFES = [[300, 392, 27, 190], [352, 440, 30, 180], [250, 470, 32, 150], [170, 420, 26, 90], [-40, 430, 34, 170], [-150, 470, 34, 150], [0, 590, 32, 120], [60, 650, 38, 120], [128, 704, 34, 96], [430, 690, 40, 100], [480, 480, 34, 100], [-420, 460, 34, 90], [262, 424, 20, 56]];

/** Põe corais, naufrágio, ruínas e o que há nas três ilhas. poe é o mesmo das outras partes do mapa. */
export function povoaMar(M, poe, { lugares }) {
  const g = sorte(77), perto = [], livre = (x, z, r) => !perto.some((p) => Math.hypot(p[0] - x, p[1] - z) < p[2] + r), usa = (x, z, r) => perto.push([x, z, r]), base = (x, z, r) => Math.min(...[0, 1, 2, 3, 4, 5, 6, 7].map((k) => terreno(x + Math.sin(k * 0.785) * r, z + Math.cos(k * 0.785) * r)));
  for (const b of BAUS) usa(b.x, b.z, 1.9); for (const [x, z] of FONTES) { usa(x, z, 1.8); poe(M, MAR.bolhas, x, z, g() * 6, 1, { solida: 0.55, y: terreno(x, z) - 0.05 }); } for (const [x, z] of POLVOS) usa(x, z, 1.8); usa(...CHAVE, 1.8);
  // Naufrágio: a popa em pé, com o porão aberto, e a proa caída adiante.
  const yn = terreno(262, 424) - 0.45; poe(M, MAR.popa, 262, 421, 0, 1, { y: yn }); poe(M, MAR.proa, 263.4, 428.6, 0, 1, { y: yn - 0.35 }); usa(262, 421, 6.2); usa(263.4, 431, 6); poe(M, MAR.ancora, 269.5, 430, 0.6, 1, { y: terreno(269.5, 430) - 0.1 }); usa(269.5, 430, 1.6);
  for (const [x, z] of [[256, 430], [257.2, 431.4], [268, 416]]) { poe(M, MAR.anfora, x, z, g() * 6, 1, { solida: null, y: terreno(x, z) - 0.06 }); usa(x, z, 1); }
  // Cidade submersa: avenida de colunas, portal, golfinho de pedra e ânforas.
  const cx = 60, cz = 650, chao = (x, z) => terreno(x, z) - 0.06; poe(M, MAR.portal, cx, cz - 16, 0, 1, { y: base(cx, cz - 16, 3) - 0.05 }); usa(cx, cz - 16, 4.6); poe(M, MAR.golfinhoPedra, cx, cz, 0, 1.25, { y: chao(cx, cz) }); usa(cx, cz, 2.6);
  for (const s of [-1, 1]) for (let k = 0; k < 6; k++) { const x = cx + s * 7, z = cz - 11 + k * 5.4, q = (k * 7 + (s > 0 ? 3 : 0)) % 5 === 2; poe(M, q ? MAR.quebrada : MAR.coluna, x, z, q ? (s > 0 ? 0 : Math.PI) : 0, 1, { y: chao(x, z) }); usa(x, z, q ? 2.6 : 1.2); } for (const [x, z] of [[54, 640], [66, 655], [57, 664], [64.5, 668]]) { poe(M, MAR.anfora, x, z, g() * 6, 1, { solida: null, y: chao(x, z) }); usa(x, z, 1); }
  // Jardins: cada recife mistura as espécies do jeito dele; a altura nunca passa de 1,4 m abaixo da superfície.
  const cor = [[MAR.ramo, 1], [MAR.ramo2, 1], [MAR.cerebro, 0.9], [MAR.leque, 0.9], [MAR.tubo, 0.8], [MAR.mesa, 1.1], [MAR.anemona, 0.6], [MAR.estrela, 0.5], [MAR.capim, 0.4], [MAR.rocha, 1.9], [MAR.concha, 0.8], [MAR.alga, 0.6]], alt = { [MAR.alga]: 4.4, [MAR.rocha]: 2.2, [MAR.tubo]: 1.5, [MAR.leque]: 1.9 }, gosto = [[9, 9, 5, 7, 6, 6, 4, 3, 8, 3, 1, 0], [4, 4, 3, 3, 3, 3, 14, 4, 6, 3, 2, 0], [3, 3, 5, 2, 3, 2, 3, 4, 8, 9, 1, 2], [5, 5, 4, 3, 4, 3, 2, 2, 8, 3, 1, 2], [1, 1, 1, 1, 1, 1, 1, 2, 9, 3, 1, 22], [3, 3, 3, 2, 2, 5, 2, 4, 16, 3, 2, 1], [3, 3, 3, 3, 2, 4, 2, 6, 10, 2, 2, 0], [2, 2, 3, 2, 3, 2, 2, 3, 8, 3, 1, 4], [2, 2, 3, 5, 5, 2, 2, 2, 4, 6, 1, 3], [2, 2, 2, 4, 3, 2, 4, 3, 6, 3, 2, 3], [5, 5, 4, 4, 3, 4, 2, 3, 6, 3, 1, 1], [4, 4, 4, 3, 3, 4, 2, 3, 6, 3, 1, 2], [2, 3, 2, 2, 3, 1, 2, 3, 8, 1, 1, 3]];
  const SOLIDO = { [MAR.rocha]: 1.25, [MAR.ramo]: 0.42, [MAR.ramo2]: 0.36, [MAR.cerebro]: 0.7, [MAR.tubo]: 0.42, [MAR.mesa]: 0.5, [MAR.leque]: 0.5, [MAR.concha]: 0.5 };   // quem mergulha contorna, não atravessa
  RECIFES.forEach(([X, Z, R, n], j) => { const G = gosto[j], T = G.reduce((a, b) => a + b, 0); for (let k = 0, t = 0; k < n && t < n * 9; t++) { let s = g() * T, i = 0; while ((s -= G[i]) > 0 && i < G.length - 1) i++; const a = g() * 6.283, d = Math.sqrt(g()) * R, x = X + Math.sin(a) * d, z = Z + Math.cos(a) * d, [m, r] = cor[i], e = 0.8 + g() * 0.75, f = fundura(x, z); if (x > LIM.x1 - 6 || z > LIM.z1 - 6 || f < 2.4 || (alt[m] || 1.3) * e > f - 1.4 || !livre(x, z, r * e * 0.85)) continue; usa(x, z, r * e * 0.85); poe(M, m, x, z, g() * 6.283, e, { solida: !SOLIDO[m] ? null : m === MAR.rocha ? SOLIDO[m] * e : Math.min(0.58, SOLIDO[m] * e), y: (m === MAR.rocha || m === MAR.mesa ? base(x, z, 0.7) : terreno(x, z)) - 0.06 }); k++; } });

  // Escadas para sair da água, na borda dos píeres.
  for (const [x, z, a] of [[231, 334, 1.571], [231, 300, 1.571], [226, 322.8, -1.571], [226, 349.5, -1.571], [262, 350.8, 1.571], [246, 352, 0], [71.6, 462, 1.571], [331.6, 542, 1.571], [-268.4, 516, 1.571]]) poe(M, MAR.escada, x, z, a, 1, { solida: null, y: 0 });

  // Ilhas: farol, tesouro e coqueiros, cada uma com píer, palmeiras e um motivo para descer do barco.
  const palma = (x, z, e) => { if (dentro(x, z) < 6 || !livre(x, z, 1.6) || PIERES.some((p) => x > p.x0 - 2 && x < p.x1 + 2 && z > p.z0 - 2 && z < p.z1 + 4)) return; usa(x, z, 1.6); poe(M, g() < 0.5 ? 61 : 62, x, z, g() * 6, e, { solida: 0.3, y: terreno(x, z) - 0.05 }); }, [IF, IT, IC] = ILHAS;
  const casa = (n, x, z, a, nome) => { poe(M, n, x, z, a, 1, { pegada: true, y: base(x, z, 1.6) - 0.05 }); usa(x, z, n === MAR.farol ? 4.6 : 4.4); if (nome) lugares[nome] = { x: x + Math.sin(a) * 4.6, z: z + Math.cos(a) * 4.6, a }; };
  casa(MAR.farol, IF.x, IF.z + 4, Math.PI, 'farol'); casa(MAR.cabana, IF.x + 17, IF.z - 9, Math.PI, 'cabanaFarol'); casa(MAR.cabana, IC.x + 8, IC.z - 14, Math.PI, 'cabana1'); casa(MAR.cabana, IC.x - 16, IC.z - 8, Math.PI, 'cabana2'); casa(MAR.cabana, IT.x + 24, IT.z - 14, Math.PI, 'cabana3');
  for (const [x, z, a] of [[IC.x - 2, IC.z + 4, 0.4], [IC.x + 20, IC.z + 6, 1.1], [IF.x - 18, IF.z - 6, 0.8]]) { poe(M, MAR.rede, x, z, a, 1, { y: base(x, z, 1.7) }); usa(x, z, 2.6); } for (const [x, z, a] of [[IC.x + 6, IC.z - 32, 1.2], [IT.x + 12, IT.z - 36, 0.3], [IF.x + 12, IF.z - 29, 2]]) { poe(M, MAR.canoa, x, z, a, 1, { y: terreno(x, z) - 0.02 }); usa(x, z, 2.6); }
  poe(M, MAR.xis, IT.x, IT.z - 1.2, 0, 1, { solida: null, y: Math.max(...[0, 1, 2, 3].map((k) => terreno(IT.x + (k & 1 ? 1 : -1), IT.z - 1.2 + (k & 2 ? 1 : -1)))) }); usa(IT.x, IT.z - 1.2, 2.2); for (let k = 0; k < 7; k++) { const a = k * 0.9, x = IT.x + Math.sin(a) * (15 + (k % 3) * 9), z = IT.z + Math.cos(a) * (13 + (k % 3) * 8); if (dentro(x, z) > 5 && livre(x, z, 2)) { usa(x, z, 2); poe(M, 315, x, z, g() * 6, 1.3 + g() * 1.2, { solida: 1.4, y: base(x, z, 1.4) - 0.3 }); } }
  for (const [q, n] of [[IF, 16], [IT, 26], [IC, 44]]) for (let k = 0; k < n; k++) { const a = g() * 6.283, d = 0.35 + Math.sqrt(g()) * 0.55; palma(q.x + Math.sin(a) * q.rx * d, q.z + Math.cos(a) * q.rz * d, 1.7 + g() * 0.7); }
}
