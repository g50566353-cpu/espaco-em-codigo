// Jogador: a pé, entrar e sair de carros, dirigir, vida, prisão e volta ao jogo.
import { alturaChao, empurrar, NIVEL_MAR } from 'jogo/mapa.js';
import { amortece, difAng, dist, limitar, acaso } from 'jogo/base.js';
import { distCarro, NEUTRO } from 'jogo/veiculos.js';
import { VISUAL_JOGADOR } from 'jogo/corpo.js';
import { contraCarros } from 'jogo/pessoas.js';
import { ARMAS } from 'jogo/armas_modelo.js';

const INICIO = () => ({ punhos: {}, pistola: { pente: 12, reserva: 36 } });
const VOLTA = { preso: { x: 45, z: 123.4, a: Math.PI / 2 }, apagou: { x: 135, z: -56.6, a: Math.PI / 2 } };
export class Jogador {
  constructor(m, x, z, a) { this.m = m; this.p = m.pessoas.criar(x, z, a, VISUAL_JOGADOR, 'jogador'); this.p.esc = 1; this.p.estado = 'jogador'; this.carro = null; this.estado = 'pe'; this.vida = 100; this.dinheiro = 0; this.semDano = 0; this.t = 0; this.colete = 0; this.armas = INICIO(); this.arma = 'punhos'; this.recarga = this.tMira = this.tBriga = 0; }
  /** Armas do progresso salvo; o que vier estranho é ignorado. */
  guarda(l) { for (const [k, v] of Object.entries(l || {})) { const A = ARMAS[k]; if (!A || !v || typeof v !== 'object') continue; this.armas[k] = A.pente ? { pente: limitar(v.pente | 0, 0, A.pente), reserva: limitar(v.reserva | 0, 0, A.reserva) } : {}; } }
  get x() { return (this.carro || this.p).x; }
  get z() { return (this.carro || this.p).z; }

  carroPerto() {
    let melhor = null, md = 2.6;
    for (const c of this.m.frota.lista) { if (c.emReparo || c.y>this.p.y+2.5 || c.destruido || c.vida <= 0) continue; const d = distCarro(c, this.p.x, this.p.z); if (d < md) { md = d; melhor = c; } }
    return melhor;
  }
  entrar(c) {
    const m = this.m;
    if (c.motorista === 'npc') {                         // tira o motorista
      const s = this.porta(c, -1);
      if (c.tipo === 'policia') { m.guardas.nasce(s.x, s.z, c.a, null, -1).bravo = 8; m.policia.minimo(2, 'Roubo de viatura'); } else { const q = m.pedestres.prepara(m.pessoas.criar(s.x, s.z, c.a + Math.PI / 2 + acaso(-0.6, 0.6))); if (q.jeito === 'valente' && !m.armado()) m.pedestres.briga(q, this.p); else m.pedestres.foge(q, c.x, c.z, 9); }
      if (c.tipo === 'policia') { /* já contou acima */ } else if (m.policia.testemunha(c.x, c.z)) m.policia.crime(1, 'Roubo de carro à vista da polícia');
    } else if (c.papel === 'equipe') { for (const g of c.equipe || []) g.carro = null; c.equipe = null; c.dentro = 0; m.policia.minimo(2, 'Roubo de viatura'); }
    else if (c.tipo === 'policia' && c.papel === 'parado') m.policia.crime(1, 'Roubo de viatura');
    if (c.vaga) { c.vaga.c = null; c.vaga = null; }
    c.via = null; c.papel = 'jogador'; c.blindagem ??= 0.7; c.motorista = 'jogador'; Object.assign(c.ctl, NEUTRO); c.solto = 0;
    this.carro = c; this.estado = 'entrando'; this.t = 0; this.de = { x: this.p.x, z: this.p.z };
    m.som?.porta();
  }
  /** Ponto ao lado da porta: lado -1 = esquerda (motorista). */
  porta(c, lado, extra = 0.75) { const s = Math.sin(c.a), q = Math.cos(c.a), l = lado * (c.e.W / 2 + extra); return { x: c.x - q * l + s * 0.2, z: c.z + s * l + q * 0.2 }; }
  sair(forca = false) {
    const c = this.carro, m = this.m; if (!c) return;
    if (!forca && c.tipo==='aviao' && c.noAr){m.hud.dica('Pouse antes de sair · O para pouso automático');return;}
    this.p.piloto=false;this.p.motoIncl=0;
    if (!forca && Math.hypot(c.vx, c.vz) > 4.5) { this.querSair = true; return; }
    this.querSair = false;
    let lugar = null;
    for (const [l, e] of [[-1, 0.75], [1, 0.75], [-1, 1.6], [1, 1.6]]) { const q = this.porta(c, l, e), t = { ...q }; empurrar(t, 0.34, c.y); if (dist(t.x - q.x, t.z - q.z) < 0.25 && !m.frota.lista.some((o) => o !== c && distCarro(o, q.x, q.z) < 0.3)) { lugar = q; break; } }
    if (!lugar) { lugar = { x: c.x - Math.sin(c.a) * (c.e.L / 2 + 0.8), z: c.z - Math.cos(c.a) * (c.e.L / 2 + 0.8) }; empurrar(lugar, 0.34, c.y); }
    Object.assign(this.p, { x: lugar.x, z: lugar.z, y: alturaChao(lugar.x, lugar.z), a: c.a, vel: 0, vx: 0, vz: 0, vy: 0, chao: true, sentado: 0, visivel: true, esc: 1, kx: 0, kz: 0 });
    c.papel = 'largado'; c.motorista = null; Object.assign(c.ctl, NEUTRO, { freioMao: true });
    this.carro = null; this.estado = 'pe'; this.trocou = 0.3; m.som?.porta();
  }
  machuca(v, motivo) {
    if (this.estado === 'fim' || this.semProt > 0) return; if (this.colete > 0 && motivo !== 'queda') { const a = Math.min(this.colete, v * 0.7); this.colete -= a; v -= a; } this.vida -= v; this.semDano = 0; this.dor = Math.min(1, (this.dor || 0) + v / 30);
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
    Object.assign(this.p, { x: v.x, z: v.z, y: alturaChao(v.x, v.z), a: v.a, vel: 0, tomba: 0, vy: 0, chao: true, visivel: true, sentado: 0, kx: 0, kz: 0, mira: 0, golpe: null, guarda: false });
    if (this.fim === 'preso') { this.armas = INICIO(); this.arma = 'punhos'; this.colete = 0; } this.recarga = this.tMira = this.tBriga = 0;
    m.policia.soltaTodos(); for (const g of m.guardas.lista) if (dist(g.x - v.x, g.z - v.z) < 60) m.guardas.sai(g); for (const c of [...m.frota.lista]) if (c.tipo === 'policia' && dist(c.x - v.x, c.z - v.z) < 60 && c.motorista) m.frota.remover(c);
    for (const c of m.frota.lista) if (distCarro(c, v.x, v.z) < 1.5) { c.x += 6; }
    this.estado = 'pe'; m.camera.corta(v.a); m.hud.fim(null); m.salva();
  }

  passo(i, dt) {
    const p = this.p, m = this.m; this.t += dt; this.semDano += dt; this.semProt = Math.max(0, (this.semProt || 0) - dt); this.dor = Math.max(0, (this.dor || 0) - dt * 1.4); this.trocou = Math.max(0, (this.trocou || 0) - dt);
    if (this.semDano > 6 && this.vida > 0) this.vida = Math.min(100, this.vida + dt * 4);
    if (this.estado === 'fim') { if (!this.carro) p.tomba += ((this.fim === 'apagou' ? 1 : 0) - p.tomba) * amortece(5, dt); p.vel = 0; if (this.t > 3.6) this.volta(); return; }
    if (this.estado === 'entrando') {
      const c = this.carro, q = this.porta(c, -1, 0.35), k = limitar(this.t / 0.42, 0, 1); p.x = this.de.x + (q.x - this.de.x) * k; p.z = this.de.z + (q.z - this.de.z) * k; p.a += difAng(p.a, c.a - Math.PI / 2) * amortece(12, dt); p.vel = 2.4; p.rel = 0; p.fase += dt * 9;
      Object.assign(c.ctl, NEUTRO, { freioMao: true });
      if (k >= 1) { this.estado = 'carro'; p.vel = 0; m.hud.carro(c); }
      return;
    }
    if (this.estado === 'carro') { this.dirige(i, dt); return; }
    // ---------- a pé ----------
    if (i.entra && !this.trocou) { const c = this.carroPerto(); if (c) { if (Math.hypot(c.vx, c.vz) < 7.5) { this.entrar(c); return; } } }
    const ca = m.camera.a, s = Math.sin(ca), q = Math.cos(ca), n = Math.hypot(i.x, i.y), mx = s * i.y - q * i.x, mz = q * i.y + s * i.x;
    // Com a arma apontada (ou a guarda alta) o corpo olha para a câmera e as pernas andam para onde a pessoa pedir.
    const trava = this.mirando || this.tMira > 0 || p.guarda, lento = p.guarda ? 1.7 : this.mirando ? 2.3 : this.tMira > 0 ? 3.4 : 9;
    const agua = p.y < NIVEL_MAR - 0.1, alvo = n > 0.08 && !p.golpe ? Math.min(lento, Math.min(1, n) * (i.corre ? (m.vidaUrbana?.energia?8.8:6.6) : 3.1)) * (agua ? 0.45 : 1) : 0;
    p.vel += (alvo - p.vel) * amortece(p.chao ? (alvo ? 9 : 13) : 2, dt);
    if (alvo) { const d = Math.atan2(mx, mz); p.rumo = trava && p.vel > 0.6 ? p.rumo + difAng(p.rumo, d) * amortece(p.chao ? 14 : 4, dt) : trava ? d : p.a; if (!trava) { p.a += difAng(p.a, d) * amortece(p.chao ? 12 : 4, dt); p.rumo = p.a; } } else if (!trava) p.rumo = p.a;
    if (trava) p.a += difAng(p.a, ca) * amortece(20, dt); p.rel = trava ? difAng(p.a, p.rumo) : 0;
    if (i.pula) this.pulo = 0.13; else this.pulo = Math.max(0, (this.pulo || 0) - dt);
    this.solo = p.chao ? 0.1 : Math.max(0, (this.solo || 0) - dt);
    if (this.pulo > 0 && this.solo > 0) { p.vy = 6.4; p.chao = false; this.pulo = this.solo = 0; m.som?.pulo(); }
    p.vx = Math.sin(p.rumo) * p.vel; p.vz = Math.cos(p.rumo) * p.vel;
    const ax = p.x, az = p.z, atrito = Math.exp(-8 * dt); p.x += (p.vx + p.kx) * dt; p.z += (p.vz + p.kz) * dt; p.kx *= atrito; p.kz *= atrito;
    if (alturaChao(p.x, p.z) > p.y + 0.55) { p.x = ax; p.z = az; }
    empurrar(p, 0.34, p.y); m.efeitos.seguraPe(p);
    // Carros são sólidos para quem está a pé; rápidos, atropelam.
    const c = contraCarros(p, m.frota.lista), v = c ? Math.hypot(c.vx, c.vz) : 0;
    if (v > 6 && !this.semProt) { this.machuca(v * 2.1, 'atropelado'); this.semProt = 0.8; p.vy = 3.5; p.chao = false; p.vel = 0; p.x += c.vx * 0.12; p.z += c.vz * 0.12; m.som?.batida(v * 0.6, p.x, p.z); }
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
    // Corpo sentado ao volante, visível pelo vidro.
    const [ax, ay, az, esc] = c.e.assento, S = Math.sin(c.a), Q = Math.cos(c.a);
    p.visivel = true; p.sentado = 1; p.esc = esc; p.a = c.a; p.rel = 0; p.vel = 0; p.chao = true; p.x = c.x + Q * ax + S * az; p.z = c.z - S * ax + Q * az; p.y = c.y + ay;
    if(c.tipo==='moto'){p.piloto=true;p.motoIncl=c.incl;p.x-=Q*c.incl*.43;p.z+=S*c.incl*.43;}
    if(c.tipo==='aviao')p.visivel=false;
    if (c.destruido) { this.sair(true); this.machuca(65, 'explosão'); }
  }
}
