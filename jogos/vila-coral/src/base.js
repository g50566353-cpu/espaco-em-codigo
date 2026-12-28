// Matemática e utilidades usadas por todos os módulos. Sem Three.js.
export const TAU = Math.PI * 2;
export const limitar = (v, a, b) => (v < a ? a : v > b ? b : v);
export const mistura = (a, b, t) => a + (b - a) * t;
export const suave = (a, b, v) => { const t = limitar((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
/** Fator de aproximação que dá o mesmo resultado em qualquer taxa de quadros. */
export const amortece = (taxa, dt) => 1 - Math.exp(-taxa * dt);
/** Menor diferença entre dois ângulos, em (-PI, PI]. */
export const difAng = (de, para) => {
  let d = (para - de) % TAU;
  if (d > Math.PI) d -= TAU; else if (d < -Math.PI) d += TAU;
  return d;
};
/** Distância que nunca é zero, para dividir sem gerar NaN. */
export const dist = (dx, dz) => Math.hypot(dx, dz) || 1e-6;

/** Gerador de números com semente: o mapa sai igual em toda partida. */
export function semente(s) {
  let a = s >>> 0;
  const f = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  f.entre = (x, y) => x + (y - x) * f();
  f.um = (lista) => lista[Math.floor(f() * lista.length)];
  return f;
}
export const acaso = (a = 0, b = 1) => a + Math.random() * (b - a);
export const sorteia = (l) => l[Math.floor(Math.random() * l.length)];
