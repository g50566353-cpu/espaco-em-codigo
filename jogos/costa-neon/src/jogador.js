// Jogador: a pé, entrar e sair de carros, dirigir, vida, prisão e volta ao jogo.
import { alturaChao, empurrar, NIVEL_MAR } from 'jogo/mapa.js';
import { amortece, difAng, dist, limitar, acaso } from 'jogo/base.js';
import { distCarro, NEUTRO } from 'jogo/veiculos.js';

export const VISUAL = { pele: 0xd99a6c, cabelo: 0x2a1a14, camisa: 0xff4f9a, calca: 0xf4ead8, perna: 0xf4ead8, tenis: 0xffffff, branco: 0xffffff, oculos: true };
const VOLTA = { preso: { x: 45, z: 123.4, a: Math.PI / 2 }, apagou: { x: 135, z: -56.6, a: Math.PI / 2 } };
export class Jogador {
  constructor(m, x, z, a) { this.m = m; this.p = m.pessoas.criar(x, z, a, VISUAL, 'jogador'); this.p.esc = 1; this.p.estado = 'jogador'; this.carro = null; this.estado = 'pe'; this.vida = 100; this.dinheiro = 0; this.semDano = 0; this.t = 0; }
  get x() { return (this.carro || this.p).x; }
  get z() { return (this.carro || this.p).z; }

  carroPerto() {
    let melhor = null, md = 2.6;
    for (const c of this.m.frota.lista) { if (c.destruido || c.vida <= 0) continue; const d = distCarro(c, this.p.x, this.p.z); if (d < md) { md = d; melhor = c; } }
    return melhor;
  }
  entrar(c) {
    const m = this.m;
    if (c.motorista === 'npc') {                         // tira o motorista
      const s = this.porta(c, -1), ped = m.pessoas.criar(s.x, s.z, c.a); ped.estado = 'foge'; ped.a = c.a + Math.PI / 2 + acaso(-0.6, 0.6);
      if (c.tipo === 'policia') m.policia.crime(2, 'Roubo de viatura'); else if (m.policia.testemunha(c.x, c.z)) m.policia.crime(1, 'Roubo de carro à vista da polícia');
    } else if (c.tipo === 'policia' && c.papel === 'parado') m.policia.crime(1, 'Roubo de viatura');
    if (c.vaga) { c.vaga.c = null; c.vaga = null; }
    c.via = null; c.papel = 'jogador'; c.blindagem ??= 0.7; c.motorista = 'jogador'; Object.assign(c.ctl, NEUTRO); c.solto = 0;
    this.carro = c; this.estado = 'entrando'; this.t = 0; this.de = { x: this.p.x, z: this.p.z };
    m.som?.porta();
  }
  /** Ponto ao lado da porta: lado -1 = esquerda (motorista). */
  porta(c, lado, extra = 0.75) { const s = Math.sin(c.a), q = Math.cos(c.a), l = lado * (c.e.W / 2 + extra); return { x: c.x - q * l + s * 0.2, z: c.z + s * l + q * 0.2 }; }
  sair(forca = false) {
    const c = this.carro, m = this.m; if (!c) return;
    if (!forca && Math.hypot(c.vx, c.vz) > 4.5) { this.querSair = true; return; }
    this.querSair = false;
    let lugar = null;
    for (const [l, e] of [[-1, 0.75], [1, 0.75], [-1, 1.6], [1, 1.6]]) { const q = this.porta(c, l, e), t = { ...q }; empurrar(t, 0.34, c.y); if (dist(t.x - q.x, t.z - q.z) < 0.25 && !m.frota.lista.some((o) => o !== c && distCarro(o, q.x, q.z) < 0.3)) { lugar = q; break; } }
    if (!lugar) { lugar = { x: c.x - Math.sin(c.a) * (c.e.L / 2 + 0.8), z: c.z - Math.cos(c.a) * (c.e.L / 2 + 0.8) }; empurrar(lugar, 0.34, c.y); }
    Object.assign(this.p, { x: lugar.x, z: lugar.z, y: alturaChao(lugar.x, lugar.z), a: c.a, vel: 0, vx: 0, vz: 0, vy: 0, chao: true, sentado: 0, visivel: true });
    c.papel = 'largado'; c.motorista = null; Object.assign(c.ctl, NEUTRO, { freioMao: true });
    this.carro = null; this.estado = 'pe'; this.trocou = 0.3; m.som?.porta();
  }
  machuca(v, motivo) {
    if (this.estado === 'fim' || this.semProt > 0) return; this.vida -= v; this.semDano = 0; this.dor = Math.min(1, (this.dor || 0) + v / 30);
    if (this.vida <= 0) { this.vida = 0; this.encerra('apagou', motivo); }
  }
  encerra(tipo) {
    if (this.estado === 'fim') return; const m = this.m;
    this.multa = Math.min(this.dinheiro, Math.max(tipo === 'preso' ? 150 : 100, Math.round(this.dinheiro * 0.1)));
    if (this.carro) { this.carro.ctl.acel = 0; this.carro.ctl.freioMao = true; }
    this.estado = 'fim'; this.fim = tipo; this.t = 0; m.missoes.falha(tipo === 'preso' ? 'Você foi preso' : 'Você apagou'); m.hud.fim(tipo, this.multa); m.som?.fim();
  }
  volta() {
    const m = this.m, v = VOLTA[this.fim]; if (this.carro) this.sair(true);
    this.dinheiro -= this.multa; this.vida = 100; this.dor = 0; this.semProt = 3;
    Object.assign(this.p, { x: v.x, z: v.z, y: alturaChao(v.x, v.z), a: v.a, vel: 0, tomba: 0, vy: 0, chao: true, visivel: true, sentado: 0 });
    m.policia.soltaTodos(); for (const c of [...m.frota.lista]) if (c.tipo === 'policia' && dist(c.x - v.x, c.z - v.z) < 60 && c.motorista) m.frota.remover(c);
    for (const c of m.frota.lista) if (distCarro(c, v.x, v.z) < 1.5) { c.x += 6; }
    this.estado = 'pe'; m.camera.corta(v.a); m.hud.fim(null); m.salva();
  }

  passo(i, dt) {
    const p = this.p, m = this.m; this.t += dt; this.semDano += dt; this.semProt = Math.max(0, (this.semProt || 0) - dt); this.dor = Math.max(0, (this.dor || 0) - dt * 1.4); this.trocou = Math.max(0, (this.trocou || 0) - dt);
    if (this.semDano > 6 && this.vida > 0) this.vida = Math.min(100, this.vida + dt * 4);
    if (this.estado === 'fim') { if (!this.carro) p.tomba += ((this.fim === 'apagou' ? 1 : 0) - p.tomba) * amortece(5, dt); p.vel = 0; if (this.t > 3.6) this.volta(); return; }
    if (this.estado === 'entrando') {
      const c = this.carro, q = this.porta(c, -1, 0.35), k = limitar(this.t / 0.42, 0, 1); p.x = this.de.x + (q.x - this.de.x) * k; p.z = this.de.z + (q.z - this.de.z) * k; p.a += difAng(p.a, c.a - Math.PI / 2) * amortece(12, dt); p.vel = 2.4; p.fase += dt * 9;
      Object.assign(c.ctl, NEUTRO, { freioMao: true });
      if (k >= 1) { this.estado = 'carro'; p.vel = 0; m.hud.carro(c); }
      return;
    }
    if (this.estado === 'carro') { this.dirige(i, dt); return; }
    // ---------- a pé ----------
    if (i.entra && !this.trocou) { const c = this.carroPerto(); if (c) { if (Math.hypot(c.vx, c.vz) < 7.5) { this.entrar(c); return; } } }
    const ca = m.camera.a, s = Math.sin(ca), q = Math.cos(ca), n = Math.hypot(i.x, i.y), mx = s * i.y - q * i.x, mz = q * i.y + s * i.x;
    const agua = p.y < NIVEL_MAR - 0.1, alvo = n > 0.08 ? Math.min(1, n) * (i.corre ? 6.6 : 3.1) * (agua ? 0.45 : 1) : 0;
    p.vel += (alvo - p.vel) * amortece(p.chao ? (alvo ? 9 : 13) : 2, dt);
    if (alvo) p.a += difAng(p.a, Math.atan2(mx, mz)) * amortece(p.chao ? 12 : 4, dt);
    if (i.pula) this.pulo = 0.13; else this.pulo = Math.max(0, (this.pulo || 0) - dt);
    this.solo = p.chao ? 0.1 : Math.max(0, (this.solo || 0) - dt);
    if (this.pulo > 0 && this.solo > 0) { p.vy = 6.4; p.chao = false; this.pulo = this.solo = 0; m.som?.pulo(); }
    p.vx = Math.sin(p.a) * p.vel; p.vz = Math.cos(p.a) * p.vel;
    const ax = p.x, az = p.z; p.x += p.vx * dt; p.z += p.vz * dt;
    if (alturaChao(p.x, p.z) > p.y + 0.55) { p.x = ax; p.z = az; }
    empurrar(p, 0.34, p.y); m.efeitos.seguraPe(p);
    // Carros são sólidos para quem está a pé; rápidos, atropelam.
    for (const c of m.frota.lista) {
      const dx = p.x - c.x, dz = p.z - c.z; if (dx * dx + dz * dz > 16 || p.y > c.y + c.e.H * 0.8) continue;
      const S = Math.sin(c.a), Q = Math.cos(c.a), f = dx * S + dz * Q, l = -dx * Q + dz * S, hf = c.e.L / 2 + 0.3, hl = c.e.W / 2 + 0.3;
      if (Math.abs(f) >= hf || Math.abs(l) >= hl) continue;
      const pf = hf - Math.abs(f), pl = hl - Math.abs(l); let nf = 0, nl = 0; if (pl < pf) nl = pl * (Math.sign(l) || 1); else nf = pf * (Math.sign(f) || 1);
      p.x += S * nf - Q * nl; p.z += Q * nf + S * nl;
      const v = Math.hypot(c.vx, c.vz); if (v > 6 && !this.semProt) { this.machuca(v * 2.1, 'atropelado'); this.semProt = 0.8; p.vy = 3.5; p.chao = false; p.vel = 0; p.x += c.vx * 0.12; p.z += c.vz * 0.12; m.som?.batida(v * 0.6, p.x, p.z); }
    }
    empurrar(p, 0.34, p.y);
    const h = alturaChao(p.x, p.z);
    if (!p.chao || p.y > h + 0.25) { p.vy -= 18 * dt; p.y += p.vy * dt; p.chao = false; if (p.y <= h) { p.y = h; p.chao = true; if (p.vy < -11) this.machuca((-p.vy - 10) * 5, 'queda'); p.vy = 0; } } else { p.y += (h - p.y) * amortece(22, dt); p.vy = 0; }
    p.fase += p.chao ? p.vel * dt * (p.vel > 4 ? 2.35 : 3.3) + dt * 0.5 : dt * 2;
    if (!Number.isFinite(p.x + p.y + p.z + p.a)) { p.x = ax; p.z = az; p.y = alturaChao(ax, az); p.a = 0; p.vel = p.vy = 0; }
  }

  dirige(i, dt) {
    const c = this.carro, p = this.p, m = this.m, k = c.ctl;
    k.acel = i.y; k.dir = i.x; k.freioMao = i.freioMao; k.nitro = i.corre;
    if (i.entra && !this.trocou) this.sair();
    if (this.querSair) { k.acel = c.vf > 1 ? -1 : 0; k.freioMao = true; k.nitro = false; if (Math.hypot(c.vx, c.vz) < 4.5) { this.sair(); return; } }
    if (!this.carro) return;
    if (i.buzina) m.som?.buzinaJogador(true); else m.som?.buzinaJogador(false);
    // Corpo sentado: aparece no conversível; nos outros o vidro escuro esconde.
    const aberto = c.tipo === 'conversivel', S = Math.sin(c.a), Q = Math.cos(c.a);
    p.visivel = aberto; p.sentado = 1; p.a = c.a; p.vel = 0; p.chao = true; p.x = c.x + Q * 0.36 - S * 0.52; p.z = c.z - S * 0.36 - Q * 0.52; p.y = c.y + 0.46;
    if (c.destruido) { this.sair(true); this.machuca(65, 'explosão'); }
  }
}
