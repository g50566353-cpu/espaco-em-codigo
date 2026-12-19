// "E se a gente respirasse debaixo d'água?": o mascote do canal no fundo de um mar raso. Tudo é desenhado
// aqui; o plano.json só tem a câmera, os sons e os nomes (eventos falsos) que a conferência cobra.
//
// Um palco só, em metros: a areia em y = 0, a superfície da água em y = 6. O mascote fica na origem, de frente
// para +z (a câmera). À direita dele (+x) ficam as caixas de um litro (água, ar e, no fim, o líquido); à
// esquerda (-x) para o peixe (C) e depois o béquer de 1966 (E1). Os sessenta cubos de um litro (D1) ficam
// na areia, à frente e à direita dele, em tamanho real (10 cm cada).
//
// Tudo é função de t (os quadros saem em qualquer ordem). A câmera é a do plano; nada aqui mexe nela.
//
// As escalas são ilustrativas: as caixas de um litro, o peixe e o béquer estão fora de escala, e os pontinhos
// dourados mostram a proporção de oxigênio, não a quantidade.
import { kit } from '../como_aviao/hangar.js';
import { CURVAS } from '../../camera.js';
import { criarMascote } from '../mascote.js';
import { PALAVRAS } from './palavras_tempo.js';

export function montar({ THREE, scene, camera, tempo, registrar }) {
  const PI = Math.PI;
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const entre = (t, a, b) => clamp((t - a) / (b - a));
  const CS = CURVAS.suave;
  const ease = (t, a, b) => CS(entre(t, a, b));
  const lerp = (a, b, e) => a + (b - a) * e;
  const pop = (x) => { x = clamp(x); const c = 1.7; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
  const janela = (t, a, b, din = 0.25, dout = 0.35) => CS(entre(t, a - din, a)) * (1 - CS(entre(t, b, b + dout)));
  const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const T = (x) => tempo(x, 'extra');
  const kt = kit(THREE);
  const { mat, basico, malha, tela, radial, grupo } = kt;

  // ---------- os tempos, presos à fala ----------
  const tt = {};
  for (const [n, v] of Object.entries({
    a1: 'A1', respirar: 'A1.2', agua: 'A1.3',
    a2: 'A2', oxig: 'A2.2', pouco: 'A2.3',
    b1: 'B1', quarenta: 'B1.2', ar: 'B1.3',
    b2: 'B2', pesada: 'B2.2', peito: 'B2.3', puxar: 'B2.4',
    c1: 'C1', guelras: 'C1.2',
    c2: 'C2', laminas: 'C2.2', sai: 'C2.3', sentido: 'C2.4',
    c3: 'C3', oitenta: 'C3.2', pulmao: 'C3.3', quarto: 'C3.4',
    d1: 'D1', passar: 'D1.2', sessenta: 'D1.3', minuto: 'D1.4',
    d2: 'D2', deverdade: 'D2.2',
    e1: 'E1', camundongo: 'E1.2', cheio: 'E1.3', respirou: 'E1.4',
    e2: 'E2', vinte: 'E2.2', queagua: 'E2.3', bebes: 'E2.4', arespirar: 'E2.5',
    q1: 'Q1', coragem: 'Q1.2', comenta: 'Q1.3', fim: 'fim',
  })) tt[n] = T(v);

  // ---------- a água: cor, névoa, luz ----------
  scene.children.filter((o) => o.isPoints).forEach((o) => { o.visible = false; });
  scene.children.filter((o) => o.isAmbientLight).forEach((o) => { o.intensity = 0.35; });
  const AZUL = new THREE.Color('#2FB4D8'), AZUL_ESC = new THREE.Color('#1A86AE');
  scene.background = AZUL.clone();
  scene.fog = new THREE.Fog(AZUL.clone(), 8, 48);
  const hemi = new THREE.HemisphereLight(0xC8F4FF, 0xB89A60, 1.0); scene.add(hemi);
  const sol = new THREE.DirectionalLight(0xFFFBEA, 1.5); sol.position.set(4, 20, 8); scene.add(sol);
  const frente = new THREE.DirectionalLight(0xFFFFFF, 0.8); frente.position.set(1, 3, 10); scene.add(frente);
  const foco = new THREE.PointLight(0xFFE2A0, 0, 4.5, 2); foco.position.set(-1.4, 1.6, 1.2); scene.add(foco);

  // ---------- o fundo: areia, pedras, algas, superfície e raios de sol ----------
  const ruido = (g, w, h, n, a, cor = '255,255,255') => { for (let i = 0; i < n; i++) { g.fillStyle = `rgba(${cor},${(Math.random() * a).toFixed(3)})`; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); } };
  const texAreia = tela(256, 256, (g, w, h) => {
    g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, w, h); ruido(g, w, h, 6000, 0.14, '0,0,0'); ruido(g, w, h, 2000, 0.2);
    for (let y = 0; y < h; y += 18) { g.strokeStyle = 'rgba(0,0,0,0.06)'; g.lineWidth = 3; g.beginPath(); for (let x = 0; x <= w; x += 8) g.lineTo(x, y + 4 * Math.sin(x * 0.08 + y)); g.stroke(); }
  });
  texAreia.wrapS = texAreia.wrapT = THREE.RepeatWrapping; texAreia.repeat.set(240, 240);
  const mAreia = mat('#E2CC92', { map: texAreia, roughness: 0.95 });
  const chao = malha(new THREE.PlaneGeometry(1200, 1200), mAreia, scene); chao.rotation.x = -PI / 2;
  // a cáustica: manchas de luz que andam na areia
  const texCaus = tela(256, 256, (g, w, h) => {
    g.clearRect(0, 0, w, h); g.strokeStyle = 'rgba(255,255,255,0.55)'; g.lineWidth = 3;
    for (let i = 0; i < 40; i++) { g.beginPath(); const x = Math.random() * w, y = Math.random() * h, r = 10 + Math.random() * 22; for (let a = 0; a <= 6.3; a += 0.6) g.lineTo(x + r * Math.cos(a) * (0.8 + 0.4 * Math.random()), y + r * Math.sin(a) * (0.8 + 0.4 * Math.random())); g.closePath(); g.stroke(); }
  });
  texCaus.wrapS = texCaus.wrapT = THREE.RepeatWrapping; texCaus.repeat.set(12, 12);
  const mCaus = new THREE.MeshBasicMaterial({ map: texCaus, transparent: true, opacity: 0.3, blending: THREE.AdditiveBlending, depthWrite: false, color: new THREE.Color('#BFF3FF') });
  const caus = malha(new THREE.PlaneGeometry(60, 60), mCaus, scene, [0, 0.01, 0]); caus.rotation.x = -PI / 2;
  // a superfície, vista de baixo
  const texSup = tela(256, 256, (g, w, h) => { g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, w, h); for (let i = 0; i < 300; i++) { g.fillStyle = `rgba(0,60,90,${(0.1 + Math.random() * 0.25).toFixed(2)})`; g.beginPath(); g.ellipse(Math.random() * w, Math.random() * h, 6 + Math.random() * 16, 3 + Math.random() * 6, Math.random() * 3, 0, 6.3); g.fill(); } });
  texSup.wrapS = texSup.wrapT = THREE.RepeatWrapping; texSup.repeat.set(160, 160);
  const mSup = new THREE.MeshBasicMaterial({ map: texSup, color: new THREE.Color('#E6FBFF'), transparent: true, opacity: 0.9, side: THREE.DoubleSide, depthWrite: false });
  const sup = malha(new THREE.PlaneGeometry(1200, 1200), mSup, scene, [0, 6, 0]); sup.rotation.x = PI / 2;
  // raios de sol entrando na água
  const texRaio = tela(64, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(255,255,255,0.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); const gx = g.createLinearGradient(0, 0, w, 0); gx.addColorStop(0, 'rgba(0,0,0,1)'); gx.addColorStop(0.5, 'rgba(0,0,0,0)'); gx.addColorStop(1, 'rgba(0,0,0,1)'); g.globalCompositeOperation = 'destination-out'; g.fillStyle = gx; g.fillRect(0, 0, w, h); });
  const mRaio = new THREE.MeshBasicMaterial({ map: texRaio, transparent: true, opacity: 0.18, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false, color: new THREE.Color('#CFF6FF') });
  const raios = Array.from({ length: 9 }, (_, i) => {
    const r = malha(new THREE.PlaneGeometry(0.8 + 1.2 * hash(i), 9), mRaio, scene, [-6 + 12 * hash(i * 3.1), 3, -5 + 4 * hash(i * 7.7)]);
    r.rotation.set(0, hash(i * 1.7) * PI, 0.18); r.userData.f = hash(i * 9.3) * 6; return r;
  });
  // pedras e algas, longe da frente da câmera
  // pedras: esferas deformadas por um ruído suave, com cor por vértice (cinza-arroxeado, musgo verde no topo)
  const mPedra = mat('#FFFFFF', { roughness: 0.92, vertexColors: true });
  const pedraGeo = (s, sd) => {
    const ge = new THREE.SphereGeometry(s, 28, 18), p = ge.attributes.position, v = V(0, 0, 0), cor = [];
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i); const n = v.clone().normalize();
      const d = 1 + 0.16 * Math.sin(n.x * 4.1 + sd) * Math.cos(n.z * 3.7 + sd * 2) + 0.07 * Math.sin(n.y * 9 + n.x * 7 + sd * 3) + 0.03 * Math.sin(n.z * 19 + n.y * 17 + sd);
      v.multiplyScalar(d); p.setXYZ(i, v.x, v.y, v.z);
      const k = 0.82 + 0.18 * Math.sin(n.x * 13 + n.z * 11 + sd * 5), musgo = clamp((n.y - 0.45) * 2.2) * (0.55 + 0.45 * Math.sin(n.x * 6 + sd));
      cor.push(lerp(0.56 * k, 0.32, musgo), lerp(0.54 * k, 0.6, musgo), lerp(0.62 * k, 0.3, musgo));
    }
    ge.setAttribute('color', new THREE.Float32BufferAttribute(cor, 3)); ge.computeVertexNormals(); return ge;
  };
  for (let i = 0; i < 26; i++) {
    const x = -14 + 28 * hash(i * 2.3), z = -16 + 13 * hash(i * 5.1), s = 0.2 + 0.8 * hash(i);
    if (z > -2.5 && Math.abs(x) < 5) continue;
    const p = malha(pedraGeo(s, i * 1.7), mPedra, scene, [x, s * 0.25, z]); p.scale.set(1 + 0.3 * hash(i * 3.3), 0.62, 1); p.rotation.y = hash(i * 4.4) * 3;
    // pedrinhas soltas ao lado
    for (let k = 0; k < 2; k++) { const r = s * (0.18 + 0.15 * hash(i * 7 + k)); const q = malha(pedraGeo(r, i * 3 + k), mPedra, scene, [x + s * (1.1 + 0.4 * k) * (k ? -1 : 1), r * 0.35, z + s * 0.4 * hash(i + k)]); q.scale.y = 0.7; }
  }
  // algas: tufos de três a cinco fitas que afinam na ponta, com nervura central, borda ondulada e degradê
  const texAlga = tela(64, 256, (g, w, h) => {
    const gr = g.createLinearGradient(0, h, 0, 0); gr.addColorStop(0, '#5E7A3A'); gr.addColorStop(0.35, '#BFEFA0'); gr.addColorStop(1, '#F4FFD8');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(40,90,30,0.55)'; g.lineWidth = 3; g.beginPath(); g.moveTo(w / 2, h); g.lineTo(w / 2, 0); g.stroke();
    g.strokeStyle = 'rgba(40,90,30,0.22)'; g.lineWidth = 1.5; for (let y = 8; y < h; y += 14) { g.beginPath(); g.moveTo(w / 2, y + 10); g.lineTo(4, y); g.moveTo(w / 2, y + 10); g.lineTo(w - 4, y); g.stroke(); }
  });
  const mAlgas = ['#3FC45A', '#7BCB3A', '#2FA86A'].map((c) => mat(c, { map: texAlga, roughness: 0.7, side: THREE.DoubleSide, emissive: new THREE.Color(c).multiplyScalar(0.25) }));
  const algas = [];
  for (let i = 0; i < 22; i++) {
    const x = -10 + 20 * hash(i * 1.9), z = -12 + 9 * hash(i * 6.3), nf = 3 + Math.floor(3 * hash(i * 4.2));
    for (let k = 0; k < nf; k++) {
      const h = (1.2 + 2.6 * hash(i * 2.9)) * (0.6 + 0.4 * hash(i * 5 + k)), w = 0.16 + 0.1 * hash(i + k * 3);
      const ge = new THREE.PlaneGeometry(w, h, 2, 18); ge.translate(0, h / 2, 0);
      const p = ge.attributes.position;
      for (let j = 0; j < p.count; j++) { const y = p.getY(j) / h, xx = p.getX(j); p.setX(j, xx * (0.35 + 0.9 * Math.sin(PI * Math.min(1, 0.15 + y)) * (1 - 0.55 * y)) * (1 + 0.18 * Math.sin(y * 22 + k))); p.setZ(j, 0.05 * Math.sin(y * 9 + k) + Math.abs(xx) * 0.6); }
      ge.computeVertexNormals();
      const a = malha(ge, mAlgas[(i + k) % 3], scene, [x + 0.08 * (hash(i * 9 + k) - 0.5), 0, z + 0.08 * (hash(i * 7 + k) - 0.5)]); a.rotation.y = hash(i * 8.1 + k) * PI * 2;
      a.rotation.z = 0.12 * (hash(i * 3 + k) - 0.5);
      a.userData.base = ge.attributes.position.array.slice(); a.userData.f = hash(i) * 6 + k * 0.4; algas.push(a);
    }
  }
  const fundo = malha(new THREE.SphereGeometry(900, 24, 12), new THREE.MeshBasicMaterial({ color: '#FFFFFF', side: THREE.BackSide, depthWrite: false }), scene);
  fundo.renderOrder = -10;
  const leques = [];

  // ---------- o recife: corais, anêmonas, estrelas, conchas, ouriços e um cardume ao fundo ----------
  // Tudo fica atrás do mascote (z < -2) ou rente à areia na frente, para nada tapar o que a fala mostra.
  const livre = (x, z) => (Math.abs(x - 0.6) > 5.4 && z < -1) || z < -16;
  const CORES_CORAL = ['#FF6FA8', '#FF8A4C', '#B57CFF', '#FFD24A', '#4FE0C8', '#FF5A6E'];
  const galho = (pai, comp, raio, nivel, m) => {
    const g = grupo(pai);
    malha(new THREE.CylinderGeometry(raio * 0.7, raio, comp, 8), m, g, [0, comp / 2, 0]);
    malha(new THREE.SphereGeometry(raio * 0.75, 8, 6), m, g, [0, comp, 0]);
    if (nivel > 0) for (let k = 0; k < 3; k++) {
      const f = galho(g, comp * 0.68, raio * 0.72, nivel - 1, m); f.position.y = comp * (0.75 + 0.2 * k / 2);
      f.rotation.set(0.5 + 0.25 * hash(nivel * 9 + k), (k / 3) * 2 * PI + nivel, 0);
    }
    return g;
  };
  let nCoral = 0;
  for (let i = 0; i < 160 && nCoral < 26; i++) {
    const x = -13 + 26 * hash(i * 3.7), z = -22 + 21 * hash(i * 6.1);
    if (!livre(x, z)) continue;
    const m = mat(CORES_CORAL[i % CORES_CORAL.length], { roughness: 0.65, emissive: new THREE.Color(CORES_CORAL[i % CORES_CORAL.length]).multiplyScalar(0.18) });
    const tipo = i % 3;
    if (tipo === 0) { const c = galho(scene, 0.35 + 0.3 * hash(i), 0.06, 2, m); c.position.set(x, 0, z); c.rotation.y = hash(i) * 6; c.scale.setScalar(0.9 + 0.8 * hash(i * 2)); }
    else if (tipo === 1) {
      // coral-cérebro: uma bola achatada com sulcos
      const tx = tela(128, 128, (g, w, h) => { g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(0,0,0,0.35)'; g.lineWidth = 3; for (let y = 4; y < h; y += 9) { g.beginPath(); for (let xx = 0; xx <= w; xx += 4) g.lineTo(xx, y + 4 * Math.sin(xx * 0.15 + y)); g.stroke(); } });
      const mb = mat(CORES_CORAL[(i + 2) % CORES_CORAL.length], { map: tx, roughness: 0.8 });
      const b = malha(new THREE.SphereGeometry(0.35 + 0.35 * hash(i), 24, 16), mb, scene, [x, 0.12, z]); b.scale.y = 0.6;
    } else {
      // leque-do-mar: uma tela vazada
      const tx = tela(128, 128, (g, w, h) => { g.clearRect(0, 0, w, h); g.strokeStyle = 'rgba(255,255,255,1)'; g.lineWidth = 2; for (let k = 0; k < 18; k++) { g.beginPath(); g.moveTo(w / 2, h); g.quadraticCurveTo(w / 2 + (k - 9) * 4, h * 0.5, w / 2 + (k - 9) * 7, 4); g.stroke(); } for (let y = 10; y < h; y += 10) { g.beginPath(); g.arc(w / 2, h, h - y, PI, 2 * PI); g.stroke(); } });
      const mf = new THREE.MeshStandardMaterial({ map: tx, color: CORES_CORAL[(i + 4) % CORES_CORAL.length], transparent: true, alphaTest: 0.3, side: THREE.DoubleSide, roughness: 0.7 });
      const f = malha(new THREE.PlaneGeometry(1.1, 1.1), mf, scene, [x, 0.55, z]); f.rotation.y = hash(i * 5) * 0.8 - 0.4; f.userData.leque = hash(i);
      leques.push(f);
    }
    nCoral++;
  }
  // anêmonas: tentáculos que balançam
  const mAnem = mat('#FF7AB8', { roughness: 0.6, emissive: new THREE.Color('#4A1030') });
  const anemonas = [];
  for (const [x, z] of [[-5.4, -2.6], [6.6, -2.4], [-6.2, -5.5], [7.4, -6.2], [-7.4, -1.4], [8.2, -1.6]]) {
    const g = grupo(scene, [x, 0, z]);
    malha(new THREE.CylinderGeometry(0.16, 0.2, 0.18, 12), mat('#C2457A', { roughness: 0.7 }), g, [0, 0.09, 0]);
    const tent = Array.from({ length: 14 }, (_, k) => { const tg = grupo(g, [0.12 * Math.cos(k), 0.18, 0.12 * Math.sin(k)]); malha(new THREE.CylinderGeometry(0.012, 0.025, 0.32, 6), mAnem, tg, [0, 0.16, 0]); tg.userData.a = k; return tg; });
    anemonas.push(tent);
  }
  // estrelas-do-mar, conchas e ouriços rente à areia
  const estrela = (cor) => {
    const sh = new THREE.Shape();
    for (let k = 0; k < 10; k++) { const r = k % 2 ? 0.045 : 0.13, a = (k / 10) * 2 * PI; k ? sh.lineTo(r * Math.cos(a), r * Math.sin(a)) : sh.moveTo(r, 0); }
    const ge = new THREE.ExtrudeGeometry(sh, { depth: 0.02, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.015, bevelSegments: 2 });
    const e = new THREE.Mesh(ge, mat(cor, { roughness: 0.7, emissive: new THREE.Color(cor).multiplyScalar(0.15) })); e.rotation.x = -PI / 2; scene.add(e); return e;
  };
  for (const [x, z, c] of [[-0.55, 1.7, '#FF6A3A'], [1.9, 1.5, '#FFB13A'], [-2.6, 1.2, '#FF4A7A'], [2.9, 0.6, '#FF6A3A'], [-3.4, -0.4, '#FFB13A'], [0.2, 2.6, '#FF4A7A']]) { const e = estrela(c); e.position.set(x, 0.02, z); e.rotation.z = hash(x * 7) * 6; }
  const mConcha = mat('#FFE3D0', { roughness: 0.5, emissive: new THREE.Color('#3A2A20') });
  for (let i = 0; i < 14; i++) {
    const x = -4 + 8 * hash(i * 1.37), z = -0.5 + 3.2 * hash(i * 2.71);
    if ((x > 0.4 && x < 1.3 && z < 1.0) || (x > -1.9 && x < -0.6 && z < 1.3) || Math.hypot(x, z) < 0.6) continue;
    const c = malha(new THREE.ConeGeometry(0.05, 0.12, 12, 1, false), mConcha, scene, [x, 0.03, z]); c.rotation.set(PI / 2, 0, hash(i) * 6);
  }
  const mOurico = mat('#4A2A7A', { roughness: 0.5, emissive: new THREE.Color('#1A0A30') });
  for (const [x, z] of [[-4.9, -1.4], [6.1, -1.2], [-6.4, -3.4], [7.0, -4.6]]) {
    const g = grupo(scene, [x, 0.12, z]);
    malha(new THREE.SphereGeometry(0.12, 12, 8), mOurico, g);
    for (let k = 0; k < 28; k++) { const d = V(hash(k * 3.1) - 0.5, hash(k * 5.3) * 0.8, hash(k * 7.7) - 0.5).normalize(); const sp = malha(new THREE.CylinderGeometry(0.003, 0.01, 0.22, 4), mOurico, g); sp.position.copy(d.clone().multiplyScalar(0.16)); sp.quaternion.setFromUnitVectors(V(0, 1, 0), d); }
  }
  // o cardume: peixinhos amarelos e azuis dando voltas atrás
  const geoPeixinho = new THREE.ConeGeometry(0.06, 0.24, 6); geoPeixinho.rotateZ(-PI / 2);
  const cardumes = [['#FFE14A', 26, 7, -7.5, 2.6], ['#4AC8FF', 22, 5, -9.5, 3.6]].map(([cor, n, raio, z, y]) => {
    const im = new THREE.InstancedMesh(geoPeixinho, mat(cor, { roughness: 0.4, emissive: new THREE.Color(cor).multiplyScalar(0.25) }), n);
    scene.add(im); return { im, n, raio, z, y };
  });
  const dummy = new THREE.Object3D();
  // partículas em suspensão
  const texPonto = radial([[0, 'rgba(255,255,255,1)'], [0.35, 'rgba(255,255,255,0.8)'], [1, 'rgba(255,255,255,0)']]);
  const mNeve = new THREE.SpriteMaterial({ map: texPonto, color: new THREE.Color('#CFEFFF'), transparent: true, opacity: 0.35, depthWrite: false });
  const neve = Array.from({ length: 70 }, (_, i) => { const s = new THREE.Sprite(mNeve); s.scale.setScalar(0.03 + 0.04 * hash(i * 3)); scene.add(s); return s; });

  // ---------- cores e rótulos ----------
  const OURO = new THREE.Color('#FFC94A'), VERM = new THREE.Color('#FF4A3A'), CIANO = new THREE.Color('#8FE3FF');
  function rotulo(linhas, cor = '#FFC94A', alto = 0.5) {
    const L = Array.isArray(linhas) ? linhas : [linhas];
    const FONTE = 'bold 104px "Inter", "Helvetica Neue", Arial, sans-serif';
    const med = document.createElement('canvas').getContext('2d'); med.font = FONTE;
    const largura = Math.max(...L.map((s) => med.measureText(s).width)) + 80;
    const tx = tela(Math.ceil(largura), 160 * L.length, (g, w, h) => {
      g.font = FONTE; g.textAlign = 'center'; g.textBaseline = 'middle';
      L.forEach((s, i) => { g.lineWidth = 16; g.strokeStyle = 'rgba(4,6,12,0.9)'; g.strokeText(s, w / 2, 80 + i * 160); g.fillStyle = cor; g.fillText(s, w / 2, 80 + i * 160); });
    });
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tx, transparent: true, depthTest: false, depthWrite: false, opacity: 0, fog: false }));
    sp.scale.set((alto * largura) / 160, alto * L.length, 1); sp.renderOrder = 20; sp.userData.base = sp.scale.clone(); sp.visible = false; scene.add(sp); return sp;
  }
  const mostrar = (sp, k, pos) => { sp.visible = k > 0.01; sp.material.opacity = clamp(k); if (pos) sp.position.copy(pos); sp.scale.copy(sp.userData.base).multiplyScalar(0.6 + 0.4 * pop(k)); };
  const rLAgua = rotulo('1 litro de água', '#FFFFFF', 0.16);
  const rLAr = rotulo('1 litro de ar', '#FFFFFF', 0.16);
  const rLLiq = rotulo('1 litro do líquido', '#FFFFFF', 0.16);
  const r40 = rotulo('40× mais oxigênio', '#FFC94A', 0.17);
  const r800 = rotulo('800× mais pesada', '#FF6A5A', 0.17);
  const r20 = rotulo('20× a água', '#FFC94A', 0.19);
  const rPeixe80 = rotulo(['peixe', '80%'], '#FFC94A', 0.15);
  const rVoce25 = rotulo(['você', '25%'], '#FFFFFF', 0.15);
  const r60 = rotulo(['60 litros', 'por minuto'], '#FFC94A', 0.14);
  const r1966 = rotulo('1966', '#FFC94A', 0.3);
  const rBebes = rotulo(['1996:', 'bebês prematuros'], '#FFFFFF', 0.15);
  const rGuelra = rotulo('guelra', '#FFC94A', 0.13);

  // ---------- o mascote ----------
  const S = 0.8; // o mascote novo é mais baixo: a escala mantém a mesma altura na tela
  const m = criarMascote(THREE, kt, { chave: false });
  m.g.scale.setScalar(S); scene.add(m.g);
  // ---------- a vida do mascote: boca na fala, piscadas e um balanço leve da cabeça ----------
  // (usa PALAVRAS, de palavras_tempo.js: o começo e o fim de cada palavra da voz final)
  const abertura = (t) => {
    for (const [a, b] of PALAVRAS) {
      if (t < a) return 0;
      if (t <= b) { const u = (t - a) / Math.max(0.06, b - a); return Math.sin(Math.PI * Math.min(1, u)) * (0.65 + 0.35 * Math.abs(Math.sin(t * 21))); }
    }
    return 0;
  };
  const piscada = (t) => {
    const per = 3.1, f = ((t + 0.7) % per) / per * per;
    const k1 = f < 0.13 ? Math.sin(Math.PI * f / 0.13) : 0;
    const g = ((t + 2.3) % 7.3); const k2 = g > 0.2 && g < 0.33 ? Math.sin(Math.PI * (g - 0.2) / 0.13) : 0; // às vezes, duas seguidas
    return Math.max(k1, k2);
  };
  const brilhoPeito = new THREE.Sprite(new THREE.SpriteMaterial({ map: texPonto, color: VERM, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
  brilhoPeito.scale.setScalar(0.9); m.peito.add(brilhoPeito);
  // bolhas que saem do nariz dele e sobem
  const mBolha = new THREE.MeshStandardMaterial({ color: '#E8FBFF', roughness: 0.05, metalness: 0.2, transparent: true, opacity: 0.6, emissive: new THREE.Color('#3A7A90') });
  const bolhas = Array.from({ length: 12 }, (_, i) => { const b = malha(new THREE.SphereGeometry(1, 12, 8), mBolha, scene); b.userData.f = hash(i * 2.2); return b; });
  // o ar que entra e sai do pulmão dele (C3.3): vai e volta pelo mesmo caminho
  const mPontoO = new THREE.SpriteMaterial({ map: texPonto, color: OURO, transparent: true, opacity: 0, depthWrite: false, fog: false });
  const mPontoGasto = new THREE.SpriteMaterial({ map: texPonto, color: CIANO, transparent: true, opacity: 0, depthWrite: false, fog: false });
  const pulmao = Array.from({ length: 10 }, (_, i) => { const s = new THREE.Sprite(i < 3 ? mPontoGasto : mPontoO); s.visible = false; s.renderOrder = 6; scene.add(s); return s; });

  // ---------- as caixas de um litro ----------
  const CA = V(1.25, 1.15, 0.3), CR = V(2.35, 1.15, 0.3), LADO = 0.72;
  const mVidroAgua = mat('#4FB8E8', { roughness: 0.1, transparent: true, opacity: 0, depthWrite: false, emissive: new THREE.Color('#0D3A55') });
  const mVidroAr = mat('#F4FBFF', { roughness: 0.1, transparent: true, opacity: 0, depthWrite: false, emissive: new THREE.Color('#2A3238') });
  const mArestas = new THREE.LineBasicMaterial({ color: '#FFFFFF', transparent: true, opacity: 0 });
  // a moldura de metal escovado e o reflexo do vidro seguem a opacidade das arestas (ver desenhar)
  const mMoldura = mat('#EAF4FA', { roughness: 0.28, metalness: 0.65, transparent: true, opacity: 0, emissive: new THREE.Color('#2A3A44') });
  const texReflexo = tela(128, 128, (g, w, h) => { g.clearRect(0, 0, w, h); const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0.18, 'rgba(255,255,255,0)'); gr.addColorStop(0.28, 'rgba(255,255,255,0.75)'); gr.addColorStop(0.34, 'rgba(255,255,255,0)'); gr.addColorStop(0.42, 'rgba(255,255,255,0.35)'); gr.addColorStop(0.46, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  const mReflexo = new THREE.MeshBasicMaterial({ map: texReflexo, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
  const mSupAgua = mat('#BFF2FF', { roughness: 0.05, metalness: 0.3, transparent: true, opacity: 0, depthWrite: false, emissive: new THREE.Color('#2A7A9A') });
  const caixa = (centro, mVidro, n, semente, comAgua = false) => {
    const g = grupo(scene, [centro.x, centro.y, centro.z]);
    malha(m.caixaRedonda(LADO, LADO, LADO, 0.03, 6), mVidro, g);
    const h = LADO / 2, e = 0.022;
    for (const [a, b] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) {
      malha(m.caixaRedonda(e, LADO + e, e, e / 2, 3), mMoldura, g, [a * h, 0, b * h]);
      malha(m.caixaRedonda(LADO + e, e, e, e / 2, 3), mMoldura, g, [0, a * h, b * h]);
      malha(m.caixaRedonda(e, e, LADO + e, e / 2, 3), mMoldura, g, [a * h, b * h, 0]);
    }
    malha(new THREE.PlaneGeometry(LADO * 0.92, LADO * 0.92), mReflexo, g, [0, 0, h + 0.004]);
    if (comAgua) { const sa = malha(new THREE.PlaneGeometry(LADO * 0.96, LADO * 0.96, 16, 16), mSupAgua, g, [0, h * 0.86, 0]); sa.rotation.x = -PI / 2; sa.userData.onda = true; }
    const pts = Array.from({ length: n }, (_, i) => { const s = new THREE.Sprite(mPontoO); s.scale.setScalar(0.075); s.userData.f = [hash(semente + i * 1.3), hash(semente + i * 2.9), hash(semente + i * 4.7)]; s.renderOrder = 6; g.add(s); return s; });
    g.visible = false; return { g, pts };
  };
  const cxAgua = caixa(CA, mVidroAgua, 1, 3, true), cxAr = caixa(CR, mVidroAr, 40, 11);
  const mVidroLiq = mat('#FFE9A8', { roughness: 0.1, transparent: true, opacity: 0, depthWrite: false, emissive: new THREE.Color('#5A4A18') });
  const cxLiq = caixa(CR, mVidroLiq, 20, 29, true);
  // a seta vermelha do peso (B2)
  const mSeta = basico('#FF4A3A', { transparent: true, opacity: 0, depthWrite: false });
  const seta = grupo(scene);
  const hasteSeta = malha(new THREE.CylinderGeometry(0.035, 0.035, 1, 10), mSeta, seta, [0, -0.5, 0]);
  const pontaSeta = malha(new THREE.ConeGeometry(0.1, 0.22, 14), mSeta, seta, [0, -1.1, 0]); pontaSeta.rotation.x = PI;
  seta.visible = false;

  // ---------- o peixe ----------
  const FP = V(-2.05, 1.38, 0.2);
  const F = grupo(scene); const FS = 0.72; F.scale.setScalar(FS);
  const texEscama = tela(256, 128, (g, w, h) => {
    g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(120,40,0,0.35)'; g.lineWidth = 1.5;
    for (let y = 0; y < h + 8; y += 8) for (let x = (y / 8) % 2 ? 4 : 0; x < w; x += 8) { g.beginPath(); g.arc(x, y, 5, 0, PI); g.stroke(); }
    g.fillStyle = 'rgba(255,255,255,0.85)'; for (const x of [70, 140, 200]) g.fillRect(x, 0, 14, h);
    g.fillStyle = 'rgba(30,20,20,0.5)'; for (const x of [68, 84, 138, 154, 198, 214]) g.fillRect(x, 0, 3, h);
  });
  const mEscama = mat('#FF8A1E', { map: texEscama, roughness: 0.4, emissive: new THREE.Color('#5A2608') });
  const mBarriga = mat('#F6D9A6', { roughness: 0.5 });
  const texNad = tela(128, 128, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, '#FFFFFF'); gr.addColorStop(1, '#FFE0C8'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(140,40,10,0.45)'; g.lineWidth = 2; for (let k = 0; k <= 16; k++) { g.beginPath(); g.moveTo(0, h / 2); g.lineTo(w, (k / 16) * h); g.stroke(); }
  });
  const mNad = mat('#FF5A2A', { map: texNad, roughness: 0.55, side: THREE.DoubleSide, transparent: true, opacity: 0.92, emissive: new THREE.Color('#4A1A06') });
  // uma nadadeira plana a partir de um contorno; as coordenadas de textura vão de 0 a 1 na caixa do contorno
  const nadadeira = (pts) => {
    const sh = new THREE.Shape(); sh.moveTo(pts[0][0], pts[0][1]);
    for (let k = 1; k < pts.length; k += 2) sh.quadraticCurveTo(pts[k][0], pts[k][1], pts[k + 1][0], pts[k + 1][1]);
    const ge = new THREE.ShapeGeometry(sh, 16); ge.computeBoundingBox(); const bb = ge.boundingBox, uv = ge.attributes.uv, p = ge.attributes.position;
    for (let k = 0; k < uv.count; k++) uv.setXY(k, (p.getX(k) - bb.min.x) / (bb.max.x - bb.min.x || 1), (p.getY(k) - bb.min.y) / (bb.max.y - bb.min.y || 1));
    return ge;
  };
  const corpo = malha(new THREE.SphereGeometry(1, 28, 18), mEscama, F); corpo.scale.set(0.66, 0.33, 0.2);
  const barriga = malha(new THREE.SphereGeometry(1, 20, 12), mBarriga, F, [0, -0.1, 0]); barriga.scale.set(0.55, 0.2, 0.18);
  const peitoral = [-1, 1].map((sg) => { const p = malha(nadadeira([[0, 0], [0.12, 0.06], [0.22, -0.02], [0.14, -0.1], [0, -0.04]]), mNad, F, [0.0, -0.12, sg * 0.19]); p.rotation.set(0, sg * 0.35, -0.5); return p; });
  const anal = malha(nadadeira([[-0.08, 0], [0.02, -0.06], [0.16, -0.14], [0.14, -0.04], [0.12, 0]]), mNad, F, [0.3, -0.26, 0]);
  // a cauda: bifurcada, presa num pivô no fim do corpo (rotation.y abana)
  const rabo = malha(nadadeira([[0, 0.05], [0.2, 0.12], [0.44, 0.34], [0.3, 0.02], [0.44, -0.34], [0.2, -0.12], [0, -0.05]]), mNad, F, [0.6, 0, 0]);
  const dorsal = malha(nadadeira([[-0.2, 0], [-0.06, 0.26], [0.14, 0.2], [0.24, 0.06], [0.24, 0]]), mNad, F, [0.02, 0.28, 0]);
  for (const z of [-0.155, 0.155]) {
    malha(new THREE.SphereGeometry(0.06, 12, 8), basico('#FFFFFF'), F, [-0.47, 0.08, z]);
    malha(new THREE.SphereGeometry(0.035, 16, 12), new THREE.MeshPhysicalMaterial({ color: '#0B0C10', roughness: 0.2, clearcoat: 1 }), F, [-0.49, 0.08, z * 1.12]);
    malha(new THREE.SphereGeometry(0.012, 8, 6), basico('#FFFFFF'), F, [-0.51, 0.1, z * 1.2]);
  }
  const boca = malha(new THREE.TorusGeometry(0.06, 0.018, 8, 16), mat('#7A2A14', { roughness: 0.6 }), F, [-0.66, -0.03, 0]); boca.rotation.y = PI / 2;
  // a tampa da guelra (opérculo), dos dois lados; fica transparente para mostrar as lâminas
  const mOperc = mat('#F0A050', { roughness: 0.5, transparent: true, opacity: 1, side: THREE.DoubleSide, emissive: new THREE.Color('#3A1A06') });
  const operc = [-1, 1].map((s) => { const o = malha(new THREE.CircleGeometry(0.17, 20, -PI / 2, PI), mOperc, F, [-0.33, -0.01, s * 0.185]); o.rotation.y = s < 0 ? PI : 0; o.scale.x = 0.7; return o; });
  const mBordaGuelra = basico('#FFC94A', { transparent: true, opacity: 0 });
  const bordaGuelra = malha(new THREE.TorusGeometry(0.17, 0.012, 6, 24, PI), mBordaGuelra, F, [-0.33, -0.01, 0.19]); bordaGuelra.rotation.z = -PI / 2; bordaGuelra.scale.x = 0.7;
  // as lâminas: placas finas douradas atrás da tampa
  const mLamina = basico('#FFC94A', { transparent: true, opacity: 0, depthWrite: false });
  const laminas = Array.from({ length: 7 }, (_, i) => { const l = malha(new THREE.BoxGeometry(0.012, 0.22 - 0.02 * Math.abs(i - 3), 0.07), mLamina, F, [-0.39 + i * 0.022, -0.01, 0.15]); l.renderOrder = 7; return l; });
  F.visible = false;
  // a água que passa pela guelra: entra dourada (com oxigênio) e sai azul (sem)
  const fluxo = Array.from({ length: 22 }, (_, i) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: texPonto, color: OURO.clone(), transparent: true, opacity: 0, depthWrite: false, fog: false })); s.renderOrder = 8; s.userData.f = i / 22; s.visible = false; scene.add(s); return s; });
  const CAMINHO = [V(-1.25, 0, 0), V(-0.66, -0.02, 0), V(-0.36, -0.02, 0.1), V(-0.2, -0.06, 0.38), V(0.25, -0.1, 0.85)];
  const noCaminho = (u) => { const n = CAMINHO.length - 1, k = Math.min(n - 1, Math.floor(u * n)), w = u * n - k; return CAMINHO[k].clone().lerp(CAMINHO[k + 1], w); };
  const posPeixe = (t) => {
    const fora = V(-9, 2.2, -3), embora = V(-7, 3, -6);
    if (t < tt.c1 - 1.3) return fora;
    if (t < tt.d1 + 0.5) return fora.clone().lerp(FP, ease(t, tt.c1 - 1.3, tt.c1 - 0.05)).add(V(0, 0.04 * Math.sin(t * 2.2), 0));
    return FP.clone().lerp(embora, ease(t, tt.d1 + 0.5, tt.d1 + 2.2));
  };
  // as barras: quanto do oxigênio cada um tira
  const BP = V(-1.2, 0, 0.95), BV = V(-0.78, 0, 0.95), ALT = 1.3;
  const mBarra = basico('#FFC94A', { transparent: true, opacity: 0 });
  const mBarraV = basico('#FFFFFF', { transparent: true, opacity: 0 });
  const mMolde = new THREE.LineBasicMaterial({ color: '#FFFFFF', transparent: true, opacity: 0 });
  const barra = (pos, mm) => { const g = grupo(scene, [pos.x, 0, pos.z]); const b = malha(new THREE.BoxGeometry(0.22, 1, 0.22), mm, g); const molde = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(0.24, ALT, 0.24)), mMolde); molde.position.y = ALT / 2; g.add(molde); g.visible = false; return { g, b }; };
  const barP = barra(BP, mBarra), barV = barra(BV, mBarraV);

  // ---------- os sessenta cubos de um litro (10 cm, tamanho real) ----------
  const mCubo = new THREE.MeshPhysicalMaterial({ color: '#6FCBF0', roughness: 0.06, clearcoat: 1, clearcoatRoughness: 0.05, transparent: true, opacity: 0.82, emissive: new THREE.Color('#0E3A50') });
  const mCuboAresta = new THREE.LineBasicMaterial({ color: '#E8FBFF', transparent: true, opacity: 0.35 });

  const C0 = V(0.62, 0, 0.42), L = 0.1;
  const cubos = Array.from({ length: 60 }, (_, i) => {
    const ix = i % 5, iz = Math.floor(i / 5) % 3, iy = Math.floor(i / 15);
    const g = grupo(scene, [C0.x + ix * L + L / 2, iy * L + L / 2, C0.z + iz * L + L / 2]);
    malha(m.caixaRedonda(L * 0.94, L * 0.94, L * 0.94, 0.014, 4), mCubo, g);
    g.add(new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(L * 0.96, L * 0.96, L * 0.96)), mCuboAresta));
    g.visible = false; return g;
  });
  const CC = V(C0.x + 0.25, 0.2, C0.z + 0.15);
  // o relógio de um minuto sobre os cubos
  const mRelogio = basico('#FFC94A', { transparent: true, opacity: 0, side: THREE.DoubleSide });
  const relogio = malha(new THREE.RingGeometry(0.1, 0.13, 40, 1, PI / 2, 0.001), mRelogio, scene);

  // ---------- o béquer de 1966 e o camundongo ----------
  const BQ = V(-1.45, 0, 0.55);
  const Bq = grupo(scene, [BQ.x, 0, BQ.z]);
  const mVidroBq = mat('#E8F6FF', { roughness: 0.05, transparent: true, opacity: 0.25, depthWrite: false, side: THREE.DoubleSide, emissive: new THREE.Color('#3A4A55') });
  malha(new THREE.CylinderGeometry(0.33, 0.33, 0.78, 32, 1, true), mVidroBq, Bq, [0, 0.39, 0]);
  const texMarcas = tela(256, 256, (g, w, h) => { g.clearRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,0.75)'; g.font = 'bold 18px Arial'; for (let k = 1; k <= 6; k++) { const y = h - k * 34; g.fillRect(100, y, k % 2 ? 26 : 44, 3); if (!(k % 2)) g.fillText(`${k * 100}`, 150, y + 7); } });
  const marcas = malha(new THREE.CylinderGeometry(0.335, 0.335, 0.78, 32, 1, true, -1.45, 0.75), new THREE.MeshBasicMaterial({ map: texMarcas, transparent: true, depthWrite: false, side: THREE.FrontSide }), Bq, [0, 0.39, 0]);
  malha(new THREE.TorusGeometry(0.335, 0.012, 6, 40), mVidroBq, Bq, [0, 0.78, 0]).rotation.x = PI / 2;
  malha(new THREE.CylinderGeometry(0.33, 0.33, 0.02, 32), mVidroBq, Bq, [0, 0.01, 0]);
  const mLiq = mat('#FFD56A', { roughness: 0.1, transparent: true, opacity: 0.3, depthWrite: false, emissive: new THREE.Color('#3A2E10') });
  malha(new THREE.CylinderGeometry(0.31, 0.31, 0.64, 32), mLiq, Bq, [0, 0.33, 0]);
  const liqO2 = Array.from({ length: 26 }, (_, i) => { const s = new THREE.Sprite(mPontoO); s.scale.setScalar(0.04); s.userData.f = [hash(i * 3.3), hash(i * 5.5), hash(i * 7.7)]; s.renderOrder = 6; Bq.add(s); return s; });
  const Mo = grupo(Bq, [0, 0.33, 0]);
  const texPelo = tela(256, 128, (g, w, h) => {
    g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, w, h);
    for (let k = 0; k < 2600; k++) { const x = Math.random() * w, y = Math.random() * h, a = 0.25 * (Math.random() - 0.5); g.strokeStyle = `rgba(${Math.random() < 0.5 ? '90,80,70' : '255,255,255'},${(0.1 + 0.25 * Math.random()).toFixed(2)})`; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 6 * Math.cos(a), y + 6 * Math.sin(a)); g.stroke(); }
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, 'rgba(70,60,55,0.25)'); gr.addColorStop(0.6, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(255,255,255,0.45)'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  });
  const mPelo = new THREE.MeshPhysicalMaterial({ color: '#C9C2BA', map: texPelo, roughness: 0.85, sheen: 0.8, sheenRoughness: 0.5, sheenColor: new THREE.Color('#FFFFFF') });
  const mRosa = mat('#F0A6AE', { roughness: 0.55, emissive: new THREE.Color('#3A1418') });
  const corpoMo = malha(new THREE.SphereGeometry(1, 28, 20), mPelo, Mo); corpoMo.scale.set(0.12, 0.08, 0.075);
  const cabMo = malha(new THREE.SphereGeometry(1, 24, 16), mPelo, Mo, [-0.13, 0.025, 0]); cabMo.scale.set(0.075, 0.05, 0.05);
  malha(new THREE.SphereGeometry(0.014, 12, 8), mRosa, Mo, [-0.205, 0.015, 0]);
  for (const z of [-0.035, 0.035]) {
    const or = grupo(Mo, [-0.11, 0.07, z]); or.rotation.set(z > 0 ? -0.4 : 0.4, 0, 0.3);
    malha(new THREE.SphereGeometry(0.032, 16, 10), mPelo, or).scale.z = 0.28;
    malha(new THREE.SphereGeometry(0.024, 14, 8), mRosa, or, [-0.004, 0, 0]).scale.z = 0.3;
    malha(new THREE.SphereGeometry(0.011, 12, 8), new THREE.MeshPhysicalMaterial({ color: '#0B0C10', roughness: 0.15, clearcoat: 1 }), Mo, [-0.165, 0.04, z * 0.85]);
    malha(new THREE.SphereGeometry(0.003, 6, 4), basico('#FFFFFF'), Mo, [-0.172, 0.045, z * 0.92]);
    for (let k = 0; k < 3; k++) { const b = malha(new THREE.CylinderGeometry(0.0012, 0.0012, 0.08, 4), basico('#F4F4F4'), Mo, [-0.19, 0.012 + 0.006 * (k - 1), z * 1.5]); b.rotation.set(PI / 2 + (z > 0 ? 1 : -1) * 0.25, 0, 0.12 * (k - 1)); }
  }
  for (const [x, z] of [[-0.07, -0.05], [-0.07, 0.05], [0.07, -0.055], [0.07, 0.055]]) malha(new THREE.SphereGeometry(0.018, 10, 8), mRosa, Mo, [x, -0.07, z]).scale.set(1.4, 0.5, 1);
  // o rabo: um tubo que afina até a ponta
  const curvaRabo = new THREE.CatmullRomCurve3([V(0.11, -0.02, 0), V(0.2, -0.05, 0.03), V(0.27, -0.02, 0.07), V(0.31, 0.05, 0.05), V(0.3, 0.1, 0.0)]);
  const geoRabo = new THREE.TubeGeometry(curvaRabo, 40, 0.009, 8, false);
  { const p = geoRabo.attributes.position, c = V(0, 0, 0); for (let k = 0; k < p.count; k++) { const u = Math.floor(k / 9) / 40; curvaRabo.getPointAt(Math.min(1, u), c); p.setXYZ(k, c.x + (p.getX(k) - c.x) * (1 - 0.75 * u), c.y + (p.getY(k) - c.y) * (1 - 0.75 * u), c.z + (p.getZ(k) - c.z) * (1 - 0.75 * u)); } geoRabo.computeVertexNormals(); }
  const raboMo = malha(geoRabo, mRosa, Mo);
  Bq.visible = false;

  // ---------- a pose do mascote ----------
  const zero = () => {
    for (const p of [m.pernaE, m.pernaD, m.bracoE, m.bracoD, m.gCabeca]) p.rotation.set(0, 0, 0);
    m.g.rotation.set(0, 0, 0); m.boca.scale.set(1, 1, 1); m.boca.rotation.z = PI;
  };
  const nadar = (amp, freq, t) => { const a = 0.35 + amp * Math.sin(t * freq * 2 * PI); m.bracoD.rotation.z = a; m.bracoE.rotation.z = -a; };
  const olhar = (y, x = 0) => { m.gCabeca.rotation.y = y; m.gCabeca.rotation.x = x; };

  return {
    desenhar(t) {
      // ---------- a água: escurece um pouco no líquido de 1966 ----------
      const kEsc = janela(t, tt.d2 + 0.2, tt.e2 - 0.2, 0.6, 0.5);
      scene.fog.color.copy(AZUL).lerp(AZUL_ESC, 0.5 * kEsc); scene.background.copy(scene.fog.color);
      hemi.intensity = lerp(1.0, 0.8, kEsc); sol.intensity = lerp(1.5, 1.2, kEsc);
      foco.intensity = 0.6 * janela(t, tt.d2 + 0.6, tt.e2 - 0.2, 0.5, 0.5);
      texCaus.offset.set(0.02 * t, 0.013 * t); mCaus.opacity = 0.3 * (1 - 0.4 * kEsc);
      texSup.offset.set(0.01 * t, -0.006 * t);
      raios.forEach((r) => { r.scale.x = 1 + 0.15 * Math.sin(t * 0.7 + r.userData.f); });
      mRaio.opacity = 0.24 * (1 - 0.5 * kEsc);
      algas.forEach((a) => {
        const p = a.geometry.attributes.position, b = a.userData.base;
        for (let i = 0; i < p.count; i++) { const y = b[i * 3 + 1]; p.array[i * 3] = b[i * 3] + 0.12 * y * Math.sin(t * 1.1 + a.userData.f + y * 0.9); }
        p.needsUpdate = true;
      });

      anemonas.forEach((tent, j) => tent.forEach((tg) => { tg.rotation.z = 0.35 * Math.sin(t * 1.3 + tg.userData.a + j); tg.rotation.x = 0.25 * Math.cos(t * 1.1 + tg.userData.a); }));
      leques.forEach((f) => { f.rotation.z = 0.06 * Math.sin(t * 0.9 + f.userData.leque * 6); });
      cardumes.forEach((c, j) => {
        for (let k = 0; k < c.n; k++) {
          const a = t * (0.18 + 0.04 * j) * (j ? -1 : 1) + (k / c.n) * 2 * PI * 0.35 + hash(k * 3 + j) * 0.4;
          const r = c.raio + 0.8 * (hash(k * 7 + j) - 0.5);
          dummy.position.set(r * Math.cos(a), c.y + 0.6 * (hash(k * 11 + j) - 0.5) + 0.1 * Math.sin(t * 2 + k), c.z + 0.6 * r * Math.sin(a));
          dummy.rotation.set(0, -a + (j ? 0 : PI) + PI / 2, 0.15 * Math.sin(t * 8 + k));
          dummy.updateMatrix(); c.im.setMatrixAt(k, dummy.matrix);
        }
        c.im.instanceMatrix.needsUpdate = true;
      });
      neve.forEach((s, i) => { const f = hash(i * 1.7); s.position.set(-5 + 10 * hash(i * 2.3) + 0.2 * Math.sin(t * 0.3 + i), (0.2 + 5.5 * f + t * 0.05) % 5.8, -4 + 7 * hash(i * 4.1)); });

      // ---------- o mascote ----------
      zero();
      // expressões do mascote, ligadas às falas
      const exJ = (a, b) => t >= tt[a] - 0.15 && t < tt[b] - 0.15;
      let ex = 'feliz';
      if (exJ('pouco', 'quarenta')) ex = 'surpreso';
      else if (exJ('b2', 'peito')) ex = 'chocado';
      else if (exJ('peito', 'c1')) ex = 'triste';
      else if (exJ('pulmao', 'd1')) ex = 'triste';
      else if (exJ('sessenta', 'd2')) ex = 'chocado';
      else if (exJ('d2', 'e1') || exJ('camundongo', 'e2')) ex = 'surpreso';
      else if (t >= tt.q1 - 0.15) ex = 'rindo';
      m.expressao(ex);
      m.falar(t < tt.a2 ? 0 : abertura(t)); m.piscar(piscada(t));
      const M = V(0, 0.04 * Math.sin(t * 1.3), 0);
      const kSegura = 1 - ease(t, tt.a2, tt.a2 + 0.5);
      // A1: tapa o nariz e prende o ar; depois nada no lugar
      m.bracoD.rotation.x = -2.25 * kSegura; m.bracoD.rotation.z = -0.8 * kSegura;
      if (kSegura < 0.99) nadar(0.12 * (1 - kSegura), 0.45, t);
      m.boca.scale.set(lerp(1, 0.5, kSegura), lerp(1, 0.5, kSegura), 1);
      if (t > tt.b1 - 0.3 && t < tt.peito - 0.2) olhar(0.55 * ease(t, tt.b1 - 0.3, tt.b1 + 0.3), -0.1);
      if (t > tt.peito - 0.2 && t < tt.c1 - 0.2) { olhar(0, 0.25 * ease(t, tt.peito - 0.2, tt.peito + 0.3)); }
      if (t > tt.c1 - 0.6 && t < tt.d1 - 0.1) olhar(-0.6 * ease(t, tt.c1 - 0.6, tt.c1), -0.05);
      if (t > tt.pulmao - 0.2 && t < tt.d1 - 0.1) olhar(-0.6 * (1 - ease(t, tt.pulmao - 0.2, tt.pulmao + 0.2)) - 0.25 * ease(t, tt.pulmao - 0.2, tt.pulmao + 0.2), 0.05);
      if (t > tt.d1 - 0.1 && t < tt.d2) olhar(0.45 * ease(t, tt.passar - 0.4, tt.passar), 0.35 * ease(t, tt.passar - 0.4, tt.passar));
      if (t > tt.e1 - 0.5 && t < tt.e2 - 0.2) olhar(-0.65 * ease(t, tt.e1 - 0.5, tt.e1), 0.25);
      if (t > tt.e2 - 0.2 && t < tt.q1 - 0.2) olhar(0.55 * ease(t, tt.e2 - 0.2, tt.e2 + 0.3), -0.05);
      // B2: o peito cansa: sobe e desce com força
      const kCansa = janela(t, tt.peito - 0.1, tt.c1 - 0.2, 0.25, 0.35);
      const resp = Math.sin(t * 2.6 * 2 * PI) * kCansa;
      m.g.scale.set(S * (1 + 0.035 * resp), S, S * (1 + 0.06 * resp));
      brilhoPeito.material.opacity = 0.85 * kCansa * (0.7 + 0.3 * Math.sin(t * 9)); brilhoPeito.visible = kCansa > 0.01;
      if (kCansa > 0.01) { const a = 0.35 + 0.5 * kCansa + 0.25 * resp; m.bracoD.rotation.z = a; m.bracoE.rotation.z = -a; }
      // Q1: olha para a câmera, acena e sobe nadando
      if (t > tt.q1 - 0.2) {
        const kAc = janela(t, tt.q1, tt.comenta - 0.1, 0.2, 0.3);
        m.bracoD.rotation.z = lerp(m.bracoD.rotation.z, 2.5 + 0.3 * Math.sin(t * 9), kAc);
        const kSobe = ease(t, tt.comenta - 0.2, tt.fim + 1.5);
        M.y += 1.4 * kSobe; m.g.rotation.x = -0.5 * kSobe;
        if (kSobe > 0) { const a = 0.4 + 1.1 * kSobe * (0.5 + 0.5 * Math.sin(t * 1.4 * 2 * PI)); m.bracoD.rotation.z = lerp(m.bracoD.rotation.z, a, kSobe); m.bracoE.rotation.z = -a * kSobe + m.bracoE.rotation.z * (1 - kSobe); m.pernaE.rotation.x = 0.35 * Math.sin(t * 7) * kSobe; m.pernaD.rotation.x = -m.pernaE.rotation.x; }
      }
      m.gCabeca.rotation.z += 0.05 * Math.sin(t * 1.7); m.gCabeca.rotation.x += 0.05 * abertura(t);
      m.g.position.copy(M);
      const C = M.clone().add(V(0, 0.8, 0));
      const NARIZ = M.clone().add(V(0, 1.33, 0.34));

      // bolhas: um fio fino sempre; um punhado no "oxigênio" (A2.2)
      const kMuitas = janela(t, tt.oxig - 0.1, tt.pouco + 0.2, 0.2, 0.5);
      bolhas.forEach((b, i) => {
        const f = b.userData.f, u = ((t * 0.35 + f) % 1);
        const lote = i < 4 || kMuitas > 0.01;
        b.visible = lote && t < tt.q1 + 3;
        b.position.copy(NARIZ).add(V(0.08 * Math.sin(u * 9 + i), u * 4.5, 0.05 * Math.cos(u * 7 + i)));
        if (i >= 4) b.position.add(V(0.3 * Math.sin(i * 2), 0, 0.2));
        b.scale.setScalar((0.025 + 0.03 * f) * (1 + u) * (i >= 4 ? kMuitas : 1));
      });

      // ---------- as caixas (B1, B2, E2) ----------
      const kCx = janela(t, tt.b1 - 0.35, tt.c1 - 0.4, 0.35, 0.45) + janela(t, tt.e2 - 0.35, tt.q1 + 0.2, 0.35, 0.45);
      const kCxAr = janela(t, tt.b1 - 0.35, tt.c1 - 0.4, 0.35, 0.45);
      const kCxLiq = janela(t, tt.e2 - 0.35, tt.q1 + 0.2, 0.35, 0.45);
      const afunda = ease(t, tt.pesada - 0.1, tt.pesada + 0.6) * (t < tt.e2 - 0.5 ? 1 : 0);
      const pAgua = CA.clone(); pAgua.y = lerp(CA.y, LADO / 2 + 0.01, afunda);
      cxAgua.g.position.copy(pAgua);
      for (const [c, k] of [[cxAgua, kCx], [cxAr, kCxAr], [cxLiq, kCxLiq]]) {
        c.g.visible = k > 0.01; c.g.scale.setScalar(Math.max(0.001, pop(k)));
        c.pts.forEach((s, i) => { const f = s.userData.f; s.position.set((f[0] - 0.5) * LADO * 0.85 + 0.02 * Math.sin(t * 3 + i), (f[1] - 0.5) * LADO * 0.85 + 0.02 * Math.cos(t * 2.6 + i), (f[2] - 0.5) * LADO * 0.85); });
      }
      if (cxAgua.pts[0]) cxAgua.pts[0].scale.setScalar(0.11 * (1 + 0.25 * Math.sin(t * 6)));
      // a superfície da água dentro das caixas ondula de leve
      for (const c of [cxAgua, cxLiq]) for (const o of c.g.children) if (o.userData.onda && c.g.visible) {
        const p = o.geometry.attributes.position;
        for (let i = 0; i < p.count; i++) p.setZ(i, 0.008 * Math.sin(p.getX(i) * 14 + t * 3) * Math.cos(p.getY(i) * 11 - t * 2.2));
        p.needsUpdate = true; o.geometry.computeVertexNormals();
      }
      mVidroAgua.opacity = 0.3 * Math.min(1, kCx); mVidroAr.opacity = 0.08 * kCxAr; mVidroLiq.opacity = 0.3 * kCxLiq;
      mArestas.opacity = 0.85 * Math.min(1, kCx);
      mMoldura.opacity = Math.min(1, Math.max(kCx, kCxAr, kCxLiq)); mMoldura.depthWrite = mMoldura.opacity > 0.95;
      mReflexo.opacity = 0.55 * Math.min(1, Math.max(kCx, kCxAr, kCxLiq)); mSupAgua.opacity = 0.55 * Math.min(1, Math.max(kCx, kCxLiq));
      mPontoO.opacity = Math.min(1, kCx + janela(t, tt.pulmao - 0.2, tt.d1 - 0.1, 0.2, 0.3) + janela(t, tt.e1 - 0.3, tt.e2 + 0.3, 0.3, 0.3));
      mostrar(rLAgua, Math.min(1, kCx), pAgua.clone().add(V(0, LADO / 2 + 0.13, 0)));
      mostrar(rLAr, kCxAr, CR.clone().add(V(0, LADO / 2 + 0.13, 0)));
      mostrar(rLLiq, kCxLiq, CR.clone().add(V(0, LADO / 2 + 0.13, 0)));
      mostrar(r40, janela(t, tt.quarenta + 0.4, tt.b2 + 0.1, 0.25, 0.3), CR.clone().add(V(0, LADO / 2 + 0.33, 0)));
      mostrar(r20, janela(t, tt.vinte - 0.05, tt.bebes - 0.1, 0.25, 0.3), CR.clone().add(V(0, LADO / 2 + 0.33, 0)));
      mostrar(rBebes, janela(t, tt.bebes - 0.1, tt.q1 + 0.2, 0.25, 0.35), CR.clone().add(V(0, LADO / 2 + 0.42, 0)));
      // a seta do peso
      const kSeta = janela(t, tt.b2 + 0.2, tt.peito + 0.3, 0.25, 0.35);
      seta.visible = kSeta > 0.01; mSeta.opacity = kSeta;
      const Ls = 0.75 * ease(t, tt.b2 + 0.2, tt.pesada);
      seta.position.set(pAgua.x + LADO / 2 + 0.16, pAgua.y + 0.35, pAgua.z + 0.1);
      hasteSeta.scale.set(1, Math.max(0.01, Ls), 1); hasteSeta.position.y = -Ls / 2; pontaSeta.position.y = -Ls - 0.1;
      mostrar(r800, kSeta, pAgua.clone().add(V(0.1, LADO / 2 + 0.33, 0)));

      // ---------- o peixe e a guelra (C) ----------
      const Fp = posPeixe(t);
      F.visible = t > tt.c1 - 1.3 && t < tt.d1 + 2.3;
      F.position.copy(Fp);
      const nadando = t < tt.c1 - 0.05 || t > tt.d1 + 0.5;
      F.rotation.set(0, t > tt.d1 + 0.5 ? -0.6 : (t < tt.c1 - 0.05 ? -0.3 : 0), 0.04 * Math.sin(t * 2));
      rabo.rotation.y = (nadando ? 0.5 : 0.2) * Math.sin(t * (nadando ? 9 : 4));
      const kGuelra = janela(t, tt.guelras - 0.3, tt.c3 + 0.2, 0.25, 0.35);
      mBordaGuelra.opacity = kGuelra; bordaGuelra.visible = kGuelra > 0.01;
      mostrar(rGuelra, janela(t, tt.guelras - 0.1, tt.c2 + 0.1, 0.25, 0.3), Fp.clone().add(V(-0.24, 0.32, 0.2)));
      const kLam = janela(t, tt.laminas - 0.1, tt.c3 - 0.1, 0.3, 0.35);
      mOperc.opacity = 1 - 0.8 * kLam; mOperc.depthWrite = kLam < 0.1;
      mLamina.opacity = kLam * (0.85 + 0.15 * Math.sin(t * 8));
      laminas.forEach((l) => { l.visible = kLam > 0.01; });
      const kFluxo = janela(t, tt.c2 - 0.1, tt.c3 + 0.3, 0.25, 0.4);
      const abre = Math.max(0, Math.sin(t * 1.6 * 2 * PI));
      boca.scale.set(1, 1, 1); boca.scale.y = 1 + 0.6 * abre * kFluxo;
      fluxo.forEach((s, i) => {
        const u = (s.userData.f + t * 0.32) % 1;
        s.visible = kFluxo > 0.01; s.position.copy(Fp).add(noCaminho(u).multiplyScalar(FS));
        const gasto = ease(u, 0.44, 0.62);
        s.material.color.copy(OURO).lerp(CIANO, 0.85 * gasto);
        s.material.opacity = kFluxo * clamp(u * 8) * clamp((1 - u) * 6);
        s.scale.setScalar(0.05 - 0.012 * gasto);
      });
      // as barras: 80% contra 25%
      const kBar = janela(t, tt.c3 - 0.2, tt.d1 - 0.1, 0.3, 0.35);
      for (const [b, frac, mm, t0] of [[barP, 0.8, mBarra, tt.oitenta - 0.2], [barV, 0.25, mBarraV, tt.quarto - 0.3]]) {
        const h = Math.max(0.001, ALT * frac * ease(t, t0, t0 + 0.6));
        b.g.visible = kBar > 0.01; b.b.scale.y = h; b.b.position.y = h / 2; mm.opacity = kBar;
      }
      mMolde.opacity = 0.6 * kBar;
      mostrar(rPeixe80, kBar * ease(t, tt.oitenta - 0.2, tt.oitenta + 0.3), V(BP.x, ALT + 0.27, BP.z));
      mostrar(rVoce25, kBar * ease(t, tt.quarto - 0.3, tt.quarto + 0.2), V(BV.x, ALT * 0.25 + 0.27, BV.z));
      // o pulmão dele: o ar vai e volta pelo mesmo caminho
      const kPul = janela(t, tt.pulmao - 0.15, tt.d1 - 0.1, 0.25, 0.3);
      const vai = 0.5 - 0.5 * Math.cos(t * 1.2 * 2 * PI);
      pulmao.forEach((s, i) => {
        s.visible = kPul > 0.01;
        const u = clamp(vai * (0.6 + 0.4 * hash(i * 3.1)));
        s.position.copy(NARIZ.clone().add(V(0, -0.05, 0.12)).lerp(M.clone().add(V(0.12 * (hash(i) - 0.5) * 2, 0.86, 0.24)), u));
        s.scale.setScalar(0.05);
      });
      mPontoGasto.opacity = kPul;

      // ---------- os sessenta cubos (D1) ----------
      const kCub = janela(t, tt.passar - 0.2, tt.d2 + 0.5, 0.1, 0.5);
      cubos.forEach((c, i) => {
        const t0 = lerp(tt.passar, tt.minuto, i / 59), k = ease(t, t0, t0 + 0.18) * (kCub > 0.01 ? 1 : 0);
        c.visible = k > 0.01 && kCub > 0.01; c.scale.setScalar(Math.max(0.001, pop(k) * Math.min(1, kCub * 1.2)));
      });
      mostrar(r60, janela(t, tt.sessenta - 0.05, tt.d2 + 0.3, 0.25, 0.35), V(CC.x, 0.75, CC.z));
      const kRel = janela(t, tt.minuto - 0.1, tt.d2 + 0.3, 0.2, 0.3);
      relogio.visible = kRel > 0.01; mRelogio.opacity = kRel;
      relogio.geometry.dispose(); relogio.geometry = new THREE.RingGeometry(0.07, 0.1, 40, 1, PI / 2, -Math.max(0.001, 2 * PI * ease(t, tt.minuto - 0.1, tt.minuto + 0.8)));
      relogio.position.set(CC.x, 0.53, CC.z + 0.05); relogio.quaternion.copy(camera.quaternion);

      // ---------- o béquer e o camundongo (E1) ----------
      const kBq = janela(t, tt.d2 + 1.2, tt.q1 + 0.3, 0.4, 0.5);
      Bq.visible = kBq > 0.01; Bq.scale.setScalar(Math.max(0.001, pop(kBq)));
      const kMo = ease(t, tt.camundongo - 0.6, tt.camundongo + 0.2);
      Mo.visible = kMo > 0.01; Mo.position.y = lerp(0.85, 0.33, kMo); Mo.rotation.y = 0.5 + 0.2 * Math.sin(t * 0.8);
      const respMo = t > tt.respirou - 0.3 ? 0.08 * Math.sin(t * 3.4 * 2 * PI) : 0.02 * Math.sin(t * 2 * 2 * PI);
      corpoMo.scale.set(0.12, 0.08 * (1 + respMo), 0.075 * (1 + respMo));
      liqO2.forEach((s, i) => { const f = s.userData.f, a = f[0] * 2 * PI, r = 0.25 * Math.sqrt(f[1]); const u = t > tt.respirou - 0.3 ? 0.35 * (0.5 + 0.5 * Math.sin(t * 3.4 * 2 * PI + i)) : 0; s.position.set(Math.cos(a) * r * (1 - u), 0.06 + 0.54 * f[2], Math.sin(a) * r * (1 - u)); });
      mostrar(r1966, janela(t, tt.e1 - 0.1, tt.camundongo + 0.1, 0.25, 0.35), V(BQ.x, 1.08, BQ.z));

      // ---------- registros para a conferência ----------
      registrar('mascote', C, 0.95, true);
      registrar('peito', M.clone().add(V(0, 0.86, 0.23)), 0.28, true);
      if (t < tt.b1) registrar('mar', V(0, 3.5, -2), 3, true);
      if (bolhas[0].visible) registrar('bolhas', NARIZ.clone().add(V(0, 0.6, 0)), 0.3, true);
      if (cxAgua.g.visible && kCx > 0.3) registrar('caixaagua', pAgua, 0.45, true);
      if (kCxAr > 0.3) registrar('caixaar', CR, 0.45, true);
      if (kCxLiq > 0.3) registrar('caixaliquido', CR, 0.45, true);
      if (kSeta > 0.3) registrar('peso', pAgua, 0.5, true);
      if (F.visible) registrar('peixe', Fp, 0.5, true);
      if (kGuelra > 0.3) registrar('guelras', Fp.clone().add(V(-0.24, 0, 0.14)), 0.15, true);
      if (kFluxo > 0.3) registrar('fluxo', Fp.clone().add(V(-0.22, 0, 0.22)), 0.45, true);
      if (kLam > 0.3) registrar('laminas', Fp.clone().add(V(-0.24, 0, 0.11)), 0.11, true);
      if (kBar > 0.3) registrar('barras', V((BP.x + BV.x) / 2, 0.65, BP.z), 0.7, true);
      if (kCub > 0.3) registrar('cubos', CC, 0.35, true);
      if (kBq > 0.3) registrar('bequer', V(BQ.x, 0.4, BQ.z), 0.45, true);
      if (kMo > 0.3 && kBq > 0.3) registrar('camundongo', V(BQ.x, 0.33, BQ.z), 0.15, true);
      if (kCxLiq > 0.3 && t > tt.bebes - 0.2) registrar('bebes', CR.clone().add(V(0, LADO / 2 + 0.42, 0)), 0.3, true);
    },
  };
}
