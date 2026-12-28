// Fitas da Frequência 87: trinta cassetes escondidos pela baía, contados no celular e guardados no progresso.
import * as THREE from 'three';
import { alturaChao, bairro } from 'jogo/mapa.js';
import { Malha } from 'jogo/malha.js';
import { real } from 'jogo/hud.js';

/** A ordem não muda: o progresso salvo guarda o número de cada fita. As cinco primeiras ficam no alto das rampas. */
export const LUGARES = [
  [33, -270.7], [-213, 0.7], [-33, 180.7], [123, 269.3], [-327, -270.7], [417, -28],
  [539, 246], [806, 39.5], [470, 323.5], [-551.6, -235], [-806.9, 421.2], [-55.7, 449.3],
  [325.8, -40.6], [-429.1, 182.2], [338.2, -340.2], [854.2, 114.4], [113, 82.3], [311, -424.9],
  [311.4, 502.3], [-38.6, -337.4], [-485.6, -154.9], [-733.8, 188.4], [814.1, 271.3], [307.4, -185.2],
  [228, -172.3], [329.7, 96.8], [101.4, 419.1], [259.9, -270.2], [-259.1, -288.9], [748.1, 366.2],
];
const PREMIO = { 10: 2500, 20: 5000, 30: 15000 }, VALOR = 200;

export class Fitas {
  constructor(m, cena, mat, salvas) {
    this.m = m; this.VALOR = VALOR; this.lista = LUGARES.map(([x, z], i) => ({ i, x, z, y: alturaChao(x, z), pega: false, bairro: bairro(x, z) })); for (const i of Array.isArray(salvas) ? salvas : []) if (this.lista[i]) this.lista[i].pega = true;
    const g = new Malha(), T = [0.4, 0, 0.55], E2 = [0.4, 0, 1.4], P = [0.5, 0, 0.05];
    g.caixa(0, 0, 0, 0.78, 0.5, 0.13, 0xff3f97, T, { baixo: true }); g.caixa(0, 0.13, 0, 0.6, 0.27, 0.15, 0xfff0dc, T, { baixo: true }); g.caixa(0, 0.19, 0, 0.42, 0.13, 0.165, 0x241433, P, { baixo: true }); g.caixa(0, 0, 0, 0.46, 0.09, 0.17, 0x7a1f57, P, { baixo: true });
    for (const s of [0.12, -0.12]) g.caixa(s, 0.215, 0, 0.08, 0.08, 0.18, 0x9ff6ff, E2, { baixo: true });
    this.malha = new THREE.InstancedMesh(g.geo(), mat, Math.max(1, this.lista.length)); this.malha.frustumCulled = false; this.malha.castShadow = true; this.malha.count = 0; cena.add(this.malha);
  }
  get total() { return this.lista.length; }
  get quantas() { return this.lista.filter((f) => f.pega).length; }
  dados() { return this.lista.filter((f) => f.pega).map((f) => f.i); }
  zera() { for (const f of this.lista) f.pega = false; }
  maisPerto(x, z) { let r = null, d = 1e9; for (const f of this.lista) { const q = Math.hypot(f.x - x, f.z - z); if (!f.pega && q < d) { d = q; r = f; } } return r; }
  porBairro() { const b = new Map(); for (const f of this.lista) { const q = b.get(f.bairro) || [0, 0]; q[0] += f.pega; q[1]++; b.set(f.bairro, q); } return [...b].map(([k, [a, n]]) => [k, a, n]); }
  passo() {
    const m = this.m, j = m.jogador, c = j.carro; if (j.estado === 'fim') return; const y = c ? c.y : j.p.y, R = c ? 2.9 : 1.5;
    if (c && this.quantas === this.total) c.tanque = 6.4;
    for (const f of this.lista) {
      if (f.pega || Math.abs(f.x - j.x) > R || Math.abs(f.z - j.z) > R || Math.abs(f.y - y) > 2.4 || Math.hypot(f.x - j.x, f.z - j.z) > R) continue;
      f.pega = true; const n = this.quantas, extra = PREMIO[n] || 0; m.ganha(VALOR + extra); m.som.item(); for (let k = 0; k < 14; k++) m.efeitos.solta('clarao', f.x + (Math.random() - 0.5), f.y + 0.6 + Math.random(), f.z + (Math.random() - 0.5), 0, 2, 0);
      if (extra) m.hud.titulo(n === this.total ? 'Coleção completa' : n + ' fitas', '+' + real(VALOR + extra) + (n === this.total ? ' · Nitro dura o dobro' : ' · Prêmio da rádio')); else m.hud.aviso(`Fita ${n} de ${this.total}`);
      if (m.nav.pin?.nome === 'Fita') m.nav.pin = null; m.salva();
    }
  }
  desenha(t, cam, L) {
    let n = 0; for (const f of this.lista) {
      if (f.pega || Math.hypot(f.x - cam.x, f.z - cam.z) > 130) continue; const y = f.y + 0.62 + Math.sin(t * 2 + f.i) * 0.09;
      M.makeRotationY(t * 1.5 + f.i); M.setPosition(f.x, y, f.z); this.malha.setMatrixAt(n++, M); L.poe(f.x, y + 0.25, f.z, 1.7, 1.3, 0.35, 0.85, 0.34);
    }
    this.malha.count = n; if (n) this.malha.instanceMatrix.needsUpdate = true;
  }
}
const M = new THREE.Matrix4();
