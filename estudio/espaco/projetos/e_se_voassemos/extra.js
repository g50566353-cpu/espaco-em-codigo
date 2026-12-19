// "E se a gente voasse?": o mascote do canal num morro de falésia branca, na beira do mar. Tudo é desenhado
// aqui; o plano.json só tem a câmera, os sons e os nomes (eventos falsos) que a conferência cobra.
//
// Um palco só, em metros: o morro (o lado da Inglaterra) é o chão em y = 0 para x < 8; em x = 8 a falésia
// desce até o mar (y = -6); a outra margem (a França) começa em x = 160. O mascote fica na origem, de frente
// para +z (a câmera). A gaivota chega perto dele no B1. O avião a pedal sai do morro e cruza o mar no C2 e C3.
// No D ele sobe ao lado de uma régua dourada (1 km = 4 m, comprimido). No "Titã" o mesmo palco muda de cor:
// o céu laranja, o chão ocre e o mar vira um lago escuro.
//
// Tudo é função de t (os quadros saem em qualquer ordem). Em três trechos a câmera segue o que se mexe
// (o avião, a subida e o voo do fim): ela é refeita aqui no desenhar, e esses planos levam "borrao": false.
//
// As escalas são ilustrativas: o canal tem 36 km e aqui tem 150 m; a altitude está comprimida; o mascote
// faz o papel do piloto de 1979.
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
  const sph = (az, el, r) => { const a = (az * PI) / 180, e = (el * PI) / 180; return V(Math.sin(a) * Math.cos(e), Math.sin(e), Math.cos(a) * Math.cos(e)).multiplyScalar(r); };

  // uma forma plana a partir de pontos [x, y] (retas); as coordenadas de textura vão de 0 a 1 na caixa do contorno
  const formaPlana = (pts) => {
    const sh = new THREE.Shape(); sh.moveTo(pts[0][0], pts[0][1]);
    for (const [x, y] of pts.slice(1)) sh.lineTo(x, y);
    const ge = new THREE.ShapeGeometry(sh, 24); ge.computeBoundingBox(); const bb = ge.boundingBox, uv = ge.attributes.uv, p = ge.attributes.position;
    for (let k = 0; k < uv.count; k++) uv.setXY(k, (p.getX(k) - bb.min.x) / (bb.max.x - bb.min.x || 1), (p.getY(k) - bb.min.y) / (bb.max.y - bb.min.y || 1));
    return ge;
  };

  // ---------- os tempos, presos à fala ----------
  const tt = {};
  for (const [n, v] of Object.entries({
    a1: 'A1', voar: 'A1:voar', bracos: 'A1.3',
    a2: 'A2', incrivel: 'A2:incrivel', problema: 'A2.2', peito: 'A2.3',
    b1: 'B1', passaro: 'B1:passaro', musculo: 'B1.2', decimo: 'B1.3',
    b2: 'B2', menos: 'B2:menos', bate: 'B2.2', chao: 'B2.3',
    c1: 'C1', pernas: 'C1.2',
    c2: 'C2', ciclista: 'C2.2', ingl: 'C2.3', pedal: 'C2.4',
    c3: 'C3', trinta: 'C3.2', pesava: 'C3.3', quilos: 'C3.4',
    d1: 'D1', cada: 'D1.2', esfria: 'D1.3', seis: 'D1.4',
    d2: 'D2', cinq: 'D2.2', fino: 'D2.3', respirar: 'D2.4',
    e1: 'E1', onde: 'E1.2', tita: 'E1.3', saturno: 'E1.4',
    e2: 'E2', denso: 'E2.2', pesa: 'E2.3', asas: 'E2.4', voa: 'E2.5',
    q1: 'Q1', qonde: 'Q1.2', comenta: 'Q1.3', fim: 'fim',
  })) tt[n] = T(v);

  // ---------- céu, névoa e luz ----------
  scene.children.filter((o) => o.isPoints).forEach((o) => { o.visible = false; });
  scene.children.filter((o) => o.isAmbientLight).forEach((o) => { o.intensity = 0.1; });
  scene.background = new THREE.Color('#9FC8EA');
  const NEVOA = new THREE.Color('#BFDDF2');
  scene.fog = new THREE.Fog(NEVOA.clone(), 70, 520);
  const domo = (topo, meio, baixo) => {
    const tx = tela(4, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, topo); gr.addColorStop(0.5, meio); gr.addColorStop(1, baixo); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
    const m = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 24), new THREE.MeshBasicMaterial({ map: tx, side: THREE.BackSide, fog: false, transparent: true, depthWrite: false }));
    m.renderOrder = -10; scene.add(m); return m;
  };
  const ceuTerra = domo('#3E83C6', '#C4E0F4', '#C4E0F4');
  const ceuAlto = domo('#050B1E', '#3E6CA8', '#7FA4CC');
  const ceuTita = domo('#6A3A12', '#D08A38', '#C9822E');
  const hemi = new THREE.HemisphereLight(0xcfe6ff, 0x4a6a3a, 0.75); scene.add(hemi);
  const sol = new THREE.DirectionalLight(0xfff2de, 1.7); sol.position.set(30, 60, 45); scene.add(sol);
  const contra = new THREE.DirectionalLight(0xbfd6ff, 0.45); contra.position.set(30, 25, -40); scene.add(contra);

  // ---------- o chão: o morro, a falésia, o mar e a outra margem ----------
  const ruido = (g, w, h, n, a, cor = '255,255,255') => { for (let i = 0; i < n; i++) { g.fillStyle = `rgba(${cor},${(Math.random() * a).toFixed(3)})`; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); } };
  const texGrama = tela(512, 512, (g, w, h) => {
    g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 18; i++) { const gr = g.createRadialGradient(Math.random() * w, Math.random() * h, 0, Math.random() * w, Math.random() * h, 120); gr.addColorStop(0, `rgba(${Math.random() < 0.5 ? '0,0,0' : '255,255,190'},0.10)`); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }
    for (let i = 0; i < 9000; i++) { const x = Math.random() * w, y = Math.random() * h, a = -PI / 2 + 0.5 * (Math.random() - 0.5), l = 3 + Math.random() * 6; g.strokeStyle = `rgba(${Math.random() < 0.55 ? '0,30,0' : '235,255,200'},${(0.08 + 0.18 * Math.random()).toFixed(2)})`; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); g.lineTo(x + l * Math.cos(a), y + l * Math.sin(a)); g.stroke(); }
  });
  texGrama.wrapS = texGrama.wrapT = THREE.RepeatWrapping; texGrama.repeat.set(160, 160);
  const mGrama = mat('#5E8F3E', { map: texGrama, roughness: 0.95 });
  const texGiz = tela(512, 128, (g, w, h) => {
    g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, w, h);
    for (let y = 8; y < h; y += 14 + Math.random() * 10) { g.fillStyle = `rgba(0,0,0,${(0.05 + Math.random() * 0.08).toFixed(3)})`; g.fillRect(0, y, w, 2); }
    for (let i = 0; i < 40; i++) { g.strokeStyle = 'rgba(0,0,0,0.12)'; g.lineWidth = 1.5; const x = Math.random() * w; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + (Math.random() - 0.5) * 20, h); g.stroke(); }
    ruido(g, w, h, 3000, 0.08, '0,0,0');
  });
  texGiz.wrapS = THREE.RepeatWrapping; texGiz.repeat.set(60, 1);
  const mGiz = mat('#E9E6DC', { map: texGiz, roughness: 0.9, side: THREE.DoubleSide, emissive: new THREE.Color('#2A2A26') });
  const texMar = tela(256, 256, (g, w, h) => { g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, w, h); for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(255,255,255,${(0.2 + Math.random() * 0.4).toFixed(2)})`; g.fillRect(Math.random() * w, Math.random() * h, 6 + Math.random() * 14, 1.5); } ruido(g, w, h, 2000, 0.15, '0,0,0'); });
  texMar.wrapS = texMar.wrapT = THREE.RepeatWrapping; texMar.repeat.set(40, 120);
  const mMar = mat('#2C6E96', { map: texMar, roughness: 0.35, metalness: 0.1 });
  const CX = 4.5;   // a beira da falésia
  const plano = (x0, x1, z0, z1, y, m) => { const me = malha(new THREE.PlaneGeometry(x1 - x0, z1 - z0), m, scene, [(x0 + x1) / 2, y, (z0 + z1) / 2]); me.rotation.x = -PI / 2; return me; };
  plano(-700, CX, -700, 700, 0, mGrama);
  plano(160, 900, -700, 700, 0, mGrama);
  plano(CX, 160, -700, 700, -6, mMar);
  const face = (x, lado) => { const me = malha(new THREE.PlaneGeometry(1400, 6), mGiz, scene, [x, -3, 0]); me.rotation.y = lado * PI / 2; return me; };
  face(CX, 1); face(160, -1);
  const texEspuma = tela(512, 64, (g, w, h) => { g.clearRect(0, 0, w, h); for (let i = 0; i < 900; i++) { const y = h * Math.pow(Math.random(), 1.8); g.fillStyle = `rgba(255,255,255,${(0.25 + 0.6 * (1 - y / h) * Math.random()).toFixed(2)})`; g.beginPath(); g.ellipse(Math.random() * w, y, 2 + Math.random() * 7, 1 + Math.random() * 2, 0, 0, 2 * PI); g.fill(); } });
  texEspuma.wrapS = THREE.RepeatWrapping; texEspuma.repeat.set(60, 1);
  const mEspuma = new THREE.MeshBasicMaterial({ map: texEspuma, transparent: true, depthWrite: false, color: new THREE.Color('#F4FBFF') });
  for (const [x, lado] of [[CX, 1], [160, -1]]) { const e = malha(new THREE.PlaneGeometry(1400, 2.2), mEspuma, scene, [x + lado * 1.1, -5.97, 0]); e.rotation.set(-PI / 2, 0, lado > 0 ? PI / 2 : -PI / 2); }
  // pedrinhas e tufos no morro, para o chão não parecer liso
  const mPedra = mat('#FFFFFF', { roughness: 0.9, vertexColors: true });
  const pedraGeo = (r, sd) => {
    const ge = new THREE.SphereGeometry(r, 20, 14), p = ge.attributes.position, v = V(0, 0, 0), cor = [];
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i); const n = v.clone().normalize();
      v.multiplyScalar(1 + 0.18 * Math.sin(n.x * 4 + sd) * Math.cos(n.z * 3.5 + sd * 2) + 0.06 * Math.sin(n.y * 10 + n.x * 7 + sd)); p.setXYZ(i, v.x, v.y, v.z);
      const k = 0.85 + 0.15 * Math.sin(n.x * 12 + n.z * 9 + sd * 4); cor.push(0.62 * k, 0.62 * k, 0.57 * k);
    }
    ge.setAttribute('color', new THREE.Float32BufferAttribute(cor, 3)); ge.computeVertexNormals(); return ge;
  };
  for (let i = 0; i < 60; i++) {
    const x = -30 + 36 * hash(i * 2.3), z = -30 + 40 * hash(i * 5.1);
    if ((Math.abs(x) < 2.5 && Math.abs(z) < 2.5) || x > CX - 0.6) continue;
    if (z > -2 && x > -14) continue;
    const p = malha(pedraGeo(0.06 + 0.14 * hash(i), i), mPedra, scene, [x, 0.02, z]); p.scale.y = 0.55; p.rotation.y = hash(i * 3) * 6;
  }
  // tufos de capim: folhinhas finas e curvas (instanciadas), mais densas longe do mascote
  const geoFolha = new THREE.ConeGeometry(0.014, 1, 3, 4); geoFolha.translate(0, 0.5, 0);
  { const p = geoFolha.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i); p.setZ(i, p.getZ(i) + 0.18 * y * y); } geoFolha.computeVertexNormals(); }
  const mCapim = mat('#6FA448', { roughness: 0.85, emissive: new THREE.Color('#14300A') });
  const NF = 5200, capim = new THREE.InstancedMesh(geoFolha, mCapim, NF), dF = new THREE.Object3D(), corF = new THREE.Color();
  let nf = 0;
  for (let i = 0; nf < NF && i < NF * 3; i++) {
    const cx = -22 + 26 * hash(i * 0.731), cz = -24 + 30 * hash(i * 1.313);
    if (cx > CX - 0.35 || Math.hypot(cx, cz) < 0.75) continue;
    for (let k = 0; k < 7 && nf < NF; k++) {
      dF.position.set(cx + 0.07 * (hash(i * 7 + k) - 0.5), 0, cz + 0.07 * (hash(i * 11 + k) - 0.5));
      dF.rotation.set(0.25 * (hash(i * 5 + k) - 0.5), hash(i * 3 + k) * 2 * PI, 0.25 * (hash(i * 13 + k) - 0.5));
      dF.scale.setScalar(0.1 + 0.16 * hash(i * 17 + k)); dF.updateMatrix(); capim.setMatrixAt(nf, dF.matrix);
      corF.setHSL(0.24 + 0.06 * hash(i + k), 0.5, 0.32 + 0.16 * hash(i * 2 + k)); capim.setColorAt(nf, corF); nf++;
    }
  }
  capim.count = nf; scene.add(capim);
  // florzinhas brancas e amarelas
  const NFL = 260, flores = new THREE.InstancedMesh(new THREE.SphereGeometry(0.03, 8, 6), mat('#FFFFFF', { roughness: 0.6, emissive: new THREE.Color('#2A2A20') }), NFL);
  for (let i = 0; i < NFL; i++) {
    let x = -20 + 23 * hash(i * 2.91), z = -22 + 27 * hash(i * 4.37); if (Math.hypot(x, z) < 1) x -= 2;
    dF.position.set(x, 0.1 + 0.05 * hash(i), z); dF.rotation.set(0, 0, 0); dF.scale.set(1, 0.5, 1); dF.updateMatrix(); flores.setMatrixAt(i, dF.matrix);
    flores.setColorAt(i, corF.set(hash(i * 9) < 0.6 ? '#FFFFFF' : '#FFD84A'));
  }
  scene.add(flores);

  // ---------- cores e rótulos ----------
  const OURO = new THREE.Color('#FFC94A'), VERM = new THREE.Color('#FF4A3A'), CIANO = new THREE.Color('#7FDBFF');
  const texPonto = radial([[0, 'rgba(255,255,255,1)'], [0.35, 'rgba(255,255,255,0.8)'], [1, 'rgba(255,255,255,0)']]);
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
  const rDecimo = rotulo(['pássaro:', '1/10 do corpo'], '#FFC94A', 0.16);
  const rMenos = rotulo(['você:', 'bem menos'], '#FFFFFF', 0.2);
  const r1979 = rotulo('1979', '#FFC94A', 2.2);
  const rIng = rotulo('Inglaterra', '#FFFFFF', 1.0);
  const rFra = rotulo('França', '#FFFFFF', 5);
  const r30 = rotulo('30 m', '#FFC94A', 2.0);
  const r32 = rotulo('32 kg', '#FFC94A', 0.8);
  const rKm = Array.from({ length: 10 }, (_, i) => rotulo(`${i + 1} km`, '#FFC94A', 0.42));
  const TEMPS = [15, 9, 2, -4, -11, -17, -24, -30, -37, -43, -50];
  const rTemp = TEMPS.map((c) => rotulo(`${c > 0 ? '+' : c < 0 ? '−' : ''}${Math.abs(c)} °C`, c > 0 ? '#FFFFFF' : '#9FE3FF', 0.34));
  const rTaxa = rotulo('−6 °C a cada km', '#FFC94A', 0.3);
  const rFino = rotulo('ar fino', '#FFFFFF', 0.3);
  const rTita = rotulo('Titã', '#FFC94A', 1.1);
  const rSat = rotulo('Saturno', '#FFFFFF', 0.55);
  const rTitaMini = rotulo('Titã', '#FFC94A', 0.4);
  const rTerra = rotulo('Terra', '#FFFFFF', 0.24);
  const r4x = rotulo('4×', '#FFC94A', 0.34);
  const rSetimo = rotulo('1/7 do peso', '#FFC94A', 0.26);

  // ---------- o mascote ----------
  const S = 0.8; // o mascote novo é mais baixo: a escala mantém a mesma altura na tela
  const m = criarMascote(THREE, kt, { chave: false });
  m.g.scale.setScalar(S); scene.add(m.g);
  // uma luz suave que acompanha o rosto do mascote, para ele não ficar escuro contra o céu
  const luzRosto = new THREE.PointLight(0xFFF1E0, 2.2, 5, 2); scene.add(luzRosto);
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
  const corBase = { pele: m.mats.pele.color.clone(), camisa: m.mats.camisa.color.clone(), calca: m.mats.calca.color.clone(), cabelo: m.mats.cabelo.color.clone() };
  const GELO = new THREE.Color('#D8EEFA');
  // a faixa do músculo do peito (pequena, no B2) e o brilho vermelho do "problema"
  const faixaPeito = malha(new THREE.BoxGeometry(0.46, 0.09, 0.03), basico('#FFC94A', { transparent: true, opacity: 0 }), m.peito, [0, 0.06, 0.005]);
  const brilhoPeito = new THREE.Sprite(new THREE.SpriteMaterial({ map: texPonto, color: VERM, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
  brilhoPeito.scale.setScalar(0.9); m.peito.add(brilhoPeito);
  // as asas presas nos braços (E2): uma membrana do ombro até depois da mão
  const texPenasAsa = tela(256, 256, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, w, 0); gr.addColorStop(0, '#FFFFFF'); gr.addColorStop(1, '#FFE7C2'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    // fileiras de penas: as cobertas perto do braço, as rêmiges longas na borda
    for (let fila = 0; fila < 3; fila++) for (let k = 0; k < 14; k++) {
      const y = (k / 13) * h, x0 = w * (0.12 + 0.28 * fila), l = w * (0.28 + 0.12 * fila);
      g.strokeStyle = 'rgba(150,110,60,0.35)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x0, y); g.quadraticCurveTo(x0 + l * 0.5, y + 6, x0 + l, y + 10); g.stroke();
      g.strokeStyle = 'rgba(150,110,60,0.15)'; g.lineWidth = 1; for (let b = 0; b < 6; b++) { g.beginPath(); g.moveTo(x0 + l * b / 6, y + 2); g.lineTo(x0 + l * b / 6 + 8, y + 9); g.stroke(); }
    }
  });
  const mMembrana = mat('#FFF6E6', { map: texPenasAsa, roughness: 0.6, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false, emissive: new THREE.Color('#6A5A40') });
  const membrana = (lado) => {
    const s = lado;   // para fora do corpo quando o braço está para baixo: -x no direito, +x no esquerdo
    const pts = [[0, 0], [0, -1.55]];
    // a borda de trás: penas com pontas arredondadas, da mão até o ombro
    const NP = 9;
    const MAO = V(0, -1.55, 0), OMBRO = V(-0.85, -0.05, 0), nrm = V(-0.87, -0.49, 0);
    for (let k = 1; k <= NP; k++) {
      const b0 = MAO.clone().lerp(OMBRO, (k - 1) / NP), b1 = MAO.clone().lerp(OMBRO, k / NP), meio = b0.clone().add(b1).multiplyScalar(0.5);
      const sal = 0.22 * Math.sin(PI * (k - 0.5) / NP) + 0.1, dir = nrm.clone().add(V(0, -0.35, 0)).normalize();
      for (let j = 1; j <= 6; j++) { const th = (PI * j) / 7, q = meio.clone().add(b0.clone().sub(meio).multiplyScalar(Math.cos(th))).add(dir.clone().multiplyScalar(sal * Math.sin(th))); pts.push([q.x, q.y]); }
      pts.push([b1.x, b1.y]);
    }
    const ge = formaPlana(pts.map(([x, y]) => [s * x, y]));
    return new THREE.Mesh(ge, mMembrana);
  };
  const asaD = membrana(1); m.bracoD.add(asaD); const asaE = membrana(-1); m.bracoE.add(asaE);
  // poeira do pulo (B2) e o bafo no frio (D2)
  const mPo = new THREE.SpriteMaterial({ map: texPonto, color: new THREE.Color('#D9CFB8'), transparent: true, opacity: 0, depthWrite: false, fog: false });
  const poeira = Array.from({ length: 10 }, () => { const s = new THREE.Sprite(mPo); s.visible = false; scene.add(s); return s; });
  const mBafo = new THREE.SpriteMaterial({ map: texPonto, color: new THREE.Color('#FFFFFF'), transparent: true, opacity: 0, depthWrite: false, fog: false });
  const bafo = Array.from({ length: 4 }, () => { const s = new THREE.Sprite(mBafo); s.visible = false; scene.add(s); return s; });
  const mCristal = new THREE.SpriteMaterial({ map: texPonto, color: new THREE.Color('#E6F7FF'), transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, fog: false });
  const cristais = Array.from({ length: 14 }, () => { const s = new THREE.Sprite(mCristal); s.visible = false; scene.add(s); return s; });

  // ---------- a gaivota ----------
  const G = grupo(scene); G.scale.setScalar(1.3);
  const mPena = mat('#F3F4F2', { roughness: 0.7, transparent: true, opacity: 1 });
  const mCinza = mat('#C3CAD2', { roughness: 0.7, emissive: new THREE.Color('#2A2E33') });
  const mPonta = mat('#1E2126', { roughness: 0.7 });
  // o corpo: um fuso que afina no rabo, branco embaixo e cinza no dorso
  const geoCorpoG = new THREE.SphereGeometry(1, 32, 20);
  { const p = geoCorpoG.attributes.position; for (let i = 0; i < p.count; i++) { const z = p.getZ(i), f = z < 0 ? 1 - 0.35 * z * z : 1; p.setXYZ(i, p.getX(i) * f, p.getY(i) * f, z); } geoCorpoG.computeVertexNormals(); }
  const corpoG = malha(geoCorpoG, mPena, G); corpoG.scale.set(0.13, 0.12, 0.29);
  const dorso = malha(new THREE.SphereGeometry(1, 28, 16, 0, 2 * PI, 0, PI * 0.42), mCinza, G, [0, 0.012, -0.03]); dorso.scale.set(0.128, 0.115, 0.25);
  const cabG = malha(new THREE.SphereGeometry(0.085, 24, 16), mPena, G, [0, 0.09, 0.25]); cabG.scale.set(1, 0.95, 1.12);
  const bico = malha(new THREE.ConeGeometry(0.024, 0.12, 14), mat('#F2C230', { roughness: 0.4 }), G, [0, 0.07, 0.375]); bico.rotation.x = PI / 2; bico.scale.x = 0.8;
  malha(new THREE.SphereGeometry(0.008, 8, 6), basico('#E0402A'), G, [0, 0.058, 0.39]);   // a pinta vermelha do bico
  const mOlhoG = new THREE.MeshPhysicalMaterial({ color: '#0B0C10', roughness: 0.15, clearcoat: 1 });
  for (const x of [-0.05, 0.05]) { malha(new THREE.SphereGeometry(0.016, 12, 8), basico('#F6E27A'), G, [x * 1.02, 0.115, 0.3]); malha(new THREE.SphereGeometry(0.011, 12, 8), mOlhoG, G, [x * 1.12, 0.117, 0.305]); malha(new THREE.SphereGeometry(0.004, 6, 4), basico('#FFFFFF'), G, [x * 1.2, 0.122, 0.31]); }
  for (const x of [-0.04, 0.04]) { const pe = malha(new THREE.CylinderGeometry(0.006, 0.006, 0.09, 6), mat('#E8B060', { roughness: 0.6 }), G, [x, -0.13, -0.02]); pe.rotation.x = 0.4; }
  // a cauda em leque, com as penas
  const texPenas = tela(128, 128, (g, w, h) => { g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(60,70,80,0.35)'; g.lineWidth = 1.5; for (let k = 0; k < 14; k++) { g.beginPath(); g.moveTo((k / 13) * w, 0); g.lineTo(w / 2 + ((k / 13) - 0.5) * w * 0.3, h); g.stroke(); } });
  const rabo = malha(formaPlana([[-0.07, 0], [-0.1, -0.16], [-0.05, -0.18], [0, -0.17], [0.05, -0.18], [0.1, -0.16], [0.07, 0]]), mat('#F3F4F2', { map: texPenas, roughness: 0.7, side: THREE.DoubleSide }), G, [0, 0.03, -0.22]);
  rabo.rotation.x = PI / 2;
  // as asas: um contorno com a ponta preta, pintas brancas e a borda de trás recortada em penas
  const texAsaG = tela(256, 128, (g, w, h) => {
    g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, w, h);
    const gr = g.createLinearGradient(w * 0.62, 0, w * 0.74, 0); gr.addColorStop(0, 'rgba(20,22,26,0)'); gr.addColorStop(1, 'rgba(20,22,26,1)'); g.fillStyle = gr; g.fillRect(w * 0.62, 0, w * 0.38, h);
    g.fillStyle = '#FFFFFF'; for (const [x, y] of [[0.86, 0.45], [0.94, 0.4]]) { g.beginPath(); g.arc(x * w, y * h, 6, 0, 2 * PI); g.fill(); }
    g.fillStyle = 'rgba(255,255,255,0.9)'; g.fillRect(0, 0, w * 0.62, h * 0.16);
    g.strokeStyle = 'rgba(40,46,54,0.3)'; g.lineWidth = 1.5; for (let k = 0; k < 22; k++) { const x = (k / 21) * w; g.beginPath(); g.moveTo(x, 0); g.lineTo(x + 6, h * 0.55); g.stroke(); }
    g.fillStyle = 'rgba(255,255,255,0.25)'; g.fillRect(0, h * 0.75, w, h * 0.25);
  });
  const mAsaG = mat('#B8C1CB', { map: texAsaG, roughness: 0.65, side: THREE.DoubleSide, emissive: new THREE.Color('#22262B') });
  const contornoAsa = [[0, 0.13], [0.22, 0.16], [0.46, 0.12], [0.66, 0.06], [0.8, -0.04]];
  for (let k = 0; k <= 9; k++) { const x = 0.8 - (k / 9) * 0.8; contornoAsa.push([x + 0.02, -0.12 - 0.03 * Math.sin(k * 1.1) - (k % 2 ? 0.02 : 0)]); }
  contornoAsa.push([0, -0.1]);
  const geoAsaG = formaPlana(contornoAsa);
  const asaG = (lado) => {
    const p = grupo(G, [lado * 0.09, 0.04, 0.03]);
    const a = malha(geoAsaG, mAsaG, p); a.rotation.x = PI / 2; a.scale.x = lado;
    return p;
  };
  const asaGE = asaG(-1), asaGD = asaG(1);
  const mMusculo = basico('#FFC94A', { transparent: true, opacity: 0, depthWrite: false });
  const musculo = malha(new THREE.SphereGeometry(1, 18, 12), mMusculo, G, [0, -0.02, 0.1]); musculo.scale.set(0.085, 0.075, 0.11); musculo.renderOrder = 5;
  const HOVER = V(1.25, 1.85, 0.45);
  const posGaivota = (t) => {
    const voo = (u) => V(4 + 7 * Math.cos(u), 7 + 0.6 * Math.sin(u * 2), -9 + 5 * Math.sin(u));
    if (t < tt.b1 - 1.2) return voo(t * 0.55);
    if (t < tt.b1) { const a = voo((tt.b1 - 1.2) * 0.55); return a.lerp(HOVER, ease(t, tt.b1 - 1.2, tt.b1)); }
    if (t < tt.chao) return HOVER.clone().add(V(0, 0.05 * Math.sin(t * 3), 0));
    const u = ease(t, tt.chao, tt.chao + 1.6), alvo = voo(t * 0.55);
    return HOVER.clone().lerp(alvo, u);
  };

  // ---------- o avião a pedal (o Gossamer Albatross, simplificado) ----------
  const A = grupo(scene);
  const mVidro = mat('#DCEFFF', { roughness: 0.1, transparent: true, opacity: 0.22, depthWrite: false, side: THREE.DoubleSide });
  const mTubo = mat('#20242B', { roughness: 0.5 });
  // a asa: película translúcida esticada sobre nervuras (as linhas de través) e o bordo de ataque mais escuro
  const texAsa = tela(128, 1024, (g, w, h) => {
    g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(40,60,80,0.45)'; for (let y = 0; y < h; y += 32) g.fillRect(0, y, w, 3);
    g.fillStyle = 'rgba(40,60,80,0.18)'; for (let y = 16; y < h; y += 32) g.fillRect(0, y, w, 1);
    const gr = g.createLinearGradient(w * 0.78, 0, w, 0); gr.addColorStop(0, 'rgba(30,40,55,0)'); gr.addColorStop(1, 'rgba(30,40,55,0.55)'); g.fillStyle = gr; g.fillRect(w * 0.78, 0, w * 0.22, h);
    g.fillStyle = 'rgba(30,40,55,0.4)'; g.fillRect(0, 0, 4, h);
  });
  const mAsa = new THREE.MeshPhysicalMaterial({ color: '#F2F9FF', map: texAsa, roughness: 0.25, clearcoat: 0.6, clearcoatRoughness: 0.2, transparent: true, opacity: 0.86, side: THREE.DoubleSide, depthWrite: false, emissive: new THREE.Color('#3A4450') });
  // uma asa com perfil de aerofólio (grossa na frente, fina atrás), arredondada na ponta
  const geoAerofolio = (corda, env, esp = 0.12, ponta = 0) => {
    const ge = new THREE.BoxGeometry(corda, 0.08, env, 24, 1, 40), p = ge.attributes.position;
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i), z = p.getZ(i), c = clamp((corda / 2 - x) / corda);
      const yt = 5 * esp * corda * (0.2969 * Math.sqrt(c) - 0.126 * c - 0.3516 * c * c + 0.2843 * c * c * c - 0.1015 * c * c * c * c);
      const cam = 0.05 * corda * Math.sin(PI * c) * (1 - c * 0.3);
      let y = p.getY(i) > 0 ? cam + yt : cam - 0.35 * yt;
      let xx = x;
      if (ponta) { const f = clamp((Math.abs(z) - (env / 2 - ponta)) / ponta); xx = x * (1 - 0.45 * f * f); y *= 1 - 0.6 * f * f; }
      p.setXYZ(i, xx, y, z);
    }
    ge.computeVertexNormals(); return ge;
  };
  const pod = malha(new THREE.SphereGeometry(1, 28, 18), mVidro, A, [0, 1.0, 0]); pod.scale.set(1.35, 0.92, 0.72);
  const ASA_Y = 3.7;
  const geoAsaAviao = geoAerofolio(2.6, 14.9, 0.12, 1.2);
  const asaAviao = (lado) => {
    const me = malha(geoAsaAviao, mAsa, A, [0, ASA_Y + 0.25, lado * 7.45]); me.rotation.x = -lado * 0.035;
    // a longarina de carbono, vista através da película
    malha(new THREE.CylinderGeometry(0.05, 0.05, 14.6, 10), mTubo, me, [0.65, 0.08, 0]).rotation.x = PI / 2;
    return me;
  };
  asaAviao(1); asaAviao(-1);
  const tubo = (a, b, r = 0.04) => { const d = b.clone().sub(a); const me = malha(new THREE.CylinderGeometry(r, r, d.length(), 8), mTubo, A); me.position.copy(a).add(b).multiplyScalar(0.5); me.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); return me; };
  tubo(V(1.1, 1.3, 0), V(5.6, 1.6, 0), 0.05); tubo(V(-1.2, 1.4, 0), V(-2.3, 2.2, 0), 0.05); tubo(V(0, 1.85, 0), V(0, 5.2, 0), 0.05); tubo(V(0, 0.1, 0), V(0, 0.4, 0), 0.05);
  malha(geoAerofolio(0.95, 4.6, 0.12, 0.5), mAsa, A, [5.7, 1.62, 0]);   // o canard (a asinha da frente)
  // a cabine: arcos de carbono em volta da bolha transparente
  for (const [sx, rx] of [[0, 0], [0.45, 0.9], [-0.45, 0.9]]) { const ar = malha(new THREE.TorusGeometry(1, 0.025, 8, 48), mTubo, A, [sx * 1.35, 1.0, 0]); ar.rotation.y = PI / 2; ar.scale.set(0.72 * Math.sqrt(1 - sx * sx), 0.92 * Math.sqrt(1 - sx * sx), 1); }
  { const ar = malha(new THREE.TorusGeometry(1, 0.025, 8, 64), mTubo, A, [0, 1.0, 0]); ar.scale.set(1.35, 0.92, 1); }
  const fios = new THREE.BufferGeometry().setFromPoints([V(0, 5.2, 0), V(0, ASA_Y, 9), V(0, 5.2, 0), V(0, ASA_Y, -9), V(0, 0.4, 0), V(0, ASA_Y, 9), V(0, 0.4, 0), V(0, ASA_Y, -9), V(0, 5.2, 0), V(5.6, 1.6, 0)]);
  A.add(new THREE.LineSegments(fios, new THREE.LineBasicMaterial({ color: 0x30363f })));
  const helice = grupo(A, [-2.35, 2.2, 0]);
  // a hélice: duas pás que afinam e torcem até a ponta, com o cubo no meio
  const geoPa = new THREE.BoxGeometry(0.05, 1.7, 0.26, 1, 24, 1); geoPa.translate(0, 0.85, 0);
  { const p = geoPa.attributes.position; for (let i = 0; i < p.count; i++) { const f = p.getY(i) / 1.7, w = 1 - 0.55 * f + 0.25 * Math.sin(PI * Math.min(1, f * 1.6)), a = 0.6 - 0.45 * f, x = p.getX(i), z = p.getZ(i) * w; p.setX(i, x * Math.cos(a) - z * Math.sin(a)); p.setZ(i, x * Math.sin(a) + z * Math.cos(a)); } geoPa.computeVertexNormals(); }
  const mPa = mat('#EDEFF2', { roughness: 0.35 });
  for (const s of [1, -1]) { const pa = malha(geoPa, mPa, helice); pa.rotation.x = s > 0 ? 0 : PI; }
  const cubo = malha(new THREE.ConeGeometry(0.12, 0.3, 16), mTubo, helice, [-0.12, 0, 0]); cubo.rotation.z = PI / 2;
  malha(new THREE.TorusGeometry(0.16, 0.06, 8, 16), mTubo, A, [0.2, 0.16, 0]).rotation.y = PI / 2;
  // a régua dourada de 30 m ao longo da asa e o seu brilho
  const mRegua = basico('#FFC94A', { transparent: true, opacity: 0, depthWrite: false });
  const regua = grupo(A, [1.45, ASA_Y + 0.35, 0]);
  malha(new THREE.BoxGeometry(0.12, 0.12, 29.8), mRegua, regua);
  for (const z of [-14.9, 14.9]) malha(new THREE.BoxGeometry(0.12, 1.0, 0.12), mRegua, regua, [0, 0, z]);
  const P0 = V(-3, 0, 0);
  const VEL = 10;
  const posAviao = (t) => {
    const tau = Math.max(0, t - tt.ciclista);
    const x = P0.x + VEL * (tau < 1 ? tau * tau / 2 : tau - 0.5);
    let y;
    if (x < 0) y = 0; else if (x < CX) y = 1.0 * CS(clamp(x / CX)); else y = lerp(1.0, -3.9, CS(clamp((x - CX) / 16)));
    if (x > 24) y += 0.15 * Math.sin(t * 1.3);
    return V(x, y, 0);
  };
  const NO_AVIAO = (t) => t >= tt.c2 - 0.02 && t < tt.d1;

  // ---------- a régua da altitude, as nuvens e o jato (D) ----------
  const KM = 4;
  const mAlt = basico('#FFC94A', { transparent: true, opacity: 0, depthWrite: false });
  const RX = -1.25, RZ = 0.55;
  const regAlt = grupo(scene, [RX, 0, RZ]);
  malha(new THREE.BoxGeometry(0.05, 10 * KM, 0.05), mAlt, regAlt, [0, 5 * KM, 0]);
  for (let i = 1; i <= 10; i++) malha(new THREE.BoxGeometry(0.4, 0.05, 0.05), mAlt, regAlt, [0, i * KM, 0]);
  const mNuvem = mat('#FFFFFF', { roughness: 1, transparent: true, opacity: 0, depthWrite: false, emissive: new THREE.Color('#C9D3DC') });
  const nuvens = [];
  const geoBola = new THREE.SphereGeometry(1, 20, 14);
  for (let i = 0; i < 26; i++) {
    const n = grupo(scene, [-30 + 60 * hash(i * 3.3), 2 * KM + (hash(i) - 0.5) * 1.2, -34 + 40 * hash(i * 7.7)]);
    const L = 3 + 4 * hash(i * 1.7), P = 2 + 3 * hash(i * 4.1), nb = 6 + Math.floor(5 * hash(i * 5.9));
    for (let k = 0; k < nb; k++) {
      const r = (0.5 + 0.5 * hash(i * 13 + k)) * Math.min(L, P) * 0.42, bx = (hash(i * 7 + k) - 0.5) * L * 1.2, bz = (hash(i * 11 + k) - 0.5) * P;
      const b = malha(geoBola, mNuvem, n, [bx, r * 0.35 * (1 - Math.abs(bx) / L), bz]); b.scale.set(r * 1.15, r * 0.7, r);
    }
    n.visible = false; nuvens.push(n);
  }
  const J = grupo(scene); J.visible = false;
  const mJato = mat('#E8ECF1', { roughness: 0.4, metalness: 0.3 });
  const fus = malha(new THREE.CylinderGeometry(2, 2, 38, 18), mJato, J); fus.rotation.z = PI / 2;
  malha(new THREE.SphereGeometry(2, 16, 12), mJato, J, [19, 0, 0]).scale.set(2.2, 1, 1);
  malha(new THREE.BoxGeometry(6, 0.4, 34), mJato, J, [1, -0.6, 0]);
  malha(new THREE.BoxGeometry(3, 6, 0.4), mJato, J, [-17, 3, 0]);
  malha(new THREE.BoxGeometry(2.5, 0.3, 11), mJato, J, [-17, 0.8, 0]);
  for (const z of [-7, 7]) { const mo = malha(new THREE.CylinderGeometry(1.1, 1.1, 4, 14), mat('#A7AFBA', { roughness: 0.5 }), J, [3, -1.8, z]); mo.rotation.z = PI / 2; }
  const mRastro = basico('#FFFFFF', { transparent: true, opacity: 0.6, depthWrite: false });
  const rastros = [-7, 7].map((z) => { const r = malha(new THREE.BoxGeometry(1, 0.8, 0.8), mRastro, scene); r.userData.z = z; r.visible = false; return r; });
  const JY = 10 * KM + 3, JZ = -26;
  const posJato = (t) => V(lerp(-45, 45, entre(t, tt.d2 - 0.4, tt.cinq + 0.4)), JY, JZ);
  // o ar fino: poucos pontinhos em volta dele
  const mArPonto = new THREE.SpriteMaterial({ map: texPonto, color: new THREE.Color('#FFFFFF'), transparent: true, opacity: 0, depthWrite: false, fog: false });
  const arFino = Array.from({ length: 9 }, (_, i) => { const s = new THREE.Sprite(mArPonto); s.scale.setScalar(0.16); s.visible = false; scene.add(s); s.userData.d = V(hash(i) - 0.5, hash(i * 3.1) - 0.5, hash(i * 7.3) - 0.5).normalize().multiplyScalar(0.8 + 0.7 * hash(i * 9.1)); return s; });
  const ALT = [[tt.d1 + 0.45, 0], [tt.cada, KM], [tt.esfria, 1.6 * KM], [tt.seis, 2.4 * KM], [tt.d2, 4.6 * KM], [tt.d2 + 0.75, 9 * KM], [tt.cinq, 10 * KM]];
  const altura = (t) => {
    if (t <= ALT[0][0]) return 0;
    for (let i = 1; i < ALT.length; i++) if (t <= ALT[i][0]) { const [a, ya] = ALT[i - 1], [b, yb] = ALT[i]; const u = (t - a) / (b - a); return lerp(ya, yb, i === 1 ? u * u : i === ALT.length - 1 ? 1 - (1 - u) * (1 - u) : u); }
    return 10 * KM + 0.25 * Math.sin((t - tt.cinq) * 1.5);
  };

  // ---------- Titã: as caixas do ar, a seta do peso e o mini-Saturno ----------
  const mCaixa = mat('#FFFFFF', { roughness: 0.2, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide });
  const mArestas = new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0 });
  const mMoldura = mat('#EAF0F4', { roughness: 0.3, metalness: 0.6, transparent: true, opacity: 0, emissive: new THREE.Color('#3A3026') });
  const caixaAr = (pos, n, semente) => {
    const g = grupo(scene, pos.toArray());
    malha(m.caixaRedonda(0.9, 0.9, 0.9, 0.035, 6), mCaixa, g);
    g.add(new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(0.9, 0.9, 0.9)), mArestas));
    const h = 0.45, e = 0.026;
    for (const [a, b] of [[-1, -1], [-1, 1], [1, -1], [1, 1]]) {
      malha(m.caixaRedonda(e, 0.9 + e, e, e / 2, 3), mMoldura, g, [a * h, 0, b * h]);
      malha(m.caixaRedonda(0.9 + e, e, e, e / 2, 3), mMoldura, g, [0, a * h, b * h]);
      malha(m.caixaRedonda(e, e, 0.9 + e, e / 2, 3), mMoldura, g, [a * h, b * h, 0]);
    }
    const pts = Array.from({ length: n }, (_, i) => { const s = new THREE.Sprite(mArPonto); s.scale.setScalar(0.07); g.add(s); s.userData.f = [hash(i + semente), hash(i * 2.7 + semente), hash(i * 5.3 + semente)]; return s; });
    g.visible = false; return { g, pts };
  };
  const CXT = V(-1.45, 1.05, 0.3), CXTI = V(1.45, 1.05, 0.3);
  const cxTerra = caixaAr(CXT, 10, 1), cxTita = caixaAr(CXTI, 40, 9);
  const mSeta = basico('#FF4A3A', { transparent: true, opacity: 0, depthWrite: false });
  const seta = grupo(scene, [0.75, 1.0, 0.35]);
  const hasteSeta = malha(new THREE.CylinderGeometry(0.05, 0.05, 1, 10), mSeta, seta);
  const pontaSeta = malha(new THREE.ConeGeometry(0.13, 0.26, 14), mSeta, seta); pontaSeta.rotation.x = PI;
  seta.visible = false;
  const MINI = V(2.6, 5.4, -3.2);
  const gMini = grupo(scene, MINI.toArray());
  const texSat = tela(256, 128, (g, w, h) => { const cs = ['#E8D3A0', '#D9B878', '#EBDDB2', '#C9A564', '#E2C990', '#D4B27A']; cs.forEach((c, i) => { g.fillStyle = c; g.fillRect(0, (i * h) / cs.length, w, h / cs.length + 1); }); });
  const sat = malha(new THREE.SphereGeometry(1.0, 32, 20), mat('#FFFFFF', { map: texSat, roughness: 0.8, fog: false }), gMini);
  const anel = malha(new THREE.RingGeometry(1.35, 2.25, 64), basico('#E7D6AE', { transparent: true, opacity: 0.75, side: THREE.DoubleSide, fog: false }), gMini);
  anel.rotation.x = -PI / 2 + 0.45;
  const orbita = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(Array.from({ length: 96 }, (_, i) => V(3.3 * Math.cos((i / 96) * 2 * PI), 0, 3.3 * Math.sin((i / 96) * 2 * PI)))), new THREE.LineBasicMaterial({ color: 0xffc94a, transparent: true, opacity: 0.8, fog: false }));
  orbita.rotation.x = 0.45; gMini.add(orbita);
  const titaMini = malha(new THREE.SphereGeometry(0.2, 16, 12), basico('#E39A3B', { fog: false }), gMini);
  gMini.rotation.z = 0.12; gMini.visible = false;
  const mats = [sat.material, anel.material, orbita.material, titaMini.material];
  mats.forEach((mm) => { mm.transparent = true; });
  // as cores do Titã
  const COR = {
    grama: [new THREE.Color('#5E8F3E'), new THREE.Color('#8C6A44')],
    giz: [new THREE.Color('#E9E6DC'), new THREE.Color('#8A6A4A')],
    mar: [new THREE.Color('#2C6E96'), new THREE.Color('#3A3022')],
    nevoa: [new THREE.Color('#BFDDF2'), new THREE.Color('#C9822E')],
    hemiC: [new THREE.Color('#cfe6ff'), new THREE.Color('#f0b070')],
    hemiS: [new THREE.Color('#4a6a3a'), new THREE.Color('#5a3a1a')],
    sol: [new THREE.Color('#fff2de'), new THREE.Color('#ffc890')],
  };

  // ---------- a pose do mascote ----------
  const zero = () => {
    for (const p of [m.pernaE, m.pernaD, m.bracoE, m.bracoD, m.gCabeca]) p.rotation.set(0, 0, 0);
    m.g.rotation.set(0, 0, 0); m.boca.scale.set(1, 1, 1); m.bocas.bocaChoque.scale.set(1, 1, 1);
  };
  const bater = (abre, amp, freq, t) => { const a = abre + amp * Math.sin(t * freq * 2 * PI); m.bracoD.rotation.z = a; m.bracoE.rotation.z = -a; };
  // o voo do fim: sai do chão, para na frente da câmera e depois dá a volta
  const voo = (t) => {
    const u = ease(t, tt.voa - 0.1, tt.q1);
    let p = V(0, lerp(0, 2.4, u), lerp(0, 0.6, u));
    if (t > tt.comenta - 0.3) {
      const w = (t - (tt.comenta - 0.3)) * 0.9;
      p = V(3.2 * Math.sin(w), 2.4 + 0.8 * Math.sin(w * 0.7) + 0.6 * ease(t, tt.comenta - 0.3, tt.comenta + 1.5), 0.6 + 3.2 * (Math.cos(w) - 1) - 1.5 * w);
    }
    return p;
  };

  // ---------- a câmera que segue (avião, subida e voo) ----------
  // chaves [chega_em, az, el, dist, sobe]: a câmera escorre para cada chave entre 0,6 s antes e 0,3 s depois
  const SEG_AVIAO = [[tt.ciclista, -50, 20, 26, 1.6], [tt.ingl, -80, 8, 24, 1.2], [tt.pedal, 22, 6, 6.2, 1.0], [tt.c3, 34, 36, 36, 2.4], [tt.trinta, 30, 40, 40, 2.6], [tt.pesava, 52, 16, 19, 1.8], [tt.quilos, 62, 10, 12.5, 1.8]];
  const SEG_SOBE = [[tt.d1, 18, 6, 9, 0.9], [tt.cada, 30, -10, 11, 0.9], [tt.esfria, 22, -14, 9, 0.9], [tt.seis, 32, -16, 11, 0.9], [tt.d2 + 0.2, 30, -14, 40, 0.9], [tt.cinq, 18, -14, 6.5, 0.9], [tt.fino, 28, -12, 7.5, 0.9], [tt.respirar, 12, -10, 5.4, 1.1]];
  const SEG_VOO = [[tt.voa, 24, 8, 9, 0.9], [tt.q1 + 0.1, 4, 4, 6.8, 0.9], [tt.comenta, -18, 10, 11, 0.9], [tt.fim + 2, -55, 14, 16, 0.9]];
  const chaveEm = (seg, t) => {
    let k = seg[0];
    for (let i = 1; i < seg.length; i++) {
      const b = seg[i], u = ease(t, b[0] - 0.6, b[0] + 0.3);
      if (u <= 0) break;
      k = [0, lerp(k[1], b[1], u), lerp(k[2], b[2], u), lerp(k[3], b[3], u), lerp(k[4], b[4], u)];
    }
    return k;
  };
  const qMotor = new THREE.Quaternion(), qSeg = new THREE.Quaternion(), pMotor = V(0, 0, 0);
  const seguir = (t, alvo, seg, t0, rampa) => {
    const k = chaveEm(seg, t);
    const foco = alvo.clone().add(V(0, k[4], 0));
    const pos = foco.clone().add(sph(k[1], k[2], k[3]));
    pMotor.copy(camera.position); qMotor.copy(camera.quaternion);
    camera.position.copy(pos); camera.up.set(0, 1, 0); camera.lookAt(foco); qSeg.copy(camera.quaternion);
    const w = rampa ? ease(t, t0, t0 + rampa) : 1;
    if (w < 1) { camera.position.copy(pMotor.lerp(pos, w)); camera.quaternion.copy(qMotor.slerp(qSeg, w)); }
    camera.updateMatrixWorld();
  };

  const camQ = new THREE.Quaternion();
  return {
    desenhar(t) {
      const kTita = ease(t, tt.tita - 0.25, tt.tita + 0.75);
      const altoK = clamp(altura(t) / (10 * KM)) * (t < tt.e1 ? 1 : 0);

      // ---------- o céu, a névoa e as cores do mundo ----------
      const kAlto = CS(clamp(altoK * 1.15));
      ceuTerra.material.opacity = 1; ceuAlto.material.opacity = kAlto * (1 - kTita); ceuTita.material.opacity = kTita;
      for (const d of [ceuTerra, ceuAlto, ceuTita]) { d.position.copy(camera.position); d.scale.setScalar(2600); }
      scene.fog.color.copy(COR.nevoa[0]).lerp(new THREE.Color('#6F93BE'), kAlto).lerp(COR.nevoa[1], kTita);
      scene.fog.near = lerp(70, 22, kTita) + 400 * kAlto; scene.fog.far = lerp(520, 240, kTita) + 900 * kAlto;
      scene.background.copy(scene.fog.color);
      mGrama.color.copy(COR.grama[0]).lerp(COR.grama[1], kTita);
      mCapim.color.set('#6FA448').lerp(COR.grama[1], kTita); flores.visible = kTita < 0.5;
      mGiz.color.copy(COR.giz[0]).lerp(COR.giz[1], kTita);
      mMar.color.copy(COR.mar[0]).lerp(COR.mar[1], kTita); mMar.roughness = lerp(0.35, 0.12, kTita);
      texMar.offset.set(t * 0.004, t * 0.012);
      hemi.color.copy(COR.hemiC[0]).lerp(COR.hemiC[1], kTita); hemi.groundColor.copy(COR.hemiS[0]).lerp(COR.hemiS[1], kTita);
      sol.color.copy(COR.sol[0]).lerp(COR.sol[1], kTita); sol.intensity = lerp(1.7, 0.9, kTita); hemi.intensity = lerp(0.75, 0.95, kTita);

      // ---------- o mascote: onde está e a pose ----------
      zero();
      // expressões do mascote, ligadas às falas
      const exJ = (a, b) => t >= tt[a] - 0.15 && t < tt[b] - 0.15;
      let ex = 'feliz';
      if (t < tt.problema - 0.15) ex = t >= tt.incrivel - 0.15 ? 'rindo' : 'feliz';
      else if (t < tt.b1 - 0.15) ex = 'triste';
      else if (exJ('bate', 'c1')) ex = 'bravo';
      else if (exJ('pernas', 'c2')) ex = 'surpreso';
      else if (exJ('c2', 'd1')) ex = 'rindo';
      else if (exJ('cinq', 'e1')) ex = 'chocado';
      else if (exJ('tita', 'e2')) ex = 'surpreso';
      else if (t >= tt.voa - 0.15) ex = 'rindo';
      m.expressao(ex);
      if (!(t > tt.respirar - 0.2 && t < tt.e1)) m.falar(abertura(t));
      m.piscar(piscada(t));
      let M = V(0, 0, 0);
      const noAviao = NO_AVIAO(t);
      const P = posAviao(t);
      if (noAviao) {
        M = P.clone().add(V(0.05, 0.12, 0));
        m.g.rotation.y = PI / 2;
        const ped = t > tt.ciclista - 0.2 ? (t - tt.ciclista) * 1.6 * 2 * PI : 0;
        m.pernaE.rotation.x = -1.25 + 0.35 * Math.sin(ped); m.pernaD.rotation.x = -1.25 - 0.35 * Math.sin(ped);
        m.bracoE.rotation.x = -0.9; m.bracoD.rotation.x = -0.9;
        m.g.position.copy(M);
      } else if (t >= tt.d1 && t < tt.e1) {
        M = V(0, altura(t), 0);
        const abre = lerp(0.35, 1.1, ease(t, tt.d1 + 0.2, tt.d1 + 0.8));
        bater(abre, 0.08, 0.6, t);
        m.pernaE.rotation.x = 0.08 * Math.sin(t * 2); m.pernaD.rotation.x = -0.08 * Math.sin(t * 2);
        m.gCabeca.rotation.x = -0.12 * ease(t, tt.d2, tt.d2 + 0.6) * (1 - ease(t, tt.cinq - 0.2, tt.cinq + 0.2));
        if (t > tt.respirar - 0.2) { const g = 0.5 + 0.5 * Math.sin((t - tt.respirar) * 9); m.bocas.bocaChoque.scale.set(1, 0.7 + 0.7 * g, 1); }
        m.g.position.copy(M);
      } else {
        // no chão (A, B, C1, E1, E2) e o voo do fim
        let pulo = 0;
        if (t < tt.problema) {
          // A1 e A2: bate os braços e dá pulinhos
          const k = ease(t, tt.bracos - 0.3, tt.bracos + 0.1);
          bater(lerp(0.15, 1.15, k), 0.55 * k, 2.6, t);
          if (t > tt.voar - 0.1 && t < tt.voar + 0.5) { m.bracoD.rotation.z = lerp(0.15, 2.4, janela(t, tt.voar, tt.voar + 0.3, 0.15, 0.2)); m.bracoE.rotation.z = -m.bracoD.rotation.z; }
          pulo = (t > tt.incrivel - 0.1 ? 0.22 : 0.08) * Math.abs(Math.sin(t * 2.6 * PI)) * k;
        } else if (t < tt.b1) {
          // o problema: os braços caem; o peito acende vermelho
          const k = ease(t, tt.problema - 0.1, tt.problema + 0.5);
          bater(lerp(1.15, 0.12, k), 0.04, 0.5, t);
          m.gCabeca.rotation.x = 0.25 * ease(t, tt.peito - 0.2, tt.peito + 0.3);
        } else if (t < tt.bate - 0.2) {
          // B1: olha para a gaivota
          bater(0.12, 0.03, 0.5, t);
          m.gCabeca.rotation.y = 0.55 * ease(t, tt.b1, tt.b1 + 0.6) * (1 - ease(t, tt.menos - 0.2, tt.menos + 0.4) * 0.6);
          m.gCabeca.rotation.x = -0.12 * ease(t, tt.b1, tt.b1 + 0.6) * (1 - ease(t, tt.b2 - 0.2, tt.b2 + 0.3));
        } else if (t < tt.c2) {
          // B2: bate, bate, pula e não sai do chão; C1: as pernas acendem
          const k = ease(t, tt.bate - 0.2, tt.bate + 0.1) * (1 - ease(t, tt.c1 - 0.3, tt.c1 + 0.2));
          bater(lerp(0.12, 1.2, k), 0.75 * k, 3.6, t);
          const up = entre(t, tt.chao - 0.25, tt.chao + 0.25);
          pulo = 0.28 * Math.sin(up * PI) + 0.04 * k * Math.abs(Math.sin(t * 3.6 * PI));
          if (t > tt.chao + 0.25 && t < tt.chao + 0.7) { const a = ease(t, tt.chao + 0.25, tt.chao + 0.4) * (1 - ease(t, tt.chao + 0.45, tt.chao + 0.7)); m.pernaE.rotation.x = -0.4 * a; m.pernaD.rotation.x = -0.4 * a; }
          m.gCabeca.rotation.x = 0.18 * ease(t, tt.chao + 0.3, tt.chao + 0.7) * (1 - ease(t, tt.c1, tt.c1 + 0.5));
          if (t > tt.c1) { const p2 = Math.sin((t - tt.c1) * 2.2 * PI) * ease(t, tt.c1 + 0.2, tt.c1 + 0.6); m.pernaE.rotation.x = 0.35 * p2; m.pernaD.rotation.x = -0.35 * p2; m.bracoE.rotation.x = -0.3 * p2; m.bracoD.rotation.x = 0.3 * p2; }
        } else if (t < tt.voa - 0.1) {
          // E1 e E2 no chão
          bater(0.12, 0.03, 0.5, t);
          if (t > tt.saturno - 0.3 && t < tt.e2) m.gCabeca.rotation.x = -0.35 * ease(t, tt.saturno - 0.3, tt.saturno + 0.3) * (1 - ease(t, tt.e2 - 0.3, tt.e2));
          if (t > tt.pesa - 0.1 && t < tt.asas) pulo = 0.6 * Math.abs(Math.sin((t - tt.pesa) * 1.9 * PI)) * ease(t, tt.pesa, tt.pesa + 0.3);
          if (t > tt.asas - 0.2) { const k = ease(t, tt.asas - 0.2, tt.asas + 0.5); bater(lerp(0.12, 1.25, k), 0.1 * k, 0.8, t); }
        } else {
          // E2.5 e Q1: voa
          M = voo(t);
          const k = ease(t, tt.voa - 0.1, tt.voa + 0.3);
          bater(1.25, 0.6 * k, 2.2, t);
          if (t > tt.comenta - 0.3) {
            const w = (t - (tt.comenta - 0.3)) * 0.9, dx = 3.2 * Math.cos(w), dz = -3.2 * Math.sin(w) - 1.5;
            m.g.rotation.y = lerp(0, Math.atan2(dx, dz), ease(t, tt.comenta - 0.3, tt.comenta + 0.4));
          }
          m.g.rotation.x = 0.25 * k * (t > tt.comenta - 0.3 ? 1 : 0.4);
          m.pernaE.rotation.x = 0.2 * k; m.pernaD.rotation.x = 0.2 * k;
        }
        M.y += pulo;
        m.g.position.copy(M);
      }
      m.gCabeca.rotation.z += 0.05 * Math.sin(t * 1.7); m.gCabeca.rotation.x += 0.05 * abertura(t);
      luzRosto.position.copy(m.g.position).add(V(0.4, 1.7, 1.6));
      // cores do mascote: o gelo (D2) e as pernas acesas (C1)
      const kGelo = janela(t, tt.cinq - 0.1, tt.e1 - 0.05, 0.4, 0.05);
      m.mats.pele.color.copy(corBase.pele).lerp(GELO, 0.55 * kGelo); m.mats.camisa.color.copy(corBase.camisa).lerp(GELO, 0.35 * kGelo); m.mats.cabelo.color.copy(corBase.cabelo).lerp(GELO, 0.6 * kGelo);
      const kPernas = janela(t, tt.c1 + 0.1, tt.c2 - 0.1, 0.35, 0.3);
      m.mats.calca.color.copy(corBase.calca).lerp(OURO, 0.55 * kPernas); m.mats.calca.emissive.copy(OURO).multiplyScalar(0.55 * kPernas);
      m.mats.camisa.emissive.set('#000000');
      const kVerm = janela(t, tt.peito - 0.1, tt.b1 - 0.1, 0.25, 0.35);
      brilhoPeito.material.opacity = 0.85 * kVerm * (0.75 + 0.25 * Math.sin(t * 9)); brilhoPeito.visible = kVerm > 0.01;
      const kFaixa = janela(t, tt.b2 - 0.05, tt.bate + 0.4, 0.25, 0.35);
      faixaPeito.material.opacity = kFaixa; faixaPeito.visible = kFaixa > 0.01;
      mostrar(rMenos, kFaixa, M.clone().add(V(0.62, 0.95, 0.45)));
      const kMemb = ease(t, tt.asas - 0.15, tt.asas + 0.45) * (t >= tt.e2 ? 1 : 0);
      mMembrana.opacity = 0.95 * kMemb; asaD.visible = asaE.visible = kMemb > 0.01;
      asaD.scale.setScalar(Math.max(0.001, pop(kMemb))); asaE.scale.copy(asaD.scale);

      // poeira do pulo e do pouso
      const kPo = entre(t, tt.chao + 0.2, tt.chao + 1.0);
      poeira.forEach((s, i) => {
        const a = (i / poeira.length) * 2 * PI, r = 0.25 + 0.9 * CS(kPo);
        s.visible = kPo > 0 && kPo < 1; s.position.set(Math.cos(a) * r, 0.08 + 0.15 * kPo, Math.sin(a) * r * 0.6); s.scale.setScalar(0.25 + 0.3 * kPo);
      });
      mPo.opacity = 0.7 * (1 - kPo);

      // ---------- a gaivota ----------
      const Gp = posGaivota(t);
      G.position.copy(Gp);
      const pairando = t > tt.b1 - 0.3 && t < tt.chao;
      G.rotation.set(pairando ? -0.55 : 0, pairando ? -0.25 : Math.atan2(-7 * Math.sin(t * 0.55), 5 * Math.cos(t * 0.55)), 0, 'YXZ');
      if (!pairando && t > tt.chao) G.rotation.y = -PI / 2;
      const fl = Math.sin(t * (pairando ? 2.4 : 1.6) * 2 * PI) * (pairando ? 0.7 : 0.45);
      asaGD.rotation.z = fl; asaGE.rotation.z = -fl;
      G.visible = t < tt.c2;
      const kMus = janela(t, tt.musculo - 0.1, tt.c1 - 0.2, 0.3, 0.4);
      mPena.opacity = 1 - 0.65 * kMus; mPena.depthWrite = kMus < 0.1;
      mMusculo.opacity = kMus * (0.85 + 0.15 * Math.sin(t * 8)); musculo.visible = kMus > 0.01;
      mostrar(rDecimo, janela(t, tt.decimo - 0.1, tt.c1 - 0.3, 0.25, 0.35), Gp.clone().add(V(0.05, 0.58, 0.2)));

      // ---------- o avião ----------
      const kAv = ease(t, tt.c2 - 0.05, tt.c2 + 0.45) * (t < tt.d1 ? 1 : 0);
      A.visible = kAv > 0.01; A.position.copy(P); A.scale.setScalar(Math.max(0.001, pop(kAv)));
      A.rotation.z = t > tt.ciclista ? -0.04 * Math.sin(t * 1.3) : 0;
      helice.rotation.x = t > tt.ciclista - 0.3 ? (t - tt.ciclista) * 2.2 * 2 * PI : 0;
      mostrar(r1979, janela(t, tt.c2 + 0.05, tt.ciclista, 0.25, 0.35), P.clone().add(V(0, 7.2, 0)));
      const kTerras = janela(t, tt.ingl - 0.05, tt.pedal, 0.25, 0.35);
      mostrar(rIng, kTerras, V(3, 3, 1.5)); mostrar(rFra, kTerras, V(165, 5, 0));
      const kRegua = janela(t, tt.trinta - 0.1, tt.d1 - 0.1, 0.3, 0.05);
      mRegua.opacity = kRegua; regua.visible = kRegua > 0.01; regua.scale.set(1, 1, Math.max(0.001, CS(kRegua)));
      mostrar(r30, kRegua, P.clone().add(V(1.5, ASA_Y + 2.0, 0)));
      mostrar(r32, janela(t, tt.quilos - 0.05, tt.d1 - 0.05, 0.25, 0.05), P.clone().add(V(0.3, 2.5, 0)));

      // ---------- a subida: régua, temperaturas, nuvens, jato, gelo e bafo ----------
      const kRA = janela(t, tt.d1 + 0.3, tt.e1 - 0.05, 0.4, 0.05);
      mAlt.opacity = kRA; regAlt.visible = kRA > 0.01;
      const hAtual = altura(t);
      rKm.forEach((sp, i) => { const y = (i + 1) * KM; const k = kRA * (1 - ease(t, tt.d2 + 0.3, tt.d2 + 0.8)) * clamp(1.4 - Math.abs(y - hAtual - 0.8) / 7); mostrar(sp, k, V(RX + 0.5, y + 0.22, RZ)); });
      const iT = Math.round(clamp(hAtual / KM, 0, 10));
      const kTemp = janela(t, tt.esfria - 0.15, tt.e1 - 0.05, 0.25, 0.05);
      rTemp.forEach((sp, i) => mostrar(sp, i === iT ? kTemp : 0, V(0.15, hAtual + 2.2, 0.4)));
      mostrar(rTaxa, janela(t, tt.seis - 0.1, tt.d2 + 0.3, 0.25, 0.3), V(0.15, hAtual + 2.6, 0.4));
      const kNuv = janela(t, tt.d1 + 0.3, tt.e1 - 0.05, 0.5, 0.05);
      mNuvem.opacity = 0.85 * kNuv; nuvens.forEach((n) => { n.visible = kNuv > 0.01; });
      const Jp = posJato(t);
      J.visible = t > tt.d2 - 0.5 && t < tt.cinq + 0.5; J.position.copy(Jp);
      rastros.forEach((r) => { const x0 = -400, x1 = Jp.x - 19; r.visible = J.visible && x1 > x0; r.scale.set(Math.max(0.01, x1 - x0), 1, 1); r.position.set((x0 + x1) / 2, JY - 1.8, JZ + r.userData.z); });
      mRastro.opacity = 0.6 * (1 - ease(t, tt.cinq - 0.2, tt.cinq + 0.5));
      cristais.forEach((s, i) => {
        const a = hash(i) * 2 * PI, r = 0.45 + 0.55 * hash(i * 3.3), y = 0.1 + 1.7 * hash(i * 5.7);
        s.visible = kGelo > 0.01; s.position.set(M.x + Math.cos(a + t * 0.3) * r, M.y + y, M.z + Math.sin(a + t * 0.3) * r);
        s.scale.setScalar(0.04 + 0.04 * hash(i * 7.1));
      });
      mCristal.opacity = 0.9 * kGelo;
      const kBafo = janela(t, tt.cinq + 0.2, tt.e1 - 0.05, 0.3, 0.05);
      bafo.forEach((s, i) => { const u = ((t * 0.8 + i / bafo.length) % 1); s.visible = kBafo > 0.01; s.position.set(M.x + 0.05, M.y + 1.47 + 0.2 * u, M.z + 0.28 + 0.6 * u); s.scale.setScalar(0.12 + 0.35 * u); });
      mBafo.opacity = 0.5 * kBafo;
      const kFino = janela(t, tt.fino - 0.1, tt.e1 - 0.05, 0.3, 0.05);
      arFino.forEach((s, i) => { s.visible = kFino > 0.01; s.position.copy(M).add(V(0, 0.85, 0)).add(s.userData.d.clone().multiplyScalar(1 + 0.08 * Math.sin(t * 2 + i))); });
      mArPonto.opacity = Math.max(kFino, 0);
      mostrar(rFino, kFino, M.clone().add(V(0.15, 2.6, 0.4)));

      // ---------- Titã ----------
      mostrar(rTita, janela(t, tt.tita - 0.05, tt.saturno - 0.15, 0.25, 0.3), V(2.8, 1.4, -2.5));
      const kMini = janela(t, tt.saturno - 0.15, tt.e2 + 0.3, 0.35, 0.4);
      gMini.visible = kMini > 0.01; gMini.scale.setScalar(Math.max(0.001, pop(kMini)));
      mats.forEach((mm) => { mm.opacity = kMini; });
      anel.material.opacity = 0.75 * kMini;
      const aT = t * 0.9; titaMini.position.set(3.3 * Math.cos(aT), 3.3 * Math.sin(aT) * Math.sin(0.45), 3.3 * Math.sin(aT) * Math.cos(0.45));
      mostrar(rSat, kMini, MINI.clone().add(V(0, 2.4, 0)));
      mostrar(rTitaMini, kMini, titaMini.getWorldPosition(V(0, 0, 0)).add(V(0, 0.55, 0)));
      // o ar: a caixa da Terra e a do Titã (4 vezes mais pontinhos)
      const kCx = janela(t, tt.e2 - 0.05, tt.pesa + 0.2, 0.3, 0.4);
      for (const c of [cxTerra, cxTita]) {
        c.g.visible = kCx > 0.01; c.g.scale.setScalar(Math.max(0.001, pop(kCx)));
        c.pts.forEach((s, i) => { const f = s.userData.f; s.position.set((f[0] - 0.5) * 0.78 + 0.03 * Math.sin(t * 3 + i), (f[1] - 0.5) * 0.78 + 0.03 * Math.cos(t * 2.6 + i), (f[2] - 0.5) * 0.78); });
      }
      mCaixa.opacity = 0.12 * kCx; mArestas.opacity = 0.35 * kCx; mMoldura.opacity = kCx; mMoldura.depthWrite = kCx > 0.95;
      if (kCx > 0.01 && kFino < 0.01) mArPonto.opacity = kCx;
      mostrar(rTerra, kCx, CXT.clone().add(V(0, 0.68, 0)));
      mostrar(r4x, kCx * ease(t, tt.denso - 0.2, tt.denso + 0.2), CXTI.clone().add(V(0, 0.72, 0)));
      // o peso: a seta vermelha encolhe para um sétimo
      const kSeta = janela(t, tt.pesa - 0.05, tt.asas - 0.1, 0.25, 0.35);
      seta.visible = kSeta > 0.01; mSeta.opacity = kSeta;
      const L = lerp(1.1, 1.1 / 7, ease(t, tt.pesa + 0.3, tt.pesa + 1.0));
      seta.position.set(M.x + 0.75, M.y + 1.05, M.z + 0.35);
      hasteSeta.scale.set(1, L, 1); hasteSeta.position.y = -L / 2; pontaSeta.position.y = -L - 0.12;
      mostrar(rSetimo, kSeta * ease(t, tt.pesa + 0.5, tt.pesa + 0.9), V(M.x + 0.95, M.y + 1.4, M.z + 0.35));

      // ---------- a câmera que segue ----------
      if (t >= tt.ciclista && t < tt.d1) seguir(t, P.clone(), SEG_AVIAO, tt.ciclista, 0.6);
      else if (t >= tt.d1 && t < tt.e1) seguir(t, V(0, hAtual, 0), SEG_SOBE, tt.d1, 0);
      else if (t >= tt.voa - 0.1) seguir(t, M.clone(), SEG_VOO, tt.voa - 0.1, 0.7);
      camera.getWorldQuaternion(camQ);

      // ---------- registros para a conferência ----------
      const C = M.clone().add(V(0, 0.8, 0));
      registrar('mascote', noAviao ? P.clone().add(V(0, 1.1, 0)) : C, noAviao ? 0.9 : 0.95, true);
      if (!noAviao) {
        registrar('bracos', M.clone().add(V(0, 0.88, 0)), 0.75, true);
        registrar('peito', M.clone().add(V(0, 0.86, 0.23)), 0.28, true);
        registrar('pernas', M.clone().add(V(0, 0.3, 0)), 0.38, true);
      }
      if (G.visible) registrar('passaro', Gp, 0.55, true);
      if (kMus > 0.2) registrar('musculo', Gp.clone().add(V(0, -0.02, 0.12)), 0.2, true);
      if (A.visible) {
        registrar('aviao', P.clone().add(V(0, 1.4, 0)), 2.2, true);
        registrar('asas', P.clone().add(V(0, ASA_Y, 0)), 5, true);
        if (t > tt.ciclista - 0.3) registrar('mar', V(Math.max(P.x + 8, 16), -6, 0), 5, true);
        if (kRegua > 0.2) registrar('regua', P.clone().add(V(1.45, ASA_Y + 0.4, 0)), 5, true);
      }
      if (t > tt.quilos - 0.1 && A.visible) registrar('peso', P.clone().add(V(0.3, 2.5, 0)), 0.8, true);
      if (kRA > 0.2) registrar('altura', V(RX, hAtual + 0.8, RZ), 1.0, true);
      if (kTemp > 0.2) registrar('termometro', V(0.15, hAtual + 2.2, 0.4), 0.45, true);
      if (J.visible) registrar('jato', Jp, 9, true);
      if (kGelo > 0.2 || kFino > 0.2) registrar('frio', C, 0.95, true);
      if (kTita > 0.4) registrar('tita', V(2.5, 0.2, -1), 2.5, true);
      if (kMini > 0.2) registrar('saturno', MINI, 1.6, true);
      if (kCx > 0.2) registrar('ar', V(0, 1.05, 0.3), 1.1, true);
      if (kSeta > 0.2) registrar('peso2', V(M.x + 0.75, M.y + 0.6, M.z + 0.35), 0.5, true);
      if (kMemb > 0.2) registrar('asasbraco', C, 1.1, true);
    },
  };
}
