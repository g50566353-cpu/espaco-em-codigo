// Detalhes fixos da cidade: sacadas, frisos, telhados, painéis, pontos de ônibus, quiosques, sinalização, grama e luz no chão.
import * as THREE from 'three';
import { V } from 'jogo/malha.js';
import * as M from 'jogo/mapa.js';
import { semente } from 'jogo/base.js';

const FOS = [0.9, 0, 0], MET = [0.35, 0.8, 0], TINTA = [0.7, 0, 0.12], VID = [0.08, 0.4, 0.02], BX = { baixo: true }, SEM = { topo: false };
const NEON = [0x19f0ff, 0xff2bd0, 0xffb02e, 0x9b5bff];
export function detalhar(S, atlas) {
  const r = semente(501), Y = M.CALCADA, mais = (c, k) => new THREE.Color(c).multiplyScalar(k).getHex(), branco = (c) => new THREE.Color(c).lerp(new THREE.Color(0xffffff), 0.5).getHex();
  const luz = (x, z, lx, lz, cor, k = 0.5, y = 0.03) => S(x, z).poca.chapa(x, y, z, lx, lz, new THREE.Color(cor).multiplyScalar(k).getHex(), FOS, [[0, 0], [1, 0], [1, 1], [0, 1]]);

  for (const p of M.predios) {
    const s = S(p.x, p.z), g = s.geral, y = p.base, claro = branco(p.cor), esc = mais(p.cor, 0.6), fora = Math.abs(p.x) > 295 || Math.abs(p.z) > 510;
    for (let f = 0; f < 4; f++) {
      const a = f * Math.PI / 2, sx = Math.sin(a), sz = Math.cos(a), L = f % 2 ? p.lz : p.lx, D = (f % 2 ? p.lx : p.lz) / 2, X = p.x + sx * (D + 5), Z = p.z + sz * (D + 5), rua = M.naRua(X, Z) || X > 278 && !fora;
      if (fora && !(Math.abs(X) < 295 && Math.abs(Z) < 510)) continue;
      const at = () => g.em(p.x + sx * D, y, p.z + sz * D, a);
      if (p.tipo === 'medio' && rua) {
        // Sacadas onde a textura já marca uma: laje, guarda-corpo e, às vezes, planta ou varal.
        const u0 = Math.round((p.uo || 0) * 8), nc = Math.floor(L / 3), na = Math.floor((p.alt - 4) / 3.4); at();
        for (let n = 0; n < na; n++) for (let c = 0; c + 2 <= nc; c++) {
          if ((u0 + c) % 2) continue; const h = 4 + n * 3.4 + 0.5, cx = -L / 2 + (c + 1) * 3 - 0.1, q = r(); if (q < 0.16) { g.caixa(cx - 0.6, h + 0.1, 0.24, 0.9, 0.6, 0.44, 0xd8d4dc, [0.5, 0.2, 0], BX); g.caixa(cx - 0.6, h + 0.16, 0.47, 0.6, 0.48, 0.02, 0x3a3642, FOS); continue; }
          g.caixa(cx, h - 0.14, 0.58, 5.4, 0.14, 1.16, claro, FOS, BX); const vidro = (p.x * 7 + p.z) % 3 < 1;
          if (vidro) { g.caixa(cx, h, 1.12, 5.3, 0.86, 0.04, 0x6f8fae, VID); g.caixa(cx, h + 0.86, 1.12, 5.4, 0.06, 0.08, 0xd8d4e0, MET); } else { g.caixa(cx, h, 1.12, 5.4, 0.12, 0.06, claro, FOS); g.caixa(cx, h + 0.84, 1.12, 5.4, 0.07, 0.08, claro, FOS, BX); for (let k = 0; k < 9; k++) g.caixa(cx - 2.55 + k * 0.6375, h + 0.1, 1.12, 0.05, 0.76, 0.05, claro, FOS, SEM); }
          for (const d of [-1, 1]) g.caixa(cx + d * 2.67, h, 0.58, 0.05, 0.9, 1.12, vidro ? 0x6f8fae : claro, vidro ? VID : FOS);
          if (q < 0.4) { g.caixa(cx - 1.9, h, 0.75, 0.42, 0.34, 0.42, 0xb5603f, FOS); g.bola(cx - 1.9, h + 0.62, 0.75, 0.42, 0.4, 0.38, r.um([0x3f8f55, 0x4fa566, 0x2f7a4a]), FOS, 6, 4); } else if (q < 0.55) for (let k = 0; k < 4; k++) g.caixa(cx - 0.8 + k * 0.62, h + 0.32, 1.17, 0.46, 0.56, 0.02, r.um([0xff8fb0, 0x6fd0d8, 0xffd07a, 0xf4f0f4]), FOS);
        }
        for (const d of [-1, 1]) g.caixa(d * (L / 2 - 0.3), 0, 0.09, 0.14, p.alt, 0.14, esc, FOS); g.solta();      // descidas de água
      } else if (p.tipo === 'torre' && !fora) {
        const h1 = p.alt * 0.72, b = 4, n = Math.round(L / 4); at(); for (let k = 1; k < n; k++) g.caixa(-L / 2 + (k * L) / n, b, 0.09, 0.22, h1 - b, 0.24, mais(p.cor, 1.25), MET, SEM); for (let h = b + 13.6; h < h1 - 3; h += 13.6) g.caixa(0, h, 0.12, L, 0.5, 0.3, mais(p.cor, 0.7), MET, BX); g.solta();
      } else if ((p.tipo === 'deco' || p.tipo === 'loja') && rua) {
        // Abas sobre as janelas, frisos e nichos redondos: a cara do art déco.
        const b = p.tipo === 'loja' ? 0 : 4; at(); for (let h = b + 2.75; h < p.alt - 0.8; h += 3.5) { if (h < 3.4) continue; g.caixa(0, h, 0.3, L - 0.5, 0.13, 0.62, claro, FOS, BX); g.caixa(0, h - 2.05, 0.1, L - 0.5, 0.1, 0.2, claro, FOS, BX); }
        for (const k of [0, 0.22, 0.44]) g.caixa(0, p.alt - 0.95 + k, 0.08, L, 0.07, 0.16, k === 0.22 ? p.neon : claro, k === 0.22 ? [0.6, 0, 0.3] : FOS, BX);
        if (p.tipo === 'deco') for (const d of [-1, 1]) { g.em(p.x + sx * D, y, p.z + sz * D, a); for (let k = 0; k < 3; k++) g.caixa(d * (L / 2 - 1 - k * 0.42), b + 0.3, 0.1, 0.16, p.alt - b - 1.4, 0.2, claro, FOS, SEM); } g.solta();
        const cor = p.neon; luz(p.x + sx * (D + 2.4), p.z + sz * (D + 2.4), f % 2 ? 9 : L * 1.15, f % 2 ? L * 1.15 : 9, cor, 0.34, Y + 0.035); luz(p.x + sx * (D + 8), p.z + sz * (D + 8), f % 2 ? 11 : L * 0.9, f % 2 ? L * 0.9 : 11, cor, 0.17, 0.03);
      }
      if (rua && p.tipo !== 'deco' && p.tipo !== 'loja') luz(p.x + sx * (D + 1.9), p.z + sz * (D + 1.9), f % 2 ? 6.5 : L, f % 2 ? L : 6.5, 0xffb468, 0.26, Y + 0.035);
    }
    // Telhado: máquinas, exaustores, caixa-d'água, antenas e parabólicas.
    if (!fora || r() < 0.4) {
      const t = y + p.alt + (p.tipo === 'medio' ? 0.8 : p.tipo === 'torre' ? 0 : 0.7), W = p.lx * (p.tipo === 'torre' ? 0.3 : 0.4), H = p.lz * (p.tipo === 'torre' ? 0.3 : 0.4), n = p.tipo === 'torre' ? 3 : 5;
      for (let k = 0; k < n; k++) { const x = p.x + r.entre(-W, W), z = p.z + r.entre(-H, H), q = r(); if (q < 0.4) { g.caixa(x, t, z, 1.9, 1.1, 1.3, 0xc9c4cf, [0.5, 0.3, 0]); g.cilindro(x, t + 1.1, z, 0.48, 0.48, 0.12, 0x3a3642, FOS, 10); for (const d of [-1, 1]) g.caixa(x + d * 0.96, t + 0.2, z, 0.02, 0.7, 1, 0x57525f, FOS); } else if (q < 0.6) { g.cilindro(x, t, z, 0.22, 0.22, 1, 0xb8b2c0, MET, 8); g.cilindro(x, t + 1, z, 0.4, 0.1, 0.26, 0xb8b2c0, MET, 8); } else if (q < 0.78) { g.tubo(V(x, t, z), V(x, t + 5.2, z), 0.05, 0.03, 0x8a8494, MET, 5); for (let e = 0; e < 5; e++) g.caixa(x, t + 3 + e * 0.45, z, 1.3 - e * 0.18, 0.04, 0.04, 0x8a8494, MET, BX); } else { g.tubo(V(x, t, z), V(x, t + 0.9, z), 0.06, 0.06, 0x8a8494, MET, 6); g.em(x, t + 1.2, z, r() * 6, -0.7).cilindro(0, 0, 0, 0.1, 0.72, 0.24, 0xe8e4ee, FOS, 14, false); g.solta(); } }
      if (p.tipo === 'medio' && r() < 0.5) { const x = p.x - p.lx * 0.22, z = p.z + p.lz * 0.2; for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) g.tubo(V(x + a, t + 2.3, z + b), V(x + a * 0.8, t + 4, z + b * 0.8), 0.07, 0.07, 0x6a5a58, FOS, 5); g.cilindro(x, t + 4, z, 1.45, 1.45, 2.1, 0x9a6a52, FOS, 14, false); g.cilindro(x, t + 6.1, z, 1.6, 0.1, 0.8, 0x6a4a42, FOS, 14); for (const h of [4.3, 5, 5.7]) g.cilindro(x, t + h, z, 1.48, 1.48, 0.07, 0x4a4048, MET, 14, false); }
      // Painel grande de propaganda, virado para a rua da placa.
      if (!fora && p.tipo === 'medio' && p.alt < 26 && r() < 0.5) { const a = (p.face || 1) * Math.PI / 2, i = Math.floor(r() * atlas.comuns), W2 = 11, H2 = 2.75; g.em(p.x + Math.sin(a) * p.lx * 0.3, t, p.z + Math.cos(a) * p.lz * 0.3, a); for (const d of [-4, 0, 4]) { g.tubo(V(d, 0, 0), V(d, 2.4 + H2, 0), 0.11, 0.11, 0x57505f, MET, 6); g.tubo(V(d, 0, -1.8), V(d, 3.4, 0), 0.07, 0.07, 0x57505f, MET, 5); } g.caixa(0, 1.9, 0.14, W2 + 0.4, H2 + 0.4, 0.2, 0x231a30, FOS, BX); g.caixa(0, 1.78, 0.5, W2, 0.06, 0.7, 0x57505f, MET, BX); g.solta(); s.placas.em(p.x + Math.sin(a) * (p.lx * 0.3 + 0.27), t + 2.1, p.z + Math.cos(a) * (p.lz * 0.3 + 0.27), a).quad(V(-W2 / 2, 0, 0), V(W2 / 2, 0, 0), V(W2 / 2, H2, 0), V(-W2 / 2, H2, 0), 0xffffff, FOS, atlas.uv(i)); s.placas.solta(); }
    }
  }

  // Asfalto: setas, bueiros, grelhas, remendos e tachões.
  const seta = (x, z, a, tipo) => { const g = S(x, z).geral.em(x, 0.016, z, a), B = 0xe8dfe6; g.chapa(0, 0, -0.7, 0.2, 1.9, B, TINTA); if (tipo) { g.chapa(0.45 * -tipo, 0, 0.35, 1.0, 0.2, B, TINTA); g.tri(V(-tipo * 0.9, 0, tipo * -0.15 + 0.35), V(-tipo * 0.9, 0, tipo * 0.85 + 0.35 - tipo * 0.35), V(-tipo * 1.6, 0, 0.35), B, TINTA); } g.tri(V(-0.42, 0, 0.25), V(0.42, 0, 0.25), V(0, 0, 1.35), B, TINTA); g.tri(V(0.42, 0, 0.25), V(-0.42, 0, 0.25), V(0, 0, 1.35), B, TINTA); g.solta(); };
  M.X.forEach((x) => M.Z.forEach((z, j) => { for (const d of [-1, 1]) if (M.Z[j + d] !== undefined) for (const l of [2.7, 6.1]) seta(x + d * l * 1, z + d * 23, d > 0 ? Math.PI : 0, 0); }));
  M.Z.forEach((z) => M.X.forEach((x, i) => { for (const d of [-1, 1]) if (M.X[i + d] !== undefined) for (const l of [2.7, 6.1]) seta(x + d * 23, z - d * l, d > 0 ? -Math.PI / 2 : Math.PI / 2, 0); }));
  for (let k = 0; k < 210; k++) {
    const v = r() < 0.5, l = v ? M.X : M.Z, c = r.um(l), o = r.um([-7.6, -4.4, 0.9, 4.4, 7.6]) + r.entre(-0.5, 0.5), t = v ? r.entre(M.Z[0], M.Z.at(-1)) : r.entre(M.X[0], M.X[6]), x = v ? c + o : t, z = v ? t : c + o, g = S(x, z).geral, q = r();
    if (q < 0.4) { g.cilindro(x, 0.0, z, 0.46, 0.46, 0.014, 0x3a3540, [0.45, 0.7, 0], 16); g.cilindro(x, 0.014, z, 0.36, 0.36, 0.004, 0x55505c, [0.4, 0.8, 0], 16); for (let e = -2; e <= 2; e++) g.chapa(x, 0.02, z + e * 0.13, 0.5, 0.05, 0x2a2630, MET); }
    else g.em(x, 0.009, z, r() < 0.8 ? 0 : r()).chapa(0, 0, 0, r.entre(1.2, 3.6), r.entre(1, 4.2), r.um([0x35303c, 0x2c2833, 0x443e4a]), [0.95, 0, 0]); g.solta();
  }
  for (const p of M.postes) { const s = Math.sin(p.ang), c = Math.cos(p.ang), x = p.x + s * 0.7, z = p.z + c * 0.7, g = S(x, z).geral.em(x, 0.012, z, p.ang); g.chapa(0, 0, 0, 1, 0.42, 0x1c1922, FOS); for (let k = -3; k <= 3; k++) g.chapa(k * 0.13, 0.006, 0, 0.05, 0.38, 0x6a6472, MET); g.solta(); }
  // Meio-fio claro e piso tátil nas esquinas.
  for (const q of M.quarteiroes) { const g = S(q.x, q.z).geral; for (const d of [-1, 1]) { g.caixa(q.x + d * 34.86, 0, q.z, 0.3, Y + 0.02, 70, 0xd9cfd6, FOS); g.caixa(q.x, 0, q.z + d * 34.86, 70, Y + 0.02, 0.3, 0xd9cfd6, FOS); for (const e of [-1, 1]) { g.chapa(q.x + d * 34.1, Y + 0.018, q.z + e * 32.9, 0.9, 1.9, 0xe8b23a, FOS); g.chapa(q.x + d * 32.9, Y + 0.018, q.z + e * 34.1, 1.9, 0.9, 0xe8b23a, FOS); } } }

  // Pontos de ônibus com painel aceso.
  for (const p of M.pontos) { const s = S(p.x, p.z), g = s.geral.em(p.x, Y, p.z, p.ang); for (const [a, b] of [[-1.9, -0.7], [1.9, -0.7], [-1.9, 0.6], [1.9, 0.6]]) g.tubo(V(a, 0, b), V(a, 2.45, b), 0.05, 0.05, 0x4a4458, MET, 6); g.caixa(0, 2.45, -0.05, 4.2, 0.1, 1.7, 0x2f2a40, MET, BX); g.caixa(0, 0.45, -0.72, 3.7, 1.7, 0.04, 0x7fa8c4, VID, BX); g.caixa(0.35, 0.46, -0.42, 2.6, 0.06, 0.4, 0xc98a5a, FOS, BX); for (const d of [-0.7, 1.4]) g.caixa(d, 0, -0.42, 0.08, 0.46, 0.34, 0x4a4458, MET); g.caixa(-1.9, 0.3, 0, 0.12, 1.9, 1.15, 0x2a2438, FOS, BX); g.solta(); s.neon.em(p.x, Y, p.z, p.ang).caixa(-1.82, 0.42, 0, 0.03, 1.66, 0.98, NEON[Math.abs(p.z | 0) % 4], FOS, BX); s.neon.caixa(0, 2.41, 0.76, 4.1, 0.05, 0.05, 0x19f0ff, FOS, BX); s.neon.solta(); luz(p.x, p.z, 6, 7, 0x8fdcff, 0.3, Y + 0.035); }
  // Quiosques de coco no calçadão.
  M.quiosques.forEach((p, i) => { const s = S(p.x, p.z), g = s.geral, y = M.alturaChao(p.x, p.z), c = [0xff7eb6, 0x35c6c0, 0xffb347][i % 3]; g.cilindro(p.x, y - 0.2, p.z, 1.75, 1.75, 1.25, 0xf6e4d4, FOS, 16, false); g.cilindro(p.x, y + 1.05, p.z, 2.0, 2.0, 0.09, 0xc98a5a, FOS, 16); g.cilindro(p.x, y, p.z, 0.7, 0.7, 2.6, c, FOS, 12); for (let k = 0; k < 8; k++) { const a = k * 0.7854, b = a + 0.7854, A = V(p.x + Math.sin(a) * 2.9, y + 2.35, p.z + Math.cos(a) * 2.9), B = V(p.x + Math.sin(b) * 2.9, y + 2.35, p.z + Math.cos(b) * 2.9), T = V(p.x, y + 3.75, p.z), h = k % 2 ? 0xfff4ea : c; g.tri(A, B, T, h, FOS); g.tri(B, A, T, mais(h, 0.55), FOS); if (k % 2) g.tubo(V(p.x + Math.sin(a) * 1.7, y + 1.05, p.z + Math.cos(a) * 1.7), V(p.x + Math.sin(a) * 1.9, y + 2.7, p.z + Math.cos(a) * 1.9), 0.05, 0.05, 0xe8dcd0, FOS, 6); s.neon.tubo(A, B, 0.035, 0.035, i % 2 ? 0x19f0ff : 0xff2bd0, FOS, 5); } for (let k = 0; k < 7; k++) { const a = k * 0.9; g.bola(p.x + Math.sin(a) * 1.55, y + 1.28, p.z + Math.cos(a) * 1.55, 0.14, 0.16, 0.14, [0x5f9a3a, 0x8a5a32][k % 2], FOS, 7, 5); } luz(p.x, p.z, 10, 10, c, 0.3, y + 0.05); });

  // Placas de rua nas esquinas.
  M.X.forEach((x, i) => M.Z.forEach((z, j) => { if ((i + j) % 2) return; const px = x + 11.6, pz = z + 13.2; if (px > 281) return; const g = S(px, pz).geral; g.tubo(V(px, 0, pz), V(px, 3.1, pz), 0.045, 0.045, 0x8a8494, MET, 6); g.caixa(px, 2.75, pz, 1.5, 0.28, 0.04, 0x1f7a5a, [0.5, 0.1, 0.12], BX); g.caixa(px, 3.05, pz, 0.04, 0.28, 1.5, 0x1f7a5a, [0.5, 0.1, 0.12], BX); g.caixa(px, 2.85, pz, 1.2, 0.07, 0.05, 0xf4f0f4, TINTA, BX); g.caixa(px, 3.15, pz, 0.05, 0.07, 1.2, 0xf4f0f4, TINTA, BX); }));

  // Parque: tufos de grama e flores. Areia: conchas e pranchas fincadas.
  for (const q of M.quarteiroes) if (q.tipo === 'P') for (let k = 0; k < 900; k++) {
    // Touceiras: nascem juntas em volta de um centro. A normal aponta para cima, para a folha ter a luz do gramado.
    if (k % 6 === 0) { q.gx = q.x + r.entre(-29, 29); q.gz = q.z + r.entre(-29, 29); }
    const x = q.gx + r.entre(-1.1, 1.1), z = q.gz + r.entre(-1.1, 1.1), R = Math.hypot(x - q.x, z - q.z); if (Math.abs(x - q.x) < 3 || Math.abs(z - q.z) < 3 || R < 11.5 || Math.abs(x - q.x) > 30 || Math.abs(z - q.z) > 30) continue;
    const g = S(x, z).geral, n0 = g.n.length, h = r.entre(0.14, 0.36);
    for (let e = 0; e < 6; e++) { const a = r() * 6.28, dx = Math.sin(a) * 0.03, dz = Math.cos(a) * 0.03, bx = x + r.entre(-0.12, 0.12), bz = z + r.entre(-0.12, 0.12), A = V(bx - dz, Y, bz + dx), B = V(bx + dz, Y, bz - dx), C = V(bx + dx * 4, Y + h * r.entre(0.7, 1.1), bz + dz * 4), c = r.um([0x4f9a55, 0x5fae5e, 0x3f8a4c, 0x7cc46a]); g.tri(A, B, C, c, FOS); g.tri(B, A, C, c, FOS); }
    for (let t = n0; t < g.n.length; t += 3) { g.n[t] = 0; g.n[t + 1] = 1; g.n[t + 2] = 0; }
    if (k % 5 === 0) g.bola(x, Y + h, z, 0.06, 0.045, 0.06, r.um([0xff7ab0, 0xffe06a, 0xffffff, 0xff8a5a]), [0.7, 0, 0.15], 6, 3);
  }
  for (let k = 0; k < 150; k++) { const x = r.entre(298, 344), z = r.entre(-493, 493), g = S(x, z).geral; g.bola(x, M.alturaChao(x, z) + 0.01, z, r.entre(0.03, 0.09), 0.03, r.entre(0.03, 0.08), r.um([0xfff0e6, 0xe8b8a4, 0xc99a8a, 0xf6d8c8]), FOS, 6, 3); }
  for (const [x, z, a, c] of [[304, -205, 0.4, 0x35c6c0], [304.7, -205.4, 0.7, 0xff7eb6], [322, 26.5, 1.2, 0xffc23a], [322.8, 27, 0.9, 0xff5a5a], [323.4, 26.4, 1.4, 0x7a5cff], [307, 208, 0.2, 0x3fbf7a]]) { const g = S(x, z).geral.em(x, M.alturaChao(x, z) - 0.25, z, a, -0.12); g.casco([[0, 0.12], [0.3, 0.24], [1.1, 0.29], [1.8, 0.23], [2.25, 0.09], [2.36, 0.015]].map(([h, w]) => Array.from({ length: 10 }, (_, i) => { const t = (i / 10) * 6.283; return V(Math.sin(t) * w, h, Math.cos(t) * 0.035); })), (i) => (i === 2 ? 0xfffaf4 : c), [0.25, 0.1, 0]); g.solta(); }
}
