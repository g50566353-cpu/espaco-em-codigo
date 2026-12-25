// Jogador: a pé, entrar e sair de carros, dirigir, vida, prisão e volta ao jogo.
import { alturaChao, alturaMar, empurrar, NIVEL_MAR, fundura, onda, raio, terreno, naPonte } from 'jogo/mapa.js';
import { desembarque } from 'jogo/nautica.js';
import { amortece, difAng, dist, limitar, acaso } from 'jogo/base.js';
import { distCarro, tetoCarro, NEUTRO } from 'jogo/veiculos.js';
import { VISUAL_JOGADOR } from 'jogo/corpo.js';
import { assenta, contraCarros } from 'jogo/pessoas.js';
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
    for (const c of this.m.frota.lista) { if (c.emReparo || c.y>this.p.y+2.5 || c.destruido || c.vida <= 0 || (c.tipo === 'patrulha' && c.motorista === 'npc')) continue; const d = distCarro(c, this.p.x, this.p.z); if (d < md && raio(this.p.x, this.p.y + 1, this.p.z, c.x, c.y + 1, c.z) > 0.6) { md = d; melhor = c; } }
    return melhor;
  }
  entrar(c) {
    const m = this.m;
    if (c.motorista === 'npc') {                         // tira o motorista
      const s = this.porta(c, -1);
      if (c.e.nautico) { const q = m.pedestres.prepara(m.pessoas.criar(s.x, s.z, c.a)); q.estado = 'nada'; q.nadando = true; q.nado = 0.1; m.som?.respingo?.(s.x, s.z); }
      else if (c.tipo === 'policia') { m.guardas.nasce(s.x, s.z, c.a, null, -1).bravo = 8; m.policia.minimo(2, 'Roubo de viatura'); } else { const q = m.pedestres.prepara(m.pessoas.criar(s.x, s.z, c.a + Math.PI / 2 + acaso(-0.6, 0.6))); if (q.jeito === 'valente' && !m.armado()) m.pedestres.briga(q, this.p); else m.pedestres.foge(q, c.x, c.z, 9); }
      if (c.tipo === 'policia') { /* já contou acima */ } else if (m.policia.testemunha(c.x, c.z)) m.policia.crime(1, 'Roubo de carro à vista da polícia');
    } else if (c.papel === 'equipe') { for (const g of c.equipe || []) g.carro = null; c.equipe = null; c.dentro = 0; m.policia.minimo(2, 'Roubo de viatura'); }
    else if (c.tipo === 'policia' && c.papel === 'parado') m.policia.crime(1, 'Roubo de viatura');
    if (c.vaga) { c.vaga.c = null; c.vaga = null; }
    c.via = null; c.papel = 'jogador'; c.blindagem ??= 0.7; c.motorista = 'jogador'; Object.assign(c.ctl, NEUTRO); c.solto = 0;
    this.carro = c; this.estado = 'entrando'; this.t = 0; this.caminho = this.ateAPorta(c); this.p.nadando = this.nadando = false; this.p.nado = 0; this.mergulho = 0;
    m.som?.porta();
  }
  /** Trajeto até a porta mais próxima por fora da lataria: contorna o para-choque em vez de cortar por dentro. */
  ateAPorta(c) {
    const p = this.p, S = Math.sin(c.a), Q = Math.cos(c.a), dx = p.x - c.x, dz = p.z - c.z, f = dx * S + dz * Q, l = -dx * Q + dz * S, lado = l > 0.2 && !c.e.duas ? 1 : -1, hl = c.e.W / 2 + 0.36, hf = c.e.L / 2 + 0.36;
    // O canto do contorno é (frente ou traseira, lado da porta); só entra quando a pessoa está na ponta do veículo.
    const pts = [{ l, f }]; if (l * lado < hl - 0.04 && !c.e.nautico) { const cf = f >= 0 ? hf : -hf; if (l * lado < -hl + 0.1) pts.push({ l: -lado * hl, f: cf }); pts.push({ l: lado * hl, f: cf }); } pts.push({ l: lado * hl, f: 0.2 });
    let L = 0; for (let k = 1; k < pts.length; k++) { L += Math.hypot(pts[k].l - pts[k - 1].l, pts[k].f - pts[k - 1].f); pts[k].d = L; } pts[0].d = 0; return { pts, L, dura: limitar(L / 5.2, 0.4, 1.1), lado, y: p.y };
  }
  /** Ponto ao lado da porta: lado -1 = esquerda (motorista). */
  porta(c, lado, extra = 0.75) { const s = Math.sin(c.a), q = Math.cos(c.a), l = lado * (c.e.W / 2 + extra); return { x: c.x - q * l + s * 0.2, z: c.z + s * l + q * 0.2 }; }
  sair(forca = false) {
    const c = this.carro, m = this.m; if (!c) return;
    if (!forca && c.tipo==='aviao' && c.noAr){m.hud.dica('Pouse antes de sair · O para pouso automático');return;}
    this.p.piloto=false;this.p.motoIncl=0;
    if (!forca && Math.hypot(c.vx, c.vz) > 4.5) { this.querSair = true; return; }
    this.querSair = false;
    let lugar = null; const livre = (x, z) => { const t = { x, z }; empurrar(t, 0.34, 0.3, true); return dist(t.x - x, t.z - z) < 0.2 && !m.frota.lista.some((o) => o !== c && distCarro(o, x, z) < 0.35); };
    if (c.e.nautico) lugar = desembarque(c, livre); else for (const [l, e] of [[-1, 0.75], [1, 0.75], [-1, 1.6], [1, 1.6]]) { const q = this.porta(c, l, e), t = { ...q }; empurrar(t, 0.34, c.y, true); if (dist(t.x - q.x, t.z - q.z) < 0.25 && !m.frota.lista.some((o) => o !== c && distCarro(o, q.x, q.z) < 0.3)) { lugar = q; break; } }
    if (!lugar) for (const s of [-1, 1]) { const x = c.x + s * Math.sin(c.a) * (c.e.L / 2 + 0.8), z = c.z + s * Math.cos(c.a) * (c.e.L / 2 + 0.8); if (livre(x, z)) { lugar = { x, z }; break; } }
    if (!lugar) { lugar = { x: c.x - Math.sin(c.a) * (c.e.L / 2 + 0.8), z: c.z - Math.cos(c.a) * (c.e.L / 2 + 0.8), y: c.y }; assenta(lugar, m.frota.lista, 0.34, true); }
    Object.assign(this.p, { x: lugar.x, z: lugar.z, y: fundura(lugar.x, lugar.z) > 1.2 ? NIVEL_MAR - 1.1 : alturaChao(lugar.x, lugar.z), a: c.a, vel: 0, vx: 0, vz: 0, vy: 0, chao: true, sentado: 0, visivel: true, esc: 1, kx: 0, kz: 0 });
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
    this.dinheiro -= this.multa; this.nadando = this.p.nadando = false; this.p.nado = 0; this.folego = 1; this.mergulho = 0; this.vida = 100; this.dor = 0; this.semProt = 3;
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
      const c = this.carro, w = this.caminho, k = limitar(this.t / w.dura, 0, 1), S = Math.sin(c.a), Q = Math.cos(c.a), d = w.L * k, i = Math.max(1, w.pts.findIndex((q) => q.d >= d - 1e-6)), A = w.pts[i - 1], B = w.pts[i], u = B.d > A.d ? (d - A.d) / (B.d - A.d) : 1, l = A.l + (B.l - A.l) * u, f = A.f + (B.f - A.f) * u, ox = p.x, oz = p.z;
      p.x = c.x + S * f - Q * l; p.z = c.z + Q * f + S * l; p.y = c.e.nautico ? w.y + (c.y + c.e.H * 0.35 - w.y) * k : p.y + (alturaMar(p.x, p.z) - p.y) * amortece(20, dt);
      const anda = dist(p.x - ox, p.z - oz) > 0.01 && k < 0.8; p.a += difAng(p.a, anda ? Math.atan2(p.x - ox, p.z - oz) : c.a + w.lado * Math.PI / 2) * amortece(14, dt); p.vel = anda ? 3.4 : 1; p.rel = 0; p.fase += dt * 9;
      Object.assign(c.ctl, NEUTRO, { freioMao: true });
      if (k >= 1) { this.estado = 'carro'; p.vel = 0; m.hud.carro(c); }
      return;
    }
    if (this.estado === 'carro') { this.folego = Math.min(1, (this.folego ?? 1) + dt / 4); this.dirige(i, dt); return; }
    // ---------- a pé ----------
    if (!this.nadando && fundura(p.x, p.z) > 1.22 && p.y < NIVEL_MAR - 0.75) this.caiNaAgua();
    if (this.nadando) { this.nada(i, dt); return; }
    this.folego = Math.min(1, (this.folego ?? 1) + dt / 4); p.nado = Math.max(0, (p.nado || 0) - dt * 4);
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
    if (this.sobre) { if (this.sobre.removido) this.sobre = null; else { p.x += this.sobre.vx * dt; p.z += this.sobre.vz * dt; } }   // em pé num veículo que anda
    if (alturaChao(p.x, p.z) > p.y + 0.55) { p.x = ax; p.z = az; }
    empurrar(p, 0.34, p.y, true); m.efeitos.seguraPe(p);
    // Carros são sólidos para quem está a pé; rápidos, atropelam.
    const c = assenta(p, m.frota.lista, 0.34, true), v = c ? Math.hypot(c.vx, c.vz) : 0;
    if (v > 6 && !this.semProt) { this.machuca(v * 2.1, 'atropelado'); this.semProt = 0.8; p.vy = 3.5; p.chao = false; p.vel = 0; p.x += c.vx * 0.12; p.z += c.vz * 0.12; m.som?.batida(v * 0.6, p.x, p.z); assenta(p, m.frota.lista, 0.34, true); }
    // Dá para subir no capô e no teto: a lataria vira chão para quem chega por cima.
    let h = alturaChao(p.x, p.z); this.sobre = null; for (const o of m.frota.lista) { if (Math.abs(o.x - p.x) + Math.abs(o.z - p.z) > 9) continue; const t = tetoCarro(o, p.x, p.z, 0.12); if (t > h && p.y > t - 0.32) { h = t; this.sobre = o; } }
    if (!p.chao || p.y > h + 0.25) { p.vy -= 18 * dt; p.y += p.vy * dt; p.chao = false; if (p.y <= h) { p.y = h; p.chao = true; if (p.vy < -11) this.machuca((-p.vy - 10) * 5, 'queda'); p.vy = 0; } } else { p.y += (h - p.y) * amortece(22, dt); p.vy = 0; }
    p.fase += p.chao ? p.vel * dt * (p.vel > 4 ? 2.35 : 3.3) + dt * 0.5 : dt * 2;
    if (!Number.isFinite(p.x + p.y + p.z + p.a)) { p.x = ax; p.z = az; p.y = alturaChao(ax, az); p.a = 0; p.vel = p.vy = 0; }
  }

  caiNaAgua() {
    const p = this.p, m = this.m; this.nadando = p.nadando = true; p.chao = true; this.sobre = null; this.mergulho = Math.max(0, Math.min(1.6, -p.vy * 0.16)); p.vy = 0; p.mira = 0; p.golpe = null; p.guarda = false; this.mirando = false; this.tMira = 0; this.folego = Math.max(this.folego ?? 1, 0.4);
    for (let k = 0; k < 14; k++) m.efeitos.solta('agua', p.x + acaso(-0.5, 0.5), NIVEL_MAR + 0.1, p.z + acaso(-0.5, 0.5), acaso(-2, 2), acaso(2, 5), acaso(-2, 2)); m.som?.respingo?.(p.x, p.z);
  }
  /** Nado: braçada na superfície, X mergulha, Espaço sobe. O fôlego acaba embaixo d'água. */
  nada(i, dt) {
    const p = this.p, m = this.m, t = m.frota.tempo || 0, ca = m.camera.a, s = Math.sin(ca), q = Math.cos(ca), n = Math.min(1, Math.hypot(i.x, i.y)), fundo = fundura(p.x, p.z), equipa = m.vidaUrbana?.mergulhador ? 1 : 0;
    if (i.entra && !this.trocou) { const c = this.carroPerto(); if (c && Math.hypot(c.vx, c.vz) < 7.5) { this.entrar(c); return; } }
    const alvo = n > 0.08 ? n * (i.corre ? 3.9 : 2.5) * (1 + equipa * 0.35) : 0; p.vel += (alvo - p.vel) * amortece(3, dt);
    if (alvo) p.a += difAng(p.a, Math.atan2(s * i.y - q * i.x, q * i.y + s * i.x)) * amortece(4.5, dt); p.rumo = p.a; p.rel = 0;
    const desce = i.mergulha && fundo > 1.8, v = desce ? 2.1 : i.freioMao ? -2.6 : -1.1; this.vMerg = (this.vMerg || 0) + (v - (this.vMerg || 0)) * amortece(4, dt); this.mergulho = limitar((this.mergulho || 0) + this.vMerg * dt, 0, Math.max(0, fundo - 0.7)); if (this.mergulho <= 0) this.vMerg = Math.max(0, this.vMerg);
    const embaixo = this.mergulho > 0.55; p.nado += ((alvo > 0.3 || embaixo ? 1 : 0.1) - p.nado) * amortece(3.2, dt);
    const ax = p.x, az = p.z, atrito = Math.exp(-3 * dt); p.vx = Math.sin(p.a) * p.vel; p.vz = Math.cos(p.a) * p.vel; p.x += (p.vx + p.kx) * dt; p.z += (p.vz + p.kz) * dt; p.kx *= atrito; p.kz *= atrito;
    p.y = NIVEL_MAR + onda(p.x, p.z, t, fundo) * Math.max(0, 1 - this.mergulho) - 1.38 + 1.22 * p.nado - this.mergulho; p.y = Math.max(p.y, alturaChao(p.x, p.z) - 0.05);
    if (!embaixo) assenta(p, m.frota.lista, 0.4, true); else empurrar(p, 0.4, p.y, true);
    if (embaixo) { this.folego = Math.max(0, (this.folego ?? 1) - dt / (equipa ? 75 : 26)); if (this.folego <= 0) this.machuca(dt * 14, 'queda'); } else this.folego = Math.min(1, (this.folego ?? 1) + dt / 3.5);
    p.fase += dt * (1.6 + p.vel * 2.1); if (!embaixo && p.vel > 2.6 && Math.random() < dt * 9) m.efeitos.solta('agua', p.x + acaso(-0.4, 0.4), NIVEL_MAR + 0.1, p.z + acaso(-0.4, 0.4), acaso(-0.6, 0.6), acaso(1, 2), acaso(-0.6, 0.6));
    // Chegou à parte rasa: fica de pé. Píer e pedra baixa: sobe sozinho.
    const g = alturaChao(p.x, p.z);
    if (fundura(p.x, p.z) < 1.12) {
      if (g > NIVEL_MAR + 0.95 || (this.mergulho > 0.8 && g > NIVEL_MAR)) { p.x = ax; p.z = az; }
      else { const sobe = g > NIVEL_MAR; this.nadando = p.nadando = false; this.mergulho = 0; p.y = sobe ? g : Math.max(g, p.y); p.chao = true; p.vy = 0; if (sobe) { p.x += Math.sin(p.a) * 0.35; p.z += Math.cos(p.a) * 0.35; } }
    }
    if (!Number.isFinite(p.x + p.y + p.z + p.a)) { p.x = ax; p.z = az; p.y = NIVEL_MAR - 1; p.a = 0; p.vel = 0; }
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
    if(c.e.duas||c.e.monta){p.piloto=true;p.motoIncl=c.incl;p.x-=Q*c.incl*.43;p.z+=S*c.incl*.43;}
    if (c.destruido) { this.sair(true); this.machuca(65, 'explosão'); }
  }
}
