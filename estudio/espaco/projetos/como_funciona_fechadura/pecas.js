// As peças de "Como funciona uma fechadura comum por dentro": a fechadura cortada ao meio, as chaves, a porta e os carimbos.
// Só construção (sem tempo). Quem anima é o extra.js.
//
// Fechadura: o eixo do cilindro é o x, a chave entra pela esquerda, os pinos ficam de pé (y). A frente (z > 0) foi cortada fora:
// as duas faces do corte ficam em z = PZ, atrás dos pinos e da chave, então nada atravessa nada.
const PI = Math.PI;
export const XS = [-1.2, -0.6, 0, 0.6, 1.2];       // onde fica cada par de pinos
export const RP = 0.75, PZ = -0.18, X0 = -1.8, X1 = 2.0, TETO = 2.15, HD = 0.5, RPINO = 0.15;
export const CORTE = RP + 0.007;                     // a altura da linha de corte
export const SOLTO = -0.2;                           // a ponta do pino sem chave
export const CERTA = [0.05, -0.12, 0.18, -0.06, 0.1], ERRADA = [0.24, -0.12, -0.12, 0.17, 0.1];   // a altura do dente embaixo de cada pino
export const COMP = CERTA.map((b) => RP - b);        // o pino de baixo tem o tamanho que falta até a linha de corte
export const BASE = -0.5;
// a altura do lombo da chave em x (com a chave toda dentro)
export const perfil = (cortes, x) => Math.max(-0.42, Math.min(0.34, -0.42 + (1.95 - x), ...cortes.map((b, i) => b + 0.9 * Math.max(0, Math.abs(x - XS[i]) - 0.1))));
// a ponta do pino i quando a chave ainda falta "falta" para entrar toda
export const ponta = (cortes, i, falta) => XS[i] + falta > 1.95 ? SOLTO : Math.max(SOLTO, perfil(cortes, XS[i] + falta));

const extrusao = (THREE, forma, d, o = {}) => new THREE.ExtrudeGeometry(forma, { depth: d, bevelEnabled: false, curveSegments: 48, ...o });

export function criarChave(k, cortes, cor, { casinha = false, lamina = 1 } = {}) {
  const { THREE, mat, malha, grupo } = k, g = grupo(), E = 0.13;
  const m = mat(cor, { roughness: 0.38, metalness: 0.25, emissive: new THREE.Color(cor), emissiveIntensity: 0.16 }), esc = mat(new THREE.Color(cor).multiplyScalar(0.55), { roughness: 0.6 });
  const f = new THREE.Shape(); f.moveTo(-1.95, BASE); f.lineTo(1.87, BASE); f.lineTo(1.95, -0.42); for (let x = 1.92; x > -1.95; x -= 0.03) f.lineTo(x, perfil(cortes, x)); f.lineTo(-1.95, 0.34); f.closePath();
  const lam = grupo(g); malha(extrusao(THREE, f, E), m, lam, [0, 0, -E / 2]); malha(new THREE.BoxGeometry(3.3, 0.07, 0.012), esc, lam, [-0.2, -0.31, E / 2 + 0.004]);
  lam.scale.x = lamina; lam.position.x = -1.95 * (1 - lamina);
  malha(new THREE.BoxGeometry(0.2, 1.0, 0.2), m, g, [-2.05, -0.05, 0]);
  const c = new THREE.Shape(); c.absarc(0, 0, 0.56, 0, 2 * PI); const furo = new THREE.Path(); furo.absarc(-0.28, 0, 0.13, 0, 2 * PI, true); c.holes.push(furo);
  malha(extrusao(THREE, c, 0.17, { bevelEnabled: true, bevelSize: 0.025, bevelThickness: 0.025, bevelSegments: 3 }), m, g, [-2.68, -0.05, -0.085]);
  if (casinha) { // o chaveiro da casa do vizinho
    const h = grupo(g, [-2.96, -0.05, 0]); g.userData.casinha = h; const aro = malha(new THREE.TorusGeometry(0.17, 0.025, 10, 28), mat('#DDE3FF', { roughness: 0.4 }), h, [0, -0.16, 0]); aro.rotation.y = PI / 2;
    malha(new THREE.BoxGeometry(0.4, 0.32, 0.22), mat('#FFE3B8', { roughness: 0.8 }), h, [0, -0.72, 0]); const te = new THREE.Shape(); te.moveTo(-0.28, 0); te.lineTo(0.28, 0); te.lineTo(0, 0.24); te.closePath(); malha(extrusao(THREE, te, 0.28), mat('#8A3FE0', { roughness: 0.7 }), h, [0, -0.555, -0.14]); malha(new THREE.BoxGeometry(0.1, 0.17, 0.02), mat('#5B35D5'), h, [0, -0.79, 0.122]);
  }
  return { g, m };
}

export function criarFechadura(k) {
  const { THREE, mat, basico, malha, grupo } = k, g = grupo(), Ex = X1 - X0;
  const mCar = mat('#8E9BE8', { roughness: 0.5 }), mCil = mat('#2FB5A8', { roughness: 0.45, metalness: 0.1 }), mFundo = mat('#1B1650', { roughness: 0.9 }), mFundoC = mat('#0D4A4E', { roughness: 0.9 });
  const deita = (me) => { me.rotation.y = -PI / 2; me.position.x = X1; return me; };   // forma desenhada em (z, y), puxada ao longo do x
  // carcaça: metade de trás, com o furo do cilindro
  const RB = RP + 0.025, a0 = Math.acos(PZ / RB), f = new THREE.Shape(); f.moveTo(PZ, 2.4); f.lineTo(-1.0, 2.4); f.lineTo(-1.0, -1.1); f.lineTo(PZ, -1.1); f.lineTo(PZ, -Math.sqrt(RB * RB - PZ * PZ)); f.absarc(0, 0, RB, 2 * PI - a0, a0, true); f.closePath();
  const corpo = grupo(g); deita(malha(extrusao(THREE, f, Ex), mCar, corpo));
  for (const x of XS) malha(new THREE.BoxGeometry(0.37, TETO - RB, 0.012), mFundo, corpo, [x, (TETO + RB) / 2 - 0.004, PZ + 0.003]);
  // a tampa da frente (a metade que o corte tira)
  const tampa = grupo(g); malha(new THREE.BoxGeometry(Ex, 3.5, 0.75), mCar, tampa, [(X0 + X1) / 2, 0.65, 0.565]); for (const [x, y] of [[-1.5, 2.1], [1.7, 2.1], [-1.5, -0.8], [1.7, -0.8]]) { const p = malha(new THREE.CylinderGeometry(0.12, 0.12, 0.05, 24), mat('#C9D2FF', { roughness: 0.4 }), tampa, [x, y, 0.955]); p.rotation.x = PI / 2; malha(new THREE.BoxGeometry(0.17, 0.035, 0.02), mFundo, tampa, [x, y, 0.985]); }
  const disco = malha(new THREE.CylinderGeometry(0.62, 0.62, 0.06, 48), mCil, tampa, [0.1, 0.55, 0.96]); disco.rotation.x = PI / 2; malha(new THREE.CylinderGeometry(0.15, 0.15, 0.03, 32), mFundo, tampa, [0.1, 0.68, 0.995]).rotation.x = PI / 2; malha(new THREE.BoxGeometry(0.14, 0.42, 0.03), mFundo, tampa, [0.1, 0.45, 0.995]);
  // cilindro que gira: a metade de trás, com o canal da chave e os furos dos pinos
  const cil = grupo(g), q = Math.sqrt(RP * RP - PZ * PZ), b0 = Math.acos(PZ / RP), s = new THREE.Shape(); s.moveTo(PZ, -q); s.absarc(0, 0, RP, 2 * PI - b0, b0, true); s.closePath();
  const seg = malha(extrusao(THREE, s, Ex + 0.12), mCil, cil); seg.rotation.y = -PI / 2; seg.position.x = X1;
  malha(new THREE.BoxGeometry(Ex + 0.1, 0.92, 0.012), mFundoC, cil, [(X0 + X1) / 2 - 0.05, -0.09, PZ + 0.003]); for (const x of XS) malha(new THREE.BoxGeometry(0.37, 0.35, 0.012), mFundoC, cil, [x, 0.542, PZ + 0.003]);
  malha(new THREE.BoxGeometry(0.16, 1.15, 0.3), mat('#C9D2FF', { roughness: 0.4 }), cil, [X1 + 0.1, -0.4, -0.02]);   // a lingueta que puxa o trinco
  // pinos: o de baixo mora no cilindro, o de cima na carcaça, com a mola em cima dele
  const VERM = new THREE.Color('#FF2A3C'), pinos = XS.map((x, i) => {
    const mb = mat('#FF8A3C', { roughness: 0.4, emissive: VERM.clone(), emissiveIntensity: 0 }), mc = mat('#6FD0FF', { roughness: 0.4, emissive: VERM.clone(), emissiveIntensity: 0 }), mm = mat('#F2F5FF', { roughness: 0.4 });
    const b = grupo(cil, [x, 0, 0]), cone = 0.16; malha(new THREE.CylinderGeometry(RPINO, 0.035, cone, 32), mb, b, [0, cone / 2, 0]); malha(new THREE.CylinderGeometry(RPINO, RPINO, COMP[i] - cone, 32), mb, b, [0, cone + (COMP[i] - cone) / 2, 0]);
    const c = grupo(g, [x, 0, 0]); malha(new THREE.CylinderGeometry(RPINO, RPINO, HD - 0.014, 32), mc, c, [0, HD / 2 + 0.007, 0]);
    const pts = Array.from({ length: 141 }, (_, j) => { const u = j / 140, a = u * 7 * 2 * PI; return new THREE.Vector3(0.105 * Math.cos(a), u, 0.105 * Math.sin(a)); }), mola = malha(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 260, 0.022, 7), mm, g, [x, 0, 0]);
    return { x, b, c, mola, mb, mc };
  });
  // a linha de corte, na frente dos pinos
  const mLinha = basico('#FFFFFF'), linha = malha(new THREE.BoxGeometry(1, 0.04, 0.02), mLinha, g, [0, CORTE, 0.2]); linha.userData.encaixe = true;
  return { g, corpo, tampa, cil, pinos, linha, mLinha, mCil };
}

// a porta da rua vista de fora: dobradiça à esquerda, fechadura de sobrepor à direita, batente e parede
export const PORTA = { L: 1.35, H: 2.55, XF: -0.36, YF: 1.24, ZF: 0.24 };
export function criarPorta(k, bloco) {
  const { THREE, mat, basico, malha, caixa, grupo, tela } = k, g = grupo(), { L, H, XF, YF, ZF } = PORTA;
  const mPar = mat('#4A59B8', { roughness: 0.95 }), mBat = mat('#8F84DC', { roughness: 0.75 }), mPor = mat('#B8324A', { roughness: 0.6 }), mPor2 = mat('#96253C', { roughness: 0.7 }), mAco = mat('#C9D2FF', { roughness: 0.35, metalness: 0.2 }), mCaixa = mat('#39307F', { roughness: 0.5 });
  const casa = grupo(g); caixa(-5.5, -L - 0.14, 0, 3.7, -0.32, -0.04, mPar, casa); caixa(0.14, 5.5, 0, 3.7, -0.32, -0.04, mPar, casa); caixa(-L - 0.14, 0.14, H + 0.14, 3.7, -0.32, -0.04, mPar, casa);
  caixa(-L - 0.14, -L - 0.01, 0, H + 0.14, -0.3, 0.05, mBat, casa); caixa(0.01, 0.14, 0, H + 0.14, -0.3, 0.05, mBat, casa); caixa(-L - 0.01, 0.01, H + 0.01, H + 0.14, -0.3, 0.05, mBat, casa);
  caixa(-5.5, 5.5, 3.7, 3.95, -0.6, 0.55, mat('#7B3FE0', { roughness: 0.8 }), casa); caixa(-2.1, 0.8, -0.001, 0.12, 0.06, 1.1, mat('#5B4BC8', { roughness: 0.85 }), casa);
  // lá dentro: luz quente
  const texD = tela(64, 256, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#FFE2A8'); gr.addColorStop(0.42, '#F0A45C'); gr.addColorStop(0.62, '#7A3F5C'); gr.addColorStop(1, '#4A2A5E'); c.fillStyle = gr; c.fillRect(0, 0, w, h); }); malha(new THREE.BoxGeometry(L + 0.26, H + 0.12, 2.2), new THREE.MeshBasicMaterial({ map: texD, side: THREE.BackSide }), casa, [-L / 2, (H + 0.12) / 2 + 0.04, -1.43]);
  // janela acesa e luminária
  malha(bloco(THREE, 1.35, 1.25, 0.1, 0.04), mBat, casa, [1.75, 1.65, 0.0]); malha(new THREE.PlaneGeometry(1.15, 1.05), basico('#FFC766'), casa, [1.75, 1.65, 0.056]); caixa(1.72, 1.78, 1.12, 2.18, 0.058, 0.08, mBat, casa); caixa(1.17, 2.33, 1.62, 1.68, 0.082, 0.1, mBat, casa);
  malha(bloco(THREE, 0.16, 0.3, 0.12, 0.03), mCaixa, casa, [0.55, 2.2, 0.03]); malha(new THREE.SphereGeometry(0.11, 24, 18), basico('#FFE7B0'), casa, [0.55, 2.17, 0.2]);
  // a folha da porta, presa na dobradiça
  const folha = grupo(g, [-L, 0, 0]), dx = L; caixa(0, L, 0.02, H, -0.09, 0, mPor, folha); for (const [y0, y1] of [[0.2, 0.78], [1.72, 2.35]]) caixa(0.2, L - 0.2, y0, y1, 0.002, 0.03, mPor2, folha);
  malha(bloco(THREE, 0.54, 0.7, 0.18, 0.05), mCaixa, folha, [XF + dx, YF, 0.092]); const ros = malha(new THREE.CylinderGeometry(0.21, 0.21, 0.06, 48), mat('#2FB5A8', { roughness: 0.4 }), folha, [XF + dx, YF, 0.21]); ros.rotation.x = PI / 2;
  const miolo = grupo(folha, [XF + dx, YF, ZF]); malha(new THREE.BoxGeometry(0.05, 0.3, 0.012), mat('#0D2A3E'), miolo, [0, -0.02, 0.004]);
  const trinco = malha(bloco(THREE, 0.52, 0.2, 0.09, 0.02), mAco, folha, [-0.05 + dx, YF, 0.092]); trinco.userData.encaixe = true;
  const puxador = malha(new THREE.SphereGeometry(0.085, 28, 20), mAco, folha, [XF + dx, 0.72, 0.1]); puxador.scale.z = 0.8;
  // a caixinha do batente, onde o trinco entra
  caixa(0.06, 0.34, YF - 0.2, YF - 0.11, 0.055, 0.18, mCaixa, casa); caixa(0.06, 0.34, YF + 0.11, YF + 0.2, 0.055, 0.18, mCaixa, casa); caixa(0.27, 0.34, YF - 0.11, YF + 0.11, 0.055, 0.18, mCaixa, casa);
  return { g, casa, folha, miolo, trinco, X_TRINCO: -0.05 + dx };
}

// carimbo: placa inclinada que bate na tela
export function criarCarimbo(k, texto, cor, fonte) {
  const { THREE, malha, tela } = k, W = 1200, H = 330;
  const tx = tela(W, H, (c) => {
    c.fillStyle = cor; c.beginPath(); c.roundRect(10, 10, W - 20, H - 20, 46); c.fill(); c.lineWidth = 16; c.strokeStyle = '#FFFFFF'; c.beginPath(); c.roundRect(34, 34, W - 68, H - 68, 30); c.stroke();
    c.fillStyle = '#FFFFFF'; c.textAlign = 'center'; c.textBaseline = 'middle'; let f = 190; do { c.font = `900 ${f}px ${fonte}`; f -= 4; } while (c.measureText(texto).width > W - 150); c.fillText(texto, W / 2, H / 2 + 8);
  });
  const m = new THREE.MeshBasicMaterial({ map: tx, transparent: true, depthTest: false, depthWrite: false, fog: false, toneMapped: false }), me = malha(new THREE.PlaneGeometry(1, H / W), m); me.renderOrder = 50; me.userData.encaixe = true; me.frustumCulled = false;
  return { me, m };
}
