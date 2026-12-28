// "E se você fosse imortal?": o mascote fica igual enquanto tudo em volta dele vai embora, com o elenco da Vila Coral.
// O plano.json só tem a câmera, os sons e os nomes (eventos falsos) que a conferência cobra.
//
// Cinco cenários em metros, longe um do outro no eixo x (X), com a câmera do lado +z. Só um cenário aparece por vez, e a troca
// é sempre num corte seco (cam_de no plano). Tudo é função de t (os quadros saem em qualquer ordem).
import { kit } from '../como_carro/fabrica.js';
import { RoundedBoxGeometry } from '/motor3d/node_modules/three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { CURVAS } from '../../camera.js';
import { criarMascote } from '../mascote.js';
import { carregarVila } from '../vila_coral_3d/vila.js';
import { PALAVRAS } from './palavras_tempo.js';
import * as THREE_ from 'three';

// a caixa das pessoas do pacote sai menor do que elas são, então a escala vem da altura do modelo (6,5 unidades)
const GENTE = (a) => ({ escala: a / 6.5 }), va = (n, o) => carregarVila(THREE_, n, o);
const [MEL, SOLA, DORA, YARA, JADE, GUI, BANCO, ARVORE, FLOR, NUVEM, VASO, VASO2, BARCO, COQUEIRO, CASA] = await Promise.all([
  va('029-mel-crianca', GENTE(1.6)), va('019-sol-turista', GENTE(1.6)), va('023-dora-aposentada', GENTE(1.6)), va('031-yara-artista', GENTE(1.6)), va('025-jade-corredora', GENTE(1.65)), va('030-gui-crianca', GENTE(1.6)),
  va('169-banco-de-praca', { comprimento: 2.1 }), va('059-arvore-frondosa', { altura: 5.2 }), va('070-margarida', { altura: 0.5 }), va('076-nuvem', { comprimento: 5 }),
  va('109-vaso-de-planta', { altura: 0.8 }), va('109-vaso-de-planta', { altura: 0.8 }), va('093-barco-de-pesca', { comprimento: 3.2 }), va('061-coqueiro', { altura: 5.4 }), va('034-casa-brasileira', { comprimento: 6 }),
]);
export const X = { FESTA: 0, VASO: 16, BANCO: 32, FATIA: 48, MEDUSA: 100, MAPA: 150, PRAIA: 200, ESPACO: 300 };

export function montar({ THREE, scene, camera, tempo, registrar }) {
  const PI = Math.PI;
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), entre = (t, a, b) => clamp((t - a) / (b - a)), CS = CURVAS.suave, ease = (t, a, b) => CS(entre(t, a, b)), lerp = (a, b, e) => a + (b - a) * e;
  const pop = (x) => { x = clamp(x); const c = 1.7; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
  const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }, V = (x, y, z) => new THREE.Vector3(x, y, z), COR = (c) => new THREE.Color(c);
  const memo = {}, T = (n) => (memo[n] ??= tempo(n, 'extra'));
  const kt = kit(THREE), { mat, basico, malha, tela, radial, grupo } = kt, bloco = (w, h, d, r) => new RoundedBoxGeometry(w, h, d, 4, r);
  const REG = (n, x, y, z, r) => registrar(n, V(x, y, z), r, true);
  const rep = (tx, a, b = a) => { tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.repeat.set(a, b); return tx; };

  // ---------- luz e céu ----------
  const estrelasKit = scene.children.filter((o) => o.isPoints); scene.children.filter((o) => o.isAmbientLight).forEach((o) => { o.intensity = 0.25; });
  const cor = COR('#BFE6FF'); scene.background = cor; scene.fog = new THREE.Fog(cor, 16, 70);
  const hemi = new THREE.HemisphereLight(0xE6F6FF, 0xB9D59A, 0.9), sol = new THREE.DirectionalLight(0xFFF3D6, 1.35), frente = new THREE.DirectionalLight(0xFFFFFF, 0.45); sol.position.set(-12, 30, 18); frente.position.set(8, 6, 30); scene.add(hemi, sol, frente);
  const amb = tela(256, 128, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#E6F6FF'); gr.addColorStop(1, '#93B07C'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }); amb.mapping = THREE.EquirectangularReflectionMapping; scene.environment = amb;
  const ceuTx = (stops) => tela(16, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); stops.forEach(([o, c]) => gr.addColorStop(o, c)); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  const CEUS = { parque: ceuTx([[0, '#1E8BF0'], [0.38, '#58B8FF'], [0.5, '#CDEEFF'], [1, '#CDEEFF']]), mar: ceuTx([[0, '#1FA6E0'], [0.45, '#1483C8'], [0.55, '#0E62A8'], [1, '#0E62A8']]), mapa: ceuTx([[0, '#1E8BF0'], [0.5, '#A8E2FF'], [1, '#A8E2FF']]), praia: ceuTx([[0, '#1E8BF0'], [0.4, '#6CC6FF'], [0.5, '#D8F4FF'], [1, '#D8F4FF']]), quente: ceuTx([[0, '#E8401E'], [0.4, '#FF8A2E'], [0.5, '#FFD27A'], [1, '#FFD27A']]), espaco: ceuTx([[0, '#070B22'], [0.5, '#0B1030'], [1, '#070B22']]) };
  const domo = (op) => { const m = malha(new THREE.SphereGeometry(230, 32, 32), basico('#FFFFFF', { side: THREE.BackSide, fog: false, depthWrite: false, map: CEUS.parque, ...op }), scene); return m; };
  const ceu = domo({}), ceu2 = domo({ transparent: true, map: CEUS.quente }); ceu.renderOrder = -10; ceu2.renderOrder = -9;

  // ---------- cenários ----------
  const C = Object.fromEntries(['parque', 'mar', 'mapa', 'praia', 'espaco'].map((n) => [n, grupo(scene)]));
  const texPonto = radial([[0, 'rgba(255,255,255,1)'], [0.35, 'rgba(255,255,255,0.85)'], [0.6, 'rgba(255,255,255,0.25)'], [1, 'rgba(255,255,255,0)']]);
  const sprite = (tex, c, op = {}) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color: COR(c), transparent: true, depthWrite: false, fog: false, ...op })); s.visible = false; scene.add(s); return s; };
  const placas = {}, placa = (texto, x, y, z, k, alt = 0.5) => { let s = placas[texto]; if (!s) { const w = 150 + texto.length * 66; s = placas[texto] = sprite(tela(w, 170, (g) => { g.fillStyle = '#17205E'; g.beginPath(); g.roundRect(8, 8, w - 16, 154, 60); g.fill(); g.lineWidth = 10; g.strokeStyle = '#FFC22E'; g.stroke(); g.font = '900 108px Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#FFFFFF'; g.fillText(texto, w / 2, 92); }), '#FFFFFF', { depthTest: false }); s.renderOrder = 20; s.userData.asp = w / 170; } s.visible = k > 0.02; s.position.set(x, y, z); s.scale.set(alt * k * s.userData.asp, alt * k, 1); };
  const poe = (v, pai, x, y, z, ry = 0) => { v.g.position.set(x, y, z); v.g.rotation.y = ry; pai.add(v.g); return v; };
  const copia = (v, pai, x, y, z, k = 1, ry = 0) => { const g = v.g.clone(true); g.position.set(x, y, z); g.rotation.y = ry; g.scale.multiplyScalar(k); pai.add(g); return g; };
  const sombra = (pai, x, z, a, b, y = 0.015) => { const s = malha(new THREE.CircleGeometry(1, 40), basico('#1F4A1C', { transparent: true, opacity: 0.28, depthWrite: false }), pai, [x, y, z]); s.rotation.x = -PI / 2; s.scale.set(a, b, 1); return s; };

  // ---------- PARQUE: grama, árvores, flores e nuvens, atrás das estações ----------
  const texGrama = rep(tela(256, 256, (g, w, h) => { g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, w, h); for (let i = 0; i < 420; i++) { g.strokeStyle = i % 2 ? 'rgba(20,110,20,0.20)' : 'rgba(255,255,160,0.35)'; g.lineWidth = 2.5; const x = hash(i) * w, y = hash(i * 3) * h; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 5 * (hash(i * 5) - 0.5), y - 11); g.stroke(); } }), 90, 60);
  const grama = malha(new THREE.PlaneGeometry(220, 150), mat('#6BD04B', { map: texGrama, roughness: 0.95 }), C.parque, [24, 0, -30]); grama.rotation.x = -PI / 2;
  const mMorro = ['#58BE4A', '#4FB0A0', '#7ACD55'].map((c) => mat(c, { roughness: 1 })); for (let i = 0; i < 16; i++) { const m = malha(new THREE.SphereGeometry(1, 32, 16), mMorro[i % 3], C.parque, [-22 + i * 6.3, -0.8, -34 - 8 * hash(i)]); m.scale.set(8 + 3 * hash(i * 3), 4.5 + 3.5 * hash(i * 5), 5); }
  const emTudo = (f) => { for (const x of [X.FESTA, X.VASO, X.BANCO, X.FATIA]) f(x); };
  let nA = 0; emTudo((x) => { for (const [dx, z, k] of [[-5.4, -9, 1.05], [5.6, -10, 1.15], [-2.4, -14, 1.2], [2.8, -15, 1.1]]) { copia(ARVORE, C.parque, x + dx, 0, z, k, nA++); sombra(C.parque, x + dx, z + 0.2, 1.6, 0.9); } for (let i = 0; i < 9; i++) copia(FLOR, C.parque, x + (i % 2 ? 1 : -1) * (2.3 + 2.4 * hash(i * 3 + x)), 0, -4.6 - 2.4 * hash(i * 7 + x), 0.7 + 0.5 * hash(i), i); });
  const nuvens = []; for (let i = 0; i < 14; i++) nuvens.push(copia(NUVEM, C.parque, -14 + i * 6, 10 + 4.5 * hash(i * 3), -24 - 6 * hash(i * 5), 0.9 + 0.7 * hash(i * 7)));

  // ---------- FESTA: bolo de três andares com mil velas de verdade, bandeirinhas e balões ----------
  const festa = grupo(C.parque, [X.FESTA, 0, -2.0]), mMassa = ['#FF8FB8', '#FFE08A', '#8FD8FF'].map((c) => mat(c, { roughness: 0.55 })), mGlace = mat('#FFFFFF', { roughness: 0.4 });
  const AND = [[2.15, 0.25, 0.95], [1.5, 1.2, 0.9], [0.86, 2.1, 0.85]]; malha(new THREE.CylinderGeometry(2.5, 2.6, 0.24, 72), mat('#7A4BE0', { roughness: 0.4 }), festa, [0, 0.12, 0]);
  AND.forEach(([r, y, h], i) => { malha(new THREE.CylinderGeometry(r, r, h, 72), mMassa[i], festa, [0, y + h / 2, 0]); malha(new THREE.CylinderGeometry(r + 0.05, r + 0.05, 0.14, 72), mGlace, festa, [0, y + h - 0.05, 0]); const n = Math.round(r * 13); for (let k = 0; k < n; k++) { const a = k / n * 2 * PI, L = 0.12 + 0.2 * hash(k + i * 50); malha(new THREE.CapsuleGeometry(0.075, L, 4, 10), mGlace, festa, [(r + 0.0) * Math.cos(a), y + h - 0.12 - L / 2, (r + 0.0) * Math.sin(a)]); } });
  const VELAS = []; { const aneis = []; for (const [r0, r1, y] of [[1.62, 2.1, 1.225], [0.98, 1.45, 2.125], [0.08, 0.8, 2.975]]) for (let r = r1; r > r0 - 0.001; r -= 0.094) aneis.push([r, y]); const soma = aneis.reduce((s, [r]) => s + r, 0); let resto = 1000; aneis.forEach(([r, y], j) => { const n = j === aneis.length - 1 ? resto : Math.round(1000 * r / soma); resto -= n; for (let k = 0; k < n; k++) { const a = (k + 0.5 * (j % 2)) / n * 2 * PI; VELAS.push([r * Math.cos(a), y, r * Math.sin(a), hash(VELAS.length)]); } }); }
  const o3 = new THREE.Object3D(), velas = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.017, 0.017, 0.26, 8), mat('#FFFFFF', { roughness: 0.5 }), VELAS.length), chamas = new THREE.InstancedMesh(new THREE.SphereGeometry(0.03, 8, 8), basico('#FFB52E', { fog: false }), VELAS.length); festa.add(velas, chamas);
  const CV = ['#FF5A7A', '#3FA8FF', '#FFFFFF', '#38C96B', '#FF9A2E'].map(COR); VELAS.forEach(([x, y, z, h], k) => { o3.position.set(x, y + 0.13, z); o3.scale.set(1, 1, 1); o3.updateMatrix(); velas.setMatrixAt(k, o3.matrix); velas.setColorAt(k, CV[Math.floor(h * 5)]); });
  malha(bloco(1.9, 0.78, 0.09, 0.04), [0, 0, 0, 0, 0, 0].map((_, i) => i === 4 ? basico('#FFFFFF', { map: tela(512, 210, (g, w, h) => { g.fillStyle = '#E8207A'; g.fillRect(0, 0, w, h); g.fillStyle = '#FFE14A'; g.font = '900 190px Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('1000', w / 2, h / 2 + 10); }) }) : mat('#E8207A')), festa, [0, 3.98, 0]);
  for (const q of [-0.6, 0.6]) malha(new THREE.CylinderGeometry(0.025, 0.025, 0.66, 10), mGlace, festa, [q, 3.28, 0]);
  const CB = ['#FF4F6E', '#FFC22E', '#38B6FF', '#5BD35A', '#A56BFF']; for (const [q, z] of [[-1, -1.8], [1, -2.2]]) malha(new THREE.CylinderGeometry(0.06, 0.06, 6.2, 14), mGlace, C.parque, [X.FESTA + q * 4.2, 3.1, -5]);
  for (let i = 0; i < 17; i++) { const u = i / 16, x = lerp(-4.1, 4.1, u), y = 6.0 - 1.1 * Math.sin(PI * u), f = malha(new THREE.ConeGeometry(0.24, 0.46, 3, 1), mat(CB[i % 5], { roughness: 0.6 }), C.parque, [X.FESTA + x, y - 0.26, -5]); f.rotation.set(PI, 0, 0); f.scale.z = 0.12; if (i < 16) { const x2 = lerp(-4.1, 4.1, (i + 1) / 16), y2 = 6.0 - 1.1 * Math.sin(PI * (i + 1) / 16), c = malha(new THREE.CylinderGeometry(0.014, 0.014, Math.hypot(x2 - x, y2 - y), 6), mGlace, C.parque, [X.FESTA + (x + x2) / 2, (y + y2) / 2, -5]); c.rotation.z = Math.atan2(y2 - y, x2 - x) - PI / 2; } }
  const baloes = Array.from({ length: 8 }, (_, i) => { const g = grupo(C.parque, [X.FESTA + (i % 2 ? 1 : -1) * (3.0 + 0.42 * (i >> 1) * 0.6), 0, -3.6 - 0.55 * (i >> 1)]); const b = malha(new THREE.SphereGeometry(0.34, 24, 18), mat(CB[i % 5], { roughness: 0.25 }), g, [0, 0, 0]); b.scale.y = 1.2; malha(new THREE.CylinderGeometry(0.008, 0.008, 2.2, 6), mGlace, g, [0, -1.5, 0]); g.userData.y = 3.1 + 0.7 * (i % 3); g.userData.corpo = 'balao' + i; return g; });
  sombra(C.parque, X.FESTA, -1.9, 3.0, 2.9, 0.012);

  // ---------- MEDUSA: a Turritopsis, a mão que mostra o tamanho e o pólipo ----------
  const fundoMar = malha(new THREE.PlaneGeometry(90, 60), mat('#F2D79A', { roughness: 0.95, map: rep(tela(256, 256, (g, w, h) => { g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 32) { g.strokeStyle = 'rgba(150,100,30,0.18)'; g.lineWidth = 9; g.beginPath(); for (let x = -8; x <= w + 8; x += 8) g.lineTo(x, y + 16 + 5 * Math.sin((x / w) * 4 * PI)); g.stroke(); } }), 40, 26) }), C.mar, [X.MEDUSA, 0, -16]); fundoMar.rotation.x = -PI / 2;
  const mCoral = ['#FF6F8E', '#FF9A3D', '#C46BFF', '#FFD23E', '#4FE0C0'].map((c) => mat(c, { roughness: 0.6, emissive: COR(c), emissiveIntensity: 0.16 }));
  for (let i = 0; i < 16; i++) { const g = grupo(C.mar, [X.MEDUSA - 8 + i * 1.08, 0, -5.4 - 3.6 * hash(i * 3)]), s = 0.7 + 0.8 * hash(i * 5); for (let k = -2; k <= 2; k++) { const L = s * (1.4 - 0.16 * Math.abs(k)), q = grupo(g, [0.13 * k * s, 0, 0]); q.rotation.z = -k * 0.24; malha(new THREE.CapsuleGeometry(0.075 * s, L, 4, 10), mCoral[i % 5], q, [0, L / 2, 0]); } g.userData.corpo = 'coral' + i; }
  const bolhas = Array.from({ length: 18 }, (_, i) => malha(new THREE.SphereGeometry(0.05 + 0.06 * hash(i * 9), 14, 10), new THREE.MeshPhysicalMaterial({ color: '#FFFFFF', transparent: true, opacity: 0.4, roughness: 0.05, clearcoat: 1, depthWrite: false }), C.mar));
  const fazMedusa = () => {
    const g = grupo(C.mar), sino = grupo(g), perfil = []; for (let i = 0; i <= 18; i++) { const a = i / 18 * PI * 0.56; perfil.push(new THREE.Vector2(0.5 * Math.sin(a) * (1 - 0.06 * i / 18) + 0.0001, 0.62 * Math.cos(a))); }
    malha(new THREE.SphereGeometry(0.17, 20, 16), mat('#FF2E3E', { roughness: 0.35, emissive: COR('#C00018'), emissiveIntensity: 0.4 }), sino, [0, 0.27, 0]).scale.set(1, 1.35, 1);
    for (let k = 0; k < 4; k++) { const a = k * PI / 2 + PI / 4, c = malha(new THREE.CapsuleGeometry(0.018, 0.34, 4, 8), mat('#FFD0DC'), sino, [0.24 * Math.cos(a), 0.38, 0.24 * Math.sin(a)]); c.rotation.set(-0.9 * Math.sin(a), 0, 0.9 * Math.cos(a)); }
    const b = malha(new THREE.LatheGeometry(perfil, 48), new THREE.MeshPhysicalMaterial({ color: '#C9F2FF', transparent: true, opacity: 0.42, roughness: 0.08, clearcoat: 1, side: THREE.DoubleSide, depthWrite: false, emissive: COR('#5CC8FF'), emissiveIntensity: 0.25 }), sino); b.renderOrder = 5;
    const aro = malha(new THREE.TorusGeometry(0.47, 0.022, 10, 56), mat('#FFFFFF', { emissive: COR('#A8E8FF'), emissiveIntensity: 0.4 }), sino, [0, -0.11, 0]); aro.rotation.x = PI / 2;
    const mT = mat('#FFE3EC', { emissive: COR('#FF9AB8'), emissiveIntensity: 0.25 }), tent = Array.from({ length: 22 }, (_, i) => { const L = 0.62 + 0.34 * hash(i * 7), ge = new THREE.CylinderGeometry(0.014, 0.007, L, 7, 9); ge.translate(0, -L / 2, 0); const m = malha(ge, mT, sino, [0, -0.11, 0]); m.userData = { base: ge.attributes.position.array.slice(), L, a: i / 22 * 2 * PI }; return m; });
    g.traverse((o) => { o.userData.encaixe = true; });
    return { g, pulsa(t, curto = 0) { const p = Math.sin(t * 4.2), k = 1 + 0.07 * p; sino.scale.set(k, 1 - 0.06 * p, k); for (const m of tent) { const { base, L, a } = m.userData, q = m.geometry.attributes.position; m.position.x = 0.46 * Math.cos(a); m.position.z = 0.46 * Math.sin(a); m.scale.y = 1 - 0.85 * curto; for (let j = 0; j < q.count; j++) { const u = -base[j * 3 + 1] / L, d = 0.13 * u * Math.sin(t * 4.2 - u * 3 + a) + 0.1 * u; q.setX(j, base[j * 3] + d * Math.cos(a)); q.setZ(j, base[j * 3 + 2] + d * Math.sin(a)); } q.needsUpdate = true; } } };
  };
  const MED = fazMedusa(), MED2 = fazMedusa();
  // a mão de quem mostra: manga azul, punho fechado e o indicador esticado, com a unha virada para a câmera
  const mao3 = grupo(C.mar), mPele = mat('#F2B48C', { roughness: 0.6 }), mUnha = mat('#FFA9A6', { roughness: 0.2 });
  { const p = (w, h, d, x, y, z, r, m = mPele) => malha(bloco(w, h, d, r), m, mao3, [x, y, z]); p(2.2, 1.7, 1.25, 2.1, -0.35, 0, 0.42); p(1.6, 1.95, 1.5, 3.9, -0.35, 0, 0.3, mat('#2E8BFF', { roughness: 0.7 })); p(2.6, 0.66, 0.68, 0.35, 0.12, 0, 0.32); for (let k = 0; k < 2; k++) p(0.95, 0.52, 0.62, 1.05, -0.5 - 0.5 * k, 0.12, 0.25); const po = p(1.35, 0.5, 0.5, 1.45, 0.05, 0.62, 0.24); po.rotation.z = 0.25; p(0.62, 0.43, 0.12, -0.5, 0.14, 0.32, 0.055, mUnha); mao3.userData.corpo = 'mao'; mao3.scale.setScalar(2.3); }
  const polipo = grupo(C.mar, [X.MEDUSA, 0, 0]), mPol = mat('#FFB6C8', { roughness: 0.4, emissive: COR('#FF6F98'), emissiveIntensity: 0.2 }); malha(new THREE.DodecahedronGeometry(0.5, 1), mat('#8FA3B8', { roughness: 0.9 }), polipo, [0, 0.06, 0]).scale.set(1.5, 0.55, 1);
  const talo = grupo(polipo, [0, 0.28, 0]); malha(new THREE.CylinderGeometry(0.05, 0.075, 0.75, 16), mPol, talo, [0, 0.36, 0]); malha(new THREE.SphereGeometry(0.19, 24, 18), mPol, talo, [0, 0.86, 0]).scale.set(1, 1.35, 1); const dedos = Array.from({ length: 14 }, (_, k) => { const q = grupo(talo, [0, 0.9 + 0.09 * (k % 2), 0]); q.rotation.y = k / 14 * 2 * PI; const r = grupo(q, [0.13, 0, 0]); malha(new THREE.CapsuleGeometry(0.022, 0.3, 4, 8), mat('#FFF0F4'), r, [0, 0.17, 0]); return r; }); polipo.userData.corpo = 'polipo';
  const estrelinhas = Array.from({ length: 8 }, () => sprite(texPonto, '#FFE14A'));

  // ---------- VASO: a calçada, a casa e os cacos ----------
  poe(CASA, C.parque, X.VASO, 0, -5.8); malha(bloco(9, 0.12, 2.6, 0.05), mat('#DADDE6', { roughness: 0.9 }), C.parque, [X.VASO, 0.0, 0]); const YC = 0.06;
  C.parque.add(VASO.g, VASO2.g); const mCaco = mat('#D9643A', { roughness: 0.7 }), mTerra = mat('#5A3820', { roughness: 1 }), geoCaco = new THREE.TetrahedronGeometry(0.13, 0);
  const cacos = [0, 1].map((j) => Array.from({ length: 16 }, (_, k) => malha(geoCaco, k % 4 === 3 ? mTerra : k % 5 === 4 ? mat('#3FAE4A') : mCaco, C.parque)));
  const aura = malha(new THREE.SphereGeometry(1.12, 48, 32), new THREE.MeshPhysicalMaterial({ color: '#FFD84A', transparent: true, opacity: 0.13, roughness: 0.05, clearcoat: 1, depthWrite: false, emissive: COR('#FFB400'), emissiveIntensity: 0.35 }), C.parque); aura.renderOrder = 5; aura.userData.encaixe = true; const auraAro = malha(new THREE.TorusGeometry(1.14, 0.028, 10, 72), basico('#FFF0A0'), C.parque); auraAro.userData.encaixe = true;

  // ---------- BANCO ----------
  poe(BANCO, C.parque, X.BANCO + 0.55, 0, -1.7); sombra(C.parque, X.BANCO + 0.55, -1.6, 1.3, 0.6); copia(ARVORE, C.parque, X.BANCO + 3.1, 0, -4.6, 1.05, 2);
  for (const v of [MEL, SOLA, DORA, YARA, JADE, GUI]) C.parque.add(v.g);
  const folhas = Array.from({ length: 14 }, (_, i) => { const f = malha(new THREE.CircleGeometry(0.09, 5), mat(i % 2 ? '#FF9A2E' : '#FFD23E', { side: THREE.DoubleSide }), C.parque); f.scale.y = 0.55; return f; });

  // ---------- FATIA: o bolo da vida de dez anos (dez fatias) e o de mil anos (um farelo) ----------
  const XF = X.FATIA, XK = X.FATIA + 6.2, mesa = (x) => { malha(new THREE.CylinderGeometry(1.1, 1.1, 0.08, 64), mat('#FFFFFF', { roughness: 0.5 }), C.parque, [x, 0.36, 0]); malha(new THREE.CylinderGeometry(0.3, 0.45, 0.32, 24), mat('#7A4BE0'), C.parque, [x, 0.16, 0]); sombra(C.parque, x, 0, 1.3, 0.9); }; mesa(XF); mesa(XK);
  const mCobre = mat('#FF7FB0', { roughness: 0.45 }), mPao = mat('#FFD98A', { roughness: 0.8 }), mCreme = mat('#FFF7EA', { roughness: 0.6 });
  const fatia = (pai, a0, da, r, seg) => { const g = grupo(pai), camada = (y, h, m) => { const c = malha(new THREE.CylinderGeometry(r, r, h, seg, 1, false, a0, da), m, g, [0, y + h / 2, 0]); for (const a of [a0, a0 + da]) { const f = malha(new THREE.PlaneGeometry(r, h), m === mCobre ? mCobre : m, g); f.material = f.material.clone(); f.material.side = THREE.DoubleSide; f.position.set(r / 2 * Math.sin(a), y + h / 2, r / 2 * Math.cos(a)); f.rotation.y = a - PI / 2; } return c; }; camada(0, 0.2, mPao); camada(0.2, 0.05, mCreme); camada(0.25, 0.2, mPao); camada(0.45, 0.1, mCobre); return g; };
  const vida10 = grupo(C.parque, [XF, 0.4, 0]), DA = 2 * PI / 10, fatias = Array.from({ length: 10 }, (_, k) => { const g = fatia(vida10, (k - 0.5) * DA + 0.018, DA - 0.036, 1.05, 10); malha(new THREE.SphereGeometry(0.075, 16, 12), mat('#FF2E3E', { roughness: 0.3 }), g, [0.78 * Math.sin(k * DA), 0.6, 0.78 * Math.cos(k * DA)]); g.userData.corpo = 'fatia' + k; return g; });
  const vida1000 = grupo(C.parque, [XK, 0.4, 0]); malha(new THREE.CylinderGeometry(1.05, 1.05, 0.2, 72), mPao, vida1000, [0, 0.1, 0]); malha(new THREE.CylinderGeometry(1.05, 1.05, 0.05, 72), mCreme, vida1000, [0, 0.225, 0]); malha(new THREE.CylinderGeometry(1.05, 1.05, 0.2, 72), mPao, vida1000, [0, 0.35, 0]); malha(new THREE.CylinderGeometry(1.05, 1.05, 0.1, 72), mCobre, vida1000, [0, 0.5, 0]); for (let k = 0; k < 10; k++) malha(new THREE.SphereGeometry(0.075, 16, 12), mat('#FF2E3E', { roughness: 0.3 }), vida1000, [0.8 * Math.sin(k * DA), 0.6, 0.8 * Math.cos(k * DA)]); vida1000.userData.corpo = 'vida1000'; vida10.scale.setScalar(0.82); vida1000.scale.setScalar(0.82);
  const farelo = malha(new THREE.DodecahedronGeometry(0.055, 0), mat('#FFC860', { emissive: COR('#FFB020'), emissiveIntensity: 0.35 }), C.parque), brilho = sprite(texPonto, '#FFF2A0');

  // ---------- MAPA: as Américas e a África em peças; o Atlântico se fecha ----------
  const KM = 0.05, mx = (lon) => (lon + 18) * KM, my = (lat) => (lat - 4) * KM; const texMar = rep(tela(256, 256, (g, w, h) => { g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, w, h); for (let i = 0; i < 26; i++) { g.strokeStyle = i % 2 ? 'rgba(0,60,150,0.16)' : 'rgba(120,220,255,0.55)'; g.lineWidth = 5; const x = hash(i) * w, y = hash(i * 3) * h; g.beginPath(); g.arc(x, y, 16, PI * 1.15, PI * 1.85); g.stroke(); } }), 34, 24);
  const oceano = malha(new THREE.PlaneGeometry(160, 110), mat('#2C9BEA', { map: texMar, roughness: 0.4 }), C.mapa, [X.MAPA, 0, -20]); oceano.rotation.x = -PI / 2;
  const AMER = [[-165, 65], [-125, 70], [-95, 72], [-80, 70], [-62, 58], [-56, 52], [-66, 45], [-75, 38], [-81, 30], [-80, 25], [-84, 30], [-95, 29], [-97, 22], [-90, 19], [-87, 21], [-83, 11], [-78, 9], [-72, 12], [-60, 10], [-50, 1], [-35, -6], [-39, -15], [-48, -27], [-57, -37], [-65, -45], [-68, -54], [-74, -50], [-72, -35], [-70, -18], [-81, -5], [-78, 2], [-84, 8], [-95, 15], [-105, 20], [-113, 30], [-124, 40], [-125, 50], [-140, 60]];
  const AFRI = [[-17, 15], [-16, 24], [-6, 35], [10, 37], [20, 32], [32, 31], [36, 22], [43, 12], [51, 11], [40, -5], [40, -16], [33, -26], [27, -34], [18, -34], [12, -17], [9, -1], [9, 4], [-5, 5], [-13, 9]];
  const EURA = [[-9, 37], [-9, 43], [-2, 44], [-5, 48], [3, 51], [9, 54], [11, 57], [6, 59], [6, 63], [15, 69], [28, 71], [45, 68], [70, 73], [100, 77], [140, 73], [170, 68], [160, 60], [140, 55], [130, 42], [120, 38], [121, 30], [108, 20], [105, 10], [100, 14], [95, 17], [88, 22], [80, 10], [73, 20], [66, 25], [57, 26], [59, 20], [45, 13], [36, 28], [36, 36], [27, 37], [23, 37], [18, 41], [12, 44], [16, 39], [9, 44], [3, 43], [0, 39]];
  const BRAS = [[-60, 4], [-51, 2], [-36.5, -6], [-40, -15], [-48.5, -26], [-53, -32], [-56, -28], [-55, -23], [-58, -18], [-62, -13], [-70, -10], [-69, 0]], GROE = [[-50, 62], [-42, 60], [-24, 70], [-20, 80], [-45, 82], [-62, 77]];
  const peca = (pts, h, c, pai, y = 0.02, ch = 0.05) => { const s = new THREE.Shape(pts.map(([a, b]) => new THREE.Vector2(mx(a), my(b)))), ge = new THREE.ExtrudeGeometry(s, { depth: h - ch, bevelEnabled: true, bevelThickness: ch, bevelSize: ch * 0.7, bevelSegments: 3 }), m = malha(ge, mat(c, { roughness: 0.8 }), pai, [0, y, 0]); m.rotation.x = -PI / 2; return m; };
  const amer = grupo(C.mapa, [X.MAPA, 0, 0]), velho = grupo(C.mapa, [X.MAPA, 0, 0]); peca(AMER, 0.3, '#5CCB4E', amer); peca(BRAS, 0.36, '#FFD23E', amer, 0.02, 0.03); peca(GROE, 0.3, '#EAF6FF', amer); peca(AFRI, 0.26, '#FF9F43', velho); peca(EURA, 0.24, '#B58CF0', velho); [...amer.children, ...velho.children].forEach((m) => { m.userData.encaixe = true; });
  const espuma = (pts, pai) => pts.map(([a, b]) => { const m = malha(new THREE.SphereGeometry(0.06, 10, 8), basico('#FFFFFF', { transparent: true, opacity: 0.85 }), pai, [mx(a), 0.05, -my(b)]); m.userData.encaixe = true; return m; }), esp = espuma([[-57, 8], [-48, 1], [-42, -2], [-34, -6], [-36, -10], [-38, -15], [-43, -21], [-47, -27]], amer);

  // ---------- PRAIA: a areia desce para o fundo; a água baixa e o barco encalha ----------
  const hAreia = (z) => z > -1.2 ? 0 : z > -10 ? -0.2 * (-1.2 - z) : -1.76 - 0.03 * (-10 - z), geA = new THREE.PlaneGeometry(150, 96, 60, 192); geA.rotateX(-PI / 2); { const p = geA.attributes.position; for (let i = 0; i < p.count; i++) { const z = p.getZ(i) - 40; p.setY(i, hAreia(z) + (z < -2 ? 0.05 * Math.sin(p.getX(i) * 0.9) * Math.sin(z * 0.8) : 0)); } geA.computeVertexNormals(); }
  malha(geA, mat('#FFE0A0', { map: fundoMar.material.map, roughness: 0.95 }), C.praia, [X.PRAIA, 0, -40]);
  const mAguaP = mat('#19B5E8', { map: texMar, transparent: true, opacity: 0.9, roughness: 0.25 }), aguaP = malha(new THREE.PlaneGeometry(150, 92), mAguaP, C.praia, [X.PRAIA, -0.12, -46.8]); aguaP.rotation.x = -PI / 2; aguaP.userData.encaixe = true;
  poe(BARCO, C.praia, X.PRAIA - 1.0, 0, -5.6); poe(COQUEIRO, C.praia, X.PRAIA + 3.1, 0, -1.6, 0.4); const mFolha = COQUEIRO.mats.map((m) => ({ m, c: m.color.clone() })), SECA = COR('#B5813A');
  const mSol = basico('#FFE46A', { fog: false }), solP = malha(new THREE.SphereGeometry(1, 48, 32), mSol, C.praia), halo = sprite(texPonto, '#FFE9A0'); const vapor = Array.from({ length: 26 }, () => sprite(texPonto, '#FFFFFF', { opacity: 0.5 })), suor = Array.from({ length: 6 }, () => malha(new THREE.SphereGeometry(0.045, 14, 10), mat('#39B8FF', { emissive: COR('#0A7FE0'), emissiveIntensity: 0.25 }), C.praia));

  // ---------- ESPAÇO: o Sol que incha, a Terra e o escuro ----------
  const texSol = rep(tela(512, 256, (g, w, h) => { g.fillStyle = '#FF5A1E'; g.fillRect(0, 0, w, h); for (let i = 0; i < 260; i++) { const x = hash(i) * w, y = hash(i * 3) * h, r = 8 + 26 * hash(i * 5); for (const d of [-w, 0, w]) { const gr = g.createRadialGradient(x + d, y, 0, x + d, y, r); gr.addColorStop(0, i % 3 ? 'rgba(255,190,60,0.5)' : 'rgba(200,20,0,0.45)'); gr.addColorStop(1, 'rgba(255,120,0,0)'); g.fillStyle = gr; g.fillRect(x + d - r, y - r, 2 * r, 2 * r); } } }), 2, 1);
  const gig = malha(new THREE.SphereGeometry(1, 96, 64), basico('#FFFFFF', { map: texSol, fog: false }), C.espaco); gig.userData.encaixe = true; const haloG = sprite(texPonto, '#FF6A2A'); haloG.renderOrder = -5;
  const texTerra = tela(1024, 512, (g, w, h) => { g.fillStyle = '#1F7BE0'; g.fillRect(0, 0, w, h); const d = (pts, c) => { g.fillStyle = c; g.beginPath(); pts.forEach(([a, b]) => g.lineTo((a + 180) / 360 * w, (90 - b) / 180 * h)); g.fill(); }; d(AMER, '#4CBF45'); d(AFRI, '#E8B24A'); d(EURA, '#5CC04E'); d(GROE, '#FFFFFF'); d([[115, -20], [130, -12], [142, -11], [153, -27], [145, -38], [130, -32], [115, -34]], '#E0904A'); g.fillStyle = '#FFFFFF'; g.fillRect(0, h * 0.94, w, h * 0.06); g.fillRect(0, 0, w, h * 0.03); });
  const terra = malha(new THREE.SphereGeometry(1, 64, 48), mat('#FFFFFF', { map: texTerra, roughness: 0.7, emissive: COR('#FF3A00'), emissiveIntensity: 0 }), C.espaco); terra.userData.encaixe = true; const venus = malha(new THREE.SphereGeometry(0.42, 32, 24), mat('#FFD9A0', { roughness: 0.8 }), C.espaco); venus.userData.encaixe = true;
  const estrelas = Array.from({ length: 150 }, (_, i) => { const a = hash(i) * 2 * PI, b = (hash(i * 3) - 0.5) * PI, R = 90, s = sprite(texPonto, ['#FFFFFF', '#BFD8FF', '#FFE6C0'][i % 3]); s.position.set(X.ESPACO + R * Math.cos(b) * Math.sin(a), R * Math.sin(b), -Math.abs(R * Math.cos(b) * Math.cos(a)) - 5); s.scale.setScalar(0.45 + 0.8 * hash(i * 7)); return s; });
  const bancoE = BANCO.g.clone(true); C.espaco.add(bancoE); const luzE = new THREE.DirectionalLight(0x9CC0FF, 0.9); luzE.position.set(X.ESPACO + 8, 6, -8); C.espaco.add(luzE);

  // ---------- o mascote ----------
  const m = criarMascote(THREE, kt, { chave: false }); scene.add(m.g); const pele = m.mats.pele, PELE = pele.color.clone(), QUENTE = COR('#FF6A4A');
  const sM = sombra(scene, 0, 0, 0.52, 0.36);
  const abertura = (t) => { for (const [a, b] of PALAVRAS) { if (t < a) return 0; if (t <= b) { const u = (t - a) / Math.max(0.06, b - a); return Math.sin(PI * Math.min(1, u)) * (0.65 + 0.35 * Math.abs(Math.sin(t * 21))); } } return 0; };
  const piscada = (t) => { const f = (t + 0.7) % 3.1; return f < 0.13 ? Math.sin(PI * f / 0.13) : 0; };
  const mascote = (t, x, y, z, op = {}) => { const { ry = 0, rz = 0, s = 0.8, cara = 'feliz', d = 0.2, e = 0.2, dx = 0, ex = 0, cab = 0, cabx = 0, fala = 1, nada = 0, anda = 0 } = op; m.g.visible = true; m.g.position.set(x, y, z); m.g.rotation.set(0, ry, rz); m.g.scale.setScalar(s); m.expressao(cara); m.piscar(piscada(t)); m.falar(fala * abertura(t)); m.gCabeca.rotation.set(cabx, cab, 0.04 * Math.sin(t * 1.7)); const w = anda * Math.sin(t * 9); m.bracoD.rotation.set(dx + 0.6 * w, 0, d + 0.06 * Math.sin(t * 2.1)); m.bracoE.rotation.set(ex - 0.6 * w, 0, -e - 0.06 * Math.sin(t * 1.9)); m.pernaD.rotation.set(-0.7 * w + nada * 0.3 * Math.sin(t * 1.6), 0, 0); m.pernaE.rotation.set(0.7 * w - nada * 0.3 * Math.sin(t * 1.6), 0, 0); sM.visible = !nada; sM.position.set(x, y + 0.016, z + 0.05); sM.scale.set(0.65 * s, 0.45 * s, 1); REG('mascote', x, y + 1.0 * s, z, 1.0 * s); };

  Object.entries({ MEL, SOLA, DORA, YARA, JADE, GUI, BANCO, VASO, VASO2, BARCO, COQUEIRO, CASA }).forEach(([n, v]) => { v.g.userData.corpo = n; }); m.g.userData.corpo = 'mascote'; bancoE.userData.corpo = 'bancoE'; festa.userData.corpo = 'festa';
  scene.traverse((o) => { if (o.isMesh) for (const a of [].concat(o.material)) if (a.isMeshStandardMaterial) a.envMapIntensity = 0.4; });
  const FALAS = ['A1', 'A2', 'J1', 'J2', 'K1', 'K2', 'B1', 'B2', 'C1', 'C2', 'E1', 'E2', 'F1', 'G1', 'G2', 'G3', 'Q1'], CEN = { A: 'parque', J: 'mar', K: 'parque', B: 'parque', C: 'parque', E: 'mapa', F: 'praia', G: 'espaco', Q: 'parque' };
  const LUZ = { parque: ['#CDEEFF', 0.9, 1.35, '#FFF3D6', 18, 75], mar: ['#0E62A8', 0.95, 1.1, '#D8F6FF', 9, 40], mapa: ['#A8E2FF', 0.85, 1.35, '#FFF3D6', 25, 90], praia: ['#D8F4FF', 0.9, 1.4, '#FFF0C8', 25, 100], espaco: ['#0B1030', 0.3, 0.35, '#FFFFFF', 400, 900] };
  // cada pessoa cresce e encolhe sozinha: a de antes some inteira antes de a próxima nascer
  const cena = (v, k, x, z, ry, anim, t, h = 1.6) => { v.g.visible = k > 0.02; if (!v.g.visible) return; v.g.position.set(x, 0, z); v.g.rotation.y = ry; v.g.scale.setScalar(v.escala * Math.max(0.001, k)); v.animar(anim, t); REG('amiga', x, h * 0.55, z, h * 0.5); };
  const cai = (v, cs, t, t0, x, y1, z, some, longe = 0) => { // o vaso cai, bate em y1 em t0 e vira cacos
    const dt = t - t0; v.g.visible = dt < 0 && dt > -0.9; v.g.position.set(x, y1 + 11 * dt * dt * 0.9, z); v.g.rotation.set(0.25 * dt, 2 * dt, 0.35 * dt); cs.forEach((c, k) => { c.visible = dt >= 0 && t < some; if (!c.visible) return; const a = k / cs.length * 2 * PI, vy = 1.6 + 1.8 * hash(k * 7), chao = YC + 0.12, y0 = y1 + 0.2; const tq = (vy + Math.sqrt(vy * vy + 19.6 * (y0 - chao))) / 9.8, u = Math.min(dt, tq), vr = longe ? 2.6 + 0.7 * hash(k * 3) : (k % 2 ? 0.36 : 0.72) / tq, vx = vr * Math.cos(a), vz = vr * Math.sin(a); c.position.set(x + vx * u, y0 + vy * u - 4.9 * u * u, z + vz * u); c.rotation.set(k + 7 * u, 2 * k + 5 * u, 0); c.scale.setScalar(0.7 + 0.35 * hash(k * 9)); }); };

  return {
    desenhar(t) {
      let i = FALAS.length - 1; while (i > 0 && t < T(FALAS[i]) - 0.001) i--; const f = FALAS[i], em = (...q) => q.includes(f), cn = CEN[f[0]];
      Object.values(placas).forEach((s) => { s.visible = false; }); [...estrelinhas, brilho, halo, haloG, ...vapor].forEach((s) => { s.visible = false; }); m.g.visible = sM.visible = false; pele.color.copy(PELE);
      for (const n in C) C[n].visible = n === cn; const esc = cn === 'espaco'; estrelas.forEach((s, k) => { s.visible = esc; s.material.opacity = (em('G2', 'G3') ? 0.5 : 0.9) * (0.6 + 0.4 * hash(k)); }); estrelasKit.forEach((o) => { o.visible = false; });
      const L = LUZ[cn], q = cn === 'praia' ? ease(t, T('F1.2'), T('F1:mar')) : 0; cor.set(L[0]).lerp(COR('#FFD27A'), q); scene.background = cor; scene.fog.color.copy(cor); scene.fog.near = L[4]; scene.fog.far = L[5]; hemi.intensity = L[1]; sol.intensity = L[2]; sol.color.set(L[3]).lerp(COR('#FFB060'), q); frente.intensity = esc ? 0.95 : 0.45; ceu.material.map = CEUS[cn]; ceu.position.copy(camera.position); ceu2.position.copy(camera.position); ceu2.visible = q > 0.01; ceu2.material.opacity = q;
      nuvens.forEach((n, k) => { n.position.x = -14 + k * 6 + 0.12 * t; });
      const gente = [MEL, SOLA, DORA, YARA, JADE, GUI]; gente.forEach((v) => { v.g.visible = false; });

      // ---------- FESTA (abertura e pergunta final) ----------
      const naFesta = em('A1', 'A2', 'Q1'); festa.visible = naFesta; baloes.forEach((b, k) => { b.visible = naFesta; b.position.y = b.userData.y + 0.1 * Math.sin(t * 1.3 + k); });
      if (naFesta) {
        VELAS.forEach(([x, y, z, h], k) => { o3.position.set(x + 0.006 * Math.sin(t * 3 + h * 40), y + 0.295, z); o3.scale.set(1, 1.6 + 0.15 * Math.sin(t * 4 + h * 50), 1); o3.updateMatrix(); chamas.setMatrixAt(k, o3.matrix); }); chamas.instanceMatrix.needsUpdate = true;
        REG('bolo', X.FESTA, 2.0, -2, 2.2);
        if (f === 'A1') mascote(t, 0, 0, 1.6, { cara: t < T('A1:imortal') ? 'surpreso' : 'rindo', d: 0.9 + 0.6 * ease(t, T('A1:imortal') - 0.1, T('A1:imortal') + 0.25), e: 0.9 + 0.6 * ease(t, T('A1:imortal') - 0.1, T('A1:imortal') + 0.25) });
        else if (f === 'A2') mascote(t, 0, 0, 1.6, { cara: t > T('A2.2') ? 'surpreso' : 'rindo', d: 2.3 + 0.2 * Math.sin(t * 6), e: 2.3 + 0.2 * Math.sin(t * 6) });
        else { mascote(t, 0, 0, 1.6, { cara: t > T('Q1.2') ? 'rindo' : 'feliz', d: t > T('Q1.3') ? 2.45 + 0.35 * Math.sin(t * 8) : 0.9, e: 0.35 });
          cena(SOLA, 1, -1.15, 1.0, 0.25, 'Acenar', t); cena(DORA, 1, 1.2, 1.0, -0.25, 'Acenar', t + 0.4); }
      }

      // ---------- MEDUSA ----------
      if (cn === 'mar') {
        const xm = X.MEDUSA, mach = T('J2.1') + 0.35, tb = T('J2:bebê'), cur = ease(t, mach, mach + 0.7), cai1 = ease(t, mach + 0.35, tb - 0.1), some = 1 - ease(t, tb - 0.3, tb - 0.05);
        bolhas.forEach((b, k) => { const v = (t * (0.14 + 0.1 * hash(k)) + hash(k * 7)) % 1; b.position.set(xm + 5.4 * (hash(k * 3) - 0.5), 0.2 + 6.5 * v, -2.6 - 1.2 * hash(k * 11)); b.scale.setScalar(Math.min(1, 8 * v, 8 * (1 - v)) + 0.001); });
        const tr = f === 'J2' ? 0.05 * Math.sin(t * 34) * ease(t, mach - 0.05, mach) * (1 - ease(t, mach + 0.3, mach + 0.6)) : 0, y0 = 2.45 + 0.16 * Math.sin(t * 2.1), y = lerp(y0, 0.75, cai1), k = lerp(lerp(1, 0.62, f === 'J1' ? ease(t, T('J1.3') - 0.25, T('J1.3') + 0.35) : 0), 0.5, cur) * some; MED.g.visible = k > 0.02; MED.g.position.set(xm + tr, y, 0); MED.g.rotation.z = 0.12 * Math.sin(t * 1.3); MED.g.scale.setScalar(Math.max(0.001, k)); MED.pulsa(t, cur);
        const ma = f === 'J1' ? ease(t, T('J1.3') - 0.25, T('J1.3') + 0.35) : 0; mao3.visible = ma > 0.01; mao3.position.set(xm + 1.2 + 7 * (1 - ma), 1.98, -1.6); mao3.rotation.z = 0.05 * Math.sin(t * 1.5);
        polipo.visible = f === 'J2'; const nb = pop(entre(t, tb - 0.05, tb + 0.3)); talo.visible = nb > 0.01; talo.scale.setScalar(Math.max(0.001, nb)); talo.rotation.z = 0.06 * Math.sin(t * 1.8); dedos.forEach((d, j) => { d.rotation.z = -0.75 - 0.18 * Math.sin(t * 2.6 + j); });
        const tn = f === 'J2' ? T('J2.3') : 1e9, nn = ease(t, tn, tn + 1.4); MED2.g.visible = nn > 0.01; MED2.g.position.set(xm + 0.15 * Math.sin(nn * 3), 1.62 + 0.85 * nn, 0); MED2.g.scale.setScalar(Math.max(0.001, 0.12 + 0.55 * nn)); MED2.pulsa(t + 1, 0.4 * (1 - nn));
        if (t > tb - 0.1) estrelinhas.forEach((s, j) => { const u = entre(t, tb - 0.1, tb + 0.6), a = j / 8 * 2 * PI; s.visible = u < 1; s.position.set(xm + (0.3 + 0.9 * u) * Math.cos(a), 1.1 + (0.3 + 0.9 * u) * Math.sin(a), 0.4); s.scale.setScalar(0.28 * (1 - u)); });
        REG('medusa', xm, y, 0, 0.7); REG('polipo', xm, 1.0, 0, 0.6);
      }

      // ---------- VASO ----------
      const naK = em('K1', 'K2'); aura.visible = auraAro.visible = VASO.g.visible = VASO2.g.visible = false; cacos.flat().forEach((c) => { c.visible = false; });
      if (naK) {
        const xm = X.VASO - 0.35, ta = T('K1:acidente') + 0.12, tn = T('K2:nada') + 0.1; cai(VASO, cacos[0], t, ta, xm + 1.22, YC, 0.35, T('B1'));
        if (f === 'K1') { const sus = ease(t, ta - 0.02, ta + 0.12), an = 1 - ease(t, ta - 0.25, ta - 0.05); mascote(t, xm - 0.18 * sus, YC, 0, { cara: sus > 0.4 ? 'chocado' : 'feliz', anda: 0.75 * an, d: 0.2 + 1.1 * sus, e: 0.2 + 1.1 * sus, ry: 0.1 }); const an2 = ['ANO 80', 'ANO 300', 'ANO 900', 'ANO 2000', 'ANO 4000'], j = Math.min(4, Math.floor(entre(t, T('K1.2') + 0.1, ta - 0.5) * 5)); placa(an2[j], xm, 2.35, 0.5, pop(entre(t, T('K1') + 0.1, T('K1') + 0.35)) * (1 - ease(t, ta - 0.12, ta)), 0.46); REG('vaso', xm + 1.0, 0.7, 0.3, 0.55); }
        else { const au = pop(entre(t, T('K2') + 0.15, T('K2') + 0.6)); cai(VASO2, cacos[1], t, tn, xm - 0.18, YC + 2.18, 0, T('B1'), 1); aura.visible = auraAro.visible = au > 0.02; aura.position.set(xm - 0.18, YC + 1.04, 0); auraAro.position.copy(aura.position); const bt = 1 + 0.05 * Math.sin(PI * entre(t, tn, tn + 0.3)); aura.scale.setScalar(Math.max(0.001, au * bt)); auraAro.scale.setScalar(Math.max(0.001, au * bt)); mascote(t, xm - 0.18, YC, 0, { s: 0.8, cara: 'rindo', d: 0.55, e: 0.55, ry: 0.1 * (1 - au) }); placa('∞', xm - 0.18, 2.78, 0.3, pop(entre(t, T('K2:Nunca') - 0.05, T('K2:Nunca') + 0.25)), 0.6); }
      }

      // ---------- BANCO ----------
      const naB = em('B1', 'B2'); folhas.forEach((q2) => { q2.visible = false; });
      if (naB) {
        const xm = X.BANCO - 0.85, xa = X.BANCO + 0.72, troca = (a) => 1 - ease(t, a - 0.2, a - 0.02), nasce = (a) => pop(entre(t, a, a + 0.28));
        if (f === 'B1') { const c1 = T('B1:cresce') + 0.05, c2 = T('B1:velhinha') - 0.05; cena(MEL, troca(c1), xa, -0.2, -0.3, 'Acenar', t, 1.1); if (t >= c1) cena(SOLA, nasce(c1) * troca(c2), xa, -0.2, -0.3, 'Acenar', t); if (t >= c2) cena(DORA, nasce(c2), xa, -0.2, -0.3, 'Acenar', t); mascote(t, xm, 0, 0.3, { cara: t > T('B1.3') ? 'surpreso' : 'feliz', ry: 0.3 * (1 - ease(t, T('B1.3') - 0.1, T('B1.3') + 0.2)), d: 0.3 + 0.7 * ease(t, T('B1.3'), T('B1.3') + 0.3), e: 0.3 + 0.7 * ease(t, T('B1.3'), T('B1.3') + 0.3) }); }
        else { const v = (t - T('B2')) * 2.5, fim = ease(t, T('B2.2'), T('B2.2') + 0.5); [[YARA, 0.6], [JADE, 2.2]].forEach(([p, d0], j) => { const x = X.BANCO + 0.9 + d0 - v; if (x > X.BANCO - 4.2) { cena(p, 1, x, -0.55, -PI / 2, 'Andar', t * 1.4 + j); } }); mascote(t, xm, 0, 0.55, { cara: fim > 0.3 ? 'triste' : 'feliz', cab: lerp(0.35, 0.45, fim), d: 0.25, e: 0.25, ry: 0.35 * fim }); if (fim > 0) folhas.forEach((q2, k) => { const u = ((t * 0.3 + hash(k)) % 1), a = ease(t, T('B2.2'), T('B2.2') + 0.6); q2.visible = true; q2.position.set(X.BANCO - 0.4 + 3.4 * hash(k * 3) + 0.3 * Math.sin(t * 2 + k), 3.9 - 3.8 * u, -0.9 - 0.4 * hash(k * 5)); q2.rotation.set(t * 2 + k, t * 1.3 + k, 0); q2.scale.set(a * Math.min(1, 6 * (1 - u), 8 * u), 0.55 * a * Math.min(1, 6 * (1 - u), 8 * u), 1); }); }
        REG('banco', X.BANCO + 0.55, 0.5, -1.7, 0.9);
      }

      // ---------- FATIA ----------
      if (em('C1', 'C2')) {
        if (f === 'C1') { const u = ease(t, T('C1:fatia') - 0.35, T('C1:fatia') + 0.15); cena(GUI, 1.18, XF - 0.56, -1.3, 0, 'Acenar', t, 1.1); fatias[0].position.set(0, 0.62 * u, 0.5 * u); placa('10 ANOS', XF, 1.95, -1.2, pop(entre(t, T('C1:dez'), T('C1:dez') + 0.3)) * (1 - ease(t, T('C1.2') - 0.15, T('C1.2') + 0.05)), 0.4); placa('1/10', XF, 1.95, -1.2, pop(entre(t, T('C1:fatia') - 0.05, T('C1:fatia') + 0.25)), 0.5); REG('bolo10', XF, 1.0, 0, 1.1); }
        else { const u = ease(t, T('C2:farelo') - 0.3, T('C2:farelo') + 0.15); mascote(t, XK, 0, -1.4, { cara: u > 0.3 ? 'chocado' : 'feliz', d: 0.9 * u + 0.3, e: 0.9 * u + 0.3, cabx: 0.12 * u }); farelo.position.set(XK, 0.93 + 0.3 * u, 0.3 + 0.2 * u); farelo.rotation.set(t, t * 1.3, 0); brilho.visible = u > 0.02; brilho.position.copy(farelo.position); brilho.position.z -= 0.06; brilho.scale.setScalar(0.36 * u); placa('1000 ANOS', XK, 2.35, -1.2, pop(entre(t, T('C2:mil'), T('C2:mil') + 0.3)) * (1 - ease(t, T('C2.2') - 0.15, T('C2.2') + 0.05)), 0.4); placa('1/1000', XK, 2.35, -1.2, pop(entre(t, T('C2:farelo') - 0.05, T('C2:farelo') + 0.25)), 0.44); REG('farelo', farelo.position.x, farelo.position.y, farelo.position.z, 0.3); }
      } farelo.visible = f === 'C2';

      // ---------- MAPA ----------
      if (cn === 'mapa') {
        const u = f === 'E2' ? 1 : ease(t, T('E1') + 0.6, T('E1:juntar') + 0.2); amer.position.set(X.MAPA + 41 * KM * u, 0, -6 * KM * u); texMar.offset.set(0.01 * t, 0); esp.forEach((e2, k) => { e2.visible = u > 0.02 && u < 0.97; e2.scale.setScalar(0.8 + 0.4 * Math.sin(t * 5 + k)); });
        const px = (lon, lat, s) => [X.MAPA + mx(lon) + (s ? 41 * KM * u : 0), -my(lat) - (s ? 6 * KM * u : 0)], [ax, az] = px(-47, -10, 1), [bx, bz] = px(23, 6, 0);
        if (f === 'E1') mascote(t, ax, 0.38, az, { s: 0.42, cara: u > 0.6 ? 'rindo' : 'surpreso', d: 1.2 + 0.25 * Math.sin(t * 5), e: 1.2 + 0.25 * Math.sin(t * 5) });
        else { const w = entre(t, T('E2') + 0.15, T('E2:pé') + 0.1), an = w > 0 && w < 1 ? 1 : 0, x = lerp(ax, bx, w); mascote(t, x, x < X.MAPA + mx(7) ? 0.385 : 0.285, lerp(az, bz, w), { s: 0.42, cara: 'rindo', ry: an ? 1.15 : 0.0, anda: 0.8 * an, d: an ? 0.2 : 2.3, e: an ? 0.2 : 2.3 }); }
        if (f === 'E2') { const [cx, cz] = px(-52, -22, 1), [dx, dz] = px(22, -22, 0); placa('BRASIL', cx, 0.62, cz, pop(entre(t, T('E2:Brasil') - 0.1, T('E2:Brasil') + 0.2)), 0.42); placa('ÁFRICA', dx, 0.62, dz, pop(entre(t, T('E2:África') - 0.1, T('E2:África') + 0.2)), 0.42); }
        REG('mapa', X.MAPA + 0.3, 0.3, 0, 2.2);
      }

      // ---------- PRAIA ----------
      if (cn === 'praia') {
        const q2 = ease(t, T('F1') + 0.2, T('F1.3')), se = ease(t, T('F1.3') - 0.8, T('G1') - 0.5), nv = lerp(-0.12, -1.5, se); solP.position.set(X.PRAIA + 1.0, 12.5 - 1.5 * q2, -40); solP.scale.setScalar(2.0 + 3.0 * q2); mSol.color.set('#FFE46A').lerp(COR('#FF7A2E'), q); halo.visible = true; halo.position.set(X.PRAIA + 1.0, 12.5 - 1.5 * q2, -41.5); halo.scale.setScalar(12 + 17 * q2); halo.material.opacity = 0.85;
        aguaP.position.y = nv + 0.02 * Math.sin(t * 1.6); texMar.offset.set(0.01 * t, 0.012 * t); const ch = hAreia(-5.6) + 0.02, fl = Math.max(nv - 0.18, ch), enc = ease(ch - (nv - 0.18), -0.02, 0.3); BARCO.g.position.y = fl + 0.03 * Math.sin(t * 1.7) * (1 - enc); BARCO.g.rotation.set(0, 0.5, 0.04 * Math.sin(t * 1.4) * (1 - enc) - 0.2 * enc); mFolha.forEach((o) => o.m.color.copy(o.c).lerp(SECA, 0.6 * q));
        vapor.forEach((s, k) => { const v = (t * (0.3 + 0.12 * hash(k)) + hash(k * 7)) % 1; s.visible = se > 0.03; s.position.set(X.PRAIA + 7 * (hash(k * 3) - 0.5), nv + 0.2 + 2.6 * v, -5.0 - 5 * hash(k * 5)); s.scale.setScalar(0.6 + 1.3 * v); s.material.opacity = 0.42 * se * Math.min(1, 5 * v, 2.2 * (1 - v)); });
        pele.color.copy(PELE).lerp(QUENTE, 0.55 * q); mascote(t, X.PRAIA + 0.75, 0, 0.35, { cara: q > 0.4 ? 'chocado' : 'surpreso', d: 0.35 + 0.8 * q, e: 0.35 + 0.8 * q }); suor.forEach((s, k) => { const v = (t * 0.9 + k / 6) % 1, l = k % 2 ? 1 : -1; s.visible = q > 0.2; s.position.set(X.PRAIA + 0.75 + l * (0.5 + 0.22 * v), 1.55 + 0.35 * v - 1.1 * v * v, 0.6); s.scale.setScalar(Math.max(0.001, q * Math.min(1, 6 * v, 4 * (1 - v)))); });
        REG('sol', X.PRAIA + 1.0, 11, -40, 4); REG('mar', X.PRAIA, nv, -8, 2.2);
      }

      // ---------- ESPAÇO ----------
      if (cn === 'espaco') {
        const xe = X.ESPACO, g1 = f === 'G1'; gig.visible = terra.visible = venus.visible = g1; bancoE.visible = !g1;
        if (g1) { const a = ease(t, T('G1:incha') - 0.35, T('G1:incha') + 0.7), b = ease(t, T('G1:engolir') - 0.1, T('G2') - 0.05), R = lerp(lerp(1.7, 6.2, a), 13.6, b * b), gy = 6.4, gz = -13; gig.position.set(xe - 0.6, gy, gz); gig.scale.setScalar(R); gig.rotation.y = 0.05 * t; haloG.visible = true; haloG.position.set(xe - 0.6, gy, gz - 1); haloG.scale.setScalar(R * 3.4); haloG.material.opacity = 0.75; terra.position.set(xe + 0.1, 1.25, -1.2); terra.scale.setScalar(1.05); terra.rotation.set(0.25, 0.6 + 0.12 * t, 0); terra.material.color.set('#FFFFFF').lerp(COR('#FF8A5A'), 0.8 * b); terra.material.emissiveIntensity = 0.5 * b; venus.position.set(xe - 1.5, 3.9, -6.2); REG('gigante', xe - 0.6, gy, gz, Math.min(R, 6)); REG('terra', xe + 0.1, 1.25, -1.2, 1.05); }
        else { const yy = 0.7 + 0.12 * Math.sin(t * 0.9); mascote(t, xe - 0.35, yy, 0, { cara: f === 'G2' ? 'surpreso' : 'triste', nada: 1, d: 0.95 + 0.15 * Math.sin(t * 1.1), e: 0.95 + 0.15 * Math.sin(t * 1.3), rz: 0.16 * Math.sin(t * 0.6), ry: f === 'G3' ? 0.3 : 0 }); bancoE.position.set(xe + 1.0, 2.35 + 0.1 * Math.sin(t * 0.7 + 1), -3.2); bancoE.rotation.set(0.12, -0.35, -0.16 + 0.06 * Math.sin(t * 0.5)); }
      }
    },
  };
}
