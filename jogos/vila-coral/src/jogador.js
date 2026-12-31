// O jogador: a pé, nadando, dirigindo, pilotando ou montado. Troca de personagem sem perder nada.
import * as THREE from 'three';
import { Pessoa } from 'jogo/gente.js';
import { distVeiculo } from 'jogo/frota.js';
import { alturaChao, empurrar, fundura, nivelAgua, ondaMar, piso, raio, rua, NOS, LIM, naCidade } from 'jogo/mapa.js';
import { amortece, dist, limitar } from 'jogo/base.js';

const V = new THREE.Vector3();
/** Melhor lugar em volta do veículo para alguém ficar de pé. `extra` soma pontos ruins para cada candidato. */
export function aoLado(c, extra = () => 0) {
  const S = Math.sin(c.a), C = Math.cos(c.a), w = c.W / 2 + 0.55, l = c.L / 2 + 0.6, op = [[C * w, -S * w], [-C * w, S * w], [-S * l, -C * l], [S * l, C * l]]; let bom = null, nota = 1e9;
  op.forEach(([dx, dz], i) => { for (const k of [1, 1.5]) { const q = { x: c.x + dx * k, z: c.z + dz * k }, y = Math.max(piso(q.x, q.z, c.y + 1.2), nivelAgua(q.x, q.z) - 0.9), o = { ...q }; empurrar(o, 0.32, y, y + 1.6); const n = Math.hypot(o.x - q.x, o.z - q.z) * 6 + Math.abs(y - c.y) + (fundura(q.x, q.z) > 0.8 ? 3 : 0) + (k > 1 ? 0.5 : 0) + (raio(c.x, c.y + 1, c.z, o.x, y + 1, o.z) < 0.9 && c.e.meio !== 'agua' ? 4 : 0) + extra(i, o, y); if (n < nota) { nota = n; bom = { ...o, y }; } } });
  return bom;
}
export class Jogador {
  constructor(m, x, z, a, n = 1) { this.m = m; this.p = new Pessoa(m.cena, n, x, alturaChao(x, z), z, a); this.p.vx = this.p.vz = this.p.vy = 0; this.carro = null; this.moedas = 0; this.preso = 0; this.solo = 0; this.pulou = 9; }
  get x() { return (this.carro || this.p).x; } get z() { return (this.carro || this.p).z; } get y() { return (this.carro || this.p).y; }
  veiculoPerto() { let m = null, md = 2.7; if (this.carro) return null; for (const c of this.m.frota.lista) { if (c.reservado || c.dono === 'npc' && c.v > 7 || Math.abs(c.y - this.p.y) > 2.6) continue; const d = distVeiculo(c, this.p.x, this.p.z) - (c.e.meio === 'agua' ? 1.4 : 0); if (d < md) { md = d; m = c; } } return m; }
  entra(c) {
    if (this.carro) return; if (c.trilho) this.m.transito.empresta(c, this.p); this.carro = c; c.dono = this; c.fixo = false; c.susto = 0; this.p.vel = 0; this.p.modo = 'senta'; this.m.eventos.emite('entrou', c);
  }
  /** Sai pelo lado livre; em barco, para o píer ou para a água. Devolve false se não dá para sair ali. */
  sai(forca = false) {
    const c = this.carro; if (!c) return false; if (!forca && c.e.meio === 'ar' && c.y - Math.max(c.solo(c.x, c.z), nivelAgua(c.x, c.z)) > 1.2) { this.m.avisa('Pouse antes de sair: segure Descer.'); return false; } if (!forca && c.e.meio !== 'agua' && Math.hypot(c.vx, c.vz) > 9) { this.m.avisa('Freie antes de sair.'); return false; }
    const bom = aoLado(c);
    const p = this.p; this.carro = null; c.dono = null; c.ctl.acel = c.ctl.dir = c.ctl.sobe = 0; c.ctl.freio = c.ctl.turbo = false; p.x = bom.x; p.z = bom.z; p.y = bom.y; p.vx = p.vz = p.vy = 0; p.a = c.a; p.modo = 'pe'; p.visivel = true; this.m.eventos.emite('saiu', c); return true;
  }
  passo(e, dt) { if (this.carro) this.dirige(e, dt); else this.caminha(e, dt); }
  dirige(e, dt) {
    const c = this.carro, k = c.ctl; k.acel = e.y; k.dir = e.x; k.turbo = e.corre && !c.e.bicho; k.sobe = 0; k.freio = false; if (c.e.meio === 'ar') k.sobe = (e.freioMao ? 1 : 0) - (e.mergulha ? 1 : 0); else k.freio = e.freioMao; if (e.entra && this.sai()) return;   // já saiu: o que vem abaixo é só para quem continua dentro
    const p = this.p; p.visivel = !c.e.fechado; if (this.carro && !c.e.fechado) { c.banco(V); p.monta = c.e.monta || null; p.modo = c.e.pe ? 'pe' : 'senta'; p.vel = 0; p.x = V.x; p.y = V.y - (c.e.pe ? 0 : p.quadril); p.z = V.z; p.a = c.a; } else { p.x = c.x; p.y = c.y; p.z = c.z; }
  }
  caminha(e, dt) {
    const p = this.p, A = this.m.camera.a; p.visivel = true; const f = Math.hypot(e.x, e.y), agua = fundura(p.x, p.z), nv = nivelAgua(p.x, p.z), nada = agua > p.alt * 0.62 && p.y < nv + ondaMar(p.x, p.z, this.m.tempo) - p.alt * 0.05; let vm = nada ? (e.corre ? 3.6 : 2.4) : e.corre ? 7.6 : 4.1; const forte = this.m.energia > 0; if (forte) vm *= 1.32; if (!nada && agua > 0.35 && p.y < nv) vm *= 0.55; if (this.m.toque && f < 0.55) vm *= 0.5;
    // A direção é relativa à câmera; o corpo gira para onde anda.
    const s = Math.sin(A), q = Math.cos(A), dx = f > 0.08 ? (s * e.y - q * e.x) / Math.max(1, f) : 0, dz = f > 0.08 ? (q * e.y + s * e.x) / Math.max(1, f) : 0, k = amortece(this.solo > 0.12 ? 2.6 : f > 0.08 ? 11 : 14, dt); p.vx += (dx * vm - p.vx) * k; p.vz += (dz * vm - p.vz) * k; if (f > 0.08) p.vira(Math.atan2(dx, dz), dt, 11);
    p.x += p.vx * dt; p.z += p.vz * dt; const x0 = p.x, z0 = p.z; empurrar(p, 0.32, p.y, p.y + p.alt); for (const c of this.m.frota.lista) { if (Math.abs(c.x - p.x) > 7 || Math.abs(c.z - p.z) > 7 || p.y > c.y + c.H * 0.8 || p.y + p.alt < c.y) continue; const r = c.rc + 0.3; for (const o of c.pontos) { const cx = c.x + Math.sin(c.a) * o, cz = c.z + Math.cos(c.a) * o, d = dist(p.x - cx, p.z - cz); if (d < r) { p.x = cx + ((p.x - cx) / d) * r; p.z = cz + ((p.z - cz) / d) * r; } } } void x0; void z0;
    for (const o of this.m.corpos?.(p.x, p.z) || []) { const d = dist(p.x - o.x, p.z - o.z), r = o.raio + 0.3; if (d < r && Math.abs(o.y - p.y) < 1.6) { p.x = o.x + ((p.x - o.x) / d) * r; p.z = o.z + ((p.z - o.z) / d) * r; } }
    p.x = limitar(p.x, LIM.x0 - 245, LIM.x1 + 245); p.z = limitar(p.z, LIM.z0 - 245, LIM.z1 + 245); this.pulou += dt; if (e.pula) this.pulou = 0;
    if (nada) { const alvo = nv + ondaMar(p.x, p.z, this.m.tempo) - p.alt * (0.52 - 0.37 * Math.min(1, (agua / p.alt - 0.62) * 2)); p.y += (alvo - p.y) * amortece(5, dt); p.vy = 0; p.modo = 'nada'; this.solo = 0; if (this.pulou < 0.1) { p.vy = 3.4; this.pulou = 9; } }
    else {
      const h = piso(p.x, p.z, p.y); if (p.y > h + 0.03 || p.vy > 0) { p.vy -= (p.vy > 0 ? 17 : 24) * dt; p.y += p.vy * dt; this.solo += dt; if (p.y <= h) { p.y = h; p.vy = 0; this.solo = 0; } else if (p.y - h < 0.35 && p.vy <= 0 && this.solo < 0.1) { p.y = h; p.vy = 0; this.solo = 0; } } else { p.y = Math.max(p.y + (h - p.y) * amortece(26, dt), h - 0.12); p.vy = 0; this.solo = 0; }
      if (this.pulou < 0.13 && this.solo < 0.12) { p.vy = forte ? 8.6 : 7.2; p.y += 0.04; this.solo = 1; this.pulou = 9; this.m.som?.pulo(); } p.modo = this.solo > 0.09 ? 'ar' : 'pe';
    }
    p.vel = Math.hypot(p.vx, p.vz); if (!Number.isFinite(p.x + p.y + p.z)) this.resgata();
  }
  /** Volta para a rua mais próxima, com ou sem o veículo. */
  resgata(c = this.carro) { const o = c || this.p, seg = (o) => { let m = null; for (const n of NOS) { const d = dist(n.x - o.x, n.z - o.z); if (!m || d < m.d) m = { d, n }; } return m.n; }, n = Number.isFinite(o.x + o.z) ? seg(o) : NOS[0], v = NOS[n.viz[0]], a = Math.atan2(v.x - n.x, v.z - n.z); if (c && c.e.meio === 'terra') { Object.assign(c, { x: (n.x + v.x) / 2 - Math.cos(a) * 2, z: (n.z + v.z) / 2 + Math.sin(a) * 2, a, vx: 0, vz: 0, vy: 0, noAr: false, fundo: false }); c.y = alturaChao(c.x, c.z); } else if (c) { Object.assign(c, { ...c.casa, vx: 0, vz: 0, vy: 0, noAr: false, fundo: false }); c.y = c.solo(c.x, c.z, 99); } else Object.assign(this.p, { x: n.x + 5.5, z: n.z + 5.5, y: alturaChao(n.x + 5.5, n.z + 5.5), vx: 0, vz: 0, vy: 0 }); this.m.camera.corta(a); void naCidade; void rua; }
}
