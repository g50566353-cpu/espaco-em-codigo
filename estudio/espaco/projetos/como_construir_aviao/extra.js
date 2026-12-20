// "Como é construído um avião": o avião do pacote Vila Coral (091-aviao.glb) montado peça por peça num palco
// só, o galpão de montagem. O mascote do canal conduz; o Léo (012) e a Taina (015), também do pacote, trabalham.
// O plano.json só tem a câmera, os sons e os nomes (eventos falsos) que a conferência cobra.
//
// O palco, em metros (o avião está na escala do arquivo: 32 m de comprimento, 35 m de asa a asa):
// o avião fica na origem, com o nariz para +x e as asas em z. O trilho do trem vem do horizonte pela esquerda (−x),
// passa embaixo do guindaste (em x = 0) e o avião sai pela direita, para o pátio e a pista (x > 150).
// A câmera olha do lado +z. O mascote fica no lado da cauda (x < 0), à frente (z > 0).
//
// Tudo é função de t (os quadros saem em qualquer ordem). A câmera é a do plano; nada aqui mexe nela.
// A maquete é ilustrativa: o elenco está fora de escala (as pessoas têm uns 4 m), e a montagem real é feita
// quase toda por pessoas, em muitas fábricas.
import { kit, criarChao, criarGalpao, criarGuindaste, criarTrem, criarCarrinho, criarArco, criarCalendario, criarCompressor } from '../como_aviao/hangar.js';
import { CURVAS } from '../../camera.js';
import { criarMascote } from '../mascote.js';
import { carregarVila } from '../vila_coral_3d/vila.js';
import { PALAVRAS } from './palavras_tempo.js';
import * as THREE_ from 'three';

// os modelos do pacote: carregados uma vez, antes de montar a cena
const [AV, LEO, TAINA] = await Promise.all([
  carregarVila(THREE_, '091-aviao', { escala: 1 }),
  carregarVila(THREE_, '012-leo-mecanico', { altura: 4.2 }),
  carregarVila(THREE_, '015-taina-engenheira', { altura: 4.2 }),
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
    a1: 'A1', pecas: 'A1.2', a2: 'A2', fabrica: 'A2.2',
    b1: 'B1', km1: 'B1.2', km: 'B1.3', b2: 'B2', fios: 'B2.2', defio: 'B2.3',
    c1: 'C1', levanta: 'C1.2', asas: 'C1.3', c2: 'C2', tanque: 'C2.2', comb: 'C2.3',
    d1: 'D1', rodas: 'D1.2', d2: 'D2', ar: 'D2.2', voasse: 'D2.3', dobro: 'D2.4', vaz: 'D2.5',
    d3: 'D3', nofim: 'D3.2', d4: 'D4', semanas: 'D4.2',
    e1: 'E1', tinta: 'E1.2', detinta: 'E1.3', e2: 'E2', voo: 'E2.2', teste: 'E2.3',
    q1: 'Q1', janela: 'Q1.2', corredor: 'Q1.3', comenta: 'Q1.4', fim: 'fim',
  })) tt[n] = T(v);

  // ---------- céu, luz e névoa: dia claro ----------
  scene.children.filter((o) => o.isPoints).forEach((o) => { o.visible = false; });
  scene.children.filter((o) => o.isAmbientLight).forEach((o) => { o.intensity = 0.45; });
  const CEU = new THREE.Color('#9FD6FF');
  scene.background = CEU.clone();
  scene.fog = new THREE.Fog(CEU.clone(), 160, 900);
  scene.add(new THREE.HemisphereLight(0xE4F4FF, 0x8C8170, 1.05));
  const sol = new THREE.DirectionalLight(0xFFF4E0, 1.6); sol.position.set(-60, 120, 90); scene.add(sol);
  const frente = new THREE.DirectionalLight(0xFFFFFF, 0.55); frente.position.set(10, 20, 120); scene.add(frente);
  // a cúpula do céu: azul em cima, claro no horizonte (não depende da cor de fundo)
  const texCeu = tela(8, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#3E8FE0'); gr.addColorStop(0.45, '#8FCBFF'); gr.addColorStop(0.5, '#D8F0FF'); gr.addColorStop(1, '#D8F0FF'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  const ceu = malha(new THREE.SphereGeometry(2600, 32, 24), new THREE.MeshBasicMaterial({ map: texCeu, side: THREE.BackSide, fog: false, depthWrite: false }), scene);
  ceu.renderOrder = -10;
  // o sol no céu (um disco brilhante longe, à direita)
  const texSol = radial([[0, 'rgba(255,255,255,1)'], [0.2, 'rgba(255,250,225,0.95)'], [0.5, 'rgba(255,235,170,0.25)'], [1, 'rgba(255,235,170,0)']], 128);
  const solDisco = new THREE.Sprite(new THREE.SpriteMaterial({ map: texSol, transparent: true, depthWrite: false, fog: false }));
  solDisco.scale.setScalar(140); solDisco.position.set(420, 260, -700); scene.add(solDisco);
  // nuvens: grupos de esferas brancas, longe
  const mNuvem = mat('#FFFFFF', { roughness: 1, emissive: new THREE.Color('#DDEEFF'), emissiveIntensity: 0.35 });
  for (let i = 0; i < 14; i++) {
    const n = grupo(scene, [-500 + 1200 * hash(i * 3.1), 120 + 90 * hash(i * 5.7), -420 - 300 * hash(i * 2.2)]);
    for (let k = 0; k < 6; k++) { const r = 14 + 14 * hash(i * 9 + k); malha(new THREE.SphereGeometry(r, 18, 12), mNuvem, n, [(k - 2.5) * 16 + 8 * hash(k + i), 6 * hash(k * 3 + i), 6 * hash(k * 5 + i)]).scale.y = 0.62; }
  }

  // ---------- a fábrica (as peças do vídeo "Como é feito um avião": chão, galpão, guindaste, trem, carrinhos) ----------
  const chao = criarChao(kt); scene.add(chao.g);
  // dia claro: a grama verde, o piso do galpão em concreto claro
  const texGramaClara = tela(256, 256, (g, w, h) => { g.fillStyle = '#7FB65E'; g.fillRect(0, 0, w, h); for (let i = 0; i < 5000; i++) { g.fillStyle = `rgba(${Math.random() < 0.5 ? '20,60,10' : '230,255,190'},${(Math.random() * 0.18).toFixed(3)})`; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); } });
  texGramaClara.wrapS = texGramaClara.wrapT = THREE.RepeatWrapping;
  const mGramaClara = mat('#FFFFFF', { map: texGramaClara, roughness: 0.95 });
  chao.g.traverse((o) => {
    if (!o.isMesh || !o.geometry.parameters) return;
    const { width, height } = o.geometry.parameters;
    if (Math.max(width, height) > 1000 && o.material.map && o.material.map.image && o.material.map.image.width === 256 && !o.material.map.wrapT === false) {
      const uv = o.geometry.attributes.uv; o.material = mGramaClara;
    } else if (width === 180 && height === 68) { o.material = o.material.clone(); o.material.color.setScalar(2.6); }
    else if (o.material.map) { o.material = o.material.clone(); o.material.color.setScalar(1.6); }
  });
  const galpao = criarGalpao(kt); scene.add(galpao.g);
  galpao.teto.visible = false;                                         // sem teto: o sol entra e a câmera passa por cima
  galpao.g.children.forEach((m) => { if (m.isMesh && m.position.z > 20 && m.position.y > 5 && m.position.y < 20) m.visible = false; });
  const gui = criarGuindaste(kt); scene.add(gui.g);
  const trem = criarTrem(kt); trem.g.position.y = 0.2; scene.add(trem.g);
  const carAsa = [1, -1].map((lado) => { const c = criarCarrinho(kt, 'asa'); c.g.rotation.y = PI / 2; scene.add(c.g); return { ...c, lado }; });
  const carMot = [1, -1].map((lado) => { const c = criarCarrinho(kt, 'motor'); c.g.rotation.y = PI / 2; scene.add(c.g); return { ...c, lado }; });
  const arco = criarArco(kt); scene.add(arco.g);
  arco.g.children.forEach((m) => { if (m.isMesh && m.position.z > 20) m.visible = false; });
  const cal = criarCalendario(kt); scene.add(cal.g);
  cal.g.position.set(-cal.centro[0], 0.02, 16 - cal.centro[2]);       // as catorze lâmpadas no chão, na frente do avião
  const compr = criarCompressor(kt); compr.g.position.set(14, 0, 16); compr.g.scale.setScalar(0.9); scene.add(compr.g);

  // ---------- o avião (091-aviao.glb): o nariz para +x ----------
  const av = grupo(scene);                         // anda e sobe (o trem, o guindaste, o voo)
  av.add(AV.g); AV.g.rotation.y = PI / 2;          // o nariz do arquivo aponta para +z: vira para +x
  const raizAv = AV.raiz.getObjectByName('Avião') || AV.raiz.children[0];
  // as peças de primeiro nível, com o lugar final de cada uma
  const pecas = raizAv.children.map((o) => ({ o, base: o.position.clone(), nome: o.name }));
  const tipo = (n) => {
    if (/^(Fuselagem|Cabine|Janela)/.test(n)) return 'corpo';
    if (/^(Asa|Winglet)/.test(n)) return 'asa';
    if (/^(Estabilizador|Leme)/.test(n)) return 'cauda';
    if (/^(Eixo|Trem)/.test(n)) return 'roda';
    return 'motor';                                // Turbina, Ventoinha, Entrada
  };
  pecas.forEach((p) => { p.tipo = tipo(p.nome); });
  const doTipo = (k) => pecas.filter((p) => p.tipo === k);
  // do arquivo (x, y, z) para o mundo (sem o deslocamento do grupo av)
  const mundo = (x, y, z) => V(z, y, -x);
  // as cores: o primer verde-claro até a pintura, que passa com o arco, da cauda para o nariz
  const U = { uFrente: { value: -1e4 }, uPrimer: { value: new THREE.Color('#A9C79A') } };
  const pintaveis = new Set(['white', 'cobalt', 'red', 'silver']);
  for (const m of AV.mats) {
    if (!pintaveis.has(m.name)) continue;
    m.onBeforeCompile = (sh) => {
      sh.uniforms.uFrente = U.uFrente; sh.uniforms.uPrimer = U.uPrimer;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vMundo;')
        .replace('#include <project_vertex>', '#include <project_vertex>\nvMundo = (modelMatrix * vec4(transformed, 1.0)).xyz;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vMundo;\nuniform float uFrente;\nuniform vec3 uPrimer;')
        .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb = mix(uPrimer, diffuseColor.rgb, step(vMundo.x, uFrente));');
    };
    m.customProgramCacheKey = () => 'pinta-' + m.name;
    m.needsUpdate = true;
  }
  // o corpo e as asas ficam transparentes (os canos, os fios e o tanque por dentro): materiais só deles
  const trocaMat = (lista) => {
    const ms = [];
    for (const p of lista) p.o.traverse((o) => {
      if (!o.isMesh) return;
      o.material = o.material.clone(); o.material.onBeforeCompile = o.material.onBeforeCompile; ms.push(o.material);
    });
    return ms;
  };
  const corpoMesh = pecas.filter((p) => p.nome === 'Fuselagem');
  const mCorpo = trocaMat(corpoMesh);
  const mAsa = trocaMat(doTipo('asa'));
  const vidro = (ms, k) => ms.forEach((m) => { m.transparent = k > 0.001; m.opacity = 1 - 0.72 * k; m.depthWrite = k < 0.5; });
  // os canos (azuis) e os fios (dourados) por dentro do corpo; ficam em av (andam com ele)
  const dentro = grupo(av);
  const mCano = mat('#3FB6FF', { roughness: 0.35, metalness: 0.4, emissive: new THREE.Color('#1F7FC0'), emissiveIntensity: 0.6 });
  const mFio = new THREE.MeshBasicMaterial({ color: new THREE.Color('#FFC83D') });
  const canos = [], fios = [];
  for (let i = 0; i < 5; i++) {
    const a = -0.9 + 0.45 * i, r = 2.6;
    const c = malha(new THREE.CylinderGeometry(0.16, 0.16, 1, 12), mCano, dentro); c.rotation.z = PI / 2;
    c.userData = { y: 5.16 + r * Math.sin(a + PI), z: r * Math.cos(a + PI) * 0.9, x0: -14, x1: 15 }; canos.push(c);
  }
  for (let i = 0; i < 9; i++) {
    const a = 0.25 + 0.3 * i, r = 3.2;
    const f = malha(new THREE.CylinderGeometry(0.05, 0.05, 1, 6), mFio, dentro); f.rotation.z = PI / 2;
    f.userData = { y: 5.16 + r * Math.sin(a), z: r * Math.cos(a) * 0.95, x0: 15.5, x1: -15 }; fios.push(f);
  }
  const brilhoFio = radial([[0, 'rgba(255,255,255,1)'], [0.3, 'rgba(255,220,120,0.6)'], [1, 'rgba(255,200,80,0)']]);
  const pontasFio = fios.map(() => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: brilhoFio, color: '#FFD36B', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); s.scale.setScalar(1.6); dentro.add(s); return s; });
  // o combustível: uma cópia dourada de cada asa, que enche da raiz para a ponta
  const mComb = new THREE.MeshStandardMaterial({ color: '#F2B90F', emissive: '#C98A00', emissiveIntensity: 0.7, roughness: 0.3, transparent: true, opacity: 0.85 });
  const combs = doTipo('asa').filter((p) => /^Asa/.test(p.nome)).map((p) => {
    const me = p.o.isMesh ? p.o : p.o.getObjectByProperty('isMesh', true);
    const c = new THREE.Mesh(me.geometry, mComb); c.scale.set(0.001, 0.82, 0.82); me.add(c);
    return { c, lado: Math.sign(p.base.x) };      // lado −1: a raiz fica no +x local (do lado do corpo)
  });
  // o balão do teste do ar
  const mBalao = new THREE.MeshStandardMaterial({ color: '#7FD3FF', emissive: '#2E9BE0', emissiveIntensity: 0.5, transparent: true, opacity: 0.0, depthWrite: false, roughness: 0.2, side: THREE.DoubleSide });
  const balao = malha(new THREE.SphereGeometry(1, 48, 32), mBalao, av, [0, 5.2, 0]);
  // os vazamentos que o teste procura: três sopros pequenos
  const texPonto = radial([[0, 'rgba(255,255,255,1)'], [0.35, 'rgba(255,255,255,0.55)'], [1, 'rgba(255,255,255,0)']]);
  const sopros = [V(-6, 8.2, 2.6), V(4, 7.9, 3.0), V(11, 6.6, 2.8)].map((p) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: texPonto, color: '#E9F7FF', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); s.position.copy(p); av.add(s); s.userData.p = p.clone(); return s; });
  // as peças voando (A1): uma nuvem de rebites prateados em volta
  const NR = 700, posR = new Float32Array(NR * 3), dirR = [];
  for (let i = 0; i < NR; i++) { const u = hash(i * 1.3) * 2 - 1, a = hash(i * 7.1) * 2 * PI, r = Math.sqrt(1 - u * u); dirR.push(V(r * Math.cos(a) * 18, 5 + u * 7, r * Math.sin(a) * 20).multiplyScalar(0.6 + 0.6 * hash(i * 3.3))); }
  const geoR = new THREE.BufferGeometry(); geoR.setAttribute('position', new THREE.BufferAttribute(posR, 3));
  const mRebite = new THREE.PointsMaterial({ size: 0.7, map: texPonto, color: '#E6EEF8', transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 });
  const rebites = new THREE.Points(geoR, mRebite); rebites.frustumCulled = false; av.add(rebites);

  // ---------- o medidor do teste (a Taina confere): um mostrador com a agulha ----------
  const medidor = grupo(scene, [17.5, 0, 14]);
  caixa(-0.12, 0.12, 0, 3.4, -0.12, 0.12, mat('#2A3038', { roughness: 0.5, metalness: 0.5 }), medidor);
  const texMostrador = tela(256, 256, (g, w, h) => {
    g.fillStyle = '#F4F6F8'; g.beginPath(); g.arc(128, 128, 122, 0, 2 * PI); g.fill();
    g.lineWidth = 10; g.strokeStyle = '#2A3038'; g.stroke();
    // a faixa da altura de sempre (dourada) e a do dobro (vermelha)
    const arco = (a0, a1, cor) => { g.strokeStyle = cor; g.lineWidth = 18; g.beginPath(); g.arc(128, 128, 96, a0, a1); g.stroke(); };
    arco(PI * 0.75, PI * 1.25, '#9AA4AF'); arco(PI * 1.25, PI * 1.6, '#F2B90F'); arco(PI * 1.85, PI * 2.25, '#E5484D');
    g.strokeStyle = '#2A3038'; g.lineWidth = 3; for (let i = 0; i <= 12; i++) { const a = PI * 0.75 + (PI * 1.5 * i) / 12; g.beginPath(); g.moveTo(128 + 78 * Math.cos(a), 128 + 78 * Math.sin(a)); g.lineTo(128 + 104 * Math.cos(a), 128 + 104 * Math.sin(a)); g.stroke(); }
  });
  const mostrador = malha(new THREE.CircleGeometry(1.0, 48), new THREE.MeshBasicMaterial({ map: texMostrador }), medidor, [0, 3.6, 0.14]);
  malha(new THREE.TorusGeometry(1.0, 0.09, 10, 48), mat('#2A3038', { metalness: 0.6, roughness: 0.4 }), medidor, [0, 3.6, 0.14]);
  const agulha = grupo(medidor, [0, 3.6, 0.2]);
  caixa(-0.05, 0.05, 0, 0.82, -0.02, 0.02, basico('#E5484D'), agulha);
  medidor.rotation.y = -0.35;

  // ---------- o pessoal: o mascote, o Léo e a Taina ----------
  const S = 2.4;                                   // o mascote tem 2,2 de altura: aqui fica com uns 4,2 m, como os outros
  const m = criarMascote(THREE, kt, { chave: false });
  m.g.scale.setScalar(S); scene.add(m.g);
  const MASC = V(-24, 0, 64);
  m.g.position.copy(MASC);
  const leo = LEO; scene.add(leo.g);
  const taina = TAINA; scene.add(taina.g);
  const abertura = (t) => {
    for (const [a, b] of PALAVRAS) {
      if (t < a) return 0;
      if (t <= b) { const u = (t - a) / Math.max(0.06, b - a); return Math.sin(PI * Math.min(1, u)) * (0.65 + 0.35 * Math.abs(Math.sin(t * 21))); }
    }
    return 0;
  };
  const piscada = (t) => {
    const per = 3.1, f = (t + 0.7) % per;
    const k1 = f < 0.13 ? Math.sin(PI * f / 0.13) : 0;
    const g = (t + 2.3) % 7.3; const k2 = g > 0.2 && g < 0.33 ? Math.sin(PI * (g - 0.2) / 0.13) : 0;
    return Math.max(k1, k2);
  };
  const zero = () => {
    for (const p of [m.pernaE, m.pernaD, m.bracoE, m.bracoD, m.gCabeca]) p.rotation.set(0, 0, 0);
    m.g.rotation.set(0, 0, 0); m.boca.scale.set(1, 1, 1); m.boca.rotation.z = PI;
  };

  // ---------- Q1: janela ou corredor ----------
  const Q = grupo(scene, [MASC.x, 0, MASC.z]); Q.scale.setScalar(1.25);
  const texJanela = tela(256, 384, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#5BB8F5'); gr.addColorStop(0.65, '#BEE6FF'); gr.addColorStop(1, '#FFFFFF');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(255,255,255,0.95)'; for (const [x, y, r] of [[70, 250, 38], [110, 240, 46], [160, 255, 36], [190, 262, 28]]) { g.beginPath(); g.arc(x, y, r, 0, 2 * PI); g.fill(); }
    const s = g.createRadialGradient(190, 90, 0, 190, 90, 60); s.addColorStop(0, 'rgba(255,250,220,1)'); s.addColorStop(1, 'rgba(255,250,220,0)'); g.fillStyle = s; g.fillRect(0, 0, w, h);
  });
  const formaJanela = (w, h, r) => { const s = new THREE.Shape(); s.moveTo(-w / 2 + r, -h / 2); s.lineTo(w / 2 - r, -h / 2); s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r); s.lineTo(w / 2, h / 2 - r); s.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2); s.lineTo(-w / 2 + r, h / 2); s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r); s.lineTo(-w / 2, -h / 2 + r); s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2); return s; };
  const jan = grupo(Q, [-4.4, 4.0, 0.4]);
  malha(new THREE.ShapeGeometry(formaJanela(3.4, 4.6, 1.5), 16), mat('#EEF2F6', { roughness: 0.5 }), jan, [0, 0, -0.02]);
  const vJan = malha(new THREE.ShapeGeometry(formaJanela(2.6, 3.8, 1.15), 16), new THREE.MeshBasicMaterial({ map: texJanela }), jan, [0, 0, 0.02]);
  { const uv = vJan.geometry.attributes.uv, p = vJan.geometry.attributes.position; for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / 2.6 + 0.5, p.getY(i) / 3.8 + 0.5); }
  const cor = grupo(Q, [4.6, 0.02, 0.6]);
  const texCorredor = tela(128, 512, (g, w, h) => {
    g.fillStyle = '#3A4A6B'; g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 8) { g.fillStyle = `rgba(255,255,255,${(0.03 + 0.03 * Math.random()).toFixed(3)})`; g.fillRect(0, y, w, 3); }
    g.fillStyle = '#FFE08A'; for (let y = 10; y < h; y += 46) { g.fillRect(4, y, 10, 20); g.fillRect(w - 14, y, 10, 20); }
  });
  const piso = malha(new THREE.PlaneGeometry(2.4, 9), new THREE.MeshBasicMaterial({ map: texCorredor }), cor, [0, 0, -3.5]); piso.rotation.x = -PI / 2;
  const mBanco = mat('#2F5DA8', { roughness: 0.6 });
  for (const lado of [-1, 1]) for (let i = 0; i < 4; i++) {
    const b = grupo(cor, [lado * 2.0, 0, -0.5 - i * 2.2]);
    caixa(-0.75, 0.75, 0.6, 1.0, -0.65, 0.65, mBanco, b); caixa(-0.75, 0.75, 1.0, 2.5, -0.75, -0.5, mBanco, b);
  }

  // ---------- o que se mexe ----------
  const desloca = (lista, f) => lista.forEach((p) => { const d = f(p); p.o.position.copy(p.base).add(d); });
  const xTrem = (t) => {
    // chega do horizonte (B1) e vai embora quando o guindaste levanta o corpo (C1)
    const u = entre(t, tt.b1 - 0.5, tt.b2 - 0.1), chega = -230 * Math.pow(1 - u, 3);
    return chega - 420 * Math.pow(entre(t, tt.levanta, tt.asas + 1.2), 2);
  };
  const hAv = (t) => {
    // a altura do avião (do chão): em cima do trem, levantado pelo guindaste, e de volta ao chão com as rodas
    let h = 0.95;
    h = lerp(h, 6.0, ease(t, tt.levanta - 0.1, tt.levanta + 1.0));
    h = lerp(h, 0, ease(t, tt.rodas + 0.6, tt.d2 + 0.1));
    return h;
  };

  return {
    desenhar(t) {
      const kExp = ease(t, tt.pecas - 0.1, tt.pecas + 0.9);
      const kSome = ease(t, tt.fabrica - 0.2, tt.b1 - 0.2);
      const montado = t < tt.b1 - 0.25;              // o avião pronto do começo (A), antes de virar peças pelo mundo
      // ---------- as peças ----------
      const kAsa = ease(t, tt.asas - 0.1, tt.asas + 1.1);
      const kCauda = ease(t, tt.d1 - 0.1, tt.d1 + 0.9);
      const kRoda = ease(t, tt.rodas - 0.2, tt.rodas + 0.6);
      const kMotor = ease(t, tt.d3 - 0.4, tt.nofim + 0.1);
      const C0 = V(0, 5.2, 0);
      pecas.forEach((p) => {
        let vis = true, d = V(0, 0, 0);
        if (montado) {
          // A1: o avião se abre em peças; A2: elas vão embora, cada uma para um lado do mundo
          const dir = p.base.clone().sub(C0);
          if (dir.lengthSq() < 0.01) dir.set(0, 1, 0);
          d.copy(dir).multiplyScalar(0.9 * kExp).add(V(0, 3 * kExp, 0));
          const fuga = dir.clone().normalize(); fuga.z = -Math.abs(fuga.z) - 0.6; fuga.y = Math.abs(fuga.y) + 0.4; fuga.normalize();   // para longe da câmera e para cima
          d.add(fuga.multiplyScalar(320 * kSome * kSome));
          vis = kSome < 0.98;
        } else if (p.tipo === 'corpo') { vis = true; }
        else if (p.tipo === 'asa') { vis = kAsa > 0.001; d.set(Math.sign(p.base.x) * 34 * (1 - kAsa), 0, 0); }
        else if (p.tipo === 'cauda') { vis = kCauda > 0.001; d.set(0, 22 * (1 - kCauda), -14 * (1 - kCauda)); }
        else if (p.tipo === 'roda') { vis = kRoda > 0.001; d.set(0, -1.2 * (1 - kRoda), 0); p.o.scale.setScalar(Math.max(0.001, pop(kRoda))); }
        else if (p.tipo === 'motor') { vis = kMotor > 0.001; d.set(Math.sign(p.base.x) * 18 * (1 - kMotor), -1.5 * (1 - kMotor), 0); }
        p.o.visible = vis; p.o.position.copy(p.base).add(d);
        if (p.tipo !== 'roda') p.o.scale.setScalar(1);
        if (montado && p.tipo === 'roda') p.o.scale.setScalar(1);
      });
      // as ventoinhas giram depois de presas
      pecas.filter((p) => /^Ventoinha/.test(p.nome)).forEach((p) => { p.o.rotation.y = t > tt.nofim ? (t - tt.nofim) * 9 : 0; });
      // os rebites: brilham em volta das peças abertas (A1) e vão embora com elas
      mRebite.opacity = 0.9 * kExp * (1 - kSome);
      rebites.visible = mRebite.opacity > 0.01;
      for (let i = 0; i < NR; i++) { const d = dirR[i], k = kExp * (1 + 6 * kSome * kSome); posR[i * 3] = d.x * k * 0.9; posR[i * 3 + 1] = 5.2 + (d.y - 5) * k + 1.5 * Math.sin(t * 2 + i); posR[i * 3 + 2] = d.z * k * 0.9; }
      geoR.attributes.position.needsUpdate = true;

      // ---------- o avião: onde está ----------
      let x = 0, y = 0, inc = 0;
      if (!montado) {
        x = t < tt.c1 ? xTrem(t) : 0;
        if (t >= tt.c1 && t < tt.levanta) x = 0;
        y = hAv(t);
      }
      // E2: o voo de teste: corre para a direita, levanta o nariz e sobe
      const kRola = entre(t, tt.voo - 0.25, tt.q1 + 0.5);
      if (kRola > 0) {
        x = 560 * Math.pow(kRola, 1.8);
        const kSobe = entre(x, 150, 560);
        y = 95 * Math.pow(kSobe, 1.5); inc = 0.22 * CS(entre(x, 120, 260));
      }
      av.position.set(x, y, 0); av.rotation.z = inc;
      // E2.2 e E2.3: a câmera acompanha o avião que decola (o plano tem borrao false), um pouco atrás e ao lado
      if (t >= tt.voo - 0.05 && t < tt.q1) {
        camera.position.set(x - 30, y + 3, 98);
        camera.lookAt(x + 3, y + 2.5, 0);
        camera.updateMatrixWorld();
      }

      // ---------- o trem ----------
      trem.g.visible = t > tt.b1 - 0.5 && t < tt.d1;
      trem.g.position.x = xTrem(t);

      // ---------- os canos e os fios (B2), com o corpo transparente ----------
      const kVidro = janela(t, tt.b2 - 0.1, tt.c1 + 0.2, 0.35, 0.5);
      vidro(mCorpo, kVidro);
      const kCano = ease(t, tt.b2 - 0.25, tt.fios - 0.3), kFio = ease(t, tt.fios, tt.defio + 0.4);
      dentro.visible = kVidro > 0.01;
      canos.forEach((c, i) => { const u = c.userData, k = clamp(kCano * 1.4 - i * 0.08); const L = Math.max(0.01, (u.x1 - u.x0) * k); c.scale.y = L; c.position.set(u.x0 + L / 2, u.y, u.z); c.visible = k > 0.01; });
      fios.forEach((f, i) => { const u = f.userData, k = clamp(kFio * 1.3 - i * 0.04); const L = Math.max(0.01, (u.x0 - u.x1) * k); f.scale.y = L; f.position.set(u.x0 - L / 2, u.y, u.z); f.visible = k > 0.01; pontasFio[i].position.set(u.x0 - L, u.y, u.z); pontasFio[i].visible = k > 0.01 && k < 0.99; });

      // ---------- o guindaste (C1 a D2) ----------
      const kGui = janela(t, tt.c1 - 0.3, tt.c2 - 0.3, 0.6, 0.6);
      gui.g.visible = kGui > 0.01 && !montado;
      const topo = 8.96 + y;
      const yPega = topo + 4.9;
      let yG = lerp(19, yPega, ease(t, tt.c1 - 0.3, tt.levanta - 0.15));
      const kSolta = ease(t, tt.asas + 0.9, tt.c2 - 0.3);           // as asas no carrinho: o guindaste solta e sobe
      yG = lerp(yG, 21, kSolta);
      gui.ajustar(0, yG, 3 * (1 - kSolta) + 0.01);
      gui.g.position.z = 0;
      gui.g.position.y = 0;

      // ---------- os carrinhos das asas e dos motores ----------
      carAsa.forEach((c) => {
        const vis = t > tt.asas - 0.3 && t < tt.d2 + 0.6 && !montado;
        c.g.visible = vis;
        c.g.position.set(-1, 0, c.lado * (9.5 + 34 * (1 - kAsa)));
        c.ajustar(Math.max(1.2, 3.85 + y));
      });
      carMot.forEach((c) => {
        const vis = t > tt.d3 - 0.3 && t < tt.d4 + 0.5;
        c.g.visible = vis;
        c.g.position.set(1.56, 0, c.lado * (8 + 18 * (1 - kMotor)));
        c.ajustar(0.42);
      });

      // ---------- o combustível nas asas (C2) ----------
      const kTanque = janela(t, tt.c2 - 0.1, tt.d1 - 0.1, 0.35, 0.4);
      vidro(mAsa, kTanque);
      const kEnche = ease(t, tt.tanque - 0.5, tt.comb + 0.6);
      combs.forEach(({ c, lado }) => {
        const k = Math.max(0.001, kEnche);
        c.visible = kTanque > 0.01 && kEnche > 0.01;
        c.scale.set(k * 0.94, 0.7, 0.8);
        c.position.set(-lado * 8.34 * (1 - k * 0.94), 0, 0);
      });

      // ---------- o teste do ar (D2) ----------
      const kAr = janela(t, tt.ar - 0.1, tt.d3, 0.4, 0.4);
      const kInf = ease(t, tt.ar - 0.1, tt.dobro + 0.3);
      mBalao.opacity = 0.2 * kAr; balao.visible = kAr > 0.01;
      const pulso = 1 + 0.03 * Math.sin(t * 7) * kInf;
      balao.scale.set(lerp(15, 19, kInf) * pulso, lerp(4.4, 6.2, kInf) * pulso, lerp(4.4, 6.2, kInf) * pulso);
      const ang = lerp(PI * 0.75, PI * 2.12, kInf);                       // a agulha: da altura de sempre até o dobro
      agulha.rotation.z = -(ang - PI * 0.5);
      const kMed = janela(t, tt.d2 - 0.2, tt.d3 + 0.2, 0.4, 0.4);
      medidor.visible = kMed > 0.01; medidor.scale.setScalar(Math.max(0.001, pop(kMed)));
      compr.g.visible = kMed > 0.01;
      const kVaz = janela(t, tt.vaz - 0.1, tt.d3, 0.15, 0.3);
      sopros.forEach((s, i) => { const u = ((t * 1.6 + i * 0.37) % 1); s.visible = kVaz > 0.01; s.material.opacity = kVaz * (1 - u); s.scale.setScalar(0.6 + 2.2 * u); s.position.copy(s.userData.p).add(V(0, 1.2 * u, 0.8 * u)); });

      // ---------- as duas semanas (D4): catorze lâmpadas, uma por dia, acendem em sequência ----------
      const kCal = janela(t, tt.d4 - 0.2, tt.e1 + 0.3, 0.3, 0.4);
      cal.g.visible = kCal > 0.01;
      cal.g.scale.set(1, Math.max(0.001, kCal), 1);
      cal.lampadas.forEach((l, i) => { l.m.color.set('#857A5E'); const k = ease(t, lerp(tt.d4, tt.semanas + 0.5, i / 13), lerp(tt.d4, tt.semanas + 0.5, i / 13) + 0.12); l.m.emissiveIntensity = (i < 13 ? 2.2 : 0.6) * k * kCal; });

      // ---------- a pintura (E1): o arco passa da cauda para o nariz e deixa a cor ----------
      const kArco = ease(t, tt.e1 - 0.2, tt.detinta + 0.4);
      arco.g.visible = t > tt.e1 - 0.4 && t < tt.e2 + 0.2;
      arco.g.position.x = lerp(-26, 26, kArco);
      arco.mFaixa.opacity = 0.5 * janela(t, tt.e1, tt.detinta + 0.2, 0.2, 0.3);
      U.uFrente.value = t < tt.e1 - 0.2 ? (montado ? 1e4 : -1e4) : (t > tt.detinta + 0.5 ? 1e4 : arco.g.position.x);
      arco.bicos.forEach((b, i) => { b.material.color.setHSL(0.6, 0.6, 0.6 + 0.4 * Math.abs(Math.sin(t * 12 + i))); });

      // ---------- o pessoal ----------
      zero();
      const exJ = (a, b) => t >= tt[a] - 0.15 && t < tt[b] - 0.15;
      let ex = 'feliz';
      if (exJ('pecas', 'a2')) ex = 'surpreso';
      else if (exJ('km', 'b2')) ex = 'surpreso';
      else if (exJ('c2', 'tanque')) ex = 'neutro';
      else if (exJ('tanque', 'd1')) ex = 'surpreso';
      else if (exJ('d2', 'ar')) ex = 'neutro';
      else if (exJ('dobro', 'd3')) ex = 'chocado';
      else if (exJ('voo', 'q1')) ex = 'rindo';
      else if (t >= tt.q1 - 0.15) ex = 'feliz';
      m.expressao(ex);
      m.falar(abertura(t)); m.piscar(piscada(t));
      // o mascote olha para o avião (à direita dele, +x) e, em Q1, para a câmera
      const kFrente = ease(t, tt.q1 - 0.4, tt.q1 + 0.2);
      m.g.rotation.y = lerp(0.9, 0, kFrente);
      m.g.position.copy(MASC).add(V(0, 0.05 * Math.abs(Math.sin(t * 2.2)) * (1 - kFrente), 0));
      m.gCabeca.rotation.x = -0.18 * (1 - kFrente);
      // aponta para o que a fala nomeia
      const aponta = Math.max(janela(t, tt.pecas, tt.a2, 0.25, 0.3), janela(t, tt.km, tt.b2, 0.25, 0.3), janela(t, tt.asas, tt.c2 + 0.4, 0.25, 0.3), janela(t, tt.voo, tt.q1 - 0.3, 0.25, 0.3));
      m.bracoD.rotation.z = 1.25 * aponta; m.bracoD.rotation.x = -0.9 * aponta;
      // Q1: aponta a janela (do lado esquerdo da tela) e depois o corredor
      const kJ = janela(t, tt.janela - 0.1, tt.corredor - 0.05, 0.2, 0.2), kC = janela(t, tt.corredor - 0.05, tt.comenta, 0.2, 0.25);
      if (t > tt.q1 - 0.3) {
        m.bracoE.rotation.z = -1.5 * kJ; m.bracoD.rotation.z = 1.5 * kC + 0.2 * Math.sin(t * 2) * (1 - kJ - kC);
        m.gCabeca.rotation.y = -0.45 * kJ + 0.45 * kC;
        const kAc = janela(t, tt.comenta, tt.fim + 2, 0.2, 0.3);
        if (kAc > 0.01) { m.bracoD.rotation.z = lerp(m.bracoD.rotation.z, 2.5 + 0.3 * Math.sin(t * 9), kAc); }
      }
      // o Léo: chega andando com os motores (D3) e fica perto do avião até o voo
      const kLeo = janela(t, tt.d3 - 0.6, tt.voo + 0.5, 0.5, 0.5);
      leo.g.visible = kLeo > 0.01;
      // chega com os motores, encaixa e depois sai para o lado do nariz (não tapa o avião)
      const kSai = ease(t, tt.nofim + 0.4, tt.d4 + 1.2);
      const xl = lerp(lerp(-2, 8.5, ease(t, tt.d3 - 0.6, tt.nofim)), 25, kSai), zl = lerp(15.5, 9, kSai);
      leo.g.position.set(xl, 0, zl);
      leo.g.rotation.y = t < tt.nofim ? PI / 2 : (kSai > 0.01 && kSai < 0.99 ? 1.9 : lerp(PI / 2, -0.4, ease(t, tt.d4 + 1.0, tt.d4 + 1.5)));
      if (t < tt.nofim || (kSai > 0.01 && kSai < 0.99)) leo.animar('Andar', t); else if (t > tt.voo - 0.2) leo.animar('Acenar', t - tt.voo); else leo.animar('Andar', 0);
      // a Taina: confere o medidor (D2) e acena na decolagem
      const kTa = janela(t, tt.d2 - 0.5, tt.voo + 0.5, 0.5, 0.5);
      taina.g.visible = kTa > 0.01;
      taina.g.position.set(20.3, 0, 13.4); taina.g.rotation.y = t < tt.voo - 0.3 ? -0.9 : lerp(-0.9, -0.3, ease(t, tt.voo - 0.3, tt.voo + 0.2));
      if (t > tt.voo - 0.2) taina.animar('Acenar', t - tt.voo); else taina.animar('Andar', 0);

      // ---------- Q1: a janela e o corredor ----------
      const kJan = ease(t, tt.janela - 0.25, tt.janela + 0.25), kCor = ease(t, tt.corredor - 0.25, tt.corredor + 0.25);
      jan.visible = kJan > 0.01; jan.scale.setScalar(Math.max(0.001, pop(kJan)));
      cor.visible = kCor > 0.01; cor.scale.setScalar(Math.max(0.001, pop(kCor)));

      // ---------- registros para a conferência ----------
      const P = av.position;
      const Cav = V(P.x, P.y + 5.2, 0);
      registrar('mascote', V(MASC.x, 2.7, MASC.z), 2.6, true);
      if (montado && kSome < 0.6) registrar('aviao', V(0, 5.2, 0), 14, true);
      if (!montado && t < tt.q1) registrar('aviao', Cav, 14, true);
      if (montado && kExp > 0.3 && kSome < 0.5) registrar('pecas', V(0, 7, 0), 16, true);
      if (t > tt.a2 - 0.1 && t < tt.b2) registrar('galpao', V(10, 10, -32), 12, true);
      if (!montado && t < tt.c2) registrar('corpo', Cav, 14, true);
      if (trem.g.visible && Math.abs(xTrem(t)) < 400) registrar('trem', V(xTrem(t) - 17, 3, 0), 18, true);
      if (kCano > 0.2 && dentro.visible) registrar('canos', Cav, 6, true);
      if (kFio > 0.2 && dentro.visible) registrar('fios', Cav, 6, true);
      if (gui.g.visible) registrar('guindaste', V(0, yG + 2, 0), 5, true);
      if (kAsa > 0.2 && t < tt.voo) registrar('asas', mundo(0, 4.3, -1).add(V(P.x, P.y, 12)), 10, true);
      if (kEnche > 0.2 && kTanque > 0.3) registrar('tanque', mundo(0, 4.3, -1).add(V(P.x, P.y, 9)), 7, true);
      if (kCauda > 0.3 && !montado) registrar('cauda', mundo(0, 9, -13).add(P), 6, true);
      if (kRoda > 0.3 && !montado) registrar('rodas', mundo(0, 1, 2).add(P), 6, true);
      if (kAr > 0.3) registrar('ar', Cav, 15, true);
      if (kMotor > 0.05 && !montado && t < tt.voo) { const mo = pecas.find((p) => p.nome === 'Turbina'); registrar('motores', mo.o.getWorldPosition(V(0, 0, 0)), 3, true); }
      if (kCal > 0.3) registrar('semanas', V(0, 0.4, 18), 14, true);
      if (arco.g.visible && t < tt.e2) registrar('pintura', V(arco.g.position.x, 8, 0), 12, true);
      if (arco.g.visible && t > tt.tinta - 0.3 && t < tt.e2) registrar('tinta', V(arco.g.position.x, 8, 0), 10, true);
      if (kRola > 0.02) registrar('voo', Cav, 14, true);
      if (jan.visible) registrar('janela', V(MASC.x - 5.5, 5, MASC.z + 0.5), 2.8, true);
    },
  };
}
