// A fábrica do vídeo "Como é feita uma TV": só a construção das peças (sem tempo). Quem anima é o extra.js.
// Tudo em metros; a linha corre no eixo x, da esquerda para a direita, e a câmera olha do lado +z.
import { RoundedBoxGeometry } from '/motor3d/node_modules/three/examples/jsm/geometries/RoundedBoxGeometry.js';
const PI = Math.PI;

export const X = { INI: 0, VIDRO: 13, FOLHA: 22, DUCHA: 33, IMP: 44, COR: 54, GOTA: 64, SAND: 75, MONT: 87, PORTAO: 100, SALA: 150 };

const lerp = (a, b, e) => a + (b - a) * e;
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
  const XF = X.PORTAO;                                          // onde a fábrica acaba e começa o pátio
  const texPiso = rep(tela(512, 512, (c, w, h) => {
    c.fillStyle = '#B9C6D3'; c.fillRect(0, 0, w, h);
    for (let i = 0; i < 5000; i++) { c.fillStyle = `rgba(${i % 2 ? '255,255,255' : '40,60,90'},${(0.05 * ((i * 7919) % 100) / 100).toFixed(3)})`; c.fillRect((i * 97) % w, (i * 57 + i * i) % h, 2, 2); }
    c.strokeStyle = 'rgba(60,80,110,0.35)'; c.lineWidth = 3; for (const v of [0, 256]) { c.strokeRect(v, 0, 256, 256); c.strokeRect(v, 256, 256, 256); }
  }));
  const mPiso = mat('#FFFFFF', { map: texPiso, roughness: 0.6 });
  chao(-60, XF, -9, -1.75, mPiso, 4); chao(-60, XF, 1.75, 2.0, mPiso, 4);
  chao(-60, XF, 5.4, 60, mPiso, 4);
  // o corredor verde por onde o mascote anda, com faixa branca dos dois lados
  const texCor = rep(tela(128, 256, (c, w, h) => { c.fillStyle = '#3C8DF0'; c.fillRect(0, 0, w, h); c.fillStyle = '#FFFFFF'; c.fillRect(0, 0, w, 10); c.fillRect(0, h - 10, w, 10); }));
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
    c.fillStyle = '#EAF2F6'; c.fillRect(0, 0, w, h); c.fillStyle = '#0FA39B'; c.fillRect(0, h * 0.8, w, h * 0.2); c.fillStyle = '#FFC22E'; c.fillRect(0, h * 0.785, w, h * 0.015);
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
  caixa(-60, XF, L, L + 0.5, -9.2, -8.6, mat('#7B4FD6', { roughness: 0.6 }), g);
  caixa(XF - 0.3, XF + 0.3, 0, L + 0.5, -9.2, -8.3, mat('#7B4FD6', { roughness: 0.6 }), g);
  // colunas coloridas encostadas na parede e luminárias compridas
  const mCol = mat('#7B4FD6', { roughness: 0.6 });
  for (let x = -56; x < XF; x += L) caixa(x + 6.0, x + 6.5, 0, L, -8.8, -8.3, mCol, g);
  // o número de cada estação, na parede
  const numero = (n, x) => {
    const tx = tela(256, 256, (c) => { c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(128, 128, 126, 0, 2 * PI); c.fill(); c.fillStyle = '#FFC22E'; c.beginPath(); c.arc(128, 128, 110, 0, 2 * PI); c.fill(); c.fillStyle = '#1E3557'; c.font = '900 170px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(n), 128, 138); });
    malha(new THREE.CircleGeometry(1.0, 40), basico('#FFFFFF', { map: tx, transparent: true }), g, [x + 2.6, 6.6, -8.2]);
  };
  [X.VIDRO, X.FOLHA, X.DUCHA, X.IMP, X.COR, X.GOTA, X.SAND, X.MONT].forEach((x, i) => numero(i + 1, x));
  // o lado de fora: grama, pátio e estrada
  const texGr = rep(tela(256, 256, (c, w, h) => { c.fillStyle = '#6CBF55'; c.fillRect(0, 0, w, h); for (let i = 0; i < 3500; i++) { c.fillStyle = i % 2 ? 'rgba(30,90,20,0.14)' : 'rgba(220,255,180,0.14)'; c.fillRect((i * 97) % w, (i * 57 + i * i) % h, 3, 3); } }));
  const mGr = mat('#FFFFFF', { map: texGr, roughness: 1 });
  chao(XF, 900, 9, 500, mGr, 8); chao(XF, 900, -600, -9, mGr, 8); chao(-900, XF, -600, -9.2, mGr, 8); chao(-900, -60, -9.2, 60, mGr, 8);
  const texAs = rep(tela(256, 256, (c, w, h) => { c.fillStyle = '#5B6573'; c.fillRect(0, 0, w, h); for (let i = 0; i < 2500; i++) { c.fillStyle = `rgba(255,255,255,${0.05 * ((i * 31) % 10) / 10})`; c.fillRect((i * 97) % w, (i * 57 + i * i) % h, 2, 2); } }));
  chao(XF, 900, -9, 9, mat('#FFFFFF', { map: texAs, roughness: 0.8 }), 6);
  const mBr = basico('#F4F7FA');
  for (let i = 0; i < 60; i++) { const f = malha(new THREE.PlaneGeometry(2.2, 0.22), mBr, g, [XF + 3 + i * 4.4, 0.02, -2.6]); f.rotation.x = -PI / 2; }
  for (const z of [-8.6, 8.6]) { const f = malha(new THREE.PlaneGeometry(700, 0.25), mBr, g, [XF + 350, 0.02, z]); f.rotation.x = -PI / 2; }
  // a sombra macia embaixo de gente e de carro
  const texSombra = radial([[0, 'rgba(20,30,50,0.55)'], [0.55, 'rgba(20,30,50,0.32)'], [1, 'rgba(20,30,50,0)']], 128);
  const sombra = (rx, rz) => { const s = malha(new THREE.PlaneGeometry(2 * rx, 2 * rz), new THREE.MeshBasicMaterial({ map: texSombra, transparent: true, depthWrite: false }), g, [0, 0.03, 0]); s.rotation.x = -PI / 2; s.renderOrder = 1; return s; };
  return { g, sombra };
}

// ---------- a imagem que aparece na tela: um desenho próprio, com três variações de cor ----------
export function criarImagens(k) {
  const { THREE, tela } = k;
  const desenho = (ceu1, ceu2, mar, sol) => tela(768, 452, (c, w, h) => {
    let g = c.createLinearGradient(0, 0, 0, h * 0.6); g.addColorStop(0, ceu1); g.addColorStop(1, ceu2); c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.fillStyle = sol; c.beginPath(); c.arc(w * 0.56, h * 0.5, 84, 0, 2 * PI); c.fill();
    c.fillStyle = mar; c.fillRect(0, h * 0.6, w, h * 0.4); c.fillStyle = 'rgba(255,255,255,0.5)';
    for (let i = 0; i < 22; i++) c.fillRect(w * 0.56 - 90 + ((i * 53) % 180) - i * 3, h * 0.62 + i * 6, 40 + (i * 17) % 60, 3);
    c.fillStyle = '#FFE39A'; c.beginPath(); c.moveTo(0, h); c.lineTo(0, h * 0.86); c.quadraticCurveTo(w * 0.4, h * 0.78, w, h * 0.95); c.lineTo(w, h); c.fill();
    // a palmeira e a arara
    c.strokeStyle = '#6B3F1D'; c.lineWidth = 20; c.beginPath(); c.moveTo(120, h * 0.9); c.quadraticCurveTo(130, 220, 190, 130); c.stroke();
    c.fillStyle = '#1FA64A'; for (let i = 0; i < 7; i++) { c.save(); c.translate(190, 130); c.rotate(-2.9 + i * 0.52); c.beginPath(); c.ellipse(74, 0, 80, 17, 0.12, 0, 2 * PI); c.fill(); c.restore(); }
    c.save(); c.translate(w * 0.78, h * 0.27); c.rotate(-0.25); c.fillStyle = '#E8262E'; c.beginPath(); c.ellipse(0, 0, 62, 26, 0, 0, 2 * PI); c.fill(); c.beginPath(); c.arc(-58, -12, 24, 0, 2 * PI); c.fill();
    c.fillStyle = '#FFC21A'; c.beginPath(); c.ellipse(8, -40, 20, 52, 0.5, 0, 2 * PI); c.fill(); c.fillStyle = '#2468E0'; c.beginPath(); c.ellipse(26, -62, 14, 42, 0.6, 0, 2 * PI); c.fill(); c.beginPath(); c.ellipse(88, 14, 48, 10, 0.2, 0, 2 * PI); c.fill();
    c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(-66, -16, 9, 0, 2 * PI); c.fill(); c.fillStyle = '#111111'; c.beginPath(); c.arc(-67, -16, 4.5, 0, 2 * PI); c.fill(); c.beginPath(); c.moveTo(-80, -18); c.lineTo(-104, -2); c.lineTo(-78, 0); c.fill(); c.restore();
  });
  const texs = [desenho('#1C6DE8', '#FFC36B', '#12A7C4', '#FFF0A8'), desenho('#6A2BD8', '#FF7DA8', '#4B4FE0', '#FFD9F0'), desenho('#0FA39B', '#C8F56A', '#0E7FD0', '#FFFFFF')];
  // uB liga a tela; uCome a desfaz em grãos; uPonto = (x, y, raio) do ponto estragado, na largura da tela
  const material = (i = 0, extra = {}) => new THREE.ShaderMaterial({
    uniforms: { uTex: { value: texs[i % 3] }, uB: { value: 1 }, uCome: { value: 0 }, uPonto: { value: new THREE.Vector3(0.5, 0.5, 0) }, uGiz: { value: 0 } }, transparent: true, ...extra,
    vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `uniform sampler2D uTex; uniform float uB, uCome, uGiz; uniform vec3 uPonto; varying vec2 vU;
      float h2(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      void main(){ vec2 q = floor(vU * vec2(120.0, 70.0)); float n = 0.72 * vU.x + 0.28 * h2(q); if (n < uCome) discard;
        vec3 c = texture2D(uTex, vU).rgb; c = mix(vec3(0.030, 0.045, 0.075), c * 0.96, uB);
        c = mix(c, vec3(0.95, 0.74, 0.38), smoothstep(0.10, 0.0, n - uCome) * step(0.001, uCome));
        vec2 d = (vU - uPonto.xy) * vec2(1.0, 0.588); float r = length(max(abs(d) - uPonto.z * 0.62, 0.0));
        c = mix(c, vec3(0.0), step(0.0005, uPonto.z) * (1.0 - smoothstep(uPonto.z * 0.38, uPonto.z * 0.42, r)));
        gl_FragColor = vec4(c, 1.0); }`,
  });
  return { texs, material };
}

// ---------- o monte de areia: um cone irregular ----------
export function criarAreia(k, R = 1.35, H = 1.25) {
  const { THREE, mat, malha, tela, grupo } = k;
  const g = grupo(), ge = new THREE.PlaneGeometry(2 * R, 2 * R, 90, 90), p = ge.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), a = Math.atan2(y, x), r = Math.hypot(x, y) / R, b = 1 + 0.07 * Math.sin(a * 5 + 1) + 0.05 * Math.sin(a * 9);
    p.setZ(i, Math.max(-0.05, H * Math.pow(Math.max(0, 1 - r / b), 1.12) - 0.05 + 0.018 * Math.sin(x * 17 + y * 9) * Math.max(0, 1 - r)));
  }
  ge.computeVertexNormals(); ge.rotateX(-PI / 2);
  const tx = tela(256, 256, (c) => { c.fillStyle = '#F2C76B'; c.fillRect(0, 0, 256, 256); for (let i = 0; i < 9000; i++) { c.fillStyle = ['rgba(150,95,30,0.30)', 'rgba(255,245,205,0.45)', 'rgba(205,150,60,0.4)'][i % 3]; c.fillRect((i * 97) % 256, (i * 57 + i * i) % 256, 2, 2); } });
  tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.repeat.set(3, 3);
  malha(ge, mat('#FFFFFF', { map: tx, roughness: 1 }), g);
  return { g, H };
}

// ---------- o forno, a calha em V (cortada de frente) e o vidro que escorre ----------
export function criarCalha(k) {
  const { THREE, mat, basico, malha, caixa, cil, tela, grupo } = k;
  const g = grupo(), mP = mat('#2A3550', { roughness: 0.6 }), mR = mat('#7B4FD6', { roughness: 0.5 });
  // o tanque de tijolos, à esquerda, com a janela em brasa
  const texT = tela(512, 512, (c, w, h) => { c.fillStyle = '#8E3B22'; c.fillRect(0, 0, w, h); for (let y = 0; y < 8; y++) for (let x = -1; x < 5; x++) { c.fillStyle = ['#C4573A', '#B54C31', '#CF6646'][(x * 5 + y * 3 + 9) % 3]; c.fillRect(x * 128 + (y % 2) * 64 + 4, y * 64 + 4, 120, 56); } });
  malha(bloco(THREE, 2.7, 2.5, 2.8, 0.12), mat('#FFFFFF', { map: texT, roughness: 0.9 }), g, [-3.0, 4.35, -0.2]);
  for (const x of [-4.1, -1.9]) for (const z of [-1.3, 0.9]) caixa(x - 0.13, x + 0.13, 0, 3.12, z - 0.13, z + 0.13, mP, g);
  const mBrasa = new THREE.MeshBasicMaterial({ color: '#FF8A1E' });
  malha(bloco(THREE, 1.9, 1.3, 0.12, 0.28), mP, g, [-3.0, 4.45, 1.2]); const janela = malha(bloco(THREE, 1.6, 1.0, 0.12, 0.22), mBrasa, g, [-3.0, 4.45, 1.24]);
  // o funil da areia
  malha(new THREE.CylinderGeometry(0.95, 0.32, 0.95, 32, 1, true), mat('#0FA39B', { roughness: 0.45, side: THREE.DoubleSide }), g, [-3.0, 6.35, 0]);
  const areia = malha(new THREE.ConeGeometry(0.86, 0.42, 32), mat('#F2C76B', { roughness: 1 }), g, [-3.0, 6.86, 0]);
  // a bica entre o tanque e a calha
  caixa(-1.7, -0.45, 4.62, 4.72, -0.32, 0.32, mP, g); for (const z of [-0.36, 0.36]) caixa(-1.7, -0.45, 4.62, 4.92, z - 0.04, z + 0.04, mP, g);
  // a calha
  const D = 3.0, forma = (pts) => { const s = new THREE.Shape(); pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); s.closePath(); return s; };
  const ext = (pts, d) => { const e = new THREE.ExtrudeGeometry(forma(pts), { depth: d, bevelEnabled: false }); e.translate(0, 0, -d / 2); return e; };
  const calha = malha(ext([[-0.78, 4.32], [-0.78, 3.72], [0, 2.5], [0.78, 3.72], [0.78, 4.32], [0.56, 4.32], [0.36, 3.66], [-0.36, 3.66], [-0.56, 4.32]], D), mat('#F7E9CF', { roughness: 0.75 }), g);
  for (const z of [-D / 2 - 0.2]) { caixa(-1.5, 1.5, 3.2, 3.5, z - 0.12, z + 0.12, mR, g); for (const x of [-1.4, 1.4]) caixa(x - 0.12, x + 0.12, 0, 3.5, z - 0.12, z + 0.12, mR, g); }
  // o vidro: laranja quando quente, azulado quando esfria. uTopo esconde o que ainda não encheu; uFrente, o que ainda não escorreu.
  const mV = () => new THREE.ShaderMaterial({ uniforms: { uTopo: { value: 9 }, uFrente: { value: -9 }, uT: { value: 0 } }, transparent: true, side: THREE.DoubleSide,
    vertexShader: 'varying vec3 vP, vN, vE; void main(){ vP = position; vN = normalize(normalMatrix * normal); vec4 m = modelViewMatrix * vec4(position, 1.0); vE = normalize(-m.xyz); gl_Position = projectionMatrix * m; }',
    fragmentShader: `uniform float uTopo, uFrente, uT; varying vec3 vP, vN, vE;
      void main(){ if (vP.y > uTopo || vP.y < uFrente) discard;
        float q = smoothstep(1.35, 3.1, vP.y), f = 1.0 - abs(dot(normalize(vN), normalize(vE)));
        vec3 quente = mix(vec3(1.0, 0.44, 0.06), vec3(1.0, 0.76, 0.26), 0.5 + 0.5 * sin(vP.y * 5.0 + uT * 7.0 + sin(vP.z * 4.0)));
        vec3 frio = mix(vec3(0.42, 0.86, 0.94), vec3(0.90, 1.0, 1.0), pow(f, 2.0) * 0.8 + 0.25 * smoothstep(0.93, 1.0, sin(vP.y * 2.2 + vP.z * 1.6 + uT * 1.4)));
        float borda = smoothstep(0.10, 0.0, vP.y - uFrente) * step(-8.0, uFrente);
        gl_FragColor = vec4(mix(frio, quente, q) + borda * 0.35, mix(0.62, 0.97, q)); }` });
  const DV = D + 0.06, mPoca = mV(), mCasca = mV(), mFolha = mV();
  malha(ext([[-0.36, 3.66], [0.36, 3.66], [0.57, 4.36], [-0.57, 4.36]], DV), mPoca, g);
  for (const s of [-1, 1]) { const pts = [[0, 4.33], [0.79, 4.33], [0.79, 3.72], [0.0, 2.48], [0, 2.3], [0.93, 3.68], [0.93, 4.38], [0.84, 4.48], [0, 4.48]].map(([x, y]) => [s * x, y]); malha(ext(s < 0 ? pts.reverse() : pts, DV), mCasca, g); }
  const folha = malha(new THREE.BoxGeometry(0.13, 2.3, DV, 1, 40, 1), mFolha, g, [0, 0, 0]); folha.geometry.translate(0, 1.2, 0);
  // o jorro da bica
  const jorro = grupo(g); const mJ = mV(); const j1 = malha(ext([[-1.7, 4.72], [-0.5, 4.72], [-0.28, 4.4], [-0.28, 4.1], [-0.05, 4.1], [-0.05, 4.62], [-0.35, 4.86], [-1.7, 4.86]], 0.56), mJ, jorro);
  return { g, janela, mBrasa, areia, mPoca, mCasca, mFolha, mJ, jorro: j1, calha };
}

// ---------- uma chapa de vidro em pé, com a beirada brilhante ----------
export function criarVidro(k, w, h, cor = '#9FE6F2') {
  const { THREE, mat, malha, caixa, grupo } = k;
  const g = grupo(), m = mat(cor, { transparent: true, opacity: 0.38, roughness: 0.08, depthWrite: false, side: THREE.DoubleSide }), mB = mat('#D9FFFF', { roughness: 0.2, emissive: new THREE.Color('#3BC6D8'), emissiveIntensity: 0.7 });
  malha(new THREE.PlaneGeometry(w, h), m, g); const e = 0.022;
  caixa(-w / 2 - e, w / 2 + e, h / 2 - e, h / 2 + e, -e, e, mB, g); caixa(-w / 2 - e, w / 2 + e, -h / 2 - e, -h / 2 + e, -e, e, mB, g);
  caixa(-w / 2 - e, -w / 2 + e, -h / 2, h / 2, -e, e, mB, g); caixa(w / 2 - e, w / 2 + e, -h / 2, h / 2, -e, e, mB, g);
  return { g, m, mB };
}

// ---------- o cavalete que segura o vidro inclinado ----------
export function criarCavalete(k, w) {
  const { THREE, mat, malha, caixa, grupo } = k;
  const g = grupo(), m = mat('#2A3550', { roughness: 0.6 }), mA = mat('#FFC22E', { roughness: 0.5 });
  malha(bloco(THREE, w + 0.5, 0.34, 1.5, 0.1), m, g, [0, 0.17, 0]); caixa(-w / 2 - 0.25, w / 2 + 0.25, 0.34, 0.42, 0.55, 0.75, mA, g);
  for (const s of [-1, 1]) caixa(s * (w / 2 - 0.3) - 0.07, s * (w / 2 - 0.3) + 0.07, 0.3, 1.1, -0.2, -0.05, m, g);
  return { g };
}

// ---------- a lupa: aro dourado, cabo e fundo escuro (o que se vê dentro é posto pelo extra.js) ----------
export function criarLupa(k, R = 1.2) {
  const { THREE, mat, basico, malha, grupo } = k;
  const g = grupo(), mO = mat('#FFC22E', { roughness: 0.35, metalness: 0.2 }), mC = mat('#7B4FD6', { roughness: 0.5 });
  const fundo = malha(new THREE.CircleGeometry(R, 72), basico('#12264A'), g, [0, 0, -0.16]);
  malha(new THREE.TorusGeometry(R + 0.04, 0.1, 20, 90), mO, g);
  const cabo = grupo(g); cabo.rotation.z = -PI / 4; malha(new THREE.CylinderGeometry(0.1, 0.1, 0.3, 20), mO, cabo, [0, -R - 0.22, 0]); malha(new THREE.CapsuleGeometry(0.15, 0.8, 8, 24), mC, cabo, [0, -R - 0.85, 0]);
  const dentro = grupo(g, [0, 0, 0.02]);
  return { g, dentro, fundo, R };
}

// ---------- a chavinha (o transistor, desenhado como interruptor) ----------
export function criarChavinha(k) {
  const { THREE, mat, malha, grupo } = k;
  const g = grupo(), mL = mat('#2B4A6A', { roughness: 0.4, emissive: new THREE.Color('#39FF8B'), emissiveIntensity: 0 });
  malha(bloco(THREE, 0.5, 0.5, 0.1, 0.09), mat('#F2F6FA', { roughness: 0.5 }), g); malha(bloco(THREE, 0.26, 0.38, 0.05, 0.05), mat('#B7C4D2', { roughness: 0.6 }), g, [0.06, 0, 0.05]);
  const alavanca = grupo(g, [0.06, 0, 0.07]); malha(bloco(THREE, 0.2, 0.3, 0.08, 0.04), mat('#7B4FD6', { roughness: 0.4 }), alavanca, [0, 0, 0.02]);
  malha(new THREE.SphereGeometry(0.045, 16, 12), mL, g, [-0.16, 0, 0.06]);
  return { g, mL, alavanca };
}

// ---------- a janelinha: luz branca atrás, cristais que giram como lâminas e um vidro colorido na frente ----------
export function criarJanelinha(k, cor) {
  const { THREE, mat, basico, malha, caixa, radial, grupo } = k;
  const g = grupo(), W = 0.62, H = 1.42, mF = mat('#5B78AE', { roughness: 0.5 });
  const luz = malha(new THREE.PlaneGeometry(W, H), basico('#FFFFFF'), g, [0, 0, -0.12]);
  caixa(-W / 2 - 0.06, -W / 2, -H / 2 - 0.06, H / 2 + 0.06, -0.14, 0.14, mF, g); caixa(W / 2, W / 2 + 0.06, -H / 2 - 0.06, H / 2 + 0.06, -0.14, 0.14, mF, g);
  caixa(-W / 2, W / 2, H / 2, H / 2 + 0.06, -0.14, 0.14, mF, g); caixa(-W / 2, W / 2, -H / 2 - 0.06, -H / 2, -0.14, 0.14, mF, g);
  const mL = mat('#31507E', { roughness: 0.35 }), laminas = [];
  for (let i = 0; i < 5; i++) { const l = grupo(g, [0, -H / 2 + H * (i + 0.5) / 5, 0]); malha(bloco(THREE, W - 0.02, H / 5 + 0.012, 0.045, 0.02), mL, l); laminas.push(l); }
  const mC = basico(cor, { transparent: true, opacity: 0.8, depthWrite: false }); malha(new THREE.PlaneGeometry(W, H), mC, g, [0, 0, 0.13]).renderOrder = 4;
  const halo = malha(new THREE.PlaneGeometry(1.5, 2.3), basico(cor, { map: radial([[0, 'rgba(255,255,255,0.9)'], [0.5, 'rgba(255,255,255,0.35)'], [1, 'rgba(255,255,255,0)']], 128), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }), g, [0, 0, 0.2]); halo.renderOrder = 5;
  const abrir = (a) => { laminas.forEach((l) => { l.rotation.x = a * PI / 2; }); halo.material.opacity = 0.5 * a; mC.opacity = lerp(0.1, 0.82, a); };
  return { g, abrir, luz };
}

// ---------- o grão de poeira, bravo ----------
export function criarPoeira(k) {
  const { THREE, mat, malha, grupo } = k;
  const g = grupo(), m = mat('#8B8378', { roughness: 1 }), mP = mat('#6E675E', { roughness: 1 }), h = (n) => { const x = Math.sin(n * 127.1) * 43758.5; return x - Math.floor(x); };
  const ge = new THREE.IcosahedronGeometry(1, 5), p = ge.attributes.position, v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); v.multiplyScalar(1 + 0.07 * Math.sin(v.x * 7) * Math.sin(v.y * 8 + 1) + 0.06 * Math.sin(v.z * 9 + v.x * 5)); p.setXYZ(i, v.x, v.y, v.z); }
  ge.computeVertexNormals(); malha(ge, m, g);
  for (let i = 0; i < 90; i++) { const y = 1 - 2 * (i + 0.5) / 90, a = i * 2.39996, r = Math.sqrt(1 - y * y); v.set(r * Math.cos(a), y, r * Math.sin(a)); if (v.z > 0.55 && Math.abs(v.y) < 0.62) continue; const c = malha(new THREE.ConeGeometry(0.07, 0.42 + 0.3 * h(i), 7), i % 3 ? m : mP, g, [v.x * 1.12, v.y * 1.12, v.z * 1.12]); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.clone().add(new THREE.Vector3(0.4 * (h(i * 3) - 0.5), 0.4 * (h(i * 5) - 0.5), 0)).normalize()); }
  const br = mat('#FFFFFF', { roughness: 0.3 }), pr = mat('#141414', { roughness: 0.3 });
  for (const s of [-1, 1]) { malha(new THREE.SphereGeometry(0.27, 24, 18), br, g, [s * 0.34, 0.16, 0.84]); malha(new THREE.SphereGeometry(0.13, 18, 14), pr, g, [s * 0.3, 0.12, 1.05]); const b = malha(bloco(THREE, 0.52, 0.13, 0.13, 0.05), pr, g, [s * 0.36, 0.47, 1.02]); b.rotation.z = s * 0.45; }
  const boca = malha(new THREE.TorusGeometry(0.22, 0.05, 10, 24, PI), pr, g, [0, -0.5, 0.95]); for (const s of [-1, 1]) malha(new THREE.ConeGeometry(0.06, 0.14, 8), br, g, [s * 0.11, -0.36, 1.0]).rotation.z = PI;
  return { g, boca };
}

// ---------- a cabine do banho de vento ----------
export function criarDucha(k) {
  const { THREE, mat, basico, malha, caixa, cil, tela, grupo } = k;
  const g = grupo(), mB = mat('#F4F8FB', { roughness: 0.4 }), mR = mat('#0FA39B', { roughness: 0.45 }), mV = mat('#BFEFFF', { transparent: true, opacity: 0.2, roughness: 0.1, depthWrite: false }), mM = mat('#C3CFDB', { roughness: 0.3, metalness: 0.4 });
  const W = 4.6, H = 3.5, D = 2.6;
  caixa(-W / 2, W / 2, 0, 0.12, -D / 2, D / 2, mB, g); caixa(-W / 2, W / 2, H, H + 0.5, -D / 2, D / 2, mR, g); caixa(-W / 2, W / 2, 0.1, H, -D / 2 - 0.1, -D / 2, mB, g);
  for (const s of [-1, 1]) { for (const z of [-D / 2, D / 2 - 0.16]) caixa(s * W / 2 - 0.09, s * W / 2 + 0.09, 0, H, z, z + 0.16, mR, g); malha(new THREE.PlaneGeometry(D, H), mV, g, [s * W / 2, H / 2, 0]).rotation.y = PI / 2; }
  const bicos = []; const bico = (x, y, z, rz, rx) => { const b = grupo(g, [x, y, z]); b.rotation.set(rx, 0, rz); malha(new THREE.CylinderGeometry(0.1, 0.17, 0.2, 20), mM, b, [0, -0.1, 0]); malha(new THREE.CylinderGeometry(0.105, 0.105, 0.03, 20), basico('#123'), b, [0, -0.21, 0]); bicos.push([x, y, z]); };
  for (let i = 0; i < 6; i++) bico(-1.9 + i * 0.76, H, 0.3, 0, 0);
  for (let j = 0; j < 4; j++) bico(-W / 2 + 0.05, 0.7 + j * 0.72, -0.4, PI / 2, 0);
  const tx = tela(1024, 220, (c, w, h) => { c.fillStyle = '#0FA39B'; c.fillRect(0, 0, w, h); c.fillStyle = '#FFFFFF'; c.font = '900 104px Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('BANHO DE VENTO', w / 2, h / 2 + 8); });
  malha(new THREE.PlaneGeometry(3.6, 0.77), basico('#FFFFFF', { map: tx }), g, [0, H + 0.62, D / 2 + 0.03]); caixa(-1.9, 1.9, H + 0.18, H + 1.06, D / 2 - 0.12, D / 2 + 0.02, mB, g);
  return { g, bicos, W, H };
}

// ---------- a cenoura ----------
export function criarCenoura(k) {
  const { THREE, mat, malha, grupo } = k;
  const g = grupo(), pts = []; for (let i = 0; i <= 40; i++) { const u = i / 40; pts.push(new THREE.Vector2(0.001 + 0.34 * Math.pow(Math.sin(Math.min(1, u * 1.06) * PI * 0.5), 0.75) * (u > 0.9 ? Math.sqrt(Math.max(0, 1 - Math.pow((u - 0.9) / 0.1, 2))) * 0.75 + 0.25 : 1) + 0.008 * Math.sin(i * 2.1), 1.5 * u)); }
  malha(new THREE.LatheGeometry(pts, 40), mat('#FF7A12', { roughness: 0.55, emissive: new THREE.Color('#3A1200') }), g);
  const mR = mat('#D95F08', { roughness: 0.7 }); for (let i = 0; i < 9; i++) { const u = 0.22 + i * 0.075, t = malha(new THREE.TorusGeometry(0.34 * Math.pow(Math.sin(u * 1.06 * PI * 0.5), 0.75), 0.008, 6, 14, 1.1), mR, g, [0, 1.5 * u, 0]); t.rotation.set(PI / 2, 0, i * 2.2); }
  const mF = mat('#2FB34A', { roughness: 0.7 }); for (let i = 0; i < 9; i++) { const f = grupo(g, [0, 1.46, 0]); f.rotation.set(0.42 * Math.cos(i * 2.4) * (i ? 1 : 0), 0, 0.42 * Math.sin(i * 2.4) * (i ? 1 : 0)); malha(new THREE.CapsuleGeometry(0.045, 0.55, 6, 10), mF, f, [0, 0.3, 0]); for (let j = 0; j < 4; j++) malha(new THREE.SphereGeometry(0.08, 10, 8), mF, f, [0.06 * (j % 2 ? 1 : -1), 0.3 + j * 0.1, 0]); }
  return { g };
}

// ---------- a fatia de pão de forma ----------
export function criarFatia(k, w = 3.3, h = 2.3) {
  const { THREE, mat, malha, tela, grupo } = k;
  const g = grupo(), f = (e) => { const s = new THREE.Shape(), a = w / 2 - e, b = h / 2 - e, r = 0.3; s.moveTo(-a + r * 1.3, -b); s.lineTo(a - r * 1.3, -b); s.quadraticCurveTo(a - r * 0.4, -b, a - r * 0.4, -b + r); s.lineTo(a - r * 0.4, b * 0.35); s.bezierCurveTo(a + 0.1, b * 0.5, a + 0.02, b, a - 0.55, b); s.lineTo(-a + 0.55, b); s.bezierCurveTo(-a - 0.02, b, -a - 0.1, b * 0.5, -a + r * 0.4, b * 0.35); s.lineTo(-a + r * 0.4, -b + r); s.quadraticCurveTo(-a + r * 0.4, -b, -a + r * 1.3, -b); return s; };
  const casca = new THREE.ExtrudeGeometry(f(0), { depth: 0.2, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 4, curveSegments: 20 }); casca.translate(0, 0, -0.1); malha(casca, mat('#B9691F', { roughness: 0.85 }), g);
  const miolo = new THREE.ExtrudeGeometry(f(0.12), { depth: 0.3, bevelEnabled: false, curveSegments: 20 }); miolo.translate(0, 0, -0.15); malha(miolo, mat('#FFE9BD', { roughness: 1 }), g);
  const mB = mat('#E9C98C', { roughness: 1 }); for (let i = 0; i < 26; i++) for (const s of [-1, 1]) { const x = Math.sin(i * 12.9) * (w / 2 - 0.5), y = Math.sin(i * 7.7 + 1) * (h / 2 - 0.45); malha(new THREE.CircleGeometry(0.03 + 0.03 * Math.abs(Math.sin(i * 3)), 12), mB, g, [x, y, s * 0.153]).rotation.y = s < 0 ? PI : 0; }
  return { g };
}

// ---------- o painel de LEDs ----------
export function criarLeds(k, w = 3.0, h = 1.72) {
  const { THREE, mat, malha, grupo } = k;
  const g = grupo(), mL = mat('#D8D8C8', { roughness: 0.3, emissive: new THREE.Color('#FFFFFF'), emissiveIntensity: 0 }), mP = mat('#E9EEF3', { roughness: 0.5, emissive: new THREE.Color('#FFF6DC'), emissiveIntensity: 0 });
  malha(bloco(THREE, w, h, 0.08, 0.03), mP, g); for (let i = 0; i < 9; i++) for (let j = 0; j < 5; j++) malha(new THREE.SphereGeometry(0.075, 16, 12), mL, g, [-w / 2 + w * (i + 0.5) / 9, -h / 2 + h * (j + 0.5) / 5, 0.05]).scale.z = 0.5;
  return { g, mL, mP };
}

// ---------- as costas da TV: chassi, placa e tampa (z negativo é o lado de trás) ----------
export function criarCostas(k, w = 3.0, h = 1.8) {
  const { THREE, mat, malha, caixa, cil, grupo } = k;
  const mM = mat('#AEBBC8', { roughness: 0.35, metalness: 0.35 }), mE = mat('#7E8C9B', { roughness: 0.5 });
  const chassi = grupo(); malha(bloco(THREE, w, h, 0.05, 0.02), mM, chassi); for (const y of [-0.55, 0, 0.55]) caixa(-w / 2 + 0.15, w / 2 - 0.15, y - 0.03, y + 0.03, -0.07, -0.02, mE, chassi);
  const placa = grupo(); malha(bloco(THREE, 1.25, 0.95, 0.05, 0.02), mat('#16924A', { roughness: 0.5 }), placa);
  const mP = mat('#1B2230', { roughness: 0.4 }), mO = mat('#FFC22E', { roughness: 0.3, metalness: 0.3 }), mC = mat('#C9D3DE', { roughness: 0.3, metalness: 0.4 });
  malha(bloco(THREE, 0.36, 0.36, 0.08, 0.02), mP, placa, [-0.05, 0.08, -0.05]); malha(bloco(THREE, 0.24, 0.24, 0.05, 0.02), mC, placa, [-0.05, 0.08, -0.1]);
  for (const [x, y, a, b] of [[0.38, 0.26, 0.24, 0.13], [0.38, 0.05, 0.24, 0.13], [-0.43, 0.3, 0.2, 0.2]]) malha(bloco(THREE, a, b, 0.06, 0.015), mP, placa, [x, y, -0.05]);
  for (let i = 0; i < 5; i++) { cil(0.055, 0.15, 'z', i % 2 ? mat('#2468E0') : mP, placa, [-0.5 + i * 0.14, -0.3, -0.09], 18); caixa(0.28 + i * 0.055, 0.31 + i * 0.055, -0.42, -0.16, -0.045, -0.024, mO, placa); }
  const tampa = grupo(), mT = mat('#38445E', { roughness: 0.65 }); malha(bloco(THREE, w + 0.08, h + 0.06, 0.1, 0.05), mT, tampa); malha(bloco(THREE, w * 0.62, h * 0.62, 0.2, 0.08), mT, tampa, [0, -0.16, -0.1]);
  for (let i = 0; i < 12; i++) caixa(-0.62 + i * 0.11, -0.57 + i * 0.11, 0.0, 0.22, -0.215, -0.2, mP, tampa);
  const paraf = [[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([a, b]) => { const p = grupo(null, [a * (w / 2 - 0.16), b * (h / 2 - 0.16), 0]); cil(0.07, 0.07, 'z', mC, p, [0, 0, 0], 20); caixa(-0.05, 0.05, -0.012, 0.012, -0.045, -0.03, mP, p); return p; });
  return { chassi, placa, tampa, paraf };
}

// ---------- o portão de Manaus ----------
export function criarPortao(k) {
  const { THREE, mat, basico, malha, caixa, tela, grupo } = k;
  const g = grupo(), mR = mat('#7B4FD6', { roughness: 0.5 }), mA = mat('#FFC22E', { roughness: 0.5 });
  for (const z of [-7.6, 7.6]) { caixa(-0.5, 0.5, 0, 6.2, z - 0.5, z + 0.5, mR, g); caixa(-0.6, 0.6, 0, 0.5, z - 0.6, z + 0.6, mA, g); }
  const tx = tela(1536, 256, (c, w, h) => { c.fillStyle = '#0E8F4E'; c.fillRect(0, 0, w, h); c.fillStyle = '#FFC22E'; c.fillRect(0, 0, w, 14); c.fillRect(0, h - 14, w, 14); c.fillStyle = '#FFFFFF'; c.font = '900 188px Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('MANAUS', w / 2, h / 2 + 12); });
  caixa(-0.45, 0.45, 6.0, 8.2, -8.2, 8.2, mR, g); const p = malha(new THREE.PlaneGeometry(8.4, 1.4), basico('#FFFFFF', { map: tx }), g, [0.48, 7.1, 0]); p.rotation.y = PI / 2;
  return { g };
}
