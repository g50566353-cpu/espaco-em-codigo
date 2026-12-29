// As peças do vídeo "Como funciona o Bluetooth": só a construção (sem tempo). Quem anima é o extra.js.
// Nada está em escala. As ondas, as pistas e as chaves são desenhos para explicar.
import { bloco } from '../como_feita_tv/fabrica.js';
const PI = Math.PI, clamp = (x) => Math.min(1, Math.max(0, x));

// ---------- o celular gigante, com a tela desenhada quadro a quadro ----------
export function criarCelular(k) {
  const { THREE, mat, basico, malha, grupo } = k, g = grupo(), W = 1.5, H = 2.95;
  malha(bloco(THREE, W, H, 0.18, 0.09, 5), mat('#20283F', { roughness: 0.35 }), g, [0, H / 2, 0]); malha(bloco(THREE, W + 0.05, H + 0.05, 0.1, 0.05, 5), mat('#8E9BB5', { roughness: 0.3, metalness: 0.3 }), g, [0, H / 2, 0]);
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 1040; const c = cv.getContext('2d'), tx = new THREE.CanvasTexture(cv);
  malha(new THREE.PlaneGeometry(W - 0.14, H - 0.16), basico('#FFFFFF', { map: tx }), g, [0, H / 2, 0.106]);
  // modo 0 = tocador de música; modo 1 = a música virando zeros e uns
  const desenha = (t, modo) => {
    const gr = c.createLinearGradient(0, 0, 0, 1040); gr.addColorStop(0, '#5B35D5'); gr.addColorStop(1, '#1B2A7A'); c.fillStyle = gr; c.fillRect(0, 0, 512, 1040);
    c.fillStyle = '#29D7E8'; c.beginPath(); c.roundRect(96, 110, 320, 320, 46); c.fill(); c.fillStyle = '#FFFFFF'; c.font = '900 230px Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('♫', 256, 278);
    for (let i = 0; i < 15; i++) {
      const x = 52 + i * 29.2, h = 40 + 95 * Math.abs(Math.sin(t * 3.1 + i * 0.9) * Math.cos(t * 1.7 + i * 1.7)), vira = clamp(modo * 1.6 - i / 25);
      c.globalAlpha = 1 - vira; c.fillStyle = '#FFFFFF'; c.beginPath(); c.roundRect(x - 9, 620 - h, 18, 2 * h, 9); c.fill();
      if (vira > 0.01) { c.globalAlpha = vira; c.font = '900 46px Arial, sans-serif'; for (let j = 0; j < 6; j++) { const b = (i * 7 + j * 5 + Math.floor(t * 3 + i * 0.37)) % 3 ? 1 : 0; c.fillStyle = b ? '#5CF2FF' : '#FF9AD0'; c.fillText(String(b), x, 500 + j * 50); } }
      c.globalAlpha = 1;
    }
    c.fillStyle = 'rgba(255,255,255,0.3)'; c.beginPath(); c.roundRect(60, 800, 392, 14, 7); c.fill(); c.fillStyle = '#FFFFFF'; c.beginPath(); c.roundRect(60, 800, 40 + (t * 6) % 340, 14, 7); c.fill();
    c.beginPath(); c.arc(256, 910, 58, 0, 7); c.fill(); c.fillStyle = '#3B2A9F'; c.fillRect(234, 884, 15, 52); c.fillRect(263, 884, 15, 52); tx.needsUpdate = true;
  };
  return { g, desenha, W, H };
}

// ---------- o fone, nas medidas da cabeça do mascote ----------
export function criarFone(k, { cor = '#FF3B5C', L = 0.5, H = 0.6 } = {}) {
  const { THREE, mat, malha, grupo } = k, g = grupo(), m = mat(cor, { roughness: 0.35 }), mE = mat('#20283F', { roughness: 0.6 }), mB = mat('#FFFFFF', { roughness: 0.4 });
  const arco = new THREE.CatmullRomCurve3([[-L - 0.05, 0, 0], [-L - 0.04, H * 0.62, 0], [-L * 0.62, H, 0], [0, H + 0.08, 0], [L * 0.62, H, 0], [L + 0.04, H * 0.62, 0], [L + 0.05, 0, 0]].map((p) => new THREE.Vector3(...p)));
  malha(new THREE.TubeGeometry(arco, 60, 0.055, 14), m, g);
  for (const s of [-1, 1]) { const q = grupo(g, [s * (L + 0.05), 0, 0]); const a = malha(new THREE.CylinderGeometry(0.21, 0.21, 0.1, 36), mE, q); a.rotation.z = PI / 2; const b = malha(new THREE.CylinderGeometry(0.17, 0.2, 0.11, 36), m, q, [s * 0.1, 0, 0]); b.rotation.z = -s * PI / 2; const c = malha(new THREE.CylinderGeometry(0.09, 0.09, 0.02, 28), mB, q, [s * 0.165, 0, 0]); c.rotation.z = PI / 2; }
  return { g };
}

// ---------- a onda: um tubo redesenhado a cada quadro. Um = onda apertada (ciano), zero = onda esticada (rosa) ----------
export const BITS = [1, 0, 1, 1, 0, 0, 1, 0], CIC = (b) => (b ? 4 : 1.5);
const SOMA = (() => { const s = [0]; for (let i = 0; i < 16; i++) s.push(s[i] + CIC(BITS[i % 8])); return s; })(), TOT = SOMA[8];
export function criarOnda(k, N = 420, M = 8, corCinza = '#8A93A8') {
  const { THREE, malha } = k, ge = new THREE.BufferGeometry(), P = new Float32Array((N + 1) * M * 3), C = new Float32Array((N + 1) * M * 3), I = [];
  for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) { const a = i * M + j, b = i * M + (j + 1) % M; I.push(a, b, a + M, b, b + M, a + M); }
  ge.setAttribute('position', new THREE.BufferAttribute(P, 3)); ge.setAttribute('color', new THREE.BufferAttribute(C, 3)); ge.setIndex(I);
  const m = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, side: THREE.DoubleSide }), me = malha(ge, m); me.frustumCulled = false;
  const c1 = new THREE.Color('#12D8FF'), c0 = new THREE.Color('#FF4FA3'), cz = new THREE.Color(corCinza), q = new THREE.Color();
  // caminho(s) -> {x,y,z}; amp(s); cinza(s): 0 = cor viva; ini..fim: trecho visível; desl: quantos bits a onda já andou; K: bits à vista
  const poe = ({ caminho, amp, cinza = () => 0, ini = 0, fim = 1, desl = 0, K = 4, r = 0.035 }) => {
    const pt = [];
    for (let i = 0; i <= N; i++) { const s = ini + (fim - ini) * i / N, z = (((s * K - desl) % 8) + 8) % 8, b = Math.floor(z), f = z - b, w = Math.sin(2 * PI * (SOMA[b] + f * CIC(BITS[b]))), p = caminho(s); pt.push([p.x, p.y + amp(s) * w, p.z, BITS[b], cinza(s)]); }
    for (let i = 0; i <= N; i++) {
      const a = pt[Math.max(0, i - 1)], b = pt[Math.min(N, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L; q.copy(pt[i][3] ? c1 : c0).lerp(cz, clamp(pt[i][4]));
      for (let j = 0; j < M; j++) { const an = j / M * 2 * PI, o = (i * M + j) * 3, rr = i === 0 || i === N ? 0.001 : r; P[o] = pt[i][0] + nx * Math.cos(an) * rr; P[o + 1] = pt[i][1] + ny * Math.cos(an) * rr; P[o + 2] = pt[i][2] + Math.sin(an) * rr; C[o] = q.r; C[o + 1] = q.g; C[o + 2] = q.b; }
    }
    ge.attributes.position.needsUpdate = ge.attributes.color.needsUpdate = true;
  };
  return { me, m, poe };
}

// ---------- o roteador e o micro-ondas ----------
export function criarRoteador(k) {
  const { THREE, mat, basico, malha, grupo } = k, g = grupo(), mB = mat('#FFFFFF', { roughness: 0.4 }), mE = mat('#20283F', { roughness: 0.5 });
  malha(new THREE.CylinderGeometry(0.06, 0.08, 2.9, 20), mat('#7B4FD6', { roughness: 0.5 }), g, [0, 1.45, 0]); malha(new THREE.CylinderGeometry(0.36, 0.4, 0.08, 32), mE, g, [0, 0.07, 0]);
  const q = grupo(g, [0, 3.03, 0]); malha(bloco(THREE, 1.0, 0.24, 0.5, 0.08), mB, q); for (let i = 0; i < 4; i++) malha(new THREE.SphereGeometry(0.03, 12, 10), basico('#22E06A'), q, [-0.3 + i * 0.13, 0, 0.255]);
  for (const s of [-1, 1]) { const a = malha(new THREE.CapsuleGeometry(0.04, 0.6, 6, 14), mE, q, [s * 0.42, 0.42, -0.1]); a.rotation.z = -s * 0.16; } return { g };
}
export function criarMicroondas(k) {
  const { THREE, mat, basico, malha, tela, grupo } = k, g = grupo(), mP = mat('#7B4FD6', { roughness: 0.6 });
  malha(bloco(THREE, 1.7, 0.1, 0.9, 0.04), mP, g, [0, 0.78, 0]); for (const x of [-0.72, 0.72]) for (const z of [-0.32, 0.32]) malha(new THREE.CylinderGeometry(0.05, 0.05, 0.7, 14), mP, g, [x, 0.38, z]);
  const q = grupo(g, [0, 1.27, 0]); malha(bloco(THREE, 1.4, 0.84, 0.7, 0.08), mat('#F2F6FA', { roughness: 0.4 }), q); malha(bloco(THREE, 0.92, 0.6, 0.04, 0.05), mat('#20283F', { roughness: 0.3 }), q, [-0.16, 0, 0.36]); malha(new THREE.PlaneGeometry(0.74, 0.42), basico('#FF9A3C'), q, [-0.16, 0, 0.392]);
  malha(new THREE.CylinderGeometry(0.17, 0.17, 0.05, 28), mat('#FF5A3C', { roughness: 0.4 }), q, [-0.16, -0.13, 0.41]).scale.set(1, 1, 0.12); const tx = tela(160, 80, (c) => { c.fillStyle = '#0C1524'; c.fillRect(0, 0, 160, 80); c.fillStyle = '#5CF2A0'; c.font = '900 56px Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('0:30', 80, 44); });
  malha(new THREE.PlaneGeometry(0.24, 0.12), basico('#FFFFFF', { map: tx }), q, [0.5, 0.22, 0.362]); for (let i = 0; i < 6; i++) malha(new THREE.CylinderGeometry(0.035, 0.035, 0.03, 16), mat('#8E9BB5', { roughness: 0.4 }), q, [0.42 + (i % 2) * 0.16, 0.03 - Math.floor(i / 2) * 0.13, 0.36]).rotation.x = PI / 2; return { g };
}

// ---------- as 79 pistas ----------
export const NP = 79, PX = 1.86, PY = 3.36, OCUP = [28, 50];
export function criarPistas(k) {
  const { THREE, mat, basico, malha, grupo } = k, g = grupo(); malha(bloco(THREE, PX + 0.3, PY + 0.3, 0.12, 0.05), mat('#8E9BB5', { roughness: 0.4 }), g, [0, 0, -0.12]); malha(bloco(THREE, PX + 0.16, PY + 0.16, 0.12, 0.04), mat('#121A3A', { roughness: 0.7 }), g, [0, 0, -0.08]);
  const y = (i) => (i - (NP - 1) / 2) * PY / NP, me = new THREE.InstancedMesh(new THREE.BoxGeometry(PX, 0.019, 0.02), basico('#FFFFFF'), NP), M = new THREE.Matrix4(); me.frustumCulled = false; for (let i = 0; i < NP; i++) { me.setMatrixAt(i, M.makeTranslation(0, y(i), 0.0)); me.setColorAt(i, new THREE.Color('#4A64B8')); } g.add(me);
  return { g, me, y };
}

// ---------- a chave e o cadeado ----------
export function criarChave(k) {
  const { THREE, mat, malha, grupo } = k, g = grupo(), m = mat('#FFC21A', { roughness: 0.25, metalness: 0.2, emissive: new THREE.Color('#6A4300'), emissiveIntensity: 0.5 });
  malha(new THREE.TorusGeometry(0.17, 0.062, 14, 40), m, g, [0, 0.36, 0]); malha(bloco(THREE, 0.1, 0.66, 0.09, 0.03), m, g, [0, -0.14, 0]); for (const [y, w] of [[-0.42, 0.2], [-0.28, 0.14]]) malha(bloco(THREE, w, 0.09, 0.09, 0.02), m, g, [w / 2 + 0.04, y, 0]); return { g };
}
export function criarCadeado(k) {
  const { THREE, mat, malha, grupo } = k, g = grupo(), mA = mat('#D3DCE6', { roughness: 0.25, metalness: 0.35 }), arco = grupo(g, [0, 0.3, 0]);
  malha(bloco(THREE, 0.92, 0.76, 0.34, 0.12), mat('#7B4FD6', { roughness: 0.35 }), g, [0, -0.08, 0]); malha(new THREE.TorusGeometry(0.27, 0.065, 14, 40, PI), mA, arco, [0, 0.2, 0]); for (const s of [-1, 1]) malha(new THREE.CylinderGeometry(0.065, 0.065, 0.36, 18), mA, arco, [s * 0.27, 0.03, 0]);
  const f = malha(new THREE.CylinderGeometry(0.1, 0.1, 0.03, 28), mat('#FFC21A', { roughness: 0.3 }), g, [0, 0, 0.18]); f.rotation.x = PI / 2; malha(bloco(THREE, 0.07, 0.24, 0.03, 0.01), mat('#FFC21A', { roughness: 0.3 }), g, [0, -0.15, 0.18]); return { g, arco };
}

// ---------- o boneco de vidro que enche de água ----------
export function criarBoneco(k) {
  const { THREE, malha, grupo } = k, g = grupo();
  const m = new THREE.ShaderMaterial({ transparent: true, uniforms: { uN: { value: 0 }, uT: { value: 0 } }, vertexShader: 'varying vec3 vP; varying vec3 vN; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vP = w.xyz; vN = normalize(normalMatrix * normal); gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: 'uniform float uN, uT; varying vec3 vP; varying vec3 vN; void main(){ float l = uN + 0.03 * sin(vP.x * 9.0 + uT * 5.0); float a = smoothstep(l + 0.012, l - 0.012, vP.y), b = smoothstep(0.05, 0.0, abs(vP.y - l + 0.03)) * step(0.05, uN); float luz = 0.72 + 0.28 * vN.y + 0.2 * vN.z, borda = pow(1.0 - abs(vN.z), 2.0); vec3 vidro = vec3(0.82, 0.93, 1.0), agua = mix(vec3(0.05, 0.42, 0.95), vec3(0.2, 0.72, 1.0), clamp(vP.y / 1.8, 0.0, 1.0)); vec3 c = mix(vidro, agua, a) * luz + b * 0.4 + borda * 0.22; gl_FragColor = vec4(c, mix(0.42 + 0.4 * borda, 0.93, a)); }' });
  const p = (w, h, d, r, x, y) => malha(bloco(THREE, w, h, d, r, 4), m, g, [x, y, 0]); p(0.62, 0.56, 0.5, 0.12, 0, 1.6); p(0.62, 0.64, 0.36, 0.1, 0, 0.97); for (const s of [-1, 1]) { p(0.17, 0.6, 0.22, 0.07, s * 0.42, 0.98); p(0.25, 0.6, 0.28, 0.07, s * 0.16, 0.32); }
  for (const s of [-1, 1]) malha(new THREE.SphereGeometry(0.05, 16, 12), k.basico('#14204A'), g, [s * 0.14, 1.62, 0.25]).scale.set(1, 1.3, 0.4);
  const bolhas = Array.from({ length: 14 }, () => malha(new THREE.SphereGeometry(0.03, 12, 10), new THREE.MeshBasicMaterial({ color: '#FFFFFF' }), g)); return { g, m, bolhas };
}

// ---------- o rei Haroldo Dente Azul: um busto de pedra colorida, com coroa e um dente azul ----------
export function criarRei(k) {
  const { THREE, mat, malha, grupo } = k, g = grupo(), mP = mat('#F0B184', { roughness: 0.6 }), mB = mat('#B4501E', { roughness: 0.8 }), mO = mat('#FFC21A', { roughness: 0.25, metalness: 0.2, emissive: new THREE.Color('#6A4300'), emissiveIntensity: 0.45 }), mE = mat('#14182A', { roughness: 0.3 }), mW = mat('#FFFFFF', { roughness: 0.3 });
  malha(bloco(THREE, 1.7, 0.2, 1.2, 0.06), mat('#3B4777', { roughness: 0.8 }), g, [0, 0.13, 0]); malha(bloco(THREE, 1.4, 1.3, 0.95, 0.06), mat('#4C5A8C', { roughness: 0.85 }), g, [0, 0.87, 0]); malha(bloco(THREE, 1.7, 0.18, 1.2, 0.06), mat('#3B4777', { roughness: 0.8 }), g, [0, 1.6, 0]);
  malha(bloco(THREE, 1.75, 0.55, 0.85, 0.2, 4), mat('#A51E38', { roughness: 0.7 }), g, [0, 1.96, 0]); malha(bloco(THREE, 1.2, 0.2, 0.96, 0.09, 4), mW, g, [0, 2.2, 0]);
  const c = grupo(g, [0, 2.3, 0]); malha(bloco(THREE, 1.12, 1.16, 0.96, 0.2, 5), mP, c, [0, 0.58, 0]); malha(bloco(THREE, 1.2, 0.56, 0.72, 0.16, 4), mB, c, [0, 0.98, -0.2]);
  malha(bloco(THREE, 1.18, 0.5, 0.3, 0.13, 4), mB, c, [0, 0.12, 0.42]); malha(bloco(THREE, 0.76, 0.34, 0.26, 0.12, 4), mB, c, [0, -0.13, 0.44]); for (const s of [-1, 1]) { malha(bloco(THREE, 0.18, 0.62, 0.3, 0.08), mB, c, [s * 0.52, 0.42, 0.3]); const b = malha(new THREE.CapsuleGeometry(0.075, 0.26, 6, 14), mB, c, [s * 0.17, 0.5, 0.53]); b.rotation.z = PI / 2 + s * 0.28; }
  const olhos = [-1, 1].map((s) => { const o = grupo(c, [s * 0.24, 0.79, 0.48]); const a = malha(new THREE.SphereGeometry(0.1, 24, 18), mE, o); a.scale.set(0.9, 1.25, 0.35); malha(new THREE.SphereGeometry(0.032, 12, 10), mW, o, [0.03, 0.05, 0.035]); const s2 = malha(new THREE.CapsuleGeometry(0.032, 0.2, 6, 12), mB, c, [s * 0.25, 1.0, 0.5]); s2.rotation.z = PI / 2 + s * 0.12; return o; }); malha(new THREE.SphereGeometry(0.095, 20, 14), mat('#E0966A', { roughness: 0.6 }), c, [0, 0.64, 0.52]);
  // a boca aberta, com os dentes; um deles é azul
  malha(bloco(THREE, 0.62, 0.24, 0.06, 0.08), mat('#5A1420', { roughness: 0.6 }), c, [0, 0.29, 0.575]); let dente; for (let i = 0; i < 5; i++) { const azul = i === 3, d = malha(bloco(THREE, 0.1, 0.13, 0.05, 0.025), azul ? mat('#1E7BFF', { roughness: 0.2, emissive: new THREE.Color('#1450FF'), emissiveIntensity: 0.6 }) : mW, c, [-0.21 + i * 0.105, 0.325, 0.62]); if (azul) dente = d; }
  const co = grupo(c, [0, 1.2, 0]); malha(new THREE.CylinderGeometry(0.6, 0.56, 0.22, 48, 1, true), mat('#FFC21A', { roughness: 0.25, side: THREE.DoubleSide, emissive: new THREE.Color('#6A4300'), emissiveIntensity: 0.45 }), co, [0, 0.11, 0]).scale.z = 0.86;
  for (let i = 0; i < 9; i++) { const a = i / 9 * 2 * PI + PI / 2, x = 0.58 * Math.cos(a), z = 0.5 * Math.sin(a); malha(new THREE.ConeGeometry(0.13, 0.32, 4), mO, co, [x, 0.36, z]).rotation.y = -a; malha(new THREE.SphereGeometry(0.055, 14, 10), mat(i % 2 ? '#FF3B5C' : '#29D7E8', { roughness: 0.2 }), co, [x, 0.55, z]); }
  return { g, c, dente, olhos };
}

// ---------- os dois reinos: ilhas com bandeira ----------
export function criarReino(k, tipo) {
  const { THREE, mat, basico, malha, tela, grupo } = k, g = grupo(), s = tipo === 'dk' ? 1 : -1; const f = new THREE.Shape(); f.moveTo(-0.78, 0.1); f.quadraticCurveTo(-0.86, 0.52, -0.3, 0.52); f.lineTo(0.76, 0.52); f.lineTo(0.76, -0.52); f.lineTo(-0.36, -0.52); f.quadraticCurveTo(-0.9, -0.46, -0.78, 0.1);
  const q = grupo(g); q.scale.x = s; const a = new THREE.ExtrudeGeometry(f, { depth: 0.26, bevelEnabled: false, curveSegments: 24 }), b = malha(a, mat('#8A5A34', { roughness: 0.9, side: THREE.DoubleSide }), q); b.rotation.x = -PI / 2; b.position.y = -0.27; const v = malha(new THREE.ExtrudeGeometry(f, { depth: 0.1, bevelEnabled: false, curveSegments: 24 }), mat('#3FB24A', { roughness: 0.9, side: THREE.DoubleSide }), q); v.rotation.x = -PI / 2;
  const tx = tela(440, 320, (c) => { c.fillStyle = tipo === 'dk' ? '#D4122E' : '#C8102E'; c.fillRect(0, 0, 440, 320); c.fillStyle = '#FFFFFF'; const l = tipo === 'dk' ? 46 : 80; c.fillRect(150 - l / 2, 0, l, 320); c.fillRect(0, 160 - l / 2, 440, l); if (tipo !== 'dk') { c.fillStyle = '#00205B'; c.fillRect(130, 0, 40, 320); c.fillRect(0, 140, 440, 40); } });
  malha(new THREE.CylinderGeometry(0.035, 0.035, 1.25, 14), mat('#E8EDF4', { roughness: 0.4 }), g, [tipo === 'dk' ? -0.38 : 0.02, 0.7, 0]); malha(new THREE.PlaneGeometry(0.74, 0.54), basico('#FFFFFF', { map: tx, side: THREE.DoubleSide }), g, [(tipo === 'dk' ? -0.38 : 0.02) + 0.4, 1.02, 0.02]);
  if (tipo === 'dk') { malha(bloco(THREE, 0.26, 0.2, 0.24, 0.03), mat('#F4F8FB', { roughness: 0.6 }), g, [0.3, 0.2, 0.2]); malha(new THREE.ConeGeometry(0.24, 0.18, 4), mat('#FF7A2E', { roughness: 0.6 }), g, [0.3, 0.39, 0.2]).rotation.y = PI / 4; }
  else for (const [x, h, z] of [[-0.4, 0.5, -0.15], [-0.18, 0.34, 0.25]]) { malha(new THREE.ConeGeometry(0.24, h, 5), mat('#77849A', { roughness: 0.9, flatShading: true }), g, [x, 0.1 + h / 2, z]); malha(new THREE.ConeGeometry(0.092, h * 0.37, 5), mat('#FFFFFF', { roughness: 0.8, flatShading: true }), g, [x, 0.1 + h * 0.835, z]); }
  return { g };
}
