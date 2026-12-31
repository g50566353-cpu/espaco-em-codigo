// Placas e letreiros pintados: todos os quadros de um grupo dividem uma textura e uma malha só, para custar um desenho.
import * as THREE from 'three';
import { noite } from 'jogo/modelos.js';

/* ---------- texto em textura ---------- */
export const FONTE = 'ui-rounded,"Nunito","Arial Rounded MT Bold",system-ui,sans-serif';
export function arredonda(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
/** Escreve reduzindo a letra até caber. */
export function cabe(g, t, x, y, larg, tam, peso = 900) { do g.font = `${peso} ${tam}px ${FONTE}`; while (g.measureText(t).width > larg && (tam -= 2) > 8); g.fillText(t, x, y); }
export function escrita(w, h, pinta) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.textAlign = 'center'; g.textBaseline = 'middle'; pinta(g, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }


/**
 * lista: [{ x, y, z, a, w, h, ppm?, luz?, pinta(g, W, H) }]. x, y, z é o centro; a frente olha para `a`.
 * O que não for pintado fica recortado. luz acende o quadro à noite.
 */
export function quadros(cena, lista) {
  const LARG = 2048, itens = lista.map((q) => { const k = q.ppm || 80; return { q, W: Math.min(LARG - 8, Math.round(q.w * k)), H: Math.round((Math.min(LARG - 8, q.w * k) / q.w) * q.h) }; }).sort((a, b) => b.H - a.H); let x = 4, y = 4, linha = 0;
  for (const i of itens) { if (x + i.W + 4 > LARG) { x = 4; y += linha + 8; linha = 0; } i.x = x; i.y = y; x += i.W + 8; linha = Math.max(linha, i.H); } const ALT = y + linha + 4, c = document.createElement('canvas'); c.width = LARG; c.height = ALT; const g = c.getContext('2d'); g.textAlign = 'center'; g.textBaseline = 'middle';
  const P = [], N = [], T = [], L = [], I = [], M = new THREE.Matrix4(), v = new THREE.Vector3();
  for (const { q, x: X, y: Y, W, H } of itens) {
    g.save(); g.translate(X, Y); g.beginPath(); g.rect(0, 0, W, H); g.clip(); q.pinta(g, W, H); g.restore(); const b = P.length / 3; M.makeRotationY(q.a || 0).setPosition(q.x, q.y, q.z);
    for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { v.set((sx * q.w) / 2, (sy * q.h) / 2, 0).applyMatrix4(M); P.push(v.x, v.y, v.z); N.push(Math.sin(q.a || 0), 0, Math.cos(q.a || 0)); T.push((X + ((sx + 1) / 2) * W) / LARG, 1 - (Y + ((1 - sy) / 2) * H) / ALT); const l = q.luz ? 1 : 0.12; L.push(l, l, l); } I.push(b, b + 1, b + 2, b, b + 2, b + 3);
  }
  const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); o.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); o.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); o.setAttribute('luz', new THREE.Float32BufferAttribute(L, 3)); o.setIndex(I); o.computeBoundingSphere();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; const m = new THREE.MeshLambertMaterial({ map: t, alphaTest: 0.5 });
  m.onBeforeCompile = (s) => { s.uniforms.noite = noite; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 luz; varying float vLuz;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vLuz = luz.x;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float noite; varying float vLuz;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += diffuseColor.rgb * vLuz * noite * 0.85;'); }; m.customProgramCacheKey = () => 'quadros';
  const malha = new THREE.Mesh(o, m); malha.receiveShadow = true; cena.add(malha); return malha;
}
/** Texto branco numa faixa de cor, com contorno arredondado. */
export const faixaTexto = (cor, linhas, op = {}) => (g, W, H) => { g.fillStyle = cor; g.fillRect(0, 0, W, H); if (op.borda) { g.strokeStyle = op.borda; g.lineWidth = H * 0.035; arredonda(g, H * 0.05, H * 0.05, W - H * 0.1, H * 0.9, H * 0.12); g.stroke(); } let y = 0; const soma = linhas.reduce((q, l) => q + l[1], 0); for (const [t, p, c = '#fff', peso = 900] of linhas) { const h = (H * p) / soma; g.fillStyle = c; cabe(g, t, W / 2, y + h / 2 + H * 0.01, W * 0.93, h * 0.82, peso); y += h; } };
/** Placa de preço: nome em cima, valor grande embaixo. */
export const preco = (nome, valor, cor = '#1d4fb0') => (g, W, H) => { g.fillStyle = '#fffaf0'; g.fillRect(0, 0, W, H); g.fillStyle = cor; g.fillRect(0, 0, W, H * 0.4); g.fillStyle = '#fff'; cabe(g, nome, W / 2, H * 0.21, W * 0.9, H * 0.28); g.fillStyle = '#c5392d'; cabe(g, `${valor}`, W / 2, H * 0.62, W * 0.9, H * 0.4); g.fillStyle = '#123a57'; cabe(g, 'moedas', W / 2, H * 0.89, W * 0.9, H * 0.16, 800); };
/** Tábuas em forma de seta presas num poste, cada uma apontando para o destino. Devolve quadros dos dois lados. */
export function setas(p, y, destinos) {
  return destinos.flatMap(({ t, x, z, cor }, i) => {
    const a = Math.atan2(x - p.x, z - p.z), cx = p.x + Math.sin(a) * 1.18, cz = p.z + Math.cos(a) * 1.18, h = y + 3.45 - i * 0.56, tabua = (vira) => (g, W, H) => { const b = H * 0.5, m = (v) => (vira ? W - v : v); g.fillStyle = cor; g.beginPath(); g.moveTo(m(2), 2); g.lineTo(m(W - b), 2); g.lineTo(m(W - 2), H / 2); g.lineTo(m(W - b), H - 2); g.lineTo(m(2), H - 2); g.closePath(); g.fill(); g.lineWidth = H * 0.07; g.strokeStyle = '#fff'; g.stroke(); g.fillStyle = '#fff'; cabe(g, t, m((W - b * 0.6) / 2), H * 0.53, W - b * 1.9, H * 0.6); };
    return [0, 1].map((v) => { const f = a - Math.PI / 2 + v * Math.PI; return { x: cx + Math.sin(f) * 0.13, y: h, z: cz + Math.cos(f) * 0.13, a: f, w: 2.3, h: 0.46, ppm: 130, luz: 1, pinta: tabua(v) }; });
  });
}
