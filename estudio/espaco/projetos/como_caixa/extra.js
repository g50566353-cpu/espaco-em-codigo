// "Como é feita uma caixa de som": o alto-falante, a caixa, o tweeter e as ondas são desenhados aqui.
// O plano.json só tem a câmera, os sons, o rebobinar e os nomes (eventos falsos) que a conferência cobra.
//
// Um palco só: o alto-falante em corte, com o eixo para +z (a frente) e um quarto aberto do lado +x,
// onde a câmera fica. O centro do alto-falante grande fica em W0 = (0, -0.8, 0). A caixa vai de x -2 a 2,
// y -4.2 a 3.8, z -3.2 a 0; o lado +x não tem parede (corte). O tweeter fica em (0, 2.4), o furo em (0, -3.3).
//
// Tudo é função de t (os quadros saem em qualquer ordem). No gancho a caixa está pronta; no "volta a fita"
// tudo sobe e some; do B1 em diante as peças voltam na ordem da fala.
//
// Nomes registrados para a conferência: caixa, cone, ima, bobina, ondas, pecas, calco, borda, corrente,
// setas, tras, frente, furo, tweeter, ano, grave, agudo.
import { kit } from '../como_aviao/hangar.js';
import { CURVAS } from '../../camera.js';

export function montar({ THREE, scene, tempo, registrar }) {
  const PI = Math.PI;
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const entre = (t, a, b) => clamp((t - a) / (b - a));
  const CS = CURVAS.suave;
  const ease = (t, a, b) => CS(entre(t, a, b));
  const lerp = (a, b, e) => a + (b - a) * e;
  const pop = (x) => { x = clamp(x); const c = 1.7; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
  const janela = (t, a, b, din = 0.25, dout = 0.35) => CS(entre(t, a - din, a)) * (1 - CS(entre(t, b, b + dout)));
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const T = (x) => tempo(x, 'extra');
  const kt = kit(THREE);
  const { mat, basico, malha, tela, radial, grupo } = kt;

  // ---------- os tempos, presos à fala ----------
  const tt = {};
  for (const [n, v] of Object.entries({
    papel: 'A1:papel', a2: 'A2', ima0: 'A2:ima', fio0: 'A2:fio', musica0: 'A2:musica', volta: 'A2:volta', a2fim: 'A2.fim',
    b1: 'B1', ima: 'B1:ima', anel: 'B1:anel', b2: 'B2', bobina: 'B2:bobina', cobre: 'B2:cobre',
    b3: 'B3', calco: 'B3:calco', cone: 'B3:cone', borda: 'B3:borda', sai: 'B3:sai', b3fim: 'B3.fim',
    c1: 'C1', musica: 'C1:musica', eletr: 'C1:eletricidade', c2: 'C2', c24: 'C2.4', puxa: 'C2:puxa', empurra: 'C2:empurra', treme: 'C2:treme', ar: 'C2:ar',
    d1: 'D1', solto: 'D1:solto', grave1: 'D1:grave', d2: 'D2', tras: 'D2:tras', anula: 'D2:anula', frente: 'D2:frente',
    d3: 'D3', caixa: 'D3:caixa', prende: 'D3:prende', d3fim: 'D3.fim', d4: 'D4', furo: 'D4:furo', vira: 'D4:vira', reforca: 'D4:reforca', d4fim: 'D4.fim',
    e1: 'E1', tweeter: 'E1:tweeter', vinte: 'E1:vinte', agudos: 'E1:agudos', e2: 'E2', cem: 'E2:cem', e2fim: 'E2.fim',
    q1: 'Q1', q13: 'Q1.3', grave: 'Q1:grave', agudo: 'Q1:agudo', comenta: 'Q1:comenta', fim: 'fim',
  })) tt[n] = T(v);
  const FIM = tt.fim + 3;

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
  const key = new THREE.DirectionalLight(0xfff0e0, 1.7); key.position.set(-8, 14, 14); scene.add(key);
  const rim = new THREE.DirectionalLight(0x9db8ff, 0.75); rim.position.set(10, 26, -14); scene.add(rim);   // contorno alto: baixo, ele espelha no metal
  const fill = new THREE.PointLight(0xffd9b0, 60, 0, 2); fill.position.set(7, 2, 6); scene.add(fill);
  const texPiso = radial([[0, 'rgba(70,82,104,1)'], [0.5, 'rgba(30,36,48,1)'], [1, 'rgba(8,10,14,1)']], 256);
  const piso = malha(new THREE.CircleGeometry(16, 64), mat('#FFFFFF', { map: texPiso, roughness: 0.35, metalness: 0.2 }), scene, [0, -4.25, -1.4]);
  piso.rotation.x = -PI / 2;

  // ---------- texturas ----------
  const texPonto = radial([[0, 'rgba(255,255,255,1)'], [0.35, 'rgba(255,255,255,0.8)'], [1, 'rgba(255,255,255,0)']]);
  const texPapel = tela(512, 512, (g, w, h) => {
    g.fillStyle = '#D9C9A3'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 9000; i++) { g.fillStyle = `rgba(${Math.random() < 0.5 ? '90,70,40' : '255,250,235'},${(Math.random() * 0.08).toFixed(3)})`; g.fillRect(Math.random() * w, Math.random() * h, 2 + Math.random() * 3, 1); }
    g.strokeStyle = 'rgba(120,95,60,0.25)'; g.lineWidth = 2; for (let y = 0; y < h; y += 46) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
  });
  const texCobre = tela(64, 512, (g, w, h) => {
    for (let y = 0; y < h; y += 4) { const c = 150 + Math.floor(Math.random() * 40); g.fillStyle = `rgb(${c + 60},${c - 30},${c - 90})`; g.fillRect(0, y, w, 3); g.fillStyle = '#5A2E12'; g.fillRect(0, y + 3, w, 1); }
  });
  const texCaixa = tela(256, 256, (g, w, h) => {
    g.fillStyle = '#2C3038'; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 2500; i++) { g.fillStyle = `rgba(255,255,255,${(Math.random() * 0.04).toFixed(3)})`; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
  });

  // ---------- peças por revolução, com um quarto aberto para +x (o corte) ----------
  const PHI0 = 0.75 * PI, PHIL = 1.5 * PI;
  function lathe(pts, m, pai, z = 0) {
    const geo = new THREE.LatheGeometry(pts.map(([r, h]) => new THREE.Vector2(r, h)), 72, PHI0, PHIL);
    const me = new THREE.Mesh(geo, m); me.rotation.x = PI / 2; me.position.z = z; pai.add(me); return me;
  }
  const anel = (r0, r1, z0, z1, m, pai) => lathe([[r0, z0], [r1, z0], [r1, z1], [r0, z1], [r0, z0]], m, pai);
  const lado2 = (o) => ({ side: THREE.DoubleSide, ...o });
  const mFerrite = mat('#33363C', lado2({ roughness: 0.75, metalness: 0.15 }));
  const mAco = mat('#9AA2AE', lado2({ roughness: 0.32, metalness: 0.7 }));
  const mCobre = mat('#FFFFFF', lado2({ map: texCobre, roughness: 0.35, metalness: 0.55 }));
  const mTubo = mat('#B8863B', lado2({ roughness: 0.45, metalness: 0.1 }));
  const mPapel = mat('#FFFFFF', lado2({ map: texPapel, roughness: 0.85 }));
  const mBorda = mat('#16181C', lado2({ roughness: 0.6 }));
  const mAranha = mat('#C9A54A', lado2({ roughness: 0.9 }));
  const mCesto = mat('#4A505A', lado2({ roughness: 0.4, metalness: 0.6 }));
  const mCalco = mat('#FF8A2A', lado2({ roughness: 0.5, transparent: true, opacity: 0.92 }));

  const W0 = V(0, -0.8, 0);
  const AF = grupo(scene, [W0.x, W0.y, W0.z]);           // o alto-falante grande
  const P = {};                                            // as peças, cada uma num grupo que pode subir e sumir
  const peca = (nome) => { const g = grupo(AF); P[nome] = g; return g; };

  // o ímã: placa de trás, polo do meio, anel de ferrite, placa da frente
  const gIma = peca('ima');
  anel(0, 1.05, -2.2, -2.05, mAco, gIma); anel(0, 0.33, -2.05, -1.45, mAco, gIma);
  const ferrite = anel(0.55, 1.05, -2.05, -1.6, mFerrite, gIma); anel(0.42, 1.05, -1.6, -1.45, mAco, gIma);
  // a bobina: o tubo e o fio de cobre enrolado
  const gBob = peca('bobina');
  anel(0.37, 0.385, -1.62, -1.05, mTubo, gBob);
  const fioBob = anel(0.385, 0.41, -1.62, -1.32, mCobre, gBob);
  // o calço (a luva laranja que centraliza a bobina)
  const gCal = peca('calco');
  anel(0.335, 0.365, -1.6, -0.2, mCalco, gCal);
  // o cone de papel, a aranha, a tampinha e o cesto
  const gCone = peca('cone');
  const ptsCone = []; for (let i = 0; i <= 16; i++) { const u = i / 16; ptsCone.push([lerp(0.41, 1.46, u), lerp(-1.08, -0.2, Math.pow(u, 0.8))]); }
  const cone = lathe(ptsCone.concat(ptsCone.slice().reverse().map(([r, h]) => [r, h - 0.02])), mPapel, gCone);
  const ptsAr = []; for (let i = 0; i <= 40; i++) { const u = i / 40; ptsAr.push([lerp(0.41, 1.0, u), -1.12 + 0.035 * Math.sin(u * PI * 10)]); }
  lathe(ptsAr, mAranha, gCone);
  const ptsTampa = []; for (let i = 0; i <= 12; i++) { const a = (i / 12) * PI / 2; ptsTampa.push([0.43 * Math.sin(a), -1.04 + 0.2 * Math.cos(a)]); }
  const tampa = lathe(ptsTampa, mPapel, gCone);
  // a borda mole (meia rosca de borracha)
  const gBorda = peca('borda');
  const ptsBorda = []; for (let i = 0; i <= 16; i++) { const a = PI - (i / 16) * PI; ptsBorda.push([1.56 + 0.11 * Math.cos(a), -0.2 + 0.12 * Math.sin(a)]); }
  lathe(ptsBorda, mBorda, gBorda);
  // o cesto (a armação de metal) vem com o ímã
  anel(1.66, 1.8, -0.3, -0.2, mCesto, gIma);
  for (const a of [PI, PI / 2, -PI / 2]) {              // hastes do cesto (nenhuma no quarto aberto)
    const ini = V(1.68 * Math.cos(a), 1.68 * Math.sin(a), -0.28), fimH = V(1.0 * Math.cos(a), 1.0 * Math.sin(a), -1.5);
    const d = fimH.clone().sub(ini); const h = malha(new THREE.CylinderGeometry(0.045, 0.045, d.length(), 8), mCesto, gIma);
    h.position.copy(ini).addScaledVector(d, 0.5); h.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize());
  }
  // os fios que levam a música até a bobina (pela parte de cima)
  const caminhoFio = new THREE.CatmullRomCurve3([V(0, 0.42, -1.4), V(0, 1.15, -1.3), V(0, 1.7, -1.9), V(0, 2.1, -3.0), V(0, 2.2, -4.6)]);
  const gFios = peca('fios');
  for (const dx of [-0.07, 0.07]) {
    const c = new THREE.CatmullRomCurve3(caminhoFio.points.map((p) => p.clone().add(V(dx, 0, 0))));
    malha(new THREE.TubeGeometry(c, 60, 0.022, 6, false), mat(dx < 0 ? '#C0392B' : '#20242A', { roughness: 0.5 }), gFios);
  }

  // ---------- a caixa (sem a parede do lado +x) ----------
  const CX = { x0: -2, x1: 2, y0: -4.2, y1: 3.8, z0: -3.2, z1: 0 };
  const mCaixa = mat('#FFFFFF', { map: texCaixa, roughness: 0.75, side: THREE.DoubleSide });
  const mFrente = mat('#15171B', { roughness: 0.65, side: THREE.DoubleSide });
  const paredes = {};
  const parede = (nome, geo, m, pos) => { const me = malha(geo, m, scene, pos); me.userData.ocl = true; paredes[nome] = { me, base: me.position.clone() }; return me; };
  const E = 0.22;
  parede('fundo', new THREE.BoxGeometry(4, 8, E), mCaixa, [0, -0.2, CX.z0 + E / 2]);
  parede('esq', new THREE.BoxGeometry(E, 8, 3.2), mCaixa, [CX.x0 + E / 2, -0.2, -1.6]);
  parede('topo', new THREE.BoxGeometry(4, E, 3.2), mCaixa, [0, CX.y1 - E / 2, -1.6]);
  parede('base', new THREE.BoxGeometry(4, E, 3.2), mCaixa, [0, CX.y0 + E / 2, -1.6]);
  {
    const sh = new THREE.Shape(); sh.moveTo(-2, -4.2); sh.lineTo(2, -4.2); sh.lineTo(2, 3.8); sh.lineTo(-2, 3.8); sh.lineTo(-2, -4.2);
    for (const [y, r] of [[-0.8, 1.62], [2.4, 0.52], [-3.3, 0.4]]) { const h = new THREE.Path(); h.absarc(0, y, r, 0, 2 * PI, true); sh.holes.push(h); }
    const geo = new THREE.ExtrudeGeometry(sh, { depth: 0.25, bevelEnabled: false, curveSegments: 48 });
    parede('frente', geo, mFrente, [0, 0, -0.5]);
  }
  // o duto do furo (meio aberto do lado da câmera)
  const gDuto = grupo(scene, [0, -3.3, 0]);
  const mDuto = mat('#202329', { roughness: 0.6, side: THREE.DoubleSide });
  anel(0.36, 0.4, -1.9, -0.25, mDuto, gDuto);
  const brilhoDuto = new THREE.Sprite(new THREE.SpriteMaterial({ map: texPonto, color: new THREE.Color('#FF6A4A'), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 }));
  brilhoDuto.scale.setScalar(1.4); brilhoDuto.position.set(0, -3.3, -0.1); scene.add(brilhoDuto);

  // ---------- o tweeter ----------
  const TW = grupo(scene, [0, 2.4, 0]);
  anel(0.3, 0.56, -0.3, -0.2, mat('#1C1E22', lado2({ roughness: 0.5 })), TW);
  const ptsDomo = []; for (let i = 0; i <= 12; i++) { const a = (i / 12) * PI / 2; ptsDomo.push([0.3 * Math.sin(a), -0.24 + 0.16 * Math.cos(a)]); }
  const domo = lathe(ptsDomo, mat('#D8DCE2', lado2({ roughness: 0.25, metalness: 0.75 })), TW);
  anel(0, 0.4, -0.75, -0.3, mFerrite, TW);

  // ---------- as ondas: anéis que crescem ----------
  const geoAnel = new THREE.TorusGeometry(1, 0.022, 6, 96);
  const aneis = [];
  for (let i = 0; i < 90; i++) {
    const m = new THREE.Mesh(geoAnel, new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 }));
    m.visible = false; scene.add(m); aneis.push(m);
  }
  const AZUL = new THREE.Color('#4FB4FF'), VERM = new THREE.Color('#FF5A4A'), OURO = new THREE.Color('#FFC94A');
  let iAnel = 0;
  function poeAnel(c, r, cor, op, grossura = 1) {
    if (op <= 0.003 || iAnel >= aneis.length) return;
    const m = aneis[iAnel++]; m.visible = true; m.position.copy(c); m.scale.set(r, r, grossura * Math.max(1, r * 0.6));
    m.material.color.copy(cor); m.material.opacity = Math.min(1, op);
  }
  // um emissor: anéis que nascem em `org`, andam `dir` (+1 frente, −1 trás) e crescem
  function emissor(t, org, dir, cor, k, { periodo = 0.7, n = 4, r0 = 1.4, cresce = 2.2, anda = 3.2, fase = 0, gros = 1 } = {}) {
    if (k <= 0.003) return;
    for (let i = 0; i < n; i++) {
      let u = ((t + fase) / periodo + i / n) % 1; if (u < 0) u += 1;
      poeAnel(V(org.x, org.y, org.z + dir * anda * u), r0 + cresce * u, cor, k * Math.sin(PI * Math.min(1, u * 1.25)) * (1 - u * 0.6), gros);
    }
  }

  // ---------- setas e pulsos ----------
  const mSeta = basico('#FFC94A', { transparent: true, opacity: 0 });
  const seta = grupo(scene);
  malha(new THREE.CylinderGeometry(0.07, 0.07, 1.0, 12), mSeta, seta, [0, -0.25, 0]);
  malha(new THREE.ConeGeometry(0.2, 0.42, 16), mSeta, seta, [0, 0.45, 0]);
  const pulsos = []; for (let i = 0; i < 6; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: texPonto, color: OURO, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); s.scale.setScalar(0.5); s.visible = false; scene.add(s); pulsos.push(s); }
  const clarao = new THREE.Sprite(new THREE.SpriteMaterial({ map: texPonto, color: new THREE.Color('#FFFFFF'), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 }));
  scene.add(clarao);
  const pulsoVerm = new THREE.Sprite(new THREE.SpriteMaterial({ map: texPonto, color: VERM, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 }));
  pulsoVerm.scale.setScalar(0.9); scene.add(pulsoVerm);

  // ---------- os estados (0 = no lugar, 1 = longe e sumido) ----------
  // no "volta a fita" tudo sobe e some; cada peça volta descendo na sua palavra
  const fora = (t, ordem, volta) => {
    if (t < tt.volta) return 0;
    const sobe = ease(t, tt.volta + ordem * 0.08, tt.volta + 0.55 + ordem * 0.08);
    return volta == null ? sobe : sobe * (1 - ease(t, volta - 0.55, volta + 0.05));
  };
  const kPeca = {
    ima: (t) => fora(t, 3, tt.ima - 0.1),
    bobina: (t) => fora(t, 4, tt.bobina - 0.05),
    calco: (t) => (t < tt.volta ? 1 : t < tt.sai ? 1 - ease(t, tt.calco - 0.5, tt.calco + 0.05) : ease(t, tt.sai, tt.sai + 0.6)),
    cone: (t) => fora(t, 5, tt.cone),
    borda: (t) => fora(t, 6, tt.borda),
    fios: (t) => fora(t, 2, tt.c1 + 0.2),
  };
  const kParede = (nome, i) => (t) => fora(t, i * 0.6, tt.d3 + 0.45 + i * 0.16);
  const kTw = (t) => fora(t, 1, tt.tweeter);
  const SAI = { fundo: V(0, 0, -6), esq: V(-6, 0, 0), topo: V(0, 7, 0), base: V(0, -7, 0), frente: V(0, 0, 6) };
  const ORD = { frente: 0, topo: 1, esq: 2, fundo: 3, base: 4 };

  const vibra = (t, amp, hz) => amp * Math.sin(2 * PI * hz * t);

  return {
    desenhar(t) {
      iAnel = 0; aneis.forEach((a) => { a.visible = false; });

      // peças do alto-falante: sobem (y) e somem
      for (const [nome, f] of Object.entries(kPeca)) {
        const k = f(t), g = P[nome];
        g.visible = k < 0.995;
        if (nome === 'calco') { g.position.set(0, 0, 3.2 * k); g.traverse((o) => { if (o.material) o.material.opacity = 0.92 * (1 - k * k); }); continue; }
        g.position.set(0, 7 * k * k, 0); g.scale.setScalar(Math.max(0.001, 1 - 0.3 * k));
      }
      // o tremor do cone (com a bobina, a aranha e a borda junto)
      let amp = 0;
      if (t < tt.volta) amp = 0.05;
      else if (t > tt.treme - 0.1) amp = 0.09 * ease(t, tt.treme - 0.1, tt.treme + 0.2);
      if (t > tt.puxa - 0.1 && t < tt.treme) amp = 0.12;
      const hz = t > tt.puxa - 0.1 && t < tt.treme ? 0.9 : 2.6;
      const dz = vibra(t, amp, hz);
      for (const n of ['bobina', 'cone', 'borda']) P[n].position.z += dz;
      cone.scale.z = 1; // o cone anda inteiro

      // brilhos de destaque: o papel, o ímã, a bobina
      const kPapel = janela(t, tt.papel, tt.a2 + 0.2) + 0.9 * janela(t, tt.cone, tt.borda) + janela(t, tt.cem - 0.1, FIM, 0.3, 0.1) * 0.0;
      mPapel.emissive = mPapel.emissive || new THREE.Color(); mPapel.emissive.set('#FFB347').multiplyScalar(0.35 * kPapel);
      const kSepia = ease(t, tt.cem - 0.15, tt.cem + 0.35) * (1 - ease(t, tt.q1, tt.q1 + 0.5));
      mPapel.color.set('#FFFFFF').lerp(new THREE.Color('#C08A3E'), 0.6 * kSepia);
      mPapel.emissive.add(new THREE.Color('#FFB040').multiplyScalar(0.3 * kSepia));
      const kIma = janela(t, tt.ima0, tt.fio0) + janela(t, tt.ima, tt.b2) * 0.8;
      mFerrite.emissive = mFerrite.emissive || new THREE.Color(); mFerrite.emissive.set('#FF5A4A').multiplyScalar(0.45 * kIma);
      const kBob = janela(t, tt.fio0, tt.musica0) + 0.8 * janela(t, tt.cobre, tt.b3) + janela(t, tt.c2, tt.treme) * (0.6 + 0.4 * Math.abs(Math.sin(2 * PI * 0.9 * t)));
      mCobre.emissive = mCobre.emissive || new THREE.Color(); mCobre.emissive.set('#FF9A3A').multiplyScalar(0.7 * kBob);
      mBorda.emissive = mBorda.emissive || new THREE.Color(); mBorda.emissive.set('#4FB4FF').multiplyScalar(0.5 * janela(t, tt.borda, tt.sai));
      mCalco.emissive = mCalco.emissive || new THREE.Color(); mCalco.emissive.set('#FF8A2A').multiplyScalar(0.4 * janela(t, tt.calco, tt.b3fim));

      // a caixa: pronta no gancho, some no volta, as paredes chegam no D3
      let kCaixaTot = 0;
      for (const [nome, p] of Object.entries(paredes)) {
        const k = kParede(nome, ORD[nome])(t);
        p.me.position.copy(p.base).addScaledVector(SAI[nome], CS(k));
        p.me.visible = k < 0.995; kCaixaTot += 1 - k;
      }
      const caixaPronta = kCaixaTot > 0.8;
      gDuto.visible = paredes.base.me.visible && kParede('base', 4)(t) < 0.5;
      // o tweeter
      const kt2 = kTw(t); TW.visible = kt2 < 0.995; TW.position.set(0, 2.4 + 6 * kt2 * kt2, 0);
      domo.position.z = -0.0 + (t > tt.vinte - 0.1 ? vibra(t, 0.015, 9) : 0);

      // ---------- as ondas ----------
      const frenteW = V(0, W0.y, 0.25), trasW = V(0, W0.y, -2.3);
      // gancho: a caixa tocando
      emissor(t, frenteW, 1, AZUL, 0.8 * (1 - ease(t, tt.volta - 0.2, tt.volta + 0.2)), { periodo: 0.8, n: 4 });
      emissor(t, V(0, 2.4, 0.1), 1, OURO, 0.6 * (1 - ease(t, tt.volta - 0.2, tt.volta + 0.2)), { periodo: 0.3, n: 5, r0: 0.4, cresce: 0.9, anda: 1.4, gros: 0.6 });
      const kMusica = janela(t, tt.musica0, tt.volta, 0.2, 0.2);
      emissor(t, frenteW, 1, AZUL, 0.9 * kMusica, { periodo: 0.5, n: 5, cresce: 3, anda: 4 });
      // C2: o cone treme e empurra o ar
      const kAr = ease(t, tt.c24 - 0.15, tt.c24 + 0.15) * (1 - ease(t, tt.d1 - 0.1, tt.d1 + 0.3));
      emissor(t, frenteW, 1, AZUL, 0.95 * kAr, { periodo: 0.6, n: 5, cresce: 2.6, anda: 3.6 });
      // D1–D2: solto, fraco na frente e vermelho atrás
      const kSolto = ease(t, tt.d1 - 0.1, tt.d1 + 0.3) * (1 - ease(t, tt.caixa, tt.caixa + 0.4));
      emissor(t, frenteW, 1, AZUL, 0.38 * kSolto, { periodo: 0.75, n: 4, cresce: 1.4, anda: 2.2 });
      const kTras = kSolto * (0.45 + 0.55 * janela(t, tt.tras, tt.frente + 0.6));
      emissor(t, trasW, -1, VERM, kTras, { periodo: 0.75, n: 4, cresce: 1.4, anda: 2.2, fase: 0.37 });
      // D2: o anel vermelho dá a volta na borda e apaga o azul
      const u = entre(t, tt.tras, tt.anula + 0.15);
      if (u > 0 && t < tt.frente + 0.5) {
        const some = 1 - ease(t, tt.anula + 0.05, tt.anula + 0.45);
        const zv = lerp(-1.6, 1.3, CS(u)), rv = lerp(1.5, 2.5, Math.sin(PI * 0.5 * CS(u)));
        poeAnel(V(0, W0.y, zv), rv, VERM, 1.0 * some, 1.6);
        poeAnel(V(0, W0.y, lerp(0.3, 1.3, CS(u))), lerp(1.55, 2.5, CS(u)), AZUL, 1.0 * some, 1.6);
        const kc = janela(t, tt.anula + 0.05, tt.anula + 0.2, 0.08, 0.4);
        clarao.material.opacity = 0.9 * kc; clarao.position.set(0, W0.y, 1.3); clarao.scale.setScalar(2 + 4 * kc);
      } else clarao.material.opacity = 0;
      // D3: a caixa fecha e o som de trás fica preso e apaga
      const kPreso = ease(t, tt.caixa + 0.5, tt.prende) * (1 - ease(t, tt.d4fim, tt.d4fim + 0.5));
      for (let i = 0; i < 3; i++) {
        const v = ((t / 0.9 + i / 3) % 1);
        poeAnel(V(0, W0.y, -1.9 - 0.9 * v), 0.6 + 1.0 * v, VERM, 0.75 * kPreso * (1 - v), 1.2);
      }
      const kComCaixa = ease(t, tt.prende - 0.2, tt.prende + 0.4);
      emissor(t, frenteW, 1, AZUL, 0.7 * kComCaixa * (1 - ease(t, tt.e1, tt.e1 + 0.4)), { periodo: 0.7, n: 4, cresce: 2.4, anda: 3.2 });
      // D4: o furo vira o som de trás
      const kFuro = janela(t, tt.furo, tt.d4fim, 0.2, 0.4);
      brilhoDuto.material.opacity = 0.8 * kFuro;
      const uv = entre(t, tt.vira - 0.05, tt.vira + 0.9);
      if (uv > 0 && uv < 1) {
        let p;
        if (uv < 0.45) p = V(0, lerp(-1.5, -3.3, uv / 0.45), -2.4);
        else p = V(0, -3.3, lerp(-2.4, 0.3, (uv - 0.45) / 0.55));
        pulsoVerm.position.copy(p); pulsoVerm.material.opacity = 0.95; pulsoVerm.material.color.copy(VERM).lerp(AZUL, entre(uv, 0.7, 1));
      } else pulsoVerm.material.opacity = 0;
      const kRef = ease(t, tt.reforca - 0.3, tt.reforca + 0.1) * (1 - ease(t, tt.e1, tt.e1 + 0.4));
      emissor(t, V(0, -3.3, 0.1), 1, AZUL, 0.9 * kRef, { periodo: 0.7, n: 4, r0: 0.4, cresce: 2.2, anda: 2.6, fase: 0.2, gros: 1.4 });
      emissor(t, frenteW, 1, AZUL, 1.0 * kRef, { periodo: 0.7, n: 4, cresce: 3.0, anda: 3.6, gros: 1.6 });
      // E1: o tweeter, anéis dourados rápidos
      const kTwOnda = ease(t, tt.vinte - 0.2, tt.vinte + 0.1) * (1 - ease(t, tt.e2, tt.e2 + 0.4));
      emissor(t, V(0, 2.4, 0.1), 1, OURO, kTwOnda, { periodo: 0.22, n: 8, r0: 0.35, cresce: 1.1, anda: 1.8, gros: 0.6 });
      // Q1: grave (azul largo) e agudo (dourado rápido), até o fim da cauda
      const kGrave = ease(t, tt.grave - 0.2, tt.grave + 0.2);
      const kAgudo = ease(t, tt.q13 - 0.25, tt.q13 + 0.1);
      emissor(t, frenteW, 1, AZUL, kGrave * (1 - 0.4 * kAgudo), { periodo: 1.0, n: 4, cresce: 3.4, anda: 4, gros: 1.8 });
      emissor(t, V(0, 2.4, 0.1), 1, OURO, kAgudo, { periodo: 0.22, n: 8, r0: 0.35, cresce: 1.1, anda: 1.8, gros: 0.6 });
      // E2: um anel dourado em volta do cone (cem anos)
      const kAno = janela(t, tt.cem, tt.e2fim + 0.2, 0.2, 0.4);
      poeAnel(V(0, W0.y, -0.1), 1.95 + 0.08 * Math.sin(t * 3), OURO, 0.9 * kAno, 2);

      // C1: a eletricidade pelos fios até a bobina
      const kCorr = ease(t, tt.musica - 0.1, tt.musica + 0.2) * (1 - ease(t, tt.treme, tt.treme + 0.4));
      pulsos.forEach((s, i) => {
        if (kCorr <= 0.01 || !P.fios.visible) { s.visible = false; return; }
        const v = 1 - ((t * 0.9 + i / pulsos.length) % 1);
        s.visible = true; s.position.copy(caminhoFio.getPointAt(v)).add(W0); s.material.opacity = kCorr; s.scale.setScalar(0.35 + 0.15 * Math.sin(t * 9 + i));
      });
      // C2: a seta que puxa e empurra (perto da bobina, do lado aberto)
      const kSeta = janela(t, tt.puxa - 0.05, tt.treme + 0.3, 0.2, 0.3);
      mSeta.opacity = kSeta;
      const sentido = t < tt.empurra - 0.05 ? -1 : (t < tt.treme ? 1 : Math.sign(Math.sin(2 * PI * 0.9 * t)) || 1);
      seta.position.set(1.25, W0.y + 0.1, -1.0); seta.rotation.set(sentido * PI / 2, 0, 0); seta.scale.setScalar(0.85 * pop(entre(t, tt.puxa - 0.15, tt.puxa + 0.2)) + 0.001);
      seta.visible = kSeta > 0.01;

      // ---------- registros para a conferência ----------
      const w = (x, y, z) => V(x, y, z);
      if (caixaPronta) registrar('caixa', w(0, -0.2, -1.6), 4.4, true);
      if (P.cone.visible) registrar('cone', w(0, W0.y, -0.6), 1.5, true);
      if (P.ima.visible) registrar('ima', w(0, W0.y, -1.8), 1.05, true);
      if (P.bobina.visible) registrar('bobina', w(0, W0.y, -1.4), 0.6, true);
      if (P.calco.visible) registrar('calco', w(0, W0.y, -0.9 + P.calco.position.z), 0.7, true);
      if (P.borda.visible) registrar('borda', w(0, W0.y, -0.2), 1.6, true);
      const kOnd = Math.max(kMusica, kAr, kRef, kGrave, kSolto * 0.6, t < tt.volta ? 0.8 : 0);
      if (kOnd > 0.2) registrar('ondas', w(0, W0.y, 1.4), 2.6, true);
      if (t >= tt.volta - 0.05 && t < tt.b1 + 0.6) registrar('pecas', w(0, 1.5, -1.2), 4, true);
      if (kCorr > 0.2) registrar('corrente', w(0, W0.y + 1.3, -2.2), 1.4, true);
      if (kSeta > 0.2) registrar('setas', w(1.25, W0.y, -1.0), 0.8, true);
      if (kTras > 0.2 || kPreso > 0.2 || uv > 0) registrar('tras', w(0, W0.y, -2.8), 1.8, true);
      if (u > 0 && t < tt.frente + 0.6 || kRef > 0.2) registrar('frente', w(0, W0.y, 1.0), 2.2, true);
      if (gDuto.visible && kFuro > 0.1) registrar('furo', w(0, -3.3, 0.05), 0.5, true);
      if (TW.visible) registrar('tweeter', w(0, 2.4, -0.3), 0.6, true);
      if (kAno > 0.2) registrar('ano', w(0, W0.y, -0.1), 2, true);
      if (kGrave > 0.2) registrar('grave', w(0, W0.y, 0.8), 2.4, true);
      if (kAgudo > 0.2) registrar('agudo', w(0, 2.4, 0.4), 0.9, true);
    },
  };
}
