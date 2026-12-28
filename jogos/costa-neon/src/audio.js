// Som feito na hora com Web Audio: motor, pneus, sirene, batidas, mar e três rádios.
import { dentroIlha } from 'jogo/mapa.js';
import { limitar, acaso, dist, sorteia } from 'jogo/base.js';

const HZ = (n) => 440 * 2 ** ((n - 69) / 12);
export const RADIOS = [
  { nome: 'Neon FM 84.7', bpm: 104, raiz: 45, acordes: [[0, 3, 7], [-4, 0, 3], [3, 7, 10], [-2, 2, 5]], baixo: [0, 0, 12, 0, 0, 12, 0, 7, 0, 0, 12, 0, 0, 12, 10, 7], bumbo: 'x...x...x...x...', caixa: '....x.......x...', chimbal: '..x...x...x...x.', arpejo: 1, almofada: 1 },
  { nome: 'Maré Alta 91.3', bpm: 88, raiz: 48, acordes: [[0, 4, 7, 11], [-3, 0, 4, 7], [2, 5, 9, 12], [-5, -1, 2, 5]], baixo: [0, null, null, 7, null, null, 0, null, 0, null, null, 7, null, 5, 7, null], bumbo: 'x..x....x..x....', caixa: '...x..x...x..x..', chimbal: 'x.x.x.x.x.x.x.x.', suave: 1, almofada: 1.3, arpejo: 0.5 },
  { nome: 'Turbo 128', bpm: 128, raiz: 41, acordes: [[0, 3, 7], [0, 3, 7], [-4, 0, 3], [-2, 2, 5]], baixo: [null, 0, 0, 0, null, 0, 0, 0, null, 0, 0, 12, null, 0, 10, 12], bumbo: 'x...x...x...x...', caixa: '....x.......x..x', chimbal: '..x...x...x...xx', arpejo: 1.3, almofada: 0.6 },
];
export class Som {
  constructor() { this.estacao = 0; this.pronto = false; this.mudo = false; const v = () => this.acorda(); for (const e of ['pointerup', 'touchend', 'click', 'keydown']) addEventListener(e, v, { passive: true }); }
  /** iPhone: sessão de reprodução ignora a chave de silêncio; retoma sempre que não estiver tocando. */
  acorda() {
    if (!this.pronto) this.monta();
    if (this.c && this.c.state !== 'running' && !this.dorme) this.c.resume().catch(() => {});
  }
  monta() {
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch { /* só Safari */ }
    const c = (this.c = new A({ latencyHint: 'interactive' })); this.pronto = true;
    const comp = c.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 5; this.mestre = this.ganho(1.15, comp); comp.connect(c.destination);
    this.fx = this.ganho(1, this.mestre); this.musica = this.ganho(0, this.mestre);
    const n = c.sampleRate * 2, b = (this.ruido = c.createBuffer(1, n, c.sampleRate)), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    // Motor: duas ondas graves + ruído, abertas por um filtro que segue o giro.
    this.mG = this.ganho(0, this.fx); const f = (this.mF = c.createBiquadFilter()); f.type = 'lowpass'; f.frequency.value = 300; f.Q.value = 2.5; f.connect(this.mG);
    this.m1 = this.osc('sawtooth', 50, this.ganho(0.5, f)); this.m2 = this.osc('square', 25, this.ganho(0.32, f)); this.m3 = this.osc('sawtooth', 75, this.ganho(0.2, f));
    this.pneu = this.laco('bandpass', 1500, 6); this.pneu2 = this.laco('bandpass', 2300, 9); this.vento = this.laco('highpass', 1400, 0.4); this.mar = this.laco('lowpass', 520, 0.3); this.jato = this.laco('bandpass', 900, 0.8); this.chuva = this.laco('highpass', 2300, 0.3); this.chuva2 = this.laco('lowpass', 620, 0.3);
    this.sG = this.ganho(0, this.fx); const sf = c.createBiquadFilter(); sf.type = 'bandpass'; sf.frequency.value = 1100; sf.Q.value = 0.7; sf.connect(this.sG); this.s1 = this.osc('sawtooth', 700, sf); this.s2 = this.osc('square', 705, this.ganho(0.3, sf));
    this.bG = this.ganho(0, this.fx); this.osc('square', 392, this.bG); this.osc('square', 494, this.bG);
    const eco = c.createDelay(1); eco.delayTime.value = 0.29; const re = this.ganho(0.34, eco); eco.connect(re); this.eco = this.ganho(0.5, eco); eco.connect(this.musica);
    this.passoM = 0; this.prox = 0; this.acorda();
  }
  ganho(v, para) { const g = this.c.createGain(); g.gain.value = v; g.connect(para); return g; }
  osc(t, f, para) { const o = this.c.createOscillator(); o.type = t; o.frequency.value = f; o.connect(para); o.start(); return o; }
  laco(tipo, f, q) { const s = this.c.createBufferSource(), k = this.c.createBiquadFilter(); s.buffer = this.ruido; s.loop = true; k.type = tipo; k.frequency.value = f; k.Q.value = q; const g = this.ganho(0, this.fx); s.connect(k); k.connect(g); s.start(0, Math.random()); return { g, f: k }; }
  vai(p, v, t = 0.06) { p.setTargetAtTime(v, this.c.currentTime, t); }
  /** Nota curta: ondas com ataque e queda. */
  nota(tipo, f, t, dur, vol, para = this.fx, { ate = f, filtro = 0, at = 0.005 } = {}) {
    const c = this.c, o = c.createOscillator(), g = c.createGain(); o.type = tipo; o.frequency.setValueAtTime(f, t); if (ate !== f) o.frequency.exponentialRampToValueAtTime(Math.max(20, ate), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + at); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    if (filtro) { const k = c.createBiquadFilter(); k.type = 'lowpass'; k.Q.value = 5; k.frequency.setValueAtTime(filtro, t); k.frequency.exponentialRampToValueAtTime(Math.max(120, filtro * 0.22), t + dur); o.connect(k); k.connect(g); } else o.connect(g);
    g.connect(para); o.start(t); o.stop(t + dur + 0.02); return g;
  }
  chiado(t, dur, vol, tipo, f, para = this.fx) { const c = this.c, s = c.createBufferSource(), k = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.ruido; k.type = tipo; k.frequency.value = f; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); s.connect(k); k.connect(g); g.connect(para); s.start(t, Math.random()); s.stop(t + dur + 0.02); }
  get ok() { return this.pronto && this.c && !this.dorme; }

  passo(m, dt) {
    if (!this.ok) return; const J = m.jogador, c = J.carro && J.estado !== 'fim' ? J.carro : null; this.ouvinte = { x: J.x, z: J.z };
    if (c) {
      // Marchas: o giro sobe e cai em degraus, então o tom acompanha a velocidade como num carro de verdade.
      const v = Math.abs(c.vf), n = [0, 9, 18, 29, 42, 90], g = v>=90 ? 4 : n.findIndex((q, i) => v < n[i + 1]), r = limitar((v - n[g]) / (n[g + 1] - n[g]), 0, 1), mar = c.e.nautico, rpm = mar ? .26 + Math.min(.6, v / 42) + Math.max(0, c.ctl.acel) * .14 + (c.noAr ? .22 : 0) : c.tipo==="aviao" ? .28 + Math.min(.72,v/95) : 0.24 + r * 0.62 + Math.max(0, c.ctl.acel) * 0.12 + (c.noAr ? 0.2 : 0), f = (c.tipo==='jetski'?88:c.tipo==='traineira'?21:mar?46:c.tipo==='moto'?76:c.tipo==='aviao'?32:c.tipo === 'esportivo' ? 52 : c.tipo === 'picape' ? 34 : 42) * (0.75 + rpm * 1.75);
      this.vai(this.m1.frequency, f, 0.05); this.vai(this.m2.frequency, f / 2, 0.05); this.vai(this.m3.frequency, f * 1.503, 0.05); this.vai(this.mF.frequency, 260 + rpm * 1500 + (c.ctl.acel > 0 ? 700 : 0), 0.06); this.vai(this.mG.gain, c.vida <= 0 ? 0 : 0.13 + rpm * 0.12 + (c.ctl.acel > 0 ? 0.06 : 0));
      const desl = c.noAr || mar ? 0 : limitar((Math.abs(c.vl) - 2.4) / 9, 0, 1) + (c.luzFreio && v > 9 && c.ctl.freioMao ? 0.25 : 0); this.vai(this.pneu.g.gain, desl * 0.34, 0.04); this.vai(this.pneu2.g.gain, desl * 0.2, 0.04); this.vai(this.pneu.f.frequency, 1050 + v * 16 + acaso(-60, 60), 0.05);
      this.vai(this.vento.g.gain, mar ? limitar(v / 26, 0, 1) * (c.noAr ? 0.05 : 0.17) : limitar(v / 60, 0, 1) ** 2 * 0.1); this.vai(this.jato.g.gain, c.usandoNitro ? 0.4 : 0, 0.05); this.vai(this.jato.f.frequency, 700 + v * 22);
    } else { for (const g of [this.mG, this.pneu.g, this.pneu2.g, this.vento.g, this.jato.g, this.bG]) this.vai(g.gain, 0, 0.09); }
    this.vai(this.mar.g.gain, (J.x > 520 && J.x < 1100 ? limitar(1 - (dentroIlha(J.x, J.z) - 6) / 60, 0.08, 1) : limitar((J.x - 190) / 150, 0, 1)) * (J.mergulho > 0.6 ? 0.25 : 1) * (0.1 + 0.05 * Math.sin(m.tempo * 0.7)), 0.2);
    // Chuva: chiado aberto na rua, abafado e grave debaixo de um teto.
    const ch = m.clima?.chuva || 0, teto = m.clima?.casa || (c && !c.e.duas && !c.e.nautico && c.tipo !== 'conversivel') ? 1 : 0; this.vai(this.chuva.g.gain, ch * (teto ? 0.022 : 0.075), 0.3); this.vai(this.chuva2.g.gain, ch * (teto ? 0.2 : 0.11), 0.3);
    let d = 1e9; for (const p of m.frota.lista) if (p.papel === 'perseguicao' || p.papel === 'equipe') d = Math.min(d, dist(p.x - J.x, p.z - J.z));
    this.vai(this.sG.gain, d < 220 ? 0.15 / (1 + d / 24) + 0.012 : 0, 0.1); const u = d < 34 ? Math.abs(((m.tempo * 3.4) % 1) * 2 - 1) : 0.5 - 0.5 * Math.cos(m.tempo * 1.9); this.vai(this.s1.frequency, 640 + u * 720, 0.02); this.vai(this.s2.frequency, 645 + u * 722, 0.02);
    const toca = !!c && this.estacao < RADIOS.length && J.estado !== 'fim'; this.vai(this.musica.gain, toca ? 0.72 : 0, 0.12); if (toca) this.sequencia();
  }
  sequencia() {
    const R = RADIOS[this.estacao], c = this.c, d = 60 / R.bpm / 4; if (this.prox < c.currentTime - 0.3 || this.troca) { this.prox = c.currentTime + 0.05; this.troca = false; this.passoM = 0; }
    while (this.prox < c.currentTime + 0.16) {
      const s = this.passoM++, k = s % 16, comp = Math.floor(s / 16), ac = R.acordes[Math.floor(comp / 2) % R.acordes.length], t = this.prox, M = this.musica, cheio = comp % 16 >= 2; this.prox += d;
      if (R.bumbo[k] === 'x' && comp % 16 !== 15) this.nota('sine', 150, t, 0.24, R.suave ? 0.5 : 0.85, M, { ate: 42 });
      if (R.caixa[k] === 'x' && cheio) { if (R.suave) this.chiado(t, 0.05, 0.16, 'bandpass', 2600, M); else { this.chiado(t, 0.2, 0.36, 'highpass', 1300, M); this.nota('triangle', 210, t, 0.12, 0.3, M, { ate: 130 }); } }
      if (R.chimbal[k] === 'x') this.chiado(t, k % 4 === 2 ? 0.07 : 0.03, R.suave ? 0.05 : 0.1, 'highpass', 7500, M);
      const b = R.baixo[k]; if (b !== null) this.nota(R.suave ? 'triangle' : 'sawtooth', HZ(R.raiz - 12 + ac[0] + b), t, d * (R.suave ? 2.4 : 0.92), R.suave ? 0.42 : 0.3, M, { filtro: R.suave ? 700 : 950 });
      if (k === 0 && comp % 2 === 0) for (const n of ac) for (const de of [-0.06, 0.06]) this.nota('sawtooth', HZ(R.raiz + 12 + n + de), t, d * 31, 0.045 * R.almofada, M, { filtro: 1500, at: d * 3 });
      if (cheio && comp % 8 >= 2 && (k % 2 === 0 || R.bpm > 120)) { const n = ac[(k >> 1) % ac.length] + (k % 8 > 3 ? 12 : 0); const g = this.nota(R.suave ? 'sine' : 'square', HZ(R.raiz + 24 + n), t, d * 1.6, 0.05 * R.arpejo, M, { filtro: R.suave ? 0 : 2600 }); g.connect(this.eco); }
      // Melodia que se inventa sobre o acorde, em pares de compassos.
      if (cheio && comp % 8 >= 4 && [0, 3, 6, 10, 12].includes(k)) { if (comp % 2 === 0 || !this.mel) (this.mel ||= {})[k] = sorteia([...ac, ac[1] + 12, ac[0] + 12]); const n = this.mel?.[k]; if (n !== undefined) { const g = this.nota(R.suave ? 'triangle' : 'sawtooth', HZ(R.raiz + 24 + n), t, d * 2.6, 0.075, M, { filtro: R.suave ? 0 : 3200, at: 0.02 }); g.connect(this.eco); } }
    }
  }
  trocaRadio() { this.estacao = (this.estacao + 1) % (RADIOS.length + 1); this.troca = true; this.mel = null; if (this.ok) { this.chiado(this.c.currentTime, 0.22, 0.12, 'bandpass', 2400); } }
  nomeRadio() { return this.estacao < RADIOS.length ? RADIOS[this.estacao].nome : 'Rádio desligada'; }
  pausa(on) { this.dorme = on; if (!this.c) return; if (on) this.c.suspend(); else this.c.resume().catch(() => {}); }

  vol(x, z, a = 26) { return this.ouvinte ? 1 / (1 + dist(x - this.ouvinte.x, z - this.ouvinte.z) / a) ** 1.5 : 1; }
  batida(f, x, z) { if (!this.ok || this.c.currentTime < (this.ub || 0)) return; this.ub = this.c.currentTime + 0.07; const v = limitar(f / 26, 0.06, 1) * this.vol(x, z), t = this.c.currentTime; this.chiado(t, 0.12 + v * 0.32, v * 0.9, 'lowpass', 900 + v * 2600); this.nota('triangle', 120, t, 0.2, v * 0.7, this.fx, { ate: 38 }); if (v > 0.35) this.chiado(t + 0.05, 0.5, v * 0.18, 'highpass', 4200); }
  /** Tiro: estalo agudo, corpo grave e uma cauda que imita o eco entre os prédios. */
  tiro(id, x, z) {
    if (!this.ok) return; const t = this.c.currentTime, v = this.vol(x, z, 46), [g, f, d, h] = { pistola: [0.75, 2100, 0.13, 165], metralha: [0.5, 2700, 0.09, 210], escopeta: [1.05, 1300, 0.24, 105] }[id];
    this.chiado(t, 0.018, v * g, 'highpass', 3600); this.chiado(t, d, v * g * 1.1, 'lowpass', f); this.nota('triangle', h, t, d * 0.9, v * g * 0.8, this.fx, { ate: 42 }); this.chiado(t + 0.07, id === 'metralha' ? 0.22 : 0.55, v * g * 0.16, 'bandpass', 620);
  }
  soco(x, z, k = 1) { if (!this.ok) return; const t = this.c.currentTime, v = this.vol(x, z) * k; this.nota('sine', 150, t, 0.11, v * 0.75, this.fx, { ate: 46 }); this.chiado(t, 0.05, v * 0.5, 'bandpass', 900); }
  golpe() { if (this.ok) this.chiado(this.c.currentTime + 0.05, 0.1, 0.13, 'bandpass', 1300); }
  saca() { if (this.ok) { const t = this.c.currentTime; this.chiado(t, 0.035, 0.2, 'highpass', 2600); this.nota('square', 900, t + 0.05, 0.02, 0.05); } }
  vazio() { if (this.ok) this.nota('square', 1500, this.c.currentTime, 0.018, 0.09); }
  recarrega(d) { if (!this.ok) return; const t = this.c.currentTime; for (const [k, f] of [[0.15, 1700], [0.62, 1200], [0.88, 2300]]) { this.chiado(t + d * k, 0.04, 0.24, 'bandpass', f); this.nota('square', f * 0.4, t + d * k, 0.025, 0.05); } }
  item() { this.toca([76, 83, 88], 'triangle', 0.13, 0.055, 0.16); }
  /** Susto curto de pedestre; no máximo um a cada meio segundo. */
  grito(x, z, fem) { if (!this.ok || this.c.currentTime < (this.ug || 0)) return; const t = this.c.currentTime, f = (fem ? 620 : 330) * acaso(0.9, 1.15), v = this.vol(x, z, 14) * 0.11; this.ug = t + 0.5; this.nota('sawtooth', f, t, 0.34, v, this.fx, { ate: f * 0.72, filtro: 2400, at: 0.04 }); this.nota('triangle', f * 2.02, t, 0.28, v * 0.6, this.fx, { ate: f * 1.4, at: 0.04 }); }
  objeto(x, z) { if (!this.ok) return; const t = this.c.currentTime, v = this.vol(x, z); this.nota('square', acaso(140, 260), t, 0.09, v * 0.16, this.fx, { ate: 70 }); this.chiado(t, 0.1, v * 0.26, 'bandpass', 1800); }
  explosao(x, z) { if (!this.ok) return; const t = this.c.currentTime, v = this.vol(x, z, 60); this.chiado(t, 1.6, v * 1.1, 'lowpass', 700); this.nota('sine', 90, t, 1.1, v, this.fx, { ate: 24 }); }
  buzina(x, z) { if (!this.ok) return; const t = this.c.currentTime, v = this.vol(x, z) * 0.09, f = acaso(330, 460); for (const d of [0, 0.22]) { this.nota('square', f, t + d, 0.17, v); this.nota('square', f * 1.26, t + d, 0.17, v); } }
  buzinaJogador(on) { if (this.ok) this.vai(this.bG.gain, on ? 0.09 : 0, 0.015); }
  toca(l, tipo = 'square', v = 0.1, p = 0.09, dur = 0.16) { if (!this.ok) return; const t = this.c.currentTime; l.forEach((n, i) => this.nota(tipo, HZ(n), t + i * p, dur, v)); }
  /** Trovão: estalo distante e um ronco comprido, depois do clarão. */
  trovao(espera, v) { if (!this.ok) return; const t = this.c.currentTime + espera; this.chiado(t, 0.5, v * 0.3, 'bandpass', 420); this.chiado(t + 0.12, 3.4, v * 0.75, 'lowpass', 190); this.nota('sine', 58, t + 0.1, 2.4, v * 0.35, this.fx, { ate: 26, at: 0.2 }); }
  /** Corpo ou casco batendo na água. */
  respingo(x, z) { if (!this.ok || this.c.currentTime < (this.ur || 0)) return; const t = this.c.currentTime, v = this.vol(x, z); this.ur = t + 0.12; this.chiado(t, 0.5, v * 0.5, 'bandpass', 900); this.chiado(t + 0.05, 0.8, v * 0.22, 'highpass', 2400); }
  porta() { if (this.ok) { const t = this.c.currentTime; this.chiado(t + 0.12, 0.09, 0.3, 'lowpass', 700); this.nota('triangle', 110, t + 0.12, 0.1, 0.3, this.fx, { ate: 60 }); } }
  pulo() { if (this.ok) this.chiado(this.c.currentTime, 0.08, 0.08, 'bandpass', 700); }
  estrela() { this.toca([76, 71], 'sawtooth', 0.09, 0.11); } livre() { this.toca([67, 72, 76], 'triangle', 0.16); } missao() { this.toca([57, 64, 69, 76], 'sawtooth', 0.09, 0.08, 0.3); }
  bipe(alto) { this.toca([alto ? 88 : 76], 'square', 0.09, 0, alto ? 0.3 : 0.14); } venceu() { this.toca([69, 73, 76, 81, 76, 81, 85], 'sawtooth', 0.1, 0.1, 0.34); } falhou() { this.toca([64, 60, 57, 52], 'sawtooth', 0.09, 0.15, 0.3); }
  fim() { this.toca([57, 53, 50, 45], 'triangle', 0.2, 0.22, 0.6); } dinheiro() { this.toca([88, 93], 'square', 0.045, 0.06, 0.1); }
}
