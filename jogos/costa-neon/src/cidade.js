// Malhas da cidade a partir do mapa: ruas, prédios, neon, letreiros, palmeiras e praia.
import * as THREE from 'three';
import { Malha, V } from 'jogo/malha.js';
import { materialGeral, materialFachada, FACHADAS, atlasPlacas, texturaRuido, texturaBrilho, materialAsfalto, materialVitrine, somaComNevoa } from 'jogo/materiais.js';
import { detalhar } from 'jogo/detalhes.js';
import { criarIlha } from 'jogo/ilha.js';
import * as M from 'jogo/mapa.js';
import { semente } from 'jogo/base.js';

const SETOR = 190;
const chave = (x, z) => `${Math.floor((x + 380) / SETOR)},${Math.floor((z + 380) / SETOR)}`;
const FOSCO = [0.9, 0, 0], METAL = [0.35, 0.8, 0], LUZ = [0.5, 0, 2.2];

export function criarCidade(cena) {
  const r = semente(7);
  const geral = materialGeral({ cidade: true }), solto = materialGeral(), vitr = materialVitrine(), fachadas = Object.fromEntries(Object.keys(FACHADAS).map((k) => [k, materialFachada(k)]));
  const neon = new THREE.MeshBasicMaterial({ vertexColors: true, color: new THREE.Color(2.6, 2.6, 2.6) });
  const atlas = atlasPlacas(), placas = new THREE.MeshBasicMaterial({ map: atlas.tex, color: new THREE.Color(1.7, 1.7, 1.7) });
  const op = { vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }, brilho = somaComNevoa(new THREE.MeshBasicMaterial({ ...op, map: gradiente() })), poca = somaComNevoa(new THREE.MeshBasicMaterial({ ...op, map: texturaBrilho(), polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 }));
  const setores = new Map();
  const S = (x, z) => {
    const k = chave(x, z);
    if (!setores.has(k)) setores.set(k, { geral: new Malha(), torre: new Malha(), medio: new Malha(), deco: new Malha(), neon: new Malha(), placas: new Malha(), brilho: new Malha(), loja: new Malha(), poca: new Malha() });
    const s = setores.get(k); for (const m of Object.values(s)) m.compacta(); return s;
  };

  chao(cena, S);
  M.predios.forEach((p) => predio(S(p.x, p.z), p, r, atlas));
  M.enfeites.forEach((e) => enfeite(S(e.x, e.z), e, r));
  for (const q of M.rampas) rampa(S(q.x, q.z), q);
  // Detalhe miúdo em blocos menores, desenhados só de perto: de longe a textura da fachada já conta a história.
  const finos = new Map(), F = 64, fino = (x, z) => { const i = Math.floor(x / F), j = Math.floor(z / F), k = `${i},${j}`; if (!finos.has(k)) finos.set(k, { m: new Malha(), x: (i + 0.5) * F, z: (j + 0.5) * F }); return finos.get(k).m.compacta(); };
  detalhar((x, z) => { const s = S(x, z); return { geral: fino(x, z), neon: s.neon, placas: s.placas, poca: s.poca }; }, atlas);
  horizonte(cena, fachadas.torre, r);

  for (const s of setores.values()) for (const [k, m] of Object.entries(s)) {
    if (m.vazia) continue;
    const mesh = new THREE.Mesh(m.geo(), k === 'geral' ? geral : k === 'neon' ? neon : k === 'placas' ? placas : k === 'brilho' ? brilho : k === 'poca' ? poca : k === 'loja' ? vitr : fachadas[k]);
    mesh.castShadow = !['neon', 'brilho', 'placas', 'poca', 'loja'].includes(k);
    mesh.receiveShadow = mesh.castShadow;
    if (k === 'brilho' || k === 'poca') mesh.renderOrder = 3;
    mesh.matrixAutoUpdate = false;
    cena.add(mesh);
    m.p = m.n = m.c = m.u = m.m = null;
  }
  const blocos = [...finos.values()].filter((b) => !b.m.vazia).map((b) => { const q = new THREE.Mesh(b.m.geo(), geral); b.m = null; q.matrixAutoUpdate = false; q.receiveShadow = true; cena.add(q); return { q, x: b.x, z: b.z }; });
  /** Mostra os blocos de detalhe perto da câmera; só os mais próximos fazem sombra. */
  const perto = (x, z, alcance, sombra) => { for (const b of blocos) { const d = Math.hypot(b.x - x, b.z - z); b.q.visible = d < alcance; b.q.castShadow = d < sombra; } };
  palmeiras(cena, solto, r);
  const ilha = criarIlha(cena, neon, arbusto);
  /** Letreiros, janelas e poças de luz acompanham a hora: discretos ao sol, fortes à noite. */
  const luzes = (dia, noite, molhado = 0) => { neon.color.setScalar(2.6 - dia * 1.3 + noite * 0.5); placas.color.setScalar(1.7 - dia * 0.75 + noite * 0.25); brilho.color.setScalar(1 - dia * 0.86 + noite * 0.35); poca.color.setScalar((1 - dia * 0.93 + noite * 0.85) * (1 + molhado * 0.9)); for (const f of Object.values(fachadas)) f.emissiveIntensity = 1.05 - dia * 0.8 + noite * 0.55; };
  const sinais = semaforos(cena, solto);
  setores.clear(); finos.clear();   // as listas de construção somam mais de 100 MB; o que fica é a malha pronta
  return { geral, sinais, perto, ilha, luzes };
}

function gradiente() {
  const c = document.createElement('canvas'); c.width = 4; c.height = 64;
  const g = c.getContext('2d'), d = g.createLinearGradient(0, 0, 0, 64);
  d.addColorStop(0, '#000'); d.addColorStop(0.5, '#fff'); d.addColorStop(1, '#000'); g.fillStyle = d; g.fillRect(0, 0, 4, 64);
  return new THREE.CanvasTexture(c);
}

function chao(cena, S) {
  // Asfalto: um plano só, com ruído.
  const t = texturaRuido('#1c1626', '#8c8494', 34); t.repeat.set(58, 51);
  const asf = new THREE.Mesh(new THREE.PlaneGeometry(1240, 1080).rotateX(-Math.PI / 2), materialAsfalto(t));
  asf.position.x = -328; asf.receiveShadow = true; cena.add(asf);

  const pinta = new Map();
  const T = (x, z) => { const k = chave(x, z); if (!pinta.has(k)) pinta.set(k, new Malha()); return pinta.get(k); };
  const BR = 0xf2e8ee, AM = 0xffc04a, TINTA = [0.7, 0, 0.12], y = 0.012;
  const cruz = (l, v, f = 13.6) => l.some((q) => Math.abs(q - v) < f);
  for (const x of M.VIAS) for (let z = M.Z[0]; z < M.Z.at(-1); z += 6) {
    const m = z + 3; if (cruz(M.Z, m, 15)) continue;
    for (const s of [-1, 1]) { T(x, m).chapa(x + s * 0.22, y, m, 0.16, 6, AM, TINTA); T(x, m).chapa(x + s * 4.4, y, m, 0.16, 2.6, BR, TINTA); }
  }
  for (const z of M.Z) for (let x = M.VIAS[0]; x < M.VIAS.at(-1); x += 6) {
    const m = x + 3; if (cruz(M.VIAS, m, 15)) continue;
    for (const s of [-1, 1]) { T(m, z).chapa(m, y, z + s * 0.22, 6, 0.16, AM, TINTA); T(m, z).chapa(m, y, z + s * 4.4, 2.6, 0.16, BR, TINTA); }
  }
  M.VIAS.forEach((x, i) => M.Z.forEach((z, j) => {
    for (const d of [-1, 1]) {
      if (M.Z[j + d] !== undefined) {
        for (let k = -8.4; k <= 8.5; k += 1.4) T(x, z).chapa(x + k, y, z + d * 12.1, 0.7, 2.6, BR, TINTA);
        T(x, z).chapa(x + d * 4.9, y, z + d * 14.6, 9, 0.35, BR, TINTA);
      }
      if (M.VIAS[i + d] !== undefined) {
        for (let k = -8.4; k <= 8.5; k += 1.4) T(x, z).chapa(x + d * 12.1, y, z + k, 2.6, 0.7, BR, TINTA);
        T(x, z).chapa(x + d * 14.6, y, z - d * 4.9, 0.35, 9, BR, TINTA);
      }
    }
  }));
  const matT = materialGeral({ polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  for (const m of pinta.values()) { const q = new THREE.Mesh(m.geo(), matT); q.receiveShadow = true; q.renderOrder = 1; cena.add(q); }

  // Calçadas com meio-fio e miolo dos quarteirões.
  for (const q of M.quarteiroes) {
    const s = S(q.x, q.z).geral;
    s.caixa(q.x, 0, q.z, 70, M.CALCADA, 70, 0xcdb4b9, FOSCO, { corTopo: 0xe3c6c4 });
    const miolo = { P: 0x5aa860, F: 0x457947, E: 0x6f6678, L: 0x857a8c, A: 0xd9b7a6, H: 0xa79aa8, G: 0x9a93ad }[q.tipo] ?? 0xb09aa6;
    s.chapa(q.x, M.CALCADA + 0.012, q.z, 61, 61, miolo, FOSCO);
    for (let k = -30; k <= 30; k += 5) for (const d of [-1, 1]) {           // juntas da calçada
      s.chapa(q.x + k, M.CALCADA + 0.014, q.z + d * 32.8, 0.08, 4.4, 0xb594a0, FOSCO); s.chapa(q.x + d * 32.8, M.CALCADA + 0.014, q.z + k, 4.4, 0.08, 0xb594a0, FOSCO);
    }
  }
  const b = S(0, 0).geral;
  
  for (const s of [-1, 1]) b.caixa(-174, 0, s * 509, 948, M.CALCADA, 8, 0xcdb4b9, FOSCO, { corTopo: 0xe3c6c4 });
  // Calçadão em ondas, como nas orlas brasileiras.
  for (let z = -510; z < 510; z += 60) {
    const m = S(287, z + 30).geral;
    m.caixa(286.6, 0, z + 30, 13.2, M.CALCADA, 60, 0xf0dcd8, FOSCO, { corTopo: 0xf6e4de });
    for (let k = 0; k < 30; k++) for (let i = 0; i < 3; i++) {
      const o = (q) => Math.sin((q / 7.5) * Math.PI) * 0.9, a = z + k * 2, c = a + 2, x0 = 282.6 + i * 4, h = M.CALCADA + 0.014;
      m.quad(V(x0 + o(c) - 0.8, h, c), V(x0 + o(c) + 0.8, h, c), V(x0 + o(a) + 0.8, h, a), V(x0 + o(a) - 0.8, h, a), 0x7a5a78, FOSCO);
    }
  }
  // Areia com relevo.
  const g = new THREE.PlaneGeometry(110, 1040, 44, 260); g.rotateX(-Math.PI / 2); g.translate(M.PRAIA + 55, 0, 0);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) p.setY(i, M.terreno(Math.max(p.getX(i), M.PRAIA + 0.01), p.getZ(i)) - (p.getX(i) < M.PRAIA + 1 ? 0.03 : 0));
  g.computeVertexNormals();
  const ta = texturaRuido('#c98a72', '#ffffff', 26); ta.repeat.set(8, 111);
  const areia = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: ta, color: 0xffd9b0, roughness: 0.95, envMapIntensity: 0.5 }));
  areia.receiveShadow = true; cena.add(areia);
}

function neonFaixa(s, x, y, z, lx, lz, cor, esp = 0.22) {
  const o = { baixo: true };
  s.neon.caixa(x, y, z + lz / 2, lx + esp, esp, esp, cor, FOSCO, o); s.neon.caixa(x, y, z - lz / 2, lx + esp, esp, esp, cor, FOSCO, o);
  s.neon.caixa(x + lx / 2, y, z, esp, esp, lz, cor, FOSCO, o); s.neon.caixa(x - lx / 2, y, z, esp, esp, lz, cor, FOSCO, o);
}
/** Luz do neon escorrendo na parede. */
function banho(s, x, y, z, lx, lz, cor, alt = 3.4) {
  const a = lx / 2 + 0.06, b = lz / 2 + 0.06, y0 = y - alt / 2, y1 = y + alt / 2, m = [1, 0, 0];
  const c = new THREE.Color(cor).multiplyScalar(0.5).getHex();
  s.brilho.quad(V(x - a, y0, z + b), V(x + a, y0, z + b), V(x + a, y1, z + b), V(x - a, y1, z + b), c, m);
  s.brilho.quad(V(x + a, y0, z + b), V(x + a, y0, z - b), V(x + a, y1, z - b), V(x + a, y1, z + b), c, m);
  s.brilho.quad(V(x + a, y0, z - b), V(x - a, y0, z - b), V(x - a, y1, z - b), V(x + a, y1, z - b), c, m);
  s.brilho.quad(V(x - a, y0, z - b), V(x - a, y0, z + b), V(x - a, y1, z + b), V(x - a, y1, z - b), c, m);
}
const CORES2 = [0x19f0ff, 0xff2bd0, 0xffb02e, 0x9b5bff];

function predio(s, p, r, atlas) {
  const { x, z, lx, lz, alt, tipo } = p, y = p.base, fx = tipo === 'loja' ? 'deco' : tipo, F = s[fx], uvm = FACHADAS[fx].uvm;
  const branco = new THREE.Color(p.cor).lerp(new THREE.Color(0xffffff), 0.45).getHex(), escuro = new THREE.Color(p.cor).multiplyScalar(0.55).getHex();
  const base = tipo === 'loja' ? 0 : 4;
  const uo = Math.floor(r() * 8) / 8; p.uo = uo;
  if (base) {                                                   // térreo com vitrines
    s.geral.caixa(x, y, z, lx - 0.6, base, lz - 0.6, escuro, FOSCO, { topo: false });
    vitrine(s, x, y, z, lx - 0.6, lz - 0.6, r);
    s.geral.caixa(x, y + base - 0.35, z, lx + 0.9, 0.35, lz + 0.9, branco, FOSCO, { baixo: true });
  }
  const topo = new THREE.Color(p.cor).multiplyScalar(0.7).getHex();
  if (tipo === 'torre') {
    const h1 = alt * 0.72;
    F.caixa(x, y + base, z, lx, h1 - base, lz, p.cor, FOSCO, { uvm, uo, corTopo: topo });
    F.caixa(x, y + h1, z, lx * 0.78, alt - h1, lz * 0.78, p.cor, FOSCO, { uvm, uo, corTopo: topo });
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) s.neon.caixa(x + a * lx / 2, y + base, z + b * lz / 2, 0.35, h1 - base, 0.35, p.neon, FOSCO);
    neonFaixa(s, x, y + h1, z, lx + 0.1, lz + 0.1, p.neon, 0.4); neonFaixa(s, x, y + alt, z, lx * 0.78, lz * 0.78, CORES2[(alt | 0) % 4], 0.5);
    banho(s, x, y + alt - 2, z, lx * 0.78, lz * 0.78, CORES2[(alt | 0) % 4], 9);
    s.geral.cilindro(x, y + alt, z, 0.35, 0.1, 11, 0xd8d0e0, METAL, 6); s.neon.caixa(x, y + alt + 11, z, 0.5, 0.5, 0.5, 0xff3355, FOSCO);
    s.geral.caixa(x, y + alt, z, lx * 0.4, 2.6, lz * 0.4, topo, FOSCO);
  } else if (tipo === 'medio') {
    F.caixa(x, y + base, z, lx, alt - base, lz, p.cor, FOSCO, { uvm, uo, corTopo: topo });
    s.geral.caixa(x, y + alt, z, lx + 0.7, 0.8, lz + 0.7, branco, FOSCO, { baixo: true, corTopo: topo });
    s.geral.caixa(x + lx * 0.2, y + alt + 0.8, z - lz * 0.2, 4, 2.6, 4, escuro, FOSCO);
    s.geral.cilindro(x - lx * 0.22, y + alt + 0.8, z + lz * 0.2, 1.5, 1.5, 2.4, 0xb8a0a8, FOSCO, 10);
    if (r() < 0.45) { neonFaixa(s, x, y + alt + 0.3, z, lx + 0.8, lz + 0.8, p.neon); banho(s, x, y + alt - 1.4, z, lx, lz, p.neon, 4); }
  } else {
    F.caixa(x, y + base, z, lx, alt - base, lz, p.cor, FOSCO, { uvm, uo, corTopo: topo });
    if (p.neonBase) vitrine(s, x, y, z, lx, lz, r);
    s.geral.caixa(x, y + alt, z, lx + 0.5, 0.7, lz + 0.5, branco, FOSCO, { baixo: true, corTopo: topo });
    neonFaixa(s, x, y + alt + 0.1, z, lx + 0.7, lz + 0.7, p.neon); banho(s, x, y + alt - 0.6, z, lx, lz, p.neon, 4.4);
    if (tipo === 'deco') {
      const c2 = CORES2[(Math.abs(x * 3 + z) | 0) % 4];
      neonFaixa(s, x, y + 3.75, z, lx + 1, lz + 1, c2, 0.18); banho(s, x, y + 3.2, z, lx - 0.6, lz - 0.6, c2, 3.2);
      // Frente art déco: torre central com frisos.
      const d = p.face === 1 ? 1 : -1, fx0 = x + d * (lx / 2 + 0.3);
      s.geral.caixa(fx0, y + 3.6, z, 1.4, alt + 0.6, 4.4, branco, FOSCO, { baixo: true });
      s.geral.caixa(fx0, y + alt + 4.2, z, 1.2, 1.4, 2.6, branco, FOSCO);
      for (const k of [-1.5, 0, 1.5]) s.neon.caixa(fx0 + d * 0.74, y + 4.4, z + k, 0.12, alt - 1.4, 0.16, p.neon, FOSCO);
    }
  }
  if (p.placa !== undefined) {                                  // letreiro na fachada
    const i = p.fixa ? atlas.indice(p.fixa) : p.placa % atlas.comuns, L = Math.min(tipo === 'torre' ? 16 : 11, (p.face % 2 ? lz : lx) - 3), H = L / 4;
    const cy = tipo === 'deco' ? y + alt + 1.9 + H / 2 : tipo === 'loja' ? y + alt + 0.9 + H / 2 : tipo === 'torre' ? y + 12 : y + 5.2 + H / 2;
    const ang = p.face * Math.PI / 2, dd = (p.face % 2 ? lx : lz) / 2 + (tipo === 'deco' ? 1.35 : 0.5);
    s.placas.em(x + Math.sin(ang) * dd, cy, z + Math.cos(ang) * dd, ang).quad(V(-L / 2, -H / 2, 0.12), V(L / 2, -H / 2, 0.12), V(L / 2, H / 2, 0.12), V(-L / 2, H / 2, 0.12), 0xffffff, FOSCO, atlas.uv(i));
    s.geral.em(x + Math.sin(ang) * dd, cy, z + Math.cos(ang) * dd, ang).caixa(0, -H / 2 - 0.15, 0, L + 0.3, H + 0.3, 0.2, 0x2a1a3a, FOSCO, { baixo: true });
    s.placas.solta(); s.geral.solta();
  }
}
function vitrine(s, x, y, z, lx, lz, r) {
  const VID = [0.12, 0.3, 0.55], cores = [0xffb870, 0x6fdcf0, 0xff8ec8, 0xffd9a0];
  for (const [ang, L, D] of [[0, lx, lz], [Math.PI, lx, lz], [Math.PI / 2, lz, lx], [-Math.PI / 2, lz, lx]]) {
    const n = Math.floor((L - 1.5) / 4.2), g = s.geral.em(x, y, z, ang), c = r.um(cores);
    for (let k = 0; k < n; k++) {
      const a = (k - (n - 1) / 2) * 4.2;
      if (k === n >> 1) g.caixa(a, 0, D / 2 + 0.02, 1.8, 2.6, 0.08, 0x3a2438, [0.3, 0.2, 0], {});
      else { r(); r(); const Z = D / 2 + 0.05; s.loja.em(x, y, z, ang).quad(V(a - 1.7, 0.55, Z), V(a + 1.7, 0.55, Z), V(a + 1.7, 2.65, Z), V(a - 1.7, 2.65, Z), c, VID, [[0, 0], [3.4, 0], [3.4, 2.1], [0, 2.1]]); s.loja.solta(); for (const [mx, my, lx2, ly2] of [[a, 0.49, 3.6, 0.08], [a, 2.63, 3.6, 0.08], [a - 1.74, 0.49, 0.09, 2.2], [a + 1.74, 0.49, 0.09, 2.2], [a, 0.55, 0.04, 2.1]]) g.caixa(mx, my, D / 2 + 0.05, lx2, ly2, 0.1, 0x2a2436, METAL, { baixo: true }); }
    }
    if (n > 1) g.caixa(0, 2.85, D / 2 + 0.55, Math.min(L - 1, n * 4.2), 0.16, 1.2, r.um([0xff6f91, 0x35c6c0, 0xffb347, 0xf5f0ff, 0x8f6be8]), FOSCO, { baixo: true });
  }
  s.geral.solta();
}

/** Arbusto: gomos redondos cobertos de folhas soltas e flores. A normal sai do centro, para o volume ler como um só. */
function arbusto(g, x, y, z, q, flor) {
  const s = semente(Math.floor(x * 31 + z * 17) + 9000), n0 = g.p.length, FO = [0.75, 0, 0], VD = [0x3d8a55, 0x2f7a49, 0x4c9c5c];
  for (let k = 0; k < 4; k++) { const a = k * 1.9 + s() * 0.8, d = k ? q * 0.5 : 0, R = q * (k ? s.entre(0.5, 0.68) : 0.85); g.bola(x + Math.sin(a) * d, y + R * 0.72, z + Math.cos(a) * d, R, R * 0.88, R, s.um(VD), FO, 8, 5); }
  for (let k = 0; k < 90; k++) {
    const a = s() * 6.283, t = s.entre(0.05, 1.45), R = q * s.entre(0.9, 1.08), d = V(Math.sin(a) * Math.cos(t), Math.sin(t), Math.cos(a) * Math.cos(t)), c = V(x + d.x * R, y + 0.1 + d.y * R * 1.05, z + d.z * R), u = V(d.z, 0.3, -d.x).normalize().multiplyScalar(0.09), w = d.clone().multiplyScalar(0.05).add(V(0, 0.1, 0)), f = flor !== 0x4fa566 && k % 4 === 0;
    if (f) { g.bola(c.x, c.y, c.z, 0.06, 0.06, 0.06, flor, FO, 5, 3); continue; }
    const A = c.clone().sub(u), B = c.clone().add(u), C = c.clone().add(w), cor = s.um([0x4fa566, 0x5fb573, 0x35854f]); g.tri(A, B, C, cor, FO); g.tri(B, A, C, cor, FO);
  }
  for (let i = n0; i < g.p.length; i += 3) { const v = V(g.p[i] - x, (g.p[i + 1] - y) * 1.1 + 0.25, g.p[i + 2] - z).normalize(); g.n[i] = v.x; g.n[i + 1] = v.y; g.n[i + 2] = v.z; }
}

function enfeite(s, e, r) {
  const g = s.geral, { x, z } = e, y = M.CALCADA;
  if(e.tipo==='campo'){
    const linha=(u,v,w,d)=>g.chapa(x+u,.194,z+v,w,d,0xf8f2d7);
    for(let i=0;i<12;i++)g.chapa(x,.18,z-22+4*i,34,4,i%2?0x579449:0x4e8845);
    linha(0,0,34,.14);
    for(let i=0;i<40;i++){
      const a=i*Math.PI/20;
      g.em(x+6*Math.sin(a),.194,z+6*Math.cos(a),a).chapa(0,0,0,.96,.13,0xfff9d7);
    }
    g.solta();
    for(const l of [-1,1]){
      linha(l*17,0,.15,48);linha(0,l*24,34,.15);linha(0,l*16,18,.14);
      for(const d of [-1,1]){
        linha(9*d,l*20,.14,8);
        g.caixa(x+3.6*d,y,z+24*l,.14,2.35,.14,0xffffff);
      }
      g.caixa(x,2.47,z+24*l,7.34,.14,.14,0xffffff);
      for(let k=-12;k<=12;k++)g.tubo(V(x+k*.3,2.47,z+24*l),V(x+k*.3,y,z+25.6*l),.017,.017,0xdedacb);
    }
  }else if(e.tipo==='farol'){
    const navy=0x20334a,cal=0xfff1d6;
    g.cilindro(x,-.6,z,5.2,4.8,1.3,navy,FOSCO,24);
    for(let k=0;k<6;k++){
      const r=4.2-k*.35;
      g.cilindro(x,.7+k*4,z,r,r-.35,4,k%2?0xc94132:cal,FOSCO,24);
      for(const d of [-1,1])g.caixa(x+d*(r-.17),1.5+k*4,z,.29,1.65,.83,navy);
    }
    g.caixa(x-4,.1,z,.35,3,1.54,navy);
    g.cilindro(x,24.7,z,3.6,3.6,.48,navy,METAL,24);
    s.neon.cilindro(x,25.2,z,1.82,1.82,3.1,0xffca61,LUZ,16);
    for(let i=0;i<20;i++){
      const a=i*Math.PI/10;
      g.cilindro(x+3.45*Math.sin(a),25.18,z+3.45*Math.cos(a),.055,.055,1.1,cal);
      if(!(i%2))g.cilindro(x+1.98*Math.sin(a),25.18,z+1.98*Math.cos(a),.12,.12,3.2,navy);
    }
    g.cilindro(x,26.22,z,3.5,3.5,.095,cal,FOSCO,20);
    g.cilindro(x,28.26,z,2.85,.27,2.3,navy,METAL,20);
    g.cilindro(x,30.5,z,.09,.05,3.6,navy);
  }else if (e.tipo === 'parque') {
    for (const [lx, lz] of [[61, 5], [5, 61]]) g.chapa(x, y + 0.05, z, lx, lz, 0xe8c9b4, FOSCO);
    for (let k = 0; k < 24; k++) { const a = (k / 24) * 6.283; g.em(x + Math.cos(a) * 9.5, y + 0.056, z + Math.sin(a) * 9.5, -a).chapa(0, 0, 0, 4.6, 2.7, 0xe8c9b4, FOSCO); }
    g.solta();
    for (let k = 0; k < 26; k++) {
      const a = r() * 6.28, R = r.entre(14, 29), X = x + Math.cos(a) * R, Zz = z + Math.sin(a) * R; if (Math.abs(X - x) < 4 || Math.abs(Zz - z) < 4) continue;
      const q = r.entre(0.5, 1.1); arbusto(g, X, y, Zz, q, r.um([0xff6fa8, 0x4fa566, 0xffa95c]));
    }
  } else if (e.tipo === 'fonte') {
    g.cilindro(x, y, z, 4.6, 4.4, 0.9, 0xf2dcd8, FOSCO, 24); g.cilindro(x, y + 0.9, z, 4, 4, 0.03, 0x35c9d6, [0.08, 0.2, 0.55], 24);
    g.cilindro(x, y + 0.9, z, 0.7, 0.5, 1.6, 0xf2dcd8, FOSCO, 12); g.cilindro(x, y + 2.5, z, 0.4, 1.9, 0.5, 0xf2dcd8, FOSCO, 18); g.cilindro(x, y + 3.0, z, 1.7, 1.7, 0.03, 0x35c9d6, [0.08, 0.2, 0.8], 18);
    s.neon.cilindro(x, y + 0.86, z, 4.62, 4.62, 0.12, 0x19f0ff, FOSCO, 24, false);
  } else if (e.tipo === 'patio') {
    for (let k = -28; k <= 28; k += 5.6) g.chapa(x + k, y + 0.05, z - 26, 0.14, 7, 0xf2e8ee, FOSCO);
    for (const [a, b] of [[-12, -16], [12, 16]]) for (let k = 0; k < 3; k++) { const d = b < 0 ? -1 : 1; g.em(x + a, y + 0.05, z + b + d * k * 2.4, d < 0 ? 0 : Math.PI).tri(V(-1.6, 0, -0.7), V(0, 0, 0.7), V(1.6, 0, -0.7), 0xffc04a, [0.7, 0, 0.3]); }
    g.solta();
  } else if (e.tipo === 'container') {
    for (let k = 0; k < e.n; k++) {
      const c = k ? r.um([0xe2543f, 0x2f8fb5, 0xe0a030]) : e.cor; g.caixa(x, y + k * 2.6, z, 2.4, 2.5, 6, c, [0.6, 0.2, 0]);
      for (let q = -2.6; q <= 2.7; q += 0.52) for (const d of [-1, 1]) g.caixa(x + d * 1.22, y + 0.15 + k * 2.6, z + q, 0.08, 2.2, 0.22, new THREE.Color(c).multiplyScalar(0.8).getHex(), [0.6, 0.2, 0]);
    }
  } else if (e.tipo === 'obra') {
    g.caixa(x, 0.02, z, 2.6, 0.02, 2.2, 0x3a2f3a, FOSCO);
  } else if (e.tipo === 'posto') {
    for (const [a, b] of [[-1.5, -1.5], [1.5, -1.5], [1.5, 1.5], [-1.5, 1.5]]) g.caixa(x + a, -0.5, z + b, 0.25, 3.2, 0.25, 0xffffff, FOSCO);
    g.caixa(x, 2.4, z, 4.4, 0.25, 4.4, 0xff7eb6, FOSCO, { baixo: true }); g.caixa(x - 0.4, 2.65, z, 2.8, 2.2, 3, 0x35c6c0, FOSCO); g.caixa(x + 1.02, 3.3, z, 0.1, 1, 2.2, 0x2a2746, [0.1, 0.4, 0]);
    g.caixa(x, 4.85, z, 4.2, 0.3, 4.4, 0xfff0c2, FOSCO, { baixo: true, afina: 0.15 }); neonFaixa(s, x, 4.8, z, 4.2, 4.4, 0xff2bd0, 0.1);
  } else if (e.tipo === 'molhe') {
    for (let k = 0; k < 90; k++) { const q = r.entre(1.6, 3.4); g.em(x + r.entre(-44, 52), -1.2, z + r.entre(-5, 7) * Math.sign(z), r() * 6, r() * 0.6, r() * 0.6).caixa(0, 0, 0, q, q, q, r.um([0x8a7688, 0x75647c, 0xa08a94]), FOSCO, { afina: 0.25 }); }
    g.solta();
  }
}

function rampa(s, q) {
  const g = s.geral.em(q.x, 0, q.z, q.ang), n = 8, a = q.larg / 2;
  const h = (t) => M.CALCADA + q.alt * (0.55 * t + 0.45 * t * t) + 0.01, zz = (t) => (t - 0.5) * q.comp, MAD = [0.7, 0, 0];
  for (let i = 0; i < n; i++) {
    const t0 = i / n, t1 = (i + 1) / n, c = i % 2 ? 0xffb347 : 0xff5fa8;
    g.quad(V(-a, h(t0), zz(t0)), V(-a, h(t1), zz(t1)), V(a, h(t1), zz(t1)), V(a, h(t0), zz(t0)), c, MAD);
    g.quad(V(a, 0, zz(t0)), V(a, h(t0), zz(t0)), V(a, h(t1), zz(t1)), V(a, 0, zz(t1)), 0x6a4a78, MAD);
    g.quad(V(-a, 0, zz(t1)), V(-a, h(t1), zz(t1)), V(-a, h(t0), zz(t0)), V(-a, 0, zz(t0)), 0x6a4a78, MAD);
  }
  g.quad(V(a, 0, zz(1)), V(a, h(1), zz(1)), V(-a, h(1), zz(1)), V(-a, 0, zz(1)), 0x6a4a78, MAD);
  g.solta();
  s.neon.em(q.x, 0, q.z, q.ang).caixa(0, h(1) - 0.1, zz(1), q.larg, 0.14, 0.14, 0x19f0ff, FOSCO, { baixo: true }); s.neon.solta();
}

/** Prédios distantes, só cenário, além dos limites; e barcos no mar. */
function horizonte(cena, mat, r) {
  const m = new Malha(), g = new Malha(), n = new Malha();
  for (let k = 0; k < 90; k++) {
    const a = r.entre(0.32, 1.68) * Math.PI, R = r.entre(470, 640), h = r.entre(30, 150) * (r() < 0.3 ? 1.3 : 0.8), l = r.entre(28, 75);
    const x = Math.cos(a) * R - 20, z = Math.sin(a) * R * 1.05;
    if (x > 250 || Math.abs(z)<555) continue;
    m.caixa(x, 0, z, l, h, l, 0x7a6f9e, FOSCO, { uvm: FACHADAS.torre.uvm });
    if (r() < 0.6) n.caixa(x, h, z, l, 0.9, l, r.um(CORES2), FOSCO);
  }
  // Iates ancorados além da baía navegável: só cenário, ninguém chega perto.
  for (const [x, z, a, e] of [[1215, -120, 0.4, 1.6], [1260, 60, -0.9, 2], [1190, 330, 1.3, 1.5], [1300, -300, 0.1, 2.2]]) {
    const y = M.NIVEL_MAR - 0.3;
    g.em(x, y, z, a, 0, 0, e);
    const an = [[-6, 0.9, 1.6], [-5.6, 2, 1.7], [2, 2.1, 1.8], [6, 1.3, 2.1], [8.6, 0.1, 2.5]].map(([q, w, h]) => [V(w * 0.55, 0, q), V(w, h, q), V(-w, h, q), V(-w * 0.55, 0, q)]);
    g.casco(an, 0xfdf4f8, [0.3, 0, 0]); g.caixa(0, 1.7, -1.4, 2.6, 1.5, 6, 0xffffff, [0.3, 0, 0], { afina: 0.12 }); g.caixa(0, 2.2, -1.3, 2.66, 0.6, 5.4, 0x2a2746, [0.1, 0.5, 0], {}); g.caixa(0, 3.2, -2, 2, 0.9, 3, 0xffffff, [0.3, 0, 0], { afina: 0.2 });
    n.em(x, y, z, a, 0, 0, e).caixa(0, 1.45, -1, 3.9, 0.12, 9, 0x19f0ff, FOSCO);
  }
  const A = new THREE.Mesh(m.geo(), mat), B = new THREE.Mesh(g.geo(), materialGeral()), C = new THREE.Mesh(n.geo(), new THREE.MeshBasicMaterial({ vertexColors: true, color: new THREE.Color(2, 2, 2) }));
  cena.add(A, B, C);
}

function palmeiras(cena, geral, r) {
  // Tronco curvo com anéis.
  const t = new Malha(), N = 7, L = 7, H = 7.6, curva = (k) => 0.9 * (k / N) ** 2;
  const anel = (k, inc = 0) => Array.from({ length: L }, (_, i) => { const a = (i / L) * 6.283, R = 0.27 - 0.13 * (k / N) + inc + (k === 0 ? 0.1 : 0); return V(curva(k) + Math.sin(a) * R, (k / N) * H, Math.cos(a) * R); });
  const an = []; for (let k = 0; k <= N; k++) { an.push(anel(k, k ? 0.035 : 0)); if (k < N) an.push(anel(k + 0.12)); }
  t.casco(an, (i) => (i % 2 ? 0xa9775f : 0x8a5c4e), FOSCO).suaviza(50);
  const f = new Malha(), topo = V(curva(N), H - 0.05, 0);
  for (let q = 0; q < 12; q++) {                               // folhas com folíolos caídos
    const a = (q / 12) * 6.283 + (q % 2) * 0.2, comp = q % 2 ? 3.1 : 3.7, sobe = q % 2 ? 1.15 : 0.45, S = 7;
    const eixo = (s) => { const d = comp * s; return V(topo.x + Math.sin(a) * d * (1 - 0.16 * s), topo.y + sobe * Math.sin(s * 2.2) - 2.3 * s * s * s - 0.5 * s * s, topo.z + Math.cos(a) * d * (1 - 0.16 * s)); };
    const lado = V(Math.cos(a), 0, -Math.sin(a));
    for (let k = 0; k < S; k++) {
      const s0 = k / S, s1 = (k + 1) / S, A = eixo(s0), B = eixo(s1), w = 0.95 * Math.sin(Math.PI * (0.14 + 0.82 * s0)), c = k % 2 ? 0x3f9b57 : 0x2f7f4d, c2 = 0x58b565;
      for (const d of [1, -1]) {
        const P = A.clone().lerp(B, 0.95).addScaledVector(lado, d * w); P.y -= w * 0.52;
        const Q = A.clone().lerp(B, 1.55).addScaledVector(lado, d * w * 0.92); Q.y -= w * 0.62;
        f.tri(A, B, P, d > 0 ? c : c2, [0.55, 0, 0]); f.tri(B, Q, P, d > 0 ? c : c2, [0.55, 0, 0]);
      }
    }
  }
  for (let q = 0; q < 5; q++) { const a = q * 1.256; f.cilindro(topo.x + Math.sin(a) * 0.28, topo.y - 0.45, topo.z + Math.cos(a) * 0.28, 0.14, 0.16, 0.26, 0xb5763f, FOSCO, 6); }
  // As normais das folhas apontam para cima e para fora: a copa pega luz por igual.
  for (let i = 0; i < f.p.length; i += 3) { const v = V(f.p[i] - topo.x, 2.2, f.p[i + 2]).normalize(); f.n[i] = v.x; f.n[i + 1] = v.y; f.n[i + 2] = v.z; }
  const gt = t.geo(), gf = f.geo(), folha = materialGeral({ side: THREE.DoubleSide });
  const antigo = folha.onBeforeCompile, tempo = { value: 0 };
  folha.onBeforeCompile = (s) => {
    antigo(s); s.uniforms.tempo = tempo;
    s.vertexShader = 'uniform float tempo;\n' + s.vertexShader.replace('#include <project_vertex>', `
      #ifdef USE_INSTANCING
        float fase = instanceMatrix[3].x * 0.05 + instanceMatrix[3].z * 0.04, peso = smoothstep(0.4, 3.6, length(position.xz - vec2(0.9, 0.0)));
        transformed.y += sin(tempo * 1.7 + fase + position.x * 0.9) * 0.16 * peso; transformed.x += sin(tempo * 1.1 + fase) * 0.13 * peso;
      #endif
      #include <project_vertex>`);
  };
  folha.customProgramCacheKey = () => 'folha';
  const por = new Map(), m4 = new THREE.Matrix4(), qt = new THREE.Quaternion(), e = new THREE.Euler();
  for (const p of M.palmeiras) { const k = chave(p.x, p.z); if (!por.has(k)) por.set(k, []); por.get(k).push(p); }
  for (const l of por.values()) {
    const a = new THREE.InstancedMesh(gt, geral, l.length), b = new THREE.InstancedMesh(gf, folha, l.length);
    l.forEach((p, i) => {
      m4.compose(V(p.x, M.alturaChao(p.x, p.z) - 0.05, p.z), qt.setFromEuler(e.set(0, p.g, 0)), V(p.e, p.e * (0.9 + (p.g % 1) * 0.25), p.e));
      a.setMatrixAt(i, m4); b.setMatrixAt(i, m4);
    });
    for (const q of [a, b]) { q.castShadow = q.receiveShadow = true; q.computeBoundingSphere(); cena.add(q); }
  }
  palmeiras.tempo = tempo;
}
export const vento = (t) => { if (palmeiras.tempo) palmeiras.tempo.value = t; };

function semaforos(cena, geral) {
  const g = new Malha();
  g.cilindro(0, 0, 0, 0.12, 0.09, 5.4, 0x4a4358, METAL, 6); g.caixa(1.6, 5.2, 0, 3.4, 0.12, 0.12, 0x4a4358, METAL, { baixo: true });
  g.caixa(3.0, 4.35, -0.02, 0.42, 1.25, 0.36, 0x241d30, FOSCO, { baixo: true }); g.caixa(0, 3, -0.16, 0.36, 1.1, 0.3, 0x241d30, FOSCO, { baixo: true });
  const pos = new THREE.InstancedMesh(g.geo(), geral, M.semaforos.length), luzes = {};
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
  for (const eixo of ['z', 'x']) luzes[eixo] = [0, 1, 2].map((k) => {
    const l = new Malha();
    for (const s of M.semaforos) if (s.eixo === eixo) {
      // A luz olha para quem chega: contra o sentido da via.
      l.em(s.x, 0, s.z, s.ang + Math.PI);
      l.caixa(-3.0, 5.25 - k * 0.38, 0.17, 0.27, 0.27, 0.08, 0xffffff, FOSCO); l.caixa(0, 3.78 - k * 0.34, 0.3, 0.22, 0.24, 0.06, 0xffffff, FOSCO);
    }
    const mesh = new THREE.Mesh(l.geo(), new THREE.MeshBasicMaterial({ color: 0x222222 })); cena.add(mesh);
    return mesh.material;
  });
  M.semaforos.forEach((s, i) => { m4.compose(V(s.x, M.CALCADA * 0.5, s.z), q.setFromEuler(e.set(0, s.ang, 0)), V(1, 1, 1)); pos.setMatrixAt(i, m4); });
  pos.castShadow = true; pos.frustumCulled = false; cena.add(pos);
  const LIG = [new THREE.Color(5, 0.35, 0.3), new THREE.Color(4.5, 2.4, 0.2), new THREE.Color(0.3, 4.2, 1.4)], APAGA = LIG.map((c) => c.clone().multiplyScalar(0.05));
  /** estado: 0 vermelho, 1 amarelo, 2 verde */
  return (z, x) => { [0, 1, 2].forEach((k) => { luzes.z[k].color.copy(z === k ? LIG[k] : APAGA[k]); luzes.x[k].color.copy(x === k ? LIG[k] : APAGA[k]); }); };
}
