// O jogador: a pé, nadando, dirigindo, pilotando ou montado. Troca de personagem sem perder nada.
import * as THREE from 'three';
import { Pessoa } from 'jogo/gente.js';
import { distVeiculo } from 'jogo/frota.js';
import { alturaChao, empurrar, fundura, nivelAgua, noLago, ondaMar, piso, raio, rua, terreno, NOS, LIM, PIERES, naCidade } from 'jogo/mapa.js';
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
  veiculoPerto() { let m = null, md = 2.7; if (this.carro) return null; for (const c of this.m.frota.lista) { if (c.reservado || c.dono === 'npc' && c.v > 7 || Math.abs(c.y - this.p.y) > 2.6) continue; const d = distVeiculo(c, this.p.x, this.p.z) - (c.e.meio === 'agua' || c.e.meio === 'sub' ? 1.4 : 0); if (d < md) { md = d; m = c; } } return m; }
  entra(c) {
    if (this.carro) return; if (c.trilho) this.m.transito.empresta(c, this.p); this.carro = c; this.sub = false; c.dono = this; c.fixo = false; c.susto = 0; this.p.vel = 0; this.p.modo = 'senta'; this.m.eventos.emite('entrou', c);
  }
  /** Sai pelo lado livre; em barco, para o píer ou para a água. Devolve false se não dá para sair ali. */
  sai(forca = false) {
    const c = this.carro; if (!c) return false; if (!forca && c.e.meio === 'ar' && c.y - Math.max(c.solo(c.x, c.z), nivelAgua(c.x, c.z)) > 1.2) { this.m.avisa('Pouse antes de sair: segure Descer.'); return false; } if (!forca && c.e.meio !== 'agua' && Math.hypot(c.vx, c.vz) > 9) { this.m.avisa('Freie antes de sair.'); return false; }
    const fundo = c.e.meio === 'sub' && c.y < -1.6, bom = aoLado(c); if (fundo) bom.y = Math.max(c.y, terreno(bom.x, bom.z) + 0.3);   // sai do submarino já mergulhando
    const p = this.p; this.carro = null; c.dono = null; c.ctl.acel = c.ctl.dir = c.ctl.sobe = 0; c.ctl.freio = c.ctl.turbo = false; p.x = bom.x; p.z = bom.z; p.y = bom.y; p.vx = p.vz = p.vy = 0; p.a = c.a; p.modo = fundo ? 'nada' : 'pe'; this.sub = fundo; p.visivel = true; this.m.eventos.emite('saiu', c); return true;
  }
  passo(e, dt) { if (this.carro) this.dirige(e, dt); else this.caminha(e, dt); }
  dirige(e, dt) {
    const c = this.carro, k = c.ctl; k.acel = e.y; k.dir = e.x; k.turbo = e.corre && !c.e.bicho; k.sobe = 0; k.freio = false; if (c.e.meio === 'ar' || c.e.meio === 'sub') k.sobe = (e.freioMao ? 1 : 0) - (e.mergulha ? 1 : 0); else k.freio = e.freioMao; if (e.entra && this.sai()) return;   // já saiu: o que vem abaixo é só para quem continua dentro
    const p = this.p; p.visivel = !c.e.fechado; if (this.carro && !c.e.fechado) { c.banco(V); p.monta = c.e.monta || null; p.modo = c.e.pe ? 'pe' : 'senta'; p.vel = 0; p.x = V.x; p.y = V.y - (c.e.pe ? 0 : p.quadril); p.z = V.z; p.a = c.a; } else { p.x = c.x; p.y = c.y; p.z = c.z; }
  }
  caminha(e, dt) {
    const p = this.p, A = this.m.camera.a; p.visivel = true; const f = Math.hypot(e.x, e.y), agua = this.sub ? -terreno(p.x, p.z) : fundura(p.x, p.z), nv = nivelAgua(p.x, p.z); if (this.sub && agua < 1.5) this.sub = false; const nada = this.sub || agua > p.alt * 0.62 && p.y < nv + ondaMar(p.x, p.z, this.m.tempo) - p.alt * 0.05; if (nada && !this.sub && e.mergulha && agua > 2.2 && !noLago(p.x, p.z) && p.x > LIM.x0 + 6 && p.x < LIM.x1 - 6 && p.z < LIM.z1 - 6 && !this.semAr) { this.sub = true; p.vy = -2.4; this.m.som?.splash(); } let vm = this.sub ? (e.corre ? 5.4 : 3.5) : nada ? (e.corre ? 3.6 : 2.4) : e.corre ? 7.6 : 4.1; const forte = this.m.energia > 0; if (forte) vm *= 1.32; if (!nada && agua > 0.35 && p.y < nv) vm *= 0.55; if (this.m.toque && f < 0.55) vm *= 0.5;
    // A direção é relativa à câmera; o corpo gira para onde anda.
    const s = Math.sin(A), q = Math.cos(A), dx = f > 0.08 ? (s * e.y - q * e.x) / Math.max(1, f) : 0, dz = f > 0.08 ? (q * e.y + s * e.x) / Math.max(1, f) : 0, k = amortece(this.solo > 0.12 ? 2.6 : f > 0.08 ? 11 : 14, dt); p.vx += (dx * vm - p.vx) * k; p.vz += (dz * vm - p.vz) * k; if (f > 0.08) p.vira(Math.atan2(dx, dz), dt, 11);
    p.x += p.vx * dt; p.z += p.vz * dt; const x0 = p.x, z0 = p.z; empurrar(p, 0.32, p.y, p.y + (this.sub ? 0.9 : p.alt)); for (const c of this.m.frota.lista) { if (Math.abs(c.x - p.x) > 7 || Math.abs(c.z - p.z) > 7 || p.y > c.y + c.H * 0.8 || p.y + p.alt < c.y) continue; const r = c.rc + 0.3; for (const o of c.pontos) { const cx = c.x + Math.sin(c.a) * o, cz = c.z + Math.cos(c.a) * o, d = dist(p.x - cx, p.z - cz); if (d < r) { p.x = cx + ((p.x - cx) / d) * r; p.z = cz + ((p.z - cz) / d) * r; } } } void x0; void z0;
    for (const o of this.m.corpos?.(p.x, p.z) || []) { const d = dist(p.x - o.x, p.z - o.z), r = o.raio + 0.3; if (d < r && Math.abs(o.y - p.y) < 1.6) { p.x = o.x + ((p.x - o.x) / d) * r; p.z = o.z + ((p.z - o.z) / d) * r; } }
    p.x = limitar(p.x, LIM.x0 - 245, LIM.x1 + 245); p.z = limitar(p.z, LIM.z0 - 245, LIM.z1 + 245); this.pulou += dt; if (e.pula) { this.pulou = 0; const b = nada && !this.sub && this.beira(); if (b) { this.sobePier(b); p.vel = 0; return; } } if (this.sub) { p.x = limitar(p.x, LIM.x0 + 4, LIM.x1 - 4); p.z = limitar(p.z, LIM.z0 + 4, LIM.z1 - 4); }
    if (this.sub) this.mergulha(e, dt, vm, nv); else p.incl = (p.incl || 0) * Math.exp(-6 * dt);
    if (this.sub) p.modo = 'nada'; else if (nada) { const alvo = nv + ondaMar(p.x, p.z, this.m.tempo) - p.alt * (0.52 - 0.37 * Math.min(1, (agua / p.alt - 0.62) * 2)); p.y += (alvo - p.y) * amortece(5, dt); p.vy = 0; p.modo = 'nada'; this.solo = 0; if (this.pulou < 0.1) { p.vy = 3.4; this.pulou = 9; } }
    else {
      const h = piso(p.x, p.z, p.y); if (p.y > h + 0.03 || p.vy > 0) { p.vy -= (p.vy > 0 ? 17 : 24) * dt; p.y += p.vy * dt; this.solo += dt; if (p.y <= h) { p.y = h; p.vy = 0; this.solo = 0; } else if (p.y - h < 0.35 && p.vy <= 0 && this.solo < 0.1) { p.y = h; p.vy = 0; this.solo = 0; } } else { p.y = Math.max(p.y + (h - p.y) * amortece(26, dt), h - 0.12); p.vy = 0; this.solo = 0; }
      if (this.pulou < 0.13 && this.solo < 0.12) { p.vy = forte ? 8.6 : 7.2; p.y += 0.04; this.solo = 1; this.pulou = 9; this.m.som?.pulo(); } p.modo = this.solo > 0.09 ? 'ar' : 'pe';
    }
    p.vel = Math.hypot(p.vx, p.vz); if (!Number.isFinite(p.x + p.y + p.z)) this.resgata();
  }
  /** Nadando ao lado de um píer: devolve o ponto em cima dele, ou null. */
  beira() { const p = this.p; if (p.modo !== 'nada' || p.y < -1.3) return null; for (const q of PIERES) { const x = limitar(p.x, q.x0 + 0.5, q.x1 - 0.5), z = limitar(p.z, q.z0 + 0.5, q.z1 - 0.5); if (dist(x - p.x, z - p.z) < 1.9) return { x, z, y: q.y }; } return null; }
  sobePier(b) { const p = this.p; Object.assign(p, { x: b.x, y: b.y, z: b.z, vx: 0, vy: 0, vz: 0, modo: 'pe' }); this.sub = false; this.solo = 0; this.pulou = 9; this.m.som?.splash(); }
  /** Debaixo d'água: sobe e desce pelos botões ou olhando para cima e para baixo enquanto nada. Embaixo do píer não dá para subir. */
  mergulha(e, dt, vm, nv) {
    const p = this.p, olho = limitar(this.m.camera.i - 0.2, -1, 1), b = (e.freioMao ? 1 : 0) - (e.mergulha ? 1 : 0), alvo = this.semAr ? 3.8 : b ? b * 3.2 : -Math.max(0, e.y) * vm * Math.sin(olho); p.vy += (alvo - p.vy) * amortece(4.5, dt); p.y += p.vy * dt;
    const chao = piso(p.x, p.z, p.y) + 0.22, teto = nv - p.alt * 0.15, pier = alturaChao(p.x, p.z) > 0.2; if (p.y < chao) { p.y += (chao - p.y) * amortece(16, dt); p.vy = Math.max(0, p.vy); } if (pier) { if (p.y > -1.1) { p.y = -1.1; p.vy = Math.min(0, p.vy); } } else if (p.y > teto - 0.06 && p.vy > -0.2) { p.y = teto; p.vy = 0; this.sub = false; this.semAr = false; this.m.som?.splash(); }
    const v = Math.hypot(p.vx, p.vz); p.incl = (p.incl || 0) + (limitar(-p.vy / (v + 1.6), -1.1, 1.1) * 0.8 - (p.incl || 0)) * amortece(5, dt); this.solo = 0; this.pulou = 9;
  }
  /** Volta para a rua mais próxima, com ou sem o veículo. */
  resgata(c = this.carro) { const o = c || this.p, seg = (o) => { let m = null; for (const n of NOS) { const d = dist(n.x - o.x, n.z - o.z); if (!m || d < m.d) m = { d, n }; } return m.n; }, n = Number.isFinite(o.x + o.z) ? seg(o) : NOS[0], v = NOS[n.viz[0]], a = Math.atan2(v.x - n.x, v.z - n.z); if (c && c.e.meio === 'terra') { Object.assign(c, { x: (n.x + v.x) / 2 - Math.cos(a) * 2, z: (n.z + v.z) / 2 + Math.sin(a) * 2, a, vx: 0, vz: 0, vy: 0, noAr: false, fundo: false }); c.y = alturaChao(c.x, c.z); } else if (c) { Object.assign(c, { ...c.casa, vx: 0, vz: 0, vy: 0, noAr: false, fundo: false }); c.y = c.solo(c.x, c.z, 99); } else Object.assign(this.p, { x: n.x + 5.5, z: n.z + 5.5, y: alturaChao(n.x + 5.5, n.z + 5.5), vx: 0, vz: 0, vy: 0 }); this.m.camera.corta(a); void naCidade; void rua; }
}
