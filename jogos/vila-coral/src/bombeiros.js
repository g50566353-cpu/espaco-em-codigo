// Bombeiros: o caminhão com escada, canhão de água e giroflex, o fogo e os chamados pelo rádio.
import * as THREE from 'three';
import { faz, caixa, cil, bola, anel, vara, ext, giro } from 'jogo/pecas.js';
import { alturaChao, empurrar, fundura, ARESTAS, NOS } from 'jogo/mapa.js';
import { amortece, difAng, dist, limitar, sorteia } from 'jogo/base.js';

const V = 0xd9271e, V2 = 0xa81a14, BR = 0xf7f3ea, CROMO = 0xc9d3dc, PRETO = 0x23272f, VIDRO = 0x1b3550, AM = 0xffd23c, ACO = 0x9fb0bf;
/** Caminhão dos bombeiros. Frente para +z, rodas em ossos próprios, para virarem sem sair do para-lama. */
export const CAMINHAO = 367;
{
  const s2 = [-1, 1], roda = (x, z, o, dupla) => [cil(PRETO, x, 0.5 - (dupla ? 0.24 : 0.17), z, 0.5, 0.5, dupla ? 0.48 : 0.34, { rz: Math.PI / 2, seg: 18, o }), cil(CROMO, x + Math.sign(x) * (dupla ? 0.22 : 0.15), 0.5 - 0.06, z, 0.29, 0.29, 0.12, { rz: Math.PI / 2, seg: 14, o, liso: 0.35 }), ...giro(6, (i, a) => ({ ...caixa(PRETO, x + Math.sign(x) * (dupla ? 0.286 : 0.216), 0.5 + Math.sin(a) * 0.19, z + Math.cos(a) * 0.19, 0.02, 0.07, 0.07), o, fino: 1 }))];
  const porta = (s, z, l) => [caixa(CROMO, s * 1.205, 1.62, z, 0.05, 1.34, l, { liso: 0.4 }), ...[0, 1, 2, 3, 4, 5].map((i) => caixa(ACO, s * 1.236, 1.1 + i * 0.2, z, 0.02, 0.03, l, { fino: 1 })), caixa(PRETO, s * 1.24, 1.0, z, 0.03, 0.05, 0.3, { fino: 1 })];
  faz(CAMINHAO, 'caminhao-de-bombeiros', 'veiculo', [
    // Chassi, para-choques e para-lamas escuros atrás das rodas.
    caixa(PRETO, 0, 0.66, -0.05, 2.1, 0.26, 7.3), caixa(CROMO, 0, 0.62, 3.86, 2.44, 0.4, 0.26, { liso: 0.35 }), caixa(CROMO, 0, 0.6, -3.86, 2.4, 0.26, 0.3, { liso: 0.35 }), ...[2.45, -2.05].map((z) => ext(PRETO, Array.from({ length: 13 }, (_, i) => [Math.cos((i / 12) * Math.PI) * 0.66, Math.sin((i / 12) * Math.PI) * 0.66]), 2.43, 0, 0.55, z, { ry: Math.PI / 2 })), ...[2.45, -2.05].flatMap((z) => s2.map((s) => anel(V2, s * 1.2, 0.55, z, 0.69, 0.05, { ry: Math.PI / 2, arco: Math.PI, seg: 20 }))),
    // Cabine dupla: parte de baixo vermelha, vidros grandes, teto branco.
    caixa(V, 0, 1.28, 2.55, 2.4, 1.0, 2.44), caixa(V, 0, 2.3, 2.5, 2.3, 1.1, 2.3), caixa(BR, 0, 2.9, 2.5, 2.34, 0.14, 2.36), caixa(VIDRO, 0, 2.3, 3.66, 2.06, 0.78, 0.06, { liso: 0.14 }), caixa(V, 0, 2.3, 3.7, 0.08, 0.8, 0.04), ...s2.flatMap((s) => [caixa(VIDRO, s * 1.16, 2.32, 3.06, 0.04, 0.72, 0.86, { liso: 0.14 }), caixa(VIDRO, s * 1.16, 2.32, 1.98, 0.04, 0.72, 0.9, { liso: 0.14 }), caixa(CROMO, s * 1.215, 1.62, 2.72, 0.04, 0.06, 0.24, { fino: 1 }), caixa(CROMO, s * 1.215, 1.62, 1.66, 0.04, 0.06, 0.24, { fino: 1 }), vara(PRETO, [s * 1.16, 2.5, 3.6], [s * 1.42, 2.44, 3.74], 0.025), caixa(PRETO, s * 1.46, 2.24, 3.74, 0.16, 0.46, 0.1), vara(PRETO, [s * 0.7, 1.98, 3.72], [s * 0.2, 2.5, 3.72], 0.015, { fino: 1 }), caixa(CROMO, s * 1.12, 0.62, 1.55, 0.2, 0.08, 0.5)]),
    // Frente: grade, faróis e brasão.
    caixa(PRETO, 0, 1.24, 3.78, 1.2, 0.52, 0.06), ...[0, 1, 2, 3].map((i) => caixa(CROMO, 0, 1.06 + i * 0.12, 3.82, 1.16, 0.035, 0.04, { liso: 0.3, fino: 2 })), ...s2.flatMap((s) => [caixa(CROMO, s * 0.88, 1.18, 3.78, 0.42, 0.4, 0.07, { liso: 0.35 }), cil(0xfff2c4, s * 0.88, 1.2 - 0.03, 3.83, 0.15, 0.15, 0.06, { rx: Math.PI / 2, seg: 14, brilha: 1 }), caixa(0xff9a1f, s * 1.06, 1.46, 3.78, 0.12, 0.1, 0.05)]), cil(AM, 0, 1.62 - 0.02, 3.79, 0.17, 0.17, 0.04, { rx: Math.PI / 2, seg: 16 }), cil(V2, 0, 1.62 - 0.02, 3.81, 0.1, 0.1, 0.04, { rx: Math.PI / 2, seg: 12 }),
    // Corpo do caminhão: tanque e armários com portas de enrolar.
    caixa(V, 0, 1.72, -1.28, 2.4, 1.86, 5.0), caixa(BR, 0, 2.7, -1.28, 2.44, 0.12, 5.04), caixa(PRETO, 0, 1.75, 1.27, 2.2, 1.8, 0.12), ...s2.flatMap((s) => [...porta(s, -3.2, 0.9), ...porta(s, -0.5, 1.1), caixa(CROMO, s * 1.205, 1.96, -2.05, 0.05, 0.66, 1.1, { liso: 0.4 }), ...[0, 1, 2].map((i) => caixa(ACO, s * 1.236, 1.76 + i * 0.2, -2.05, 0.02, 0.03, 1.1, { fino: 1 })),
      // Painel da bomba: relógios, bocas de mangueira e alavancas.
      caixa(CROMO, s * 1.205, 1.62, 0.65, 0.05, 1.34, 0.8, { liso: 0.35 }), ...[[2.05, 0.47], [2.05, 0.83], [1.72, 0.65]].flatMap(([y, z]) => [cil(PRETO, s * 1.24, y - 0.015, z, 0.13, 0.13, 0.03, { rz: Math.PI / 2, seg: 12, fino: 2 }), cil(0xffffff, s * 1.25, y - 0.015, z, 0.1, 0.1, 0.03, { rz: Math.PI / 2, seg: 12, fino: 1 })]), ...[0.45, 0.85].map((z) => cil(AM, s * 1.28, 1.25 - 0.07, z, 0.1, 0.1, 0.14, { rz: Math.PI / 2, seg: 10 })),
      caixa(AM, s * 1.222, 0.96, -1.25, 0.03, 0.1, 4.9), caixa(BR, s * 1.222, 2.5, -1.28, 0.03, 0.22, 4.94), caixa(BR, s * 1.21, 1.05, 2.6, 0.03, 0.16, 2.2)]),
    // Traseira: faixas amarelas inclinadas, lanternas, degrau e carretel de mangueira.
    ...[-0.9, -0.3, 0.3, 0.9].map((x) => ext(AM, [[-0.22, 0], [0.02, 0], [0.24, 1.4], [0, 1.4]], 0.03, x, 0.95, -3.8)), ...s2.flatMap((s) => [caixa(0xff3b30, s * 1.04, 1.06, -3.81, 0.2, 0.36, 0.05, { brilha: 1 }), caixa(0xff9a1f, s * 1.04, 2.42, -3.81, 0.22, 0.12, 0.05, { brilha: 1 }), caixa(CROMO, s * 0.62, 0.84, -3.98, 0.7, 0.05, 0.24)]),
    cil(0x8a5a34, 0.66 - 0, 2.78 + 0.02, -2.6, 0.1, 0.1, 0.66, { rz: Math.PI / 2, seg: 10 }), ...[-0.22, 0, 0.22].map((x) => anel(0xe8c98a, 0.66 + x, 3.12, -2.6, 0.24, 0.1, { ry: Math.PI / 2, seg: 16 })), ...s2.map((k) => cil(V2, 0.66 + k * 0.36, 3.12 - 0.02, -2.6, 0.38, 0.38, 0.04, { rz: Math.PI / 2, seg: 16 })),
    // Barra de luz: a base é fixa, o que gira está nos ossos 5 e 6.
    caixa(PRETO, 0, 3.0, 2.75, 1.7, 0.08, 0.36), caixa(BR, 0, 3.12, 2.75, 0.3, 0.2, 0.32), ...s2.flatMap((s, i) => [cil(0xff3b30, s * 0.5, 3.04, 2.75, 0.17, 0.15, 0.22, { seg: 14, o: 5 + i }), caixa(0xffe9e0, s * 0.5, 3.15, 2.92, 0.2, 0.13, 0.05, { brilha: 1, o: 5 + i })]), ...s2.map((s) => cil(CROMO, s * 0.95, 2.98, 3.1, 0.06, 0.1, 0.34, { rx: Math.PI / 2, seg: 10, liso: 0.3, fino: 2 })),
    // Canhão de água (osso 7) e escada (osso 8), que sobe quando o caminhão está parado jogando água.
    cil(PRETO, 0.66, 2.76, 0.55, 0.26, 0.22, 0.16, { seg: 14 }), cil(CROMO, 0.66, 2.9, 0.55, 0.12, 0.12, 0.22, { seg: 10, o: 7 }), bola(V2, 0.66, 3.16, 0.55, 0.17, 0.17, 0.17, { o: 7 }), vara(CROMO, [0.66, 3.16, 0.6], [0.66, 3.34, 1.3], 0.075, { o: 7 }), vara(AM, [0.66, 3.33, 1.26], [0.66, 3.37, 1.42], 0.1, { o: 7 }), ...s2.map((s) => vara(PRETO, [0.66 + s * 0.12, 3.16, 0.42], [0.66 + s * 0.16, 3.1, 0.12], 0.025, { o: 7, fino: 1 })),
    cil(PRETO, -0.42, 2.76, -3.35, 0.4, 0.4, 0.14, { seg: 18 }), caixa(ACO, -0.42, 2.98, -3.35, 0.72, 0.3, 0.3), ...s2.flatMap((s) => [caixa(CROMO, -0.42 + s * 0.3, 3.12, -0.75, 0.06, 0.14, 5.2, { o: 8, liso: 0.4 }), caixa(CROMO, -0.42 + s * 0.22, 3.26, -0.5, 0.05, 0.12, 4.6, { o: 8, liso: 0.4 })]), ...Array.from({ length: 13 }, (_, i) => caixa(ACO, -0.42, 3.13, -3.1 + i * 0.4, 0.56, 0.05, 0.06, { o: 8, ...(i % 2 ? { fino: 1 } : {}) })),
    ...roda(-1.07, 2.45, 1), ...roda(1.07, 2.45, 2), ...roda(-0.96, -2.05, 3, true), ...roda(0.96, -2.05, 4, true),
  ], [], { ossos: [{ n: 'Raiz', p: -1, t: [0, 0, 0] }, { n: 'Eixo 1', p: 0, t: [-1.07, 0.5, 2.45] }, { n: 'Eixo 2', p: 0, t: [1.07, 0.5, 2.45] }, { n: 'Eixo 3', p: 0, t: [-0.96, 0.5, -2.05] }, { n: 'Eixo 4', p: 0, t: [0.96, 0.5, -2.05] }, { n: 'Giro 1', p: 0, t: [-0.5, 3.04, 2.75] }, { n: 'Giro 2', p: 0, t: [0.5, 3.04, 2.75] }, { n: 'Canhao', p: 0, t: [0.66, 3.16, 0.55] }, { n: 'Escada', p: 0, t: [-0.42, 3.0, -3.35] }] });
}
/** Nome nos dois lados e na traseira, preso ao caminhão. */
let letra = null;
export function letreiro() {
  if (!letra) {
    const c = document.createElement('canvas'); c.width = 512; c.height = 64; const g = c.getContext('2d'); g.fillStyle = '#f7f3ea'; g.fillRect(0, 0, 512, 64); g.fillStyle = '#c21f17'; g.font = '900 52px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('BOMBEIROS  193', 256, 35, 490); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    const P = [], N = [], T = []; for (const [w, h, x, y, z, a] of [[2.6, 0.2, 1.245, 2.5, -1.3, Math.PI / 2], [2.6, 0.2, -1.245, 2.5, -1.3, -Math.PI / 2], [1.8, 0.2, 0, 2.42, -3.84, Math.PI]]) { const S = Math.sin(a), C = Math.cos(a), q = [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]; for (const [u, v] of q) { P.push(x + (u * w * C) / 2, y + (v * h) / 2, z - (u * w * S) / 2); N.push(S, 0, C); T.push((u + 1) / 2, (v + 1) / 2); } }
    const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); G.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); G.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); letra = [G, new THREE.MeshLambertMaterial({ map: t })];
  }
  return new THREE.Mesh(...letra);
}
const Q = new THREE.Quaternion(), Y = new THREE.Vector3(0, 1, 0), X = new THREE.Vector3(1, 0, 0), P = new THREE.Vector3();
/** Partes que se mexem: giroflex, canhão apontado para o alvo e escada. */
export function mexe(c, dt) {
  const o = (c.pec ||= ['Giro 1', 'Giro 2', 'Canhao', 'Escada'].map((n) => c.corpo.osso(n))); if (c.sirene) c.luz = (c.luz || 0) + dt * 5; o[0].quaternion.setFromAxisAngle(Y, c.luz || 0); o[1].quaternion.setFromAxisAngle(Y, -(c.luz || 0) + 1.6);
  const a = c.mira ? difAng(c.a, Math.atan2(c.mira.x - c.x, c.mira.z - c.z)) : 0; c.can = (c.can || 0) + difAng(c.can || 0, a) * amortece(6, dt); o[2].quaternion.setFromAxisAngle(Y, c.can); const sobe = c.agua && Math.abs(c.v) < 1 ? 0.55 : 0; c.esc = (c.esc || 0) + (sobe - (c.esc || 0)) * amortece(1.2, dt); o[3].quaternion.copy(Q.setFromAxisAngle(X, -c.esc));
}
/** Jato: sai da ponta do canhão e cai no alvo. */
function jato(m, c, alvo) {
  P.set(0.66, 3.35, 0.55); const S = Math.sin(c.a + (c.can || 0)), C = Math.cos(c.a + (c.can || 0)), x = c.x + Math.cos(c.a) * 0.66 + Math.sin(c.a) * 0.55 + S * 0.9, z = c.z - Math.sin(c.a) * 0.66 + Math.cos(c.a) * 0.55 + C * 0.9, y = c.y + 3.35, T = 0.85, g = 13;
  m.fx.solta('gota', x, y, z, { n: 3, vx: (alvo.x - x) / T, vz: (alvo.z - z) / T, vy: (alvo.y - y) / T + (g * T) / 2, g, esp: 0.35, tam: 0.34, cresce: 1.6, vida: T * 0.95 }); if (Math.random() < 0.5) m.fx.solta('gota', alvo.x, alvo.y + 0.2, alvo.z, { vy: 2.4, esp: 1.6, g: 9, tam: 0.5, vida: 0.45 });
}
export const ALCANCE = 22;
/** Um foco de fogo. v vai de 1 (alto) a 0 (apagado). */
export class Fogo {
  constructor(x, z, nome = '') { this.x = x; this.z = z; this.nome = nome; this.v = 1; this.t = 0; this.y = alturaChao(x, z); }
  passo(dt, m) {
    const J = m.jogador; this.t += dt; if (this.t > 0.06) { this.t = 0; if (dist(this.x - J.x, this.z - J.z) < 190) { m.fx.solta('fogo', this.x, this.y + 0.4, this.z, { n: 2, vy: 2.3, esp: 0.9, tam: 1.9 * this.v + 0.5, vida: 0.7, cresce: -0.4 }); if (Math.random() < 0.45) m.fx.solta('fumaca', this.x, this.y + 2.2, this.z, { vy: 3.4, esp: 0.7, tam: 1.9, cresce: 2.2, vida: 2.4 }); } }
    const c = J.carro; if (c?.tipo === 'bombeiro' && c.agua && c.mira === this) { this.v -= dt * 0.27; if (this.v <= 0) { m.som.pega(); m.fx.solta('fumaca', this.x, this.y + 1, this.z, { n: 12, vy: 2, esp: 1.5, tam: 2, cresce: 1.5, vida: 2 }); return true; } } return false;
  }
}
/** Lugares dos chamados: perto da estrada, do lado que estiver livre. */
const LOCAIS = [['na orla', 60, 260], ['perto do porto', 170, 262], ['na beira da lavoura', -190, 100], ['na fazenda', -262, 104], ['na estrada da floresta', -220, -205], ['na estrada da serra', -40, -306], ['no campo do leste', 304, 0], ['no caminho do aeroporto', 420, 8], ['na avenida norte', -60, 32], ['no Bairro Alto', 70, 80], ['no Centro', 60, 150], ['na entrada da savana', 262, -146]];
function livre(x, z) {
  let m = null; for (const e of ARESTAS) { if (e.ponte) continue; const A = NOS[e.a], B = NOS[e.b], ux = (B.x - A.x) / e.L, uz = (B.z - A.z) / e.L, t = limitar((x - A.x) * ux + (z - A.z) * uz, 0, e.L), px = A.x + ux * t, pz = A.z + uz * t, d = dist(px - x, pz - z); if (!m || d < m.d) m = { d, px, pz, nx: -uz, nz: ux }; }
  for (const k of [8, 9.5, 11, 7, 13, 15]) for (const s of [1, -1]) { const q = { x: m.px + m.nx * k * s, z: m.pz + m.nz * k * s }, y = alturaChao(q.x, q.z), p = { ...q }; if (fundura(q.x, q.z) > 0 || Math.abs(y - alturaChao(m.px, m.pz)) > 2) continue; if (!empurrar(p, 1.5, y, y + 2)) return q; } return null;
}
export class Bombeiros {
  constructor(m) { this.m = m; this.fogo = null; this.espera = 5; this.total = 0; this.t = 0; }
  lugares() { return (this.l ||= LOCAIS.map(([n, x, z]) => ({ n, ...livre(x, z) })).filter((q) => Number.isFinite(q.x))); }
  /** Focos acesos agora, da missão ou do chamado. */
  focos() { const M = this.m.missao; return M?.fogos?.length ? M.fogos.filter((f) => f.v > 0) : this.fogo ? [this.fogo] : []; }
  chama() { const J = this.m.jogador, l = this.lugares().filter((q) => { const d = dist(q.x - J.x, q.z - J.z); return d > 60 && d < 420 && q.n !== this.ultimo; }), q = sorteia(l.length ? l : this.lugares()); this.ultimo = q.n; this.fogo = new Fogo(q.x, q.z, q.n); this.m.tela.pino = { x: q.x, z: q.z, nome: `Fogo ${q.n}`, chamado: true }; J.carro.sirene = true; this.m.som.arco(); this.m.tela.aviso(`Rádio: fogo ${q.n}! Siga a linha vermelha.`); }
  passo(dt) {
    const m = this.m, J = m.jogador, c = J.carro?.tipo === 'bombeiro' ? J.carro : null; if (m.missao && this.fogo) { this.fogo = null; }
    if (!m.missao) { if (!this.fogo && c) { this.espera -= dt; if (this.espera <= 0) { this.espera = 9; this.chama(); } } else if (!c && !this.fogo) this.espera = 5; if (this.fogo?.passo(dt, m)) { this.fogo = null; this.total++; if (m.tela.pino?.chamado) m.tela.pino = null; m.ganha(70); m.tela.titulo('Fogo apagado!', '+70 moedas'); if (c) c.sirene = false; m.salva(); } else if (this.fogo && c && !m.tela.pino) m.tela.pino = { x: this.fogo.x, z: this.fogo.z, nome: `Fogo ${this.fogo.nome}`, chamado: true }; }
    if (!c) { if (this.antes) { this.antes.agua = false; this.antes.mira = null; } this.antes = null; return; } this.antes = c;
    // Perto do fogo a água abre sozinha e mira nele; longe, o botão Água liga e desliga o jato para a frente.
    let f = null, md = ALCANCE; for (const q of this.focos()) { const d = dist(q.x - c.x, q.z - c.z); if (d < md) { md = d; f = q; } } c.mira = f; c.agua = !!f || !!c.ligada; if (!c.agua) return;
    this.t += dt; if (this.t > 1 / 40) { this.t = 0; if (f) jato(m, c, { x: f.x, y: f.y + 0.7, z: f.z }); else { const x = c.x + Math.sin(c.a) * 15, z = c.z + Math.cos(c.a) * 15; jato(m, c, { x, y: alturaChao(x, z) + 0.2, z }); } } m.som.agua();
  }
}
