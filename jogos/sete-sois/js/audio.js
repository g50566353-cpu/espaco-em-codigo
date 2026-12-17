// Áudio 100% procedural (Web Audio API): trilhas em loop com ritmos brasileiros e efeitos sonoros.
// Nada de música existente: as melodias são geradas a partir de escalas e células rítmicas.

const NOTE = n => 440 * Math.pow(2, (n - 69) / 12);

// Trilhas: escala (graus em semitons), tom (MIDI), andamento e "células" de 16 semicolcheias.
const TRACKS = {
  titulo: { bpm: 104, root: 62, scale: [0, 2, 4, 5, 7, 9, 11], style: 'samba', prog: [0, 5, 3, 4] },
  hub: { bpm: 96, root: 62, scale: [0, 2, 4, 5, 7, 9, 11], style: 'choro', prog: [0, 3, 4, 0, 5, 1, 4, 0] },
  amazonia: { bpm: 80, root: 57, scale: [0, 3, 5, 7, 10], style: 'mata', prog: [0, 0, 5, 3] },
  rio: { bpm: 100, root: 64, scale: [0, 2, 4, 5, 7, 9, 11], style: 'samba', prog: [0, 3, 1, 4, 0, 5, 1, 4] },
  treino: { bpm: 112, root: 60, scale: [0, 2, 4, 5, 7, 9, 10], style: 'baiao', prog: [0, 3, 4, 0] },
  carnaval: { bpm: 140, root: 62, scale: [0, 2, 4, 5, 7, 9, 11], style: 'frevo', prog: [0, 4, 0, 4, 3, 0, 4, 0] },
  lencois: { bpm: 116, root: 57, scale: [0, 2, 4, 5, 7, 9, 10], style: 'boi', prog: [0, 6, 0, 4, 0, 6, 3, 4] },
  // chamamé da fronteira (Foz do Iguaçu): compasso de três tempos, 12 semicolcheias ('passos')
  pantanal: { bpm: 108, root: 62, scale: [0, 2, 4, 5, 7, 9, 11], style: 'cururu', passos: 12, prog: [0, 3, 4, 0, 0, 3, 4, 4] },
  cataratas: { bpm: 138, root: 65, scale: [0, 2, 4, 5, 7, 9, 11], style: 'chamame', passos: 12, prog: [0, 4, 4, 0, 3, 0, 4, 0] },
  // xaxado do sertão: zabumba, triângulo, a pisada das alpercatas e o pífano em modo nordestino (quarta aumentada e sétima menor)
  sertao: { bpm: 126, root: 57, scale: [0, 2, 4, 6, 7, 9, 10], style: 'xaxado', prog: [0, 0, 6, 0, 3, 6, 4, 0] },
  // castelo da Cuca: modo frígio com terça maior (soa misterioso), andamento lento de mata fechada
  castelo: { bpm: 90, root: 50, scale: [0, 1, 4, 5, 7, 8, 10], style: 'mata', prog: [0, 1, 0, 5, 0, 1, 6, 0] },
  // festa do final: baião de São João, maior e animado
  festa: { bpm: 128, root: 64, scale: [0, 2, 4, 5, 7, 9, 10], style: 'baiao', prog: [0, 3, 4, 0, 0, 3, 4, 0] },
  chefe: { bpm: 126, root: 55, scale: [0, 1, 4, 5, 7, 8, 10], style: 'maracatu', prog: [0, 1, 0, 5] },
};
// silêncio em WAV para destravar o som no iPhone com a chave de silêncio (observação 0009)
const SILENT = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=';

export class Audio {
  constructor() {
    this.ctx = null; this.musicVol = 0.55; this.sfxVol = 0.8;
    this.track = null; this.nextTime = 0; this.step = 0; this.bar = 0;
    this.unlocked = false;
    const unlock = () => this.unlock();
    ['pointerdown', 'touchend', 'keydown', 'mousedown'].forEach(e => addEventListener(e, unlock, { passive: true }));
  }
  unlock() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      this.ctx = new AC();
      this.master = this.ctx.createGain(); this.master.connect(this.ctx.destination);
      this.mus = this.ctx.createGain(); this.mus.gain.value = this.musicVol * 0.5; this.mus.connect(this.master);
      this.sfx = this.ctx.createGain(); this.sfx.gain.value = this.sfxVol * 0.6; this.sfx.connect(this.master);
      // reverb curtinho para dar ar
      const conv = this.ctx.createConvolver(); const len = this.ctx.sampleRate * 1.2; const buf = this.ctx.createBuffer(2, len, this.ctx.sampleRate);
      for (let c = 0; c < 2; c++) { const d = buf.getChannelData(c); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3); }
      conv.buffer = buf; this.rev = this.ctx.createGain(); this.rev.gain.value = 0.18; this.rev.connect(conv); conv.connect(this.master);
      this.noiseBuf = this.ctx.createBuffer(1, this.ctx.sampleRate, this.ctx.sampleRate); const nd = this.noiseBuf.getChannelData(0); for (let i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
      this.timer = setInterval(() => this.schedule(), 50);
    }
    if (this.ctx.state !== 'running') this.ctx.resume();
    if (!this.htmlUnlock) { try { const a = new window.Audio(SILENT); a.loop = true; a.play().catch(() => {}); this.htmlUnlock = a; } catch (_) {} }
    this.unlocked = true;
  }
  setVolumes(m, s) { this.musicVol = m; this.sfxVol = s; if (this.ctx) { this.mus.gain.value = m * 0.5; this.sfx.gain.value = s * 0.6; } }
  play(name) { if (this.trackName === name) return; this.trackName = name; this.track = TRACKS[name] || null; this.step = 0; this.bar = 0; this.seed = name.length * 97; if (this.ctx) this.nextTime = this.ctx.currentTime + 0.1; }

  rnd() { this.seed = (this.seed * 16807) % 2147483647; return this.seed / 2147483647; }

  schedule() {
    if (!this.ctx || !this.track || this.ctx.state !== 'running') return;
    const tr = this.track, spb = 60 / tr.bpm / 4; // semicolcheia
    if (this.nextTime < this.ctx.currentTime) this.nextTime = this.ctx.currentTime + 0.05;
    while (this.nextTime < this.ctx.currentTime + 0.2) {
      this.playStep(tr, this.step, this.nextTime, spb);
      this.nextTime += spb * (this.step % 2 ? 0.92 : 1.08); // swing leve, a "ginga"
      this.step++; if (this.step % (tr.passos || 16) === 0) this.bar++;
    }
  }

  playStep(tr, step, t, spb) {
    const s = step % (tr.passos || 16), bar = this.bar;
    const chordDeg = tr.prog[bar % tr.prog.length];
    const sc = tr.scale, root = tr.root;
    const deg = (d) => root + sc[((d % sc.length) + sc.length) % sc.length] + 12 * Math.floor(d / sc.length);
    const chord = [deg(chordDeg), deg(chordDeg + 2), deg(chordDeg + 4)];
    const st = tr.style;
    // --- percussão ---
    if (st === 'samba' || st === 'choro') {
      if (s === 0 || s === 8) this.drum('surdo', t, s === 8 ? 1 : 0.6);
      if ([0, 3, 4, 7, 8, 11, 12, 14].includes(s)) this.drum('pandeiro', t, s % 4 === 0 ? 0.5 : 0.3);
      if (st === 'samba' && [2, 5, 10, 13].includes(s)) this.drum('tamborim', t, 0.35);
    } else if (st === 'baiao') {
      if (s === 0 || s === 6 || s === 8) this.drum('zabumba', t, s === 0 ? 1 : 0.7);
      if (s === 12) this.drum('zabumbaAgudo', t, 0.5);
      if (s % 2 === 0 || s % 4 === 3) this.drum('triangulo', t, s % 4 === 0 ? 0.25 : s % 2 ? 0.35 : 0.12);
    } else if (st === 'maracatu') {
      if ([0, 3, 6, 8, 10, 12, 14].includes(s)) this.drum('alfaia', t, s === 0 ? 1 : 0.6);
      if ([0, 2, 3, 5, 6, 8, 10, 11, 13, 14].includes(s)) this.drum('gongue', t, s % 4 === 0 ? 0.35 : 0.2, s % 4 === 0 ? 0 : 1);
      if (s % 2) this.drum('caixa', t, 0.2);
    } else if (st === 'frevo') {
      // frevo: surdo marcando, caixa repicando nas semicolcheias e pandeiro no contratempo
      if (s === 0 || s === 8) this.drum('surdo', t, s === 0 ? 1 : 0.8);
      if (s % 2 === 1 || s === 4 || s === 12) this.drum('caixa', t, s % 4 === 3 ? 0.32 : 0.2);
      if ([2, 6, 10, 14].includes(s)) this.drum('pandeiro', t, 0.3);
    } else if (st === 'boi') {
      // toada de bumba-meu-boi: zabumba grave, matracas repicando e pandeirão no contratempo
      if ([0, 6, 8, 14].includes(s)) this.drum('zabumba', t, s === 8 ? 1 : 0.7);
      this.drum('caixa', t, s % 4 === 0 ? 0.3 : s % 2 ? 0.12 : 0.2);
      if (s === 4 || s === 12) this.drum('pandeiro', t, 0.45);
    } else if (st === 'chamame') {
      // chamamé em três tempos: bordão no 1, rasqueado da viola no 2 e no 3 e o "arrastre" antes do 1
      if (s === 0) this.drum('zabumba', t, 0.5);
      if (s === 4 || s === 8) this.drum('caixa', t, 0.14);
      if (s === 10) this.drum('pandeiro', t, 0.22);
    } else if (st === 'cururu') {
      // cururu e siriri do Pantanal: mocho (tamborzinho de couro) no 1 e no 4, ganzá raspando e viola de cocho dedilhada
      if (s === 0 || s === 6) this.drum('tambor', t, s === 0 ? 0.6 : 0.4);
      if ([0, 2, 3, 5, 6, 8, 9, 11].includes(s)) this.drum('chocalho', t, s % 3 === 0 ? 0.16 : 0.09);
      if (s % 2 === 0) this.tone(NOTE(chord[(s / 2) % 3] + (s >= 6 ? 12 : 0)), t, spb * 2.6, 'triangle', 0.075, this.mus, 2400);
    } else if (st === 'xaxado') {
      // xaxado: zabumba no 1 e antes do 3, bacalhau (o agudo) no contratempo, triângulo aberto e fechado e a pisada no chão
      if (s === 0 || s === 3 || s === 8) this.drum('zabumba', t, s === 0 ? 1 : 0.65);
      if (s === 6 || s === 14) this.drum('zabumbaAgudo', t, 0.45);
      if (s % 2 === 0) this.drum('triangulo', t, s % 4 === 2 ? 0.35 : 0.12);
      if (s === 4 || s === 12) this.drum('pisada', t, 0.5);
    } else if (st === 'mata') {
      if (s === 0 || s === 10) this.drum('tambor', t, 0.5);
      if (s % 4 === 2) this.drum('chocalho', t, 0.18);
      if (this.rnd() < 0.04) this.bird(t);
    }
    // --- baixo ---
    if (st === 'baiao' || st === 'boi' ? [0, 6, 8].includes(s) : st === 'xaxado' ? [0, 3, 8].includes(s) : st === 'mata' ? s === 0 : st === 'chamame' ? s === 0 || s === 8 : st === 'cururu' ? s === 0 || s === 6 : [0, 8].includes(s) || (st === 'choro' && [6, 14].includes(s)))
      this.tone(NOTE(chord[s === 8 && st !== 'mata' ? 2 : 0] - 24), t, spb * 3, st === 'mata' ? 'sine' : 'triangle', 0.32, this.mus);
    // --- harmonia (cavaquinho / sanfona) ---
    const comp = st === 'cururu' ? [] : st === 'xaxado' ? [2, 6, 10, 14] : st === 'frevo' ? [0, 3, 6, 8, 11, 14] : st === 'boi' ? [0, 6, 8, 14] : st === 'chamame' ? [4, 6, 8] : st === 'choro' || st === 'samba' ? [2, 3, 6, 10, 11, 14] : st === 'baiao' ? [0, 4, 8, 12] : st === 'maracatu' ? [0, 8] : [0];
    if (comp.includes(s)) {
      const fole = st === 'baiao' || st === 'boi' || st === 'chamame' || st === 'xaxado';   // sanfona: onda quadrada abafada
      const wave = fole ? 'square' : st === 'mata' ? 'sine' : 'sawtooth';
      const len = st === 'mata' ? spb * 14 : st === 'chamame' ? spb * 1.6 : st === 'xaxado' ? spb * 1.1 : fole ? spb * 3 : st === 'frevo' ? spb * 0.6 : spb * 0.9;
      chord.forEach((n, i) => this.tone(NOTE(n), t + i * 0.008, len, wave, st === 'mata' ? 0.05 : 0.045, this.mus, fole ? 1800 : 2600));
    }
    // --- melodia (flauta) gerada por frase ---
    if (st !== 'maracatu' || bar % 2 === 1) {
      const dens = st === 'mata' ? 0.18 : st === 'choro' || st === 'frevo' ? 0.55 : 0.4;
      const strong = s % 4 === 0;
      if (this.rnd() < (strong ? dens + 0.25 : dens)) {
        if (this.melDeg === undefined) this.melDeg = 7;
        const stepDeg = Math.floor(this.rnd() * 5) - 2;
        this.melDeg = Math.max(3, Math.min(13, this.melDeg + stepDeg));
        if (strong && this.rnd() < 0.5) this.melDeg = chordDeg + 7 + [0, 2, 4][Math.floor(this.rnd() * 3)];
        const n = deg(this.melDeg) + 12;
        const len = spb * (st === 'mata' ? 4 : strong ? 2 : 1);
        if (st === 'chamame') {
          // a sanfona do chamamé canta em terças: a melodia e a voz uma terça abaixo
          this.flute(NOTE(n), t, len * 1.5, 'sanfona'); this.flute(NOTE(deg(this.melDeg - 2) + 12), t, len * 1.5, 'sanfona');
        } else if (st === 'xaxado') {
          // pífano da banda de pífanos: uma oitava acima e com o sopro mais tremido
          this.flute(NOTE(n + 12), t, len * 1.2, 'pifano');
        } else this.flute(NOTE(n), t, len, st === 'maracatu' ? 'square' : 'flute');
      }
    }
  }

  tone(f, t, len, type, vol, dest, lp = 0) {
    const c = this.ctx, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.value = f;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0008, t + len);
    let node = o;
    if (lp) { const fl = c.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = lp; o.connect(fl); node = fl; }
    node.connect(g); g.connect(dest || this.sfx);
    o.start(t); o.stop(t + len + 0.05);
  }
  flute(f, t, len, kind) {
    const c = this.ctx, o = c.createOscillator(), g = c.createGain(), vib = c.createOscillator(), vg = c.createGain();
    o.type = kind === 'square' ? 'square' : kind === 'sanfona' ? 'triangle' : 'sine'; o.frequency.value = f;
    vib.frequency.value = kind === 'pifano' ? 6.5 : 5.2; vg.gain.value = f * (kind === 'pifano' ? 0.012 : 0.008); vib.connect(vg); vg.connect(o.frequency);
    const v = kind === 'square' ? 0.04 : kind === 'sanfona' ? 0.07 : kind === 'pifano' ? 0.07 : 0.11;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.04); g.gain.setValueAtTime(v, t + len * 0.6); g.gain.exponentialRampToValueAtTime(0.0008, t + len + 0.1);
    o.connect(g); g.connect(this.mus); g.connect(this.rev);
    o.start(t); vib.start(t); o.stop(t + len + 0.15); vib.stop(t + len + 0.15);
  }
  noise(t, len, vol, f, q = 1, type = 'bandpass', dest) {
    const c = this.ctx, s = c.createBufferSource(), fl = c.createBiquadFilter(), g = c.createGain();
    s.buffer = this.noiseBuf; fl.type = type; fl.frequency.value = f; fl.Q.value = q;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0008, t + len);
    s.connect(fl); fl.connect(g); g.connect(dest || this.mus); s.start(t, Math.random() * 0.5); s.stop(t + len + 0.02);
  }
  drum(kind, t, v, alt = 0) {
    const c = this.ctx;
    const thump = (f0, f1, len, vol) => { const o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + len); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + len); o.connect(g); g.connect(this.mus); o.start(t); o.stop(t + len + 0.02); };
    switch (kind) {
      case 'surdo': thump(110, 55, 0.4, 0.6 * v); break;
      case 'zabumba': thump(130, 60, 0.3, 0.7 * v); break;
      case 'zabumbaAgudo': this.noise(t, 0.08, 0.4 * v, 2500, 2); break;
      case 'alfaia': thump(95, 50, 0.35, 0.75 * v); this.noise(t, 0.05, 0.2 * v, 900, 1); break;
      case 'tambor': thump(160, 90, 0.25, 0.4 * v); break;
      case 'pandeiro': this.noise(t, 0.07, 0.35 * v, 6500, 1.5); if (v > 0.4) thump(220, 140, 0.08, 0.2 * v); break;
      case 'tamborim': this.noise(t, 0.04, 0.4 * v, 4200, 4); break;
      case 'triangulo': this.tone(5400, t, v > 0.3 ? 0.35 : 0.06, 'sine', 0.06 * v / 0.35, this.mus); break;
      case 'gongue': this.tone(alt ? 820 : 600, t, 0.18, 'square', 0.05 * v / 0.35, this.mus, 2000); break;
      case 'caixa': this.noise(t, 0.05, 0.25 * v, 3000, 1); break;
      case 'chocalho': this.noise(t, 0.09, 0.3 * v, 7500, 2, 'highpass'); break;
      case 'pisada': this.noise(t, 0.07, 0.4 * v, 320, 1, 'lowpass'); thump(90, 60, 0.06, 0.25 * v); break;   // alpercata batendo no chão
    }
  }
  bird(t) { const c = this.ctx; for (let i = 0; i < 3; i++) { const o = c.createOscillator(), g = c.createGain(); const tt = t + i * 0.09; o.frequency.setValueAtTime(2400 + Math.random() * 800, tt); o.frequency.exponentialRampToValueAtTime(3600 + Math.random() * 900, tt + 0.06); g.gain.setValueAtTime(0.03, tt); g.gain.exponentialRampToValueAtTime(0.0008, tt + 0.08); o.connect(g); g.connect(this.mus); o.start(tt); o.stop(tt + 0.1); } }

  // ---------- efeitos ----------
  sfxPlay(name, opt = {}) {
    if (!this.ctx || this.ctx.state !== 'running') return;
    const t = this.ctx.currentTime, c = this.ctx;
    const sweep = (f0, f1, len, type = 'square', vol = 0.2) => { const o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + len); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + len); o.connect(g); g.connect(this.sfx); o.start(t); o.stop(t + len + 0.02); };
    switch (name) {
      case 'jump': { const k = opt.kind; const f = k === 'triple' ? 520 : k === 'double' ? 420 : k === 'back' || k === 'long' ? 360 : 330; sweep(f, f * 2.1, 0.16, 'square', 0.12); break; }
      case 'land': this.noise(t, 0.06, 0.15, 400, 1, 'lowpass', this.sfx); break;
      case 'coin': this.tone(1318, t, 0.08, 'square', 0.12, this.sfx); this.tone(1760, t + 0.07, 0.22, 'square', 0.12, this.sfx); break;
      case 'coin5': [1046, 1318, 1568, 2093].forEach((f, i) => this.tone(f, t + i * 0.05, 0.15, 'square', 0.1, this.sfx)); break;
      case 'ginga': { // berimbau: corda metálica com cabaça + caxixi
        const o = c.createOscillator(), g = c.createGain(), bp = c.createBiquadFilter();
        const f = [196, 220, 174][opt.step || 0];
        o.type = 'sawtooth'; o.frequency.setValueAtTime(f, t); o.frequency.linearRampToValueAtTime(f * 1.06, t + 0.08);
        bp.type = 'bandpass'; bp.frequency.setValueAtTime(700, t); bp.frequency.linearRampToValueAtTime(1500, t + 0.2); bp.Q.value = 6;
        g.gain.setValueAtTime(0.35, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.35);
        o.connect(bp); bp.connect(g); g.connect(this.sfx); o.start(t); o.stop(t + 0.4);
        this.noise(t, 0.08, 0.15, 7000, 2, 'highpass', this.sfx); break; }
      case 'hurt': sweep(600, 120, 0.3, 'sawtooth', 0.18); break;
      case 'stomp': sweep(300, 900, 0.1, 'square', 0.15); break;
      case 'hit': this.noise(t, 0.08, 0.35, 1500, 1, 'bandpass', this.sfx); sweep(500, 200, 0.1, 'square', 0.1); break;
      case 'gp': this.noise(t, 0.25, 0.5, 200, 0.7, 'lowpass', this.sfx); sweep(140, 45, 0.3, 'sine', 0.5); break;
      case 'spin': sweep(300, 1200, 0.25, 'triangle', 0.1); break;
      case 'splash': this.noise(t, 0.35, 0.4, 1200, 0.6, 'lowpass', this.sfx); break;
      case 'raio': [0, 4, 7, 12, 16, 19, 24].forEach((n, i) => { this.tone(NOTE(72 + n), t + i * 0.08, 0.35, 'square', 0.09, this.sfx); this.tone(NOTE(60 + n), t + i * 0.08, 0.35, 'triangle', 0.1, this.sfx); }); this.tone(NOTE(96), t + 0.6, 0.8, 'sine', 0.12, this.sfx); break;
      case 'aparece': [0, 7, 12, 19].forEach((n, i) => this.tone(NOTE(79 + n), t + i * 0.09, 0.4, 'sine', 0.12, this.sfx)); break;
      case 'fita': this.tone(NOTE(84 + (opt.n || 1)), t, 0.25, 'triangle', 0.18, this.sfx); break;
      case 'menu': this.tone(880, t, 0.06, 'square', 0.08, this.sfx); break;
      case 'ok': this.tone(660, t, 0.08, 'square', 0.1, this.sfx); this.tone(990, t + 0.06, 0.12, 'square', 0.1, this.sfx); break;
      case 'slam': sweep(90, 30, 0.6, 'sine', 0.8); this.noise(t, 0.5, 0.6, 300, 0.5, 'lowpass', this.sfx); break;
      case 'rugido': sweep(160, 70, 0.7, 'sawtooth', 0.25); break;
      case 'mola': sweep(220, 660, 0.18, 'sine', 0.25); this.noise(t, 0.08, 0.2, 300, 1, 'lowpass', this.sfx); break;
      case 'grab': this.noise(t, 0.05, 0.2, 2500, 2, 'bandpass', this.sfx); break;
      case 'quebra': this.noise(t, 0.2, 0.5, 900, 0.8, 'bandpass', this.sfx); break;
      case 'vida': [0, 4, 7, 12].forEach((n, i) => this.tone(NOTE(76 + n), t + i * 0.1, 0.3, 'triangle', 0.15, this.sfx)); break;
      case 'poder': [0, 5, 9, 12, 17].forEach((n, i) => this.tone(NOTE(70 + n), t + i * 0.06, 0.25, 'sawtooth', 0.06, this.sfx)); break;
      case 'bocada': this.noise(t, 0.06, 0.45, 900, 1.5, 'bandpass', this.sfx); sweep(260, 70, 0.12, 'square', 0.14); break;   // jacaré batendo a boca
      case 'relincho': { // relincho da Mula: tremido que sobe e cai
        const o = c.createOscillator(), g = c.createGain(), vib = c.createOscillator(), vg = c.createGain();
        o.type = 'sawtooth'; o.frequency.setValueAtTime(500, t); o.frequency.linearRampToValueAtTime(900, t + 0.25); o.frequency.exponentialRampToValueAtTime(260, t + 0.8);
        vib.frequency.value = 22; vg.gain.value = 60; vib.connect(vg); vg.connect(o.frequency);
        const bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1100; bp.Q.value = 1.2;
        g.gain.setValueAtTime(0.0, t); g.gain.linearRampToValueAtTime(0.22, t + 0.05); g.gain.exponentialRampToValueAtTime(0.001, t + 0.85);
        o.connect(bp); bp.connect(g); g.connect(this.sfx); o.start(t); vib.start(t); o.stop(t + 0.9); vib.stop(t + 0.9); break; }
      case 'sopro': this.noise(t, 0.6, 0.25, 600, 0.8, 'bandpass', this.sfx); sweep(180, 420, 0.5, 'sine', 0.06); break;   // redemoinho pegando o Tico
      case 'fogo': this.noise(t, 0.3, 0.3, 500, 0.7, 'lowpass', this.sfx); break;
      case 'bonk': sweep(250, 90, 0.15, 'square', 0.15); break;
      case 'roubo': [1760, 1318, 1046].forEach((f, i) => this.tone(f, t + i * 0.07, 0.12, 'square', 0.1, this.sfx)); break;   // moedas indo embora
      case 'cuspe': this.noise(t, 0.2, 0.35, 1800, 1.2, 'bandpass', this.sfx); sweep(700, 260, 0.16, 'sine', 0.12); break;
      case 'morte': [7, 4, 0, -5].forEach((n, i) => this.tone(NOTE(67 + n), t + i * 0.18, 0.3, 'triangle', 0.16, this.sfx)); break;
      case 'falar': this.tone(500 + Math.random() * 300, t, 0.04, 'square', 0.04, this.sfx); break;
    }
  }
}
