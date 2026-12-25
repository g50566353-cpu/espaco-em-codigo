// Câmera de 3ª pessoa: gira livre a pé, segue o carro com atraso nas curvas e não atravessa prédios.
import * as THREE from 'three';
import { raio, alturaChao, alturaMar, empurrar, NIVEL_MAR } from 'jogo/mapa.js';
import { amortece, difAng, limitar, mistura } from 'jogo/base.js';

export class Camera {
  constructor(cam) { this.cam = cam; this.a = 0; this.i = 0.16; this.d = 4; this.alt = 1.55; this.alvo = new THREE.Vector3(); this.livre = 1; this.ocioso = 9; this.fov = 62; this.treme = 0; this.novo = true; this.lado = 0; }
  /** Corte seco: usado ao renascer, para não atravessar a cidade voando. */
  corta(a) { this.a = a; this.i = 0.16; this.novo = true; }
  passo(J, e, dt, sens = J.mirando ? 0.55 : 1) {
    const carros = J.m.frota.lista;
    const c = J.estado === 'pe' ? null : J.carro, mexeu = Math.abs(e.ox) + Math.abs(e.oy) > 0.3;
    this.a -= e.ox * 0.0024 * sens; this.i = limitar(this.i + e.oy * 0.0021 * sens, -0.35, 1.15);
    this.ocioso = mexeu ? 0 : this.ocioso + dt;
    let x, y, z, dist, alt, fov;
    if (c) {
      const v = Math.hypot(c.vx, c.vz), k = Math.min(1, v / 50);
      if (this.ocioso > 1.3 && v > 1.5) {
        // Entre a direção do carro e a do movimento: nas curvas e no drift, mostra para onde ele vai.
        const re = c.vf < -1.5, mov = Math.atan2(c.vx, c.vz), alvo = re ? c.a + Math.PI * 0 : c.a + limitar(difAng(c.a, mov), -0.7, 0.7) * 0.55 - c.dir * 0.05;
        this.a += difAng(this.a, alvo) * amortece(mistura(2.2, 4.6, k), dt); this.i += ((c.tipo==="aviao"?.29:.17) - this.i) * amortece(1.8, dt);
      }
      dist = c.tipo==='aviao'?16:c.e.L * 0.5 + 3.7 + k * 1.5; alt = c.e.H * 0.72 + 0.35; x = c.x; y = c.y; z = c.z;
      fov = 62 + k * 11 + (c.usandoNitro ? 13 : 0);
    } else { const p = J.p; const mi = J.mirando, ti = J.tMira > 0; dist = mi ? 2 : ti ? 2.95 : 3.38; alt = mi ? 1.58 : 1.5; x = p.x; y = p.y; z = p.z; fov = mi ? 47 : 62 + (p.vel > 4.5 ? 4 : 0); if (J.nadando) { y = NIVEL_MAR - (J.mergulho || 0); alt = 0.75; dist = 4.3; } }
    const piso = J.nadando && J.mergulho > 0.75 ? alturaChao : alturaMar;
    if (this.novo) { this.alvo.set(x, y, z); this.d = dist; this.alt = alt; this.novo = false; this.livre = 1; }
    // Durante a troca a pé/carro o alvo desliza; depois acompanha sem atraso visível.
    if (this.modo !== !!c) { this.modo = !!c; this.troca = 0.75; } this.troca = Math.max(0, (this.troca || 0) - dt);
    const g = this.troca > 0 ? amortece(7, dt) : 1; this.alvo.x += (x - this.alvo.x) * g; this.alvo.z += (z - this.alvo.z) * g; this.alvo.y += (y - this.alvo.y) * amortece(this.troca > 0 ? 7 : 13, dt);
    this.d += (dist - this.d) * amortece(J.mirando ? 11 : 4.5, dt); this.alt += (alt - this.alt) * amortece(5, dt); this.fov += (fov - this.fov) * amortece(J.mirando ? 11 : c?.usandoNitro ? 6 : 4.4, dt);
    const lado = c ? 0 : J.mirando ? 0.62 : J.tMira > 0 ? 0.52 : 0.34; this.lado += (lado - this.lado) * amortece(9, dt);
    const s = Math.sin(this.a), q = Math.cos(this.a), ci = Math.cos(this.i), si = Math.sin(this.i);
    const tx = this.alvo.x - q * this.lado, ty = this.alvo.y + this.alt, tz = this.alvo.z + s * this.lado;
    let cx = tx - s * ci * this.d, cy = ty + si * this.d + (c ? 0.35 : 0), cz = tz - q * ci * this.d;
    // Encosta rápido quando há parede no caminho e afasta devagar depois.
    const l = limitar(raio(tx, ty, tz, cx, cy, cz, 0.38) - 0.02, 0.08, 1); this.livre = l < this.livre ? l : this.livre + (l - this.livre) * amortece(3.2, dt);
    cx = tx + (cx - tx) * this.livre; cy = ty + (cy - ty) * this.livre; cz = tz + (cz - tz) * this.livre;
    // Carro colado atrás (uma viatura, por exemplo): a câmera sobe por cima dele em vez de entrar na lataria.
    let teto = -9; for (const o of carros) { if (o === c || o.y>cy+3) continue; const dx = cx - o.x, dz = cz - o.z; if (dx * dx + dz * dz > 20) continue; const S = Math.sin(o.a), Q = Math.cos(o.a); if (Math.abs(dx * S + dz * Q) < o.e.L / 2 + 0.9 && Math.abs(-dx * Q + dz * S) < o.e.W / 2 + 0.7) teto = Math.max(teto, o.y + o.e.H + 0.55); }
    const falta = Math.max(0, teto - cy); this.sobe = (this.sobe || 0) + (falta - (this.sobe || 0)) * amortece(falta > (this.sobe || 0) ? 16 : 3, dt); cy += this.sobe;
    if(!c && J.m.vidaUrbana?.interior())cy=Math.min(cy,4.63);
    if(!c && J.m.moradia?.dentro())cy=Math.min(cy,3.16);
    if (piso === alturaChao) cy = Math.min(cy, NIVEL_MAR - 0.3); cy = Math.max(cy, piso(cx, cz) + 0.35);
    this.treme = Math.max(0, this.treme - dt * 2.4); const T = this.treme ** 2 * 0.35, t = performance.now() * 0.03;
    this.cam.position.set(cx + Math.sin(t * 1.7) * T, cy + Math.sin(t * 2.3) * T, cz + Math.cos(t * 1.9) * T);
    // O tremor e a transição entre carro e pedestre são posteriores ao raio principal.
    // Revalidar a lente no ponto final também protege cantos e paredes estreitas.
    const lente=this.cam.position;
    for(let i=0;i<3;i++)if(!empurrar(lente,.16,lente.y-.12,true))break;
    lente.y=Math.max(lente.y,piso(lente.x,lente.z)+.26);
    this.cam.lookAt(tx + s * 2, ty - si * 2 * (c ? 0.6 : 1) + 0.05, tz + q * 2);
    if (Math.abs(this.cam.fov - this.fov) > 0.02) { this.cam.fov = this.fov; this.cam.updateProjectionMatrix(); }
  }
}
