// "Como é feito um foguete": uma linha de hangar clara, da chapa de alumínio até a base, com o mascote do canal e a Vila Coral.
// O plano.json só tem a câmera, os sons e os nomes (eventos falsos) que a conferência cobra.
//
// O palco, em metros (ver pecas.js): a linha corre em x, da esquerda para a direita, e a câmera olha do lado +z.
// Tudo é função de t (os quadros saem em qualquer ordem). A maquete é ilustrativa e não está em escala.
import { kit } from '../como_carro/fabrica.js';
import { bloco, criarCavalete, criarLupa } from '../como_feita_tv/fabrica.js';
import { X, FO, CH, criarCenario, criarFoguete, criarLata, criarChapa, criarFogo, criarTanques, criarVela, criarFatias, criarMotor, criarTermometro, criarCoifa, criarBase } from './pecas.js';
import { CURVAS } from '../../camera.js';
import { criarMascote } from '../mascote.js';
import { carregarVila } from '../vila_coral_3d/vila.js';
import { PALAVRAS } from './palavras_tempo.js';
import * as THREE_ from 'three';

// a caixa das pessoas do pacote sai menor do que elas são, então a escala vem da altura do modelo (6,5 unidades)
const GENTE = (altura) => ({ escala: altura / 6.5 }), va = (n, o) => carregarVila(THREE_, n, o);
const [EVA, LEO, TAINA, DAVI, GUI, OTTO, MARTELO, ARARA, ARARA2, CAPI, COQ, PALM, PRAIA, LATINHA] = await Promise.all([
  va('013-eva-mecanica', GENTE(1.75)), va('012-leo-mecanico', GENTE(1.75)), va('015-taina-engenheira', GENTE(1.75)), va('009-davi-professor', GENTE(1.8)), va('030-gui-crianca', GENTE(1.25)), va('022-otto-aposentado', GENTE(1.6)),
  va('141-martelo', { altura: 1.9 }), va('203-arara', { altura: 1.0 }), va('203-arara', { altura: 1.0 }), va('183-capivara', { altura: 1.0 }), va('061-coqueiro', { altura: 7 }), va('062-palmeira', { altura: 7 }), va('177-conjunto-de-praia', { altura: 2.7 }), va('155-refrigerante', { altura: 0.62 }),
]);

export function montar({ THREE, scene, tempo, registrar }) {
  const PI = Math.PI;
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), entre = (t, a, b) => clamp((t - a) / (b - a)), CS = CURVAS.suave, ease = (t, a, b) => CS(entre(t, a, b)), lerp = (a, b, e) => a + (b - a) * e;
  const pop = (x) => { x = clamp(x); const c = 1.7; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
  const janela = (t, a, b, din = 0.25, dout = 0.3) => CS(entre(t, a - din, a)) * (1 - CS(entre(t, b, b + dout)));
  const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }, V = (x, y, z) => new THREE.Vector3(x, y, z);
  const kt = kit(THREE), { mat, basico, malha, caixa, cil, tela, radial, grupo } = kt;

  // ---------- os tempos, presos à fala ----------
  const tt = {};
  for (const [n, v] of Object.entries({
    quase: 'A1.2', lat: 'A1.3', a2: 'A2', fab: 'A2.2', b1: 'B1', alu: 'B1:aluminio', raspa: 'B1:raspa', grade: 'B1.3', b2: 'B2', forte: 'B2.2', bate: 'B2:forte', b3: 'B3', dobra: 'B3:dobram', solda: 'B3.2', pino: 'B3.3', mist: 'B3.4',
    c1: 'C1', tanq: 'C1:tanques', comb: 'C1.2', oxi: 'C1.3', c2: 'C2', espaco: 'C2:espaco', nao: 'C2.2', sem: 'C2.3', fogo2: 'C2.4', apaga: 'C2:apaga', c3: 'C3', dez: 'C3:dez', nove: 'C3.2', isso: 'C3:isso', queimar: 'C3:queimar',
    d1: 'D1', tres: 'D1.2', graus: 'D1:graus', era: 'D1.3', derr: 'D1:derreter', d2: 'D2', gelado: 'D2:gelado', corre: 'D2.2', esfria: 'D2:esfria', e1: 'E1', conchas: 'E1.2', prot: 'E1.3', sat: 'E1:satelite',
    e2: 'E2', emp: 'E2:empilham', vai: 'E2.2', base: 'E2:base', alc: 'E2.3', f1: 'F1', dois: 'F1.2', um: 'F1.3', fogo: 'F1.4', f2: 'F2', esv: 'F2:esvaziou', joga: 'F2.2', segue: 'F2.3', leve: 'F2:leve', q1: 'Q1', dentro: 'Q1.2', praia: 'Q1.3', com: 'Q1.4', fim: 'fim',
  })) tt[n] = tempo(v, 'extra');
  const C = (n) => tt[n] - 0.001;

  // ---------- céu e luz: dia claro ----------
  scene.children.filter((o) => o.isPoints).forEach((o) => { o.visible = false; }); scene.children.filter((o) => o.isAmbientLight).forEach((o) => { o.intensity = 0.2; });
  scene.background = new THREE.Color('#A9DCFF'); scene.fog = new THREE.Fog(new THREE.Color('#CDE9FF'), 90, 700);
  scene.add(new THREE.HemisphereLight(0xEAF5FF, 0xC9BFAE, 0.98)); const sol = new THREE.DirectionalLight(0xFFF3DC, 1.18); sol.position.set(-40, 90, 70); scene.add(sol); const contra = new THREE.DirectionalLight(0xBFDFFF, 0.3); contra.position.set(60, 60, -40); scene.add(contra);
  const amb = tela(512, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#DDEBF7'); gr.addColorStop(0.5, '#9DB2C6'); gr.addColorStop(1, '#6E7B88'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = '#FFFFFF'; for (let i = 0; i < 8; i++) g.fillRect(i * 64 + 8, 34, 44, 10); });
  amb.mapping = THREE.EquirectangularReflectionMapping; scene.environment = amb;
  const texCeu = tela(8, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#1F7BE0'); gr.addColorStop(0.42, '#6CBDFA'); gr.addColorStop(0.5, '#D2EEFF'); gr.addColorStop(1, '#D2EEFF'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  const ceu = malha(new THREE.SphereGeometry(1500, 32, 24), new THREE.MeshBasicMaterial({ map: texCeu, side: THREE.BackSide, fog: false, depthWrite: false }), scene); ceu.renderOrder = -10;
  const terra = grupo(scene);                                       // tudo o que some quando a câmera está no espaço
  const mNuvem = mat('#FFFFFF', { roughness: 1, emissive: new THREE.Color('#DDEEFF'), emissiveIntensity: 0.35, fog: false });
  for (let i = 0; i < 18; i++) { const n = grupo(terra, [X.MONT - 50 + 200 * hash(i * 3.1), 30 + 46 * hash(i * 5.7), -150 - 60 * hash(i * 2.2)]); for (let j = 0; j < 6; j++) { const r = 5 + 5 * hash(i * 9 + j); malha(new THREE.SphereGeometry(r, 16, 12), mNuvem, n, [(j - 2.5) * 6 + 3 * hash(j + i), 2 * hash(j * 3 + i), 2 * hash(j * 5 + i)]).scale.y = 0.62; } }
  const cen = criarCenario(kt); terra.add(cen.g);

  // ---------- brilhos e plaquinhas ----------
  const texPonto = radial([[0, 'rgba(255,255,255,1)'], [0.35, 'rgba(255,255,255,0.85)'], [0.6, 'rgba(255,255,255,0.25)'], [1, 'rgba(255,255,255,0)']]);
  const texEstrela = tela(64, 64, (g) => { g.translate(32, 32); g.fillStyle = '#FFFFFF'; for (const a of [0, PI / 2, PI / 4, -PI / 4]) { g.save(); g.rotate(a); g.beginPath(); g.moveTo(-31, 0); g.lineTo(0, -4); g.lineTo(31, 0); g.lineTo(0, 4); g.closePath(); g.fill(); g.restore(); } });
  const sprite = (tex, cor, op = {}) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color: new THREE.Color(cor), transparent: true, depthWrite: false, fog: false, ...op })); s.visible = false; scene.add(s); return s; };
  const estrelas = Array.from({ length: 26 }, () => sprite(texEstrela, '#FFFFFF', { depthTest: false })); estrelas.forEach((s) => { s.renderOrder = 15; }); let nEst = 0;
  const estoura = (t, t0, p, raio, cor = '#FFFFFF', n = 8, tam = 0.5) => { const u = entre(t, t0, t0 + 0.5); if (u <= 0 || u >= 1) return; for (let i = 0; i < n && nEst < estrelas.length; i++) { const s = estrelas[nEst++], a = (i / n) * 2 * PI + 0.4; s.visible = true; s.material.color.set(cor); s.material.opacity = 1 - u * u; s.position.set(p.x + Math.cos(a) * raio * Math.sqrt(u), p.y + Math.sin(a) * raio * Math.sqrt(u), p.z + 0.1); s.scale.setScalar(tam * (1 - 0.6 * u)); } };
  const placa = (alt, w = 512, fonte = 118) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = 170; const g = cv.getContext('2d'), tx = new THREE.CanvasTexture(cv), s = sprite(tx, '#FFFFFF', { depthTest: false }); s.renderOrder = 20; let antes = null;
    const escreve = (texto) => { if (texto === antes) return; antes = texto; g.clearRect(0, 0, w, 170); g.fillStyle = '#17305E'; g.beginPath(); g.roundRect(8, 8, w - 16, 154, 60); g.fill(); g.lineWidth = 10; g.strokeStyle = '#FFC22E'; g.stroke(); g.font = `900 ${fonte}px Arial, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#FFFFFF'; g.fillText(texto, w / 2, 92); tx.needsUpdate = true; };
    return { s, escreve, por: (p, k) => { s.visible = k > 0.01; s.position.copy(p); s.scale.set(alt * k * w / 170, alt * k, 1); } }; };
  const M4 = new THREE.Matrix4(), Q0 = new THREE.Quaternion(), E0 = new THREE.Euler(), ZERO = V(0, 0, 0);

  // ---------- A: o foguete e a lata ----------
  const fo = criarFoguete(kt), la = criarLata(kt); scene.add(fo.g); fo.g.add(la.g); const fogo = criarFogo(kt, 0.72, 5.2), fogo2 = criarFogo(kt, 0.42, 2.8); fo.e1.add(fogo.g); fogo.g.position.y = 0.12; fo.e2.add(fogo2.g); fogo2.g.position.y = FO.Y3 - 0.62;
  malha(new THREE.CylinderGeometry(1.75, 1.9, 0.4, 64), mat('#FFFFFF', { roughness: 0.5 }), terra, [0, 0.2, 0]); malha(new THREE.TorusGeometry(1.77, 0.07, 14, 80), mat('#FF7A1A', { roughness: 0.45 }), terra, [0, 0.38, 0]).rotation.x = PI / 2;

  // ---------- B: a chapa e a fresa ----------
  const ch = criarChapa(kt), YC = 1.72, INC = -0.16, cv = criarCavalete(kt, CH.W + 0.3); cv.g.position.x = X.FRESA; terra.add(cv.g);
  const g0 = ch.nova(scene), g1 = ch.nova(scene), g2 = ch.nova(scene);
  const NT = CH.NX * CH.NY, tampas = new THREE.InstancedMesh(new THREE.BoxGeometry(CH.W / CH.NX, CH.H / CH.NY, 0.1), mat('#DCE7F2', { roughness: 0.3, metalness: 0.35 }), NT); tampas.frustumCulled = false; g0.add(tampas);
  const cel = (i) => { const l = Math.floor(i / CH.NX), c = l % 2 ? CH.NX - 1 - (i % CH.NX) : i % CH.NX; return [((c + 0.5) / CH.NX - 0.5) * CH.W, (0.5 - (l + 0.5) / CH.NY) * CH.H]; };
  const mTr = mat('#2B3B5E', { roughness: 0.6 }), mAm = mat('#FF7A1A', { roughness: 0.45 }), mAco = mat('#C9D6E4', { roughness: 0.25, metalness: 0.5 });
  const fre = grupo(terra), cabeca = grupo(fre), broca = grupo(cabeca); malha(bloco(THREE, 0.3, 3.6, 0.3, 0.06), mAm, fre, [0, 1.95, 0.95]); malha(bloco(THREE, 0.62, 0.56, 0.5, 0.1), mTr, cabeca, [0, 0, 0.72]); malha(new THREE.CylinderGeometry(0.15, 0.15, 0.3, 24), mAco, cabeca, [0, 0, 0.4]).rotation.x = PI / 2; malha(new THREE.CylinderGeometry(0.12, 0.12, 0.28, 24), mAco, broca, [0, 0, 0.18]).rotation.x = PI / 2; for (let i = 0; i < 3; i++) { const b = grupo(broca); b.rotation.z = i * 2 * PI / 3; malha(bloco(THREE, 0.1, 0.09, 0.2, 0.02), mAm, b, [0.13, 0, 0.12]); }
  caixa(X.FRESA - 2.1, X.FRESA + 2.1, 3.66, 3.9, 0.8, 1.1, mTr, terra); for (const s of [-1, 1]) caixa(X.FRESA + s * 2.1 - 0.12, X.FRESA + s * 2.1 + 0.12, 0, 3.9, 0.8, 1.1, mTr, terra);
  const NL = 60, lascas = new THREE.InstancedMesh(new THREE.TorusGeometry(0.06, 0.018, 6, 12, 4.4), mAco, NL); lascas.frustumCulled = false; scene.add(lascas); scene.add(MARTELO.g);

  // ---------- B3: o anel e o pino ----------
  const EA = 1.3, YA = 0.45 + CH.H * EA / 2, anel = grupo(scene, [X.ANEL, YA, 0]); anel.scale.setScalar(EA); const RA = ch.R * EA; malha(new THREE.CylinderGeometry(2.0, 2.15, 0.42, 64), mTr, terra, [X.ANEL, 0.21, 0]); malha(new THREE.TorusGeometry(2.02, 0.07, 14, 80), mAm, terra, [X.ANEL, 0.4, 0]).rotation.x = PI / 2;
  const pin = grupo(terra); malha(bloco(THREE, 0.5, 0.5, 0.62, 0.1), mAm, pin, [0, 0, 0.62]); const giraP = grupo(pin); malha(new THREE.CylinderGeometry(0.16, 0.2, 0.3, 24), mAco, giraP, [0, 0, 0.2]).rotation.x = PI / 2; for (let i = 0; i < 4; i++) { const b = grupo(giraP); b.rotation.z = i * PI / 2; malha(new THREE.BoxGeometry(0.05, 0.05, 0.26), mTr, b, [0.19, 0, 0.21]); } malha(bloco(THREE, 1.75, 0.26, 0.3, 0.06), mAm, pin, [1.0, 0, 0.78]);
  caixa(X.ANEL + 1.85, X.ANEL + 2.2, 0, 3.5, RA + 0.62, RA + 0.95, mTr, terra); const mFio = mat('#F4F9FF', { roughness: 0.2, metalness: 0.5, emissive: new THREE.Color('#9FC4F0'), emissiveIntensity: 0.4 }), fioS = malha(new THREE.CapsuleGeometry(0.045, 1, 6, 12), mFio, scene); const fag = Array.from({ length: 16 }, () => sprite(texPonto, '#FFD27A'));
  const lp = criarLupa(kt, 1.32); scene.add(lp.g); const uR = { uT: { value: 0 }, uK: { value: 0 } };
  malha(new THREE.CircleGeometry(1.3, 72), new THREE.ShaderMaterial({ uniforms: uR, vertexShader: 'varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: `uniform float uT, uK; varying vec2 vP; void main(){ float r = length(vP), a = atan(vP.y, vP.x), g = uK * 9.0 * exp(-r * 1.9); a += g * (1.0 + 0.06 * sin(uT * 3.0)); vec2 q = r * vec2(cos(a), sin(a)); float e = smoothstep(-0.02, 0.02, q.x); vec3 c = mix(vec3(0.20, 0.42, 0.86), vec3(0.93, 0.96, 1.0), e); c *= 0.9 + 0.1 * sin(r * 34.0 - uT * 6.0 * uK); c = mix(c, vec3(0.08, 0.13, 0.25), (1.0 - uK) * (1.0 - smoothstep(0.015, 0.03, abs(vP.x)))); gl_FragColor = vec4(c, 1.0); }` }), lp.dentro);
  const cabP = grupo(lp.dentro, [0, 0, 0.1]); malha(new THREE.CylinderGeometry(0.34, 0.34, 0.16, 40), mAm, cabP).rotation.x = PI / 2; malha(new THREE.CylinderGeometry(0.17, 0.2, 0.3, 6), mAco, cabP, [0, 0, 0.12]).rotation.x = PI / 2; for (let i = 0; i < 6; i++) { const b = grupo(cabP); b.rotation.z = i * PI / 3; malha(new THREE.BoxGeometry(0.1, 0.05, 0.06), mTr, b, [0.27, 0, 0.09]); }

  // ---------- C: os tanques, a vela e as dez fatias ----------
  const ta = criarTanques(kt); ta.g.position.set(X.TANQUE, 0, -0.3); terra.add(ta.g); const pC = placa(0.62, 860, 104), pO = placa(0.62, 700, 104);
  const ve = criarVela(kt); ve.g.position.set(X.VELA, 0, -0.2); terra.add(ve.g); const NA = 34, mBo = mat('#8FE3FF', { roughness: 0.15, transparent: true, opacity: 0.75, emissive: new THREE.Color('#2AA4E8'), emissiveIntensity: 0.4 }), bolas = Array.from({ length: NA }, (_, i) => malha(new THREE.SphereGeometry(0.075 + 0.04 * hash(i), 16, 12), mBo, scene)); const fumaca = Array.from({ length: 7 }, () => sprite(texPonto, '#7C8798'));
  const fa = criarFatias(kt); fa.g.position.set(X.DEZ, 0, -0.2); terra.add(fa.g); malha(new THREE.CylinderGeometry(1.7, 1.85, 0.4, 64), mat('#FFFFFF', { roughness: 0.5 }), terra, [X.DEZ, 0.2, -0.2]); malha(new THREE.TorusGeometry(1.72, 0.07, 14, 80), mAm, terra, [X.DEZ, 0.38, -0.2]).rotation.x = PI / 2;

  // ---------- D: o motor pendurado no banco de teste ----------
  const mo = criarMotor(kt), YM = 2.6; mo.g.position.set(X.MOTOR, YM, 0); terra.add(mo.g); const fogoM = criarFogo(kt, 1.24, 2.9, 1.06, 0.8); mo.g.add(fogoM.g); fogoM.g.position.y = 0.35; const nucleo = criarFogo(kt, 0.3, 1.9); mo.g.add(nucleo.g); nucleo.g.position.y = 2.15;
  for (const s of [-1, 1]) caixa(X.MOTOR + s * 2.45 - 0.17, X.MOTOR + s * 2.45 + 0.17, 0, 7.4, -0.9, -0.56, mTr, terra); caixa(X.MOTOR - 2.7, X.MOTOR + 2.7, 7.0, 7.45, -0.95, -0.4, mAm, terra); caixa(X.MOTOR - 0.2, X.MOTOR + 0.2, 6.9, 7.1, -0.6, 0.2, mTr, terra); malha(new THREE.CylinderGeometry(1.7, 1.5, 0.16, 48), mTr, terra, [X.MOTOR, 0.08, 0]);
  const te = criarTermometro(kt); terra.add(te.g); te.g.position.set(X.MOTOR + 1.75, 0.2, 1.7); te.g.scale.setScalar(0.86); const p3k = placa(0.66, 760, 112), pingos = Array.from({ length: 9 }, () => malha(new THREE.SphereGeometry(0.13, 18, 14), basico('#FF5A12'), scene));

  // ---------- E: a coifa, a montagem e a base ----------
  const co = criarCoifa(kt); co.g.position.set(X.COIFA, 0.35, 0); terra.add(co.g); malha(bloco(THREE, 6.2, 0.36, 3.2, 0.1), mat('#FFFFFF', { roughness: 0.5 }), terra, [X.COIFA, 0.18, 0]);
  const ba = criarBase(kt); scene.add(ba.carro); terra.add(ba.torre, ba.letreiro); ba.torre.position.set(X.BASE - 2.9, 0, -0.9); ba.letreiro.position.set(X.BASE + 0.5, 0, 6.0);
  const gui = grupo(terra, [X.MONT, 0, 0]); for (const s of [-1, 1]) caixa(s * 3.0 - 0.2, s * 3.0 + 0.2, 0, 12.6, -1.9, -1.5, mTr, gui); caixa(-3.3, 3.3, 12.2, 12.8, -2.0, -1.4, mAm, gui); const cabos = [0, 1, 2].map(() => malha(new THREE.CylinderGeometry(0.035, 0.035, 1, 8), mat('#232B3A'), scene)); caixa(-0.3, 0.3, 11.9, 12.3, -1.7, 0.2, mAm, gui);
  const verde = (v, x, z, s) => { const o = v.g.clone(true); o.position.set(x, 0, z); o.rotation.y = x * 2.3; o.scale.multiplyScalar(s); terra.add(o); };
  for (let i = 0; i < 20; i++) verde(i % 2 ? COQ : PALM, X.FIM + 3 + i * 5.2, -13 - 6 * hash(i * 1.7), 0.8 + 0.4 * hash(i));
  const p321 = placa(2.1, 300, 150), NS = 70, mFum = mat('#FFFFFF', { roughness: 1, emissive: new THREE.Color('#C9D3E0'), emissiveIntensity: 0.32 }), nuvens = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 18, 14), mFum, NS); nuvens.frustumCulled = false; scene.add(nuvens); const clar = sprite(texPonto, '#FFC46A', { blending: THREE.AdditiveBlending });
  const aves = [ARARA, ARARA2]; aves.forEach((v) => scene.add(v.g)); scene.add(CAPI.g);

  // ---------- F2: o espaço ----------
  const YE = 300, esp = grupo(scene); const texEsp = tela(2048, 1024, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#070B26'); gr.addColorStop(0.47, '#12245E'); gr.addColorStop(0.56, '#2C6BD8'); gr.addColorStop(1, '#2C6BD8'); c.fillStyle = gr; c.fillRect(0, 0, w, h); for (let i = 0; i < 1500; i++) { c.fillStyle = ['#FFFFFF', '#CFE2FF', '#FFE9B0'][i % 3]; c.globalAlpha = 0.5 + 0.5 * hash(i); c.beginPath(); c.arc(hash(i * 1.3) * w, hash(i * 2.7) * h * 0.5, 0.7 + 1.5 * hash(i * 5.1), 0, 2 * PI); c.fill(); } c.globalAlpha = 1; });
  malha(new THREE.SphereGeometry(900, 48, 32), new THREE.MeshBasicMaterial({ map: texEsp, side: THREE.BackSide, fog: false, depthWrite: false }), esp, [X.BASE, YE, 0]).renderOrder = -9;
  const texGl = tela(2048, 1024, (c, w, h) => { c.fillStyle = '#1C7FE0'; c.fillRect(0, 0, w, h); for (let i = 0; i < 220; i++) { const a = hash(i * 3.3) * w, b = hash(i * 1.9) * h; for (let j = 0; j < 7; j++) { c.fillStyle = j % 3 ? '#3FAF4F' : '#63C95F'; c.beginPath(); c.arc(a + 34 * (hash(i + j * 2.1) - 0.5), b + 30 * (hash(i * 2 + j) - 0.5), 6 + 11 * hash(i * j + 1), 0, 2 * PI); c.fill(); } } for (let i = 0; i < 520; i++) { const a = hash(i * 4.7) * w, b = hash(i * 6.1) * h; c.fillStyle = 'rgba(255,255,255,0.8)'; for (let j = 0; j < 6; j++) { c.beginPath(); c.arc(a + 5 * (j - 2.5), b + 4 * (hash(i + j) - 0.5), 2 + 3.4 * hash(i * 3 + j), 0, 2 * PI); c.fill(); } } });
  const globo = malha(new THREE.SphereGeometry(150, 96, 64), mat('#FFFFFF', { map: texGl, roughness: 0.8, fog: false, emissive: new THREE.Color('#0B3B7A'), emissiveIntensity: 0.4 }), esp, [X.BASE, YE - 172, -110]); globo.rotation.set(0.5, 0, PI / 2); malha(new THREE.SphereGeometry(153, 64, 48), new THREE.MeshBasicMaterial({ color: new THREE.Color('#8FD3FF'), transparent: true, opacity: 0.28, side: THREE.BackSide, fog: false }), esp, [X.BASE, YE - 172, -110]);

  // ---------- Q1: a porta do foguete e a praia ----------
  const porta = grupo(fo.e1); { const RP = FO.R + 0.012; malha(new THREE.CylinderGeometry(RP + 0.02, RP + 0.02, 1.85, 24, 1, true, -0.52, 1.04), mat('#FF7A1A', { roughness: 0.45, side: THREE.DoubleSide }), porta, [0, 1.72, 0]); malha(new THREE.CylinderGeometry(RP + 0.03, RP + 0.03, 1.62, 24, 1, true, -0.42, 0.84), basico('#13203F', { side: THREE.DoubleSide }), porta, [0, 1.7, 0]); malha(bloco(THREE, 1.1, 0.12, 0.7, 0.04), mAm, porta, [0, 0.82, 1.1]); for (let i = 0; i < 4; i++) malha(bloco(THREE, 0.8, 0.08, 0.26, 0.03), mAm, porta, [0, 0.1 + i * 0.19, 1.95 - i * 0.18]); }
  scene.add(PRAIA.g, OTTO.g, GUI.g); PRAIA.g.position.set(X.PRAIA + 1.6, 0, -0.7); PRAIA.g.rotation.y = -0.35; malha(new THREE.CylinderGeometry(1.9, 2.0, 0.12, 64), mat('#FFFFFF', { roughness: 0.5 }), terra, [X.PRAIA - 1.75, 0.06, -1.0]); scene.add(LATINHA.g);

  // ---------- gente ----------
  const S = 0.8, m = criarMascote(THREE, kt, { chave: false }); m.g.scale.setScalar(S); scene.add(m.g); const sM = cen.sombra(0.7, 0.5), sP = cen.sombra(0.7, 0.5); for (const v of [EVA, LEO, TAINA, DAVI]) scene.add(v.g);
  const abertura = (t) => { for (const [a, b] of PALAVRAS) { if (t < a) return 0; if (t <= b) { const u = (t - a) / Math.max(0.06, b - a); return Math.sin(PI * Math.min(1, u)) * (0.65 + 0.35 * Math.abs(Math.sin(t * 21))); } } return 0; };
  const piscada = (t) => { const f = (t + 0.7) % 3.1, g = (t + 2.3) % 7.3; return Math.max(f < 0.13 ? Math.sin(PI * f / 0.13) : 0, g > 0.2 && g < 0.33 ? Math.sin(PI * (g - 0.2) / 0.13) : 0); };
  scene.traverse((o) => { if (o.isMesh) for (const a of [].concat(o.material)) if (a.isMeshStandardMaterial) a.envMapIntensity = 0.36; });

  return {
    desenhar(t) {
      nEst = 0; estrelas.forEach((s) => { s.visible = false; }); const REG = (n, p, r) => registrar(n, p, r, true), est = (a, b) => t >= C(a) && t < C(b), noEsp = est('f2', 'q1'); terra.visible = !noEsp; esp.visible = noEsp; ceu.visible = !noEsp;

      // ---------- o foguete: onde ele está em cada parte ----------
      const G = fo.g; G.visible = true; G.scale.set(1, 1, 1); G.rotation.set(0, 0, 0); for (const p of [fo.e1, fo.e2, fo.ponta]) { p.position.set(0, 0, 0); p.rotation.set(0, 0, 0); p.visible = true; } fo.base.scale.setScalar(1); la.g.visible = false; porta.visible = false; fogo.por(t, 0); fogo2.por(t, 0); cabos.forEach((c) => { c.visible = false; }); ba.carro.visible = false; clar.visible = false;
      const YT = 0.8;                                               // o foguete em cima do carro
      if (t < C('b1')) {
        // a lata sobe pela pele, o foguete achata e a ponta sai para mostrar a tampa
        const k = ease(t, tt.quase + 0.1, tt.lat + 0.45), am = pop(entre(t, tt.lat + 0.1, tt.lat + 0.6)); G.position.set(0.55, 0.4, 0); la.g.visible = k > 0.001; la.uC.value = lerp(-3.6, 3.6, k); G.scale.set(lerp(0.86, 1.5, am), lerp(0.86, 0.62, am), lerp(0.86, 1.5, am)); G.rotation.y = lerp(-0.35, 0, k) + 0.04 * Math.sin(t * 2);
        fo.base.scale.setScalar(Math.max(0.01, 1 - ease(t, tt.quase + 0.05, tt.lat))); const s = ease(t, tt.quase + 0.45, tt.lat + 0.35); fo.ponta.position.set(1.0 * s * s, 3.4 * s, 0); fo.ponta.rotation.z = -0.5 * s; fo.ponta.scale.setScalar(1); fo.ponta.visible = s < 0.995; la.tampa.visible = k > 0.9;
        REG('foguete', V(0.55, 3.2, 0), 2.4); if (k > 0.5) REG('latinha', V(0.55, 2.6, 0), 1.9); estoura(t, tt.lat + 0.3, V(0.55, 4.2, 1.4), 2.2, '#FFE07A', 12, 0.7);
      } else if (t < C('alc') ) {
        // as três partes descem do guindaste, uma em cima da outra, e o carro leva tudo para a direita
        const d1 = 1, d2 = ease(t, tt.e2 - 0.05, tt.emp + 0.32), d3 = ease(t, tt.emp + 0.22, tt.vai - 0.02), rola = ease(t, tt.vai - 0.05, tt.alc + 0.5); G.position.set(X.MONT + 5.5 * rola, YT, 0); G.visible = ba.carro.visible = t >= C('e1'); ba.carro.position.set(G.position.x, 0, 0); ba.rodas.forEach((r) => { r.rotation.y = -5.5 * rola / 0.28; });
        fo.e2.position.y = 4.6 * (1 - d2); fo.ponta.position.y = 7.2 * (1 - d3) ; fo.ponta.visible = d2 > 0.35; [fo.e2, fo.ponta].forEach((p, i) => { const y0 = YT + p.position.y + (i ? FO.TOPO : FO.Y4), d = [d2, d3][i], vis = d < 0.999 && p.visible && t > C('e1'); cabos[i].visible = vis && (i || d3 < 0.05); const alto = 12.0; cabos[i].position.set(X.MONT, (alto + y0) / 2, 0); cabos[i].scale.y = Math.max(0.01, alto - y0); });
        if (est('e2', 'alc')) { REG('montagem', V(G.position.x, 4.6, 0), 2.6); REG('foguete', V(G.position.x, 4.6, 0), 2.4); } estoura(t, tt.emp + 0.3, V(X.MONT, YT + FO.Y3, 1), 1.5, '#FFFFFF', 8, 0.5); estoura(t, tt.vai - 0.04, V(X.MONT, YT + FO.Y4, 1), 1.5, '#FFE07A', 8, 0.5);
      } else if (t < C('f2')) {
        // em Alcântara: o carro chega, a contagem e a subida
        const ch2 = ease(t, tt.alc - 0.3, tt.f1 - 0.35), u = Math.max(0, t - tt.fogo - 0.04), y = 11 * u * u, liga = ease(t, tt.um + 0.15, tt.fogo + 0.05); G.position.set(lerp(X.BASE - 4.2, X.BASE, ch2) + 0.02 * liga * Math.sin(t * 60), YT + y, 0); ba.carro.visible = true; ba.carro.position.set(lerp(X.BASE - 4.2, X.BASE, ch2), 0, 0); ba.rodas.forEach((r) => { r.rotation.y = -4.2 * ch2 / 0.28; });
        fogo.por(t, liga); fogo.g.scale.set(1, lerp(0.18, 1.15, ease(t, tt.fogo - 0.05, tt.fogo + 0.35)), 1); clar.visible = liga > 0.05; clar.position.set(G.position.x, G.position.y - 0.4, 0.6); clar.scale.setScalar(7 * liga * (1 + 0.1 * Math.sin(t * 50))); clar.material.opacity = 0.6 * liga; REG('foguete', V(G.position.x, G.position.y + 4.2, 0), 2.6); if (liga > 0.2) REG('fogo', V(G.position.x, G.position.y - 0.8, 0), 1.0);
      } else if (t < C('q1')) {
        // lá em cima: a parte vazia se solta e cai girando; a de cima acende e vai embora
        const v = t - tt.f2, solta = Math.max(0, t - tt.joga - 0.05), ac = ease(t, tt.joga + 0.45, tt.segue + 0.1), so = Math.max(0, t - tt.segue); G.position.set(X.BASE, YE + 0.35 * Math.sin(v * 2) + 2.6 * so * so, 0); G.rotation.z = -0.16; const acaba = 1 - ease(t, tt.esv + 0.1, tt.joga - 0.1); fogo.por(t, acaba); fogo.g.scale.set(1, 1.1 * Math.max(0.05, acaba), 1);
        fo.e1.position.set(-0.5 * solta - 0.4 * solta * solta, -1.9 * solta - 3.6 * solta * solta - 2.6 * so * so, 0.4 * solta); fo.e1.rotation.set(0.5 * solta * solta, 0, 1.25 * solta * solta); fogo2.por(t, ac); fogo2.g.scale.set(1, 1.25 * Math.max(0.05, ac), 1); estoura(t, tt.joga + 0.03, V(X.BASE + 0.8, YE + 5.2, 1.2), 2.2, '#FFFFFF', 12, 0.7);
        REG('estagio', V(X.BASE + fo.e1.position.x, G.position.y + fo.e1.position.y + 2.6, 0), 2.2); REG('foguete', V(X.BASE + 1.1, G.position.y + 7, 0), 1.7);
      } else { G.position.set(X.PRAIA - 1.75, 0.12, -1.0); G.scale.setScalar(0.92); porta.visible = true; REG('dentro', V(X.PRAIA - 1.75, 1.7, -0.2), 0.9); REG('foguete', V(X.PRAIA - 1.75, 4, -1), 2); }
      LATINHA.g.visible = t < C('b1') || t >= C('q1');

      // ---------- B1: a fresa abre a grade ----------
      const u = t < C('b1') ? 0 : clamp((t - tt.raspa + 0.35) / (tt.grade + 0.75 - tt.raspa + 0.35)), n = u * NT, chega = ease(t, tt.b1 - 0.35, tt.alu - 0.1), i0 = Math.min(NT - 1, Math.floor(n)), a = cel(i0), b = cel(Math.min(NT - 1, i0 + 1)), f = n - i0, lig = u > 0 && u < 1;
      for (let i = 0; i < NT; i++) { const [x, y] = cel(i), q = 1 - clamp((n - i - 0.35) / 0.5); if (q <= 0.01) M4.compose(ZERO, Q0, ZERO); else M4.compose(V(x, y, 0.045 * q), Q0, V(1, 1, q)); tampas.setMatrixAt(i, M4); } tampas.instanceMatrix.needsUpdate = true; tampas.visible = t < C('b2') && !(t >= C('fab') && t < C('b1'));
      const bx = lig ? lerp(a[0], b[0], f) : u >= 1 ? 2.0 : -1.9, by = lig ? lerp(a[1], b[1], f) : u >= 1 ? -0.4 : 0.75, fx = u >= 1 ? lerp(a[0], 1.95, ease(t, tt.grade + 0.75, tt.b2)) : bx; fre.position.set(X.FRESA + fx, 0, 0); cabeca.position.set(0, YC + by * Math.cos(INC), 0.12 - by * Math.sin(-INC) * -1 * -1); broca.rotation.z = t * 42;
      for (let i = 0; i < NL; i++) { const c = i / NL * 1.0, vida = ((t * 1.7 + c) % 1), t0 = t - vida / 1.7, un = clamp((t0 - tt.raspa + 0.35) / (tt.grade + 0.75 - tt.raspa + 0.35)); if (un <= 0.005 || un >= 0.995 || !est('b1', 'b2')) { M4.compose(ZERO, Q0, ZERO); } else { const [cx, cy] = cel(Math.min(NT - 1, Math.floor(un * NT))), s = vida / 1.7; M4.compose(V(X.FRESA + cx + 2.4 * (hash(i) - 0.5) * s * 1.6, Math.max(0.05, YC + cy + 1.6 * hash(i * 3) * s - 5.5 * s * s), 0.3 + 2.4 * hash(i * 5) * s), Q0.setFromEuler(E0.set(t * 9 + i, i, t * 7)), V(1, 1, 1)); Q0.identity(); } lascas.setMatrixAt(i, M4); } lascas.instanceMatrix.needsUpdate = true;

      // ---------- a chapa: no cavalete, na mão do mascote, dobrando e virando anel ----------
      const vista = t >= C('fab') && t < C('b1'), noC = t < C('b2'), noL = est('b2', 'b3'), sobe = ease(t, tt.b2 - 0.02, tt.b2 + 0.32), batida = t - tt.bate - 0.05, treme = batida > 0 ? Math.exp(-batida * 7) * Math.sin(batida * 46) : 0;
      const dob = vista ? 1 : t < C('b3') ? 0 : ease(t, tt.dobra - 0.12, tt.solda - 0.05), jun = vista ? 1 : t < C('b3') ? 0 : ease(t, tt.solda - 0.12, tt.solda + 0.4); ch.curva(dob); g1.visible = g2.visible = (vista || t >= C('b3')) && jun > 0.001;
      if (noC && !vista) { g0.position.set(lerp(X.FRESA - 4.2, X.FRESA, chega), YC, 0.12); g0.rotation.set(INC, 0, 0); g0.scale.setScalar(1); }
      else if (noL) { g0.position.set(X.FRESA + 0.02 * treme, lerp(YC, 2.95, sobe) + 0.05 * Math.sin(t * 7) * sobe * (batida < 0 ? 1 : 0) - 0.06 * Math.abs(treme), lerp(0.12, 2.0, sobe)); g0.rotation.set(INC * (1 - sobe), 0, 0.03 * treme); g0.scale.setScalar(1); }
      if (est('b1', 'b3')) { REG('chapa', g0.position.clone(), 1.4); if (u > 0.02) REG('fresa', V(X.FRESA + fx, cabeca.position.y, 0.6), 0.5); if (u > 0.45) REG('grade', g0.position.clone(), 1.4); }
      MARTELO.g.visible = noL && t > tt.forte - 0.4; if (MARTELO.g.visible) { const e = ease(t, tt.forte - 0.38, tt.forte + 0.02), hit = entre(t, tt.bate - 0.16, tt.bate + 0.05), volta = batida > 0 ? Math.sin(Math.min(1, batida / 0.75) * PI) : 0; MARTELO.g.position.set(X.FRESA + lerp(4.4, 2.55, e) + 0.35 * volta, 2.35 + 0.2 * volta, 2.1); MARTELO.g.rotation.set(0, 0, lerp(-0.55, 0.62, hit * hit) - 0.75 * volta); REG('martelo', V(X.FRESA + 1.7, 3.4, 2.1), 0.7); estoura(t, tt.bate + 0.05, V(X.FRESA + 1.32, 3.75, 2.4), 1.2, '#FFD23E', 10, 0.6); }
      if (vista || t >= C('b3')) { // a base do anel: cada chapa a um terço de volta; a emenda fica na frente
        const ve2 = vista ? 1 : ease(t, tt.b3 - 0.3, tt.dobra - 0.1), z0 = lerp(0.9, 0, jun); const arr = (g, ang, dx, k) => { const q = ang; g.position.set(X.ANEL + dx + (-ch.R * Math.sin(q)) * EA * 1, YA, -ch.R * Math.cos(q) * EA + z0); g.rotation.set(0, q, 0); g.scale.setScalar(EA * k); };
        arr(g0, 0, -5 * (1 - ve2), 1); arr(g1, 2 * PI / 3, -3.4 * (1 - jun), Math.min(1, jun * 3)); arr(g2, -2 * PI / 3, 3.4 * (1 - jun), Math.min(1, jun * 3)); if (est('b3', 'c1')) REG('anel', V(X.ANEL, YA, 0), 1.6);
      }
      const sol2 = t < C('b3') ? 0 : ease(t, tt.solda + 0.42, tt.mist + 0.75), yS = 0.55 + (CH.H * EA - 0.15) * sol2, noS = est('b3', 'c1'), solda = noS && sol2 > 0 && sol2 < 0.995; pin.position.set(X.ANEL + lerp(0.9, 0, ease(t, tt.solda, tt.solda + 0.4)) * (t < C('solda') ? 1 : 1), Math.max(0.6, yS), RA + 0.02 + 0.5 * (1 - ease(t, tt.solda + 0.1, tt.solda + 0.42))); giraP.rotation.z = t * 30;
      fioS.visible = noS && sol2 > 0.02; fioS.position.set(X.ANEL, (0.55 + yS) / 2, RA + 0.03); fioS.scale.y = Math.max(0.05, yS - 0.55); fag.forEach((s, i) => { const v = (t * 3 + hash(i)) % 1, an = hash(i * 7) * 2 * PI; s.visible = solda; s.position.set(X.ANEL + 0.7 * v * Math.cos(an), pin.position.y + 0.7 * v * Math.sin(an) - 0.4 * v * v, RA + 0.25 + 0.3 * v); s.scale.setScalar(0.16 * (1 - v)); });
      const kL = noS ? pop(entre(t, tt.pino - 0.35, tt.pino + 0.02)) : 0; lp.g.visible = kL > 0.01; lp.g.position.set(X.ANEL + 0.1, 4.75, 1.4); lp.g.scale.setScalar(Math.max(0.01, kL)); uR.uT.value = t; uR.uK.value = ease(t, tt.mist - 0.2, tt.mist + 0.6); cabP.rotation.z = t * 15 * 1; if (noS) { if (sol2 > 0) REG('solda', V(X.ANEL, pin.position.y, RA), 0.6); if (kL > 0.4) { REG('pino', V(X.ANEL + 0.1, 4.75, 1.4), 1.3); REG('mistura', V(X.ANEL + 0.1, 4.75, 1.4), 1.3); } }

      // ---------- C1: os tanques enchem ----------
      const nC = t < C('c1') ? 0 : ease(t, tt.comb - 0.12, tt.comb + 0.75), nO = t < C('c1') ? 0 : ease(t, tt.oxi - 0.12, tt.oxi + 0.6); ta.comb.u.uN.value = lerp(-1.25, 0.72, nC); ta.oxi.u.uN.value = lerp(-1.25, 0.72, nO); ta.comb.u.uT.value = ta.oxi.u.uT.value = t; const noC1 = est('c1', 'c2'), kC = noC1 ? pop(entre(t, tt.comb - 0.02, tt.comb + 0.28)) * (1 - entre(t, tt.oxi - 0.1, tt.oxi + 0.02)) : 0, kO = noC1 ? pop(entre(t, tt.oxi, tt.oxi + 0.28)) : 0; pC.escreve('COMBUSTÍVEL'); pO.escreve('OXIGÊNIO'); pC.por(V(X.TANQUE, 2.35, 0.7), kC); pO.por(V(X.TANQUE, 5.0, 0.7), kO);
      if (noC1) { REG('tanques', V(X.TANQUE, 3.6, 0), 2.2); if (nC > 0.05) REG('combustivel', V(X.TANQUE, 2.3, 0), 1.1); if (nO > 0.05) REG('oxigenio', V(X.TANQUE, 4.95, 0), 1.1); }

      // ---------- C2: sem ar, a vela apaga ----------
      const noV = est('c2', 'c3'), kE = noV ? pop(entre(t, tt.espaco - 0.1, tt.espaco + 0.3)) : 0; ve.espaco.visible = kE > 0.01; ve.espaco.scale.setScalar(Math.max(0.01, kE)); const vida = noV ? 1 - ease(t, tt.fogo2 - 0.1, tt.apaga + 0.22) : 1; ve.chama.visible = vida > 0.02; ve.chama.scale.set(Math.max(0.02, vida) * (1 + 0.05 * Math.sin(t * 23)), Math.max(0.02, vida) * (1 + 0.1 * Math.sin(t * 17)), Math.max(0.02, vida)); ve.chama.rotation.z = 0.07 * Math.sin(t * 9); ve.halo.scale.setScalar(3.4 * vida + 0.01); ve.halo.material.opacity = 0.75 * vida;
      bolas.forEach((o, i) => { const an = hash(i * 1.7) * 2 * PI, r = 0.45 + 0.6 * hash(i * 2.3), y0 = 1.2 + 2.4 * hash(i * 3.7), s = Math.max(0, t - tt.nao - 0.75 * hash(i * 5.3)) * 2.0; o.visible = noV && s < 1.6; const x0 = r * Math.cos(an) + 0.08 * Math.sin(t * 3 + i), z = 0.5 * r * Math.sin(an) + 0.35; const e = Math.min(1, s); o.position.set(X.VELA + lerp(x0, 0, e * e) + (s > 1 ? 2.6 * (s - 1) * (hash(i) - 0.3) : 0), lerp(y0, 4.7, e * e) + (s > 1 ? 2.8 * (s - 1) : 0), z * (1 - e) + 0.1); });
      fumaca.forEach((s, i) => { const v = (t - tt.apaga - 0.1 - i * 0.09); s.visible = noV && v > 0 && v < 1.2; s.position.set(X.VELA + 0.12 * Math.sin(i * 2 + v * 5), 2.6 + 1.1 * v, 0.4); s.scale.setScalar(0.3 + 0.5 * v); s.material.opacity = 0.55 * (1 - v / 1.2); }); if (noV) { REG('vela', V(X.VELA, 2.3, 0), 1.1); if (kE > 0.3) REG('espaco', V(X.VELA, 3.0, -1.8), 2.2); REG('ar', V(X.VELA, 3.0, 0.3), 1.2); }

      // ---------- C3: nove fatias em dez ----------
      const noF = est('c3', 'd1'); fa.fatias.forEach((q, i) => { const k = t < C('c3') ? 1 : ease(t, tt.c3 - 0.25 + i * 0.075, tt.c3 + 0.12 + i * 0.075), h = noF && i < 9 && t > tt.nove - 0.05 + i * 0.1, p = noF && i < 9 ? janela(t, tt.nove + i * 0.1, tt.nove + 0.05 + i * 0.1, 0.05, 0.2) : 0; q.g.position.y = q.y + 6 * (1 - k); q.g.visible = k > 0.01; q.g.scale.set(1 + 0.12 * p, 1, 1 + 0.12 * p); const mp = h ? fa.quente : fa.branca; if (q.m.map !== mp) q.m.map = mp; });
      if (noF) { REG('dez', V(X.DEZ, 3.6, 0), 2.5); if (t > tt.nove) REG('nove', V(X.DEZ, 3.2, 0), 2.3); estoura(t, tt.queimar, V(X.DEZ, 3.4, 1.6), 2.6, '#FFD23E', 12, 0.8); }

      // ---------- D: o motor esquenta, quase derrete, e o frio salva ----------
      const noD1 = est('d1', 'd2'), noD2 = est('d2', 'e1'), noD = noD1 || noD2, frio = noD2 ? ease(t, tt.corre + 0.1, tt.esfria + 0.35) : 0, quente = noD ? (noD1 ? 0.75 * ease(t, tt.tres - 0.2, tt.graus + 0.3) + 0.25 * ease(t, tt.era, tt.derr + 0.2) : 1 - frio) : 0, derrete = noD1 ? ease(t, tt.era + 0.05, tt.derr + 0.65) : noD2 ? 1 - ease(t, tt.d2 - 0.02, tt.d2 + 0.45) : 0;
      mo.u.uH.value = quente; mo.u.uM.value = derrete; mo.u.uT.value = t; mo.u.uF.value = noD2 ? 1.02 * ease(t, tt.gelado - 0.1, tt.corre + 0.7) : 0; const abre = noD2 ? ease(t, tt.d2 + 0.1, tt.gelado + 0.1) : 0; mo.frente.position.set(2.2 * abre, -0.4 * abre * abre, 1.6 * abre); mo.frente.rotation.y = 0.9 * abre; mo.frente.visible = abre < 0.98; mo.frente.scale.setScalar(Math.max(0.01, 1 - ease(t, tt.gelado - 0.15, tt.gelado + 0.1) * (noD2 ? 1 : 0)));
      const kf = noD ? pop(entre(t, tt.d1 - 0.1, tt.d1 + 0.35)) : 0; fogoM.por(t, kf); fogoM.g.scale.set(1, 0.95 + 0.04 * Math.sin(t * 40), 1); nucleo.por(t + 3, noD2 ? kf : 0); const nT = noD ? (noD1 ? lerp(0.1, 1, ease(t, tt.d1 + 0.2, tt.graus)) : lerp(1, 0.2, frio)) : 0.1; te.nivel(nT + (nT > 0.95 ? 0.02 * Math.sin(t * 50) : 0)); te.mQ.color.set(frio > 0.5 ? '#1E90FF' : '#FF2A2A'); te.g.visible = noD; te.g.rotation.z = nT > 0.95 ? 0.03 * Math.sin(t * 45) : 0;
      const k3 = noD1 ? pop(entre(t, tt.tres - 0.05, tt.tres + 0.25)) : 0; p3k.escreve(`${(Math.round(3300 * clamp(nT) / 50) * 50).toLocaleString('pt-BR')} °C`); p3k.por(V(X.MOTOR + 1.1, 4.1, 1.9), k3); pingos.forEach((p, i) => { const v = ((t * 1.5 + hash(i)) % 1), an = (i / 9) * PI - PI; p.visible = noD && derrete > 0.35; p.position.set(X.MOTOR + 1.45 * Math.cos(an), YM - 0.7 * derrete - 2.0 * v * v, 0.9 * Math.abs(Math.sin(an)) + 0.4); p.scale.set(1, 1.5, 1); p.scale.multiplyScalar(0.6 + 0.6 * hash(i * 3)); });
      if (noD) { REG('motor', V(X.MOTOR, YM + 1.6, 0), 1.9); if (k3 > 0.3) REG('termometro', V(X.MOTOR + 1.75, 2.0, 1.7), 0.85); if (derrete > 0.1) REG('derrete', V(X.MOTOR, YM, 0), 1.4); if (abre > 0.3) REG('canais', V(X.MOTOR, YM + 1.5, 0.6), 1.6); }

      // ---------- E1: as conchas fecham em volta do satélite ----------
      const noE1 = est('e1', 'e2'), fecha = t < C('e1') ? 0 : ease(t, tt.prot + 0.05, tt.sat + 0.62), af = lerp(1.75, 0, fecha) * (0.35 + 0.65 * (t < C('e1') ? 1 : ease(t, tt.e1 - 0.2, tt.conchas + 0.1))); co.conchas.forEach((c, i) => { c.position.x = (i ? -1 : 1) * af; c.position.y = 0.24; c.rotation.y = 0; }); co.sat.position.y = 0.3 + 0.05 * Math.sin(t * 3); co.sat.rotation.y = 0.35 * Math.sin(t * 1.5) * (1 - fecha); co.sat.scale.setScalar(1.25 * (t < C('e1') ? 1 : pop(entre(t, tt.e1 - 0.2, tt.e1 + 0.2)))); if (noE1) { REG('coifa', V(X.COIFA, 2.6, 0), 2.2); if (fecha < 0.97) REG('satelite', V(X.COIFA, 1.9, 0), 1.0); else REG('satelite', V(X.COIFA, 1.9, 0), 0.9); estoura(t, tt.sat + 0.55, V(X.COIFA, 3.0, 1.5), 1.8, '#FFFFFF', 10, 0.6); }

      // ---------- E2.3 e F1: a base, a contagem e a fumaça ----------
      if (est('alc', 'f2')) REG('alcantara', V(X.BASE + 0.5, 0.8, 6.0), 1.5); ba.bracos.forEach((b) => { b.rotation.y = 1.25 * ease(t, tt.dois, tt.um + 0.3) + 1.3 * (1 - ease(t, tt.f1 - 0.5, tt.f1 - 0.1)) * (t < tt.dois ? 1 : 0); });
      const num = est('f1', 'fogo') ? (t < C('dois') ? '3' : t < C('um') ? '2' : '1') : null; if (num) { const t0 = num === '3' ? tt.f1 : num === '2' ? tt.dois : tt.um; p321.escreve(num); p321.por(V(X.BASE + 2.0, 6.3, 1.5), pop(entre(t, t0 - 0.02, t0 + 0.2))); REG('contagem', V(X.BASE + 2.0, 6.3, 1.5), 0.9); } else p321.por(ZERO, 0);
      const tf = t - tt.um - 0.25; for (let i = 0; i < NS; i++) { const v = tf - 0.012 * i; if (v <= 0 || !est('f1', 'f2')) M4.compose(ZERO, Q0, ZERO); else { const an = hash(i * 1.9) * 2 * PI, d = (1.2 + 7.5 * hash(i * 3.3)) * (1 - Math.exp(-v * 1.9)), r = (0.35 + 0.95 * hash(i * 5.9)) * (1 - Math.exp(-v * 3.2)); M4.compose(V(X.BASE + d * Math.cos(an), 0.3 + r * 0.6 + 0.9 * v * hash(i * 7), d * 0.55 * Math.sin(an) - 0.6), Q0, V(r, r * 0.82, r)); } nuvens.setMatrixAt(i, M4); } nuvens.instanceMatrix.needsUpdate = true;
      aves.forEach((v, i) => { const q = t >= C('q1'), b = est('e2', 'f2'); v.g.visible = q || b; const w = q ? t - tt.q1 : t - tt.alc, x0 = q ? X.PRAIA : X.BASE; v.g.position.set(x0 + (i ? 5.5 - 2.2 * w : -5 + 2.3 * w), (q ? 5.2 : 6.6) + i * 1.3 + 0.3 * Math.sin(t * 3 + i), q ? -4 : -3 - 2 * i); v.g.rotation.y = i ? -PI / 2 : PI / 2; v.animar('Voar', t * 1.3 + i); });
      CAPI.g.visible = est('e2', 'f2') || t >= C('q1'); if (t >= C('q1')) { CAPI.g.position.set(X.PRAIA + 2.0, 0, 2.6); CAPI.g.rotation.y = -0.6; CAPI.animar('Repouso', t); } else { CAPI.g.position.set(X.BASE + 2.4, 0, 3.4); CAPI.g.rotation.y = -0.7; CAPI.animar('Repouso', t); }
      if (t >= C('q1')) { REG('praia', V(X.PRAIA + 1.5, 1.2, -0.7), 0.9); cen.texMar.offset.y = 0; } cen.texMar.offset.set(t * 0.012, t * 0.03);

      // ---------- gente ----------
      const por = (v, vis, x, y, z, ry, clipe, tc = t) => { v.g.visible = vis; if (!vis) return; v.g.position.set(x, y, z); v.g.rotation.set(0, ry, 0); v.animar(clipe, tc); };
      por(EVA, est('b1', 'b3'), X.FRESA - 1.95, 0, 2.3, 0.6, 'Acenar'); por(LEO, est('b3', 'c1') || est('e2', 'f1'), t < C('c1') ? X.ANEL + 2.1 : t < C('alc') ? X.MONT - 2.5 : X.BASE + 2.6, 0, t < C('c1') ? 2.9 : 2.7, -0.6, 'Acenar'); por(TAINA, est('c1', 'c2'), X.TANQUE + 2.1, 0, 1.6, -0.7, 'Acenar', t + 0.5); por(DAVI, noF || noE1, noF ? X.DEZ + 1.95 : X.COIFA + 2.3, 0, noF ? 1.7 : 2.4, -0.6, 'Acenar', t + 0.8);
      const q = t >= C('q1'), pula = janela(t, tt.dentro + 0.1, tt.praia - 0.1, 0.15, 0.2); por(GUI, q, X.PRAIA - 1.75, 0.12 + 0.92 * 0.86 + 0.12 * pula * Math.abs(Math.sin(t * 9)), -1.0 + 0.92 * 0.98, 0.2, 'Acenar', t * 1.3); por(OTTO, q, X.PRAIA + 1.3, 0.02, 0.15, -0.3, 'Sentar', 0.6);
      PRAIA.g.scale.setScalar(PRAIA.escala * (1 + 0.08 * (q ? janela(t, tt.praia + 0.3, tt.praia + 0.4, 0.12, 0.25) : 0)));

      // ---------- o mascote ----------
      for (const p of [m.pernaE, m.pernaD, m.bracoE, m.bracoD, m.gCabeca]) p.rotation.set(0, 0, 0);
      let x = 0, y = 0, z = 2.6, ry = 0, ex = 'feliz', vis = true;
      const aponta = (lado, k = 1) => { const b = lado > 0 ? m.bracoD : m.bracoE; b.rotation.z = lado * 1.55 * k; b.rotation.x = -0.35 * k; }, festa = (k) => { m.bracoE.rotation.z = -2.6 * k; m.bracoD.rotation.z = 2.6 * k; };
      const passos = (v) => { m.pernaE.rotation.x = 0.6 * Math.sin(t * 11) * v; m.pernaD.rotation.x = -0.6 * Math.sin(t * 11) * v; m.bracoE.rotation.x = -0.5 * Math.sin(t * 11) * v; m.bracoD.rotation.x = 0.5 * Math.sin(t * 11) * v; };
      if (t < C('a2')) { x = -1.95; z = 1.6; ry = 0.5; aponta(1, 1); ex = t > tt.lat ? 'chocado' : 'feliz'; m.gCabeca.rotation.x = -0.12; }
      else if (t < C('b1')) { const k = ease(t, tt.fab - 0.05, tt.fab + 0.25); x = t < C('fab') ? -1.95 : 21.5 + 3.2 * entre(t, tt.fab, tt.b1); z = t < C('fab') ? 2.4 : 5.6; ry = 1.3 * k; ex = 'rindo'; m.bracoD.rotation.z = (2.4 + 0.3 * Math.sin(t * 14)) * (1 - k); passos(k); }
      else if (t < C('b2')) { x = X.FRESA + 1.6; z = 2.2; ry = -0.6; ex = u > 0.05 ? 'chocado' : 'surpreso'; aponta(-1, ease(t, tt.grade - 0.1, tt.grade + 0.2)); }
      else if (t < C('b3')) { x = X.FRESA; z = 1.8; m.bracoE.rotation.z = -2.85; m.bracoD.rotation.z = 2.85; y = batida < 0 ? 0.05 * Math.abs(Math.sin(t * 7)) : -0.02 * Math.abs(treme); ex = batida > 0 ? 'rindo' : t > tt.forte ? 'chocado' : 'rindo'; }
      else if (t < C('c1')) { x = X.ANEL - 2.0; z = 2.7; ry = 0.65; ex = t > tt.mist ? 'chocado' : 'surpreso'; m.gCabeca.rotation.x = -0.24 * ease(t, tt.pino - 0.2, tt.pino + 0.1); aponta(1, janela(t, tt.dobra, tt.solda + 0.2) + janela(t, tt.pino, tt.c1)); }
      else if (t < C('c2')) { x = X.TANQUE - 2.3; z = 1.7; ry = 0.65; ex = 'rindo'; m.gCabeca.rotation.x = -0.2; aponta(1, ease(t, tt.comb - 0.1, tt.comb + 0.15)); }
      else if (t < C('c3')) { x = X.VELA - 1.95; z = 2.1; ry = 0.65; ex = t > tt.apaga ? 'triste' : t > tt.nao ? 'chocado' : 'surpreso'; aponta(1, janela(t, tt.nao, tt.apaga)); }
      else if (t < C('d1')) { x = X.DEZ - 2.1; z = 1.8; ry = 0.6; ex = t > tt.nove ? 'chocado' : 'surpreso'; aponta(1, ease(t, tt.nove - 0.1, tt.nove + 0.15)); y = 0.14 * janela(t, tt.queimar, tt.d1) * Math.abs(Math.sin(t * 9)); }
      else if (t < C('e1')) { x = X.MOTOR - 1.95; z = 2.3; ry = 0.6; ex = t < C('d2') ? (t > tt.tres ? 'chocado' : 'surpreso') : t > tt.esfria ? 'rindo' : 'surpreso'; m.gCabeca.rotation.x = -0.16; aponta(1, noD2 ? 1 : 0.0); if (noD1 && t > tt.tres) { m.bracoE.rotation.z = -2.2; m.bracoD.rotation.z = 2.2; } }
      else if (t < C('e2')) { x = X.COIFA - 2.25; z = 2.5; ry = 0.6; ex = 'rindo'; aponta(1, janela(t, tt.conchas, tt.e2)); }
      else if (t < C('alc')) { const k = ease(t, tt.vai, tt.alc); x = X.MONT + 2.5 + 4.6 * k; z = 2.9; ry = lerp(-0.6, 1.2, k); passos(k); ex = 'rindo'; if (k < 0.05) aponta(-1, 1); }
      else if (t < C('f2')) { x = X.BASE - 2.4; z = 3.9; ry = 0.45; const o = ease(t, tt.um, tt.fogo); festa(o); y = 0.2 * o * Math.abs(Math.sin(t * 9)); ex = o > 0.4 ? 'rindo' : 'feliz'; if (o < 0.05) aponta(1, 1); m.gCabeca.rotation.x = -0.35 * o; }
      else if (t < C('q1')) { vis = false; }
      else { x = X.PRAIA; z = 2.3; ry = 0.1 * Math.sin(t * 1.3); ex = t > tt.com ? 'rindo' : 'feliz'; const a1 = janela(t, tt.dentro + 0.1, tt.praia - 0.1, 0.2, 0.15), b1 = janela(t, tt.praia + 0.1, tt.com - 0.05, 0.2, 0.15), c = ease(t, tt.com, tt.com + 0.25); aponta(-1, a1); aponta(1, b1); m.bracoD.rotation.z += (2.45 + 0.35 * Math.sin(t * 9)) * c; m.gCabeca.rotation.y = -0.4 * a1 + 0.4 * b1; }
      if (t < C('b1')) LATINHA.g.position.set(-1.05, 0, 2.5); else LATINHA.g.position.set(X.PRAIA + 0.95, 0, 1.6);
      m.expressao(ex); m.falar(abertura(t)); m.piscar(piscada(t)); m.g.visible = vis; m.g.position.set(x, y, z); m.g.rotation.set(0, ry, 0); sM.visible = vis; sM.position.set(x, 0.03, z); sP.visible = false; if (vis) REG('mascote', V(x, y + 0.9, z), 0.9); if (est('a2', 'b1')) REG('fabrica', V(X.ANEL + 1, 1.8, 0), 2.0);
    },
  };
}
