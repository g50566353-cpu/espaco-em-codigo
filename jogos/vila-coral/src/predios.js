// Construções próprias do jogo, em metros e com a frente para +z: a concessionária, a imobiliária e o corpo de bombeiros.
import { faz, caixa, cil, bola, anel, vara, ext, torno, giro } from 'jogo/pecas.js';

const BRANCO = 0xf6f8fb, AZUL = 0x1d4fb0, AZUL2 = 0x12357c, VIDRO = 0x2a5f8f, VIDRO2 = 0x8fd3ee, LARANJA = 0xffa21f, ACO = 0xc9d3dc, ESCURO = 0x2b3340;
/** Janela de vidro que acende à noite, com moldura. */
const janela = (x, y, z, w, h, g = {}) => [caixa(g.moldura || 0xffffff, x, y, z, w + 0.24, h + 0.24, 0.12), caixa(VIDRO2, x, y, z + 0.05, w, h, 0.08, { liso: 0.14, jan: 1 }), caixa(g.moldura || 0xffffff, x, y, z + 0.075, 0.08, h, 0.07, { fino: 1 })];

/** Auto Coral: 36 m de fachada. Entrada no meio, uma vitrine de cada lado e cobertura azul. O salão das vitrines é aberto de verdade: o carro fica lá dentro. */
export const AUTO = 330;
{
  const vit = (s) => [caixa(0xe9eef4, s * 10.4, 0.12, 2.6, 12.4, 0.24, 6.6), caixa(0xdfe7f0, s * 10.4, 2.9, -0.62, 12.4, 5.3, 0.1), ...[-6.1, -2.05, 2.05, 6.1].map((x) => caixa(0xffffff, s * 10.4 + x, 2.9, 5.78, 0.16, 5.4, 0.2)), caixa(0xffffff, s * 10.4, 0.34, 5.78, 12.4, 0.2, 0.24), caixa(0xffffff, s * 10.4, 4.3, 5.78, 12.4, 0.12, 0.16), ...[-3.6, 0, 3.6].map((x) => cil(0xfff4d6, s * 10.4 + x, 5.4, 2.6, 0.32, 0.32, 0.08, { brilha: 1, seg: 12 }))];
  faz(AUTO, 'concessionaria', 'predio', [
    caixa(BRANCO, 0, 2.8, -3.35, 34, 5.6, 5.3), ...[-1, 1].map((s) => caixa(BRANCO, s * 16.8, 2.8, 2.6, 0.4, 5.6, 6.6)), ...vit(-1), ...vit(1),
    // Corpo da entrada, mais alto, com a porta de vidro e o toldo.
    caixa(AZUL, 0, 3.6, 2.4, 8, 7.2, 7.2), caixa(AZUL2, 0, 0.3, 6.02, 8.1, 0.6, 0.12), caixa(ESCURO, 0, 1.72, 6.0, 4.1, 3.4, 0.16), ...[-1, 1].map((s) => caixa(VIDRO2, s * 0.93, 1.62, 6.08, 1.7, 3.0, 0.1, { liso: 0.12, jan: 1 })), ...[-1, 1].map((s) => caixa(ACO, s * 0.18, 1.5, 6.18, 0.06, 0.9, 0.08)), caixa(LARANJA, 0, 3.62, 6.9, 5.4, 0.22, 2.0), ...[-1, 1].map((s) => cil(ACO, s * 2.5, 0, 7.7, 0.09, 0.09, 3.52)),
    // Cobertura: laje branca, faixa azul e um fio laranja que acende.
    caixa(BRANCO, 0, 5.75, 0.4, 36, 0.3, 13.6), caixa(AZUL, 0, 6.2, 0.4, 36.4, 0.62, 14), caixa(LARANJA, 0, 6.6, 0.4, 36.4, 0.18, 14, { brilha: 1 }), caixa(0xd5dee8, 0, 6.74, 0.2, 35.6, 0.1, 13.2),
    // Letreiro do telhado: a placa em si é pintada à parte; aqui ficam a caixa e os pés.
    caixa(AZUL2, 0, 9.55, 3.2, 21, 3.7, 0.5), caixa(LARANJA, 0, 11.5, 3.2, 21.4, 0.22, 0.6, { brilha: 1 }), caixa(LARANJA, 0, 7.6, 3.2, 21.4, 0.22, 0.6, { brilha: 1 }), ...[-8, -2.7, 2.7, 8].map((x) => caixa(ACO, x, 7.2, 3.0, 0.3, 1.1, 0.3)), ...[-7, 0, 7].map((x) => vara(ACO, [x, 9.6, 2.9], [x, 6.8, -1.6], 0.1)),
    // Fundos e laterais: janelas altas e ar-condicionado.
    ...[-12, -6, 6, 12].flatMap((x) => [caixa(0xffffff, x, 3.6, -6.04, 3.2, 1.7, 0.1), caixa(VIDRO, x, 3.6, -6.1, 2.9, 1.4, 0.08, { liso: 0.15, jan: 1 })]), ...[-11, 11].flatMap((x) => [caixa(0xe3e9ef, x, 7.3, -3, 2.2, 1.1, 1.6), cil(ESCURO, x, 7.86, -3, 0.55, 0.55, 0.06, { seg: 14 })]),
  ], [[-17, 0, -6, 17, 5.6, -0.6], [-17, 0, -0.6, -16.6, 5.6, 5.9], [16.6, 0, -0.6, 17, 5.6, 5.9], [-16.6, 0, 5.66, -4, 5.6, 5.9], [4, 0, 5.66, 16.6, 5.6, 5.9], [-4, 0, -1.2, 4, 7.2, 6.08], [-18.2, 5.6, -6.6, 18.2, 6.8, 7.4], [-10.6, 7.5, 2.9, 10.6, 11.6, 3.5]]);
}
/** Poste alto na calçada, com um carro em cima. */
export const TOTEM = 333;
faz(TOTEM, 'totem-de-carros', 'rua', [caixa(0xb4bcc8, 0, 0.25, 0, 2.2, 0.5, 1.4), ...[-0.6, 0.6].map((x) => caixa(ACO, x, 3.6, 0, 0.26, 6.8, 0.3)), caixa(AZUL2, 0, 5.35, 0, 4.6, 2.5, 0.44), caixa(LARANJA, 0, 6.7, 0, 4.9, 0.18, 0.6, { brilha: 1 }), caixa(LARANJA, 0, 4.0, 0, 4.9, 0.18, 0.6, { brilha: 1 }), caixa(BRANCO, 0, 7.05, 0, 3, 0.16, 5.2)], [[-0.9, 0, -0.5, 0.9, 7, 0.5]]);
/** Base redonda dos carros expostos. */
export const BASE = 334;
faz(BASE, 'base-de-exposicao', 'rua', [cil(0xffffff, 0, 0, 0, 2.95, 2.95, 0.2, { seg: 32 }), cil(AZUL, 0, 0.2, 0, 2.8, 2.8, 0.08, { seg: 32 }), anel(LARANJA, 0, 0.2, 0, 2.93, 0.05, { rx: Math.PI / 2, seg: 32, brilha: 1 })]);

/** Lar Coral: uma casa gigante, com telhado de duas águas virado para a rua e uma chave dourada na empena. */
export const LAR = 331;
{
  const CREME = 0xfff0d2, TELHA = 0xd8452f, TELHA2 = 0xb93420, VERDE = 0x0f8f86, MAD = 0x8a5a34, OURO = 0xffc52e;
  const agua = (s) => ext(TELHA, [[0, 0], [0, 0.42], [s * 12.4, -5.68], [s * 12.4, -6.1]], 13.6, 0, 12.1, 0), telhas = (s) => Array.from({ length: 7 }, (_, i) => vara(TELHA2, [s * (1.1 + i * 1.62), 12.3 - (1.1 + i * 1.62) * 0.492 + 0.02, -6.7], [s * (1.1 + i * 1.62), 12.3 - (1.1 + i * 1.62) * 0.492 + 0.02, 6.7], 0.09));
  faz(LAR, 'imobiliaria', 'predio', [
    caixa(CREME, 0, 3, -0.4, 20, 6, 10.8), caixa(0xc9a06a, 0, 0.35, -0.4, 20.3, 0.7, 11.1), ext(CREME, [[-10.4, 0], [10.4, 0], [0, 5.55]], 10.6, 0, 6, -0.4), agua(1), agua(-1), ...telhas(1), ...telhas(-1), caixa(TELHA2, 0, 12.5, 0, 0.6, 0.36, 13.8),
    ...[-1, 1].map((s) => ({ ...caixa(0xffffff, s * 6.2, 9.25, 6.86, 13.95, 0.42, 0.16), rz: -s * 0.4571 })),
    // Chave dourada na empena.
    cil(VERDE, 0, 9.35, 5.0, 1.55, 1.55, 0.2, { rx: Math.PI / 2, seg: 32 }), anel(OURO, 0, 10.0, 5.22, 0.5, 0.15, { seg: 20 }), caixa(OURO, 0, 8.8, 5.22, 0.24, 1.7, 0.2), caixa(OURO, 0.32, 8.2, 5.22, 0.5, 0.2, 0.2), caixa(OURO, 0.27, 8.62, 5.22, 0.4, 0.2, 0.2),
    // Varanda, porta dupla e janelas com venezianas e floreiras.
    ...[-4.4, 4.4].map((x) => cil(0xffffff, x, 0, 7.6, 0.24, 0.2, 3.9)), caixa(TELHA, 0, 4.05, 6.4, 10.2, 0.34, 3.2), caixa(0xffffff, 0, 3.82, 7.95, 10.2, 0.2, 0.16), caixa(VERDE, 0, 1.6, 5.06, 3.3, 3.2, 0.18), ...[-1, 1].flatMap((s) => [caixa(0x0b6f68, s * 0.78, 1.5, 5.16, 1.4, 2.8, 0.08), caixa(VIDRO2, s * 0.78, 2.1, 5.21, 0.9, 1.1, 0.06, { liso: 0.14, jan: 1 }), bola(OURO, s * 0.2, 1.4, 5.26, 0.09)]),
    ...[-7, 7].flatMap((x) => [...janela(x, 2.7, 5.05, 2.5, 2.1), ...[-1, 1].map((s) => caixa(VERDE, x + s * 1.75, 2.7, 5.08, 0.7, 2.3, 0.1)), caixa(MAD, x, 1.35, 5.3, 2.8, 0.36, 0.5), ...[-1, -0.5, 0, 0.5, 1].map((k) => bola([0xff5f8f, 0xffd23c, 0xffffff][Math.abs(k * 2) % 3], x + k, 1.68, 5.34, 0.24, 0.2, 0.2))]),
    ...[-1, 1].flatMap((s) => [-3.2, 1.6].flatMap((z) => [caixa(0xffffff, s * 10.05, 2.9, z, 0.12, 2.2, 2.5), caixa(VIDRO2, s * 10.1, 2.9, z, 0.1, 1.9, 2.2, { liso: 0.14, jan: 1 })])), caixa(0xa8563a, 6.4, 10.6, -2.6, 1.3, 4, 1.3), caixa(0x7c3a26, 6.4, 12.65, -2.6, 1.6, 0.3, 1.6),
    ...[-6.4, 0, 6.4].flatMap((x) => [caixa(0xffffff, x, 3, -5.86, 2.7, 2.2, 0.12), caixa(VIDRO2, x, 3, -5.92, 2.4, 1.9, 0.1, { liso: 0.14, jan: 1 }), caixa(TELHA2, x, 4.3, -6.1, 3.1, 0.14, 0.7)]), cil(VERDE, 0, 9.35, -5.9, 1.1, 1.1, 0.14, { rx: Math.PI / 2, seg: 24 }),
    // Caixa do letreiro, acima da varanda.
    caixa(VERDE, 0, 5.85, 5.5, 13.4, 2.1, 0.4), caixa(OURO, 0, 6.98, 5.5, 13.7, 0.16, 0.5, { brilha: 1 }), caixa(OURO, 0, 4.72, 5.5, 13.7, 0.16, 0.5, { brilha: 1 }),
  ], [[-10.1, 0, -5.9, 10.1, 6, 5.1], [-4.65, 0, 7.36, -4.15, 3.9, 7.84], [4.15, 0, 7.36, 4.65, 3.9, 7.84], [-7, 6, -6.7, 7, 9.5, 6.7], [-3, 9.5, -6.7, 3, 12.5, 6.7]]);
}
/** Cerca branca baixa do jardim, com 3 m. */
export const CERQUINHA = 335;
faz(CERQUINHA, 'cerca-branca', 'rua', [caixa(0xffffff, 0, 0.62, 0, 3, 0.1, 0.05), caixa(0xffffff, 0, 0.3, 0, 3, 0.1, 0.05), ...Array.from({ length: 8 }, (_, i) => caixa(0xffffff, -1.31 + i * 0.375, 0.45, 0.04, 0.16, 0.9, 0.05)), ...Array.from({ length: 8 }, (_, i) => ({ ...caixa(0xffffff, -1.31 + i * 0.375, 0.9, 0.04, 0.113, 0.113, 0.05), rz: Math.PI / 4, fino: 1 }))], [[-1.5, 0, -0.08, 1.5, 1, 0.1]]);
/** Poste de setas: as tábuas são pintadas à parte, uma por destino. */
export const SETAS = 336;
faz(SETAS, 'poste-de-setas', 'rua', [cil(0x8a5a34, 0, 0, 0, 0.13, 0.1, 3.9, { seg: 10 }), cil(0x6d4526, 0, 0, 0, 0.24, 0.2, 0.3, { seg: 10 }), bola(0xffc52e, 0, 4.0, 0, 0.17)]);

/** Corpo de bombeiros: três garagens abertas onde o caminhão entra, sala de comando em cima e a torre da mangueira com o sino. */
export const QUARTEL = 332;
{
  const V = 0xd9271e, V2 = 0xa81a14, CR = 0xf7ead2, X = [-9.4, -3.6, 2.2], LARG = 4.9, z0 = -9, z1 = 6;   // centros das garagens
  const PAR = [-12.3, -6.5, -0.7, 5.1];
  faz(QUARTEL, 'corpo-de-bombeiros', 'predio', [
    // Paredes entre as garagens, fundo e laje. As portas ficam enroladas em cima.
    ...PAR.map((x) => caixa(V, x, 2.5, (z0 + z1) / 2, 0.8, 5, z1 - z0)), caixa(CR, -3.6, 2.5, z0 + 0.14, 17.4, 5, 0.52), caixa(V, -3.6, 5.35, (z0 + z1) / 2, 18.2, 0.9, z1 - z0 + 0.2), ...X.flatMap((x) => [caixa(0xffffff, x, 4.72, z1 - 0.25, LARG, 0.5, 0.5), caixa(0xe3e8ee, x, 4.4, z1 - 0.25, LARG - 0.1, 0.16, 0.4), ...[-1, 1].map((s) => caixa(0xffd23c, x + s * (LARG / 2 - 0.06), 2.2, z1 + 0.02, 0.12, 4.4, 0.08)), ...[-2.6, -6.4].map((z) => caixa(0xfff4d6, x, 4.86, z + 2, 1.6, 0.08, 0.3, { brilha: 1 }))]),
    ...PAR.slice(0, 4).map((x) => caixa(CR, x, 2.5, z1 + 0.06, 0.62, 5, 0.12)),
    // Armários de equipamento no fundo: capacetes, casacos e mangueiras enroladas.
    ...X.flatMap((x) => [caixa(0x59636f, x, 1.1, z0 + 0.7, 4, 2.2, 0.6), ...[-1.4, -0.47, 0.47, 1.4].flatMap((k, i) => [caixa(i % 2 ? 0xffc52e : 0xd9271e, x + k, 1.05, z0 + 1.02, 0.7, 1.1, 0.1), bola(i % 2 ? 0xd9271e : 0xffc52e, x + k, 1.95, z0 + 1.02, 0.24, 0.17, 0.26)]), anel(0xe8c98a, x - 1.3, 3.1, z0 + 0.5, 0.42, 0.12, { seg: 16 }), anel(0xe8c98a, x + 1.3, 3.1, z0 + 0.5, 0.42, 0.12, { seg: 16 })]),
    // Andar de cima, recuado, com janelas em fila.
    caixa(CR, -3.6, 7.3, -2, 17.4, 3, 12.4), caixa(V, -3.6, 8.98, -2, 18, 0.5, 13), caixa(V2, -3.6, 5.9, -2, 17.6, 0.24, 12.6), ...[-10.4, -7, -3.6, -0.2, 3.2].flatMap((x) => janela(x, 7.3, 4.22, 1.9, 1.5)), ...[-10.4, -3.6, 3.2].flatMap((x) => [caixa(0xffffff, x, 7.3, -8.24, 2.1, 1.7, 0.1), caixa(VIDRO, x, 7.3, -8.3, 1.9, 1.5, 0.08, { liso: 0.15, jan: 1 })]), ...[-11.6, -7.6, -3.6, 0.4, 4.4].map((x) => caixa(ACO, x, 9.8, 4.2, 0.08, 1.1, 0.08)), caixa(ACO, -3.6, 10.3, 4.2, 16.4, 0.08, 0.08),
    // Torre com relógio, sirene e sino, e a escada de marinheiro.
    caixa(V, 8.9, 6.5, -1, 6.4, 13, 7), caixa(CR, 8.9, 1.2, -1, 6.6, 2.4, 7.2), caixa(CR, 8.9, 11.4, -1, 6.7, 0.5, 7.3), caixa(V2, 8.9, 13.2, -1, 7, 0.5, 7.6), ...[[-2.7, 2.2], [2.7, 2.2], [-2.7, -4.2], [2.7, -4.2]].map(([a, b]) => caixa(CR, 8.9 + a, 14.7, b, 0.5, 2.8, 0.5)), ext(V2, [[-4, 0], [4, 0], [0, 2.4]], 8, 8.9, 16.1, -1), torno(0xe0a92e, [[0, 1.5], [0.35, 1.45], [0.6, 1.1], [0.72, 0.5], [1.0, 0.05], [0.96, 0]], 8.9, 13.9, -1, { liso: 0.35 }), bola(0x8a5a10, 8.9, 13.95, -1, 0.22),
    cil(0xffffff, 8.9, 9.7, 2.56, 1.25, 1.25, 0.16, { rx: Math.PI / 2, seg: 28 }), ...giro(12, (i, a) => caixa(ESCURO, 8.9 + Math.sin(a) * 1.0, 9.78 + Math.cos(a) * 1.0, 2.66, 0.1, 0.1, 0.05, { fino: 1 })), caixa(ESCURO, 8.9, 10.12, 2.68, 0.1, 0.8, 0.05), caixa(ESCURO, 9.15, 9.78, 2.68, 0.6, 0.1, 0.05), bola(0xff3b30, 5.9, 13.75, 2.3, 0.3, 0.34, 0.3, { brilha: 1 }), bola(0xff3b30, 11.9, 13.75, 2.3, 0.3, 0.34, 0.3, { brilha: 1 }),
    caixa(ESCURO, 8.9, 1.5, 2.54, 1.7, 3, 0.14), caixa(0x7c1a14, 8.9, 1.45, 2.62, 1.4, 2.7, 0.1), caixa(VIDRO2, 8.9, 2.1, 2.68, 0.8, 0.8, 0.06, { liso: 0.14, jan: 1 }), ...[5, 7.4].flatMap((y) => janela(8.9, y, 2.52, 1.3, 1.2)), ...[-0.3, 0.3].map((x) => caixa(ACO, 12.2, 6.6, -1 + x, 0.08, 13, 0.08)), ...Array.from({ length: 20 }, (_, i) => caixa(ACO, 12.2, 0.8 + i * 0.62, -1, 0.07, 0.07, 0.6, { fino: 1 })),
    // Caixa do letreiro.
    caixa(V2, -3.6, 5.45, z1 + 0.18, 15, 1.35, 0.26), caixa(0xffd23c, -3.6, 6.2, z1 + 0.18, 15.2, 0.12, 0.34, { brilha: 1 }), caixa(0xffd23c, -3.6, 4.72, z1 + 0.18, 15.2, 0.12, 0.34, { brilha: 1 }),
  ], [...PAR.map((x) => [x - 0.4, 0, z0, x + 0.4, 5, z1]), [-12.7, 0, z0, 5.5, 5, z0 + 1.05], [-12.7, 4.9, z0, 5.5, 9.2, 4.4], [-12.7, 4.6, 4.4, 5.5, 6.2, z1 + 0.3], [5.6, 0, -4.6, 12.3, 16, 2.6]]);
}
/** Mastro com bandeira. */
export const MASTRO = 337;
faz(MASTRO, 'mastro', 'rua', [cil(0xb4bcc8, 0, 0, 0, 0.5, 0.5, 0.3, { seg: 14 }), cil(0xe8edf2, 0, 0.3, 0, 0.09, 0.06, 9, { seg: 10 }), bola(0xffc52e, 0, 9.4, 0, 0.14), caixa(0x1f9d49, 1.15, 8.3, 0, 2.2, 1.5, 0.05), { ...caixa(0xffd23c, 1.15, 8.3, 0, 0.86, 0.86, 0.07), rz: Math.PI / 4 }, bola(0x2348a8, 1.15, 8.3, 0, 0.33, 0.33, 0.06)]);
