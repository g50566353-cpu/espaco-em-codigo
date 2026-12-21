// A fábrica clara do vídeo "Como é construído um carro": só a construção das peças (sem tempo).
// Quem anima é o extra.js. Tudo em metros; a linha corre no eixo x, da esquerda para a direita, e a câmera olha
// do lado +z. Por isso as máquinas ficam abertas do lado da frente (z > 0): dá para ver o carro lá dentro.
import { RoundedBoxGeometry } from '/motor3d/node_modules/three/examples/jsm/geometries/RoundedBoxGeometry.js';
const PI = Math.PI;

export const X = { ROLO: 0, PRENSA: 9, SOLDA: 26, TANQUE: 42, CABINE: 56, FORNO: 66, MONT: 84, CHUVA: 100, PORTAL: 114, PATIO: 124, Q: 134 };

export const bloco = (THREE, w, h, d, r = 0.1, seg = 3) => new RoundedBoxGeometry(w, h, d, seg, Math.min(r, w / 2.01, h / 2.01, d / 2.01));

// ---------- o chão, a esteira, a parede com janelas e o lado de fora ----------
export function criarCenario(k) {
  const { THREE, mat, basico, malha, caixa, tela, radial, grupo } = k;
  const g = grupo();
  const rep = (tx) => { tx.wrapS = tx.wrapT = THREE.RepeatWrapping; return tx; };
  // um retângulo deitado, com o desenho medido em metros do mundo
  const chao = (x0, x1, z0, z1, m, lx, lz = lx, y = 0) => {
    const ge = new THREE.PlaneGeometry(x1 - x0, z1 - z0), cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, p = ge.attributes.position, uv = ge.attributes.uv;
    for (let i = 0; i < p.count; i++) uv.setXY(i, (cx + p.getX(i)) / lx, (cz - p.getY(i)) / lz);
    const me = malha(ge, m, g, [cx, y, cz]); me.rotation.x = -PI / 2; return me;
  };
  // a largura do retângulo cobre a textura uma vez só (faixas e setas no lugar certo)
  const inteiro = (me) => { const uv = me.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setY(i, i < 2 ? 1 : 0); return me; };
  const XF = X.PATIO;                                          // onde a fábrica acaba e começa o pátio
  const texPiso = rep(tela(512, 512, (c, w, h) => {
    c.fillStyle = '#B9C6D3'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 5000; i++) { c.fillStyle = `rgba(${i % 2 ? '255,255,255' : '40,60,90'},${(0.05 * ((i * 7919) % 100) / 100).toFixed(3)})`; c.fillRect((i * 97) % w, (i * 57 + i * i) % h, 2, 2); }
    c.strokeStyle = 'rgba(60,80,110,0.35)'; c.lineWidth = 3; for (const v of [0, 256]) { c.strokeRect(v, 0, 256, 256); c.strokeRect(v, 256, 256, 256); }
  }));
  const mPiso = mat('#FFFFFF', { map: texPiso, roughness: 0.6 });
  chao(-60, XF, -9, -1.75, mPiso, 4); chao(-60, XF, 1.75, 2.0, mPiso, 4);
  chao(-60, XF, 5.4, 60, mPiso, 4);
  // o corredor verde por onde o mascote anda, com faixa branca dos dois lados
  const texCor = rep(tela(128, 256, (c, w, h) => { c.fillStyle = '#39B07A'; c.fillRect(0, 0, w, h); c.fillStyle = '#FFFFFF'; c.fillRect(0, 0, w, 10); c.fillRect(0, h - 10, w, 10); }));
  inteiro(chao(-60, XF, 2.0, 5.4, mat('#FFFFFF', { map: texCor, roughness: 0.7 }), 3.4));
  // a esteira escura com setas no sentido da linha e bordas amarelas
  const texEst = rep(tela(128, 128, (c, w, h) => {
    c.fillStyle = '#4A5568'; c.fillRect(0, 0, w, h); c.fillStyle = '#323B4B'; c.fillRect(0, 0, 5, h); c.fillRect(w / 2, 0, 5, h);
    c.strokeStyle = 'rgba(255,255,255,0.55)'; c.lineWidth = 9; c.lineJoin = 'miter'; c.beginPath(); c.moveTo(42, 34); c.lineTo(76, 64); c.lineTo(42, 94); c.stroke();
  }));
  inteiro(chao(-60, XF, -1.25, 1.25, mat('#FFFFFF', { map: texEst, roughness: 0.5 }), 2.5));
  const mAm = mat('#FFC22E', { roughness: 0.6 });
  for (const s of [-1, 1]) chao(-60, XF, Math.min(s * 1.25, s * 1.75), Math.max(s * 1.25, s * 1.75), mAm, 1);
  // a faixa tracejada dos carrinhos de peças, na frente
  for (let i = 0; i < 150; i++) { const q = malha(new THREE.PlaneGeometry(0.7, 0.12), basico('#FFFFFF'), g, [-59 + i * 1.22, 0.02, 7.4]); q.rotation.x = -PI / 2; }
  // a parede: faixa azul embaixo, creme em cima, janelões com o céu
  const texPar = rep(tela(1024, 1024, (c, w, h) => {
    c.fillStyle = '#F6EBD6'; c.fillRect(0, 0, w, h); c.fillStyle = '#2C7BC9'; c.fillRect(0, h * 0.8, w, h * 0.2); c.fillStyle = '#FFC22E'; c.fillRect(0, h * 0.785, w, h * 0.015);
    const j = (x, y, l, a) => {
      c.fillStyle = '#FFFFFF'; c.fillRect(x - 12, y - 12, l + 24, a + 24);
      const gr = c.createLinearGradient(0, y, 0, y + a); gr.addColorStop(0, '#5FB4F2'); gr.addColorStop(1, '#D3EEFF'); c.fillStyle = gr; c.fillRect(x, y, l, a);
      c.fillStyle = 'rgba(255,255,255,0.9)'; for (const [dx, dy, r] of [[0.25, 0.6, 26], [0.34, 0.55, 34], [0.45, 0.61, 24]]) { c.beginPath(); c.arc(x + l * dx, y + a * dy, r, 0, 2 * PI); c.fill(); }
      c.fillStyle = '#FFFFFF'; c.fillRect(x + l / 2 - 5, y, 10, a); c.fillRect(x, y + a / 2 - 5, l, 10);
    };
    j(70, 210, 370, 330); j(584, 210, 370, 330);
    c.fillStyle = 'rgba(120,90,50,0.10)'; c.fillRect(500, 0, 24, h * 0.785);
  }));
  const L = 12.5, parede = malha(new THREE.PlaneGeometry(XF + 60, L), mat('#FFFFFF', { map: texPar, roughness: 0.9 }), g, [(XF - 60) / 2, L / 2, -8.9]);
  { const uv = parede.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * (XF + 60) / L); }
  caixa(-60, XF, L, L + 0.5, -9.2, -8.6, mat('#D9483B', { roughness: 0.6 }), g);
  caixa(XF - 0.3, XF + 0.3, 0, L + 0.5, -9.2, -8.3, mat('#D9483B', { roughness: 0.6 }), g);
  // colunas coloridas encostadas na parede e luminárias compridas
  const mCol = mat('#D9483B', { roughness: 0.6 });
  for (let x = -56; x < XF; x += L) caixa(x + 6.0, x + 6.5, 0, L, -8.8, -8.3, mCol, g);
  // o número de cada estação, na parede
  const numero = (n, x) => {
    const tx = tela(256, 256, (c) => { c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(128, 128, 126, 0, 2 * PI); c.fill(); c.fillStyle = '#FFC22E'; c.beginPath(); c.arc(128, 128, 110, 0, 2 * PI); c.fill(); c.fillStyle = '#1E3557'; c.font = '900 170px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(n), 128, 138); });
    malha(new THREE.CircleGeometry(1.0, 40), basico('#FFFFFF', { map: tx, transparent: true }), g, [x, 5.3, -8.2]);
  };
  [X.PRENSA, X.SOLDA, X.TANQUE, X.CABINE, X.FORNO, X.MONT, X.CHUVA].forEach((x, i) => numero(i + 1, x));
  // o lado de fora: grama, pátio e estrada
  const texGr = rep(tela(256, 256, (c, w, h) => { c.fillStyle = '#6CBF55'; c.fillRect(0, 0, w, h); for (let i = 0; i < 3500; i++) { c.fillStyle = i % 2 ? 'rgba(30,90,20,0.14)' : 'rgba(220,255,180,0.14)'; c.fillRect((i * 97) % w, (i * 57 + i * i) % h, 3, 3); } }));
  const mGr = mat('#FFFFFF', { map: texGr, roughness: 1 });
  chao(XF, 900, 9, 500, mGr, 8); chao(XF, 900, -600, -9, mGr, 8); chao(-900, XF, -600, -9.2, mGr, 8); chao(-900, -60, -9.2, 60, mGr, 8);
  const texAs = rep(tela(256, 256, (c, w, h) => { c.fillStyle = '#5B6573'; c.fillRect(0, 0, w, h); for (let i = 0; i < 2500; i++) { c.fillStyle = `rgba(255,255,255,${0.05 * ((i * 31) % 10) / 10})`; c.fillRect((i * 97) % w, (i * 57 + i * i) % h, 2, 2); } }));
  chao(XF, 900, -9, 9, mat('#FFFFFF', { map: texAs, roughness: 0.8 }), 6);
  const mBr = basico('#F4F7FA');
  for (let i = 0; i < 60; i++) { const f = malha(new THREE.PlaneGeometry(2.2, 0.22), mBr, g, [XF + 3 + i * 4.4, 0.02, -2.6]); f.rotation.x = -PI / 2; }
  for (const z of [-8.6, 8.6]) { const f = malha(new THREE.PlaneGeometry(700, 0.25), mBr, g, [XF + 350, 0.02, z]); f.rotation.x = -PI / 2; }
  // no pátio: as vagas pintadas atrás do mascote e a faixa de pedestres na frente dele
  for (let i = -3; i <= 3; i++) { const q = malha(new THREE.PlaneGeometry(0.62, 2.6), mBr, g, [X.Q + i * 1.15, 0.02, 6.1]); q.rotation.x = -PI / 2; }
  for (let i = 0; i < 6; i++) { const q = malha(new THREE.PlaneGeometry(0.12, 3.6), basico('#FFC22E'), g, [X.Q - 11.9 + i * 5, 0.022, -0.8]); q.rotation.x = -PI / 2; }
  // a sombra macia embaixo de gente e de carro
  const texSombra = radial([[0, 'rgba(20,30,50,0.55)'], [0.55, 'rgba(20,30,50,0.32)'], [1, 'rgba(20,30,50,0)']], 128);
  const sombra = (rx, rz) => { const s = malha(new THREE.PlaneGeometry(2 * rx, 2 * rz), new THREE.MeshBasicMaterial({ map: texSombra, transparent: true, depthWrite: false }), g, [0, 0.03, 0]); s.rotation.x = -PI / 2; s.renderOrder = 1; return s; };
  return { g, sombra };
}

// ---------- a prensa: quatro colunas finas nos cantos, aberta na frente ----------
export function criarPrensaClara(k) {
  const { THREE, mat, basico, malha, caixa, cil, tela, grupo } = k;
  const g = grupo(), mA = mat('#2C6FD1', { roughness: 0.45 }), mE = mat('#26324A', { roughness: 0.6 }), mM = mat('#C9D3DE', { roughness: 0.3, metalness: 0.4 }), mV = mat('#E8453C', { roughness: 0.45 });
  malha(bloco(THREE, 5.0, 0.95, 2.6, 0.12), mE, g, [0, 0.475, 0]);
  caixa(-1.7, 1.7, 0.95, 1.12, -0.8, 0.8, mM, g);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) caixa(sx * 2.15 - 0.17, sx * 2.15 + 0.17, 0.9, 4.2, sz * 1.05 - 0.17, sz * 1.05 + 0.17, mA, g);
  malha(bloco(THREE, 5.0, 1.3, 2.7, 0.14), mA, g, [0, 4.75, 0]);
  const texP = tela(1024, 256, (c, w, h) => { c.fillStyle = '#FFC22E'; c.fillRect(0, 0, w, h); c.fillStyle = '#1E3557'; c.fillRect(14, 14, w - 28, h - 28); c.fillStyle = '#FFFFFF'; c.font = '900 168px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('1.600 t', w / 2, h / 2 + 10); });
  const placa = malha(new THREE.PlaneGeometry(3.7, 0.92), basico('#FFFFFF', { map: texP }), g, [0, 4.75, 1.37]);
  const martelo = grupo(g);                                   // y = 0 do grupo é a face de baixo do martelo
  malha(bloco(THREE, 3.7, 0.95, 1.8, 0.1), mV, martelo, [0, 0.67, 0]);
  caixa(-1.7, 1.7, 0, 0.22, -0.8, 0.8, mM, martelo);
  const texF = tela(512, 32, (c, w, h) => { c.fillStyle = '#FFC22E'; c.fillRect(0, 0, w, h); c.fillStyle = '#1B2230'; for (let i = -1; i < 22; i++) { c.beginPath(); c.moveTo(i * 26, h); c.lineTo(i * 26 + 13, h); c.lineTo(i * 26 + 29, 0); c.lineTo(i * 26 + 16, 0); c.fill(); } });
  malha(new THREE.PlaneGeometry(3.5, 0.2), basico('#FFFFFF', { map: texF }), martelo, [0, 0.36, 0.91]);
  for (const s of [-1, 1]) cil(0.2, 2.4, 'y', mM, martelo, [s * 1.0, 2.3, 0], 18);
  // a mesa de roletes por onde as peças saem
  malha(bloco(THREE, 5.6, 0.7, 1.7, 0.08), mE, g, [5.4, 0.45, 0]);
  for (let i = 0; i < 12; i++) cil(0.08, 1.6, 'z', mM, g, [2.85 + i * 0.46, 0.86, 0], 12);
  return { g, martelo, placa, BAIXO: 1.17, ALTO: 2.7, TOPO: 5.4 };
}

// ---------- o forno: um túnel cortado na frente, com resistências acesas ----------
export function criarFornoClaro(k) {
  const { THREE, mat, basico, malha, caixa, cil, tela, grupo } = k;
  const g = grupo(), mF = mat('#D9DFE7', { roughness: 0.4 }), mD = mat('#3B2A2A', { roughness: 0.8 });
  caixa(-3.4, 3.4, 0, 3.3, -2.1, -1.95, mD, g);
  caixa(-3.6, 3.6, 0, 3.4, -2.4, -2.1, mF, g);
  malha(bloco(THREE, 7.2, 0.9, 4.0, 0.12), mF, g, [0, 3.35, -0.35]);
  const mBrasa = mat('#5A1D08', { roughness: 0.5, emissive: new THREE.Color('#FF6A14'), emissiveIntensity: 0.2 });
  for (let i = 0; i < 5; i++) cil(0.07, 6.5, 'x', mBrasa, g, [0, 0.45 + i * 0.52, -1.82], 12);
  for (let i = 0; i < 4; i++) cil(0.07, 6.5, 'x', mBrasa, g, [0, 2.84, -1.4 + i * 0.75], 12);
  const texT = tela(1024, 300, (c, w, h) => { c.fillStyle = '#FFFFFF'; c.fillRect(0, 0, w, h); c.fillStyle = '#E2461F'; c.fillRect(16, 16, w - 32, h - 32); c.fillStyle = '#FFF3C9'; c.font = '900 230px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('150 °C', w / 2, h / 2 + 14); });
  const placa = malha(new THREE.PlaneGeometry(4.2, 1.23), basico('#FFFFFF', { map: texT }), g, [0, 4.5, 1.2]);
  caixa(-1.6, -1.45, 3.7, 4.0, 1.0, 1.1, mD, g); caixa(1.45, 1.6, 3.7, 4.0, 1.0, 1.1, mD, g);
  return { g, mBrasa, placa };
}

// ---------- o motor: bloco, tampa vermelha, polias, câmbio e escapamento ----------
export function criarMotor(k) {
  const { THREE, mat, malha, cil, grupo } = k;
  const g = grupo(), mB = mat('#8592A3', { roughness: 0.4, metalness: 0.3 }), mV = mat('#E8453C', { roughness: 0.4 }), mE = mat('#2B3446', { roughness: 0.6 }), mO = mat('#FFC22E', { roughness: 0.4 }), mC = mat('#C9D3DE', { roughness: 0.3, metalness: 0.4 });
  malha(bloco(THREE, 0.72, 0.42, 1.0, 0.06), mB, g, [0, 0.27, 0]);
  malha(bloco(THREE, 0.5, 0.16, 0.9, 0.06), mV, g, [0, 0.56, 0]);
  for (let i = 0; i < 4; i++) cil(0.06, 0.1, 'y', mE, g, [0, 0.68, -0.33 + i * 0.22], 12);
  for (const [x, y, r] of [[-0.16, 0.2, 0.17], [0.17, 0.42, 0.11], [0.18, 0.14, 0.09]]) { cil(r, 0.08, 'z', mO, g, [x, y, 0.56], 26); cil(r * 0.4, 0.1, 'z', mE, g, [x, y, 0.57], 16); }
  malha(bloco(THREE, 0.5, 0.34, 0.5, 0.08), mB, g, [-0.55, 0.22, 0]);
  cil(0.06, 2.3, 'x', mC, g, [-1.9, 0.12, 0.25], 14); cil(0.15, 0.7, 'x', mC, g, [-2.4, 0.14, 0.25], 18);
  return { g };
}

// ---------- o banco do carro ----------
export function criarBanco(k, cor = '#2F6FD0') {
  const { THREE, mat, malha, grupo } = k;
  const g = grupo(), m = mat(cor, { roughness: 0.7 }), m2 = mat('#1E3557', { roughness: 0.7 });
  malha(bloco(THREE, 0.5, 0.18, 0.5, 0.07), m, g, [0, 0.16, 0]);
  const e = grupo(g, [-0.2, 0.22, 0]); e.rotation.z = 0.2;
  malha(bloco(THREE, 0.15, 0.6, 0.48, 0.07), m, e, [0, 0.3, 0]);
  malha(bloco(THREE, 0.11, 0.17, 0.26, 0.05), m2, e, [0, 0.7, 0]);
  return { g };
}
