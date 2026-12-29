// "Como é feito um videogame": a placa é uma cidade, e a câmera segue a construção dela pela linha da fábrica.
// O plano.json só tem a câmera, os sons e os nomes (eventos falsos) que a conferência cobra.
//
// O palco, em metros, é a mesma fábrica da TV (../como_feita_tv/fabrica.js): a linha corre em x e a câmera olha do lado +z.
// Tudo é função de t (os quadros saem em qualquer ordem). Nada está em escala.
import { kit } from '../como_carro/fabrica.js';
import { bloco, criarCenario, criarLupa, criarChavinha } from '../como_feita_tv/fabrica.js';
import { CHIP, LP, AP, PREDIOS, MIUDAS, RUAS, naRua, criarPlaca, criarCoroa, criarMoeda, criarRodo, criarCabeca, criarForno, criarSolda, criarDissipador, criarVentilador, criarConsole, criarControle, criarInjetora, criarBraco, criarCaixa, criarJogo } from './pecas.js';
import { CURVAS } from '../../camera.js';
import { criarMascote } from '../mascote.js';
import { carregarVila } from '../vila_coral_3d/vila.js';
import { PALAVRAS } from './palavras_tempo.js';
import * as THREE_ from 'three';

// a caixa das pessoas do pacote sai menor do que elas são, então a escala vem da altura do modelo (6,5 unidades)
const GENTE = (a) => ({ escala: a / 6.5 }), va = (n, o) => carregarVila(THREE_, n, o), ETV = 0.35;
const [TV, TAINA, SOFA, MEL, GUI, LIA, TOM, PALMEIRA, ARVORE] = await Promise.all([va('133-televisor', { escala: ETV }), va('015-taina-engenheira', GENTE(1.75)), va('099-sofa-turquesa', { comprimento: 3.7 }), va('029-mel-crianca', GENTE(1.35)), va('030-gui-crianca', GENTE(1.35)), va('031-yara-artista', GENTE(1.7)), va('011-tom-estudante', GENTE(1.7)), va('062-palmeira', { altura: 8 }), va('059-arvore-frondosa', { altura: 8 })]);
export const X = { INI: 0, PLACA: 13, PECAS: 22, CHIP: 33, FORNO: 44, FRIO: 54, FORMA: 64, ROBOS: 75, TESTE: 87, SALA: 150 };

export function montar({ THREE, scene, tempo, registrar }) {
  const PI = Math.PI, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), entre = (t, a, b) => clamp((t - a) / (b - a)), CS = CURVAS.suave, ease = (t, a, b) => CS(entre(t, a, b)), lerp = (a, b, e) => a + (b - a) * e;
  const pop = (x) => { x = clamp(x); const c = 1.7; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); }, janela = (t, a, b, din = 0.25, dout = 0.3) => CS(entre(t, a - din, a)) * (1 - CS(entre(t, b, b + dout)));
  const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }, V = (x, y, z) => new THREE.Vector3(x, y, z);
  const kt = kit(THREE), { mat, basico, malha, caixa, tela, radial, grupo } = kt, memo = {}, T = (n) => (memo[n] ??= tempo(n, 'extra'));
  const est = (t, a, b) => t >= T(a) - 0.001 && (!b || t < T(b) - 0.001);

  // ---------- céu e luz: dia claro ----------
  scene.children.filter((o) => o.isPoints).forEach((o) => { o.visible = false; }); scene.children.filter((o) => o.isAmbientLight).forEach((o) => { o.intensity = 0.2; });
  scene.background = new THREE.Color('#A9DCFF'); scene.fog = new THREE.Fog(new THREE.Color('#CDE9FF'), 90, 700); scene.add(new THREE.HemisphereLight(0xEAF5FF, 0xC9BFAE, 0.98));
  const sol = new THREE.DirectionalLight(0xFFF3DC, 1.18); sol.position.set(-40, 90, 70); scene.add(sol); const contra = new THREE.DirectionalLight(0xBFDFFF, 0.3); contra.position.set(60, 60, -40); scene.add(contra);
  const amb = tela(512, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#DDEBF7'); gr.addColorStop(0.5, '#9DB2C6'); gr.addColorStop(1, '#6E7B88'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = '#FFFFFF'; for (let i = 0; i < 8; i++) g.fillRect(i * 64 + 8, 34, 44, 10); }); amb.mapping = THREE.EquirectangularReflectionMapping; scene.environment = amb;
  const texCeu = tela(8, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#1F7BE0'); gr.addColorStop(0.42, '#6CBDFA'); gr.addColorStop(0.5, '#D2EEFF'); gr.addColorStop(1, '#D2EEFF'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  malha(new THREE.SphereGeometry(1500, 32, 24), new THREE.MeshBasicMaterial({ map: texCeu, side: THREE.BackSide, fog: false, depthWrite: false }), scene).renderOrder = -10;
  const cen = criarCenario(kt); scene.add(cen.g); cen.g.children.filter((o) => o.geometry?.type === 'CircleGeometry' && o.position.y === 6.6).forEach((o) => { o.visible = false; });

  // as faixas amarelas do chão somem com a legenda dourada, então aqui elas são roxas e escuras
  cen.g.traverse((o) => { if (o.isMesh) for (const a of [].concat(o.material)) if (!a.map && a.color && ['ffc22e', 'ffc91f', 'ffcc33'].includes(a.color.getHexString())) a.color.set('#3B2A8F'); });

  // ---------- brilhos e plaquinhas ----------
  const texPonto = radial([[0, 'rgba(255,255,255,1)'], [0.35, 'rgba(255,255,255,0.85)'], [0.6, 'rgba(255,255,255,0.25)'], [1, 'rgba(255,255,255,0)']]);
  const texEstrela = tela(64, 64, (g) => { g.translate(32, 32); g.fillStyle = '#FFFFFF'; for (const a of [0, PI / 2, PI / 4, -PI / 4]) { g.save(); g.rotate(a); g.beginPath(); g.moveTo(-31, 0); g.lineTo(0, -4); g.lineTo(31, 0); g.lineTo(0, 4); g.closePath(); g.fill(); g.restore(); } });
  const sprite = (tex, cor, op = {}) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color: new THREE.Color(cor), transparent: true, depthWrite: false, fog: false, ...op })); s.visible = false; scene.add(s); return s; };
  const estrelas = Array.from({ length: 28 }, () => sprite(texEstrela, '#FFFFFF', { depthTest: false })); estrelas.forEach((s) => { s.renderOrder = 15; }); let nEst = 0;
  const estoura = (t, t0, p, raio, cor = '#FFFFFF', n = 8, tam = 0.5) => { const u = entre(t, t0, t0 + 0.5); if (u <= 0 || u >= 1) return; for (let i = 0; i < n && nEst < estrelas.length; i++) { const s = estrelas[nEst++], a = (i / n) * 2 * PI + 0.4; s.visible = true; s.material.color.set(cor); s.material.opacity = 1 - u * u; s.position.set(p.x + Math.cos(a) * raio * Math.sqrt(u), p.y + Math.sin(a) * raio * Math.sqrt(u), p.z + 0.1); s.scale.setScalar(tam * (1 - 0.6 * u)); } };
  const placa = (alt, w = 512, fonte = 118) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = 170; const g = cv.getContext('2d'), tx = new THREE.CanvasTexture(cv), s = sprite(tx, '#FFFFFF', { depthTest: false }); s.renderOrder = 20; let antes = null;
    return (texto, p, k) => { s.visible = k > 0.02; if (!s.visible) return; if (texto !== antes) { antes = texto; g.clearRect(0, 0, w, 170); g.fillStyle = '#1E3557'; g.beginPath(); g.roundRect(8, 8, w - 16, 154, 60); g.fill(); g.lineWidth = 10; g.strokeStyle = '#FFC22E'; g.stroke(); g.font = `900 ${fonte}px Arial, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#FFFFFF'; g.fillText(texto, w / 2, 92); tx.needsUpdate = true; } s.position.copy(p); s.scale.set(alt * k * w / 170, alt * k, 1); }; };
  const pVel = placa(0.62, 1000, 104), pBi = placa(0.62, 960, 112), pRob = placa(0.95, 640), pSeg = placa(0.95, 860);

  // cada estação é um grupo: só aparece na vez dela e no passeio pela fábrica (A2)
  const E = {}, estacao = (n) => (E[n] = grupo(scene)), mTr = mat('#2A3550', { roughness: 0.6 }), mAm = mat('#3B2A8F', { roughness: 0.45 }), mBr = mat('#F4F8FB', { roughness: 0.45 });
  // a mesa inclinada que segura a placa; devolve o grupo local da placa (z sai da placa)
  const mesa = (pai, x, inc, y) => { const q = grupo(pai, [x, y, 0]); q.rotation.x = inc; malha(bloco(THREE, LP + 0.4, AP + 0.4, 0.2, 0.08), mBr, q, [0, 0, -0.17]); malha(bloco(THREE, LP + 0.46, 0.1, 0.34, 0.04), mAm, q, [0, -AP / 2 - 0.2, -0.1]); malha(bloco(THREE, 1.1, y - 0.42, 0.7, 0.1), mTr, pai, [x, (y - 0.42) / 2, -0.3]); malha(bloco(THREE, 2.4, 0.16, 1.7, 0.07), mTr, pai, [x, 0.08, -0.2]); return q; };
  const noMundo = (q, x, y, z) => { q.updateWorldMatrix(true, false); return q.localToWorld(V(x, y, z)); };

  // ---------- A: o console se abre e tem uma cidade dentro ----------
  const eA = estacao('A'), XC = 0.35, con = criarConsole(kt, { comPlaca: true }), gCon = grupo(eA, [XC, 0.95, 0]); gCon.rotation.x = 0.3; gCon.add(con.g); malha(bloco(THREE, 3.0, 0.62, 1.7, 0.12), mBr, eA, [XC, 0.31, -0.15]); malha(bloco(THREE, 3.06, 0.08, 1.76, 0.03), mAm, eA, [XC, 0.52, -0.15]);
  const carro = (cor) => { const g = grupo(); malha(bloco(THREE, 0.13, 0.07, 0.045, 0.02), mat(cor, { roughness: 0.3 }), g, [0, 0, 0.034]); malha(bloco(THREE, 0.07, 0.06, 0.04, 0.015), mat('#DDF4FF', { roughness: 0.2 }), g, [-0.008, 0, 0.074]); return g; };
  const carros = Array.from({ length: 13 }, (_, i) => { const c = carro(['#FF3B5C', '#FFC22E', '#2F7BFF', '#FFFFFF', '#FF7A2E'][i % 5]); con.placa.g.add(c); return c; });

  // ---------- B1: a placa, as ruas e a energia ----------
  const e1 = estacao('PLACA'), q1 = mesa(e1, X.PLACA, -0.55, 1.75), p1 = criarPlaca(kt); q1.add(p1.g); [...p1.pecas, ...p1.miudas].forEach((p) => { p.g.visible = false; }); p1.chip.g.visible = false;
  const mLuz = basico('#FFF7B0'), pulsos = Array.from({ length: 30 }, () => { const g = grupo(p1.g); malha(new THREE.SphereGeometry(0.042, 14, 10), mLuz, g); const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: texPonto, color: new THREE.Color('#FFE14A'), transparent: true, opacity: 0.75, depthWrite: false, blending: THREE.AdditiveBlending })); s.scale.setScalar(0.3); g.add(s); return g; });

  // ---------- B2 e B3: a pasta e as peças ----------
  const e2 = estacao('PECAS'), q2 = mesa(e2, X.PECAS, -0.72, 1.75), p2 = criarPlaca(kt); q2.add(p2.g); p2.chip.g.visible = false; const rodo = criarRodo(kt); q2.add(rodo.g); const cab = criarCabeca(kt); q2.add(cab.g); const trilho = malha(bloco(THREE, 3.9, 0.16, 0.16, 0.05), mTr, q2); trilho.userData.encaixe = true;
  const pads = []; for (const [t, x, y, a, b] of PREDIOS) { if (t === 'lata') pads.push([x - 0.05, y], [x + 0.05, y]); else for (const i of [-1, 1]) for (const j of [-1, 0, 1]) pads.push([x + i * a * 0.36, y + j * b * 0.34]); } for (const [x, y] of MIUDAS) pads.push([x - 0.026, y], [x + 0.026, y]); for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) pads.push([CHIP.x - 0.25 + i * 0.1, CHIP.y - 0.25 + j * 0.1]);
  const mPas = mat('#C9D3DE', { roughness: 0.5 }), pastas = new THREE.InstancedMesh(new THREE.SphereGeometry(0.027, 10, 8), mPas, pads.length); pastas.frustumCulled = false; p2.g.add(pastas); const M4 = new THREE.Matrix4(), Q0 = new THREE.Quaternion(), ZERO = V(0, 0, 0);
  // a cabeça varre a placa em seis fileiras; cada peça cai quando a cabeça passa por cima
  const NFI = 6, TX = 1.42, fil = (y) => clamp(Math.floor((1.12 - y) / (2.24 / NFI)), 0, NFI - 1), todas = [...p2.pecas, ...p2.miudas].map((p) => { const f = fil(p.y), d = f % 2 ? 1 - (p.x + TX) / (2 * TX) : (p.x + TX) / (2 * TX); return { ...p, u: (f + clamp(d)) / NFI }; });

  // ---------- C: o chip, a moeda e as chavinhas ----------
  const e3 = estacao('CHIP'), q3 = mesa(e3, X.CHIP, -0.72, 1.75), p3 = criarPlaca(kt); q3.add(p3.g); const coroa = criarCoroa(kt); coroa.g.rotation.x = PI / 2; p3.chip.g.add(coroa.g); const cabo = malha(new THREE.CylinderGeometry(0.035, 0.035, 3.2, 14), mAm, p3.g);  cabo.rotation.x = PI / 2;
  const RM = 0.86, moeda = criarMoeda(kt, RM); e3.add(moeda.g); const past = grupo(e3); { const o = p3.chip.g.children[1].clone(); o.material = o.material.map((m) => m.clone()); o.position.set(0, 0, 0); o.scale.setScalar((2 * RM * 17.5 / 27) / (CHIP.l * 0.58)); past.add(o); }
  const lp = criarLupa(kt, 1.5); e3.add(lp.g); const chs = []; for (let l = -3; l <= 3; l++) for (let c = -3; c <= 3; c++) { const x = c * 0.42, y = l * 0.42; if (Math.hypot(x, y) > 1.2) continue; const q = criarChavinha(kt); q.g.position.set(x, y, 0); q.g.scale.setScalar(0.74); lp.dentro.add(q.g); chs.push({ ...q, ord: hash(l * 7 + c) }); }

  // ---------- D: o forno e a solda ----------
  const e4 = estacao('FORNO'), fo = criarForno(kt); fo.g.position.x = X.FORNO; e4.add(fo.g); const tren = grupo(e4, [X.FORNO, 0, 0]), q4 = grupo(tren, [0, 1.95, 0]); q4.rotation.x = -0.8; malha(bloco(THREE, LP + 0.2, AP + 0.1, 0.14, 0.05), mBr, q4, [0, 0, -0.14]); malha(bloco(THREE, 1.4, 0.8, 0.4, 0.08), mTr, tren, [0, 1.16, -0.35]); const p4 = criarPlaca(kt); q4.add(p4.g);
  const lps = criarLupa(kt, 1.55); e4.add(lps.g); lps.fundo.material.color.set('#5A2414'); const so = criarSolda(kt); so.g.scale.setScalar(0.8); so.g.position.y = 0.12; lps.dentro.add(so.g);

  // ---------- E: o chip esquenta; o bloco de metal e o ventilador ----------
  const e5 = estacao('FRIO'), q5 = mesa(e5, X.FRIO, -0.72, 1.75), p5 = criarPlaca(kt); q5.add(p5.g); const dis = criarDissipador(kt, 0.92); p5.g.add(dis.g); const ven = criarVentilador(kt, 0.48); p5.g.add(ven.g); const brasa = sprite(texPonto, '#FF4A1E', { blending: THREE.AdditiveBlending });
  const ondas = Array.from({ length: 4 }, () => { const pts = []; for (let i = 0; i <= 20; i++) pts.push(V(0.06 * Math.sin(i * 0.95), i * 0.032, 0)); return malha(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.022, 8), basico('#FF5A2A', { transparent: true, depthWrite: false }), e5); });
  const ventos = Array.from({ length: 14 }, () => malha(new THREE.CapsuleGeometry(0.02, 0.42, 4, 8), basico('#FFFFFF', { transparent: true, depthWrite: false }), p5.g));

  // ---------- F: o plástico ----------
  const e6 = estacao('FORMA'), inj = criarInjetora(kt); inj.g.position.x = X.FORMA; e6.add(inj.g); const NB = 70, CB = ['#29D7E8', '#FFFFFF', '#7B4FD6', '#FFFFFF'], bolas = Array.from({ length: NB }, (_, i) => malha(new THREE.SphereGeometry(0.075, 14, 10), mat(CB[i % 4], { roughness: 0.35 }), inj.g));
  const NM = 16, mMassa = Array.from({ length: NM }, () => mat('#FFFFFF', { roughness: 0.3, emissive: new THREE.Color('#FF6A10'), emissiveIntensity: 0 })), massa = mMassa.map((m) => malha(new THREE.SphereGeometry(0.085, 14, 10), m, inj.g)); const tampa6 = criarConsole(kt).tampa; const gT = grupo(e6); tampa6.position.set(0, 0, 0); gT.add(tampa6);

  // ---------- G: os robôs ----------
  const e7 = estacao('ROBOS'); malha(bloco(THREE, 32.4, 0.42, 1.7, 0.08), mTr, e7, [83, 0.21, 0]); for (const s of [-1, 1]) caixa(66.8, 99.2, 0.42, 0.5, s * 0.84 - 0.05, s * 0.84 + 0.05, mAm, e7);
  malha(new THREE.PlaneGeometry(4.2, 2.8), basico('#FFFFFF', { map: tela(600, 400, (c) => { c.fillStyle = '#FFFFFF'; c.fillRect(0, 0, 600, 400); c.fillStyle = '#D4122E'; c.beginPath(); c.arc(300, 200, 120, 0, 7); c.fill(); }) }), e7, [79.2, 4.7, -8.1]);
  const PA = 1.95, NR = 16, bracos = []; for (let i = 0; i < NR; i++) for (const s of [-1, 1]) { const b = criarBraco(kt, ['#FF7A2E', '#29B7C9', '#7B4FD6', '#FFC22E'][(i + (s > 0 ? 2 : 0)) % 4]); b.g.position.set(X.ROBOS + (i - 3.5) * PA, 0, s * 2.0); if (s > 0) b.g.rotation.y = PI; e7.add(b.g); bracos.push({ ...b, i, s }); }
  const linha = Array.from({ length: 19 }, () => { const c = criarConsole(kt); c.g.scale.setScalar(0.42); const pp = malha(bloco(THREE, 3.0, 0.08, 2.3, 0.03), mat('#0E7F43', { roughness: 0.5 }), c.base, [0, 0.22, 0]); void pp; const d = criarDissipador(kt, 1.5); d.g.rotation.x = -PI / 2; d.g.position.y = 0.27; c.base.add(d.g); e7.add(c.g); return { ...c, d }; });

  // ---------- H: o teste e a caixa ----------
  const e8 = estacao('TESTE'), jogo = criarJogo(kt); malha(bloco(THREE, 3.6, 0.9, 2.5, 0.12), mBr, e8, [X.TESTE, 0.45, -0.3]); caixa(X.TESTE - 1.75, X.TESTE + 1.75, 0.74, 0.82, 0.94, 0.98, mAm, e8);
  TV.g.traverse((o) => { if (/Reflexo/.test(o.name)) o.visible = false; }); const gTV = grupo(e8, [X.TESTE, 0.9, -0.75]); gTV.add(TV.g); malha(new THREE.PlaneGeometry(7.84 * ETV, 4.62 * ETV), jogo.m, gTV, [0, 3.85 * ETV, 0.24 * ETV + 0.014]);
  const con8 = criarConsole(kt), gC8 = grupo(e8); con8.g.scale.setScalar(0.46); gC8.add(con8.g); const cx = criarCaixa(kt, 1.86, 0.62, 1.52); cx.g.position.set(X.TESTE, 0, 2.55); e8.add(cx.g); e8.add(TAINA.g); const sTa = cen.sombra(0.7, 0.5);

  // ---------- Q: a sala ----------
  const e9 = estacao('SALA'); const tap = malha(new THREE.CircleGeometry(3.3, 64), mat('#FFB23E', { roughness: 1 }), e9, [X.SALA, 0.03, 0.4]); tap.rotation.x = -PI / 2; const tp2 = malha(new THREE.RingGeometry(2.5, 2.8, 64), mat('#FFFFFF', { roughness: 1 }), e9, [X.SALA, 0.045, 0.4]); tp2.rotation.x = -PI / 2; const gS = grupo(e9, [X.SALA, 0, -0.5]); gS.add(SOFA.g);
  const turma = [[MEL, -1.08, 0.62, 0.05, 'Sentar'], [GUI, 1.08, 0.62, 0.05, 'Sentar'], [LIA, -2.3, 0, 0.7, 'Pular', 1.75], [TOM, 2.3, 0, 0.7, 'Pular', 2.2]]; turma.forEach(([v]) => e9.add(v.g)); const ctl = ['#F7FAFD', '#FF3B5C', '#29D7E8'].map((c) => { const q = criarControle(kt, c); scene.add(q.g); return q; });
  const verde = (v, x, z, s) => { const o = v.g.clone(true); o.position.set(x, 0, z); o.rotation.y = x * 2.3; o.scale.multiplyScalar(s); e9.add(o); }; for (let i = 0; i < 9; i++) verde(i % 2 ? PALMEIRA : ARVORE, X.SALA - 28.8 + i * 7.2, -13 - 2 * hash(i * 2.9), 0.9 + 0.12 * hash(i * 7));
  const confetes = Array.from({ length: 46 }, (_, i) => malha(new THREE.PlaneGeometry(0.11, 0.15), basico(['#FF3B5C', '#FFC22E', '#29D7E8', '#7B4FD6', '#22C24A'][i % 5], { side: THREE.DoubleSide }), e9));

  // ---------- o mascote ----------
  const m = criarMascote(THREE, kt, { chave: false }); m.g.scale.setScalar(0.8); scene.add(m.g); const sM = cen.sombra(0.7, 0.5);
  const abertura = (t) => { for (const [a, b] of PALAVRAS) { if (t < a) return 0; if (t <= b) { const u = (t - a) / Math.max(0.06, b - a); return Math.sin(PI * Math.min(1, u)) * (0.65 + 0.35 * Math.abs(Math.sin(t * 21))); } } return 0; };
  const piscada = (t) => { const f = (t + 0.7) % 3.1, g = (t + 2.3) % 7.3; return Math.max(f < 0.13 ? Math.sin(PI * f / 0.13) : 0, g > 0.2 && g < 0.33 ? Math.sin(PI * (g - 0.2) / 0.13) : 0); };
  scene.traverse((o) => { if (o.isMesh) for (const a of [].concat(o.material)) if (a.isMeshStandardMaterial) a.envMapIntensity = 0.36; });
  // cada pessoa e cada placa montada é um corpo só para a conferência de atravessamento
  for (const g of [m.g, TAINA.g, MEL.g, GUI.g, LIA.g, TOM.g, SOFA.g, TV.g, p1.g, p2.g, p3.g, p4.g, p5.g, ...bracos.map((b) => b.g), ...ctl.map((c) => c.g)]) g.userData.corpo = true;

  const VEZ = { A: ['inicio', 'B1'], PLACA: ['B1', 'B2'], PECAS: ['B2', 'C1'], CHIP: ['C1', 'D1'], FORNO: ['D1', 'E1'], FRIO: ['E1', 'F1'], FORMA: ['F1', 'G1'], ROBOS: ['G1', 'H1'], TESTE: ['H1', 'Q1'], SALA: ['Q1', null] };
  return {
    desenhar(t) {
      nEst = 0; estrelas.forEach((s) => { s.visible = false; }); const REG = (n, p, r) => registrar(n, p, r, true), tour = est(t, 'A2.2', 'B1'); for (const n in VEZ) E[n].visible = est(t, ...VEZ[n]) || (tour && n !== 'SALA' && n !== 'TESTE');

      // ---------- A ----------
      const abre = ease(t, T('A1.2') - 0.25, T('A1:cidade') + 0.1); con.tampa.position.set(0, lerp(0.6, 2.35, abre), lerp(0, -0.95, abre)); con.tampa.rotation.x = -0.95 * abre; con.mL.color.setRGB(0.16, 0.7 + 0.2 * Math.sin(t * 5), 0.91);
      carros.forEach((c, i) => { const u = (t * (0.34 + 0.12 * hash(i)) + hash(i * 3)) % 1, v = i % 2 ? u : 1 - u, p = naRua(i, v); c.position.set(p.x, p.y, 0.066); c.rotation.z = p.ang + (i % 2 ? 0 : PI); c.scale.setScalar(0.02 + 0.98 * Math.min(1, 8 * Math.min(u, 1 - u))); });
      if (E.A.visible) { REG('console', V(XC, 1.35, 0), 1.6); if (abre > 0.45) REG('cidade', V(XC, 1.3, 0.1), 1.1); estoura(t, T('A1:cidade'), V(XC, 1.8, 0.8), 1.7, '#FFE07A', 10, 0.55); }
      if (tour) REG('fabrica', V(X.PLACA - 2, 2.2, 0), 1.8);

      // ---------- B1 ----------
      const uA = tour ? 1 : 1.05 * ease(t, T('B1.2') - 0.25, T('B1:cobre')); p1.mR.uniforms.uA.value = t < T('B1') && !tour ? 1 : uA; const kE = ease(t, T('B1.3') - 0.05, T('B1.3') + 0.3); pulsos.forEach((p, i) => { const u = (t * 0.75 + hash(i * 5)) % 1, q = naRua(i, u); p.visible = kE > 0.02 && !tour; p.position.set(q.x, q.y, 0.1); p.scale.setScalar(Math.max(0.01, kE * Math.min(1, 9 * Math.min(u, 1 - u)))); });
      if (est(t, 'B1', 'B2')) { REG('placa', V(X.PLACA, 1.75, 0), 1.6); if (uA > 0.08) REG('ruas', V(X.PLACA, 1.8, 0.1), 1.3); if (kE > 0.3) REG('energia', V(X.PLACA, 1.8, 0.15), 1.2); }

      // ---------- B2 e B3 ----------
      const a2 = T('B2:maquina') - 0.15, b2 = T('B2:metal') + 0.35, xR = tour ? 2.3 : lerp(-LP / 2 - 0.55, LP / 2 + 0.75, ease(t, a2, b2)), saiu = ease(t, b2 - 0.05, b2 + 0.3); rodo.g.position.set(xR + 0.6 * saiu, 0, 0.35 * saiu); rodo.g.visible = !tour && saiu < 0.98; rodo.rolo.rotation.y = -xR * 9;
      pads.forEach(([x, y], i) => { const k = pop(entre(xR - x, 0.0, 0.12)); M4.compose(V(x, y, 0.066), Q0, k > 0.01 ? V(k, k, 0.7 * k) : ZERO); pastas.setMatrixAt(i, M4); }); pastas.instanceMatrix.needsUpdate = true;
      const c0 = T('B2:outra') + 0.05, c1 = T('B3:segundo') + 0.35, uC = tour ? 2 : entre(t, c0, c1), f = Math.min(NFI - 1, Math.floor(uC * NFI)), d = uC * NFI - f, vir = d > 0.9 && f < NFI - 1 ? CS((d - 0.9) / 0.1) : 0; const xH = (f % 2 ? 1 - Math.min(1, d) : Math.min(1, d)) * 2 * TX - TX, yH = 1.12 - 2.24 * (f + 0.5 + vir) / NFI, chega = ease(t, c0 - 0.55, c0), vai = ease(t, c1, c1 + 0.4); cab.g.visible = !tour && t > c0 - 0.55; cab.g.position.set(xH + 2.6 * vai, yH, lerp(2.4, 0.06, chega) + 0.8 * vai); trilho.visible = cab.g.visible; trilho.position.set(0, yH, cab.g.position.z + 1.0);
      todas.forEach((p) => { const w = tour ? 1 : entre(uC, p.u, p.u + 0.045); p.g.visible = w > 0; p.g.position.z = (p.alt === 0.034 ? 0.067 : 0.05) + 0.42 * (1 - w * w); });
      if (est(t, 'B2', 'C1')) { if (saiu < 0.6) REG('rodo', noMundo(q2, xR, 0, 0.3), 0.8); if (xR > -0.9) REG('pasta', noMundo(q2, 0, 0, 0.1), 1.1); if (t > c0 - 0.1) REG('pecas', noMundo(q2, 0, 0.2, 0.2), 1.3); const k = pop(entre(t, T('B3.2') - 0.1, T('B3.2') + 0.25)); pVel('+30 por segundo', V(X.PECAS, 4.15, 0.6), k); if (k > 0.4) REG('contador', V(X.PECAS, 4.15, 0.6), 1.3); }

      // ---------- C ----------
      const cai = ease(t, T('C1') - 0.1, T('C1:chip') + 0.12), zC = tour ? 0.05 : lerp(2.1, 0.05, cai), bate = T('C1:chip') + 0.1; p3.chip.g.position.set(CHIP.x, CHIP.y, zC); cabo.visible = !tour && t < bate + 0.35; cabo.position.set(CHIP.x, CHIP.y, zC + 1.95 + 2.5 * ease(t, bate, bate + 0.35)); const kC = tour ? 0 : pop(entre(t, T('C1:chefe') - 0.05, T('C1:chefe') + 0.3)); coroa.g.visible = kC > 0.02; coroa.g.scale.setScalar(Math.max(0.01, kC) * 0.8); coroa.g.position.z = 0.13 + 0.05 * Math.abs(Math.sin(t * 6)); if (cabo.visible) cabo.position.z += 0.12;
      [...p3.pecas].forEach((p, i) => { const u = entre(t, bate + 0.06 * (Math.hypot(p.x - CHIP.x, p.y - CHIP.y)) * 3, bate + 0.35 + 0.18 * Math.hypot(p.x, p.y)); p.g.position.z = 0.05 + 0.14 * Math.sin(PI * u) * (u < 1 ? 1 : 0); });
      const kMo = pop(entre(t, T('C2') - 0.05, T('C2') + 0.25)) * (1 - ease(t, T('C2.3') - 0.05, T('C2.3') + 0.2)), kPa = pop(entre(t, T('C2') - 0.1, T('C2') + 0.2)) * (1 - ease(t, T('C2.3') + 0.05, T('C2.3') + 0.3)); moeda.g.visible = est(t, 'C2') && kMo > 0.02; moeda.g.position.set(X.CHIP + 0.82, 4.15, 0.8); moeda.g.scale.setScalar(Math.max(0.01, kMo)); moeda.g.rotation.y = 0.35 * Math.sin(t * 2.6); past.visible = est(t, 'C2') && kPa > 0.02; past.position.set(X.CHIP - 0.88, 4.15, 0.8); past.scale.setScalar(Math.max(0.01, kPa)); past.rotation.y = 0.35 * Math.sin(t * 2.6 + 0.6);
      const kL = est(t, 'C2') ? pop(entre(t, T('C2.3') + 0.12, T('C2.3') + 0.5)) : 0; lp.g.visible = kL > 0.02; lp.g.position.set(X.CHIP, 4.15, 0.75); lp.g.scale.setScalar(Math.max(0.01, kL)); chs.forEach((q) => { const a = 0.5 + 0.5 * Math.sin(t * (5 + 6 * q.ord) + q.ord * 40), s = CS(clamp((a - 0.35) / 0.3)); q.alavanca.rotation.x = lerp(0.5, -0.5, s); q.alavanca.position.y = lerp(-0.06, 0.06, s); q.mL.emissiveIntensity = 1.5 * s; });
      const nB = 1e10 * Math.pow(ease(t, T('C2.3') + 0.3, T('C2:bilhoes') + 0.2), 2); pBi((nB >= 1e10 ? '+' : '') + Math.round(nB).toLocaleString('pt-BR'), V(X.CHIP, 6.15, 0.9), kL);
      if (est(t, 'C1', 'D1')) { REG('chip', t < T('C2') ? noMundo(q3, CHIP.x, CHIP.y, zC + 0.1) : V(X.CHIP - 0.88, 4.15, 0.8), 0.6); if (kMo > 0.4) REG('moeda', V(X.CHIP + 0.82, 4.15, 0.8), 0.86); if (kL > 0.4) REG('chavinhas', V(X.CHIP, 4.15, 0.75), 1.5); estoura(t, bate, noMundo(q3, CHIP.x, CHIP.y, 0.5), 1.5, '#FFE07A', 11, 0.6); }

      // ---------- D ----------
      const xF = tour ? -0.0 : lerp(-3.9, 0, ease(t, T('D1') - 0.35, T('D1:forno') + 0.35)); tren.position.x = X.FORNO + xF; const gr = Math.round(lerp(25, 240, ease(t, T('D1.2'), T('D1:quarenta')))); fo.escreve(`${tour ? 240 : gr} °C`); const pul = 0.5 + 0.5 * Math.sin(t * 7); fo.mF.color.setRGB(1, 0.42 + 0.1 * pul, 0.12); fo.barras.forEach((b, i) => b.color.setRGB(1, 0.78 + 0.12 * Math.sin(t * 6 + i), 0.36));
      const kS = est(t, 'D2') ? pop(entre(t, T('D2') - 0.05, T('D2') + 0.3)) : 0; lps.g.visible = kS > 0.02; lps.g.position.set(X.FORNO, 2.95, 2.1); lps.g.scale.setScalar(Math.max(0.01, kS)); const der = ease(t, T('D2:derrete') + 0.02, T('D2:derrete') + 0.62), gru = ease(t, T('D2:gruda') - 0.1, T('D2:gruda') + 0.3); so.bolas.forEach((b, i) => { const k = 1 - ease(der, 0.35 * hash(i), 0.55 + 0.4 * hash(i)); b.visible = k > 0.03; b.scale.set(1 + 0.5 * (1 - k), Math.max(0.05, k), 1); }); so.montes.forEach((q) => { const k = lerp(0.02, 1, der); q.visible = der > 0.03; q.scale.set(0.35 + 0.6 * k, k, 0.35 + 0.6 * k); }); so.mS.emissiveIntensity = 0.55 * janela(t, T('D2:derrete') + 0.2, T('D2:gruda') + 0.1, 0.3, 0.6); so.peca.position.y = lerp(-0.36, -0.53, gru);
      if (est(t, 'D1', 'E1')) { REG('placaforno', V(X.FORNO + Math.max(-2.2, xF), 1.95, 0.3), 1.2); REG('forno', V(X.FORNO, 2.5, 1), 1.9); if (kS > 0.4) REG('solda', V(X.FORNO, 2.95, 2.1), 1.5); estoura(t, T('D2:gruda') + 0.25, V(X.FORNO, 2.95, 2.4), 1.5, '#FFFFFF', 9, 0.5); }

      // ---------- E ----------
      const zD = 0.171, tD = T('E2:bloco') + 0.05, tV = T('E2:ventilador') - 0.02, quente = tour ? 0 : ease(t, T('E1:chip'), T('E1:esquenta') + 0.4) * (1 - ease(t, tV + 0.35, tV + 1.0)); p5.chip.calor(quente * (0.8 + 0.2 * Math.sin(t * 11))); const cD = entre(t, T('E2') - 0.2, tD), cV = entre(t, tV - 0.45, tV); dis.g.visible = tour || cD > 0; dis.g.position.set(CHIP.x, CHIP.y, tour ? zD : lerp(2.2, zD, cD * cD)); ven.g.visible = tour || cV > 0; ven.g.position.set(CHIP.x, CHIP.y, (tour ? 0 : lerp(2.2, 0, cV * cV)) + zD + dis.topo + 0.01); ven.pas.rotation.z = -(t > tV ? 2.6 * Math.pow(Math.min(1, t - tV), 2) + 9 * Math.max(0, t - tV - 0.5) : 0);
      brasa.visible = E.FRIO.visible && quente > 0.03; if (brasa.visible) { brasa.position.copy(noMundo(q5, CHIP.x, CHIP.y, 0.3)); brasa.scale.setScalar(2.4 + 0.25 * Math.sin(t * 9)); brasa.material.opacity = 0.6 * quente * (1 - 0.6 * cD); }
      ondas.forEach((o, i) => { const u = (t * 0.9 + [0, 0.5, 0.25, 0.75][i]) % 1, k = quente * (1 - ease(t, tD - 0.3, tD)), b = noMundo(q5, CHIP.x - 0.42 + 0.28 * i, CHIP.y + 0.1, 0.3); o.visible = !tour && k > 0.03; o.position.set(b.x, b.y + 0.15 + 0.9 * u, b.z); o.material.opacity = 0.85 * k * Math.sin(PI * u); });
      ventos.forEach((v, i) => { const u = (t * 1.7 + hash(i)) % 1, a = i / 14 * 2 * PI, k = tour ? 0 : ease(t, tV + 0.2, tV + 0.5); v.visible = k > 0.03; v.position.set(CHIP.x + 0.42 * Math.cos(a), CHIP.y + 0.42 * Math.sin(a), 0.95 + 0.9 * u); v.rotation.x = PI / 2; v.material.opacity = 0.8 * k * Math.sin(PI * u); });
      if (est(t, 'E1', 'F1')) { REG('chipquente', noMundo(q5, CHIP.x, CHIP.y, 0.2), 0.7); if (cD > 0) REG('metal', noMundo(q5, CHIP.x, CHIP.y, dis.g.position.z + 0.2), 0.6); if (cV > 0.3) REG('ventilador', noMundo(q5, CHIP.x, CHIP.y, ven.g.position.z + 0.1), 0.62); estoura(t, tD, noMundo(q5, CHIP.x, CHIP.y, 0.5), 1.0, '#FFFFFF', 8, 0.45); }

      // ---------- F ----------
      const YC = inj.YC, tB = T('F1.2') - 0.1, tR = T('F1.3') - 0.35, fecha = tour ? 0 : ease(t, T('F1') + 0.35, T('F1.2') + 0.5), abreF = ease(t, T('F1:numa') + 0.0, T('F1:forma') + 0.1), aperta = 0.03 * Math.sin(PI * entre(t, T('F1:apertadas'), T('F1:apertadas') + 0.4)); inj.movel.position.x = 0.64 + 0.95 * (1 - fecha + abreF) - aperta; inj.rosca.rotation.x = -(t > tR ? 7 * (t - tR) : 0);
      bolas.forEach((b, i) => { const t0 = tB + 1.1 * (i / NB), u = entre(t, t0, t0 + 0.4), a = hash(i * 3) * 2 * PI, n = Math.floor(i / 14), y1 = 2.82 + 0.125 * n, r = (0.13 + 0.105 * n) * Math.sqrt(hash(i * 7)), desce = 0.42 * ease(t, tR + 0.3, T('F1:forma')); b.visible = tour || u > 0; const yf = Math.max(2.74, y1 - desce), rf = Math.min(r, 0.12 + 0.55 * (yf - 2.74)); b.position.set(-1.85 + rf * Math.cos(a), lerp(4.9, yf, tour ? 1 : u * u), rf * Math.sin(a)); });
      massa.forEach((b, i) => { const u = ((t - tR) * 0.62 + i / NM) % 1, on = !tour && t > tR && (t - tR) * 0.62 > 1 - i / NM - 0.55; b.visible = on && u > 0.02; const a = u * 22 + i; b.position.set(lerp(-1.95, -0.32, u), YC + 0.32 * Math.sin(a) * 0.9, 0.12 + 0.2 * Math.abs(Math.cos(a))); const q = ease(u, 0.25, 0.7); mMassa[i].color.set('#FFFFFF').lerp(new THREE.Color('#FF8A2E'), q); mMassa[i].emissiveIntensity = 0.7 * q; b.scale.set(1 + 0.9 * q, 1 - 0.25 * q, 1); });
      const sai6 = ease(t, T('F1:forma') - 0.12, T('F1:forma') + 0.3); gT.visible = !tour && est(t, 'F1') && abreF > 0.25; gT.scale.setScalar(lerp(0.42, 0.72, sai6)); gT.position.set(X.FORMA + lerp(0.8, -0.25, sai6), YC + 0.35 * sai6, lerp(-0.1, 1.75, sai6)); gT.rotation.set(lerp(0, 1.15, sai6), 0, lerp(PI / 2, 0, sai6));
      if (est(t, 'F1', 'G1')) { REG('molde', V(X.FORMA + 0.8, YC, 0.3), 1.1); if (t > tB + 0.1) REG('bolinhas', V(X.FORMA - 1.85, 3.3, 0), 0.7); REG('rosca', V(X.FORMA - 1.2, YC, 0.2), 0.95); estoura(t, T('F1:forma') + 0.2, V(X.FORMA - 0.25, YC + 0.35, 2.2), 1.7, '#FFFFFF', 10, 0.5); }

      // ---------- G ----------
      const RIT = 0.95, n = (t - T('G1')) / RIT + 3, k0 = Math.floor(n), fr = n - k0, anda = k0 + CS(clamp(fr / 0.42)), trab = Math.sin(PI * clamp((fr - 0.42) / 0.58)); const L = 19 * PA;
      linha.forEach((c, i) => { const x = ((i + anda) * PA % L + L) % L, p = x / PA - 2; c.g.position.set(X.ROBOS - 3.5 * PA - 2 * PA + x, 0.42, 0); c.g.visible = c.g.position.x > 67.7 && c.g.position.x < 98.3; c.d.g.visible = p > 2.45; c.tampa.visible = p > 6.45; c.tampa.position.y = 0.6; });
      bracos.forEach((b) => { const w = tour ? 0.2 : trab, fase = b.s > 0 ? 0.12 : -0.12; b.pose(1.72 + 0.1 * Math.sin(t * 3 + b.i), lerp(1.75, 1.02, w), fase * (1 - w)); }); if (est(t, 'G1', 'H1')) { REG('robos', V(X.ROBOS, 1.4, 0), 2.0); const a = pop(entre(t, T('G1.2') - 0.05, T('G1.2') + 0.3)) * (1 - ease(t, T('G1.4') - 0.2, T('G1.4') - 0.02)), b = pop(entre(t, T('G1.4'), T('G1.4') + 0.3)); pRob('32 robôs', V(X.ROBOS + 0.6, 4.9, 0), a); pSeg('30 segundos', V(X.ROBOS + 0.6, 4.9, 0), b); } else { pRob('', ZERO, 0); pSeg('', ZERO, 0); }

      // ---------- H ----------
      const lig = est(t, 'H1') ? ease(t, T('H1:ligam') + 0.05, T('H1:ligam') + 0.25) : 0, ok = est(t, 'H1') ? pop(entre(t, T('H1:funcionou') + 0.12, T('H1:funcionou') + 0.45)) : 0; if (E.TESTE.visible) jogo.desenha(t, lig, ok); const pu = entre(t, T('H1.3') - 0.3, T('H1.3') + 0.32), voa = CS(pu); gC8.position.set(X.TESTE, lerp(0.9, 0.06, voa) + 1.35 * Math.sin(PI * voa), lerp(0.42, 2.55, voa)); con8.mL.color.set(lig > 0.5 ? '#29D7E8' : '#5B6B7B'); const fch = ease(t, T('H1.3') + 0.36, T('H1.3') + 0.68); cx.fecha(tour ? 1 : fch); cx.fita.visible = !tour && fch > 0.98; const pulaC = 0.08 * Math.sin(PI * entre(t, T('H1.3') + 0.68, T('H1.3') + 0.9)); cx.g.position.y = pulaC; if (pu >= 1) gC8.position.y += pulaC;
      TAINA.g.visible = sTa.visible = E.TESTE.visible; TAINA.g.position.set(X.TESTE + 2.2, 0, 1.35); sTa.position.set(X.TESTE + 2.2, 0.03, 1.35); TAINA.g.rotation.y = ok > 0.3 ? -0.3 : -1.6; TAINA.animar(ok > 0.3 ? 'Pular' : 'Acenar', t); if (est(t, 'H1', 'Q1')) { REG('teste', V(X.TESTE, 2.2, -0.6), 1.5); REG('caixa', V(X.TESTE, 0.5, 2.55), 1.0); estoura(t, T('H1:funcionou') + 0.15, V(X.TESTE, 2.3, 0), 2.0, '#FFE07A', 12, 0.65); estoura(t, T('H1.3') + 0.68, V(X.TESTE, 0.7, 3.4), 1.4, '#FFFFFF', 8, 0.5); }

      // ---------- Q ----------
      const tA = T('Q1:amigos') - 0.38; turma.forEach(([v, x, y, z, an, alt = 2.3], i) => { const k = est(t, 'Q1') ? pop(entre(t, tA + i * 0.07, tA + 0.32 + i * 0.07)) : 0; v.g.visible = k > 0.02; const pula = an === 'Pular'; v.g.position.set(X.SALA + x, y, pula ? z : z - 0.2); v.g.scale.setScalar(Math.max(0.001, k) * alt / 6.5); v.g.rotation.y = pula ? -0.12 * Math.sign(x) : -0.1 * Math.sign(x); v.animar(an, an === 'Sentar' ? 0.6 : t * 1.1 + i * 0.4); });
      confetes.forEach((c, i) => { const u = t - tA - 0.1; c.visible = u > 0 && E.SALA.visible; if (!c.visible) return; const a = hash(i) * 2 * PI, v = 1.4 + 1.8 * hash(i * 3); c.position.set(X.SALA + Math.cos(a) * v * Math.min(u, 1.6) * 0.9, 2.2 + (2.6 + 1.6 * hash(i * 5)) * u - 1.7 * u * u, 0.6 + 0.6 * Math.sin(a)); c.visible = c.position.y > 0.1; c.rotation.set(t * 6 + i, t * 5 + i * 2, 0); });
      if (est(t, 'Q1')) { REG('sozinho', V(X.SALA, 1.3, 0.2), 0.9); if (t > tA + 0.2) REG('amigos', V(X.SALA, 1.4, -0.5), 1.8); }

      // ---------- o mascote ----------
      for (const p of [m.pernaE, m.pernaD, m.bracoE, m.bracoD, m.gCabeca]) p.rotation.set(0, 0, 0);
      let x = 0, y = 0, z = 2.2, ry = 0, ex = 'feliz', comCtl = 0;
      const aponta = (lado, k = 1) => { const b = lado > 0 ? m.bracoD : m.bracoE; b.rotation.z = lado * 1.55 * k; b.rotation.x = -0.35 * k; }, festa = (k) => { m.bracoE.rotation.z = -2.6 * k; m.bracoD.rotation.z = 2.6 * k; }, passos = (v) => { m.pernaE.rotation.x = 0.6 * Math.sin(t * 11) * v; m.pernaD.rotation.x = -0.6 * Math.sin(t * 11) * v; m.bracoE.rotation.x = -0.5 * Math.sin(t * 11) * v; m.bracoD.rotation.x = 0.5 * Math.sin(t * 11) * v; };
      if (t < T('A2')) { x = -2.3; z = 1.7; ry = 0.55; ex = abre > 0.4 ? 'chocado' : 'feliz'; aponta(1, 0.9); }
      else if (t < T('B1')) { const k = ease(t, T('A2.2') - 0.15, T('A2.2') + 0.2); x = -2.3 + 2.6 * entre(t, T('A2.2') - 0.1, T('B1')); z = 2.9; ry = 1.3 * k; ex = 'rindo'; m.bracoD.rotation.z = (2.4 + 0.3 * Math.sin(t * 14)) * (1 - k); passos(k); }
      else if (t < T('B2')) { x = X.PLACA - 1.75; z = 1.95; ry = 0.6; ex = kE > 0.3 ? 'chocado' : 'surpreso'; aponta(1, ease(t, T('B1:ruas') - 0.1, T('B1:ruas') + 0.2)); }
      else if (t < T('C1')) { x = X.PECAS - 1.75; z = 2.35; ry = 0.6; ex = t > T('B3') ? 'chocado' : 'surpreso'; m.gCabeca.rotation.y = 0.25 * Math.sin(t * 5) * (t > c0 ? 1 : 0); aponta(1, janela(t, T('B2:pasta'), T('B2.3') - 0.1)); festa(ease(t, T('B3.2'), T('B3.2') + 0.25)); }
      else if (t < T('D1')) { x = X.CHIP - 1.75; z = 2.35; ry = 0.6; ex = t > T('C2.3') ? 'chocado' : t > T('C1:chip') ? 'rindo' : 'surpreso'; m.gCabeca.rotation.x = -0.22 * ease(t, T('C2'), T('C2') + 0.3); const o = janela(t, T('C1:chefe'), T('C1:chip') + 0.4); m.bracoD.rotation.z = 2.3 * o; aponta(1, ease(t, T('C2'), T('C2') + 0.25)); }
      else if (t < T('E1')) { x = X.FORNO + 1.85; z = 2.15; ry = -0.5; ex = t > T('D2') ? 'surpreso' : 'chocado'; m.bracoE.rotation.z = -(1.9 + 0.4 * Math.sin(t * 15)); m.bracoE.rotation.x = -0.6; if (t > T('D2')) { x = X.FORNO + 2.05; aponta(-1); } }
      else if (t < T('F1')) { x = X.FRIO - 1.75; z = 2.35; ry = 0.6; const v = t > tV + 0.3; ex = v ? 'rindo' : t > T('E1:esquenta') ? 'chocado' : 'surpreso'; if (!v && t > T('E1:esquenta') - 0.1) { m.bracoD.rotation.z = 2.0 + 0.45 * Math.sin(t * 17); m.bracoD.rotation.x = -0.7; } festa(v ? 1 : 0); }
      else if (t < T('G1')) { x = X.FORMA + 1.85; z = 2.1; ry = -0.6; ex = t > T('F1:forma') ? 'rindo' : 'surpreso'; aponta(-1, janela(t, T('F1.2'), T('F1:forma') - 0.2)); const o = ease(t, T('F1:forma'), T('F1:forma') + 0.2); if (o > 0) festa(o); }
      else if (t < T('H1')) { x = X.ROBOS - 4.6; z = 3.3; ry = -0.75; ex = t > T('G1.2') ? 'chocado' : 'feliz'; m.bracoD.rotation.z = 2.4 + 0.3 * Math.sin(t * 10); }
      else if (t < T('Q1')) { x = X.TESTE - 2.15; z = 1.55; const o = ease(t, T('H1:funcionou') + 0.15, T('H1:funcionou') + 0.35); ry = lerp(2.2, 0.3, o); festa(o); y = 0.18 * o * Math.abs(Math.sin(t * 9)); ex = o > 0.3 ? 'rindo' : 'surpreso'; }
      else { x = X.SALA; y = 0.3; z = 0.25; comCtl = 1; m.pernaE.rotation.x = m.pernaD.rotation.x = -1.45; m.bracoE.rotation.x = m.bracoD.rotation.x = -1.0 + 0.05 * Math.sin(t * 16); m.bracoE.rotation.z = 0.28; m.bracoD.rotation.z = -0.28; m.gCabeca.rotation.y = t > tA ? 0.45 * Math.sin((t - tA) * 4) : 0; m.gCabeca.rotation.z = 0.06 * Math.sin(t * 5); ex = t > tA ? 'rindo' : 'feliz'; }
      m.expressao(ex); m.falar(abertura(t)); m.piscar(piscada(t)); m.g.position.set(x, y, z); m.g.rotation.set(0, ry, 0); sM.visible = !comCtl; sM.position.set(x, 0.03, z); REG('mascote', V(x, y + 0.9, z), 0.9);
      ctl.forEach((c, i) => { c.g.visible = comCtl && (i === 0 || turma[i - 1][0].g.visible); const q = i ? turma[i - 1] : null; c.g.position.set(X.SALA + (q ? q[1] * 0.97 : 0), i ? 1.2 : 1.02, i ? 0.66 : 0.98); c.g.rotation.x = -0.55; c.g.scale.setScalar(i ? 0.62 * Math.max(0.01, q[0].g.scale.x * 6.5 / 2.3) : 0.85); });
      if (tour) REG('fabrica', V(X.PLACA - 2, 2.2, 0), 1.8);
    },
  };
}
