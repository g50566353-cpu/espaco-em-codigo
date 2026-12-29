// As peças do vídeo "Como é feito um videogame": só a construção (sem tempo). Quem anima é o extra.js.
// A placa é uma cidade: trilhas de cobre são as ruas e os componentes são os prédios. Nada está em escala; o console é inventado.
import { bloco } from '../como_feita_tv/fabrica.js';
const PI = Math.PI, lerp = (a, b, e) => a + (b - a) * e, clamp = (x) => Math.min(1, Math.max(0, x));
const h = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

// ---------- o mapa da placa (x para a direita, y para cima, centro em 0,0) ----------
export const LP = 3.0, AP = 2.3;
export const CHIP = { x: 0, y: 0.14, l: 0.66 };
// as ruas: linhas quebradas que saem do chip
export const RUAS = [
  [[-0.33, 0.42], [-0.62, 0.42], [-0.82, 0.62], [-0.82, 1.02], [-1.38, 1.02]], [[-0.33, 0.26], [-1.02, 0.26], [-1.38, 0.62]], [[-0.33, 0.1], [-1.38, 0.1]],
  [[-0.33, -0.08], [-0.66, -0.08], [-0.96, -0.38], [-1.38, -0.38]], [[-0.22, -0.19], [-0.22, -0.52], [-0.52, -0.82], [-0.52, -1.05]], [[-0.04, -0.19], [-0.04, -1.05]],
  [[0.14, -0.19], [0.14, -0.62], [0.42, -0.9], [0.42, -1.05]], [[0.33, -0.1], [0.62, -0.1], [0.92, -0.4], [0.92, -1.05]], [[0.33, 0.06], [1.38, 0.06]],
  [[0.33, 0.24], [0.98, 0.24], [1.38, 0.52]], [[0.33, 0.42], [0.6, 0.42], [0.8, 0.62], [0.8, 1.02], [1.38, 1.02]], [[0.12, 0.47], [0.12, 1.05]], [[-0.14, 0.47], [-0.14, 0.84], [-0.44, 1.05]],
  [[-1.38, -0.72], [-0.8, -0.72], [-0.52, -0.82]], [[1.38, -0.7], [0.92, -0.7]],
];
export function naRua(i, u) {
  const r = RUAS[i % RUAS.length]; let L = 0; const s = []; for (let k = 1; k < r.length; k++) { const d = Math.hypot(r[k][0] - r[k - 1][0], r[k][1] - r[k - 1][1]); s.push(d); L += d; }
  let d = clamp(u) * L; for (let k = 0; k < s.length; k++) { if (d <= s[k] || k === s.length - 1) { const e = Math.min(1, d / s[k]), a = r[k], b = r[k + 1]; return { x: lerp(a[0], b[0], e), y: lerp(a[1], b[1], e), ang: Math.atan2(b[1] - a[1], b[0] - a[0]) }; } d -= s[k]; }
}
// os prédios: [tipo, x, y, largura, comprimento, altura]
export const PREDIOS = [
  ['mem', -0.62, 0.72, 0.26, 0.34, 0.2], ['mem', -0.3, 0.76, 0.24, 0.34, 0.26], ['mem', 0.31, 0.76, 0.24, 0.34, 0.24], ['mem', 0.6, 0.72, 0.22, 0.3, 0.19], ['mem', -0.72, -0.24, 0.28, 0.2, 0.22], ['mem', 0.68, -0.32, 0.24, 0.2, 0.24],
  ['disco', -0.98, -0.56, 0.24, 0.2, 0.18], ['disco', 0.64, -0.62, 0.28, 0.24, 0.2], ['mem', -1.14, 0.44, 0.22, 0.2, 0.2], ['mem', 1.12, -0.18, 0.3, 0.24, 0.22],
  ['lata', 1.08, 0.78, 0.09, 0, 0.36], ['lata', 1.3, 0.78, 0.09, 0, 0.36], ['lata', 1.08, 0.5, 0.08, 0, 0.3], ['lata', -1.1, 0.8, 0.09, 0, 0.36], ['lata', -1.32, 0.82, 0.08, 0, 0.3], ['lata', -0.3, -0.72, 0.08, 0, 0.3], ['lata', 0.3, -0.44, 0.07, 0, 0.26],
  ['cubo', 1.3, 0.28, 0.17, 0.17, 0.17], ['cubo', 1.2, -0.52, 0.17, 0.17, 0.17], ['cubo', -1.3, -0.14, 0.17, 0.17, 0.17], ['cubo', -1.02, -0.12, 0.17, 0.17, 0.17],
  ['porta', -1.12, -0.96, 0.42, 0.26, 0.24], ['usb', -0.74, -0.97, 0.22, 0.24, 0.26], ['usb', 0.18, -0.96, 0.24, 0.24, 0.26], ['porta', 0.67, -0.98, 0.3, 0.24, 0.24], ['usb', 1.2, -0.95, 0.3, 0.26, 0.3],
];
// as pecinhas miúdas, em fileiras, longe dos prédios
export const MIUDAS = (() => { const r = []; for (let j = 0; j < 12; j++) for (let i = 0; i < 24; i++) { const x = -1.38 + i * 0.12, y = -0.78 + j * 0.163; if (Math.abs(x - CHIP.x) < 0.43 && Math.abs(y - CHIP.y) < 0.42) continue; if (PREDIOS.some(([t, a, b, w, c]) => Math.abs(x - a) < (t === 'lata' ? w : w / 2) + 0.055 && Math.abs(y - b) < (t === 'lata' ? w : c / 2) + 0.055)) continue; if (h(i * 7 + j * 31) > 0.55) continue; r.push([x, y, h(i + j * 5) > 0.5]); } return r; })();

export function criarPlaca(k, { ruas = 1 } = {}) {
  const { THREE, mat, basico, malha, tela, grupo } = k, g = grupo();
  malha(bloco(THREE, LP, AP, 0.1, 0.05), mat('#0E7F43', { roughness: 0.55 }), g);
  const esc = 420, px = (x) => (x + LP / 2) * esc, py = (y) => (AP / 2 - y) * esc;
  const tx = tela(LP * esc, AP * esc, (c, w, hh) => {
    c.clearRect(0, 0, w, hh); c.lineJoin = c.lineCap = 'round';
    for (const [l, cor] of [[34, '#8A4A12'], [26, '#F2A53A'], [6, '#FFE3A0']]) { c.strokeStyle = cor; c.lineWidth = l; for (const r of RUAS) { c.beginPath(); r.forEach(([x, y], i) => (i ? c.lineTo(px(x), py(y)) : c.moveTo(px(x), py(y)))); c.stroke(); } }
    c.lineWidth = 5; c.strokeStyle = '#D98B2B'; for (const r of RUAS) for (const s of [-1, 1]) { c.beginPath(); r.forEach(([x, y], i) => (i ? c.lineTo(px(x) + s * 27, py(y) + 27) : c.moveTo(px(x) + s * 27, py(y) + 27))); c.stroke(); }
    for (const r of RUAS) { const [x, y] = r[r.length - 1]; c.fillStyle = '#FFD27A'; c.beginPath(); c.arc(px(x), py(y), 26, 0, 7); c.fill(); c.fillStyle = '#0A5A30'; c.beginPath(); c.arc(px(x), py(y), 11, 0, 7); c.fill(); }
    c.fillStyle = '#E9F7EE'; for (const [t, x, y, a, b] of PREDIOS) if (t !== 'lata') { c.strokeStyle = 'rgba(233,247,238,0.85)'; c.lineWidth = 4; c.strokeRect(px(x - a / 2) - 10, py(y + b / 2) - 10, a * esc + 20, b * esc + 20); }
    c.lineWidth = 7; c.strokeStyle = '#E9F7EE'; c.strokeRect(px(CHIP.x - CHIP.l / 2) - 14, py(CHIP.y + CHIP.l / 2) - 14, CHIP.l * esc + 28, CHIP.l * esc + 28);
  });
  // uA desenha as ruas a partir do chip, de dentro para fora
  const mR = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uTex: { value: tx }, uA: { value: ruas }, uQ: { value: 0 } }, vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform sampler2D uTex; uniform float uA, uQ; varying vec2 vU; void main(){ vec2 p = (vU - vec2(0.5, 0.56)) * vec2(1.3, 1.0); float d = length(p) * 1.2; if (d > uA) discard; vec4 c = texture2D(uTex, vU); if (c.a < 0.02) discard; float b = smoothstep(0.08, 0.0, uA - d) * step(uA, 0.99); gl_FragColor = vec4(mix(c.rgb, vec3(1.0, 0.95, 0.7), b), c.a); }' });
  malha(new THREE.PlaneGeometry(LP, AP), mR, g, [0, 0, 0.062]).renderOrder = 2;
  const Z = 0.05, janelas = (cor, luz, n, m) => tela(128, 128, (c) => { c.fillStyle = cor; c.fillRect(0, 0, 128, 128); c.fillStyle = luz; const a = 128 / n, b = 128 / m; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) if (h(i * 3 + j * 11 + n) > 0.22) c.fillRect(i * a + a * 0.25, j * b + b * 0.25, a * 0.5, b * 0.5); });
  const mTopo = mat('#1C2333', { roughness: 0.45 }), mLado = mat('#FFFFFF', { map: janelas('#28324A', '#FFD75E', 4, 3), roughness: 0.5 }), mMetal = mat('#AEB9C6', { roughness: 0.5, metalness: 0.2 }), mAzul = mat('#2F7BFF', { roughness: 0.4 }), mCinza = mat('#77849A', { roughness: 0.5 }), mRoxo = mat('#7B4FD6', { roughness: 0.4 }), mOuro = mat('#FFC22E', { roughness: 0.3, metalness: 0.2 }), mPreto = mat('#0E1320', { roughness: 0.5 });
  const pecas = PREDIOS.map(([t, x, y, a, b, alt], i) => {
    const q = grupo(g, [x, y, Z]);
    if (t === 'lata') { const c = malha(new THREE.CylinderGeometry(a, a, alt, 24), i % 2 ? mRoxo : mAzul, q, [0, 0, alt / 2]); c.rotation.x = PI / 2; const d = malha(new THREE.CylinderGeometry(a * 0.86, a * 0.86, 0.02, 24), mMetal, q, [0, 0, alt + 0.012]); d.rotation.x = PI / 2; }
    else if (t === 'mem' || t === 'disco') { malha(new THREE.BoxGeometry(a, b, alt), [mLado, mLado, mLado, mLado, mTopo, mTopo], q, [0, 0, alt / 2]); if (t === 'disco') malha(bloco(THREE, a * 0.6, b * 0.5, 0.03, 0.01), mAzul, q, [0, 0, alt + 0.016]); else malha(new THREE.CircleGeometry(0.02, 12), mMetal, q, [-a * 0.34, b * 0.34, alt + 0.012]); }
    else if (t === 'cubo') { malha(bloco(THREE, a, b, alt, 0.03), mCinza, q, [0, 0, alt / 2]); const c = malha(new THREE.CylinderGeometry(a * 0.3, a * 0.3, 0.02, 20), mOuro, q, [0, 0, alt + 0.012]); c.rotation.x = PI / 2; }
    else { malha(bloco(THREE, a, b, alt, 0.03), mMetal, q, [0, 0, alt / 2]); malha(bloco(THREE, a * 0.74, 0.03, alt * 0.55, 0.01), t === 'usb' ? mAzul : mPreto, q, [0, -b / 2 - 0.006, alt / 2]); }
    return { g: q, x, y, alt };
  });
  const gM = new THREE.BoxGeometry(0.068, 0.04, 0.034), mM1 = mat('#C08A4E', { roughness: 0.5 }), mM2 = mat('#20283A', { roughness: 0.5 });
  const miudas = MIUDAS.map(([x, y, d]) => { const q = malha(gM, d ? mM1 : mM2, g, [x, y, Z + 0.017]); return { g: q, x, y, alt: 0.034 }; });
  const chip = criarChip(k); chip.g.position.set(CHIP.x, CHIP.y, Z); g.add(chip.g);
  return { g, mR, pecas, miudas, chip, Z };
}

// ---------- o chip, com a pastilha espelhada no meio ----------
export function criarChip(k, l = CHIP.l) {
  const { THREE, mat, malha, tela, grupo } = k, g = grupo(), e = l / 0.66;
  malha(bloco(THREE, l, l, 0.07 * e, 0.02), mat('#0B6B4A', { roughness: 0.5 }), g, [0, 0, 0.035 * e]);
  const tx = tela(256, 256, (c) => { const gr = c.createLinearGradient(0, 0, 256, 256); gr.addColorStop(0, '#8FA9FF'); gr.addColorStop(0.35, '#D9C8FF'); gr.addColorStop(0.65, '#8FE9F2'); gr.addColorStop(1, '#FFD9A0'); c.fillStyle = gr; c.fillRect(0, 0, 256, 256); c.strokeStyle = 'rgba(40,50,110,0.55)'; c.lineWidth = 4; for (const [x, y, w, a] of [[14, 14, 100, 70], [122, 14, 120, 70], [14, 94, 150, 100], [174, 94, 68, 148], [14, 204, 70, 38], [94, 204, 70, 38]]) c.strokeRect(x, y, w, a); c.lineWidth = 2; for (let i = 0; i < 9; i++) for (let j = 0; j < 6; j++) c.strokeRect(20 + i * 15.5, 100 + j * 15, 12, 11); });
  const mP = mat('#FFFFFF', { map: tx, roughness: 0.25, emissive: new THREE.Color('#FF3010'), emissiveIntensity: 0 }), mB = mat('#5B6B8E', { roughness: 0.3, emissive: new THREE.Color('#FF3010'), emissiveIntensity: 0 });
  malha(new THREE.BoxGeometry(l * 0.58, l * 0.58, 0.05 * e), [mB, mB, mB, mB, mP, mB], g, [0, 0, 0.096 * e]);
  const mC = mat('#C08A4E', { roughness: 0.5 }), ge = new THREE.BoxGeometry(0.05 * e, 0.03 * e, 0.024 * e); for (let i = 0; i < 6; i++) for (const s of [-1, 1]) { malha(ge, mC, g, [(-0.2 + i * 0.08) * e, s * 0.265 * e, 0.081 * e]); const b = malha(ge, mC, g, [s * 0.265 * e, (-0.2 + i * 0.08) * e, 0.081 * e]); b.rotation.z = PI / 2; }
  const frio = new THREE.Color('#FFFFFF'), bf = new THREE.Color('#5B6B8E'), brasa = new THREE.Color('#FF2A10'); const calor = (v) => { mP.color.lerpColors(frio, brasa, v); mB.color.lerpColors(bf, brasa, v); mP.emissiveIntensity = 0.38 * v; mB.emissiveIntensity = 0.35 * v; };
  return { g, calor, topo: 0.121 * e };
}

// ---------- a coroa do chefe ----------
export function criarCoroa(k) {
  const { THREE, mat, malha, grupo } = k, g = grupo(), m = mat('#FFC21A', { roughness: 0.25, metalness: 0.25, emissive: new THREE.Color('#6A4300'), emissiveIntensity: 0.5 });
  malha(new THREE.CylinderGeometry(0.3, 0.27, 0.16, 40, 1, true), mat('#FFC21A', { roughness: 0.25, side: THREE.DoubleSide, emissive: new THREE.Color('#6A4300'), emissiveIntensity: 0.5 }), g, [0, 0.08, 0]); malha(new THREE.TorusGeometry(0.275, 0.03, 12, 40), m, g, [0, 0.02, 0]).rotation.x = PI / 2;
  for (let i = 0; i < 6; i++) { const a = i / 6 * 2 * PI + 0.52, c = malha(new THREE.ConeGeometry(0.085, 0.24, 4), m, g, [0.285 * Math.cos(a), 0.26, 0.285 * Math.sin(a)]); c.rotation.y = -a; malha(new THREE.SphereGeometry(0.042, 14, 10), mat(i % 2 ? '#FF3B5C' : '#2F7BFF', { roughness: 0.2 }), g, [0.285 * Math.cos(a), 0.4, 0.285 * Math.sin(a)]); }
  return { g };
}

// ---------- a moeda de um real (aro dourado, miolo prateado) ----------
export function criarMoeda(k, r) {
  const { THREE, mat, malha, tela, grupo } = k, g = grupo(), aro = malha(new THREE.CylinderGeometry(r, r, r * 0.14, 80), mat('#FFCB45', { roughness: 0.4, metalness: 0.05 }), g); aro.rotation.x = PI / 2;
  const tx = tela(512, 512, (c) => { c.fillStyle = '#D9E0E8'; c.beginPath(); c.arc(256, 256, 250, 0, 7); c.fill(); c.strokeStyle = '#A6B1BF'; c.lineWidth = 10; c.stroke(); c.fillStyle = '#6F7C8E'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '900 270px Arial, sans-serif'; c.fillText('1', 256, 212); c.font = '900 96px Arial, sans-serif'; c.fillText('REAL', 256, 392); });
  malha(new THREE.CircleGeometry(r * 0.7, 64), mat('#FFFFFF', { map: tx, roughness: 0.35, transparent: true }), g, [0, 0, r * 0.07 + 0.012]); malha(new THREE.TorusGeometry(r * 0.96, r * 0.035, 12, 80), mat('#C9962A', { roughness: 0.3 }), g, [0, 0, r * 0.07]);
  return { g };
}

// ---------- a máquina da pasta (o rodo) e a que põe as peças (a cabeça com bicos) ----------
export function criarRodo(k) {
  const { THREE, mat, malha, grupo } = k, g = grupo(); malha(bloco(THREE, 0.2, AP + 0.5, 0.34, 0.06), mat('#7B4FD6', { roughness: 0.4 }), g, [0, 0, 0.44]); malha(bloco(THREE, 0.07, AP - 0.1, 0.2, 0.02), mat('#F4F8FB', { roughness: 0.3 }), g, [0, 0, 0.19]);
  const rolo = malha(new THREE.CapsuleGeometry(0.085, AP - 0.4, 8, 20), mat('#AEB9C6', { roughness: 0.35, metalness: 0.3 }), g, [0.14, 0, 0.165]); return { g, rolo };
}
export function criarCabeca(k) {
  const { THREE, mat, malha, grupo } = k, g = grupo(), mB = mat('#FFFFFF', { roughness: 0.4 }), mT = mat('#FF7A2E', { roughness: 0.4 }), mM = mat('#8B98A8', { roughness: 0.3, metalness: 0.4 });
  malha(bloco(THREE, 0.86, 0.5, 0.5, 0.1), mB, g, [0, 0, 1.0]); malha(bloco(THREE, 0.9, 0.54, 0.14, 0.05), mT, g, [0, 0, 1.22]);
  for (let i = 0; i < 4; i++) { const b = malha(new THREE.CylinderGeometry(0.05, 0.05, 0.24, 14), mM, g, [-0.3 + i * 0.2, 0, 0.66]); b.rotation.x = PI / 2; const p = malha(new THREE.CylinderGeometry(0.045, 0.018, 0.12, 12), mT, g, [-0.3 + i * 0.2, 0, 0.5]); p.rotation.x = PI / 2; }
  return { g };
}

// ---------- o forno: um túnel com a frente aberta para se ver a placa ----------
export function criarForno(k) {
  const { THREE, mat, basico, malha, caixa, tela, grupo } = k, g = grupo(), mC = mat('#3D5BD9', { roughness: 0.45 }), mT = mat('#FF7A2E', { roughness: 0.5 }), mE = mat('#2A3550', { roughness: 0.6 });
  const L = 4.6, Y0 = 0.86, Y1 = 3.3;
  caixa(-L / 2, L / 2, 0, Y0 - 0.12, -1.5, 1.2, mE, g); caixa(-L / 2, L / 2, Y1, Y1 + 0.75, -1.5, 1.2, mC, g); caixa(-L / 2, L / 2, Y1 - 0.14, Y1, 1.0, 1.26, mT, g);
  const mF = basico('#FF8A2E'); caixa(-L / 2, L / 2, Y0 - 0.12, Y1, -1.5, -1.4, mF, g);
  const barras = []; for (let i = 0; i < 9; i++) { const m = basico('#FFD36A'), b = malha(new THREE.CapsuleGeometry(0.05, 1.3, 6, 14), m, g, [-2.0 + i * 0.5, 2.2, -1.32]); barras.push(m); void b; }
  for (const s of [-1, 1]) caixa(s * L / 2 - 0.12, s * L / 2 + 0.12, 0, Y1 + 0.75, -1.56, -1.3, mT, g);
  const cv = document.createElement('canvas'); cv.width = 640; cv.height = 180; const c = cv.getContext('2d'), tx = new THREE.CanvasTexture(cv); let ant = null;
  const escreve = (s) => { if (s === ant) return; ant = s; c.fillStyle = '#1B1020'; c.fillRect(0, 0, 640, 180); c.font = '900 140px Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#FFB03A'; c.fillText(s, 320, 98); tx.needsUpdate = true; };
  malha(bloco(THREE, 2.2, 0.66, 0.1, 0.06), mE, g, [0, Y1 + 0.38, 1.26]); malha(new THREE.PlaneGeometry(2.0, 0.54), basico('#FFFFFF', { map: tx }), g, [0, Y1 + 0.38, 1.33]);
  return { g, escreve, mF, barras, Y0, Y1, L };
}

// ---------- a solda na lupa: pasta em bolinhas que derrete e abraça a perna da peça ----------
export function criarSolda(k) {
  const { THREE, mat, basico, malha, caixa, grupo } = k, g = grupo(), mP = mat('#9AA6B5', { roughness: 0.7 }), mS = mat('#E6EEF6', { roughness: 0.12, metalness: 0.25, emissive: new THREE.Color('#FF7A2E'), emissiveIntensity: 0 });
  caixa(-1.45, 1.45, -0.95, -0.62, -0.1, 0.3, mat('#0E7F43', { roughness: 0.5 }), g); for (const s of [-1, 1]) caixa(s * 0.68 - 0.34, s * 0.68 + 0.34, -0.62, -0.55, -0.06, 0.34, mat('#F2A53A', { roughness: 0.35 }), g);
  const peca = grupo(g); malha(bloco(THREE, 0.98, 0.62, 0.4, 0.06), mat('#20283A', { roughness: 0.45 }), peca, [0, 0.31, 0.12]); for (const s of [-1, 1]) malha(bloco(THREE, 0.24, 0.66, 0.44, 0.05), mat('#D3DCE6', { roughness: 0.3 }), peca, [s * 0.56, 0.31, 0.12]);
  const bolas = []; for (const s of [-1, 1]) for (let i = 0; i < 34; i++) { const u = h(i * 3 + s), v = h(i * 7 + s * 2), b = malha(new THREE.SphereGeometry(0.075 + 0.03 * h(i), 14, 10), mP, g, [s * 0.68 + (u - 0.5) * 0.62, -0.5 + 0.17 * v * (1 - Math.abs(u - 0.5)), 0.14 + 0.3 * (h(i * 11) - 0.35)]); bolas.push(b); }
  const perfil = [[0, 0.0], [0.4, 0.0], [0.33, 0.05], [0.24, 0.13], [0.17, 0.26], [0.13, 0.42], [0, 0.46]].map(([x, y]) => new THREE.Vector2(x, y)), curva = new THREE.SplineCurve(perfil.slice(1, 6)).getPoints(24), montes = [-1, 1].map((s) => malha(new THREE.LatheGeometry([new THREE.Vector2(0.401, 0), ...curva, new THREE.Vector2(0.001, 0.46)], 40), mS, g, [s * 0.72, -0.55, 0.14]));
  return { g, peca, bolas, montes, mS };
}

// ---------- o bloco de metal com aletas e o ventilador (z para cima da placa) ----------
export function criarDissipador(k, l = 1.5) {
  const { THREE, mat, malha, grupo } = k, g = grupo(), m = mat('#CBD6E2', { roughness: 0.28, metalness: 0.35 }), mC = mat('#E08A3C', { roughness: 0.3, metalness: 0.3 });
  malha(bloco(THREE, l, l * 0.8, 0.1, 0.02), mC, g, [0, 0, 0.05]); for (let i = 0; i < 14; i++) malha(new THREE.BoxGeometry(0.035, l * 0.8, 0.3), m, g, [-l / 2 + 0.06 + i * (l - 0.12) / 13, 0, 0.25]);
  for (const y of [-0.3, 0.3]) { const c = malha(new THREE.CapsuleGeometry(0.05, l + 0.1, 8, 16), mC, g, [0, y, 0.2]); c.rotation.z = PI / 2; } return { g, topo: 0.4 };
}
export function criarVentilador(k, r = 0.62) {
  const { THREE, mat, malha, grupo } = k, g = grupo(), mQ = mat('#2A3550', { roughness: 0.5 }), mP = mat('#22C9D6', { roughness: 0.35, side: THREE.DoubleSide });
  const q = new THREE.Shape(), a = r + 0.1; q.moveTo(-a, -a); q.lineTo(a, -a); q.lineTo(a, a); q.lineTo(-a, a); q.closePath(); const f = new THREE.Path(); f.absarc(0, 0, r, 0, 2 * PI, true); q.holes.push(f); const ge = new THREE.ExtrudeGeometry(q, { depth: 0.22, bevelEnabled: false, curveSegments: 40 }); malha(ge, mQ, g);
  const pas = grupo(g, [0, 0, 0.12]); const c = malha(new THREE.CylinderGeometry(0.17, 0.17, 0.18, 28), mat('#FFC22E', { roughness: 0.4 }), pas); c.rotation.x = PI / 2;
  for (let i = 0; i < 7; i++) { const p = grupo(pas); p.rotation.z = i / 7 * 2 * PI; const s = new THREE.Shape(); s.moveTo(0.14, -0.07); s.quadraticCurveTo(r * 0.6, -0.2, r - 0.05, -0.1); s.lineTo(r - 0.04, 0.2); s.quadraticCurveTo(r * 0.5, 0.16, 0.14, 0.08); s.closePath(); const m = malha(new THREE.ShapeGeometry(s, 12), mP, p); m.rotation.x = 0.35; }
  for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const p = malha(new THREE.CylinderGeometry(0.045, 0.045, 0.03, 12), mat('#D3DCE6', { roughness: 0.3 }), g, [x * (r + 0.02), y * (r + 0.02), 0.23]); p.rotation.x = PI / 2; } return { g, pas };
}

// ---------- o console: bandeja, placa, tampa ----------
export function criarConsole(k, { comPlaca = false } = {}) {
  const { THREE, mat, basico, malha, caixa, grupo } = k, g = grupo(), W = 3.5, D = 2.8, mB = mat('#F7FAFD', { roughness: 0.35 }), mE = mat('#2A3550', { roughness: 0.5 }), mL = basico('#29D7E8');
  const base = grupo(g), e = 0.13; malha(bloco(THREE, W, 0.1, D, 0.04), mE, base, [0, 0.1, 0]);
  malha(bloco(THREE, W, 0.5, e, 0.05), mB, base, [0, 0.35, D / 2 - e / 2]); malha(bloco(THREE, W, 0.5, e, 0.05), mB, base, [0, 0.35, -D / 2 + e / 2]); for (const s of [-1, 1]) malha(bloco(THREE, e, 0.5, D - 2 * e - 0.01, 0.05), mB, base, [s * (W / 2 - e / 2), 0.35, 0]);
  for (const x of [-1.3, 1.3]) for (const z of [-1, 1]) malha(new THREE.CylinderGeometry(0.13, 0.15, 0.05, 20), mE, base, [x, 0.025, z]);
  // na frente: a faixa de luz, a fenda do disco e o botão
  malha(bloco(THREE, 1.5, 0.05, 0.03, 0.012), mat('#10151F', { roughness: 0.4 }), base, [-0.6, 0.42, D / 2 + 0.01]); const bot = malha(new THREE.CylinderGeometry(0.075, 0.075, 0.03, 28), mL, base, [1.3, 0.4, D / 2 + 0.012]); bot.rotation.x = PI / 2; for (const x of [0.65, 0.92]) malha(bloco(THREE, 0.18, 0.08, 0.03, 0.01), mat('#10151F', { roughness: 0.4 }), base, [x, 0.36, D / 2 + 0.01]);
  const tampa = grupo(g, [0, 0.6, 0]); malha(bloco(THREE, W + 0.04, 0.24, D + 0.04, 0.1), mB, tampa, [0, 0.125, 0]); malha(bloco(THREE, W * 0.5, 0.03, D * 0.62, 0.012), mat('#7B4FD6', { roughness: 0.35 }), tampa, [-0.55, 0.255, 0]); malha(bloco(THREE, W + 0.05, 0.035, 0.03, 0.01), mL, tampa, [0, 0.07, D / 2 + 0.022]);
  for (let i = 0; i < 7; i++) malha(bloco(THREE, 0.05, 0.02, 1.5, 0.008), mE, tampa, [0.75 + i * 0.13, 0.25, 0]);
  let placa = null; if (comPlaca) { placa = criarPlaca(k); placa.g.rotation.x = -PI / 2; placa.g.position.y = 0.22; base.add(placa.g); }
  return { g, base, tampa, placa, mL, W, D };
}
export function criarControle(k, cor = '#F7FAFD') {
  const { THREE, mat, malha, grupo } = k, g = grupo(), mB = mat(cor, { roughness: 0.35 }), mE = mat('#2A3550', { roughness: 0.5 });
  malha(bloco(THREE, 0.62, 0.34, 0.14, 0.07, 4), mB, g); for (const s of [-1, 1]) { const c = malha(new THREE.CapsuleGeometry(0.095, 0.2, 8, 18), mB, g, [s * 0.27, -0.17, -0.01]); c.rotation.z = s * 0.28; const j = malha(new THREE.CylinderGeometry(0.055, 0.045, 0.06, 20), mE, g, [s * 0.13, -0.07, 0.095]); j.rotation.x = PI / 2; }
  for (const [x, y, c] of [[0.25, 0.1, '#FFC22E'], [0.25, 0.0, '#22C24A'], [0.2, 0.05, '#2F7BFF'], [0.3, 0.05, '#FF3B5C']]) malha(new THREE.SphereGeometry(0.024, 12, 10), mat(c, { roughness: 0.3 }), g, [x, y, 0.075]); malha(bloco(THREE, 0.13, 0.04, 0.03, 0.01), mE, g, [-0.23, 0.05, 0.075]); malha(bloco(THREE, 0.04, 0.13, 0.034, 0.01), mE, g, [-0.23, 0.05, 0.075]);
  return { g };
}

// ---------- a injeção de plástico: funil, canhão cortado com a rosca, e a forma de duas metades ----------
export function criarInjetora(k) {
  const { THREE, mat, malha, caixa, cil, grupo } = k, g = grupo(), mE = mat('#2A3550', { roughness: 0.6 }), mR = mat('#0FA39B', { roughness: 0.45 }), mM = mat('#AEBBC8', { roughness: 0.3, metalness: 0.35 }), mV = mat('#CFEFFF', { transparent: true, opacity: 0.25, roughness: 0.1, depthWrite: false, side: THREE.DoubleSide });
  const YC = 2.05; caixa(-2.35, 2.35, 0, 0.5, -1.0, 0.7, mE, g); caixa(-2.35, 2.35, 0.5, 0.58, 0.55, 0.72, mat('#3B2A8F', { roughness: 0.5 }), g); for (const x of [-1.95, -0.7]) caixa(x - 0.12, x + 0.12, 0.5, YC - 0.4, -0.3, 0.1, mE, g);
  // o canhão: meia-cana atrás, para a rosca ficar à vista
  const cano = malha(new THREE.CylinderGeometry(0.42, 0.42, 2.1, 48, 1, true, PI / 2, PI), mat('#C4573A', { roughness: 0.5, side: THREE.DoubleSide }), g, [-1.25, YC, 0]); cano.rotation.set(0, 0, PI / 2); cano.rotation.order = 'ZYX';
  const bico = malha(new THREE.CylinderGeometry(0.42, 0.12, 0.28, 40), mR, g, [-0.06, YC, 0]); bico.rotation.z = PI / 2; caixa(-2.42, -2.28, YC - 0.5, YC + 0.5, -0.5, 0.5, mR, g);
  const rosca = grupo(g, [-1.25, YC, 0]); cil(0.13, 2.0, 'x', mM, rosca, [0, 0, 0], 20); const pts = []; for (let i = 0; i <= 160; i++) { const u = i / 160, a = u * 12 * PI; pts.push(new THREE.Vector3(-0.95 + 1.9 * u, 0.25 * Math.cos(a), 0.25 * Math.sin(a))); } malha(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 320, 0.055, 8), mM, rosca);
  const funil = malha(new THREE.CylinderGeometry(0.72, 0.2, 0.95, 40, 1, true), mV, g, [-1.85, 3.12, 0]); funil.renderOrder = 6; malha(new THREE.TorusGeometry(0.72, 0.045, 12, 48), mR, g, [-1.85, 3.6, 0]).rotation.x = PI / 2; cil(0.2, 0.26, 'y', mR, g, [-1.85, 2.54, 0], 28);
  // a forma: a metade fixa (esquerda) e a que abre (direita); por dentro, o vão com o formato da tampa
  const metade = (s, cor) => { const q = grupo(g), m = mat(cor, { roughness: 0.4 }); caixa(s < 0 ? 0.1 : 0, s < 0 ? 0.62 : 0.52, YC - 1.05, YC + 1.05, -0.75, 0.55, m, q); return q; };
  const fixa = metade(-1, '#7B4FD6'), movel = metade(1, '#8E66E8'); const eixo = grupo(movel); for (const y of [-0.7, 0.7]) cil(0.09, 1.2, 'x', mM, eixo, [1.12, YC + y, -0.1], 18);
  return { g, rosca, fixa, movel, YC, funil };
}

// ---------- o braço de robô de duas juntas (aponta para um ponto do lado +z dele) ----------
export function criarBraco(k, cor = '#FF7A2E') {
  const { THREE, mat, malha, grupo } = k, g = grupo(), m = mat(cor, { roughness: 0.4 }), mE = mat('#2A3550', { roughness: 0.5 }), mM = mat('#D3DCE6', { roughness: 0.3, metalness: 0.3 }), A = 1.15, B = 1.05, Y0 = 0.95;
  malha(new THREE.CylinderGeometry(0.36, 0.44, 0.3, 32), mE, g, [0, 0.15, 0]); malha(new THREE.CylinderGeometry(0.24, 0.3, 0.55, 28), m, g, [0, 0.57, 0]);
  const torre = grupo(g, [0, Y0, 0]), b1 = grupo(torre), b2 = grupo(b1, [0, A, 0]), mao = grupo(b2, [0, B, 0]), junta = (p, y, r) => { const c = malha(new THREE.CylinderGeometry(r, r, 0.34, 26), mE, p, [0, y, 0]); c.rotation.z = PI / 2; };
  junta(torre, 0, 0.22); malha(bloco(THREE, 0.24, A - 0.1, 0.26, 0.09), m, b1, [0, A / 2, 0]); junta(b2, 0, 0.17); malha(bloco(THREE, 0.18, B - 0.1, 0.2, 0.07), m, b2, [0, B / 2, 0]);
  malha(new THREE.CylinderGeometry(0.08, 0.1, 0.12, 20), mE, mao); malha(new THREE.CylinderGeometry(0.03, 0.03, 0.2, 12), mM, mao, [0, 0.15, 0]); malha(new THREE.CylinderGeometry(0.075, 0.05, 0.06, 18), mE, mao, [0, 0.26, 0]);
  // z = distância à frente, y = altura da ponta, giro em volta da base; a mão fica apontada para baixo
  const pose = (z, y, giro = 0) => { torre.rotation.y = giro; const yy = y + 0.3 - Y0, d = Math.min(A + B - 0.02, Math.hypot(z, yy)), a = Math.atan2(z, yy), c1 = Math.acos((A * A + d * d - B * B) / (2 * A * d)), c2 = Math.acos((A * A + B * B - d * d) / (2 * A * B)); b1.rotation.x = a - c1; b2.rotation.x = PI - c2; mao.rotation.x = PI - (a - c1) - (PI - c2); };
  return { g, pose };
}

// ---------- a caixa de papelão com o nome ----------
export function criarCaixa(k, w, a, d) {
  const { THREE, mat, malha, caixa, tela, grupo } = k, g = grupo(), m = mat('#D9A066', { roughness: 0.9 }), mI = mat('#B98048', { roughness: 0.95 }), e = 0.04;
  const tx = tela(1024, 512, (c) => { c.fillStyle = '#7B4FD6'; c.fillRect(0, 0, 1024, 512); c.fillStyle = '#29D7E8'; c.fillRect(0, 400, 1024, 26); c.fillStyle = '#FFFFFF'; c.font = '900 150px Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('VIDEOGAME', 512, 230); });
  caixa(-w / 2, w / 2, 0, e, -d / 2, d / 2, mI, g); caixa(-w / 2, w / 2, 0, a, -d / 2 - e, -d / 2, m, g); caixa(-w / 2, w / 2, 0, a, d / 2, d / 2 + e, m, g); for (const s of [-1, 1]) caixa(s > 0 ? w / 2 : -w / 2 - e, s > 0 ? w / 2 + e : -w / 2, 0, a, -d / 2 - e, d / 2 + e, m, g);
  malha(new THREE.PlaneGeometry(w * 0.94, a * 0.86), mat('#FFFFFF', { map: tx, roughness: 0.7 }), g, [0, a / 2, d / 2 + e + 0.012]);
  const abas = [-1, 1].map((s) => { const q = grupo(g, [0, a + 0.02, s * (d / 2 + e)]); malha(new THREE.BoxGeometry(w + 2 * e, 0.03, d / 2 + e - 0.01), m, q, [0, 0, -s * (d / 4 + e / 2)]); return { q, s }; });
  const fecha = (u) => abas.forEach(({ q, s }) => { q.rotation.x = s * lerp(2.35, 0, u); });
  const fita = malha(new THREE.BoxGeometry(w + 2 * e + 0.02, 0.02, 0.2), mat('#FFC22E', { roughness: 0.5 }), g, [0, a + 0.05, 0]); return { g, fecha, fita };
}

// ---------- o joguinho que aparece na tela (desenho próprio) ----------
export function criarJogo(k) {
  const { THREE, basico } = k, cv = document.createElement('canvas'); cv.width = 768; cv.height = 452; const c = cv.getContext('2d'), tx = new THREE.CanvasTexture(cv), m = basico('#FFFFFF', { map: tx });
  const desenha = (t, liga, festa) => {
    if (liga < 0.02) { c.fillStyle = '#0C1220'; c.fillRect(0, 0, 768, 452); tx.needsUpdate = true; return; }
    const g = c.createLinearGradient(0, 0, 0, 452); g.addColorStop(0, '#3AA0FF'); g.addColorStop(1, '#BFEBFF'); c.fillStyle = g; c.fillRect(0, 0, 768, 452); const x0 = t * 190;
    c.fillStyle = '#7ED0A0'; for (let i = -1; i < 5; i++) { c.beginPath(); c.arc(i * 260 - (x0 * 0.35) % 260 + 120, 400, 130, 0, 7); c.fill(); }
    c.fillStyle = '#7A4A22'; c.fillRect(0, 372, 768, 80); c.fillStyle = '#4CC24A'; c.fillRect(0, 360, 768, 24); c.fillStyle = 'rgba(0,0,0,0.12)'; for (let i = -1; i < 14; i++) c.fillRect(i * 64 - x0 % 64, 384, 5, 68);
    for (let i = 0; i < 4; i++) { const x = ((i * 256 - x0) % 1024 + 1024) % 1024 - 100; c.fillStyle = '#FFC22E'; c.beginPath(); c.arc(x, 190, 24, 0, 7); c.fill(); c.fillStyle = '#E59A12'; c.beginPath(); c.arc(x, 190, 13, 0, 7); c.fill(); }
    const pulo = Math.abs(Math.sin(t * 4.65)), y = 360 - 96 - 105 * pulo; c.fillStyle = '#1B66D8'; c.fillRect(300, y + 44, 64, 34); c.fillStyle = '#E6AE7C'; c.fillRect(304, y, 56, 46); c.fillStyle = '#3B2113'; c.fillRect(298, y - 10, 68, 18); c.fillStyle = '#1C2740'; c.fillRect(304, y + 78, 22, 18); c.fillRect(338, y + 78, 22, 18); c.fillStyle = '#111'; c.fillRect(334, y + 16, 7, 11); c.fillRect(348, y + 16, 7, 11);
    if (festa > 0.02) { c.save(); c.translate(384, 130); c.scale(festa, festa); c.fillStyle = '#18B04C'; c.beginPath(); c.arc(0, 0, 92, 0, 7); c.fill(); c.strokeStyle = '#FFFFFF'; c.lineWidth = 24; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(-42, 2); c.lineTo(-10, 36); c.lineTo(44, -32); c.stroke(); c.restore(); }
    tx.needsUpdate = true;
  };
  return { m, desenha };
}
