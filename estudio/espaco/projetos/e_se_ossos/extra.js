// "E se os seus ossos fossem indestrutíveis?": a praça da Vila Coral, com o ossão, a tela de raio X e o mascote.
// O plano.json só tem a câmera, os sons e os nomes (eventos falsos) que a conferência cobra.
//
// O palco, em metros: o ossão fica em x = 1,6; a tela de raio X em x = -3; a casa de onde o mascote cai em x = -5,2.
// A câmera olha do lado +z. Tudo é função de t (os quadros saem em qualquer ordem). Nada está em escala.
import { kit } from '../como_carro/fabrica.js';
import { bloco, criarOssao, criarTela, criarCoracao, criarComilao, criarCofre, criarPraca, OSSO, TELA } from './pecas.js';
import { CURVAS } from '../../camera.js';
import { criarMascote } from '../mascote.js';
import { carregarVila } from '../vila_coral_3d/vila.js';
import { PALAVRAS } from './palavras_tempo.js';
import * as THREE_ from 'three';

// a caixa das pessoas do pacote sai menor do que elas são, então a escala vem da altura do modelo (6,5 unidades)
const GENTE = (altura) => ({ escala: altura / 6.5 });
const [CASA, MART, LIA, RAUL, TAINA, RELOGIO, PALMEIRA, COQUEIRO, SOBRADO, BRASIL, BANCO, POSTE, MEL, OTTO, PACO, SOMBRINHA, CAO] = await Promise.all([
  carregarVila(THREE_, '033-casa-moderna', { altura: 5.3 }), carregarVila(THREE_, '141-martelo', { escala: 0.7 }),
  carregarVila(THREE_, '002-lia-medica', GENTE(1.75)), carregarVila(THREE_, '014-raul-pedreiro', GENTE(1.2)), carregarVila(THREE_, '015-taina-engenheira', GENTE(1.2)),
  carregarVila(THREE_, '139-relogio-de-parede', { altura: 1.25 }), carregarVila(THREE_, '062-palmeira', { altura: 7 }), carregarVila(THREE_, '061-coqueiro', { altura: 7.5 }),
  carregarVila(THREE_, '037-sobrado', { altura: 6.2 }), carregarVila(THREE_, '034-casa-brasileira', { altura: 4.2 }), carregarVila(THREE_, '169-banco-de-praca', { comprimento: 1.8 }),
  carregarVila(THREE_, '164-poste-de-iluminacao', { altura: 4 }), carregarVila(THREE_, '029-mel-crianca', GENTE(1.3)), carregarVila(THREE_, '022-otto-aposentado', GENTE(1.7)),
  carregarVila(THREE_, '018-paco-turista', GENTE(1.75)), carregarVila(THREE_, '175-guarda-sol', { altura: 2.8 }), carregarVila(THREE_, '180-cachorro', { altura: 0.8 }),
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
  const T = (x) => tempo(x, 'extra');
  const kt = kit(THREE);
  const { mat, basico, malha, tela, radial, grupo } = kt;

  // ---------- os tempos, presos à fala ----------
  const tt = {};
  for (const [n, v] of Object.entries({
    ind: 'A1:indestrutiveis', a2: 'A2', cai: 'A2:cai', tel: 'A2:telhado', bate: 'A2.2', chao: 'A2:chao', nada: 'A2.3', a3: 'A3', sup: 'A3:superpoder', arm: 'A3.2', armad: 'A3:armadilha',
    b1: 'B1', para: 'B1:para', cer: 'B1.2', cont: 'B1.3', desc: 'B1:descendo', la: 'B1.4', dentro: 'B1:dentro', b2: 'B2', vai: 'B2:vai', tranco: 'B2.2', rasga: 'B2:rasgar', art: 'B2:arteria',
    c1: 'C1', nem: 'C1.2', c2: 'C2', com: 'C2.2', comendo: 'C2:comendo', velho: 'C2.3', outras: 'C2.4', constr: 'C2:construindo', c3: 'C3', int: 'C3.2', troc: 'C3.3',
    d1: 'D1', forte: 'D1.2', noind: 'D1.3', parad: 'D1:para', d2: 'D2', cofre: 'D2:cofre', guarda: 'D2.3', calcio: 'D2:calcio', d3: 'D3', sangue: 'D3:sangue', tira: 'D3.2',
    d4: 'D4', tranc: 'D4:trancado', corac: 'D4.2', perd: 'D4.3', e1: 'E1', numa: 'E1.2', oss: 'E1.3', e2: 'E2', marm: 'E2.2', quebra: 'E2.3', facil: 'E2:facil',
    q1: 'Q1', ja: 'Q1.2', comenta: 'Q1.3', fim: 'fim',
  })) tt[n] = T(v);
  const C = (n) => tt[n] - 0.001;

  // ---------- céu e luz: dia claro ----------
  scene.children.filter((o) => o.isPoints).forEach((o) => { o.visible = false; });
  scene.children.filter((o) => o.isAmbientLight).forEach((o) => { o.intensity = 0.2; });
  scene.background = new THREE.Color('#A9DCFF');
  scene.fog = new THREE.Fog(new THREE.Color('#CDE9FF'), 90, 700);
  scene.add(new THREE.HemisphereLight(0xEAF5FF, 0xC9A878, 0.8));
  const sol = new THREE.DirectionalLight(0xFFF3DC, 1.15); sol.position.set(-40, 80, 70); scene.add(sol);
  const contra = new THREE.DirectionalLight(0xBFDFFF, 0.35); contra.position.set(60, 60, -40); scene.add(contra);
  const amb = tela(512, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#DDEBF7'); gr.addColorStop(0.5, '#9DB2C6'); gr.addColorStop(1, '#8A7B68'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = '#FFFFFF'; for (let i = 0; i < 6; i++) g.fillRect(i * 85 + 10, 30, 50, 12); });
  amb.mapping = THREE.EquirectangularReflectionMapping; scene.environment = amb;
  const texCeu = tela(8, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#1F7BE0'); gr.addColorStop(0.42, '#6CBDFA'); gr.addColorStop(0.5, '#D2EEFF'); gr.addColorStop(1, '#D2EEFF'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  malha(new THREE.SphereGeometry(1500, 32, 24), new THREE.MeshBasicMaterial({ map: texCeu, side: THREE.BackSide, fog: false, depthWrite: false }), scene).renderOrder = -10;
  const mNuvem = mat('#FFFFFF', { roughness: 1, emissive: new THREE.Color('#DDEEFF'), emissiveIntensity: 0.35, fog: false });
  for (let i = 0; i < 14; i++) { const n = grupo(scene, [-130 + 260 * hash(i * 3.1), 30 + 50 * hash(i * 5.7), -170 - 60 * hash(i * 2.2)]); for (let j = 0; j < 6; j++) { const r = 5 + 5 * hash(i * 9 + j); malha(new THREE.SphereGeometry(r, 16, 12), mNuvem, n, [(j - 2.5) * 6 + 3 * hash(j + i), 2 * hash(j * 3 + i), 2 * hash(j * 5 + i)]).scale.y = 0.62; } }

  // ---------- a praça ----------
  const pr = criarPraca(kt); scene.add(pr.g);
  const poe = (v, x, z, ry = 0, clone = false, s = 1) => { const o = clone ? v.g.clone(true) : v.g; o.position.set(x, 0, z); o.rotation.y = ry; if (s !== 1) o.scale.multiplyScalar(s); scene.add(o); return o; };
  const XC = -5.2;
  poe(CASA, XC, -3.6); poe(SOBRADO, 8.6, -13.2, -0.25); poe(BRASIL, 1.4, -14.6, 0.1);
  for (const [x, z, s] of [[-0.9, -10.5, 1], [5.2, -9.6, 1.1], [13, -10, 0.9], [-11.5, -9.5, 1.1], [-17, -11, 1]]) poe(PALMEIRA, x, z, x * 2, true, s);
  for (const [x, z, s] of [[-3.5, -17, 1], [6.5, -21, 1.15], [-10, -22, 1.1], [16, -19, 1], [-1, -24, 0.9]]) poe(COQUEIRO, x, z, x, true, s);
  poe(BANCO, 5.2, -5.6, -0.3); poe(POSTE, 6.9, -6.6); poe(POSTE, -0.4, -6.9, 0, true); poe(SOMBRINHA, 10, -24);
  const andam = [[MEL, 3.4, -6.9, 0.55, 1], [OTTO, 11.5, -7.3, 0.32, -1], [PACO, -2.4, -7.5, 0.45, -1], [CAO, 2.2, -6.9, 0.55, 1]].map(([v, x, z, vel, s]) => { scene.add(v.g); return { v, x, z, vel, s, sb: pr.sombra(0.55, 0.4) }; });

  // ---------- brilhos ----------
  const texPonto = radial([[0, 'rgba(255,255,255,1)'], [0.35, 'rgba(255,255,255,0.85)'], [0.6, 'rgba(255,255,255,0.25)'], [1, 'rgba(255,255,255,0)']]);
  const texEstrela = tela(64, 64, (g) => { g.translate(32, 32); g.fillStyle = '#FFFFFF'; for (const a of [0, PI / 2, PI / 4, -PI / 4]) { g.save(); g.rotate(a); g.beginPath(); g.moveTo(-31, 0); g.lineTo(0, -4); g.lineTo(31, 0); g.lineTo(0, 4); g.closePath(); g.fill(); g.restore(); } });
  const sprite = (tex, cor, op = {}) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color: new THREE.Color(cor), transparent: true, depthWrite: false, fog: false, ...op })); s.visible = false; scene.add(s); return s; };
  const estrelas = Array.from({ length: 14 }, () => sprite(texEstrela, '#FFFFFF', { depthTest: false }));
  estrelas.forEach((s) => { s.renderOrder = 15; });
  let nEst = 0;
  const estoura = (t, t0, p, raio, cor = '#FFFFFF', n = 6, tam = 0.4) => { const u = entre(t, t0, t0 + 0.45); if (u <= 0 || u >= 1) return; for (let i = 0; i < n && nEst < estrelas.length; i++) { const s = estrelas[nEst++], a = (i / n) * 2 * PI + 0.4; s.visible = true; s.material.color.set(cor); s.material.opacity = 1 - u * u; s.position.set(p.x + Math.cos(a) * raio * Math.sqrt(u), p.y + Math.sin(a) * raio * Math.sqrt(u), p.z + 0.1); s.scale.setScalar(tam * (1 - 0.6 * u)); } };
  const poeira = Array.from({ length: 16 }, () => sprite(texPonto, '#E8D2A8'));

  // ---------- o ossão no pedestal ----------
  const XO = 1.6, YO = 0.4, os = criarOssao(kt); os.g.position.set(XO, YO, 0); scene.add(os.g);
  malha(new THREE.CylinderGeometry(0.98, 1.08, 0.26, 64), mat('#2C7BC9', { roughness: 0.5 }), scene, [XO, 0.13, 0]);
  malha(new THREE.CylinderGeometry(0.84, 0.92, 0.42, 64), mat('#FFFFFF', { roughness: 0.5 }), scene, [XO, 0.46, 0]); malha(new THREE.TorusGeometry(0.84, 0.05, 14, 64), mat('#FFC22E', { roughness: 0.4 }), scene, [XO, 0.66, 0]).rotation.x = PI / 2;
  pr.sombra(1.7, 1.3).position.set(XO + 0.15, 0.022, 0.1);
  os.mordidas.push({ x: -0.42, y: 2.3, z: 0.2, r: 0.33, k: 0 }, { x: -0.4, y: 1.3, z: 0.22, r: 0.33, k: 0 }, { x: 0.36, y: 1.8, z: 0.22, r: 0.34, k: 0 });
  let chaveMord = '';

  // ---------- o martelo gigante: a cabeça se solta do cabo no A1 e volta inteira no E2 ----------
  const mar = grupo(scene), cabeca = MART.g.clone(true), cabo = MART.g;
  cabo.traverse((o) => { if (/Cabe|Face/.test(o.name)) o.visible = false; }); cabeca.traverse((o) => { if (/^Cabo/.test(o.name)) o.visible = false; });
  const gCabo = grupo(mar), gCab = grupo(scene);
  // a origem do modelo é centrada na caixa: o cabo fica com o pé na origem do grupo e a cabeça no seu próprio centro
  const dxM = (() => { const cx = (MART.caixa.min.x + MART.caixa.max.x) / 2; return cx * 0.7; })();
  cabo.position.set(dxM, 0, 0); gCabo.add(cabo);
  const HC = 2.823 * 0.7; cabeca.position.set(dxM, -HC, 0); gCab.add(cabeca);

  // ---------- a tela de raio X ----------
  const XT = -3.0, ZT = -0.1, tl = criarTela(kt); tl.g.position.set(XT, 0, ZT); scene.add(tl.g); const sTela = pr.sombra(1.7, 0.8);

  // ---------- comilões, andaimes e obreiros ----------
  const comil = [['#8A45DB', XO - 0.74, 2.7], ['#C23BC0', XO - 0.74, 1.72], ['#5B4BE0', XO + 0.7, 2.22]].map(([c, x, y], i) => { const q = criarComilao(kt, c); q.g.position.set(x, y, 0.3); q.g.scale.setScalar(0.34); scene.add(q.g); return { ...q, x, y, i, dir: i === 2 ? -1 : 1 }; });
  const mAnd = mat('#FF9A1F', { roughness: 0.5 }), mTab = mat('#C98B4A', { roughness: 0.8 });
  const andaime = (x, y) => { const g = grupo(scene, [x, 0, 0.3]); for (const a of [-0.42, 0.42]) for (const z of [-0.32, 0.32]) malha(new THREE.CylinderGeometry(0.035, 0.035, y, 10), mAnd, g, [a, y / 2, z]); malha(bloco(THREE, 1.02, 0.08, 0.8, 0.02), mTab, g, [0, y, 0]); const b = malha(new THREE.CylinderGeometry(0.025, 0.025, Math.hypot(0.84, y), 8), mAnd, g, [0, y / 2, 0.32]); b.rotation.z = Math.atan2(0.84, y); return g; };
  const andE = andaime(XO - 1.12, 0.72), andD = andaime(XO + 1.12, 1.42);
  scene.add(RAUL.g, TAINA.g);
  const mTij = mat('#FFF7E4', { roughness: 0.4, emissive: new THREE.Color('#5A5030') });
  const tijolos = [0, 1].map(() => malha(bloco(THREE, 0.22, 0.2, 0.22, 0.05), mTij, scene));

  // ---------- o relógio dos dez anos ----------
  const rel = grupo(scene); rel.add(RELOGIO.g); RELOGIO.g.position.set(0, -0.62, 0);
  const pont = [0.4, 0.3].map((L, i) => { const p = grupo(rel, [0, 0, 0.2]); malha(bloco(THREE, 0.05 + 0.02 * i, L, 0.03, 0.01), mat(i ? '#26324A' : '#E3252B'), p, [0, L / 2, 0.012 * i]); return p; });
  const placa = (texto, cor, w = 512, fonte = 120) => { const tx = tela(w, 170, (g) => { g.fillStyle = '#1E3557'; g.beginPath(); g.roundRect(8, 8, w - 16, 154, 60); g.fill(); g.lineWidth = 10; g.strokeStyle = '#FFC22E'; g.stroke(); g.font = `900 ${fonte}px Arial, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = cor; g.fillText(texto, w / 2, 90); }); const s = sprite(tx, '#FFFFFF', { depthTest: false }); s.renderOrder = 20; s.userData.asp = w / 170; return s; };
  const p10 = placa('10 anos', '#FFFFFF');

  // ---------- o cofre, o vaso e o coração grande ----------
  const cf = criarCofre(kt); cf.g.position.set(XO, YO + 1.38, OSSO.R + 0.03); scene.add(cf.g);
  const cg = criarCoracao(kt), PC = V(-0.55, 2.75, 0.55); cg.g.position.copy(PC); scene.add(cg.g);
  const caminho = new THREE.CatmullRomCurve3([[XO - 0.1, YO + 1.36, 0.62], [XO - 0.62, YO + 1.25, 0.8], [0.45, 1.75, 0.8], [0.05, 2.35, 0.72], [-0.3, 2.62, 0.62]].map((v) => V(...v)));
  const mVaso = new THREE.MeshStandardMaterial({ color: '#FF5562', transparent: true, opacity: 0.38, roughness: 0.2, depthWrite: false, emissive: new THREE.Color('#5A0410') });
  const vaso = malha(new THREE.TubeGeometry(caminho, 60, 0.15, 20), mVaso, scene); vaso.renderOrder = 6;
  const NH = 26, hem = Array.from({ length: NH }, () => malha(new THREE.SphereGeometry(0.055, 14, 10), mat('#D8142A', { roughness: 0.4 }), scene)); hem.forEach((h) => h.scale.set(1, 0.5, 1));
  const NCA = 22, cas = Array.from({ length: NCA }, () => malha(new THREE.SphereGeometry(0.1, 24, 16), cf.mCa, scene));
  // o traçado do batimento, numa plaquinha embaixo do coração
  const cv = document.createElement('canvas'); cv.width = 640; cv.height = 220; const cc = cv.getContext('2d'), tEcg = new THREE.CanvasTexture(cv);
  const ecg = malha(new THREE.PlaneGeometry(1.35, 0.464), basico('#FFFFFF', { map: tEcg, transparent: true }), scene);
  // os batimentos: regulares até o cofre trancar; depois falham (os instantes são contados daqui)
  const batidas = []; for (let q = tt.d3 - 1; q < tt.tranc + 0.3; q += 0.62) batidas.push(q);
  { let q = tt.tranc + 0.75, i = 0; const passos = [0.95, 0.28, 0.26, 1.1, 0.22, 0.24, 0.7, 0.3]; while (q < tt.e1 + 1) { batidas.push(q); q += passos[i++ % passos.length]; } }
  const pulso = (t) => { let k = 0; for (const b of batidas) { const u = t - b; if (u >= 0 && u < 0.5) k = Math.max(k, Math.exp(-u * 9) * Math.sin(Math.min(1, u / 0.06) * PI / 2)); } return k; };

  // ---------- gente ----------
  const S = 0.8, m = criarMascote(THREE, kt, { chave: false }); m.g.scale.setScalar(S); scene.add(m.g);
  const sM = pr.sombra(0.7, 0.5), sL = pr.sombra(0.7, 0.5); scene.add(LIA.g);
  const abertura = (t) => { for (const [a, b] of PALAVRAS) { if (t < a) return 0; if (t <= b) { const u = (t - a) / Math.max(0.06, b - a); return Math.sin(PI * Math.min(1, u)) * (0.65 + 0.35 * Math.abs(Math.sin(t * 21))); } } return 0; };
  const piscada = (t) => { const f = (t + 0.7) % 3.1, g = (t + 2.3) % 7.3; return Math.max(f < 0.13 ? Math.sin(PI * f / 0.13) : 0, g > 0.2 && g < 0.33 ? Math.sin(PI * (g - 0.2) / 0.13) : 0); };
  // a capa do superpoder
  const gC = new THREE.PlaneGeometry(0.95, 1.25, 14, 16); gC.translate(0, -0.625, 0);
  const capa = malha(gC, mat('#E3252B', { roughness: 0.6, side: THREE.DoubleSide, emissive: new THREE.Color('#3A0206') }), m.g, [0, 1.28, -0.27]);
  // o gesso no braço, com recadinhos
  const texGes = tela(256, 256, (g) => { g.fillStyle = '#E6E8E6'; g.fillRect(0, 0, 256, 256); g.strokeStyle = 'rgba(120,130,140,0.25)'; g.lineWidth = 3; for (let y = 0; y < 256; y += 22) { g.beginPath(); g.moveTo(0, y); g.lineTo(256, y + 14); g.stroke(); } g.fillStyle = '#E3252B'; g.font = '900 64px Arial'; for (const x of [0, 64, 128, 192]) { g.fillStyle = '#E3252B'; g.fillText('♥', x + 4, 118); g.fillStyle = '#2C7BC9'; g.fillText('★', x + 12, 178); } });
  const gesso = grupo(m.bracoD);
  malha(new THREE.CapsuleGeometry(0.155, 0.27, 8, 28), mat('#FFFFFF', { map: texGes, roughness: 0.85, }), gesso, [0.0, -0.4, 0]);

  // o reflexo do ambiente fica fraco, para o chão e as paredes não estourarem de branco
  scene.traverse((o) => { if (o.isMesh) for (const a of [].concat(o.material)) if (a.isMeshStandardMaterial) a.envMapIntensity = a === os.mat ? 0.55 : 0.36; });

  const ZM = 0.95, TETO = 5.13, ZT0 = -1.45;                      // onde o mascote cai, a altura do telhado e a beirada
  const tSalta = tt.cai - 0.02, tBate = tt.bate + 0.06;           // ele sai do telhado e bate no chão
  const tMart = tt.ind + 0.28;                                    // a martelada do começo
  const tToque = tt.quebra + 0.14;                                // o toque do fim

  return {
    desenhar(t) {
      nEst = 0; estrelas.forEach((s) => { s.visible = false; });
      const REG = (n, p, r) => registrar(n, p, r, true), est = (a, b) => t >= C(a) && t < C(b);
      pr.texM.offset.y = t * 0.02;
      andam.forEach((a) => { const x = a.x + a.s * a.vel * (t - 20); const L = 26, xx = ((x + L / 2) % L + L) % L - L / 2; a.v.g.position.set(xx, 0, a.z); a.v.g.rotation.y = a.s * PI / 2; a.v.animar('Andar', t * (a.v === CAO ? 1.2 : 0.9)); a.sb.position.set(xx, 0.02, a.z); });

      // ---------- o ossão: aparência e mordidas ----------
      let ouro = 9;                                               // até que altura o ouro cobre
      if (t >= C('c2')) ouro = lerp(3.8, -0.4, ease(t, tt.c2 - 0.05, tt.com - 0.1));
      if (t >= C('noind')) ouro = lerp(-0.4, 3.8, ease(t, tt.noind - 0.05, tt.noind + 0.7));
      if (t >= C('d2')) ouro = lerp(3.8, -0.4, ease(t, tt.d2 - 0.1, tt.cofre - 0.2));
      if (t >= C('d4')) ouro = lerp(-0.4, 3.8, ease(t, tt.d4 + 0.1, tt.tranc + 0.25));
      if (t >= C('e1')) ouro = -0.4;
      os.U.uOuro.value = ouro;
      os.U.uNovo.value = t < tt.int - 0.1 ? -1 : lerp(-0.1, 3.9, ease(t, tt.int - 0.1, tt.troc + 0.75));
      os.U.uFaixa.value = janela(t, tt.int, tt.troc + 0.6, 0.15, 0.2);
      const kMar = t < C('e2') ? 0 : ease(t, tt.e2 - 0.1, tt.marm + 0.25); os.U.uMarm.value = kMar;
      os.mat.roughness = ouro > 1 ? 0.28 : lerp(0.5, 0.22, kMar);
      const come = ease(t, tt.com - 0.05, tt.velho + 0.25), tapa = (d) => ease(t, tt.constr - 0.1 + d, tt.constr + 0.75 + d), noC = t >= C('c2') && t < C('d2');
      os.mordidas[0].k = noC ? lerp(come, 0, ease(t, tt.int + 0.7, tt.troc + 0.5)) : 0; os.mordidas[1].k = noC ? come * (1 - tapa(0)) : 0; os.mordidas[2].k = noC ? come * (1 - tapa(0.25)) : 0;
      if (est('d1', 'd2')) os.mordidas[0].k = 0.75 * ease(t, tt.d1, tt.forte) * (1 - ease(t, tt.noind, tt.noind + 0.6));
      const ch = os.mordidas.map((q) => q.k.toFixed(3)).join(); if (ch !== chaveMord) { os.refaz(); chaveMord = ch; }
      const treme = 0.02 * Math.sin(t * 90) * janela(t, tMart, tMart + 0.12, 0.01, 0.25);
      os.g.position.x = XO + treme;
      // a quebra: a metade de cima tomba para a direita e cai no chão
      os.partir(t >= tToque); const uQ = Math.max(0, t - tToque), kq = clamp(uQ / 0.62);
      if (uQ > 0) {
        const a = -1.66 * Math.pow(kq, 1.7), quica = uQ > 0.62 ? 0.16 * Math.abs(Math.sin((uQ - 0.62) * 9)) * Math.exp(-(uQ - 0.62) * 5) : 0;
        const px = 0.35 + 0.45 * Math.pow(kq, 1.3), py = lerp(OSSO.CORTE + 0.06, 0.18, Math.pow(kq, 2)) + quica;
        os.cima.rotation.z = a; const c = Math.cos(a), s = Math.sin(a); os.cima.position.set(px - (0.35 * c - OSSO.CORTE * s), py - (0.35 * s + OSSO.CORTE * c), 0.35 * kq);
      } else { os.cima.rotation.z = 0; os.cima.position.set(0, 0, 0); }
      estoura(t, tToque, V(XO, YO + OSSO.CORTE, 0.55), 1.0, '#FFFFFF', 8, 0.55);

      // ---------- o martelo ----------
      const noA1 = t < C('a2'), noE2 = t >= C('e2') + 0.3 && t < C('q1');
      mar.visible = gCab.visible = noA1 || noE2;
      mar.position.set(XO + 2.5, 4.34, 0);
      if (noA1) {
        const ang = t < tMart ? lerp(0.8, 1.4, Math.pow(entre(t, tMart - 0.3, tMart), 2)) - 0.25 * janela(t, tMart - 0.35, tMart - 0.3, 0.35, 0.15) + 0.05 * Math.sin(t * 5) * (1 - entre(t, tMart - 0.3, tMart)) : lerp(1.4, 0.95, ease(t, tMart, tMart + 0.35));
        mar.rotation.z = ang; const u = t - tMart;
        const p0 = V(-Math.sin(1.4) * HC, Math.cos(1.4) * HC, 0).add(mar.position);
        if (u < 0) { gCab.position.set(-Math.sin(ang) * HC, Math.cos(ang) * HC, 0).add(mar.position); gCab.rotation.z = ang; }
        else { gCab.position.set(p0.x - 1.25 * u, p0.y + 2.6 * u - 3.4 * u * u, 1.4 * u); gCab.rotation.z = 1.4 + 7 * u; }
        estoura(t, tMart, V(2.0, 3.85, 0.5), 1.15, '#FFFFFF', 9, 0.7); estoura(t, tMart + 0.06, V(2.0, 3.85, 0.6), 0.7, '#FFC22E', 5, 0.5);
      } else if (noE2) {
        const e = ease(t, tt.e2 + 0.3, tt.marm), ang = lerp(0.6, 1.4, ease(t, tToque - 0.3, tToque)) - 0.35 * ease(t, tToque + 0.05, tToque + 0.5);
        mar.position.x = XO + 2.5 + 2.6 * (1 - e); mar.rotation.z = ang; gCab.position.set(-Math.sin(ang) * HC, Math.cos(ang) * HC, 0).add(mar.position); gCab.rotation.z = ang;
      }

      // ---------- a tela de raio X ----------
      const kT = t >= C('nada') - 0.12 && t < C('c1') ? pop(entre(t, tt.nada - 0.12, tt.nada + 0.22)) : 0;
      tl.g.visible = sTela.visible = kT > 0.01; tl.g.scale.set(1, Math.max(0.001, kT), 1); sTela.position.set(XT, 0.021, 0.1);
      if (tl.g.visible) {
        const alarme = janela(t, tt.arm, tt.b1 - 0.1, 0.15, 0.1), pis = 0.5 + 0.5 * Math.sin(t * 14);
        tl.mBorda.color.set('#57D3FF').lerp(new THREE.Color('#FF2A2A'), alarme * (0.45 + 0.55 * pis));
        tl.varre.position.y = TELA.YC + (TELA.H / 2 - 0.05) * Math.sin(t * 1.6);
        // B1 e B2: a queda de novo, em câmera lenta: o esqueleto para e o que está solto continua
        const q1 = t >= C('b1') && t < C('b2'), q2 = t >= C('b2');
        const t1 = tt.para + 0.02, alto = 0.62;
        let dy = 0; if (q1) dy = alto * (1 - Math.pow(entre(t, t1 - 0.38, t1), 2)); if (q2) dy = 0.3 * (1 - Math.pow(entre(t, tt.b2 - 0.12, tt.b2 + 0.16), 2));
        const trem = q1 ? 0.018 * Math.sin(t * 80) * janela(t, t1, t1 + 0.1, 0.01, 0.25) : 0;
        tl.esq.position.set(trem, TELA.PE + dy, 0.24);
        tl.piso.scale.y = 1 + 2.5 * janela(t, t1, t1 + 0.1, 0.02, 0.4);
        // o cérebro: em cima da cavidade; desce devagar e bate no fundo dela
        const yB = TELA.PE + 1.72, ALTO = 0.885, FUNDO = 0.655;
        let by = ALTO - 0.05, sq = 0;
        if (q1) { by = lerp(ALTO, FUNDO, t < tt.la + 0.12 ? 0.55 * ease(t, tt.cer + 0.1, tt.la - 0.02) + 0.45 * Math.pow(entre(t, tt.la - 0.1, tt.la + 0.12), 2) : 1 - 0.45 * Math.sin(entre(t, tt.la + 0.2, tt.dentro + 0.5) * PI)); sq = janela(t, tt.la + 0.12, tt.la + 0.2, 0.06, 0.2); }
        else if (q2) by = FUNDO + 0.03;
        tl.cerebro.position.set(trem, yB + dy + by, 0.24); tl.cerebro.scale.set(1 + 0.12 * sq, 1 - 0.28 * sq, 1);
        const bz = V(XT, yB + dy + by - 0.17, ZT + 0.45);
        if (q1) { estoura(t, tt.la + 0.12, bz, 0.6, '#FFF1A0', 8, 0.3); estoura(t, t1, V(XT, TELA.PE, ZT + 0.5), 1.0, '#FFFFFF', 7, 0.35); }
        const realce = alarme * pis; tl.mCer.emissive.set('#5E1430').lerp(new THREE.Color('#FF1040'), 0.7 * realce + 0.5 * sq);
        // o coração desce e estica a artéria, que se abre num ponto
        const YH = TELA.PE + 1.2, cx = 0.07, cz = 0.42;
        const des = q2 ? 0.17 * ease(t, tt.vai - 0.1, tt.tranco) + 0.05 * ease(t, tt.tranco, tt.rasga + 0.1) : 0, bat = 1 + 0.07 * Math.max(0, Math.sin(t * 7.5));
        const rasgo = q2 ? pop(entre(t, tt.rasga + 0.02, tt.rasga + 0.22)) : 0, pul = janela(t, tt.art, tt.art + 0.5, 0.12, 0.2);
        tl.cor.g.position.set(cx + trem, YH + dy - des, cz); tl.cor.g.scale.setScalar(0.17 * bat);
        tl.cor.m.emissive.set('#5A0410').lerp(new THREE.Color('#FF1030'), 0.6 * realce);
        tl.mA.emissive.set('#6A0610').lerp(new THREE.Color('#FF5030'), 0.65 * pul);
        const J = V(0.33, YH + 0.32 + dy, cz - 0.02), Jm = J.clone().add(V(-0.1 * rasgo, -0.05 * rasgo - 0.02 * des, 0.02));
        tl.fazTubo(tl.arcoM, [V(cx + 0.01, YH + 0.1 + dy - des, cz), V(cx + 0.03, YH + 0.27 + dy - 0.6 * des, cz), V(cx + 0.13, YH + 0.38 + dy - 0.3 * des, cz), Jm], 0.052 + 0.01 * pul);
        tl.fazTubo(tl.arcoF, [J.clone().add(V(0.02 * rasgo, -0.12 * rasgo, 0)), V(0.37, YH + 0.18 + dy, cz - 0.04), V(0.36, YH - 0.1 + dy, cz - 0.08), V(0.24, YH - 0.42 + dy, cz - 0.14)], 0.052 + 0.01 * pul);
        if (q2) { estoura(t, tt.rasga + 0.04, V(XT + J.x, J.y - 0.03, ZT + cz + 0.1), 0.3, '#FFF1A0', 8, 0.13); estoura(t, tt.art, V(XT + J.x, J.y - 0.03, ZT + cz + 0.1), 0.26, '#FFFFFF', 7, 0.12); }
        if (kT > 0.6) {
          REG('esqueleto', V(XT, TELA.PE + 1.45 + dy, 0.2), 1.5); REG('cranio', V(XT, yB + 0.6 + dy, 0.2), 0.7); REG('cerebro', V(XT, yB + by + dy, 0.3), 0.42);
          REG('coracao', V(XT + cx, YH + dy - des, 0.4), 0.2); REG('arteria', V(XT + 0.25, YH + 0.15 + dy, 0.4), 0.32);
        }
      }

      // ---------- os comilões ----------
      comil.forEach((q, i) => {
        const entra = pop(entre(t, tt.com - 0.3 + i * 0.09, tt.com + 0.02 + i * 0.09)), sai = i === 0 ? 1 - ease(t, tt.d2 - 0.15, tt.d2 + 0.12) : 1 - ease(t, tt.outras - 0.1, tt.outras + 0.25);
        let k = t < C('c2') ? 0 : entra * sai; let x = q.x, y = q.y, z = 0.3;
        if (i > 0 && t >= C('d1')) { k = 0; }
        q.g.visible = k > 0.01; if (!q.g.visible) return;
        const duro = t >= C('noind') + 0.45 && t < C('d2');
        const mast = Math.abs(Math.sin(t * 9 + i * 1.3)); let ab = 0.25 + 0.75 * mast, dx = 0.1 * (1 - mast);
        if (duro) { const f = (t * 2.6 + i * 0.37) % 1; ab = f < 0.3 ? 1 - f / 0.3 : 0.1 + 0.9 * f; dx = f < 0.3 ? 0.1 * f / 0.3 : -0.16 * Math.sin((f - 0.3) / 0.7 * PI); if (f >= 0.3 && t < tt.parad + 0.8) estoura(t, t - (f - 0.3) / 2.6, V(x + q.dir * 0.36, y, 0.6), 0.35, '#FFFFFF', 4, 0.22); }
        q.abrir(ab); q.g.position.set(x + q.dir * dx, y + (1 - (i > 0 && t < C('d1') ? sai : 1)) * 0.5, z); q.g.rotation.set(0, q.dir > 0 ? -0.42 : PI + 0.42, 0); q.g.scale.setScalar(0.34 * Math.max(0.001, k));
      });
      if (comil[0].g.visible) REG('comiloes', comil[0].g.position, 0.36);

      // ---------- os obreiros nos andaimes ----------
      const kAn = t < C('c2') ? 0 : pop(entre(t, tt.outras - 0.25, tt.outras + 0.12)) * (1 - ease(t, tt.d2 - 0.12, tt.d2 + 0.15));
      [andE, andD].forEach((a) => { a.visible = kAn > 0.01; a.scale.set(1, Math.max(0.001, kAn), 1); });
      [[TAINA, XO - 1.2, 0.76, 1], [RAUL, XO + 1.2, 1.46, -1]].forEach(([p, x, y, s], i) => {
        p.g.visible = kAn > 0.05; p.g.position.set(x, y * kAn, 0.34); p.g.rotation.y = s * (PI / 2 - 0.55);
        const trab = t < C('noind') + 0.5; p.animar('Acenar', trab ? t * 1.3 + i * 0.4 : 0.02);
        const b = tijolos[i], u = ((t - tt.constr) * 1.25 + i * 0.5 + 4) % 1, al = [os.mordidas[1], os.mordidas[2]][i];
        b.visible = kAn > 0.5 && trab && t > tt.outras; const de = V(x + s * 0.12, y + 0.8, 0.75), pa = V(XO + al.x * 0.8, YO + al.y, 0.4);
        b.position.copy(de).lerp(pa, CS(clamp(u * 1.5))); b.position.y += 0.22 * Math.sin(clamp(u * 1.5) * PI); b.scale.setScalar(u > 0.67 ? Math.max(0.001, 1 - (u - 0.67) / 0.33) : 1); b.rotation.set(t * 2, t * 3, 0);
      });
      if (kAn > 0.4) REG('obreiros', V(XO + (t < tt.c3 ? 0 : 1.1), 1.9, 0.3), 1.0);

      // ---------- o relógio ----------
      const kR = t < C('c3') - 0.3 ? 0 : pop(entre(t, tt.c3 - 0.12, tt.c3 + 0.2)) * (1 - ease(t, tt.d1 - 0.2, tt.d1 + 0.1));
      rel.visible = p10.visible = kR > 0.01; rel.position.set(0.05, 3.85, 0.2); rel.rotation.y = 0.12; rel.scale.setScalar(Math.max(0.001, kR));
      { const v = 10 * ease(t, tt.c3, tt.troc + 0.8); pont[0].rotation.z = -v * 2 * PI; pont[1].rotation.z = -v * PI / 6 - 0.6; }
      p10.position.set(0.05, 2.98, 0.5); p10.scale.set(1.35 * kR, 1.35 * kR / p10.userData.asp, 1); if (kR > 0.4) REG('relogio', V(0.05, 3.85, 0.3), 0.65);

      // ---------- o cofre ----------
      const kCo = t < C('d2') - 0.2 || t >= C('e1') ? 0 : pop(entre(t, tt.d2 - 0.12, tt.d2 + 0.25));
      cf.g.visible = kCo > 0.01; cf.g.scale.setScalar(Math.max(0.001, 0.95 * kCo));
      const abre = ease(t, tt.cofre - 0.25, tt.cofre + 0.3) * (1 - ease(t, tt.d4 + 0.12, tt.tranc - 0.05));
      cf.eixo.rotation.y = -2.0 * abre; cf.roda.rotation.z = 5 * ease(t, tt.d2 + 0.2, tt.cofre - 0.2) - 6 * ease(t, tt.tranc - 0.1, tt.tranc + 0.35);
      const kCad = t >= C('d4') && t < C('e1') ? pop(entre(t, tt.tranc, tt.tranc + 0.25)) : 0; cf.cadeado.visible = kCad > 0.01; cf.cadeado.scale.setScalar(Math.max(0.001, kCad)); cf.cadeado.rotation.z = 0.25 * Math.sin((t - tt.tranc) * 16) * Math.exp(-Math.max(0, t - tt.tranc) * 4);
      cf.mAco.color.set('#8FA3BC').lerp(new THREE.Color('#FFC22E'), t >= C('d4') ? ease(t, tt.d4 + 0.3, tt.tranc + 0.2) : 0);
      cf.dentro.forEach((b, i) => { b.visible = abre > 0.06; b.position.z = 0.03 + 0.03 * (i % 3) + 0.05 * janela(t, tt.calcio, tt.calcio + 0.4, 0.2, 0.3) * Math.abs(Math.sin(t * 9 + i)); });
      cf.mCa.emissiveIntensity = 0.12 + 0.3 * janela(t, tt.calcio, tt.calcio + 0.4, 0.15, 0.3);
      if (kCo > 0.4) { REG('cofre', cf.g.position, 0.5); if (abre > 0.4) REG('calcio', cf.g.position, 0.4); }

      // ---------- o vaso, o cálcio que viaja e o coração ----------
      const kV = t < C('d3') - 0.4 || t >= C('e1') ? 0 : pop(entre(t, tt.d3 - 0.25, tt.d3 + 0.1));
      vaso.visible = kV > 0.3; cg.g.visible = ecg.visible = kV > 0.01; hem.forEach((h, i) => { h.visible = kV > 0.5; const u = ((t * 0.16 + i / NH) % 1); h.position.copy(caminho.getPointAt(u)).add(V(0.05 * Math.sin(i * 7), 0.05 * Math.cos(i * 5), 0)); h.rotation.set(i, t + i, 0); });
      const falta = janela(t, tt.sangue - 0.1, tt.tira, 0.2, 0.2) + (t > tt.tranc + 0.3 ? 0.8 : 0);
      mVaso.opacity = 0.34 + 0.2 * falta * (0.5 + 0.5 * Math.sin(t * 16)); mVaso.emissive.set('#5A0410').lerp(new THREE.Color('#FF2020'), 0.6 * falta * (0.5 + 0.5 * Math.sin(t * 16)));
      let vivos = 0;
      cas.forEach((b, i) => { const t0 = tt.tira - 0.18 + i * 0.105, u = (t - t0) / 1.15; b.visible = kV > 0.5 && u > 0 && u < 1 && t0 < tt.d4 + 0.35; if (b.visible) { vivos++; b.position.copy(caminho.getPointAt(CS(u) * 0.98 + 0.01)); b.scale.setScalar(u > 0.9 ? (1 - u) * 10 : 1); } });
      const pu = pulso(t), falha = t > tt.tranc + 0.3 ? 1 : 0;
      cg.g.position.copy(PC).add(V(falha * 0.02 * Math.sin(t * 37), 0, 0)); cg.g.scale.setScalar(Math.max(0.001, 0.46 * kV * (1 + 0.16 * pu) * (1 - 0.06 * falha))); cg.g.rotation.set(0, 0.25 * Math.sin(t * 0.9), falha * 0.07 * Math.sin(t * 23) * pu);
      cg.m.color.set('#E8283C').lerp(new THREE.Color('#A8708A'), 0.55 * ease(t, tt.tranc + 0.2, tt.perd));
      if (ecg.visible) {
        ecg.position.set(PC.x + 0.12, 1.78, 0.62); ecg.scale.setScalar(kV);
        cc.clearRect(0, 0, 640, 220); cc.fillStyle = '#0D2036'; cc.beginPath(); cc.roundRect(6, 6, 628, 208, 44); cc.fill(); cc.lineWidth = 10; cc.strokeStyle = falha ? '#FF4A3A' : '#57D3FF'; cc.stroke();
        cc.beginPath(); cc.lineWidth = 11; cc.lineJoin = 'round'; cc.strokeStyle = falha ? '#FF6A5A' : '#6DFFA8';
        for (let x = 30; x <= 610; x += 4) { const tq = t - (610 - x) / 580 * 1.9; let y = 116; for (const b of batidas) { const u = tq - b; if (u > -0.05 && u < 0.16) { const f = (u + 0.05) / 0.21; y -= (f < 0.2 ? -18 * f / 0.2 : f < 0.45 ? 82 * Math.sin((f - 0.2) / 0.25 * PI) : f < 0.65 ? -34 * Math.sin((f - 0.45) / 0.2 * PI) : 0) * (b > tt.tranc + 0.5 ? 0.55 + 0.5 * hash(b * 3) : 1); } } cc.lineTo(x, y); }
        cc.stroke(); tEcg.needsUpdate = true;
      }
      if (kV > 0.5) { REG('coracao2', cg.g.position, 0.5); REG('sangue', V(0.35, 1.9, 0.8), 0.45); if (vivos) REG('calcio', caminho.getPointAt(0.4), 0.4); }

      // ---------- a Lia ----------
      const noE = t >= C('e1') && t < C('q1'); LIA.g.visible = sL.visible = noE; LIA.g.position.set(0.18, 0, 1.0); sL.position.set(0.18, 0.022, 1.0); LIA.g.rotation.y = lerp(0.1, 0.55, ease(t, tt.oss - 0.2, tt.oss + 0.2)); LIA.animar('Acenar', t);
      if (noE) REG('medica', V(0.18, 0.95, 1.0), 0.9);

      // ---------- o mascote ----------
      for (const p of [m.pernaE, m.pernaD, m.bracoE, m.bracoD, m.gCabeca]) p.rotation.set(0, 0, 0);
      let mx = -0.62, my = 0, mz = 1.15, ry = 0.25, ex = 'feliz', am = 1, vis = true; capa.visible = gesso.visible = false;
      if (t < C('a2')) {
        ex = t > tMart - 0.05 ? (t > tMart + 0.35 ? 'rindo' : 'chocado') : 'surpreso'; ry = 0.45; m.gCabeca.rotation.x = -0.3 * (1 - ease(t, tMart + 0.3, tMart + 0.6)); const kj = janela(t, tMart, tt.a2, 0.1, 0.2); m.bracoE.rotation.z = -2.2 * kj; m.bracoD.rotation.z = 0.9 * (1 - kj) + 2.2 * kj; my = 0.12 * Math.abs(Math.sin((t - tMart) * 9)) * kj;
      } else if (t < C('b1')) {
        const xq = XC + 0.15, u = entre(t, tSalta, tBate); mx = xq; ry = 0.1;
        if (t < tSalta) { my = TETO; mz = ZT0; ex = 'chocado'; m.bracoE.rotation.z = -1.5 + 0.7 * Math.sin(t * 22); m.bracoD.rotation.z = 1.5 + 0.7 * Math.cos(t * 22); m.g.rotation.x = 0; }
        else if (u < 1) { my = TETO * (1 - u * u) + 0.55 * Math.sin(u * PI) * (1 - u); mz = lerp(ZT0, ZM, Math.pow(u, 0.6)); ex = 'chocado'; m.bracoE.rotation.z = -2.7 + 0.3 * Math.sin(t * 40); m.bracoD.rotation.z = 2.7 + 0.3 * Math.cos(t * 40); m.pernaE.rotation.x = 0.5 * Math.sin(t * 25); m.pernaD.rotation.x = -0.5 * Math.sin(t * 25); }
        else { mz = ZM; const v = t - tBate; am = 1 - 0.42 * Math.exp(-v * 7) * Math.cos(v * 20); ex = v < 0.5 ? 'chocado' : 'surpreso'; m.bracoE.rotation.z = -0.9 * Math.exp(-v * 3); m.bracoD.rotation.z = 0.9 * Math.exp(-v * 3);
          const kO = ease(t, tt.nada + 0.05, tt.nada + 0.35) * (1 - ease(t, tt.a3 - 0.05, tt.a3 + 0.15)); ry = lerp(0.1, 0.7, kO); m.bracoD.rotation.z += 1.5 * kO;
          const kS = janela(t, tt.a3 + 0.1, tt.arm - 0.05, 0.2, 0.25); if (kS > 0.02) ex = 'rindo'; m.bracoE.rotation.z -= 0.75 * kS; m.bracoD.rotation.z += 2.75 * kS; m.bracoE.rotation.x = -0.5 * kS; my = 0.1 * kS;
          capa.visible = t > tt.a3 - 0.05; capa.scale.set(1, Math.max(0.01, pop(entre(t, tt.a3 - 0.05, tt.a3 + 0.3))), 1);
          if (t > tt.arm) { ex = 'chocado'; ry = 0.75 * ease(t, tt.arm, tt.arm + 0.25); } }
        const pc = gC.attributes.position; for (let i = 0; i < pc.count; i++) { const h = -pc.getY(i); pc.setZ(i, -0.22 * h - 0.07 * h * Math.sin(t * 9 - h * 5 + pc.getX(i) * 3)); } pc.needsUpdate = true; gC.computeVertexNormals();
      } else if (t < C('c1')) { mx = XC + 0.15; mz = ZM; ry = 0.6; ex = 'chocado'; }
      else if (t < C('c2')) { mx = -0.35; mz = 1.5; ry = lerp(0, 0.55, ease(t, tt.nem + 0.35, tt.c2)); ex = t > tt.nem ? 'triste' : 'surpreso'; const k = janela(t, tt.c1, tt.nem + 0.3, 0.15, 0.3); m.bracoD.rotation.z = 1.35 * k; m.bracoE.rotation.z = -0.4 * k; m.gCabeca.rotation.z = 0.1 * Math.sin(t * 7) * janela(t, tt.nem, tt.nem + 0.6, 0.1, 0.2); m.gCabeca.rotation.y = 0.35 * Math.sin((t - tt.nem) * 9) * janela(t, tt.nem, tt.nem + 0.5, 0.1, 0.2); }
      else if (t < C('d3')) {
        mx = -0.75; mz = 1.0; ry = 0.6; m.gCabeca.rotation.x = -0.16; ex = t > tt.com && t < tt.outras ? 'chocado' : t > tt.outras && t < tt.noind ? 'feliz' : t < tt.d2 && t > tt.noind ? 'triste' : 'surpreso';
        const k = janela(t, tt.com, tt.velho + 0.3, 0.2, 0.3) + janela(t, tt.forte, tt.forte + 0.7, 0.2, 0.3) + janela(t, tt.cofre, tt.calcio, 0.2, 0.3); m.bracoD.rotation.z = 1.5 * k; m.bracoD.rotation.x = -0.5 * k;
      } else if (t < C('e1')) { mx = -1.75; mz = 1.0; ry = 0.6; m.gCabeca.rotation.x = -0.22; ex = t > tt.tranc ? 'chocado' : 'surpreso'; if (t > tt.tranc) { m.bracoE.rotation.z = -2.5; m.bracoD.rotation.z = 2.5; } }
      else if (t < C('q1')) { mx = -1.0; mz = 0.05; ry = 0.75; ex = t > tToque ? 'chocado' : 'surpreso'; const k = ease(t, tToque, tToque + 0.15); m.bracoE.rotation.z = -2.5 * k; m.bracoD.rotation.z = 2.5 * k; my = 0.2 * Math.abs(Math.sin(entre(t, tToque, tToque + 0.5) * PI)); }
      else {
        mx = -0.45; mz = 1.7; ry = 0.12 * Math.sin(t * 1.3); ex = t > tt.comenta ? 'rindo' : 'feliz'; gesso.visible = true; gesso.scale.setScalar(Math.max(0.01, pop(entre(t, tt.q1 - 0.3, tt.q1 + 0.1))));
        const k = ease(t, tt.ja - 0.1, tt.ja + 0.25), a = ease(t, tt.comenta - 0.1, tt.comenta + 0.2); m.bracoD.rotation.z = 0.35 + 0.75 * k; m.bracoD.rotation.x = -0.85 * k; m.bracoE.rotation.z = -(2.45 + 0.35 * Math.sin(t * 9)) * a; m.gCabeca.rotation.z = 0.07 * Math.sin(t * 2.2); m.gCabeca.rotation.y = 0.22 * k * (1 - a);
      }
      m.expressao(ex); m.falar(t >= C('b1') && t < C('c1') ? 0 : abertura(t)); m.piscar(piscada(t));
      m.g.position.set(mx, my, mz); m.g.rotation.set(0, ry, 0); m.g.scale.set(S * (2 - am) ** 0.6, S * am, S * (2 - am) ** 0.6);
      sM.visible = my < 1.5; sM.position.set(mx, 0.024, mz); sM.scale.setScalar(clamp(1 - my * 0.5, 0.2, 1));
      REG('mascote', V(mx, my + 0.9, mz), 0.9); if (gesso.visible) REG('gesso', V(mx + 0.45, 0.85, mz + 0.1), 0.35);
      estoura(t, tBate, V(mx, 0.35, ZM + 0.5), 1.3, '#FFFFFF', 7, 0.55);
      const uP = entre(t, tBate, tBate + 0.8), uP2 = entre(t, tToque + 0.6, tToque + 1.4), uu = uP > 0 && uP < 1 ? uP : uP2;
      poeira.forEach((s, i) => { s.visible = uu > 0 && uu < 1; const a = (i / 16) * 2 * PI, R = 0.3 + 1.2 * Math.sqrt(uu), cx = uu === uP ? mx : XO + 1.7; s.position.set(cx + Math.cos(a) * R, 0.16 + 0.35 * uu * hash(i), (uu === uP ? ZM : 0.4) + Math.sin(a) * R * 0.6); s.material.opacity = 0.75 * (1 - uu); s.scale.setScalar(0.35 + 0.7 * uu); });

      // ---------- registros do que não tem peça própria ----------
      REG('osso', V(XO, YO + 1.7, 0), 1.75); if (mar.visible) REG('martelo', gCab.position, 0.6);
      if (kMar > 0.2) REG('marmore', V(XO, YO + 1.7, 0), 1.75); if (t > tt.quebra - 0.3 && t < C('q1')) REG('quebra', V(XO + 0.3, YO + 1.7, 0), 1.6);
    },
  };
}
