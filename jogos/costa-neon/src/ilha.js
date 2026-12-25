// Ilha das Garças, ponte, píeres, pedras e fundo do mar: só malhas. Alturas e colisões vêm do mapa.
import * as THREE from 'three';
import { Malha, V } from 'jogo/malha.js';
import { materialGeral } from 'jogo/materiais.js';
import { semente, dist } from 'jogo/base.js';
import * as M from 'jogo/mapa.js';

const FOSCO = [0.9, 0, 0], METAL = [0.3, 0.85, 0], LUZ = [0.4, 0, 2.4], TECA = [0.75, 0, 0], BX = { baixo: true };
const C = (h) => new THREE.Color(h), GRAMA = [C(0x6f8f4c), C(0x5d7f45), C(0x8a9c58)], AREIA = C(0xf2d2a4), MOLHADA = C(0xc7a47e), FUNDO = C(0x86a892), ROCHA = C(0x8f8078);

function terra(cena, mat) {
  const N = 166, K = 228, x0 = 403, x1 = 1150, z0 = -512, z1 = 512, p = [], c = [], a = [], ix = [], r = semente(12), k = new THREE.Color();
  for (let j = 0; j <= K; j++) for (let i = 0; i <= N; i++) {
    const x = x0 + ((x1 - x0) * i) / N, z = z0 + ((z1 - z0) * j) / K, h = M.terreno(x, z), d = M.dentroIlha(x, z); p.push(x, h, z);
    const incl = Math.hypot(M.terreno(x + 2, z) - M.terreno(x - 2, z), M.terreno(x, z + 2) - M.terreno(x, z - 2)) / 4, q = r();
    if (h < M.NIVEL_MAR - 0.05) k.copy(MOLHADA).lerp(FUNDO, Math.min(1, (M.NIVEL_MAR - h) / 2.5)).multiplyScalar(0.85 + q * 0.2); else if (d < 20 + q * 5) k.copy(AREIA).multiplyScalar(0.92 + q * 0.12); else { k.copy(GRAMA[Math.floor(q * 3)]).multiplyScalar(0.86 + r() * 0.2); if (incl > 0.3) k.lerp(ROCHA, Math.min(0.75, (incl - 0.3) * 5)); }
    c.push(k.r, k.g, k.b); a.push(0.93, 0, 0);
  }
  for (let j = 0; j < K; j++) for (let i = 0; i < N; i++) { const o = j * (N + 1) + i; ix.push(o, o + N + 1, o + 1, o + 1, o + N + 1, o + N + 2); }
  const g = new THREE.BufferGeometry(); for (const [n, l] of [['position', p], ['color', c], ['aMat', a]]) g.setAttribute(n, new THREE.Float32BufferAttribute(l, 3)); g.setIndex(ix); g.computeVertexNormals();
  const m = new THREE.Mesh(g, mat); m.receiveShadow = true; cena.add(m);
}

function ruas(m, n) {
  const AS = 0x3b3744, y = M.CALCADA;
  for (const [i, j] of M.RUAS_ILHA.slice(1)) {
    const a = M.NOS[i], b = M.NOS[j], v = a.x === b.x, L = Math.hypot(b.x - a.x, b.z - a.z), cx = (a.x + b.x) / 2, cz = (a.z + b.z) / 2;
    m.chapa(cx, y + 0.012, cz, v ? 16.4 : L + 16.4, v ? L + 16.4 : 16.4, 0xd9c2b4, FOSCO);
  }
  for (const [i, j] of M.RUAS_ILHA.slice(1)) {
    const a = M.NOS[i], b = M.NOS[j], v = a.x === b.x, L = Math.hypot(b.x - a.x, b.z - a.z), cx = (a.x + b.x) / 2, cz = (a.z + b.z) / 2;
    m.chapa(cx, y + 0.024 + (v ? 0.004 : 0), cz, v ? 12 : L + 12, v ? L + 12 : 12, AS, [0.62, 0, 0]);
    for (let t = 12; t < L - 10; t += 7) { const x = v ? a.x : Math.min(a.x, b.x) + t, z = v ? Math.min(a.z, b.z) + t : a.z; m.chapa(x, y + 0.036, z, v ? 0.16 : 3, v ? 3 : 0.16, 0xffc04a, [0.7, 0, 0.12]); }
  }
  // Praça de pedra portuguesa em ondas.
  m.cilindro(742, y, 214, 13.5, 13.5, 0.02, 0xf0dcd0, FOSCO, 40); for (let k = 0; k < 5; k++) { const R = 6 + k * 1.6; for (let i = 0; i < 40; i++) { const a = (i / 40) * 6.283, w = R + Math.sin(a * 8) * 0.4; m.em(742 + Math.sin(a) * w, y + 0.026, 214 + Math.cos(a) * w, a).chapa(0, 0, 0, w * 0.16, 0.32, 0x6a5068, FOSCO); } } m.solta();
  // Mirante no alto do morro: torre de rádio com luz e deque.
  const H = M.alturaChao(M.ILHA.morro.x, M.ILHA.morro.z), { x, z } = M.ILHA.morro;
  m.cilindro(x, H - 0.4, z, 6.6, 6.4, 0.5, 0xb98552, TECA, 24); for (let k = 0; k < 20; k++) { const a = (k / 20) * 6.283, b = ((k + 1) / 20) * 6.283; if (k % 5 === 0) continue; const A = V(x + Math.sin(a) * 6.3, H, z + Math.cos(a) * 6.3), B = V(x + Math.sin(b) * 6.3, H, z + Math.cos(b) * 6.3), u = V(0, 1, 0); m.tubo(A, A.clone().add(u), 0.05, 0.05, 0xf4ece2, FOSCO, 6); m.tubo(A.clone().add(u), B.clone().add(u), 0.04, 0.04, 0xf4ece2, FOSCO, 6); }
  for (const [a, b] of [[1, 1], [1, -1], [-1, -1], [-1, 1]]) m.tubo(V(x + a * 1.3, H, z + b * 1.3), V(x + a * 0.2, H + 22, z + b * 0.2), 0.11, 0.05, 0xd84a3a, METAL, 6);
  for (let k = 0; k < 7; k++) { const t = k / 7, w = 1.3 - 1.1 * t, y1 = H + 22 * t; for (const [a, b, c, d] of [[1, 1, 1, -1], [1, -1, -1, -1], [-1, -1, -1, 1], [-1, 1, 1, 1]]) { m.tubo(V(x + a * w, y1, z + b * w), V(x + c * w, y1, z + d * w), 0.04, 0.04, k % 2 ? 0xf4ece2 : 0xd84a3a, METAL, 4); m.tubo(V(x + a * w, y1, z + b * w), V(x + c * (w - 0.157), y1 + 3.14, z + d * (w - 0.157)), 0.028, 0.028, k % 2 ? 0xf4ece2 : 0xd84a3a, METAL, 4); } }
  n.bola(x, H + 22.3, z, 0.4, 0.4, 0.4, 0xff3a4a, LUZ, 10, 6);
  // Letreiro de chegada na saída da ponte.
  for (const s of [-1, 1]) m.tubo(V(652, y, 315 + s * 9.2), V(652, y + 7, 315 + s * 9.2), 0.2, 0.16, 0xf4ece2, FOSCO, 10); m.caixa(652, y + 6, 315, 0.3, 1.7, 18.8, 0x2a1a3a, FOSCO, BX); for (const e of [6, 7.6]) n.caixa(651.8, y + e, 315, 0.12, 0.12, 18.6, 0x19f0ff, LUZ, BX);
}

function ponte(m, n) {
  const { x0, x1, z } = M.PONTE, y = M.CALCADA, cx = (x0 + x1) / 2, L = x1 - x0;
  m.caixa(cx, -0.95, z, L, 0.95 + y + 0.01, 20, 0xe6d8d0, FOSCO, { baixo: true, corTopo: 0xdcc6b8 }); m.chapa(cx + 14, y + 0.022, z, L + 40, 12, 0x3b3744, [0.62, 0, 0]);
  for (let x = x0 + 4; x < x1 + 24; x += 7) m.chapa(x, y + 0.034, z, 3, 0.16, 0xffc04a, [0.7, 0, 0.12]); for (const s of [-1, 1]) m.chapa(cx + 14, y + 0.034, z + s * 5.6, L + 40, 0.14, 0xf2e8ee, [0.7, 0, 0.12]);
  for (let x = 356; x < 636; x += 31) for (const s of [-1, 1]) { const f = M.terreno(x, z); if (f < -1.2) { m.cilindro(x, f - 0.5, z + s * 7, 1.25, 1.0, -0.9 - f + 0.5, 0xcbb8b2, FOSCO, 14); m.caixa(x, -1.35, z, 1.8, 0.42, 18, 0xcbb8b2, FOSCO, BX); } }
  for (const s of [-1, 1]) {
    const Z = z + s * 9.7; for (let x = 338; x <= 634; x += 3.7) m.caixa(x, y, Z, 0.12, 1.05, 0.12, 0xf4ece2, FOSCO); for (const h of [0.45, 0.78, 1.05]) m.caixa(486, y + h, Z, 296, 0.07, 0.09, 0xf4ece2, FOSCO, BX); n.caixa(486, y - 0.25, z + s * 10.04, 296, 0.09, 0.05, s > 0 ? 0xff2bd0 : 0x19f0ff, LUZ, BX);
    // Dois arcos com tirantes: o marco da baía, visível da orla.
    for (const a0 of [412, 502]) { const A = (t) => V(a0 + 86 * t, y + Math.sin(t * Math.PI) * 17, Z + s * 0.35 - s * Math.sin(t * Math.PI) * 1.2); for (let k = 0; k < 22; k++) { m.tubo(A(k / 22), A((k + 1) / 22), 0.42, 0.42, 0xfdf4ea, [0.4, 0.1, 0], 8); if (k % 2 && k < 22) m.tubo(A(k / 22), V(A(k / 22).x, y, Z + s * 0.3), 0.035, 0.035, 0xe8e0e4, METAL, 4); } for (let k = 1; k < 12; k++) n.bola(A(k / 12).x, A(k / 12).y + 0.46, A(k / 12).z, 0.09, 0.09, 0.09, 0xffe2a8, LUZ, 6, 4); }
  }
}

function pieres(m, n) {
  const y = M.DECK, D = 0xb98552, E = 0x8a5f3a;
  for (const q of M.PIERES) {
    const w = q.x1 - q.x0, d = q.z1 - q.z0, cx = (q.x0 + q.x1) / 2, cz = (q.z0 + q.z1) / 2, aoX = w > d, L = aoX ? w : d, W = aoX ? d : w; m.caixa(cx, y - 0.2, cz, w - 0.1, 0.16, d - 0.1, E, TECA, BX);
    for (let t = 0.22; t < L; t += 0.44) m.caixa(aoX ? q.x0 + t : cx, y - 0.05, aoX ? cz : q.z0 + t, aoX ? 0.4 : w, 0.055, aoX ? d : 0.4, Math.floor(t * 7) % 3 ? D : 0xa8764a, TECA);
    for (let t = 2; t < L; t += 6) for (const s of [-1, 1]) { const x = aoX ? q.x0 + t : cx + s * (W / 2 - 0.1), z = aoX ? cz + s * (W / 2 - 0.1) : q.z0 + t, f = M.terreno(x, z); m.cilindro(x, f - 0.3, z, 0.17, 0.15, y - f + 0.95, 0x6a4a34, TECA, 9); m.cilindro(x, y + 0.6, z, 0.17, 0.17, 0.07, 0xf4ece2, FOSCO, 9); if (Math.round(t / 6) % 2) n.bola(x, y + 0.78, z, 0.13, 0.11, 0.13, 0xffd28a, LUZ, 8, 5); }
  }
  // Casinha da marina com telhado listrado e varal de bandeirinhas.
  m.caixa(388.4, y, -24.4, 0.1, 0.1, 0.1, D, TECA);
  for (const [x, z, c] of [[384.5, -27.4, 0x19b4a4], [538.5, 245, 0xff7a5a]]) { m.caixa(x, y, z, 3.4, 2.5, 3, 0xfff1dc, FOSCO); m.casco([[-2, 0], [2, 0]].map(([k]) => [V(x + 2.1, y + 2.45, z + k), V(x, y + 3.6, z + k), V(x - 2.1, y + 2.45, z + k)]), c, FOSCO); m.caixa(x, y + 1, z + 1.52, 1.8, 0.9, 0.04, 0x31536c, [0.1, 0.5, 0.2]); n.caixa(x, y + 2.4, z + 1.6, 3.4, 0.08, 0.08, 0xffc23a, LUZ, BX); }
}

function pedras(m) {
  const r = semente(31);
  for (const q of M.rochas) { const f = M.terreno(q.x, q.z); for (let k = 0; k < 7; k++) { const a = r() * 6.283, d = k ? q.r * 0.55 : 0, R = q.r * (k ? r.entre(0.35, 0.6) : 0.72), topo = k ? r.entre(0.2, 1.6) : 2.4, h = (topo - f) / 2; m.em(q.x + Math.sin(a) * d, f + h, q.z + Math.cos(a) * d, r() * 6, r() * 0.3, r() * 0.3).bola(0, 0, 0, R, h, R * r.entre(0.8, 1.1), r.um([0x7d6f72, 0x8f8078, 0x6d6268]), FOSCO, 9, 6); } }
  m.solta();
}
/** Corais, algas e conchas no fundo. */
function recife(m) {
  const r = semente(53);
  for (const q of M.PEIXES) {
    const e = q.e; if (q.t === 0) for (let k = 0; k < 9; k++) { const a = r() * 6.283, d = r() * 0.5 * e, h = r.entre(0.5, 1.3) * e; m.tubo(V(q.x + Math.sin(a) * d, q.y - 0.1, q.z + Math.cos(a) * d), V(q.x + Math.sin(a) * d * 2.4, q.y + h, q.z + Math.cos(a) * d * 2.4), 0.09 * e, 0.045 * e, r.um([0xff6a7a, 0xff9a4a, 0xe05ac0]), [0.7, 0, 0.12], 6); }
    else if (q.t === 1) for (let k = 0; k < 4; k++) m.bola(q.x + r.entre(-0.8, 0.8) * e, q.y + 0.1, q.z + r.entre(-0.8, 0.8) * e, 0.55 * e, 0.4 * e, 0.5 * e, r.um([0xe8c84a, 0xc86ad0, 0x6ac0b0]), [0.8, 0, 0.1], 10, 6);
    else if (q.t === 2) for (let k = 0; k < 10; k++) { const a = r() * 6.283, x = q.x + Math.sin(a) * r() * e, z = q.z + Math.cos(a) * r() * e, h = r.entre(0.9, 2.2) * e, s = r.entre(-0.3, 0.3); m.casco([[0, 0.09], [0.4, 0.12], [0.75, 0.08], [1, 0.015]].map(([t, w]) => [V(x + w + s * t * t, q.y + h * t, z), V(x + s * t * t, q.y + h * t, z + 0.02), V(x - w + s * t * t, q.y + h * t, z), V(x + s * t * t, q.y + h * t, z - 0.02)].reverse()), r.um([0x3f9a5a, 0x2f7f6a, 0x7aa84a]), [0.6, 0, 0.05]); }
    else { m.bola(q.x, q.y + 0.1, q.z, 1.1 * e, 0.6 * e, 0.9 * e, 0x7d6f72, FOSCO, 9, 6); for (let k = 0; k < 5; k++) { const a = k * 1.2566; m.casco([[0.06, 0.05], [0.34, 0.015]].map(([d, w]) => { const s = Math.sin(a), c = Math.cos(a), X = q.x + 1.3 * e + s * d, Z = q.z + c * d; return [V(X + c * w, q.y + 0.05, Z - s * w), V(X, q.y + 0.1, Z), V(X - c * w, q.y + 0.05, Z + s * w)]; }), 0xff8a3a, FOSCO); } }
  }
}
function boias(m, n) {
  for (const [x, z, c] of [[446, -60, 0xff4a3a], [446, 40, 0x2fbf6a], [520, 120, 0xff4a3a], [520, 190, 0x2fbf6a], [470, 280, 0xffc23a], [470, 350, 0xffc23a]]) { m.cilindro(x, M.NIVEL_MAR - 0.5, z, 0.75, 0.75, 0.8, c, [0.5, 0.1, 0], 14); m.cilindro(x, M.NIVEL_MAR + 0.3, z, 0.4, 0.12, 1.5, c, [0.5, 0.1, 0], 10); n.bola(x, M.NIVEL_MAR + 1.95, z, 0.16, 0.16, 0.16, c, LUZ, 8, 5); }
}

/** Jardins das casas, cercas baixas e touceiras no gramado, num quarto da ilha por malha para a câmera descartar o que não vê. */
function jardins(m, arbusto, sx, sz) {
  const r = semente(77 + sx * 3 + sz), meu = (x, z) => (x > 800 ? 1 : 0) === sx && (z > 225 ? 1 : 0) === sz, livre = (x, z, R) => M.ruaIlhaPerto(x, z).d > 9.2 && !M.empurrar({ x, z }, R, 0.3, true) && M.dentroIlha(x, z) > 30;
  for (const p of M.predios) {
    if (!p.ilha || p.tipo === 'torre') continue; const L = p.lx / 2, Z = p.lz / 2;
    for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1], [1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = p.x + a * (L + 1.3), z = p.z + b * (Z + 1.3); if (meu(x, z) && livre(x, z, 0.4) && (a * b || r() < 0.4)) arbusto(m, x, M.alturaChao(x, z), z, r.entre(0.5, 0.85), r.um([0xff6fa8, 0xffa95c, 0xf4e04d, 0x4fa566])); }
    // Cerca branca nos fundos do lote, só enfeite.
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = p.x + a * (L + 5), z = p.z + b * (Z + 5); if (!meu(x, z) || M.ruaIlhaPerto(x, z).d < 19 || !livre(x, z, 0.6)) continue; const n = a ? p.lz + 6 : p.lx + 6, y = M.alturaChao(x, z); for (const h of [0.35, 0.72]) m.caixa(x, y + h, z, a ? 0.05 : n, 0.09, a ? n : 0.05, 0xf6efe6, FOSCO, BX); for (let k = -n / 2; k <= n / 2; k += 1.1) m.caixa(x + (a ? 0 : k), y, z + (a ? k : 0), 0.09, 0.95, 0.09, 0xf6efe6, FOSCO, BX); }
  }
  // Canteiros junto às paredes cegas das lojas.
  for (const l of M.lojas) { if (l.x < 600) continue; for (let k = 0; k < 26; k++) { const a = (k / 26) * 6.283; for (const R of [10.6, 9.4, 8.2, 7.2]) { const X = l.x + Math.sin(a) * R, Z = l.z + Math.cos(a) * R; if (Math.hypot(X - l.porta.x, Z - l.porta.z) < 3.4 || !meu(X, Z) || !livre(X, Z, 0.45) || livre(l.x + Math.sin(a) * (R - 1.3), l.z + Math.cos(a) * (R - 1.3), 0.45)) continue; arbusto(m, X, M.alturaChao(X, Z), Z, r.entre(0.42, 0.7), r.um([0xff6fa8, 0xffa95c, 0x4fa566])); break; } } }
  for (let k = 0; k < 1500; k++) {
    const vila = k % 4 > 0, x = vila ? r.entre(660, 945) : r.entre(560, 1050), z = vila ? r.entre(105, 345) : r.entre(-60, 460); if (!meu(x, z) || !livre(x, z, 0.5)) continue; const y = M.alturaChao(x, z) - 0.03, cor = r.um([0x5f8a44, 0x77994f, 0x4f7a3e]), e = r.entre(0.7, 1.5);
    for (let i = 0; i < 6; i++) { const a = r() * 6.283, s = Math.sin(a), q = Math.cos(a), A = V(x + q * 0.07 * e, y, z - s * 0.07 * e), B = V(x - q * 0.07 * e, y, z + s * 0.07 * e), C = V(x + s * 0.34 * e, y + r.entre(0.3, 0.62) * e, z + q * 0.34 * e); m.tri(A, B, C, cor, FOSCO); m.tri(B, A, C, cor, FOSCO); }
    if (k % 3 === 0) for (let i = 0; i < 3; i++) m.bola(x + r.entre(-0.3, 0.3) * e, y + r.entre(0.25, 0.45) * e, z + r.entre(-0.3, 0.3) * e, 0.055, 0.055, 0.055, r.um([0xffd35a, 0xff7ab0, 0xffffff]), FOSCO, 5, 3);
  }
}

export function criarIlha(cena, neon, arbusto) {
  const antes = cena.children.length;
  const mat = materialGeral({ cidade: true }); terra(cena, mat);
  const grupo = (fn, sombra = true, s = 0) => { const m = new Malha(), n = new Malha(); fn(m, n); if (!m.vazia) { const q = new THREE.Mesh((s ? m.suaviza(s) : m).geo(), mat); q.castShadow = q.receiveShadow = sombra; q.receiveShadow = true; cena.add(q); } if (!n.vazia) cena.add(new THREE.Mesh(n.geo(), neon)); };
  const verdes = []; grupo(ruas); grupo(ponte); grupo(pieres); grupo(pedras, true, 50); grupo(recife, false, 45); grupo(boias, false, 40); for (const sx of [0, 1]) for (const sz of [0, 1]) { grupo((m) => jardins(m, arbusto, sx, sz), false); const u = cena.children[cena.children.length - 1]; u.geometry.computeBoundingSphere(); verdes.push(u); }
  // Cardumes: um peixe simples repetido, com nado calculado na hora e só perto da câmera.
  const f = new Malha(); f.casco([[-0.3, 0.012, 0.03], [-0.2, 0.03, 0.05], [0, 0.06, 0.11], [0.18, 0.05, 0.09], [0.3, 0.01, 0.02]].map(([z, w, h]) => [V(0, -h, z), V(w, 0, z), V(0, h, z), V(-w, 0, z)]), 0xffffff, [0.3, 0.3, 0.15]); f.quad(V(0, 0, -0.28), V(0, -0.13, -0.46), V(0, 0, -0.4), V(0, 0.13, -0.46), 0xffffff, [0.4, 0, 0.15]); f.quad(V(0, 0.13, -0.46), V(0, 0, -0.4), V(0, -0.13, -0.46), V(0, 0, -0.28), 0xffffff, [0.4, 0, 0.15]);
  const P = 14, peixes = new THREE.InstancedMesh(f.suaviza(60).geo(), materialGeral(), 22 * P), o = new THREE.Object3D(), cor = new THREE.Color(); peixes.frustumCulled = false; peixes.count = 0; peixes.setColorAt(0, cor.set(0xffffff)); cena.add(peixes);
  const tudo = cena.children.slice(antes).filter((o) => !verdes.includes(o)); let vista = true;
  return (cam, t) => {
    // Do centro para dentro os prédios tapam a baía: a ilha sai do desenho, a menos que a câmera esteja no alto.
    const v = cam.x > 120 || cam.y > 26; if (v !== vista) { vista = v; for (const o of tudo) o.visible = v; }
    // Jardim só perto: de longe não se vê e custa triângulos.
    for (const q of verdes) { const b = q.geometry.boundingSphere; q.visible = !!b && dist(b.center.x - cam.x, b.center.z - cam.z) < b.radius + 70; }
    peixes.count = 0; if (cam.x < 330) return; let n = 0;
    for (let q = 0; q < M.PEIXES.length && n < 22; q++) { const c = M.PEIXES[q]; if (dist(c.x - cam.x, c.z - cam.z) > 46) continue; n++; const alto = Math.min(M.NIVEL_MAR - 0.7, c.y + 1.6 + (q % 3)); for (let k = 0; k < P; k++) { const a = c.g + t * (0.35 + (q % 4) * 0.08) + k * 0.21, R = 2.2 + (q % 5) * 0.5 + Math.sin(k * 5.1) * 0.5; o.position.set(c.x + Math.sin(a) * R, alto + Math.sin(k * 3.7 + t * 1.3) * 0.35, c.z + Math.cos(a) * R); o.rotation.set(0, a + Math.PI / 2 + Math.sin(t * 9 + k) * 0.16, 0); o.scale.setScalar(0.7 + (k % 3) * 0.2); o.updateMatrix(); peixes.setMatrixAt(peixes.count, o.matrix); peixes.setColorAt(peixes.count++, cor.set([0xffc23a, 0x4ac8ff, 0xff6a4a, 0xf4f4ff][q % 4])); } }
    peixes.instanceMatrix.needsUpdate = peixes.instanceColor.needsUpdate = true;
  };
}
