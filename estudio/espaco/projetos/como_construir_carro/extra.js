// "Como é construído um carro": o carro popular do pacote Vila Coral (080) montado peça por peça numa linha de
// fábrica clara. O mascote do canal acompanha; o Léo (012) e a Eva (013), também do pacote, montam os bancos.
// O plano.json só tem a câmera, os sons e os nomes (eventos falsos) que a conferência cobra.
//
// O palco, em metros (ver fabrica.js): a linha corre em x, da esquerda para a direita, e a câmera olha do lado +z.
// O carro anda na esteira (z = 0) e o mascote no corredor verde (z entre 2 e 5,4).
// O modelo 080 tem a carroceria e a cabine maciças; aqui elas dão lugar a uma carroceria oca, feita em código nas
// mesmas medidas, porque as portas saem, os bancos entram e o motor encaixa. O resto do carro é do modelo.
// Tudo é função de t (os quadros saem em qualquer ordem). A maquete é ilustrativa e não está em escala.
import { kit, criarRolo, criarRobo, criarTanque, criarTrilho, criarGancho, criarCabine, criarElevador, criarChuveiro, criarPortal } from '../como_carro/fabrica.js';
import { X, bloco, criarCenario, criarPrensaClara, criarFornoClaro, criarMotor, criarBanco } from './fabrica.js';
import { CURVAS } from '../../camera.js';
import { criarMascote } from '../mascote.js';
import { carregarVila } from '../vila_coral_3d/vila.js';
import { PALAVRAS } from './palavras_tempo.js';
import * as THREE_ from 'three';

const E = 0.29;                                                  // do modelo para metros: o carro fica com 4,2 m
const [CAR, OUTRO, LEO, EVA, SOMBRINHA, PALMEIRA] = await Promise.all([
  carregarVila(THREE_, '080-carro-popular', { escala: 1 }),
  carregarVila(THREE_, '080-carro-popular', { escala: E }),
  carregarVila(THREE_, '012-leo-mecanico', { altura: 1.75 }),
  carregarVila(THREE_, '013-eva-mecanica', { altura: 1.75 }),
  carregarVila(THREE_, '175-guarda-sol', { altura: 2.9 }),
  carregarVila(THREE_, '062-palmeira', { altura: 8 }),
]);

export function montar({ THREE, scene, camera, tempo, registrar }) {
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
  const { mat, basico, malha, caixa, cil, tela, radial, grupo } = kt;

  // ---------- os tempos, presos à fala ----------
  const tt = {};
  for (const [n, v] of Object.entries({
    carro: 'A1.2', a2: 'A2', fab: 'A2.2',
    b1: 'B1', esm: 'B1.2', mil: 'B1.3', ton: 'B1.4', b2: 'B2', milc: 'B2.2', b3: 'B3', tres: 'B3.2', teto: 'B3.3', porta: 'B3.4', capo: 'B3.5',
    c1: 'C1', junta: 'C1.2', quatro: 'C1.3', pont: 'C1.4', c2: 'C2', enf: 'C2.2',
    c3: 'C3', pisc: 'C3.2', choque: 'C3.3', gruda: 'C3.4', d1: 'D1', forno: 'D1.2', graus: 'D1.3',
    d2: 'D2', arr: 'D2.2', portas: 'D2.3', d3: 'D3', bancos: 'D3.2',
    e1: 'E1', baixo: 'E1.2', chama: 'E1.3', cas: 'E1.4', e2: 'E2', voltam: 'E2.2', chuva: 'E2.3', agua: 'E2.4',
    f1: 'F1', gira: 'F1.2', liga: 'F1.3', prim: 'F1.4', f2: 'F2', outro: 'F2.2', um: 'F2.3',
    q1: 'Q1', vol: 'Q1.2', car: 'Q1.3', com: 'Q1.4', fim: 'fim',
  })) tt[n] = T(v);
  // os cortes: cada estação começa um pouquinho antes da primeira palavra dela (o plano usa os mesmos pontos)
  const C = (n) => tt[n] - 0.001;

  // ---------- céu e luz: dia claro ----------
  scene.children.filter((o) => o.isPoints).forEach((o) => { o.visible = false; });
  scene.children.filter((o) => o.isAmbientLight).forEach((o) => { o.intensity = 0.2; });
  scene.background = new THREE.Color('#A9DCFF');
  scene.fog = new THREE.Fog(new THREE.Color('#CDE9FF'), 90, 700);
  scene.add(new THREE.HemisphereLight(0xEAF5FF, 0xB5A892, 0.8));
  const sol = new THREE.DirectionalLight(0xFFF3DC, 1.15); sol.position.set(-40, 90, 70); scene.add(sol);
  const contra = new THREE.DirectionalLight(0xBFDFFF, 0.3); contra.position.set(60, 60, -40); scene.add(contra);
  const amb = tela(512, 256, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#DDEBF7'); gr.addColorStop(0.5, '#9DB2C6'); gr.addColorStop(1, '#6E7B88'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = '#FFFFFF'; for (let i = 0; i < 8; i++) g.fillRect(i * 64 + 8, 34, 44, 10);
  });
  amb.mapping = THREE.EquirectangularReflectionMapping; scene.environment = amb;
  const texCeu = tela(8, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#2F86E0'); gr.addColorStop(0.42, '#7CC2FA'); gr.addColorStop(0.5, '#D8F0FF'); gr.addColorStop(1, '#D8F0FF'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  const ceu = malha(new THREE.SphereGeometry(1500, 32, 24), new THREE.MeshBasicMaterial({ map: texCeu, side: THREE.BackSide, fog: false, depthWrite: false }), scene);
  ceu.renderOrder = -10;
  const mNuvem = mat('#FFFFFF', { roughness: 1, emissive: new THREE.Color('#DDEEFF'), emissiveIntensity: 0.35, fog: false });
  for (let i = 0; i < 16; i++) {
    const n = grupo(scene, [-160 + 420 * hash(i * 3.1), 44 + 46 * hash(i * 5.7), -170 - 90 * hash(i * 2.2)]);
    for (let j = 0; j < 6; j++) { const r = 5 + 5 * hash(i * 9 + j); malha(new THREE.SphereGeometry(r, 16, 12), mNuvem, n, [(j - 2.5) * 6 + 3 * hash(j + i), 2 * hash(j * 3 + i), 2 * hash(j * 5 + i)]).scale.y = 0.62; }
  }
  const luzForno = new THREE.PointLight(0xFF7A22, 0, 9, 1.6); luzForno.position.set(X.FORNO, 1.6, 1.6); scene.add(luzForno);
  const luzArco = new THREE.PointLight(0xBFF2FF, 0, 9, 1.6); scene.add(luzArco);

  // ---------- texturas de brilho ----------
  const texPonto = radial([[0, 'rgba(255,255,255,1)'], [0.35, 'rgba(255,255,255,0.85)'], [0.6, 'rgba(255,255,255,0.25)'], [1, 'rgba(255,255,255,0)']]);
  const texBrilho = radial([[0, 'rgba(255,255,255,1)'], [0.25, 'rgba(255,255,255,0.5)'], [1, 'rgba(255,255,255,0)']]);
  const texEstrela = tela(64, 64, (g) => {
    g.translate(32, 32); const r = g.createRadialGradient(0, 0, 0, 0, 0, 30); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.25, 'rgba(255,255,255,0.6)'); r.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = r; g.fillRect(-32, -32, 64, 64); g.fillStyle = '#FFFFFF';
    for (const a of [0, PI / 2, PI / 4, -PI / 4]) { g.save(); g.rotate(a); g.beginPath(); g.moveTo(-31, 0); g.lineTo(0, -3); g.lineTo(31, 0); g.lineTo(0, 3); g.closePath(); g.fill(); g.restore(); }
  });
  const sprite = (tex, cor, op = {}) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color: new THREE.Color(cor), transparent: true, depthWrite: false, ...op })); s.visible = false; scene.add(s); return s; };
  const pontos = (n, tam, cor, op = {}) => {
    const geo = new THREE.BufferGeometry(), pos = new Float32Array(n * 3).fill(-999); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const cores = op.cores ? new Float32Array(n * 3) : null; if (cores) geo.setAttribute('color', new THREE.BufferAttribute(cores, 3));
    const m = new THREE.Points(geo, new THREE.PointsMaterial({ size: tam, map: op.tex || texPonto, color: cores ? 0xffffff : new THREE.Color(cor), vertexColors: !!cores, transparent: true, depthWrite: false, alphaTest: op.corte || 0, ...(op.soma ? { blending: THREE.AdditiveBlending } : {}) }));
    m.frustumCulled = false; m.visible = false; scene.add(m);
    return { m, pos, cores, n, sujo() { geo.attributes.position.needsUpdate = true; } };
  };
  const letreiro = (w, h, f) => { const tx = tela(w, h, f); const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tx, transparent: true, depthWrite: false, depthTest: false })); s.renderOrder = 20; s.visible = false; scene.add(s); return s; };

  // ---------- a fábrica ----------
  const cen = criarCenario(kt); scene.add(cen.g);
  // as máquinas da fábrica antiga correm no eixo z; aqui giram para o eixo x (o lado aberto fica virado para a câmera)
  const deitar = (g, x) => { g.rotation.y = PI / 2; g.position.x = x; scene.add(g); return g; };
  const tinge = (g, de, para) => g.traverse((o) => { if (o.isMesh && o.material.color && o.material.color.getHexString().toUpperCase() === de) o.material.color.set(para); });
  const rolo = criarRolo(kt); deitar(rolo.g, X.ROLO); tinge(rolo.g, '31598F', '#2C7BC9');
  const prensa = criarPrensaClara(kt); prensa.g.position.x = X.PRENSA; scene.add(prensa.g);
  const robos = [[-1.35, -2.35], [1.35, -2.35], [-3.15, 1.75], [3.15, 1.75]].map(([x, z]) => { const r = criarRobo(kt, { cor: '#FF9A1F' }); r.g.position.set(X.SOLDA + x, 0, z); scene.add(r.g); return { ...r, base: r.g.position.clone() }; });
  const tanque = criarTanque(kt); deitar(tanque.g, X.TANQUE);
  tinge(tanque.g, '33415A', '#2C7BC9'); tinge(tanque.g, '8B96A8', '#FFC22E');
  tanque.liquido.material.color.set('#12C4B0'); tanque.liquido.material.opacity = 0.3; tanque.tampa.material.color.set('#7DF0DF');
  const trilho = criarTrilho(kt, 34, 90); deitar(trilho.g, 0); tinge(trilho.g, '3A4252', '#D9483B');
  const gancho = criarGancho(kt); gancho.g.rotation.y = PI / 2; gancho.g.scale.set(1.14, 1, 1.02); scene.add(gancho.g);
  const cabine = criarCabine(kt); deitar(cabine.g, X.CABINE); tinge(cabine.g, '3A4352', '#EAF1F8');
  const pintores = [[-1.5, -2.3], [1.5, -2.3]].map(([x, z]) => { const r = criarRobo(kt, { cor: '#F4F7FB', tipo: 'pintura' }); r.g.position.set(X.CABINE + x, 0, z); scene.add(r.g); return { ...r, base: r.g.position.clone() }; });
  const forno = criarFornoClaro(kt); forno.g.position.x = X.FORNO; scene.add(forno.g);
  const elevador = criarElevador(kt); deitar(elevador.g, X.MONT); tinge(elevador.g, 'E0902A', '#FFC22E');
  const chuveiro = criarChuveiro(kt); deitar(chuveiro.g, X.CHUVA); tinge(chuveiro.g, '0B1018', '#5C7FA3'); tinge(chuveiro.g, '93A4BA', '#2C7BC9');
  const portal = criarPortal(kt, -0.93); deitar(portal.g, X.PORTAL); tinge(portal.g, '2B3140', '#D9483B');
  for (const [x, z] of [[127, -13], [139, -16], [151, -12.5], [131, 12.5], [147, 13], [165, -15], [168, 13]]) { const p = PALMEIRA.g.clone(true); p.position.set(x, 0, z); p.rotation.y = x; scene.add(p); }

  // os carrinhos de peças que passam na frente, na faixa tracejada (z = 7,4)
  const carrinhos = Array.from({ length: 24 }, (_, i) => {
    const g = grupo(scene), cor = ['#FFC22E', '#E8453C', '#2C7BC9'][i % 3];
    malha(bloco(THREE, 1.7, 0.3, 1.0, 0.1), mat(cor, { roughness: 0.45 }), g, [0, 0.33, 0]);
    malha(bloco(THREE, 1.72, 0.08, 1.02, 0.03), mat('#26324A'), g, [0, 0.2, 0]);
    for (const x of [-0.55, 0.55]) for (const z of [-0.45, 0.45]) cil(0.14, 0.12, 'z', mat('#1B2230'), g, [x, 0.14, z], 16);
    cil(0.05, 0.16, 'y', basico('#7CFFB0'), g, [0.72, 0.55, 0.3], 10);
    if (i % 3 === 0) for (const [x, y] of [[-0.35, 0.62], [-0.35, 0.86], [0.35, 0.62]]) { const p = malha(new THREE.TorusGeometry(0.26, 0.115, 12, 26), mat('#1B2230', { roughness: 0.8 }), g, [x, y, 0]); p.rotation.x = PI / 2; cil(0.17, 0.12, 'y', mat('#C9D3DE', { roughness: 0.3, metalness: 0.3 }), g, [x, y, 0], 20); }
    else if (i % 3 === 1) { const mC = mat('#D9A566', { roughness: 0.8 }), mF = mat('#F1D9A8'); for (const [x, y, w] of [[-0.38, 0.78, 0.6], [0.36, 0.72, 0.5], [-0.36, 1.26, 0.42]]) { malha(bloco(THREE, w, w, w, 0.03), mC, g, [x, y - 0.02 * w, 0]); malha(bloco(THREE, w * 0.18, w * 1.01, w * 1.01, 0.02), mF, g, [x, y - 0.02 * w, 0]); } }
    else for (const x of [-0.4, 0.05, 0.5]) { const b = criarBanco(kt, '#2F6FD0'); b.g.scale.setScalar(0.85); b.g.position.set(x, 0.46, 0); g.add(b.g); }
    return { g, i, s: cen.sombra(1.2, 0.8) };
  });

  // ---------- o carro herói ----------
  // coordenadas do modelo: x = largura (−x vira o lado da câmera), y = altura, z = comprimento (a frente vira +x)
  const heroi = grupo(scene), corpo = grupo(heroi); corpo.rotation.y = PI / 2; corpo.scale.setScalar(E);
  const U = { uInv: { value: new THREE.Matrix4() }, uFerr: { value: 0 }, uBanho: { value: 0 }, uCorZ: { value: -9 }, uCor: { value: new THREE.Color('#E3252B') } };
  const mCar = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.34, metalness: 0.12, envMapIntensity: 0.7 });
  mCar.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform mat4 uInv;\nvarying vec3 vCar;')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvCar = (uInv * modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 vCar; uniform float uFerr, uBanho, uCorZ; uniform vec3 uCor;
float h3(vec3 p){ return fract(sin(dot(p, vec3(12.98, 78.23, 37.71))) * 43758.5453); }
float n3(vec3 p){ vec3 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
  return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
float ru = n3(vCar * 0.9) * 0.6 + n3(vCar * 2.7) * 0.28 + n3(vCar * 9.0) * 0.12;
vec3 aco = vec3(0.66, 0.72, 0.79) * (0.96 + 0.08 * n3(vec3(vCar.x * 14.0, vCar.y * 14.0, vCar.z * 0.7)));
vec3 fer = mix(vec3(0.62, 0.27, 0.09), vec3(0.38, 0.15, 0.05), n3(vCar * 5.0));
vec3 c = mix(aco, fer, smoothstep(0.0, 0.07, uFerr * 0.86 - ru + 0.02));
c = mix(c, vec3(0.30, 0.76, 0.69), smoothstep(0.0, 0.05, uBanho * 1.1 - n3(vCar * 1.8)));
c = mix(c, uCor, smoothstep(-0.15, 0.15, uCorZ - vCar.z));
diffuseColor.rgb = c;`);
  };
  const pc = {};                                                 // as partes, cada uma num grupo que pode sair do lugar
  const parte = (n) => (pc[n] = pc[n] || grupo(corpo));
  const cx = (n, x0, x1, y0, y1, z0, z1, r = 0.16, m = mCar) => { const me = malha(bloco(THREE, Math.abs(x1 - x0), y1 - y0, z1 - z0, r), m, parte(n), [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2]); return me; };
  cx('piso', -3.35, 3.35, 1.08, 1.5, -6.9, 3.6);
  cx('piso', -3.35, 3.35, 1.4, 3.35, 3.4, 3.65);                  // a parede entre o motor e a cabine
  for (const s of [-1, 1]) {
    const L = s < 0 ? 'ladoF' : 'ladoT';                          // F = lado da câmera
    cx(L, s * 3.2, s * 3.52, 1.05, 2.05, -6.6, 3.8);              // a soleira
    for (const [a, b] of [[3.5, 3.86], [-1.56, -1.18], [-6.72, -6.3]]) cx(L, s * 3.0, s * 3.3, 1.9, 5.6, a, b, 0.1);
    cx(L, s * 2.98, s * 3.3, 5.4, 5.72, -6.7, 3.9, 0.12);
    cx(L, s * 3.05, s * 3.55, 1.05, 3.53, -6.98, -6.3);
    cx(L === 'ladoF' ? 'paraF' : L, s * 3.05, s * 3.55, 1.05, 3.53, 3.66, 6.98, 0.2);   // o para-lama
  }
  cx('tras', -3.4, 3.4, 1.05, 3.53, -6.98, -6.5, 0.2);
  cx('frente', -3.4, 3.4, 1.05, 3.4, 6.55, 6.98, 0.2);
  cx('capo', -3.5, 3.5, 3.3, 3.56, 3.6, 6.98, 0.12);
  // as peças do modelo, cada uma na sua parte
  const suspensao = CAR.raiz.getObjectByName('Suspensao');
  const raizCar = suspensao.parent;
  const rodas = [], portas = [];
  for (const o of [...raizCar.children]) if (/^Eixo/.test(o.name)) { const p = o.position.clone(); corpo.add(o); rodas.push({ o, p, s: Math.sign(p.x) }); }
  // o arco escuro atrás de cada roda
  const arcos = rodas.map(({ p, s }) => { const a = malha(new THREE.CylinderGeometry(1.52, 1.52, 0.12, 36), mat('#1B2230', { roughness: 0.9 }), corpo, [s * 3.66, p.y, p.z]); a.rotation.z = PI / 2; return a; });
  for (const o of [...suspensao.children]) {
    const n = o.name;
    if (/^(Cabine|Carroceria)/.test(n)) continue;
    if (/^Dobradi/.test(n)) { corpo.add(o); portas.push({ o, p: o.position.clone(), s: Math.sign(o.position.x), frente: o.position.z > 0, vidro: o.children.filter((c) => /^(Janela|Ma)/.test(c.name)) }); continue; }
    const g = /^Teto/.test(n) ? 'teto' : /^Chassi/.test(n) ? 'chassi' : /^(Para-brisa|Reflexo)/.test(n) ? 'vidros' : 'acab';
    parte(g).add(o);
  }
  corpo.traverse((o) => { if (o.isMesh && o.material.name === 'red') o.material = mCar; if (o.isMesh) o.frustumCulled = false; });
  // por dentro: painel, volante e dois bancos de cada lado (os que o Léo e a Eva montam)
  const dentro = grupo(heroi);
  malha(bloco(THREE, 0.24, 0.3, 1.7, 0.06), mat('#26324A', { roughness: 0.7 }), dentro, [0.86, 0.92, 0]);
  { const v = malha(new THREE.TorusGeometry(0.17, 0.025, 10, 28), mat('#141A26'), dentro, [0.66, 1.0, 0.42]); v.rotation.y = PI / 2; }
  const bancos = [[0.2, 0.42], [-1.15, 0.42], [0.2, -0.42], [-1.15, -0.42]].map(([x, z]) => { const b = criarBanco(kt); scene.add(b.g); return { g: b.g, x, z }; });
  const motor = criarMotor(kt); scene.add(motor.g);
  const sombraCar = cen.sombra(2.9, 1.7);
  // os faróis acesos
  const farois = [-0.64, 0.64].map(() => sprite(texBrilho, '#FFF2B8', { blending: THREE.AdditiveBlending }));
  const mFeixe = new THREE.MeshBasicMaterial({ color: '#FFF0B0', transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending });
  const gFeixe = new THREE.ConeGeometry(1.0, 5, 28, 1, true); gFeixe.rotateZ(PI / 2); gFeixe.translate(2.5, 0, 0);
  const feixes = [-0.64, 0.64].map((z) => malha(gFeixe, mFeixe, heroi, [2.05, 0.77, z]));

  // ---------- as três peças que saem da prensa ----------
  const mAco = mat('#B4C1CF', { roughness: 0.3, metalness: 0.25, envMapIntensity: 0.8 });
  const mostra = {};
  mostra.teto = grupo(scene); malha(bloco(THREE, 3.0, 1.9, 0.16, 0.08), mAco, mostra.teto); malha(bloco(THREE, 2.5, 1.4, 0.05, 0.02), mat('#C9D5E1', { roughness: 0.3, metalness: 0.2 }), mostra.teto, [0, 0, 0.08]);
  mostra.porta = grupo(scene); malha(bloco(THREE, 1.75, 0.8, 0.14, 0.07), mAco, mostra.porta, [0, -0.32, 0]);
  for (const [x, y, w, h] of [[-0.8, 0.45, 0.12, 0.86], [0.8, 0.45, 0.12, 0.86], [0, 0.86, 1.72, 0.12]]) malha(bloco(THREE, w, h, 0.12, 0.05), mAco, mostra.porta, [x, y, 0]);
  malha(bloco(THREE, 0.3, 0.07, 0.08, 0.03), mat('#5D6C80'), mostra.porta, [-0.55, -0.1, 0.1]);
  mostra.capo = grupo(scene); malha(bloco(THREE, 1.9, 1.15, 0.14, 0.07), mAco, mostra.capo); for (const s of [-1, 1]) malha(bloco(THREE, 1.4, 0.07, 0.06, 0.03), mat('#C9D5E1'), mostra.capo, [0, s * 0.28, 0.09]);

  // ---------- os mil carrinhos (B2): a torre em cima da prensa ----------
  const NX = 5, NZ = 4, NY = 52, NM = NX * NZ * NY;              // 1.040
  const gMini = (() => {
    const partes = [[0.72, 0.13, 0.4, 0, 0.13, 0, '#FFFFFF'], [0.42, 0.12, 0.34, -0.04, 0.25, 0, '#24405F'], [0.4, 0.03, 0.34, -0.04, 0.325, 0, '#FFFFFF'], [0.15, 0.14, 0.42, 0.21, 0.07, 0, '#151A22'], [0.15, 0.14, 0.42, -0.21, 0.07, 0, '#151A22']];
    const pos = [], nor = [], cor = [];
    for (const [w, h, d, x, y, z, c] of partes) { const b = new THREE.BoxGeometry(w, h, d).toNonIndexed(); b.translate(x, y, z); const k = new THREE.Color(c); pos.push(...b.attributes.position.array); nor.push(...b.attributes.normal.array); for (let i = 0; i < b.attributes.position.count; i++) cor.push(k.r, k.g, k.b); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(cor, 3)); return g;
  })();
  const minis = new THREE.InstancedMesh(gMini, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.45 }), NM); minis.frustumCulled = false; scene.add(minis);
  const CORES = ['#E3252B', '#FFC22E', '#2C7BC9', '#39B07A', '#F4F7FB', '#FF8A1F', '#8E5BD0', '#14B8C4'];
  for (let i = 0; i < NM; i++) minis.setColorAt(i, new THREE.Color(CORES[Math.floor(hash(i * 1.7) * CORES.length)]));
  const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), e4 = new THREE.Euler(), UM = V(1, 1, 1), p4 = V(0, 0, 0);

  // ---------- a solda: os pontos nas emendas, as faíscas e o contador ----------
  const emendas = [];
  const linhaS = (a, b, n) => { for (let i = 0; i <= n; i++) emendas.push(V(lerp(a[0], b[0], i / n), lerp(a[1], b[1], i / n), lerp(a[2], b[2], i / n))); };
  linhaS([-3.42, 5.55, -6.5], [-3.42, 5.55, 3.7], 26); linhaS([-3.6, 1.95, -6.4], [-3.6, 1.95, 3.6], 26);
  for (const z of [3.68, -1.37, -6.5]) linhaS([-3.38, 2.2, z], [-3.38, 5.3, z], 9);
  linhaS([-3.62, 1.3, 3.8], [-3.62, 3.4, 3.8], 6); linhaS([-3.62, 3.42, 3.9], [-3.62, 3.42, 6.8], 8); linhaS([-3.2, 3.64, 3.7], [3.2, 3.64, 3.7], 16); linhaS([-3.62, 3.4, -6.35], [-3.62, 1.2, -6.35], 6);
  const NS = emendas.length;
  const gSolda = new THREE.InstancedMesh(new THREE.SphereGeometry(0.036, 10, 8), basico('#FFB400'), NS); gSolda.frustumCulled = false; scene.add(gSolda);
  const brSolda = pontos(NS, 0.2, '#FFD257', { soma: true });
  const faiscas = pontos(260, 0.09, '#FFD24A', { tex: texPonto });
  const estrelas = robos.map(() => sprite(texEstrela, '#FFFBE0'));
  const telaCont = document.createElement('canvas'); telaCont.width = 640; telaCont.height = 220; const cCont = telaCont.getContext('2d'); const texCont = new THREE.CanvasTexture(telaCont);
  const contador = new THREE.Sprite(new THREE.SpriteMaterial({ map: texCont, transparent: true, depthWrite: false, depthTest: false })); contador.renderOrder = 20; contador.scale.set(2.9, 1.0, 1); scene.add(contador);
  const escreve = (txt) => { cCont.clearRect(0, 0, 640, 220); cCont.fillStyle = '#1E3557'; cCont.beginPath(); cCont.roundRect(8, 8, 624, 204, 60); cCont.fill(); cCont.lineWidth = 12; cCont.strokeStyle = '#FFC22E'; cCont.stroke(); cCont.fillStyle = '#FFFFFF'; cCont.font = '900 150px sans-serif'; cCont.textAlign = 'center'; cCont.textBaseline = 'middle'; cCont.fillText(txt, 320, 120); texCont.needsUpdate = true; };

  // ---------- o banho: raios e grãos de tinta ----------
  const NB = 7, SEG = 7;
  const raios = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 0.032, 0.032), basico('#FFFBC8'), NB * SEG); raios.frustumCulled = false; raios.renderOrder = 8; scene.add(raios);
  const raiosB = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 0.14, 0.14), new THREE.MeshBasicMaterial({ color: '#8FE9FF', transparent: true, opacity: 0.45, depthWrite: false, blending: THREE.AdditiveBlending }), NB * SEG); raiosB.frustumCulled = false; raiosB.renderOrder = 7; scene.add(raiosB);
  const graos = pontos(420, 0.13, '#C8FFF3');
  const alvosG = Array.from({ length: 420 }, (_, i) => ({ de: V((hash(i) * 2 - 1) * 3.3, 0.25 + 1.4 * hash(i * 2.3), (hash(i * 3.7) * 2 - 1) * 1.45), para: V((hash(i * 5.1) * 2 - 1) * 2.0, 0.35 + 1.2 * hash(i * 7.7), 0.95 + 0.1 * hash(i)) }));
  const gotas = pontos(120, 0.09, '#2FD3BF');

  // ---------- o casamento: alianças, corações e confete ----------
  const mOuro = mat('#FFC22E', { roughness: 0.2, metalness: 0.4, emissive: new THREE.Color('#B97A00'), emissiveIntensity: 0.45 });
  const aliancas = [-1, 1].map((s) => { const a = grupo(scene); malha(new THREE.TorusGeometry(0.5, 0.075, 16, 48), mOuro, a); if (s > 0) malha(new THREE.OctahedronGeometry(0.15), mat('#E6FBFF', { roughness: 0.05, emissive: new THREE.Color('#8FE3FF'), emissiveIntensity: 0.6 }), a, [0, 0.63, 0]); return { a, s }; });
  const texCor = tela(128, 128, (g) => { g.fillStyle = '#FF3E6C'; g.beginPath(); g.moveTo(64, 112); g.bezierCurveTo(-14, 58, 18, 2, 64, 38); g.bezierCurveTo(110, 2, 142, 58, 64, 112); g.fill(); g.fillStyle = 'rgba(255,255,255,0.7)'; g.beginPath(); g.ellipse(40, 44, 9, 14, 0.6, 0, 2 * PI); g.fill(); });
  const coracoes = Array.from({ length: 9 }, () => sprite(texCor, '#FFFFFF'));
  const NCF = 220, confete = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.11, 0.07), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), NCF); confete.frustumCulled = false; scene.add(confete);
  for (let i = 0; i < NCF; i++) confete.setColorAt(i, new THREE.Color(CORES[i % CORES.length]));

  // ---------- a chuva e o guarda-sol ----------
  const NCH = 520, chuva = new THREE.InstancedMesh(new THREE.BoxGeometry(0.022, 0.42, 0.022), new THREE.MeshBasicMaterial({ color: '#EAF8FF', transparent: true, opacity: 0.85 }), NCH); chuva.frustumCulled = false; scene.add(chuva);
  const respingos = pontos(220, 0.12, '#FFFFFF');
  SOMBRINHA.g.scale.multiplyScalar(1); scene.add(SOMBRINHA.g);

  // ---------- a chave gigante no contato ----------
  const contato = grupo(scene);
  const texCt = tela(512, 512, (g, w) => {
    g.fillStyle = '#26324A'; g.beginPath(); g.arc(256, 256, 252, 0, 2 * PI); g.fill(); g.lineWidth = 16; g.strokeStyle = '#C9D3DE'; g.beginPath(); g.arc(256, 256, 236, 0, 2 * PI); g.stroke();
    g.fillStyle = '#FFFFFF'; g.font = '900 62px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('DESLIGA', 256, 76); g.fillStyle = '#5BE38D'; g.save(); g.translate(436, 256); g.rotate(PI / 2); g.fillText('LIGA', 0, 0); g.restore();
  });
  malha(new THREE.CylinderGeometry(0.98, 0.98, 0.16, 48), mat('#1B2230', { roughness: 0.5 }), contato).rotation.x = PI / 2;
  malha(new THREE.CircleGeometry(0.95, 48), basico('#FFFFFF', { map: texCt }), contato, [0, 0, 0.085]);
  const chave = grupo(contato, [0, 0, 0.1]);
  { // a cabeça da chave: uma placa dourada com furo, em pé
    const sh = new THREE.Shape(); sh.absarc(0, 0.34, 0.3, -0.5, PI + 0.5, false); sh.lineTo(-0.13, -0.2); sh.lineTo(0.13, -0.2); sh.closePath();
    const f = new THREE.Path(); f.absarc(0, 0.42, 0.11, 0, 2 * PI, true); sh.holes.push(f);
    malha(new THREE.ExtrudeGeometry(sh, { depth: 0.12, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 3, curveSegments: 28 }), mOuro, chave, [0, 0, 0.12]);
    malha(new THREE.CylinderGeometry(0.17, 0.17, 0.16, 24), mat('#C9D3DE', { roughness: 0.3, metalness: 0.4 }), chave, [0, 0, 0.06]).rotation.x = PI / 2;
  }
  const fumaca = Array.from({ length: 10 }, () => sprite(texBrilho, '#FFFFFF'));

  // ---------- a fila atrás: o carro do pacote em outras cores ----------
  const fila = ['#FFC22E', '#2C7BC9', '#39B07A', '#F4F7FB', '#8E5BD0', '#FF8A1F'].map((c) => {
    const g = OUTRO.g.clone(true), w = grupo(scene); w.add(g); g.rotation.y = PI / 2;
    const m = new THREE.MeshStandardMaterial({ color: new THREE.Color(c), roughness: 0.34, metalness: 0.12, envMapIntensity: 0.7 });
    g.traverse((o) => { if (o.isMesh && o.material.name === 'red') o.material = m; });
    const eixos = []; g.traverse((o) => { if (/^Eixo/.test(o.name)) eixos.push(o); });
    return { w, eixos, s: cen.sombra(2.9, 1.7) };
  });

  // ---------- a pergunta final: o volante e o banco do carona ----------
  const gVol = grupo(scene), gBan = grupo(scene);
  malha(new THREE.TorusGeometry(0.62, 0.085, 16, 56), mat('#26324A', { roughness: 0.5 }), gVol);
  malha(new THREE.CylinderGeometry(0.2, 0.2, 0.14, 28), mat('#E3252B', { roughness: 0.4 }), gVol).rotation.x = PI / 2;
  for (const a of [0, PI, -PI / 2]) { const b = malha(bloco(THREE, 0.46, 0.12, 0.08, 0.03), mat('#3B4A66'), gVol, [0.38 * Math.cos(a), 0.38 * Math.sin(a), 0]); b.rotation.z = a; }
  { const b = criarBanco(kt, '#2F6FD0'); b.g.scale.setScalar(1.7); b.g.rotation.y = -PI / 2 + 0.35; gBan.add(b.g);
    const c = malha(bloco(THREE, 0.1, 1.15, 0.03, 0.01), mat('#E3252B', { roughness: 0.7 }), gBan, [0.02, 0.86, 0.16]); c.rotation.z = 0.55; c.rotation.x = -0.12; }

  // ---------- gente ----------
  const S = 0.82;
  const m = criarMascote(THREE, kt, { chave: false }); m.g.scale.setScalar(S); scene.add(m.g);
  const sombraM = cen.sombra(0.7, 0.5);
  scene.add(LEO.g, EVA.g); const sLeo = cen.sombra(0.7, 0.5), sEva = cen.sombra(0.7, 0.5);
  const abertura = (t) => {
    for (const [a, b] of PALAVRAS) { if (t < a) return 0; if (t <= b) { const u = (t - a) / Math.max(0.06, b - a); return Math.sin(PI * Math.min(1, u)) * (0.65 + 0.35 * Math.abs(Math.sin(t * 21))); } }
    return 0;
  };
  const piscada = (t) => { const f = (t + 0.7) % 3.1, g = (t + 2.3) % 7.3; return Math.max(f < 0.13 ? Math.sin(PI * f / 0.13) : 0, g > 0.2 && g < 0.33 ? Math.sin(PI * (g - 0.2) / 0.13) : 0); };
  // onde o mascote está em cada trecho: [de quando, x, z, giro]
  const LUGARES = [[-9, 2.1, 4.2, 0], [C('b1'), 5.8, 2.7, 0.9], [C('b3'), 7.6, 3.3, 0.9], [C('c1'), 23.1, 3.2, 0.8], [C('c3'), 38.8, 3.6, 0.7], [C('d1'), 53.0, 3.0, 0.8], [C('forno'), 62.7, 3.1, 0.8],
    [C('d2'), 81.3, 3.0, 0.7], [C('d3'), 79.4, 3.4, 0.9], [C('e1'), 81.5, 3.0, 0.7], [C('chuva'), 97.0, 2.9, 0.5], [C('f1'), 105.6, 3.0, 0.7], [C('f2'), 117.4, -3.3, 0.5], [C('q1'), X.Q, 3, 0]];

  // ---------- o caminho do carro ----------
  const GIRO = -0.75;                                            // no começo o carro mostra a frente
  const ondeCarro = (t) => {
    if (t < C('b1')) return [5.3, 0, 3.6];
    if (t < C('c3')) return [X.SOLDA, 0.32, 0];
    if (t < C('d1')) {                                           // o tanque: chega pendurado, desce, fica e sobe
      const x = lerp(37.4, X.TANQUE, ease(t, tt.c3 - 0.1, tt.c3 + 0.5));
      const y = lerp(2.3, -0.12, ease(t, tt.c3 + 0.3, tt.pisc + 0.25)); return [x, lerp(y, 2.2, ease(t, tt.gruda + 0.35, tt.d1 - 0.05)), 0];
    }
    if (t < C('forno')) return [X.CABINE, 0.32, 0];
    if (t < C('d2')) return [lerp(61.8, X.FORNO, ease(t, tt.forno - 0.1, tt.graus - 0.05)), 0.32, 0];
    if (t < C('chuva')) return [lerp(82.2, X.MONT, ease(t, tt.d2 - 0.1, tt.d2 + 0.5)), lerp(lerp(0.32, 1.75, ease(t, tt.d3 + 1.45, tt.e1 + 0.25)), 0, ease(t, tt.e2 + 0.3, tt.voltam + 0.05)), 0];
    if (t < C('f1')) return [lerp(96, X.CHUVA, ease(t, tt.chuva - 0.1, tt.chuva + 0.5)), 0, 0];
    if (t < C('q1')) { const u = entre(t, tt.f2 - 0.35, tt.um + 0.6); return [108 + 26 * Math.pow(u, 1.9), 0, 0]; }
    return [X.Q + 0.6, 0, -1.6];
  };
  const pose = { x: 0, y: 0, z: 0 };
  // o reflexo do ambiente fica fraco em tudo (menos no carro), para o chão e a parede não estourarem de branco
  scene.traverse((o) => { if (o.isMesh) for (const a of [].concat(o.material)) if (a.isMeshStandardMaterial && a !== mCar && a !== mAco) a.envMapIntensity = 0.38; });

  return {
    desenhar(t) {
      const noA = t < C('b1'), pronto = noA || t >= C('chuva');
      // ---------- o carro: lugar, partes e cor ----------
      const [xc, yc, zc] = ondeCarro(t); pose.x = xc; pose.y = yc; pose.z = zc;
      const liga = t >= tt.liga && t < C('q1');
      heroi.position.set(xc, yc + (liga ? 0.012 * Math.sin(t * 55) : 0), zc);
      heroi.rotation.set(0, noA ? GIRO : 0, 0);
      let ec = 1;
      if (noA) ec = Math.max(0.001, pop(entre(t, -1, -0.5)) * (1 - ease(t, tt.fab - 0.2, tt.fab + 0.25)));   // some quando a câmera sobe
      heroi.visible = (noA && ec > 0.01) || t >= C('c1');
      heroi.scale.setScalar(ec);
      heroi.updateMatrixWorld(true); U.uInv.value.copy(corpo.matrixWorld).invert();
      const kF = ease(t, tt.enf - 0.55, tt.enf + 0.75);
      U.uFerr.value = t >= C('c2') && t < C('d1') ? kF : 0;
      U.uBanho.value = pronto ? 1 : ease(t, tt.choque + 0.1, tt.gruda + 0.55);
      U.uCorZ.value = pronto || t > C('forno') ? 9 : lerp(-7.6, 7.8, ease(t, tt.d1 + 0.1, tt.forno - 0.1));

      // C1: as partes chegam de lados diferentes e se encontram
      const J = (a, dur = 0.55) => pronto || t > C('c2') ? 1 : ease(t, a, a + dur);
      const j0 = tt.c1 - 0.15;
      const solta = (n, k, dx, dy, dz) => { const p = pc[n]; p.visible = k > 0.001; p.position.set(dx * (1 - k), dy * (1 - k), dz * (1 - k)); };
      const kLado = J(j0 + 0.25), kTeto = J(j0 + 0.65), kFrente = J(j0 + 0.45), kCapo = J(j0 + 0.8);
      solta('piso', J(j0 - 0.4), 0, -1, 0);
      solta('ladoF', kLado, -9, 1.5, 0); solta('ladoT', kLado, 9, 1.5, 0);
      solta('tras', kFrente, 0, 2, -9); solta('frente', kFrente, 0, 2, 9); solta('paraF', kFrente, -6, 1, 5);
      solta('teto', kTeto, 0, 11, 0); solta('capo', kCapo, 0, 9, 3);
      const kPorta0 = J(j0 + 0.95, 0.5);
      // as portas: chegam na solda, são arrancadas em D2 e voltam em E2
      const kFora = t >= C('chuva') || noA ? 0 : ease(t, tt.arr + 0.12, tt.portas + 0.35) * (1 - ease(t, tt.voltam - 0.15, tt.voltam + 0.65));
      const temVidro = noA || t > tt.d3;
      portas.forEach((p, i) => {
        const puxa = Math.min(1, kFora * 2.6), sobe = clamp(kFora * 1.7 - 0.7);
        p.o.position.set(p.p.x + p.s * (9 * (1 - kPorta0) + 3.4 * puxa * (1 - sobe * 0.75)), p.p.y + (p.s < 0 ? 9.2 : 10.4) * CS(sobe), p.p.z + (p.frente ? 1.1 : -1.1) * puxa);
        p.o.rotation.set(0, p.s * 0.5 * Math.sin(PI * clamp(kFora * 1.4)), 0);
        p.o.visible = kPorta0 > 0.001; p.vidro.forEach((v) => { v.visible = temVidro; });
      });
      // o acabamento: vidros, faróis e para-choques entram com as rodas
      const kAc = pronto ? 1 : ease(t, tt.e2 + 0.1, tt.voltam);
      for (const n of ['vidros', 'acab', 'chassi']) { pc[n].visible = kAc > 0.01; pc[n].scale.setScalar(1); pc[n].position.set(0, n === 'vidros' ? 4 * (1 - kAc) : 0, 0); }
      pc.acab.position.y = 3 * (1 - kAc);
      if (!pronto && kAc < 0.99) pc.chassi.visible = kAc > 0.5;
      // o para-lama do lado da câmera sai durante o casamento, para dar para ver o motor encaixar
      const kCorte = t > C('e1') && t < C('chuva') ? 1 - ease(t, tt.e2 + 0.05, tt.e2 + 0.5) : 0;
      if (kCorte > 0.001) pc.paraF.position.set(-7 * kCorte, 2.5 * kCorte, 0);
      if (kCorte > 0.98) pc.paraF.visible = false;
      // as rodas: rolam dos dois lados e encaixam
      const kRoda = pronto ? 1 : ease(t, tt.e2, tt.e2 + 0.65);
      const passo = t >= C('f1') ? (xc - 108) / (1.36 * E) : (t >= C('chuva') ? (xc - 100) / (1.36 * E) : 0);
      rodas.forEach((r) => { r.o.visible = kRoda > 0.001; r.o.position.set(r.p.x + r.s * 11 * (1 - kRoda), r.p.y, r.p.z); r.o.rotation.x = passo + 7 * (1 - kRoda); });
      arcos.forEach((a) => { a.visible = kRoda > 0.6; });
      dentro.visible = pronto || t > tt.d3;
      sombraCar.visible = heroi.visible && !(t > C('c3') && t < C('d1')); sombraCar.position.set(xc, 0.035, zc); sombraCar.material.opacity = ec * (1 - 0.4 * clamp(yc / 1.8)); sombraCar.scale.setScalar(ec);

      // ---------- os carrinhos de peças ----------
      carrinhos.forEach((c) => { const x = -16 + ((c.i * 6.2 + t * 1.5) % 148.8); c.g.visible = c.s.visible = x < X.PATIO - 2 && t >= C('b1') && (t < C('b2') || t >= C('b3')) && t < C('f2'); c.g.position.set(x, 0, 7.4); c.s.position.set(x, 0.036, 7.4); });

      // ---------- o rolo e a prensa ----------
      const giraR = noA ? t * 0.6 : t * 1.6; rolo.bob.rotation.x = giraR; rolo.texFita.offset.y = -giraR * 0.8;
      // o martelo bate em "esmaga", fica apertando enquanto os carrinhos caem, e bate de novo a cada peça
      const batida = (tb) => { if (t < tb - 0.28 || t > tb + 0.45) return 0; return t < tb ? Math.pow(entre(t, tb - 0.28, tb), 3) : 1 - CS(entre(t, tb + 0.12, tb + 0.45)); };
      const segura = t < tt.b3 + 0.1 && t > tt.esm + 0.1 ? 1 - ease(t, tt.b3 - 0.25, tt.b3 + 0.1) : 0;
      const golpes = [tt.esm + 0.1, tt.tres + 0.15, tt.teto - 0.22, tt.porta - 0.12, tt.capo - 0.05];
      const kP = Math.max(segura, ...golpes.map(batida));
      prensa.martelo.position.y = lerp(prensa.ALTO, prensa.BAIXO, kP);

      // ---------- as peças que saem ----------
      const sai = (g, ta, x, y, z, ry) => { const k = ease(t, ta - 0.22, ta + 0.28); g.visible = k > 0.001 && t < C('c1'); g.position.set(lerp(X.PRENSA + 1.2, x, k), lerp(1.2, y, Math.sin(k * PI / 2)) + 0.05 * Math.sin(t * 2.4 + y), lerp(0, z, k)); g.rotation.set(lerp(-PI / 2, -0.12, k), ry * k, 0); g.scale.setScalar(Math.max(0.001, 0.35 + 0.65 * k)); };
      sai(mostra.teto, tt.teto, 13.6, 4.35, 1.4, -0.25); sai(mostra.porta, tt.porta, 13.1, 2.65, 1.9, -0.2); sai(mostra.capo, tt.capo, 14.2, 1.3, 2.2, -0.25);

      // ---------- os mil carrinhos ----------
      minis.visible = t > tt.b2 - 0.35 && t < C('b3');
      if (minis.visible) {
        for (let i = 0; i < NM; i++) {
          const ix = i % NX, iz = Math.floor(i / NX) % NZ, iy = Math.floor(i / (NX * NZ));
          const t0 = tt.b2 - 0.35 + (iy / NY) * 1.15 + 0.12 * hash(i * 3.3), k = entre(t, t0, t0 + 0.42);
          if (k <= 0) { m4.makeScale(0, 0, 0); minis.setMatrixAt(i, m4); continue; }
          e4.set(0, (hash(i) - 0.5) * 0.16, (1 - k) * (hash(i * 2.2) - 0.5) * 1.6); q4.setFromEuler(e4);
          p4.set(X.PRENSA + (ix - (NX - 1) / 2) * 0.9, prensa.TOPO + iy * 0.345 + 16 * (1 - k) * (1 - k * k), (iz - (NZ - 1) / 2) * 0.6);
          minis.setMatrixAt(i, m4.compose(p4, q4, UM));
        }
        minis.instanceMatrix.needsUpdate = true;
      }

      // ---------- a solda ----------
      const naSolda = t >= C('c1') && t < C('c3');
      const kSolda = t < tt.c2 + 0.25 ? 1 - ease(t, tt.c2 - 0.15, tt.c2 + 0.2) : 0;
      const soldando = naSolda && t > tt.junta + 0.2 && t < tt.c2 - 0.05;
      const feitos = NS * ease(t, tt.junta + 0.35, tt.pont + 0.75);
      gSolda.visible = brSolda.m.visible = naSolda && kSolda > 0.01;
      if (gSolda.visible) {
        for (let i = 0; i < NS; i++) {
          const ord = (i * 37) % NS, v = p4.copy(emendas[i]).applyMatrix4(corpo.matrixWorld), k = pop(clamp((feitos - ord) / 5)) * kSolda;
          m4.compose(v, q4.identity(), V(1, 1, 1).multiplyScalar(Math.max(0.0001, k))); gSolda.setMatrixAt(i, m4);
          brSolda.pos.set(k > 0.05 ? [v.x, v.y, v.z + 0.03] : [0, -99, 0], i * 3);
        }
        gSolda.instanceMatrix.needsUpdate = true; brSolda.sujo(); brSolda.m.material.opacity = 0.75 * kSolda;
      }
      const alvosR = [[-1.1, 1.75, -0.6], [1.0, 1.75, -0.6], [-1.9, 1.0, 0.95], [1.75, 1.0, 0.95]];
      faiscas.m.visible = soldando; faiscas.pos.fill(-99);
      robos.forEach((r, i) => {
        const a = alvosR[i], tr = soldando ? 1 : 0, mov = Math.floor(t * 3.2 + i * 0.3), h1 = hash(mov * 3 + i), h2 = hash(mov * 7 + i * 5);
        const f = CS(clamp(((t * 3.2 + i * 0.3) % 1) * 2.2)), h1a = hash((mov - 1) * 3 + i), h2a = hash((mov - 1) * 7 + i * 5);
        const p = V(X.SOLDA + a[0] + (lerp(h1a, h1, f) - 0.5) * 1.1 * tr, a[1] + (lerp(h2a, h2, f) - 0.5) * 0.7 * tr, a[2]);
        const recuo = soldando ? 0 : (t > tt.c2 ? 1 : 1 - ease(t, tt.junta - 0.1, tt.junta + 0.2));
        if (recuo > 0) p.lerp(V(r.base.x + (i % 2 ? 0.4 : -0.4), 2.5, r.base.z + (r.base.z < 0 ? 0.5 : -0.5)), CS(recuo));
        r.mirar(p.clone().sub(r.base));
        const br = soldando && f > 0.55; estrelas[i].visible = br;
        if (br) {
          estrelas[i].position.copy(p).add(V(0, 0, 0.12)); estrelas[i].scale.setScalar(0.7 + 0.5 * hash(Math.floor(t * 24) + i));
          for (let j = 0; j < 60; j++) { const q = i * 60 + j, u = (t * 2.3 + hash(q)) % 1, an = hash(q * 1.9) * 2 * PI, v = 0.6 + 1.3 * hash(q * 2.7); faiscas.pos.set([p.x + Math.cos(an) * v * u, p.y + (0.8 * Math.sin(an) + 0.6) * u - 2.2 * u * u, p.z + 0.1 + 0.7 * u * hash(q * 4.1)], q * 3); }
        }
      });
      faiscas.sujo();
      const kCont = janela(t, tt.quatro, tt.c2 - 0.1, 0.25, 0.2); contador.visible = kCont > 0.01;
      if (contador.visible) { const n = Math.round(4000 * clamp(ease(t, tt.quatro - 0.2, tt.pont + 0.35))); escreve(n.toLocaleString('pt-BR').replace(/^(\d)(\d{3})$/, '$1.$2')); contador.position.set(X.SOLDA, 3.35, 0.6); contador.scale.set(2.9 * pop(kCont), pop(kCont), 1); }

      // ---------- o gancho e o tanque ----------
      const noTanque = t >= C('c3') && t < C('d1'), naMont = t >= C('d3') + 1.2 && t < C('chuva');
      gancho.g.visible = noTanque || (naMont && t < tt.voltam);
      gancho.g.position.set(xc, 0, 0); gancho.ajustar(yc + 0.16, naMont ? 0 : 0);
      const tp = tanque.tampa.geometry.attributes.position, mex = noTanque ? 0.03 + 0.09 * janela(t, tt.pisc - 0.1, tt.pisc + 0.4, 0.3, 0.6) : 0.02;
      for (let i = 0; i < tp.count; i++) tp.setZ(i, mex * Math.sin(tp.getX(i) * 3 + t * 7) * Math.cos(tp.getY(i) * 2.2 - t * 5)); tp.needsUpdate = true;
      const kCh = janela(t, tt.choque, tt.gruda + 0.5, 0.1, 0.25);
      const chama = kCh * (0.6 + 0.4 * hash(Math.floor(t * 22)));
      for (const o of [...tanque.placas, ...tanque.hastes]) o.m.emissiveIntensity = 0.8 * chama;
      luzArco.intensity = 1.6 * chama; luzArco.position.set(X.TANQUE, 2.6, 3.0);
      raios.visible = raiosB.visible = kCh > 0.05;
      if (raios.visible) {
        const quad = Math.floor(t * 15), eixoX = V(1, 0, 0), dir = V(0, 0, 0);
        for (let b = 0; b < NB; b++) {
          const lado = b % 2 ? 1 : -1, xb = X.TANQUE + lado * (3.3), de = V(b < 5 ? xb : X.TANQUE + (hash(b + quad) - 0.5) * 6, b < 5 ? 0.3 + 1.3 * hash(b * 3 + quad) : 0.2, 1.2), pr = V(X.TANQUE + (hash(b * 5 + quad) - 0.5) * 3.6, 0.5 + 0.9 * hash(b * 7 + quad), 1.05);
          const vis = hash(b * 11 + quad) < 0.72; let ant = de.clone();
          for (let s = 0; s < SEG; s++) {
            const u = (s + 1) / SEG, pt = de.clone().lerp(pr, u); if (s < SEG - 1) pt.add(V((hash(b * 31 + s * 7 + quad) - 0.5) * 0.4, (hash(b * 17 + s * 13 + quad) - 0.5) * 0.45, 0.1 * hash(s + b)));
            dir.subVectors(pt, ant); const L = dir.length(); q4.setFromUnitVectors(eixoX, dir.normalize());
            m4.compose(ant.clone().add(pt).multiplyScalar(0.5), q4, V(vis ? L * 1.04 : 0.0001, vis ? 1 : 0.0001, vis ? 1 : 0.0001)); raios.setMatrixAt(b * SEG + s, m4); raiosB.setMatrixAt(b * SEG + s, m4); ant = pt;
          }
        }
        raios.instanceMatrix.needsUpdate = raiosB.instanceMatrix.needsUpdate = true; raiosB.material.opacity = 0.2 * kCh;
      }
      graos.m.visible = noTanque && t < tt.gruda + 0.9;
      if (graos.m.visible) { alvosG.forEach((a, i) => { const k = ease(t, tt.choque + 0.15 + 0.5 * hash(i * 9), tt.gruda + 0.1 + 0.4 * hash(i * 9)), p = a.de.clone().lerp(a.para, k); graos.pos.set([X.TANQUE + p.x + 0.06 * Math.sin(t * 2 + i), p.y + 0.05 * Math.sin(t * 1.7 + i * 2), p.z], i * 3); }); graos.sujo(); graos.m.material.opacity = 1 - ease(t, tt.gruda + 0.4, tt.gruda + 0.9); }
      gotas.m.visible = t > tt.gruda + 0.5 && t < C('d1');
      if (gotas.m.visible) { for (let i = 0; i < 120; i++) { const u = (t * 1.7 + hash(i)) % 1; gotas.pos.set([xc + (hash(i * 3.1) - 0.5) * 4, lerp(yc + 0.3, 1.7, u * u), 0.9 * (hash(i * 5.3) * 2 - 1)], i * 3); } gotas.sujo(); }

      // ---------- a cabine de pintura e o forno ----------
      const kPint = janela(t, tt.d1 + 0.05, tt.forno - 0.1, 0.15, 0.1);
      pintores.forEach((r, i) => {
        const fx = X.CABINE + lerp(-2.1, 2.2, ease(t, tt.d1 + 0.1, tt.forno - 0.1)) + (i ? 0.35 : -0.35);
        r.mirar(V(clamp(fx, r.base.x - 1.9, r.base.x + 1.9), 1.5 + 0.35 * Math.sin(t * 8 + i * 2), -1.0).sub(r.base)); r.cone.visible = kPint > 0.05; r.cone.material.color.set('#FF5A50'); r.cone.material.opacity = 0.5 * kPint;
      });
      const kQ = t > C('forno') - 0.5 && t < C('d2') ? ease(t, tt.forno - 0.1, tt.graus + 0.2) : 0.25;
      forno.mBrasa.emissiveIntensity = 0.3 + 2.4 * kQ * (0.9 + 0.1 * Math.sin(t * 17)); luzForno.intensity = 9 * kQ * (t > C('forno') - 0.5 && t < C('d2') ? 1 : 0);
      forno.placa.scale.setScalar(1 + 0.1 * janela(t, tt.graus, tt.graus + 0.3, 0.2, 0.3));

      // ---------- os bancos, o Léo e a Eva (D3) ----------
      const noD3 = t >= C('d3') && t < C('e1');
      const kAnda = ease(t, tt.d3 - 0.15, tt.bancos - 0.1), kPoe = ease(t, tt.bancos - 0.15, tt.bancos + 0.45);
      const lx = lerp(86.7, 85.8, kAnda), ex = lerp(80.8, 81.6, kAnda);
      LEO.g.visible = EVA.g.visible = sLeo.visible = sEva.visible = noD3;
      LEO.g.position.set(lx, 0, 2.15); LEO.g.rotation.y = lerp(-PI / 2, -PI * 0.78, kPoe); EVA.g.position.set(ex, 0, 2.15); EVA.g.rotation.y = lerp(PI / 2, PI * 0.78, kPoe);
      if (kAnda < 0.98) { LEO.animar('Andar', t); EVA.animar('Andar', t + 0.3); } else { LEO.animar('Acenar', 0.15 + 0.2 * kPoe); EVA.animar('Acenar', 0.15 + 0.2 * kPoe); }
      sLeo.position.set(lx, 0.036, 2.15); sEva.position.set(ex, 0.036, 2.15);
      bancos.forEach((b, i) => {
        const fim = V(xc + b.x, yc + 0.46, zc + b.z);
        b.g.visible = pronto ? (t >= C('b1') || ec > 0.5) : t >= C('d3'); b.g.scale.setScalar(noA ? ec : 1);
        if (noA) { fim.set(b.x, 0.46, b.z).applyAxisAngle(V(0, 1, 0), GIRO).multiplyScalar(ec).add(heroi.position); }
        if (noD3 && i < 2) { const mao = V((i === 0 ? lx - 0.62 : ex + 0.62), 0.85, 2.1); b.g.position.copy(mao).lerp(fim, kPoe); b.g.position.y += 0.35 * Math.sin(PI * kPoe); }
        else { b.g.position.copy(fim); if (noD3) b.g.visible = kPoe > 0.6; }
      });

      // ---------- o motor e o casamento (E1) ----------
      const kSobe = ease(t, tt.e1 - 0.1, tt.baixo + 0.35), noE = t >= C('e1') && t < C('chuva');
      const mesa = noE ? lerp(lerp(0.5, 2.02, kSobe), 0.3, ease(t, tt.cas + 0.8, tt.e2 + 0.3)) : 0.3;
      elevador.ajustar(mesa); elevador.g.visible = noE && t < tt.voltam;
      motor.g.visible = (noE || pronto) && !(noA);
      const yMot = noE && t < tt.cas + 0.8 ? Math.min(mesa, 2.02) : yc + 0.27;
      motor.g.position.set(xc + 1.5, yMot, zc);
      const kAl = janela(t, tt.cas - 0.1, tt.e2 - 0.05, 0.35, 0.2), junta = ease(t, tt.cas - 0.2, tt.cas + 0.35);
      aliancas.forEach(({ a, s }) => { a.visible = kAl > 0.01; a.position.set(X.MONT + 0.2 + s * lerp(1.7, 0.32, junta), 4.15, 1.5); a.rotation.set(0.15 * Math.sin(t * 3), s * lerp(1.4, 0.5, junta), s * -0.12); a.scale.setScalar(Math.max(0.001, 1.25 * pop(kAl))); });
      coracoes.forEach((c, i) => { const u = entre(t, tt.cas + 0.05 + i * 0.07, tt.cas + 1.25 + i * 0.07); c.visible = u > 0 && u < 1 && noE; c.position.set(X.MONT + (hash(i * 3) - 0.5) * 4.6, 2.4 + 2.7 * u, 1.6); c.scale.setScalar(0.55 * pop(clamp(u * 4)) * (0.7 + 0.6 * hash(i))); c.material.opacity = 1 - Math.pow(u, 4); });
      const uC = t - tt.cas - 0.15; confete.visible = uC > 0 && noE;
      if (confete.visible) { for (let i = 0; i < NCF; i++) { const s = i % 2 ? 1 : -1, v = 2.2 + 2.6 * hash(i * 1.3), y = 1.2 + (4.5 + 3 * hash(i * 2.9)) * uC - 3.6 * uC * uC; e4.set(t * 7 * hash(i) + i, t * 5 + i, i); q4.setFromEuler(e4); m4.compose(p4.set(X.MONT + s * (4.4 - v * uC * 0.95), Math.max(0.04, y), 1.2 + 1.8 * (hash(i * 4.7) - 0.2)), q4, UM); confete.setMatrixAt(i, m4); } confete.instanceMatrix.needsUpdate = true; }

      // ---------- a chuva (E2) ----------
      const kChu = janela(t, tt.chuva + 0.05, tt.f1 - 0.15, 0.25, 0.2), naChuva = t >= C('chuva') && t < C('f1');
      chuva.visible = respingos.m.visible = naChuva && kChu > 0.01;
      const topoCar = (dx) => { const a = Math.abs(dx); return a > 2.1 ? 0.02 : (dx > 1.1 ? 1.04 : (dx < -1.95 ? 1.05 : 1.7)); };
      if (chuva.visible) {
        for (let i = 0; i < NCH; i++) {
          const x = (hash(i * 1.1) * 2 - 1) * 3.1, z = (hash(i * 2.7) * 2 - 1) * 1.75, base = Math.abs(z) < 1.0 ? topoCar(x) : 0.02, u = (t * 2.6 + hash(i * 3.9)) % 1, y = lerp(3.25, base, u);
          m4.compose(p4.set(X.CHUVA + x, y, z), q4.identity(), i / NCH < kChu ? UM : V(0, 0, 0)); chuva.setMatrixAt(i, m4);
          if (i < 220) { const w = (t * 2.6 + hash(i * 3.9) + 0.0) % 1; respingos.pos.set([X.CHUVA + x + (hash(i * 7) - 0.5) * 0.5 * w, base + 0.04 + 0.5 * w * (1 - w), z + (hash(i * 9) - 0.5) * 0.5 * w], i * 3); }
        }
        chuva.instanceMatrix.needsUpdate = true; respingos.sujo(); respingos.m.material.opacity = 0.8 * kChu;
      }
      SOMBRINHA.g.visible = naChuva; SOMBRINHA.g.position.set(97.35, 0, 2.6); SOMBRINHA.g.rotation.z = -0.1;

      // ---------- a chave, os faróis e a fila (F) ----------
      const kKey = janela(t, tt.f1 + 0.1, tt.prim + 0.15, 0.3, 0.25), kGira = ease(t, tt.gira + 0.05, tt.liga - 0.1);
      contato.visible = kKey > 0.01; contato.position.set(107.6, 3.35, 1.2); contato.scale.setScalar(Math.max(0.001, 1.15 * pop(kKey))); contato.rotation.y = 0.35; chave.scale.setScalar(0.74); chave.rotation.z = -PI / 2 * kGira;
      const kFar = t >= tt.liga - 0.05 && t < C('q1') + 99 ? (t < C('q1') ? pop(entre(t, tt.liga - 0.05, tt.liga + 0.12)) : 0.55) : 0;
      farois.forEach((f, i) => { f.visible = kFar > 0.01; f.position.set(xc + 2.14, yc + 0.78, zc + (i ? 0.64 : -0.64)); f.scale.setScalar(0.95 * kFar); });
      mFeixe.opacity = t < C('q1') ? 0.09 * kFar : 0; feixes.forEach((f) => { f.visible = mFeixe.opacity > 0.005; });
      fumaca.forEach((s, i) => { const u = (t * 1.5 + i / 10) % 1; s.visible = liga; s.material.opacity = 0.55 * (1 - u); s.position.set(xc - 2.3 - 1.1 * u, 0.3 + 0.7 * u, 0.5 + 0.2 * hash(i)); s.scale.setScalar(0.3 + 0.9 * u); });
      const noF2 = t >= C('f2') && t < C('q1');
      const av = 13 * Math.pow(entre(t, tt.f2 + 0.05, tt.fim), 1.0) * (tt.fim - tt.f2) / 5.2;
      fila.forEach((c, i) => {
        c.w.visible = c.s.visible = noF2 || t >= C('q1');
        let x = 101.5 - i * 6.2 + av * 1.55; if (t >= C('q1')) x = 128 - i * 7.5 + (t - tt.q1) * 2.2 - 6;
        const z = 0; c.w.position.set(x, 0, t >= C('q1') ? -5.6 : z); c.s.position.set(x, 0.034, c.w.position.z); c.eixos.forEach((o) => { o.rotation.x = x / (1.36 * E); });
      });
      // o relógio do portal: o ponteiro dá uma volta a cada carro
      const volta = noF2 ? (t - tt.f2) * 1.1 : 0; portal.pM.rotation.z = -2 * PI * volta; portal.pH.rotation.z = -2 * PI * volta / 12 - 0.9;

      // ---------- a pergunta final ----------
      const kV = ease(t, tt.vol - 0.25, tt.vol + 0.15), kB = ease(t, tt.car - 0.2, tt.car + 0.2);
      gVol.visible = kV > 0.01; gVol.position.set(X.Q - 1.28, 1.3, 3.0); gVol.scale.setScalar(Math.max(0.001, 0.86 * pop(kV))); gVol.rotation.set(-0.15, 0.25, 0.5 * Math.sin((t - tt.vol) * 4));
      gBan.visible = kB > 0.01; gBan.position.set(X.Q + 1.3, 0.4, 3.0); gBan.scale.setScalar(Math.max(0.001, 0.86 * pop(kB)));

      // ---------- o mascote ----------
      let L = LUGARES[0]; for (const l of LUGARES) if (t >= l[0]) L = l;
      for (const p of [m.pernaE, m.pernaD, m.bracoE, m.bracoD, m.gCabeca]) p.rotation.set(0, 0, 0);
      let [, mx, mz, my] = L, pulo = 0;
      const est = (a, b) => t >= C(a) && t < C(b);
      let ex2 = 'feliz';
      if (est('carro', 'a2')) ex2 = 'surpreso';
      if (t > tt.esm && t < C('b3')) ex2 = t > tt.b2 ? 'chocado' : 'surpreso';
      if (est('c2', 'c3')) ex2 = 'triste';
      if (est('choque', 'd1')) ex2 = 'surpreso';
      if (t > tt.arr && t < C('d3')) ex2 = 'chocado';
      if (t > tt.cas - 0.1 && t < C('chuva')) ex2 = 'rindo';
      if (t > tt.liga && t < C('q1')) ex2 = 'rindo';
      m.expressao(ex2); m.falar(abertura(t)); m.piscar(piscada(t));
      const aponta = (k, z = 1.35, x = -0.7) => { m.bracoD.rotation.z += z * k; m.bracoD.rotation.x += x * k; };
      if (noA) {
        const kr = janela(t, 0.45, tt.carro - 0.1, 0.3, 0.25), kc = janela(t, tt.carro, tt.a2, 0.25, 0.25), kv = janela(t, tt.a2, tt.b1, 0.2, 0.2);
        m.bracoE.rotation.z = -1.5 * kr; m.bracoD.rotation.z = 1.5 * kc + 2.4 * kv + 0.35 * Math.sin(t * 10) * kv; m.gCabeca.rotation.y = -0.4 * kr + 0.4 * kc;
      }
      if (est('b1', 'b3')) { const s2 = ease(t, tt.b2 - 0.2, tt.b2 + 0.3); m.gCabeca.rotation.x = -0.12 - 0.42 * s2; m.bracoE.rotation.z = -0.5 * s2; aponta(janela(t, tt.b1 + 0.2, tt.mil, 0.3, 0.3)); }
      if (est('b3', 'c1')) aponta(janela(t, tt.teto, tt.c1, 0.3, 0.2), 1.7, -0.6);
      if (est('c1', 'c2')) aponta(janela(t, tt.junta, tt.pont, 0.3, 0.3));
      if (est('c2', 'c3')) { m.gCabeca.rotation.x = 0.16; m.bracoE.rotation.z = -0.15; }
      if (est('c3', 'd1')) { aponta(janela(t, tt.c3 + 0.2, tt.pisc + 0.3, 0.2, 0.3)); const k = janela(t, tt.choque, tt.gruda, 0.1, 0.3); m.bracoE.rotation.z = -1.1 * k; m.bracoD.rotation.z += 1.1 * k; mx += 0.02 * Math.sin(t * 60) * k; }
      if (est('d1', 'd2')) { aponta(janela(t, tt.d1 + 0.1, tt.forno - 0.1, 0.3, 0.2)); const k = t > C('forno') ? ease(t, tt.graus - 0.1, tt.graus + 0.3) : 0; m.bracoD.rotation.z += (2.5 + 0.35 * Math.sin(t * 16)) * k; }   // abana o calor
      if (est('d2', 'd3')) { const k = ease(t, tt.arr, tt.arr + 0.2); m.bracoE.rotation.z = -2.6 * k; m.bracoD.rotation.z = 2.6 * k; pulo = 0.22 * Math.abs(Math.sin(entre(t, tt.arr, tt.arr + 0.5) * PI)); }
      if (est('e1', 'chuva')) { const k = ease(t, tt.cas - 0.1, tt.cas + 0.15) * (1 - ease(t, tt.e2 - 0.1, tt.e2 + 0.2)); aponta(janela(t, tt.e1 + 0.2, tt.chama, 0.3, 0.3)); m.bracoE.rotation.z = -2.6 * k; m.bracoD.rotation.z += 2.6 * k; pulo = 0.28 * Math.abs(Math.sin((t - tt.cas) * 6)) * k; }
      if (naChuva) { m.bracoD.rotation.z = 0.7; m.bracoD.rotation.x = -0.9; }
      if (est('f1', 'f2')) { aponta(janela(t, tt.gira, tt.liga, 0.3, 0.2), 1.9, -0.6); const k = ease(t, tt.liga, tt.liga + 0.15); m.bracoE.rotation.z = -2.5 * k; m.bracoD.rotation.z += 1.0 * k; pulo = 0.2 * Math.abs(Math.sin((t - tt.liga) * 7)) * k; }
      if (noF2) { m.bracoD.rotation.z = 2.5 + 0.35 * Math.sin(t * 10); }
      if (t >= C('q1')) {
        const kj = janela(t, tt.vol - 0.05, tt.car - 0.1, 0.2, 0.2), kk = janela(t, tt.car, tt.com - 0.05, 0.2, 0.2), ka = ease(t, tt.com - 0.05, tt.com + 0.2);
        m.bracoE.rotation.z = -1.45 * kj; m.bracoD.rotation.z = 1.45 * kk + (2.5 + 0.35 * Math.sin(t * 9)) * ka; m.gCabeca.rotation.y = -0.4 * kj + 0.4 * kk; m.gCabeca.rotation.z = 0.06 * Math.sin(t * 2.2);
      }
      m.g.position.set(mx, pulo, mz); m.g.rotation.set(0, my, 0);
      sombraM.position.set(mx, 0.036, mz); sombraM.scale.setScalar(1 - pulo);

      // ---------- registros para a conferência ----------
      const P = V(xc, yc + 0.85, zc), REG = (n, p, r) => registrar(n, p, r, true);
      REG('mascote', V(mx, 1.0, mz), 0.9);
      if (heroi.visible && ec > 0.5) { REG(naSolda || (t >= C('c3') && t < C('d3')) ? 'carroceria' : 'carro', P, 1.9); if (noE) REG('carroceria', P, 1.9); }
      if (t < tt.b1) REG('rolo', V(X.ROLO, 1.55, 0.7), 1.1);
      if (est('fab', 'b1') || (t > tt.a2 && noA)) REG('fabrica', V(9, 3, 0), 3);
      if (est('b1', 'c1')) { REG('prensa', V(X.PRENSA, 2.6, 0.9), 2.4); REG('chapa', V(X.PRENSA - 3, 1.14, 0.6), 1.2); }
      if (minis.visible && t > tt.b2) REG('milcarros', V(X.PRENSA, prensa.TOPO + 8, 0), 7);
      if (mostra.teto.visible) REG('teto', mostra.teto.position, 1.3); if (mostra.porta.visible) REG('porta', mostra.porta.position, 0.9); if (mostra.capo.visible) REG('capo', mostra.capo.position, 0.9);
      if (naSolda && t < tt.c2) { REG('robos', V(X.SOLDA, 1.6, -1), 2.6); if (feitos > 5) REG('solda', V(X.SOLDA, 1.2, 1), 1.8); }
      if (U.uFerr.value > 0.15 && naSolda) REG('ferrugem', P, 1.8);
      if (noTanque) REG('tanque', V(X.TANQUE, 1, 1.6), 3); if (kCh > 0.1) REG('choque', V(X.TANQUE, 1, 1.4), 2.4); if (noTanque && t > tt.choque) REG('tinta', V(X.TANQUE, 1, 1), 2.4);
      if (est('d1', 'forno') && t > tt.d1 + 0.2) REG('cor', P, 1.9); if (est('forno', 'd2')) REG('forno', V(X.FORNO, 2.2, 0), 2.8);
      if (t >= C('d2') && t < C('d3') && kFora > 0.05) REG('portas', V(X.MONT, lerp(1.0, 3.4, clamp(kFora * 1.7 - 0.7)), 1.2), 1.6); if (t > tt.voltam - 0.2 && t < C('chuva')) REG('portas', V(X.MONT, 1.4, 1.2), 1.7);
      if (noD3) { REG('pessoal', V((lx + ex) / 2, 1.1, 2), 2.7); REG('bancos', bancos[0].g.position.clone().add(bancos[1].g.position).multiplyScalar(0.5).add(V(0, 0.4, 0)), 1.0); }
      if (noE && t < tt.e2) REG('motor', V(xc + 1.3, yMot + 0.35, 0), 0.7); if (kAl > 0.2) REG('casamento', V(X.MONT + 0.2, 4.15, 1.5), 1.1);
      if (kRoda > 0.05 && noE) REG('rodas', V(xc, yc + 0.4, 1.1), 1.7);
      if (naChuva && kChu > 0.1) REG('chuva', V(X.CHUVA, 1.9, 0), 2.6);
      if (kKey > 0.2) REG('chave', V(107.6, 3.35, 1.3), 1.0); if (kFar > 0.1 && t < C('q1')) REG('farol', V(xc + 2.1, 0.8, 0), 0.8);
      if (noF2) { REG('fila', fila[0].w.position.clone().add(V(0, 0.8, 0)), 2.0); REG('relogio', V(X.PORTAL, 5.95, 0), 1.0); }
      if (gVol.visible) REG('volante', gVol.position, 0.7); if (gBan.visible) REG('carona', gBan.position.clone().add(V(0, 0.6, 0)), 0.7);
    },
  };
}
