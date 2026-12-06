// "Como é feito um carro": a fábrica inteira é desenhada aqui. O plano.json só tem a câmera, os sons,
// o rebobinar e os nomes (eventos falsos) que a conferência cobra.
//
// Um palco só: a linha de montagem é uma reta no eixo z e o carro anda para +z (na direção da câmera).
// Estações, de trás para a frente: rolo de aço (z −105), prensa (−96), solda (−82), parada (−72), tanque de
// tinta (−62), cabine de pintura (−41,5), forno (−34), montagem final (−6), chuva (+7) e a saída (18,1), com o
// portal do relógio em 14,5. Atrás da linha (x de 6 a 40) fica o pátio com a fila de centenas de carros.
// A câmera fica sempre do lado −x: a direção de tela não muda (o carro vem para a frente e para a direita).
// Tudo aqui é função do tempo t (os quadros saem em qualquer ordem).
//
// Nomes registrados para a conferência: carro, pecas, fila, linha, rolo, trezentos, prensa, chapa, porta, teto,
// capo, robos, carroceria, solda, ferrugem, tanque, eletricidade, tinta, cor, forno, portas, bancos, motor,
// casamento, rodas, chuva, relogio, cores.
import { criarCarro, geoSimples, geoIcone, yTopo } from './carro.js';
import { kit, criarPiso, criarRolo, criarPrensa, criarRobo, criarTanque, criarTrilho, criarGancho, criarEstrado, criarCabine, criarForno, criarElevador, criarChuveiro, criarPortal } from './fabrica.js';
import { criarCaminho } from './fila.js';
import { linhaGorda } from '../../linhas.js';
import { CURVAS } from '../../camera.js';

export function montar({ THREE, scene, camera, W, H, tempo, registrar }) {
  // ---------- ajudantes ----------
  const PI = Math.PI;
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const suave = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
  const entre = (t, a, b) => clamp((t - a) / (b - a));
  const lerp = (a, b, e) => a + (b - a) * e;
  const pop = (x) => { x = clamp(x); const c = 2.0; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
  const janela = (t, a, b, din = 0.3, dout = 0.3) => suave(entre(t, a, a + din)) * (1 - suave(entre(t, b, b + dout)));
  const hash = (i) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const T = (x) => tempo(x, 'extra');
  const CS = CURVAS.suave;                              // a mesma curva dos planos de câmera: o carro anda junto com ela
  const ease = (t, a, b) => CS(entre(t, a, b));
  const bezier = (a, b, c, d, e) => { const u = 1 - e; return a.clone().multiplyScalar(u * u * u).addScaledVector(b, 3 * u * u * e).addScaledVector(c, 3 * u * e * e).addScaledVector(d, e * e * e); };
  const kt = kit(THREE);
  const { mat, basico, malha, caixa, tela, radial, grupo } = kt;
  const EIXO_Y = V(0, 1, 0);

  // ---------- os tempos, presos à fala ----------
  const tt = {};
  for (const [n, v] of Object.entries({
    a12: 'A1.2', a2: 'A2', solta: 'A2:solta', volta: 'A3:volta',
    b1: 'B1', b13: 'B1.3', b14: 'B1.4',
    b2: 'B2', bate: 'B2:bate', mil: 'B2:mil', vira: 'B2:vira', porta: 'B2:porta', teto: 'B2:teto', capo: 'B2:capo',
    b3: 'B3', juntam: 'B3:juntam', b33: 'B3.3', b3fim: 'B3.fim',
    c1: 'C1', enferruja: 'C1:enferruja',
    c2: 'C2', mergulha: 'C2:mergulha', c24: 'C2.4', gruda: 'C2:gruda', c26: 'C2.6', c2fim: 'C2.fim',
    c32: 'C3.2', c33: 'C3.3', forno: 'C3:forno',
    d1: 'D1', d12: 'D1.2', tiram: 'D1:tiram', d14: 'D1.4', d15: 'D1.5',
    d2: 'D2', encaixa: 'D2:encaixa', d24: 'D2.4', casamento: 'D2:casamento',
    rodas: 'D3:rodas', d32: 'D3.2', voltam: 'D3:voltam',
    e1: 'E1', e12: 'E1.2', e13: 'E1.3', e14: 'E1.4',
    e2: 'E2', e22: 'E2.2', e23: 'E2.3', todo: 'E2:todo',
    q1: 'Q1', q12: 'Q1.2',
  })) tt[n] = T(v);

  // ---------- o salão: fundo, névoa, reflexos e luzes ----------
  scene.children.filter((o) => o.isPoints).forEach((o) => { o.visible = false; });           // sem estrelas: é uma fábrica
  scene.children.filter((o) => o.isAmbientLight).forEach((o) => { o.intensity = 0.12; });
  const FUNDO = new THREE.Color('#06080C');
  scene.background = FUNDO;
  scene.fog = new THREE.Fog(FUNDO, 40, 150);
  const amb = tela(1024, 512, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#36404F'); gr.addColorStop(0.42, '#1B212B'); gr.addColorStop(0.55, '#0E1117'); gr.addColorStop(1, '#07090C');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = '#FFFFFF'; for (let i = 0; i < 16; i++) g.fillRect(i * 64 + 8, 46 + (i % 3) * 16, 46, 12);       // as luzes do teto refletidas
    g.fillStyle = 'rgba(205,222,255,0.18)'; g.fillRect(0, 204, w, 9);          // faixas fracas perto do horizonte (o estouro do capô vinha do contorno baixo, não daqui)
    g.fillStyle = 'rgba(255,196,128,0.12)'; g.fillRect(0, 236, w, 5);
  });
  amb.mapping = THREE.EquirectangularReflectionMapping; scene.environment = amb;
  const hemi = new THREE.HemisphereLight(0xc4d4ee, 0x2a2622, 0.55); scene.add(hemi);
  const sol = new THREE.DirectionalLight(0xfff2e2, 1.7); sol.position.set(-17, 50, 12); scene.add(sol);
  const rim = new THREE.DirectionalLight(0x9fc3ff, 0.8); rim.position.set(30, 50, -30); scene.add(rim);   // contorno alto: a 25° de altura ele refletia no capô e estourava de branco
  const luzH = new THREE.PointLight(0xffffff, 0, 7, 2); scene.add(luzH);          // acompanha a carroceria
  const luzQ = new THREE.PointLight(0xffffff, 0, 7, 2); scene.add(luzQ);          // arco elétrico, forno, cabine

  // ---------- texturas ----------
  const texPonto = radial([[0, 'rgba(255,255,255,1)'], [0.35, 'rgba(255,255,255,0.85)'], [0.6, 'rgba(255,255,255,0.25)'], [1, 'rgba(255,255,255,0)']]);
  const texBrilho = radial([[0, 'rgba(255,255,255,1)'], [0.25, 'rgba(255,255,255,0.5)'], [1, 'rgba(255,255,255,0)']]);
  const texEstrela = tela(64, 64, (g) => {
    g.translate(32, 32); const r = g.createRadialGradient(0, 0, 0, 0, 0, 30); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.2, 'rgba(255,255,255,0.55)'); r.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = r; g.fillRect(-32, -32, 64, 64); g.fillStyle = 'rgba(255,255,255,0.95)';
    for (const a of [0, PI / 2]) { g.save(); g.rotate(a); g.beginPath(); g.moveTo(-31, 0); g.lineTo(0, -2.4); g.lineTo(31, 0); g.lineTo(0, 2.4); g.closePath(); g.fill(); g.restore(); }
  });
  const sprite = (tex, cor, pai) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color: new THREE.Color(cor), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); s.visible = false; (pai || scene).add(s); return s; };
  function nuvemPontos(n, tam, pai, tex = texPonto) {
    const geo = new THREE.BufferGeometry(); const pos = new Float32Array(n * 3), cor = new Float32Array(n * 3);
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(cor, 3));
    const m = new THREE.Points(geo, new THREE.PointsMaterial({ size: tam, map: tex, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true }));
    m.frustumCulled = false; m.visible = false; (pai || scene).add(m);
    return { m, pos, cor, n, sujo() { geo.attributes.position.needsUpdate = true; geo.attributes.color.needsUpdate = true; } };
  }

  // ---------- o chão, as colunas e o teto ----------
  const piso = criarPiso(kt, { z0: -112, z1: 44 }); scene.add(piso.g);
  for (const z of [-105, -96, -82, -72, -62, -41.5, -34, -6, 7, 18.1]) piso.poca(0, z, 2.8, 3.6, '#6E86B4', 0.2);
  const mCol = mat('#232A36', { roughness: 0.7 });
  for (let z = -110; z <= 44; z += 12) caixa(4.25, 4.75, 0, 10, z - 0.25, z + 0.25, mCol, scene);
  const forro = grupo(scene);                                                  // o teto some quando a câmera sobe acima dele
  for (const x of [-2.2, 2.2]) caixa(x - 0.14, x + 0.14, 9.7, 9.76, -116, 46, basico('#DCE6FA'), forro);
  for (let z = -110; z <= 44; z += 12) caixa(-8, 4.75, 9.9, 10.3, z - 0.15, z + 0.15, mat('#161B24', { roughness: 0.8 }), forro);

  // ---------- as estações ----------
  const ZSOLDA = -82, ZPARADA = -72, ZTANQUE = -62, ZCABINE = -41.5, ZFORNO = -34, ZMONT = -6, ZCHUVA = 7, ZSAIDA = 18.1, ZPORTAL = 14.5;
  const rolo = criarRolo(kt); rolo.g.position.z = -105; scene.add(rolo.g);
  const prensa = criarPrensa(kt); prensa.g.position.z = -96; scene.add(prensa.g);
  const robos = [[2.0, -84.0], [2.0, -82.0], [2.0, -80.0], [-2.0, -84.8]].map(([x, z]) => { const r = criarRobo(kt); r.g.position.set(x, 0, z); scene.add(r.g); return { ...r, base: V(x, 0, z) }; });
  const tanque = criarTanque(kt); tanque.g.position.z = ZTANQUE; scene.add(tanque.g);
  scene.add(criarTrilho(kt, -77, -1).g);
  const gancho = criarGancho(kt); scene.add(gancho.g);
  const estrado = criarEstrado(kt); scene.add(estrado.g);
  const cabine = criarCabine(kt); cabine.g.position.z = ZCABINE; scene.add(cabine.g);
  const pintores = [[2.15, -43.0], [2.15, -40.0], [-2.15, -44.3]].map(([x, z]) => { const r = criarRobo(kt, { cor: '#E9EDF2', tipo: 'pintura' }); r.g.position.set(x, 0, z); scene.add(r.g); return { ...r, base: V(x, 0, z) }; });
  const forno = criarForno(kt); forno.g.position.z = ZFORNO; scene.add(forno.g);
  const elevador = criarElevador(kt); elevador.g.position.z = ZMONT; scene.add(elevador.g);
  piso.risco(-0.86, 0.86, ZMONT - 2.03, ZMONT + 2.03, '#07090D', 0.96);                       // a tampa do poço do elevador
  for (const [x0, x1, za, zb] of [[-0.9, 0.9, ZMONT - 2.07, ZMONT - 2.03], [-0.9, 0.9, ZMONT + 2.03, ZMONT + 2.07], [-0.9, -0.86, ZMONT - 2.03, ZMONT + 2.03], [0.86, 0.9, ZMONT - 2.03, ZMONT + 2.03]]) piso.risco(x0, x1, za, zb, '#B98D22', 0.9);
  const chuveiro = criarChuveiro(kt); chuveiro.g.position.z = ZCHUVA; scene.add(chuveiro.g);
  const portal = criarPortal(kt); portal.g.position.z = ZPORTAL; scene.add(portal.g);
  // o cavalete das portas, do outro lado da linha na montagem final
  const rack = grupo(scene, [0, 0, ZMONT]); const mRack = mat('#3A4458', { roughness: 0.6 });
  caixa(2.7, 3.95, 0, 0.5, -1.15, 0.55, mRack, rack);
  for (const z of [-1.15, 0.55]) caixa(3.85, 3.95, 0.5, 2.05, z - 0.05, z + 0.05, mRack, rack);
  caixa(3.85, 3.95, 1.95, 2.05, -1.15, 0.55, mRack, rack);

  // ---------- o carro herói (a carroceria muda de aço para ferrugem, fundo cinza e cor dentro do shader) ----------
  const U = { uInv: { value: new THREE.Matrix4() }, uRust: { value: 0 }, uCoat: { value: 0 }, uPintaZ: { value: -9 }, uCor: { value: new THREE.Color('#E5322D') } };
  const mHeroi = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3, metalness: 0.3, envMapIntensity: 1.0 });
  mHeroi.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform mat4 uInv;\nvarying vec3 vPC;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvPC = (uInv * modelMatrix * vec4(transformed, 1.0)).xyz;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
uniform float uRust, uCoat, uPintaZ; uniform vec3 uCor; varying vec3 vPC;
float h3(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float vn(vec3 x){ vec3 i = floor(x), f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(h3(i), h3(i + vec3(1,0,0)), f.x), mix(h3(i + vec3(0,1,0)), h3(i + vec3(1,1,0)), f.x), f.y),
             mix(mix(h3(i + vec3(0,0,1)), h3(i + vec3(1,0,1)), f.x), mix(h3(i + vec3(0,1,1)), h3(i + vec3(1,1,1)), f.x), f.y), f.z); }
float fbm(vec3 p){ return 0.5 * vn(p) + 0.25 * vn(p * 2.03 + 1.7) + 0.125 * vn(p * 4.01 + 3.1); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
float nF = fbm(vPC * 3.2);
float ferr = uRust * smoothstep(0.62 - 0.36 * uRust, 0.70 - 0.36 * uRust, nF + 0.12 * vn(vPC * 21.0));
vec3 cFerr = mix(vec3(0.34, 0.14, 0.05), vec3(0.66, 0.32, 0.11), vn(vPC * 13.0));
float nC = fbm(vPC * 2.4 + 5.3);
float coat = smoothstep(nC - 0.05, nC + 0.05, uCoat * 1.15 - 0.05);
float pinta = smoothstep(uPintaZ - 0.07, uPintaZ + 0.07, vPC.z + 0.09 * (vn(vPC * 9.0) - 0.5));
vec3 cAco = vec3(0.70, 0.74, 0.79) * (0.93 + 0.07 * vn(vPC * 40.0));
vec3 base = mix(cAco, cFerr, ferr);
base = mix(base, vec3(0.20, 0.23, 0.28), coat);
base = mix(base, uCor, pinta);
diffuseColor.rgb = base;
float kMetal = mix(mix(0.62, 0.05, ferr), 0.0, coat); kMetal = mix(kMetal, 0.28, pinta);
float kRough = mix(mix(0.3, 0.92, ferr), 0.6, coat); kRough = mix(kRough, 0.22, pinta);`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = kRough;')
      .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nmetalnessFactor = kMetal;');
  };
  mHeroi.customProgramCacheKey = () => 'carro-heroi-1';
  const heroi = criarCarro(THREE, { mCorpo: mHeroi, corPlastico: '#E5322D' });
  heroi.M.vidro.opacity = 0.62;
  scene.add(heroi.raiz);
  const P = heroi.P;
  for (const g of Object.values(P)) g.userData.casa0 = g.position.clone();
  heroi.raiz.updateMatrixWorld(true);
  const centro = {};
  for (const [n, g] of Object.entries(P)) { const b = new THREE.Box3().setFromObject(g); centro[n] = b.isEmpty() ? g.position.clone() : b.getCenter(new THREE.Vector3()); }
  const PORTAS = ['portaFE', 'portaTE', 'portaFD', 'portaTD'];
  const TREM = ['motor', 'eixoF', 'eixoT', 'escape', 'tanqueC'];

  // a explosão das peças (A1): cada peça sai na direção do próprio centro, com um giro
  const EXPL = {};
  Object.keys(P).forEach((n, i) => {
    const c = centro[n].clone().sub(V(0, 0.75, 0)); if (c.length() < 0.25) c.set(hash(i) - 0.5, 0.8, hash(i + 9) - 0.5);
    c.normalize(); c.y = c.y * 0.8 + 0.4; c.normalize();
    EXPL[n] = { d: c.multiplyScalar(1.5 + 1.3 * hash(i * 3 + 1)), r: V(hash(i * 5) - 0.5, hash(i * 7) - 0.5, hash(i * 11) - 0.5).multiplyScalar(1.3) };
  });
  // e a nuvem de peças pequenas (parafusos, presilhas): "trinta mil peças"
  const NB = 1300, BITS = [];
  const bits = new THREE.InstancedMesh(new THREE.BoxGeometry(0.075, 0.035, 0.11), mat('#FFFFFF', { roughness: 0.45, metalness: 0.5 }), NB);
  bits.frustumCulled = false; bits.visible = false; scene.add(bits);
  const corBit = ['#9AA3AF', '#5A626E', '#15171C', '#C8763A', '#E5322D', '#D7DCE4', '#2F7BD6', '#F2B90F'].map((c) => new THREE.Color(c));
  for (let i = 0; i < NB; i++) {
    const a = hash(i * 1.3) * 2 * PI, u = hash(i * 2.1) * 2 - 1, rr = 2.3 + 2.7 * Math.pow(hash(i * 3.7), 0.7), q = Math.sqrt(1 - u * u);
    const ini = V((hash(i * 4.1) - 0.5) * 1.5, 0.3 + hash(i * 5.3) * 1.0, (hash(i * 6.7) - 0.5) * 3.6);
    const fim = ini.clone().add(V(q * Math.cos(a), u * 0.75 + 0.3, q * Math.sin(a)).multiplyScalar(rr)); fim.y = Math.max(0.15, fim.y);
    BITS.push({ ini, fim, giro: V(hash(i) * 7, hash(i + 1) * 7, hash(i + 2) * 7), esc: 0.6 + 0.9 * hash(i * 8.9), atraso: hash(i * 9.7) * 0.22 });
    bits.setColorAt(i, corBit[Math.floor(hash(i * 10.3) * corBit.length)]);
  }

  // ---------- a fila: 4 carros detalhados perto da saída e centenas de carros simples ----------
  const PALETA = ['#E5322D', '#F2B90F', '#2F7BD6', '#F4F5F7', '#2BAA6B', '#1C1F26', '#FF7A1A', '#8E9AAB', '#7B4FD8'].map((c) => new THREE.Color(c));
  const C_ACO = new THREE.Color('#B8C0CA'), C_FUNDO = new THREE.Color('#3B4350');
  const DET = [0, 1, 2, 3].map(() => { const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.26, metalness: 0.3, envMapIntensity: 1.0 }); const c = criarCarro(THREE, { mCorpo: m }); c.M.vidro.opacity = 0.62; c.mC = m; c.raiz.visible = false; scene.add(c.raiz); return c; });
  const caminho = criarCaminho({ DX: 2.4, R: 1.2 });
  const PASSO = 5.55, NCAR = Math.floor(caminho.sSaida / PASSO) + 1, NRODA = 16;
  const gs = geoSimples(THREE);
  const filaC = new THREE.InstancedMesh(gs.corpo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.32, metalness: 0.25, side: THREE.DoubleSide, envMapIntensity: 1.2 }), NCAR);
  const filaR = new THREE.InstancedMesh(gs.rodas, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.7 }), NRODA);
  const filaE = new THREE.InstancedMesh(new THREE.BoxGeometry(1.5, 0.1, 3.5), mat('#2B323E', { roughness: 0.8 }), NCAR);
  for (const m of [filaC, filaR, filaE]) { m.frustumCulled = false; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(m); }
  for (let i = 0; i < NCAR; i++) filaC.setColorAt(i, C_ACO);
  for (let i = 0; i < NRODA; i++) filaR.setColorAt(i, new THREE.Color(1, 1, 1));
  const ZERO = new THREE.Matrix4().makeScale(0, 0, 0);
  const pocasPatio = [];
  for (let j = 0; j < caminho.N; j++) pocasPatio.push(piso.poca(caminho.X0 + caminho.DX * j, (caminho.ZA + caminho.ZB) / 2, 1.0, (caminho.ZB - caminho.ZA) / 2 + 1.5, '#7FA0D8', 0));
  for (let j = 0; j <= caminho.N; j++) { const x = caminho.X0 + caminho.DX * (j - 0.5); piso.risco(x - 0.03, x + 0.03, caminho.ZA - 1, caminho.ZB + 1, '#2E3A50', 0.9); }

  // um "minuto" de fábrica = um carro anda uma vaga. No começo (A2) e no fim (E2 em diante)
  const TICK_A = [0, 1, 2, 3].map((i) => tt.solta + 0.69 * i);
  const TICK_E = Array.from({ length: 9 }, (_, i) => tt.todo + 0.66 * i);
  function avanco(t) {
    let a = 0;
    if (t < tt.e2) { for (const s of TICK_A) a += ease(t, s, s + 0.55); return a * (1 - ease(t, tt.volta, tt.volta + 0.45)); }   // o rebobinar devolve todos
    for (const s of TICK_E) a += ease(t, s, s + 0.55); return a;
  }
  // a fila some numa onda quando a fita volta e reaparece em "centenas"
  function escFila(sig, t) {
    if (t < tt.e2) { const tv = tt.volta + 0.36 + 0.7 * clamp(sig / 60); return 1 - ease(t, tv, tv + 0.3); }
    const ta = tt.e23 + 0.02 + 0.9 * clamp(sig / 110); return pop(entre(t, ta, ta + 0.32));
  }

  // ---------- o caminho da carroceria pela fábrica ----------
  // trechos em que a carroceria anda junto com a câmera (os planos de câmera usam os mesmos tempos e a mesma curva)
  const TRANS = [
    ['C1', 'C1.2', -82, -72], ['C2', 'C2.2', -72, -62], ['C2.fim', 'C3.2', -62, -41.5], ['C3.3', 'D1', -41.5, -34], ['D1', 'D1.2', -34, -6], ['E1', 'E1.2', -6, 7], ['E2', 'E2.2', 7, 18.1],
  ].map(([de, ate, z0, z1]) => ({ t0: T(de), t1: T(ate), z0, z1 }));
  function zCorpo(t) {
    let z = ZSOLDA;
    for (const r of TRANS) { if (t >= r.t1) z = r.z1; else if (t >= r.t0) return lerp(r.z0, r.z1, ease(t, r.t0, r.t1)); else return z; }
    return z;
  }
  // o gancho: desce aberto em volta da carroceria, fecha, levanta, mergulha no tanque, sobe, vai à cabine e ao forno,
  // levanta para o motor entrar por baixo, desce o carro no chão e solta
  const G = { desce: [22.4, 23.0], fecha: [23.05, 23.4], sobe: [tt.c2, tt.c2 + 0.44], mergulha: [tt.mergulha, tt.mergulha + 0.62], emerge: [tt.c26 + 0.24, tt.c26 + 0.94], baixa: [29.75, 30.3], motor: [tt.d2 - 0.55, tt.d2], chao: [tt.rodas + 0.3, tt.rodas + 0.75], solta: [tt.rodas + 0.9, tt.rodas + 1.15], sai: [tt.rodas + 1.15, tt.rodas + 1.7] };
  function ganchoEm(t) {
    let alt = 1.9;
    alt = lerp(alt, 0, ease(t, ...G.desce)); alt = lerp(alt, 2.3, ease(t, ...G.sobe)); alt = lerp(alt, 0.15, ease(t, ...G.mergulha));
    alt = lerp(alt, 2.3, ease(t, ...G.emerge)); alt = lerp(alt, 0.3, ease(t, ...G.baixa)); alt = lerp(alt, 1.75, ease(t, ...G.motor));
    alt = lerp(alt, 0, ease(t, ...G.chao)); alt = lerp(alt, 1.9, ease(t, ...G.sai));
    return { alt, aberto: 1 - ease(t, ...G.fecha) + ease(t, ...G.solta) };
  }
  const pendurado = (t) => t >= G.fecha[1] && t < G.solta[0];
  const yCorpo = (t) => (pendurado(t) ? ganchoEm(t).alt : 0) - 0.035 * Math.sin(PI * entre(t, G.chao[1], G.chao[1] + 0.3));
  // o elevador que traz o motor: sobe do poço, ergue a mesa até encaixar e volta para o poço
  const yPoco = (t) => lerp(-1.3, 0, ease(t, ...G.motor)) - 1.3 * ease(t, tt.d24 + 0.95, tt.d24 + 1.6);
  const yMesa = (t) => { let y = 0.5; y = lerp(y, 1.97, ease(t, tt.d2 + 0.05, tt.encaixa)); return lerp(y, 0.5, ease(t, tt.d24, tt.d24 + 0.9)); };
  // a carroceria na fila (antes da fita voltar e depois que sai do teste de chuva) ou na fábrica
  const O = {};
  function poseRaiz(t, R) {
    if (t < 7.6 || t >= tt.e22) { const a = avanco(t); caminho.em(caminho.sSaida + a * PASSO, O); R.x = O.x; R.z = O.z; R.ang = O.ang; R.y = 0; R.dist = O.z; R.na = true; return R; }
    R.x = 0; R.z = zCorpo(t); R.ang = 0; R.y = yCorpo(t); R.dist = R.z; R.na = false; return R;
  }

  // ---------- B1: os 300 carros que saem de um rolo ----------
  const icone = new THREE.InstancedMesh(geoIcone(THREE), basico('#FFD166', { side: THREE.DoubleSide }), 300);
  icone.frustumCulled = false; icone.visible = false; scene.add(icone);
  const C300 = V(0, 6.1, -104.2);

  // ---------- B2: a chapa e as peças que a prensa faz ----------
  const chapa = caixa(-0.95, 0.95, 1.12, 1.145, -0.62, 0.62, mat('#C2CBD6', { roughness: 0.3, metalness: 0.7 }), scene);
  const brilhoPrensa = sprite(texBrilho, '#FFF4D6'); brilhoPrensa.position.set(0, 1.25, -95.3);
  const SLAM = [tt.bate, tt.vira, tt.teto - 0.24, tt.capo - 0.24];
  function golpe(t) { let g = 0; for (const s of SLAM) { if (t < s - 0.14 || t > s + 0.6) continue; g = Math.max(g, t < s ? Math.pow(entre(t, s - 0.14, s), 2) : 1 - ease(t, s + 0.06, s + 0.6)); } return g; }
  const AZP = -20 * (PI / 180), FP = V(Math.sin(AZP), 0, Math.cos(AZP)), RP = V(Math.cos(AZP), 0, -Math.sin(AZP));   // eixos da câmera da prensa
  const VITRINE = V(0, 3.05, -96).addScaledVector(FP, 2.6);
  const CARTAS = [
    { nome: 'porta', src: 'portaFE', slam: SLAM[1], sai: tt.porta, deitada: new THREE.Euler(0, 0, PI / 2), carta: new THREE.Euler(0, AZP - PI / 2, 0, 'YXZ'), fim: VITRINE.clone().add(V(0, 1.35, 0)).addScaledVector(RP, -0.92) },
    { nome: 'teto', src: 'teto', slam: SLAM[2], sai: tt.teto, deitada: new THREE.Euler(0, PI / 2, 0), carta: new THREE.Euler(1.15, AZP, 0, 'YXZ'), fim: VITRINE.clone().add(V(0, 1.35, 0)).addScaledVector(RP, 0.92) },
    { nome: 'capo', src: 'capo', slam: SLAM[3], sai: tt.capo, deitada: new THREE.Euler(0, 0, 0), carta: new THREE.Euler(1.05, AZP, 0, 'YXZ'), fim: VITRINE.clone().add(V(0, 0.05, 0)) },
  ];
  for (const c of CARTAS) {
    const w = new THREE.Group(); w.visible = false; scene.add(w);
    const cl = P[c.src].clone(true); if (cl.children[2]) cl.children[2].visible = false;    // a porta sai da prensa sem vidro nem maçaneta
    cl.position.copy(P[c.src].userData.casa0).sub(centro[c.src]); w.add(cl);
    c.w = w; c.qDeitada = new THREE.Quaternion().setFromEuler(c.deitada); c.qCarta = new THREE.Quaternion().setFromEuler(c.carta);
  }

  // ---------- B3: os pontos de solda ----------
  const SEAMS = [];
  for (const s of [1, -1]) {
    SEAMS.push({ id: 'soleira' + s, a: [s * 0.905, 0.27, -1.08], b: [s * 0.905, 0.27, 0.76], n: [s, 0, 0] });
    SEAMS.push({ id: 'cintura' + s, a: [s * 0.912, 0.955, -1.86], b: [s * 0.912, 0.955, 0.92], n: [s, 0, 0] });
    SEAMS.push({ id: 'teto' + s, a: [s * 0.79, 1.452, -1.26], b: [s * 0.79, 1.48, 0.32], n: [s * 0.4, 1, 0] });
    SEAMS.push({ id: 'colunaA' + s, a: [s * 0.9, 0.965, 0.92], b: [s * 0.79, 1.43, 0.37], n: [s, 0.3, 0.3] });
    SEAMS.push({ id: 'colunaB' + s, a: [s * 0.91, 0.37, -0.262], b: [s * 0.81, 1.41, -0.262], n: [s, 0, 0] });
    SEAMS.push({ id: 'colunaC' + s, a: [s * 0.9, 0.99, -1.84], b: [s * 0.79, 1.41, -1.3], n: [s, 0.3, -0.3] });
  }
  SEAMS.push({ id: 'parabrisa', a: [-0.8, 0.952, 0.95], b: [0.8, 0.952, 0.95], n: [0, 1, 0.4] });
  SEAMS.push({ id: 'traseira', a: [-0.8, 1.0, -1.88], b: [0.8, 1.0, -1.88], n: [0, 0.6, -1] });
  const S_ID = Object.fromEntries(SEAMS.map((s) => [s.id, s]));
  for (const s of SEAMS) { s.A = V(...s.a); s.B = V(...s.b); s.N = V(...s.n).normalize(); s.L = s.A.distanceTo(s.B); }
  // quem solda o quê: três robôs do outro lado e um atrás; as costuras do lado de cá correm sozinhas (mais robôs fora de quadro)
  const FILAS = [['colunaC1', 'traseira', 'cintura1'], ['teto1', 'colunaB1', 'soleira1'], ['colunaA1', 'parabrisa'], ['colunaC-1', 'teto-1']];
  const W0 = tt.b33 + 0.02, W1 = tt.b3fim - 0.1;
  FILAS.forEach((fila, r) => {
    const tot = fila.reduce((a, id) => a + S_ID[id].L, 0), dt = W1 - W0 - 0.14 * (fila.length - 1);
    let t0 = W0; for (const id of fila) { const s = S_ID[id]; s.t0 = t0; s.t1 = t0 + (dt * s.L) / tot; s.robo = r; t0 = s.t1 + 0.14; }
  });
  SEAMS.filter((s) => s.t0 === undefined).forEach((s, i) => { s.t0 = W0 + 0.1 + 0.25 * hash(i * 3.3); s.t1 = Math.min(W1, s.t0 + s.L / 1.2); });
  const DOTS = [];
  for (const s of SEAMS) { const n = Math.max(2, Math.round(s.L / 0.055)); for (let i = 0; i <= n; i++) { const e = i / n; DOTS.push({ p: s.A.clone().lerp(s.B, e).addScaledVector(s.N, 0.014), tw: lerp(s.t0, s.t1, e), N: s.N }); } }
  const solda = nuvemPontos(DOTS.length, 0.1, heroi.raiz);
  DOTS.forEach((d, i) => d.p.toArray(solda.pos, i * 3)); solda.sujo();
  const NF = 3, faisca = nuvemPontos(DOTS.length * NF, 0.06, heroi.raiz);
  const FAISCAS = [];
  DOTS.forEach((d, i) => { for (let j = 0; j < NF; j++) { const h1 = hash(i * 7.1 + j), h2 = hash(i * 3.9 + j * 5), h3 = hash(i * 1.7 + j * 11); FAISCAS.push({ p: d.p, tw: d.tw + 0.02 * j, v: d.N.clone().multiplyScalar(1.0 + 1.6 * h1).add(V((h2 - 0.5) * 1.6, 0.6 + 1.4 * h3, (h1 - 0.5) * 1.6)), vida: 0.3 + 0.25 * h2 }); } });
  const posRobo = (s, t) => s.A.clone().lerp(s.B, entre(t, s.t0, s.t1));

  // ---------- C2: respingo, arcos elétricos, grãos de tinta, brilhos nos cantinhos e pingos ----------
  const NIV = tanque.NIV;
  let tRespingo = G.mergulha[0];
  for (let t = G.mergulha[0]; t < G.mergulha[1]; t += 0.002) if (ganchoEm(t).alt + 0.22 <= NIV) { tRespingo = t; break; }
  const RESP = []; for (let i = 0; i < 90; i++) { const a = hash(i * 2.3) * 2 * PI, h = hash(i * 5.1); RESP.push({ p: V(Math.cos(a) * 1.05, NIV, ZTANQUE + Math.sin(a) * 2.2), v: V(Math.cos(a) * (0.6 + 1.4 * h), 2.2 + 2.0 * hash(i * 7.7), Math.sin(a) * (0.5 + 1.2 * h)), t0: tRespingo + 0.12 * hash(i * 9.1) }); }
  const respingo = nuvemPontos(RESP.length, 0.09);
  const tampaPos = tanque.tampa.geometry.attributes.position, tampaZ0 = Float32Array.from(tampaPos.array);
  const arcos = tanque.hastes.map(() => { const l = linhaGorda([V(0, 0, 0), V(0, 1, 0)], { cor: '#B4F0FF', largura: 3.2, aditiva: true, W, H }); l.visible = false; scene.add(l); return l; });
  const NG = 420, GRAOS = [];
  for (let i = 0; i < NG; i++) {
    const ini = V((hash(i * 1.1) - 0.5) * 2.9, 0.1 + hash(i * 2.2) * 1.55, (hash(i * 3.3) - 0.5) * 6.8);
    const d = V(hash(i * 4.4) - 0.5, (hash(i * 5.5) - 0.3) * 0.8, (hash(i * 6.6) - 0.5) * 0.7).normalize();
    const k = Math.min(0.92 / Math.abs(d.x || 1e-3), 0.65 / Math.abs(d.y || 1e-3), 2.05 / Math.abs(d.z || 1e-3));
    GRAOS.push({ ini, fim: d.multiplyScalar(k).add(V(0, 0.82, 0)), t0: tt.gruda + 0.4 * hash(i * 7.7) });
  }
  const graos = nuvemPontos(NG, 0.085, heroi.raiz);
  graos.m.material.depthTest = false;                                          // os grãos aparecem através do vidro e da tinta do tanque
  const CANTOS = [[-0.912, 0.95, 0.77], [-0.912, 0.35, 0.77], [-0.912, 0.95, -1.1], [-0.912, 0.34, -1.1], [-0.82, 1.38, -0.26], [-0.86, 1.2, 0.5], [-0.9, 0.75, 1.62], [-0.9, 0.75, -1.62],
    [-0.75, 1.0, 1.95], [0.75, 1.0, 1.95], [-0.62, 1.47, 0.3], [0.62, 1.47, 0.3], [-0.7, 1.42, -1.3], [-0.85, 0.3, 1.0], [-0.85, 0.3, -1.6], [-0.4, 0.75, -2.0], [0.4, 0.75, -2.0], [-0.912, 0.62, 0.2]];
  const brilhos = CANTOS.map(() => sprite(texEstrela, '#E6F7FF', heroi.raiz));
  for (const b of brilhos) b.material.depthTest = false;                       // brilham por dentro do tanque
  const PINGOS = []; for (let i = 0; i < 70; i++) PINGOS.push({ p: V((hash(i * 3.1) - 0.5) * 1.7, 0.2, (hash(i * 4.3) - 0.5) * 3.9), t0: G.emerge[0] + 0.3 + 1.1 * hash(i * 5.9) });
  const pingos = nuvemPontos(PINGOS.length, 0.05);

  // ---------- D2: as alianças do "casamento" ----------
  const aliancas = grupo(scene, [0, 0, 0]);
  const mOuro = mat('#FFD166', { roughness: 0.25, metalness: 0.85, emissive: new THREE.Color('#7A5A10'), emissiveIntensity: 0.6 });
  const an1 = malha(new THREE.TorusGeometry(0.38, 0.055, 14, 48), mOuro, aliancas, [-0.2, 0, 0]); an1.rotation.y = 0.5;
  const an2 = malha(new THREE.TorusGeometry(0.38, 0.055, 14, 48), mOuro, aliancas, [0.2, 0, 0]); an2.rotation.set(PI / 2, 0.5, 0);
  aliancas.visible = false;

  // ---------- E1: a chuva ----------
  const NC = 640, CHUVA = [];
  for (let i = 0; i < NC; i++) {
    const x = (hash(i * 1.7) - 0.5) * 3.8, z = (hash(i * 2.9) - 0.5) * 6.4;
    const dentro = Math.abs(x) < 0.82 ? yTopo(z) : Math.abs(x) < 0.95 && Math.abs(z) < 1.95 ? 0.95 : 0;
    CHUVA.push({ x, z, para: dentro, fase: hash(i * 4.1) });
  }
  const gotas = new THREE.InstancedMesh(new THREE.BoxGeometry(0.013, 0.42, 0.013), basico('#CFEAFF', { transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending }), NC);
  gotas.frustumCulled = false; gotas.visible = false; scene.add(gotas);
  const NSP = 240, pingosChuva = nuvemPontos(NSP, 0.07);
  const luzCabine = new THREE.PointLight(0xffb066, 0, 2.6, 2); scene.add(luzCabine);

  // ---------- os nomes que a fala pede ----------
  const ESCALA0 = new THREE.Vector3(1, 1, 1);
  const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _s = new THREE.Vector3(), _p = new THREE.Vector3(), _e = new THREE.Euler(), R = {}, Q = {};

  function desenharFila(t, a, mostra) {
    filaC.visible = filaR.visible = filaE.visible = mostra;
    for (const d of DET) d.raiz.visible = false;
    if (!mostra) return;
    let nr = 0;
    for (let k = 0; k < NCAR; k++) {
      const sig = k - a, s = caminho.sSaida - sig * PASSO;
      const esc = s < 0 ? 0 : escFila(sig, t);
      const detalhe = k > 0 && sig > -1.25 && sig < 2.6;
      if (k === 0 || detalhe || esc < 0.002) {
        filaC.setMatrixAt(k, ZERO); filaE.setMatrixAt(k, ZERO);
        if (detalhe && esc >= 0.002) {
          const d = DET[k % 4]; caminho.em(s, O);
          d.raiz.visible = true; d.raiz.position.set(O.x, 0, O.z); d.raiz.rotation.set(0, O.ang, 0); d.raiz.scale.setScalar(esc);
          d.mC.color.copy(PALETA[k % 9]); d.M.para.color.copy(PALETA[k % 9]);
          for (const r of d.rodas) r.giro.rotation.x = O.z / 0.33;
        }
        continue;
      }
      caminho.em(s, O);
      const naLinha = s > caminho.sLinha - 4;
      _q.setFromAxisAngle(EIXO_Y, O.ang); _p.set(O.x, naLinha ? 0 : -0.1, O.z); _s.set(esc, esc, esc);
      _m.compose(_p, _q, _s); filaC.setMatrixAt(k, _m);
      if (naLinha) { filaE.setMatrixAt(k, ZERO); if (nr < NRODA) filaR.setMatrixAt(nr++, _m); filaC.setColorAt(k, PALETA[k % 9]); }
      else {
        const j = caminho.faixaDe(s);
        filaC.setColorAt(k, j >= 10 ? C_ACO : j >= 5 ? C_FUNDO : PALETA[k % 9]);
        _p.y = 0.05; _m.compose(_p, _q, _s); filaE.setMatrixAt(k, _m);
      }
    }
    for (; nr < NRODA; nr++) filaR.setMatrixAt(nr, ZERO);
    filaC.instanceMatrix.needsUpdate = filaR.instanceMatrix.needsUpdate = filaE.instanceMatrix.needsUpdate = true;
    filaC.instanceColor.needsUpdate = true;
  }

  function desenharHeroi(t, R) {
    const raiz = heroi.raiz;
    raiz.position.set(R.x, R.y, R.z); raiz.rotation.set(0, R.ang, 0);
    const vis = t < 7.6 || t >= tt.b3;
    raiz.visible = vis;
    raiz.scale.setScalar(t < 7.6 ? 1 - ease(t, 7.25, 7.55) + 1e-3 : 1);
    for (const g of Object.values(P)) { g.position.copy(g.userData.casa0); g.rotation.set(0, 0, 0); g.visible = true; }
    for (const a of heroi.acabPortas) a.visible = true;
    for (const v of heroi.vidrosQ) v.visible = true;
    for (const r of heroi.rodas) r.giro.rotation.x = R.dist / 0.33;
    heroi.M.banco.emissive.set('#FF9A4A'); heroi.M.banco.emissiveIntensity = 0.32 * janela(t, tt.e13 - 0.1, tt.e14 + 0.4, 0.3, 0.4);
    // a cor da lataria (sempre calculada: as peças que saem da prensa usam o mesmo material, com o herói escondido)
    U.uRust.value = t < 7.6 ? 0 : ease(t, tt.enferruja + 0.02, tt.enferruja + 0.75) * (1 - ease(t, tt.enferruja + 0.97, tt.enferruja + 1.37));
    U.uCoat.value = t < 7.6 ? 1 : ease(t, tt.gruda + 0.02, tt.gruda + 1.1);
    // antes da cabine nada é pintado (as peças que voam pela frente na solda passariam de z 2,4 e ficariam vermelhas)
    U.uPintaZ.value = t < 7.6 ? -9 : t < tt.c32 - 0.05 ? 9 : lerp(2.4, -2.4, ease(t, tt.c32, tt.c32 + 0.6));
    raiz.updateMatrixWorld(true);
    U.uInv.value.copy(raiz.matrixWorld).invert();
    if (!vis) return;
    const pronto = t < 7.6 || t >= tt.e1;                     // as portas de trás só terminam de voltar perto de 44,0 s
    if (t < 7.6) {
      // A1: o carro se desmonta em peças e volta a se montar
      const q = ease(t, 1.3, 2.1) * (1 - ease(t, 3.4, 4.05));
      if (q > 0) for (const [n, g] of Object.entries(P)) { const ex = EXPL[n]; g.position.addScaledVector(ex.d, q); g.rotation.set(ex.r.x * q, ex.r.y * q, ex.r.z * q); }
    } else if (!pronto) {
      // B3: a carroceria de aço se junta na solda
      const VOO = { assoalho: [tt.b3 + 0.02, tt.b3 + 0.4, V(0, 1.0, 0)], ladoE: [tt.juntam - 0.02, tt.juntam + 0.36, V(2.3, 0.6, 0)], ladoD: [tt.juntam + 0.02, tt.juntam + 0.4, V(-2.3, 0.6, 0)], teto: [tt.juntam + 0.16, tt.juntam + 0.54, V(0, 2.4, 0)],
        capo: [tt.juntam + 0.26, tt.juntam + 0.62, V(0, 1.4, 1.9)], tampa: [tt.juntam + 0.29, tt.juntam + 0.65, V(0, 1.4, -1.9)], portaFE: [tt.juntam + 0.36, tt.juntam + 0.7, V(2.5, 0.3, 0.4)],
        portaTE: [tt.juntam + 0.4, tt.juntam + 0.74, V(2.5, 0.3, -0.4)], portaFD: [tt.juntam + 0.38, tt.juntam + 0.72, V(-2.5, 0.3, 0.4)], portaTD: [tt.juntam + 0.42, tt.juntam + 0.76, V(-2.5, 0.3, -0.4)] };
      for (const [n, [a, b, off]] of Object.entries(VOO)) { P[n].visible = t >= a; P[n].position.addScaledVector(off, 1 - ease(t, a, b)); }
      // D1: as portas vão para o cavalete (as do lado de cá passam por cima do teto) e voltam em D3
      for (const n of PORTAS) posePorta(n, t, R);
      for (const a of heroi.acabPortas) a.visible = t >= tt.d32;
      // D1: painel e bancos entram pelo vão das portas; os vidros descem
      const DENTRO = { painel: [0, V(-2.6, 0.9, 0.3)], bancoD: [0.1, V(-2.6, 0.6, 0)], bancoE: [0.18, V(-2.8, 0.8, 0)], bancoT: [0.28, V(-2.6, 0.6, -0.5)] };
      for (const [n, [d, off]] of Object.entries(DENTRO)) { const a = tt.d14 + d, e = ease(t, a, a + 0.42); P[n].visible = t >= a; P[n].position.addScaledVector(off, 1 - e).add(V(0, 0.35 * Math.sin(PI * e), 0)); }
      for (const n of ['parabrisa', 'vidroTras']) { P[n].visible = t >= tt.d15; P[n].position.y += 1.1 * (1 - ease(t, tt.d15, tt.d15 + 0.32)); }
      for (const v of heroi.vidrosQ) v.visible = t >= tt.d15 + 0.08;
      // D2: o motor, os eixos e o escapamento sobem na mesa do elevador e encaixam por baixo
      const dy = t < tt.encaixa ? yPoco(t) + yMesa(t) - 0.05 - (R.y + 0.17) : 0;
      for (const n of TREM) { P[n].visible = t >= G.motor[0]; P[n].position.y += dy; }
      // D3: as rodas entram pelos lados, depois os para-choques
      heroi.rodas.forEach((r, i) => { const a = tt.rodas - 0.4 + 0.08 * i, e = ease(t, a, a + 0.42); r.g.visible = t >= a; r.g.position.x += r.g.userData.lado * 1.9 * (1 - e); r.g.position.y += 0.25 * Math.sin(PI * e); r.giro.rotation.x += 6 * (1 - e); });
      P.frente.visible = P.traseira.visible = t >= tt.rodas + 0.22;
      P.frente.position.z += 1.4 * (1 - ease(t, tt.rodas + 0.22, tt.rodas + 0.52)); P.traseira.position.z -= 1.4 * (1 - ease(t, tt.rodas + 0.24, tt.rodas + 0.54));
    }
  }
  const PORTA = { portaFE: { slot: 3.12, cz: 0.28, off: 0.0, on: 0.34 }, portaTE: { slot: 2.9, cz: -0.71, off: 0.08, on: 0.42 }, portaFD: { slot: 3.56, cz: 0.28, off: 0.16, on: 0.06 }, portaTD: { slot: 3.34, cz: -0.71, off: 0.24, on: 0.0 } };
  function posePorta(n, t, R) {
    const g = P[n], s = g.userData.lado, d = PORTA[n];
    const a0 = tt.tiram + 0.08 + d.off, u0 = tt.d32 + d.on;
    const e = ease(t, a0, a0 + 0.55) * (1 - ease(t, u0, u0 + 0.55));
    if (e <= 0) return;
    const raiz = V(R.x, R.y, R.z), casa = V(s * 0.9, 0, 0).add(raiz), rk = V(d.slot, 0.158, ZMONT - 0.3 - d.cz);
    const w = s > 0 ? casa.clone().lerp(rk, e).add(V(0, 0.45 * Math.sin(PI * e), 0)) : bezier(casa, casa.clone().add(V(-0.8, 1.6, 0)), rk.clone().add(V(0, 2.8, 0)), rk, e);
    g.position.copy(w).sub(raiz);
  }

  return {
    desenhar(t, { plano, camera: cam }) {
      // ---------- névoa e teto conforme a altura da câmera ----------
      const cy = cam.position.y;
      scene.fog.near = 34 + 2.6 * Math.max(0, cy - 3); scene.fog.far = 135 + 6 * Math.max(0, cy - 3);
      forro.visible = cy < 9.2;

      // ---------- a fila e o carro herói ----------
      const a = avanco(t);
      const mostraFila = t < 8.0 || t >= tt.e23;
      desenharFila(t, a, mostraFila);
      const kPatio = t < tt.e2 ? 0.16 * (1 - ease(t, tt.volta + 0.5, tt.volta + 1.0)) : 0;
      pocasPatio.forEach((p, j) => { p.material.opacity = t < tt.e2 ? kPatio : 0.2 * ease(t, tt.e23 + 0.1 + 0.05 * j, tt.e23 + 0.5 + 0.05 * j); });
      poseRaiz(t, R);
      desenharHeroi(t, R);

      // explosão: as peças pequenas
      const qb = ease(t, 1.3, 2.1) * (1 - ease(t, 3.4, 4.05));
      bits.visible = qb > 0.002 && t < 7.6;
      if (bits.visible) {
        for (let i = 0; i < NB; i++) {
          const b = BITS[i], e = clamp((qb - b.atraso) / (1 - b.atraso));
          _p.copy(b.ini).lerp(b.fim, e).add(V(R.x, 0, R.z)); _e.set(b.giro.x * e, b.giro.y * e, b.giro.z * e); _q.setFromEuler(_e); _s.setScalar(b.esc * Math.min(1, e * 3));
          _m.compose(_p, _q, _s); bits.setMatrixAt(i, _m);
        }
        bits.instanceMatrix.needsUpdate = true;
      }

      // ---------- B1: o rolo gira, a fita corre e os 300 ícones saem dele ----------
      const kRolo = t > 7.6 && t < 12.9 ? 1 : 0;
      rolo.bob.rotation.x = 1.1 * t; rolo.texFita.offset.y = (-1.1 * rolo.R * t) / 1.2;
      icone.visible = t > tt.b13 - 0.05 && t < tt.b2 + 0.25;
      if (icone.visible) {
        const rx = _p.setFromMatrixColumn(cam.matrixWorld, 0).clone(), uy = new THREE.Vector3().setFromMatrixColumn(cam.matrixWorld, 1);
        cam.getWorldQuaternion(_q);
        const some = 1 - ease(t, tt.b2 - 0.15, tt.b2 + 0.2);
        for (let i = 0; i < 300; i++) {
          const c = i % 12, r = Math.floor(i / 12);
          const t0 = tt.b13 + 0.62 * (r / 25) + 0.06 * hash(i), e = ease(t, t0, t0 + 0.36);
          const alvo = C300.clone().addScaledVector(rx, (c - 5.5) * 0.5).addScaledVector(uy, (r - 12) * 0.26);
          const pos = V(0, 1.55, -105).lerp(alvo, e);
          _s.setScalar(0.1 * pop(entre(t, t0, t0 + 0.4)) * some + 1e-4);
          _m.compose(pos, _q, _s); icone.setMatrixAt(i, _m);
        }
        icone.instanceMatrix.needsUpdate = true;
      }

      // ---------- B2: a prensa ----------
      const gp = golpe(t);
      prensa.martelo.position.y = lerp(prensa.Y_ALTO, prensa.Y_BAIXO, gp);
      let chapaZ = null;
      if (t > 11.5 && t < SLAM[1]) chapaZ = -96;
      for (const k of [2, 3]) if (t >= SLAM[k] - 0.3 && t < SLAM[k]) chapaZ = lerp(-97.9, -96, ease(t, SLAM[k] - 0.3, SLAM[k] - 0.16));
      chapa.visible = chapaZ !== null; if (chapa.visible) chapa.position.z = chapaZ;
      let flash = 0; for (const s of SLAM) flash = Math.max(flash, janela(t, s - 0.02, s + 0.03, 0.03, 0.18));
      brilhoPrensa.visible = flash > 0.01; brilhoPrensa.scale.setScalar(3.2 * flash); brilhoPrensa.material.opacity = flash;
      const ka = pop(entre(t, tt.mil - 0.05, tt.mil + 0.3)) * (1 - ease(t, tt.mil + 1.0, tt.mil + 1.25));
      prensa.seta.visible = ka > 0.01;
      if (prensa.seta.visible) { prensa.seta.position.y = 2.73 + 0.1 * Math.sin(t * 9); prensa.haste.scale.y = 2.1 * ka + 0.01; prensa.seta.scale.set(ka, 1, ka); prensa.ponta.scale.y = ka; }
      CARTAS.forEach((c, i) => {
        const prox = CARTAS[i + 1];
        c.w.visible = t >= c.slam && t < 17.5;
        if (!c.w.visible) return;
        const e = ease(t, c.sai, c.sai + 0.45);
        const lugar = prox ? VITRINE.clone().lerp(c.fim, ease(t, prox.sai, prox.sai + 0.4)) : c.fim;
        const deDie = V(0, 1.18, -96);
        c.w.position.copy(deDie).lerp(lugar, e).add(V(0, 0.8 * Math.sin(PI * e), 0));
        c.w.position.y += 0.04 * Math.sin(t * 2.4 + i) * e;
        c.w.quaternion.copy(c.qDeitada).slerp(c.qCarta, e);
        c.w.scale.setScalar(1 - ease(t, 17.25, 17.5) + 1e-3);
        c.e = e;
      });

      // ---------- B3: robôs, pontos de solda e faíscas ----------
      robos.forEach((rb, r) => {
        const fila = FILAS[r].map((id) => S_ID[id]);
        const desc = V(rb.base.x > 0 ? 1.0 : -1.0, 2.1, rb.base.z - ZSOLDA);       // pose de descanso (coordenadas do carro)
        let alvo;
        if (t < fila[0].t0) alvo = desc.clone().lerp(fila[0].A.clone().addScaledVector(fila[0].N, 0.3), ease(t, fila[0].t0 - 0.5, fila[0].t0));
        else if (t >= fila[fila.length - 1].t1) alvo = fila[fila.length - 1].B.clone().addScaledVector(fila[fila.length - 1].N, 0.3).lerp(desc, ease(t, fila[fila.length - 1].t1, fila[fila.length - 1].t1 + 0.4));
        else {
          for (let i = 0; i < fila.length; i++) {
            const s = fila[i];
            if (t < s.t1) { alvo = t >= s.t0 ? posRobo(s, t).addScaledVector(s.N, 0.3) : fila[i - 1].B.clone().addScaledVector(fila[i - 1].N, 0.3).lerp(s.A.clone().addScaledVector(s.N, 0.3), ease(t, fila[i - 1].t1, s.t0)); break; }
          }
        }
        if (!alvo) alvo = desc;
        const balanco = t < 18.4 ? V(0.15 * Math.sin(t * 2.1 + r), 0.1 * Math.sin(t * 1.7 + r * 2), 0) : V(0, 0, 0);
        rb.mirar(alvo.add(V(0, 0, ZSOLDA)).add(balanco).sub(rb.base));
      });
      const kSolda = t > W0 - 0.1 && t < tt.gruda + 1.4 && t >= tt.b3;
      solda.m.visible = kSolda; faisca.m.visible = t > W0 - 0.1 && t < W1 + 0.7;
      if (kSolda) {
        const cobre = 1 - ease(t, tt.gruda + 0.1, tt.gruda + 0.9);
        DOTS.forEach((d, i) => {
          const tau = t - d.tw; let r = 0, g = 0, b = 0;
          if (tau >= 0) {
            const q1 = entre(tau, 0.06, 0.4), q2 = entre(tau, 0.4, 1.0);
            r = lerp(lerp(1.0, 1.0, q1), 0.42, q2); g = lerp(lerp(0.95, 0.42, q1), 0.16, q2); b = lerp(lerp(0.75, 0.08, q1), 0.05, q2);
            r *= cobre; g *= cobre; b *= cobre;
          }
          solda.cor[i * 3] = r; solda.cor[i * 3 + 1] = g; solda.cor[i * 3 + 2] = b;
        });
        solda.sujo();
      }
      if (faisca.m.visible) {
        FAISCAS.forEach((f, i) => {
          const tau = t - f.tw; const o = i * 3;
          if (tau < 0 || tau > f.vida) { faisca.cor[o] = faisca.cor[o + 1] = faisca.cor[o + 2] = 0; return; }
          faisca.pos[o] = f.p.x + f.v.x * tau; faisca.pos[o + 1] = f.p.y + f.v.y * tau - 4.9 * tau * tau; faisca.pos[o + 2] = f.p.z + f.v.z * tau;
          const k = 1 - tau / f.vida; faisca.cor[o] = 1.0 * k; faisca.cor[o + 1] = 0.72 * k; faisca.cor[o + 2] = 0.3 * k;
        });
        faisca.sujo();
      }

      // ---------- C: o estrado, o gancho, o tanque ----------
      estrado.g.position.z = Math.min(ZPARADA, zCorpo(t));
      const gq = ganchoEm(t);
      gancho.g.position.z = Math.max(ZPARADA, Math.min(ZMONT, zCorpo(t))); gancho.ajustar(gq.alt, gq.aberto);
      // respingo e ondas na superfície
      const tauR = t - tRespingo;
      respingo.m.visible = tauR > 0 && tauR < 1.2;
      if (respingo.m.visible) {
        RESP.forEach((d, i) => { const u = t - d.t0, o = i * 3; if (u < 0 || u > 0.9) { respingo.cor[o] = respingo.cor[o + 1] = respingo.cor[o + 2] = 0; return; } respingo.pos[o] = d.p.x + d.v.x * u; respingo.pos[o + 1] = Math.max(NIV, d.p.y + d.v.y * u - 4.9 * u * u); respingo.pos[o + 2] = d.p.z + d.v.z * u; const k = 0.75 * (1 - u / 0.9); respingo.cor[o] = 0.6 * k; respingo.cor[o + 1] = 0.95 * k; respingo.cor[o + 2] = 0.9 * k; });
        respingo.sujo();
      }
      const onda = tauR > 0 && tauR < 2.6;
      for (let i = 0; i < tampaPos.count; i++) {
        let dz = 0;
        if (onda) { const x = tampaZ0[i * 3], y = tampaZ0[i * 3 + 1]; const dx = Math.max(0, Math.abs(x) - 0.95), dyy = Math.max(0, Math.abs(y) - 2.1), d = Math.hypot(dx, dyy); dz = 0.06 * Math.exp(-1.6 * tauR) * Math.sin(9 * d - 13 * tauR) * suave(entre(tauR - d / 2.2, 0, 0.15)); }
        tampaPos.array[i * 3 + 2] = tampaZ0[i * 3 + 2] + dz;
      }
      tampaPos.needsUpdate = true;
      // eletricidade: arcos das hastes até a carroceria, placas acesas
      const kArco = janela(t, tt.c24 + 0.05, tt.gruda - 0.05, 0.08, 0.15);
      const pisca = kArco * (0.55 + 0.45 * hash(Math.floor(t * 24)));
      tanque.hastes.forEach((h, i) => {
        h.m.emissiveIntensity = 2.4 * pisca; const l = arcos[i]; l.visible = kArco > 0.02;
        if (l.visible) {
          const ini = h.p.clone().add(V(0, 0, ZTANQUE)), fim = V(-0.92, R.y + 0.55 + 0.5 * hash(i * 3 + Math.floor(t * 12)), R.z + (h.p.z * 0.45));
          const pts = []; const seed = Math.floor(t * 24) * 13 + i * 7;
          for (let j = 0; j <= 11; j++) { const e = j / 11, p = ini.clone().lerp(fim, e); const amp = 0.13 * Math.sin(PI * e); p.add(V((hash(seed + j) - 0.5) * amp, (hash(seed + j * 3) - 0.5) * amp * 2, (hash(seed + j * 5) - 0.5) * amp * 2)); pts.push(p); }
          l.userData.definir(pts); l.material.opacity = pisca;
        }
      });
      tanque.placas.forEach((p) => { p.m.emissiveIntensity = 1.2 * pisca; });
      // grãos de tinta que a eletricidade puxa para a lataria
      graos.m.visible = t > tt.gruda - 0.05 && t < tt.gruda + 1.2;
      if (graos.m.visible) {
        const raiz = V(R.x, R.y, R.z);
        GRAOS.forEach((g, i) => { const u = entre(t, g.t0, g.t0 + 0.5), o = i * 3; const ini = g.ini.clone().add(V(0, 0, ZTANQUE)).sub(raiz); const p = ini.lerp(g.fim, CS(u)); p.toArray(graos.pos, o); const k = u <= 0 || u >= 1 ? 0 : Math.sin(PI * u) * 0.9; graos.cor[o] = 0.55 * k; graos.cor[o + 1] = 0.85 * k; graos.cor[o + 2] = 1.0 * k; });
        graos.sujo();
      }
      // brilhos "em cada cantinho"
      brilhos.forEach((b, i) => { const a = tt.c26 + 0.05 + 0.85 * (i / CANTOS.length), k = janela(t, a, a + 0.12, 0.08, 0.22); b.visible = k > 0.01; if (b.visible) { b.position.set(...CANTOS[i]); b.scale.setScalar(0.42 * k); b.material.opacity = k; b.material.rotation = t * 2 + i; } });
      // pingos que caem quando a carroceria sai do tanque
      pingos.m.visible = t > G.emerge[0] && t < G.emerge[1] + 1.6;
      if (pingos.m.visible) {
        PINGOS.forEach((p, i) => { const u = t - p.t0, o = i * 3; if (u < 0 || u > 0.7) { pingos.cor[o] = pingos.cor[o + 1] = pingos.cor[o + 2] = 0; return; } const R0 = poseRaiz(p.t0, Q); pingos.pos[o] = R0.x + p.p.x; pingos.pos[o + 1] = R0.y + p.p.y - 4.9 * u * u; pingos.pos[o + 2] = R0.z + p.p.z; const k = 0.5 * (1 - u / 0.7); pingos.cor[o] = 0.4 * k; pingos.cor[o + 1] = 0.48 * k; pingos.cor[o + 2] = 0.58 * k; });
        pingos.sujo();
      }

      // ---------- C3: pintura e forno ----------
      const kPinta = janela(t, tt.c32 - 0.05, tt.c32 + 0.62, 0.08, 0.2);
      pintores.forEach((p, i) => {
        const zf = U.uPintaZ.value, lado = p.base.x > 0 ? 1 : -1;
        const alvo = V(lado * 0.55, R.y + 1.75, R.z + clamp(zf + 0.4 - 0.5 * i, -2.0, 2.0));
        const desc = V(lado * 0.9, 2.3, p.base.z);
        p.mirar((kPinta > 0.02 ? alvo : desc).sub(p.base));
        p.cone.visible = kPinta > 0.02; p.cone.material.opacity = 0.32 * kPinta;
      });
      const kForno = janela(t, tt.forno - 0.4, tt.forno + 0.75, 0.35, 0.45);
      forno.mBrasa.emissiveIntensity = 0.25 + 3.4 * kForno;

      // ---------- D: elevador e alianças ----------
      elevador.g.position.y = yPoco(t); elevador.ajustar(yMesa(t));
      const kAl = pop(entre(t, tt.casamento - 0.12, tt.casamento + 0.25)) * (1 - ease(t, tt.casamento + 0.95, tt.casamento + 1.2));
      aliancas.visible = kAl > 0.01;
      if (aliancas.visible) { aliancas.position.set(0, R.y + 2.0, ZMONT + 0.3); aliancas.scale.setScalar(kAl); aliancas.rotation.y = 0.6 * Math.sin(t * 1.3) - 0.35; }

      // ---------- E1: a chuva ----------
      const kChuva = janela(t, tt.e12, tt.e14 + 0.55, 0.3, 0.35);
      gotas.visible = kChuva > 0.01;
      pingosChuva.m.visible = gotas.visible;
      if (gotas.visible) {
        const zc = R.z;
        _q.identity(); _s.set(1, 1, 1);
        for (let i = 0; i < NC; i++) {
          const c = CHUVA[i], Lc = 3.3 - c.para, y = 3.3 - ((t * 9 + c.fase * 7) % Lc);
          const on = hash(i * 1.37) < kChuva;
          _p.set(c.x, y + 0.21, zc + c.z); _s.set(1, on ? 1 : 0, 1); _m.compose(_p, _q, _s); gotas.setMatrixAt(i, _m);
          if (i < NSP) { const o = i * 3, k = on ? clamp(1 - (y - c.para) / 0.35) : 0; pingosChuva.pos[o] = c.x; pingosChuva.pos[o + 1] = c.para + 0.03; pingosChuva.pos[o + 2] = zc + c.z; pingosChuva.cor[o] = 0.55 * k; pingosChuva.cor[o + 1] = 0.75 * k; pingosChuva.cor[o + 2] = 0.9 * k; }
        }
        gotas.instanceMatrix.needsUpdate = true; pingosChuva.sujo();
      }
      luzCabine.position.set(R.x, R.y + 1.05, R.z); luzCabine.intensity = 2.2 * heroi.M.banco.emissiveIntensity / 0.32;

      // ---------- E2: o relógio (um dia inteiro, e depois um carro a cada minuto) ----------
      // o relógio só aparece quando a fala chega na fábrica (A2): na explosão ele ficava cortado no alto do quadro
      portal.rel.scale.setScalar(t < tt.e2 ? pop(entre(t, tt.solta - 0.4, tt.solta)) + 1e-3 : 1);   // entra inteiro no quadro, junto com o primeiro carro que sai
      const uDia = ease(t, tt.e22, tt.e23 - 0.08), kDia = janela(t, tt.e22 - 0.05, tt.e23 - 0.1, 0.15, 0.25);
      portal.pM.rotation.z = -2 * PI * a; portal.pM.visible = kDia < 0.5;
      portal.pH.rotation.z = -(10 / 12) * 2 * PI - 4 * PI * uDia - (2 * PI * a) / 60;
      const fs = PI - 2 * PI * uDia;
      for (const [astro, f] of [[portal.sol, fs], [portal.lua, fs + PI]]) { astro.visible = kDia > 0.02; astro.position.set(1.32 * Math.cos(f), 1.32 * Math.sin(f), 0.12); astro.scale.setScalar(kDia + 1e-3); }
      const dia = kDia > 0 ? 1 + 0.28 * kDia * Math.sin(fs) : 1;
      hemi.intensity = 0.55 * dia; sol.intensity = 1.7 * dia;

      // ---------- luzes que acompanham a ação ----------
      // por cima do carro (na frente dele o reflexo estourava o capô); na prensa, ilumina as três peças
      if (t > 15.4 && t < 17.6) { luzH.position.copy(VITRINE).addScaledVector(FP, 2.6).add(V(-1.4, 1.6, 0)); luzH.intensity = 3 * janela(t, 15.4, 17.3, 0.2, 0.3); }
      else { luzH.position.set(R.x - 0.8, R.y + 3.4, R.z + 0.4); luzH.intensity = t > 7.6 && t < tt.b3 ? 0 : 3; }
      if (kArco > 0) { luzQ.color.set('#7FD8FF'); luzQ.position.set(-1.2, 1.0, ZTANQUE); luzQ.intensity = 9 * pisca; }
      else if (kForno > 0) { luzQ.color.set('#FF7A2E'); luzQ.position.set(0, 1.6, ZFORNO - 2.2); luzQ.intensity = 16 * kForno; }
      else luzQ.intensity = 0;

      // ---------- os nomes para a conferência ----------
      const centroCorpo = V(R.x, R.y + 0.8, R.z);
      if (t < 7.6) registrar('carro', t < TICK_A[0] ? V(R.x, 0.75, R.z) : V(0, 0.75, ZSAIDA - 1.5), 2.1, true);   // depois que a fila anda: o carro que está na saída
      else if (t >= tt.voltam) registrar('carro', t >= TICK_E[0] ? V(0, 0.75, ZSAIDA) : V(R.x, 0.75, R.z), 2.1, true);
      if (t > 1.2 && t < 4.1) registrar('pecas', V(R.x, 1.6, R.z), 3.0, true);
      if (t < 7.0) registrar('fila', V(0, 0.75, 7), 12, true);
      if (t >= tt.e23) registrar('fila', cy > 12 ? V(23, 0.7, -63) : V(0, 0.75, 6), cy > 12 ? 30 : 13, true);
      if (t > 6.5 && t < 8.1) registrar('linha', null, 0);
      registrar('rolo', V(0, 1.55, -105), 1.2, true);
      if (t > tt.b13 && t < tt.b2) registrar('trezentos', C300, 3.5, true);
      registrar('prensa', V(0, 2.6, -96), 2.4, true);
      if (chapa.visible || (t > tt.vira - 0.1 && t < tt.porta)) registrar('chapa', V(0, 1.15, -96), 0.8, true);
      for (const c of CARTAS) if (c.w.visible && t >= c.sai) registrar(c.nome, c.w.position.clone(), 0.6, true);
      registrar('robos', V(1.0, 1.5, -82.5), 3.0, true);
      if (t >= tt.b3 && t < tt.voltam) registrar('carroceria', centroCorpo, 2.1, true);
      if (t > W0 - 0.1 && t < W1 + 0.3) registrar('solda', centroCorpo, 2.1, true);
      if (t > tt.enferruja - 0.05 && t < tt.enferruja + 1.1) registrar('ferrugem', centroCorpo, 2.1, true);
      registrar('tanque', V(0, 1.0, ZTANQUE), 3.6, true);
      if (kArco > 0.02) registrar('eletricidade', V(-1.2, 0.95, ZTANQUE), 2.2, true);
      if (t > tt.gruda - 0.1 && t < tt.c2fim + 0.1) registrar('tinta', centroCorpo, 2.1, true);
      if (t > tt.c32 - 0.1 && t < tt.c33 + 0.05) registrar('cor', centroCorpo, 2.1, true);
      registrar('forno', t < tt.d1 ? V(0, 1.4, ZFORNO - 2.9) : V(0, 1.4, ZFORNO), t < tt.d1 ? 2.2 : 3.0, true);   // antes de D1 a câmera vê a boca do forno
      if (t > tt.tiram - 0.05 && t < tt.d32 - 0.05) registrar('portas', V(3.3, 1.2, ZMONT - 0.3), 1.8, true);
      else if (t >= tt.d32 - 0.05 && t < tt.voltam + 0.6) registrar('portas', centroCorpo, 2.1, true);
      if (t > tt.d14 - 0.05 && t < tt.d2) registrar('bancos', centroCorpo, 2.1, true);
      if (t > G.motor[0] && t < tt.d24) registrar('motor', V(0, R.y + 0.55 + (t < tt.encaixa ? yPoco(t) + yMesa(t) - 0.05 - (R.y + 0.17) : 0), ZMONT + 0.6), 1.5, true);
      if (aliancas.visible) registrar('casamento', aliancas.position.clone(), 0.7, true);
      if (t > tt.rodas - 0.5 && t < tt.e1) registrar('rodas', V(R.x, R.y + 0.33, R.z), 2.1, true);
      if (kChuva > 0.01) registrar('chuva', V(0, 1.8, ZCHUVA), 2.6, true);
      registrar('relogio', V(0, portal.Y_REL, ZPORTAL), 1.1, true);
      if (t > tt.q1) registrar('cores', V(0, 0.75, 12.5), 6, true);
    },
  };
}
