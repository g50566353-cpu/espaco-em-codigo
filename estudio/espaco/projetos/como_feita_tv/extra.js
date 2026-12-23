// "Como é feita uma TV": uma linha de fábrica clara, da areia à TV ligada, com o mascote do canal e a Vila Coral.
// O plano.json só tem a câmera, os sons e os nomes (eventos falsos) que a conferência cobra.
//
// O palco, em metros (ver fabrica.js): a linha corre em x, da esquerda para a direita, e a câmera olha do lado +z.
// Tudo é função de t (os quadros saem em qualquer ordem). A maquete é ilustrativa e não está em escala.
import { kit } from '../como_carro/fabrica.js';
import { X, bloco, criarCenario, criarImagens, criarAreia, criarCalha, criarVidro, criarCavalete, criarLupa, criarChavinha, criarJanelinha, criarPoeira, criarDucha, criarCenoura, criarFatia, criarLeds, criarCostas, criarPortao } from './fabrica.js';
import { CURVAS } from '../../camera.js';
import { criarMascote } from '../mascote.js';
import { carregarVila } from '../vila_coral_3d/vila.js';
import { PALAVRAS } from './palavras_tempo.js';
import * as THREE_ from 'three';

// a caixa das pessoas do pacote sai menor do que elas são, então a escala vem da altura do modelo (6,5 unidades)
const GENTE = (altura) => ({ escala: altura / 6.5 });
const ETV = 0.35;                                                // do modelo para metros: a TV fica com 3 m de largura
const [TV, EVA, LEOB, EVAB, DAVI, SOFA, CAMA, ARARA, TUCANO, PALMEIRA, ARVORE, OTTO, MEL] = await Promise.all([
  carregarVila(THREE_, '133-televisor', { escala: ETV }), carregarVila(THREE_, '013-eva-mecanica', GENTE(1.75)),
  carregarVila(THREE_, '012-leo-mecanico', GENTE(1.75)), carregarVila(THREE_, '013-eva-mecanica', GENTE(1.75)), carregarVila(THREE_, '009-davi-professor', GENTE(1.8)),
  carregarVila(THREE_, '099-sofa-turquesa', { comprimento: 2.5 }), carregarVila(THREE_, '096-cama-de-casal', { escala: 0.215 }), carregarVila(THREE_, '203-arara', { altura: 1.0 }), carregarVila(THREE_, '204-tucano', { altura: 0.9 }),
  carregarVila(THREE_, '062-palmeira', { altura: 8 }), carregarVila(THREE_, '059-arvore-frondosa', { altura: 8 }), carregarVila(THREE_, '022-otto-aposentado', GENTE(1.6)), carregarVila(THREE_, '029-mel-crianca', GENTE(1.15)),
]);

export function montar({ THREE, scene, tempo, registrar }) {
  const PI = Math.PI;
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const entre = (t, a, b) => clamp((t - a) / (b - a));
  const CS = CURVAS.suave;
  const ease = (t, a, b) => CS(entre(t, a, b));
  const lerp = (a, b, e) => a + (b - a) * e;
  const pop = (x) => { x = clamp(x); const c = 1.7; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
  const janela = (t, a, b, din = 0.25, dout = 0.3) => CS(entre(t, a - din, a)) * (1 - CS(entre(t, b, b + dout)));
  const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const kt = kit(THREE);
  const { mat, basico, malha, caixa, cil, tela, radial, grupo } = kt;

  // ---------- os tempos, presos à fala ----------
  const tt = {};
  for (const [n, v] of Object.entries({
    a1: 'A1', ja: 'A1.2', monte: 'A1.3', a2: 'A2', fab: 'A2.2', b1: 'B1', vira: 'B1.2', trans: 'B1.3', lados: 'B1.4', b2: 'B2', cas: 'B2:cascatas', noar: 'B2.2', sem: 'B2.3', b3: 'B3', tres: 'B3.2', oito: 'B3.3', tvs: 'B3:tvs',
    c1: 'C1', inim: 'C1:inimigo', graop: 'C1.2', poe: 'C1:poeira', c2: 'C2', estr: 'C2.2', pont: 'C2:pontinho', c3: 'C3', todo: 'C3.2', banho: 'C3.3', vento: 'C3:vento', d1: 'D1', impr: 'D1:imprimem', vinte: 'D1.2', interr: 'D1.3', d2: 'D2', verm: 'D2.2', verd: 'D2.3', azul: 'D2.4',
    d3: 'D3', ping: 'D3:pingam', crist: 'D3.2', cient: 'D3.3', estud: 'D3.4', cen: 'D3:cenoura', e1: 'E1', sand: 'E1.2', acende: 'E1.3', luz: 'E1:acende', e2: 'E2', jan: 'E2.2', deixa: 'E2.3', ounao: 'E2.4',
    f1: 'F1', placa: 'F1:placa', fecha: 'F1.2', tampa: 'F1:tampa', teste: 'F1.3', liga: 'F1.4', f2: 'F2', manaus: 'F2:manaus', montam: 'F2.2', milhao: 'F2.3', q1: 'Q1', sofa: 'Q1.2', cama: 'Q1.3', com: 'Q1.4', fim: 'fim',
  })) tt[n] = tempo(v, 'extra');
  const C = (n) => tt[n] - 0.001;

  // ---------- céu e luz: dia claro ----------
  scene.children.filter((o) => o.isPoints).forEach((o) => { o.visible = false; });
  scene.children.filter((o) => o.isAmbientLight).forEach((o) => { o.intensity = 0.2; });
  scene.background = new THREE.Color('#A9DCFF');
  scene.fog = new THREE.Fog(new THREE.Color('#CDE9FF'), 90, 700);
  scene.add(new THREE.HemisphereLight(0xEAF5FF, 0xC9BFAE, 0.98));
  const sol = new THREE.DirectionalLight(0xFFF3DC, 1.18); sol.position.set(-40, 90, 70); scene.add(sol);
  const contra = new THREE.DirectionalLight(0xBFDFFF, 0.3); contra.position.set(60, 60, -40); scene.add(contra);
  const amb = tela(512, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#DDEBF7'); gr.addColorStop(0.5, '#9DB2C6'); gr.addColorStop(1, '#6E7B88'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = '#FFFFFF'; for (let i = 0; i < 8; i++) g.fillRect(i * 64 + 8, 34, 44, 10); });
  amb.mapping = THREE.EquirectangularReflectionMapping; scene.environment = amb;
  const texCeu = tela(8, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#1F7BE0'); gr.addColorStop(0.42, '#6CBDFA'); gr.addColorStop(0.5, '#D2EEFF'); gr.addColorStop(1, '#D2EEFF'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  malha(new THREE.SphereGeometry(1500, 32, 24), new THREE.MeshBasicMaterial({ map: texCeu, side: THREE.BackSide, fog: false, depthWrite: false }), scene).renderOrder = -10;
  const mNuvem = mat('#FFFFFF', { roughness: 1, emissive: new THREE.Color('#DDEEFF'), emissiveIntensity: 0.35, fog: false });
  for (let i = 0; i < 16; i++) { const n = grupo(scene, [X.PORTAO - 60 + 260 * hash(i * 3.1), 34 + 40 * hash(i * 5.7), -150 - 60 * hash(i * 2.2)]); for (let j = 0; j < 6; j++) { const r = 5 + 5 * hash(i * 9 + j); malha(new THREE.SphereGeometry(r, 16, 12), mNuvem, n, [(j - 2.5) * 6 + 3 * hash(j + i), 2 * hash(j * 3 + i), 2 * hash(j * 5 + i)]).scale.y = 0.62; } }

  const cen = criarCenario(kt); scene.add(cen.g);
  const im = criarImagens(kt);

  // ---------- brilhos ----------
  const texPonto = radial([[0, 'rgba(255,255,255,1)'], [0.35, 'rgba(255,255,255,0.85)'], [0.6, 'rgba(255,255,255,0.25)'], [1, 'rgba(255,255,255,0)']]);
  const texEstrela = tela(64, 64, (g) => { g.translate(32, 32); g.fillStyle = '#FFFFFF'; for (const a of [0, PI / 2, PI / 4, -PI / 4]) { g.save(); g.rotate(a); g.beginPath(); g.moveTo(-31, 0); g.lineTo(0, -4); g.lineTo(31, 0); g.lineTo(0, 4); g.closePath(); g.fill(); g.restore(); } });
  const sprite = (tex, cor, op = {}) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color: new THREE.Color(cor), transparent: true, depthWrite: false, fog: false, ...op })); s.visible = false; scene.add(s); return s; };
  const estrelas = Array.from({ length: 24 }, () => sprite(texEstrela, '#FFFFFF', { depthTest: false })); estrelas.forEach((s) => { s.renderOrder = 15; });
  let nEst = 0;
  const estoura = (t, t0, p, raio, cor = '#FFFFFF', n = 8, tam = 0.5) => { const u = entre(t, t0, t0 + 0.5); if (u <= 0 || u >= 1) return; for (let i = 0; i < n && nEst < estrelas.length; i++) { const s = estrelas[nEst++], a = (i / n) * 2 * PI + 0.4; s.visible = true; s.material.color.set(cor); s.material.opacity = 1 - u * u; s.position.set(p.x + Math.cos(a) * raio * Math.sqrt(u), p.y + Math.sin(a) * raio * Math.sqrt(u), p.z + 0.1); s.scale.setScalar(tam * (1 - 0.6 * u)); } };
  // uma plaquinha azul com texto; ela sempre olha para a câmera
  const placa = (alt, w = 512, fonte = 118) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = 170; const g = cv.getContext('2d'), tx = new THREE.CanvasTexture(cv), s = sprite(tx, '#FFFFFF', { depthTest: false }); s.renderOrder = 20; let antes = null;
    const escreve = (texto, cor = '#FFFFFF') => { if (texto === antes) return; antes = texto; g.clearRect(0, 0, w, 170); g.fillStyle = '#1E3557'; g.beginPath(); g.roundRect(8, 8, w - 16, 154, 60); g.fill(); g.lineWidth = 10; g.strokeStyle = '#FFC22E'; g.stroke(); g.font = `900 ${fonte}px Arial, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = cor; g.fillText(texto, w / 2, 92); tx.needsUpdate = true; };
    return { s, escreve, por: (p, k) => { s.visible = k > 0.01; s.position.copy(p); s.scale.set(alt * k * w / 170, alt * k, 1); } }; };

  // ---------- a TV do pacote, com a imagem na tela ----------
  const LT = 7.84 * ETV, AT = 4.62 * ETV, YT = 3.85 * ETV, ZTELA = 0.245 * ETV + 0.006;
  const gTela = new THREE.PlaneGeometry(LT, AT);
  const novaTV = (i, primeira = false) => { const g = grupo(scene), c = primeira ? TV.g : TV.g.clone(true); c.position.set(0, 0, 0); c.traverse((o) => { if (/Reflexo/.test(o.name)) o.visible = false; }); g.add(c); const m = im.material(i), s = malha(gTela, m, g, [0, YT, 0.24 * ETV + 0.012]); return { g, m, tela: s, corpo: c }; };

  // ---------- A: a TV pronta e o monte de areia ----------
  const tv0 = novaTV(0, true); tv0.g.position.set(1.35, 0.5, 0); tv0.g.rotation.y = -0.12;
  malha(bloco(THREE, 3.5, 0.5, 1.9, 0.12), mat('#FFFFFF', { roughness: 0.5 }), scene, [1.35, 0.25, 0]); caixa(-0.42, 3.12, 0.36, 0.44, 0.9, 0.98, mat('#FFC22E', { roughness: 0.5 }), scene);
  const XA = -1.75, ZA = 0.75, monte = criarAreia(kt, 1.55, 1.75); monte.g.position.set(XA, 0.01, ZA); scene.add(monte.g);
  const NG = 900, graos = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(0.038, 0), mat('#F0C060', { roughness: 0.9, emissive: new THREE.Color('#4A3000') }), NG); graos.frustumCulled = false; scene.add(graos);
  const M4 = new THREE.Matrix4(), Q0 = new THREE.Quaternion(), ZERO = V(0, 0, 0), UM = V(1, 1, 1);

  // ---------- B: o forno e a calha ----------
  const ca = criarCalha(kt); ca.g.position.set(X.VIDRO, 0, 0); scene.add(ca.g);
  const fio = Array.from({ length: 26 }, () => malha(new THREE.IcosahedronGeometry(0.05, 0), mat('#F2C76B', { roughness: 1 }), scene));

  // ---------- B3 e C: a folha de três metros ----------
  const LF = 3.37, HF = 2.94, YF = 2.35, fo = criarVidro(kt, LF, HF); scene.add(fo.g);
  const mTr = mat('#2A3550', { roughness: 0.6 }), mAm = mat('#FFC22E', { roughness: 0.45 });
  caixa(X.VIDRO + 1.6, X.FOLHA + 3.2, 4.45, 4.7, -0.14, 0.14, mTr, scene); for (const x of [X.FOLHA - 2.9, X.FOLHA + 2.9]) caixa(x - 0.13, x + 0.13, 0, 4.5, -0.75, -0.5, mTr, scene);
  const pega = grupo(scene); for (const s of [-1, 1]) { cil(0.05, 0.62, 'y', mAm, pega, [s * 1.0, 4.14, 0]); malha(bloco(THREE, 0.34, 0.26, 0.2, 0.06), mAm, pega, [s * 1.0, 3.84, 0]); }
  // a régua dourada de três metros, embaixo do vidro e na vertical
  const texReg = tela(1536, 128, (c, w, h) => { c.fillStyle = '#FFC22E'; c.fillRect(0, 0, w, h); c.fillStyle = '#1E3557'; for (let i = 0; i <= 30; i++) c.fillRect(i * (w - 8) / 30, 0, 8, i % 10 === 0 ? 90 : i % 5 === 0 ? 62 : 38); });
  const regua = malha(new THREE.PlaneGeometry(HF + 0.02, 0.26), basico('#FFFFFF', { map: texReg }), scene); regua.rotation.z = PI / 2;
  const p3m = placa(0.62, 640), p25 = placa(0.66, 900, 116), p8 = placa(0.62, 420);
  const oito = Array.from({ length: 8 }, (_, i) => { const g = grupo(scene), m = im.material(i); malha(bloco(THREE, 1.5, 0.9, 0.07, 0.05), mat('#1B2230', { roughness: 0.4 }), g); malha(new THREE.PlaneGeometry(1.4, 0.81), m, g, [0, 0, 0.042]); return { g, m }; });
  // a imagem no vidro, para o pontinho estragado
  const imC = im.material(0), telaC = malha(new THREE.PlaneGeometry(3.1, 1.83), imC, scene, [X.FOLHA, YF, 0.03]);
  const aneis = [0, 1].map(() => malha(new THREE.TorusGeometry(0.42, 0.035, 12, 48), basico('#FF3B30'), scene));
  const po = criarPoeira(kt); scene.add(po.g);

  // ---------- C3: o banho de vento ----------
  const du = criarDucha(kt); du.g.position.set(X.DUCHA, 0, 0); scene.add(du.g);
  const branco = (v, pele) => { for (const m of v.mats) { if (new RegExp(`${pele}|eye|white|wine|coal|cocoa|wood`).test(m.name)) continue; m.color.set('#F4F8FC'); } };
  // o macacão: tudo branco, menos o rosto e as mãos; o cabelo vira capuz
  branco(LEOB, 'E6AE7C'); branco(EVAB, '995739');
  for (const [v, n] of [[LEOB, 'cocoa'], [EVAB, 'coal']]) for (const m of v.mats) if (m.name === n) m.color.set('#F4F8FC');
  scene.add(LEOB.g, EVAB.g);
  const NV = 60, riscos = Array.from({ length: NV }, () => malha(new THREE.CapsuleGeometry(0.018, 0.5, 4, 8), basico('#FFFFFF', { transparent: true, opacity: 0.8, depthWrite: false }), scene));
  const NPO = 26, pozinhos = Array.from({ length: NPO }, (_, i) => malha(new THREE.IcosahedronGeometry(0.05 + 0.04 * hash(i), 1), mat('#7D756B', { roughness: 1 }), scene));

  // ---------- D1 e D2: os dois vidros nos cavaletes ----------
  const LV = 3.0, HV = 1.72, YV = 1.5, INC = -0.16;
  const texMalha = tela(1024, 592, (c, w, h) => { c.clearRect(0, 0, w, h); c.strokeStyle = '#FFD36A'; c.lineWidth = 3; for (let x = 0; x <= 40; x++) { c.beginPath(); c.moveTo(x * w / 40, 0); c.lineTo(x * w / 40, h); c.stroke(); } for (let y = 0; y <= 23; y++) { c.beginPath(); c.moveTo(0, y * h / 23); c.lineTo(w, y * h / 23); c.stroke(); } c.fillStyle = '#39E58C'; for (let x = 0; x < 40; x++) for (let y = 0; y < 23; y++) c.fillRect(x * w / 40 + 5, y * h / 23 + 5, 9, 9); });
  const corta = (frag) => new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uTex: { value: texMalha }, uA: { value: V(0, 0, 0) }, uO: { value: 1 } }, vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: `uniform sampler2D uTex; uniform vec3 uA; uniform float uO; varying vec2 vU; void main(){ ${frag} }` });
  const MALHA = 'if (vU.x > uA.x) discard; vec4 c = texture2D(uTex, vU); float b = smoothstep(0.06, 0.0, uA.x - vU.x) * step(uA.x, 0.999); gl_FragColor = vec4(mix(c.rgb, vec3(1.0), b), max(c.a * 0.95, b) * uO);';
  const LISTRAS = 'float f = fract(vU.x * 21.0); vec3 c; float k; if (f < 0.333) { c = vec3(0.96, 0.10, 0.12); k = uA.x; } else if (f < 0.667) { c = vec3(0.10, 0.80, 0.24); k = uA.y; } else { c = vec3(0.10, 0.30, 0.98); k = uA.z; } if (vU.x > k) discard; float b = 0.86 + 0.14 * step(0.06, fract(vU.y * 12.0)); float e = step(0.05, fract(f * 3.0)); gl_FragColor = vec4(c * b * (0.55 + 0.45 * e), 0.94 * uO);';
  const estacao = (x, frag) => { const cv = criarCavalete(kt, LV); cv.g.position.x = x; scene.add(cv.g); const g = grupo(scene, [x, YV, 0.1]); g.rotation.x = INC; const v = criarVidro(kt, LV, HV); g.add(v.g); const m = corta(frag), p = malha(new THREE.PlaneGeometry(LV, HV), m, g, [0, 0, 0.012]); p.renderOrder = 3; return { g, v, m }; };
  const v1 = estacao(X.IMP, MALHA), v2 = estacao(X.COR, LISTRAS);
  // a barra de luz que imprime
  const barra = grupo(v1.g); malha(bloco(THREE, 0.24, HV + 0.7, 0.26, 0.06), mAm, barra, [0, 0, 0.24]); const mFeixe = basico('#C9FFFF'); malha(new THREE.PlaneGeometry(0.1, HV), mFeixe, barra, [0, 0, 0.1]);
  // os três rolos de cor
  const rolos = [['#F2242C', -1], ['#22C24A', 0], ['#1D4FF2', 1]].map(([c]) => { const g = grupo(v2.g); cil(0.17, HV, 'y', mat(c, { roughness: 0.35 }), g, [0, 0, 0.2], 32); cil(0.05, HV + 0.7, 'y', mTr, g, [0, 0, 0.2], 14); return g; });
  // a lupa das chavinhas
  const lp1 = criarLupa(kt, 1.42); scene.add(lp1.g); const chs = [];
  for (let l = -2; l <= 2; l++) for (let c = -2; c <= 2; c++) { const x = c * 0.53, y = l * 0.53; if (Math.hypot(x, y) > 1.1) continue; const q = criarChavinha(kt); q.g.position.set(x, y, 0); q.g.scale.setScalar(0.92); lp1.dentro.add(q.g); chs.push({ ...q, ord: (x - y * 0.4 + 1.5) / 3.2 }); }

  // ---------- D3: as gotas, o cientista e a cenoura ----------
  const XG = X.GOTA; malha(bloco(THREE, LV + 0.4, 0.75, 2.0, 0.1), mTr, scene, [XG, 0.375, 0.05]); caixa(XG - 1.7, XG + 1.7, 0.6, 0.68, 1.05, 1.09, mAm, scene);
  const deitado = grupo(scene, [XG, 0.86, 0.05]); deitado.rotation.x = -PI / 2 + 0.16; const vg = criarVidro(kt, LV, HV); deitado.add(vg.g); const mMalhaG = corta(MALHA); mMalhaG.uniforms.uA.value.x = 1; mMalhaG.uniforms.uO.value = 0.55; malha(new THREE.PlaneGeometry(LV, HV), mMalhaG, deitado, [0, 0, 0.01]);
  const ponte = grupo(scene, [XG, 0, 0]); for (const s of [-1, 1]) caixa(s * 1.8 - 0.1, s * 1.8 + 0.1, 0, 2.75, -0.2, 0.0, mTr, ponte); malha(bloco(THREE, 3.9, 0.36, 0.42, 0.08), mAm, ponte, [0, 2.7, -0.05]); const NB = 7; for (let i = 0; i < NB; i++) { malha(new THREE.CylinderGeometry(0.11, 0.035, 0.34, 18), mat('#C9D3DE', { roughness: 0.3, metalness: 0.4 }), ponte, [-1.26 + i * 0.42, 2.36, -0.05]); }
  const mCr = mat('#4FE0FF', { roughness: 0.12, transparent: true, opacity: 0.92, emissive: new THREE.Color('#1A6BFF'), emissiveIntensity: 0.35 });
  const gotas = Array.from({ length: NB * 2 }, () => { const g = malha(new THREE.SphereGeometry(0.085, 20, 16), mCr, scene); g.scale.y = 1.35; return g; });
  const pocas = []; for (let j = 0; j < 4; j++) for (let i = 0; i < NB; i++) { const p = malha(new THREE.SphereGeometry(0.17, 24, 12), mCr, deitado, [-1.26 + i * 0.42, 0.6 - j * 0.4, 0.015]); pocas.push(p); }
  scene.add(DAVI.g); const cn = criarCenoura(kt); scene.add(cn.g); const sDavi = cen.sombra(0.7, 0.5);

  // ---------- E: o sanduíche, a luz e as janelinhas ----------
  const XS = X.SAND, YS = 1.75, pilha = grupo(scene, [XS, YS, 0]);
  const cvS = criarCavalete(kt, LV); cvS.g.position.x = XS; scene.add(cvS.g);
  const led = criarLeds(kt, LV, HV), s1 = grupo(pilha), s2 = grupo(pilha), sc = grupo(pilha), fa = [criarFatia(kt), criarFatia(kt)]; pilha.add(led.g, fa[0].g, fa[1].g);
  const sv1 = criarVidro(kt, LV, HV), sv2 = criarVidro(kt, LV, HV); s1.add(sv1.g); s2.add(sv2.g); const ms1 = corta(MALHA), ms2 = corta(LISTRAS); ms1.uniforms.uA.value.x = 1; ms2.uniforms.uA.value.set(1, 1, 1); ms2.uniforms.uO.value = 0.82;
  malha(new THREE.PlaneGeometry(LV, HV), ms1, s1, [0, 0, 0.012]).renderOrder = 3; malha(new THREE.PlaneGeometry(LV, HV), ms2, s2, [0, 0, 0.012]).renderOrder = 4;
  const mCam = mat('#4FE0FF', { transparent: true, opacity: 0.5, roughness: 0.15, depthWrite: false, emissive: new THREE.Color('#1A6BFF'), emissiveIntensity: 0.3 }); malha(bloco(THREE, LV - 0.1, HV - 0.1, 0.07, 0.03), mCam, sc);
  const clarao = sprite(texPonto, '#FFF6D8', { blending: THREE.AdditiveBlending });
  const lp2 = criarLupa(kt, 1.6); scene.add(lp2.g); lp2.fundo.material.color.set('#0C1A36');
  const jans = ['#FF1F2A', '#16D648', '#2358FF'].map((c, i) => { const j = criarJanelinha(kt, c); j.g.position.set((i - 1) * 0.86, 0, 0); lp2.dentro.add(j.g); return j; });

  // ---------- F1: a placa, a tampa e o teste ----------
  const mesa = grupo(scene, [X.MONT, 0, 0]); malha(new THREE.CylinderGeometry(1.75, 1.85, 0.4, 64), mat('#FFFFFF', { roughness: 0.5 }), mesa, [0, 0.2, 0]); malha(new THREE.TorusGeometry(1.77, 0.06, 14, 80), mAm, mesa, [0, 0.36, 0]).rotation.x = PI / 2;
  const tvM = novaTV(0); mesa.add(tvM.g); tvM.g.position.set(0, 0.4, 0);
  const co = criarCostas(kt, 8.5 * ETV, 5.05 * ETV); for (const g of [co.chassi, co.placa, co.tampa]) tvM.g.add(g); co.paraf.forEach((p) => tvM.g.add(p));
  co.chassi.position.set(0, YT, -0.21 * ETV - 0.02); scene.add(EVA.g); const sEva = cen.sombra(0.7, 0.5);

  // ---------- F2: Manaus ----------
  const pg = criarPortao(kt); pg.g.position.set(X.PORTAO, 0, 0); scene.add(pg.g);
  const mEst = mat('#4A5568', { roughness: 0.5 }); for (const z of [-6, -2.5, 1]) { malha(bloco(THREE, 46, 0.34, 1.5, 0.08), mEst, scene, [X.PORTAO + 22, 0.17, z]); for (const s of [-1, 1]) caixa(X.PORTAO - 1, X.PORTAO + 45, 0.3, 0.4, z + s * 0.75 - 0.04, z + s * 0.75 + 0.04, mAm, scene); }
  const NF = 12, filas = []; [-6, -2.5, 1].forEach((z, r) => { for (let i = 0; i < NF; i++) { const q = novaTV(i + r); q.g.scale.setScalar(0.92); filas.push({ ...q, z, i }); } });
  const verde = (v, x, z, s) => { const o = v.g.clone(true); o.position.set(x, 0, z); o.rotation.y = x * 2.3; o.scale.multiplyScalar(s); scene.add(o); };
  for (let i = 0; i < 26; i++) verde(i % 3 ? ARVORE : PALMEIRA, X.PORTAO + 4 + i * 2.7, -12.5 - 7 * hash(i * 1.7), 0.85 + 0.5 * hash(i));
  for (let i = 0; i < 14; i++) verde(i % 2 ? PALMEIRA : ARVORE, X.SALA - 24 + i * 3.8, -11.5 - 6 * hash(i * 2.9), 0.9 + 0.4 * hash(i * 7));
  const aves = [[ARARA, 0], [TUCANO, 1]].map(([v, i]) => { scene.add(v.g); return { v, i }; });

  // ---------- Q1: o sofá e a cama ----------
  const tapete = malha(new THREE.CircleGeometry(3.6, 64), mat('#FFB23E', { roughness: 1 }), scene, [X.SALA, 0.03, 0.6]); tapete.rotation.x = -PI / 2; const tap2 = malha(new THREE.RingGeometry(2.7, 3.0, 64), mat('#FFFFFF', { roughness: 1 }), scene, [X.SALA, 0.036, 0.6]); tap2.rotation.x = -PI / 2;
  const gS = grupo(scene, [X.SALA - 1.6, 0, -0.2]), gC = grupo(scene, [X.SALA + 1.65, 0, -0.3]); gS.add(SOFA.g); gC.add(CAMA.g); gS.rotation.y = 0.35; gC.rotation.y = -0.42;
  gS.add(OTTO.g); OTTO.g.position.set(0, 0.0, 0.1); gC.add(MEL.g);
  const tvQ = novaTV(1); tvQ.g.position.set(X.SALA, 1.9, -3.4); malha(bloco(THREE, 3.6, 1.9, 0.9, 0.1), mat('#7B4FD6', { roughness: 0.6 }), scene, [X.SALA, 0.95, -3.4]);

  // ---------- gente ----------
  const S = 0.8, m = criarMascote(THREE, kt, { chave: false }); m.g.scale.setScalar(S); scene.add(m.g); const sM = cen.sombra(0.7, 0.5);
  const roupa = ['camisa', 'calca', 'cabelo'].filter((k) => m.mats[k]).map((k) => ({ m: m.mats[k], c: m.mats[k].color.clone(), map: m.mats[k].map })), BR = new THREE.Color('#F4F8FC');
  const abertura = (t) => { for (const [a, b] of PALAVRAS) { if (t < a) return 0; if (t <= b) { const u = (t - a) / Math.max(0.06, b - a); return Math.sin(PI * Math.min(1, u)) * (0.65 + 0.35 * Math.abs(Math.sin(t * 21))); } } return 0; };
  const piscada = (t) => { const f = (t + 0.7) % 3.1, g = (t + 2.3) % 7.3; return Math.max(f < 0.13 ? Math.sin(PI * f / 0.13) : 0, g > 0.2 && g < 0.33 ? Math.sin(PI * (g - 0.2) / 0.13) : 0); };

  scene.traverse((o) => { if (o.isMesh) for (const a of [].concat(o.material)) if (a.isMeshStandardMaterial) a.envMapIntensity = 0.36; });

  return {
    desenhar(t) {
      nEst = 0; estrelas.forEach((s) => { s.visible = false; }); const REG = (n, p, r) => registrar(n, p, r, true), est = (a, b) => t >= C(a) && t < C(b);

      // ---------- A: a tela se desfaz em areia e volta ----------
      const come = t < tt.a2 ? 1.02 * ease(t, tt.ja - 0.12, tt.monte + 0.55) : 0; tv0.m.uniforms.uCome.value = come;
      const cres = t < tt.a2 ? lerp(0.55, 1, ease(t, tt.ja + 0.2, tt.monte + 0.7)) : 1; monte.g.scale.set(0.82 + 0.18 * cres, cres, 0.82 + 0.18 * cres);
      for (let i = 0; i < NG; i++) {
        const u0 = hash(i * 1.3), v0 = hash(i * 2.7 + 5), n = 0.72 * u0 + 0.28 * hash(i * 4.1), t0 = lerp(tt.ja - 0.1, tt.monte + 0.4, n), u = (t - t0) / (0.62 + 0.25 * hash(i * 3.3));
        if (u <= 0 || u >= 1 || t > tt.a2) { M4.compose(ZERO, Q0, ZERO); } else {
          const p0 = V(1.35 + (u0 - 0.5) * LT, 0.5 + YT + (v0 - 0.5) * AT, 0.12), a = hash(i * 7.7) * 2 * PI, r = 0.75 * Math.sqrt(hash(i * 9.1)), p1 = V(XA + r * Math.cos(a), 1.75 * cres * (1 - r / 1.55), ZA + r * Math.sin(a)), e = Math.pow(u, 1.25);
          M4.compose(p0.lerp(p1, e).add(V(0, 1.15 * Math.sin(PI * u) * (0.7 + 0.5 * hash(i)), 0.4 * Math.sin(PI * u))), Q0, UM);
        } graos.setMatrixAt(i, M4);
      } graos.instanceMatrix.needsUpdate = true;
      REG('tv', V(1.35, 1.75, 0), 1.3); REG('areia', V(XA, 0.8, ZA), 1.0);

      // ---------- B: derrete, transborda, junta no ar ----------
      const enche = ease(t, tt.vira - 0.15, tt.trans - 0.1), YT0 = 4.48, yf = t < tt.trans - 0.12 ? 5 : t < C('b2') ? lerp(4.42, 3.0, ease(t, tt.trans - 0.12, tt.lados + 0.55)) : t < tt.noar - 0.1 ? lerp(3.0, 2.3, ease(t, tt.b2, tt.noar - 0.1)) : 2.3;
      const yfo = t < tt.noar - 0.12 ? 9 : lerp(2.4, 0.42, ease(t, tt.noar - 0.12, tt.sem + 0.55));
      ca.mPoca.uniforms.uTopo.value = lerp(3.6, 4.4, enche); ca.mCasca.uniforms.uFrente.value = yf; ca.mFolha.uniforms.uFrente.value = yfo; ca.mFolha.uniforms.uTopo.value = 2.36; ca.jorro.visible = t > tt.vira - 0.35; for (const a of [ca.mPoca, ca.mCasca, ca.mFolha, ca.mJ]) a.uniforms.uT.value = t;
      const quente = 0.5 + 0.5 * Math.sin(t * 9); ca.mBrasa.color.setRGB(1, 0.42 + 0.14 * quente, 0.08); ca.janela.scale.setScalar(1 + 0.02 * quente);
      ca.areia.position.y = 6.86 - 0.5 * ease(t, tt.b1, tt.b2); fio.forEach((f, i) => { const u = (t * 1.9 + i / 26) % 1; f.position.set(X.VIDRO - 3 + 0.12 * (hash(i) - 0.5), lerp(5.9, 5.45, u), 0.12 * (hash(i * 3) - 0.5)); });
      if (est('b1', 'b3')) { estoura(t, tt.noar - 0.05, V(X.VIDRO, 2.42, 1.65), 1.0, '#FFFFFF', 9, 0.5); REG('forno', V(X.VIDRO - 3, 4.5, 1), 1.1); REG('calha', V(X.VIDRO, 3.5, 1.5), 0.85); if (enche > 0.1) REG('vidro', V(X.VIDRO, 4.2, 1.5), 0.5); if (yfo < 2.2) REG('folha', V(X.VIDRO, (2.4 + yfo) / 2, 1.5), 0.9); }

      // ---------- B3: a folha chega, a régua mede e viram oito TVs ----------
      const chega = ease(t, tt.b3 - 0.25, tt.tres - 0.1), xF = t < C('b3') ? X.FOLHA : lerp(X.FOLHA - 3.4, X.FOLHA, chega);
      const some = janela(t, tt.oito + 0.3, tt.c1 - 0.1, 0.3, 0.1);
      fo.g.position.set(xF, YF, 0); fo.g.rotation.y = t < C('b3') ? 0 : lerp(PI / 2, 0, chega); pega.position.x = xF; pega.rotation.y = fo.g.rotation.y; fo.m.opacity = lerp(0.42, 0.16, some);
      const kReg = est('b3', 'c1') ? pop(entre(t, tt.tres - 0.05, tt.tres + 0.3)) * (1 - ease(t, tt.oito - 0.05, tt.oito + 0.2)) : 0; regua.visible = kReg > 0.02; regua.position.set(X.FOLHA + LF / 2 + 0.24, YF, 0.1); regua.scale.set(Math.max(0.01, kReg), 1, 1);
      p3m.escreve('3 metros'); p3m.por(V(X.FOLHA + 0.1, YF + 0.1, 0.7), kReg);
      if (est('b3', 'd1')) REG('folha', V(xF, YF, 0), 1.7); if (kReg > 0.4) REG('regua', V(X.FOLHA + 1.7, YF, 0.1), 1.3);
      oito.forEach((q, i) => {
        const c = i % 4, l = Math.floor(i / 4), t0 = tt.oito - 0.12 + i * 0.055, k = est('b3', 'c1') ? pop(entre(t, t0, t0 + 0.22)) : 0, e = ease(t, t0 + 0.12, t0 + 0.55); q.g.visible = k > 0.01; if (!q.g.visible) return;
        const cel = V(X.FOLHA + (c - 1.5) * 0.83, YF + (0.5 - l) * 1.45, 0.08), alvo = V(X.FOLHA + ((i % 2) - 0.5) * 1.62, YF + 0.35 + (1.5 - Math.floor(i / 2)) * 1.02, 0.75);
        q.g.position.copy(cel).lerp(alvo, e); q.g.rotation.z = lerp(PI / 2, 0, e); q.g.scale.setScalar(k * lerp(0.92, 1, e)); q.m.uniforms.uB.value = ease(t, t0 + 0.3, t0 + 0.55);
      });
      p8.escreve('8 TVs'); p8.por(V(X.FOLHA, YF - 1.72, 1.2), 0); if (oito[7].g.visible) REG('oito', V(X.FOLHA, YF + 0.35, 0.7), 1.9);

      // ---------- C1 e C2: a poeira estraga um pontinho ----------
      const px = 0.62, py = 0.56, PP = V(X.FOLHA + (px - 0.5) * 3.1, YF + (py - 0.5) * 1.83, 0);
      telaC.visible = est('c1', 'c3') && t > tt.c2 - 0.34; imC.uniforms.uB.value = 1; telaC.scale.setScalar(Math.max(0.01, est('c1', 'c3') ? pop(entre(t, tt.c2 - 0.35, tt.c2 - 0.05)) : 0.01));
      const pousa = tt.poe + 0.12, sai = ease(t, tt.estr + 0.05, tt.pont - 0.02); imC.uniforms.uPonto.value.set(px, py, t > pousa ? 0.052 : 0);
      po.g.visible = est('c1', 'd1');
      if (est('c1', 'c3')) {
        const e = entre(t, tt.c1 + 0.1, pousa), p = V(lerp(X.FOLHA + 3.6, PP.x, CS(e)), lerp(YF + 2.6, PP.y, e) + 0.55 * Math.sin(e * PI * 2.5) * (1 - e), lerp(2.6, 0.5, e)); p.x += 0.95 * sai; p.y += 0.62 * sai; p.z += 0.25 * sai;
        const q = t - pousa, am = q > 0 ? 1 - 0.3 * Math.exp(-q * 7) * Math.cos(q * 22) : 1; po.g.position.copy(p); po.g.scale.set(0.42 * (2 - am), 0.42 * am, 0.42); po.g.rotation.set(0, lerp(-0.9, 0, e) - 0.35 * sai, 0.12 * Math.sin(t * 8)); REG('poeira', p, 0.5); estoura(t, pousa, V(PP.x, PP.y, 0.95), 1.1, '#FFFFFF', 8, 0.5);
      }
      aneis.forEach((a, i) => { const k = est('c2', 'c3') ? pop(entre(t, tt.pont - 0.2 + i * 0.12, tt.pont + 0.1 + i * 0.12)) : 0; a.visible = k > 0.01; a.position.set(PP.x, PP.y, 0.12); a.scale.setScalar(Math.max(0.01, k * (0.75 + 0.5 * i + 0.07 * Math.sin(t * 12)))); if (k > 0.4) REG('pontinho', PP, 0.52); });

      // ---------- C3: o banho de vento ----------
      const noC3 = est('c3', 'd1'), sopro = ease(t, tt.banho - 0.15, tt.banho + 0.1), XD = X.DUCHA;
      const gente = [[LEOB, -1.15, 0.2, 0], [EVAB, 1.15, 0.2, 0.35]]; LEOB.g.visible = EVAB.g.visible = noC3;
      gente.forEach(([v, dx, z, d]) => { const e = ease(t, tt.c3 - 0.5 + d * 0.3, tt.todo + d * 0.3), x = XD + dx - 3.4 * (1 - e); v.g.position.set(x, 0.12, z); v.g.rotation.set(0, e < 0.97 ? PI / 2 : 0.0, 0.05 * sopro * Math.sin(t * 17 + d * 9)); if (e < 0.97) v.animar('Andar', t * 1.2 + d); else v.animar('Acenar', t + d); });
      if (noC3) REG('pessoal', V(XD, 1.0, 0.3), 1.4);
      riscos.forEach((r, i) => { r.visible = noC3 && sopro > 0.02; if (!r.visible) return; const deCima = i % 3 !== 0, u = (t * 2.6 + hash(i * 3.1)) % 1; if (deCima) { const b = i % 6; r.position.set(XD - 1.9 + b * 0.76 + 0.45 * u * (hash(i) - 0.3), 3.25 - 2.9 * u, 0.3 + 1.0 * (hash(i * 7) - 0.3)); r.rotation.set(0, 0, 0.12); } else { const j = i % 4; r.position.set(XD - 2.15 + 4.2 * u, 0.7 + j * 0.72 + 0.25 * (hash(i) - 0.5), 0.7 * hash(i * 5)); r.rotation.set(0, 0, PI / 2); } r.material.opacity = 0.85 * sopro * Math.sin(PI * u); });
      pozinhos.forEach((p, i) => { p.visible = noC3; const g = i % 3, base = V(XD + (g - 1) * 1.15 + 0.42 * (hash(i) - 0.5), 0.45 + 1.15 * hash(i * 3), 0.62), u = Math.max(0, t - tt.banho - 0.05 - 0.45 * hash(i * 5)); p.position.set(base.x + 5.5 * u * u + 0.6 * u, base.y + 0.9 * Math.sin(u * 3 + i) * Math.min(1, u) + 0.5 * u, base.z + 0.5 * u); p.rotation.set(t * 5 + i, t * 7, 0); });
      if (noC3) { const u = Math.max(0, t - tt.banho - 0.12); po.g.position.set(XD + 0.55 + 6.0 * u * u + 0.4 * u, 2.45 + 0.9 * u, 1.0); po.g.scale.setScalar(0.4 * pop(entre(t, tt.c3 - 0.2, tt.c3 + 0.2))); po.g.rotation.set(0, 0, -7 * u * u + 0.1 * Math.sin(t * 9)); REG('vento', V(XD, 1.8, 0.4), 1.5); }

      // ---------- D1: a luz imprime a malha e a lupa mostra as chavinhas ----------
      const kI = t < C('d1') ? 0 : 1.02 * ease(t, tt.d1 + 0.15, tt.vinte + 0.35); v1.m.uniforms.uA.value.x = kI; barra.position.x = -LV / 2 + LV * clamp(kI); barra.visible = kI < 1.015; mFeixe.color.setRGB(0.8 + 0.2 * Math.sin(t * 40), 1, 1);
      const kL = est('d1', 'd2') ? pop(entre(t, tt.vinte - 0.45, tt.vinte - 0.1)) : 0; lp1.g.visible = kL > 0.01; lp1.g.position.set(X.IMP + 0.1, 3.95, 0.7); lp1.g.scale.setScalar(Math.max(0.01, kL));
      chs.forEach((q) => { const a = pop(entre(t, tt.vinte + 0.05 + q.ord * 1.0, tt.vinte + 0.25 + q.ord * 1.0)); q.alavanca.rotation.x = lerp(0.5, -0.5, a); q.alavanca.position.y = lerp(-0.06, 0.06, a); q.mL.emissiveIntensity = 1.5 * clamp(a); });
      const cont = Math.round(24883200 * ease(t, tt.vinte, tt.interr + 0.5)); p25.escreve(cont.toLocaleString('pt-BR')); p25.por(V(X.IMP + 0.1, 5.85, 0.9), kL * 0.98);
      if (est('d1', 'd2')) { REG('vidro1', V(X.IMP, YV, 0.1), 1.5); if (kL > 0.4) REG('chavinhas', V(X.IMP + 0.1, 3.95, 0.7), 1.4); }

      // ---------- D2: vermelho, verde e azul ----------
      const cores = [[tt.verm - 0.12, tt.verm + 0.4], [tt.verd - 0.12, tt.verd + 0.36], [tt.azul - 0.02, tt.azul + 0.5]].map(([a, b]) => (t < C('d2') ? 0 : ease(t, a, b))); v2.m.uniforms.uA.value.set(...cores.map((c) => c * 1.01));
      rolos.forEach((r, i) => { r.position.x = lerp(-LV / 2 - 0.35 - (2 - i) * 0.0 - i * 0.42, LV / 2 + 0.35 + (2 - i) * 0.42, cores[i]); r.rotation.y = -cores[i] * 16; });
      if (est('d2', 'd3')) { REG('vidro2', V(X.COR, YV, 0.1), 1.5); ['vermelho', 'verde', 'azul'].forEach((n, i) => { if (cores[i] > 0.02) REG(n, V(X.COR - LV / 2 + LV * 0.5 * cores[i] + 0.2, YV, 0.1), 0.8); }); }

      // ---------- D3: as gotas caem; o cientista e a cenoura ----------
      const noD3 = est('d3', 'e1'), linha = 0.34, TG = tt.d3 + 0.1; ponte.position.z = noD3 ? lerp(-0.55, 0.65, ease(t, TG, TG + 4 * linha)) : 0;
      gotas.forEach((g, i) => { const n = Math.floor((t - TG) / linha), u = ((t - TG) / linha) % 1, col = i % NB, seg = i >= NB; g.visible = noD3 && n >= 0 && n < 4 && !seg; if (g.visible) g.position.set(XG - 1.26 + col * 0.42, lerp(2.15, 0.98, u * u), -0.6 + n * 0.4 + 0.05); });
      pocas.forEach((p, i) => { const l = Math.floor(i / NB), k = t < C('d3') ? 0 : pop(entre(t, TG + (l + 1) * linha - 0.03, TG + (l + 1) * linha + 0.3)); p.visible = k > 0.01; p.scale.set(k, k, 0.28 * k); });
      if (noD3) REG('gotas', V(XG, 1.3, 0.1), 1.3);
      const kDv = noD3 ? pop(entre(t, tt.cient - 0.15, tt.cient + 0.2)) : 0; DAVI.g.visible = sDavi.visible = kDv > 0.01; DAVI.g.position.set(XG - 0.75, 0, 2.1); sDavi.position.set(XG - 0.75, 0.03, 2.1); DAVI.g.scale.setScalar(Math.max(0.001, kDv) * 1.8 / 6.5); DAVI.g.rotation.y = 0.35; DAVI.animar('Acenar', t); if (kDv > 0.4) REG('cientista', V(XG - 0.75, 1.0, 2.1), 0.9);
      const kCe = noD3 ? pop(entre(t, tt.estud + 0.05, tt.estud + 0.45)) : 0; cn.g.visible = kCe > 0.01; cn.g.position.set(XG + 0.62, 0.08, 2.2); cn.g.scale.setScalar(Math.max(0.001, kCe) * 1.02); cn.g.rotation.set(0, t * 1.4, 0.07 * Math.sin(t * 6)); if (kCe > 0.4) REG('cenoura', V(XG + 0.62, 0.95, 2.2), 0.9); estoura(t, tt.estud + 0.12, V(XG + 0.62, 1.1, 2.5), 1.2, '#FFE07A', 9, 0.5);

      // ---------- E1: fecha que nem sanduíche; a luz atrás ----------
      const ap = t < C('e1') ? 0 : ease(t, tt.e1 + 0.1, tt.sand + 0.15), pao = t < C('e1') ? 0 : pop(entre(t, tt.sand - 0.42, tt.sand - 0.1)) * (1 - ease(t, tt.acende - 0.12, tt.acende + 0.2)), ap2 = ease(t, tt.sand + 0.05, tt.sand + 0.42), dz = lerp(0.78, 0.06, ap);
      led.g.position.z = -dz * 1.5 - 0.02; s1.position.z = -dz * 0.5; sc.position.z = 0; s2.position.z = dz * 0.5; const aba = 0.05 * Math.sin(entre(t, tt.sand + 0.35, tt.sand + 0.75) * PI); pilha.scale.set(1 + aba, 1 + aba, 1 - aba);
      fa.forEach((f, i) => { f.g.visible = pao > 0.02; f.g.scale.setScalar(Math.max(0.01, pao)); f.g.position.z = (i ? 1 : -1) * lerp(1.7, 0.34, ap2) - (i ? 0 : 0.1); f.g.position.y = 2.6 * (1 - Math.min(1, pao)); });
      const kLuz = t < C('e1') ? 0 : ease(t, tt.luz - 0.12, tt.luz + 0.12); led.mL.emissiveIntensity = 1.6 * kLuz; led.mP.emissiveIntensity = 0.95 * kLuz; clarao.visible = est('e1', 'f1') && kLuz > 0.02; clarao.position.set(XS, YS, -0.35); clarao.scale.set(6.4, 4.6, 1); clarao.material.opacity = 0.62 * kLuz; mCam.opacity = lerp(0.5, 0.24, kLuz); ms2.uniforms.uO.value = lerp(0.85, 0.62, kLuz); sv1.m.opacity = sv2.m.opacity = lerp(0.38, 0.12, kLuz);
      estoura(t, tt.sand + 0.4, V(XS, YS, 1.2), 2.0, '#FFE07A', 10, 0.6); if (est('e1', 'f1')) { REG('sanduiche', V(XS, YS, 0), 1.5); if (kLuz > 0.3) REG('luz', V(XS, YS, -0.2), 1.4); }

      // ---------- E2: as janelinhas ----------
      const kJ = est('e2', 'f1') ? pop(entre(t, tt.e2 - 0.05, tt.e2 + 0.35)) : 0; lp2.g.visible = kJ > 0.01; lp2.g.position.set(XS, 4.35, 0.9); lp2.g.scale.setScalar(Math.max(0.01, kJ));
      jans.forEach((j, i) => { let a = 0.12 + 0.1 * Math.sin(t * 6 + i * 2); const ab = pop(entre(t, tt.jan + 0.1 + i * 0.22, tt.jan + 0.42 + i * 0.22)); a = lerp(a, 1, clamp(ab)); a = lerp(a, 0, ease(t, tt.ounao - 0.05 + i * 0.05, tt.ounao + 0.25 + i * 0.05)); j.abrir(clamp(a)); });
      if (kJ > 0.4) REG('janelinhas', V(XS, 4.35, 0.9), 1.5);

      // ---------- F1: placa, tampa, teste ----------
      const noF1 = est('f1', 'f2'), zP = -0.21 * ETV - 0.075, eP = ease(t, tt.f1 - 0.05, tt.placa + 0.12), eT = ease(t, tt.fecha + 0.0, tt.tampa + 0.12), gira = ease(t, tt.teste - 0.05, tt.liga - 0.1);
      co.placa.position.set(lerp(-1.6, 0, eP), YT + lerp(1.5, 0.0, eP), lerp(-1.9, zP, eP)); co.placa.rotation.set(0, lerp(-0.7, 0, eP), lerp(0.5, 0, eP)); co.tampa.position.set(lerp(1.8, 0, eT), YT + lerp(1.7, 0, eT), lerp(-2.4, zP - 0.1, eT)); co.tampa.rotation.set(0, lerp(0.6, 0, eT), lerp(-0.4, 0, eT)); co.tampa.visible = t > tt.fecha - 0.12;
      co.paraf.forEach((p, i) => { const e = ease(t, tt.tampa + 0.02 + i * 0.06, tt.tampa + 0.24 + i * 0.06); p.visible = e > 0.01; p.position.z = lerp(-1.0, zP - 0.16, e); p.position.y = YT + (i < 2 ? 1 : -1) * 0.7; p.rotation.z = 9 * (1 - e); });
      tvM.g.rotation.y = PI * (1 - gira) - 0.12 * (1 - gira); const lig = t < C('f1') ? 0 : entre(t, tt.liga - 0.02, tt.liga + 0.1); tvM.m.uniforms.uB.value = lig * (t < tt.liga + 0.2 ? 0.75 + 0.25 * Math.sin(t * 60) : 1);
      EVA.g.visible = sEva.visible = noF1; EVA.g.position.set(X.MONT + 1.8, 0, 1.6); sEva.position.set(X.MONT + 1.8, 0.03, 1.6); const fes = t > tt.liga; EVA.g.rotation.y = fes ? -0.3 : -2.4; EVA.animar(fes ? 'Pular' : 'Acenar', t + 0.3);
      estoura(t, tt.placa + 0.08, V(X.MONT, 0.4 + YT, 0.6), 1.0, '#7DFFB0', 7, 0.45); estoura(t, tt.liga, V(X.MONT, 0.4 + YT, 0.7), 2.1, '#FFFFFF', 12, 0.75);
      if (noF1) { if (t < tt.tampa) REG('placa', V(X.MONT + co.placa.position.x * -1, 0.4 + co.placa.position.y, 0.4), 0.8); if (co.tampa.visible) REG('tampa', V(X.MONT - co.tampa.position.x, 0.4 + co.tampa.position.y, 0.4), 1.4); REG('tvteste', V(X.MONT, 0.4 + YT, 0), 1.4); }

      // ---------- F2: a fila de Manaus ----------
      const PASSO = 3.5, ritmo = 0.42, n = (t - tt.f2) / ritmo, anda = Math.floor(n) + CS(clamp((n - Math.floor(n)) / 0.6));
      filas.forEach((q) => { const L = NF * PASSO, x = ((q.i * PASSO + anda * PASSO + (q.z === -2.5 ? 0 : PASSO / 2)) % L + L) % L; q.g.visible = t >= C('f2') - 0.3; q.g.position.set(X.PORTAO - 1 + x, 0.34, q.z); q.g.rotation.y = 1.0; });
      aves.forEach(({ v, i }) => { v.g.visible = t >= C('f2'); const u = t - tt.f2, q = t >= C('q1'); const x0 = q ? X.SALA : X.PORTAO + 12, w = q ? t - tt.q1 : u; v.g.position.set(x0 + (i ? 5 - 2.2 * w : -5 + 2.4 * w), (q ? 4.6 : i ? 8.6 : 4.3) + (q ? i * 0.9 : 0) + 0.3 * Math.sin(t * 3 + i), q ? -2.5 : 5.5 - 3 * i); v.g.rotation.y = i ? -PI / 2 : PI / 2; v.animar('Voar', t * 1.3 + i); });
      if (est('f2', 'q1')) REG('fila', V(X.PORTAO + 6, 1.7, -2.5), 1.9);

      // ---------- Q1: o sofá e a cama ----------
      const kS = t < C('q1') ? 1 : 1 + 0.12 * janela(t, tt.sofa + 0.3, tt.sofa + 0.4, 0.12, 0.25), kK = 1 + 0.12 * janela(t, tt.cama + 0.15, tt.cama + 0.25, 0.12, 0.25); gS.scale.setScalar(kS); gC.scale.setScalar(kK);
      OTTO.animar('Sentar', 0.6); { const u = (t * 1.5) % 1; MEL.g.position.set(0.0, 0.55 + 0.32 * 4 * u * (1 - u), 0.55); MEL.animar('Pular', t * 1.2); }
      if (t >= C('q1')) { REG('sofa', V(X.SALA - 1.5, 0.6, -0.2), 0.9); REG('cama', V(X.SALA + 1.5, 0.6, -0.2), 0.9); }

      // ---------- o mascote ----------
      for (const p of [m.pernaE, m.pernaD, m.bracoE, m.bracoD, m.gCabeca]) p.rotation.set(0, 0, 0);
      let x = 0, y = 0, z = 2.6, ry = 0, ex = 'feliz', vis = true, macacao = 0;
      const aponta = (lado, k = 1) => { const b = lado > 0 ? m.bracoD : m.bracoE; b.rotation.z = lado * 1.55 * k; b.rotation.x = -0.35 * k; }, festa = (k) => { m.bracoE.rotation.z = -2.6 * k; m.bracoD.rotation.z = 2.6 * k; };
      const passos = (v) => { m.pernaE.rotation.x = 0.6 * Math.sin(t * 11) * v; m.pernaD.rotation.x = -0.6 * Math.sin(t * 11) * v; m.bracoE.rotation.x = -0.5 * Math.sin(t * 11) * v; m.bracoD.rotation.x = 0.5 * Math.sin(t * 11) * v; };
      if (t < C('a2')) { x = -0.35; z = 2.35; ry = t < tt.ja ? 0.4 : lerp(0.4, -0.5, ease(t, tt.ja, tt.monte)); if (t < tt.ja) aponta(1); else aponta(-1, ease(t, tt.ja + 0.1, tt.monte)); ex = t > tt.ja + 0.1 ? 'chocado' : 'feliz'; }
      else if (t < C('b1')) { const k = ease(t, tt.fab - 0.05, tt.fab + 0.25); x = -0.35 + 2.4 * k * entre(t, tt.fab, tt.b1); z = 2.6; ry = 1.3 * k; ex = 'rindo'; m.bracoD.rotation.z = (2.4 + 0.3 * Math.sin(t * 14)) * (1 - k); passos(k); }
      else if (t < C('b3')) { { const k = ease(t, tt.noar - 0.4, tt.sem + 0.2); x = X.VIDRO + 1.45 + 1.4 * k; z = 2.2 - 0.6 * k; } ry = -0.75; m.gCabeca.rotation.x = -0.22; ex = t > tt.noar ? 'chocado' : 'surpreso'; aponta(-1, janela(t, tt.trans, tt.b2 + 0.4) + janela(t, tt.sem, tt.b3)); }
      else if (t < C('c3')) { x = X.FOLHA - 1.75; z = 1.7; ry = 0.6; const o = janela(t, tt.oito, tt.c1 - 0.05, 0.2, 0.1); festa(o); y = 0.18 * o * Math.abs(Math.sin(t * 9)); ex = o > 0.3 ? 'rindo' : t > tt.pont - 0.1 ? 'triste' : t > tt.inim ? 'chocado' : 'surpreso'; if (t > tt.c1) { aponta(1, janela(t, tt.pont - 0.2, tt.c3)); } }
      else if (t < C('d1')) { const e = ease(t, tt.c3 - 0.3, tt.todo + 0.1); x = X.DUCHA - 3.6 * (1 - e); z = 0.45; y = 0.12; ry = e < 0.97 ? PI / 2 : 0; if (e < 0.97) passos(1); macacao = 1; festa(0.75 * sopro); ex = t > tt.banho ? 'rindo' : 'surpreso'; m.gCabeca.rotation.z = 0.1 * Math.sin(t * 19) * sopro; }
      else if (t < C('d2')) { x = X.IMP - 2.0; z = 1.6; ry = 0.7; m.gCabeca.rotation.x = -0.24 * ease(t, tt.vinte - 0.3, tt.vinte); ex = t > tt.vinte ? 'chocado' : 'surpreso'; aponta(1, ease(t, tt.vinte - 0.1, tt.vinte + 0.2)); }
      else if (t < C('d3')) { x = X.COR - 1.75; z = 1.75; ry = 0.6; ex = 'rindo'; const o = janela(t, tt.verm, tt.d3, 0.2, 0.1); y = 0.14 * o * Math.abs(Math.sin(t * 8)); aponta(1, o); }
      else if (t < C('e1')) { x = XG + 1.75; z = 1.8; ry = -0.6; ex = t > tt.estud ? 'rindo' : 'surpreso'; aponta(-1, ease(t, tt.estud, tt.estud + 0.25)); }
      else if (t < C('f1')) { x = XS - 1.95; z = 1.7; ry = 0.65; m.gCabeca.rotation.x = -0.2 * ease(t, tt.e2, tt.jan); ex = t > tt.ounao ? 'surpreso' : t > tt.luz ? 'rindo' : 'feliz'; aponta(1, janela(t, tt.jan, tt.ounao) + janela(t, tt.luz, tt.e2)); }
      else if (t < C('f2')) { x = X.MONT - 1.75; z = 1.9; ry = fes ? 0.3 : 2.4; festa(fes ? 1 : 0); y = fes ? 0.2 * Math.abs(Math.sin(t * 9)) : 0; ex = fes ? 'rindo' : 'surpreso'; }
      else if (t < C('q1')) { x = X.PORTAO + 5.6; z = 3.4; ry = 1.05; ex = 'rindo'; m.bracoE.rotation.z = -(2.4 + 0.3 * Math.sin(t * 10)); }
      else { x = X.SALA; z = 2.0; ry = 0.1 * Math.sin(t * 1.3); ex = t > tt.com ? 'rindo' : 'feliz'; const a = janela(t, tt.sofa + 0.2, tt.cama - 0.05, 0.2, 0.15), b = janela(t, tt.cama + 0.1, tt.com - 0.05, 0.2, 0.15), c = ease(t, tt.com, tt.com + 0.25); aponta(-1, a); aponta(1, b); m.bracoD.rotation.z += (2.45 + 0.35 * Math.sin(t * 9)) * c; m.gCabeca.rotation.y = -0.4 * a + 0.4 * b; }
      roupa.forEach((r) => { r.m.color.copy(macacao ? BR : r.c); });
      m.expressao(ex); m.falar(abertura(t)); m.piscar(piscada(t)); m.g.visible = vis; m.g.position.set(x, y, z); m.g.rotation.set(0, ry, 0); sM.visible = !macacao; sM.position.set(x, 0.03, z); REG('mascote', V(x, y + 0.9, z), 0.9);
      if (est('a2', 'b1')) REG('fabrica', V(X.VIDRO - 2.5, 3.6, 0), 1.8);
    },
  };
}
