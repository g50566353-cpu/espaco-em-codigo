// As estações da fábrica do vídeo "Como é feito um carro": só a construção das peças (sem tempo).
// Quem anima é o extra.js. Tudo em metros; a linha corre no eixo z, no sentido de +z.
const PI = Math.PI;

export function kit(THREE) {
  const mat = (cor, o = {}) => new THREE.MeshStandardMaterial({ color: new THREE.Color(cor), roughness: 0.8, metalness: 0, ...o });
  const basico = (cor, o = {}) => new THREE.MeshBasicMaterial({ color: new THREE.Color(cor), ...o });
  const malha = (geo, m, pai, pos) => { const me = new THREE.Mesh(geo, m); if (pos) me.position.set(pos[0], pos[1], pos[2]); if (pai) pai.add(me); return me; };
  const caixa = (x0, x1, y0, y1, z0, z1, m, pai) => malha(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), m, pai, [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2]);
  const cil = (r, comp, eixo, m, pai, pos, seg = 16) => { const me = malha(new THREE.CylinderGeometry(r, r, comp, seg), m, pai, pos); if (eixo === 'x') me.rotation.z = PI / 2; if (eixo === 'z') me.rotation.x = PI / 2; return me; };
  const tela = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); f(g, w, h); const tx = new THREE.CanvasTexture(c); tx.anisotropy = 8; return tx; };
  const radial = (stops, n = 64) => tela(n, n, (g) => { const r = g.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2); stops.forEach(([o, c]) => r.addColorStop(o, c)); g.fillStyle = r; g.fillRect(0, 0, n, n); });
  const grupo = (pai, pos) => { const g = new THREE.Group(); if (pos) g.position.set(pos[0], pos[1], pos[2]); if (pai) pai.add(g); return g; };
  return { THREE, mat, basico, malha, caixa, cil, tela, radial, grupo };
}

// ---------- o piso, a esteira da linha e as luzes do chão ----------
// As peças do chão ficam lado a lado, todas em y = 0 (nada em cima de nada): a 100 m de distância
// duas superfícies a 1 cm uma da outra brigam no z e piscam.
export function criarPiso(k, { z0, z1 }) {
  const { THREE, mat, basico, malha, tela, radial, grupo } = k;
  const g = grupo();
  const texPiso = tela(256, 256, (c, w, h) => {
    c.fillStyle = '#1B212C'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 1100; i++) { c.fillStyle = `rgba(255,255,255,${(Math.random() * 0.04).toFixed(3)})`; c.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
    c.strokeStyle = 'rgba(0,0,0,0.5)'; c.lineWidth = 3; c.strokeRect(0, 0, w, h);
  });
  texPiso.wrapS = texPiso.wrapT = THREE.RepeatWrapping;
  const mPiso = mat('#FFFFFF', { map: texPiso, roughness: 0.62 });
  // um retângulo deitado no chão, com o desenho medido em metros do mundo (lado = metros por repetição)
  const chao = (x0, x1, za, zb, m, lado = 6, ladoZ = lado) => {
    const ge = new THREE.PlaneGeometry(x1 - x0, zb - za); const cx = (x0 + x1) / 2, cz = (za + zb) / 2, p = ge.attributes.position, uv = ge.attributes.uv;
    for (let i = 0; i < p.count; i++) uv.setXY(i, (cx + p.getX(i)) / lado, (cz - p.getY(i)) / ladoZ);
    const me = malha(ge, m, g, [cx, 0, cz]); me.rotation.x = -PI / 2; return me;
  };
  const L = 420, B = 1.72;
  chao(-L, -B, -L, L, mPiso); chao(B, L, -L, L, mPiso); chao(-B, B, -L, z0, mPiso); chao(-B, B, z1, L, mPiso);
  // a esteira: lâminas escuras com setas no sentido da linha
  const texEst = tela(128, 128, (c, w, h) => {
    c.fillStyle = '#272E3B'; c.fillRect(0, 0, w, h);
    c.fillStyle = '#12151C'; c.fillRect(0, 0, w, 5); c.fillRect(0, h / 2, w, 5);
    c.fillStyle = '#3A4353'; c.fillRect(0, 0, 9, h); c.fillRect(w - 9, 0, 9, h);
    c.strokeStyle = 'rgba(160,190,235,0.36)'; c.lineWidth = 7; c.lineJoin = 'miter';
    c.beginPath(); c.moveTo(34, 96); c.lineTo(64, 66); c.lineTo(94, 96); c.stroke();
  });
  texEst.wrapS = texEst.wrapT = THREE.RepeatWrapping;
  const mEst = mat('#FFFFFF', { map: texEst, roughness: 0.5 });
  chao(-1.15, 1.15, z0, z1, mEst, 2.3, -2.4);
  const mBorda = mat('#161A22', { roughness: 0.7 }), mAmarelo = basico('#B98D22');
  for (const s of [-1, 1]) { chao(Math.min(s * 1.15, s * 1.62), Math.max(s * 1.15, s * 1.62), z0, z1, mBorda); chao(Math.min(s * 1.62, s * B), Math.max(s * 1.62, s * B), z0, z1, mAmarelo); }
  // o que fica desenhado em cima do chão (poças de luz, riscos das faixas) não escreve profundidade e ganha um empurrão para a frente
  const texPoca = radial([[0, 'rgba(255,255,255,1)'], [0.45, 'rgba(255,255,255,0.45)'], [1, 'rgba(255,255,255,0)']], 128);
  const emCima = (o) => ({ transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -3, ...o });
  const poca = (x, z, rx, rz = rx, cor = '#6E86B4', op = 0.3) => { const p = malha(new THREE.PlaneGeometry(2 * rx, 2 * rz), basico(cor, emCima({ map: texPoca, opacity: op, blending: THREE.AdditiveBlending })), g, [x, 0.03, z]); p.rotation.x = -PI / 2; p.renderOrder = 1; return p; };
  const risco = (x0, x1, za, zb, cor = '#39455C', op = 0.8) => { const p = malha(new THREE.PlaneGeometry(x1 - x0, zb - za), basico(cor, emCima({ opacity: op })), g, [(x0 + x1) / 2, 0.02, (za + zb) / 2]); p.rotation.x = -PI / 2; p.renderOrder = 1; return p; };
  return { g, texEst, poca, risco, emCima };
}

// ---------- o rolo de aço no desenrolador, com a fita que vai para a prensa ----------
export function criarRolo(k) {
  const { THREE, mat, malha, caixa, cil, tela, grupo } = k;
  const g = grupo();
  const mAco = mat('#C2CBD6', { roughness: 0.28, metalness: 0.75 });
  const mEsc = mat('#262A33', { roughness: 0.7 }), mAzul = mat('#31598F', { roughness: 0.6 });
  const R = 1.05, RI = 0.36, L = 1.5, YC = 1.55;
  const bob = grupo(g, [0, YC, 0]);
  const texEsp = tela(256, 256, (c, w) => {
    c.fillStyle = '#AEB8C4'; c.fillRect(0, 0, w, w);
    for (let r = 44; r < 126; r += 2.2) { c.strokeStyle = `rgba(${40 + (r * 7) % 40},${50 + (r * 5) % 40},${66 + (r * 3) % 40},0.55)`; c.lineWidth = 1; c.beginPath(); c.arc(128, 128, r, 0, 2 * PI); c.stroke(); }
    c.strokeStyle = 'rgba(255,255,255,0.5)'; c.lineWidth = 3; c.beginPath(); c.moveTo(128, 128); c.lineTo(250, 110); c.stroke();
  });
  const casca = malha(new THREE.CylinderGeometry(R, R, L, 56, 1, true), mAco, bob); casca.rotation.z = PI / 2;
  for (const s of [-1, 1]) { const t = malha(new THREE.RingGeometry(RI, R, 56), mat('#FFFFFF', { map: texEsp, roughness: 0.4, metalness: 0.4, side: THREE.DoubleSide }), bob, [s * L / 2, 0, 0]); t.rotation.y = s * PI / 2; }
  const furo = malha(new THREE.CylinderGeometry(RI, RI, L, 28, 1, true), mat('#1B1E25', { side: THREE.BackSide }), bob); furo.rotation.z = PI / 2;
  cil(RI - 0.04, 2.5, 'x', mEsc, g, [0, YC, 0], 20);
  for (const s of [-1, 1]) { caixa(s * 1.0, s * 1.25, 0, YC + 0.25, -0.34, 0.34, mAzul, g); caixa(s * 0.9, s * 1.35, 0, 0.12, -0.9, 0.9, mEsc, g); }
  // a fita: sai do alto do rolo, desce e segue reta até a prensa (9 m à frente)
  const curva = new THREE.CatmullRomCurve3([[0, YC + R, -0.05], [0, YC + R - 0.02, 0.7], [0, 2.1, 1.9], [0, 1.45, 3.0], [0, 1.16, 4.0], [0, 1.14, 5.2], [0, 1.14, 7.9], [0, 1.14, 9.35]].map((p) => new THREE.Vector3(p[0], p[1], p[2])), false, 'catmullrom', 0.4);
  const N = 72, pos = [], uv = [], idx = []; let comp = 0, ant = null;
  for (let i = 0; i <= N; i++) { const p = curva.getPoint(i / N); if (ant) comp += p.distanceTo(ant); ant = p; pos.push(-0.66, p.y, p.z, 0.66, p.y, p.z); uv.push(0, comp / 1.2, 1, comp / 1.2); if (i < N) { const a = i * 2; idx.push(a, a + 1, a + 3, a, a + 3, a + 2); } }
  const gf = new THREE.BufferGeometry(); gf.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); gf.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); gf.setIndex(idx); gf.computeVertexNormals();
  const texFita = tela(64, 64, (c, w, h) => { c.fillStyle = '#C6CFDA'; c.fillRect(0, 0, w, h); c.fillStyle = 'rgba(255,255,255,0.55)'; c.fillRect(0, 6, w, 5); c.fillStyle = 'rgba(70,84,104,0.35)'; c.fillRect(0, 36, w, 3); });
  texFita.wrapS = texFita.wrapT = THREE.RepeatWrapping;
  const fita = malha(gf, mat('#FFFFFF', { map: texFita, roughness: 0.3, metalness: 0.6, side: THREE.DoubleSide }), g);
  // a mesa de rolos que endireita a chapa
  caixa(-0.85, 0.85, 0, 1.02, 3.7, 7.9, mAzul, g);
  for (let i = 0; i < 7; i++) cil(0.06, 1.6, 'x', mEsc, g, [0, 1.08, 4.0 + i * 0.6], 10);
  return { g, bob, fita, texFita, R, YC };
}

// ---------- a prensa ----------
export function criarPrensa(k) {
  const { THREE, mat, basico, malha, caixa, cil, tela, grupo } = k;
  const g = grupo();
  const mA = mat('#2F5F9F', { roughness: 0.55 }), mA2 = mat('#3B74BE', { roughness: 0.5 }), mEsc = mat('#1E222B', { roughness: 0.75 }), mAco = mat('#AEB7C3', { roughness: 0.35, metalness: 0.5 });
  for (const s of [-1, 1]) { caixa(s * 1.42, s * 2.12, 0, 4.2, -0.8, 0.8, mA, g); caixa(s * 0.5, s * 0.9, 3.5, 4.2, -0.24, 0.24, mEsc, g); }
  caixa(-2.12, 2.12, 4.2, 5.7, -0.9, 0.9, mA, g);
  caixa(-1.42, 1.42, 0, 0.92, -0.85, 0.85, mEsc, g);
  caixa(-1.12, 1.12, 0.92, 1.12, -0.68, 0.68, mAco, g);                       // matriz de baixo
  const martelo = grupo(g);
  caixa(-1.38, 1.38, 0.25, 1.3, -0.74, 0.74, mA2, martelo);
  caixa(-1.12, 1.12, 0.02, 0.25, -0.68, 0.68, mAco, martelo);                 // matriz de cima
  const texFaixa = tela(256, 32, (c, w, h) => { c.fillStyle = '#F2C230'; c.fillRect(0, 0, w, h); c.fillStyle = '#15171C'; for (let i = -1; i < 12; i++) { c.beginPath(); c.moveTo(i * 26, h); c.lineTo(i * 26 + 13, h); c.lineTo(i * 26 + 29, 0); c.lineTo(i * 26 + 16, 0); c.fill(); } });
  for (const s of [-1, 1]) malha(new THREE.PlaneGeometry(2.76, 0.2), basico('#FFFFFF', { map: texFaixa, side: THREE.DoubleSide }), martelo, [0, 0.39, s * 0.745]);
  for (const s of [-1, 1]) cil(0.17, 2.2, 'y', mAco, martelo, [s * 0.7, 2.4, 0], 16);
  // a seta da força (dourada), na frente da prensa
  const seta = grupo(g, [0, 0, 0.95]);
  const mOuro = basico('#FFD166');
  const haste = malha(new THREE.BoxGeometry(0.46, 1, 0.1), mOuro, seta); haste.geometry.translate(0, 0.5, 0);
  const sh = new THREE.Shape(); sh.moveTo(-0.62, 0); sh.lineTo(0.62, 0); sh.lineTo(0, -0.78); sh.closePath();
  const ponta = malha(new THREE.ExtrudeGeometry(sh, { depth: 0.1, bevelEnabled: false }), mOuro, seta, [0, 0, -0.05]);
  seta.visible = false;
  return { g, martelo, seta, haste, ponta, Y_BAIXO: 1.12, Y_ALTO: 2.75 };
}

// ---------- um robô de braço (solda ou pintura) ----------
export function criarRobo(k, { cor = '#F2B90F', tipo = 'solda' } = {}) {
  const { THREE, mat, basico, malha, caixa, cil, grupo } = k;
  const L1 = 1.3, L2 = 1.2, H0 = 1.0;
  const mC = mat(cor, { roughness: 0.5 }), mE = mat('#22252D', { roughness: 0.7 });
  const g = grupo();
  cil(0.44, 0.16, 'y', mE, g, [0, 0.08, 0], 20);
  cil(0.3, 0.6, 'y', mC, g, [0, 0.46, 0], 18);
  const giro = grupo(g, [0, 0.76, 0]);
  caixa(-0.27, 0.27, 0, 0.4, -0.3, 0.36, mC, giro);
  const ombro = grupo(giro, [0, H0 - 0.76, 0.1]);
  cil(0.18, 0.56, 'x', mE, ombro, [0, 0, 0], 16);
  caixa(-0.13, 0.13, -0.13, 0.13, 0, L1, mC, ombro);
  const cot = grupo(ombro, [0, 0, L1]);
  cil(0.15, 0.44, 'x', mE, cot, [0, 0, 0], 16);
  caixa(-0.1, 0.1, -0.1, 0.1, 0, L2 - 0.3, mC, cot);
  const punho = grupo(cot, [0, 0, L2 - 0.3]);
  let cone = null;
  if (tipo === 'solda') { caixa(-0.09, 0.09, -0.11, 0.11, 0, 0.16, mE, punho); const cu = mat('#C8763A', { roughness: 0.4, metalness: 0.5 }); cil(0.022, 0.2, 'z', cu, punho, [0, 0.06, 0.22], 8); cil(0.022, 0.2, 'z', cu, punho, [0, -0.06, 0.22], 8); }
  else {
    cil(0.07, 0.2, 'z', mE, punho, [0, 0, 0.1], 12);
    const sino = malha(new THREE.CylinderGeometry(0.1, 0.05, 0.1, 16), mat('#D7DCE4', { roughness: 0.3, metalness: 0.5 }), punho, [0, 0, 0.25]); sino.rotation.x = PI / 2;
    const gc = new THREE.ConeGeometry(0.5, 1.0, 24, 1, true); gc.rotateX(-PI / 2); gc.translate(0, 0, 0.5);   // ponta no sino, abre para +z
    cone = malha(gc, basico('#FFFFFF', { transparent: true, opacity: 0.3, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }), punho, [0, 0, 0.3]); cone.visible = false; cone.renderOrder = 9;
  }
  // aponta a ferramenta para o ponto p (coordenadas do próprio robô)
  function mirar(p) {
    giro.rotation.y = Math.atan2(p.x, p.z);
    const dh = Math.hypot(p.x, p.z) - 0.1, dy = p.y - H0;
    const d = Math.min(L1 + L2 - 0.03, Math.max(0.5, Math.hypot(dh, dy)));
    const a = Math.atan2(dy, dh), b = Math.acos((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d)), c = Math.acos((L1 * L1 + L2 * L2 - d * d) / (2 * L1 * L2));
    ombro.rotation.x = -(a + b); cot.rotation.x = PI - c;
  }
  mirar(new THREE.Vector3(0, 1.5, 1.4));
  return { g, mirar, punho, cone };
}

// ---------- o tanque de tinta (parede da frente de vidro, placas de eletricidade no fundo) ----------
export function criarTanque(k) {
  const { THREE, mat, malha, caixa, grupo } = k;
  const LX = 1.6, LZ = 3.5, AH = 1.95, NIV = 1.76, E = 0.14;
  const g = grupo();
  const mT = mat('#33415A', { roughness: 0.6 }), mBorda = mat('#8B96A8', { roughness: 0.4, metalness: 0.4 });
  caixa(LX, LX + E, 0, AH, -LZ - E, LZ + E, mT, g);
  caixa(-LX - E, LX + E, 0, AH, LZ, LZ + E, mT, g); caixa(-LX - E, LX + E, 0, AH, -LZ - E, -LZ, mT, g);
  caixa(-LX, LX, 0, 0.06, -LZ, LZ, mT, g);
  for (const z of [-LZ - E / 2, LZ + E / 2]) caixa(-LX - E - 0.03, -LX + 0.02, 0, AH + 0.04, z - 0.1, z + 0.1, mBorda, g);
  caixa(-LX - E - 0.03, -LX + 0.02, AH - 0.04, AH + 0.04, -LZ - E, LZ + E, mBorda, g);
  caixa(-LX - E - 0.03, -LX + 0.02, 0, 0.1, -LZ - E, LZ + E, mBorda, g);
  const vidro = caixa(-LX - E + 0.03, -LX - 0.03, 0.1, AH - 0.04, -LZ, LZ, mat('#BFE4FF', { transparent: true, opacity: 0.13, roughness: 0.05, depthWrite: false }), g); vidro.renderOrder = 6;
  const liquido = caixa(-LX, LX, 0.06, NIV, -LZ, LZ, mat('#5FA9A4', { transparent: true, opacity: 0.5, roughness: 0.3, depthWrite: false }), g); liquido.renderOrder = 3;
  const tampa = malha(new THREE.PlaneGeometry(2 * LX, 2 * LZ, 20, 44), mat('#8ED6CE', { transparent: true, opacity: 0.6, roughness: 0.06, metalness: 0.1, depthWrite: false, side: THREE.DoubleSide }), g, [0, NIV, 0]); tampa.rotation.x = -PI / 2; tampa.renderOrder = 4;
  const placas = [];
  const mPlaca = () => mat('#9BA7B8', { roughness: 0.35, metalness: 0.5, emissive: new THREE.Color('#58C8FF'), emissiveIntensity: 0 });
  for (let i = 0; i < 6; i++) { const m = mPlaca(); placas.push({ m, p: new THREE.Vector3(LX - 0.08, 0.95, -2.9 + i * 1.16) }); caixa(LX - 0.1, LX - 0.04, 0.35, 1.55, -3.15 + i * 1.16, -2.65 + i * 1.16, m, g); }
  for (let i = 0; i < 4; i++) { const m = mPlaca(); placas.push({ m, p: new THREE.Vector3(0, 0.12, -2.6 + i * 1.74) }); caixa(-0.9, 0.9, 0.07, 0.12, -2.9 + i * 1.74, -2.3 + i * 1.74, m, g); }
  const hastes = [];
  for (let i = 0; i < 5; i++) { const m = mPlaca(), z = -2.8 + i * 1.4; hastes.push({ m, p: new THREE.Vector3(-LX + 0.12, 0.95, z) }); caixa(-LX + 0.08, -LX + 0.16, 0.2, 1.7, z - 0.05, z + 0.05, m, g); }
  return { g, liquido, tampa, vidro, placas, hastes, LX, LZ, NIV, AH };
}

// ---------- o trilho do alto e o gancho que carrega a carroceria ----------
export function criarTrilho(k, z0, z1, y = 5.15) {
  const { mat, caixa, grupo } = k;
  const g = grupo(); const m = mat('#3A4252', { roughness: 0.6 });
  caixa(-0.13, 0.13, y, y + 0.26, z0, z1, m, g);
  for (let z = z0 + 1.5; z <= z1 - 1; z += 9) { caixa(3.1, 3.4, 0, y + 0.26, z - 0.15, z + 0.15, m, g); caixa(0.13, 3.4, y + 0.04, y + 0.22, z - 0.1, z + 0.1, m, g); }
  return { g, y };
}
// O gancho segura a carroceria pelas duas pontas (frente e trás), por fora das rodas: as hastes descem em
// x = ±1,04 e z = ±2,3 (fora do carro) e uma barra de cada ponta entra embaixo do chassi (z = ±1,92).
// Aberto (aberto = 1), as barras recuam para baixo das hastes e o carro sai livre; alt = quanto a carroceria está levantada.
export function criarGancho(k, yTrilho = 5.15) {
  const { THREE, mat, malha, caixa, grupo } = k;
  const g = grupo(); const mA = mat('#E0902A', { roughness: 0.5 }), mE = mat('#2A2E38', { roughness: 0.6 });
  caixa(-0.34, 0.34, yTrilho - 0.34, yTrilho + 0.02, -0.7, 0.7, mE, g);           // o carrinho no trilho
  const YT = yTrilho - 0.5, ZB = 2.3, XB = 1.04;
  caixa(-0.06, 0.06, YT, yTrilho - 0.3, -0.06, 0.06, mA, g);
  caixa(-0.06, 0.06, YT - 0.1, YT, -ZB, ZB, mA, g);
  for (const z of [-ZB, ZB]) caixa(-XB - 0.05, XB + 0.05, YT - 0.1, YT, z - 0.06, z + 0.06, mA, g);
  const hastes = [];
  const gh = new THREE.CylinderGeometry(0.035, 0.035, 1, 8); gh.translate(0, -0.5, 0);
  for (const s of [-1, 1]) for (const z of [-ZB, ZB]) hastes.push(malha(gh, mA, g, [s * XB, YT - 0.1, z]));
  const pes = [];
  for (const sz of [-1, 1]) {
    const pe = grupo(g);
    caixa(-XB - 0.05, XB + 0.05, 0.13, 0.2, -0.07, 0.07, mA, pe);
    const liga = [-1, 1].map((s) => caixa(s * XB - 0.05, s * XB + 0.05, 0.13, 0.2, -0.5, 0.5, mA, pe));
    pes.push({ pe, sz, liga });
  }
  const ajustar = (alt, aberto = 0) => {
    const zp = 1.92 + (ZB - 1.92) * Math.min(1, Math.max(0, aberto)), L = ZB - zp;
    for (const { pe, sz, liga } of pes) { pe.position.set(0, alt, sz * zp); for (const l of liga) { l.scale.z = Math.max(0.001, L); l.position.z = (sz * L) / 2; } }
    for (const h of hastes) h.scale.y = Math.max(0.05, YT - 0.1 - (0.165 + alt));
  };
  ajustar(0, 1);
  return { g, ajustar };
}
// o estrado que leva a carroceria pelo chão (curto o bastante para as barras do gancho entrarem nas pontas)
export function criarEstrado(k) {
  const { mat, caixa, grupo } = k;
  const g = grupo(); const m = mat('#4E5C76', { roughness: 0.6 });
  for (const s of [-1, 1]) caixa(s * 0.62, s * 0.74, 0.03, 0.2, -1.7, 1.7, m, g);
  for (const z of [-1.4, 0, 1.4]) caixa(-0.74, 0.74, 0.05, 0.14, z - 0.08, z + 0.08, m, g);
  return { g };
}

// ---------- a cabine de pintura e o forno ----------
// a cabine é aberta nas pontas e alta: o gancho entra e sai sem cruzar viga nenhuma (as luzes ficam fora do caminho das hastes)
export function criarCabine(k) {
  const { mat, basico, caixa, grupo } = k;
  const g = grupo(); const mB = mat('#D5DAE3', { roughness: 0.5 });
  caixa(-2.6, 2.6, 0, 0.03, -3.2, 3.2, mat('#3A4352', { roughness: 0.5 }), g);
  for (const z of [-3.1, 3.1]) for (const s of [-1, 1]) caixa(s * 2.5, s * 2.62, 0, 4.78, z - 0.06, z + 0.06, mB, g);
  for (const s of [-1, 1]) caixa(s * 2.5, s * 2.62, 4.66, 4.78, -3.1, 3.1, mB, g);
  const luz = [-1, 1].map((s) => caixa(Math.min(s * 1.25, s * 2.3), Math.max(s * 1.25, s * 2.3), 4.56, 4.62, -2.6, 2.6, basico('#F3F8FF'), g));
  return { g, luz };
}
// o forno: arcos com brasa por dentro; o teto tem uma fenda no meio por onde passam as hastes do gancho
export function criarForno(k, n = 6, passo = 1.1) {
  const { THREE, mat, caixa, grupo } = k;
  const g = grupo(); const mF = mat('#2A2E37', { roughness: 0.7 });
  const mBrasa = mat('#3A1A0C', { roughness: 0.6, emissive: new THREE.Color('#FF6A1A'), emissiveIntensity: 0.25 });
  for (let i = 0; i < n; i++) { const z = (i - (n - 1) / 2) * passo;
    for (const s of [-1, 1]) {
      caixa(s * 1.62, s * 1.92, 0, 2.75, z - 0.26, z + 0.26, mF, g); caixa(s * 1.55, s * 1.62, 0.2, 2.3, z - 0.2, z + 0.2, mBrasa, g);
      caixa(Math.min(s * 1.15, s * 1.92), Math.max(s * 1.15, s * 1.92), 2.45, 2.75, z - 0.26, z + 0.26, mF, g);
      caixa(Math.min(s * 1.15, s * 1.55), Math.max(s * 1.15, s * 1.55), 2.38, 2.45, z - 0.2, z + 0.2, mBrasa, g);
    } }
  return { g, mBrasa, comp: n * passo };
}

// ---------- o elevador que sobe o motor ----------
export function criarElevador(k) {
  const { THREE, mat, malha, caixa, grupo } = k;
  const g = grupo(); const mA = mat('#E0902A', { roughness: 0.5 }), mE = mat('#2A2E38', { roughness: 0.6 });
  caixa(-0.78, 0.78, 0, 0.16, -1.95, 1.95, mE, g);
  const mesa = caixa(-0.74, 0.74, -0.1, 0, -1.9, 1.9, mA, g);
  const LB = 3.5, barras = [];
  for (const s of [-1, 1]) for (const d of [-1, 1]) { const b = malha(new THREE.BoxGeometry(0.07, 0.09, LB), mE, g, [s * 0.66, 0.2, 0]); b.userData.d = d; barras.push(b); }
  const ajustar = (yMesa) => { mesa.position.y = yMesa - 0.05; const Hh = Math.max(0.02, yMesa - 0.1 - 0.16); const an = Math.asin(Math.min(0.98, Hh / LB)); for (const b of barras) { b.position.y = 0.16 + Hh / 2; b.rotation.x = b.userData.d * an; } };
  ajustar(0.4);
  return { g, ajustar };
}

// ---------- o teste de chuva ----------
export function criarChuveiro(k) {
  const { THREE, mat, basico, malha, caixa, cil, grupo } = k;
  const g = grupo(); const mP = mat('#93A4BA', { roughness: 0.4, metalness: 0.3 });
  const piso = malha(new THREE.PlaneGeometry(5.2, 7.6), mat('#0B1018', { roughness: 0.34 }), g, [0, 0.016, 0]); piso.rotation.x = -PI / 2;
  for (const z of [-2.4, 0, 2.4]) {
    for (const s of [-1, 1]) { cil(0.06, 3.4, 'y', mP, g, [s * 2.0, 1.7, z], 10); caixa(s * 1.93, s * 1.96, 0.3, 3.2, z - 0.03, z + 0.03, basico('#9FE6FF'), g); }
    cil(0.06, 4.1, 'x', mP, g, [0, 3.4, z], 10);
    for (let i = -3; i <= 3; i++) { const b = malha(new THREE.ConeGeometry(0.06, 0.14, 8), mP, g, [i * 0.52, 3.3, z]); b.rotation.x = PI; }
  }
  for (const s of [-1, 1]) cil(0.05, 4.9, 'z', mP, g, [s * 2.0, 3.4, 0], 10);
  return { g, LX: 1.85, LZ: 3.3, YT: 3.3 };
}

// ---------- o portal da saída, com o relógio ----------
export function criarPortal(k, giroRelogio = -0.56) {
  const { THREE, mat, basico, malha, caixa, tela, radial, grupo } = k;
  const g = grupo(); const m = mat('#2B3140', { roughness: 0.6 });
  for (const s of [-1, 1]) { caixa(s * 2.25, s * 2.6, 0, 4.5, -0.18, 0.18, m, g); caixa(s * 2.2, s * 2.25, 0.3, 4.2, -0.05, 0.05, basico('#8FD0FF'), g); }
  caixa(-2.6, 2.6, 4.5, 4.9, -0.2, 0.2, m, g);
  caixa(-2.2, 2.2, 4.44, 4.5, -0.05, 0.05, basico('#8FD0FF'), g);
  const rel = grupo(g, [0, 5.95, 0]); rel.rotation.y = giroRelogio;
  const aro = malha(new THREE.CylinderGeometry(1.0, 1.0, 0.18, 44), m, rel); aro.rotation.x = PI / 2;
  caixa(-0.1, 0.1, -1.1, -0.9, -0.08, 0.08, m, rel);
  const texFace = tela(256, 256, (c, w) => {
    c.fillStyle = '#F4F7FB'; c.beginPath(); c.arc(128, 128, 126, 0, 2 * PI); c.fill();
    c.fillStyle = '#1A2130';
    for (let i = 0; i < 12; i++) { c.save(); c.translate(128, 128); c.rotate((i * PI) / 6); const g3 = i % 3 === 0; c.fillRect(g3 ? -6 : -3, -118, g3 ? 12 : 6, g3 ? 28 : 16); c.restore(); }
  });
  malha(new THREE.CircleGeometry(0.9, 44), basico('#FFFFFF', { map: texFace }), rel, [0, 0, 0.095]);
  const mkPont = (larg, comp, cor, z) => { const gp = new THREE.BoxGeometry(larg, comp, 0.02); gp.translate(0, comp / 2 - 0.08, 0); return malha(gp, basico(cor), rel, [0, 0, z]); };
  const pH = mkPont(0.085, 0.5, '#1A2130', 0.11), pM = mkPont(0.05, 0.82, '#E5322D', 0.13);
  const miolo = malha(new THREE.CircleGeometry(0.07, 16), basico('#1A2130'), rel, [0, 0, 0.145]);
  const texBr = radial([[0, 'rgba(255,255,255,1)'], [0.3, 'rgba(255,255,255,0.5)'], [1, 'rgba(255,255,255,0)']]);
  const astro = (cor, r) => { const a = grupo(rel); malha(new THREE.SphereGeometry(r, 18, 12), basico(cor), a); const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: texBr, color: new THREE.Color(cor), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); s.scale.setScalar(r * 5); a.add(s); a.visible = false; return a; };
  const sol = astro('#FFD166', 0.17), lua = astro('#BFD6FF', 0.13);
  return { g, rel, pH, pM, sol, lua, Y_REL: 5.95 };
}
