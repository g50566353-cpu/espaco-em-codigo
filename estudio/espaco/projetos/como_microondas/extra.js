// "Como funciona o micro-ondas": o forno em corte, o magnetron, as ondas, a porta, o prato, o chocolate,
// a comida em corte, o gelo e o garfo são desenhados aqui. O plano.json só tem a câmera, os sons e os nomes
// (eventos falsos) que a conferência cobra.
//
// Um palco só: o forno com a frente (+z) virada para a câmera. A cavidade vai de x -1.7 a 1.7, y -1.1 a 1.1,
// z -1.6 a 1.6 (1 unidade = 10 cm). À direita (x 1.7 a 2.9) fica o compartimento do magnetron, aberto na
// frente (corte). O magnetron fica em (2.3, -0.25, -0.4); o guia de ondas sobe e entra na cavidade pela
// parede da direita em (1.7, 0.8, -0.4). A porta tem a dobradiça na esquerda e fica aberta, menos no C2.
//
// Tudo é função de t (os quadros saem em qualquer ordem). No gancho só existe o magnetron com o chocolate;
// no "micro-ondas" (A2) as paredes chegam em volta dele.
//
// A maquete é ilustrativa e não está em escala: as ondas, as moléculas e as cores do calor são exageradas.
import { kit } from '../como_aviao/hangar.js';
import { CURVAS } from '../../camera.js';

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
    a1: 'A1', radar: 'A1:radar', choc: 'A1:chocolate', derrete: 'A1:derreteu',
    a2: 'A2', micro: 'A2:micro', caixa: 'A2:caixa', fogo: 'A2:fogo',
    b1: 'B1', magn: 'B1:magnetron', ondas: 'B1:ondas',
    b2: 'B2', viram: 'B2:viram', cinco: 'B2:cinco', seg: 'B2:segundo',
    b3: 'B3', agua: 'B3:agua', gira3: 'B3:gira', sacode: 'B3:sacode', calor: 'B3:calor',
    c1: 'C1', metal: 'C1:metal', batem: 'C1:batem', presas: 'C1:presas',
    c2: 'C2', porta: 'C2:porta', furos: 'C2:furinhos', mm: 'C2:milimetro', onda: 'C2:onda', doze: 'C2:doze', passa: 'C2:passa', luz: 'C2:luz',
    d1: 'D1', pontos: 'D1:pontos', frios: 'D1:frios', prato: 'D1:prato', gira: 'D1:gira',
    d2: 'D2', tire: 'D2:tire', ponha: 'D2:ponha', manchas: 'D2:manchas', seis: 'D2:seis', conta: 'D2:conta', veloc: 'D2:velocidade',
    e1: 'E1', dentro: 'E1:dentro', entram: 'E1:entram', dois: 'E1:dois', meio: 'E1:meio',
    e2: 'E2', gelo: 'E2:gelo', desc: 'E2:descongelar', liga: 'E2:liga',
    f1: 'F1', ponta: 'F1:ponta', energia: 'F1:energia', faiscas: 'F1:faiscas',
    q1: 'Q1', faisca: 'Q1:faisca', comenta: 'Q1:comenta', fim: 'fim',
  })) tt[n] = T(v);

  // ---------- o estúdio: fundo escuro, piso e luzes ----------
  scene.children.filter((o) => o.isPoints).forEach((o) => { o.visible = false; });
  scene.children.filter((o) => o.isAmbientLight).forEach((o) => { o.intensity = 0.12; });
  const fundo = tela(1024, 512, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#05070C'); gr.addColorStop(0.45, '#0E1420'); gr.addColorStop(0.52, '#141B28'); gr.addColorStop(1, '#06080C');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
  });
  fundo.mapping = THREE.EquirectangularReflectionMapping; scene.background = fundo;
  const amb = tela(512, 256, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#3A4458'); gr.addColorStop(0.5, '#2A3142'); gr.addColorStop(1, '#0B0D12');
    g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = '#FFF0DC'; for (let i = 0; i < 6; i++) g.fillRect(40 + i * 80, 30, 40, 10);
  });
  amb.mapping = THREE.EquirectangularReflectionMapping; scene.environment = amb;
  scene.add(new THREE.HemisphereLight(0xc8d6f0, 0x2a2420, 0.55));
  const key = new THREE.DirectionalLight(0xfff0e0, 1.5); key.position.set(-6, 10, 12); scene.add(key);
  const rim = new THREE.DirectionalLight(0x9db8ff, 0.5); rim.position.set(8, 16, -10); scene.add(rim);
  const lampada = new THREE.PointLight(0xffd9a0, 0, 0, 2); lampada.position.set(-1.2, 0.3, 1.1); scene.add(lampada);   // a luz de dentro do forno
  const texPiso = radial([[0, 'rgba(70,82,104,1)'], [0.5, 'rgba(30,36,48,1)'], [1, 'rgba(8,10,14,1)']], 256);
  const piso = malha(new THREE.CircleGeometry(14, 64), mat('#FFFFFF', { map: texPiso, roughness: 0.35, metalness: 0.2 }), scene, [0.6, -1.42, 0]);
  piso.rotation.x = -PI / 2;

  // ---------- cores e texturas ----------
  const CIANO = new THREE.Color('#5FD4FF'), OURO = new THREE.Color('#FFC94A'), VERM = new THREE.Color('#FF4A3A'), AZUL = new THREE.Color('#3A8DFF'), BRANCO = new THREE.Color('#FFFFFF');
  const texPonto = radial([[0, 'rgba(255,255,255,1)'], [0.35, 'rgba(255,255,255,0.8)'], [1, 'rgba(255,255,255,0)']]);
  const texChoc = tela(256, 128, (g, w, h) => {
    g.fillStyle = '#5A3420'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#3A2012'; g.lineWidth = 6; for (let x = 0; x <= w; x += w / 6) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, h); g.stroke(); }
    g.beginPath(); g.moveTo(0, h / 2); g.lineTo(w, h / 2); g.stroke();
    g.fillStyle = 'rgba(255,220,180,0.08)'; for (let x = 0; x < w; x += w / 6) g.fillRect(x + 6, 6, w / 6 - 14, 8);
  });
  const texComida = tela(256, 256, (g, w, h) => {
    const faixas = ['#E8B04A', '#C9472E', '#F2D27A', '#B83A26', '#E8B04A', '#C9472E', '#F0C460'];
    faixas.forEach((c, i) => { g.fillStyle = c; g.fillRect(0, (i * h) / faixas.length, w, h / faixas.length + 1); });
    for (let i = 0; i < 1500; i++) { g.fillStyle = `rgba(${Math.random() < 0.5 ? '90,30,10' : '255,240,200'},${(Math.random() * 0.15).toFixed(3)})`; g.fillRect(Math.random() * w, Math.random() * h, 3, 2); }
  });
  // a porta: chapa escura com furinhos (os furos ficam transparentes)
  const texMalha = tela(512, 320, (g, w, h) => {
    g.fillStyle = 'rgba(16,18,22,0.78)'; g.fillRect(0, 0, w, h);
    g.globalCompositeOperation = 'destination-out';
    for (let y = 6; y < h; y += 11) for (let x = (Math.floor(y / 11) % 2) * 5.5 + 6; x < w; x += 11) { g.beginPath(); g.arc(x, y, 3.6, 0, 2 * PI); g.fill(); }
    g.globalCompositeOperation = 'source-over';
  });
  // o desenho das ondas paradas no chão: quente (vermelho) e frio (azul), a cada 6 cm (0.6)
  const kOnda = (2 * PI) / 1.2;
  const padrao = (quente) => tela(512, 512, (g, w, h) => {
    const img = g.createImageData(w, h);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const x = -1.7 + (3.4 * i) / w, z = -1.6 + (3.2 * j) / h;
      const I = Math.pow(Math.cos(kOnda * x) * Math.cos(kOnda * z), 2);
      const o = (j * w + i) * 4;
      if (quente) { img.data[o] = 255; img.data[o + 1] = 74; img.data[o + 2] = 58; img.data[o + 3] = Math.round(255 * Math.pow(I, 1.6)); }
      else { img.data[o] = 58; img.data[o + 1] = 141; img.data[o + 2] = 255; img.data[o + 3] = Math.round(255 * Math.pow(1 - I, 2.2) * 0.9); }
    }
    g.putImageData(img, 0, 0);
  });
  // o corte da comida: só a borda quente (2 cm) e depois tudo quente
  const corte = (tudo) => tela(512, 214, (g, w, h) => {
    g.fillStyle = tudo ? '#FF7A3A' : '#3A8DFF'; g.fillRect(0, 0, w, h);
    if (!tudo) {
      const b = Math.round(w * (0.2 / 1.2));
      const borda = (x0, y0, x1, y1) => { const gr = g.createLinearGradient(x0, y0, x1, y1); gr.addColorStop(0, '#FF4A3A'); gr.addColorStop(0.7, '#FF8A3A'); gr.addColorStop(1, 'rgba(255,138,58,0)'); return gr; };
      g.fillStyle = borda(0, 0, b, 0); g.fillRect(0, 0, b, h);
      g.fillStyle = borda(w, 0, w - b, 0); g.fillRect(w - b, 0, b, h);
      g.fillStyle = borda(0, 0, 0, b); g.fillRect(0, 0, w, b);
      g.fillStyle = borda(0, h, 0, h - b); g.fillRect(0, h - b, w, b);
    } else {
      const gr = g.createRadialGradient(w / 2, h / 2, 10, w / 2, h / 2, w / 2); gr.addColorStop(0, '#FF9A4A'); gr.addColorStop(1, '#FF4A3A'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    }
  });

  // um rótulo de texto (os números são dourados)
  function rotulo(linhas, cor = '#FFC94A', alto = 0.22) {
    const L = Array.isArray(linhas) ? linhas : [linhas];
    const FONTE = 'bold 104px "Inter", "Helvetica Neue", Arial, sans-serif';
    const med = document.createElement('canvas').getContext('2d'); med.font = FONTE;
    const largura = Math.max(...L.map((s) => med.measureText(s).width)) + 80;
    const tx = tela(Math.ceil(largura), 160 * L.length, (g, w, h) => {
      g.font = FONTE; g.textAlign = 'center'; g.textBaseline = 'middle';
      L.forEach((s, i) => { g.lineWidth = 16; g.strokeStyle = 'rgba(4,6,12,0.9)'; g.strokeText(s, w / 2, 80 + i * 160); g.fillStyle = cor; g.fillText(s, w / 2, 80 + i * 160); });
    });
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tx, transparent: true, depthTest: false, depthWrite: false, opacity: 0 }));
    sp.scale.set((alto * largura) / 160, alto * L.length, 1); sp.renderOrder = 20; sp.userData.base = sp.scale.clone(); scene.add(sp); return sp;
  }
  const mostrarRotulo = (sp, k, pos) => { sp.visible = k > 0.01; sp.material.opacity = k; if (pos) sp.position.copy(pos); sp.scale.copy(sp.userData.base).multiplyScalar(0.6 + 0.4 * pop(k)); };

  // ---------- materiais ----------
  const lado2 = (o) => ({ side: THREE.DoubleSide, ...o });
  const mInox = mat('#B4BBC6', lado2({ roughness: 0.45, metalness: 0.75 }));
  const mCasca = mat('#E6E9ED', lado2({ roughness: 0.5, metalness: 0.05 }));
  const mPreto = mat('#1B1D22', lado2({ roughness: 0.5 }));
  const mAlu = mat('#C8CED6', lado2({ roughness: 0.35, metalness: 0.75 }));
  const mCobreM = mat('#C07A45', lado2({ roughness: 0.35, metalness: 0.7 }));
  const mFerrite = mat('#33363C', lado2({ roughness: 0.75, metalness: 0.15 }));
  const mLatao = mat('#D9B35A', lado2({ roughness: 0.3, metalness: 0.8 }));
  const mGuia = mat('#C8CED6', { roughness: 0.3, metalness: 0.6, transparent: true, opacity: 0.28, depthWrite: false, side: THREE.DoubleSide });
  const mVidro = mat('#CFEFFF', { roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.32, depthWrite: false });
  const mChoc = mat('#FFFFFF', { map: texChoc, roughness: 0.55 });
  const mComida = mat('#FFFFFF', { map: texComida, roughness: 0.7 });
  const mMalha = new THREE.MeshStandardMaterial({ map: texMalha, transparent: true, roughness: 0.4, metalness: 0.5, side: THREE.DoubleSide, depthWrite: false });
  [mInox, mCobreM, mLatao, mChoc, mComida, mAlu].forEach((m) => { m.emissive = new THREE.Color('#000000'); });

  // ---------- o magnetron (no compartimento da direita) ----------
  const MG = V(2.3, -0.25, -0.4);
  const gMag = grupo(scene, [MG.x, MG.y, MG.z]);
  const nucleo = malha(new THREE.CylinderGeometry(0.2, 0.2, 0.5, 32), mCobreM, gMag);
  for (let i = 0; i < 8; i++) malha(new THREE.BoxGeometry(0.66, 0.018, 0.66), mAlu, gMag, [0, -0.2 + i * 0.057, 0]);   // as aletas de resfriar
  malha(new THREE.CylinderGeometry(0.27, 0.27, 0.07, 32), mFerrite, gMag, [0, 0.29, 0]);
  malha(new THREE.CylinderGeometry(0.27, 0.27, 0.07, 32), mFerrite, gMag, [0, -0.29, 0]);
  malha(new THREE.CylinderGeometry(0.06, 0.07, 0.2, 16), mLatao, gMag, [0, 0.42, 0]);
  const domo = malha(new THREE.SphereGeometry(0.085, 20, 12), mLatao, gMag, [0, 0.53, 0]);
  const ANT = V(MG.x, MG.y + 0.55, MG.z);
  const brilhoMag = new THREE.Sprite(new THREE.SpriteMaterial({ map: texPonto, color: new THREE.Color('#FF9A3A'), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 }));
  brilhoMag.position.copy(MG); brilhoMag.scale.setScalar(1.6); scene.add(brilhoMag);

  // ---------- a caixa: paredes que chegam no "micro-ondas" ----------
  // cada parede é um grupo com a casca branca de fora e o inox de dentro
  const paredes = [];
  const parede = (sai, ordem) => { const g = grupo(scene); paredes.push({ g, sai, ordem }); return g; };
  const plano = (w, h, m, pai, pos, rot) => { const me = malha(new THREE.PlaneGeometry(w, h), m, pai, pos); if (rot) me.rotation.set(rot[0], rot[1], rot[2]); return me; };
  const XC = 0.55, LC = 4.8;                                     // o centro e a largura da casca (x -1.85 a 2.95)
  { const g = parede(V(0, 0, -1), 0); malha(new THREE.BoxGeometry(LC, 2.5, 0.1), mCasca, g, [XC, 0, -1.7]); plano(3.4, 2.2, mInox, g, [0, 0, -1.595]); }
  { const g = parede(V(0, 1, 0), 1); malha(new THREE.BoxGeometry(LC, 0.1, 3.4), mCasca, g, [XC, 1.2, -0.05]); plano(3.4, 3.2, mInox, g, [0, 1.095, 0], [PI / 2, 0, 0]); }
  { const g = parede(V(0, -1, 0), 2); malha(new THREE.BoxGeometry(LC, 0.1, 3.4), mCasca, g, [XC, -1.2, -0.05]); plano(3.4, 3.2, mInox, g, [0, -1.095, 0], [-PI / 2, 0, 0]);
    for (const [x, z] of [[-1.6, -1.5], [2.8, -1.5], [-1.6, 1.4], [2.8, 1.4]]) malha(new THREE.CylinderGeometry(0.09, 0.11, 0.1, 16), mPreto, g, [x, -1.3, z]); }
  { const g = parede(V(-1, 0, 0), 3); malha(new THREE.BoxGeometry(0.1, 2.5, 3.4), mCasca, g, [-1.8, 0, -0.05]); plano(3.2, 2.2, mInox, g, [-1.695, 0, 0], [0, PI / 2, 0]); }
  { const g = parede(V(1, 0, 0), 4); malha(new THREE.BoxGeometry(0.1, 2.5, 3.4), mCasca, g, [2.9, 0, -0.05]);
    // a divisória (a parede da direita da cavidade), com a janela do guia de ondas
    malha(new THREE.BoxGeometry(0.04, 2.2, 3.2), mInox, g, [1.72, 0, 0]);
    plano(0.3, 0.3, basico('#0A0C10'), g, [1.695, 0.8, -0.4], [0, -PI / 2, 0]);
    // o guia de ondas (meio transparente, para as ondas aparecerem lá dentro)
    malha(new THREE.BoxGeometry(0.32, 0.72, 0.32), mGuia, g, [MG.x, 0.56, MG.z]);
    malha(new THREE.BoxGeometry(0.78, 0.3, 0.32), mGuia, g, [2.08, 0.8, MG.z]);
    // o painel da frente do compartimento, com o visor
    malha(new THREE.BoxGeometry(0.2, 2.3, 0.06), mPreto, g, [2.8, 0, 1.6]);
    for (let i = 0; i < 6; i++) malha(new THREE.BoxGeometry(0.12, 0.08, 0.03), mat('#3A3F48', { roughness: 0.6 }), g, [2.8, 0.25 - i * 0.16, 1.64]);
  }
  const mVisor = basico('#3AFF8A', { transparent: true, opacity: 0.25 });
  const visor = plano(0.14, 0.1, mVisor, paredes[4].g, [2.8, 0.55, 1.635]);
  paredes.forEach((p) => { p.base = p.g.position.clone(); });

  // a porta: dobradiça na esquerda; o grupo de fora voa com as paredes, o de dentro gira
  const gPortaFora = grupo(scene); const gPorta = grupo(gPortaFora, [-1.85, 0, 1.64]);
  const PW = 3.7, PH = 2.4;
  malha(new THREE.BoxGeometry(PW, 0.22, 0.06), mPreto, gPorta, [PW / 2, PH / 2 - 0.11, 0]);
  malha(new THREE.BoxGeometry(PW, 0.22, 0.06), mPreto, gPorta, [PW / 2, -PH / 2 + 0.11, 0]);
  malha(new THREE.BoxGeometry(0.22, PH, 0.06), mPreto, gPorta, [0.11, 0, 0]);
  malha(new THREE.BoxGeometry(0.22, PH, 0.06), mPreto, gPorta, [PW - 0.11, 0, 0]);
  const janelaPorta = plano(PW - 0.44, PH - 0.44, mMalha, gPorta, [PW / 2, 0, 0]);
  malha(new THREE.BoxGeometry(0.06, 0.9, 0.08), mAlu, gPorta, [PW - 0.18, 0, 0.08]);   // a alça
  paredes.push({ g: gPortaFora, sai: V(0, 0, 1), ordem: 5, base: gPortaFora.position.clone() });

  // ---------- o prato giratório e a comida ----------
  const gPratoFora = grupo(scene); const gPrato = grupo(gPratoFora, [0, -1.03, 0]);
  malha(new THREE.CylinderGeometry(1.3, 1.3, 0.04, 64), mVidro, gPrato);
  malha(new THREE.TorusGeometry(0.8, 0.03, 8, 48), mPreto, gPrato, [0, -0.05, 0]).rotation.x = PI / 2;
  const gComida = grupo(gPrato, [0, 0.02, 0]);
  const meiaTras = malha(new THREE.BoxGeometry(1.2, 0.5, 0.6), mComida, gComida, [0, 0.25, -0.3]);
  const gMeiaFrente = grupo(gComida); malha(new THREE.BoxGeometry(1.2, 0.5, 0.6), mComida, gMeiaFrente, [0, 0.25, 0.3]);
  const mCorteA = basico('#FFFFFF', { map: corte(false), transparent: true, opacity: 0 });
  const mCorteB = basico('#FFFFFF', { map: corte(true), transparent: true, opacity: 0 });
  const corteA = plano(1.2, 0.5, mCorteA, gComida, [0, 0.25, 0.003]); const corteB = plano(1.2, 0.5, mCorteB, gComida, [0, 0.25, 0.005]);
  const vapor = []; for (let i = 0; i < 5; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: texPonto, color: new THREE.Color('#F4F6FA'), transparent: true, depthWrite: false, opacity: 0 })); scene.add(s); vapor.push(s); }

  // o gelo e o garfo (também em cima do prato)
  const gGelo = grupo(gPrato, [0, 0.02, 0]);
  const mGelo = mat('#BFEFFF', { roughness: 0.1, metalness: 0.0, transparent: true, opacity: 0.55, depthWrite: false });
  malha(new THREE.BoxGeometry(0.8, 0.8, 0.8), mGelo, gGelo, [0, 0.4, 0]);
  malha(new THREE.BoxGeometry(0.5, 0.5, 0.5), mat('#EAFBFF', { transparent: true, opacity: 0.35, depthWrite: false }), gGelo, [0, 0.4, 0]);
  const mPoca = basico('#FF6A3A', { transparent: true, opacity: 0 });
  const poca = malha(new THREE.CircleGeometry(0.62, 40), mPoca, gGelo, [0, 0.005, 0]); poca.rotation.x = -PI / 2;
  const gGarfo = grupo(gPrato, [0, 0.04, 0]);
  const mGarfo = mat('#D8DDE4', { roughness: 0.2, metalness: 0.9 }); mGarfo.emissive = new THREE.Color('#000000');
  malha(new THREE.BoxGeometry(0.95, 0.04, 0.13), mGarfo, gGarfo, [-0.3, 0, 0]);
  malha(new THREE.BoxGeometry(0.2, 0.04, 0.24), mGarfo, gGarfo, [0.25, 0, 0]);
  const PONTAS = [-0.09, -0.03, 0.03, 0.09];
  for (const z of PONTAS) malha(new THREE.BoxGeometry(0.32, 0.035, 0.025), mGarfo, gGarfo, [0.5, 0, z]);
  const pontaW = (z) => V(0.66, -1.03 + 0.06, z);

  // ---------- os chocolates ----------
  // ---------- o personagem: o mascote do canal (cabeça quadrada, topete marrom, camisa azul, chave inglesa) ----------
  // Ele é o engenheiro do gancho, com o chocolate no bolso; depois fica ao lado do forno e acena no fim.
  const caixaRedonda = (w, h, d, r, seg = 6) => {
    const g = new THREE.BoxGeometry(w, h, d, seg, seg, seg), p = g.attributes.position, v = new THREE.Vector3(), c = new THREE.Vector3();
    const iw = w / 2 - r, ih = h / 2 - r, id = d / 2 - r;
    for (let i = 0; i < p.count; i++) {
      v.fromBufferAttribute(p, i); c.set(clamp(v.x, -iw, iw), clamp(v.y, -ih, ih), clamp(v.z, -id, id));
      v.sub(c); if (v.lengthSq() > 1e-9) v.normalize().multiplyScalar(r); c.add(v); p.setXYZ(i, c.x, c.y, c.z);
    }
    g.computeVertexNormals(); return g;
  };
  const gPessoa = grupo(scene);
  const mPele = mat('#EBC9A2', { roughness: 0.55 }), mCamisa = mat('#3A7BD5', { roughness: 0.6 }), mCalca = mat('#26324A', { roughness: 0.7 });
  const mCabelo = mat('#5A3418', { roughness: 0.6 }), mTenis = mat('#1E2228', { roughness: 0.6 }), mOlho = mat('#0B0C10', { roughness: 0.15 });
  const mBoca = basico('#8E1F25'), mBrilho = basico('#FFFFFF'), mFerramenta = mat('#C3C7CE', { roughness: 0.4, metalness: 0.5 });
  const perna = (x) => { const g = grupo(gPessoa, [x, 0.95, 0]); malha(caixaRedonda(0.26, 0.85, 0.28, 0.08), mCalca, g, [0, -0.45, 0]); malha(caixaRedonda(0.28, 0.12, 0.38, 0.05), mTenis, g, [0, -0.89, 0.05]); return g; };
  const pernaE = perna(-0.16), pernaD = perna(0.16);
  malha(caixaRedonda(0.78, 0.86, 0.46, 0.14), mCamisa, gPessoa, [0, 1.38, 0]);
  const braco = (x) => {
    const g = grupo(gPessoa, [x, 1.7, 0]);
    malha(caixaRedonda(0.2, 0.42, 0.22, 0.08), mCamisa, g, [0, -0.17, 0]);
    malha(caixaRedonda(0.17, 0.34, 0.18, 0.07), mPele, g, [0, -0.5, 0]);
    malha(caixaRedonda(0.2, 0.18, 0.2, 0.08), mPele, g, [0, -0.72, 0]);
    return g;
  };
  const bracoE = braco(-0.5), bracoD = braco(0.5);
  // a chave inglesa na mão direita dele (o lado esquerdo da tela)
  const gChave = grupo(bracoE, [0, -0.74, 0.1]); gChave.rotation.x = 0.75;
  malha(caixaRedonda(0.07, 0.6, 0.04, 0.02), mFerramenta, gChave, [0, 0.33, 0]);
  const bocaChave = malha(new THREE.TorusGeometry(0.09, 0.035, 10, 24, 1.6 * PI), mFerramenta, gChave, [0, 0.7, 0]); bocaChave.rotation.z = -0.3 * PI;
  const gCabeca = grupo(gPessoa, [0, 2.16, 0]); gCabeca.scale.setScalar(1.15);
  malha(caixaRedonda(0.62, 0.56, 0.56, 0.12), mPele, gCabeca);
  malha(caixaRedonda(0.66, 0.17, 0.6, 0.07), mCabelo, gCabeca, [0, 0.31, -0.01]);
  for (const x of [-0.13, 0.13]) {
    const o = malha(new THREE.SphereGeometry(0.065, 20, 14), mOlho, gCabeca, [x, 0.03, 0.27]); o.scale.set(1, 1.1, 0.55);
    malha(new THREE.SphereGeometry(0.018, 10, 8), mBrilho, gCabeca, [x + 0.02, 0.06, 0.305]);
    malha(caixaRedonda(0.13, 0.03, 0.03, 0.01), mCabelo, gCabeca, [x, 0.15, 0.285]);
  }
  const boca = malha(new THREE.TorusGeometry(0.065, 0.014, 8, 20, PI), mBoca, gCabeca, [0, -0.11, 0.282]); boca.rotation.z = PI;
  // o bolso com o chocolate, a mancha que escorre e as gotas
  malha(caixaRedonda(0.2, 0.2, 0.04, 0.02), mat('#2F68BA', { roughness: 0.7 }), gPessoa, [0.18, 1.58, 0.235]);
  const gChoc1 = grupo(gPessoa, [0.18, 1.7, 0.24]);
  malha(new THREE.BoxGeometry(0.15, 0.22, 0.05), mChoc, gChoc1);
  const mMarrom = mat('#4A2818', { roughness: 0.22 });
  const mancha1 = malha(new THREE.SphereGeometry(0.12, 16, 10), mMarrom, gPessoa, [0.18, 1.45, 0.235]);
  const gotas = []; for (let i = 0; i < 3; i++) { const g = malha(new THREE.SphereGeometry(0.03, 12, 8), mMarrom, gPessoa); g.visible = false; gotas.push(g); }
  const BOLSO = new THREE.Vector3();

  const gChoc2 = grupo(scene);
  malha(new THREE.BoxGeometry(2.8, 0.1, 0.4), mChoc, gChoc2);
  const XMANCHA = [-1.2, -0.6, 0, 0.6, 1.2];
  const mMancha = mat('#3A1E10', { roughness: 0.12, metalness: 0.1 }); mMancha.emissive = new THREE.Color('#FF7A2A');
  const manchas = XMANCHA.map((x) => { const m = malha(new THREE.SphereGeometry(0.17, 24, 12), mMancha, gChoc2, [x, 0.05, 0]); m.scale.set(1, 0.25, 1.1); return m; });
  const mRegua = basico('#FFC94A', { transparent: true, opacity: 0 });
  const gRegua = grupo(scene, [0, -0.86, 0.34]);
  malha(new THREE.BoxGeometry(0.6, 0.02, 0.02), mRegua, gRegua, [0.3, 0, 0]);
  malha(new THREE.BoxGeometry(0.02, 0.14, 0.02), mRegua, gRegua, [0, 0, 0]);
  malha(new THREE.BoxGeometry(0.02, 0.14, 0.02), mRegua, gRegua, [0.6, 0, 0]);

  // o desenho das ondas paradas no chão da cavidade
  const mQuente = basico('#FFFFFF', { map: padrao(true), transparent: true, opacity: 0, depthWrite: false });
  const mFrio = basico('#FFFFFF', { map: padrao(false), transparent: true, opacity: 0, depthWrite: false });
  plano(3.4, 3.2, mQuente, scene, [0, -1.088, 0], [-PI / 2, 0, 0]);
  plano(3.4, 3.2, mFrio, scene, [0, -1.086, 0], [-PI / 2, 0, 0]);

  // ---------- as ondas: pontos que correm por um caminho, balançando ----------
  function trilha(pts, { n = 260, cor = CIANO, tam = 0.11, pai = scene, plano: pl = V(0, 0, 1) } = {}) {
    const geo = new THREE.BufferGeometry(); const pos = new Float32Array(n * 3);
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const m = new THREE.PointsMaterial({ map: texPonto, color: cor, size: tam, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 });
    const P = new THREE.Points(geo, m); P.frustumCulled = false; P.visible = false; pai.add(P);
    const seg = []; let L = 0;
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], d = pts[i + 1].clone().sub(a), len = d.length(), tg = d.clone().normalize();
      let perp = new THREE.Vector3().crossVectors(tg, pl); if (perp.length() < 0.3) perp.crossVectors(tg, V(0, 1, 0)); perp.normalize();
      seg.push({ a, tg, len, perp, s0: L }); L += len;
    }
    const q = new THREE.Vector3();
    return {
      L,
      desenha(s0, s1, fase, amp, lam, op) {
        if (op <= 0.003 || s1 - s0 < 0.01) { P.visible = false; return; }
        P.visible = true; m.opacity = Math.min(1, op);
        let k = 0;
        for (let i = 0; i < n; i++) {
          const s = s0 + ((s1 - s0) * i) / (n - 1);
          while (k < seg.length - 1 && s > seg[k].s0 + seg[k].len) k++;
          const sg = seg[k], taper = Math.min(1, (s - s0) / 0.25, (s1 - s) / 0.25);
          q.copy(sg.a).addScaledVector(sg.tg, s - sg.s0).addScaledVector(sg.perp, amp * taper * Math.sin((2 * PI * s) / lam - fase));
          pos[i * 3] = q.x; pos[i * 3 + 1] = q.y; pos[i * 3 + 2] = q.z;
        }
        geo.attributes.position.needsUpdate = true;
      },
    };
  }
  const ENT = V(1.7, 0.8, -0.4);
  const tGuia = trilha([V(ANT.x, ANT.y + 0.03, ANT.z), V(ANT.x, 0.8, ANT.z), ENT], { n: 140 });
  const CAMINHOS = [
    [ENT, V(-1.7, 0.0, -0.2), V(0.6, 1.1, 0.6), V(1.7, -0.3, 1.0), V(-1.0, -1.1, 1.3)],
    [ENT, V(0.0, -1.1, -1.2), V(-1.7, 0.5, -0.6), V(0.3, 1.1, 0.3), V(1.7, -0.2, -1.2)],
    [ENT, V(-0.8, 1.1, 0.4), V(-1.7, -0.6, 1.1), V(0.9, -1.1, -0.6), V(1.7, 0.4, 0.6)],
  ];
  const tCav = CAMINHOS.map((c) => trilha(c, { n: 420 }));
  const QUIQUES = CAMINHOS.flatMap((c) => c.slice(1));
  const flashes = QUIQUES.map(() => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: texPonto, color: CIANO, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 })); s.visible = false; scene.add(s); return s; });
  const tGelo = trilha([V(-1.7, -0.62, 0.05), V(1.7, -0.62, 0.05)], { n: 200 });
  const tGarfo = PONTAS.map((z, i) => trilha([V(1.6, -0.1 + 0.15 * i, z * 6 + 0.2), pontaW(z)], { n: 90, tam: 0.07 }));

  // anéis de radar (o gancho)
  const geoAnel = new THREE.TorusGeometry(1, 0.02, 6, 96);
  const aneis = []; for (let i = 0; i < 6; i++) { const m = new THREE.Mesh(geoAnel, new THREE.MeshBasicMaterial({ color: CIANO, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 })); m.visible = false; scene.add(m); aneis.push(m); }

  // a seta do campo (vira de lado bilhões de vezes por segundo)
  const mSeta = basico('#FFC94A', { transparent: true, opacity: 0, depthWrite: false });
  const mSeta2 = basico('#FFC94A', { transparent: true, opacity: 0, depthWrite: false });
  const fazSeta = (m) => { const g = grupo(scene); malha(new THREE.CylinderGeometry(0.05, 0.05, 0.7, 12), m, g, [0, -0.15, 0]); malha(new THREE.ConeGeometry(0.15, 0.3, 16), m, g, [0, 0.35, 0]); return g; };
  const seta = fazSeta(mSeta), seta2 = fazSeta(mSeta2);
  const SETA = V(-0.75, 0.3, 0.9);

  // ---------- as lupas (vistas de perto, sempre viradas para a câmera) ----------
  function lupa(R, cor) {
    const g = grupo(scene);
    const mF = basico('#081019', { transparent: true, opacity: 0.95 });
    malha(new THREE.CircleGeometry(R, 64), mF, g);
    const mA = basico(cor, { transparent: true, opacity: 1 });
    malha(new THREE.TorusGeometry(R, 0.03, 8, 96), mA, g);
    const c = grupo(g, [0, 0, 0.01]);
    g.visible = false; return { g, c, R, mats: [mF, mA] };
  }
  const L1 = lupa(0.62, '#5FD4FF'); const L1P = V(-0.55, 0.1, 1.35);
  const L2 = lupa(0.78, '#5FD4FF'); const L2P = V(0.55, 0.25, 2.15);
  // o fio que liga a lupa ao que ela aumenta
  const fioLupa = (de, ate) => { const d = ate.clone().sub(de); const me = malha(new THREE.CylinderGeometry(0.008, 0.008, d.length(), 6), basico('#5FD4FF', { transparent: true, opacity: 0 }), scene); me.position.copy(de).addScaledVector(d, 0.5); me.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); return me; };
  const fio1 = fioLupa(V(-0.2, -0.5, 0.25), L1P);
  const fio2 = fioLupa(V(0.25, 0.15, 1.64), L2P);
  // as moléculas de água (na lupa 1)
  const mO = mat('#FF5A4A', { roughness: 0.4 }); mO.emissive = new THREE.Color('#000000');
  const mH = mat('#F4F6FA', { roughness: 0.4 });
  const MOL = [[-0.3, 0.28], [0.12, 0.32], [-0.38, -0.12], [0.02, -0.02], [0.36, 0.05], [-0.12, -0.36], [0.26, -0.3]];
  const moleculas = MOL.map(([x, y], i) => {
    const g = grupo(L1.c, [x, y, 0.05]);
    malha(new THREE.SphereGeometry(0.075, 20, 12), mO, g);
    for (const s of [-1, 1]) malha(new THREE.SphereGeometry(0.048, 16, 10), mH, g, [0.09 * Math.sin(s * 0.91), 0.09 * Math.cos(s * 0.91), 0]);
    const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: texPonto, color: new THREE.Color('#FF8A3A'), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 }));
    halo.scale.setScalar(0.35); halo.position.z = -0.02; g.add(halo);
    return { g, halo, fase: hash(i) * 0.5 };
  });
  const setaL = grupo(L1.c, [-0.5, 0, 0.04]);
  malha(new THREE.CylinderGeometry(0.02, 0.02, 0.3, 8), basico('#FFC94A'), setaL, [0, -0.05, 0]); malha(new THREE.ConeGeometry(0.06, 0.12, 12), basico('#FFC94A'), setaL, [0, 0.15, 0]);
  // a tela da porta de lado (na lupa 2): a chapa com furinhos, a onda que bate e volta, a luz que passa
  const XM = 0.12;
  const mChapa = basico('#AEB6C2');
  for (let y = -0.66; y < 0.66; y += 0.21) { const h = Math.min(0.16, 0.66 - y); malha(new THREE.BoxGeometry(0.05, h, 0.01), mChapa, L2.c, [XM, y + h / 2, 0.02]); }
  const FUROS_Y = []; for (let y = -0.66 + 0.16; y < 0.66; y += 0.21) FUROS_Y.push(y + 0.025);
  const tIda = trilha([V(-0.74, 0, 0.03), V(XM - 0.04, 0, 0.03)], { n: 160, pai: L2.c, tam: 0.06 });
  const tVolta = trilha([V(XM - 0.04, 0, 0.03), V(-0.74, 0, 0.03)], { n: 160, pai: L2.c, tam: 0.06 });
  const tLuz = FUROS_Y.slice(1, 6).map((y) => trilha([V(-0.6, y, 0.03), V(0.66, y, 0.03)], { n: 60, pai: L2.c, cor: OURO, tam: 0.05 }));
  const mChave = basico('#FFC94A', { transparent: true, opacity: 0 });
  const chave = grupo(L2.c, [0, 0.36, 0.03]);
  malha(new THREE.BoxGeometry(0.9, 0.012, 0.01), mChave, chave, [-0.25, 0, 0]);
  malha(new THREE.BoxGeometry(0.012, 0.08, 0.01), mChave, chave, [-0.7, -0.04, 0]);
  malha(new THREE.BoxGeometry(0.012, 0.08, 0.01), mChave, chave, [0.2, -0.04, 0]);

  // a entrada das ondas pela borda da comida (E1)
  const NENT = 42;
  const geoEnt = new THREE.BufferGeometry(); const posEnt = new Float32Array(NENT * 3); geoEnt.setAttribute('position', new THREE.BufferAttribute(posEnt, 3));
  const mEnt = new THREE.PointsMaterial({ map: texPonto, color: CIANO, size: 0.09, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 });
  const pEnt = new THREE.Points(geoEnt, mEnt); pEnt.frustumCulled = false; scene.add(pEnt);
  const mDois = basico('#FFC94A', { transparent: true, opacity: 0 });
  const dois = malha(new THREE.BoxGeometry(0.2, 0.02, 0.02), mDois, scene, [-0.5, -0.45, 0.03]);

  // as faíscas (F1 e Q1)
  const faiscas = []; for (let i = 0; i < 28; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: texPonto, color: new THREE.Color('#DDEBFF'), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 })); s.visible = false; scene.add(s); faiscas.push(s); }
  const brilhoPonta = new THREE.Sprite(new THREE.SpriteMaterial({ map: texPonto, color: new THREE.Color('#9FD8FF'), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 }));
  brilhoPonta.position.copy(pontaW(0)); scene.add(brilhoPonta);

  // os rótulos
  const rBilhoes = rotulo('5 bilhões / s', '#FFC94A', 0.17);
  const rMm = rotulo('1 mm', '#FFC94A', 0.12);
  const rDoze = rotulo('12 cm', '#FFC94A', 0.12);
  const rSeis = rotulo('6 cm', '#FFC94A', 0.15);
  const rConta = rotulo(['2 × 6 cm × 2,45 bilhões', '= 300 mil km/s'], '#FFC94A', 0.17);
  const rDois = rotulo('2 cm', '#FFC94A', 0.13);
  const rLiga = rotulo('LIGA', '#3AFF8A', 0.15);
  const rDesliga = rotulo('DESLIGA', '#8A93A3', 0.15);

  // ---------- os estados ----------
  // as paredes: longe antes do "micro-ondas", chegam uma de cada vez
  const kParede = (ordem) => (t) => 1 - ease(t, tt.micro - 0.15 + ordem * 0.09, tt.micro + 0.5 + ordem * 0.09);
  // o forno ligado (liga e desliga no descongelar)
  const pisca = (t) => (t < tt.desc ? 1 : (Math.floor((t - tt.desc) / 0.45) % 2 === 0 ? 1 : 0));
  const anguloPrato = (t) => (t < tt.d1 ? 0.45 * (t - tt.caixa) : t < tt.gira ? 0.45 * (tt.d1 - tt.caixa) : 0.45 * (tt.d1 - tt.caixa) + 1.1 * (t - tt.gira));
  const fasePhi = (t) => {                                        // a fase da seta: a frequência sobe de 1,2 para 12 por segundo
    let phi = 0; const a = tt.viram - 0.2, n = 24;
    if (t <= a) return 0;
    const dt = (t - a) / n; for (let i = 0; i < n; i++) { const s = a + (i + 0.5) * dt; phi += (1.2 + 10.8 * ease(s, tt.viram + 0.3, tt.seg)) * dt; }
    return 2 * PI * phi;
  };
  const camQ = new THREE.Quaternion();
  const MEIO = V(0, -0.75, 0);

  return {
    desenhar(t) {
      camera.getWorldQuaternion(camQ);
      aneis.forEach((a) => { a.visible = false; });

      // as paredes e a porta
      let kCaixa = 1;
      for (const p of paredes) {
        const k = kParede(p.ordem)(t);
        p.g.position.copy(p.base).addScaledVector(p.sai, 6 * k * k);
        p.g.visible = k < 0.995; kCaixa = Math.min(kCaixa, 1 - k);
      }
      const fecha = ease(t, tt.porta - 0.3, tt.porta + 0.4) * (1 - ease(t, tt.d1 - 0.2, tt.d1 + 0.4));
      gPorta.rotation.y = -1.45 * (1 - fecha);
      lampada.intensity = 2.5 * kCaixa;

      // o magnetron: acende no gancho, no "magnetron" e quando liga
      const on = pisca(t);
      const kMagD = janela(t, tt.a1 + 0.1, tt.choc, 0.3, 0.4) + janela(t, tt.magn - 0.1, tt.b2, 0.2, 0.4) + janela(t, tt.liga, tt.f1, 0.15, 0.3) * on;
      mCobreM.emissive.set('#FF8A3A').multiplyScalar(0.6 * Math.min(1, kMagD) + 0.15 * kCaixa * on);
      brilhoMag.material.opacity = 0.55 * Math.min(1, kMagD);
      mLatao.emissive.set('#5FD4FF').multiplyScalar(0.8 * (janela(t, tt.ondas - 0.1, tt.b2) + (t < tt.micro ? 0.6 : 0)));
      mVisor.opacity = 0.25 + 0.6 * on * kCaixa;

      // A1: o radar e o chocolate que derrete
      const kRadar = 1 - ease(t, tt.micro - 0.4, tt.micro);
      for (let i = 0; i < 4; i++) {
        const u = ((t / 1.1 + i / 4) % 1); const a = aneis[i];
        a.visible = kRadar > 0.01; a.position.copy(ANT); a.scale.setScalar(0.2 + 2.2 * u); a.quaternion.copy(camQ);
        a.material.opacity = 0.7 * kRadar * (1 - u) * Math.min(1, u * 4);
      }
      const kDerr = ease(t, tt.derrete - 0.35, tt.derrete + 0.6);
      gChoc1.scale.set(1 + 0.2 * kDerr, 1 - 0.45 * kDerr, 1 + 0.3 * kDerr);
      mChoc.roughness = lerp(0.55, 0.15, kDerr);
      mChoc.emissive.set('#FF8A3A').multiplyScalar(0.45 * janela(t, tt.choc, tt.micro, 0.2, 0.3));
      mancha1.visible = kDerr > 0.01; mancha1.scale.set(kDerr + 0.001, 1.5 * kDerr + 0.001, 0.25);
      gotas.forEach((g, i) => {
        const u = ((t - tt.derrete) / 0.9 + i / 3) % 1;
        g.visible = t > tt.derrete && t < tt.micro + 0.3;
        g.position.set(0.11 + i * 0.07, 1.4 - 1.3 * u * u, 0.25); g.scale.setScalar(1 - u * 0.5);
      });
      // o rapaz: entra andando, para ao lado do magnetron, olha o bolso; no fim vira para a câmera e acena
      const kAnda = ease(t, 0, tt.choc - 0.2);
      const andando = 1 - ease(t, tt.choc - 0.6, tt.choc - 0.2);
      gPessoa.position.set(lerp(5.0, 3.9, kAnda), -1.42 + 0.03 * Math.abs(Math.sin(t * 7)) * andando, 0.9);
      const kVira = ease(t, tt.choc - 0.5, tt.choc + 0.1), kOlhaCam = ease(t, tt.q1 - 0.2, tt.q1 + 0.4);
      gPessoa.rotation.y = lerp(lerp(-PI / 2, -0.35, kVira), 0.2, kOlhaCam);
      const passo = 0.5 * Math.sin(t * 7) * andando;
      pernaE.rotation.x = passo; pernaD.rotation.x = -passo; bracoE.rotation.x = -0.75 - 0.25 * passo;
      const kAceno = ease(t, tt.q1 - 0.1, tt.q1 + 0.35);
      bracoD.rotation.x = 0.8 * passo * (1 - kAceno); bracoD.rotation.z = kAceno * (2.5 + 0.35 * Math.sin(t * 9));
      gCabeca.rotation.x = 0.4 * janela(t, tt.derrete - 0.2, tt.micro, 0.2, 0.4);
      boca.scale.set(1, 1 - 2 * janela(t, tt.derrete, tt.micro, 0.2, 0.4), 1);
      gChoc1.getWorldPosition(BOLSO);

      // o prato e o que vai em cima dele
      const kPratoEm = ease(t, tt.caixa - 0.3, tt.caixa + 0.35);
      const kPratoFora = ease(t, tt.tire - 0.05, tt.tire + 0.6) * (1 - ease(t, tt.e1 - 0.45, tt.e1 + 0.15));
      gPratoFora.visible = kPratoEm > 0.01 && kPratoFora < 0.99;
      gPratoFora.position.set(0, 3 * (1 - kPratoEm) ** 2 + 0.8 * kPratoFora, 4 * kPratoFora * kPratoFora);
      gPrato.rotation.y = t < tt.tire + 0.6 ? anguloPrato(t) : 0;
      // a comida: some no "gelo"; no E1 volta cortada
      const kSaiComida = ease(t, tt.gelo - 0.55, tt.gelo - 0.1);
      gComida.visible = kSaiComida < 0.99; gComida.position.y = 0.02 + 3 * kSaiComida * kSaiComida;
      const kAbre = t > tt.e1 - 0.2 ? ease(t, tt.dentro - 0.35, tt.dentro + 0.25) : 0;
      gMeiaFrente.position.set(0.25 * kAbre, 0.9 * kAbre, 1.3 * kAbre); gMeiaFrente.rotation.x = -0.5 * kAbre;
      gMeiaFrente.visible = kAbre < 0.98;
      mCorteA.opacity = kAbre; mCorteB.opacity = kAbre * ease(t, tt.meio, tt.meio + 1.0);
      corteA.visible = corteB.visible = kAbre > 0.01;
      const kQuente = ease(t, tt.calor - 0.15, tt.calor + 0.5) * (1 - ease(t, tt.c1 + 0.5, tt.c1 + 1.5)) + 0.25 * janela(t, tt.fogo - 0.2, tt.b1, 0.2, 0.4);
      mComida.emissive.set('#FF5A2A').multiplyScalar(0.45 * kQuente);
      const kVapor = janela(t, tt.fogo - 0.2, tt.b1 + 0.2) + janela(t, tt.calor, tt.c1 + 0.6);
      vapor.forEach((s, i) => {
        const u = ((t / 1.6 + i / vapor.length) % 1);
        s.visible = kVapor > 0.01 && gComida.visible; s.position.set(-0.4 + 0.2 * i + 0.08 * Math.sin(t * 2 + i), -0.45 + 1.0 * u, 0.1 * Math.cos(i));
        s.scale.setScalar(0.25 + 0.35 * u); s.material.opacity = 0.35 * kVapor * Math.sin(PI * u);
      });
      // o gelo: chega no "gelo", sai no F1
      const kGeloEm = ease(t, tt.gelo - 0.3, tt.gelo + 0.3), kGeloSai = ease(t, tt.f1 - 0.35, tt.f1 + 0.1);
      gGelo.visible = kGeloEm > 0.01 && kGeloSai < 0.99; gGelo.position.y = 0.02 + 3 * (1 - kGeloEm) ** 2 + 3 * kGeloSai * kGeloSai;
      mPoca.opacity = 0.55 * ease(t, tt.desc, tt.liga + 0.5) * (0.6 + 0.4 * on);
      // o garfo: chega no F1
      const kGarfo = ease(t, tt.f1 - 0.1, tt.f1 + 0.45);
      gGarfo.visible = kGarfo > 0.01; gGarfo.position.y = 0.04 + 3 * (1 - kGarfo) ** 2;
      const kPonta = ease(t, tt.ponta - 0.1, tt.ponta + 0.3);
      mGarfo.emissive.set('#5FD4FF').multiplyScalar(0.35 * kPonta);

      // D2: o chocolate comprido e as manchas a cada 6 cm
      const kBarra = ease(t, tt.ponha - 0.2, tt.ponha + 0.35), kBarraSai = ease(t, tt.e1 - 0.5, tt.e1 - 0.05);
      gChoc2.visible = kBarra > 0.01 && kBarraSai < 0.99;
      gChoc2.position.set(0, -1.045 + 3 * (1 - kBarra) ** 2 + 3 * kBarraSai * kBarraSai, 0);
      manchas.forEach((m, i) => { const k = ease(t, tt.manchas + 0.12 * i, tt.manchas + 0.12 * i + 0.4); m.visible = k > 0.01; m.scale.set(k, 0.25 * k, 1.1 * k); });
      mMancha.emissive.set('#FF7A2A').multiplyScalar(0.5 + 0.2 * Math.sin(t * 5));
      const kRegua = janela(t, tt.seis - 0.1, tt.e1 - 0.5, 0.25, 0.3); mRegua.opacity = kRegua; gRegua.visible = kRegua > 0.01;
      mostrarRotulo(rSeis, kRegua, V(0.3, -0.66, 0.36));
      const kConta = janela(t, tt.conta - 0.05, tt.e1 - 0.4, 0.25, 0.3);
      mostrarRotulo(rConta, kConta, V(0.05, 0.25, 0.7));

      // D1: as ondas paradas no chão (frio em azul, quente em vermelho)
      const kPadrao = ease(t, tt.pontos - 0.3, tt.pontos + 0.3) * (1 - ease(t, tt.e1 - 0.5, tt.e1));
      mFrio.opacity = kPadrao * (0.55 + 0.45 * janela(t, tt.frios, tt.prato, 0.2, 0.4));
      mQuente.opacity = kPadrao * (0.5 + 0.5 * ease(t, tt.manchas - 0.4, tt.manchas + 0.2));

      // ---------- as ondas no forno ----------
      const ligado = kCaixa * on * (t > tt.f1 + 0.3 ? 0.5 : 1);
      const fase = 2 * PI * 1.3 * t;
      // B1: a onda nasce na antena e corre pelo guia
      const cabeca = (t - tt.ondas + 0.1) * 2.6;
      const kNasce = t > tt.ondas - 0.1 && t < tt.b2 + 0.5 ? 1 : 0;
      const kGuia = Math.max(0.35 * ligado * (t > tt.b1 ? 1 : 0.6), kNasce);
      tGuia.desenha(0, kNasce && t < tt.ondas + 0.6 ? clamp(cabeca, 0, tGuia.L) : tGuia.L, fase, 0.07, 0.25, t > tt.micro ? kGuia : 0);
      // a força das ondas na cavidade, por trecho
      let kCav = 0.35;
      if (t < tt.b1) kCav = 0.3; else if (t < tt.ondas) kCav = 0.12;
      else if (t < tt.b2) kCav = 0.9; else if (t < tt.b3) kCav = 0.85; else if (t < tt.c1) kCav = 0.4;
      else if (t < tt.c2) kCav = 1.0; else if (t < tt.d1) kCav = 0.35; else if (t < tt.e1) kCav = 0.25;
      else if (t < tt.e2) kCav = 0.3; else if (t < tt.f1) kCav = 0.3; else kCav = 0.35;
      const cabCav = t > tt.ondas && t < tt.ondas + 3 ? (t - tt.ondas - 0.35) * 3.2 : 99;
      tCav.forEach((tr, i) => {
        const ativa = i === 0 || t > tt.b2 - 0.2;
        tr.desenha(0, clamp(cabCav, 0, tr.L), fase + i * 1.7, 0.1, 0.4, ativa ? kCav * ligado : 0);
      });
      // C1: as ondas batem nas paredes (um brilho em cada quique) e o metal brilha
      const kBate = janela(t, tt.batem - 0.1, tt.c2, 0.15, 0.3);
      flashes.forEach((s, i) => {
        const u = ((t * 1.5 + hash(i)) % 1); s.visible = kBate > 0.01; s.position.copy(QUIQUES[i]);
        s.scale.setScalar(0.25 + 0.5 * u); s.material.opacity = kBate * (1 - u);
      });
      mInox.emissive.set('#5FD4FF').multiplyScalar(0.18 * janela(t, tt.metal - 0.1, tt.batem + 0.2, 0.2, 0.5) + 0.06 * kBate);

      // B2: a seta do campo virando
      const kSeta = janela(t, tt.viram - 0.1, tt.b3 + 0.3, 0.2, 0.3);
      const phi = fasePhi(t), freq = 1.2 + 10.8 * ease(t, tt.viram + 0.3, tt.seg);
      const borrado = clamp((freq - 5) / 4);
      const sinal = Math.sin(phi) >= 0 ? 1 : -1;
      seta.position.copy(SETA); seta.rotation.set(0, 0, sinal > 0 ? 0 : PI); seta.scale.setScalar(0.8 * pop(entre(t, tt.viram - 0.15, tt.viram + 0.2)) + 0.001);
      seta2.position.copy(SETA); seta2.rotation.set(0, 0, sinal > 0 ? PI : 0); seta2.scale.copy(seta.scale);
      mSeta.opacity = kSeta * (1 - 0.45 * borrado); mSeta2.opacity = kSeta * 0.55 * borrado;
      seta.visible = kSeta > 0.01; seta2.visible = kSeta > 0.01 && borrado > 0.01;
      mostrarRotulo(rBilhoes, janela(t, tt.cinco - 0.1, tt.b3 + 0.1, 0.2, 0.3), V(0.1, 0.78, 0.95));

      // B3: a lupa com a água da comida
      const kL1 = janela(t, tt.agua - 0.15, tt.c1 + 0.2, 0.3, 0.35);
      L1.g.visible = kL1 > 0.01; L1.g.position.copy(L1P); L1.g.quaternion.copy(camQ); L1.g.scale.setScalar(pop(kL1) + 0.001);
      fio1.material.opacity = 0.7 * kL1; fio1.visible = kL1 > 0.01;
      const kGiro = ease(t, tt.gira3 - 0.3, tt.gira3 + 0.2), kCalor = ease(t, tt.calor - 0.2, tt.calor + 0.4);
      const fL = 1.4;
      setaL.rotation.z = Math.sin(2 * PI * fL * t) >= 0 ? 0 : PI;
      moleculas.forEach((m, i) => {
        const tremo = kCalor * 0.03 * Math.sin(t * 31 + i * 7);
        m.g.rotation.z = (0.4 + 0.9 * kGiro) * Math.sin(2 * PI * fL * t + m.fase) + i * 0.7;
        m.g.position.x = MOL[i][0] + tremo; m.g.position.y = MOL[i][1] + kCalor * 0.03 * Math.cos(t * 27 + i * 5);
        m.halo.material.opacity = 0.85 * kCalor;
      });
      mO.emissive.set('#FF8A3A').multiplyScalar(0.5 * kCalor);

      // C2: a lupa da porta (a tela de lado)
      const kL2 = janela(t, tt.furos - 0.15, tt.d1 - 0.05, 0.3, 0.3);
      L2.g.visible = kL2 > 0.01; L2.g.position.copy(L2P); L2.g.quaternion.copy(camQ); L2.g.scale.setScalar(pop(kL2) + 0.001);
      fio2.material.opacity = 0.7 * kL2; fio2.visible = kL2 > 0.01;
      const kIda = ease(t, tt.onda - 0.2, tt.onda + 0.3);
      const cabIda = (t - tt.onda + 0.2) * 1.6;
      tIda.desenha(Math.max(0, cabIda - 2.0), clamp(cabIda, 0, 0.82), 2 * PI * 1.1 * t, 0.2, 0.8, kIda * kL2);
      const kVolta = ease(t, tt.passa - 0.15, tt.passa + 0.2);
      tVolta.desenha(0, clamp((t - tt.passa + 0.15) * 1.6, 0, 0.82), 2 * PI * 1.1 * t, 0.2, 0.8, kVolta * kL2);
      mChave.opacity = janela(t, tt.doze - 0.1, tt.passa + 0.4, 0.2, 0.3) * kL2;
      mostrarRotulo(rDoze, mChave.opacity, L2P.clone().add(V(-0.2, 0.42, 0.1).applyQuaternion(camQ)));
      mostrarRotulo(rMm, janela(t, tt.mm - 0.1, tt.onda + 0.6, 0.2, 0.3) * kL2, L2P.clone().add(V(0.45, -0.05, 0.1).applyQuaternion(camQ)));
      const kLuz = ease(t, tt.luz - 0.15, tt.luz + 0.25);
      tLuz.forEach((tr, i) => { const u = ((t - tt.luz) * 1.2 + i * 0.13) % 1; tr.desenha(0, 1.26, 2 * PI * 5 * t, 0.015, 0.06, kLuz * kL2 * (u >= 0 ? 1 : 0)); });

      // E1: as ondas entram só pela borda; o meio esquenta depois
      const kEnt = janela(t, tt.entram - 0.1, tt.meio + 0.4, 0.2, 0.4) * kAbre;
      pEnt.visible = kEnt > 0.01; mEnt.opacity = kEnt;
      for (let i = 0; i < NENT; i++) {
        const lado = i % 3, v = hash(i * 3.1), u = ((t * 0.9 + hash(i)) % 1), d = lerp(-0.4, 0.2, u);
        let x, y;
        if (lado === 0) { x = -0.6 + d; y = -0.98 + 0.46 * v; } else if (lado === 1) { x = 0.6 - d; y = -0.98 + 0.46 * v; } else { x = -0.55 + 1.1 * v; y = -0.5 - d; }
        posEnt[i * 3] = x; posEnt[i * 3 + 1] = y; posEnt[i * 3 + 2] = 0.03;
      }
      geoEnt.attributes.position.needsUpdate = true;
      const kDois = janela(t, tt.dois - 0.1, tt.meio + 0.3, 0.2, 0.3) * kAbre; mDois.opacity = kDois; dois.visible = kDois > 0.01;
      mostrarRotulo(rDois, kDois, V(-0.5, -0.33, 0.1));

      // E2: as ondas atravessam o gelo; o forno liga e desliga
      tGelo.desenha(0, tGelo.L, fase, 0.08, 0.4, 0.8 * on * janela(t, tt.gelo, tt.f1 - 0.2, 0.3, 0.3));
      const kLD = janela(t, tt.liga - 0.1, tt.f1, 0.15, 0.3);
      mostrarRotulo(rLiga, kLD * on, V(2.3, 0.75, 0.6)); mostrarRotulo(rDesliga, kLD * (1 - on), V(2.3, 0.75, 0.6));

      // F1: a energia junta nas pontas do garfo e solta faíscas
      const kJunta = janela(t, tt.energia - 0.15, tt.q1 + 0.3, 0.2, 0.5);
      tGarfo.forEach((tr, i) => tr.desenha(0, tr.L, fase * 1.4 + i, 0.05, 0.3, 0.9 * kJunta));
      brilhoPonta.material.opacity = 0.9 * kPonta * (0.6 + 0.4 * Math.sin(t * 20)); brilhoPonta.scale.setScalar(0.5 + 0.3 * kJunta);
      const kFaisca = ease(t, tt.faiscas - 0.1, tt.faiscas + 0.1) * (t < tt.q1 + 0.4 ? 1 : 0.6);
      const quadro = Math.floor(t * 24);
      faiscas.forEach((s, i) => {
        const z = PONTAS[i % 4], ativo = hash(quadro * 7 + i) < 0.55;
        const u = hash(quadro * 13 + i * 5);
        s.visible = kFaisca > 0.01 && ativo && gGarfo.visible;
        s.position.copy(pontaW(z)).add(V(0.05 + 0.3 * u, 0.04 + 0.35 * hash(quadro + i * 3), (hash(i + quadro * 2) - 0.5) * 0.3));
        s.scale.setScalar(0.03 + 0.07 * hash(quadro * 3 + i)); s.material.opacity = kFaisca;
      });

      // ---------- registros para a conferência ----------
      if (t < tt.c1 || t > tt.liga - 0.3) registrar('magnetron', MG, 0.45, true);
      if (t < tt.micro) registrar('chocolate', BOLSO, 0.3, true);
      if (t < tt.micro || t > tt.q1 - 0.5) registrar('pessoa', V(gPessoa.position.x, 0, gPessoa.position.z), 1.35, true);
      if (kCaixa > 0.8 || (t > tt.micro - 0.1 && t < tt.b1)) registrar('caixa', V(0.55, 0, 0), 2.6, true);
      if (gComida.visible && gPratoFora.visible) registrar('comida', MEIO, 0.7, true);
      if (kNasce || kCav * ligado > 0.3 || kSeta > 0.3) registrar('ondas', kNasce && t < tt.ondas + 0.8 ? V(2.1, 0.6, -0.4) : V(0, 0.1, 0), kNasce && t < tt.ondas + 0.8 ? 0.6 : 1.6, true);
      if (kL1 > 0.3) { registrar('agua', L1P, 0.62, true); if (kCalor > 0.2) registrar('calor', L1P, 0.62, true); }
      if (kCaixa > 0.8 && t > tt.c1 - 0.3) registrar('paredes', V(0, 0, -0.6), 1.8, true);
      if (kCaixa > 0.8 && t > tt.c2 - 0.3) registrar('porta', V(0, 0, 1.64), 1.8, true);
      if (kL2 > 0.3) { registrar('furos', L2P, 0.78, true); registrar('onda12', L2P, 0.78, true); if (kLuz > 0.2) registrar('luz', L2P, 0.78, true); }
      if (kPadrao > 0.3) registrar('pontos', V(0, -1.08, 0), 1.6, true);
      if (gPratoFora.visible) registrar('prato', V(0, -1.0, 0), 1.3, true);
      if (gChoc2.visible) { registrar('barra', V(0, -1.0, 0), 1.4, true); registrar('manchas', V(0, -0.98, 0), 1.3, true); }
      if (kRegua > 0.2) registrar('regua', V(0.3, -0.8, 0.34), 0.45, true);
      if (kConta > 0.2) registrar('luzvel', V(0.05, 0.25, 0.7), 0.9, true);
      if (kAbre > 0.3) { registrar('corte', MEIO, 0.65, true); registrar('borda', MEIO, 0.65, true); registrar('meio', MEIO, 0.4, true); }
      if (gGelo.visible) registrar('gelo', V(0, -0.6, 0), 0.5, true);
      if (kLD > 0.2) registrar('liga', MG, 0.45, true);
      if (gGarfo.visible) registrar('garfo', V(0, -0.95, 0), 0.7, true);
      if (kFaisca > 0.2 || kPonta > 0.2) registrar('faisca', pontaW(0), 0.3, true);
    },
  };
}
