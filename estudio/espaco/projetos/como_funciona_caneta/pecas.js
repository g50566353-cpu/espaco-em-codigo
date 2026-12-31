// As peças de "Como funciona a ponta da caneta esferográfica": a caneta inteira, a ponta cortada ao meio, a caneta
// cortada com o furo do tubo, a tampa, o cartaz da garganta, a tinta e o desodorante. Só construção (sem tempo).
//
// Nos cortes, a metade da frente (z > 0) foi tirada: as faces do corte ficam em z = 0 e o que é inteiro (a bolinha, a
// coluna de tinta) fica no eixo.
import { toCreasedNormals } from '/motor3d/node_modules/three/examples/jsm/utils/BufferGeometryUtils.js';
const PI = Math.PI;
export const TINTA = '#101C66';
export const extrusao = (THREE, forma, d, o = {}) => new THREE.ExtrudeGeometry(forma, { depth: d, bevelEnabled: false, curveSegments: 40, ...o });
const forma = (THREE, pts, lado = 1) => { const s = new THREE.Shape(); pts.forEach(([r, y], i) => (i ? s.lineTo(lado * r, y) : s.moveTo(lado * r, y))); s.closePath(); return s; };
// metade de trás de um sólido de revolução (perfil fechado em [raio, altura]) e as duas faces do corte
export function meio(k, pts, m, mFace, pai, { z = 0, faces = [-1, 1] } = {}) {
  const { THREE, malha, grupo } = k, g = grupo(pai), v = [...pts, pts[0]].map(([r, y]) => new THREE.Vector2(Math.max(0.0001, r), y));
  malha(toCreasedNormals(new THREE.LatheGeometry(v, 72, PI / 2, PI), 0.45), m, g);
  for (const l of faces) malha(new THREE.ShapeGeometry(forma(THREE, pts, l)), mFace, g, [0, 0, z]);
  return g;
}
export const materiais = (k) => { const { THREE, mat } = k, D = { side: THREE.DoubleSide }; return {
  tinta: mat(TINTA, { roughness: 0.16, metalness: 0.05, emissive: new THREE.Color('#0A1250'), emissiveIntensity: 0.45, ...D }), latao: mat('#E9A93C', { roughness: 0.4, metalness: 0.25, ...D }), latFace: mat('#FFD27A', { roughness: 0.55, ...D }),
  azul: mat('#2B6BFF', { roughness: 0.32, ...D }), azulFace: mat('#7FA8FF', { roughness: 0.6, ...D }), claro: mat('#DDEBFF', { roughness: 0.35, ...D }), claroFace: mat('#F4F8FF', { roughness: 0.6, ...D }), aco: mat('#D7DEF2', { roughness: 0.22, metalness: 0.35 }) }; };

// ---------- o caderno, com a página em cima (o topo da página fica em y = YP) ----------
export const YP = 0.6, FRENTE = 0.8;
export function criarCaderno(k, bloco) {
  const { THREE, mat, malha, tela, grupo } = k, g = grupo(), L = 9, Z0 = -3.4, tx = tela(1024, 512, (c, w, h) => { c.fillStyle = '#C9C6F0'; c.fillRect(0, 0, w, h); c.strokeStyle = '#8F9AE6'; c.lineWidth = 3; for (let y = 40; y < h; y += 52) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); } c.strokeStyle = '#E98AB4'; c.beginPath(); c.moveTo(150, 0); c.lineTo(150, h); c.stroke(); });
  malha(bloco(THREE, L + 0.2, 0.14, FRENTE - Z0 + 0.16, 0.05), mat('#5B2FC9', { roughness: 0.6 }), g, [0, 0.062, (FRENTE + Z0) / 2]); malha(new THREE.BoxGeometry(L, YP - 0.138, FRENTE - Z0), mat('#5A4AB8', { roughness: 0.9 }), g, [0, (YP + 0.13) / 2, (FRENTE + Z0) / 2]);
  malha(new THREE.PlaneGeometry(L, FRENTE - Z0), mat('#FFFFFF', { map: tx, roughness: 0.95 }), g, [0, YP, (FRENTE + Z0) / 2]).rotation.x = -PI / 2;
  for (let i = 1; i < 7; i++) malha(new THREE.BoxGeometry(L + 0.01, 0.012, 0.01), mat('#4336A0'), g, [0, 0.12 + i * 0.066, FRENTE + 0.001]);
  return g;
}

// ---------- a caneta inteira (a ponta em y = 0, altura 3,1; o furo do tubo olha para +z) ----------
export const FURO_Y = 1.75;
export function criarCaneta(k) {
  const { THREE, mat, basico, malha, grupo } = k, M = materiais(k), g = grupo(), lathe = (pts, m, pai = g) => malha(new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), 40), m, pai);
  lathe([[0.03, 0.02], [0.052, 0.02], [0.06, 0.06], [0.1, 0.36], [0.1, 0.44], [0, 0.44]], M.latao); lathe([[0.1, 0.42], [0.13, 0.42], [0.19, 0.68], [0.19, 0.74], [0, 0.74]], M.azul);
  const boca = malha(new THREE.CylinderGeometry(0.045, 0.045, 0.01, 24), M.tinta, g, [0, 0.022, 0]);
  const bola = malha(new THREE.SphereGeometry(0.047, 32, 24), M.aco, g, [0, 0.03, 0]);
  const tubo = malha(new THREE.CylinderGeometry(0.2, 0.2, 2.24, 6), mat('#CFE4FF', { roughness: 0.15, transparent: true, opacity: 0.34, depthWrite: false }), g, [0, 1.86, 0]); tubo.rotation.y = PI / 6; tubo.renderOrder = 3; tubo.userData.encaixe = true;
  malha(new THREE.CylinderGeometry(0.07, 0.07, 1.5, 24), M.tinta, g, [0, 1.49, 0]); malha(new THREE.CylinderGeometry(0.07, 0.07, 0.5, 24), mat('#F1F6FF', { roughness: 0.4 }), g, [0, 2.49, 0]);
  lathe([[0, 2.96], [0.2, 2.96], [0.2, 3.02], [0.14, 3.1], [0, 3.12]], M.azul);
  const z = 0.2 * Math.cos(PI / 6) + 0.003, furo = malha(new THREE.CircleGeometry(0.034, 28), basico('#0A0F33'), g, [0, FURO_Y, z]); furo.renderOrder = 4; const borda = malha(new THREE.TorusGeometry(0.036, 0.007, 10, 32), mat('#F4F8FF', { roughness: 0.4 }), g, [0, FURO_Y, z]); borda.renderOrder = 4;
  return { g, bola, boca, furoZ: z };
}

// ---------- a ponta ampliada, cortada (o centro da bolinha em 0,0,0) ----------
export const RB = 0.85, RS = 0.9;
export function criarPonta(k) {
  const { THREE, mat, malha, tela, grupo } = k, M = materiais(k), g = grupo(), arco = [];
  for (let i = 0; i <= 16; i++) { const y = -0.42 + (0.97 * i) / 16; arco.push([Math.sqrt(RS * RS - y * y), y]); }
  const CANAL = [[0.34, 0.84], [0.34, 1.7], [0.8, 2.15], [0.8, 6.4]];
  meio(k, [...arco, ...CANAL, [1.02, 6.4], [1.02, 2.62], [1.62, 2.56], [1.56, 1.95], [1.16, 0.5], [0.98, -0.2], [0.87, -0.5]], M.latao, M.latFace, g, { z: 0.001 });
  meio(k, [[1.05, 2.64], [1.9, 2.6], [2.3, 4.4], [2.3, 6.4], [1.05, 6.4]], M.azul, M.azulFace, g, { z: 0.001 });
  const tinta = grupo(g); meio(k, [[0, 0.3], [RS - 0.02, 0.3], ...arco.filter((p) => p[1] > 0.3).map(([r, y]) => [r + 0.012, y]), ...CANAL.map(([r, y]) => [r + 0.012, y]), [0, 6.4]], M.tinta, M.tinta, tinta, { z: -0.006 });
  // a tinta no vão entre a bolinha e o bico: um anel fino que só aparece no corte
  const anel = arco.filter((p) => p[1] <= 0.36), dentro = anel.map(([, y]) => [Math.sqrt(0.8 * 0.8 - Math.min(0.63, y * y)), y]).reverse(), filme = grupo(g); meio(k, [...anel.map(([r, y]) => [r + 0.01, y]), ...dentro], M.tinta, M.tinta, filme, { z: -0.005 });
  const tx = tela(1024, 512, (c, w, h) => { c.fillStyle = '#DCE3F6'; c.fillRect(0, 0, w, h); for (let i = 0; i < 70; i++) { const x = (i * 397) % w, y = 40 + ((i * 211) % (h - 80)), r = 5 + (i * 7) % 11; c.fillStyle = i % 3 ? 'rgba(96,112,168,0.55)' : 'rgba(255,255,255,0.9)'; c.beginPath(); c.ellipse(x, y, r * 1.2, r, 0, 0, 7); c.fill(); } c.fillStyle = 'rgba(120,136,190,0.8)'; for (let i = 0; i < 4; i++) c.fillRect(i * w / 4 - 5, 0, 10, h); });
  const bola = grupo(g), esf = malha(new THREE.SphereGeometry(RB, 72, 48), mat('#FFFFFF', { map: tx, roughness: 0.24, metalness: 0.2 }), bola); esf.rotation.x = PI / 2; bola.userData.encaixe = true; esf.userData.encaixe = true;
  // a película de tinta: a fatia da bolinha que saiu de dentro do bico, do alto até o papel (é refeita a cada quadro)
  const pel = malha(new THREE.SphereGeometry(RB * 1.012, 32, 24, 0, 1), M.tinta, g); pel.rotation.x = PI / 2; pel.userData.encaixe = true;
  const pinta = (a) => { pel.visible = a < PI / 2 - 0.3; if (!pel.visible) return; pel.geometry.dispose(); pel.geometry = new THREE.SphereGeometry(RB * 1.012, 40, 32, a + PI, PI / 2 - a); };
  return { g, bola, esf, pel, pinta, tinta, filme, M };
}

// ---------- o desodorante, de cabeça para baixo como a caneta ----------
export function criarDesodorante(k) {
  const { THREE, mat, malha, tela, grupo } = k, g = grupo(), lathe = (pts, m) => malha(new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), 56), m, g);
  const tx = tela(256, 128, (c, w, h) => { c.fillStyle = '#FFF4FA'; c.fillRect(0, 0, w, h); c.fillStyle = '#FF7FB0'; for (let i = 0; i < 8; i++) { c.beginPath(); c.arc(16 + 32 * i, 30 + 36 * (i % 3), 9, 0, 7); c.fill(); } });
  const bola = malha(new THREE.SphereGeometry(0.72, 56, 40), mat('#FFFFFF', { map: tx, roughness: 0.3 }), grupo(g)); bola.rotation.x = PI / 2;
  lathe([[0.7, -0.1], [0.82, -0.12], [0.86, 0.0], [0.9, 0.75], [0.7, 0.8]], mat('#FFFFFF', { roughness: 0.4, side: THREE.DoubleSide })); const cr = lathe([[0.88, 0.7], [1.08, 0.72], [1.18, 1.2], [1.22, 2.6], [1.1, 4.4], [0.9, 4.6], [0, 4.62]], mat('#FF6FA6', { roughness: 0.35 })); void cr;
  const rot = tela(512, 256, (c, w, h) => { c.fillStyle = '#FFFFFF'; c.beginPath(); c.roundRect(6, 6, w - 12, h - 12, 60); c.fill(); c.fillStyle = '#E0407F'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = "900 84px 'Outfit', sans-serif"; c.fillText('ROLL-ON', w / 2, h / 2 + 6); });
  const pl = malha(new THREE.CylinderGeometry(1.235, 1.235, 0.72, 40, 1, true, -0.62, 1.24), mat('#FFFFFF', { map: rot, transparent: true, roughness: 0.5 }), g, [0, 2.15, 0]); pl.userData.encaixe = true;
  return { g, bola };
}

// ---------- a caneta cortada, com o furo do tubo na parede da direita (a ponta em y = 0) ----------
export const S = { R: 0.42, W: 0.07, Y0: 0.74, Y1: 2.86, FY: 1.62, FH: 0.075, RT: 0.15, TOPO: 2.42 };
export function criarCorte(k) {
  const { THREE, mat, malha, grupo } = k, M = materiais(k), g = grupo(), { R, W, Y0, Y1, FY, FH, RT, TOPO } = S, lathe = (pts, m) => malha(new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), 48), m, g);
  malha(new THREE.SphereGeometry(0.06, 32, 24), M.aco, g, [0, 0.045, 0]); lathe([[0.05, 0.04], [0.075, 0.05], [0.16, 0.36], [0.16, 0.44], [0, 0.44]], M.latao); lathe([[0.16, 0.42], [0.24, 0.42], [R, 0.68], [R, Y0], [0, Y0]], M.azul);
  const parede = mat('#3E7FB8', { roughness: 0.7, side: THREE.DoubleSide }), ret = (a, b) => [[R - W, a], [R, a], [R, b], [R - W, b]];
  const ge = new THREE.CylinderGeometry(R - W, R - W, Y1 - Y0, 56, 1, true, PI / 2, PI); malha(ge, parede, g, [0, (Y0 + Y1) / 2, 0]); malha(new THREE.CylinderGeometry(R, R, Y1 - Y0, 56, 1, true, PI / 2, PI), M.claro, g, [0, (Y0 + Y1) / 2, 0]);
  const face = (pts, l) => malha(new THREE.ShapeGeometry(forma(THREE, pts, l)), M.claroFace, g, [0, 0, 0.001]); face(ret(Y0, Y1), -1); face(ret(Y0, FY - FH), 1); face(ret(FY + FH, Y1), 1);
  lathe([[0, Y1], [R, Y1], [R, Y1 + 0.08], [R - 0.1, Y1 + 0.2], [0, Y1 + 0.22]], M.azul);
  // o tubinho da tinta: fundo atrás, duas paredes finas no corte e a coluna de tinta no meio
  const mt = mat('#EAF3FF', { roughness: 0.4, side: THREE.DoubleSide }); malha(new THREE.CylinderGeometry(RT + 0.02, RT + 0.02, TOPO - Y0, 40, 1, true, PI / 2, PI), mt, g, [0, (TOPO + Y0) / 2, 0]); for (const l of [-1, 1]) malha(new THREE.BoxGeometry(0.03, TOPO - Y0, 0.03), mt, g, [l * (RT + 0.02), (TOPO + Y0) / 2, 0.0]);
  const col = malha(new THREE.CylinderGeometry(RT, RT, 1, 40), M.tinta, g); col.userData.encaixe = true; const menisco = malha(new THREE.CylinderGeometry(RT, RT, 0.02, 40), mat('#4C63E8', { roughness: 0.3 }), g); menisco.userData.encaixe = true;
  return { g, col, menisco, parede, nivel: (y) => { col.scale.y = y - Y0; col.position.y = (y + Y0) / 2; menisco.position.y = y + 0.004; } };
}

// ---------- a tampa (aberta embaixo em y = 0, fechada em cima, com o furo no topo) ----------
export const TA = { H: 1.5, RB: 0.33, RT: 0.25, FR: 0.09 };
const perfilTampa = () => { const { H, RB: b, RT: t, FR } = TA; return [[b, 0], [t, H - 0.08], [t - 0.05, H], [FR + 0.02, H + 0.015], [FR, H], [FR, H - 0.09], [t - 0.06, H - 0.13], [b - 0.055, 0]]; };
export function criarTampa(k, { cortada = false } = {}) {
  const { THREE, mat, malha, grupo } = k, M = materiais(k), g = grupo(); if (cortada) meio(k, perfilTampa(), M.azul, M.azulFace, g, { z: 0.001 }); else { const p = perfilTampa(); malha(new THREE.LatheGeometry([...p, p[0]].map(([r, y]) => new THREE.Vector2(r, y)), 56), M.azul, g); }
  malha(new THREE.TorusGeometry(TA.FR + 0.045, 0.02, 14, 48), mat('#BFD4FF', { roughness: 0.4 }), g, [0, TA.H + 0.012, 0]).rotation.x = PI / 2; if (!cortada) malha(new THREE.CircleGeometry(TA.FR - 0.004, 32), mat('#050A2A'), g, [0, TA.H - 0.06, 0]).rotation.x = -PI / 2;
  if (!cortada) { const cl = grupo(g); malha(new THREE.BoxGeometry(0.16, 0.12, 0.14), M.azul, cl, [0.3, 1.37, 0]); malha(new THREE.BoxGeometry(0.07, 1.02, 0.14), M.azul, cl, [0.415, 0.92, 0]); malha(new THREE.SphereGeometry(0.055, 20, 14), M.azul, cl, [0.385, 0.45, 0]); }
  return { g, M };
}

// ---------- o cartaz do corpo (de frente, sem rosto) com a passagem do ar cortada ao meio ----------
export const G = { RL: 0.47, RE: 0.325, Y0: 0.5, YE: 1.22, Y1: 3.3 };
export function criarGarganta(k, bloco) {
  const { THREE, mat, malha, tela, grupo } = k, g = grupo(), W = 4.6, H = 5.0;
  const tx = tela(1104, 1200, (c, w, h) => {
    const X = (x) => w / 2 + x * 240, Y = (y) => h - y * 240, bola = (x, y, r, cor) => { c.fillStyle = cor; c.beginPath(); c.arc(X(x), Y(y), r * 240, 0, 7); c.fill(); };
    const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#7A5BE8'); gr.addColorStop(1, '#5237B8'); c.fillStyle = gr; c.fillRect(0, 0, w, h);
    c.fillStyle = '#3FC4BE'; c.beginPath(); c.moveTo(X(-0.6), Y(2.7)); c.quadraticCurveTo(X(-1.95), Y(2.5), X(-2.0), Y(1.4)); c.lineTo(X(-2.0), Y(0)); c.lineTo(X(2.0), Y(0)); c.lineTo(X(2.0), Y(1.4)); c.quadraticCurveTo(X(1.95), Y(2.5), X(0.6), Y(2.7)); c.closePath(); c.fill();
    c.fillStyle = '#F0AE80'; c.fillRect(X(-0.6), Y(3.1), 1.2 * 240, 0.5 * 240); for (const l of [-1, 1]) bola(l * 1.03, 3.72, 0.2, '#F0AE80'); bola(0, 3.8, 1.04, '#FFC79A');
    c.fillStyle = '#5A2E1A'; c.beginPath(); c.arc(X(0), Y(3.92), 1.08 * 240, PI, 0); c.quadraticCurveTo(X(0.75), Y(4.45), X(0.15), Y(4.28)); c.quadraticCurveTo(X(-0.45), Y(4.55), X(-1.08), Y(3.92)); c.fill();
    for (const l of [-1, 1]) { bola(l * 0.42, 3.82, 0.11, '#1A1230'); bola(l * 0.42 + 0.035, 3.86, 0.035, '#FFFFFF'); }
  }); malha(bloco(THREE, W + 0.2, H + 0.1, 0.16, 0.06), mat('#2E2390', { roughness: 0.7 }), g, [0, (H + 0.1) / 2, -0.72]); malha(new THREE.PlaneGeometry(W, H), new THREE.MeshBasicMaterial({ map: tx, color: new THREE.Color('#D9D9E6') }), g, [0, H / 2, -0.63]);
  const mPul = mat('#FF9DB8', { roughness: 0.6 }), pul = [-1, 1].map((l) => { const s = new THREE.Shape(); s.moveTo(0.1, 0.95); s.bezierCurveTo(0.5, 1.35, 1.1, 0.7, 1.12, -0.25); s.bezierCurveTo(1.12, -0.55, 0.5, -0.35, 0.16, -0.12); s.closePath(); const h = grupo(g, [l * 0.52, 0.72, -0.6]), me = malha(extrusao(THREE, s, 0.08, { bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 3 }), mPul, h); me.scale.x = l; if (l < 0) mPul.side = THREE.DoubleSide; return h; });
  const m = mat('#FF7FA0', { roughness: 0.55, side: THREE.DoubleSide }), mf = mat('#FFC2D2', { roughness: 0.7, side: THREE.DoubleSide }), { RL, RE, Y0, YE, Y1 } = G, e = 0.09, t = grupo(g);
  meio(k, [[RE, Y0], [RE, YE], [RL, YE + 0.16], [RL, Y1], [RL + e, Y1], [RL + e, YE + 0.1], [RE + e, YE - 0.08], [RE + e, Y0]], m, mf, t, { z: 0.001 });
  return { g, pul, mPul, tubo: t };
}

export function criarCoracao(k, cor = '#FF4D7E') {
  const { THREE, mat, malha, grupo } = k, g = grupo(), s = new THREE.Shape(); s.moveTo(0, -0.42); s.bezierCurveTo(-0.75, 0.05, -0.5, 0.55, -0.22, 0.5); s.bezierCurveTo(-0.08, 0.48, 0, 0.36, 0, 0.28); s.bezierCurveTo(0, 0.36, 0.08, 0.48, 0.22, 0.5); s.bezierCurveTo(0.5, 0.55, 0.75, 0.05, 0, -0.42);
  malha(extrusao(THREE, s, 0.12, { bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 5 }), mat(cor, { roughness: 0.3, emissive: new THREE.Color(cor), emissiveIntensity: 0.35 }), g, [0, 0, -0.06]); return g;
}

// ---------- a tinta solta: a poça e as contas (gotas, respingos, bolinhas de ar) ----------
export function geoPoca(THREE) {
  const N = 90, M = 9, P = [0, 1, 0], I = [], R = (a) => 1 + 0.12 * Math.sin(3 * a + 1) + 0.09 * Math.sin(5 * a) + 0.05 * Math.sin(9 * a + 2);
  for (let j = 1; j <= M; j++) for (let i = 0; i < N; i++) { const a = (i / N) * 2 * PI, u = j / M; P.push(u * R(a) * Math.cos(a), Math.sqrt(Math.max(0, 1 - Math.pow(u, 3.2))), -u * R(a) * Math.sin(a)); }
  for (let i = 0; i < N; i++) I.push(0, 1 + i, 1 + ((i + 1) % N)); for (let j = 0; j < M - 1; j++) for (let i = 0; i < N; i++) { const a = 1 + j * N + i, b = 1 + j * N + ((i + 1) % N), c = a + N, d = b + N; I.push(a, c, b, b, c, d); }
  const ge = new THREE.BufferGeometry(); ge.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); ge.setIndex(I); ge.computeVertexNormals(); return ge;
}
export function criarContas(k, m, MAX = 260) {
  const { THREE } = k, me = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 20, 14), m, MAX), M = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), s = new THREE.Vector3(); let n = 0; me.frustumCulled = false; me.userData.encaixe = true;
  return { me, zera: () => { n = 0; }, poe: (x, y, z, sx, sy = sx, sz = sx) => { if (n < MAX && sx > 0.0015) me.setMatrixAt(n++, M.compose(p.set(x, y, z), q, s.set(sx, sy, sz))); }, fecha: () => { me.count = n; me.visible = n > 0; me.instanceMatrix.needsUpdate = true; } };
}
export { criarCarimbo } from '../como_funciona_fechadura/pecas.js';
