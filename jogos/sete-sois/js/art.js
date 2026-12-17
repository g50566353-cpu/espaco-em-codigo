// Texturas e peças low-poly geradas por código (nenhum asset externo).
import * as THREE from 'three';
import { addWind, addGroundVariation } from './gfx.js';

const cache = {};
function canvasTex(key, size, draw) {
  if (cache[key]) return cache[key];
  const c = document.createElement('canvas'); c.width = c.height = size;
  const g = c.getContext('2d'); draw(g, size);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipMapLinearFilter; t.anisotropy = 8;
  t.colorSpace = THREE.SRGBColorSpace;
  cache[key] = t; return t;
}

function noise(g, s, base, var_, n = 400) {
  g.fillStyle = base; g.fillRect(0, 0, s, s);
  for (let i = 0; i < n; i++) {
    const v = (Math.random() - 0.5) * var_;
    g.fillStyle = `rgba(${v > 0 ? 255 : 0},${v > 0 ? 255 : 0},${v > 0 ? 255 : 0},${Math.abs(v)})`;
    g.fillRect(Math.random() * s | 0, Math.random() * s | 0, 2, 2);
  }
}

export const TEX = {
  grama: () => canvasTex('grama', 128, (g, s) => {
    noise(g, s, '#ffffff', 0.16, 1400);
    g.strokeStyle = 'rgba(0,60,0,0.16)'; g.lineWidth = 1;   // fiapos de capim
    for (let i = 0; i < 160; i++) { const x = Math.random() * s, y = Math.random() * s; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (Math.random() - 0.5) * 3, y - 3 - Math.random() * 3); g.stroke(); }
  }),
  pedra: () => canvasTex('pedra', 64, (g, s) => {
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, s, s);
    g.strokeStyle = 'rgba(0,0,0,0.35)'; g.lineWidth = 2;
    for (let y = 0; y < s; y += 16) for (let x = (y / 16) % 2 ? -8 : 0; x < s; x += 16) { g.strokeRect(x + 1, y + 1, 14, 14); }
    noise(g, s, 'rgba(0,0,0,0)', 0.15, 200);
  }),
  rocha: () => canvasTex('rocha', 128, (g, s) => {
    // rocha do sertão: camadas deitadas de arenito, rachaduras e manchas
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, s, s);
    let y = 0;
    while (y < s) { const h = 6 + Math.random() * 14; g.fillStyle = `rgba(${Math.random() < 0.5 ? '120,70,30' : '0,0,0'},${0.04 + Math.random() * 0.1})`; g.fillRect(0, y, s, h); g.fillStyle = 'rgba(0,0,0,0.16)'; g.fillRect(0, y, s, 1); y += h; }
    g.strokeStyle = 'rgba(0,0,0,0.22)'; g.lineWidth = 1;
    for (let i = 0; i < 10; i++) { let x = Math.random() * s, yy = Math.random() * s; g.beginPath(); g.moveTo(x, yy); for (let k = 0; k < 4; k++) { x += (Math.random() - 0.5) * 8; yy += 4 + Math.random() * 6; g.lineTo(x, yy); } g.stroke(); }
    noise(g, s, 'rgba(0,0,0,0)', 0.14, 900);
  }),
  madeira: () => canvasTex('madeira', 64, (g, s) => {
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, s, s);
    for (let y = 0; y < s; y += 8) { g.fillStyle = `rgba(0,0,0,${0.08 + (y / 8 % 2) * 0.08})`; g.fillRect(0, y, s, 8); g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(0, y, s, 1); }
  }),
  areia: () => canvasTex('areia', 128, (g, s) => { noise(g, s, '#ffffff', 0.1, 2600); g.fillStyle = 'rgba(160,120,60,0.12)'; for (let i = 0; i < 40; i++) { g.beginPath(); g.ellipse(Math.random() * s, Math.random() * s, 6 + Math.random() * 10, 2, 0, 0, 6.3); g.fill(); } }),
  azulejo: () => canvasTex('azulejo', 64, (g, s) => {
    g.fillStyle = '#f4f1e8'; g.fillRect(0, 0, s, s);
    g.fillStyle = '#1d4ed8';
    const q = s / 2;
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
      const x = i * q, y = j * q;
      g.save(); g.translate(x + q / 2, y + q / 2);
      g.beginPath(); for (let k = 0; k < 4; k++) { g.rotate(Math.PI / 2); g.moveTo(0, 0); g.quadraticCurveTo(q * 0.35, q * 0.05, q * 0.42, q * 0.42); g.quadraticCurveTo(q * 0.05, q * 0.35, 0, 0); } g.fill();
      g.beginPath(); g.arc(0, 0, q * 0.1, 0, Math.PI * 2); g.fillStyle = '#f4f1e8'; g.fill(); g.fillStyle = '#1d4ed8';
      g.restore();
      g.strokeStyle = 'rgba(29,78,216,0.5)'; g.strokeRect(x + 0.5, y + 0.5, q - 1, q - 1);
    }
  }),
  calcadao: () => canvasTex('calcadao', 256, (g, s) => {
    // pedra portuguesa: fundo claro e onda preta, com os rejuntes das pedrinhas
    g.fillStyle = '#f2efe8'; g.fillRect(0, 0, s, s); g.fillStyle = '#1b1b1b';
    g.beginPath(); g.moveTo(0, s * 0.3);
    for (let x = 0; x <= s; x += 2) g.lineTo(x, s * 0.3 + Math.sin(x / s * Math.PI * 2) * s * 0.18);
    for (let x = s; x >= 0; x -= 2) g.lineTo(x, s * 0.62 + Math.sin(x / s * Math.PI * 2) * s * 0.18);
    g.fill();
    g.strokeStyle = 'rgba(120,110,100,0.35)'; g.lineWidth = 1;
    for (let y = 0; y < s; y += 8) for (let x = (y / 8) % 2 ? 4 : 0; x < s; x += 8) g.strokeRect(x + 0.5 + (Math.random() - 0.5), y + 0.5, 7, 7);
  }),
  folha: () => canvasTex('folha', 32, (g, s) => noise(g, s, '#ffffff', 0.3, 200)),
  agua: () => canvasTex('agua', 64, (g, s) => {
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, s, s);
    g.strokeStyle = 'rgba(255,255,255,0.9)'; g.globalAlpha = 0.5;
    for (let i = 0; i < 12; i++) { g.beginPath(); const y = Math.random() * s; g.moveTo(Math.random() * s, y); g.lineTo(Math.random() * s, y + 2); g.stroke(); }
  }),
  quadriculado: () => canvasTex('quad', 64, (g, s) => {
    for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { g.fillStyle = (x + y) % 2 ? '#ffffff' : '#d9d9d9'; g.fillRect(x * 16, y * 16, 16, 16); }
  }),
};

// UV em escala de mundo para caixas (textura não estica)
export function worldUVBox(geo, w, h, d, tile = 2) {
  const uv = geo.attributes.uv;
  const dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  for (let f = 0; f < 6; f++) for (let v = 0; v < 4; v++) {
    const i = f * 4 + v;
    uv.setXY(i, uv.getX(i) * dims[f][0] / tile, uv.getY(i) * dims[f][1] / tile);
  }
  uv.needsUpdate = true;
}

export function lambert(color, tex, extra = {}) {
  const m = new THREE.MeshLambertMaterial({ color: new THREE.Color(color), flatShading: true, ...extra });
  if (tex && TEX[tex]) m.map = TEX[tex]();
  if (tex === 'grama' || tex === 'areia' || tex === 'rocha') addGroundVariation(m, tex);   // manchas grandes de cor no chão
  return m;
}

// junta peças que usam o mesmo material numa geometria só (cada peça com posição, giro e escala):
// uma chamada de desenho em vez de uma por peça. Leva as coordenadas de textura quando todas têm.
const _fv = new THREE.Vector3(), _fq = new THREE.Quaternion(), _fe = new THREE.Euler(), _fs = new THREE.Vector3();
export function fundir(parts) {
  const pos = [], nor = [], uv = [], idx = []; let off = 0;
  const comUV = parts.every(([geo]) => geo.attributes.uv);
  for (const [geo, p = [0, 0, 0], r = [0, 0, 0], sc = [1, 1, 1]] of parts) {
    geo.applyMatrix4(new THREE.Matrix4().compose(_fv.set(...p), _fq.setFromEuler(_fe.set(...r)), _fs.set(...sc)));
    const P = geo.attributes.position.array, N = geo.attributes.normal.array, n = P.length / 3;
    for (let i = 0; i < P.length; i++) { pos.push(P[i]); nor.push(N[i]); }
    if (comUV) { const U = geo.attributes.uv.array; for (let i = 0; i < U.length; i++) uv.push(U[i]); }
    if (geo.index) for (const k of geo.index.array) idx.push(k + off); else for (let i = 0; i < n; i++) idx.push(i + off);
    off += n; geo.dispose();
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  if (comUV) g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  return g;
}

// ---- peças ----
export function makeRaio(color = 0xffc400) {
  const g = new THREE.Group();
  const m = new THREE.MeshLambertMaterial({ color, emissive: 0xff8a00, emissiveIntensity: 1.1, flatShading: true });
  // miolo e os 8 raios numa malha; os dois olhos em outra (eram 11 malhas por Raio)
  const pecas = [[new THREE.IcosahedronGeometry(0.42, 0)]];
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; pecas.push([new THREE.ConeGeometry(0.12, 0.45, 4), [Math.cos(a) * 0.6, Math.sin(a) * 0.6, 0], [0, 0, a - Math.PI / 2]]); }
  g.add(new THREE.Mesh(fundir(pecas), m));
  const face = new THREE.MeshBasicMaterial({ color: 0x7a3b00 });
  g.add(new THREE.Mesh(fundir([-0.13, 0.13].map(sx => [new THREE.BoxGeometry(0.06, 0.1, 0.05), [sx, 0.08, 0.38]])), face));
  return g;
}
export function makeCoin(v) {
  const col = v === 10 ? 0xffd23f : v === 5 ? 0xd9dde3 : 0xd2783c;
  const m = new THREE.MeshLambertMaterial({ color: col, emissive: col, emissiveIntensity: 0.45, flatShading: true });
  const c = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.07, 10), m); c.rotation.x = Math.PI / 2;
  const g = new THREE.Group(); g.add(c); if (v > 1) g.scale.setScalar(v === 10 ? 1.35 : 1.15); return g;
}
export function makeFita() {
  const g = new THREE.Group();
  const m = new THREE.MeshLambertMaterial({ color: 0xe11d2e, emissive: 0x550000, flatShading: true, side: THREE.DoubleSide });
  // laço e as duas pontas numa malha só
  g.add(new THREE.Mesh(fundir([[new THREE.TorusGeometry(0.22, 0.05, 4, 10)], ...[-1, 1].map(s => [new THREE.BoxGeometry(0.06, 0.5, 0.02), [s * 0.1, -0.35, 0], [0, 0, s * 0.25]])]), m));
  return g;
}
export function makeCocar() {
  const g = new THREE.Group();
  const band = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.06, 4, 12), new THREE.MeshLambertMaterial({ color: 0xd4a017, emissive: 0x553300, flatShading: true }));
  band.rotation.x = Math.PI / 2; g.add(band);
  const cols = [0xffd23f, 0xff8a00, 0xffd23f, 0x2bb673, 0xffd23f];
  cols.forEach((c, i) => { const f = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.45, 3), new THREE.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: 0.3, flatShading: true })); const a = Math.PI * (0.15 + i * 0.175); f.position.set(Math.cos(a) * 0.25, 0.25 + Math.sin(a) * 0.05, -0.05); g.add(f); });
  return g;
}
export function makePower(kind) {
  const g = new THREE.Group();
  if (kind === 'berimbau') {
    const wood = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.03, 4, 16, Math.PI * 0.9), new THREE.MeshLambertMaterial({ color: 0xffd23f, emissive: 0x996600 })); wood.rotation.z = Math.PI * 0.55; g.add(wood);
    const cab = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 6), new THREE.MeshLambertMaterial({ color: 0xd4a017, emissive: 0x553300 })); cab.position.set(0.05, -0.32, 0.08); g.add(cab);
  } else if (kind === 'pipa') {
    const k = new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.04, 4), new THREE.MeshLambertMaterial({ color: 0xff4fa3, emissive: 0x551133 })); k.rotation.set(Math.PI / 2, 0, Math.PI / 4); g.add(k);
    const t = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.7, 0.03), new THREE.MeshLambertMaterial({ color: 0x22d3ee })); t.position.y = -0.55; g.add(t);
  }
  return g;
}
export function tree(kind, h, leafColor = 0x2f9e44) {
  const g = new THREE.Group();
  const trunkM = lambert(0x6b4226, 'madeira');
  if (kind === 'palmeira') {
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, h, 6), trunkM); tr.position.y = h / 2; tr.rotation.z = 0.08; g.add(tr);
    // as 7 folhas numa malha só
    const folhas = [];
    for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2; folhas.push([new THREE.ConeGeometry(0.35, 2.4, 3), [Math.cos(a) * 1, h - 0.2, Math.sin(a) * 1], [Math.sin(a) * 1.2, 0, -Math.cos(a) * 1.2]]); }
    g.add(new THREE.Mesh(fundir(folhas), addWind(lambert(leafColor), 0.16, h)));
  } else {
    const r = kind === 'sumauma' ? 1.3 : 0.35;
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.7, r * 1.2, h, 7), trunkM); tr.position.y = h / 2; tr.castShadow = true; g.add(tr);
    if (kind === 'sumauma') {
      const raizes = [];
      for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; raizes.push([new THREE.BoxGeometry(0.3, 1.6, 1.8), [Math.cos(a) * r, 0.8, Math.sin(a) * r], [0, -a, 0]]); }
      g.add(new THREE.Mesh(fundir(raizes), trunkM));
    }
    // as bolas da copa numa malha só
    const crowns = kind === 'sumauma' ? 7 : 3, copa = [];
    for (let i = 0; i < crowns; i++) {
      const s = (kind === 'sumauma' ? 3.2 : 1.4) * (1 - i * 0.12);
      const a = i * 2.3;
      if (kind === 'sumauma') { if (!i) continue; copa.push([new THREE.IcosahedronGeometry(s, 0), [Math.cos(a) * 5, h - 1.5 + i * 0.4, Math.sin(a) * 5]]); }  // copa em anel: o topo fica livre para subir
      else copa.push([new THREE.IcosahedronGeometry(s, 0), [i ? Math.cos(a) * s * 0.7 : 0, h + (i ? -s * 0.2 : s * 0.3), i ? Math.sin(a) * s * 0.7 : 0]]);
    }
    const cm = new THREE.Mesh(fundir(copa), addWind(lambert(leafColor, 'folha'), kind === 'sumauma' ? 0.06 : 0.1, h + 1)); cm.castShadow = true; g.add(cm);
  }
  return g;
}
