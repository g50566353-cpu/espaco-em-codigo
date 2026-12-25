// Pessoas: lista única, física comum (andar, cair, levar empurrão, não atravessar carro) e desenho dos corpos.
import { alturaChao, empurrar, raio, fundura, NIVEL_MAR, onda } from 'jogo/mapa.js';
import { tetoCarro } from 'jogo/veiculos.js';
import { acaso, amortece, difAng, dist, limitar } from 'jogo/base.js';
import { Corpos, visual } from 'jogo/corpo.js';

/** Tira a pessoa de dentro da lataria. Devolve o carro tocado, se houver. */
export function contraCarros(p, carros) {
  let r = null;
  for (const c of carros) {
    const dx = p.x - c.x, dz = p.z - c.z, R = c.e.L / 2 + c.e.W / 2 + 0.6; if (c.y>p.y+1.8 || dx * dx + dz * dz > R * R) continue;
    const S = Math.sin(c.a), Q = Math.cos(c.a), f = dx * S + dz * Q, l = -dx * Q + dz * S, hf = c.e.L / 2 + 0.3, hl = c.e.W / 2 + 0.3;
    if (Math.abs(f) >= hf || Math.abs(l) >= hl) continue;
    if (p.y > tetoCarro(c, p.x, p.z, 0.31) - 0.3) continue;                 // em cima do capô ou do teto
    const pf = hf - Math.abs(f), pl = hl - Math.abs(l); let nf = 0, nl = 0; if (pl < pf) nl = pl * (Math.sign(l) || 1); else nf = pf * (Math.sign(f) || 1);
    p.x += S * nf - Q * nl; p.z += Q * nf + S * nl; r = c;
  }
  return r;
}
/**
 * Última palavra sobre onde a pessoa pode ficar: alterna lataria e parede até as duas concordarem.
 * Espremida entre um carro lento e uma parede, quem cede é o carro.
 */
export function assenta(p, carros, raioP, mar = false) {
  let tocado = null;
  for (let k = 0; k < 4; k++) { const c = contraCarros(p, carros); tocado = c || tocado; const w = empurrar(p, raioP, p.y, mar); if (!c || !w) return tocado; }
  const x = p.x, z = p.z, c = contraCarros(p, carros);
  if (c) { const dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz); p.x = x; p.z = z; if (d > 0.01) { c.x += dx; c.z += dz; const v = -(c.vx * dx + c.vz * dz) / d; if (v > 0) { c.vx += (dx / d) * v; c.vz += (dz / d) * v; } } }
  return tocado;
}
/** Desvio curto de veículo parado no caminho: escolhe o lado mais curto para dar a volta. */
export function rodeiaCarro(p, ang, carros) {
  const s = Math.sin(ang), q = Math.cos(ang); if (p.rod && --p.rod.n < 0) p.rod = null;
  for (const c of carros) {
    const dx = c.x - p.x, dz = c.z - p.z, R = c.e.L / 2 + 2.2; if (dx * dx + dz * dz > R * R || dx * s + dz * q < 0 || c.y > p.y + 1.8 || Math.abs(c.vf) > 3) continue;
    const S = Math.sin(c.a), Q = Math.cos(c.a), hf = c.e.L / 2 + 0.45, hl = c.e.W / 2 + 0.45, f0 = -(dx * S + dz * Q), l0 = dx * Q - dz * S, vf = s * S + q * Q, vl = -s * Q + q * S; let bate = false; for (const k of [0.5, 1.1, 1.8, 2.6]) if (Math.abs(f0 + vf * k) < hf && Math.abs(l0 + vl * k) < hl) { bate = true; break; } if (!bate) continue;
    let r = null; for (const f of [1, -1]) for (const l of [1, -1]) { const F = f * (hf + 0.15), L = l * (hl + 0.15), tf = F - f0, tl = L - l0, d = Math.hypot(tf, tl); if (d < 0.35) continue; let corta = false; for (const k of [0.25, 0.5, 0.75]) if (Math.abs(f0 + tf * k) < hf - 0.05 && Math.abs(l0 + tl * k) < hl - 0.05) corta = true; if (corta) continue; const g = Math.sign(f0 * L - l0 * F) || 1; if (p.rod?.c === c && g !== p.rod.g) continue; const n = d - (vf * tf + vl * tl) * 0.7; if (!r || n < r.n) r = { n, g, a: Math.atan2(S * tf - Q * tl, Q * tf + S * tl) }; }
    // Escolhido o lado, segue nele até passar: sem isso a pessoa hesita no meio, entre dois cantos iguais.
    if (r) { p.rod = { c, g: r.g, n: 90 }; return r.a; }
  }
  return ang;
}
/** Melhor rumo perto do desejado: olha alguns lados e escolhe o que tem caminho livre. */
export function desvia(p, ang, longe = 5) {
  let melhor = ang, mb = -9;
  for (const o of [0, 0.45, -0.45, 0.95, -0.95, 1.6, -1.6, 2.4]) {
    const a = ang + o * (p.mao || 1), s = Math.sin(a), q = Math.cos(a), l = raio(p.x, p.y + 0.8, p.z, p.x + s * longe, p.y + 0.8, p.z + q * longe, 0.4), b = l * 1.7 + Math.cos(o);
    if (b > mb + 0.02) { mb = b; melhor = a; } if (!o && l >= 0.999) return ang;
  }
  return melhor;
}

/** Onde um corpo caído repousa: no chão ou boiando. */
const chaoOuAgua = (x, z) => (fundura(x, z) > 0.5 ? NIVEL_MAR - 0.2 : alturaChao(x, z));
export class Pessoas {
  constructor(cena, mat) { this.lista = []; this.corpos = new Corpos(cena, mat); }
  criar(x, z, a = 0, v = visual(), papel = 'pedestre') {
    const p = { x, z, y: alturaChao(x, z), a, v, papel, vx: 0, vz: 0, vy: 0, vel: 0, fase: Math.random() * 6, estado: 'anda', t: 0, tomba: 0, visivel: true, esc: acaso(0.95, 1.05) * (v.fem ? 0.96 : 1), sentado: 0, chao: true, danca: false, vida: 60, kx: 0, kz: 0, mao: Math.random() < 0.5 ? 1 : -1, tSep: Math.random() * 0.2, sepX: 0, sepZ: 0 };
    this.lista.push(p); return p;
  }
  remover(p) { const i = this.lista.indexOf(p); if (i >= 0) this.lista.splice(i, 1); p.removido = true; }
  desenha(cam, extras = []) { this.corpos.desenha(extras.length ? this.lista.concat(extras) : this.lista, cam); }

  derrubar(p, vx, vz, forca) {
    if (p.estado === 'caido' && !p.nocaute) return false;
    p.antes = p.estado === 'caido' ? p.antes : p.estado; p.estado = 'caido'; p.t = 0; p.vx = vx * 0.55; p.vz = vz * 0.55; p.vy = Math.min(6.5, 1.2 + forca * 0.26); p.chao = false; p.danca = false; p.sentado = 0; p.banco = false; p.golpe = null; p.mira = p.fala = p.celular = p.rende = p.agacha = 0; p.kx = p.kz = 0; p.a = Math.atan2(-vx, -vz) || p.a;
    return true;
  }
  /** Queda e levantar. Devolve true enquanto a pessoa está no chão. */
  caindo(p, dt) {
    if (p.estado !== 'caido') return false;
    p.t += dt; const levanta = p.nocaute ? 1e9 : 3;
    if (!p.chao) { p.x += p.vx * dt; p.z += p.vz * dt; p.vy -= 18 * dt; p.y += p.vy * dt; const h = chaoOuAgua(p.x, p.z); if (p.y <= h) { p.y = h; p.chao = true; } } else { const f = Math.exp(-4 * dt); p.vx *= f; p.vz *= f; p.x += p.vx * dt; p.z += p.vz * dt; p.y = chaoOuAgua(p.x, p.z); }
    if (p.t < 3 || p.chao) contraCarros(p, this.m.frota.lista); empurrar(p, 0.35); p.vel = 0; p.tomba += ((p.t < levanta ? 1 : 0) - p.tomba) * amortece(p.t < levanta ? 9 : 4, dt);
    if (p.t > levanta + 1) { p.tomba = 0; p.estado = fundura(p.x, p.z) > 1 ? 'nada' : 'anda'; p.t = 0; p.levantou = true; return false; }
    return true;
  }
  /** Anda na direção pedida, olhando para onde vai ou para `olha`. */
  andar(p, ang, vel, dt, { carros = null, olha = null, giro = 7, foco = null } = {}) {
    p.vel += (vel - p.vel) * amortece(vel > p.vel ? 6 : 10, dt);
    if (vel > 0.05 && ang !== null) p.rumo = p.rumo === undefined ? ang : p.rumo + difAng(p.rumo, ang) * amortece(9, dt); else p.rumo ??= p.a;
    p.a += difAng(p.a, olha ?? (vel > 0.05 ? p.rumo : p.a)) * amortece(giro, dt); p.rel = olha === null ? 0 : difAng(p.a, p.rumo);
    // Quem está perto afasta de leve: ninguém anda por dentro de ninguém.
    p.tSep -= dt; if (p.tSep <= 0) { p.tSep = 0.18; p.sepX = p.sepZ = 0; for (const o of this.lista) { if (o === p || o.dentro || !o.visivel) continue; const dx = p.x - o.x, dz = p.z - o.z, q = dx * dx + dz * dz; if (q > 0.72 || o.estado === 'caido') continue; const d = Math.sqrt(q) || 0.01; p.sepX += (dx / d) * (0.85 - d) * 2.6; p.sepZ += (dz / d) * (0.85 - d) * 2.6; } p.sepX = limitar(p.sepX, -2, 2); p.sepZ = limitar(p.sepZ, -2, 2); }
    if (carros && vel > 0.05 && ang !== null) p.rumo = rodeiaCarro(p, p.rumo, carros);
    const ox = p.x, oz = p.z; p.vx = Math.sin(p.rumo) * p.vel; p.vz = Math.cos(p.rumo) * p.vel; const f = Math.exp(-6 * dt);
    p.x += (p.vx + p.sepX + p.kx) * dt; p.z += (p.vz + p.sepZ + p.kz) * dt; p.kx *= f; p.kz *= f;
    p.fase += p.vel * dt * (p.vel > 2.5 ? 2.45 : 4.2) + dt * 0.5;
    if (foco) this.m.efeitos.seguraPe(p); if (carros) assenta(p, carros, 0.32);
    // Quem não está nadando não passa da água na cintura.
    if (p.x > 330 && fundura(p.x, p.z) > 0.75 && fundura(p.x, p.z) > fundura(ox, oz)) { p.x = ox; p.z = oz; p.rumo += Math.PI * 0.6; }
    const b = empurrar(p, 0.32, p.y); p.y += (alturaChao(p.x, p.z) - p.y) * amortece(18, dt);
    if (!Number.isFinite(p.x + p.z + p.a + p.y)) { this.remover(p); }
    return b;
  }
  /** Nado de quem não é o jogador: na linha da água, sem sair do mar. */
  nadar(p, ang, vel, dt) {
    const t = this.m.frota.tempo || 0, ox = p.x, oz = p.z; p.nadando = true; p.vel += (vel - p.vel) * amortece(2.5, dt); p.nado = (p.nado || 0) + ((p.vel > 0.5 ? 1 : 0.1) - (p.nado || 0)) * amortece(3, dt); p.a += difAng(p.a, ang) * amortece(2.4, dt); p.rumo = p.a;
    p.x += Math.sin(p.a) * p.vel * dt; p.z += Math.cos(p.a) * p.vel * dt; const c = contraCarros(p, this.m.frota.lista); empurrar(p, 0.4, 0, true); if (fundura(p.x, p.z) < 1.15 && (!p.novo || fundura(p.x, p.z) < fundura(ox, oz))) { p.x = ox; p.z = oz; p.volta = true; }
    p.y = NIVEL_MAR + onda(p.x, p.z, t, fundura(p.x, p.z)) - 1.38 + 1.22 * p.nado; p.fase += dt * (2.2 + p.vel * 2.2); return c;
  }
  /** Quem foi nocauteado some depois, longe da vista ou após um minuto. */
  limpaCaidos(dt, visivel) { for (const p of [...this.lista]) if (p.nocaute && p.papel !== 'jogador') { p.tNoc += dt; if (p.tNoc > 60 || (p.tNoc > 14 && !visivel(p.x, p.z, 70))) this.remover(p); } }
}
export { visual, dist };
