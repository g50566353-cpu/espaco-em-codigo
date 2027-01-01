// Os sons em volta: passarinhos, grilos, sapos, gaivotas, bichos perto, fonte da praça, folhas, trânsito e as aeronaves.
// Tudo é sintetizado na hora e sorteado a partir do passo do jogo; com o jogo parado, nada novo começa.
import { bioma, dentro, naCidade, naPonte, praca, rua, PIERES } from 'jogo/mapa.js';
import { dist, limitar, suave } from 'jogo/base.js';

const R = Math.random, entre = (a, b) => a + R() * (b - a);
/** Cada canto recebe o som (s), a hora de começar (t) e o destino (d), que já tem o volume e o lado certos. */
const CANTOS = {
  bemtevi: (s, t, d, k) => { s.nota('sine', 2500 * k, t, 0.13, 0.5, d, 3100 * k); s.nota('sine', 3000 * k, t + 0.17, 0.12, 0.45, d, 2850 * k); s.nota('sine', 3350 * k, t + 0.33, 0.26, 0.55, d, 2200 * k); },
  trinado: (s, t, d, k) => { const n = 5 + Math.floor(R() * 6); for (let i = 0; i < n; i++) s.nota('sine', (i % 2 ? 3900 : 3300) * k, t + i * 0.062, 0.055, 0.34, d, (i % 2 ? 3500 : 3800) * k); },
  assobio: (s, t, d, k) => { s.nota('sine', 2100 * k, t, 0.24, 0.4, d, 2500 * k); s.nota('sine', 2650 * k, t + 0.3, 0.2, 0.4, d, 2050 * k); s.nota('sine', 2300 * k, t + 0.56, 0.3, 0.36, d, 2380 * k); },
  pio: (s, t, d, k) => { for (let i = 0; i < 2 + R() * 3; i++) s.nota('sine', 4200 * k, t + i * 0.16, 0.06, 0.3, d, 3000 * k); },
  gaivota: (s, t, d, k) => { for (let i = 0; i < 3; i++) s.nota('sawtooth', 1250 * k, t + i * 0.3, 0.24, 0.12 * (1 - i * 0.2), d, 820 * k); },
  arara: (s, t, d, k) => { for (let i = 0; i < 2; i++) { s.nota('sawtooth', 900 * k, t + i * 0.34, 0.26, 0.2, d, 560 * k); s.chia(t + i * 0.34, 0.22, 0.16, 'bandpass', 1900, d); } },
  macaco: (s, t, d, k) => { for (let i = 0; i < 5; i++) s.nota('triangle', (420 + i * 60) * k, t + i * 0.17, 0.13, 0.34, d, (640 + i * 60) * k); },
  grilo: (s, t, d, k) => { for (let g = 0; g < 2 + R() * 3; g++) for (let i = 0; i < 4; i++) s.nota('sine', 4300 * k, t + g * 0.34 + i * 0.038, 0.03, 0.3, d); },
  sapo: (s, t, d, k) => { for (let i = 0; i < 2 + R() * 2; i++) { s.nota('sawtooth', 190 * k, t + i * 0.34, 0.16, 0.3, d, 130 * k); s.nota('square', 95 * k, t + i * 0.34, 0.14, 0.16, d, 70 * k); } },
  coruja: (s, t, d, k) => { s.nota('sine', 390 * k, t, 0.28, 0.5, d, 360 * k); s.nota('sine', 380 * k, t + 0.5, 0.16, 0.4, d, 370 * k); s.nota('sine', 385 * k, t + 0.74, 0.5, 0.5, d, 330 * k); },
  lobo: (s, t, d, k) => { s.nota('sine', 320 * k, t, 0.5, 0.3, d, 560 * k); s.nota('sine', 560 * k, t + 0.42, 1.2, 0.3, d, 470 * k); },
};
/** Voz de cada bicho, tocada de vez em quando por um que esteja perto. */
const grave = (f, a, n = 1, v = 0.4, dur = 0.5, tipo = 'sawtooth') => (s, t, d, k) => { for (let i = 0; i < n; i++) { s.nota(tipo, f * k, t + i * dur * 1.25, dur, v, d, a * k); } };
const VOZES = {
  180: grave(430, 240, 2, 0.34, 0.11), 181: (s, t, d, k) => { s.nota('triangle', 620 * k, t, 0.2, 0.34, d, 860 * k); s.nota('triangle', 850 * k, t + 0.17, 0.34, 0.34, d, 480 * k); }, 183: grave(900, 1300, 3, 0.14, 0.08, 'triangle'), 184: grave(700, 420, 2, 0.2, 0.16),
  186: (s, t, d, k) => { s.nota('sawtooth', 130 * k, t, 1.1, 0.55, d, 62 * k); s.chia(t, 1, 0.5, 'lowpass', 520, d); }, 187: (s, t, d, k) => { s.nota('sawtooth', 150 * k, t, 0.8, 0.5, d, 75 * k); s.chia(t, 0.7, 0.4, 'lowpass', 640, d); }, 188: (s, t, d, k) => { for (let i = 0; i < 4; i++) { s.nota('sawtooth', 120 * k, t + i * 0.24, 0.17, 0.42, d, 80 * k); s.chia(t + i * 0.24, 0.15, 0.3, 'lowpass', 600, d); } }, 189: (s, t, d, k) => { s.nota('sawtooth', 110 * k, t, 0.9, 0.5, d, 70 * k); s.chia(t, 0.8, 0.4, 'lowpass', 420, d); },
  190: (s, t, d, k) => { s.nota('sawtooth', 380 * k, t, 0.35, 0.3, d, 760 * k); s.nota('sawtooth', 740 * k, t + 0.3, 0.7, 0.3, d, 520 * k); }, 192: (s, t, d, k) => { for (let i = 0; i < 7; i++) s.nota('sawtooth', (880 - i * 70) * k, t + i * 0.085, 0.085, 0.2, d, (760 - i * 70) * k); }, 193: (s, t, d, k) => { s.nota('sawtooth', 175 * k, t, 0.95, 0.36, d, 135 * k); s.nota('triangle', 350 * k, t, 0.9, 0.14, d, 270 * k); }, 194: grave(190, 110, 3, 0.34, 0.12),
  195: (s, t, d, k) => { for (let i = 0; i < 7; i++) s.nota('sawtooth', (i % 2 ? 470 : 420) * k, t + i * 0.07, 0.08, 0.22, d); }, 196: grave(620, 900, 3, 0.2, 0.12), 198: CANTOS.macaco, 200: (s, t, d, k) => { for (let i = 0; i < 4; i++) s.nota('triangle', (i === 3 ? 900 : 620) * k, t + i * 0.16, i === 3 ? 0.24 : 0.07, 0.3, d, (i === 3 ? 620 : 540) * k); }, 201: grave(520, 380, 3, 0.2, 0.11), 202: grave(430, 330, 2, 0.2, 0.3), 203: CANTOS.arara, 204: grave(980, 820, 4, 0.16, 0.1), 205: CANTOS.coruja, 206: CANTOS.sapo,
};
/** Som dos passos em cada chão: [tipo do filtro, frequência, duração, volume, batida grave]. */
const PISO = { duro: ['bandpass', 1500, 0.045, 0.16, 120], grama: ['bandpass', 760, 0.085, 0.12, 0], areia: ['lowpass', 620, 0.12, 0.15, 0], neve: ['bandpass', 2300, 0.1, 0.12, 0], madeira: ['lowpass', 900, 0.05, 0.12, 190], dentro: ['bandpass', 1200, 0.035, 0.12, 150] };

export class Ambiente {
  constructor(som) {
    const s = (this.s = som), c = s.c; this.b = s.g(1.7, s.fx); this.t = 0; this.tb = 2; this.tn = 1; this.tv = 4; this.pe = 0; this.onde = { cid: 0, mato: 0, praia: 0, id: '' };
    const L = (t, f, q) => s.laco(t, f, q, this.b); this.folhas = L('bandpass', 620, 0.6); this.fonte = L('bandpass', 1900, 0.5); this.pingos = L('highpass', 4200); this.zum = L('lowpass', 130); this.neve = L('bandpass', 900, 3);
    // Dois carros do trânsito por vez, cada um com o seu lado e a sua altura.
    this.carros = [0, 1].map(() => { const p = c.createStereoPanner ? c.createStereoPanner() : null, g = s.g(0, p || this.b), f = c.createBiquadFilter(); p?.connect(this.b); f.type = 'lowpass'; f.frequency.value = 420; f.connect(g); const o = s.o('sawtooth', 60, s.g(0.5, f)), r = s.laco('bandpass', 900, 0.7, p || this.b); return { p, g, f, o, r }; });
    // Aeronave: turbina, motor e o bater das pás. O bater é um oscilador que abre e fecha o volume, então não depende dos quadros por segundo.
    const ar = (this.ar = { g: s.g(0, s.fx) }); ar.f = c.createBiquadFilter(); ar.f.type = 'lowpass'; ar.f.frequency.value = 700; ar.f.connect(ar.g); ar.m = s.g(0.3, ar.f); ar.o1 = s.o('sawtooth', 88, ar.m); ar.o2 = s.o('sawtooth', 89.4, ar.m); ar.corte = s.g(0, ar.g); ar.ch = s.laco('lowpass', 420, 0.8, ar.corte); ar.ch.g.gain.value = 1; ar.bate = s.g(0, ar.corte.gain); ar.pa = s.o('sawtooth', 12, ar.bate); ar.tg = s.g(0, ar.g); ar.tu = s.o('sine', 1400, ar.tg); ar.tu2 = s.o('sine', 2110, s.g(0.35, ar.tg));
    this.continuos = [this.folhas.g, this.fonte.g, this.pingos.g, this.zum.g, this.neve.g, ar.g, ...this.carros.flatMap((q) => [q.g, q.r.g])];
  }
  /** Saída com volume e lado: quem está à direita da câmera soa à direita, quem está longe soa baixo. */
  em(vol, x, z, max = 45) { const s = this.s, c = s.c, d = dist(x - s.ox, z - s.oz), v = vol * limitar(1 - d / max, 0, 1) ** 1.6; if (v < 0.004) return null; const g = c.createGain(); g.gain.value = v; if (c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = this.lado(x, z) * limitar(d / 6, 0, 1); g.connect(p); p.connect(this.b); } else g.connect(this.b); return g; }
  lado(x, z) { const s = this.s; return limitar(-Math.sin(Math.atan2(x - s.ox, z - s.oz) - (this.cam || 0)) * 0.75, -0.75, 0.75); }
  canta(n, vol, r = [8, 26]) { const s = this.s, a = R() * 6.283, d = entre(...r), o = this.em(vol, s.ox + Math.sin(a) * d, s.oz + Math.cos(a) * d, 60); if (o) CANTOS[n](s, s.c.currentTime + 0.03, o, entre(0.9, 1.12)); }
  /** Um passo no chão certo; o pé esquerdo e o direito soam um pouco diferentes. */
  pisa(chao, forca = 1) { const s = this.s, [t, f, d, v, b] = PISO[chao], k = entre(0.88, 1.14) * (++this.pe % 2 ? 1 : 0.93), q = s.c.currentTime; s.chia(q, d * entre(0.85, 1.2), v * forca * entre(0.8, 1.1), t, f * k, this.b); if (b) s.nota('sine', b * k, q, 0.06, 0.09 * forca, this.b, b * 0.55); else s.chia(q + 0.035, d * 0.7, v * 0.45 * forca, t, f * 1.5 * k, this.b); }
  chao(x, y, z) { if (PIERES.some((p) => x > p.x0 - 0.3 && x < p.x1 + 0.3 && z > p.z0 - 0.3 && z < p.z1 + 0.3 && y > 0.8)) return 'madeira'; if (naPonte(x, z, 1)) return 'duro'; const b = bioma(x, z); if (b && b.b.id === 'gelo' && b.w > 0.4) return 'neve'; if ((rua(x, z)?.d ?? 99) < 8) return 'duro'; if (Math.abs(x - praca.x) < 26 && Math.abs(z - praca.z) < 26) return 'areia'; if (dentro(x, z) < 34 || (b && b.b.id === 'deserto' && b.w > 0.4)) return 'areia'; return 'grama'; }

  passo(m, dt) {
    const s = this.s, J = m.jogador, c = J.carro, h = m.ceu.hora, sob = m.mar.sob, vai = (g, v, t = 0.4) => s.vai(g.gain, v, t); this.t += dt; this.cam = m.camera.a;
    const noite = h < 5.3 || h > 18.7, aurora = suave(5, 6, h) * suave(9.5, 7.5, h), costa = dentro(J.x, J.z), b = bioma(J.x, J.z), id = b && b.w > 0.45 ? b.b.id : '', cid = naCidade(J.x, J.z), alto = J.y > 22 ? suave(60, 22, J.y) : 1, v = c ? Math.hypot(c.vx, c.vz) : 0, abre = (sob ? 0 : 1) * alto * (c && c.e.fechado ? 0.45 : 1) * (1 - limitar(v / 30, 0, 0.7)); this.onde = { cid, costa, id };
    // Camadas que não param.
    const brisa = 0.6 + 0.4 * Math.sin(this.t * 0.37) * Math.sin(this.t * 0.13 + 1); vai(this.folhas.g, abre * brisa * (id === 'selva' || id === 'pinheiros' || id === 'bambu' ? 0.075 : id === 'gelo' || id === 'deserto' ? 0.02 : cid ? 0.018 : 0.045)); vai(this.neve.g, abre * (id === 'gelo' ? 0.06 * brisa : 0), 0.8); s.vai(this.neve.f.frequency, 700 + 420 * brisa, 0.5);
    const df = dist(J.x - praca.x, J.z - praca.z), pf = limitar(1 - df / 30, 0, 1) ** 2 * abre; vai(this.fonte.g, pf * 0.045); vai(this.pingos.g, pf * (0.009 + 0.004 * Math.sin(this.t * 7))); vai(this.zum.g, cid ? (noite ? 0.05 : 0.12) * abre : 0, 1);
    this.transito(m, c, abre); this.aeronave(m, c);
    if (sob) return;
    // Passarinhos de dia, mais animados de manhã; à noite, grilos, sapos e coruja.
    this.tb -= dt * (1 + aurora * 1.3); if (this.tb < 0) { this.tb = id === 'gelo' ? 9 : cid ? entre(1.5, 4) : entre(0.9, 3); if (!noite && abre > 0.15 && id !== 'gelo') { const praia = costa < 45, l = praia ? ['gaivota', 'gaivota', 'pio'] : id === 'selva' ? ['arara', 'macaco', 'assobio', 'trinado', 'trinado'] : id === 'savana' || id === 'deserto' ? ['pio', 'assobio'] : ['bemtevi', 'trinado', 'assobio', 'pio', 'trinado']; this.canta(l[Math.floor(R() * l.length)], 0.24 * abre); } }
    this.tn -= dt; if (this.tn < 0) { this.tn = entre(0.35, 1.1); if (noite && abre > 0.1 && id !== 'gelo') { this.canta('grilo', (cid ? 0.045 : 0.085) * abre, [5, 24]); if (id === 'pantano' && R() < 0.6) this.canta('sapo', 0.17 * abre); if ((id === 'pinheiros' || id === 'bambu' || !cid) && R() < 0.05) this.canta('coruja', 0.16 * abre, [14, 32]); if ((id === 'pinheiros' || id === 'savana') && R() < 0.02) this.canta('lobo', 0.14 * abre, [30, 44]); } }
    // Um bicho por perto de vez em quando se manifesta.
    this.tv -= dt; if (this.tv < 0) { this.tv = entre(2.6, 6.5); const l = m.bichos.lista.filter((q) => q.perto && VOZES[q.n] && dist(q.x - J.x, q.z - J.z) < 26 && Math.abs((q.y || 0) - J.y) < 12); if (l.length) { const q = l[Math.floor(R() * l.length)], o = this.em(0.3 * (c?.e.fechado ? 0.5 : 1), q.x, q.z, 30); if (o) VOZES[q.n](s, s.c.currentTime + 0.02, o, entre(0.93, 1.08) * (q.e && q.e < 0.8 ? 1.35 : 1)); } }
  }
  transito(m, meu, abre) {
    const s = this.s, J = m.jogador, l = []; for (const o of m.frota.lista) { if (o === meu || o.e.meio !== 'terra' || !o.e.som || Math.abs(o.v) < 0.8) continue; const d = dist(o.x - J.x, o.z - J.z); if (d < 38) l.push({ o, d }); } l.sort((a, b) => a.d - b.d);
    // Cada canal segue o mesmo carro enquanto ele estiver por perto; só troca depois de silenciar.
    for (const q of this.carros) { let a = l.find((k) => k.o === q.quem); if (!a && (q.calado = (q.calado || 0) + 1) > 12) { a = l.find((k) => !this.carros.some((w) => w.quem === k.o)); q.quem = a?.o; if (a) q.calado = 0; } else if (a) q.calado = 0;
      if (!a) { s.vai(q.g.gain, 0, 0.12); s.vai(q.r.g.gain, 0, 0.12); continue; } const o = a.o, v = Math.abs(o.v), n = (1 - a.d / 38) ** 2 * Math.max(abre, 0.25), perto = a.d > 0.5 ? ((o.vx * (J.x - o.x) + o.vz * (J.z - o.z)) / a.d) : 0, dop = 1 + limitar(perto / 110, -0.14, 0.14), g = ((v * 0.16) % 1) * 0.35 + limitar(v / o.e.vmax, 0, 1) * 0.5;
      s.vai(q.o.frequency, (40 + 80 * g) * o.e.som * dop, 0.1); s.vai(q.f.frequency, 260 + 640 * n, 0.1); s.vai(q.g.gain, n * 0.13, 0.1); s.vai(q.r.g.gain, n * limitar(v / 14, 0, 1) * 0.11, 0.1); if (q.p) s.vai(q.p.pan, this.lado(o.x, o.z), 0.1); }
  }
  aeronave(m, meu) {
    const s = this.s, A = this.ar, J = m.jogador; let q = null, n = 0; for (const o of m.frota.lista) if (o.giroH > 0.03) { const v = o === meu ? 1 : limitar(1 - dist(o.x - J.x, o.z - J.z) / 70, 0, 1) ** 2; if (v > n) { n = v; q = o; } } if (!q) { s.vai(A.g.gain, 0, 0.15); return; }
    const k = q.giroH, asa = !!q.e.asa, f = q === meu ? Math.max(0, q.ctl.acel, q.ctl.sobe) : 0, v = limitar(Math.abs(q.v) / q.e.vmax, 0, 1.2), e = s.vai.bind(s);
    e(A.g.gain, n * (0.3 + 0.7 * k) * (m.mar.sob ? 0.4 : 1) * (asa ? 0.2 : 0.36), 0.15);
    if (asa) { const r = k * (72 + 26 * v + 14 * f); e(A.o1.frequency, r, 0.25); e(A.o2.frequency, r * 1.016, 0.25); e(A.m.gain, 0.34 * k, 0.2); e(A.f.frequency, 380 + 500 * f + 420 * v, 0.25); e(A.ch.f.frequency, 900, 0.3); e(A.corte.gain, 0.12 * k + 0.08 * v, 0.2); e(A.bate.gain, 0.07 * k, 0.2); e(A.pa.frequency, 46 * k + 2, 0.2); e(A.tg.gain, 0.012 * k, 0.2); e(A.tu.frequency, 900 * k + 260 * f + 200, 0.4); e(A.tu2.frequency, 1380 * k + 300, 0.4); }
    else { e(A.o1.frequency, 30 + 24 * k, 0.25); e(A.o2.frequency, 31 + 24 * k, 0.25); e(A.m.gain, 0.15 * k, 0.2); e(A.f.frequency, 330 + 260 * f, 0.25); e(A.ch.f.frequency, 330 + 160 * f, 0.2); e(A.corte.gain, 0.3 * k, 0.2); e(A.bate.gain, 0.42 * k * (0.85 + 0.3 * f), 0.2); e(A.pa.frequency, 1.5 + 11 * k, 0.15); e(A.tg.gain, 0.022 * k, 0.2); e(A.tu.frequency, 500 + 1250 * k + 120 * f, 0.5); e(A.tu2.frequency, 800 + 1900 * k, 0.5); }
  }
}
