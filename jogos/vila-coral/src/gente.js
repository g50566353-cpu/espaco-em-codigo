// Pessoas: corpo animado do pacote, com parado, andar, correr, pular, sentar, acenar e nadar.
import * as THREE from 'three';
import { animado, clipesDe, modelo, U } from 'jogo/modelos.js';
import { amortece, difAng, limitar } from 'jogo/base.js';

const NOMES = { 1: 'Você', 2: 'Lia', 3: 'Caio', 4: 'Bia', 5: 'Ivo', 6: 'Luna', 7: 'Bento', 8: 'Rosa', 9: 'Davi', 10: 'Nina', 11: 'Tom', 12: 'Leo', 13: 'Eva', 14: 'Raul', 15: 'Tainá', 16: 'Gil', 17: 'Mara', 18: 'Paco', 19: 'Sol', 20: 'Cris', 21: 'Malu', 22: 'Otto', 23: 'Dora', 24: 'Zeca', 25: 'Jade', 26: 'André', 27: 'Ana', 28: 'Beto', 29: 'Mel', 30: 'Gui', 31: 'Yara' };
export const nomeDe = (n) => NOMES[n] || modelo(n)?.nome;
/** Nome de quem está na rua: o do morador, ou o do personagem. */
export const chama = (p) => p.povo?.nome || nomeDe(p.n);
const pulo = new Map();
/** O salto do pacote sobe o corpo por conta própria; no jogo quem sobe é a física, então o clipe fica só com a pose. */
const semSubir = (n) => { let c = pulo.get(n); if (!c) { const o = clipesDe(n).Pular; c = new THREE.AnimationClip('Pular2', o.duration, o.tracks.filter((t) => !t.name.endsWith('.position'))); pulo.set(n, c); } return c; };
const Q = new THREE.Quaternion(), EU = new THREE.Euler();

/** Cores da roupa escolhida para o personagem de camisa azul; null deixa a original. */
export const GUARDA = { troca: null };

export class Pessoa {
  /** povo: morador com cores próprias (povo.js); sem ele, a pessoa é o personagem original. */
  constructor(cena, n, x, y, z, a = 0, povo = null) {
    this.povo = povo; this.n = n; this.cena = cena; this.x = x; this.y = y; this.z = z; this.a = a; this.vel = 0; this.modo = 'pe'; this.alt = modelo(n).tam[1] * U; this.fase = Math.random() * 9; this.visivel = true; this.t = Math.random() * 10; this.veste(n);
  }
  veste(n) {
    if (this.corpo) this.cena.remove(this.corpo.grupo); this.n = n; this.alt = modelo(n).tam[1] * U; const c = (this.corpo = animado(n, this.povo?.troca || (n === 1 ? GUARDA.troca : null))); this.cena.add(c.grupo); this.mx = new THREE.AnimationMixer(c.grupo); const k = clipesDe(n);
    this.ac = { anda: this.mx.clipAction(k.Andar), corre: this.mx.clipAction(k.Correr), pula: this.mx.clipAction(semSubir(n)), senta: this.mx.clipAction(k.Sentar), acena: this.mx.clipAction(k.Acenar) };
    for (const q of Object.values(this.ac)) { q.play(); q.setEffectiveWeight(0); q.paused = false; } this.ac.senta.paused = true; this.ac.senta.time = 1.9; this.peso = { anda: 0, corre: 0, pula: 0, senta: 0, acena: 0 }; this.br = ['Braco.R', 'Braco.L', 'Tronco', 'Coxa.R', 'Coxa.L'].map((o) => c.osso(o)); this.cabeca = c.osso('Cabeca'); this.mexe = [...this.br, this.cabeca].filter(Boolean); this.base = this.mexe.map((o) => o.quaternion.clone());
    // Altura do assento na pose sentada, medida no modelo, para encostar no banco sem afundar.
    this.quadril = this.alt * 0.131; this.monta = null;
  }
  acena(t = 2.4) { this.tAcena = t; }
  some() { this.cena.remove(this.corpo.grupo); }
  /** nivel: detalhe do modelo; longe anima menos vezes por segundo. */
  passo(dt, nivel = 0) {
    const g = this.corpo.grupo; g.visible = this.visivel; if (!this.visivel) return; this.corpo.poeNivel(nivel); this.t += dt; this.tAcena = Math.max(0, (this.tAcena || 0) - dt); const v = Math.abs(this.vel), m = this.modo, al = { anda: 0, corre: 0, pula: 0, senta: 0, acena: 0 };
    if (m === 'senta') al.senta = 1; else if (m === 'ar') al.pula = 1; else if (m === 'nada') al.anda = 0.35; else if (v > 0.12) { const c = limitar((v - 2.4) / 1.6, 0, 1); al.anda = 1 - c; al.corre = c; } if (this.tAcena > 0 && m === 'pe') al.acena = 1;
    const k = amortece(m === 'ar' ? 16 : 10, dt); for (const n in al) { const p = (this.peso[n] += (al[n] - this.peso[n]) * k); this.ac[n].setEffectiveWeight(p < 0.004 ? 0 : p); }
    const e = 1.75 / this.alt; this.ac.anda.setEffectiveTimeScale(m === 'nada' ? 1.2 : limitar((v / 1.35) * e, 0.5, 2.6)); this.ac.corre.setEffectiveTimeScale(limitar((v / 4.4) * e, 0.7, 1.7));
    if (m === 'ar') { this.ac.pula.paused = true; this.ac.pula.time += (0.75 - this.ac.pula.time) * amortece(9, dt); } else if (this.peso.pula < 0.02) this.ac.pula.time = 0.35;
    // O animador só escreve no osso quando o valor muda; sem devolver a pose, os giros extras se somariam a cada quadro.
    this.mexe.forEach((o, i) => o.quaternion.copy(this.base[i])); this.mx.update(dt); this.mexe.forEach((o, i) => this.base[i].copy(o.quaternion)); g.position.set(this.x, this.y, this.z); g.rotation.set(0, this.a, 0);
    // Parado: respira. Nadando: corpo deitado e braçadas.
    const solto = 1 - Math.max(this.peso.anda, this.peso.corre, this.peso.pula, this.peso.senta); if (solto > 0.02 && m === 'pe') { const s = Math.sin(this.t * 1.9 + this.fase); this.br[0]?.quaternion.multiply(Q.setFromEuler(EU.set(0, 0, 0.035 * s * solto))); this.br[1]?.quaternion.multiply(Q.setFromEuler(EU.set(0, 0, -0.035 * s * solto))); this.cabeca?.quaternion.multiply(Q.setFromEuler(EU.set(0.02 * s, 0.12 * Math.sin(this.t * 0.6 + this.fase) * solto, 0))); }
    // Montado: as pernas abrem para os lados do banco e os braços vão à frente, em vez de atravessar o veículo ou o bicho.
    if (m === 'senta' && this.monta) { const [ab, cai, br] = this.monta, s = this.peso.senta; this.gira(this.br[3], 0, -ab * s, -cai * s); this.gira(this.br[4], 0, ab * s, cai * s); this.gira(this.br[0], -br * s, 0, 0); this.gira(this.br[1], -br * s, 0, 0); }
    // Trabalhando na terra: tronco para a frente e braços que mexem a enxada.
    this.tr = (this.tr || 0) + ((this.trab && m === 'pe' && v < 0.3 ? 1 : 0) - (this.tr || 0)) * amortece(4, dt); if (this.tr > 0.01) { const k = this.tr, s = Math.sin(this.t * 4.2); this.gira(this.br[2], (0.42 + 0.14 * s) * k, 0, 0); this.gira(this.br[0], (-0.95 + 0.3 * s) * k, 0, 0); this.gira(this.br[1], (-0.95 + 0.3 * s) * k, 0, 0); }
    this.deita = (this.deita || 0) + ((m === 'nada' ? 1 : 0) - (this.deita || 0)) * amortece(6, dt); if (this.deita > 0.01) { g.rotation.set(1.18 * this.deita + (this.incl || 0), this.a, 0, 'YXZ'); const r = this.t * 5.2; this.br[0]?.quaternion.multiply(Q.setFromEuler(EU.set(-2.6 + Math.sin(r) * 1.1, 0, 0)).slerp(ID, 1 - this.deita)); this.br[1]?.quaternion.multiply(Q.setFromEuler(EU.set(-2.6 - Math.sin(r) * 1.1, 0, 0)).slerp(ID, 1 - this.deita)); this.br[3]?.quaternion.multiply(Q.setFromEuler(EU.set(Math.sin(r * 2) * 0.4 * this.deita, 0, 0))); this.br[4]?.quaternion.multiply(Q.setFromEuler(EU.set(-Math.sin(r * 2) * 0.4 * this.deita, 0, 0))); }
  }
  /** Gira um osso em volta dos eixos do corpo (x lado, y cima, z frente), sem depender dos eixos do próprio osso. */
  gira(o, x, y, z) { if (!o) return; P.identity(); for (let a = o.parent; a && a !== this.corpo.grupo; a = a.parent) P.premultiply(a.quaternion); Q.setFromEuler(EU.set(x, y, z, 'ZYX')); o.quaternion.premultiply(P).premultiply(Q).premultiply(P.invert()); }
  vira(alvo, dt, taxa = 9) { this.a += difAng(this.a, alvo) * amortece(taxa, dt); }
}
const ID = new THREE.Quaternion(), P = new THREE.Quaternion();
