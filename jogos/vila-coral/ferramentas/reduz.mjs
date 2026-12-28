// Redução de malha por erro quadrático (Garland e Heckbert), com colapso para uma das pontas:
// os vértices que sobram são sempre vértices originais, então pesos de osso e posições continuam exatos.

/** Junta vértices na mesma posição (e com os mesmos ossos). Devolve posições únicas e triângulos sem degenerados. */
export function solda(pos, idx, chaveExtra) {
  const mapa = new Map(), de = new Int32Array(pos.length / 3), un = [];
  for (let i = 0; i < de.length; i++) {
    const k = `${Math.round(pos[i * 3] * 5e3)},${Math.round(pos[i * 3 + 1] * 5e3)},${Math.round(pos[i * 3 + 2] * 5e3)}` + (chaveExtra ? chaveExtra(i) : '');
    let j = mapa.get(k); if (j === undefined) { j = un.length; un.push(i); mapa.set(k, j); } de[i] = j;
  }
  const tri = [];
  for (let t = 0; t < idx.length; t += 3) { const a = de[idx[t]], b = de[idx[t + 1]], c = de[idx[t + 2]]; if (a !== b && b !== c && a !== c) tri.push(a, b, c); }
  return { un, tri };
}

class Fila {
  constructor() { this.k = []; this.v = []; }
  get n() { return this.k.length; }
  poe(k, v) { const K = this.k, V = this.v; let i = K.length; K.push(k); V.push(v); while (i) { const p = (i - 1) >> 1; if (K[p] <= k) break; K[i] = K[p]; V[i] = V[p]; i = p; } K[i] = k; V[i] = v; }
  tira() {
    const K = this.k, V = this.v, r = V[0]; this.ultima = K[0]; const k = K.pop(), v = V.pop(), n = K.length;
    if (n) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= n) break; if (c + 1 < n && K[c + 1] < K[c]) c++; if (K[c] >= k) break; K[i] = K[c]; V[i] = V[c]; i = c; } K[i] = k; V[i] = v; }
    return r;
  }
}

/** P: posições [x,y,z,...] únicas; T: triângulos; erro: afastamento máximo tolerado na unidade do modelo. */
export function reduz(P, T, erro, minimo = 4) {
  const nv = P.length / 3, nt = T.length / 3, Q = new Float64Array(nv * 10), tri = Int32Array.from(T), vivo = new Uint8Array(nt).fill(1), viz = Array.from({ length: nv }, () => new Set());
  const nor = (a, b, c, o) => { const ax = P[a * 3], ay = P[a * 3 + 1], az = P[a * 3 + 2], ux = P[b * 3] - ax, uy = P[b * 3 + 1] - ay, uz = P[b * 3 + 2] - az, vx = P[c * 3] - ax, vy = P[c * 3 + 1] - ay, vz = P[c * 3 + 2] - az; o[0] = uy * vz - uz * vy; o[1] = uz * vx - ux * vz; o[2] = ux * vy - uy * vx; const l = Math.hypot(o[0], o[1], o[2]); if (l > 0) { o[0] /= l; o[1] /= l; o[2] /= l; } return l; };
  const n = [0, 0, 0], n2 = [0, 0, 0], arestas = new Map();
  const soma = (v, a, b, c, d, w) => { const i = v * 10; Q[i] += w * a * a; Q[i + 1] += w * a * b; Q[i + 2] += w * a * c; Q[i + 3] += w * a * d; Q[i + 4] += w * b * b; Q[i + 5] += w * b * c; Q[i + 6] += w * b * d; Q[i + 7] += w * c * c; Q[i + 8] += w * c * d; Q[i + 9] += w * d * d; };
  for (let t = 0; t < nt; t++) {
    const a = tri[t * 3], b = tri[t * 3 + 1], c = tri[t * 3 + 2]; viz[a].add(t); viz[b].add(t); viz[c].add(t);
    if (nor(a, b, c, n) <= 0) continue; const d = -(n[0] * P[a * 3] + n[1] * P[a * 3 + 1] + n[2] * P[a * 3 + 2]);
    for (const v of [a, b, c]) soma(v, n[0], n[1], n[2], d, 1);
    for (const [p, q] of [[a, b], [b, c], [c, a]]) { const k = p < q ? p * nv + q : q * nv + p; arestas.set(k, (arestas.get(k) || 0) + 1); }
  }
  // Borda aberta: um plano em pé sobre a aresta segura o contorno no lugar.
  for (let t = 0; t < nt; t++) { const a = tri[t * 3], b = tri[t * 3 + 1], c = tri[t * 3 + 2]; if (nor(a, b, c, n) <= 0) continue; for (const [p, q] of [[a, b], [b, c], [c, a]]) { if (arestas.get(p < q ? p * nv + q : q * nv + p) !== 1) continue; const ex = P[q * 3] - P[p * 3], ey = P[q * 3 + 1] - P[p * 3 + 1], ez = P[q * 3 + 2] - P[p * 3 + 2]; let x = ey * n[2] - ez * n[1], y = ez * n[0] - ex * n[2], z = ex * n[1] - ey * n[0]; const l = Math.hypot(x, y, z) || 1; x /= l; y /= l; z /= l; const d = -(x * P[p * 3] + y * P[p * 3 + 1] + z * P[p * 3 + 2]); soma(p, x, y, z, d, 3); soma(q, x, y, z, d, 3); } }
  const custo = (v, w) => { const i = v * 10, j = w * 10, x = P[w * 3], y = P[w * 3 + 1], z = P[w * 3 + 2], q = (k) => Q[i + k] + Q[j + k]; return Math.max(0, q(0) * x * x + 2 * q(1) * x * y + 2 * q(2) * x * z + 2 * q(3) * x + q(4) * y * y + 2 * q(5) * y * z + 2 * q(6) * y + q(7) * z * z + 2 * q(8) * z + q(9)); };
  const fila = new Fila(), versao = new Int32Array(nv), morto = new Uint8Array(nv);
  const comp = (v, w) => 1e-9 * Math.hypot(P[v * 3] - P[w * 3], P[v * 3 + 1] - P[w * 3 + 1], P[v * 3 + 2] - P[w * 3 + 2]);
  const propoe = (v, w) => { const a = custo(v, w), b = custo(w, v); if (a <= b) fila.poe(a + comp(v, w), [v, w, versao[v], versao[w]]); else fila.poe(b + comp(v, w), [w, v, versao[w], versao[v]]); };
  for (const k of arestas.keys()) propoe(Math.floor(k / nv), k % nv);
  let restam = nt; const lim = erro * erro;
  while (fila.n && restam > minimo) {
    const [v, w, a, b] = fila.tira(); if (fila.ultima > lim) break; if (morto[v] || morto[w] || versao[v] !== a || versao[w] !== b) continue;
    // Recusa colapso que vira um triângulo do avesso ou muda muito a direção dele.
    let ruim = false; for (const t of viz[v]) { const i = t * 3; if (tri[i] === w || tri[i + 1] === w || tri[i + 2] === w) continue; const l1 = nor(tri[i], tri[i + 1], tri[i + 2], n), l2 = nor(tri[i] === v ? w : tri[i], tri[i + 1] === v ? w : tri[i + 1], tri[i + 2] === v ? w : tri[i + 2], n2); if (l2 <= 1e-12 || (l1 > 0 && n[0] * n2[0] + n[1] * n2[1] + n[2] * n2[2] < 0.35)) { ruim = true; break; } }
    if (ruim) continue;
    // Condição de ligação: mais de dois vizinhos em comum deixaria a malha com abas.
    const V = new Set(), W = new Set(); for (const t of viz[v]) for (let k = 0; k < 3; k++) V.add(tri[t * 3 + k]); for (const t of viz[w]) for (let k = 0; k < 3; k++) W.add(tri[t * 3 + k]); let com = 0; for (const x of V) if (x !== v && x !== w && W.has(x)) com++; if (com > 2) continue;
    for (const t of [...viz[v]]) { const i = t * 3; if (tri[i] === w || tri[i + 1] === w || tri[i + 2] === w) { vivo[t] = 0; restam--; for (let k = 0; k < 3; k++) viz[tri[i + k]].delete(t); } else { for (let k = 0; k < 3; k++) if (tri[i + k] === v) tri[i + k] = w; viz[w].add(t); } }
    viz[v].clear(); morto[v] = 1; versao[w]++; for (let k = 0; k < 10; k++) Q[w * 10 + k] += Q[v * 10 + k];
    const novos = new Set(); for (const t of viz[w]) for (let k = 0; k < 3; k++) novos.add(tri[t * 3 + k]); novos.delete(w); for (const x of novos) propoe(w, x);
  }
  const s = []; for (let t = 0; t < nt; t++) if (vivo[t]) s.push(tri[t * 3], tri[t * 3 + 1], tri[t * 3 + 2]);
  return s;
}

/** Normais por canto, somadas pela área e pelo ângulo, com quebra nas quinas vivas. Devolve vértices prontos: [{v, n:[x,y,z]}] e índices. */
export function normais(P, T, quina = 50) {
  const c0 = Math.cos((quina * Math.PI) / 180), nt = T.length / 3, F = [], em = new Map();
  for (let t = 0; t < nt; t++) { const [a, b, c] = [T[t * 3], T[t * 3 + 1], T[t * 3 + 2]], e = (i, k) => P[i * 3 + k], u = [0, 1, 2].map((k) => e(b, k) - e(a, k)), v = [0, 1, 2].map((k) => e(c, k) - e(a, k)), n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]], l = Math.hypot(...n) || 1; F.push({ n: n.map((x) => x / l), a: l }); for (const i of [a, b, c]) { let L = em.get(i); if (!L) em.set(i, (L = [])); L.push(t); } }
  const verts = [], idx = [], ja = new Map();
  for (let t = 0; t < nt; t++) for (let k = 0; k < 3; k++) {
    const i = T[t * 3 + k], s = [0, 0, 0]; for (const o of em.get(i)) { const d = F[o].n[0] * F[t].n[0] + F[o].n[1] * F[t].n[1] + F[o].n[2] * F[t].n[2]; if (d >= c0) for (let q = 0; q < 3; q++) s[q] += F[o].n[q] * F[o].a; }
    const l = Math.hypot(...s) || 1, n = s.map((x) => Math.round((x / l) * 127)), ch = `${i},${n}`; let j = ja.get(ch); if (j === undefined) { j = verts.length; verts.push({ v: i, n }); ja.set(ch, j); } idx.push(j);
  }
  return { verts, idx };
}
