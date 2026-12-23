// Dados e modelos das armas. Desenho original, sem marca. O cano aponta para -y e a mira para +z (o braço estendido olha para -y).
import { Malha, V } from 'jogo/malha.js';

/** dano por acerto, intervalo e recarga em segundos, abertura em radianos. */
export const ARMAS = {
  punhos: { nome: 'Punhos', corpo: true, dano: 14, alcance: 1.55 },
  taco: { nome: 'Taco', corpo: true, dano: 34, alcance: 2.05 },
  pistola: { nome: 'Pistola', dano: 27, intervalo: 0.24, pente: 12, reserva: 96, recarga: 1.25, abre: 0.012, coice: 0.55, alcance: 90, carro: 6, cano: 0.24 },
  metralha: { nome: 'Metralhadora', dano: 13, intervalo: 0.085, pente: 30, reserva: 240, recarga: 1.7, abre: 0.026, coice: 0.32, alcance: 80, auto: true, carro: 3.2, longa: true, cano: 0.42 },
  escopeta: { nome: 'Escopeta', dano: 12, bagos: 9, intervalo: 0.85, pente: 6, reserva: 48, recarga: 2.1, abre: 0.07, coice: 1.2, alcance: 34, carro: 3.4, longa: true, cano: 0.62 },
};
export const ORDEM = ['punhos', 'taco', 'pistola', 'metralha', 'escopeta'];

const ACO = [0.28, 0.85, 0], POL = [0.55, 0.1, 0], MAD = [0.5, 0, 0], BX = { baixo: true };
export function malhaArma(id) {
  const m = new Malha();
  // Monta com o cano em +z e o topo em +y; depois gira tudo para a convenção da mão.
  const cx = (x, y, z, lx, ly, lz, c, t = ACO, o = {}) => m.caixa(x, y, z, lx, ly, lz, c, t, { ...BX, ...o }), tb = (y, z0, z1, r, c, t = ACO, r1 = r) => m.tubo(V(0, y, z0), V(0, y, z1), r, r1, c, t, 10);
  if (id === 'pistola') {
    cx(0, 0.018, 0.075, 0.03, 0.036, 0.2, 0x33343f); cx(0, 0.0, 0.07, 0.026, 0.02, 0.17, 0x1c1c24, POL); tb(0.038, 0.17, 0.186, 0.009, 0x0c0c10); cx(0, 0.054, 0.165, 0.005, 0.008, 0.008, 0xff5a3a, [0.4, 0, 1]); cx(0, 0.054, -0.015, 0.018, 0.008, 0.008, 0x14141a);
    m.em(0, 0.004, -0.004, 0, 0.24).caixa(0, -0.1, 0, 0.028, 0.105, 0.046, 0x24202a, POL, BX); m.solta(); cx(0, -0.03, 0.05, 0.007, 0.006, 0.05, 0x1c1c24, POL); cx(0, -0.03, 0.074, 0.007, 0.034, 0.006, 0x1c1c24, POL); cx(0, -0.012, 0.036, 0.006, 0.018, 0.006, 0x0c0c10);
    for (let k = 0; k < 5; k++) for (const s of [1, -1]) cx(s * 0.0155, 0.022, -0.014 + k * 0.008, 0.002, 0.026, 0.003, 0x14141a);
  } else if (id === 'metralha') {
    cx(0, 0.01, 0.06, 0.042, 0.062, 0.26, 0x2a2b35); cx(0, 0.014, 0.235, 0.036, 0.046, 0.12, 0x1b1b23, POL); tb(0.04, 0.28, 0.4, 0.011, 0x101014); tb(0.04, 0.34, 0.41, 0.017, 0x17171d); cx(0, 0.072, 0.05, 0.02, 0.012, 0.22, 0x14141a); cx(0, 0.084, 0.03, 0.03, 0.034, 0.06, 0x101014); cx(0, 0.094, 0.061, 0.018, 0.016, 0.003, 0xff3a5a, [0.3, 0, 1.4]);
    m.em(0, 0, -0.01, 0, 0.22).caixa(0, -0.1, 0, 0.03, 0.1, 0.044, 0x1b1b23, POL, BX); m.em(0, 0.005, 0.12, 0, -0.12).caixa(0, -0.17, 0, 0.026, 0.17, 0.05, 0x3a3b48, ACO, BX); m.solta(); cx(0, 0.02, -0.17, 0.014, 0.014, 0.2, 0x14141a); cx(0, -0.045, -0.275, 0.03, 0.1, 0.02, 0x1b1b23, POL); for (let k = 0; k < 4; k++) cx(0.0215, 0.028, 0.2 + k * 0.022, 0.002, 0.018, 0.01, 0x08080c);
  } else if (id === 'escopeta') {
    tb(0.042, 0.06, 0.62, 0.014, 0x2a2b33); tb(0.012, 0.06, 0.54, 0.013, 0x22232b); cx(0, -0.004, 0.02, 0.04, 0.066, 0.2, 0x33343f); m.casco([0.24, 0.27, 0.38, 0.41].map((z, i) => { const w = i % 3 ? 0.026 : 0.02; return [V(w, -0.012, z), V(w, 0.028, z), V(-w, 0.028, z), V(-w, -0.012, z)]; }), 0x8a5530, MAD); for (let k = 0; k < 5; k++) cx(0, -0.014, 0.275 + k * 0.022, 0.054, 0.005, 0.008, 0x5e3a20, MAD);
    m.casco([[-0.08, 0.0, 0.05, 0.018], [-0.16, -0.045, 0.02, 0.017], [-0.26, -0.085, 0.015, 0.019], [-0.36, -0.12, 0.012, 0.02]].map(([z, a, b, w]) => [V(w, a, z), V(w, b, z), V(-w, b, z), V(-w, a, z)]), 0x8a5530, MAD); cx(0, -0.122, -0.365, 0.042, 0.136, 0.014, 0x17171d, POL); cx(0, 0.058, 0.61, 0.006, 0.01, 0.006, 0xffd76a, [0.3, 0.5, 0.8]); cx(0, -0.03, 0.04, 0.007, 0.006, 0.05, 0x1c1c24, POL);
  } else if (id === 'taco') {
    m.casco([[-0.12, 0.021], [-0.1, 0.021], [-0.095, 0.013], [0.12, 0.014], [0.3, 0.022], [0.5, 0.032], [0.66, 0.034], [0.7, 0.026], [0.71, 0.01]].map(([z, r]) => Array.from({ length: 10 }, (_, i) => { const a = (i / 10) * 6.28319; return V(Math.cos(a) * r, Math.sin(a) * r, z); })), (i) => (i < 3 ? 0x2a2430 : i > 5 ? 0xd8a066 : 0xc98d55), MAD);
  }
  // cano (+z) → -y ; topo (+y) → +z. O taco fica de pé na mão: cano (+z) → +z.
  const gira = id === 'taco' ? (x, y, z) => [x, y, z] : (x, y, z) => [x, -z, y];
  for (const l of [m.p, m.n]) for (let i = 0; i < l.length; i += 3) { const [a, b, c] = gira(l[i], l[i + 1], l[i + 2]); l[i] = a; l[i + 1] = b; l[i + 2] = c; }
  return m.suaviza(40);
}
