// "E se você respirasse debaixo d'água?": como seria morar no fundo do mar, com o elenco da Vila Coral.
// O plano.json só tem a câmera, os sons e os nomes (eventos falsos) que a conferência cobra.
//
// Um fundo de mar só, em metros: a areia em y = 0 e a superfície em y = 11. Cada ideia tem a sua estação no eixo x (X),
// a 9 m uma da outra, e a câmera olha do lado +z. Tudo é função de t (os quadros saem em qualquer ordem).
import { kit } from '../como_carro/fabrica.js';
import { RoundedBoxGeometry } from '/motor3d/node_modules/three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { CURVAS } from '../../camera.js';
import { criarMascote } from '../mascote.js';
import { carregarVila } from '../vila_coral_3d/vila.js';
import { PALAVRAS } from './palavras_tempo.js';
import * as THREE_ from 'three';

// a caixa das pessoas do pacote sai menor do que elas são, então a escala vem da altura do modelo (6,5 unidades)
const GENTE = (a) => ({ escala: a / 6.5 }), va = (n, o) => carregarVila(THREE_, n, o);
const [SOFA, MESA, PLANTA, BALEIA, MALU, NINA, CRIS, PEIXE, PEIXINHO, TARTARUGA, BARCO, MACA] = await Promise.all([
  va('099-sofa-turquesa', { comprimento: 2.3 }), va('129-mesa-de-centro', { comprimento: 0.9 }), va('109-vaso-de-planta', { altura: 0.95 }), va('209-baleia', { comprimento: 5.2 }),
  va('021-malu-banhista', GENTE(1.6)), va('010-nina-estudante', GENTE(1.5)), va('020-cris-banhista', GENTE(1.7)), va('208-peixe-palhaco', { comprimento: 2.2 }), va('208-peixe-palhaco', { comprimento: 0.5 }),
  va('207-tartaruga', { comprimento: 1.1 }), va('093-barco-de-pesca', { comprimento: 5 }), va('151-maca', { altura: 0.75 }),
]);
export const X = { SALA: 0, CALOR: 9, CORES: 18, SOM: 27, SEDE: 36, PEIXE: 45, BAJAU: 54, BACO: 63 };

export function montar({ THREE, scene, camera, tempo, registrar }) {
  const PI = Math.PI;
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), entre = (t, a, b) => clamp((t - a) / (b - a)), CS = CURVAS.suave, ease = (t, a, b) => CS(entre(t, a, b)), lerp = (a, b, e) => a + (b - a) * e;
  const pop = (x) => { x = clamp(x); const c = 1.7; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
  const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }, V = (x, y, z) => new THREE.Vector3(x, y, z);
  const memo = {}, T = (n) => (memo[n] ??= tempo(n, 'extra'));
  const kt = kit(THREE), { mat, basico, malha, tela, radial, grupo } = kt, bloco = (w, h, d, r) => new RoundedBoxGeometry(w, h, d, 4, r);
  const REG = (n, x, y, z, r) => registrar(n, V(x, y, z), r, true);

  // ---------- a água: cor, névoa e luz (prof de 0, raso, a 1, fundo) ----------
  scene.children.filter((o) => o.isPoints).forEach((o) => { o.visible = false; }); scene.children.filter((o) => o.isAmbientLight).forEach((o) => { o.intensity = 0.25; });
  const RASO = new THREE.Color('#38BEE0'), FUNDO = new THREE.Color('#0F5C93'), cor = RASO.clone();
  scene.background = cor; scene.fog = new THREE.Fog(cor, 9, 42);
  const hemi = new THREE.HemisphereLight(0xD6F6FF, 0xCDB37A, 0.95), sol = new THREE.DirectionalLight(0xFFF6DE, 1.25), frente = new THREE.DirectionalLight(0xFFFFFF, 0.45); sol.position.set(-12, 30, 18); frente.position.set(8, 6, 30); scene.add(hemi, sol, frente);
  const amb = tela(256, 128, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#DDF6FF'); gr.addColorStop(1, '#8FA98C'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }); amb.mapping = THREE.EquirectangularReflectionMapping; scene.environment = amb;

  const horizonte = malha(new THREE.SphereGeometry(200, 24, 16), basico('#38BEE0', { side: THREE.BackSide, fog: false, depthWrite: false }), scene); horizonte.renderOrder = -10;

  // ---------- a areia, com a rede de luz desenhada no próprio material (nada em cima de nada: não pisca) ----------
  const rep = (tx, a, b = a) => { tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.repeat.set(a, b); return tx; };
  const texAreia = rep(tela(256, 256, (g, w, h) => { g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 32) { g.strokeStyle = 'rgba(150,100,30,0.16)'; g.lineWidth = 9; g.beginPath(); for (let x = -8; x <= w + 8; x += 8) g.lineTo(x, y + 16 + 5 * Math.sin((x / w) * 4 * PI)); g.stroke(); } }), 90, 50);
  const texLuz = rep(tela(512, 512, (g, w, h) => { g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(255,255,255,0.8)'; g.lineWidth = 6; g.lineJoin = 'round'; for (let i = 0; i < 26; i++) { const x = hash(i) * w, y = hash(i * 2.3) * h, r = 50 + 40 * hash(i * 3.1); for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]) { g.beginPath(); for (let k = 0; k <= 9; k++) { const a = k / 9 * 2 * PI, q = r * (0.8 + 0.35 * hash(i * 7 + (k % 9))); g.lineTo(x + dx + q * Math.cos(a), y + dy + q * Math.sin(a)); } g.stroke(); } } g.filter = 'blur(3px)'; g.drawImage(g.canvas, 0, 0); }), 45, 25);
  const mAreia = mat('#F2D79A', { map: texAreia, roughness: 0.95, emissive: new THREE.Color('#9FE8FF'), emissiveMap: texLuz, emissiveIntensity: 0.2 });
  const areia = malha(new THREE.PlaneGeometry(180, 100), mAreia, scene, [30, 0, -20]); areia.rotation.x = -PI / 2;
  const mSup = basico('#C9F6FF', { side: THREE.DoubleSide, map: rep(tela(256, 256, (g, w, h) => { g.fillStyle = '#CFF5FF'; g.fillRect(0, 0, w, h); for (let i = 0; i < 90; i++) { g.fillStyle = i % 2 ? 'rgba(255,255,255,0.55)' : 'rgba(40,150,200,0.28)'; g.beginPath(); g.ellipse(hash(i) * w, hash(i * 3) * h, 10 + 26 * hash(i * 5), 5 + 8 * hash(i * 7), 0.3, 0, 2 * PI); g.fill(); } }), 30, 16) });
  const sup = malha(new THREE.PlaneGeometry(180, 100), mSup, scene, [30, 11, -20]); sup.rotation.x = PI / 2;

  // ---------- raios de sol, pedras, corais e algas, todos atrás das estações (z < -3,4) ----------
  const texRaio = tela(64, 256, (g, w, h) => { for (let x = 0; x < w; x++) { const gr = g.createLinearGradient(0, 0, 0, h), a = Math.pow(Math.sin(PI * x / (w - 1)), 2); gr.addColorStop(0, `rgba(255,255,255,${0.75 * a})`); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(x, 0, 1, h); } });
  const raios = Array.from({ length: 24 }, (_, i) => { const m = basico('#E4FBFF', { map: texRaio, transparent: true, opacity: 0.2, depthWrite: false, side: THREE.DoubleSide, fog: false }), r = malha(new THREE.PlaneGeometry(1.2 + 1.6 * hash(i), 13), m, scene, [-8 + i * 3.4 + hash(i * 3), 5.4, -7 - 6 * hash(i * 5)]); r.rotation.z = -0.24; return r; });
  const mPedra = mat('#8FA3B8', { roughness: 0.9 }), CORAL = ['#FF6F8E', '#FF9A3D', '#C46BFF', '#FFD23E', '#FF5A5A', '#4FE0C0'];
  const mCoral = CORAL.map((c) => mat(c, { roughness: 0.6, emissive: new THREE.Color(c), emissiveIntensity: 0.14 }));
  const pedra = (x, z, r) => { const p = malha(new THREE.DodecahedronGeometry(r, 1), mPedra, scene, [x, r * 0.3, z]); p.scale.set(1.3, 0.8, 1); p.rotation.y = x; };
  const tubo = (x, z, m, s) => { const g = grupo(scene, [x, 0, z]); for (let i = 0; i < 5; i++) { const a = i * 1.26, h = s * (0.7 + 0.8 * hash(x + i)), q = malha(new THREE.CylinderGeometry(0.13 * s, 0.09 * s, h, 14), m, g, [0.32 * s * Math.cos(a), h / 2, 0.32 * s * Math.sin(a)]); q.rotation.z = -0.16 * Math.cos(a); } };
  const leque = (x, z, m, s) => { const g = grupo(scene, [x, 0, z]); for (let i = -3; i <= 3; i++) { const L = s * (1.5 - 0.1 * Math.abs(i)), q = grupo(g); q.rotation.z = -i * 0.26; malha(new THREE.CapsuleGeometry(0.05 * s, L, 4, 8), m, q, [0, L / 2, 0]); malha(new THREE.SphereGeometry(0.11 * s, 12, 10), m, q, [0, L, 0]); } };
  const cerebro = (x, z, m, s) => { malha(new THREE.SphereGeometry(0.6 * s, 24, 14, 0, 2 * PI, 0, PI / 2), m, scene, [x, 0, z]); };
  for (let i = 0; i < 40; i++) { const x = -9 + i * 2.15 + 0.9 * hash(i * 2.7), z = (Math.abs(x) < 7 ? -9.4 : -5.6) - (Math.abs(x) < 7 ? 2 : 6) * hash(i * 4.1), m = mCoral[i % 6], s = 0.8 + 0.8 * hash(i * 6.3); [tubo, leque, cerebro][i % 3](x, z, m, s); if (i % 2) pedra(x + 1.05, -15 - hash(i), 0.7 + 0.7 * hash(i)); }
  const mAlga = ['#2FB36B', '#5CC84A', '#1F9C7C'].map((c) => mat(c, { side: THREE.DoubleSide, roughness: 0.7 }));
  const algas = []; for (let i = 0; i < 46; i++) { const h = 2 + 3.2 * hash(i * 1.9), ge = new THREE.PlaneGeometry(0.24, h, 1, 12); ge.translate(0, h / 2, 0); const p = ge.attributes.position; for (let k = 0; k < p.count; k++) p.setX(k, p.getX(k) * (1 - 0.75 * p.getY(k) / h)); const a = malha(ge, mAlga[i % 3], scene, [-9 + i * 1.86, 0, Math.abs(-9 + i * 1.86) < 7 ? -8.7 : -4.5 - 8.5 * hash(i * 3.3)]); a.userData = { base: p.array.slice(), h, f: 6 * hash(i) }; a.rotation.y = 0.5 * (hash(i * 8) - 0.5); algas.push(a); }
  // o cardume lá atrás
  const cor3 = new THREE.Object3D(), geoP = new THREE.SphereGeometry(0.13, 10, 8); geoP.scale(1.9, 1, 0.5); const cardume = new THREE.InstancedMesh(geoP, mat('#FFD84A', { emissive: new THREE.Color('#7A5A00'), roughness: 0.4 }), 60); cardume.frustumCulled = false; scene.add(cardume);

  // ---------- brilhos, estouros e plaquinhas ----------
  const texPonto = radial([[0, 'rgba(255,255,255,1)'], [0.35, 'rgba(255,255,255,0.85)'], [0.6, 'rgba(255,255,255,0.25)'], [1, 'rgba(255,255,255,0)']]);
  const sprite = (tex, c, op = {}) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color: new THREE.Color(c), transparent: true, depthWrite: false, fog: false, ...op })); s.visible = false; scene.add(s); return s; };
  const placas = {}, placa = (texto, x, y, z, k, alt = 0.5) => { let s = placas[texto]; if (!s) { const w = 200 + texto.length * 62; s = placas[texto] = sprite(tela(w, 170, (g) => { g.fillStyle = '#17205E'; g.beginPath(); g.roundRect(8, 8, w - 16, 154, 60); g.fill(); g.lineWidth = 10; g.strokeStyle = '#FFC22E'; g.stroke(); g.font = '900 108px Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#FFFFFF'; g.fillText(texto, w / 2, 92); }), '#FFFFFF', { depthTest: false }); s.renderOrder = 20; s.userData.asp = w / 170; } s.visible = k > 0.02; s.position.set(x, y, z); s.scale.set(alt * k * s.userData.asp, alt * k, 1); };
  // bolhas que sobem, uma coluna por estação
  const mBolha = new THREE.MeshPhysicalMaterial({ color: '#FFFFFF', transparent: true, opacity: 0.42, roughness: 0.05, metalness: 0, clearcoat: 1, depthWrite: false }), bolhas = Array.from({ length: 26 }, (_, i) => malha(new THREE.SphereGeometry(0.05 + 0.07 * hash(i * 9), 14, 10), mBolha, scene));

  // ---------- SALA: a parede com o janelão, o sofá e a mesinha na areia ----------
  const sala = grupo(scene), mPar = mat('#FF8A6B', { roughness: 0.7 }), mBr = mat('#FFFFFF', { roughness: 0.5 });
  const cx = (x0, x1, y0, y1, z0, z1, m) => malha(bloco(x1 - x0, y1 - y0, z1 - z0, 0.05), m, sala, [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2]);
  cx(-3.0, 3.0, 0, 1.3, -2.3, -2.0, mPar); cx(-3.0, 3.0, 3.75, 4.5, -2.3, -2.0, mPar); cx(-3.0, -1.75, 1.3, 3.75, -2.3, -2.0, mPar); cx(1.75, 3.0, 1.3, 3.75, -2.3, -2.0, mPar);
  cx(-1.75, 1.75, 1.2, 1.36, -1.99, -1.86, mBr); cx(-1.75, 1.75, 3.69, 3.85, -1.99, -1.86, mBr); cx(-1.86, -1.7, 1.37, 3.68, -1.99, -1.86, mBr); cx(1.7, 1.86, 1.37, 3.68, -1.99, -1.86, mBr);
  cx(-3.25, 3.25, 4.51, 4.72, -2.5, -1.7, mat('#D9483B', { roughness: 0.6 }));
  const poe = (v, x, y, z, ry = 0) => { v.g.position.set(x, y, z); v.g.rotation.y = ry; scene.add(v.g); return v; };
  poe(SOFA, 0, 0, -1.1); poe(PLANTA, 1.7, 0, -1.1); poe(MESA, -1.7, 0, 0.1, 0.5); poe(BALEIA, 0, 2, -7); poe(TARTARUGA, 0, -30, 0);
  // peixinhos do pacote que passeiam na frente do coral
  const peixinhos = [0, 1, 2, 3].map((i) => { const g = i ? PEIXINHO.g.clone(true) : PEIXINHO.g; scene.add(g); return g; });

  // ---------- CALOR: a bolha de ar com a Malu e as bolinhas de calor ----------
  const XB = X.CALOR + 1.12, vidro = malha(new THREE.SphereGeometry(1.0, 48, 32), new THREE.MeshPhysicalMaterial({ color: '#E9FCFF', transparent: true, opacity: 0.26, roughness: 0.05, clearcoat: 1, depthWrite: false }), scene, [XB, 1.0, 0]); vidro.scale.y = 1.04; vidro.renderOrder = 5; vidro.userData.encaixe = true;
  const aro = malha(new THREE.TorusGeometry(1.03, 0.022, 10, 72), basico('#FFFFFF', { transparent: true, opacity: 0.75 }), scene, [XB, 1.02, 0]); aro.scale.y = 1.03; aro.userData.encaixe = true;
  poe(MALU, XB, 0.02, 0, -0.1); const mCalor = mat('#FF8A1F', { emissive: new THREE.Color('#FF6A00'), emissiveIntensity: 0.28, roughness: 0.35 }), geoB = new THREE.SphereGeometry(0.085, 16, 12), calorA = Array.from({ length: 25 }, () => malha(geoB, mCalor, scene)), calorB = malha(geoB, mCalor, scene);

  // ---------- CORES: o feixe de cada cor descendo e a maçã que perde o vermelho ----------
  const texF = tela(16, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.86, 'rgba(255,255,255,0.95)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  const feixes = [['#FF2E2E', 5.5], ['#FF9B1A', 4.3], ['#3BEB5A', 2.3], ['#2F7BFF', 0.05]].map(([c, fim], i) => { const ge = new THREE.PlaneGeometry(0.62, 1); ge.translate(0, -0.5, 0); return { m: malha(ge, basico(c, { map: texF, transparent: true, depthWrite: false, fog: false }), scene, [X.CORES - 0.72 + i * 0.78, 9.6, -1.2]), fim }; });
  poe(MACA, X.CORES - 0.72, 7, -0.1); const mMaca = MACA.mats.map((m) => ({ m, c: m.color.clone() })), CINZA = new THREE.Color('#66745C');
  const gotas3 = Array.from({ length: 7 }, (_, i) => malha(new THREE.SphereGeometry(0.05 + 0.025 * hash(i), 18, 14), mat('#17B84A', { emissive: new THREE.Color('#0B8A32'), emissiveIntensity: 0.25, roughness: 0.3 }), scene));

  // ---------- SOM: a Nina chama e os anéis correm até o mascote ----------
  const XM = X.SOM - 0.75, XN = X.SOM + 1.15; poe(NINA, XN, 0, -0.3, -0.75);
  const aneis = Array.from({ length: 4 }, () => { const a = malha(new THREE.TorusGeometry(0.3, 0.035, 12, 40), basico('#FFE14A', { transparent: true }), scene); a.rotation.y = PI / 2; return a; }), orelhas = [0, 1].map(() => sprite(texPonto, '#FFE14A'));

  // ---------- SEDE: o copo de água salgada e as gotas que saem do corpo ----------
  const XC = X.SEDE + 0.72, copo = grupo(scene, [XC, 0, 0]), mVid = new THREE.MeshPhysicalMaterial({ color: '#F2FDFF', transparent: true, opacity: 0.3, roughness: 0.05, clearcoat: 1, depthWrite: false, side: THREE.DoubleSide });
  malha(new THREE.CylinderGeometry(0.62, 0.5, 1.5, 40, 1, true), mVid, copo, [0, 0.8, 0]).renderOrder = 6; malha(new THREE.CylinderGeometry(0.5, 0.5, 0.07, 40), mVid, copo, [0, 0.036, 0]).renderOrder = 6; malha(new THREE.TorusGeometry(0.62, 0.03, 10, 48), mBr, copo, [0, 1.55, 0]).rotation.x = PI / 2;
  const geoAg = new THREE.CylinderGeometry(0.56, 0.47, 1.2, 40); geoAg.translate(0, 0.6, 0); const agua = malha(geoAg, mat('#1F86E8', { transparent: true, opacity: 0.55, roughness: 0.2, depthWrite: false }), copo, [0, 0.1, 0]); agua.renderOrder = 4; agua.userData.encaixe = true;
  const mSal = mat('#EDF3FA', { roughness: 0.4, emissive: new THREE.Color('#9FB4C8'), emissiveIntensity: 0.12 }), salCopo = Array.from({ length: 12 }, (_, i) => { const a = i * 2.4, r = i < 7 ? 0.27 : 0.14; const q = malha(bloco(0.13, 0.13, 0.13, 0.02), mSal, copo, [r * Math.cos(a), i < 7 ? 0.18 : 0.33, r * Math.sin(a)]); q.rotation.y = a; q.userData.encaixe = true; return q; });
  const geoG = new THREE.SphereGeometry(0.07, 16, 12), mGota = mat('#39B8FF', { emissive: new THREE.Color('#0A7FE0'), emissiveIntensity: 0.2, roughness: 0.2 }), gotas = Array.from({ length: 16 }, () => malha(geoG, mGota, scene));

  // ---------- PEIXE: o sal sai pela guelra ----------
  scene.add(PEIXE.g); const salPeixe = Array.from({ length: 10 }, () => malha(bloco(0.13, 0.13, 0.13, 0.02), mSal, scene));

  // ---------- BAJAU: o mergulhador de óculos de madeira, debaixo do barco ----------
  const mergulho = grupo(scene); mergulho.add(CRIS.g); CRIS.g.position.set(0, -0.85, 0); poe(BARCO, X.BAJAU + 0.6, 10.55, -2.6, 0.25);
  const mMad = mat('#9A5B2A', { roughness: 0.6 }), oc = grupo(mergulho); for (const q of [-1, 1]) { malha(new THREE.TorusGeometry(0.115, 0.03, 12, 28), mMad, oc, [0.135 * q, 0, 0]); malha(new THREE.CircleGeometry(0.1, 24), basico('#BFF1FF', { transparent: true, opacity: 0.45, depthWrite: false }), oc, [0.135 * q, 0, 0]); }

  // ---------- BAÇO: dois baços e dois tanques; o do Bajau leva metade a mais ----------
  const baco = (x, s) => { const g = grupo(scene, [x, 0, 0]), curva = new THREE.CatmullRomCurve3([V(-0.3, 0.16, 0), V(-0.12, 0.04, 0), V(0.12, 0.02, 0), V(0.32, 0.12, 0)]), m = mat('#C22A55', { roughness: 0.35, emissive: new THREE.Color('#5A0A20'), emissiveIntensity: 0.5 }); const c = grupo(g); malha(new THREE.TubeGeometry(curva, 30, 0.25, 20), m, c); malha(new THREE.SphereGeometry(0.25, 20, 16), m, c, [-0.3, 0.16, 0]); malha(new THREE.SphereGeometry(0.25, 20, 16), m, c, [0.32, 0.12, 0]); c.scale.setScalar(s); c.userData.corpo = 'baco' + x; return { g, c }; };
  const XV = X.BACO - 0.82, XJ = X.BACO + 0.82, bV = baco(XV, 1), bJ = baco(XJ, 1.145);
  const tanque = (x, h) => { const g = grupo(scene, [x, 0, 0]); malha(new THREE.CylinderGeometry(0.42, 0.42, h, 40, 1, true), mVid, g, [0, 0.16 + h / 2, 0]).renderOrder = 6; malha(new THREE.CylinderGeometry(0.5, 0.54, 0.15, 40), mat('#2C7BC9', { roughness: 0.5 }), g, [0, 0.075, 0]); malha(new THREE.TorusGeometry(0.42, 0.028, 10, 44), mBr, g, [0, 0.16 + h, 0]).rotation.x = PI / 2; };
  tanque(XV, 1.04); tanque(XJ, 1.54); const mO2 = mat('#FFC62E', { emissive: new THREE.Color('#FF9A00'), emissiveIntensity: 0.12, roughness: 0.3 }), geoO = new THREE.SphereGeometry(0.155, 20, 14);
  const o2 = [[XV, 4], [XJ, 6]].map(([x, n]) => Array.from({ length: n * 3 }, (_, i) => { const an = Math.floor(i / 3), a = (i % 3) * 2 * PI / 3 + (an % 2) * PI / 3; return malha(geoO, mO2, scene, [x + 0.2 * Math.cos(a), 0.32 + an * 0.25, 0.2 * Math.sin(a)]); }));

  // ---------- o mascote ----------
  const m = criarMascote(THREE, kt, { chave: false }); scene.add(m.g); const pele = m.mats.pele, PELE = pele.color.clone(), FRIO = new THREE.Color('#3578F5'), SECO = new THREE.Color('#C9B08A');
  const sombra = () => { const s = malha(new THREE.CircleGeometry(1, 40), basico('#7A5A22', { transparent: true, opacity: 0.3, depthWrite: false }), scene); s.rotation.x = -PI / 2; return s; }, sM = sombra(); for (const [x, z, a, b] of [[0, -1.1, 1.3, 0.6], [XB, 0, 0.6, 0.4], [XN, -0.3, 0.5, 0.35], [XC, 0, 0.7, 0.45], [XV, 0, 0.75, 0.5], [XJ, 0, 0.75, 0.5]]) { const s = sombra(); s.position.set(x, 0.015, z + 0.1); s.scale.set(a, b, 1); }
  const abertura = (t) => { for (const [a, b] of PALAVRAS) { if (t < a) return 0; if (t <= b) { const u = (t - a) / Math.max(0.06, b - a); return Math.sin(PI * Math.min(1, u)) * (0.65 + 0.35 * Math.abs(Math.sin(t * 21))); } } return 0; };
  const piscada = (t) => { const f = (t + 0.7) % 3.1; return f < 0.13 ? Math.sin(PI * f / 0.13) : 0; };
  const mascote = (t, x, y, z, op = {}) => { const { ry = 0, s = 0.8, cara = 'feliz', d = 0.2, e = 0.2, dx = 0, ex = 0, larg = 1, cab = 0, fala = 1, nada = 0 } = op; m.g.visible = true; m.g.position.set(x, y + (nada ? 0.06 * Math.sin(t * 2) : 0), z); m.g.rotation.set(0, ry, 0); m.g.scale.set(s * larg, s, s * larg); m.expressao(cara); m.piscar(piscada(t)); m.falar(fala * abertura(t)); m.gCabeca.rotation.set(0, cab, 0.04 * Math.sin(t * 1.7)); m.bracoD.rotation.set(dx, 0, d + 0.06 * Math.sin(t * 2.1)); m.bracoE.rotation.set(ex, 0, -e - 0.06 * Math.sin(t * 1.9)); m.pernaD.rotation.set(nada * 0.35 * Math.sin(t * 4), 0, 0); m.pernaE.rotation.set(-nada * 0.35 * Math.sin(t * 4), 0, 0); sM.visible = !nada; sM.position.set(x, 0.015, z + 0.05); sM.scale.set(0.52, 0.36, 1); REG('mascote', x, y + 1.0 * s, z, 1.0 * s); };

  Object.entries({ SOFA, MESA, PLANTA, BALEIA, MALU, NINA, CRIS, PEIXE, TARTARUGA, BARCO, MACA }).forEach(([n, v]) => { v.g.userData.corpo = n; }); m.g.userData.corpo = 'mascote'; peixinhos.forEach((g, i) => { g.userData.corpo = 'peixinho' + i; });
  scene.traverse((o) => { if (o.isMesh) for (const a of [].concat(o.material)) if (a.isMeshStandardMaterial) a.envMapIntensity = 0.4; });
  const FALAS = ['A1', 'A2', 'A3', 'B1', 'B2', 'C1', 'C2', 'D1', 'D2', 'E1', 'E2', 'E3', 'F1', 'F2', 'Q1'];

  return {
    desenhar(t) {
      let i = FALAS.length - 1; while (i > 0 && t < T(FALAS[i]) - 0.001) i--; const f = FALAS[i], em = (...q) => q.includes(f);
      Object.values(placas).forEach((s) => { s.visible = false; }); orelhas.forEach((s) => { s.visible = false; }); m.g.visible = sM.visible = false; pele.color.copy(PELE);
      // a cor da água muda com a estação: mais funda nas cores
      const prof = em('C1') ? 0.62 : em('C2') ? 0.5 + 0.35 * ease(t, T('C2.3'), T('C2:azul')) : em('F1', 'F2') ? 0.25 : 0; cor.copy(RASO).lerp(FUNDO, prof); scene.background = cor; scene.fog.color.copy(cor); horizonte.material.color.copy(cor); horizonte.position.copy(camera.position); hemi.intensity = 0.95 - 0.3 * prof; sol.intensity = 1.25 - 0.75 * prof; sol.color.set('#FFF6DE').lerp(new THREE.Color('#8FD0FF'), prof); mAreia.emissiveIntensity = 0.2 * (1 - 0.7 * prof);
      texLuz.offset.set(t * 0.012, 0.02 * Math.sin(t * 0.5)); mSup.map.offset.set(t * 0.01, 0); raios.forEach((r, k) => { r.material.opacity = (0.2 + 0.06 * Math.sin(t * 0.7 + k * 1.9)) * (1 - 0.6 * prof); });
      for (const a of algas) { if (Math.abs(a.position.x - camera.position.x) > 14) continue; const p = a.geometry.attributes.position, b = a.userData.base, h = a.userData.h; for (let k = 0; k < p.count; k++) { const u = b[k * 3 + 1] / h; p.setX(k, b[k * 3] + 0.5 * u * u * Math.sin(t * 0.9 + a.userData.f + u * 2.2)); } p.needsUpdate = true; }
      const cxp = camera.position.x; for (let k = 0; k < 60; k++) { const a = t * 0.22 + hash(k) * 0.9, R = 6 + 1.2 * hash(k * 3); cor3.position.set(cxp + R * Math.cos(a) , 6.6 + 1.6 * (hash(k * 5) - 0.5) + 0.15 * Math.sin(t * 2 + k), -13 + 2.4 * Math.sin(a)); cor3.rotation.set(0, -a - PI / 2, 0); cor3.updateMatrix(); cardume.setMatrixAt(k, cor3.matrix); } cardume.instanceMatrix.needsUpdate = true;
      const est = { A: X.SALA, B: X.CALOR, C: X.CORES, D: X.SOM, E: f === 'E3' ? X.PEIXE : X.SEDE, F: f === 'F2' ? X.BACO : X.BAJAU, Q: X.SALA }[f[0]];
      bolhas.forEach((b, k) => { const v = (t * (0.16 + 0.1 * hash(k)) + hash(k * 7)) % 1, y = 0.2 + 10.4 * v; b.position.set(est + 5.6 * (hash(k * 3) - 0.5) + 0.12 * Math.sin(t * 2 + k), y, -3.2 + 0.7 * hash(k * 11)); b.scale.setScalar(Math.min(1, 8 * v, 8 * (1 - v)) + 0.001); });
      peixinhos.forEach((g, k) => { const L = 9, v = ((t * (0.5 + 0.1 * k) + k * 2.6) % L), dir = k % 2 ? -1 : 1; g.visible = !em('B1', 'B2', 'E3', 'C2', 'F1'); g.position.set(est + dir * (v - L / 2), 4.9 + 0.55 * k + 0.1 * Math.sin(t * 2 + k), -0.9 - 0.3 * k); g.rotation.set(0, dir > 0 ? PI / 2 : -PI / 2, 0); }); PEIXINHO.animar('Nadar', t);

      // ---------- SALA ----------
      const naSala = em('A1', 'A2', 'A3', 'Q1'); BALEIA.g.visible = naSala; TARTARUGA.g.visible = naSala;
      if (naSala) {
        const fim = f === 'Q1', bx = fim ? lerp(4.6, -4.4, entre(t, T('Q1') - 0.4, T('fim') + 1.8)) : lerp(-5.6, 3.6, entre(t, T('A2.3') - 0.9, T('B1') + 0.2)); BALEIA.g.position.set(bx, 1.5 + 0.12 * Math.sin(t * 1.4), -6.2); BALEIA.g.rotation.y = fim ? -PI / 2 : PI / 2; BALEIA.animar('Nadar', t * 0.8);
        TARTARUGA.g.position.set(lerp(2.7, -2.7, entre(t, fim ? T('Q1') - 0.5 : 0, fim ? T('fim') + 1.7 : T('B1'))), 5.6 + 0.1 * Math.sin(t * 1.3), -0.6); TARTARUGA.g.rotation.y = -PI / 2; TARTARUGA.animar('Nadar', t);
        REG('casa', 0, 2.4, -2, 1.7); REG('sofa', 0, 0.55, -1.1, 0.8); REG('baleia', clamp(bx, -0.9, 0.9), 2.5, -6.2, 0.9);
        if (f === 'A1') mascote(t, 0, 0.95 + 0.25 * Math.sin(t * 1.2), 0.75, { cara: t < T('A1:respirasse') ? 'surpreso' : 'rindo', d: 1.5 + 0.35 * Math.sin(t * 4), e: 1.5 + 0.35 * Math.sin(t * 4), nada: 1 });
        else if (f === 'A2') { const k = ease(t, T('A2.3') - 0.1, T('A2.3') + 0.35); mascote(t, lerp(0, -0.95, k), 0.95 * (1 - ease(t, T('A2') - 0.1, T('A2') + 0.45)), 0.75, { cara: 'rindo', d: lerp(1.7, 2.3, k), e: 0.4, ry: 0.35 * k }); }
        else if (f === 'A3') { const k = ease(t, T('A3.2'), T('A3.2') + 0.3); mascote(t, -0.95 + 0.95 * ease(t, T('A3') - 0.05, T('A3') + 0.6), 0, 0.75, { cara: k > 0.5 ? 'chocado' : 'feliz', d: 0.3 + 0.7 * k, e: 0.3 + 0.7 * k, ry: 0.35 * (1 - ease(t, T('A3'), T('A3') + 0.5)) }); }
        else mascote(t, 0, 0, 0.75, { cara: 'rindo', d: t > T('Q1.3') ? 2.45 + 0.35 * Math.sin(t * 8) : 1.1, e: 0.35 });
      }

      // ---------- CALOR ----------
      const nB = em('B1', 'B2'); MALU.g.visible = vidro.visible = aro.visible = nB; calorA.forEach((q) => { q.visible = false; }); calorB.visible = false;
      if (nB) {
        const xm = X.CALOR - 0.95, frio = ease(t, T('B1.3'), T('B2:tremer')), k0 = ease(t, T('B1:rouba'), T('B1:rouba') + 0.5), some = 1 - ease(t, T('B2.2') + 0.3, T('B2.2') + 1.1); MALU.animar('Acenar', t * 0.8);
        calorA.forEach((q, k) => { const v = (t * 0.62 + (k * 7 % 25) / 25) % 1, a = -0.35 + k / 24 * (PI + 0.7); q.visible = k0 * some > 0.03; q.position.set(xm + (0.7 + 0.27 * v) * Math.cos(a), 1.05 + (0.95 + 0.6 * v) * Math.sin(a), 0.1); q.scale.setScalar(Math.max(0.001, k0 * some * Math.min(1, 6 * v, 3.5 * (1 - v)))); });
        { const v = ((t - T('B1')) * 0.24) % 1; calorB.visible = true; calorB.position.set(XB + 0.42, 1.0 + 0.62 * v, 0.42); calorB.scale.setScalar(Math.max(0.001, Math.min(1, 6 * v, 5 * (1 - v)))); }
        const tr = f === 'B2' ? ease(t, T('B2.2') - 0.2, T('B2.2') + 0.3) : 0; pele.color.copy(PELE).lerp(FRIO, 0.8 * frio); mascote(t, xm + 0.014 * tr * Math.sin(t * 24), 0, 0, { cara: frio > 0.35 ? 'chocado' : 'surpreso', d: 0.35, e: 0.35, dx: -0.95 * tr, ex: -0.95 * tr });
        placa('25×', xm + 0.1, 2.5, 0.6, pop(entre(t, T('B1.3'), T('B1.3') + 0.3)) * some * (f === 'B1' ? 1 : 1 - ease(t, T('B2') - 0.05, T('B2') + 0.2)), 0.5); REG('calor', xm, 1.5, 0.5, 0.95); REG('bolha', XB, 1.0, 0, 1.0);
      }

      // ---------- CORES ----------
      feixes.forEach((q) => { q.m.visible = f === 'C2'; }); MACA.g.visible = f === 'C2'; gotas3.forEach((q) => { q.visible = false; });
      if (f === 'C1') { const u = ease(t, T('C1:verde') - 0.12, T('C1:verde') + 0.5), k = pop(entre(t, T('C1.2'), T('C1.2') + 0.3)); mascote(t, X.CORES, 0, 0, { cara: u > 0.3 ? 'chocado' : 'surpreso', d: 2.62, e: 0.3, cab: 0.28 }); m.g.updateMatrixWorld(true); const h = mao(); gotas3.forEach((q, j) => { const v = j ? u : k; q.visible = v > 0.02; const a = (j - 1) * PI / 5, r = j ? 0.3 * u : 0; q.position.set(h.x + r * Math.cos(a), h.y + 0.2 + r * Math.sin(a) + 0.1 * u + 0.015 * Math.sin(t * 3 + j), h.z + 0.08); q.scale.setScalar(Math.max(0.001, v * (j ? 0.75 * clamp(3 * u - 1.2) : 0.75 + 0.7 * u))); }); REG('dedo', h.x, h.y + 0.1, h.z, 0.3); }
      if (f === 'C2') {
        const desce = lerp(9.6, 0.05, entre(t, T('C2') - 0.1, T('C2:azul') + 0.1)); feixes.forEach((q) => { q.m.scale.y = Math.max(0.01, 9.6 - Math.max(q.fim, desce)); });
        const my = lerp(7.6, 1.2, entre(t, T('C2') - 0.1, T('C2:azul') + 0.2)), v = 1 - clamp((my - 4.4) / 1.9); MACA.g.position.set(X.CORES - 0.72, my, -0.1); MACA.g.rotation.set(0, t * 0.8, 0.12 * Math.sin(t * 2)); mMaca.forEach((q) => q.m.color.copy(q.c).lerp(CINZA, 0.86 * v)); mascote(t, X.CORES + 1.05, 0, 0.5, { s: 0.62, cara: 'surpreso', d: 0.3, e: 2.2, ry: -0.3 }); REG('cores', X.CORES + 0.45, 4.6, -1.2, 2.0);
      }

      // ---------- SOM ----------
      const nD = em('D1', 'D2'); NINA.g.visible = nD; aneis.forEach((a) => { a.visible = false; });
      if (nD) {
        const y = 1.32, x0 = XN - 0.5, x1 = XM + 0.62; NINA.animar('Acenar', t); aneis.forEach((a, k) => { const v = (t * (f === 'D2' ? 1.0 : 0.6) + k / 4) % 1; a.visible = true; a.position.set(lerp(x0, x1, v), y, -0.1 + 0.2 * v); a.scale.setScalar(0.45 + 0.6 * v); a.material.opacity = Math.min(1, 6 * v, 4 * (1 - v)); });
        const q = f === 'D1', giro = q ? 0.75 * Math.sin((t - T('D1')) * 3.1) * ease(t, T('D1'), T('D1') + 0.4) * (1 - ease(t, T('D2') - 0.35, T('D2'))) : 0; mascote(t, XM, 0, 0, { cara: 'surpreso', d: q ? 0.95 : 0.3, e: q ? 0.95 : 0.3, cab: giro });
        placa('?', XM, 2.45, 0.5, q ? pop(entre(t, T('D1.2'), T('D1.2') + 0.3)) : 0, 0.6); if (!q) placa('4×', X.SOM + 0.2, 2.45, 0.5, pop(entre(t, T('D2.2'), T('D2.2') + 0.3)) * (1 - ease(t, T('D2.4') - 0.3, T('D2.4') - 0.05)), 0.6);
        if (!q && t > T('D2.4')) { const u = ease(t, T('D2.4'), T('D2.4') + 0.35); orelhas.forEach((s, k) => { s.visible = true; s.position.set(XM + (k ? 0.44 : -0.44), 1.3, 0.45); s.scale.setScalar(0.62 * u); s.material.opacity = 0.95; }); }
        REG('amiga', XN, 0.8, -0.3, 0.8); REG('som', X.SOM + 0.2, y, 0, 0.5);
      }

      // ---------- SEDE ----------
      const nE = em('E1', 'E2'); copo.visible = nE; gotas.forEach((q) => { q.visible = false; });
      if (nE) {
        const bebe = ease(t, T('E2') + 0.1, T('E2.2')), seca = ease(t, T('E2.2') - 0.1, T('E3') - 0.2), xm = X.SEDE - 0.8, ap = pop(entre(t, T('E1.2') - 0.25, T('E1.2') + 0.15)); copo.scale.setScalar(Math.max(0.001, 0.86 * ap)); agua.scale.y = 1 - 0.55 * bebe; pele.color.copy(PELE).lerp(SECO, 0.8 * seca);
        mascote(t, xm, 0, 0, { cara: f === 'E1' ? (t > T('E1.2') ? 'triste' : 'surpreso') : 'triste', d: f === 'E1' ? 0.9 : 1.25, e: 0.3, larg: 1 - 0.24 * seca, ry: 0.25 });
        if (f === 'E2') gotas.forEach((q, k) => { const v = (t * 0.7 + k / 16) % 1, a = (k * 5 % 16) / 16 * 2 * PI, r = 0.5 + 0.55 * v; q.visible = seca > 0.02; q.position.set(xm + r * Math.cos(a) * 0.85, 0.85 + 1.15 * r * Math.sin(a), 0.42); q.scale.setScalar(Math.max(0.001, Math.min(1, 4 * seca) * Math.min(1, 6 * v, 4 * (1 - v)))); });
        REG('copo', XC, 0.8, 0, 0.75); REG('gotas', xm, 1, 0.4, 0.9);
      }
      PEIXE.g.visible = f === 'E3'; salPeixe.forEach((q) => { q.visible = false; });
      if (f === 'E3') { const px = X.PEIXE + 1.6 * (1 - ease(t, T('E3') - 0.1, T('E3') + 0.6)), py = 1.1 + 0.08 * Math.sin(t * 2); PEIXE.g.position.set(px, py, 0); PEIXE.g.rotation.y = -PI / 2 + 0.25; PEIXE.animar('Nadar', t * 0.9); salPeixe.forEach((q, k) => { const v = (t * 0.5 + k / 10) % 1, liga = ease(t, T('E3.2') - 0.1, T('E3.2') + 0.3); q.visible = liga > 0.02; q.position.set(px - 0.66 + 1.7 * v, py + 0.78 + 0.62 * v * [0.9, -0.5, 0.2][k % 3], 0.72 + 0.5 * v); q.rotation.set(t * 2 + k, t * 1.4 + k, 0); q.scale.setScalar(Math.max(0.001, liga * Math.min(1, 7 * v, 4 * (1 - v)))); }); REG('peixe', px, py + 0.7, 0, 0.9); REG('sal', px + 0.2, py + 0.8, 0.8, 0.6); }

      // ---------- BAJAU ----------
      mergulho.visible = BARCO.g.visible = f === 'F1';
      if (f === 'F1') { const u = entre(t, T('F1') - 0.2, T('F2')), y = lerp(8.6, 6.2, u); mergulho.position.set(X.BAJAU + lerp(0.7, -0.4, u), y, 0); mergulho.rotation.set(0, 0.15, 2.35); CRIS.animar('Correr', t * 0.7); BARCO.animar('Flutuar', t); oc.position.set(0, 0.55, 0.36); REG('bajau', mergulho.position.x, y, 0, 0.8); REG('barco', X.BAJAU + 0.6, 10.9, -2.6, 1.4); }

      // ---------- BAÇO ----------
      const nS = f === 'F2'; bV.g.visible = bJ.g.visible = nS; o2.flat().forEach((q) => { q.visible = false; });
      if (nS) { const b = 1 + 0.03 * Math.sin(t * 3.4); bV.g.position.y = 1.85; bJ.g.position.y = 2.38; bV.g.scale.setScalar(b); bJ.g.scale.setScalar(b * pop(entre(t, T('F2') - 0.05, T('F2') + 0.3)) + 0.001); o2.forEach((l, c) => l.forEach((q, k) => { const a = T('F2.3') - 0.15 + k * 0.05, u = entre(t, a, a + 0.25); q.visible = u > 0; q.scale.setScalar(Math.max(0.001, pop(u))); })); placa('+50%', XJ, 3.12, 0.4, pop(entre(t, T('F2.2'), T('F2.2') + 0.3)), 0.46); REG('baco', X.BACO, 1.8, 0, 1.3); }
    },
  };
  // o lugar da mão direita da tela, na posição de agora
  function mao() { const c = new THREE.Box3().setFromObject(m.ossos.BracoL); return V(c.max.x - 0.12, c.max.y - 0.12, (c.min.z + c.max.z) / 2); }
}
