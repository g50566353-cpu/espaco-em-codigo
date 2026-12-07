// O avião do vídeo "Como é feito um avião", feito de peças separadas para poder explodir, montar e pintar.
// Coordenadas do avião (em metros): x = comprimento (o nariz fica em +x), y = para cima, z = a asa direita (+z).
// A origem fica no eixo do corpo; o chão fica em y = −4 quando ele está apoiado nas rodas.
// O modelo é ilustrativo: um bimotor de corredor único genérico (do tamanho de um 737), sem marca.
// Todas as geometrias são feitas já nas coordenadas do avião, com cada peça num grupo que fica na origem:
// o shader lê a posição do vértice como posição no avião (a pintura não escorrega quando a peça voa).
const PI = Math.PI;

export const DIM = {
  R: 1.88, NARIZ: 19.5, CAUDA: -20, Y_CHAO: -4,
  ASA: { zRaiz: 1.6, zPonta: 17, xBaRaiz: 3.8, xBfRaiz: -3.4, xBaPonta: -4.05, xBfPonta: -5.45, yRaiz: -1.25, diedro: Math.tan((6 * PI) / 180) },
  MOTOR: { x: 5.8, y: -2.4, z: 4.9, L: 4.6, R: 1.05 },
  RODA_P: { x: -1.5, z: 2.9 }, RODA_N: { x: 14.5 },
};

// o raio e o centro do corpo em cada x (o nariz desce um pouco; o cone da cauda sobe)
export function secao(x) {
  const { R } = DIM;
  if (x >= 15.5) { const s = Math.min(1, (x - 15.5) / 4); return { r: R * Math.sqrt(Math.max(0, 1 - Math.pow(s, 2.4))), yc: -0.35 * Math.pow(s, 1.6) }; }
  if (x <= -8) { const s = Math.min(1, (-8 - x) / 12); return { r: R * (1 - 0.82 * Math.pow(s, 1.3)), yc: 1.05 * Math.pow(s, 1.5) }; }
  return { r: R, yc: 0 };
}
export function topoCorpo(x) { const { r, yc } = secao(x); return yc + r; }

// ---------- o material do avião: tinta de proteção verde e, depois, a pintura que corre do nariz para a cauda ----------
// tipo: 0 corpo, 1 asa, 2 deriva (cauda vertical), 3 estabilizador, 4 motor (não muda de cor)
export function materialAviao(THREE, U, tipo, extra = {}) {
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.42, metalness: 0.12, ...extra });
  m.onBeforeCompile = (sh) => {
    for (const k of Object.keys(U)) sh.uniforms[k] = U[k];
    sh.uniforms.uTipo = { value: tipo };
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vPA;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvPA = position;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>
varying vec3 vPA;
uniform float uPinta, uTipo, uCorteK, uCorteD, uBrilho;
uniform vec3 uCorteN, uCorPrimer, uCorBranco, uCorAzul, uCorOuro, uCorCinza, uCorDentro;
float faixa(float a, float b, float x, float w) { return smoothstep(a - w, a + w, x) * (1.0 - smoothstep(b - w, b + w, x)); }`)
      .replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
float lado = dot(vPA, uCorteN) - uCorteD;
if (uTipo < 0.5 && uCorteK > 0.001 && lado > 0.0) discard;`)
      .replace('#include <color_fragment>', `#include <color_fragment>
{
  vec3 p = vPA;
  float pintado = smoothstep(uPinta - 0.35, uPinta + 0.35, p.x);
  vec3 depois;
  if (uTipo < 0.5) {
    // corpo: branco em cima, azul embaixo, filete dourado entre os dois, subindo na cauda
    float yb = -0.62 + 1.35 * pow(1.0 - smoothstep(-19.5, -5.0, p.x), 1.3) + 0.10 * smoothstep(14.0, 18.5, p.x);
    float azul = 1.0 - smoothstep(yb - 0.02, yb + 0.02, p.y);
    float ouro = faixa(yb + 0.05, yb + 0.21, p.y, 0.015);
    depois = mix(uCorBranco, uCorAzul, azul);
    depois = mix(depois, uCorOuro, ouro);
  } else if (uTipo < 1.5) {
    depois = uCorCinza;
  } else if (uTipo < 2.5) {
    // deriva: azul com uma faixa dourada inclinada
    float d = p.y * 0.62 + p.x * 0.78;
    float ouro = faixa(-9.4, -8.6, d, 0.03);
    depois = mix(uCorAzul, uCorOuro, ouro);
  } else if (uTipo < 3.5) {
    depois = uCorCinza;
  } else {
    depois = vec3(0.78, 0.81, 0.85);
  }
  vec3 antes = uTipo > 3.5 ? vec3(0.78, 0.81, 0.85) : uCorPrimer;
  vec3 cor = mix(antes, depois, pintado);
  if (uTipo < 0.5) {
    // janelas (a fileira da cabine) e o para-brisa, que existem antes e depois da pintura
    float ang = atan(p.y, abs(p.z));
    float jan = 0.0;
    if (p.x > -6.6 && p.x < 13.0) {
      float u = fract((p.x + 0.13) / 0.53) - 0.5;
      float e = length(vec2(u * 0.53 / 0.12, (ang - 0.20) * 1.88 / 0.17));
      jan = 1.0 - smoothstep(0.85, 1.05, e);
    }
    if (p.x > 16.05 && p.x < 17.75) {
      float yJ = 0.62 - 0.30 * (p.x - 16.05) / 1.7;
      float h = 0.34 - 0.06 * (p.x - 16.05) / 1.7;
      jan = max(jan, faixa(yJ, yJ + h, p.y, 0.02) * step(0.14, abs(p.z) + 0.6 * step(17.2, p.x)));
    }
    // as portas: só o contorno
    float porta = 0.0;
    for (int i = 0; i < 2; i++) {
      float xc = i == 0 ? 13.75 : -7.35;
      vec2 q = abs(vec2(p.x - xc, p.y - 0.12)) - vec2(0.42, 0.92);
      float dq = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0);
      porta = max(porta, 1.0 - smoothstep(0.012, 0.03, abs(dq)));
    }
    porta *= step(0.6, abs(p.z));
    cor = mix(cor, cor * 0.55, porta);
    cor = mix(cor, vec3(0.05, 0.07, 0.10), jan);
  }
  if (!gl_FrontFacing) {
    // por dentro: o forro claro com as cavernas (os anéis da estrutura) a cada 53 cm
    float aro = 1.0 - smoothstep(0.035, 0.07, abs(fract(p.x / 0.53 + 0.5) - 0.5) * 0.53);
    cor = mix(uCorDentro, uCorPrimer * 0.75, aro);
  }
  // a borda do corte acende de leve
  if (uTipo < 0.5 && uCorteK > 0.001) cor = mix(cor, vec3(1.0, 0.86, 0.45), (1.0 - smoothstep(0.0, 0.06, abs(lado))) * uCorteK);
  diffuseColor.rgb = cor * uBrilho;
}`);
  };
  m.customProgramCacheKey = () => 'aviao' + tipo + (extra.transparent ? 't' : '');
  return m;
}

// ---------- ajudantes de geometria ----------
function geoDe(THREE, pos, nor, idx) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  if (nor) g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.setIndex(idx);
  if (!nor) g.computeVertexNormals();
  return g;
}

// o corpo entre x0 e x1 (x1 > x0), casca fechada em volta do eixo, com normais analíticas
function geoCorpo(THREE, x0, x1, nx, na = 64) {
  const pos = [], nor = [], idx = [];
  const d = 0.02;
  for (let i = 0; i <= nx; i++) {
    const x = x0 + ((x1 - x0) * i) / nx;
    const { r, yc } = secao(x);
    const a = secao(x - d), b = secao(x + d);
    const rp = (b.r - a.r) / (2 * d), ycp = (b.yc - a.yc) / (2 * d);
    for (let j = 0; j <= na; j++) {
      const th = (2 * PI * j) / na;
      const s = Math.sin(th), c = Math.cos(th);
      pos.push(x, yc + r * s, r * c);
      let n = [-(ycp * s + rp), s, c];
      if (r < 0.02) n = [1, 0, 0];
      const L = Math.hypot(...n); nor.push(n[0] / L, n[1] / L, n[2] / L);
    }
  }
  for (let i = 0; i < nx; i++) for (let j = 0; j < na; j++) {
    const a = i * (na + 1) + j, b = a + na + 1;
    idx.push(a, b, a + 1, a + 1, b, b + 1);
  }
  return geoDe(THREE, pos, nor, idx);
}

// perfil de asa (NACA de 4 dígitos), ξ de 0 (bordo de ataque) a 1 (bordo de fuga); devolve [ξ, y] em volta, começando no bordo de fuga por cima
function perfil(np, t, camb = 0.02) {
  const pts = [];
  const yt = (x) => 5 * t * (0.2969 * Math.sqrt(x) - 0.126 * x - 0.3516 * x * x + 0.2843 * x * x * x - 0.1036 * x * x * x * x);
  const yc = (x) => (x < 0.4 ? (camb / 0.16) * (0.8 * x - x * x) : (camb / 0.36) * (0.2 + 0.8 * x - x * x));
  for (let i = 0; i <= np; i++) { const b = (PI * i) / np; const x = 0.5 * (1 + Math.cos(b)); pts.push([x, yc(x) + yt(x)]); }
  for (let i = 1; i < np; i++) { const b = PI - (PI * i) / np; const x = 0.5 * (1 + Math.cos(b)); pts.push([x, yc(x) - yt(x)]); }
  return pts;
}

// loft: secoes = [{ xBa, corda, y, z, t, eixo }] → pele fechada; eixo 'z' para asas e estabilizadores, 'y' para a deriva
function geoLoft(THREE, secoes, { np = 18, tampa = true, xi0 = 0, xi1 = 1, camb = 0.02, fator = 1, subir = 0 } = {}) {
  const pos = [], idx = [];
  const P = perfil(np, 1, camb);
  const n = P.length;
  for (const s of secoes) {
    for (const [xi0r, yy] of P) {
      const xi = xi0 + (xi1 - xi0) * xi0r;
      const xx = s.xBa - xi * s.corda;
      const esp = yy * s.t * s.corda * fator;
      if (s.eixo === 'y') pos.push(xx, s.y, s.z + esp);
      else pos.push(xx, s.y + esp + subir * s.corda, s.z);
    }
  }
  for (let k = 0; k < secoes.length - 1; k++) for (let i = 0; i < n; i++) {
    const a = k * n + i, b = k * n + ((i + 1) % n), c = a + n, d = b + n;
    idx.push(a, c, b, b, c, d);
  }
  if (tampa) {
    const base = secoes.length - 1;
    const c0 = pos.length / 3;
    const s = secoes[base];
    if (s.eixo === 'y') pos.push(s.xBa - 0.45 * s.corda, s.y, s.z); else pos.push(s.xBa - 0.45 * s.corda, s.y, s.z);
    for (let i = 0; i < n; i++) idx.push(base * n + i, c0, base * n + ((i + 1) % n));
    const c1 = pos.length / 3; const s0 = secoes[0];
    pos.push(s0.xBa - 0.45 * s0.corda, s0.y, s0.z);
    for (let i = 0; i < n; i++) idx.push(i, (i + 1) % n, c1);
  }
  if (secoes[0].eixo === 'y') for (let i = 0; i < idx.length; i += 3) { const t = idx[i + 1]; idx[i + 1] = idx[i + 2]; idx[i + 2] = t; }   // na deriva o perfil gira para o outro lado: as faces têm de continuar para fora
  return geoDe(THREE, pos, null, idx);
}

// espelha uma geometria em z (para o lado esquerdo), mantendo as faces para fora
function espelhoZ(THREE, g) {
  const h = g.clone(); h.scale(1, 1, -1);
  const ix = h.index.array; for (let i = 0; i < ix.length; i += 3) { const t = ix[i + 1]; ix[i + 1] = ix[i + 2]; ix[i + 2] = t; }
  h.index.needsUpdate = true; h.computeVertexNormals(); return h;
}

// seções da asa direita
function secoesAsa(fator = 1, zMax = DIM.ASA.zPonta, ns = 12) {
  const A = DIM.ASA, out = [];
  for (let i = 0; i <= ns; i++) {
    const z = A.zRaiz + ((zMax - A.zRaiz) * i) / ns;
    const u = (z - A.zRaiz) / (A.zPonta - A.zRaiz);
    const xBa = A.xBaRaiz + (A.xBaPonta - A.xBaRaiz) * u;
    const xBf = A.xBfRaiz + (A.xBfPonta - A.xBfRaiz) * u;
    out.push({ xBa, corda: xBa - xBf, y: A.yRaiz + (z - A.zRaiz) * A.diedro, z, t: (0.13 - 0.03 * u) * fator, eixo: 'z' });
  }
  return out;
}
export function asaEm(z) {
  const A = DIM.ASA, u = (z - A.zRaiz) / (A.zPonta - A.zRaiz);
  const xBa = A.xBaRaiz + (A.xBaPonta - A.xBaRaiz) * u, xBf = A.xBfRaiz + (A.xBfPonta - A.xBfRaiz) * u;
  return { xBa, xBf, corda: xBa - xBf, y: A.yRaiz + (z - A.zRaiz) * A.diedro, t: 0.13 - 0.03 * u };
}

// ---------- o avião inteiro ----------
// U: uniformes compartilhados (pintura, corte, cores). Devolve as peças, cada uma num grupo próprio.
export function criarAviao(THREE, U) {
  const raiz = new THREE.Group();
  const mCorpo = materialAviao(THREE, U, 0, { side: THREE.DoubleSide });
  const mAsa = materialAviao(THREE, U, 1, { transparent: true });
  const mDeriva = materialAviao(THREE, U, 2);
  const mEstab = materialAviao(THREE, U, 3);
  const mMotor = materialAviao(THREE, U, 4, { roughness: 0.32, metalness: 0.45 });
  const mEscuro = new THREE.MeshStandardMaterial({ color: '#1A1F27', roughness: 0.6, metalness: 0.3 });
  const mPneu = new THREE.MeshStandardMaterial({ color: '#15171B', roughness: 0.85 });
  const mAco = new THREE.MeshStandardMaterial({ color: '#AEB6C1', roughness: 0.3, metalness: 0.8 });
  const grupo = (nome) => { const g = new THREE.Group(); g.name = nome; raiz.add(g); return g; };
  const malha = (geo, m, pai) => { const me = new THREE.Mesh(geo, m); pai.add(me); return me; };
  const P = {};   // peças: { g, c (centro em repouso), expl (deslocamento na explosão), rot }

  // o corpo, em cinco pedaços
  const cortes = [[15.5, 19.5, 18], [7, 15.5, 12], [-1, 7, 10], [-8, -1, 10], [-20, -8, 22]];
  const nomesC = ['nariz', 'frente', 'centro', 'tras', 'cone'];
  const explC = [[9, 2.2, 0], [4.5, 3.6, 0], [0, 4.6, 0], [-4.5, 3.6, 0], [-9.5, 2.4, 0]];
  cortes.forEach(([a, b, n], i) => {
    const g = grupo(nomesC[i]);
    malha(geoCorpo(THREE, a, b, n), mCorpo, g);
    P[nomesC[i]] = { g, c: new THREE.Vector3((a + b) / 2, 0.3, 0), expl: new THREE.Vector3(...explC[i]), rot: [0, 0, (i - 2) * 0.08] };
  });
  // a tampa do cone da cauda (a saída do motor auxiliar)
  { const s = secao(-20); const d = new THREE.Mesh(new THREE.CircleGeometry(s.r * 0.98, 24), mEscuro); d.rotation.y = -PI / 2; d.position.set(-19.995, s.yc, 0); P.cone.g.add(d); }

  // as asas (com a ponta virada para cima) e, por dentro, as longarinas, as nervuras e o tanque
  const geoAsaD = geoLoft(THREE, secoesAsa(), { np: 20 });
  const A = DIM.ASA;
  const pz = A.zPonta, pu = asaEm(pz);
  const secW = [];
  for (let i = 0; i <= 5; i++) {
    const u = i / 5, h = 1.7 * u;
    const xBa = pu.xBa - 0.1 - 0.9 * u, corda = pu.corda * (0.95 - 0.55 * u);
    secW.push({ xBa, corda, y: pu.y + h, z: pz + 0.32 * h, t: 0.09, eixo: 'y' });
  }
  const geoWingD = geoLoft(THREE, secW, { np: 12 });
  const geoTanqueD = geoLoft(THREE, secoesAsa(0.78, 15.2, 10), { np: 12, xi0: 0.15, xi1: 0.65, camb: 0.0, subir: 0.018 });
  const mTanque = new THREE.MeshStandardMaterial({ color: '#F2A50F', emissive: '#F29A0B', emissiveIntensity: 0.55, roughness: 0.35, metalness: 0.0 });
  mTanque.onBeforeCompile = (sh) => {
    sh.uniforms.uEnche = U.uEnche;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vPT;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvPT = position;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vPT;\nuniform float uEnche;')
      .replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nif (abs(vPT.z) > uEnche) discard;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += vec3(1.0, 0.85, 0.45) * 2.2 * (1.0 - smoothstep(0.0, 0.35, uEnche - abs(vPT.z)));');
  };
  mTanque.customProgramCacheKey = () => 'tanque';
  const mLong = new THREE.MeshStandardMaterial({ color: '#8C98A8', roughness: 0.5, metalness: 0.5, transparent: true, opacity: 0 });
  const estrutura = (lado) => {
    const g = new THREE.Group();
    for (const xi of [0.15, 0.65]) {      // longarinas
      const pts = [];
      for (let i = 0; i <= 10; i++) { const z = A.zRaiz + 0.3 + ((15.4 - A.zRaiz) * i) / 10; const w = asaEm(z); pts.push(new THREE.Vector3(w.xBa - xi * w.corda, w.y, lado * z)); }
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1], w = asaEm(Math.abs(a.z));
        const h = w.t * w.corda * 0.9; const L = a.distanceTo(b);
        const me = new THREE.Mesh(new THREE.BoxGeometry(0.06, h, L), mLong); me.position.copy(a).add(b).multiplyScalar(0.5); me.lookAt(b); g.add(me);
      }
    }
    for (let z = A.zRaiz + 0.6; z < 15.4; z += 1.15) {     // nervuras
      const w = asaEm(z), x0 = w.xBa - 0.15 * w.corda, x1 = w.xBa - 0.65 * w.corda;
      const me = new THREE.Mesh(new THREE.BoxGeometry(x0 - x1, w.t * w.corda * 0.8, 0.04), mLong); me.position.set((x0 + x1) / 2, w.y, lado * z); g.add(me);
    }
    return g;
  };
  for (const [nome, lado] of [['asaD', 1], ['asaE', -1]]) {
    const g = grupo(nome);
    malha(lado > 0 ? geoAsaD : espelhoZ(THREE, geoAsaD), mAsa, g).renderOrder = 3;
    malha(lado > 0 ? geoWingD : espelhoZ(THREE, geoWingD), mAsa, g).renderOrder = 3;
    const tq = malha(lado > 0 ? geoTanqueD : espelhoZ(THREE, geoTanqueD), mTanque, g); tq.visible = false;
    const est = estrutura(lado); g.add(est); est.visible = false;
    // o pilone do motor
    const M = DIM.MOTOR;
    const pil = new THREE.Mesh(new THREE.BoxGeometry(5.0, 0.42, 0.32), mEscuro); pil.position.set(M.x - 1.6, M.y + M.R + 0.12, lado * M.z); pil.rotation.z = -0.07; g.add(pil);
    P[nome] = { g, c: new THREE.Vector3(-1, -1, lado * 9), expl: new THREE.Vector3(-1.5, -0.8, lado * 10), rot: [lado * 0.18, 0, 0], tanque: tq, estrutura: est };
  }

  // a cauda: a deriva (vertical) e os dois estabilizadores
  {
    const secD = [];
    for (let i = 0; i <= 8; i++) {
      const u = i / 8, h = 7.4 * u;
      const xBa = -10.4 - h * Math.tan((36 * PI) / 180);
      const corda = 7.0 - 4.7 * u;
      secD.push({ xBa, corda, y: 1.25 + h, z: 0, t: 0.10, eixo: 'y' });
    }
    const g = grupo('deriva');
    malha(geoLoft(THREE, secD, { np: 16, camb: 0 }), mDeriva, g);
    P.deriva = { g, c: new THREE.Vector3(-15, 5, 0), expl: new THREE.Vector3(-3, 7.5, 0), rot: [0, 0, 0.25] };
    const secE = [];
    for (let i = 0; i <= 6; i++) {
      const u = i / 6, z = 0.45 + 6.75 * u;
      const xBa = -15.0 - (z - 0.45) * Math.tan((33 * PI) / 180);
      secE.push({ xBa, corda: 4.0 - 2.7 * u, y: 0.66 + (z - 0.45) * Math.tan((7 * PI) / 180), z, t: 0.1, eixo: 'z' });
    }
    const geoE = geoLoft(THREE, secE, { np: 14, camb: 0 });
    for (const [nome, lado] of [['estabD', 1], ['estabE', -1]]) {
      const ge = grupo(nome); malha(lado > 0 ? geoE : espelhoZ(THREE, geoE), mEstab, ge);
      P[nome] = { g: ge, c: new THREE.Vector3(-18, 0.9, lado * 3.8), expl: new THREE.Vector3(-4.5, 1.5, lado * 5.5), rot: [lado * 0.3, 0, 0] };
    }
  }

  // os motores: nacela torneada, ventilador com pás que giram, cone de saída
  const M = DIM.MOTOR;
  const lathe = [];
  const prof = [[0, 0.62], [0.25, 0.7], [0.9, 0.86], [1.9, 1.0], [2.8, 1.05], [3.6, 1.04], [4.25, 1.0], [4.55, 0.96], [4.6, 0.9], [4.48, 0.86], [4.2, 0.88]];
  for (const [x, r] of prof) lathe.push(new THREE.Vector2(r, x));
  const geoNac = new THREE.LatheGeometry(lathe, 48); geoNac.rotateZ(-PI / 2); geoNac.translate(M.x - M.L / 2, 0, 0);
  const texPas = (() => {
    const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
    g.fillStyle = '#20252D'; g.fillRect(0, 0, 256, 256); g.translate(128, 128);
    for (let i = 0; i < 22; i++) { g.save(); g.rotate((i / 22) * 2 * PI); g.fillStyle = i % 2 ? '#9AA3AF' : '#8A94A1'; g.beginPath(); g.moveTo(10, -4); g.quadraticCurveTo(70, -18, 124, -10); g.lineTo(124, 6); g.quadraticCurveTo(70, 2, 10, 6); g.closePath(); g.fill(); g.restore(); }
    g.fillStyle = '#C9D0D9'; g.beginPath(); g.arc(0, 0, 24, 0, 2 * PI); g.fill();
    const t = new THREE.CanvasTexture(c); t.anisotropy = 8; return t;
  })();
  const motores = [];
  for (const [nome, lado] of [['motorD', 1], ['motorE', -1]]) {
    const g = grupo(nome);
    const piv = new THREE.Group(); piv.position.set(0, M.y, lado * M.z); g.add(piv);
    const nac = new THREE.Mesh(geoNac, mMotor); nac.material.side = THREE.DoubleSide; piv.add(nac);
    const fan = new THREE.Mesh(new THREE.CircleGeometry(0.86, 40), new THREE.MeshStandardMaterial({ map: texPas, roughness: 0.4, metalness: 0.5 }));
    fan.rotation.y = PI / 2; fan.position.x = M.x + M.L / 2 - 0.55; piv.add(fan);
    const cone = new THREE.Mesh(new THREE.ConeGeometry(0.42, 1.1, 24), mAco); cone.rotation.z = PI / 2; cone.position.x = M.x - M.L / 2 - 0.2; piv.add(cone);
    const lip = new THREE.Mesh(new THREE.TorusGeometry(0.92, 0.06, 10, 48), mAco); lip.rotation.y = PI / 2; lip.position.x = M.x + M.L / 2 - 0.06; piv.add(lip);
    motores.push({ g, fan });
    P[nome] = { g, c: new THREE.Vector3(M.x, M.y, lado * M.z), expl: new THREE.Vector3(3.2, -2.2, lado * 6.5), rot: [0, lado * 0.4, 0], fan };
  }

  // o trem de pouso: duas pernas principais (duas rodas cada) e a do nariz
  const rodas = [];
  const roda = (pai, x, y, z, r, w) => { const me = new THREE.Mesh(new THREE.CylinderGeometry(r, r, w, 24), mPneu); me.rotation.x = PI / 2; me.position.set(x, y, z); pai.add(me); const cubo = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.55, r * 0.55, w * 1.04, 16), mAco); cubo.rotation.x = PI / 2; cubo.position.set(x, y, z); pai.add(cubo); };
  for (const [nome, lado] of [['rodaD', 1], ['rodaE', -1]]) {
    const g = grupo(nome);
    const piv = new THREE.Group(); piv.position.set(DIM.RODA_P.x, -1.35, lado * DIM.RODA_P.z); g.add(piv);
    const perna = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 2.1, 12), mAco); perna.position.y = -1.05; piv.add(perna);
    roda(piv, 0, -2.09, 0.3, 0.56, 0.36); roda(piv, 0, -2.09, -0.3, 0.56, 0.36);
    rodas.push({ piv, lado, tipo: 'p' });
    P[nome] = { g, c: new THREE.Vector3(DIM.RODA_P.x, -3, lado * DIM.RODA_P.z), expl: new THREE.Vector3(0, -3.2, lado * 1.5), rot: [lado * 0.5, 0, 0] };
  }
  {
    const g = grupo('rodaN');
    const piv = new THREE.Group(); piv.position.set(DIM.RODA_N.x, -1.5, 0); g.add(piv);
    const perna = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.09, 1.7, 10), mAco); perna.position.y = -0.85; piv.add(perna);
    roda(piv, 0, -2.1, 0.2, 0.4, 0.26); roda(piv, 0, -2.1, -0.2, 0.4, 0.26);
    rodas.push({ piv, lado: 0, tipo: 'n' });
    P.rodaN = { g, c: new THREE.Vector3(DIM.RODA_N.x, -3, 0), expl: new THREE.Vector3(2, -3, 0), rot: [0, 0, 0.6] };
  }

  // por dentro: o piso da cabine, os canos, os fios e as poltronas
  const dentro = new THREE.Group(); raiz.add(dentro);
  const mPiso = new THREE.MeshStandardMaterial({ color: '#7D8A97', roughness: 0.8 });
  const piso = new THREE.Mesh(new THREE.BoxGeometry(21.5, 0.06, 3.5), mPiso); piso.position.set(4.25, -0.58, 0); dentro.add(piso);
  const clipX = (m, uni) => {
    m.onBeforeCompile = (sh) => {
      sh.uniforms.uX = uni;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vPC;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvPC = position;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vPC;\nuniform float uX;').replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nif (vPC.x < uX) discard;');
    };
    m.customProgramCacheKey = () => 'clipX';
    return m;
  };
  const mCano = clipX(new THREE.MeshStandardMaterial({ color: '#A9BCD0', roughness: 0.25, metalness: 0.85 }), U.uCanoX);
  for (const [y, z, r] of [[1.42, 0.55, 0.12], [1.42, -0.55, 0.12], [1.2, -1.15, 0.095], [-1.05, 0.8, 0.14], [-1.05, -0.8, 0.14], [-1.3, 0.0, 0.11]]) {
    const pts = [];
    for (let x = 17.2; x >= -12; x -= 0.6) { const s = secao(x), k = s.r / DIM.R; pts.push(new THREE.Vector3(x, s.yc + y * k, z * k)); }
    const me = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 90, r, 8, false), mCano); dentro.add(me);
  }
  const mFio = clipX(new THREE.MeshBasicMaterial({ color: '#FFC233', transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false }), U.uFioX);
  const fios = [];
  for (let i = 0; i < 16; i++) {
    const phi = ((-55 + (155 * i) / 15) * PI) / 180;     // na parede do fundo (z < 0), de baixo até o teto
    const rr = 1.79 - 0.025 * (i % 3);
    const pts = [];
    for (let x = 18.3; x >= -14; x -= 0.5) {
      const s = secao(x), k = Math.min(1, s.r / DIM.R);
      const w = 0.04 * Math.sin(x * 0.9 + i * 1.7);
      pts.push(new THREE.Vector3(x, s.yc + rr * k * Math.sin(phi + w), -rr * k * Math.cos(phi + w)));
    }
    const me = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 140, 0.05, 5, false), mFio); dentro.add(me); fios.push(me);
  }
  // poltronas: 3 + 3 com corredor no meio
  const geoBanco = (() => {
    const a = new THREE.BoxGeometry(0.46, 0.12, 0.44); a.translate(0, 0.42, 0);
    const b = new THREE.BoxGeometry(0.1, 0.62, 0.44); b.translate(-0.2, 0.75, 0);
    const c = new THREE.BoxGeometry(0.4, 0.36, 0.06); c.translate(0, 0.22, 0.2);
    const pos = [], idx = []; let off = 0;
    for (const g of [a, b, c]) { const p = g.attributes.position.array; pos.push(...p); idx.push(...g.index.array.map((v) => v + off)); off += p.length / 3; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
  })();
  const mBanco = new THREE.MeshStandardMaterial({ color: '#2E4573', roughness: 0.7 });
  const ZB = [-1.48, -0.98, -0.5, 0.5, 0.98, 1.48];
  const filas = [];
  for (let x = 12.2; x > -6.5; x -= 0.79) filas.push(x);
  const bancos = new THREE.InstancedMesh(geoBanco, mBanco, filas.length * ZB.length);
  { const m4 = new THREE.Matrix4(); let k = 0; for (const x of filas) for (const z of ZB) { m4.makeTranslation(x, -0.58, z); bancos.setMatrixAt(k++, m4); } }
  bancos.visible = false; dentro.add(bancos);
  const destaque = (cor) => { const me = new THREE.Mesh(geoBanco, new THREE.MeshStandardMaterial({ color: cor, emissive: cor, emissiveIntensity: 1.4, roughness: 0.5 })); me.visible = false; dentro.add(me); return me; };
  const bancoJanela = destaque('#F2B90F'); bancoJanela.position.set(filas[9], -0.585, 1.48); bancoJanela.scale.setScalar(1.06);
  const bancoCorredor = destaque('#4FC3FF'); bancoCorredor.position.set(filas[11], -0.585, 0.5); bancoCorredor.scale.setScalar(1.06);

  return { raiz, P, motores, rodas, dentro, fios, bancos, bancoJanela, bancoCorredor, filas, ZB, M: { mCorpo, mAsa, mDeriva, mEstab, mMotor, mTanque, mLong, mCano, mFio } };
}
