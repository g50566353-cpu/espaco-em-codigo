// Tudo o que fica parado na tela: terreno, ruas, quadras, píer, ponte, mar, lago, céu e as cópias dos modelos com detalhe por distância.
import * as THREE from 'three';
import { geometria, modelo, MAT, U, noite, prepara } from 'jogo/modelos.js';
import { suave, limitar, mistura, semente } from 'jogo/base.js';
import * as mapa from 'jogo/mapa.js';
import { postes, hortas } from 'jogo/povoa.js';
const { SOLO, GUIA, XS, ZS, MEIA, MEIO, UTIL, VAGA, BAIA, VAGAS_LADO, PASSEIO, LADO, CALCADA_FORA, LAGO, PISTA, PONTE, PIERES, HELIPONTO, LIM, PASSO, NX, NZ, ALT, NOS, ARESTAS, ACOST, dentro } = mapa;

/** Junta triângulos soltos com cor por vértice. */
class Malha {
  constructor() { this.p = []; this.n = []; this.c = []; this.u = []; this.i = []; }
  quad(a, b, c, d, cor, uv = [0, 0, 1, 0, 1, 1, 0, 1]) {
    const e = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], f = [d[0] - a[0], d[1] - a[1], d[2] - a[2]], n = [e[1] * f[2] - e[2] * f[1], e[2] * f[0] - e[0] * f[2], e[0] * f[1] - e[1] * f[0]], l = Math.hypot(...n) || 1, k = this.p.length / 3;
    for (const v of [a, b, c, d]) { this.p.push(...v); this.n.push(n[0] / l, n[1] / l, n[2] / l); this.c.push(cor.r, cor.g, cor.b); } this.u.push(...uv); this.i.push(k, k + 1, k + 2, k, k + 2, k + 3);
  }
  /** Bloco com topo e lados até o fundo. */
  bloco(x0, x1, z0, z1, y, fundo, cor, lado = cor) { this.quad([x0, y, z1], [x1, y, z1], [x1, y, z0], [x0, y, z0], cor); this.quad([x0, fundo, z1], [x1, fundo, z1], [x1, y, z1], [x0, y, z1], lado); this.quad([x1, fundo, z0], [x0, fundo, z0], [x0, y, z0], [x1, y, z0], lado); this.quad([x1, fundo, z1], [x1, fundo, z0], [x1, y, z0], [x1, y, z1], lado); this.quad([x0, fundo, z0], [x0, fundo, z1], [x0, y, z1], [x0, y, z0], lado); }
  geo() { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(this.n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(this.c, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(this.u, 2)); g.setIndex(this.i); g.computeBoundingSphere(); return g; }
}
const C = (h) => new THREE.Color(h), LAMB = (op) => new THREE.MeshLambertMaterial({ vertexColors: true, ...op });
const COR = { areia: C(0xf3dca2), molhada: C(0xd9bd83), grama: C(0x86c957), grama2: C(0x6fb84a), pasto: C(0xa5d264), rocha: C(0x8d95a5), neve: C(0xf4f7fb), terra: C(0xb98a57), savana: C(0xe0c873), mata: C(0x4f9d43), calcada: C(0xd8dde4), guia: C(0xb4bcc8), asfalto: C(0x4a5468), madeira: C(0xc98f4f), madeira2: C(0x9c6a35), fundo: C(0xd7c48f) };

function chao(cena) {
  const r = semente(5), cor = new Float32Array(NX * NZ * 3), c = new THREE.Color(), ruido = (x, z) => Math.sin(x * 0.05 + 1.3 * Math.sin(z * 0.031)) * Math.sin(z * 0.043 + Math.sin(x * 0.027)), h = (i, j) => ALT[limitar(j, 0, NZ - 1) * NX + limitar(i, 0, NX - 1)];
  const nor = new Float32Array(NX * NZ * 3);
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) {
    const k = j * NX + i, x = LIM.x0 + i * PASSO, z = LIM.z0 + j * PASSO, y = ALT[k], d = dentro(x, z), nx = h(i - 1, j) - h(i + 1, j), nz = h(i, j - 1) - h(i, j + 1), l = Math.hypot(nx, 2 * PASSO, nz), incl = 1 - (2 * PASSO) / l; nor[k * 3] = nx / l; nor[k * 3 + 1] = (2 * PASSO) / l; nor[k * 3 + 2] = nz / l;
    c.copy(COR.grama).lerp(COR.grama2, limitar(0.5 + ruido(x, z) * 0.8, 0, 1)); if (z < -40 && x < 160) c.lerp(COR.mata, 0.35 * suave(-40, -120, z)); if (x < -150 && z > -75 && z < 120) c.lerp(COR.pasto, 0.6);
    if (x > 178 && x < 272 && z > -134 && z < 6) c.lerp(COR.savana, 0.8); if (hortas.some((q) => x > q.x0 - 2 && x < q.x1 + 2 && z > q.z0 - 2 && z < q.z1 + 2)) c.lerp(COR.terra, 0.75);
    if (y > 9) c.lerp(COR.rocha, suave(14, 23, y + ruido(x * 2, z * 2) * 3)); c.lerp(COR.rocha, suave(0.12, 0.26, incl)); if (y > 26) c.lerp(COR.neve, suave(27, 31, y));
    if (d < 50) c.lerp(COR.areia, 1 - suave(30, 46, d + ruido(x * 1.7, z * 1.7) * 5)); if (d < 6) c.lerp(COR.molhada, 1 - suave(-1, 5, d)); if (d < -4) c.lerp(COR.fundo, 1 - suave(-20, -4, d)); const lg = Math.hypot((x - LAGO.x) / LAGO.rx, (z - LAGO.z) / LAGO.rz); if (lg < 1.45) c.lerp(COR.areia, 1 - suave(1.15, 1.45, lg));
    const b = 1 + (r() - 0.5) * 0.05; cor[k * 3] = c.r * b; cor[k * 3 + 1] = c.g * b; cor[k * 3 + 2] = c.b * b;
  }
  const mat = LAMB(), P = 24; for (let bj = 0; bj < NZ - 1; bj += P) for (let bi = 0; bi < NX - 1; bi += P) {
    const w = Math.min(P, NX - 1 - bi) + 1, t = Math.min(P, NZ - 1 - bj) + 1, pos = new Float32Array(w * t * 3), nn = new Float32Array(w * t * 3), cc = new Float32Array(w * t * 3), idx = [];
    for (let j = 0; j < t; j++) for (let i = 0; i < w; i++) { const k = j * w + i, K = (bj + j) * NX + bi + i; pos.set([LIM.x0 + (bi + i) * PASSO, ALT[K], LIM.z0 + (bj + j) * PASSO], k * 3); nn.set(nor.subarray(K * 3, K * 3 + 3), k * 3); cc.set(cor.subarray(K * 3, K * 3 + 3), k * 3); if (i + 1 < w && j + 1 < t) idx.push(k, k + w, k + 1, k + 1, k + w, k + w + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nn, 3)); g.setAttribute('color', new THREE.BufferAttribute(cc, 3)); g.setIndex(idx); g.computeBoundingSphere(); const m = new THREE.Mesh(g, mat); m.receiveShadow = true; cena.add(m);
  }
}

/** Textura desenhada na hora: a pista já nasce com as faixas, sem uma segunda superfície por cima do asfalto. */
function textura(w, h, desenha, repete = true) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); desenha(g, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; if (repete) t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t; }
const ASF = '#4b5568';
const dist2 = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
function ruas(cena) {
  const pista = textura(256, 256, (g, w, h) => { g.fillStyle = ASF; g.fillRect(0, 0, w, h); g.fillStyle = '#f2f4f7'; g.fillRect(8, 0, 6, h); g.fillRect(w - 14, 0, 6, h); g.fillStyle = '#ffd75e'; g.fillRect(w / 2 - 4, 0, 8, h * 0.55); });
  const faixa = textura(256, 64, (g, w, h) => { g.fillStyle = ASF; g.fillRect(0, 0, w, h); g.fillStyle = '#f2f4f7'; for (let k = 0; k < 7; k++) g.fillRect(14 + k * 34, 8, 22, h - 16); }, false);
  const P = new Malha(), F = new Malha(), L = new Malha(), O = new Malha(), br = C(0xffffff), S = SOLO, tira = (M, a, b, meia, v0, v1) => { const dx = b[0] - a[0], dz = b[2] - a[2], l = Math.hypot(dx, dz), nx = (-dz / l) * meia, nz = (dx / l) * meia; M.quad([a[0] - nx, a[1], a[2] - nz], [a[0] + nx, a[1], a[2] + nz], [b[0] + nx, b[1], b[2] + nz], [b[0] - nx, b[1], b[2] - nz], br, [0, v0, 1, v0, 1, v1, 0, v1]); };
  for (const e of ARESTAS) if (e.tipo === 'rua') { const a = NOS[e.a], p = (t) => [a.x + e.ux * t, S, a.z + e.uz * t], F0 = mapa.FAIXA_PE - 1.5, F1 = mapa.FAIXA_PE + 1.5; tira(O, p(MEIA), p(F0), MEIA, 0, 1); tira(F, p(F0), p(F1), MEIA, 0, 1); tira(P, p(F1), p(e.L - F1), MEIA, 0, 6); tira(F, p(e.L - F1), p(e.L - F0), MEIA, 0, 1); tira(O, p(e.L - F0), p(e.L - MEIA), MEIA, 0, 1); }
  const liso = C(ASF); for (const z of ZS) for (const x of XS) L.quad([x - MEIA, S, z + MEIA], [x + MEIA, S, z + MEIA], [x + MEIA, S, z - MEIA], [x - MEIA, S, z - MEIA], liso);
  // Estradas: seção transversal emendada nos nós, com acostamento de terra que mergulha no terreno.
  const T = new Malha(), dir = (i) => { const v = NOS[i].viz.filter((k) => !NOS[k].cidade || !NOS[i].cidade); return v; };
  const lado = (i, e) => { const n = NOS[i], v = dir(i).filter((k) => !n.cidade); if (v.length !== 2) return [-e.uz, e.ux]; const o = v[0] === (e.a === i ? e.b : e.a) ? v[1] : v[0], q = NOS[o], s = e.a === i ? 1 : -1; let dx = e.ux * s, dz = e.uz * s, ox = n.x - q.x, oz = n.z - q.z; const l = Math.hypot(ox, oz); ox /= l; oz /= l; let tx = (dx + ox) * s, tz = (dz + oz) * s; const m = Math.hypot(tx, tz) || 1; tx /= m; tz /= m; const k = 1 / Math.max(0.6, Math.abs(tx * e.ux + tz * e.uz)); return [-tz * k, tx * k]; };
  // Cada pista termina antes do entroncamento e um leque de asfalto liga as pontas: nenhuma superfície cobre a outra, então nada pisca.
  // Quanto mais fechado o ângulo entre duas pistas, mais longe do centro elas param.
  const corte = (i, ox, oz, o) => { const n = NOS[i]; let c = 5; for (const k of n.viz) { const q = NOS[k]; if (q === o) continue; const l = Math.hypot(q.x - n.x, q.z - n.z), cs = ((q.x - n.x) * ox + (q.z - n.z) * oz) / l; c = Math.max(c, 4 / Math.tan(Math.acos(limitar(cs, -1, 1)) / 2) + 0.5); } return c; };
  const NOH = new Map(), ponta = (i, e) => {
    const n = NOS[i], s = e.a === i ? 1 : -1, ox = e.ux * s, oz = e.uz * s; if (n.cidade) { const em = Math.abs(ox) > Math.abs(oz) ? [Math.sign(ox), 0] : [0, Math.sign(oz)]; return { x: n.x + em[0] * MEIA, z: n.z + em[1] * MEIA, h: n.h, l: [-em[1] * s, em[0] * s] }; }
    if (n.viz.length < 3) return { x: n.x, z: n.z, h: n.h, l: lado(i, e) }; const o = NOS[e.a === i ? e.b : e.a], c = Math.min(corte(i, ox, oz, o), e.L * 0.46), r = { x: n.x + ox * c, z: n.z + oz * c, h: n.h + ((o.h - n.h) * c) / e.L, l: [-e.uz, e.ux] }; const l = NOH.get(i) || NOH.set(i, []).get(i); r.h -= l.length * 0.018; l.push({ ...r, id: e }); return r;   // um degrau de 2 cm entre as pontas, para o caso de duas se tocarem
  };
  let v = 0; for (const e of ARESTAS) { if (e.tipo === 'rua') continue; const na = NOS[e.a], nb = NOS[e.b], mx = (na.x + nb.x) / 2; if (mx > PONTE.x0 && mx < PONTE.x1 && Math.abs(na.z - PONTE.z) < 2) continue; const a = ponta(e.a, e), b = ponta(e.b, e), p = (n, s, y) => [n.x + n.l[0] * s, n.h + y, n.z + n.l[1] * s], v1 = v + dist2(a, b) / 7;
    P.quad(p(a, -4, 0), p(a, 4, 0), p(b, 4, 0), p(b, -4, 0), br, [0, v, 1, v, 1, v1, 0, v1]); if (!e.calc) for (const s of [1, -1]) { const A = [p(a, 3.6 * s, -0.04), p(a, ACOST * s, -0.5), p(b, ACOST * s, -0.5), p(b, 3.6 * s, -0.04)]; if (s > 0) T.quad(A[1], A[0], A[3], A[2], COR.terra); else T.quad(...A, COR.terra); } v = v1 % 50; }
  const G = new Malha(); for (const [i, l] of NOH) { const n = NOS[i], c = l.flatMap((q) => [1, -1].map((s) => ({ id: q.id, p: [q.x + q.l[0] * 4 * s, q.h, q.z + q.l[1] * 4 * s] }))); c.forEach((q) => { q.a = Math.atan2(q.p[0] - n.x, q.p[2] - n.z); }); c.sort((a, b) => a.a - b.a); c.forEach((q, k) => { const w = c[(k + 1) % c.length]; G.quad([n.x, n.h, n.z], q.p, w.p, w.p, liso); }); }
  const poe = (M, op) => { const m = new THREE.Mesh(M.geo(), new THREE.MeshLambertMaterial(op)); m.receiveShadow = true; cena.add(m); return m; }; poe(P, { map: pista }); poe(F, { map: faixa }); poe(L, { vertexColors: true }); poe(O, { color: ASF }); poe(T, { vertexColors: true, side: THREE.DoubleSide });
  poe(G, { vertexColors: true });
  // Fim de linha: meia-lua no mesmo tom, encostada na ponta da pista.
  const D = new Malha(); NOS.forEach((n) => { if (n.cidade || n.viz.length !== 1) return; const o = NOS[n.viz[0]], a = Math.atan2(n.x - o.x, n.z - o.z), q = (k) => { const w = a - Math.PI / 2 + (k / 10) * Math.PI; return [n.x + Math.sin(w) * 4, n.h, n.z + Math.cos(w) * 4]; }; for (let k = 0; k < 10; k += 2) D.quad([n.x, n.h, n.z], q(k), q(k + 1), q(k + 2), liso); }); poe(D, { vertexColors: true });

  // Calçada das estradas: guia, passeio e um talude de grama que entra no terreno.
  const K = new Malha(), CAL = mapa.calcadas(), G2 = COR.grama2, alto = (p, d) => [p.x, p.y + d, p.z], vira = (s, a, b, c, d, cor) => (s > 0 ? K.quad(a, b, c, d, cor) : K.quad(b, a, d, c, cor));
  for (const { a, b, s } of CAL.faixas) { vira(s, alto(b[0], -0.12), alto(a[0], -0.12), alto(a[0], GUIA), alto(b[0], GUIA), COR.guia); vira(s, alto(b[0], GUIA), alto(a[0], GUIA), alto(a[1], GUIA), alto(b[1], GUIA), COR.calcada); vira(s, alto(b[1], GUIA), alto(a[1], GUIA), alto(a[2], -0.5), alto(b[2], -0.5), G2); }
  for (const p of CAL.topos) { const f = [alto(p[0], -0.5), alto(p[0], GUIA), alto(p[1], GUIA), alto(p[2], -0.5)]; K.quad(...f, COR.guia); K.quad(f[3], f[2], f[1], f[0], COR.guia); }
  for (const { n, a } of CAL.voltas) for (let k = 0; k < 12; k++) { const q = (i, r, d) => { const w = a - Math.PI / 2 + (i / 12) * Math.PI; return [n.x + Math.sin(w) * r, n.h + d, n.z + Math.cos(w) * r]; }; K.quad(q(k + 1, 4, -0.12), q(k, 4, -0.12), q(k, 4, GUIA), q(k + 1, 4, GUIA), COR.guia); K.quad(q(k, 4, GUIA), q(k, PASSEIO, GUIA), q(k + 1, PASSEIO, GUIA), q(k + 1, 4, GUIA), COR.calcada); K.quad(q(k, PASSEIO, GUIA), q(k, ACOST, -0.5), q(k + 1, ACOST, -0.5), q(k + 1, PASSEIO, GUIA), G2); }
  poe(K, { vertexColors: true, side: THREE.DoubleSide });

  // Quadras: esquinas, baias, calçada em volta e gramado no meio, em peças vizinhas que não se cobrem.
  const B = new Malha(), Q = new Malha(), y = S + GUIA, f = S - 0.2; for (let j = 0; j + 1 < ZS.length; j++) for (let i = 0; i + 1 < XS.length; i++) { const x0 = XS[i] + MEIA, x1 = XS[i + 1] - MEIA, z0 = ZS[j] + MEIA, z1 = ZS[j + 1] - MEIA, c = 0, pr = i === 2 && j === 1, g = pr ? C(0xf0d9ad) : (i + j) % 2 ? C(0x9ad46a) : C(0x8ecb60);
    const cx = XS[i] + LADO / 2, cz = ZS[j] + LADO / 2, m = MEIO, n = MEIO - VAGA, u = UTIL, q = (a, b, c2, d) => Q.bloco(cx + a, cx + b, cz + c2, cz + d, y, f, COR.calcada, COR.guia); void x0; void x1; void z0; void z1; void c;
    q(-n, n, u, n); q(-n, n, -n, -u); q(-n, -u, -u, u); q(u, n, -u, u); for (const s of [1, -1]) { const v = (a, b) => (s > 0 ? [a, b] : [-b, -a]); q(-m, -BAIA, ...v(n, m)); q(BAIA, m, ...v(n, m)); q(...v(n, m), BAIA, n); q(...v(n, m), -n, -BAIA); }
    Q.quad([cx - u, y, cz + u], [cx + u, y, cz + u], [cx + u, y, cz - u], [cx - u, y, cz - u], g);
    for (const [s, ex] of [[1, 0], [-1, 0], [1, 1], [-1, 1]]) { const pt = (t, w) => (ex ? [cx + s * w, S, cz - s * t] : [cx + s * t, S, cz + s * w]); B.quad(pt(-BAIA, m), pt(BAIA, m), pt(BAIA, n), pt(-BAIA, n), br, [0, 0, VAGAS_LADO, 0, VAGAS_LADO, 1, 0, 1]); }
  }
  // Calçada de fora da cidade: contínua, só abre onde uma estrada sai.
  const o = CALCADA_FORA, a0 = MEIA + o, corre = (de, ate, vaos, fn) => { let p = de; for (const v of vaos.sort((a, b) => a - b)) { fn(p, v - 4); p = v + 4; } fn(p, ate); }, sai = (ex, ez) => mapa.SAIDAS.filter((q) => q.ex === ex && q.ez === ez).map((q) => (ex ? q.z : q.x));
  for (const s of [1, -1]) { const X = s > 0 ? XS.at(-1) : XS[0], Z = s > 0 ? ZS.at(-1) : ZS[0], v = (c) => (s > 0 ? [c + MEIA, c + a0] : [c - a0, c - MEIA]); corre(ZS[0] - a0, ZS.at(-1) + a0, sai(s, 0), (p, q) => Q.bloco(...v(X), p, q, y, S - 1, COR.calcada, COR.guia)); corre(XS[0] - MEIA, XS.at(-1) + MEIA, sai(0, s), (p, q) => Q.bloco(p, q, ...v(Z), y, S - 1, COR.calcada, COR.guia)); }
  for (const s of [1, -1]) { const z = PONTE.z + s * 4.45; Q.bloco(PONTE.x0, PONTE.x1, z - 0.45, z + 0.45, PONTE.y + GUIA, PONTE.y - 0.1, COR.calcada, COR.guia); }
  // Pedestal da estrela na praça, píer, pista do aeroporto e heliponto.
  const cx = mapa.praca.x, cz = mapa.praca.z; for (const [R, h0, h1, k] of [[4.6, 0, 0.45, 0xffffff], [3.4, 0.45, 0.9, 0x4fc4cf], [1.1, 0.9, 3.1, 0xffffff]]) for (let s = 0; s < 20; s++) { const p = (q, h) => [cx + Math.sin((q / 20) * 6.2832) * R, y + h, cz + Math.cos((q / 20) * 6.2832) * R]; Q.quad(p(s, h0), p(s + 1, h0), p(s + 1, h1), p(s, h1), C(k)); Q.quad([cx, y + h1, cz], p(s, h1), p(s + 0.5, h1), p(s + 1, h1), C(k)); } mapa.solido({ x: cx, z: cz, r: 4.6, y0: S, y1: y + 0.45 }); mapa.solido({ x: cx, z: cz, r: 3.4, y0: S, y1: y + 0.9 }); mapa.solido({ x: cx, z: cz, r: 1.1, y0: S, y1: y + 6 });
  for (const p of PIERES) { const compr = p.x1 - p.x0 > p.z1 - p.z0, n = Math.round(compr ? p.x1 - p.x0 : p.z1 - p.z0); for (let k = 0; k < n; k++) { const c = k % 2 ? COR.madeira : C(0xd9a566), t = (q) => (compr ? p.x0 : p.z0) + ((q * 1) / n) * (compr ? p.x1 - p.x0 : p.z1 - p.z0); if (compr) Q.bloco(t(k), t(k + 1), p.z0, p.z1, p.y, p.y - 0.25, c, COR.madeira2); else Q.bloco(p.x0, p.x1, t(k), t(k + 1), p.y, p.y - 0.25, c, COR.madeira2); if (k % 5 === 2) for (const s of [0, 1]) { const a = compr ? t(k + 0.5) : s ? p.x1 - 0.3 : p.x0 + 0.3, b = compr ? (s ? p.z1 - 0.3 : p.z0 + 0.3) : t(k + 0.5); Q.bloco(a - 0.16, a + 0.16, b - 0.16, b + 0.16, p.y - 0.26, -6, COR.madeira2); mapa.solido({ x: a, z: b, r: 0.2, y0: -6, y1: p.y - 0.3 }); } } mapa.solido({ x0: p.x0, x1: p.x1, z0: p.z0, z1: p.z1, y0: p.y - 0.25, y1: p.y, pier: true }); }
  poe(Q, { vertexColors: true });
  // Cada vaga é um azulejo da textura: asfalto mais claro com a linha branca em volta, aberta para a rua.
  const vaga = textura(192, 96, (g, w, h) => { g.fillStyle = '#5b667b'; g.fillRect(0, 0, w, h); g.fillStyle = '#f2f4f7'; g.fillRect(0, 0, 3, h); g.fillRect(w - 3, 0, 3, h); g.fillRect(0, 0, w, 5); }); vaga.wrapS = THREE.RepeatWrapping; poe(B, { map: vaga });
  const voo = textura(256, 1024, (g, w, h) => { g.fillStyle = '#5a6375'; g.fillRect(0, 0, w, h); g.fillStyle = '#f6f7f9'; g.fillRect(8, 0, 6, h); g.fillRect(w - 14, 0, 6, h); for (let k = 0; k < 9; k++) g.fillRect(w / 2 - 5, 130 + k * 90, 10, 50); for (const b of [26, h - 86]) for (let k = 0; k < 8; k++) g.fillRect(26 + k * 27, b, 15, 60); }, false), V = new Malha(), my = SOLO + 0.02; V.quad([PISTA.x - 9, my, PISTA.z1], [PISTA.x + 9, my, PISTA.z1], [PISTA.x + 9, my, PISTA.z0], [PISTA.x - 9, my, PISTA.z0], br); poe(V, { map: voo });
  const pt = NOS[mapa.patio], A = new Malha(), cinza = C(0x8f98a8); A.bloco(530, PISTA.x - 9.02, -16, 12, SOLO + 0.02, SOLO - 0.5, cinza); for (const k of [1, -1]) { const a = [PISTA.x + 9 * k, my, PISTA.z1], b = [PISTA.x + 9 * k, my, PISTA.z0], c = [PISTA.x + 14 * k, my - 0.6, PISTA.z0 - 5], d = [PISTA.x + 14 * k, my - 0.6, PISTA.z1 + 5]; if (k > 0) A.quad(a, d, c, b, COR.grama2); else A.quad(b, c, d, a, COR.grama2); const z = k > 0 ? PISTA.z1 : PISTA.z0, e = [PISTA.x - 9, my, z], f = [PISTA.x + 9, my, z], g = [PISTA.x + 14, my - 0.6, z + 5 * k], h = [PISTA.x - 14, my - 0.6, z + 5 * k]; if (k > 0) A.quad(h, g, f, e, COR.grama2); else A.quad(e, f, g, h, COR.grama2); } void pt; poe(A, { vertexColors: true });
  const H = textura(256, 256, (g, w) => { g.fillStyle = '#5a6375'; g.fillRect(0, 0, w, w); g.strokeStyle = '#ffd75e'; g.lineWidth = 12; g.beginPath(); g.arc(128, 128, 104, 0, 7); g.stroke(); g.fillStyle = '#fff'; g.fillRect(82, 70, 22, 116); g.fillRect(152, 70, 22, 116); g.fillRect(100, 116, 56, 22); }, false), hh = new THREE.Mesh(new THREE.CylinderGeometry(HELIPONTO.r, HELIPONTO.r + 0.4, 0.7, 40), [new THREE.MeshLambertMaterial({ color: 0xb4bcc8 }), new THREE.MeshLambertMaterial({ map: H }), new THREE.MeshLambertMaterial({ color: 0xb4bcc8 })]); const yh = mapa.terreno(HELIPONTO.x, HELIPONTO.z); hh.position.set(HELIPONTO.x, yh, HELIPONTO.z); hh.receiveShadow = true; cena.add(hh); HELIPONTO.y = yh + 0.35; mapa.solido({ x: HELIPONTO.x, z: HELIPONTO.z, r: HELIPONTO.r, y0: yh - 1, y1: yh + 0.35 });
}
function ponte(cena) {
  const m = modelo(48), tab = m.col.reduce((a, b) => ((b[3] - b[0]) * (b[5] - b[2]) > (a[3] - a[0]) * (a[5] - a[2]) ? b : a)), sx = (PONTE.x1 - PONTE.x0) / ((tab[3] - tab[0]) * U), sz = (PONTE.meia * 2) / ((tab[5] - tab[2]) * U), sy = 2.1, g = new THREE.Mesh(geometria(48, 0), MAT); g.scale.set(sx, sy, sz); g.position.set((PONTE.x0 + PONTE.x1) / 2, PONTE.y - tab[4] * U * sy, PONTE.z); g.castShadow = g.receiveShadow = true; cena.add(g);
  for (const s of [1, -1]) mapa.solido({ x0: PONTE.x0, x1: PONTE.x1, z0: PONTE.z + s * (PONTE.meia - 0.15) - 0.15, z1: PONTE.z + s * (PONTE.meia - 0.15) + 0.15, y0: PONTE.y - 0.6, y1: PONTE.y + 1.3 });
  for (const c of m.col) { const k = (v, s) => v * U * s; if (c[4] < tab[1] + 0.5 && c[4] - c[1] > 3) mapa.solido({ x0: g.position.x + k(c[0], sx), x1: g.position.x + k(c[3], sx), z0: g.position.z + k(c[2], sz), z1: g.position.z + k(c[5], sz), y0: -9, y1: PONTE.y - 0.8 }); }
}

/** Mar e lago no mesmo desenho: raso claro, fundo escuro, espuma na beira e brilho do sol. */
export class Agua {
  constructor(cena) {
    const w = NX, h = NZ, d = new Uint8Array(w * h); for (let k = 0; k < w * h; k++) d[k] = limitar(((ALT[k] + 11) / 13) * 255, 0, 255); const t = new THREE.DataTexture(d, w, h, THREE.RedFormat); t.magFilter = t.minFilter = THREE.LinearFilter; t.unpackAlignment = 1; t.needsUpdate = true;
    this.u = { t: { value: 0 }, fundo: { value: t }, sol: { value: new THREE.Vector3(0, 1, 0) }, luz: { value: new THREE.Color(1, 1, 1) }, amb: { value: new THREE.Color(1, 1, 1) }, neb: { value: new THREE.Color(1, 1, 1) }, dn: { value: new THREE.Vector2(200, 900) }, nivel: { value: 0 } };
    const mat = (nivel) => new THREE.ShaderMaterial({ transparent: true, depthWrite: true, uniforms: { ...this.u, nivel: { value: nivel } }, vertexShader: 'varying vec3 P; void main(){ vec4 p = modelMatrix*vec4(position,1.0); P = p.xyz; gl_Position = projectionMatrix*viewMatrix*p; }',
      fragmentShader: `varying vec3 P; uniform float t, nivel; uniform sampler2D fundo; uniform vec3 sol, luz, amb, neb; uniform vec2 dn;
      vec2 onda(vec2 p){ float a = t*0.9; return vec2(cos(p.x*0.21+a)+0.6*cos(p.x*0.53+p.y*0.31-a*1.3)+0.35*cos(p.y*1.1+p.x*0.7+a*1.9), cos(p.y*0.24-a*0.8)+0.6*cos(p.y*0.47-p.x*0.35+a*1.1)+0.35*cos(p.x*1.2-p.y*0.8-a*1.7)); }
      void main(){ vec2 uv = (P.xz-vec2(${LIM.x0.toFixed(1)},${LIM.z0.toFixed(1)}))/${PASSO.toFixed(1)}; uv = (uv+0.5)/vec2(${w.toFixed(1)},${h.toFixed(1)}); float dentroG = step(0.0,uv.x)*step(uv.x,1.0)*step(0.0,uv.y)*step(uv.y,1.0); float alt = mix(-11.0, texture2D(fundo, uv).r*13.0-11.0, dentroG), prof = max(0.0, nivel-alt);
        vec3 V = cameraPosition-P; float d = length(V); V /= d; float longe = exp(-d*0.008); vec2 g = onda(P.xz)*0.075*(0.25+0.75*longe); vec3 N = normalize(vec3(-g.x,1.0,-g.y));
        vec3 raso = vec3(0.16,0.78,0.74), fdo = vec3(0.015,0.27,0.50); float k = 1.0-exp(-prof*0.42); vec3 c = mix(raso, fdo, k);
        float dif = max(dot(N,sol),0.0); c *= amb + luz*(0.35+0.65*dif); float fr = pow(1.0-max(dot(N,V),0.0), 4.0); c = mix(c, neb*1.02, fr*0.55);
        vec3 R = reflect(-sol, N); c += luz*pow(max(dot(R,V),0.0), 140.0)*1.6*longe; c += luz*0.05*max(0.0, sin(P.x*1.3+t)*sin(P.z*1.1-t*1.2)-0.55)*longe;
        float beira = prof + 0.16*sin(t*0.8+P.x*0.12+P.z*0.1) + 0.07*sin(P.x*1.7+P.z*1.3); float esp = (1.0-smoothstep(0.10,0.34,beira))*0.85 + (1.0-smoothstep(0.0,0.10,abs(beira-0.72-0.2*sin(t*0.5))))*0.28; c = mix(c, (amb+luz*0.8)*vec3(0.95), clamp(esp,0.0,1.0)*(nivel>0.5?0.5:1.0));
        float a = mix(0.5, 0.97, 1.0-exp(-prof*0.75)); a = max(a, esp*0.8); a = mix(a, 1.0, clamp(d*0.004,0.0,1.0)); c = mix(c, neb, smoothstep(dn.x, dn.y, d)); gl_FragColor = vec4(c, a);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` });
    const p = new THREE.PlaneGeometry(4200, 4200, 24, 24); p.rotateX(-Math.PI / 2); const mar = new THREE.Mesh(p, mat(0)); mar.position.set(130, 0, 5); mar.renderOrder = 1; cena.add(mar);
    const l = new THREE.CircleGeometry(1, 48); l.rotateX(-Math.PI / 2); l.scale(LAGO.rx * 1.3, 1, LAGO.rz * 1.3); const lago = new THREE.Mesh(l, mat(LAGO.y)); lago.position.set(LAGO.x, LAGO.y, LAGO.z); lago.renderOrder = 1; cena.add(lago);
  }
}

/** Céu, sol, lua, estrelas, nuvens do pacote e as luzes. hora vai de 0 a 24. */
export class Ceu {
  constructor(cena, renderer, { sombra = 2048, raio = 60 } = {}) {
    this.cena = cena; this.r = renderer; this.raio = raio; this.hora = 9; this.u = { cima: { value: C(0x3d9be9) }, baixo: { value: C(0xbfe6f7) }, sol: { value: new THREE.Vector3(0, 1, 0) }, brilho: { value: C(0xffe9b0) }, noite };
    this.domo = new THREE.Mesh(new THREE.SphereGeometry(1500, 32, 18), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, depthTest: false, uniforms: this.u, vertexShader: 'varying vec3 D; void main(){ D = position; gl_Position = projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.0); }',
      fragmentShader: `varying vec3 D; uniform vec3 cima, baixo, sol, brilho; uniform float noite; float h(vec3 p){ return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5); }
      void main(){ vec3 d = normalize(D); float a = max(d.y,0.0); vec3 c = mix(baixo, cima, 1.0-exp(-a*3.4)); float s = max(dot(d,sol),0.0); c += brilho*(pow(s,10.0)*0.22+pow(s,90.0)*0.35)*(1.0-noite); c = mix(c, vec3(3.2,2.9,2.1), smoothstep(0.9985,0.9990,s)*(1.0-noite)); float l = max(dot(d,-sol),0.0); c = mix(c, vec3(1.35,1.4,1.6), smoothstep(0.9988,0.9992,l)*noite); c += vec3(0.35,0.42,0.65)*pow(l,60.0)*0.3*noite;
        vec3 q = floor(d*150.0); float e = h(q); vec3 f = fract(d*150.0)-0.5; if (e>0.991 && d.y>0.02) c += vec3(1.0,0.97,0.9)*smoothstep(0.42,0.0,length(f))*noite*(e-0.985)*90.0; gl_FragColor = vec4(c,1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }` })); this.domo.frustumCulled = false; this.domo.renderOrder = -10; cena.add(this.domo);
    this.hemi = new THREE.HemisphereLight(0xdff2ff, 0xa89a78, 1.4); cena.add(this.hemi); this.sol = new THREE.DirectionalLight(0xfff0d2, 3); this.sol.castShadow = sombra > 0; cena.add(this.sol, this.sol.target); const s = this.sol.shadow; s.mapSize.set(sombra || 16, sombra || 16); Object.assign(s.camera, { left: -raio, right: raio, top: raio, bottom: -raio, near: 10, far: 420 }); s.bias = -0.0004; s.normalBias = 0.06;
    cena.fog = new THREE.Fog(0xbfe6f7, 220, 900);
    const mn = prepara(new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0, fog: false }), function nuvem(sh) { sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += vec3(0.32)*(1.0-noite*0.9);'); }), r = semente(9); this.nuvens = new THREE.InstancedMesh(geometria(76, 1), mn, 26); this.nuvens.frustumCulled = false; this.ln = Array.from({ length: 26 }, () => ({ x: r.entre(-900, 1100), z: r.entre(-900, 900), y: r.entre(110, 190), e: r.entre(8, 18), a: r() * 6, v: r.entre(1.2, 2.6) })); cena.add(this.nuvens);
    this.halo = null;
  }
  passo(dt, foco, perto = foco) {
    const H = this.hora, a = ((H - 6) / 12) * Math.PI, alt = Math.sin(a), dia = suave(-0.12, 0.22, alt), tarde = suave(0.5, 0.02, Math.abs(alt)) * (alt > -0.2 ? 1 : 0), u = this.u;
    noite.value = 1 - dia; const dir = u.sol.value.set(Math.cos(a) * 0.86, alt, 0.42).normalize();
    const mix = (n, d, t) => C(n).lerp(C(d), dia).lerp(C(t), tarde * 0.75); u.cima.value.copy(mix(0x0a1636, 0x2f8fe6, 0x5a78c8)); u.baixo.value.copy(mix(0x22355f, 0xbce7f8, 0xffbf8a)); this.cena.fog.color.copy(u.baixo.value);
    // De noite quem ilumina é a lua, do lado oposto; a troca acontece quando as duas estão apagadas.
    const lua = alt < -0.02, L = this.dir || (this.dir = new THREE.Vector3()); L.copy(dir); if (lua) L.negate(); L.y = Math.max(L.y, 0.26); L.normalize(); this.sol.color.copy(lua ? C(0x9db8ff) : C(0xfff3dc).lerp(C(0xffa860), tarde)); this.sol.intensity = lua ? 1.15 * suave(0.02, 0.25, -alt) : 3.1 * suave(-0.02, 0.24, alt);
    this.hemi.intensity = mistura(1.75, 1.55, dia); this.hemi.color.copy(mix(0x8fa3e6, 0xe3f4ff, 0xffd9bd)); this.hemi.groundColor.copy(mix(0x5a6394, 0xb0a27d, 0xa98768));
    // A sombra anda em passos do tamanho de um ponto dela: a borda não treme quando a pessoa caminha. A grade é presa a um lugar perto da pessoa;
    // presa ao centro do mapa, ela escorregava a cada quadro com o giro do sol e a sombra fina tremia.
    const s = this.sol.shadow, px = (this.raio * 2) / s.mapSize.x, z = L, x = new THREE.Vector3(0, 1, 0).cross(z).normalize(), y = new THREE.Vector3().crossVectors(z, x), p = foco, A = new THREE.Vector3(Math.round(perto.x / 8) * 8, Math.round(perto.y / 8) * 8, Math.round(perto.z / 8) * 8), rel = (e) => A.dot(e) + Math.round((p.dot(e) - A.dot(e)) / px) * px, cx = rel(x), cy = rel(y), cz = p.dot(z), T = this.sol.target.position; T.set(0, 0, 0).addScaledVector(x, cx).addScaledVector(y, cy).addScaledVector(z, cz); this.sol.position.copy(T).addScaledVector(L, 200);
    const M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Vector3(), o = new THREE.Vector3(), up = new THREE.Vector3(0, 1, 0); this.ln.forEach((n, i) => { n.x += n.v * dt; if (n.x > 1200) n.x = -1000; M.compose(o.set(n.x, n.y, n.z), q.setFromAxisAngle(up, n.a), e.setScalar(n.e * suave(-1000, -800, n.x) * suave(1200, 1000, n.x) + 0.01)); this.nuvens.setMatrixAt(i, M); }); this.nuvens.instanceMatrix.needsUpdate = true;
  }
}

/** Cópias paradas: um InstancedMesh por modelo e nível, refeito quando a câmera anda. */
const PERTO = { predio: [42, 120, 900], natureza: [20, 55, 330], rua: [22, 55, 210], objeto: [16, 40, 120], veiculo: [30, 80, 300] }, CURTO = { 69: 70, 70: 60, 71: 95, 72: 150, 73: 170, 172: 240, 164: 260, 165: 300, 63: 1200, 74: 1100, 67: 700, 50: 700, 51: 900, 79: 260 };
export class Parados {
  constructor(cena, lista, qualidade = 1) {
    this.q = qualidade; this.sombra = 80; this.fino = 1; this.tipos = []; const por = new Map(); for (const s of lista) (por.get(s.n) || por.set(s.n, []).get(s.n)).push(s); const M = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0);
    for (const [n, l] of por) { const m = modelo(n), d = PERTO[m.cls], t = { n, max: CURTO[n] || d[2], d, itens: l.map((s) => ({ x: s.x, y: s.y, z: s.z, a: s.a, e: s.e, q: new THREE.Quaternion().setFromAxisAngle(up, s.a), r: Math.max(...m.tam) * U * s.e * 0.6, k: 2 })), malhas: [0, 1, 2].map((k) => { const i = new THREE.InstancedMesh(geometria(n, k), MAT, l.length); i.count = 0; i.frustumCulled = false; i.castShadow = k < 2 || m.cls === 'predio'; i.receiveShadow = true; i.instanceMatrix.setUsage(THREE.DynamicDrawUsage); i.somb = 0; i.onBeforeShadow = () => { i.todos = i.count; i.count = i.somb; }; i.onAfterShadow = () => { i.count = i.todos; }; cena.add(i); return i; }) }; this.tipos.push(t); }
    this.uP = new THREE.Vector3(1e9, 0, 0); this.uD = new THREE.Vector3(); this.uF = new THREE.Vector3(); this.D = new THREE.Vector3(); this.M = M; this.qq = q; this.t = 9;
  }
  passo(cam, dt, ja = false) {
    this.t += dt; cam.getWorldDirection(this.D); const P = cam.position; if (!ja && this.t < 0.1) return; if (!ja && P.distanceToSquared(this.uP) < 4 && this.D.dot(this.uD) > 0.9985 && (!this.foco || this.foco.distanceToSquared(this.uF) < 16)) return; this.t = 0; this.uP.copy(P); this.uD.copy(this.D); if (this.foco) this.uF.copy(this.foco);
    const meio = Math.atan(Math.tan((cam.fov * Math.PI) / 360) * Math.max(1, cam.aspect)) + 0.2, cs = Math.cos(meio), sn = Math.sin(meio), D = this.D, v = new THREE.Vector3(), e = new THREE.Vector3(), M = this.M;
    // Na passada da sombra só entram as cópias perto da área sombreada; por isso elas vão primeiro na lista.
    const R = this.sombra, F = this.foco || P; for (const t of this.tipos) { const c = [0, 0, 0], mx = t.max * this.q, longe = [[], [], []]; for (const i of t.itens) {
      const dx = i.x - P.x, dy = i.y - P.y, dz = i.z - P.z, d = Math.hypot(dx, dy, dz) - i.r * 0.5; if (d > mx) continue;
      if (d > 45) { const f = dx * D.x + dy * D.y + dz * D.z, l = Math.sqrt(Math.max(0, dx * dx + dy * dy + dz * dz - f * f)); if (l * cs - f * sn > i.r) continue; }
      // Só troca de nível depois de passar um pouco do limite: parado na divisa, o modelo não fica alternando.
      const a = t.d[0] * this.q * this.fino, b = t.d[1] * this.q; let k = i.k; if (k === 0 ? d > a * 1.12 : k === 1 ? d > b * 1.1 || d < a : d < b) k = d < a ? 0 : d < b ? 1 : 2; i.k = k;
      const s = i.e * suave(mx, mx * 0.88, d); if (s < 0.02) continue; M.compose(v.set(i.x, i.y, i.z), i.q, e.setScalar(s)); if (Math.hypot(i.x - F.x, i.z - F.z) < R + i.r * 3) t.malhas[k].setMatrixAt(c[k]++, M); else longe[k].push(...M.elements); }
      t.malhas.forEach((m, k) => { m.somb = c[k]; const l = longe[k]; if (l.length) { m.instanceMatrix.array.set(l, c[k] * 16); c[k] += l.length / 16; } });
      t.malhas.forEach((m, k) => { if (m.count || c[k]) { m.count = c[k]; m.visible = c[k] > 0; m.instanceMatrix.needsUpdate = true; } }); }
  }
}
/** Brilho dos postes à noite: uma mancha de luz no chão e a lâmpada acesa, sem luz de verdade por poste. */
class Postes {
  constructor(cena) { const g = new THREE.SphereGeometry(0.34, 10, 8), m = new THREE.MeshBasicMaterial({ color: 0xffe2a0, transparent: true, opacity: 0 }); this.m = new THREE.InstancedMesh(g, m, postes.length); const M = new THREE.Matrix4(); postes.forEach((p, i) => { M.makeScale(1, 0.4, 1).setPosition(p.x, p.y - 0.12, p.z); this.m.setMatrixAt(i, M); }); this.m.frustumCulled = false; cena.add(this.m);
    const t = document.createElement('canvas'); t.width = t.height = 64; const c = t.getContext('2d'), r = c.createRadialGradient(32, 32, 2, 32, 32, 32); r.addColorStop(0, 'rgba(255,214,140,.85)'); r.addColorStop(0.5, 'rgba(255,196,110,.3)'); r.addColorStop(1, 'rgba(255,190,100,0)'); c.fillStyle = r; c.fillRect(0, 0, 64, 64); const p = new THREE.PlaneGeometry(11, 11); p.rotateX(-Math.PI / 2); this.c = new THREE.InstancedMesh(p, new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(t), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -8 }), postes.length); postes.forEach((q, i) => { M.identity().setPosition(q.x, SOLO + GUIA + 0.05, q.z); this.c.setMatrixAt(i, M); }); this.c.frustumCulled = false; this.c.renderOrder = 2; cena.add(this.c); }
  passo() { const n = suave(0.35, 0.8, noite.value); this.m.visible = this.c.visible = n > 0.01; this.m.material.opacity = n; this.c.material.opacity = n * 0.55; }
}
export function monta(cena) { chao(cena); ruas(cena); ponte(cena); return { agua: new Agua(cena), postes: new Postes(cena) }; }
