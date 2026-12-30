// As peças do vídeo "Como os fogos de artifício fazem cores e desenhos": só a construção (sem tempo). Quem anima é o extra.js.
// Nada está em escala. A cápsula é uma maquete cortada ao meio, para mostrar o desenho lá dentro.
import { bloco } from '../como_feita_tv/fabrica.js';
const PI = Math.PI;

// o coração: n pontos espalhados por igual no contorno, com mais ou menos 1 de raio e o centro em 0
export function coracao(n) {
  const f = (a) => [16 * Math.sin(a) ** 3 / 16.5, (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a) + 2.4) / 16.5];
  const M = 720, P = Array.from({ length: M + 1 }, (_, i) => f(i / M * 2 * PI)), L = [0]; for (let i = 1; i <= M; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  const r = []; let j = 0; for (let i = 0; i < n; i++) { const d = (i + 0.0) / n * L[M]; while (L[j + 1] < d) j++; const u = (d - L[j]) / (L[j + 1] - L[j] || 1); r.push([P[j][0] + (P[j + 1][0] - P[j][0]) * u, P[j][1] + (P[j + 1][1] - P[j][1]) * u]); }
  // as bolinhas do entalhe e da ponta ficam afastadas do meio, para uma não encostar na outra
  for (const p of r) if (Math.abs(p[0]) > 0.001 && Math.abs(p[0]) < 0.118) p[0] = 0.118 * Math.sign(p[0]);
  return r;
}
export const NB = 26, R = 1.1, RC = 0.74;

// ---------- a cápsula cortada, com a tampa da frente numa dobradiça ----------
export function criarCapsula(k) {
  const { THREE, mat, basico, malha, tela, grupo } = k, g = grupo();
  const papel = tela(512, 256, (c, w, h) => { c.fillStyle = '#D79A5B'; c.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { c.fillStyle = i % 2 ? 'rgba(120,70,30,0.10)' : 'rgba(255,230,190,0.12)'; c.fillRect((i * 73) % w, (i * 41 + i * i) % h, 14, 2); } c.fillStyle = '#7B3FE0'; c.fillRect(0, h * 0.4, w, h * 0.2); c.fillStyle = '#FFFFFF'; c.fillRect(0, h * 0.385, w, 5); c.fillRect(0, h * 0.6, w, 5); for (let i = 0; i < 16; i++) { c.save(); c.translate((i + 0.5) * w / 16, h * 0.5); c.beginPath(); for (let j = 0; j < 10; j++) { const q = j % 2 ? 6 : 14, a = j * PI / 5 - PI / 2; c.lineTo(q * Math.cos(a), q * Math.sin(a)); } c.fill(); c.restore(); } });
  const mP = mat('#FFFFFF', { map: papel, roughness: 0.8, side: THREE.DoubleSide }), corpo = grupo(g);
  malha(new THREE.SphereGeometry(R, 56, 40, PI, PI), mP, corpo);
  const dobra = grupo(g, [-R, 0, 0]); malha(new THREE.SphereGeometry(R, 56, 40, 0, PI), mP, dobra, [R, 0, 0]);
  malha(new THREE.RingGeometry(R * 0.9, R, 72), mat('#F0C48C', { roughness: 0.8 }), corpo, [0, 0, 0.004]);
  const polvora = tela(512, 512, (c, w, h) => { c.fillStyle = '#2C2850'; c.fillRect(0, 0, w, h); for (let i = 0; i < 3400; i++) { const x = (i * 197.3) % w, y = (i * 91.7 + (i * i * 0.37)) % h; c.fillStyle = ['#3D3870', '#1F1B3B', '#4B4588'][i % 3]; c.beginPath(); c.arc(x, y, 4 + (i % 4), 0, 7); c.fill(); } });
  malha(new THREE.CircleGeometry(R * 0.905, 72), mat('#FFFFFF', { map: polvora, roughness: 1 }), corpo, [0, 0, -0.03]);
  const miolo = malha(new THREE.SphereGeometry(0.2, 32, 20), mat('#8E86C8', { roughness: 0.9, emissive: new THREE.Color('#FF9A2E'), emissiveIntensity: 0 }), corpo, [0, 0.0, 0]); miolo.scale.z = 0.45;
  // o pavio: do lado de fora, embaixo, até a carga do meio. A parte queimada é outro cilindro, que cresce de baixo para cima
  const Y0 = -R - 0.2, Y1 = -0.17, pv = malha(new THREE.CylinderGeometry(0.045, 0.045, 1, 16), mat('#FFFFFF', { roughness: 0.5, emissive: new THREE.Color('#8892B8'), emissiveIntensity: 0.5 }), corpo), qm = malha(new THREE.CylinderGeometry(0.047, 0.047, 1, 16), mat('#6B3A1E', { roughness: 1 }), corpo); pv.position.z = qm.position.z = 0.03;
  const pavio = (u) => { const y = Y0 + (Y1 - Y0) * u; pv.scale.y = Math.max(0.001, Y1 - y); pv.position.y = (Y1 + y) / 2; pv.visible = u < 0.995; qm.scale.y = Math.max(0.001, y - Y0); qm.position.y = (Y0 + y) / 2; qm.visible = u > 0.005; return y; }; pavio(0);
  const H = coracao(NB), bolas = H.map(([x, y]) => malha(new THREE.SphereGeometry(0.078, 22, 16), mat('#FF2E55', { roughness: 0.45, emissive: new THREE.Color('#FF4A66'), emissiveIntensity: 0.28 }), corpo, [x * RC, y * RC, 0.165]));
  return { g, corpo, dobra, bolas, H, miolo, pavio };
}

// ---------- o tubo cortado, com a carga de subida no fundo ----------
export const RT = 0.92, HT = 3.1;
export function criarTubo(k) {
  const { THREE, mat, malha, grupo } = k, g = grupo(), mF = mat('#3E63E6', { roughness: 0.5, side: THREE.DoubleSide }), mD = mat('#8FB0FF', { roughness: 0.5 });
  malha(new THREE.CylinderGeometry(RT, RT, HT, 56, 1, true, PI / 2, PI), mF, g, [0, HT / 2 + 0.1, 0]); for (const s of [-1, 1]) malha(bloco(THREE, 0.1, HT, 0.1, 0.03), mD, g, [s * (RT + 0.02), HT / 2 + 0.1, 0]);
  const b = malha(new THREE.CylinderGeometry(RT + 0.35, RT + 0.45, 0.18, 56), mat('#5B35D5', { roughness: 0.6 }), g, [0, 0.09, 0]); b.name = 'base';
  const mG = mat('#3A3468', { roughness: 1, emissive: new THREE.Color('#FF8A1E'), emissiveIntensity: 0 }), graos = grupo(g); for (let i = 0; i < 70; i++) { const a = i * 2.4, r = 0.78 * Math.sqrt((i % 24 + 0.5) / 24), z = -Math.abs(r * Math.sin(a)); malha(new THREE.SphereGeometry(0.1, 12, 9), mG, graos, [r * Math.cos(a), 0.27 + 0.13 * Math.floor(i / 24), z]); }
  return { g, mG, graos };
}

// ---------- a bancada dos quatro metais ----------
export const METAIS = [
  { nome: 'cobre', simb: 'Cu', rot: 'cobre', cor: '#1E6BFF', metal: '#D9743C', x: -1.86 }, { nome: 'estroncio', simb: 'Sr', rot: 'estrôncio', cor: '#FF2A2A', metal: '#C9CED8', x: -0.88 },
  { nome: 'sodio', simb: 'Na', rot: 'sódio', cor: '#FFC414', metal: '#E6E2D2', x: 0.10 }, { nome: 'bario', simb: 'Ba', rot: 'bário', cor: '#22E04A', metal: '#AEB6C6', x: 1.08 },
];
export function criarBancada(k) {
  const { THREE, mat, malha, tela, grupo } = k, g = grupo(), mM = mat('#5B35D5', { roughness: 0.6 }); malha(bloco(THREE, 4.1, 0.14, 1.1, 0.05), mat('#8E6BFF', { roughness: 0.5 }), g, [-0.39, 1.03, 0]); malha(bloco(THREE, 3.9, 0.96, 0.9, 0.05), mM, g, [-0.39, 0.48, 0]);
  const am = METAIS.map((m) => {
    const tx = tela(256, 200, (c) => { c.fillStyle = '#FFFFFF'; c.beginPath(); c.roundRect(4, 4, 248, 192, 30); c.fill(); c.fillStyle = '#1E2A5A'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '900 104px Arial, sans-serif'; c.fillText(m.simb, 128, 74); c.font = '900 48px Arial, sans-serif'; c.fillText(m.rot, 128, 158); });
    malha(new THREE.PlaneGeometry(0.86, 0.67), new THREE.MeshBasicMaterial({ map: tx, transparent: true, color: '#DDE3FF' }), g, [m.x, 0.52, 0.462]);
    malha(new THREE.CylinderGeometry(0.34, 0.24, 0.14, 40), mat('#2A2F55', { roughness: 0.4, metalness: 0.3 }), g, [m.x, 1.175, 0.1]);
    const mm = mat(m.metal, { roughness: 0.35, metalness: 0.25, emissive: new THREE.Color('#FF5A1E'), emissiveIntensity: 0, flatShading: true }), q = malha(new THREE.DodecahedronGeometry(0.2, 0), mm, g, [m.x, 1.4, 0.1]); q.rotation.set(0.4, 0.6 * m.x, 0.2); return { ...m, mm, q };
  }); return { g, am };
}

// ---------- as faíscas: quadradinhos de luz que sempre olham para a câmera, refeitos a cada quadro ----------
export function criarFaiscas(k, MAX = 9000) {
  const { THREE } = k, ge = new THREE.InstancedBufferGeometry(); ge.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); ge.setIndex([0, 1, 2, 0, 2, 3]);
  const P = new Float32Array(MAX * 3), C = new Float32Array(MAX * 3), S = new Float32Array(MAX * 2), aP = new THREE.InstancedBufferAttribute(P, 3), aC = new THREE.InstancedBufferAttribute(C, 3), aS = new THREE.InstancedBufferAttribute(S, 2); ge.setAttribute('aP', aP); ge.setAttribute('aC', aC); ge.setAttribute('aS', aS); ge.instanceCount = 0;
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, vertexShader: 'attribute vec3 aP; attribute vec3 aC; attribute vec2 aS; varying vec2 vU; varying vec3 vC; varying float vA; void main(){ vU = position.xy; vC = aC; vA = aS.y; vec4 mv = modelViewMatrix * vec4(aP, 1.0); mv.xy += position.xy * aS.x; gl_Position = projectionMatrix * mv; }',
    fragmentShader: 'varying vec2 vU; varying vec3 vC; varying float vA; void main(){ float d = length(vU); if (d > 1.0) discard; float a = pow(1.0 - d, 2.0), n = smoothstep(0.42, 0.0, d); float k = min(1.0, a * 0.9 + n * 0.6) * vA; gl_FragColor = vec4(mix(vC, vec3(1.0), n * 0.5) * k, k * 0.72); }' });
  const me = new THREE.Mesh(ge, m); me.frustumCulled = false; me.renderOrder = 12; let n = 0;
  return { me, zera: () => { n = 0; }, poe: (x, y, z, c, tam, a) => { if (n >= MAX || a <= 0.004 || tam <= 0.001) return; P[3 * n] = x; P[3 * n + 1] = y; P[3 * n + 2] = z; C[3 * n] = c.r; C[3 * n + 1] = c.g; C[3 * n + 2] = c.b; S[2 * n] = tam; S[2 * n + 1] = a; n++; }, fecha: () => { ge.instanceCount = n; aP.needsUpdate = aC.needsUpdate = aS.needsUpdate = true; me.visible = n > 0; } };
}
