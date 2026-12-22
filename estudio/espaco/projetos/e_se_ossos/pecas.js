// As peças de "E se os seus ossos fossem indestrutíveis?": só a construção (sem tempo). Quem anima é o extra.js.
// Tudo em metros. O ossão, a tela de raio X, o coração, os comilões e a praça são figuras de explicação, fora de escala.
import { RoundedBoxGeometry } from '/motor3d/node_modules/three/examples/jsm/geometries/RoundedBoxGeometry.js';
const PI = Math.PI;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const hs = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const suave = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
export const bloco = (THREE, w, h, d, r = 0.1, seg = 3) => new RoundedBoxGeometry(w, h, d, seg, Math.min(r, w / 2.01, h / 2.01, d / 2.01));

// ---------- o ossão ----------
// Um fêmur: a cabeça redonda de lado, o pescoço, a haste e os dois côndilos embaixo. Coordenadas próprias: y de 0 a 3,65.
// A forma é um campo de distância (peças fundidas umas nas outras) virado em malha por "surface nets": assim as
// mordidas são tiradas do próprio osso, sem emenda. Só no fim ele vira duas metades.
export const OSSO = { ALT: 3.65, CORTE: 1.98, R: 0.37 };
export function criarOssao(k) {
  const { THREE, malha, grupo } = k;
  const U = { uOuro: { value: 9 }, uNovo: { value: -1 }, uMarm: { value: 0 }, uFaixa: { value: 0 } };
  const mOsso = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.42, metalness: 0.05, side: THREE.DoubleSide });
  // três aparências na mesma malha: osso (velho ou novo), ouro (até a altura uOuro) e mármore (uMarm)
  mOsso.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, U);
    sh.vertexShader = 'varying vec3 vOs;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vOs = position;');
    sh.fragmentShader = `varying vec3 vOs; uniform float uOuro, uNovo, uMarm, uFaixa;
      float hO(vec3 p){ p = fract(p * 0.3183 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
      float nO(vec3 x){ vec3 i = floor(x), f = fract(x); f = f*f*(3.0-2.0*f);
        return mix(mix(mix(hO(i),hO(i+vec3(1,0,0)),f.x),mix(hO(i+vec3(0,1,0)),hO(i+vec3(1,1,0)),f.x),f.y),
                   mix(mix(hO(i+vec3(0,0,1)),hO(i+vec3(1,0,1)),f.x),mix(hO(i+vec3(0,1,1)),hO(i+vec3(1,1,1)),f.x),f.y),f.z); }
      float fO(vec3 p){ return 0.5*nO(p)+0.25*nO(p*2.1)+0.125*nO(p*4.3)+0.0625*nO(p*8.7); }
      ` + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
      float gr = fO(vOs * vec3(9.0, 3.0, 9.0));
      vec3 velho = mix(vec3(0.80,0.62,0.36), vec3(0.93,0.79,0.54), gr);
      vec3 novo = mix(vec3(0.95,0.90,0.79), vec3(1.0,0.97,0.90), gr);
      float kN = 1.0 - smoothstep(uNovo - 0.05, uNovo + 0.05, vOs.y + 0.05 * sin(vOs.x * 9.0));
      vec3 c = mix(velho, novo, kN);
      float v = abs(fO(vOs * 2.3 + 3.0 * fO(vOs * 1.7)) - 0.47);
      vec3 mar = mix(vec3(0.42,0.47,0.55), vec3(0.93,0.95,0.98), smoothstep(0.0, 0.055, v));
      c = mix(c, mar, uMarm);
      float kO = 1.0 - smoothstep(uOuro - 0.04, uOuro + 0.04, vOs.y + 0.04 * sin(vOs.x * 11.0 + 1.0));
      c = mix(c, mix(vec3(0.98,0.62,0.06), vec3(1.0,0.80,0.22), gr), kO);
      diffuseColor.rgb *= c;`).replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
      totalEmissiveRadiance += vec3(0.30,0.14,0.0) * kO;
      totalEmissiveRadiance += uFaixa * vec3(0.9,0.85,0.5) * exp(-pow((vOs.y - uNovo) * 9.0, 2.0));`);
  };
  const g = grupo(), baixo = grupo(g), cima = grupo(g);
  const zig = (a) => 0.11 * (Math.abs(((a * 5 / PI) % 2 + 2) % 2 - 1) - 0.5) * 2 + 0.04 * Math.sin(a * 3);
  const mordidas = [];                                          // { x, y, z: centro na superfície, r: tamanho, k: 0 a 1 }
  const smin = (a, b, q) => { const h = Math.max(q - Math.abs(a - b), 0) / q; return Math.min(a, b) - h * h * q * 0.25; };
  const elip = (x, y, z, cx, cy, cz, rx, ry, rz) => { const X = (x - cx) / rx, Y = (y - cy) / ry, Z = (z - cz) / rz; return (Math.sqrt(X * X + Y * Y + Z * Z) - 1) * Math.min(rx, ry, rz); };
  const caps = (x, y, z, ax, ay, bx, by, r) => { const ux = bx - ax, uy = by - ay, h = clamp(((x - ax) * ux + (y - ay) * uy) / (ux * ux + uy * uy)); return Math.sqrt((x - ax - ux * h) ** 2 + (y - ay - uy * h) ** 2 + z * z) - r; };
  const campo = (x, y, z) => {
    const bx = x + 0.06 * Math.sin(y * 0.9);                    // a haste é um pouco arqueada
    let d = caps(bx, y, z, 0, 0.6, 0, 2.8, OSSO.R - 0.05 * Math.sin(clamp((y - 0.6) / 2.2) * PI));
    d = smin(d, smin(elip(x, y, z, -0.34, 0.42, 0.04, 0.42, 0.42, 0.46), elip(x, y, z, 0.32, 0.42, 0.04, 0.42, 0.42, 0.46), 0.6), 0.5);
    d = smin(d, elip(x, y, z, 0.3, 3.0, 0, 0.36, 0.44, 0.36), 0.35);
    d = smin(d, caps(x, y, z, 0, 2.75, -0.5, 3.12, 0.25), 0.25);
    d = smin(d, Math.sqrt((x + 0.68) ** 2 + (y - 3.22) ** 2 + z * z) - 0.41, 0.12);
    for (const m of mordidas) if (m.k > 0.001) { const e = m.r * m.k - Math.sqrt((x - m.x) ** 2 + ((y - m.y) * 0.8) ** 2 + (z - m.z) ** 2) + 0.03 * Math.sin(y * 34) * m.k; d = Math.max(d, e); }
    return d;
  };
  const H = 0.044, X0 = -1.2, Y0 = -0.12, Z0 = -0.78, NX = 46, NY = 88, NZ = 37;
  const fd = new Float32Array(NX * NY * NZ), id = new Int32Array(NX * NY * NZ);
  const malhar = (ge, f) => {
    const at = (i, j, l) => i + NX * (j + NY * l), pos = [], nor = [], tri = [];
    for (let l = 0; l < NZ; l++) for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) fd[at(i, j, l)] = f(X0 + i * H, Y0 + j * H, Z0 + l * H);
    id.fill(-1);
    const arestas = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]], v = new Float32Array(8);
    for (let l = 0; l < NZ - 1; l++) for (let j = 0; j < NY - 1; j++) for (let i = 0; i < NX - 1; i++) {
      let mask = 0; for (let c = 0; c < 8; c++) { v[c] = fd[at(i + (c & 1), j + ((c >> 1) & 1), l + (c >> 2))]; if (v[c] < 0) mask |= 1 << c; }
      if (mask === 0 || mask === 255) continue;
      let sx = 0, sy = 0, sz = 0, n = 0;
      for (const [a, b] of arestas) if ((v[a] < 0) !== (v[b] < 0)) { const t = v[a] / (v[a] - v[b]); sx += (a & 1) + t * ((b & 1) - (a & 1)); sy += ((a >> 1) & 1) + t * (((b >> 1) & 1) - ((a >> 1) & 1)); sz += (a >> 2) + t * ((b >> 2) - (a >> 2)); n++; }
      let x = X0 + (i + sx / n) * H, y = Y0 + (j + sy / n) * H, z = Z0 + (l + sz / n) * H; const e = 0.012;
      let gx = 0, gy = 0, gz = 0;
      for (let q = 0; q < 2; q++) { gx = f(x + e, y, z) - f(x - e, y, z); gy = f(x, y + e, z) - f(x, y - e, z); gz = f(x, y, z + e) - f(x, y, z - e); const L = Math.hypot(gx, gy, gz) || 1, d = f(x, y, z); gx /= L; gy /= L; gz /= L; const w = clamp(d, -H, H) * 0.8; x -= gx * w; y -= gy * w; z -= gz * w; }
      id[at(i, j, l)] = pos.length / 3; pos.push(x, y, z); nor.push(gx, gy, gz);
    }
    const quad = (a, b, c, d, inv) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; if (inv) tri.push(a, c, b, b, c, d); else tri.push(a, b, c, b, d, c); };
    for (let l = 1; l < NZ - 1; l++) for (let j = 1; j < NY - 1; j++) for (let i = 1; i < NX - 1; i++) {
      const s = fd[at(i, j, l)] < 0;
      if (s !== fd[at(i + 1, j, l)] < 0) quad(id[at(i, j - 1, l - 1)], id[at(i, j, l - 1)], id[at(i, j - 1, l)], id[at(i, j, l)], !s);
      if (s !== fd[at(i, j + 1, l)] < 0) quad(id[at(i - 1, j, l - 1)], id[at(i, j, l - 1)], id[at(i - 1, j, l)], id[at(i, j, l)], s);
      if (s !== fd[at(i, j, l + 1)] < 0) quad(id[at(i - 1, j - 1, l)], id[at(i, j - 1, l)], id[at(i - 1, j, l)], id[at(i, j, l)], !s);
    }
    ge.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); ge.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); ge.setIndex(tri); ge.computeBoundingSphere();
  };
  const novaMalha = (pai, f) => { const ge = new THREE.BufferGeometry(); malhar(ge, f); const me = malha(ge, mOsso, pai); me.frustumCulled = false; return me; };
  const inteiro = novaMalha(g, campo);
  novaMalha(baixo, (x, y, z) => Math.max(campo(x, y, z), y - OSSO.CORTE - zig(Math.atan2(z, x))));
  novaMalha(cima, (x, y, z) => Math.max(campo(x, y, z), OSSO.CORTE + zig(Math.atan2(z, x)) - y));
  return { g, baixo, cima, inteiro, U, mat: mOsso, mordidas, partir(v) { inteiro.visible = !v; baixo.visible = cima.visible = v; },
    refaz() { inteiro.geometry.dispose(); inteiro.geometry = new THREE.BufferGeometry(); malhar(inteiro.geometry, campo); } };
}

// ---------- um osso de desenho, entre dois pontos ----------
function ossinho(k, a, b, r, m, pai) {
  const { THREE, malha } = k, A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A), L = d.length();
  const g = new THREE.Group(); g.position.copy(A); g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()); pai.add(g);
  malha(new THREE.CylinderGeometry(r * 0.72, r * 0.72, L, 16), m, g, [0, L / 2, 0]);
  for (const y of [0.02, L - 0.02]) for (const s of [-1, 1]) malha(new THREE.SphereGeometry(r, 18, 14), m, g, [s * r * 0.62, y, 0]);
  return g;
}

// ---------- o coração (o mesmo desenho na tela e ao lado do ossão) ----------
export function criarCoracao(k) {
  const { THREE, mat, malha, grupo } = k, g = grupo();
  const m = mat('#E8283C', { roughness: 0.35, emissive: new THREE.Color('#5A0410') });
  // superfície em forma de coração: uma esfera remodelada, com a ponta para baixo e dois lobos em cima
  const ge = new THREE.SphereGeometry(1, 56, 40), p = ge.attributes.position;
  for (let i = 0; i < p.count; i++) {
    let x = p.getX(i), y = p.getY(i), z = p.getZ(i);
    const larg = 0.62 + 0.42 * suave((y + 1) / 1.35), ny = y * 0.95 + 0.42 * Math.abs(x) * suave((y + 0.5) / 1.2) - 0.16 * suave(y);
    p.setXYZ(i, x * larg, ny, z * larg * 0.72);
  }
  ge.computeVertexNormals(); malha(ge, m, g);
  const mV = mat('#4F7BE8', { roughness: 0.4, emissive: new THREE.Color('#0A1A50') });
  const c = new THREE.CatmullRomCurve3([[-0.5, 0.75, 0.1], [-0.55, 1.15, 0.05], [-0.62, 1.5, 0]].map((v) => new THREE.Vector3(...v)));
  malha(new THREE.TubeGeometry(c, 12, 0.16, 14), mV, g);
  return { g, m };
}

// ---------- a tela de raio X, com o esqueleto ----------
// A placa é opaca e o esqueleto fica na frente dela: nada depende de transparência.
export const TELA = { W: 2.7, H: 4.35, YC: 2.42, PE: 0.42 };
export function criarTela(k) {
  const { THREE, mat, basico, malha, tela, grupo } = k, g = grupo();
  const texP = tela(512, 824, (c, w, h) => {
    const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#12407E'); gr.addColorStop(1, '#0A2350'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
    c.strokeStyle = 'rgba(120,200,255,0.16)'; c.lineWidth = 2; for (let x = 0; x <= w; x += 51.2) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); } for (let y = 0; y <= h; y += 51.5) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
  });
  const { W, H, YC } = TELA;
  const mMold = mat('#F4F7FB', { roughness: 0.4 }), mBorda = basico('#57D3FF');
  malha(bloco(THREE, W + 0.34, H + 0.34, 0.22, 0.2, 5), mMold, g, [0, YC, -0.14]);
  malha(bloco(THREE, W + 0.1, H + 0.1, 0.06, 0.03), mBorda, g, [0, YC, -0.04]);
  malha(new THREE.PlaneGeometry(W, H), basico('#FFFFFF', { map: texP }), g, [0, YC, 0]);
  for (const x of [-0.9, 0.9]) { malha(bloco(THREE, 0.2, 0.3, 0.9, 0.06), mat('#2C7BC9'), g, [x, 0.12, -0.14]); }
  const varre = malha(new THREE.PlaneGeometry(W, 0.05), basico('#9FEBFF', { transparent: true, opacity: 0.6, depthWrite: false }), g, [0, YC, 0.01]);
  const piso = malha(new THREE.PlaneGeometry(W * 0.9, 0.05), basico('#9FEBFF'), g, [0, TELA.PE - 0.06, 0.02]);

  const mO = mat('#FFCF52', { roughness: 0.35, emissive: new THREE.Color('#7A4A00'), emissiveIntensity: 0.7 });
  const esq = grupo(g, [0, TELA.PE, 0.24]);                      // o esqueleto (os ossos param juntos)
  const oss = (a, b, r) => ossinho(k, a, b, r, mO, esq);
  // coluna, ombros, costelas, bacia
  for (let i = 0; i < 9; i++) malha(bloco(THREE, 0.15, 0.085, 0.12, 0.03), mO, esq, [0, 0.8 + i * 0.105, -0.06]);
  oss([-0.5, 1.56, 0], [0.5, 1.56, 0], 0.05);
  for (let i = 0; i < 5; i++) for (const s of [-1, 1]) {
    const y = 1.46 - i * 0.125, L = 0.36 + 0.05 * Math.sin((i + 1) * 0.6);
    const c = new THREE.CatmullRomCurve3([[0, y, -0.06], [s * L * 0.65, y + 0.02, -0.03], [s * L, y - 0.05, 0.02], [s * L * 0.82, y - 0.12, 0.07], [s * L * 0.5, y - 0.14, 0.09]].map((v) => new THREE.Vector3(...v)));
    malha(new THREE.TubeGeometry(c, 24, 0.031, 10), mO, esq); malha(new THREE.SphereGeometry(0.036, 12, 10), mO, esq, [s * L * 0.5, y - 0.14, 0.09]);
  }
  for (const s of [-1, 1]) { const b = malha(new THREE.TorusGeometry(0.16, 0.06, 12, 28), mO, esq, [s * 0.16, 0.72, 0]); b.scale.set(1, 0.8, 0.7); b.rotation.z = s * -0.35; }
  // braços e pernas
  for (const s of [-1, 1]) {
    oss([s * 0.56, 1.5, 0], [s * 0.7, 1.14, 0], 0.06); oss([s * 0.71, 1.08, 0], [s * 0.76, 0.78, 0.02], 0.05);
    for (let d = -1; d <= 1; d++) malha(new THREE.CapsuleGeometry(0.024, 0.09, 4, 8), mO, esq, [s * 0.77 + d * 0.055, 0.64, 0.03]).rotation.z = d * 0.2;
    oss([s * 0.2, 0.62, 0], [s * 0.23, 0.36, 0], 0.065); oss([s * 0.23, 0.31, 0], [s * 0.23, 0.08, 0], 0.055);
    malha(bloco(THREE, 0.2, 0.09, 0.24, 0.04), mO, esq, [s * 0.25, 0.02, 0.05]);
  }
  // o crânio em corte: um contorno grosso com a cavidade do cérebro em cima e o rosto embaixo
  const cranio = grupo(esq, [0, 1.72, 0]);
  const rr = (P, x0, y0, x1, y1, r) => {
    const pts = []; [[x1 - r, y0 + r, -0.5], [x1 - r, y1 - r, 0], [x0 + r, y1 - r, 0.5], [x0 + r, y0 + r, 1]].forEach(([cx, cy, a]) => { for (let i = 0; i <= 14; i++) { const q = (a + i / 28) * PI; pts.push(new THREE.Vector2(cx + r * Math.cos(q), cy + r * Math.sin(q))); } });
    P.setFromPoints(pts); return P;
  };
  const f = rr(new THREE.Shape(), -0.66, 0, 0.66, 1.2, 0.3);
  f.holes.push(rr(new THREE.Path(), -0.55, 0.45, 0.55, 1.09, 0.22));
  for (const s of [-1, 1]) { const o = new THREE.Path(); o.absellipse(s * 0.27, 0.27, 0.13, 0.115, 0, 2 * PI, true); f.holes.push(o); }
  { const n = new THREE.Path(); n.moveTo(0, 0.24); n.lineTo(0.05, 0.14); n.lineTo(-0.05, 0.14); f.holes.push(n); }
  malha(new THREE.ExtrudeGeometry(f, { depth: 0.16, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.025, bevelSegments: 4, curveSegments: 24 }), mO, cranio, [0, 0, -0.08]);
  const mD = mat('#FFFFFF', { roughness: 0.3, emissive: new THREE.Color('#555555') });
  for (let i = -3; i <= 3; i++) malha(bloco(THREE, 0.075, 0.09, 0.05, 0.02), mD, cranio, [i * 0.085, 0.06, 0.12]);
  malha(new THREE.PlaneGeometry(1.12, 0.66), basico('#0E5C96'), cranio, [0, 0.77, -0.07]);
  // o cérebro: solto dentro da cavidade
  const cerebro = grupo(g);
  const ge = new THREE.SphereGeometry(1, 80, 56), p = ge.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i); const s = 0.055 * Math.sin(v.x * 13 + 2.2 * Math.sin(v.y * 7) + 1.6 * Math.sin(v.z * 6)) + 0.035 * Math.sin(v.y * 17 + v.x * 9);
    const meio = -0.16 * Math.exp(-Math.pow(v.x * 9, 2)) * suave((v.y + 0.7) / 0.7); v.multiplyScalar(1 + s + meio); p.setXYZ(i, v.x * 0.42, v.y * 0.19, v.z * 0.13);
  }
  ge.computeVertexNormals();
  const mCer = mat('#FF7FA6', { roughness: 0.45, emissive: new THREE.Color('#5E1430') });
  malha(ge, mCer, cerebro);
  // o coração e a artéria (a aorta): um arco que sai do coração e desce preso às costas
  const cor = criarCoracao(k); cor.g.scale.setScalar(0.17); g.add(cor.g);
  const mA = mat('#FF3B47', { roughness: 0.35, emissive: new THREE.Color('#6A0610') });
  const tubo = () => { const m = malha(new THREE.BufferGeometry(), mA, g); m.frustumCulled = false; m.pontas = [0, 1].map(() => malha(new THREE.SphereGeometry(1, 16, 12), mA, g)); return m; };
  const arcoM = tubo(), arcoF = tubo();
  const fazTubo = (m, pts, r) => { m.geometry.dispose(); m.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 28, r, 14); m.pontas.forEach((q, i) => { q.position.copy(pts[i ? pts.length - 1 : 0]); q.scale.setScalar(r); }); };
  return { g, mBorda, varre, piso, esq, cranio, cerebro, mCer, mO, cor, mA, arcoM, arcoF, fazTubo };
}

// ---------- os comilões (as células que desfazem o osso) ----------
export function criarComilao(k, cor = '#8A45DB') {
  const { THREE, mat, basico, malha, grupo } = k, g = grupo();
  const m = mat(cor, { roughness: 0.38, emissive: new THREE.Color('#1E0648'), side: THREE.DoubleSide }), mE = mat('#3A0E52', { side: THREE.DoubleSide });
  const mD = mat('#FFFFFF', { roughness: 0.3 });
  // olha para +x: a boca abre em volta do eixo z
  const parte = (sinal) => {
    const q = grupo(g), ge = new THREE.SphereGeometry(1, 40, 20, 0, 2 * PI, 0, PI / 2); if (sinal < 0) ge.rotateX(PI);
    malha(ge, m, q); const d = malha(new THREE.CircleGeometry(0.98, 40), mE, q); d.rotation.x = PI / 2;
    d.material = mE;
    for (let i = -2; i <= 2; i++) { const a = i * 0.42, t = malha(new THREE.ConeGeometry(0.13, 0.26, 10), mD, q, [Math.cos(a) * 0.84, -sinal * 0.11, Math.sin(a) * 0.84]); if (sinal > 0) t.rotation.x = PI; }
    return q;
  };
  const cima = parte(1), baixo = parte(-1);
  for (const z of [0.62, -0.62]) {
    const o = grupo(cima, [0.42, 0.68, z]); malha(new THREE.SphereGeometry(0.26, 20, 16), mD, o);
    malha(new THREE.SphereGeometry(0.13, 16, 12), basico('#160A22'), o, [0.12, 0.02, 0.17 * Math.sign(z)]);
  }
  return { g, abrir(a) { cima.rotation.z = 0.75 * a; baixo.rotation.z = -0.55 * a; } };
}

// ---------- o cofre no ossão ----------
export function criarCofre(k) {
  const { THREE, mat, basico, malha, tela, grupo } = k, g = grupo();
  const mAco = mat('#8FA3BC', { roughness: 0.3, metalness: 0.35 }), mEsc = mat('#2B3B56', { roughness: 0.4 }), mOuro = mat('#FFC22E', { roughness: 0.25, metalness: 0.3, emissive: new THREE.Color('#7A4A00'), emissiveIntensity: 0.5 });
  malha(new THREE.TorusGeometry(0.4, 0.075, 18, 56), mAco, g);
  const tx = tela(256, 256, (c) => { const r = c.createRadialGradient(128, 128, 10, 128, 128, 128); r.addColorStop(0, '#FFE9A8'); r.addColorStop(0.5, '#D98A1E'); r.addColorStop(1, '#4A2606'); c.fillStyle = r; c.fillRect(0, 0, 256, 256); });
  malha(new THREE.CircleGeometry(0.4, 48), basico('#FFFFFF', { map: tx }), g, [0, 0, -0.02]);
  const texCa = tela(512, 256, (c) => { c.fillStyle = '#EDF3FA'; c.fillRect(0, 0, 512, 256); c.fillStyle = '#1F5FB8'; c.font = '900 96px Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('Ca', 128, 128); });
  const mCa = mat('#FFFFFF', { map: texCa, roughness: 0.3, emissive: new THREE.Color('#8FA8C8'), emissiveIntensity: 0.12 }), dentro = [];
  for (let i = 0; i < 14; i++) { const a = i * 2.4, r = 0.29 * Math.sqrt((i + 0.5) / 14), b = malha(new THREE.SphereGeometry(0.1, 28, 18), mCa, g, [Math.cos(a) * r, Math.sin(a) * r - 0.03, 0.03 + 0.03 * (i % 3)]); dentro.push(b); }
  const eixo = grupo(g, [-0.46, 0, 0.07]), porta = grupo(eixo, [0.46, 0, 0]);   // a porta abre para a esquerda
  const d = malha(new THREE.CylinderGeometry(0.41, 0.41, 0.12, 56), mAco, porta); d.rotation.x = PI / 2;
  const d2 = malha(new THREE.CylinderGeometry(0.31, 0.31, 0.16, 48), mEsc, porta); d2.rotation.x = PI / 2;
  const roda = grupo(porta, [0, 0, 0.13]); malha(new THREE.TorusGeometry(0.17, 0.03, 12, 36), mOuro, roda);
  for (let i = 0; i < 3; i++) malha(bloco(THREE, 0.4, 0.045, 0.04, 0.015), mOuro, roda).rotation.z = i * PI / 3;
  const cadeado = grupo(g, [0, -0.2, 0.42]);
  malha(bloco(THREE, 0.36, 0.3, 0.14, 0.05), mOuro, cadeado); const alca = malha(new THREE.TorusGeometry(0.12, 0.035, 12, 28, PI), mAco, cadeado, [0, 0.15, 0]); alca.scale.y = 1.25;
  malha(new THREE.CircleGeometry(0.045, 18), basico('#2B1A05'), cadeado, [0, 0.02, 0.075]); malha(new THREE.PlaneGeometry(0.035, 0.1), basico('#2B1A05'), cadeado, [0, -0.04, 0.075]);
  return { g, eixo, roda, cadeado, dentro, mCa, mAco };
}

// ---------- a praça na beira do mar ----------
export function criarPraca(k) {
  const { THREE, mat, malha, tela, radial, grupo } = k, g = grupo();
  const rep = (tx) => { tx.wrapS = tx.wrapT = THREE.RepeatWrapping; return tx; };
  const chao = (x0, x1, z0, z1, m, lado, y = 0) => {
    const ge = new THREE.PlaneGeometry(x1 - x0, z1 - z0), cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, p = ge.attributes.position, uv = ge.attributes.uv;
    for (let i = 0; i < p.count; i++) uv.setXY(i, (cx + p.getX(i)) / lado, (cz - p.getY(i)) / lado);
    const me = malha(ge, m, g, [cx, y, cz]); me.rotation.x = -PI / 2; return me;
  };
  // o calçadão de ondas, em dois tons claros
  const texC = rep(tela(512, 512, (c, w, h) => {
    c.fillStyle = '#D9804E'; c.fillRect(0, 0, w, h); c.fillStyle = '#BC5F37';
    for (let n = 0; n < 4; n++) { c.beginPath(); for (let x = 0; x <= w; x += 4) c.lineTo(x, n * 128 + 24 + 26 * Math.sin((x / w) * 4 * PI)); for (let x = w; x >= 0; x -= 4) c.lineTo(x, n * 128 + 88 + 26 * Math.sin((x / w) * 4 * PI)); c.closePath(); c.fill(); }
    for (let i = 0; i < 9000; i++) { c.fillStyle = i % 2 ? 'rgba(90,60,20,0.05)' : 'rgba(255,255,255,0.06)'; c.fillRect(hs(i) * w, hs(i + 0.5) * h, 2, 2); }
  }));
  chao(-60, 60, -8, 60, mat('#FFFFFF', { map: texC, roughness: 0.85 }), 4.5);
  const texG = rep(tela(256, 256, (c, w, h) => { c.fillStyle = '#63BF4C'; c.fillRect(0, 0, w, h); for (let i = 0; i < 4000; i++) { c.fillStyle = i % 2 ? 'rgba(20,90,20,0.15)' : 'rgba(225,255,170,0.16)'; c.fillRect((i * 97) % w, (i * 57 + i * i) % h, 3, 4); } }));
  chao(-160, 160, -20, -8, mat('#FFFFFF', { map: texG, roughness: 0.95 }), 6);
  malha(new THREE.BoxGeometry(320, 0.16, 0.3), mat('#F7F2E6'), g, [0, 0.08, -8]);
  chao(-400, 400, -32, -20, mat('#F7DFA6', { roughness: 0.95 }), 8);
  const texM = rep(tela(256, 256, (c, w, h) => { c.fillStyle = '#12B5CF'; c.fillRect(0, 0, w, h); for (let i = 0; i < 170; i++) { c.fillStyle = `rgba(255,255,255,${(0.1 + 0.25 * ((i * 37) % 10) / 10).toFixed(2)})`; c.fillRect((i * 71) % w, (i * 113) % h, 12 + (i * 13) % 26, 2); } }));
  const mMar = mat('#FFFFFF', { map: texM, roughness: 0.4 }); chao(-900, 900, -900, -32, mMar, 14, 0.01);
  malha(new THREE.PlaneGeometry(800, 0.9), mat('#FFFFFF', { emissive: new THREE.Color('#99AAAA') }), g, [0, 0.03, -32]).rotation.x = -PI / 2;
  // o pedestal do ossão
  const texS = radial([[0, 'rgba(60,35,10,0.5)'], [0.55, 'rgba(60,35,10,0.28)'], [1, 'rgba(60,35,10,0)']], 128);
  const sombra = (rx, rz) => { const s = malha(new THREE.PlaneGeometry(2 * rx, 2 * rz), new THREE.MeshBasicMaterial({ map: texS, transparent: true, depthWrite: false }), g, [0, 0.02, 0]); s.rotation.x = -PI / 2; s.renderOrder = 1; return s; };
  return { g, sombra, texM };
}
