// "Como é feito um avião": a fábrica inteira e o avião são desenhados aqui. O plano.json só tem a câmera,
// os sons, o rebobinar e os nomes (eventos falsos) que a conferência cobra.
//
// Um palco só: a linha é uma reta no eixo x, da esquerda (o trilho do trem) para a direita (a pista).
// O avião anda sempre para +x, com o nariz na frente, e a câmera fica do lado +z (de frente para a linha).
// Estações: trem e corpo em x = 0 (canos e fios, guindaste, asas, rodas, tanque), cauda em 40, teste do ar
// em 80, motores em 120, o arco de pintura em 180 e a cabeceira da pista em 222 (o avião para em 235).
//
// O tempo da história (s) não é o tempo do vídeo (t): no gancho o avião está pronto na pista (s fixo no fim);
// no "volta a fita" s corre para trás, do fim até o trem chegando, e a fábrica inteira se desmonta ao contrário;
// do B1 em diante s = t. Tudo aqui é função de t (os quadros saem em qualquer ordem).
//
// Nomes registrados para a conferência: aviao, pecas, rebites, linha, corpo, trem, canos, fios, guindaste, asas,
// rodas, tanque, cauda, ar, motores, semanas, pintura, tinta, voo, janela, corredor.
import { criarAviao, DIM, secao, asaEm } from './aviao.js';
import { X, kit, criarChao, criarGalpao, criarGuindaste, criarTrem, criarCarrinho, criarArco, criarLuzesPista, criarCalendario, criarCompressor } from './hangar.js';
import { CURVAS, fovDeMm, sph } from '../../camera.js';

export function montar({ THREE, scene, camera, W, H, tempo, registrar }) {
  // ---------- ajudantes ----------
  const PI = Math.PI;
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const suave = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
  const entre = (t, a, b) => clamp((t - a) / (b - a));
  const lerp = (a, b, e) => a + (b - a) * e;
  const pop = (x) => { x = clamp(x); const c = 2.0; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
  const janela = (t, a, b, din = 0.3, dout = 0.3) => suave(entre(t, a, a + din)) * (1 - suave(entre(t, b, b + dout)));
  const hash = (i) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const T = (x) => tempo(x, 'extra');
  const CS = CURVAS.suave;
  const ease = (t, a, b) => CS(entre(t, a, b));
  const kt = kit(THREE);
  const { mat, basico, malha, caixa, tela, radial, grupo } = kt;
  const vertical = H > W;

  // ---------- os tempos, presos à fala ----------
  const tt = {};
  for (const [n, v] of Object.entries({
    trezentas: 'A1:trezentas', pecasA: 'A1:pecas', outro: 'A2:outro', rebites: 'A2:rebites', parafusos: 'A2:parafusos',
    a3: 'A3', vira: 'A3:vira', voa: 'A3:voa', volta: 'A3:volta',
    b1: 'B1', tres: 'B1:tres', parada: 'B1.5.fim',
    b2: 'B2', dentro: 'B2:dentro', ganha: 'B2:ganha', canos: 'B2:canos', cinquenta: 'B2:cinquenta', fio: 'B2:fio',
    c1: 'C1', guindaste: 'C1:guindaste', levanta: 'C1:levanta', entram: 'C1:entram', asas: 'C1:asas', rodas: 'C1:rodas',
    c2: 'C2', oca: 'C2:oca', ela: 'C2:ela', tanque: 'C2:tanque', combustivel: 'C2:combustivel', combFim: 'C2:combustivel.fim', c2fim: 'C2.fim',
    d1: 'D1', cauda: 'D1:cauda', d1fim: 'D1.fim',
    d2: 'D2', enchem: 'D2:enchem', voasse: 'D2:voasse', dobro: 'D2:dobro', cacar: 'D2:cacar', vazamento: 'D2:vazamento', d2fim: 'D2.fim',
    d3: 'D3', so: 'D3:so', fim3: 'D3:fim', d3fim: 'D3.fim',
    d4: 'D4', duas: 'D4:duas', d4fim: 'D4.fim',
    e1: 'E1', cento: 'E1:cento', e1fim: 'E1.fim',
    e2: 'E2', mil2: 'E2.2', fazem: 'E2:fazem', voo: 'E2.3:voo', antes: 'E2:antes',
    q1: 'Q1', janela: 'Q1:janela', corredor: 'Q1:corredor', comenta: 'Q1:comenta', fim: 'fim',
  })) tt[n] = T(v);

  // o tempo da história
  const S_FIM = tt.fazem - 0.05;                       // o avião pronto, parado na cabeceira (o gancho)
  const historia = (t) => (t < tt.volta ? S_FIM : t < tt.b1 ? S_FIM - (S_FIM - tt.b1) * CS(entre(t, tt.volta, tt.b1)) : t);

  // ---------- o céu (hora azul), a névoa e as luzes ----------
  scene.children.filter((o) => o.isPoints).forEach((o) => { o.visible = false; });
  scene.children.filter((o) => o.isAmbientLight).forEach((o) => { o.intensity = 0.1; });
  const HORIZ = new THREE.Color('#2A4161');
  const ceu = tela(2048, 1024, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, '#03060D'); gr.addColorStop(0.26, '#060E1C'); gr.addColorStop(0.4, '#10203A'); gr.addColorStop(0.495, '#2A4161'); gr.addColorStop(0.515, '#1C2838'); gr.addColorStop(1, '#0A0E14');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    for (const cx of [256, 256 + w, 256 - w]) {                         // o resto do pôr do sol, atrás da fábrica (−x, −z): uma mancha baixa e achatada, sem borda
      g.save(); g.translate(cx, h * 0.5); g.scale(1, 0.16);
      const r = g.createRadialGradient(0, 0, 0, 0, 0, 560); r.addColorStop(0, 'rgba(255,150,96,0.55)'); r.addColorStop(0.45, 'rgba(214,112,96,0.2)'); r.addColorStop(1, 'rgba(214,112,96,0)');
      g.fillStyle = r; g.fillRect(-600, -600, 1200, 600); g.restore();
    }
    for (let i = 0; i < 420; i++) { const x = Math.random() * w, y = Math.random() * h * 0.34; g.fillStyle = `rgba(230,238,255,${(0.15 + Math.random() * 0.55).toFixed(2)})`; g.fillRect(x, y, 1.6, 1.6); }
  });
  ceu.mapping = THREE.EquirectangularReflectionMapping;
  scene.background = ceu;
  const amb = tela(1024, 512, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#2A3446'); gr.addColorStop(0.44, '#23314A'); gr.addColorStop(0.5, '#36506F'); gr.addColorStop(0.56, '#151B24'); gr.addColorStop(1, '#090C11');
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = '#FFF2E2'; for (let i = 0; i < 18; i++) g.fillRect(i * 57 + 6, 46 + (i % 3) * 14, 30, 8);      // as luminárias do teto, refletidas
    g.fillStyle = 'rgba(255,170,110,0.25)'; g.fillRect(40, 240, 220, 10);
  });
  amb.mapping = THREE.EquirectangularReflectionMapping; scene.environment = amb;
  scene.fog = new THREE.Fog(HORIZ, 160, 900);
  const hemi = new THREE.HemisphereLight(0xb4c8ea, 0x2a2622, 0.62); scene.add(hemi);
  const sol = new THREE.DirectionalLight(0xffeedd, 1.55); sol.position.set(-50, 80, 60); scene.add(sol);
  const rim = new THREE.DirectionalLight(0x9db8ff, 0.7); rim.position.set(40, 90, -60); scene.add(rim);   // contorno alto (acima de 50°): baixo, ele espelha no corpo brilhante
  const luzesEst = [0, 40, 80, 120].map((x) => { const l = new THREE.PointLight(0xffe3c2, 380, 0, 2); l.position.set(x, 21, 3); scene.add(l); return l; });
  const luzArco = new THREE.PointLight(0xcfe6ff, 0, 0, 2); luzArco.position.set(X.ARCO + 4, 12, -6); scene.add(luzArco);
  const luzPatio = new THREE.PointLight(0xffe2c4, 700, 0, 2); luzPatio.position.set(252, 24, 36); scene.add(luzPatio);

  // ---------- texturas de brilho ----------
  const texPonto = radial([[0, 'rgba(255,255,255,1)'], [0.35, 'rgba(255,255,255,0.85)'], [0.6, 'rgba(255,255,255,0.25)'], [1, 'rgba(255,255,255,0)']]);
  const texBrilho = radial([[0, 'rgba(255,255,255,1)'], [0.25, 'rgba(255,255,255,0.5)'], [1, 'rgba(255,255,255,0)']]);
  const texEstrela = tela(64, 64, (g) => {
    g.translate(32, 32); const r = g.createRadialGradient(0, 0, 0, 0, 0, 30); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.2, 'rgba(255,255,255,0.55)'); r.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = r; g.fillRect(-32, -32, 64, 64); g.fillStyle = 'rgba(255,255,255,0.95)';
    for (const a of [0, PI / 2]) { g.save(); g.rotate(a); g.beginPath(); g.moveTo(-31, 0); g.lineTo(0, -2.2); g.lineTo(31, 0); g.lineTo(0, 2.2); g.closePath(); g.fill(); g.restore(); }
  });
  const sprite = (tex, cor, pai) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color: new THREE.Color(cor), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); s.visible = false; (pai || scene).add(s); return s; };
  function nuvemPontos(n, tam, pai, tex = texPonto) {
    const geo = new THREE.BufferGeometry(); const pos = new Float32Array(n * 3), cor = new Float32Array(n * 3);
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.BufferAttribute(cor, 3));
    const m = new THREE.Points(geo, new THREE.PointsMaterial({ size: tam, map: tex, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true }));
    m.frustumCulled = false; m.visible = false; (pai || scene).add(m);
    return { m, pos, cor, n, sujo() { geo.attributes.position.needsUpdate = true; geo.attributes.color.needsUpdate = true; } };
  }

  // ---------- a fábrica ----------
  const chao = criarChao(kt); scene.add(chao.g);
  const galpao = criarGalpao(kt); scene.add(galpao.g);
  // as colunas do lado da câmera saem (o galpão fica em corte): de fora, elas tapavam o avião
  galpao.g.children.forEach((m) => { if (m.isMesh && m.position.z > 20 && m.position.y > 5 && m.position.y < 20) m.visible = false; });
  const guiA = criarGuindaste(kt); scene.add(guiA.g);
  const guiB = criarGuindaste(kt, { comprida: false }); scene.add(guiB.g);
  const trem = criarTrem(kt); trem.g.position.y = 0.2; scene.add(trem.g);
  // luzes baixas dos dois lados do trilho, de 24 em 24 metros, até sumirem no horizonte: dão a noção de distância
  { const n = 64, pos = new Float32Array(n * 2 * 3);
    for (let i = 0; i < n; i++) for (let j = 0; j < 2; j++) { const o = (i * 2 + j) * 3; pos[o] = -40 - i * 24; pos[o + 1] = 0.6; pos[o + 2] = j ? 3.4 : -3.4; }
    const gl = new THREE.BufferGeometry(); gl.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const pts = new THREE.Points(gl, new THREE.PointsMaterial({ size: 1.4, map: texPonto, color: new THREE.Color('#FFD9A0'), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true }));
    pts.frustumCulled = false; scene.add(pts); }
  const carAsa = [1, -1].map((lado) => { const c = criarCarrinho(kt, 'asa'); scene.add(c.g); return { ...c, lado }; });
  const carMot = [1, -1].map((lado) => { const c = criarCarrinho(kt, 'motor'); scene.add(c.g); return { ...c, lado }; });
  const arco = criarArco(kt); arco.g.position.x = X.ARCO; scene.add(arco.g);
  arco.g.children.forEach((m) => { if (m.isMesh && m.position.z > 20) m.visible = false; });   // a perna do arco do lado da câmera sai, como as colunas do galpão
  scene.add(criarLuzesPista(kt));
  const cal = criarCalendario(kt); scene.add(cal.g);
  const compr = criarCompressor(kt); compr.g.position.set(X.AR + 3, 0, -8.5); compr.g.rotation.y = Math.PI; scene.add(compr.g);   // do lado de lá: de perto, não tapa o avião

  // ---------- o avião ----------
  const U = {
    uPinta: { value: 22 }, uCorteK: { value: 0 }, uCorteD: { value: 3 }, uCorteN: { value: V(0, 0.3, 1).normalize() }, uBrilho: { value: 1 },
    uCorPrimer: { value: new THREE.Color('#79AE8C') }, uCorBranco: { value: new THREE.Color('#EEF2F6') }, uCorAzul: { value: new THREE.Color('#1D3B6E') },
    uCorOuro: { value: new THREE.Color('#F2B90F') }, uCorCinza: { value: new THREE.Color('#AEB7C2') }, uCorDentro: { value: new THREE.Color('#A3B3C1') },
    uEnche: { value: 0 }, uCanoX: { value: 30 }, uFioX: { value: 30 },
  };
  const AV = criarAviao(THREE, U); scene.add(AV.raiz);
  const P = AV.P;
  const CORPO = ['nariz', 'frente', 'centro', 'tras', 'cone'];
  const Y_CHAO = 4.0, Y_TREM = 4.18, Y_ALTO = 8.5;
  const XC_DERIVA = -14;

  // luzes de navegação (vermelha na ponta esquerda, verde na direita) e o pisca branco
  const navE = sprite(texBrilho, '#FF3B3B', AV.raiz), navD = sprite(texBrilho, '#3BFF7A', AV.raiz), pisca = sprite(texEstrela, '#FFFFFF', AV.raiz);
  navE.position.set(-4.4, -1.25 + 15.4 * DIM.ASA.diedro + 0.1, -17.1); navD.position.set(-4.4, -1.25 + 15.4 * DIM.ASA.diedro + 0.1, 17.1);

  // ---------- o gancho: peças pequenas e rebites que voam ----------
  function pontoNoAviao(i, casca = false) {
    const r = hash(i * 3.1);
    if (r < 0.55) {
      const x = -17 + 34.5 * hash(i * 1.7), s = secao(x), th = 2 * PI * hash(i * 2.3), rr = s.r * (casca ? 1.01 : 0.55 + 0.42 * hash(i * 5.1));
      return V(x, s.yc + rr * Math.sin(th), rr * Math.cos(th));
    }
    if (r < 0.86) {
      const lado = hash(i * 7.7) < 0.5 ? -1 : 1, z = 2.2 + 14.4 * hash(i * 4.4), w = asaEm(z), x = w.xBf + w.corda * hash(i * 6.6);
      return V(x, w.y + 0.1 + (hash(i * 8.8) - 0.5) * 0.3, lado * z);
    }
    if (r < 0.94) { const h = 7 * hash(i * 9.9); return V(-11.5 - h * 0.72 - 3.2 * hash(i * 2.9), 1.6 + h, (hash(i * 1.3) - 0.5) * 0.3); }
    const lado = hash(i * 3.7) < 0.5 ? -1 : 1, x = 3.6 + 4.4 * hash(i * 2.2), th = 2 * PI * hash(i * 5.5);
    return V(x, DIM.MOTOR.y + 1.0 * Math.sin(th), lado * DIM.MOTOR.z + 1.0 * Math.cos(th));
  }
  const NP = 2200;
  const pecas = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshStandardMaterial({ roughness: 0.45, metalness: 0.35 }), NP);
  pecas.frustumCulled = false; pecas.visible = false; AV.raiz.add(pecas);
  const PAL = ['#79AE8C', '#EEF2F6', '#1D3B6E', '#9AA6B4', '#5B6676', '#C7CDD5', '#79AE8C', '#EEF2F6', '#F2B90F'].map((c) => new THREE.Color(c));
  const PEC = [];
  for (let i = 0; i < NP; i++) {
    const casa = pontoNoAviao(i + 11);
    const dir = casa.clone().add(V(0, 2.5, 0)).normalize().add(V(hash(i * 1.9) - 0.5, hash(i * 2.7) * 0.6, hash(i * 3.3) - 0.5).multiplyScalar(0.7)).normalize();
    const sz = 0.07 + 0.38 * Math.pow(hash(i * 4.1), 2.2);
    PEC.push({ casa, dir, dist: 3 + 13 * hash(i * 5.9), sx: sz * (0.5 + hash(i * 6.1)), sy: sz * (0.3 + 0.7 * hash(i * 6.7)), sz: sz * (0.5 + hash(i * 7.3)), eixo: V(hash(i) - 0.5, hash(i * 8.1) - 0.5, hash(i * 9.3) - 0.5).normalize(), giro: 2 + 5 * hash(i * 10.7) });
    pecas.setColorAt(i, PAL[Math.floor(hash(i * 12.9) * PAL.length)]);
  }
  pecas.instanceColor.needsUpdate = true;
  const NR = 3000;
  const rebites = nuvemPontos(NR, 1.05, AV.raiz, texEstrela);
  const REB = [];
  for (let i = 0; i < NR; i++) { const casa = pontoNoAviao(i * 7 + 5, true); REB.push({ casa, dir: casa.clone().add(V(0, 2, 0)).normalize(), dist: 4 + 11 * hash(i * 3.9), fase: 2 * PI * hash(i * 4.7), vel: 3 + 6 * hash(i * 5.3) }); }

  // ---------- o teste do ar: anéis, mangueira, o "altímetro" e o caçador de vazamento ----------
  const mAnel = basico('#5EC8FF', { transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
  const aneis = [];
  for (let i = 0; i < 5; i++) { const a = new THREE.Mesh(new THREE.TorusGeometry(1, 0.035, 8, 64), mAnel); a.rotation.y = PI / 2; a.visible = false; AV.raiz.add(a); aneis.push(a); }
  const mangCurva = new THREE.CatmullRomCurve3([V(X.AR + 3, 2.4, -7.2), V(X.AR + 3.2, 0.25, -5.2), V(X.AR + 2.6, 0.25, -2.6), V(X.AR + 2, 2.12, -1.05)]);
  const mang = new THREE.Mesh(new THREE.TubeGeometry(mangCurva, 40, 0.09, 8, false), mat('#22272F', { roughness: 0.7 })); mang.visible = false; scene.add(mang);
  const pulsos = [0, 1, 2, 3, 4, 5].map(() => sprite(texBrilho, '#7FD8FF'));
  const XA = X.AR + 24, ZA = -6, H1 = 15;                                  // o altímetro: uma barra dourada ao lado do nariz
  const mOuro = basico('#F2B90F');
  const barra = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1, 1.3), mOuro); barra.visible = false; scene.add(barra);
  const marca1 = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.4, 0.4), mOuro); marca1.position.set(XA, H1, ZA); marca1.visible = false; scene.add(marca1);
  const iconeAviao = (() => {
    const t = tela(128, 128, (g) => {
      g.translate(64, 64); g.fillStyle = '#FFFFFF';
      g.beginPath(); g.ellipse(0, 0, 50, 7, 0, 0, 2 * PI); g.fill();
      g.beginPath(); g.moveTo(6, -4); g.lineTo(-14, -46); g.lineTo(-24, -46); g.lineTo(-10, -4); g.closePath(); g.fill();
      g.beginPath(); g.moveTo(6, 4); g.lineTo(-14, 46); g.lineTo(-24, 46); g.lineTo(-10, 4); g.closePath(); g.fill();
      g.beginPath(); g.moveTo(-36, -2); g.lineTo(-48, -20); g.lineTo(-54, -20); g.lineTo(-46, -2); g.closePath(); g.fill();
      g.beginPath(); g.moveTo(-36, 2); g.lineTo(-48, 20); g.lineTo(-54, 20); g.lineTo(-46, 2); g.closePath(); g.fill();
    });
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, color: new THREE.Color('#F2B90F'), transparent: true, depthWrite: false })); s.visible = false; scene.add(s); return s;
  })();
  const halo1 = sprite(texBrilho, '#F2B90F');
  const caca = sprite(texEstrela, '#E6FBFF', AV.raiz), vaza = sprite(texBrilho, '#FF2A1F', AV.raiz);
  vaza.material.blending = THREE.NormalBlending;   // vermelho de verdade em cima do corpo claro (somado, ele virava rosa)
  const sopro = nuvemPontos(60, 0.75, AV.raiz);
  const P_VAZA = V(-2.0, 0.95, 1.68);

  // ---------- a pintura: jatos dos bicos do arco até o avião ----------
  const NJ = 900;
  const jatos = nuvemPontos(NJ, 0.55, scene);
  const JAT = [];
  for (let i = 0; i < NJ; i++) {
    const deCima = hash(i * 2.1) < 0.6, lado = -1;   // os bicos do lado são só os de lá (a perna de cá saiu)
    const de = deCima ? V(X.ARCO, 15.3, -20 + 40 * hash(i * 4.4)) : V(X.ARCO, 1.5 + 13 * hash(i * 5.5), lado * 22.1);
    JAT.push({ de, th: deCima ? PI * (0.15 + 0.7 * hash(i * 6.6)) : lado * PI * (0.05 + 0.3 * hash(i * 7.7)) * 0 + (lado > 0 ? 0.25 : PI - 0.25) + (hash(i * 8.8) - 0.5) * 0.9, fase: hash(i * 9.9), azul: hash(i * 10.1) < 0.28 });
  }

  // ---------- as poltronas no voo: o halo em cima da janela e do corredor ----------
  const haloJ = sprite(texBrilho, '#F2B90F', AV.raiz), haloC = sprite(texBrilho, '#4FC3FF', AV.raiz);
  haloJ.position.copy(AV.bancoJanela.position).add(V(0, 0.5, 0)); haloC.position.copy(AV.bancoCorredor.position).add(V(0, 0.5, 0));

  // ---------- a linha dourada dos três mil quilômetros, ao longo do trilho ----------
  const mLinhaOuro = basico('#F2B90F', { transparent: true, opacity: 0.95, blending: THREE.AdditiveBlending, depthWrite: false });
  const linhaOuro = new THREE.Mesh(new THREE.BoxGeometry(1, 0.2, 2.6), mLinhaOuro); linhaOuro.visible = false; scene.add(linhaOuro);
  const pontaOuro = sprite(texEstrela, '#FFD45A');

  // ---------- a decolagem, integrada uma vez (x, altura e ângulos em cada instante) ----------
  const TAU_R = tt.voo - tt.fazem - 0.12, TAU_LO = TAU_R + 0.35;
  const DEC = []; { let x = 0, h = 0; const dt = 0.01; for (let i = 0; i <= 1400; i++) { const tau = i * dt; const v = tau < 1.7 ? 36 * tau : Math.min(105, 61.2 + 10 * (tau - 1.7)); const th = (11 * PI / 180) * suave(entre(tau, TAU_R, TAU_R + 0.55)); const ga = tau < TAU_LO ? 0 : (9 * PI / 180) * suave(entre(tau, TAU_LO, TAU_LO + 1.4)); DEC.push([x, h, th]); x += v * Math.cos(ga) * dt; h += v * Math.sin(ga) * dt; } }
  const decolagem = (tau) => { const f = clamp(tau, 0, 13.99) / 0.01, i = Math.floor(f), u = f - i, a = DEC[i], b = DEC[Math.min(DEC.length - 1, i + 1)]; return [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)]; };

  // ---------- o estado do avião em cada instante da história ----------
  function xTrem(s) { if (s <= tt.levanta + 0.75) return -160 * Math.pow(1 - entre(s, tt.b1, tt.parada - 0.1), 2); const u = s - (tt.levanta + 0.75); return -(32 * u * u + 6 * u); }
  function xAviao(s) {
    if (s < tt.levanta) return xTrem(s);
    if (s < tt.combustivel) return 0;
    if (s < tt.d1fim - 0.07) return 40 * ease(s, tt.combustivel, tt.cauda - 0.35);
    if (s < tt.d2fim - 0.3) return 40 + 40 * ease(s, tt.d1fim - 0.07, tt.enchem);
    if (s < tt.d4) return 80 + 40 * ease(s, tt.d2fim - 0.3, tt.so - 0.1);
    if (s < tt.e1) return 120 + 40.5 * ease(s, tt.d4, tt.e1);
    if (s < tt.e1fim - 0.3) return 160.5 + 39.5 * entre(s, tt.e1, tt.e1fim - 0.3);
    if (s < tt.fazem) return 200 + 35 * ease(s, tt.e1fim - 0.3, tt.mil2 + 0.2);
    return X.DECOLA + decolagem(s - tt.fazem)[0];
  }
  function yAviao(s) {
    if (s < tt.levanta) return Y_TREM;
    if (s < tt.rodas) return lerp(Y_TREM, Y_ALTO, ease(s, tt.levanta, tt.levanta + 0.7));
    return lerp(Y_ALTO, Y_CHAO, ease(s, tt.rodas + 0.25, tt.rodas + 0.8));
  }
  const kRodas = (s) => (s < tt.fazem ? ease(s, tt.rodas - 0.2, tt.rodas + 0.25) : 1 - ease(s - tt.fazem, TAU_LO + 0.7, TAU_LO + 1.5));
  const offAsas = (s) => 70 * Math.pow(1 - entre(s, tt.c1 + 0.3, tt.asas + 0.25), 2);   // as asas chegam de longe (fora do quadro) e desaceleram até encaixar
  const kCauda = (s) => ease(s, tt.cauda - 0.1, tt.cauda + 0.45);
  const kEstab = (s) => ease(s, tt.cauda - 0.25, tt.cauda + 0.25);
  const xGuiB = (s) => lerp(110, 26, ease(s, tt.c2, tt.cauda - 0.35));   // espera longe (perto, ele tapava a chegada das asas)
  const kMotor = (s) => ease(s, tt.so - 0.02, tt.fim3 + 0.05);                 // os carrinhos chegam embaixo do pilone
  const kTrava = (s) => ease(s, tt.fim3 + 0.05, tt.fim3 + 0.35);                // e o motor sobe e trava
  const kSaiMot = (s) => ease(s, tt.d3fim + 0.15, tt.d3fim + 1.2);              // os carrinhos voltam vazios
  const kCorte = (s) => (s < tt.q1 - 0.5 ? ease(s, tt.b2, tt.dentro + 0.35) * (1 - ease(s, tt.c1 - 0.3, tt.c1 + 0.15)) : ease(s, tt.q1 - 0.1, tt.janela - 0.2));
  const kRaioX = (s) => janela(s, tt.oca - 0.1, tt.c2fim, 0.35, 0.4);
  const kInfla = (s) => ease(s, tt.enchem, tt.voasse + 0.3) * (1 - ease(s, tt.d2fim - 0.15, tt.d2fim + 0.5));

  // ---------- a câmera que segue o avião na decolagem e no voo ----------
  const fila = AV.filas;
  const CAM = [            // [t, az, el, dist, mm, alvo no avião (x, y, z)]
    [tt.fazem - 0.05, 52, 9, 80, 30, -1, 0.5, 0],
    [tt.voo + 0.25, 48, 9, 92, 30, 2, 0.5, 0],
    [tt.antes, 36, 13, 90, 28, 2, 0.5, 0],
    [tt.q1, 18, 24, 56, 26, 2, 0, 0.4],
    [tt.janela, 6, 34, 25, 24, fila[9], -0.3, 1.0],
    [tt.corredor, 0, 36, 22.5, 24, fila[11], -0.3, 0.6],
    [tt.comenta, -6, 38, 24.5, 24, 2.2, -0.2, 0.5],
    [tt.fim + 2.0, -16, 42, 30, 24, -2.5, 0, 0.4],
  ];
  function curvaChaves(K, t) {
    const n = K.length;
    if (t <= K[0][0]) return K[0].slice(1);
    if (t >= K[n - 1][0]) return K[n - 1].slice(1);
    let i = 0; while (t > K[i + 1][0]) i++;
    const k0 = K[Math.max(0, i - 1)], k1 = K[i], k2 = K[i + 1], k3 = K[Math.min(n - 1, i + 2)];
    const h = k2[0] - k1[0], u = (t - k1[0]) / h, u2 = u * u, u3 = u2 * u;
    const h00 = 2 * u3 - 3 * u2 + 1, h10 = u3 - 2 * u2 + u, h01 = -2 * u3 + 3 * u2, h11 = u3 - u2;
    const out = [];
    for (let j = 1; j < k1.length; j++) {
      const m1 = i === 0 ? 0 : ((k2[j] - k0[j]) / (k2[0] - k0[0])) * h;
      const m2 = i + 1 === n - 1 ? ((k2[j] - k1[j]) / h) * h : ((k3[j] - k1[j]) / (k3[0] - k1[0])) * h;
      out.push(h00 * k1[j] + h10 * m1 + h01 * k2[j] + h11 * m2);
    }
    return out;
  }
  const _pos0 = new THREE.Vector3(), _q0 = new THREE.Quaternion(), _q1 = new THREE.Quaternion(), _alvo = new THREE.Vector3(), _camP = new THREE.Vector3();
  function seguir(cam, t) {
    const w = ease(t, tt.fazem - 0.05, tt.fazem + 0.85);
    if (w <= 0) return;
    const [az, el, dist, mm, ox, oy, oz] = curvaChaves(CAM, t);
    AV.raiz.updateMatrixWorld(true);
    _alvo.set(ox, oy, oz).applyMatrix4(AV.raiz.matrixWorld);
    const dd = dist * 0.0014;
    _camP.copy(_alvo).add(sph(az, el, dist)).add(V(Math.sin(t * 0.9) * dd, Math.sin(t * 0.7 + 1.3) * dd, 0));
    _pos0.copy(cam.position); _q0.copy(cam.quaternion);
    cam.position.copy(_camP); cam.lookAt(_alvo); _q1.copy(cam.quaternion);
    cam.position.lerpVectors(_pos0, _camP, w); cam.quaternion.slerpQuaternions(_q0, _q1, w);
    cam.fov = lerp(cam.fov, fovDeMm(mm, vertical), w); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  }

  // ---------- pose de uma peça: explosão (k) e deslocamento próprio (off), nas coordenadas do avião ----------
  const _e = new THREE.Euler(), _q = new THREE.Quaternion(), _v = new THREE.Vector3(), _m = new THREE.Matrix4(), _p = new THREE.Vector3(), _s = new THREE.Vector3();
  function pose(nome, off, k, t, i) {
    const p = P[nome];
    _e.set(p.rot[0] * k, p.rot[1] * k, p.rot[2] * k); _q.setFromEuler(_e);
    p.g.quaternion.copy(_q);
    _v.copy(p.c).applyQuaternion(_q);
    p.g.position.copy(p.c).sub(_v).addScaledVector(p.expl, k).add(off);
    if (k > 0) p.g.position.add(_p.set(Math.sin(t * 0.8 + i), Math.sin(t * 0.6 + i * 2.1), Math.sin(t * 0.7 + i * 1.3)).multiplyScalar(0.35 * k));
  }
  const ZERO = V(0, 0, 0);

  return {
    desenhar(t, { plano, camera: cam }) {
      const s = historia(t);
      const reb = t >= tt.volta && t < tt.b1;          // rebobinando: os efeitos piscantes ficam apagados
      const kEf = reb ? 0 : 1;

      // ---------- o avião: onde está e de que jeito ----------
      const xa = xAviao(s);
      let th = 0, ya = yAviao(s);
      if (s >= tt.fazem) {
        const [dx, h, a] = decolagem(s - tt.fazem); th = a;
        // gira em volta do ponto em que a roda principal toca o chão
        const cx = X.DECOLA + dx - 1.5, cy = h, c = Math.cos(th), sn = Math.sin(th);
        AV.raiz.position.set(cx - (c * -1.5 - sn * -4), cy - (sn * -1.5 + c * -4), 0);
      } else AV.raiz.position.set(xa, ya, 0);
      AV.raiz.rotation.z = th;

      // ---------- o gancho: a explosão e a volta das peças ----------
      const kE = t < tt.volta ? ease(t, tt.trezentas - 0.08, tt.pecasA + 0.15) * (1 - ease(t, tt.a3 + 0.02, tt.vira + 0.3)) : 0;
      const kI = kInfla(s) * kEf;
      for (let i = 0; i < CORPO.length; i++) { pose(CORPO[i], ZERO, kE, t, i); P[CORPO[i]].g.scale.set(1, 1 + 0.08 * kI, 1 + 0.08 * kI); }
      // asas: chegam nos carrinhos (deslocadas em z) e encaixam
      const offAsa = offAsas(s);
      pose('asaD', _s.set(0, 0, offAsa), kE, t, 6); pose('asaE', V(0, 0, -offAsa), kE, t, 7);
      P.asaD.g.visible = P.asaE.g.visible = offAsa < 60;
      // a cauda: pendurada no guindaste B até encaixar
      const kc = kCauda(s), xb = xGuiB(s), yPend = 10.75;
      pose('deriva', V((xb - xa - XC_DERIVA) * (1 - kc), yPend * (1 - kc), 0), kE, t, 8);
      const ke = kEstab(s);
      pose('estabD', V(0, 0, 6 * (1 - ke)), kE, t, 9); pose('estabE', V(0, 0, -6 * (1 - ke)), kE, t, 10);
      P.estabD.g.scale.setScalar(Math.max(0.001, pop(ke))); P.estabE.g.scale.setScalar(Math.max(0.001, pop(ke)));
      P.estabD.g.visible = P.estabE.g.visible = ke > 0.001;
      // motores: nos carrinhos, depois presos ao pilone
      const km = kMotor(s), kt2 = kTrava(s), XMOT = X.MOTOR + DIM.MOTOR.x;
      const zCar = DIM.MOTOR.z + 17 * (1 - km), yCar = -0.12 * (1 - kt2);
      const presoMot = kt2 >= 1 || s > tt.d3fim;
      for (const [nome, lado, i] of [['motorD', 1, 11], ['motorE', -1, 12]]) {
        const off = presoMot ? ZERO : V(XMOT - xa - DIM.MOTOR.x, yCar + (Y_CHAO - ya), lado * (zCar - DIM.MOTOR.z));
        pose(nome, off, kE, t, i);
      }
      // rodas: descem (e sobem depois da decolagem)
      const kr = kRodas(s);
      for (const r of AV.rodas) {
        const a = (1 - kr) * PI * 0.48;
        if (r.tipo === 'p') r.piv.rotation.x = r.lado * a; else r.piv.rotation.z = a;
        r.piv.visible = kr > 0.02 || kE > 0;
      }
      pose('rodaD', ZERO, kE, t, 13); pose('rodaE', ZERO, kE, t, 14); pose('rodaN', ZERO, kE, t, 15);
      // os ventiladores giram no gancho e na decolagem
      const giro = t < tt.volta ? t * 9 : s >= tt.fazem ? (s - tt.fazem) * (s - tt.fazem) * 14 + (s - tt.fazem) * 10 : 0;
      for (const mo of AV.motores) mo.fan.rotation.z = giro;

      // ---------- a pintura (corre do nariz para a cauda quando o avião atravessa o arco) ----------
      U.uPinta.value = clamp(X.ARCO - xa, -22, 22);
      if (s >= tt.fazem) U.uPinta.value = -22;

      // ---------- por dentro: o corte, os canos, os fios e as poltronas ----------
      const kco = kCorte(s);
      if (s < tt.q1 - 0.5) { U.uCorteN.value.set(0, 0.3, 1).normalize(); U.uCorteD.value = lerp(2.6, 0.0, kco); }
      else { U.uCorteN.value.set(0, 1, 0.55).normalize(); U.uCorteD.value = lerp(2.6, 0.3, kco); }
      U.uCorteK.value = kco > 0.01 ? 1 : 0;
      AV.dentro.visible = kco > 0.01;
      U.uCanoX.value = lerp(18.5, -13, ease(s, tt.ganha, tt.canos + 0.45));
      U.uFioX.value = lerp(18.6, -14.5, entre(s, tt.cinquenta - 0.12, tt.fio + 0.12));
      const noVoo = s > tt.q1 - 0.5;
      AV.bancos.visible = noVoo;
      const kJ = noVoo ? pop(entre(t, tt.janela - 0.08, tt.janela + 0.2)) : 0, kC = noVoo ? pop(entre(t, tt.corredor - 0.08, tt.corredor + 0.2)) : 0;
      AV.bancoJanela.visible = kJ > 0.01; AV.bancoCorredor.visible = kC > 0.01;
      haloJ.visible = kJ > 0.01; haloJ.scale.setScalar(1.6 * kJ * (1 + 0.12 * Math.sin(t * 7))); haloJ.material.opacity = 0.9 * clamp(kJ);
      haloC.visible = kC > 0.01; haloC.scale.setScalar(1.6 * kC * (1 + 0.12 * Math.sin(t * 7 + 1))); haloC.material.opacity = 0.9 * clamp(kC);
      AV.M.mCano.opacity = 1;

      // ---------- a asa transparente e o tanque ----------
      const kx = kRaioX(s);
      AV.M.mAsa.opacity = 1 - 0.8 * kx; AV.M.mAsa.depthWrite = kx < 0.05;
      AV.M.mLong.opacity = 0.9 * kx;
      for (const nome of ['asaD', 'asaE']) { P[nome].tanque.visible = kx > 0.02; P[nome].estrutura.visible = kx > 0.02; }
      U.uEnche.value = lerp(1.6, 15.4, ease(s, tt.ela + 0.15, tt.combFim));

      // ---------- o trem e os guindastes ----------
      const xt = xTrem(s);
      trem.g.position.x = xt; trem.g.visible = xt > -700;
      trem.farol.material.color.set(s < tt.parada ? '#FFF6D8' : '#6A6A60');
      // guindaste A: desce o gancho, levanta o corpo e depois solta
      const yTopoCorpo = ya + DIM.R;
      let yGA = 18, alc = 1;
      if (s < tt.guindaste - 0.1) yGA = 18;
      else if (s < tt.levanta) yGA = lerp(18, Y_TREM + DIM.R + 3.4, ease(s, tt.guindaste - 0.1, tt.levanta - 0.05));
      else if (s < tt.rodas + 0.85) yGA = yTopoCorpo + 3.4;
      else yGA = lerp(Y_CHAO + DIM.R + 3.4, 18, ease(s, tt.rodas + 0.9, tt.rodas + 1.6));
      alc = Math.max(0.2, yGA - 1.9 - ya);
      if (s > tt.rodas + 0.85) alc = lerp(alc, 0.4, ease(s, tt.rodas + 0.85, tt.rodas + 1.1));
      guiA.ajustar(0, yGA, alc);
      // guindaste B: traz a cauda até a estação e desce
      const yRaizDeriva = ya + 1.25 + yPend * (1 - kc);
      guiB.ajustar(xb, kc < 1 ? yRaizDeriva + 7.6 + 1.0 : lerp(ya + 1.25 + 8.6, 18, ease(s, tt.cauda + 0.5, tt.cauda + 1.2)));

      // ---------- os carrinhos das asas e dos motores ----------
      const hAsa = ya - 0.72;
      const sai = ease(s, tt.rodas + 0.9, tt.rodas + 1.9);
      for (const c of carAsa) {
        const zc = c.lado * (9 + offAsa + 30 * sai);
        c.g.position.set(-0.6 + (xa - 0) * 0, 0, zc);
        c.ajustar(s < tt.rodas + 0.85 ? hAsa : lerp(Y_CHAO - 0.72, 1.6, ease(s, tt.rodas + 0.85, tt.rodas + 1.2)));
        c.g.visible = offAsa < 60 && sai < 1;
      }
      const ksm = kSaiMot(s);
      for (const c of carMot) {
        const zc = c.lado * (presoMot ? DIM.MOTOR.z + 17 * ksm : zCar);
        c.g.position.set(XMOT, 0, zc);
        c.ajustar(presoMot ? 0.42 - 0.2 * ease(s, tt.d3fim, tt.d3fim + 0.2) : 0.3 + 0.12 * kt2);
        c.g.visible = ksm < 1;
      }

      // ---------- o teste do ar ----------
      const kTeste = janela(s, tt.d2 - 0.3, tt.d2fim, 0.3, 0.4) * kEf;
      mang.visible = kTeste > 0.02; mang.scale.setScalar(1);
      const kPulso = janela(s, tt.enchem, tt.voasse + 0.2, 0.15, 0.3) * kEf;
      pulsos.forEach((p, i) => { const u = (s * 1.6 + i / 6) % 1; p.visible = kPulso > 0.02; if (p.visible) { p.position.copy(mangCurva.getPointAt(u)); p.scale.setScalar(0.9 * kPulso); p.material.opacity = kPulso; } });
      const kAneis = janela(s, tt.enchem, tt.d2fim - 0.2, 0.2, 0.4) * kEf;
      aneis.forEach((a, i) => {
        a.visible = kAneis > 0.02;
        if (!a.visible) return;
        const u = ((s - tt.enchem) * 0.55 + i / 5) % 1;
        const x = 18 - 37 * u, sc = secao(x);
        a.position.set(x, sc.yc, 0); a.scale.setScalar((sc.r * (1 + 0.08 * kI) + 0.12) * (1 + 0.15 * Math.sin(u * PI)));
      });
      mAnel.opacity = 0.75 * kAneis;
      // a barra dourada: a altura de sempre, depois o dobro
      const kBar = janela(s, tt.voasse - 0.1, tt.cacar, 0.25, 0.35) * kEf;
      const hBar = H1 * pop(entre(s, tt.voasse - 0.1, tt.voasse + 0.35)) + H1 * ease(s, tt.dobro, tt.dobro + 0.5);
      barra.visible = kBar > 0.02 && hBar > 0.05;
      if (barra.visible) { barra.scale.set(kBar, Math.max(0.01, hBar), kBar); barra.position.set(XA, hBar / 2, ZA); }
      marca1.visible = kBar > 0.02 && s > tt.dobro; marca1.scale.setScalar(Math.max(0.01, kBar));
      iconeAviao.visible = barra.visible; if (iconeAviao.visible) { iconeAviao.position.set(XA, hBar + 1.9, ZA); iconeAviao.scale.setScalar(4.2 * kBar); }
      halo1.visible = barra.visible; if (halo1.visible) { halo1.position.copy(iconeAviao.position); halo1.scale.setScalar(7 * kBar); halo1.material.opacity = 0.45 * kBar; }
      // o caçador de vazamento: um pontinho que corre pela emenda e acha um escape
      const kCaca = janela(s, tt.cacar - 0.1, tt.d2fim - 0.1, 0.15, 0.3) * kEf;
      caca.visible = kCaca > 0.02;
      if (caca.visible) {
        const xc = s < tt.vazamento ? lerp(15, P_VAZA.x, ease(s, tt.cacar - 0.1, tt.vazamento)) : s < tt.vazamento + 0.32 ? P_VAZA.x : lerp(P_VAZA.x, -8, ease(s, tt.vazamento + 0.32, tt.d2fim - 0.1));
        caca.position.set(xc, P_VAZA.y, P_VAZA.z * (1 + 0.08 * kI) + 0.05); caca.scale.setScalar(1.1 * kCaca); caca.material.rotation = t * 3;
      }
      const kVaza = janela(s, tt.vazamento - 0.05, tt.vazamento + 0.5, 0.08, 0.3) * kEf;
      vaza.visible = kVaza > 0.02; if (vaza.visible) { vaza.position.copy(P_VAZA).add(V(0, 0, 0.22)); vaza.scale.setScalar(2.6 * kVaza * (1 + 0.22 * Math.sin(t * 18))); vaza.material.opacity = kVaza; }
      caca.material.color.set(s >= tt.vazamento - 0.02 && s < tt.vazamento + 0.34 ? '#FF6A5A' : '#E6FBFF');
      sopro.m.visible = kVaza > 0.02;
      if (sopro.m.visible) {
        for (let i = 0; i < 60; i++) { const u = ((s - tt.vazamento) * 2.2 + hash(i * 3.1)) % 1, o = i * 3; sopro.pos[o] = P_VAZA.x + (hash(i) - 0.5) * 0.6 * u; sopro.pos[o + 1] = P_VAZA.y + 0.9 * u * (0.4 + hash(i * 2.2)); sopro.pos[o + 2] = P_VAZA.z + 0.2 + 1.4 * u; const k = (1 - u) * kVaza; sopro.cor[o] = 0.9 * k; sopro.cor[o + 1] = 0.95 * k; sopro.cor[o + 2] = 1.0 * k; }
        sopro.sujo();
      }

      // ---------- os motores: só no fim ----------
      // (os carrinhos e o encaixe estão acima; aqui só o brilho do encaixe)

      // ---------- duas semanas: catorze lâmpadas no chão, treze acendem ----------
      const t0L = tt.d4 + 0.15, t1L = tt.duas + 0.25;
      cal.lampadas.forEach((l, i) => {
        const a = t0L + ((t1L - t0L) * i) / 12;
        const k = i < 13 ? entre(s, a, a + 0.12) : 0;
        l.m.emissiveIntensity = k > 0 ? 1.15 + 0.6 * (1 - entre(s, a + 0.12, a + 0.5)) * k : 0;
        l.m.color.set(k > 0 ? '#5A4818' : '#2B313A');
      });
      const kDia = janela(s, tt.d4, tt.d4fim, 0.2, 0.4) * kEf;
      const dia = 1 + 0.13 * kDia * Math.sin(2 * PI * (s - tt.d4) * 1.35);
      hemi.intensity = 0.62 * dia; sol.intensity = 1.55 * dia; scene.backgroundIntensity = dia;

      // ---------- a pintura: a cortina de luz do arco e os jatos ----------
      const kArco = janela(s, tt.e1 - 0.15, tt.e1fim - 0.25, 0.25, 0.35) * kEf;
      arco.mFaixa.opacity = 0.14 * kArco;
      luzArco.intensity = 220 * kArco;
      const kJato = kArco * (0.55 + 0.45 * janela(s, tt.cento - 0.6, tt.e1fim - 0.25, 0.3, 0.3));
      jatos.m.visible = kJato > 0.02;
      if (jatos.m.visible) {
        for (let i = 0; i < NJ; i++) {
          const j = JAT[i], u = (s * 1.9 + j.fase) % 1, o = i * 3;
          const ry = 1.95, ty = Y_CHAO + ry * Math.sin(j.th), tz = ry * Math.cos(j.th);
          jatos.pos[o] = X.ARCO + 0.4 * u; jatos.pos[o + 1] = lerp(j.de.y, ty, u); jatos.pos[o + 2] = lerp(j.de.z, tz, u);
          const k = kJato * Math.sin(PI * u) * 0.75, c = j.azul ? [0.3, 0.45, 0.85] : [0.95, 0.97, 1.0];
          jatos.cor[o] = c[0] * k; jatos.cor[o + 1] = c[1] * k; jatos.cor[o + 2] = c[2] * k;
        }
        jatos.sujo();
      }

      // ---------- a linha dourada: de onde o corpo veio ----------
      const kOuro = janela(s, tt.tres - 0.1, tt.b2 - 0.2, 0.25, 0.4) * kEf;
      linhaOuro.visible = kOuro > 0.02;
      if (linhaOuro.visible) {
        const comp = 4000 * Math.pow(ease(s, tt.tres - 0.1, tt.tres + 1.0), 1.4) + 1;
        const x0 = xt - 46;
        linhaOuro.scale.set(comp, 1, 1); linhaOuro.position.set(x0 - comp / 2, 0.5, 0); mLinhaOuro.opacity = 0.95 * kOuro;
        pontaOuro.visible = true; pontaOuro.position.set(x0 - comp, 1.2, 0); pontaOuro.scale.setScalar(9 * kOuro); pontaOuro.material.opacity = kOuro; pontaOuro.material.rotation = t;
      } else pontaOuro.visible = false;

      // ---------- as luzes de navegação (no gancho e no voo) ----------
      const luzesNav = t < tt.volta || s >= tt.fazem;
      navE.visible = navD.visible = luzesNav;
      navE.scale.setScalar(1.3); navD.scale.setScalar(1.3);
      const fp = (t * 0.9) % 1;
      pisca.visible = luzesNav && fp < 0.08; pisca.position.set(-6, 1.95, 0); pisca.scale.setScalar(2.6);

      // ---------- as peças e os rebites do gancho ----------
      pecas.visible = kE > 0.004;
      if (pecas.visible) {
        for (let i = 0; i < NP; i++) {
          const q = PEC[i], ki = clamp(kE * (1.15 - 0.3 * hash(i * 2.9)));
          _p.copy(q.casa).addScaledVector(q.dir, q.dist * ki).add(V(0, Math.sin(t * 0.9 + i) * 0.25 * ki, 0));
          _q.setFromAxisAngle(q.eixo, ki * q.giro * PI + t * 0.4 * ki);
          _s.set(q.sx, q.sy, q.sz).multiplyScalar(Math.min(1, ki * 6));
          _m.compose(_p, _q, _s); pecas.setMatrixAt(i, _m);
        }
        pecas.instanceMatrix.needsUpdate = true;
      }
      const kRb = t < tt.volta ? pop(entre(t, tt.outro - 0.05, tt.outro + 0.35)) * (1 - ease(t, tt.vira, tt.vira + 0.45)) : 0;
      rebites.m.visible = kRb > 0.01;
      if (rebites.m.visible) {
        const brilho = 0.6 + 0.6 * janela(t, tt.rebites - 0.1, tt.parafusos + 0.6, 0.12, 0.5);
        for (let i = 0; i < NR; i++) {
          const r = REB[i], o = i * 3, ki = kE * 0.92;
          rebites.pos[o] = r.casa.x + r.dir.x * r.dist * ki; rebites.pos[o + 1] = r.casa.y + r.dir.y * r.dist * ki; rebites.pos[o + 2] = r.casa.z + r.dir.z * r.dist * ki;
          const k = kRb * brilho * (0.35 + 0.65 * Math.pow(0.5 + 0.5 * Math.sin(t * r.vel + r.fase), 3));
          rebites.cor[o] = 1.1 * k; rebites.cor[o + 1] = 1.15 * k; rebites.cor[o + 2] = 1.25 * k;
        }
        rebites.sujo();
      }

      // ---------- a câmera: no voo ela segue o avião ----------
      seguir(cam, t);
      const cy = cam.position.y;
      scene.fog.near = 170 + 3 * Math.max(0, cy - 10); scene.fog.far = 950 + 9 * Math.max(0, cy - 10);
      galpao.teto.visible = cy < 24.6;

      // ---------- os nomes para a conferência ----------
      AV.raiz.updateMatrixWorld(true);
      const W3 = (x, y, z) => V(x, y, z).applyMatrix4(AV.raiz.matrixWorld);
      const centro = W3(-1, 0.6, 0);
      registrar('aviao', centro, 14, true);
      if (s < tt.c1 + 3.5 || t < tt.b1) registrar('corpo', W3(0, 0, 0), 14, true);
      if (kE > 0.02) registrar('pecas', W3(0, 3, 0), 20, true);
      if (kRb > 0.05) registrar('rebites', W3(0, 2, 0), 20, true);
      if (reb || (t > tt.volta - 0.1 && t < tt.b1 + 0.1)) registrar('linha', null, 0);
      if (trem.g.visible && xt > -400 && s < tt.levanta + 2.2) registrar('trem', V(xt - 6, 3.0, 0), 16, true);
      if (kco > 0.05 && s < tt.c1) {
        const xm = (18 + Math.max(U.uCanoX.value, -12)) / 2;
        if (U.uCanoX.value < 17.6) registrar('canos', W3(Math.max(xm, -6), 0.5, -0.4), 4, true);
        const xf = (18.4 + Math.max(U.uFioX.value, -13)) / 2;
        if (U.uFioX.value < 17.8) registrar('fios', W3(Math.max(xf, -6), 0.3, -1.0), 4, true);
      }
      if (s > tt.c1 - 0.6 && s < tt.rodas + 1.4) registrar('guindaste', V(0, yGA - 0.5, 0), 6, true);
      if (s > tt.c1 - 0.5 && s < tt.c2fim + 0.5) registrar('asas', W3(-1, -0.8, 9 + offAsa), 8, true);
      if (s > tt.rodas - 0.4 && s < tt.c2) registrar('rodas', W3(-1.5, -2.9, 0), 3.5, true);
      if (kx > 0.3) registrar('tanque', W3(-1.2, -0.7, 8), 6.5, true);
      if (s > tt.d1 - 0.3 && s < tt.d2) registrar('cauda', W3(XC_DERIVA + (xb - xa - XC_DERIVA) * (1 - kc), 5 + yPend * (1 - kc), 0), 5, true);
      if (kAneis > 0.05 || kBar > 0.05) registrar('ar', centro, 13, true);
      else if (kCaca > 0.05) registrar('ar', W3(caca.position.x, P_VAZA.y, P_VAZA.z), 2.5, true);
      if (s > tt.d3 - 0.4 && s < tt.d4) registrar('motores', presoMot ? W3(DIM.MOTOR.x, DIM.MOTOR.y, DIM.MOTOR.z) : V(XMOT, Y_CHAO + DIM.MOTOR.y + yCar, zCar), 2.6, true);
      if (s > tt.d4 + 0.3 && s < tt.e1) registrar('semanas', V(...cal.centro), 19, true);
      if (kArco > 0.05) registrar('pintura', V(X.ARCO, 7.5, 0), 13, true);
      if (kJato > 0.05 && s > tt.cento - 0.8) registrar('tinta', V(X.ARCO, 7, 2), 10, true);
      if (s >= tt.fazem - 0.1) registrar('voo', centro, 14, true);
      if (kJ > 0.05) registrar('janela', W3(AV.bancoJanela.position.x, AV.bancoJanela.position.y + 0.5, AV.bancoJanela.position.z), 1.0, true);
      if (kC > 0.05) registrar('corredor', W3(AV.bancoCorredor.position.x, AV.bancoCorredor.position.y + 0.5, AV.bancoCorredor.position.z), 1.0, true);
    },
  };
}
