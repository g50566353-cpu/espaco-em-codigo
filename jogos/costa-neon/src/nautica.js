// Mar: lancha, moto aquática, traineira e patrulha. Modelos, física de casco, esteira de espuma e quem navega sozinho.
import * as THREE from 'three';
import { V } from 'jogo/malha.js';
import { limitar, amortece, difAng, dist, acaso, sorteia, mistura } from 'jogo/base.js';
import { NIVEL_MAR, LIM, onda, fundura, alturaChao, raio, rotaMar } from 'jogo/mapa.js';

const GEL = [0.16, 0.12, 0], TINTA = [0.2, 0.35, 0], INOX = [0.16, 0.92, 0], COURO = [0.6, 0.02, 0], TECA = [0.7, 0, 0], LUZ = [0.25, 0, 2.6], BX = { baixo: true };
const branco = 0xfaf4ee, preto = 0x1a1824, madeira = 0xb98552;

/** Casco em V: P = [z, meia boca no convés, altura do convés, altura da quina, altura da quilha]. */
function casco(m, P, cor, faixa) {
  const an = P.map(([z, w, y1, yq, y0]) => [V(0, y0, z), V(w * 0.62, mistura(y0, yq, 0.72), z), V(w * 0.9, yq, z), V(w * 0.97, mistura(yq, y1, 0.45), z), V(w, mistura(yq, y1, 0.62), z), V(w, y1, z), V(-w, y1, z), V(-w, mistura(yq, y1, 0.62), z), V(-w * 0.97, mistura(yq, y1, 0.45), z), V(-w * 0.9, yq, z), V(-w * 0.62, mistura(y0, yq, 0.72), z)]);
  m.casco(an, (i, k) => (k === 3 || k === 7 ? faixa : k < 2 || k > 8 ? 0x5a2430 : cor), GEL);
}
/** Beirada de inox acompanhando o convés. */
function guarda(m, P, z0, z1, alto = 0.3) {
  for (const s of [1, -1]) { const l = P.filter(([z]) => z >= z0 && z <= z1); l.forEach(([z, w, y], i) => { m.tubo(V(s * w * 0.9, y, z), V(s * w * 0.86, y + alto, z), 0.014, 0.014, 0xe6e4ee, INOX, 5); const n = l[i + 1]; if (n) m.tubo(V(s * w * 0.86, y + alto, z), V(s * n[1] * 0.86, n[2] + alto, n[0]), 0.018, 0.018, 0xe6e4ee, INOX, 6); }); }
}
function motorPopa(m, x, z, cor) {
  m.casco([[0.42, 0.13, 0.17], [0.62, 0.17, 0.25], [0.95, 0.16, 0.25], [1.08, 0.08, 0.14]].map(([y, a, b]) => Array.from({ length: 10 }, (_, i) => { const t = (i / 10) * 6.283; return V(x + Math.sin(t) * a, y, z + Math.cos(t) * b); })), cor, TINTA);
  m.caixa(x, -0.35, z + 0.02, 0.11, 0.8, 0.22, 0x3a3844, INOX, BX); m.caixa(x, 0.78, z - 0.245, 0.2, 0.05, 0.02, 0xffffff, LUZ, BX);
}
export const NAUTICOS = {
  lancha(m, v, e, cor, tipo) {
    const pol = tipo === 'patrulha', P = [[-3.4, 1.08, 0.72, 0.1, -0.34], [-2, 1.2, 0.74, 0.08, -0.4], [0, 1.22, 0.8, 0.12, -0.4], [1.6, 1.02, 0.9, 0.24, -0.3], [2.7, 0.6, 1, 0.46, 0], [3.35, 0.2, 1.08, 0.74, 0.42], [3.5, 0.03, 1.1, 0.95, 0.8]];
    casco(m, P, branco, cor);
    // Cockpit aberto: piso de teca rebaixado visualmente por bordas altas, bancos e console.
    m.caixa(0, 0.74, -1.45, 1.86, 0.05, 3.5, madeira, TECA); for (let k = -4; k <= 4; k++) m.chapa(k * 0.2, 0.796, -1.45, 0.014, 3.5, 0x5a3a24, TECA);
    for (const s of [1, -1]) m.caixa(s * 1.05, 0.72, -1.4, 0.2, 0.34, 3.7, branco, GEL, BX);
    m.caixa(0, 0.74, -3.05, 1.9, 0.42, 0.62, 0xf3e2d0, COURO); m.caixa(0, 1.14, -3.32, 1.9, 0.4, 0.14, cor, COURO, BX);
    for (const s of [1, -1]) { m.caixa(s * 0.46, 0.76, -0.62, 0.58, 0.32, 0.54, 0xf3e2d0, COURO); m.caixa(s * 0.46, 1.06, -0.9, 0.58, 0.5, 0.12, cor, COURO, BX); }
    m.caixa(0, 0.76, 0.42, 1.96, 0.5, 0.62, branco, GEL, { afina: 0.06 }); m.caixa(0.46, 1.24, 0.2, 0.62, 0.1, 0.2, preto, [0.3, 0.3, 0], BX); for (const x of [0.3, 0.46, 0.62]) m.caixa(x, 1.28, 0.095, 0.1, 0.06, 0.02, 0x7af0ff, LUZ, BX);
    m.em(0.46, 1.2, 0.02, 0, -1.0).cilindro(0, 0, 0, 0.17, 0.17, 0.025, preto, COURO, 16); m.solta();
    m.casco([[0.72, 0.96, 0.92], [1.5, 0.84, 0.99], [2.5, 0.46, 1.06], [3.1, 0.14, 1.1]].map(([z, w, y]) => [V(w, y - 0.06, z), V(w * 0.6, y + 0.07, z), V(-w * 0.6, y + 0.07, z), V(-w, y - 0.06, z)]), pol ? 0x26305a : 0xf6ece2, GEL);
    m.caixa(0, 1.07, 1.75, 0.62, 0.03, 0.62, preto, [0.1, 0.4, 0], BX);
    // Para-brisa curvo com moldura.
    const pb = [-1, -0.62, 0, 0.62, 1].map((x) => [x * 0.98, 0.86 - Math.abs(x) ** 2 * 0.62]);
    for (let i = 0; i < 4; i++) { const [a, b] = [pb[i], pb[i + 1]]; v.quad(V(b[0], 1.2, b[1]), V(a[0], 1.2, a[1]), V(a[0] * 0.93, 1.62, a[1] - 0.3), V(b[0] * 0.93, 1.62, b[1] - 0.3), 0x3a5a6c, TINTA); v.quad(V(a[0], 1.2, a[1]), V(b[0], 1.2, b[1]), V(b[0] * 0.93, 1.62, b[1] - 0.3), V(a[0] * 0.93, 1.62, a[1] - 0.3), 0x3a5a6c, TINTA); m.tubo(V(a[0] * 0.93, 1.62, a[1] - 0.3), V(b[0] * 0.93, 1.62, b[1] - 0.3), 0.02, 0.02, 0xe6e4ee, INOX, 6); }
    // Arco de esqui com faróis e antena.
    for (const s of [1, -1]) m.tubo(V(s * 1.08, 0.95, -2.2), V(s * 0.86, 2.02, -1.9), 0.04, 0.04, 0xe6e4ee, INOX, 8);
    m.tubo(V(-0.86, 2.02, -1.9), V(0.86, 2.02, -1.9), 0.045, 0.045, 0xe6e4ee, INOX, 8); for (const s of [1, -1]) m.bola(s * 0.5, 2.09, -1.86, 0.09, 0.08, 0.09, 0xfff1cc, LUZ, 8, 5); m.tubo(V(0.8, 2.02, -1.9), V(0.86, 3.1, -2.1), 0.012, 0.006, 0xf2f2f6, INOX, 4);
    if (pol) for (const s of [1, -1]) m.caixa(s * 0.22, 2.06, -1.9, 0.36, 0.13, 0.2, s > 0 ? 0xff2030 : 0x2a60ff, LUZ, BX);
    motorPopa(m, 0.42, -3.62, pol ? preto : cor); motorPopa(m, -0.42, -3.62, pol ? preto : cor);
    m.bola(0.3, 1.13, 3.2, 0.05, 0.045, 0.07, 0x20ff70, LUZ, 6, 4); m.bola(-0.3, 1.13, 3.2, 0.05, 0.045, 0.07, 0xff2030, LUZ, 6, 4); guarda(m, P, 1.2, 3.4, 0.3);
  },
  jetski(m, v, e, cor) {
    casco(m, [[-1.5, 0.42, 0.34, 0.12, -0.16], [-0.8, 0.5, 0.38, 0.12, -0.2], [0.2, 0.52, 0.42, 0.14, -0.2], [0.95, 0.4, 0.5, 0.24, -0.08], [1.4, 0.2, 0.58, 0.4, 0.2], [1.56, 0.03, 0.6, 0.52, 0.44]], cor, preto);
    m.casco([[-1.36, 0.17, 0.6], [-1.05, 0.21, 0.74], [-0.3, 0.2, 0.7], [0.25, 0.23, 0.78]].map(([z, w, y]) => [V(w, 0.36, z), V(w, y - 0.1, z), V(w * 0.55, y, z), V(-w * 0.55, y, z), V(-w, y - 0.1, z), V(-w, 0.36, z)]), 0x23212c, COURO);
    m.casco([[0.2, 0.26, 0.86], [0.6, 0.3, 1.0], [0.95, 0.26, 0.86], [1.32, 0.12, 0.66]].map(([z, w, y]) => [V(w, 0.42, z), V(w * 0.9, y - 0.14, z), V(w * 0.4, y, z), V(-w * 0.4, y, z), V(-w * 0.9, y - 0.14, z), V(-w, 0.42, z)]), cor, TINTA);
    m.tubo(V(0, 0.9, 0.5), V(0, 1.12, 0.36), 0.045, 0.04, preto, COURO, 8); m.tubo(V(-0.4, 1.12, 0.28), V(0.4, 1.12, 0.28), 0.022, 0.022, preto, COURO, 7); for (const s of [1, -1]) { m.tubo(V(s * 0.27, 1.12, 0.28), V(s * 0.42, 1.12, 0.26), 0.034, 0.034, 0x3a3844, COURO, 8); m.caixa(s * 0.36, 0.36, -0.35, 0.16, 0.03, 1.2, 0x2c2a36, [0.9, 0, 0]); m.bola(s * 0.19, 0.82, 0.98, 0.07, 0.04, 0.05, 0xf4ffff, LUZ, 7, 4); m.em(s * 0.5, 0.22, -0.1).caixa(0, 0, 0, 0.012, 0.09, 1.5, branco, GEL, BX); m.solta(); }
    m.caixa(0, 1.0, 0.44, 0.2, 0.1, 0.02, 0x7af0ff, LUZ, BX); m.em(0, 0.06, -1.55, 0, Math.PI / 2).cilindro(0, 0, 0, 0.12, 0.1, 0.16, 0x5a5866, INOX, 12); m.solta();
    v.casco([[0.62, 0.2, 1.0, 1.24], [0.9, 0.17, 0.9, 1.02]].map(([z, w, a, b]) => [V(w, a, z), V(w * 0.6, b, z - 0.06), V(-w * 0.6, b, z - 0.06), V(-w, a, z)]), 0x35506a, TINTA);
  },
  traineira(m, v, e, cor) {
    const P = [[-4.6, 1.2, 1.15, 0.3, -0.5], [-3, 1.52, 1.1, 0.16, -0.7], [0, 1.62, 1.15, 0.16, -0.75], [2.4, 1.4, 1.4, 0.3, -0.62], [3.8, 0.84, 1.75, 0.6, -0.2], [4.6, 0.2, 2.02, 1.3, 0.7], [4.75, 0.04, 2.08, 1.7, 1.4]];
    casco(m, P, cor, 0xffd76a); m.caixa(0, 1.02, -1.4, 2.6, 0.06, 5.4, madeira, TECA); for (let k = -6; k <= 6; k++) m.chapa(k * 0.2, 1.086, -1.4, 0.016, 5.4, 0x6a4a2e, TECA);
    m.caixa(0, 1.08, 0.9, 2.0, 1.75, 2.1, branco, GEL); m.caixa(0, 2.83, 0.8, 2.36, 0.12, 2.6, cor, GEL, BX);
    for (const [x, z, a] of [[0, 1.96, 0], [1.02, 0.9, Math.PI / 2], [-1.02, 0.9, -Math.PI / 2]]) for (const k of [-0.48, 0.48]) { m.em(x, 0, z, a).caixa(k, 1.86, 0, 0.8, 0.68, 0.03, 0x3a3340, INOX, BX); v.em(x, 0, z, a).quad(V(k - 0.35, 1.92, 0.03), V(k + 0.35, 1.92, 0.03), V(k + 0.35, 2.48, 0.03), V(k - 0.35, 2.48, 0.03), 0x50788c, TINTA); } m.solta(); v.solta();
    m.tubo(V(0, 1.1, -0.9), V(0, 5.2, -0.9), 0.075, 0.045, madeira, TECA, 8); m.tubo(V(0, 1.7, -0.9), V(0, 3.7, -3.9), 0.05, 0.035, madeira, TECA, 7); m.tubo(V(0, 5.1, -0.9), V(0, 3.7, -3.9), 0.012, 0.012, 0x2a2430, COURO, 4); m.tubo(V(0, 5.1, -0.9), V(0, 2.1, 4.5), 0.012, 0.012, 0x2a2430, COURO, 4); m.bola(0, 5.24, -0.9, 0.09, 0.09, 0.09, 0xfff1cc, LUZ, 8, 5);
    for (const s of [1, -1]) { for (const z of [-2.6, -0.6, 1.4]) { m.em(s * 1.62, 0.62, z, 0, 0, Math.PI / 2).cilindro(0, -0.08, 0, 0.27, 0.27, 0.16, preto, COURO, 12); m.solta(); } m.bola(s * 0.9, 1.3, -3.6, 0.36, 0.22, 0.5, s > 0 ? 0x2f8f8a : 0xe07a3a, [0.95, 0, 0], 9, 5); }
    for (let k = 0; k < 7; k++) m.bola(-0.7 + (k % 3) * 0.3, 1.34 + (k % 2) * 0.12, -2.6 - k * 0.12, 0.1, 0.1, 0.1, 0xff8a3a, COURO, 7, 5); m.caixa(0.7, 1.08, -2.4, 0.7, 0.4, 0.5, 0x3a7ac0, GEL); guarda(m, P, 2.3, 4.7, 0.42);
  },
};

const PONTOS = [[0, 0.47], [0, -0.47], [0.46, 0.18], [-0.46, 0.18], [0.46, -0.3], [-0.46, -0.3]];
/** Barco: empuxo por molas em cima da onda, proa que levanta, escorrega de lado nas curvas e não sobe em terra. */
export function navegar(frota, c, k, dt, tempo) {
  const e = c.e, s = Math.sin(c.a), q = Math.cos(c.a), motor = c.vida > 0 && !c.destruido && c.motorista, acel = motor ? k.acel : 0;
  let vf = c.vx * s + c.vz * q, vl = -c.vx * q + c.vz * s; const v = Math.abs(vf), agua = !c.noAr;
  const nitro = motor && k.nitro && c.nitro > 0.02 && acel > 0; c.usandoNitro = nitro; c.nitro = limitar(c.nitro + (nitro ? -dt / 3.6 : dt / 13), 0, 1);
  c.dir += (k.dir - c.dir) * amortece(6, dt); c.luzFreio = false; c.drift = false; c.agua = false;
  if (agua) {
    const vm = e.vmax * (nitro ? 1.25 : 1);
    if (acel > 0) vf += e.acel * (nitro ? 1.7 : 1) * Math.max(0, 1 - (vf / vm) ** 2) * acel * dt; else if (acel < 0) vf += (vf > 0 ? 9 : 4 * Math.max(0, 1 + vf / 6)) * acel * dt;
    vf -= vf * (acel > 0 ? 0.05 : k.freioMao ? 1.5 : 0.42) * dt; if (vf > vm) vf += (vm - vf) * amortece(1.4, dt);
    const forca = Math.min(1, v / 7) * (0.55 + 0.45 * Math.max(0, acel)), w = -c.dir * e.giro * forca * (vf < -0.4 ? -1 : 1) * mistura(1.25, 0.72, Math.min(1, v / e.vmax));
    c.w += (w - c.w) * amortece(3.4, dt); vl *= Math.exp(-(k.freioMao ? 0.7 : e.monta ? 1.7 : 2.3) * dt);
  } else c.w *= Math.exp(-0.6 * dt);
  c.vx = s * vf - q * vl; c.vz = q * vf + s * vl; const ax = c.x, az = c.z, aa = c.a; c.a += c.w * dt; c.x += c.vx * dt; c.z += c.vz * dt;
  // Terra, píer e ponte: volta para onde boiava e perde a velocidade contra a margem.
  const S = Math.sin(c.a), Q = Math.cos(c.a), cal = e.calado;
  for (const [l, f] of PONTOS) {
    const x = c.x - Q * l * e.W + S * f * e.L, z = c.z + S * l * e.W + Q * f * e.L; if (fundura(x, z) > cal) continue;
    const h = 0.9; let nx = alturaChao(x - h, z) - alturaChao(x + h, z), nz = alturaChao(x, z - h) - alturaChao(x, z + h), n = Math.hypot(nx, nz);
    if (n < 0.02) { nx = c.x - x; nz = c.z - z; n = Math.hypot(nx, nz) || 1; } nx /= n; nz /= n;
    const vn = c.vx * nx + c.vz * nz; if (vn < 0) { c.vx -= nx * vn * 1.25; c.vz -= nz * vn * 1.25; if (-vn > 5) frota.dano(c, -vn * 0.8, x, z, null); }
    c.x = ax + nx * 0.06; c.z = az + nz * 0.06; c.a = aa; c.w = limitar(c.w * 0.4 + (l * nx * Q - l * nz * S) * 0.2, -1, 1); break;
  }
  frota.paredes(c);
  // Altura: média da onda sob o casco. No ar, só gravidade.
  const f = e.L * 0.4, d = Math.min(3, fundura(c.x, c.z)), O = (x, z) => onda(x, z, tempo, d), hf = O(c.x + S * f, c.z + Q * f), ht = O(c.x - S * f, c.z - Q * f), hd = O(c.x - Q * e.W * 0.4, c.z + S * e.W * 0.4), he = O(c.x + Q * e.W * 0.4, c.z - S * e.W * 0.4);
  const plana = Math.min(1, v / (e.vmax * 0.6)), alvo = NIVEL_MAR + (hf + ht) / 2 + plana * 0.16 - (c.destruido ? 1.6 : 0) + 0.02;
  if (c.y > alvo + 0.12 && c.vy > -9) { c.vy -= 15 * dt; if (c.y > alvo + 0.4) { if (!c.noAr) c.ar = 0; c.noAr = true; } } else { if (c.noAr) { c.noAr = false; frota.ev.pouso?.(c, c.ar, -c.vy); c.respingo = Math.min(1, -c.vy / 7); } c.vy += ((alvo - c.y) * 70 - c.vy * 10) * dt; }
  if (c.noAr) c.ar += dt; c.y += c.vy * dt; if (c.y < alvo - 0.7) { c.y = alvo - 0.7; c.vy = Math.max(0, c.vy); }
  c.arfa += (Math.atan2(hf - ht, f * 2) * 0.9 + plana * (1 - plana * 0.55) * 0.2 + Math.max(0, acel) * 0.035 - c.arfa) * amortece(5, dt);
  c.incl += (Math.atan2(hd - he, e.W * 0.8) * 0.5 - c.w * v * (e.monta ? 0.017 : 0.009) - c.incl) * amortece(5, dt); c.incl = limitar(c.incl, -0.5, 0.5);
  c.vf = c.vx * S + c.vz * Q; c.vl = -c.vx * Q + c.vz * S;
  if (!Number.isFinite(c.x + c.z + c.a + c.y + c.vx + c.vz)) { Object.assign(c, { x: ax, z: az, a: aa || 0, y: NIVEL_MAR, vx: 0, vz: 0, vy: 0, w: 0 }); }
}

/** Ponto livre para descer de um barco: terra ou píer ao alcance; senão, a água ao lado. */
export function desembarque(c, livre) {
  for (const R of [0.9, 1.6, 2.4, 3.2]) for (let k = 0; k < 16; k++) {
    const a = c.a + (k / 16) * 6.283, S = Math.sin(c.a), Q = Math.cos(c.a), f = Math.cos(k / 16 * 6.283) * (c.e.L / 2 + R), l = Math.sin(k / 16 * 6.283) * (c.e.W / 2 + R), x = c.x + S * f - Q * l, z = c.z + Q * f + S * l;
    if (fundura(x, z) < 0.5 && alturaChao(x, z) < 1.2 && livre(x, z, a)) return { x, z };
  }
  for (const l of [-1, 1]) { const x = c.x - Math.cos(c.a) * l * (c.e.W / 2 + 0.8), z = c.z + Math.sin(c.a) * l * (c.e.W / 2 + 0.8); if (livre(x, z)) return { x, z }; }
  return { x: c.x - Math.sin(c.a) * (c.e.L / 2 + 1), z: c.z - Math.cos(c.a) * (c.e.L / 2 + 1) };
}

/** Quem navega sozinho: passeio pela baía e patrulha da polícia. */
export class Mar {
  constructor(m, cena) {
    this.m = m; this.t = 0; const N = (this.N = 9), G = (this.G = 26), g = (this.g = new THREE.BufferGeometry());
    this.p = new Float32Array(N * G * 6); this.c = new Float32Array(N * G * 8); const ix = []; for (let b = 0; b < N; b++) for (let i = 0; i < G - 1; i++) { const o = (b * G + i) * 2; ix.push(o, o + 1, o + 2, o + 1, o + 3, o + 2); }
    g.setAttribute('position', new THREE.BufferAttribute(this.p, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('color', new THREE.BufferAttribute(this.c, 4).setUsage(THREE.DynamicDrawUsage)); g.setIndex(ix);
    this.malha = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide })); this.malha.frustumCulled = false; this.malha.renderOrder = 5; cena.add(this.malha);
  }
  /** Rumo com água à frente: testa alguns lados e fica com o mais fundo e livre. */
  rumo(c, a) {
    let melhor = a, mb = -9; const L = 14 + Math.abs(c.vf) * 1.5;
    for (const o of [0, 0.4, -0.4, 0.85, -0.85, 1.4, -1.4, 2.2, -2.2]) {
      const b = a + o, s = Math.sin(b), q = Math.cos(b); let livre = 1; for (const k of [0.3, 0.6, 1]) { const x = c.x + s * L * k, z = c.z + q * L * k; if (fundura(x, z) < 1.1 || x > LIM.x1 - 14 || Math.abs(z) > LIM.z1 - 14) { livre = k - 0.3; break; } }
      if (livre > 0.9 && raio(c.x, 0.6, c.z, c.x + s * L, 0.6, c.z + q * L, 1.4) < 0.99) livre = 0.4; const n = livre * 2.4 + Math.cos(o); if (n > mb + 0.01) { mb = n; melhor = b; } if (!o && livre >= 1) return a;
    }
    return melhor;
  }
  /** Direção para um destino, contornando a ilha quando a reta passa por terra. Refaz a conta duas vezes por segundo. */
  guia(c, x, z, dt = 1 / 60) {
    c.tGuia = (c.tGuia || 0) - dt; if (c.tGuia <= 0 || !c.via) { c.tGuia = 0.5; const r = rotaMar(c.x, c.z, x, z); c.via = r.find((q, i) => i === r.length - 1 || dist(q.x - c.x, q.z - c.z) > 14); if (r.length === 1) c.via = null; }
    const q = c.via || { x, z }; return this.rumo(c, Math.atan2(q.x - c.x, q.z - c.z));
  }
  nasce(tipo, papel, perto, longe) {
    const F = this.m.foco;
    for (let k = 0; k < 14; k++) { const a = acaso(0, 6.283), R = acaso(perto, longe), x = F.x + Math.sin(a) * R, z = F.z + Math.cos(a) * R; if (x > LIM.x1 - 20 || Math.abs(z) > LIM.z1 - 20 || fundura(x, z) < 2.4 || this.m.visivel(x, z, 170) || this.m.frota.lista.some((c) => dist(c.x - x, c.z - z) < 16)) continue; const c = this.m.frota.criar(tipo, x, z, acaso(0, 6.283), papel); c.motorista = 'npc'; c.ritmo = acaso(0.42, 0.72); return c; }
    return null;
  }
  passo(dt) {
    const m = this.m, J = m.jogador, alvo = J.carro || J.p, noMar = J.nadando || J.carro?.e.nautico, L = m.frota.lista;
    for (const c of L) {
      if (!c.e.nautico || c.motorista !== 'npc') continue; const k = c.ctl; k.nitro = k.freioMao = false;
      if (c.papel === 'perseguicao') {
        const d = dist(alvo.x - c.x, alvo.z - c.z), ad = Math.min(1.1, d / 34), a = this.guia(c, alvo.x + (alvo.vx || 0) * ad, alvo.z + (alvo.vz || 0) * ad, dt), g = difAng(c.a, a);
        k.dir = limitar(-g * 2, -1, 1); const va = Math.hypot(alvo.vx || 0, alvo.vz || 0), quer = d < 9 ? va : Math.min(c.e.vmax, va + d * 0.7); k.acel = c.vf < quer ? (Math.abs(g) > 1.2 ? 0.45 : 1) : -0.5;
      } else {
        if (!c.meta || dist(c.meta.x - c.x, c.meta.z - c.z) < 26 || (c.tMeta -= dt) < 0) { c.tMeta = 40; for (let t = 0; t < 8; t++) { const x = c.x + acaso(-220, 220), z = c.z + acaso(-220, 220); if (x < LIM.x1 - 40 && Math.abs(z) < LIM.z1 - 40 && fundura(x, z) > 2.4) { c.meta = { x, z }; break; } } c.meta ||= { x: c.x, z: c.z }; }
        c.tRumo = (c.tRumo || 0) - dt; if (c.tRumo <= 0) { c.tRumo = 0.25; let a = this.guia(c, c.meta.x, c.meta.z, 0.25); for (const o of [...L.filter((o) => o !== c && o.e.nautico), ...(J.nadando ? [J.p] : [])]) { const dx = o.x - c.x, dz = o.z - c.z, d = dist(dx, dz); if (d < 22 && dx * Math.sin(c.a) + dz * Math.cos(c.a) > 0) a += Math.sign(difAng(Math.atan2(dx, dz), c.a) || 1) * 0.9; } c.rumo = a; }
        const g = difAng(c.a, c.rumo ?? c.a); k.dir = limitar(-g * 1.8, -1, 1); k.acel = c.vf < c.e.vmax * c.ritmo * (Math.abs(g) > 0.8 ? 0.5 : 1) ? 0.8 : 0;
        // Preso no píer ou no raso: em 3 s quase não saiu do lugar. Dá ré virando e escolhe outro destino; se não bastar, tenta para a frente. Depois de três tentativas, some quando ninguém estiver vendo e outro barco nasce no lugar.
        if (c.tRe > 0) { c.tRe -= dt; k.acel = c.sentido; k.dir = c.ladoRe; if (c.tRe <= 0) { c.meta = c.marca = null; } }
        else if (!c.marca || (c.marca.t += dt) > 3) { if (c.marca && dist(c.x - c.marca.x, c.z - c.marca.z) < 4) { c.voltas = (c.voltas || 0) + 1; c.preso ||= { x: c.x, z: c.z }; c.tRe = acaso(2.5, 5); c.sentido = c.sentido === -1 ? 1 : -1; c.ladoRe = Math.random() < 0.5 ? -1 : 1; } else if (c.preso && dist(c.x - c.preso.x, c.z - c.preso.z) > 22) { c.voltas = 0; c.preso = null; } c.marca = { x: c.x, z: c.z, t: 0 }; }
      }
    }
    this.t -= dt; if (this.t > 0) return; this.t = 0.5; let n = 0, p = 0;
    for (const c of [...L]) { if (!c.e.nautico || c.fixo || c.missao || c.seu || c === J.carro) continue; const d = dist(c.x - m.foco.x, c.z - m.foco.z); if ((d > 330 || c.voltas > 2 || (c.papel === 'largado' && d > 130)) && !m.visivel(c.x, c.z, 170)) { m.frota.remover(c); continue; } if (c.papel === 'perseguicao') p++; else if (c.motorista) n++; }
    if (m.foco.x > 120 && n < 5) this.nasce(sorteia(['lancha', 'lancha', 'jetski', 'jetski', 'traineira']), 'mar', 90, 280);
    // Estrelas com o jogador na água: sai a patrulha.
    const P = m.policia; if (noMar && P.estrelas && P.oculto < 3 && p < Math.min(3, P.estrelas) && fundura(alvo.x, alvo.z) > 1.5) { const c = this.nasce('patrulha', 'perseguicao', 80, 150); if (c) { P.recruta(c); m.hud.aviso('Patrulha marítima a caminho', 'ruim'); } }
  }
  /** Esteira de espuma dos barcos mais próximos. */
  desenha(tempo, foco) {
    const L = this.m.frota.lista.filter((c) => c.e.nautico && dist(c.x - foco.x, c.z - foco.z) < 240).slice(0, this.N); this.c.fill(0);
    L.forEach((c, b) => {
      const r = (c.esteira ||= []), S = Math.sin(c.a), Q = Math.cos(c.a), x = c.x - S * c.e.L * 0.46, z = c.z - Q * c.e.L * 0.46, u = r[0];
      if (!u || dist(u.x - x, u.z - z) > 1.7) r.unshift({ x, z, t: tempo, nx: -Q, nz: S, f: c.noAr ? 0 : limitar(Math.abs(c.vf) / 14, 0, 1) }); if (r.length > this.G - 1) r.length = this.G - 1;
      for (let i = 0; i < this.G; i++) { const q = i ? r[Math.min(i - 1, r.length - 1)] : { x, z, t: tempo, nx: -Q, nz: S, f: r[0].f }, id = tempo - q.t, w = c.e.W * 0.36 + Math.min(4.2, id * 1.5) * (c.e.monta ? 0.6 : 1), al = q.f * Math.max(0, 1 - id / 5.5) * (i > r.length ? 0 : 0.72) * (1 - i / this.G), o = (b * this.G + i) * 2; for (const [j, l] of [[0, 1], [1, -1]]) { const X = q.x + q.nx * w * l, Z = q.z + q.nz * w * l; this.p.set([X, NIVEL_MAR + onda(X, Z, tempo, 3) + 0.05, Z], (o + j) * 3); this.c.set([1, 0.95, 0.94, al], (o + j) * 4); } }
    });
    this.g.setDrawRange(0, L.length * (this.G - 1) * 6 + 0); for (let b = L.length; b < this.N; b++) this.p.fill(0, b * this.G * 6, (b + 1) * this.G * 6);
    this.g.attributes.position.needsUpdate = this.g.attributes.color.needsUpdate = true;
  }
}
