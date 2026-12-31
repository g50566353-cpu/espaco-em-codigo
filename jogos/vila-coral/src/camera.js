// Câmera de terceira pessoa: gira livre a pé, acompanha o veículo por trás e não atravessa parede nem chão.
import * as THREE from 'three';
import { raio, alturaChao, nivelAgua, terreno, empurrar } from 'jogo/mapa.js';
import { amortece, difAng, limitar } from 'jogo/base.js';

export class Camera {
  constructor(cam) { this.cam = cam; this.a = 0; this.i = 0.2; this.d = 4.5; this.alt = 1.5; this.alvo = new THREE.Vector3(); this.livre = 1; this.ocioso = 9; this.fov = 60; this.treme = 0; this.novo = true; this.zoom = 1; }
  corta(a) { this.a = a; this.i = 0.2; this.novo = true; }
  passo(J, e, dt) {
    const c = J.carro, mexeu = Math.abs(e.ox) + Math.abs(e.oy) > 0.3; this.a -= e.ox * 0.0024; const fundo = c ? c.e.meio === 'sub' && c.y < -1.35 : !!J.sub; this.i = limitar(this.i + e.oy * 0.0021, fundo ? -0.85 : -0.3, 1.25); this.ocioso = mexeu ? 0 : this.ocioso + dt; let dist, alt, fov, x, y, z;
    if (c) { const v = Math.hypot(c.vx, c.vz), k = Math.min(1, v / 36); if (this.ocioso > 1.2 && v > 1.2) { const re = c.v < -1.2; this.a += difAng(this.a, re ? c.a + Math.PI : c.a) * amortece(re ? 1.4 : 2 + k * 2, dt); this.i += ((c.e.meio === 'ar' ? 0.26 : 0.2) - this.i) * amortece(1.6, dt); } dist = c.L * 0.5 + 4.2 + k * 2 + (c.e.asa ? 4 : 0); alt = c.H * 0.7 + 0.5; fov = 60 + k * 13; x = c.x; y = c.y; z = c.z; }
    else { const p = J.p, al = p.alt; x = p.x; y = p.y; z = p.z; dist = 4.6; alt = al * 0.86; fov = 60 + (p.vel > 6 ? 5 : 0); if (p.modo === 'nada') alt = 0.7; }
    if (this.novo) { this.alvo.set(x, y, z); this.d = dist; this.alt = alt; this.livre = 1; this.novo = false; this.fov = fov; } if (this.modo !== !!c) { this.modo = !!c; this.troca = 0.8; } this.troca = Math.max(0, (this.troca || 0) - dt);
    const g = this.troca > 0 ? amortece(7, dt) : 1; this.alvo.x += (x - this.alvo.x) * g; this.alvo.z += (z - this.alvo.z) * g; this.alvo.y += (y - this.alvo.y) * amortece(this.troca > 0 ? 7 : c?.e.meio === 'ar' ? 20 : 12, dt); this.d += (dist * this.zoom - this.d) * amortece(4, dt); this.alt += (alt - this.alt) * amortece(5, dt); this.fov += (fov - this.fov) * amortece(4, dt);
    const s = Math.sin(this.a), q = Math.cos(this.a), ci = Math.cos(this.i), si = Math.sin(this.i), tx = this.alvo.x, ty = this.alvo.y + this.alt, tz = this.alvo.z; let cx = tx - s * ci * this.d, cy = ty + si * this.d, cz = tz - q * ci * this.d;
    const l = limitar(raio(tx, ty, tz, cx, cy, cz, 0.35) - 0.03, 0.12, 1); this.livre = l < this.livre ? l : this.livre + (l - this.livre) * amortece(3, dt); cx = tx + (cx - tx) * this.livre; cy = ty + (cy - ty) * this.livre; cz = tz + (cz - tz) * this.livre;
    cy = fundo ? Math.max(Math.min(cy, -0.35), terreno(cx, cz) + 0.35) : Math.max(cy, Math.max(alturaChao(cx, cz), nivelAgua(cx, cz)) + 0.4); this.treme = Math.max(0, this.treme - dt * 2.4); const T = this.treme ** 2 * 0.3, t = performance.now() * 0.03, p = this.cam.position.set(cx + Math.sin(t * 1.7) * T, cy + Math.sin(t * 2.3) * T, cz + Math.cos(t * 1.9) * T);
    empurrar(p, this.livre > 0.2 ? 0.25 : 0.1, p.y - 0.2, p.y + 0.2, 0); this.cam.lookAt(tx + s * 2, ty - si * 1.2 + 0.05, tz + q * 2); if (Math.abs(this.cam.fov - this.fov) > 0.02) { this.cam.fov = this.fov; this.cam.updateProjectionMatrix(); }
  }
}
