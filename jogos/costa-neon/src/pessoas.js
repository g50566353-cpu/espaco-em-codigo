// Pessoas: corpo articulado em instâncias (jogador e pedestres usam as mesmas peças) e vida dos pedestres.
import * as THREE from 'three';
import { Malha, V } from 'jogo/malha.js';
import { alturaChao, empurrar, X, Z, PASSO, PRAIA } from 'jogo/mapa.js';
import { acaso, sorteia, amortece, difAng, dist, limitar } from 'jogo/base.js';

const TEC = [0.85, 0, 0], PELE = [0.6, 0, 0], MAX = 40;
const anel = (y, a, b, z = 0, n = 10) => Array.from({ length: n }, (_, i) => { const t = (i / n) * 6.283; return V(Math.sin(t) * a, y, z + Math.cos(t) * b); });
const membro = (m, ys, hex, mat) => m.casco(ys.map(([y, a, b, z]) => anel(y, a, b, z)), hex, mat);
function pecas() {
  const M = () => new Malha(), P = {};
  let m = M(); membro(m, [[-0.03, 0.152, 0.112], [0.1, 0.142, 0.104], [0.28, 0.172, 0.118], [0.41, 0.178, 0.112], [0.48, 0.135, 0.09], [0.53, 0.055, 0.058]], 0xffffff, TEC); P.torso = m;
  m = M(); membro(m, [[-0.13, 0.142, 0.112], [-0.03, 0.162, 0.122], [0.045, 0.15, 0.114]], 0xffffff, TEC); membro(m, [[0.0, 0.16, 0.122], [0.035, 0.158, 0.12]], 0x3a2a30, TEC); P.quadril = m;
  m = M(); membro(m, [[-0.02, 0.055, 0.06], [0.05, 0.075, 0.085, 0.01], [0.1, 0.105, 0.12, 0.01], [0.2, 0.118, 0.13], [0.27, 0.1, 0.11], [0.31, 0.03, 0.04]], 0xffffff, PELE); m.caixa(0, 0.125, 0.128, 0.034, 0.05, 0.03, 0xf0e4dc, PELE, { baixo: true }); m.caixa(0, 0.075, 0.108, 0.075, 0.016, 0.02, 0xa86a68, PELE, { baixo: true }); for (const s of [1, -1]) { m.caixa(s * 0.047, 0.165, 0.118, 0.034, 0.028, 0.014, 0x1a1420, [0.2, 0, 0], { baixo: true }); m.caixa(s * 0.122, 0.13, 0, 0.02, 0.06, 0.04, 0xf4e6de, PELE, { baixo: true }); } P.cabeca = m;
  m = M(); membro(m, [[0.12, 0.122, 0.09, -0.05], [0.2, 0.134, 0.135, -0.018], [0.27, 0.125, 0.135, -0.004], [0.33, 0.07, 0.08, 0]], 0xffffff, TEC); m.caixa(0, 0.235, 0.095, 0.2, 0.055, 0.06, 0xffffff, TEC, { baixo: true, afina: 0.2 }); P.cabelo = m;
  m = M(); membro(m, [[0.045, 0.03, 0.035], [0.02, 0.054, 0.058], [-0.08, 0.058, 0.062], [-0.21, 0.056, 0.06]], 0xffffff, TEC); P.manga = m;
  m = M(); membro(m, [[0, 0.042, 0.046], [-0.12, 0.042, 0.046], [-0.24, 0.03, 0.034], [-0.29, 0.034, 0.045], [-0.36, 0.026, 0.036]], 0xffffff, PELE); P.antebraco = m;
  m = M(); membro(m, [[0.03, 0.08, 0.088], [-0.2, 0.08, 0.088], [-0.45, 0.06, 0.066]], 0xffffff, TEC); P.coxa = m;
  m = M(); membro(m, [[0.035, 0.058, 0.064], [-0.18, 0.058, 0.063], [-0.36, 0.05, 0.055]], 0xffffff, TEC); P.canela = m;
  m = M(); membro(m, [[-0.325, 0.053, 0.06], [-0.37, 0.053, 0.075, 0.02], [-0.415, 0.056, 0.125, 0.055]], 0xffffff, TEC); m.caixa(0, -0.435, 0.055, 0.116, 0.03, 0.265, 0xe8e0e4, TEC, { baixo: true }); P.pe = m;
  m = M(); m.caixa(0, 0.148, 0.112, 0.23, 0.052, 0.04, 0x16121c, [0.08, 0.5, 0], { baixo: true }); m.caixa(0, 0.17, 0.02, 0.262, 0.016, 0.17, 0x16121c, [0.3, 0.3, 0], { baixo: true }); P.oculos = m;
  return P;
}
const PARES = new Set(['manga', 'antebraco', 'coxa', 'canela', 'pe']);
const COR = { torso: 'camisa', manga: 'camisa', quadril: 'calca', coxa: 'calca', canela: 'perna', cabeca: 'pele', antebraco: 'pele', cabelo: 'cabelo', pe: 'tenis', oculos: 'branco' };
const PELES = [0xf0c19a, 0xd99a6c, 0xa86a44, 0x7a4a30, 0xf6d3b4, 0x5a3624], CABELOS = [0x2a1a14, 0x4a2c1a, 0xd9a441, 0x14100f, 0x8a3a24, 0xe86aa8];
const CAMISAS = [0xff5a8a, 0x28c9d6, 0xffc23a, 0xf4f0f4, 0x7a5cff, 0x3fbf7a, 0xff7a3a, 0x24304f], CALCAS = [0x2f4a7a, 0xe8dcc8, 0x2a2430, 0x7a8a9a, 0xd86a8a];
export const visual = () => { const pele = sorteia(PELES), calca = sorteia(CALCAS); return { pele, cabelo: sorteia(CABELOS), camisa: sorteia(CAMISAS), calca, perna: Math.random() < 0.55 ? pele : calca, tenis: sorteia([0xffffff, 0x2a2430, 0xff5a5a]), branco: 0xffffff, oculos: Math.random() < 0.3 }; };

export class Pessoas {
  constructor(cena, mat) {
    this.lista = []; this.m = {};
    for (const [k, v] of Object.entries(pecas())) {
      const im = new THREE.InstancedMesh(v.suaviza(55).geo(), mat, MAX * (PARES.has(k) ? 2 : 1));
      im.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(im.count * 3).fill(1), 3);
      im.castShadow = true; im.receiveShadow = true; im.frustumCulled = false; cena.add(im); this.m[k] = im;
    }
  }
  criar(x, z, a = 0, v = visual(), papel = 'pedestre') {
    const p = { x, z, y: alturaChao(x, z), a, v, papel, vx: 0, vz: 0, vy: 0, vel: 0, fase: Math.random() * 6, estado: 'anda', t: 0, tomba: 0, visivel: true, esc: acaso(0.94, 1.05), sentado: 0, chao: true, danca: false };
    this.lista.push(p); return p;
  }
  remover(p) { const i = this.lista.indexOf(p); if (i >= 0) this.lista.splice(i, 1); p.removido = true; }

  desenha() {
    const n = Object.fromEntries(Object.keys(this.m).map((k) => [k, 0]));
    const poe = (k, p, base, x, y, z, rx, rz = 0) => {
      E.set(rx, 0, rz, 'XYZ'); T.compose(P.set(x, y, z), Q.setFromEuler(E), UM); const r = new THREE.Matrix4().multiplyMatrices(base, T);
      const i = n[k]++; this.m[k].setMatrixAt(i, r); this.m[k].setColorAt(i, C.set(p.v[COR[k]])); return r;
    };
    for (const p of this.lista.slice(0, MAX)) {
      if (!p.visivel) continue;
      const v = Math.min(1, p.vel / 1.5), c = limitar((p.vel - 2) / 4, 0, 1), am = (0.55 * v + 0.45 * c) * (p.chao ? 1 : 0.5), s = Math.sin(p.fase), k = Math.cos(p.fase), se = p.sentado;
      const d = p.danca ? Math.sin(p.fase * 2) : 0, resp = Math.sin(p.fase * 0.4 + p.esc * 90) * 0.02 * (1 - v);
      const alt = 0.91 - 0.03 * am * Math.abs(k) + (p.danca ? Math.abs(d) * 0.05 - 0.03 : 0);
      E.set(-p.tomba * 1.5, p.a, p.danca ? d * 0.12 : 0, 'YXZ');
      B.compose(P.set(p.x, p.y + (se ? -0.42 : 0) + p.tomba * 0.12, p.z), Q.setFromEuler(E), S.setScalar(p.esc));
      const q = poe('quadril', p, B, 0, alt, 0, 0);
      const t = poe('torso', p, q, 0, 0.03, 0, 0.05 + 0.2 * c - se * 0.18 + resp * 0.3);
      const h = poe('cabeca', p, t, 0, 0.53, 0.005, -0.03 - 0.14 * c + se * 0.16);
      poe('cabelo', p, h, 0, 0, 0, 0); if (p.v.oculos) poe('oculos', p, h, 0, 0, 0, 0);
      const ar = p.chao || se ? 0 : 1;
      for (const l of [1, -1]) {
        const g = l * s, br = se ? -1.05 : p.danca ? -1.6 + l * d * 0.9 : -g * am * 1.05 - ar * 0.5, ab = se ? -0.35 : p.danca ? -1.1 : -0.18 - 0.35 * am - 1.0 * c;
        const M = poe('manga', p, t, l * 0.2, 0.42, 0, br, l * (0.1 + 0.1 * ar + (p.danca ? 0.3 : 0))); poe('antebraco', p, M, 0, -0.2, 0, ab);
        const cx = se ? -1.35 : g * am * 0.95 - 0.12 * c - ar * (l > 0 ? 0.9 : 0.1), jo = se ? 1.15 : (0.12 + Math.max(0, -Math.cos(p.fase + (l > 0 ? 0 : Math.PI))) * (0.75 + 0.7 * c)) * am + ar * 0.8 + 0.04;
        const X1 = poe('coxa', p, q, l * 0.092, -0.05, 0, cx), Y = poe('canela', p, X1, 0, -0.42, 0, jo); poe('pe', p, Y, 0, 0, 0, 0);
      }
    }
    for (const [k, im] of Object.entries(this.m)) { im.count = n[k]; im.instanceMatrix.needsUpdate = true; im.instanceColor.needsUpdate = true; }
  }

  // ---------- pedestres ----------
  /** Mantém gente nas calçadas em volta do foco, fora da vista ao nascer. */
  povoar(foco, visivel, alvo = 26) {
    const ped = this.lista.filter((p) => p.papel === 'pedestre');
    for (const p of ped) if (dist(p.x - foco.x, p.z - foco.z) > 125 && !visivel(p.x, p.z, 60)) this.remover(p);
    if (this.lista.length >= alvo) return;
    for (let k = 0; k < 4; k++) {
      const a = acaso(0, 6.283), R = acaso(this.lista.length < alvo * 0.6 ? 22 : 60, 112), x = foco.x + Math.cos(a) * R, z = foco.z + Math.sin(a) * R;
      if (visivel(x, z, 75)) continue;
      if (x > 281 && x < 345 && Math.abs(z) < 318) {
        const p = this.criar(x < PRAIA ? 287 : x, z, acaso(0, 6.28)); if (x < PRAIA) p.rota = { calcadao: true, s: sorteia([1, -1]) }; else { p.estado = 'praia'; p.danca = Math.random() < 0.5; }
        return;
      }
      if (x < X[0] || x > X[6] || z < Z[0] || z > Z[7]) continue;
      const i = Math.floor((x - X[0]) / PASSO), j = Math.floor((z - Z[0]) / PASSO), cx = X[0] + (i + 0.5) * PASSO, cz = Z[0] + (j + 0.5) * PASSO;
      const lado = Math.floor(acaso(0, 4)), u = acaso(-30, 30), M = 33.1, q = [[u, -M], [M, u], [u, M], [-M, u]][lado];
      if (visivel(cx + q[0], cz + q[1], 75)) continue;
      const p = this.criar(cx + q[0], cz + q[1]); p.rota = { cx, cz, lado, s: sorteia([1, -1]), M: acaso(31.9, 33.9) };
      return;
    }
  }
  derrubar(p, vx, vz, forca) {
    if (p.estado === 'caido') return false;
    p.estado = 'caido'; p.t = 0; p.vx = vx * 0.55; p.vz = vz * 0.55; p.vy = Math.min(6.5, 1.6 + forca * 0.28); p.chao = false; p.danca = false; p.a = Math.atan2(-vx, -vz);
    return true;
  }
  passo(dt, carros, jogador) {
    for (const p of this.lista) {
      if (p.papel !== 'pedestre') continue;
      p.t += dt;
      if (p.estado === 'caido') {
        if (!p.chao) { p.x += p.vx * dt; p.z += p.vz * dt; p.vy -= 18 * dt; p.y += p.vy * dt; const h = alturaChao(p.x, p.z); if (p.y <= h) { p.y = h; p.chao = true; } empurrar(p, 0.35); } else { const f = Math.exp(-4 * dt); p.vx *= f; p.vz *= f; p.x += p.vx * dt; p.z += p.vz * dt; empurrar(p, 0.35); p.y = alturaChao(p.x, p.z); }
        p.vel = 0; p.tomba += ((p.t < 3.6 ? 1 : 0) - p.tomba) * amortece(p.t < 3.6 ? 9 : 4, dt);
        if (p.t > 4.6) { p.tomba = 0; p.estado = 'foge'; p.t = 0; p.a = acaso(0, 6.28); }
        continue;
      }
      // Medo de carro rápido chegando perto.
      for (const c of carros) {
        const dx = p.x - c.x, dz = p.z - c.z; if (dx * dx + dz * dz > 170) continue;
        const v = Math.hypot(c.vx, c.vz); if (v < 5) continue;
        const d = dist(dx, dz), vem = (c.vx * dx + c.vz * dz) / (v * d);
        if (vem > 0.72 && d < 4 + v * 0.45 && p.estado !== 'foge' && (c === jogador.carro || d < 4)) { const l = Math.sign(c.vx * dz - c.vz * dx) || 1; p.estado = 'foge'; p.t = 0; p.a = Math.atan2(-c.vz * l, c.vx * l); p.danca = false; }
      }
      let alvo = p.a, vel = 0;
      if (p.estado === 'foge') { vel = 5.2; if (p.t > 2.6) { p.estado = 'anda'; p.t = 0; p.rota = null; } }
      else if (p.estado === 'praia') { vel = p.danca ? 0 : (Math.sin(p.t * 0.2 + p.esc * 60) > 0.2 ? 1.1 : 0); if (vel && p.x > 340) p.a = -Math.PI / 2; if (vel && p.x < 298) p.a = Math.PI / 2; alvo = p.a; if (p.danca) p.fase += dt * 4.2; }
      else if (p.rota?.calcadao) { vel = 1.35; alvo = Math.atan2(limitar(287.6 - p.x, -1, 1) * 0.6, p.rota.s); if (p.z * p.rota.s > 318) p.rota.s *= -1; }
      else if (p.rota) {
        // Anda em volta do quarteirão pela calçada.
        const { cx, cz, M, s } = p.rota, x = p.x - cx, z = p.z - cz; let l = p.rota.lado; vel = 1.35;
        const h = l % 2 === 0, u = h ? x : z, sen = (l === 0 || l === 1 ? 1 : -1) * s;
        if (u * sen > M - 0.6) { p.rota.lado = l = (l + s + 4) % 4; }
        const H = l % 2 === 0, SE = (l === 0 || l === 1 ? 1 : -1) * s, fix = l === 0 || l === 3 ? -M : M, erro = limitar(fix - (H ? z : x), -1, 1);
        alvo = H ? Math.atan2(SE, erro * 0.8) : Math.atan2(erro * 0.8, SE);
      } else {
        const i = limitar(Math.floor((p.x - X[0]) / PASSO), 0, 5), j = limitar(Math.floor((p.z - Z[0]) / PASSO), 0, 6), cx = X[0] + (i + 0.5) * PASSO, cz = Z[0] + (j + 0.5) * PASSO, x = p.x - cx, z = p.z - cz;
        if (p.x > 281) { p.estado = 'praia'; continue; }
        p.rota = { cx, cz, s: sorteia([1, -1]), M: acaso(31.9, 33.9), lado: Math.abs(x) > Math.abs(z) ? (x > 0 ? 1 : 3) : z > 0 ? 2 : 0 };
      }
      p.a += difAng(p.a, alvo) * amortece(6, dt); p.vel += (vel - p.vel) * amortece(6, dt);
      p.x += Math.sin(p.a) * p.vel * dt; p.z += Math.cos(p.a) * p.vel * dt; p.fase += p.vel * dt * (p.vel > 2.5 ? 2.5 : 4.4);
      const b = empurrar(p, 0.32); if (b && p.estado === 'foge') p.a = Math.atan2(b.nx, b.nz);
      p.y += (alturaChao(p.x, p.z) - p.y) * amortece(18, dt);
    }
  }
}
const E = new THREE.Euler(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), S = new THREE.Vector3(), UM = new THREE.Vector3(1, 1, 1), T = new THREE.Matrix4(), B = new THREE.Matrix4(), C = new THREE.Color();
