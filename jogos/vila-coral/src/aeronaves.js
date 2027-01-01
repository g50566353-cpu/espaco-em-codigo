// Avião de duas hélices e helicóptero, no lugar dos modelos 91 e 92 do pacote. Em metros, frente para +z e chão em y = 0.
// A asa do avião é alta e o rotor do helicóptero passa por cima da cabeça: quem anda em volta não atravessa nada.
import { EXTRAS, faz, caixa, cil, bola, anel, vara, torno, tubo, giro } from 'jogo/pecas.js';

const BRANCO = 0xfbfaf5, CINZA = 0xd3dae0, CORAL = 0xff5a4d, TURQ = 0x12a7a0, SOL = 0xffc93c, MARINHO = 0x16324f, PRETO = 0x23272f, ACO = 0xb4bfc9, VIDRO = 0x10283f, LUZ = 0xfff2c4, VERM = 0xff3b30, VERDE = 0x35e06a;
const s2 = [-1, 1], F1 = { fino: 1 }, F2 = { fino: 2 }, PI = Math.PI, V = { liso: 0.12 };
/** Recorte colado na fuselagem, dos dois lados: z0 a z1 no comprimento, a0 a a1 na altura (0 = meio do lado, 1,57 = topo). */
const lados = (c, est, z0, z1, a0, a1, g = {}) => s2.map((s) => tubo(c, est, { de: z0, ate: z1, t0: s > 0 ? a0 : PI - a1, t1: s > 0 ? a1 : PI - a0, seg: 4, n: 2, sobe: 0.012, ...g }));
const topo = (c, est, z0, z1, a, g = {}) => tubo(c, est, { de: z0, ate: z1, t0: PI / 2 - a, t1: PI / 2 + a, seg: 8, n: 3, sobe: 0.012, ...g });
const roda = (x, z, r, l, o) => [cil(PRETO, x, r - l / 2, z, r, r, l, { rz: PI / 2, seg: 16, o }), ...s2.map((s) => cil(CINZA, x + (s * l) / 2, r - 0.01, z, r * 0.52, r * 0.52, 0.02, { rz: PI / 2, seg: 10, o, fino: 2 }))];

/* ---------- avião ---------- */
export const AVIAO = 91;
// Fuselagem da cauda ao nariz: a barriga sobe atrás, para a cauda não bater na pista ao decolar.
const A = [[-4.42, 0, 2.06, 0.03, 0.04], [-4.1, 0, 2.02, 0.17, 0.2], [-3.1, 0, 1.84, 0.42, 0.5], [-2.0, 0, 1.6, 0.68, 0.74], [-0.9, 0, 1.5, 0.78, 0.8], [0.6, 0, 1.5, 0.78, 0.8], [2.0, 0, 1.5, 0.78, 0.8], [2.9, 0, 1.46, 0.72, 0.74], [3.6, 0, 1.38, 0.54, 0.56], [4.1, 0, 1.3, 0.31, 0.33], [4.32, 0, 1.27, 0.1, 0.11], [4.36, 0, 1.27, 0.01, 0.01]];
const MX = 2.25, MY = 2.44, MZ = 1.86, GX = 0.66;
{
  const asa = (s) => tubo(CINZA, [[0.0, -0.05, 2.5, 0.74, 0.13], [s * 1.6, -0.05, 2.52, 0.74, 0.13], [s * 3.2, -0.1, 2.57, 0.62, 0.1], [s * 4.5, -0.16, 2.61, 0.47, 0.07], [s * 4.8, -0.18, 2.62, 0.36, 0.045], [s * 4.87, -0.19, 2.62, 0.16, 0.01]], { e: 'x', seg: 18, fecha: 1, liso: 0.5 });
  const nac = [[-0.62, MX, MY + 0.02, 0.03, 0.04], [-0.35, MX, MY + 0.01, 0.13, 0.13], [0.3, MX, MY, 0.23, 0.25], [1.2, MX, MY - 0.01, 0.25, 0.28], [1.62, MX, MY, 0.21, 0.23], [1.76, MX, MY, 0.16, 0.17]], motor = (s, o) => {
    const est = nac.map((q) => [q[0], q[1] * s, ...q.slice(2)]), x = s * MX; return [tubo(BRANCO, est, { seg: 16, fecha: 1, liso: 0.4 }), tubo(CORAL, est, { de: 0.55, ate: 0.8, seg: 16, n: 2, sobe: 0.01, t0: -0.01, t1: PI * 2 + 0.01 }), bola(PRETO, x, MY - 0.17, 1.68, 0.1, 0.055, 0.05, F2), cil(ACO, x + s * 0.24, MY - 0.06, -0.02, 0.055, 0.07, 0.34, { rx: -PI / 2 + 0.15, seg: 8, fino: 2, liso: 0.35 }),
      // Cubo pontudo e quatro pás com a ponta amarela; tudo preso ao osso do motor.
      torno(CORAL, [[0.165, 0], [0.155, 0.08], [0.11, 0.2], [0.05, 0.28], [0.001, 0.31]], x, MY, 1.77, { rx: PI / 2, seg: 14, o }),
      ...giro(4, (i, a) => { const r = -a, c = Math.cos(a), n = Math.sin(a); return [{ ...caixa(PRETO, x + n * 0.34, MY + c * 0.34, MZ, 0.11, 0.46, 0.028), rz: r, o }, { ...caixa(SOL, x + n * 0.61, MY + c * 0.61, MZ, 0.1, 0.08, 0.03), rz: r, o }]; })];
  };
  const janelas = Array.from({ length: 9 }, (_, i) => -2.05 + i * 0.44).filter((z) => Math.abs(z - 1.47) > 0.05);
  faz(AVIAO, 'aviao-de-helices', 'veiculo', [
    tubo(BRANCO, A, { seg: 26, liso: 0.42 }),
    // Barriga clara, faixa dupla na altura das janelas e cauda coral.
    tubo(CINZA, A, { de: -3.9, ate: 3.9, t0: PI * 1.2, t1: PI * 1.8, seg: 10, n: 22, sobe: 0.006, liso: 0.5 }), ...lados(CORAL, A, -4.0, 3.5, -0.2, -0.02, { n: 20, sobe: 0.01 }), ...lados(TURQ, A, -4.0, 3.3, -0.3, -0.22, { n: 20, sobe: 0.01 }), tubo(CORAL, A, { de: -4.41, ate: -3.45, t0: -0.01, t1: PI * 2 + 0.01, seg: 22, n: 5, sobe: 0.014 }),
    ...janelas.flatMap((z) => [...lados(CINZA, A, z - 0.125, z + 0.125, 0.09, 0.53, { sobe: 0.014, fino: 1 }), ...lados(VIDRO, A, z - 0.095, z + 0.095, 0.13, 0.49, { sobe: 0.022, ...V })]),
    // Porta com maçaneta, dos dois lados, e porta de carga atrás.
    ...lados(ACO, A, 1.9, 2.42, -0.72, 0.66, { sobe: 0.016, seg: 8, fino: 2 }), ...lados(BRANCO, A, 1.94, 2.38, -0.68, 0.62, { sobe: 0.022, seg: 8, fino: 2 }), ...lados(VIDRO, A, 2.07, 2.25, 0.18, 0.46, { sobe: 0.03, ...V }), ...lados(PRETO, A, 2.28, 2.35, -0.1, -0.05, { sobe: 0.034, fino: 1 }),
    // Cabine: dois vidros na frente e um de cada lado, com a moldura escura por baixo.
    topo(MARINHO, A, 2.98, 3.62, 1.16, { seg: 14, n: 6, sobe: 0.012 }), ...s2.map((s) => tubo(VIDRO, A, { de: 3.13, ate: 3.55, t0: PI / 2 - s * 0.06, t1: PI / 2 - s * 0.58, seg: 5, n: 4, sobe: 0.024, ...V })), ...s2.map((s) => tubo(VIDRO, A, { de: 3.06, ate: 3.47, t0: PI / 2 - s * 0.66, t1: PI / 2 - s * 1.08, seg: 4, n: 4, sobe: 0.024, ...V })),
    // Asa alta sobre a carenagem, com flapes, ailerons e luzes de ponta.
    tubo(BRANCO, [[-1.25, 0, 2.2, 0.1, 0.06], [-0.8, 0, 2.3, 0.4, 0.22], [0, 0, 2.36, 0.52, 0.28], [0.7, 0, 2.32, 0.44, 0.24], [1.2, 0, 2.2, 0.12, 0.06]], { seg: 14, liso: 0.42, fecha: 1 }), ...s2.map(asa),
    ...s2.flatMap((s) => [{ ...caixa(ACO, s * 1.45, 2.53, -0.7, 1.15, 0.045, 0.2), fino: 2 }, { ...caixa(CORAL, s * 3.72, 2.6, -0.6, 1.25, 0.04, 0.17), ry: s * 0.06 }, bola(s > 0 ? VERM : VERDE, s * 4.86, 2.62, -0.05, 0.05, 0.045, 0.1, { brilha: 1, seg: 8 }), cil(ACO, s * 3.2, 2.575, -1.05, 0.012, 0.006, 0.32, { rx: PI / 2, seg: 5, fino: 1 })]), ...motor(-1, 4), ...motor(1, 5),
    // Leme alto com o estabilizador em cima.
    tubo(CORAL, [[1.98, -3.5, 0, 0.92, 0.1], [2.5, -3.72, 0, 0.66, 0.085], [3.2, -3.95, 0, 0.5, 0.07], [3.82, -4.08, 0, 0.42, 0.06], [3.95, -4.1, 0, 0.3, 0.03]], { e: 'y', seg: 14, fecha: 1 }), ...s2.map((s) => cil(SOL, s * 0.072, 3.05 - 0.012, -3.86, 0.24, 0.24, 0.024, { rz: PI / 2 + s * 0.02, seg: 18 })), ...giro(8, (i, a) => s2.map((s) => ({ ...caixa(SOL, s * 0.072, 3.05 + Math.cos(a) * 0.33, -3.86 + Math.sin(a) * 0.33, 0.022, 0.1, 0.045), rx: a, fino: 1 }))),
    tubo(CINZA, [[-1.72, -4.24, 3.9, 0.2, 0.01], [-1.66, -4.22, 3.9, 0.27, 0.035], [-0.8, -4.14, 3.9, 0.36, 0.055], [0, -4.08, 3.9, 0.42, 0.065], [0.8, -4.14, 3.9, 0.36, 0.055], [1.66, -4.22, 3.9, 0.27, 0.035], [1.72, -4.24, 3.9, 0.2, 0.01]], { e: 'x', seg: 12, fecha: 1, liso: 0.5 }), ...s2.map((s) => caixa(CORAL, s * 0.95, 3.9, -4.44, 1.2, 0.03, 0.1, F2)),
    // Trem de pouso: bequilha com duas rodas e duas pernas que saem das carenagens da barriga.
    ...roda(-0.11, 2.85, 0.22, 0.11, 1), ...roda(0.11, 2.85, 0.22, 0.11, 1), vara(ACO, [0, 0.22, 2.85], [0, 0.86, 2.78], 0.045, { seg: 8, liso: 0.35 }), vara(ACO, [0, 0.42, 2.83], [0, 0.82, 2.45], 0.022, F1), caixa(CINZA, 0.13, 0.74, 2.85, 0.05, 0.26, 0.42, F2), caixa(CINZA, -0.13, 0.74, 2.85, 0.05, 0.26, 0.42, F2),
    ...s2.flatMap((s) => [tubo(BRANCO, [[-1.5, s * 0.52, 0.98, 0.05, 0.05], [-1.1, s * 0.56, 0.93, 0.2, 0.2], [-0.45, s * 0.58, 0.9, 0.26, 0.25], [0.2, s * 0.56, 0.93, 0.19, 0.19], [0.6, s * 0.52, 0.98, 0.05, 0.05]], { seg: 12, liso: 0.45, fecha: 1 }), vara(ACO, [s * GX, 0.24, -0.45], [s * 0.6, 0.82, -0.45], 0.05, { seg: 8, liso: 0.35 }), ...roda(s * (GX + 0.1), -0.45, 0.24, 0.13, s < 0 ? 2 : 3)]),
    // Farol, antenas e luz da barriga.
    ...s2.map((s) => cil(LUZ, s * 0.18, 1.08, 4.04, 0.055, 0.055, 0.05, { rx: PI / 2, seg: 10, brilha: 1 })), cil(PRETO, 0, 2.22, 2.5, 0.05, 0.02, 0.24, { seg: 6, fino: 1 }), caixa(ACO, 0, 2.38, -1.9, 0.02, 0.2, 0.16, F1), bola(VERM, 0, 4.0, -4.1, 0.045, 0.05, 0.07, { brilha: 1, seg: 8 }), bola(VERM, 0, 0.69, 0.9, 0.07, 0.04, 0.07, { brilha: 1, seg: 8, fino: 2 }),
  ], [[-0.95, 0, -2.4, 0.95, 2.3, 4.3]], { ossos: [{ n: 'Raiz', p: -1, t: [0, 0, 0] }, { n: 'Eixo da frente', p: 0, t: [0, 0.22, 2.85] }, { n: 'Eixo E', p: 0, t: [-GX - 0.1, 0.24, -0.45] }, { n: 'Eixo D', p: 0, t: [GX + 0.1, 0.24, -0.45] }, { n: 'Motor E', p: 0, t: [-MX, MY, MZ] }, { n: 'Motor D', p: 0, t: [MX, MY, MZ] }] });
}

/* ---------- helicóptero ---------- */
export const HELI = 92;
const H = [[-1.75, 0, 1.78, 0.2, 0.22], [-1.45, 0, 1.68, 0.4, 0.42], [-0.9, 0, 1.5, 0.7, 0.72], [-0.2, 0, 1.38, 0.84, 0.84], [0.5, 0, 1.34, 0.86, 0.83], [1.1, 0, 1.28, 0.76, 0.74], [1.55, 0, 1.18, 0.52, 0.53], [1.8, 0, 1.11, 0.24, 0.26], [1.87, 0, 1.09, 0.01, 0.01]];
const MAS = [0, 2.66, 0.05], CAU = [0.2, 2.12, -3.66];
{
  const C2 = [[-3.75, 0, 2.06, 0.085, 0.1], [-3.1, 0, 2.01, 0.11, 0.13], [-2.2, 0, 1.9, 0.16, 0.18], [-1.3, 0, 1.76, 0.27, 0.3]];
  const pa = (i, a) => { const c = Math.cos(a), n = Math.sin(a), L = (r0, r1, cor, h, l, g) => ({ ...caixa(cor, MAS[0] + n * ((r0 + r1) / 2), MAS[1] + 0.11 + h, MAS[2] + c * ((r0 + r1) / 2), l, 0.028, r1 - r0), ry: a, o: 1, ...g }); return [L(0.12, 0.6, ACO, 0, 0.1, {}), L(0.55, 2.98, PRETO, 0, 0.2, {}), L(2.98, 3.2, SOL, 0, 0.2, {}), L(0.3, 0.46, CORAL, 0.012, 0.15, F1)]; };
  faz(HELI, 'helicoptero-novo', 'veiculo', [
    tubo(SOL, H, { seg: 26, liso: 0.4, fecha: 1 }), tubo(SOL, C2, { seg: 14, liso: 0.4, fecha: 1 }), tubo(MARINHO, C2, { de: -3.7, ate: -2.75, t0: -0.01, t1: PI * 2 + 0.01, seg: 14, n: 4, sobe: 0.01 }), tubo(BRANCO, C2, { de: -2.75, ate: -2.55, t0: -0.01, t1: PI * 2 + 0.01, seg: 14, n: 2, sobe: 0.012 }),
    // Barriga marinho e faixa branca que sobe para a cauda.
    tubo(MARINHO, H, { de: -1.6, ate: 1.862, t0: PI * 1.1, t1: PI * 1.9, seg: 14, n: 18, sobe: 0.01, liso: 0.4 }), ...lados(BRANCO, H, -1.7, 1.78, -0.31, -0.2, { n: 14, sobe: 0.014 }),
    // Bolha de vidro da frente, com a coluna no meio, e as janelas das quatro portas.
    topo(MARINHO, H, 0.86, 1.835, 1.3, { seg: 18, n: 9, sobe: 0.01 }), ...s2.map((s) => tubo(VIDRO, H, { de: 0.94, ate: 1.82, t0: PI / 2 - s * 0.05, t1: PI / 2 - s * 1.22, seg: 9, n: 7, sobe: 0.022, ...V })), ...s2.map((s) => tubo(VIDRO, H, { de: 1.3, ate: 1.78, t0: -PI / 2 + s * 0.35, t1: -PI / 2 + s * 1.0, seg: 5, n: 4, sobe: 0.022, ...V })),
    ...[[0.16, 0.8], [-0.76, 0.02]].flatMap(([a, b]) => [...lados(BRANCO, H, a, b, -0.66, 0.92, { sobe: 0.014, seg: 10, n: 4, fino: 2 }), ...lados(SOL, H, a + 0.03, b - 0.03, -0.62, 0.89, { sobe: 0.02, seg: 10, n: 4, fino: 2, liso: 0.4 }), ...lados(VIDRO, H, a + 0.08, b - 0.08, 0.14, 0.82, { sobe: 0.028, seg: 6, n: 4, ...V }), ...lados(PRETO, H, a + 0.08, a + 0.2, -0.06, 0.0, { sobe: 0.034, fino: 1 })]),
    // Casa do motor em cima, com entradas de ar e escapamentos.
    tubo(SOL, [[-1.75, 0, 2.0, 0.14, 0.12], [-1.2, 0, 2.14, 0.33, 0.24], [-0.4, 0, 2.24, 0.44, 0.27], [0.35, 0, 2.2, 0.4, 0.24], [0.8, 0, 2.06, 0.18, 0.1]], { seg: 16, liso: 0.4, fecha: 1 }), ...s2.flatMap((s) => [bola(PRETO, s * 0.25, 2.27, 0.47, 0.11, 0.075, 0.07, { seg: 10 }), cil(ACO, s * 0.27, 2.2, -1.14, 0.085, 0.1, 0.42, { rx: -PI / 2 + 0.25, rz: 0, seg: 10, liso: 0.35 }), ...[0, 1, 2, 3].map((i) => ({ ...caixa(PRETO, s * 0.425, 2.26, -0.62 + i * 0.13, 0.02, 0.12, 0.05), rx: 0.3, fino: 1 }))]),
    // Mastro, cubo e quatro pás: tudo que gira fica no osso do rotor.
    cil(ACO, 0, 2.4, MAS[2], 0.1, 0.07, 0.3, { seg: 10, liso: 0.35 }), cil(PRETO, 0, 2.58, MAS[2], 0.17, 0.17, 0.05, { seg: 14, fino: 2 }), cil(ACO, 0, MAS[1], MAS[2], 0.16, 0.13, 0.2, { seg: 12, o: 1, liso: 0.35 }), bola(CORAL, 0, MAS[1] + 0.2, MAS[2], 0.12, 0.07, 0.12, { seg: 12, o: 1 }), ...giro(4, pa), ...giro(4, (i, a) => vara(ACO, [Math.sin(a + 0.4) * 0.15, 2.6, MAS[2] + Math.cos(a + 0.4) * 0.15], [Math.sin(a + 0.25) * 0.3, MAS[1] + 0.1, MAS[2] + Math.cos(a + 0.25) * 0.3], 0.014, { o: 1, fino: 1 })),
    // Cauda: leme em flecha, patim de proteção, estabilizador e o rotor de quatro pás do lado.
    tubo(MARINHO, [[1.5, -3.86, 0, 0.16, 0.03], [1.62, -3.82, 0, 0.24, 0.05], [2.06, -3.68, 0, 0.34, 0.07], [2.5, -3.84, 0, 0.28, 0.055], [2.86, -3.97, 0, 0.21, 0.045], [2.92, -3.99, 0, 0.15, 0.02]], { e: 'y', seg: 12, fecha: 1 }), caixa(SOL, 0, 2.78, -3.96, 0.095, 0.1, 0.44, F2), vara(ACO, [0, 1.56, -3.8], [0, 1.4, -4.06], 0.02, F1),
    tubo(SOL, [[-0.82, -2.95, 2.0, 0.13, 0.01], [-0.78, -2.94, 2.0, 0.17, 0.03], [0, -2.9, 2.0, 0.21, 0.04], [0.78, -2.94, 2.0, 0.17, 0.03], [0.82, -2.95, 2.0, 0.13, 0.01]], { e: 'x', seg: 10, fecha: 1 }), ...s2.map((s) => tubo(MARINHO, [[1.78, -2.97, s * 0.82, 0.15, 0.02], [2.0, -2.95, s * 0.82, 0.2, 0.025], [2.24, -3.0, s * 0.82, 0.14, 0.015]], { e: 'y', seg: 10, fecha: 1 })),
    cil(ACO, 0.11, CAU[1] - 0.06, CAU[2], 0.06, 0.06, 0.12, { rz: PI / 2, seg: 8 }), cil(PRETO, CAU[0], CAU[1] - 0.035, CAU[2], 0.075, 0.075, 0.07, { rz: PI / 2, seg: 10, o: 2 }), ...giro(4, (i, a) => [{ ...caixa(PRETO, CAU[0], CAU[1] + Math.cos(a) * 0.3, CAU[2] + Math.sin(a) * 0.3, 0.02, 0.46, 0.085), rx: a, o: 2 }, { ...caixa(SOL, CAU[0], CAU[1] + Math.cos(a) * 0.52, CAU[2] + Math.sin(a) * 0.52, 0.022, 0.08, 0.087), rx: a, o: 2, fino: 2 }]),
    // Esquis com travessas curvas e degrau.
    ...s2.flatMap((s) => [vara(PRETO, [s * 0.92, 0.055, -1.15], [s * 0.92, 0.055, 1.35], 0.05, { seg: 8 }), vara(PRETO, [s * 0.92, 0.055, 1.33], [s * 0.92, 0.25, 1.62], 0.045, { seg: 8 }), bola(PRETO, s * 0.92, 0.055, 1.34, 0.05, 0.05, 0.05, F2), ...[-0.6, 0.72].flatMap((z) => [vara(ACO, [s * 0.92, 0.07, z], [s * 0.74, 0.5, z], 0.035, { seg: 7, liso: 0.35 }), vara(ACO, [s * 0.74, 0.5, z], [s * 0.35, 0.66, z], 0.035, { seg: 7, liso: 0.35 })]), caixa(ACO, s * 0.87, 0.3, 0.3, 0.16, 0.03, 0.62, { fino: 2 }), ...s2.map((k) => vara(ACO, [s * 0.9, 0.3, 0.3 + k * 0.26], [s * 0.92, 0.08, 0.3 + k * 0.26], 0.014, F1))]),
    // Farol, luzes de navegação e antenas.
    cil(LUZ, 0, 0.62, 1.34, 0.085, 0.085, 0.06, { rx: PI / 2 + 0.5, seg: 12, brilha: 1 }), anel(ACO, 0, 0.62, 1.38, 0.095, 0.018, { rx: 0.5, fino: 1 }), bola(VERM, 0.82, 2.0, -2.78, 0.035, 0.035, 0.06, { brilha: 1, seg: 8 }), bola(VERDE, -0.82, 2.0, -2.78, 0.035, 0.035, 0.06, { brilha: 1, seg: 8 }), bola(VERM, 0, 2.94, -3.98, 0.04, 0.045, 0.06, { brilha: 1, seg: 8 }), vara(PRETO, [0, 1.62, -2.3], [0, 1.45, -2.55], 0.012, F1), ...s2.map((s) => vara(PRETO, [s * 0.3, 1.38, 1.68], [s * 0.34, 1.34, 1.98], 0.01, F1)),
  ], [[-0.95, 0, -1.6, 0.95, 2.4, 1.85], [-0.3, 1.5, -4, 0.3, 2.9, -1.6]], { ossos: [{ n: 'Raiz', p: -1, t: [0, 0, 0] }, { n: 'Hélice', p: 0, t: MAS }, { n: 'Rotor de cauda', p: 0, t: CAU }] });
}
// O tamanho de verdade, sem a folga que as peças inclinadas somam à caixa: loja, mochila e câmera usam estes números.
for (const [n, a, b] of [[AVIAO, [-4.88, 0, -4.52], [4.88, 4.05, 4.37]], [HELI, [-3.2, 0, -4.18], [3.2, 2.95, 3.25]]]) { const m = EXTRAS.get(n), U = 0.27; m.mn = a.map((v) => v / U); m.tam = b.map((v, i) => (v - a[i]) / U); }
