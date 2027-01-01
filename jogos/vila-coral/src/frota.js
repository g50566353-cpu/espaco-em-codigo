// Veículos de terra, água e ar, e as montarias. Uma física só, de brinquedo: firme, sem tombar e sem explodir.
import * as THREE from 'three';
import { animado, clipesDe, modelo, U } from 'jogo/modelos.js';
import { LANCHA, PESCA, VELEIRO, JET, SUB, CUPULA } from 'jogo/barcos.js';
import { CAMINHAO, letreiro, mexe } from 'jogo/bombeiros.js';
import { amortece, difAng, limitar, mistura, dist } from 'jogo/base.js';
import { alturaChao, empurrar, terreno, fundura, nivelAgua, ondaMar, piso, naPonte, rua, LIM } from 'jogo/mapa.js';

const T = (n, nome, vmax, acel, giro, op = {}) => ({ n, nome, vmax, acel, giro, meio: 'terra', fechado: true, som: 1, ...op });
export const TIPOS = {
  popular: T(80, 'Carro popular', 25, 9, 1.55), esportivo: T(81, 'Carro esportivo', 40, 16, 1.6, { som: 1.35 }), caminhonete: T(82, 'Caminhonete', 27, 9, 1.4, { som: 0.85 }), caminhao: T(83, 'Caminhão', 20, 5.5, 1.05, { som: 0.6 }), bombeiro: T(CAMINHAO, 'Caminhão dos bombeiros', 26, 8.5, 1.15, { som: 0.65, sirene: true, medida: [2.5, 3.3, 8] }),
  onibus: T(84, 'Ônibus', 20, 5.5, 1.0, { som: 0.55 }), van: T(85, 'Van', 23, 7.5, 1.3, { som: 0.8 }), moto: T(86, 'Moto', 33, 14, 1.9, { fechado: false, duas: true, som: 1.6, banco: [0, 3.5, 0.1], monta: [0.62, 0.1, 1.05] }), bicicleta: T(87, 'Bicicleta', 11, 5, 2.1, { fechado: false, duas: true, som: 0, banco: [0, 3.5, 0.1], monta: [0.45, 0.05, 1.05] }),
  ambulancia: T(88, 'Ambulância', 30, 10.5, 1.4, { sirene: true, som: 0.9 }), viatura: T(89, 'Viatura', 34, 12, 1.5, { sirene: true }), trator: T(90, 'Trator', 11, 5, 1.5, { som: 0.5 }),
  aviao: T(91, 'Avião', 46, 9, 0.85, { meio: 'ar', asa: true, som: 0.7, medida: [3.2, 4.05, 8.83] }), helicoptero: T(92, 'Helicóptero', 25, 9, 1.5, { meio: 'ar', som: 0.75, medida: [2.4, 2.9, 6] }),
  // Barcos: a linha d'água do modelo é y = 0. O assento (ou o lugar de pé) vem em metros.
  pesca: T(PESCA, 'Barco de pesca', 12, 4, 0.85, { meio: 'agua', fechado: false, som: 0.5, medida: [3.2, 3, 8.6], lugar: [0.1, 0.44, 0.62], pe: true, peso: 0.6 }), lancha: T(LANCHA, 'Lancha', 25, 10, 1.3, { meio: 'agua', fechado: false, som: 1.1, medida: [2.5, 2.4, 7.4], lugar: [0.5, 0.68, -0.05], monta: [0, 0, 0.9] }), veleiro: T(VELEIRO, 'Veleiro', 10, 2.8, 0.75, { meio: 'agua', fechado: false, som: 0, medida: [2.8, 3, 8.8], lugar: [0, 0.32, -3.62], pe: true, peso: 0.8 }),
  jet: T(JET, 'Moto aquática', 27, 13, 1.75, { meio: 'agua', fechado: false, som: 1.7, medida: [1.15, 1.2, 3.2], lugar: [0, 0.8, -0.3], monta: [0.62, 0.1, 1.05], peso: 1.5 }), submarino: T(SUB, 'Submarino', 11, 4.5, 1.05, { meio: 'sub', fechado: false, som: 0.45, medida: [2.6, 2.4, 6], lugar: [0, -0.18, 1.0] }),
  cavalo: T(192, 'Cavalo', 12, 9, 2.4, { bicho: true, fechado: false, som: 0, banco: [0, 4.65, 0], monta: [1.05, 0.35, 0.8] }), elefante: T(190, 'Elefante', 6, 4, 1.5, { bicho: true, fechado: false, som: 0, banco: [0, 5.8, -0.4], monta: [1.1, 0.45, 0.7] }),
};
export const CORES = { popular: ['red', [[0.82, 0.05, 0.06], [0.03, 0.2, 0.62], [0.9, 0.55, 0.02], [0.75, 0.78, 0.82], [0.03, 0.42, 0.2], [0.42, 0.09, 0.5]]], esportivo: ['sun', [[1, 0.72, 0.07], [0.82, 0.05, 0.06], [0.03, 0.2, 0.62]]], caminhonete: ['teal', [[0.01, 0.33, 0.35], [0.7, 0.18, 0.03], [0.1, 0.13, 0.2]]], van: ['white', [[0.94, 0.93, 0.85], [0.5, 0.72, 0.85], [0.93, 0.75, 0.4]]] };
const Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), X = new THREE.Vector3(1, 0, 0), Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3(0, 0, 1); let serie = 0;
/** Altura do submarino quando boia na tona: só a torre e o alto do casco ficam de fora. */
export const TONA = -0.2;
let vidro = null; const cupula = () => { vidro ||= [new THREE.SphereGeometry(CUPULA.r, 24, 14, 0, Math.PI * 2, 0, Math.PI * 0.53).rotateX(Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xbfeaf7, transparent: true, opacity: 0.26, roughness: 0.08, depthWrite: false })]; const o = new THREE.Mesh(...vidro); o.position.set(0, CUPULA.y, CUPULA.z - 0.12); o.renderOrder = 2; return o; };

/** Disco das pás girando: cinza claro, com o aro amarelo das pontas. */
const geoDisco = {}; function disco(grupo, osso, r, emPe) {
  const g = (geoDisco[r] ||= (() => { const g = new THREE.RingGeometry(r * 0.14, r, 40, 6), p = g.attributes.position, c = []; for (let i = 0; i < p.count; i++) { const q = Math.hypot(p.getX(i), p.getY(i)) / r > 0.95; c.push(...(q ? [1, 0.75, 0.2] : [0.22, 0.25, 0.3])); } g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); if (!emPe) g.rotateX(-Math.PI / 2); return g; })()), o = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false }));
  grupo.updateMatrixWorld(true); osso.getWorldPosition(o.position); grupo.worldToLocal(o.position); if (!emPe) o.position.y += 0.1; o.visible = false; o.renderOrder = 4; grupo.add(o); return o;
}
/** Espuma atrás dos barcos: bolinhas brancas que crescem e afundam. */
class Espuma {
  constructor(cena, n = 220) { this.n = n; this.l = []; const g = new THREE.SphereGeometry(0.5, 12, 6); this.m = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({ color: 0xf4fbff, roughness: 0.9 }), n); this.m.frustumCulled = false; this.m.count = 0; this.m.visible = false; this.o = new THREE.Object3D(); cena.add(this.m); }
  solta(x, z, vx, vz, r, vida) { if (this.l.length >= this.n) this.l.shift(); const q = Math.random(); this.l.push({ x: x + (q - 0.5) * 0.3, z: z + (((q * 7) % 1) - 0.5) * 0.3, vx, vz, r: r * (0.55 + 0.55 * ((q * 13) % 1)), t: 0, vida: vida * (0.7 + 0.5 * q) }); }
  /** A esteira sai dos dois lados da popa; andando rápido, a proa também levanta água. */
  barco(c, dt) {
    const v = Math.abs(c.v); if (v < 1.2) return; c.rastro = (c.rastro || 0) + v * dt; if (c.rastro < Math.max(0.5, v * 0.06)) return; c.rastro = 0; const S = Math.sin(c.a), C = Math.cos(c.a), k = limitar(v / 14, 0.25, 1) * limitar(c.W / 2.2, 0.6, 1.3), l = c.L * 0.5, w = c.W * 0.4;
    for (const s of [1, -1]) { const b = w * s; this.solta(c.x - S * l + C * b * 0.4, c.z - C * l - S * b * 0.4, C * s * 0.3 * k, -S * s * 0.3 * k, 0.3 + 0.25 * k, 0.9 + 0.7 * k); this.solta(c.x - S * l * 0.88 + C * b, c.z - C * l * 0.88 - S * b, C * s * 0.7 * k, -S * s * 0.7 * k, 0.34 + 0.4 * k, 1.1 + 1.2 * k); if (v > 6) this.solta(c.x + S * l * 0.45 + C * s * w * 1.25, c.z + C * l * 0.45 - S * s * w * 1.25, C * s * 2 * k, -S * s * 2 * k, 0.26 + 0.2 * k, 0.6); }
  }
  passo(dt) {   // o mar desenhado é plano, então a espuma fica no nível dele e não na onda que balança o barco
    this.l = this.l.filter((p) => (p.t += dt) < p.vida); this.m.count = this.l.length; this.m.visible = this.l.length > 0; if (!this.l.length) return;
    this.l.forEach((p, i) => { const f = p.t / p.vida, e = p.r * (0.5 + 1.3 * f), q = Math.exp(-1.6 * dt); p.x += p.vx * dt; p.z += p.vz * dt; p.vx *= q; p.vz *= q; this.o.position.set(p.x, nivelAgua(p.x, p.z) + 0.02, p.z); this.o.scale.set(e, Math.max(0.02, 0.34 * p.r * (1 - f)), e); this.o.updateMatrix(); this.m.setMatrixAt(i, this.o.matrix); }); this.m.instanceMatrix.needsUpdate = true;
  }
}

export class Veiculo {
  constructor(cena, tipo, x, z, a = 0, cor = null) {
    const e = (this.e = TIPOS[tipo]); if (!e) throw new Error('veículo ' + tipo); this.id = ++serie; this.tipo = tipo; this.cena = cena; const m = modelo(e.n), pinta = e.pinta || (cor && CORES[tipo] ? { [CORES[tipo][0]]: cor } : null); this.cor = cor;
    this.L = m.tam[2] * U; this.W = Math.min(m.tam[0] * U, e.asa ? 3.2 : 99); this.H = m.tam[1] * U; if (e.medida) [this.W, this.H, this.L] = e.medida; this.corpo = animado(e.n, pinta); cena.add(this.corpo.grupo); if (tipo === 'submarino') { this.vidro = cupula(); this.corpo.grupo.add(this.vidro); this.prop = this.corpo.osso('Propulsor'); } if (tipo === 'bombeiro') { this.placa = letreiro(); this.corpo.grupo.add(this.placa); }
    this.x = x; this.z = z; this.a = a; this.y = this.solo(x, z, 99); this.vx = this.vz = this.vy = 0; this.v = 0; this.dir = 0; this.roda = 0; this.inc = this.rol = 0; this.ctl = { acel: 0, dir: 0, freio: false, sobe: 0, turbo: false }; this.dono = null; this.noAr = false; this.t = Math.random() * 9; this.parado = 0; this.batida = 0;
    // Rodas: ossos dos eixos. As da frente também viram.
    this.eixos = m.ossos.map((o, i) => ({ o, i })).filter(({ o }) => /^Eixo/.test(o.n)).map(({ i }) => { const b = this.corpo.ossos[i], p = new THREE.Vector3(); this.corpo.grupo.updateMatrixWorld(true); b.getWorldPosition(p); this.corpo.grupo.worldToLocal(p); return { b, q: b.quaternion.clone(), frente: p.z > this.L * 0.12, r: Math.max(0.2, p.y) }; });
    this.helice = this.corpo.osso('Hélice'); this.rotor = this.corpo.osso('Rotor de cauda'); this.giroH = 0;
    // As duas hélices do avião giram em sentidos contrários; girando depressa, um disco claro cobre o lugar das pás.
    if (e.meio === 'ar') { this.motores = e.asa ? ['Motor E', 'Motor D'].map((n) => this.corpo.osso(n)) : []; this.discos = (e.asa ? this.motores : [this.helice]).map((b) => disco(this.corpo.grupo, b, e.asa ? 0.66 : 3.2, e.asa)); }
    if (e.bicho) { this.mx = new THREE.AnimationMixer(this.corpo.grupo); const k = clipesDe(e.n); this.ac = { Andar: this.mx.clipAction(k.Andar), Correr: this.mx.clipAction(k.Correr), Repouso: this.mx.clipAction(k.Repouso) }; for (const q of Object.values(this.ac)) q.play(); this.pesoB = { Andar: 0, Correr: 0, Repouso: 1 }; }
    // Círculos que cobrem o comprimento, para bater nas coisas.
    const r = Math.min(this.W * 0.5, 1.5), n = Math.max(1, Math.round(this.L / (r * (e.meio === 'ar' ? 1.05 : 1.7)))); this.rc = r * 0.95; this.pontos = Array.from({ length: n }, (_, i) => (n === 1 ? 0 : mistura(-this.L / 2 + r, this.L / 2 - r, i / (n - 1)))); this.pinta(0, 0);
  }
  solo(x, z, y = this.y) { return this.e.meio === 'agua' ? nivelAgua(x, z) : this.e.meio === 'sub' ? (y === 99 ? nivelAgua(x, z) + TONA : alturaChao(x, z)) : piso(x, z, y === 99 ? alturaChao(x, z) : y, 0.3); }
  get vf() { return this.vx * Math.sin(this.a) + this.vz * Math.cos(this.a); }
  some() { this.cena.remove(this.corpo.grupo); }
  /** Lugar do assento (ou do convés, para quem vai de pé) no mundo. */
  banco(o) { const b = this.e.banco, l = this.e.lugar; this.corpo.grupo.updateMatrixWorld(true); return this.corpo.grupo.localToWorld(l ? o.set(...l) : o.set(b[0] * U, b[1] * U, b[2] * U)); }

  fisica(dt) {
    const e = this.e, c = this.ctl; this.t += dt; this.batida = Math.max(0, this.batida - dt * 2); this.dir += (c.dir - this.dir) * amortece(e.duas ? 9 : 7, dt);
    const n = Math.max(1, Math.ceil((Math.hypot(this.vx, this.vz) * dt) / 0.35)); for (let k = 0; k < n; k++) (e.meio === 'ar' ? this.voa : e.meio === 'sub' ? this.mergulha : this.anda).call(this, dt / n);
  }
  anda(dt) {
    const e = this.e, c = this.ctl, s = Math.sin(this.a), q = Math.cos(this.a); let f = this.vx * s + this.vz * q, l = -this.vx * q + this.vz * s; const agua = e.meio === 'agua', vmax = e.vmax * (c.turbo ? 1.28 : 1);
    if (!this.noAr) {
      const r = c.acel * f < 0 ? 2.1 : 1; if (c.acel > 0) f += e.acel * c.acel * r * Math.max(0, 1 - Math.max(0, f) / vmax) * dt * (c.turbo ? 1.35 : 1); else if (c.acel < 0) f += e.acel * c.acel * r * (f > 0 ? 1 : Math.max(0, 1 + f / (vmax * 0.32))) * dt;
      const solta = c.acel ? 0.05 : agua ? 0.5 : 0.75; f *= Math.exp(-solta * dt); if (!c.acel && Math.abs(f) < 0.25) f *= Math.exp(-6 * dt); if (c.freio && !agua) f -= Math.sign(f) * Math.min(Math.abs(f), 15 * dt); if (f > vmax) f += (vmax - f) * amortece(1.4, dt);
      const ader = agua ? 1.5 : c.freio && Math.abs(f) > 6 ? 2.2 : 9; l *= Math.exp(-ader * dt);
      // De devagar vira fechado; em velocidade o volante endurece.
      const av = Math.abs(f), g = e.giro * limitar(av / (agua ? 5 : 3.4), 0, 1) * mistura(1, 0.42, limitar(av / 32, 0, 1)) * (c.freio ? 1.35 : 1); this.a -= this.dir * g * Math.sign(f || 1) * dt;
      // Ladeira puxa um pouco.
      if (!agua) f -= Math.sin(this.inc) * -6 * dt * (Math.abs(f) > 0.4 || c.acel ? 1 : 0);
    }
    const S = Math.sin(this.a), C = Math.cos(this.a); this.vx = f * S - l * C; this.vz = f * C + l * S; this.move(dt); this.v = f; if (!this.noAr) this.roda += (f * dt) / (this.eixos[0]?.r || 0.4);
    const h = agua ? nivelAgua(this.x, this.z) + ondaMar(this.x, this.z, this.t) * 0.8 : this.solo(this.x, this.z);
    if (agua) { this.y += (h - this.y) * amortece(5, dt); if (fundura(this.x, this.z) < 0.7) { this.volta(); } }
    else if (this.y > h + 0.12 || this.vy > 0.5) { this.vy -= 18 * dt; this.y += this.vy * dt; this.noAr = true; if (this.y <= h) { this.y = h; if (this.vy < -6) this.batida = Math.min(1, -this.vy / 16); this.vy = 0; this.noAr = false; } }
    else { const sobe = (h - this.y) / Math.max(dt, 1e-3); this.y = h > this.y ? this.y + (h - this.y) * amortece(22, dt) : h; this.vy = Math.abs(f) > 9 && sobe > 0 ? Math.min(sobe * 0.6, 5) : 0; if (this.vy < 0.8) this.vy = 0; this.noAr = false; }
    // Na água funda o carro não anda: quem cuida do resgate é o jogo.
    this.fundo = !agua && fundura(this.x, this.z) > 1 && this.y < nivelAgua(this.x, this.z) - 0.7;
  }
  /** Submarino: anda e vira devagar, sobe e desce, sem bater no fundo nem sair da água. */
  mergulha(dt) {
    const e = this.e, c = this.ctl; let f = this.vf; const alvo = c.acel * e.vmax * (c.turbo ? 1.45 : 1) * (c.acel < 0 ? 0.5 : 1); f += (alvo - f) * amortece(c.acel ? 1.1 : 0.8, dt); this.vy += (c.sobe * 4.2 - this.vy) * amortece(2, dt); this.a -= this.dir * e.giro * dt * (0.35 + 0.65 * limitar(Math.abs(f) / 4, 0, 1));
    this.vx = f * Math.sin(this.a); this.vz = f * Math.cos(this.a); this.move(dt); this.x = limitar(this.x, LIM.x0 + 8, LIM.x1 - 8); this.z = limitar(this.z, LIM.z0 + 8, LIM.z1 - 8); if (fundura(this.x, this.z) < 2.6) this.volta(); this.v = f; this.y += this.vy * dt; const chao = terreno(this.x, this.z) + 2, topo = nivelAgua(this.x, this.z) + TONA; if (this.y < chao) { this.y += (chao - this.y) * amortece(14, dt); this.vy = Math.max(0, this.vy); } if (this.y > topo) { this.y = topo; this.vy = Math.min(0, this.vy); } this.noAr = false; this.fundo = false;
  }
  voa(dt) {
    const e = this.e, c = this.ctl, chao = Math.max(this.solo(this.x, this.z), nivelAgua(this.x, this.z)), alto = this.y - chao; this.noAr = alto > 0.15; let f = this.vf;
    if (e.asa) {
      const alvo = c.acel > 0 ? e.vmax * (c.turbo ? 1.25 : 1) : c.acel < 0 ? (this.noAr ? 17 : -3) : this.noAr ? Math.max(24, f * 0.985) : f * 0.6; f += limitar(alvo - f, -9 * dt, e.acel * dt); const sust = limitar((f - 13) / 9, 0, 1);
      const quer = c.sobe > 0 ? 9.5 * sust : c.sobe < 0 ? -8 : 0; this.vy += ((this.noAr || (quer > 0 && sust > 0.6) ? quer - (1 - sust) * 7 : 0) - this.vy) * amortece(2.2, dt); this.a -= this.dir * e.giro * (this.noAr ? 1 : limitar(Math.abs(f) / 6, 0, 1)) * dt; this.giroH += ((this.dono || this.noAr ? 1 : 0) - this.giroH) * amortece(1.6, dt);
    } else {
      this.giroH += ((this.dono || this.noAr ? 1 : 0) - this.giroH) * amortece(1.1, dt); const p = this.giroH > 0.75 ? 1 : 0, alvo = this.noAr ? c.acel * e.vmax * (c.turbo ? 1.3 : 1) : 0; f += (alvo - f) * amortece(1.1, dt); this.vy += ((c.sobe > 0 ? 7.5 * p : c.sobe < 0 ? -6.5 : this.dono ? 0 : -5) - this.vy) * amortece(2.6, dt); if (this.noAr) this.a -= this.dir * e.giro * dt;
    }
    this.vx = f * Math.sin(this.a); this.vz = f * Math.cos(this.a); const h0 = alturaChao(this.x, this.z); this.move(dt); this.v = f; this.y = Math.min(this.y + this.vy * dt, 190); const h = Math.max(this.solo(this.x, this.z), nivelAgua(this.x, this.z)); void h0;
    if (this.y <= h) { if (this.vy < -7) this.batida = 0.6; this.y = h; this.vy = Math.max(0, this.vy); if (!e.asa) { this.vx *= 0.9; this.vz *= 0.9; } } if (!this.noAr) this.roda += (f * dt) / 0.4; this.fundo = this.y < nivelAgua(this.x, this.z) + 0.1 && fundura(this.x, this.z) > 0.6;
  }
  volta() { this.x = this.ax ?? this.x; this.z = this.az ?? this.z; this.vx *= -0.25; this.vz *= -0.25; }
  move(dt) {
    this.ax = this.x; this.az = this.z; this.x += this.vx * dt; this.z += this.vz * dt; const S = Math.sin(this.a), C = Math.cos(this.a), M = 14; this.x = limitar(this.x, LIM.x0 - 260, LIM.x1 + 260); this.z = limitar(this.z, LIM.z0 - 260, LIM.z1 + 260); void M;
    let px = 0, pz = 0, tx = 0, tz = 0; const p = { x: 0, z: 0 }; for (const o of this.pontos) { const x = this.x + S * o, z = this.z + C * o; p.x = x; p.z = z; if (empurrar(p, this.rc, this.y - (this.e.meio === 'sub' ? 0.9 : -0.1), this.y + Math.min(this.H, 2.6), this.e.meio === 'agua' ? 0 : 0.42)) { const dx = p.x - x, dz = p.z - z; if (Math.hypot(dx, dz) > Math.hypot(px, pz)) { px = dx; pz = dz; } tx += (dx * C - dz * S) * Math.sign(o || 0); tz++; } }
    if (!tz) return; const d = Math.hypot(px, pz); if (d < 1e-5) return; this.x += px; this.z += pz; const nx = px / d, nz = pz / d, vn = this.vx * nx + this.vz * nz; if (vn < 0) { if (vn < -5) this.batida = Math.min(1, -vn / 18); this.vx -= nx * vn * 1.18; this.vz -= nz * vn * 1.18; } if (this.pontos.length > 1) this.a += limitar(tx * 0.35, -0.05, 0.05);
  }
  /** Desenho: inclinação do terreno, rodas, hélices e balanço. */
  pinta(dt, nivel) {
    const g = this.corpo.grupo, e = this.e; this.corpo.poeNivel(nivel); if (this.prop) { this.pr = (this.pr || 0) + this.v * 3.2 * (dt || 0); this.prop.quaternion.setFromAxisAngle(Z, this.pr); } const S = Math.sin(this.a), C = Math.cos(this.a), l = this.L * 0.36, w = this.W * 0.4; let inc = 0, rol = 0;
    if (e.meio === 'agua') { const o = (x, z) => ondaMar(x, z, this.t); inc = -(o(this.x + S * l, this.z + C * l) - o(this.x - S * l, this.z - C * l)) / (2 * l) - limitar(this.v / 40, 0, 0.16); inc *= e.peso || 1; rol = this.dir * limitar(this.v / 30, 0, 0.3) * (e.peso || 1) + Math.sin(this.t * 0.9) * 0.02; }
    else if (e.meio === 'sub') { inc = limitar(-this.vy * 0.07, -0.3, 0.3); rol = this.dir * limitar(this.v / 30, 0, 0.2); if (this.y > TONA - 0.05) inc += Math.sin(this.t * 1.1) * 0.015; }
    else if (e.meio === 'ar' && this.noAr) { inc = e.asa ? -limitar(this.vy * 0.028, -0.26, 0.3) : limitar(this.v * 0.011, -0.2, 0.28); rol = this.dir * (e.asa ? 0.6 : 0.24); }
    else if (!this.noAr) { const h = (x, z) => this.solo(x, z, this.y + 0.2); inc = Math.atan2(h(this.x - S * l, this.z - C * l) - h(this.x + S * l, this.z + C * l), 2 * l); rol = Math.atan2(h(this.x - C * w, this.z + S * w) - h(this.x + C * w, this.z - S * w), 2 * w) * -1; inc = limitar(inc, -0.4, 0.4); rol = limitar(rol, -0.3, 0.3); if (e.duas) rol = this.dir * limitar(this.v / 16, 0, 0.45); else rol += -this.dir * limitar(this.v / 60, 0, 0.05); } else inc = limitar(-this.vy * 0.03, -0.3, 0.3);
    this.inc += (inc - this.inc) * amortece(9, dt || 1); this.rol += (rol - this.rol) * amortece(8, dt || 1); g.position.set(this.x, this.y + Math.abs(Math.sin(this.inc)) * l * 0.18, this.z); g.rotation.set(this.inc, this.a, this.rol, 'YXZ');
    for (const r of this.eixos) { r.b.quaternion.copy(r.q); r.b.quaternion.premultiply(Q.setFromAxisAngle(X, this.roda % 6.28318)); if (r.frente && !e.duas) r.b.quaternion.premultiply(Q2.setFromAxisAngle(Y, -this.dir * 0.42)); }
    if (this.placa) { this.placa.visible = nivel < 2; mexe(this, dt || 0); }
    if (this.discos) {
      // Estacionado e sem ninguém, a física dorme: é aqui que as pás perdem força até parar.
      if (!this.dono && !this.noAr) { this.giroH *= Math.exp(-0.9 * (dt || 0)); if (this.giroH < 0.01) this.giroH = 0; }
      this.ph = ((this.ph || 0) + this.giroH * 22 * (dt || 0)) % 62.8318; if (this.helice) this.helice.quaternion.setFromAxisAngle(Y, this.ph); if (this.rotor) this.rotor.quaternion.setFromAxisAngle(X, this.ph * 1.3); this.motores.forEach((b, i) => b.quaternion.setFromAxisAngle(Z, i ? this.ph : -this.ph));
      for (const d of this.discos) { d.visible = this.giroH > 0.35 && nivel < 2; d.material.opacity = limitar((this.giroH - 0.35) / 0.5, 0, 1) * 0.2; }
    }
    if (this.mx) { const v = Math.abs(this.v), k = limitar((v - 4) / 3, 0, 1), al = v < 0.2 ? { Repouso: 1, Andar: 0, Correr: 0 } : { Repouso: 0, Andar: 1 - k, Correr: k }; for (const n in al) { this.pesoB[n] += (al[n] - this.pesoB[n]) * amortece(8, dt); this.ac[n].setEffectiveWeight(this.pesoB[n]); } this.ac.Andar.setEffectiveTimeScale(limitar(v / 2, 0.5, 2)); this.ac.Correr.setEffectiveTimeScale(limitar(v / 8, 0.7, 1.4)); this.mx.update(dt); }
  }
}
/** Distância de um ponto até a lataria. */
export const distVeiculo = (c, x, z) => { const dx = x - c.x, dz = z - c.z, S = Math.sin(c.a), C = Math.cos(c.a), f = Math.abs(dx * S + dz * C) - c.L / 2, l = Math.abs(-dx * C + dz * S) - c.W / 2; return Math.hypot(Math.max(0, f), Math.max(0, l)) + Math.min(0, Math.max(f, l)); };

export class Frota {
  constructor(cena) { this.cena = cena; this.lista = []; this.espuma = new Espuma(cena); this.t = 0; }
  cria(tipo, x, z, a = 0, cor = null) { const c = new Veiculo(this.cena, tipo, x, z, a, cor); c.casa = { x, z, a }; this.lista.push(c); return c; }
  tira(c) { const i = this.lista.indexOf(c); if (i >= 0) this.lista.splice(i, 1); c.some(); }
  /** Bate um veículo no outro: os dois se afastam e trocam parte da velocidade. */
  choques(foco) {
    const l = this.lista.filter((c) => dist(c.x - foco.x, c.z - foco.z) < 130); for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) {
      const a = l[i], b = l[j], R = (a.L + b.L) / 2; if (Math.abs(a.x - b.x) > R || Math.abs(a.z - b.z) > R || Math.abs(a.y - b.y) > 2.2) continue; let m = null;
      for (const p of a.pontos) for (const q of b.pontos) { const ax = a.x + Math.sin(a.a) * p, az = a.z + Math.cos(a.a) * p, bx = b.x + Math.sin(b.a) * q, bz = b.z + Math.cos(b.a) * q, d = dist(ax - bx, az - bz), f = a.rc + b.rc - d; if (f > 0 && (!m || f > m.f)) m = { f, nx: (ax - bx) / d, nz: (az - bz) / d }; }
      if (!m) continue; const ma = a.L * a.W * (a.fixo ? 40 : 1), mb = b.L * b.W * (b.fixo ? 40 : 1), ka = mb / (ma + mb), kb = 1 - ka; a.x += m.nx * m.f * ka; a.z += m.nz * m.f * ka; b.x -= m.nx * m.f * kb; b.z -= m.nz * m.f * kb;
      const rv = (a.vx - b.vx) * m.nx + (a.vz - b.vz) * m.nz; if (rv < 0) { const im = -rv * 1.25; a.vx += m.nx * im * ka; a.vz += m.nz * im * ka; b.vx -= m.nx * im * kb; b.vz -= m.nz * im * kb; if (rv < -2.5) { a.batida = b.batida = Math.min(1, -rv / 16); a.susto = b.susto = 1.6; } else if (rv < -0.6) { a.susto = Math.max(a.susto || 0, 0.4); b.susto = Math.max(b.susto || 0, 0.4); } }
    }
  }
  /** t é o relógio do mar: sem ele, cada barco balança numa onda que não é a que está desenhada. */
  passo(dt, foco, cam, q = 1, f = 1) {
    const g = 0.55 + 0.45 * f;
    for (const c of this.lista) { if (c.e.meio === 'agua' || c.e.meio === 'sub') c.t = this.t; const d = dist(c.x - foco.x, c.z - foco.z), perto = d < 170 * q; c.corpo.grupo.visible = perto || (c.e.meio !== 'terra' && d < 420 * q); if (!c.trilho && (c.dono || Math.abs(c.vx) + Math.abs(c.vz) + Math.abs(c.vy) > 0.02 || c.noAr || ((c.e.meio === 'agua' || c.e.meio === 'sub') && perto))) c.fisica(dt); if (c.corpo.grupo.visible) { const dc = Math.hypot(c.x - cam.x, c.y - cam.y, c.z - cam.z), k = c.corpo.nivel; c.pinta(dt, k === 0 ? (dc > 27 * q * f ? 1 : 0) : k === 1 ? (dc < 23 * q * f ? 0 : dc > 75 * q * g ? 2 : 1) : dc < 66 * q * g ? 1 : 2); if (c.e.meio === 'agua' || (c.e.meio === 'sub' && c.y > TONA - 0.3)) this.espuma.barco(c, dt); } } this.espuma.passo(dt);
    this.choques(foco);
  }
}
void difAng; void naPonte; void rua; void Z;
