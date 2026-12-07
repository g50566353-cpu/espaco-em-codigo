// A fábrica do vídeo "Como é feito um avião": só a construção (sem tempo). Quem anima é o extra.js.
// Tudo em metros. A linha corre no eixo x, da esquerda (o trilho do trem) para a direita (a pista).
// Estações: o trem para em x = 0 (corpo, canos e fios, guindaste, asas, rodas, tanque), a cauda em 40,
// o teste do ar em 80, os motores em 120. O galpão vai de x = −30 a 150; o arco de pintura fica em 180
// e a cabeceira da pista em 222. O chão é feito de retângulos lado a lado, todos em y = 0 (nada em cima
// de nada): longe da câmera, duas superfícies a poucos centímetros uma da outra brigam e piscam.
const PI = Math.PI;

export const X = { TREM: 0, CAUDA: 40, AR: 80, MOTOR: 120, SAIDA: 150, ARCO: 180, CABECEIRA: 222, DECOLA: 235 };

export function kit(THREE) {
  const mat = (cor, o = {}) => new THREE.MeshStandardMaterial({ color: new THREE.Color(cor), roughness: 0.8, metalness: 0, ...o });
  const basico = (cor, o = {}) => new THREE.MeshBasicMaterial({ color: new THREE.Color(cor), ...o });
  const malha = (geo, m, pai, pos) => { const me = new THREE.Mesh(geo, m); if (pos) me.position.set(pos[0], pos[1], pos[2]); if (pai) pai.add(me); return me; };
  const caixa = (x0, x1, y0, y1, z0, z1, m, pai) => malha(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), m, pai, [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2]);
  const cil = (r, comp, eixo, m, pai, pos, seg = 16) => { const me = malha(new THREE.CylinderGeometry(r, r, comp, seg), m, pai, pos); if (eixo === 'x') me.rotation.z = PI / 2; if (eixo === 'z') me.rotation.x = PI / 2; return me; };
  // o estúdio desliga o gerenciamento de cor (a cor do design é a cor da tela): as texturas ficam sem espaço de cor
  const tela = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); f(g, w, h); const tx = new THREE.CanvasTexture(c); tx.anisotropy = 8; return tx; };
  const radial = (stops, n = 64) => tela(n, n, (g) => { const r = g.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2); stops.forEach(([o, c]) => r.addColorStop(o, c)); g.fillStyle = r; g.fillRect(0, 0, n, n); });
  const grupo = (pai, pos) => { const g = new THREE.Group(); if (pos) g.position.set(pos[0], pos[1], pos[2]); if (pai) pai.add(g); return g; };
  return { THREE, mat, basico, malha, caixa, cil, tela, radial, grupo };
}

// ---------- o chão: galpão, pátio, pista, grama e o trilho do trem ----------
export function criarChao(k) {
  const { THREE, mat, basico, malha, tela, grupo } = k;
  const g = grupo();
  // um retângulo deitado no chão, com o desenho medido em metros (ladoX e ladoZ = metros por repetição);
  // sem repetição (ladoX = null), a textura cobre o retângulo inteiro
  const chao = (x0, x1, z0, z1, m, ladoX = null, ladoZ = ladoX) => {
    const ge = new THREE.PlaneGeometry(x1 - x0, z1 - z0); const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, p = ge.attributes.position, uv = ge.attributes.uv;
    if (ladoX) for (let i = 0; i < p.count; i++) uv.setXY(i, (cx + p.getX(i)) / ladoX, (cz - p.getY(i)) / ladoZ);
    const me = malha(ge, m, g, [cx, 0, cz]); me.rotation.x = -PI / 2; return me;
  };
  const ruido = (c, w, h, n, a) => { for (let i = 0; i < n; i++) { c.fillStyle = `rgba(255,255,255,${(Math.random() * a).toFixed(3)})`; c.fillRect(Math.random() * w, Math.random() * h, 2, 2); } };
  // grama escura (o resto do mundo)
  const texGrama = tela(256, 256, (c, w, h) => { c.fillStyle = '#18221F'; c.fillRect(0, 0, w, h); ruido(c, w, h, 2400, 0.05); for (let i = 0; i < 900; i++) { c.fillStyle = `rgba(0,0,0,${(Math.random() * 0.12).toFixed(3)})`; c.fillRect(Math.random() * w, Math.random() * h, 3, 3); } });
  texGrama.wrapS = texGrama.wrapT = THREE.RepeatWrapping;
  const mGrama = mat('#FFFFFF', { map: texGrama, roughness: 0.95 });
  const L = 6000;
  const G = (x0, x1, z0, z1) => chao(x0, x1, z0, z1, mGrama, 24);
  G(-L, -30, -L, L); G(-30, 150, 34, L); G(-30, 150, -L, -34); G(150, 222, 40, L); G(150, 222, -L, -40); G(222, L, 22.5, L); G(222, L, -L, -22.5); G(4000, L, -22.5, 22.5);
  // o piso do galpão: concreto com juntas, a faixa amarela da linha e as marcas das estações
  const texGalpao = tela(2160, 816, (c, w, h) => {
    const sx = w / 180, sz = h / 68, X = (x) => (x + 30) * sx, Z = (z) => (z + 34) * sz;
    c.fillStyle = '#2A313B'; c.fillRect(0, 0, w, h);
    ruido(c, w, h, 26000, 0.035);
    c.strokeStyle = 'rgba(0,0,0,0.35)'; c.lineWidth = 2;
    for (let x = -30; x <= 150; x += 6) { c.beginPath(); c.moveTo(X(x), 0); c.lineTo(X(x), h); c.stroke(); }
    for (let z = -34; z <= 34; z += 6) { c.beginPath(); c.moveTo(0, Z(z)); c.lineTo(w, Z(z)); c.stroke(); }
    c.fillStyle = '#C49A26'; for (const z of [-19.5, 19.2]) c.fillRect(X(-28), Z(z), X(150) - X(-28), 0.35 * sz);     // a faixa da linha de montagem
    c.strokeStyle = 'rgba(205,215,230,0.55)'; c.lineWidth = 0.22 * sx; c.setLineDash([1.2 * sx, 0.8 * sx]);
    for (const xe of [0, 40, 80, 120]) c.strokeRect(X(xe - 22), Z(-17.5), 44 * sx, 35 * sz);                         // as estações
    c.setLineDash([]);
  });
  const mGalpao = mat('#FFFFFF', { map: texGalpao, roughness: 0.55 });
  chao(-30, 150, -34, 34, mGalpao);
  // o pátio entre o galpão e a pista
  const texPatio = tela(256, 256, (c, w, h) => { c.fillStyle = '#343B44'; c.fillRect(0, 0, w, h); ruido(c, w, h, 2500, 0.04); c.strokeStyle = 'rgba(0,0,0,0.35)'; c.lineWidth = 3; c.strokeRect(0, 0, w, h); });
  texPatio.wrapS = texPatio.wrapT = THREE.RepeatWrapping;
  chao(150, 222, -40, 40, mat('#FFFFFF', { map: texPatio, roughness: 0.6 }), 8);
  // a pista: a cabeceira (barra e zebrado) e depois trechos de 60 m com a faixa do meio
  const texCab = tela(1024, 1152, (c, w, h) => {
    const sx = w / 40, sz = h / 45, X = (x) => (x - 222) * sx, Z = (z) => (z + 22.5) * sz;
    c.fillStyle = '#23272D'; c.fillRect(0, 0, w, h); ruido(c, w, h, 9000, 0.04);
    c.fillStyle = '#E8ECF0';
    c.fillRect(X(222.6), Z(-21.5), 1.2 * sx, 43 * sz);                                     // a barra da cabeceira
    for (let i = 0; i < 12; i++) { const z0 = -20.5 + i * 3.6 + (i >= 6 ? 1.6 : 0) - 0.8; c.fillRect(X(225), Z(z0), 30 * sx, 1.8 * sz); }   // o zebrado
    c.fillRect(0, Z(-21.6), w, 0.9 * sz); c.fillRect(0, Z(20.7), w, 0.9 * sz);              // as bordas
  });
  chao(222, 262, -22.5, 22.5, mat('#FFFFFF', { map: texCab, roughness: 0.7 }));
  const texPista = tela(512, 384, (c, w, h) => {
    const sx = w / 60, sz = h / 45, Z = (z) => (z + 22.5) * sz;
    c.fillStyle = '#23272D'; c.fillRect(0, 0, w, h); ruido(c, w, h, 5000, 0.04);
    c.fillStyle = '#E8ECF0'; c.fillRect(0, Z(-0.45), 36 * sx, 0.9 * sz);
    c.fillRect(0, Z(-21.6), w, 0.9 * sz); c.fillRect(0, Z(20.7), w, 0.9 * sz);
  });
  texPista.wrapS = THREE.RepeatWrapping;
  const pista = chao(262, 4000, -22.5, 22.5, mat('#FFFFFF', { map: texPista, roughness: 0.7 }));
  { const p = pista.geometry.attributes.position, uv = pista.geometry.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, (2131 + p.getX(i)) / 60, 0.5 + p.getY(i) / 45); }   // trechos de 60 m; a largura uma vez só
  // o trilho do trem: lastro, dormentes e dois trilhos, do horizonte até dentro do galpão
  const mLastro = mat('#2B2A28', { roughness: 0.95 });
  const lastro = new THREE.Mesh(new THREE.BoxGeometry(5000, 0.06, 3.6), mLastro); lastro.position.set(-5000 / 2 - 30, 0.03, 0); g.add(lastro);
  const mDorm = mat('#3A3530', { roughness: 0.9 });
  const N = 1400, dorm = new THREE.InstancedMesh(new THREE.BoxGeometry(0.26, 0.16, 2.7), mDorm, N);
  const m4 = new THREE.Matrix4();
  for (let i = 0; i < N; i++) { const x = 28 - i * 0.65 * (1 + Math.max(0, i - 400) * 0.004); m4.makeTranslation(x, 0.1, 0); dorm.setMatrixAt(i, m4); }
  g.add(dorm);
  const mTrilho = mat('#9AA4AF', { roughness: 0.3, metalness: 0.85 });
  for (const z of [-0.72, 0.72]) { const t = new THREE.Mesh(new THREE.BoxGeometry(5060, 0.16, 0.08), mTrilho); t.position.set(28 - 5060 / 2, 0.26, z); g.add(t); }
  // as poças de luz no chão do galpão (embaixo de cada luminária), sem escrever profundidade
  const texPoca = k.radial([[0, 'rgba(255,255,255,1)'], [0.45, 'rgba(255,255,255,0.4)'], [1, 'rgba(255,255,255,0)']], 128);
  const pocas = [];
  for (const x of [0, 40, 80, 120]) {
    const p = malha(new THREE.PlaneGeometry(44, 40), basico('#FFD9A8', { map: texPoca, transparent: true, opacity: 0.16, depthWrite: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }), g, [x, 0.05, 0]);
    p.rotation.x = -PI / 2; p.renderOrder = 1; pocas.push(p);
  }
  return { g, pocas };
}

// ---------- o galpão: colunas, treliças do teto (somem quando a câmera passa por cima) e os trilhos dos guindastes ----------
export function criarGalpao(k) {
  const { THREE, mat, basico, caixa, grupo } = k;
  const g = grupo();
  const mCol = mat('#2E3846', { roughness: 0.7, metalness: 0.2 });
  const mViga = mat('#3A4657', { roughness: 0.6, metalness: 0.3 });
  for (let x = -30; x <= 150; x += 20) for (const z of [-34, 34]) caixa(x - 0.6, x + 0.6, 0, 25, z - 0.6, z + 0.6, mCol, g);
  for (const z of [-31.5, 31.5]) caixa(-30, 150, 20.6, 21.4, z - 0.45, z + 0.45, mViga, g);      // o caminho dos guindastes
  const teto = grupo(g);
  for (let x = -30; x <= 150; x += 10) {
    caixa(x - 0.25, x + 0.25, 25.4, 26.0, -34.5, 34.5, mViga, teto);
    caixa(x - 0.2, x + 0.2, 24.8, 25.2, -34.5, 34.5, mViga, teto);
  }
  for (const z of [-24, -12, 0, 12, 24]) caixa(-30, 150, 25.9, 26.2, z - 0.12, z + 0.12, mViga, teto);
  // as luminárias do teto (tiras claras), que também aparecem nos reflexos
  const mLuz = basico('#FFF1DC');
  for (let x = -20; x <= 140; x += 20) for (const z of [-14, 0, 14]) caixa(x - 3, x + 3, 25.1, 25.25, z - 0.35, z + 0.35, mLuz, teto);
  return { g, teto };
}

// ---------- guindaste de ponte: a viga atravessa o galpão (em z) e anda nos trilhos (em x) ----------
export function criarGuindaste(k, { comprida = true } = {}) {
  const { THREE, mat, caixa, cil, grupo } = k;
  const g = grupo();
  const mAm = mat('#E2B321', { roughness: 0.5, metalness: 0.25 });
  const mEsc = mat('#22272F', { roughness: 0.6, metalness: 0.4 });
  const mCabo = mat('#B9C1CB', { roughness: 0.3, metalness: 0.8 });
  caixa(-1.0, 1.0, 21.6, 23.8, -31.8, 31.8, mAm, g);                              // a viga
  for (const z of [-31.5, 31.5]) caixa(-3.2, 3.2, 21.2, 22.4, z - 0.8, z + 0.8, mEsc, g);
  caixa(-2.2, 2.2, 23.8, 25.0, -2.2, 2.2, mEsc, g);                               // o carrinho em cima da viga
  const cabos = [], gancho = grupo(g);
  for (const dx of [-0.6, 0.6]) { const c = cil(0.04, 1, 'y', mCabo, g, [dx, 0, 0], 6); cabos.push(c); }
  caixa(-0.7, 0.7, -0.5, 0.5, -0.5, 0.5, mEsc, gancho);                           // a caixa do gancho
  let barra = null;
  const lingas = [];
  if (comprida) {
    barra = grupo(gancho);
    caixa(-12, 12, -1.9, -1.3, -0.35, 0.35, mAm, barra);                          // a barra que espalha o peso
    for (const dx of [-10, 10]) { const c = cil(0.035, 1, 'y', mCabo, barra, [dx, 0, 0], 6); lingas.push({ c, dx }); }
    for (const dx of [-1.2, 1.2]) { const c = cil(0.035, 1.6, 'y', mCabo, gancho, [dx, -1.0, 0], 6); c.rotation.z = dx > 0 ? -0.5 : 0.5; }
  }
  // y: altura do fundo da caixa do gancho; alcance: até onde as lingas descem (para abraçar o corpo)
  const ajustar = (x, y, alcance = 3) => {
    g.position.x = x;
    gancho.position.y = y;
    const L = 23.8 - (y + 0.5);
    cabos.forEach((c) => { c.scale.y = Math.max(0.01, L); c.position.y = y + 0.5 + L / 2; });
    for (const l of lingas) { l.c.scale.y = Math.max(0.01, alcance); l.c.position.set(l.dx, -1.9 - alcance / 2, 0); }
  };
  ajustar(0, 18);
  return { g, gancho, ajustar };
}

// ---------- o trem: vagão-prancha comprido (com berços para o corpo) e a locomotiva atrás, empurrando ----------
export function criarTrem(k) {
  const { THREE, mat, basico, caixa, cil, grupo } = k;
  const g = grupo();
  const mVag = mat('#2B3240', { roughness: 0.6, metalness: 0.4 });
  const mRoda = mat('#15181D', { roughness: 0.6, metalness: 0.5 });
  const mBerco = mat('#C9A227', { roughness: 0.5, metalness: 0.2 });
  // o vagão: centro em x = 0 (o centro do corpo do avião em cima dele)
  caixa(-22, 22, 1.05, 1.5, -1.5, 1.5, mVag, g);
  for (const xb of [-18, 18]) { caixa(xb - 2.4, xb + 2.4, 0.35, 1.05, -1.2, 1.2, mVag, g); for (const dx of [-1.3, 1.3]) for (const z of [-0.72, 0.72]) cil(0.45, 0.16, 'z', mRoda, g, [xb + dx, 0.62, z], 18); }
  for (const xb of [-11, 0, 11]) { caixa(xb - 0.6, xb + 0.6, 1.5, 2.1, -1.6, -0.6, mBerco, g); caixa(xb - 0.6, xb + 0.6, 1.5, 2.1, 0.6, 1.6, mBerco, g); }
  // a locomotiva: atrás do vagão (do lado −x), com a cabine e faixas amarelas
  const loco = grupo(g, [-34.5, 0, 0]);
  const mLoco = mat('#1F3A66', { roughness: 0.5, metalness: 0.3 });
  caixa(-10, 10, 1.0, 4.4, -1.55, 1.55, mLoco, loco);
  caixa(5.5, 10, 4.4, 5.0, -1.45, 1.45, mLoco, loco);
  caixa(-10, 10, 2.3, 2.6, -1.58, 1.58, mat('#E2B321', { roughness: 0.5 }), loco);
  caixa(9.2, 10.05, 3.2, 4.2, -1.2, 1.2, basico('#9FD4FF'), loco);
  for (const xb of [-6.5, 6.5]) { caixa(xb - 2.6, xb + 2.6, 0.35, 1.0, -1.2, 1.2, mVag, loco); for (const dx of [-1.4, 1.4]) for (const z of [-0.72, 0.72]) cil(0.5, 0.16, 'z', mRoda, loco, [xb + dx, 0.62, z], 18); }
  const farol = caixa(10.0, 10.1, 3.6, 3.9, -0.25, 0.25, basico('#FFF6D8'), loco);
  return { g, farol };
}

// ---------- carrinho de macaco (levanta a asa) e carrinho do motor ----------
export function criarCarrinho(k, tipo) {
  const { THREE, mat, caixa, cil, grupo } = k;
  const g = grupo();
  const mBase = mat('#E2B321', { roughness: 0.5, metalness: 0.2 });
  const mEsc = mat('#22272F', { roughness: 0.6, metalness: 0.4 });
  if (tipo === 'asa') {
    caixa(-4.5, 4.5, 0.25, 0.9, -2.0, 2.0, mBase, g);
    for (const x of [-3.6, 3.6]) for (const z of [-1.6, 1.6]) cil(0.28, 0.25, 'z', mEsc, g, [x, 0.28, z], 12);
    const colunas = [];
    for (const x of [-2.4, 2.4]) { const c = caixa(-0.3, 0.3, 0, 1, -0.3, 0.3, mEsc, g); c.position.x = x; colunas.push(c); }
    const topo = [];
    for (const x of [-2.4, 2.4]) { const t = caixa(-0.7, 0.7, 0, 0.25, -0.7, 0.7, mBase, g); t.position.x = x; topo.push(t); }
    // h: altura (do chão) onde o topo das colunas encosta na asa
    const ajustar = (h) => { colunas.forEach((c) => { c.scale.y = Math.max(0.01, h - 0.9); c.position.y = 0.9 + (h - 0.9) / 2; }); topo.forEach((t) => { t.position.y = h - 0.125; }); };
    ajustar(3);
    return { g, ajustar };
  }
  // motor: plataforma baixa com berço
  caixa(-2.6, 2.6, 0.12, 0.42, -1.4, 1.4, mBase, g);
  for (const x of [-2, 2]) for (const z of [-1.1, 1.1]) cil(0.14, 0.12, 'z', mEsc, g, [x, 0.14, z], 10);
  const berco = grupo(g);
  for (const x of [-1.2, 1.2]) caixa(x - 0.18, x + 0.18, 0, 0.12, -0.7, 0.7, mEsc, berco);
  const ajustar = (h) => { berco.position.y = h; };
  ajustar(0.42);
  return { g, ajustar };
}

// ---------- o arco de pintura: um pórtico com bicos que soltam a tinta ----------
export function criarArco(k) {
  const { THREE, mat, basico, caixa, grupo } = k;
  const g = grupo();
  const mArco = mat('#D7DDE5', { roughness: 0.45, metalness: 0.35 });
  const mEsc = mat('#262C35', { roughness: 0.6, metalness: 0.3 });
  for (const z of [-24, 24]) caixa(-1.4, 1.4, 0, 17, z - 1.2, z + 1.2, mArco, g);
  caixa(-1.4, 1.4, 17, 19, -25.2, 25.2, mArco, g);
  caixa(-0.5, 0.5, 15.6, 17, -22, 22, mEsc, g);                                    // a barra de bicos do alto
  for (const z of [-22.8, 22.8]) caixa(-0.5, 0.5, 0.6, 15.6, z - 0.4, z + 0.4, mEsc, g);
  const bicos = [];
  const mBico = basico('#FFFFFF');
  for (let i = 0; i <= 22; i++) { const z = -21 + (42 * i) / 22; bicos.push(caixa(-0.18, 0.18, 15.35, 15.6, z - 0.12, z + 0.12, mBico, g)); }
  for (const z of [-22.3, 22.3]) for (let y = 1.5; y < 15; y += 1.5) bicos.push(caixa(-0.18, 0.18, y - 0.12, y + 0.12, z - 0.12 * Math.sign(z), z + 0.12 * Math.sign(z), mBico, g));
  // as faixas de luz dentro do arco (acendem durante a pintura)
  const mFaixa = basico('#BFE3FF', { transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
  const faixa = caixa(-0.08, 0.08, 0.2, 16.8, -23, 23, mFaixa, g);
  return { g, bicos, faixa, mFaixa };
}

// ---------- as luzes da pista: bordas brancas e a linha verde da cabeceira ----------
export function criarLuzesPista(k) {
  const { THREE, radial } = k;
  const pos = [], cor = [];
  for (let x = 230; x < 3800; x += 30) for (const z of [-24, 24]) { pos.push(x, 0.35, z); cor.push(1, 0.92, 0.75); }
  for (let z = -22; z <= 22; z += 2.75) { pos.push(221, 0.35, z); cor.push(0.35, 1, 0.55); }
  for (let x = -26; x < 148; x += 12) for (const z of [-33.2, 33.2]) { pos.push(x, 0.3, z); cor.push(1, 0.75, 0.4); }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(cor, 3));
  const tex = radial([[0, 'rgba(255,255,255,1)'], [0.25, 'rgba(255,255,255,0.7)'], [1, 'rgba(255,255,255,0)']]);
  const m = new THREE.Points(geo, new THREE.PointsMaterial({ size: 1.5, map: tex, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true }));
  m.frustumCulled = false;
  return m;
}

// ---------- as catorze lâmpadas no chão (duas semanas, como as duas linhas de um calendário) ----------
export function criarCalendario(k) {
  const { THREE, mat, malha, grupo } = k;
  const g = grupo();
  const lampadas = [];
  const geo = new THREE.BoxGeometry(5.0, 0.08, 3.4);
  const mBorda = new THREE.MeshBasicMaterial({ color: '#5C4A1C' });
  for (let i = 0; i < 14; i++) {
    const lin = Math.floor(i / 7), col = i % 7;
    const x = 92 + col * 6.2, z = 20.4 + lin * 4.4;
    const borda = malha(new THREE.BoxGeometry(5.4, 0.06, 3.8), mBorda, g, [x, 0.03, z]);
    const m = new THREE.MeshStandardMaterial({ color: '#2A2620', emissive: '#F2B90F', emissiveIntensity: 0, roughness: 0.5 });
    const me = malha(geo, m, g, [x, 0.07, z]);
    lampadas.push({ me, m, borda, x, z });
  }
  return { g, lampadas, centro: [92 + 3 * 6.2, 0, 22.6] };
}

// ---------- o teste do ar: o compressor no chão e a mangueira até a barriga do avião ----------
export function criarCompressor(k) {
  const { THREE, mat, caixa, cil, grupo } = k;
  const g = grupo();
  const mCor = mat('#3C79C9', { roughness: 0.5, metalness: 0.2 });
  const mEsc = mat('#22272F', { roughness: 0.6, metalness: 0.4 });
  caixa(-2.2, 2.2, 0.3, 2.4, -1.3, 1.3, mCor, g);
  for (const x of [-1.6, 1.6]) for (const z of [-1.2, 1.2]) cil(0.3, 0.22, 'z', mEsc, g, [x, 0.3, z], 12);
  return { g };
}
