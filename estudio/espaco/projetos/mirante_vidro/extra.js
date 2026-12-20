// "Como se faz um chão de vidro no ar": um mirante de vidro montado num palco só, o penhasco em corte.
// O mascote do canal testa cada tentativa; a Tainá engenheira (015, do pacote Vila Coral) carimba REPROVADO
// em cada fracasso e APROVADO no fim; turistas do pacote enchem o mirante pronto.
// O plano.json só tem a câmera, os sons e os nomes (eventos falsos) que a conferência cobra.
//
// O palco, em metros (ilustrativo, fora de escala: as pessoas têm uns 3 m e o vale é bem mais raso que 360 m):
// a borda do penhasco fica em x = 0; a terra fica em x < 0 (topo em y = 0) e o vazio em x > 0.
// O corte do penhasco (a face com as camadas de rocha) fica virado para a câmera, em z = +4.
// A viga sai da borda para +x (35 m); o rio corre lá embaixo (y = −150), entre os dois paredões.
// A câmera olha do lado +z. Tudo é função de t (os quadros saem em qualquer ordem).
import { kit } from '../como_aviao/hangar.js';
import { CURVAS } from '../../camera.js';
import { criarMascote } from '../mascote.js';
import { carregarVila } from '../vila_coral_3d/vila.js';
import { PALAVRAS } from './palavras_tempo.js';
import * as THREE_ from 'three';

// os modelos do pacote: carregados uma vez, antes de montar a cena
const TURISTAS = ['018-paco-turista', '019-sol-turista', '029-mel-crianca', '022-otto-aposentado', '010-nina-estudante', '030-gui-crianca'];
const [TAINA, PINHEIRO, ...GENTE] = await Promise.all([
  carregarVila(THREE_, '015-taina-engenheira', { altura: 3.2 }),
  carregarVila(THREE_, '060-pinheiro', { altura: 16 }),
  ...TURISTAS.map((a) => carregarVila(THREE_, a, { altura: a.includes('crianca') ? 2.2 : 3.0 })),
]);

export function montar({ THREE, scene, camera, tempo, registrar }) {
  const PI = Math.PI;
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const entre = (t, a, b) => clamp((t - a) / (b - a));
  const CS = CURVAS.suave;
  const ease = (t, a, b) => CS(entre(t, a, b));
  const lerp = (a, b, e) => a + (b - a) * e;
  const pop = (x) => { x = clamp(x); const c = 1.7; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
  const janela = (t, a, b, din = 0.25, dout = 0.35) => CS(entre(t, a - din, a)) * (1 - CS(entre(t, b, b + dout)));
  const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const T = (x) => tempo(x, 'extra');
  const kt = kit(THREE);
  const { mat, basico, malha, caixa, cil, tela, radial, grupo } = kt;

  // ---------- os tempos, presos à fala ----------
  const tt = {};
  for (const [n, v] of Object.entries({
    a1: 'A1', altura: 'A1.2', rio: 'A1.3', a2: 'A2',
    b1: 'B1', penhasco: 'B1.2', b2: 'B2', tomba: 'B2.2', rep1: 'B2.3',
    b3: 'B3', rocha: 'B3.2', concreto: 'B3.3',
    c1: 'C1', janela: 'C1.2', estoura: 'C1.3', rep2: 'C1.4',
    c2: 'C2', graus: 'C2.2', jatos: 'C2.3', c3: 'C3', quatro: 'C3.2',
    c4: 'C4', caquinhos: 'C4.2', rep3: 'C4.3',
    d1: 'D1', plastico: 'D1.2', umaquebra: 'D1.3', seguram: 'D1.4',
    d2: 'D2', balancar: 'D2.2', d3: 'D3', contrario: 'D3.2', canyon: 'D3.3', doze: 'D3.4',
    e1: 'E1', q1: 'Q1', baixo: 'Q1.2', comenta: 'Q1.3', fim: 'fim',
  })) tt[n] = T(v);

  // ---------- céu, luz e névoa: dia claro ----------
  scene.children.filter((o) => o.isPoints).forEach((o) => { o.visible = false; });
  scene.children.filter((o) => o.isAmbientLight).forEach((o) => { o.intensity = 0.5; });
  const CEU = new THREE.Color('#A6DBFF');
  scene.background = CEU.clone();
  scene.fog = new THREE.Fog(CEU.clone(), 260, 1300);
  scene.add(new THREE.HemisphereLight(0xE8F6FF, 0x8C7A60, 1.1));
  const sol = new THREE.DirectionalLight(0xFFF2DC, 1.6); sol.position.set(-80, 160, 120); scene.add(sol);
  const frente = new THREE.DirectionalLight(0xFFFFFF, 0.6); frente.position.set(20, 10, 160); scene.add(frente);
  const texCeu = tela(8, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#3E8FE0'); gr.addColorStop(0.45, '#8FCBFF'); gr.addColorStop(0.5, '#DDF2FF'); gr.addColorStop(1, '#DDF2FF'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  const ceu = malha(new THREE.SphereGeometry(2600, 32, 24), new THREE.MeshBasicMaterial({ map: texCeu, side: THREE.BackSide, fog: false, depthWrite: false }), scene);
  ceu.renderOrder = -10;
  const texSol = radial([[0, 'rgba(255,255,255,1)'], [0.2, 'rgba(255,250,225,0.95)'], [0.5, 'rgba(255,235,170,0.25)'], [1, 'rgba(255,235,170,0)']], 128);
  const solDisco = new THREE.Sprite(new THREE.SpriteMaterial({ map: texSol, transparent: true, depthWrite: false, fog: false }));
  solDisco.scale.setScalar(160); solDisco.position.set(500, 320, -900); scene.add(solDisco);
  const mNuvem = mat('#FFFFFF', { roughness: 1, emissive: new THREE.Color('#DDEEFF'), emissiveIntensity: 0.35 });
  const nuvens = [];
  for (let i = 0; i < 16; i++) {
    const n = grupo(scene, [-700 + 1500 * hash(i * 3.1), 140 + 120 * hash(i * 5.7), -520 - 400 * hash(i * 2.2)]);
    for (let k = 0; k < 6; k++) { const r = 16 + 16 * hash(i * 9 + k); malha(new THREE.SphereGeometry(r, 18, 12), mNuvem, n, [(k - 2.5) * 18 + 8 * hash(k + i), 6 * hash(k * 3 + i), 6 * hash(k * 5 + i)]).scale.y = 0.62; }
    nuvens.push(n);
  }

  // ---------- o penhasco em corte, o paredão do outro lado e o vale ----------
  const ruido = (g, w, h, n, a, cor = '255,255,255') => { for (let i = 0; i < n; i++) { g.fillStyle = `rgba(${cor},${(Math.random() * a).toFixed(3)})`; g.fillRect(Math.random() * w, Math.random() * h, 3, 3); } };
  // as camadas de rocha (o corte): faixas de terra e pedra, de cima para baixo
  const texRocha = tela(512, 1024, (g, w, h) => {
    const faixas = ['#6F8F3E', '#8A5E3B', '#A9774C', '#7D6650', '#B78E5E', '#8E7158', '#A58566', '#6E5B4A', '#9C7B5B', '#7F6A57'];
    let y = 0; let i = 0;
    while (y < h) { const alt = i === 0 ? 18 : 60 + 90 * hash(i * 7.3); g.fillStyle = faixas[i % faixas.length]; g.fillRect(0, y, w, alt + 2); y += alt; i++; }
    ruido(g, w, h, 9000, 0.10); ruido(g, w, h, 6000, 0.12, '0,0,0');
    for (let k = 0; k < 140; k++) { g.fillStyle = `rgba(0,0,0,${(0.06 + 0.1 * Math.random()).toFixed(3)})`; g.beginPath(); g.ellipse(Math.random() * w, 30 + Math.random() * h, 6 + 18 * Math.random(), 3 + 8 * Math.random(), 0, 0, 2 * PI); g.fill(); }
  });
  const mRocha = mat('#FFFFFF', { map: texRocha, roughness: 0.95 });
  const texGrama = tela(256, 256, (g, w, h) => { g.fillStyle = '#7DB85A'; g.fillRect(0, 0, w, h); ruido(g, w, h, 5000, 0.16, '30,70,10'); ruido(g, w, h, 3000, 0.16, '235,255,200'); });
  texGrama.wrapS = texGrama.wrapT = THREE.RepeatWrapping; texGrama.repeat.set(40, 40);
  const mGrama = mat('#FFFFFF', { map: texGrama, roughness: 0.95 });
  const FUNDO = -150;
  // o bloco do penhasco (o corte é a face +z)
  const penhasco = grupo(scene);
  const rocha = caixa(-160, 0, FUNDO, 0, -1400, -4.5, mRocha, penhasco);
  // a fatia da frente do corte: sai em B3 para mostrar as âncoras dentro da rocha
  const fatia = caixa(-160, 0, FUNDO, 0, -4.5, 4, mRocha, penhasco);
  const topo = malha(new THREE.PlaneGeometry(1400, 1404), mGrama, scene, [-700.5, 0.02, -698]); topo.rotation.x = -PI / 2;
  // a face do precipício (x = 0) com pedras salientes
  const mPedra = mat('#8C7259', { roughness: 0.9 });
  for (let i = 0; i < 70; i++) { const y = FUNDO + 6 + (-FUNDO - 10) * hash(i * 1.7), z = (i < 30 ? -58 + 60 * hash(i * 3.9) : -600 + 540 * hash(i * 3.9)), s = 2 + 4 * hash(i * 5.1); caixa(-s * 0.5, s * 0.5 + 0.3, y - s * 0.6, y + s * 0.6, z - s, z + s, mPedra, penhasco); }
  // o paredão do outro lado do vale
  const outro = grupo(scene, [160, 0, 0]);
  caixa(0, 260, FUNDO, -14, -1400, 40, mRocha, outro);
  const topo2 = malha(new THREE.PlaneGeometry(1400, 1440), mGrama, outro, [700, -13.98, -680]); topo2.rotation.x = -PI / 2;
  // o fundo do vale: grama, e o rio correndo em z
  const fundoVale = malha(new THREE.PlaneGeometry(200, 2400), mGrama, scene, [80, FUNDO + 0.02, -800]); fundoVale.rotation.x = -PI / 2;
  const texRio = tela(64, 256, (g, w, h) => { g.fillStyle = '#2F86C9'; g.fillRect(0, 0, w, h); for (let y = 0; y < h; y += 6) { g.fillStyle = `rgba(255,255,255,${(0.05 + 0.15 * Math.random()).toFixed(3)})`; g.fillRect(Math.random() * w, y, 4 + 10 * Math.random(), 2); } });
  texRio.wrapS = texRio.wrapT = THREE.RepeatWrapping; texRio.repeat.set(1, 50);
  const rio = malha(new THREE.PlaneGeometry(26, 2400), new THREE.MeshStandardMaterial({ map: texRio, roughness: 0.25, metalness: 0.1, emissive: new THREE.Color('#1D5D94'), emissiveIntensity: 0.35 }), scene, [36, FUNDO + 0.1, -800]);
  rio.rotation.x = -PI / 2;
  // pinheiros nos dois topos e no fundo
  const pinhos = [[-30, 0, -20], [-48, 0, -8], [-62, 0, -30], [-85, 0, -12], [-40, 0, -46], [-110, 0, -40], [-20, 0, -52],
    [178, -14, -20], [200, -14, -6], [230, -14, -34], [190, -14, -60], [260, -14, -14], [40, FUNDO, -60], [100, FUNDO, -90], [30, FUNDO, -140]];
  pinhos.forEach(([x, y, z], i) => { const p = i === 0 ? PINHEIRO.g : PINHEIRO.g.clone(); p.position.set(x, y, z); p.rotation.y = 6 * hash(i); p.scale.multiplyScalar(0.8 + 0.5 * hash(i * 4.4)); scene.add(p); });

  // ---------- o texto no mundo (números, carimbos) ----------
  const placa = (texto, cor, { fundo = null, borda = null, w = 512, h = 160, fonte = 96 } = {}) => {
    const tx = tela(w, h, (g) => {
      if (fundo) { g.fillStyle = fundo; g.beginPath(); g.roundRect(8, 8, w - 16, h - 16, 26); g.fill(); }
      if (borda) { g.strokeStyle = borda; g.lineWidth = 14; g.beginPath(); g.roundRect(14, 14, w - 28, h - 28, 22); g.stroke(); }
      g.font = `900 ${fonte}px Arial, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle';
      if (!fundo) { g.lineWidth = 14; g.strokeStyle = 'rgba(20,20,30,0.85)'; g.strokeText(texto, w / 2, h / 2 + 4); }
      g.fillStyle = cor; g.fillText(texto, w / 2, h / 2 + 4);
    });
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tx, transparent: true, depthTest: false, depthWrite: false, fog: false }));
    s.renderOrder = 20; s.userData.asp = w / h; scene.add(s); return s;
  };
  const mostrarPlaca = (s, k, larg, pos) => { s.visible = k > 0.01; if (!s.visible) return; s.position.copy(pos); const e = pop(k) * larg; s.scale.set(e, e / s.userData.asp, 1); s.material.opacity = clamp(k * 3); };
  const OURO = '#FFD34D';
  const p360 = placa('360 m', OURO), p35 = placa('35 m', OURO), p620 = placa('620 °C', '#FFB347'), p4x = placa('4×', OURO, { w: 256 }), p12 = placa('12 t cada', OURO);
  const carimbos = [0, 1, 2].map(() => placa('REPROVADO', '#E5484D', { borda: '#E5484D', w: 640, h: 180, fonte: 104 }));
  const aprovado = placa('APROVADO', '#22B36B', { borda: '#22B36B', w: 640, h: 180, fonte: 104 });
  // a linha de medida (dourada): da plataforma até o rio, e da borda até a ponta
  const mOuro = basico(OURO);
  const linhaAlt = caixa(-0.25, 0.25, FUNDO, 0, -0.25, 0.25, mOuro, scene); linhaAlt.position.set(33, FUNDO / 2, 6);
  const linha35 = caixa(0, 35, -0.2, 0.2, -0.2, 0.2, mOuro, scene);

  // ---------- a viga: sai da borda, tomba, e depois fica presa na rocha ----------
  const mAco = mat('#5E6B7B', { roughness: 0.45, metalness: 0.55 });
  const mAcoClaro = mat('#8D9AAB', { roughness: 0.4, metalness: 0.5 });
  const viga = grupo(scene);               // o pivô é a borda do penhasco (x = 0, y = 0)
  const corpoViga = grupo(viga);
  for (const z of [-3.2, 3.2]) caixa(-26, 35, 0, 1.6, z - 0.45, z + 0.45, mAco, corpoViga);       // as duas vigas-caixão
  for (let x = -25; x <= 35; x += 5) caixa(x - 0.3, x + 0.3, 0.3, 1.3, -3.2, 3.2, mAcoClaro, corpoViga);  // as travessas
  caixa(34.4, 35.4, 0, 1.6, -3.7, 3.7, mAco, corpoViga);
  // as âncoras: barras de aço que descem fundo na rocha, e o concreto que enche o furo
  const ancoras = [];
  const mBarra = mat('#E8F0F8', { roughness: 0.3, metalness: 0.3, emissive: new THREE.Color('#8FB4D9'), emissiveIntensity: 0.6 });
  const mConcreto = mat('#F2EEE4', { roughness: 0.9, emissive: new THREE.Color('#9A968C'), emissiveIntensity: 0.5, transparent: true, opacity: 0.85 });
  for (const x of [-23, -16, -9]) for (const z of [-2.6, 2.6]) {
    const g = grupo(scene, [x, 0, z]);
    const barra = cil(0.45, 1, null, mBarra, g, [0, -0.5, 0]);
    const conc = cil(0.8, 1, null, mConcreto, g, [0, -0.5, 0]);
    conc.material = mConcreto;
    barra.renderOrder = 12; conc.renderOrder = 11;
    ancoras.push({ g, barra, conc, i: ancoras.length });
  }
  const PROF = 22;                         // a fundura das âncoras

  // ---------- o chão de vidro: sete placas sobre a parte que fica no ar ----------
  const NP = 7, LP = 5;                    // placas de 5 m, de x = 0 a 35
  const mVidroJanela = new THREE.MeshStandardMaterial({ color: new THREE.Color('#BFE9FF'), roughness: 0.08, metalness: 0.1, transparent: true, opacity: 0.45, depthWrite: false });
  const mVidroBom = new THREE.MeshStandardMaterial({ color: new THREE.Color('#A8E6F5'), roughness: 0.05, metalness: 0.15, transparent: true, opacity: 0.5, depthWrite: false });
  const mBordaVidro = mat('#7FD3E6', { roughness: 0.2, emissive: new THREE.Color('#2A8AA0'), emissiveIntensity: 0.3 });
  const placas = [];
  for (let i = 0; i < NP; i++) {
    const g = grupo(corpoViga, [i * LP + LP / 2, 1.6, 0]);
    const v = caixa(-LP / 2 + 0.08, LP / 2 - 0.08, 0, 0.35, -2.75, 2.75, mVidroJanela, g);
    const bordas = grupo(g);
    caixa(-LP / 2 + 0.05, LP / 2 - 0.05, 0.33, 0.4, 2.7, 2.8, mBordaVidro, bordas); caixa(-LP / 2 + 0.05, LP / 2 - 0.05, 0.33, 0.4, -2.8, -2.7, mBordaVidro, bordas);
    placas.push({ g, v, bordas });
  }
  // o piso firme da parte em terra (sobre as vigas, de −26 a 0)
  const mPisoTerra = mat('#9AA3AD', { roughness: 0.8 });
  const pisoTerra = caixa(-26, 0, 1.6, 1.95, -3.7, 3.7, mPisoTerra, corpoViga);
  // o guarda-corpo de vidro (só no mirante pronto)
  const guarda = grupo(corpoViga);
  const mGuarda = new THREE.MeshStandardMaterial({ color: new THREE.Color('#CFF3FF'), roughness: 0.05, transparent: true, opacity: 0.28, depthWrite: false, side: THREE.DoubleSide });
  for (const z of [-3.6, 3.6]) { caixa(0, 35, 1.9, 4.2, z - 0.06, z + 0.06, mGuarda, guarda); caixa(0, 35, 4.15, 4.35, z - 0.12, z + 0.12, mAcoClaro, guarda); }
  caixa(34.95, 35.05, 1.9, 4.2, -3.6, 3.6, mGuarda, guarda); caixa(34.9, 35.1, 4.15, 4.35, -3.7, 3.7, mAcoClaro, guarda);

  // a rachadura (uma teia branca) que aparece em cima de uma placa
  const texRacha = tela(512, 512, (g, w, h) => {
    g.strokeStyle = 'rgba(255,255,255,0.95)'; g.lineCap = 'round';
    const cx = w * 0.45, cy = h * 0.55;
    for (let i = 0; i < 16; i++) { const a = (i / 16) * 2 * PI + 0.3 * Math.random(); let x = cx, y = cy; g.lineWidth = 5; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 7; k++) { x += Math.cos(a + 0.5 * (Math.random() - 0.5)) * 40; y += Math.sin(a + 0.5 * (Math.random() - 0.5)) * 40; g.lineTo(x, y); } g.stroke(); }
    for (let r = 50; r < 300; r += 55) { g.lineWidth = 3; g.beginPath(); for (let i = 0; i <= 24; i++) { const a = (i / 24) * 2 * PI, rr = r * (0.85 + 0.3 * Math.random()); const x = cx + Math.cos(a) * rr, y = cy + Math.sin(a) * rr; if (i === 0) g.moveTo(x, y); else g.lineTo(x, y); } g.stroke(); }
  });
  const mRacha = new THREE.MeshBasicMaterial({ map: texRacha, transparent: true, depthWrite: false });
  const racha = malha(new THREE.PlaneGeometry(4.8, 5.4), mRacha, corpoViga, [LP / 2, 2.0, 0]); racha.rotation.x = -PI / 2; racha.renderOrder = 5;

  // os cacos: muitos pedacinhos (o temperado vira caquinhos; o de janela, cacos grandes)
  const NC = 420;
  const geoCaco = new THREE.BoxGeometry(1, 1, 1);
  const mCaco = new THREE.MeshStandardMaterial({ color: new THREE.Color('#CDEFFF'), roughness: 0.1, metalness: 0.2, emissive: new THREE.Color('#5BB8DA'), emissiveIntensity: 0.25 });
  const cacos = new THREE.InstancedMesh(geoCaco, mCaco, NC); cacos.frustumCulled = false; scene.add(cacos);
  const dm = new THREE.Object3D();
  const mostrarCacos = (t, t0, n, tam, cx) => {
    const u = t - t0;
    for (let i = 0; i < NC; i++) {
      if (i >= n || u < 0) { dm.scale.setScalar(0.0001); dm.position.set(0, -999, 0); dm.updateMatrix(); cacos.setMatrixAt(i, dm.matrix); continue; }
      const x0 = cx - 2.4 + 4.8 * hash(i * 1.3), z0 = -2.6 + 5.2 * hash(i * 2.7);
      const vy = 1.5 * hash(i * 4.1), vx = (x0 - cx) * 0.25 + (hash(i * 5.3) - 0.5) * 1.2, vz = z0 * 0.25 + (hash(i * 6.1) - 0.5) * 1.2;
      dm.position.set(x0 + vx * u, 1.9 + vy * u - 9.8 * u * u * 0.5, z0 + vz * u);
      dm.rotation.set(u * 6 * hash(i), u * 5 * hash(i * 2), u * 4 * hash(i * 3));
      const s = tam * (0.5 + 0.8 * hash(i * 7.7)); dm.scale.set(s, s * 0.35, s * (0.6 + 0.6 * hash(i * 8.8)));
      dm.updateMatrix(); cacos.setMatrixAt(i, dm.matrix);
    }
    cacos.instanceMatrix.needsUpdate = true;
  };

  // ---------- o forno e os jatos de ar (C2), no topo do penhasco ----------
  const forno = grupo(scene, [-30, 0, 0]);
  const mForno = mat('#4A4F57', { roughness: 0.7, metalness: 0.3 });
  caixa(-6, 6, 0, 2, -5, 5, mForno, forno); caixa(-6, 6, 7, 9, -5, 5, mForno, forno);
  caixa(-6, 6, 2, 7, -5.2, -4.4, mForno, forno);
  caixa(5.4, 6, 2, 7, -5, 5, mForno, forno);
  const brilhoForno = malha(new THREE.PlaneGeometry(11, 4.6), basico('#FF8A2B', { transparent: true, opacity: 0.0 }), forno, [-0.3, 4.5, -4.3]);
  const texFogo = radial([[0, 'rgba(255,210,120,0.95)'], [0.5, 'rgba(255,130,40,0.45)'], [1, 'rgba(255,90,20,0)']], 128);
  const fogo = new THREE.Sprite(new THREE.SpriteMaterial({ map: texFogo, transparent: true, depthWrite: false, opacity: 0 })); fogo.scale.set(16, 9, 1); fogo.position.set(-30, 4.5, 1); scene.add(fogo);
  // os bicos de ar, em cima e embaixo da placa, logo depois do forno
  const bicos = grupo(scene, [-16, 0, 0]);
  for (let i = 0; i < 5; i++) for (const y of [0.9, 8.6]) cil(0.28, 1.4, null, mAcoClaro, bicos, [-3 + 1.5 * i, y, -2.5 + 1.25 * (i % 5)]);
  const NJ = 160;
  const geoJato = new THREE.SphereGeometry(0.22, 8, 6);
  const mJato = new THREE.MeshBasicMaterial({ color: new THREE.Color('#7FD8FF'), transparent: true, opacity: 0.8, depthWrite: false });
  const jatos = new THREE.InstancedMesh(geoJato, mJato, NJ); jatos.frustumCulled = false; scene.add(jatos);
  // a placa que vai ao forno (o teste do temperado)
  const pTeste = grupo(scene);
  const mTeste = new THREE.MeshStandardMaterial({ color: new THREE.Color('#BFE9FF'), roughness: 0.08, metalness: 0.1, transparent: true, opacity: 0.6, emissive: new THREE.Color('#FF7A1A'), emissiveIntensity: 0 });
  const vTeste = caixa(-2.4, 2.4, 0, 0.4, -2.7, 2.7, mTeste, pTeste);
  // o corte da placa: casca azul (apertada) e miolo vermelho, com setas apertando de fora para dentro
  const corteP = grupo(scene, [-16, 7.5, 6]);
  const mCasca = mat('#3FA9F5', { roughness: 0.4, emissive: new THREE.Color('#1F6FB0'), emissiveIntensity: 0.35 });
  const mMiolo = mat('#E5484D', { roughness: 0.4, emissive: new THREE.Color('#8A1F24'), emissiveIntensity: 0.35 });
  caixa(-7, 7, 1.1, 1.9, -0.6, 0.6, mCasca, corteP); caixa(-7, 7, -1.9, -1.1, -0.6, 0.6, mCasca, corteP); caixa(-7, 7, -1.1, 1.1, -0.6, 0.6, mMiolo, corteP);
  const setas = [];
  const mSeta = basico('#1E6FD9');
  for (let i = 0; i < 5; i++) for (const lado of [1, -1]) {
    const s = grupo(corteP, [-5.6 + 2.8 * i, lado * 3.6, 0.8]);
    caixa(-0.18, 0.18, -0.9, 0.9, -0.05, 0.05, mSeta, s);
    const cab = malha(new THREE.ConeGeometry(0.6, 1.0, 3), mSeta, s, [0, -lado * 1.3, 0]); cab.rotation.z = lado > 0 ? PI : 0;
    setas.push({ s, lado, i });
  }

  // ---------- o laminado (D1): três placas de vidro e duas camadas de plástico, que se juntam ----------
  const lam = grupo(scene, [LP / 2, 1.6, 0]);
  const mPlast = new THREE.MeshStandardMaterial({ color: new THREE.Color('#FFE36A'), roughness: 0.4, transparent: true, opacity: 0.85, emissive: new THREE.Color('#C9A21A'), emissiveIntensity: 0.3 });
  const camadas = [];
  for (let i = 0; i < 5; i++) {
    const vidro = i % 2 === 0;
    const m = caixa(-2.4, 2.4, 0, vidro ? 0.32 : 0.12, -2.7, 2.7, vidro ? mVidroBom : mPlast, lam);
    camadas.push({ m, i, vidro });
  }
  const rachaLam = malha(new THREE.PlaneGeometry(4.8, 5.4), mRacha.clone(), lam, [0, 1.0, 0]); rachaLam.rotation.x = -PI / 2; rachaLam.renderOrder = 6;

  // ---------- os amortecedores (D3): três blocos pesados em molas, pendurados embaixo da ponta ----------
  const amorts = [];
  const mBloco = mat('#3B4250', { roughness: 0.5, metalness: 0.5 });
  const mMola = mat('#E0B640', { roughness: 0.35, metalness: 0.6 });
  const molaGeo = (alt) => { const pts = []; for (let i = 0; i <= 160; i++) { const a = i / 160 * 2 * PI * 9; pts.push(V(Math.cos(a) * 0.8, -alt * i / 160, Math.sin(a) * 0.8)); } return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 320, 0.13, 6); };
  for (const [k, x] of [[0, 23], [1, 28.5], [2, 33]]) {
    const g = grupo(corpoViga, [x, 0, 0]);
    const mola = malha(molaGeo(4), mMola, g, [0, 0, 0]);
    const bloco = caixa(-1.6, 1.6, -3.2, 0, -1.6, 1.6, mBloco, grupo(g, [0, -4, 0]));
    amorts.push({ g, mola, bloco: bloco.parent, k });
  }

  // ---------- o pessoal: a Tainá, o mascote e os turistas ----------
  const taina = TAINA; scene.add(taina.g);
  const TAI = V(-7, 0, -7);
  const S = 2.4;
  const m = criarMascote(THREE, kt, { chave: false });
  m.g.scale.setScalar(S); scene.add(m.g);
  const gente = GENTE.map((p, i) => { scene.add(p.g); return { p, i }; });
  const abertura = (t) => {
    for (const [a, b] of PALAVRAS) {
      if (t < a) return 0;
      if (t <= b) { const u = (t - a) / Math.max(0.06, b - a); return Math.sin(PI * Math.min(1, u)) * (0.65 + 0.35 * Math.abs(Math.sin(t * 21))); }
    }
    return 0;
  };
  const piscada = (t) => { const f = (t + 0.7) % 3.1; return f < 0.13 ? Math.sin(PI * f / 0.13) : 0; };
  const zero = () => {
    for (const p of [m.pernaE, m.pernaD, m.bracoE, m.bracoD, m.gCabeca]) p.rotation.set(0, 0, 0);
    m.g.rotation.set(0, 0, 0); m.boca.scale.set(1, 1, 1); m.boca.rotation.z = PI;
  };
  const andarMasc = (t, k) => { const a = Math.sin(t * 9) * 0.6 * k; m.pernaE.rotation.x = a; m.pernaD.rotation.x = -a; m.bracoE.rotation.x = -a * 0.7; m.bracoD.rotation.x = a * 0.7; };

  // a ponta da viga no mundo (para quem fica em cima dela)
  const noDeck = (x, z) => corpoViga.localToWorld(V(x, 1.95, z));

  return {
    desenhar(t) {
      // ---------- as fases ----------
      const pronto = t < tt.a2 - 0.1 || t > tt.e1 - 0.6;        // o mirante pronto: no começo e no fim
      const kSomeA = ease(t, tt.a2 - 0.1, tt.a2 + 0.5);            // A2: o mirante some, só fica o penhasco
      const kVolta = ease(t, tt.e1 - 0.6, tt.e1);                  // E1: aparece pronto
      nuvens.forEach((n, i) => { n.position.x += 0; n.rotation.y = 0; });
      texRio.offset.y = -t * 0.35;

      // ---------- a viga ----------
      // B1: sai deslizando da terra para o vazio; B2: tomba (sem âncora); B3: volta, presa
      const kSai = ease(t, tt.b1 - 0.3, tt.b1 + 1.6);
      const kTomba = t < tt.b3 ? Math.pow(entre(t, tt.tomba - 0.15, tt.tomba + 0.9), 1.8) : 0;
      const kVoltaViga = ease(t, tt.b3 - 0.25, tt.b3 + 0.05);
      let vx = 0, vy = 0, rz = 0;
      if (!pronto) {
        vx = lerp(-60, 0, kSai);
        rz = -0.9 * kTomba; vy = -30 * kTomba * kTomba;
        if (t >= tt.b3 - 0.2 && t < tt.b3) { vx = 0; rz = 0; vy = 0; }
      }
      // D2: tudo balança com a gente andando; D3: os amortecedores seguram
      const amp = ease(t, tt.d2 - 0.2, tt.balancar + 0.8) * (1 - 0.85 * ease(t, tt.contrario - 0.2, tt.canyon + 0.6)) * (t < tt.e1 - 0.4 ? 1 : 0.15);
      const fase = Math.sin(t * 2 * PI * 1.25);
      rz += -0.022 * amp * fase;
      const vigaVis = (pronto && (t > tt.e1 - 0.6 || kSomeA < 0.99)) || (!pronto && (t > tt.b1 - 0.4) && !(t > tt.tomba + 1.2 && t < tt.b3 - 0.2));
      viga.visible = vigaVis;
      viga.position.set(vx, vy, 0); viga.rotation.z = rz;
      // na volta (B3) a viga reaparece no lugar
      const opViga = pronto ? (t < tt.a2 ? 1 - kSomeA : kVolta) : (t < tt.tomba + 1.2 ? 1 : kVoltaViga);
      corpoViga.traverse((o) => { if (o.isMesh && (o.material === mAco || o.material === mAcoClaro || o.material === mPisoTerra)) { o.material.transparent = opViga < 0.999; o.material.opacity = opViga; } });

      // ---------- as âncoras e o corte da rocha ----------
      const kRochaVidro = janela(t, tt.b3 + 0.2, tt.c1, 0.4, 0.5);
      fatia.visible = kRochaVidro < 0.5;
      const kBarra = ease(t, tt.rocha - 0.1, tt.rocha + 1.1), kConc = ease(t, tt.concreto, tt.concreto + 1.2);
      const ancVis = (t > tt.rocha - 0.2 && !(t > tt.a2 - 0.1 && t < tt.rocha - 0.2));
      for (const a of ancoras) {
        a.g.visible = ancVis && kBarra > 0.01;
        const prof = PROF * clamp(kBarra * 1.15 - a.i * 0.03);
        a.barra.scale.set(1, Math.max(0.01, prof), 1); a.barra.position.y = -prof / 2;
        a.conc.visible = kConc > 0.01 || pronto;
        const pc = PROF * (pronto ? 1 : kConc);
        a.conc.scale.set(1, Math.max(0.01, pc), 1); a.conc.position.y = -pc / 2;
      }

      // ---------- as placas de vidro ----------
      // C1: vidro de janela (a primeira estoura com o mascote); C4: o temperado vira caquinhos; D1-D2: laminado
      const kVidroC1 = ease(t, tt.c1 - 0.1, tt.c1 + 0.8);
      const quebrou1 = t >= tt.estoura + 0.35;
      const lamPronto = t > tt.seguram + 0.2;
      for (let i = 0; i < NP; i++) {
        const p = placas[i];
        let vis = false, mVid = mVidroBom;
        if (pronto) vis = true;
        else if (t >= tt.c1 - 0.1 && t < tt.c2) { vis = kVidroC1 * NP > i && !(i === 0 && quebrou1); mVid = mVidroJanela; }
        else if (lamPronto) { vis = (t - tt.seguram - 0.2) * 7 > i; }
        p.g.visible = vis; p.v.material = mVid;
        const kp = pronto ? 1 : (t < tt.c2 ? clamp(kVidroC1 * NP - i) : clamp((t - tt.seguram - 0.2) * 7 - i));
        p.g.scale.set(1, Math.max(0.01, pop(kp)), 1);
      }
      guarda.visible = pronto || t > tt.d2 - 0.4;
      const kGuarda = pronto ? 1 : ease(t, tt.d2 - 0.4, tt.d2 + 0.3);
      mGuarda.opacity = 0.28 * kGuarda;
      // a rachadura da janela (C1)
      racha.visible = (t > tt.estoura && t < tt.estoura + 0.4) || (t > tt.c4 + 0.3 && t < tt.caquinhos - 0.2);
      racha.position.x = LP / 2;
      mRacha.opacity = t < tt.c2 ? clamp((t - tt.estoura) / 0.12) : clamp((t - tt.c4 - 0.3) / 0.15);

      // ---------- os cacos ----------
      if (t >= tt.estoura + 0.35 && t < tt.c2) mostrarCacos(t, tt.estoura + 0.35, 60, 1.1, LP / 2);
      else if (t >= tt.caquinhos - 0.2 && t < tt.d1) mostrarCacos(t, tt.caquinhos - 0.2, NC, 0.42, LP / 2);
      else mostrarCacos(t, 1e9, 0, 1, 0);

      // ---------- o forno, os jatos e a placa de teste (C2-C4) ----------
      const kForno = janela(t, tt.c2 - 0.3, tt.c3 + 0.2, 0.4, 0.5);
      forno.visible = kForno > 0.01; bicos.visible = forno.visible;
      forno.scale.setScalar(Math.max(0.01, pop(kForno)));
      bicos.scale.setScalar(Math.max(0.01, pop(kForno)));
      const kQuente = ease(t, tt.c2 + 0.3, tt.graus + 0.6) * (1 - ease(t, tt.jatos + 0.2, tt.jatos + 1.6));
      brilhoForno.material.opacity = 0.9 * kQuente * kForno;
      fogo.material.opacity = 0.9 * kQuente * kForno; fogo.visible = fogo.material.opacity > 0.01;
      // a placa: entra no forno (C2.1), esquenta (C2.2), sai entre os bicos (C2.3), vai para o corte (C3) e para a viga (C4)
      let px = -30, py = 3.2, pv = false;
      if (t > tt.c2 - 0.2 && t < tt.caquinhos - 0.2) {
        pv = true;
        px = lerp(-48, -30, ease(t, tt.c2, tt.c2 + 0.9));
        px = lerp(px, -16, ease(t, tt.jatos, tt.jatos + 0.8));
        px = lerp(px, LP / 2, ease(t, tt.c4 - 0.6, tt.c4 + 0.2));
        py = lerp(3.2, 1.6, ease(t, tt.c4 - 0.6, tt.c4 + 0.2));
      }
      pTeste.visible = pv; pTeste.position.set(px, py, 0);
      mTeste.emissiveIntensity = 1.4 * kQuente;
      mTeste.color.set(kQuente > 0.5 ? '#FFC089' : '#BFE9FF');
      // os jatos de ar (C2.3): bolinhas azuis saindo dos bicos e batendo na placa
      const kJato = janela(t, tt.jatos, tt.c3 + 0.1, 0.2, 0.4);
      for (let i = 0; i < NJ; i++) {
        if (kJato < 0.01) { dm.scale.setScalar(0.0001); dm.updateMatrix(); jatos.setMatrixAt(i, dm.matrix); continue; }
        const cima = i % 2 === 0, u = ((t * 2.2 + hash(i * 3.3)) % 1);
        const x0 = -19 + 6 * hash(i * 1.9), z0 = -2.8 + 5.6 * hash(i * 2.9);
        const y = cima ? lerp(8.0, 3.9, u) : lerp(1.4, 3.0, u);
        dm.position.set(x0, y, z0); dm.scale.setScalar(kJato * (1 - 0.6 * u)); dm.updateMatrix(); jatos.setMatrixAt(i, dm.matrix);
      }
      jatos.instanceMatrix.needsUpdate = true;
      // o corte da placa (C3): casca azul apertada, miolo vermelho
      const kCorte = janela(t, tt.c3 - 0.1, tt.c4 - 0.2, 0.35, 0.4);
      corteP.visible = kCorte > 0.01; corteP.scale.setScalar(Math.max(0.01, pop(kCorte)));
      for (const s of setas) { const k = ease(t, tt.c3 + 0.1 + 0.05 * s.i, tt.c3 + 0.5 + 0.05 * s.i); s.s.visible = k > 0.01; s.s.position.y = s.lado * (3.6 + 1.5 * (1 - k)) - s.lado * 0.25 * Math.abs(Math.sin(t * 6)); }
      // C4: a placa temperada racha e some (vira os caquinhos)
      vTeste.visible = !(t > tt.caquinhos - 0.2);

      // ---------- o laminado (D1) ----------
      const kLam = janela(t, tt.d1 - 0.2, tt.d2 - 0.2, 0.3, 0.3);
      lam.visible = kLam > 0.01;
      const junta = ease(t, tt.d1 + 0.3, tt.plastico + 0.8);
      camadas.forEach((c) => { const base = [0, 0.32, 0.44, 0.76, 0.88][c.i]; c.m.position.y = (c.vidro ? 0.16 : 0.06) + base + (1 - junta) * c.i * 1.6; c.m.scale.setScalar(1); });
      lam.scale.setScalar(Math.max(0.01, pop(kLam)));
      rachaLam.visible = t > tt.umaquebra + 0.1; rachaLam.position.y = 1.22 + (1 - junta) * 6.4; rachaLam.material.opacity = clamp((t - tt.umaquebra - 0.1) / 0.15);

      // ---------- os amortecedores (D3) ----------
      const kAmort = pronto ? 1 : ease(t, tt.d3 - 0.2, tt.d3 + 0.6);
      amorts.forEach((a) => {
        a.g.visible = (pronto && t > tt.e1 - 0.6) || (!pronto && t > tt.d3 - 0.3);
        const desl = 1.2 * fase * amp * (t > tt.contrario - 0.2 ? 1 : 0.2);
        const alt = 4 + desl;
        a.mola.scale.set(1, alt / 4, 1); a.bloco.position.y = -alt;
        a.g.scale.setScalar(Math.max(0.01, pop(kAmort)));
      });

      // ---------- a Tainá: chega em A2, carimba ----------
      const kTai = pronto && t < tt.a2 ? 0 : 1;
      taina.g.visible = kTai > 0 && t < tt.q1;
      taina.g.position.copy(TAI);
      taina.g.rotation.y = 0.5;
      const tCarimbos = [tt.rep1, tt.rep2, tt.rep3, tt.e1];
      const perto = tCarimbos.some((c) => t > c - 0.3 && t < c + 0.9);
      if (t < tt.a2 + 0.8) taina.animar('Andar', t); else if (perto) taina.animar('Acenar', t); else taina.animar('Andar', 0);
      if (t < tt.a2 + 0.8) taina.g.position.x = lerp(-30, TAI.x, ease(t, tt.a2 - 0.3, tt.a2 + 0.8));

      // ---------- os carimbos ----------
      const posCarimbo = [V(14, 6, 16), V(6, 7, 16), V(5, 7, 16)];
      carimbos.forEach((c, i) => { const k = janela(t, tCarimbos[i], (i === 0 ? tt.b3 : i === 1 ? tt.c2 : tt.d1) - 0.1, 0.12, 0.25); mostrarPlaca(c, k, [19, 13, 13][i], posCarimbo[i]); c.material.rotation = 0.18; });
      { const k = janela(t, tt.e1, tt.q1 + 0.2, 0.12, 0.3); mostrarPlaca(aprovado, k, 20, V(17, 10, 14)); aprovado.material.rotation = 0.14; }

      // ---------- os números ----------
      const k360 = janela(t, tt.altura, tt.a2, 0.25, 0.3);
      mostrarPlaca(p360, k360, 34, V(52, FUNDO * 0.3, 8));
      linhaAlt.visible = k360 > 0.01; linhaAlt.scale.set(1, Math.max(0.001, k360), 1); linhaAlt.position.y = FUNDO * 0.5 * k360 + 2 * (1 - k360);
      const k35 = janela(t, tt.b1 + 0.6, tt.b2, 0.25, 0.3);
      mostrarPlaca(p35, k35, 9, V(17.5, 7.5, 6));
      linha35.visible = k35 > 0.01; linha35.scale.set(Math.max(0.001, k35), 1, 1); linha35.position.set(0, 5, 5);
      mostrarPlaca(p620, janela(t, tt.graus, tt.jatos + 0.4, 0.2, 0.3), 10, V(-30, 13, 6));
      mostrarPlaca(p4x, janela(t, tt.quatro, tt.c4, 0.2, 0.3), 6, V(-16, 13.5, 8));
      mostrarPlaca(p12, janela(t, tt.doze, tt.e1 - 0.2, 0.2, 0.3), 11, V(28, -6, 8));

      // ---------- os turistas: no mirante pronto e em D2 (balançando) ----------
      const genteVis = pronto || t > tt.d2 - 0.3;
      gente.forEach(({ p, i }) => {
        p.g.visible = genteVis && !(pronto && t > tt.q1 - 0.2 && i > 2);
        const k = pronto ? 1 : ease(t, tt.d2 - 0.3, tt.d2 + 1.2);
        const xa = 6 + 4.6 * i, za = (i % 2 ? -1.7 : 1.6);
        const x = lerp(-14 - 3 * i, xa, k) + 1.2 * Math.sin(t * 0.7 + i);
        const w = noDeck(x, za); if (x < 0) w.y = 0;
        p.g.position.copy(w);
        p.g.rotation.y = PI / 2 + (k < 1 ? 0 : 0.8 * Math.sin(t * 0.5 + i));
        p.animar('Andar', t + i * 0.37);
      });

      // ---------- o mascote ----------
      zero();
      m.falar(abertura(t)); m.piscar(piscada(t));
      let ex = 'feliz', mv = false, mp = V(0, 0, 0), ry = 0.6, anda = 0;
      if (pronto && t < tt.a2) { mv = true; mp = noDeck(24, 0.4); ry = 0.3; ex = t > tt.altura ? 'surpreso' : 'feliz'; m.gCabeca.rotation.x = 0.35 * janela(t, tt.rio, tt.a2, 0.2, 0.2); }
      else if (t > tt.janela - 0.3 && t < tt.c2) {
        // C1: anda até a primeira placa; ela estoura e ele pula de volta para a terra
        mv = true;
        const kAnda = ease(t, tt.janela - 0.3, tt.estoura + 0.1);
        const kPula = entre(t, tt.estoura + 0.3, tt.estoura + 0.9);
        const x = lerp(-6, 2.6, kAnda) - 9 * CS(kPula);
        mp = noDeck(x, 0.4); mp.y += 4 * Math.sin(PI * kPula);
        anda = kAnda > 0 && kAnda < 1 ? 1 : 0; ry = PI / 2 * (1 - kPula) + 0.6 * kPula;
        ex = t > tt.estoura + 0.2 ? 'chocado' : 'feliz';
      } else if (t > tt.umaquebra - 0.2 && t < tt.d2 - 0.3) {
        // D1: sobe no laminado rachado e ele segura
        mv = true;
        const kSobe = ease(t, tt.umaquebra, tt.seguram);
        mp = V(lerp(-5, LP / 2, kSobe), 1.6 + 1.25 * clamp(kSobe * 1.3 - 0.3) + 1.6 * Math.sin(PI * kSobe) * 0.5, 0.4);
        ry = PI / 2 * (1 - ease(t, tt.seguram, tt.seguram + 0.4)) + 0.4; anda = kSobe > 0 && kSobe < 1 ? 1 : 0;
        ex = t > tt.seguram ? 'rindo' : 'surpreso';
      } else if (t > tt.d2 - 0.3 && t < tt.e1 - 0.6) {
        mv = true; mp = noDeck(3, -0.8); ry = 0.5; ex = t > tt.balancar ? 'chocado' : 'feliz';
        if (t > tt.contrario + 0.3) ex = 'feliz';
      } else if (t >= tt.e1 - 0.6) {
        mv = true; mp = noDeck(30, 0); ry = 0.15; ex = t > tt.baixo ? 'surpreso' : 'rindo';
        m.gCabeca.rotation.x = 0.55 * janela(t, tt.baixo, tt.comenta, 0.2, 0.3);
        const kAc = janela(t, tt.comenta, tt.fim + 2, 0.2, 0.3);
        m.bracoD.rotation.z = lerp(0, 2.5 + 0.3 * Math.sin(t * 9), kAc);
        if (t < tt.q1) m.bracoD.rotation.z = Math.max(m.bracoD.rotation.z, 2.2 * janela(t, tt.e1, tt.q1, 0.1, 0.2));
      }
      m.g.visible = mv;
      m.g.position.copy(mp); m.g.rotation.y = ry; andarMasc(t, anda);
      m.expressao(ex);

      // ---------- registros para a conferência ----------
      const ponta = noDeck(17, 0);
      if (viga.visible && (pronto ? (t < tt.a2 ? 1 - kSomeA : kVolta) : 1) > 0.4) registrar('mirante', ponta, 20, true);
      if (k360 > 0.3) registrar('altura', V(40, FUNDO * 0.45, 8), 8, true);
      if (t > tt.rio - 0.3 && t < tt.a2 + 0.3) registrar('rio', V(36, FUNDO, 0), 16, true);
      registrar('vale', V(36, FUNDO + 10, 0), 30, true);
      if (taina.g.visible) registrar('taina', V(taina.g.position.x, 1.6, TAI.z), 2.4, true);
      if (!pronto && viga.visible && t > tt.b1 - 0.3 && t < tt.rocha + 0.2) registrar('viga', corpoViga.localToWorld(V(5, 0.8, 0)), 18, true);
      registrar('penhasco', V(-10, -20, 4), 22, true);
      carimbos.forEach((c, i) => { if (c.visible && c.material.opacity > 0.5) registrar('carimbo', posCarimbo[i], 6, true); });
      if (aprovado.visible && aprovado.material.opacity > 0.5) registrar('carimbo', V(17, 10, 14), 8, true);
      if (ancoras[0].g.visible) registrar('ancora', V(-16, -PROF * 0.4, 3.2), 10, true);
      if (kRochaVidro > 0.3) registrar('rocha', V(-16, -10, 4), 14, true);
      const vidroAlvo = t < tt.c2 ? noDeck(LP / 2 + 5, 0) : (t < tt.c4 ? pTeste.position.clone().add(V(0, 0.2, 0)) : noDeck(LP / 2, 0));
      if ((t > tt.c1 - 0.1 && t < tt.rep2) || (pTeste.visible && vTeste.visible) || (t > tt.c4 - 0.2 && t < tt.caquinhos)) registrar('vidro', vidroAlvo, 4.5, true);
      if (t > tt.c3 - 0.1 && t < tt.c4 - 0.2) registrar('vidro', V(-16, 7.5, 6), 7, true);
      if (m.g.visible) registrar('mascote', m.g.position.clone().add(V(0, 1.6, 0)), 1.9, true);
      if (forno.visible && kForno > 0.4) registrar('forno', V(-30, 4.5, 0), 7, true);
      if (kJato > 0.3) registrar('ar', V(-16, 4.5, 0), 5, true);
      if (kCorte > 0.3) registrar('casca', V(-16, 7.5, 6), 7, true);
      if (t > tt.caquinhos - 0.2 && t < tt.d1) registrar('cacos', V(LP / 2, 1.5 - 2 * Math.pow(t - tt.caquinhos + 0.2, 2), 0), 4.5, true);
      if (lam.visible && kLam > 0.3) { registrar('camadas', V(LP / 2, 2.6 + (1 - junta) * 3, 0), 4.5, true); registrar('plastico', V(LP / 2, 2.6 + (1 - junta) * 3, 0), 4.5, true); }
      if (genteVis && !pronto) registrar('gente', noDeck(18, 0), 14, true);
      if (amp > 0.3) registrar('balanco', ponta, 18, true);
      if (amorts[0].g.visible && kAmort > 0.4) registrar('amortecedor', corpoViga.localToWorld(V(28, -4, 0)), 8, true);
    },
  };
}
