// "Onde fica a nuvem que guarda as suas fotos": a maquete inteira é desenhada aqui.
// O plano.json só tem a câmera, os sons, o rebobinar e os nomes (eventos falsos) que a conferência cobra.
//
// O palco é uma maquete só. Na frente (z positivo), o chão com o celular; no meio, o mar em corte
// (a água por cima e o cabo deitado no fundo, vistos pela face cortada em x = +2,6); atrás, o chão do
// outro lado, com o prédio (e, no fim, os três prédios). A nuvem fica no céu, em cima do prédio.
// A foto só voa pelo ar no começo (a ideia de "subir para a nuvem"); depois, todo dado anda como luz:
// pela fibra, pelo cabo no fundo do mar e pelo chão entre os prédios.
//
// Nomes registrados para a conferência: celular, foto, nuvem, chao, predio, fogo, bits, luz, fibra, mar,
// cabo, satelite, computadores, disco, predios, copias, distancia.
import { linhaGorda } from '../../linhas.js';

export function montar({ THREE, scene, camera, W, H, tempo, registrar }) {
  // ---------- ajudantes ----------
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const suave = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
  const entre = (t, a, b) => clamp((t - a) / (b - a));
  const lerp = (a, b, e) => a + (b - a) * e;
  const pop = (x) => { x = clamp(x); const c = 2.0; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
  const janela = (t, a, b, din = 0.3, dout = 0.3) => suave(entre(t, a, a + din)) * (1 - suave(entre(t, b, b + dout)));
  const hash = (i) => { const s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const T = (x) => tempo(x, 'extra');

  // ---------- os tempos, presos à fala ----------
  const tt = {};
  for (const [k, v] of Object.entries({
    salva: 'A1:salva', fotoA1: 'A1:foto', a12: 'A1.2', desce: 'A1:desce',
    chao: 'A2:chao', a22: 'A2.2', predio: 'A2:predio',
    pegarA3: 'A3:pegar', fogoA3: 'A3:fogo', a33: 'A3.3', a3fim: 'A3.fim',
    vira: 'B1:vira', zeros: 'B1:zeros', uns: 'B1:uns', b13: 'B1.3', piscadas: 'B1:piscadas', cabelo: 'B1:cabelo',
    b2: 'B2', b22: 'B2.2', caboW: 'B2:cabo',
    b3: 'B3', b34: 'B3.4', satelite: 'B3:satelite',
    c1: 'C1', entra: 'C1:entra', c12fim: 'C1.2.fim', c13: 'C1.3',
    c2: 'C2', gravada: 'C2:gravada', gira: 'C2:gira', cento: 'C2:cento', c24: 'C2.4', c2fim: 'C2.fim',
    d1: 'D1', pegou: 'D1:pegou', fogoD1: 'D1:fogo',
    so: 'D2:so', d22: 'D2.2', perdeu: 'D2:perdeu',
    d3: 'D3', d31fim: 'D3.1.fim', copiam: 'D3:copiam', d34: 'D3.4',
    sao: 'D4:sao', menos: 'D4:menos', tres: 'D4:tres', quilometros: 'D4:quilometros',
    pegarD5: 'D5:pegar', fogoD5: 'D5:fogo', d52: 'D5.2', d53: 'D5.3', d5fim: 'D5.fim',
    q1: 'Q1', comenta: 'Q1:comenta',
  })) tt[k] = T(v);

  // ---------- texturas ----------
  const tela = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); f(g, w, h); const tx = new THREE.CanvasTexture(c); tx.anisotropy = 8; return tx; };
  const radial = (stops) => tela(64, 64, (g) => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); stops.forEach(([o, c]) => r.addColorStop(o, c)); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });
  const texBrilho = radial([[0, 'rgba(255,255,255,1)'], [0.3, 'rgba(255,255,255,0.55)'], [1, 'rgba(255,255,255,0)']]);
  const texPonto = radial([[0, 'rgba(255,255,255,1)'], [0.42, 'rgba(255,255,255,0.95)'], [0.6, 'rgba(255,255,255,0.35)'], [1, 'rgba(255,255,255,0)']]);
  const texFumaca = radial([[0, 'rgba(78,72,78,0.8)'], [0.6, 'rgba(56,52,60,0.4)'], [1, 'rgba(40,40,48,0)']]);
  const texQuad = tela(32, 32, (g) => { g.fillStyle = '#fff'; g.beginPath(); g.roundRect(1, 1, 30, 30, 4); g.fill(); });
  const texChama = tela(64, 128, (g) => {
    const r = g.createRadialGradient(32, 92, 2, 32, 80, 46);
    r.addColorStop(0, 'rgba(255,252,225,1)'); r.addColorStop(0.25, 'rgba(255,205,95,0.95)'); r.addColorStop(0.55, 'rgba(255,112,32,0.62)'); r.addColorStop(1, 'rgba(200,40,10,0)');
    g.fillStyle = r; g.beginPath(); g.moveTo(32, 2); g.bezierCurveTo(54, 50, 63, 96, 32, 126); g.bezierCurveTo(1, 96, 10, 50, 32, 2); g.fill();
  });

  // a foto: pôr do sol atrás das montanhas, com um lago (sem texto)
  function pintaFoto(g, x, y, w, h) {
    g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip();
    const ce = g.createLinearGradient(0, y, 0, y + h * 0.64); ce.addColorStop(0, '#FF7E5F'); ce.addColorStop(0.55, '#FFB46A'); ce.addColorStop(1, '#FFE29A');
    g.fillStyle = ce; g.fillRect(x, y, w, h * 0.64);
    g.fillStyle = '#FFF6CF'; g.beginPath(); g.arc(x + w * 0.66, y + h * 0.47, h * 0.14, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#8D63A8'; g.beginPath(); g.moveTo(x - 2, y + h * 0.64); g.lineTo(x + w * 0.2, y + h * 0.3); g.lineTo(x + w * 0.46, y + h * 0.64); g.closePath(); g.fill();
    g.fillStyle = '#5E468E'; g.beginPath(); g.moveTo(x + w * 0.28, y + h * 0.64); g.lineTo(x + w * 0.56, y + h * 0.36); g.lineTo(x + w * 0.9, y + h * 0.64); g.closePath(); g.fill();
    g.fillStyle = '#463670'; g.beginPath(); g.moveTo(x + w * 0.7, y + h * 0.64); g.lineTo(x + w * 0.88, y + h * 0.48); g.lineTo(x + w * 1.05, y + h * 0.64); g.closePath(); g.fill();
    const la = g.createLinearGradient(0, y + h * 0.64, 0, y + h); la.addColorStop(0, '#53B9EC'); la.addColorStop(1, '#2A63B0');
    g.fillStyle = la; g.fillRect(x, y + h * 0.64, w, h * 0.36);
    g.fillStyle = 'rgba(255,240,200,0.75)';
    [[0.62, 0.69, 0.09], [0.6, 0.76, 0.13], [0.635, 0.83, 0.06]].forEach(([a, b, c]) => g.fillRect(x + w * a, y + h * b, w * c, h * 0.022));
    g.restore();
  }
  const texFoto = tela(320, 260, (g, w, h) => { g.fillStyle = '#FFFFFF'; g.beginPath(); g.roundRect(0, 0, w, h, 16); g.fill(); pintaFoto(g, 13, 13, w - 26, h - 26); });
  // a tela do celular: foto inteira, foto só na nuvem (apagada, com a nuvenzinha) e foto perdida
  const PX = 10, PY = 140, PW = 236, PH = 189;
  const telaCel = (modo) => tela(256, 512, (g, w, h) => {
    g.fillStyle = '#0B0F1A'; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(255,255,255,0.5)'; g.fillRect(22, 20, 30, 7); g.fillRect(w - 52, 20, 30, 7);
    if (modo === 'perdida') {
      g.fillStyle = '#262B37'; g.fillRect(PX, PY, PW, PH);
      g.strokeStyle = '#5B6274'; g.lineWidth = 7; g.lineJoin = 'round';
      g.beginPath(); g.moveTo(PX + 46, PY + 140); g.lineTo(PX + 96, PY + 82); g.lineTo(PX + 128, PY + 116); g.lineTo(PX + 152, PY + 92); g.lineTo(PX + 192, PY + 140); g.stroke();
      g.strokeStyle = '#9AA1B2'; g.lineWidth = 5;
      g.beginPath(); g.moveTo(PX + 170, PY + 24); g.lineTo(PX + 140, PY + 70); g.lineTo(PX + 160, PY + 96); g.lineTo(PX + 118, PY + 150); g.lineTo(PX + 128, PY + 172); g.stroke();
    } else {
      pintaFoto(g, PX, PY, PW, PH);
      if (modo === 'nuvem') {
        g.fillStyle = 'rgba(11,15,26,0.66)'; g.fillRect(PX, PY, PW, PH);
        const cx = PX + PW / 2, cy = PY + PH / 2;
        g.fillStyle = 'rgba(255,255,255,0.92)';
        [[-24, 8, 19], [0, -6, 26], [24, 8, 19]].forEach(([dx, dy, r]) => { g.beginPath(); g.arc(cx + dx, cy + dy, r, 0, Math.PI * 2); g.fill(); });
        g.fillRect(cx - 42, cy + 8, 84, 19);
      }
    }
    g.fillStyle = '#1B2130'; for (let i = 0; i < 3; i++) g.fillRect(10 + i * 80, PY + PH + 20, 76, 76);
    g.fillStyle = 'rgba(255,255,255,0.45)'; g.fillRect(w / 2 - 40, h - 24, 80, 6);
  });
  const texTelaFoto = telaCel('foto'), texTelaNuvem = telaCel('nuvem'), texTelaPerdida = telaCel('perdida');
  // fachada do prédio (cor e luz): venezianas, duas fileiras de janelas estreitas, faixa de luz no alto e a porta
  const fachada = (porta, luz) => tela(256, 288, (g, w, h) => {
    g.fillStyle = luz ? '#000000' : '#8E99AF'; g.fillRect(0, 0, w, h);
    g.fillStyle = luz ? '#45CFFF' : '#86E3FF'; g.fillRect(0, 12, w, 8);
    if (!luz) { g.fillStyle = '#6E7991'; for (const y0 of [36, 128, 214]) for (let k = 0; k < 5; k++) g.fillRect(18, y0 + k * 8, w - 36, 3); }
    for (const y0 of [86, 172]) for (let k = 0; k < 6; k++) { g.fillStyle = luz ? (hash(k * 3 + y0) > 0.3 ? '#BFE6FF' : '#1A2742') : '#22304A'; g.fillRect(22 + k * 37, y0, 26, 22); }
    if (porta) { if (!luz) { g.fillStyle = '#2A303C'; g.fillRect(106, 244, 44, 44); } g.fillStyle = luz ? '#9FE3FF' : '#86E3FF'; g.fillRect(102, 236, 52, 5); }
  });
  const texFrente = fachada(true, false), luzFrente = fachada(true, true), texLado = fachada(false, false), luzLado = fachada(false, true);
  const texRackBase = tela(64, 224, (g, w, h) => { g.fillStyle = '#1B2130'; g.fillRect(0, 0, w, h); g.fillStyle = '#2B3346'; for (let r = 0; r < 14; r++) g.fillRect(3, 4 + r * 15.5, w - 6, 2); });
  const texLeds = [1, 2, 3].map((sem) => tela(64, 224, (g, w, h) => {
    g.fillStyle = '#000'; g.fillRect(0, 0, w, h);
    for (let r = 0; r < 14; r++) for (let c = 0; c < 4; c++) { const v = hash(sem * 97 + r * 7 + c * 13); g.fillStyle = v > 0.5 ? (v > 0.84 ? '#5BFFB0' : '#59C8FF') : '#0A1A26'; g.fillRect(8 + c * 13, 8 + r * 15.5, 7, 4); }
  }));
  const texPrato = tela(256, 256, (g) => {
    const r = g.createRadialGradient(128, 128, 8, 128, 128, 128); r.addColorStop(0, '#F4F7FB'); r.addColorStop(0.5, '#BEC6D3'); r.addColorStop(1, '#E6EBF2');
    g.fillStyle = r; g.beginPath(); g.arc(128, 128, 127, 0, Math.PI * 2); g.fill();
    g.strokeStyle = 'rgba(80,92,115,0.28)'; g.lineWidth = 1; for (let k = 30; k < 126; k += 6) { g.beginPath(); g.arc(128, 128, k, 0, Math.PI * 2); g.stroke(); }
    g.fillStyle = 'rgba(255,255,255,0.6)'; g.beginPath(); g.moveTo(128, 128); g.arc(128, 128, 126, -0.35, 0.08); g.closePath(); g.fill();
    g.fillStyle = 'rgba(60,70,92,0.4)'; g.beginPath(); g.moveTo(128, 128); g.arc(128, 128, 126, 2.55, 2.9); g.closePath(); g.fill();
  });
  const texBorrao = tela(256, 256, (g) => { for (let k = 32; k < 126; k += 3) { g.strokeStyle = `rgba(255,255,255,${(0.06 + 0.2 * hash(k)).toFixed(3)})`; g.lineWidth = 2; g.beginPath(); g.arc(128, 128, k, 0, Math.PI * 2); g.stroke(); } });

  // ---------- materiais e peças ----------
  const mat = (cor, o = {}) => new THREE.MeshStandardMaterial({ color: new THREE.Color(cor), roughness: 0.9, metalness: 0, ...o });
  const caixa = (x0, x1, y0, y1, z0, z1, m, pai = scene) => { const me = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), m); me.position.set((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2); pai.add(me); return me; };
  const sprite = (tex, cor, aditiva = true, ordem = 10) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color: new THREE.Color(cor), transparent: true, depthWrite: false, blending: aditiva ? THREE.AdditiveBlending : THREE.NormalBlending })); s.visible = false; s.renderOrder = ordem; scene.add(s); return s; };
  const mkLinha = (cor, largura, op = 1, extra = {}, n = 2) => { const pts = Array.from({ length: n }, (_, i) => V(i * 1e-3, 0, 0)); const l = linhaGorda(pts, { cor, largura, opacidade: op, W, H, ...extra }); l.visible = false; l.renderOrder = 8; scene.add(l); return l; };
  const circuloXZ = (c, r, n = 64, y = 0.04) => Array.from({ length: n + 1 }, (_, i) => { const a = (i / n) * Math.PI * 2; return V(c.x + Math.cos(a) * r, y, c.z + Math.sin(a) * r); });

  // ---------- luzes (a maquete é de noite: luar frio, céu azul por cima e chão quente por baixo) ----------
  const luar = new THREE.DirectionalLight(0xe4ebff, 2.1); luar.position.set(-6, 11, 9); scene.add(luar); scene.add(luar.target);
  scene.add(new THREE.HemisphereLight(0xa4c4ff, 0x3b2d22, 0.9));
  const luzFogo = new THREE.PointLight(0xff7a2e, 0, 4.0, 2); luzFogo.position.set(0, 2.8, -3.9); scene.add(luzFogo);

  // ---------- a maquete: chão, mar em corte e chão do outro lado ----------
  const XW = 2.6, ZM = 2.4, YA = -0.28, YF = -1.7, YB = -2.5;
  const mGrama = mat('#3F8E56'), mTerra = mat('#7B5638'), mRocha = mat('#4F4139'), mAreia = mat('#B39963');
  for (const [z0, z1] of [[ZM, 7.4], [-10.4, -ZM]]) {
    caixa(-XW, XW, -0.14, 0, z0, z1, mGrama); caixa(-XW, XW, -1.3, -0.14, z0, z1, mTerra); caixa(-XW, XW, YB, -1.3, z0, z1, mRocha);
  }
  caixa(-XW, XW, YF - 0.16, YF, -ZM, ZM, mAreia); caixa(-XW, XW, YB, YF - 0.16, -ZM, ZM, mRocha);
  const agua = caixa(-XW, XW, YF + 0.004, YA, -ZM + 0.004, ZM - 0.004, mat('#2D86E0', { transparent: true, opacity: 0.42, depthWrite: false, roughness: 0.55, emissive: new THREE.Color('#0A2F66'), emissiveIntensity: 0.7 }));
  agua.renderOrder = 4;
  const ondas = Array.from({ length: 7 }, () => mkLinha('#D8ECFF', 2, 0.22, {}, 25));
  const mTronco = mat('#5A3E2A'), mCopa = mat('#2E7547');
  [[-1.9, 6.3, 1.1], [-2.15, 4.1, 0.9], [-1.25, 3.0, 0.8], [1.95, 6.7, 1.0], [-0.7, 6.95, 0.85], [-2.05, -3.1, 1.0], [-2.2, -5.7, 1.15], [2.25, -6.1, 0.9], [-0.15, -9.8, 1.0], [2.15, -9.6, 1.1], [-2.2, -9.75, 0.9]].forEach(([x, z, s]) => {
    const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.035 * s, 0.05 * s, 0.2 * s, 6), mTronco); tr.position.y = 0.1 * s;
    const c1 = new THREE.Mesh(new THREE.ConeGeometry(0.2 * s, 0.42 * s, 7), mCopa); c1.position.y = 0.38 * s;
    const c2 = new THREE.Mesh(new THREE.ConeGeometry(0.15 * s, 0.32 * s, 7), mCopa); c2.position.y = 0.56 * s;
    g.add(tr, c1, c2);
  });

  // ---------- o celular, de pé num suporte, a tela virada para a câmera ----------
  const cel = new THREE.Group(); cel.position.set(0, 0, 4.9); scene.add(cel);
  const inclina = new THREE.Group(); inclina.position.set(0, 0.06, 0); inclina.rotation.x = -0.36; cel.add(inclina);
  const mSup = mat('#2A3040', { roughness: 0.6 });
  caixa(-0.33, 0.33, 0, 1.3, -0.04, 0.04, mat('#1A1F2C', { roughness: 0.35, metalness: 0.4 }), inclina);
  const sup = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.62, 0.05), mSup); sup.position.set(0, 0.28, -0.3); sup.rotation.x = 0.55; cel.add(sup);
  caixa(-0.25, 0.25, 0, 0.04, -0.45, 0.25, mSup, cel);
  const telaGeo = new THREE.PlaneGeometry(0.58, 1.2);
  const mkTela = (tx, z) => { const m = new THREE.Mesh(telaGeo, new THREE.MeshBasicMaterial({ map: tx, transparent: true })); m.position.set(0, 0.65, z); inclina.add(m); return m; };
  const tFoto = mkTela(texTelaFoto, 0.0405), tNuvem = mkTela(texTelaNuvem, 0.0412), tPerdida = mkTela(texTelaPerdida, 0.0419);
  cel.updateMatrixWorld(true);
  const qTela = inclina.getWorldQuaternion(new THREE.Quaternion());
  const telaN = V(0, 0, 1).applyQuaternion(qTela);
  const LY = 0.65 + (0.5 - (PY + PH / 2) / 512) * 1.2, LW = 0.58 * PW / 256, LH = 1.2 * PH / 512;  // a foto dentro da tela
  const telaC = inclina.localToWorld(V(0, LY, 0.06));
  const centroCel = inclina.localToWorld(V(0, 0.65, 0));

  // ---------- a nuvem do céu (a ideia), em cima do prédio ----------
  const NC = V(0, 3.2, -4.6);
  const nuvem3d = new THREE.Group(); nuvem3d.position.copy(NC); scene.add(nuvem3d);
  const mNuvem = mat('#F2F5FF', { roughness: 1, emissive: new THREE.Color('#8FA2C9'), emissiveIntensity: 0.38, transparent: true });
  [[-0.95, -0.05, 0, 0.5], [-0.42, 0.22, 0.08, 0.66], [0.2, 0.34, -0.05, 0.74], [0.82, 0.1, 0.06, 0.56], [1.28, -0.12, 0, 0.4], [-1.38, -0.14, 0.02, 0.36], [0.05, -0.08, 0.3, 0.55], [0.35, -0.12, -0.32, 0.5], [-0.5, -0.1, -0.25, 0.45]]
    .forEach(([x, y, z, r]) => { const s = new THREE.Mesh(new THREE.SphereGeometry(r, 28, 20), mNuvem); s.position.set(x, y, z); s.scale.y = 0.85; nuvem3d.add(s); });

  // ---------- os prédios (o 1 tem o interior com os armários de computadores) ----------
  const PB = [V(0, 0, -4.6), V(-1.6, 0, -8.2), V(1.6, 0, -8.2)];
  const BW = 1.5, BH = 1.7, BD = 1.2;
  const mTeto = mat('#5E6678', { roughness: 0.8 }), mInt = mat('#2B3242', { roughness: 0.9 }), mPiso = mat('#3D4456');
  const novoMatFachada = (tx, luz) => mat('#FFFFFF', { map: tx, emissiveMap: luz, emissive: new THREE.Color('#FFFFFF'), emissiveIntensity: 0.55, roughness: 0.75 });
  const predios = PB.map((p, i) => {
    const g = new THREE.Group(); g.position.copy(p); scene.add(g);
    const mF = novoMatFachada(texFrente, luzFrente), mL = novoMatFachada(texLado, luzLado);
    const o = { g, mF, mL, frente: null };
    if (i === 0) {
      caixa(-BW / 2, BW / 2, 0, BH, -BD / 2, -BD / 2 + 0.06, mL, g).material = [mL, mL, mTeto, mTeto, mInt, mL];
      caixa(-BW / 2, -BW / 2 + 0.06, 0, BH, -BD / 2, BD / 2, mL, g).material = [mInt, mL, mTeto, mTeto, mL, mL];
      caixa(BW / 2 - 0.06, BW / 2, 0, BH, -BD / 2, BD / 2, mL, g).material = [mL, mInt, mTeto, mTeto, mL, mL];
      caixa(-BW / 2, BW / 2, BH - 0.08, BH, -BD / 2, BD / 2, mTeto, g).material = [mTeto, mTeto, mTeto, mInt, mTeto, mTeto];
      caixa(-BW / 2 + 0.06, BW / 2 - 0.06, 0, 0.03, -BD / 2 + 0.06, BD / 2 - 0.03, mPiso, g);
      const lamp = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.06), new THREE.MeshBasicMaterial({ color: new THREE.Color('#DDF2FF') })); lamp.rotation.x = Math.PI / 2; lamp.position.set(0, BH - 0.1, 0); g.add(lamp);
      o.racks = [-0.51, -0.17, 0.17, 0.51].map((x, k) => {
        const mFrenteRack = mat('#FFFFFF', { map: texRackBase, emissiveMap: texLeds[k % 3], emissive: new THREE.Color('#FFFFFF'), emissiveIntensity: 1.6, roughness: 0.6 });
        const r = caixa(x - 0.15, x + 0.15, 0.03, 1.2, -0.42, -0.02, mInt, g); r.material = [mInt, mInt, mInt, mInt, mFrenteRack, mInt];
        return mFrenteRack;
      });
      const mFr = mat('#FFFFFF', { map: texFrente, emissiveMap: luzFrente, emissive: new THREE.Color('#FFFFFF'), emissiveIntensity: 0.55, roughness: 0.75, transparent: true });
      o.mFr = mFr;
      o.frente = caixa(-BW / 2, BW / 2, 0, BH, BD / 2 - 0.06, BD / 2, mFr, g); o.frente.material = [mL, mL, mTeto, mTeto, mFr, mInt];
    } else {
      const c = caixa(-BW / 2, BW / 2, 0, BH, -BD / 2, BD / 2, mL, g); c.material = [mL, mL, mTeto, mTeto, mF, mL];
    }
    // máquinas de ar no telhado
    for (const [x, z] of [[-0.38, -0.2], [0.34, 0.15]]) {
      caixa(x - 0.17, x + 0.17, BH, BH + 0.13, z - 0.17, z + 0.17, mat('#6C7487', { roughness: 0.6 }), g);
      const v = new THREE.Mesh(new THREE.CircleGeometry(0.11, 20), mat('#1D222C')); v.rotation.x = -Math.PI / 2; v.position.set(x, BH + 0.132, z); g.add(v);
    }
    g.visible = false;
    return o;
  });
  const PIN = [V(0, 0.95, -4.4), V(-1.6, 0.95, -8.0), V(1.6, 0.95, -8.0)];   // onde a foto fica dentro de cada prédio
  const SLOT = V(0.17, 0.66, -4.62);                                           // o armário onde ela é gravada
  const CPRED = V(0, 0.85, -4.6), CTRI = V(0, 0.85, -7.0);

  // ---------- a foto (voa só no começo) e as cópias ----------
  const mkFoto = (ordem = 12) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 0.5), new THREE.MeshBasicMaterial({ map: texFoto, transparent: true, depthWrite: false })); m.visible = false; m.renderOrder = ordem; scene.add(m); return m; };
  const foto = mkFoto(14), halo = sprite(texBrilho, '#CFE6FF', true, 13);
  const copias = [mkFoto(14), mkFoto(14)], halosC = [sprite(texBrilho, '#CFE6FF', true, 13), sprite(texBrilho, '#CFE6FF', true, 13)];
  const fotoEm = (m, p, s, op, raioX, cor = null) => {
    m.visible = op > 0.01 && s > 0.01; if (!m.visible) return;
    m.position.copy(p); m.quaternion.copy(camera.quaternion); m.scale.setScalar(s);
    m.material.opacity = op; m.material.depthTest = !raioX;
    m.material.color.set(cor || '#FFFFFF');
  };
  const haloEm = (h, p, s, op) => { h.visible = op > 0.01; if (!h.visible) return; h.position.copy(p); h.scale.setScalar(s); h.material.opacity = op; h.material.depthTest = false; };

  // ---------- os bits (os quadradinhos da foto viram pontos acesos e apagados) ----------
  const amostra = document.createElement('canvas'); amostra.width = 160; amostra.height = 128; pintaFoto(amostra.getContext('2d'), 0, 0, 160, 128);
  const px = amostra.getContext('2d').getImageData(0, 0, 160, 128).data;
  const BX = 8, BY = 6, NB = BX * BY, DT = 0.05, VEL = 3.0;
  const ehUm = (k) => hash(k + 3) > 0.42;
  const bits = [];
  for (let j = 0; j < BY; j++) for (let i = 0; i < BX; i++) {
    const k = j * BX + i, q = (Math.floor((j + 0.5) * 128 / BY) * 160 + Math.floor((i + 0.5) * 160 / BX)) * 4;
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: texQuad, color: new THREE.Color(px[q] / 255, px[q + 1] / 255, px[q + 2] / 255), transparent: true, depthWrite: false }));
    s.visible = false; s.renderOrder = 13; scene.add(s);
    const naTela = inclina.localToWorld(V(-LW / 2 + (i + 0.5) * LW / BX, LY + LH / 2 - (j + 0.5) * LH / BY, 0.06));
    bits.push({ s, k, cor: s.material.color.clone(), um: ehUm(k), naTela, i, j });
  }

  // ---------- o caminho da luz: tela → fibra no chão → cabo no fundo do mar → chão do outro lado → prédio ----------
  const nuvemBits = telaC.clone().addScaledVector(telaN, 0.34);
  const wp = [
    nuvemBits.clone(), V(0.3, 0.55, 5.25), V(0.55, 0.16, 5.05),
    V(0.8, 0.09, 4.78), V(1.35, 0.09, 4.3), V(1.85, 0.09, 3.7), V(2.05, 0.09, 3.1), V(2.05, 0.07, 2.62),
    V(2.05, -0.1, 2.36), V(2.05, -0.85, 2.3), V(2.05, -1.5, 2.08), V(2.05, -1.6, 1.2), V(2.05, -1.6, 0), V(2.05, -1.6, -1.2), V(2.05, -1.5, -2.08), V(2.05, -0.85, -2.3), V(2.05, -0.1, -2.36),
    V(2.05, 0.07, -2.62), V(2.05, 0.09, -3.2), V(1.6, 0.09, -3.72), V(0.95, 0.09, -3.92), V(0.5, 0.3, -4.2), V(0.15, 0.75, -4.4),
  ];
  const curva = new THREE.CatmullRomCurve3(wp, false, 'centripetal'); curva.arcLengthDivisions = 3000;
  const NS = 1400, pts = curva.getSpacedPoints(NS), L = curva.getLength();
  const sDe = (p) => { let m = 0, d = 1e9; pts.forEach((q, i) => { const e = q.distanceTo(p); if (e < d) { d = e; m = i; } }); return (m / NS) * L; };
  const iDe = (s) => Math.round(clamp(s / L) * NS);
  const sF0 = sDe(wp[3]), sF1 = sDe(wp[7]), sC1 = sDe(wp[17]);
  const posEm = (s) => { const u = clamp(s / L) * NS, i = Math.min(Math.floor(u), NS - 1); return pts[i].clone().lerp(pts[i + 1], u - i); };
  const tanEm = (s) => { const i = Math.min(iDe(s), NS - 1); return pts[i + 1].clone().sub(pts[i]).normalize(); };
  const RF = 0.05;
  const tri = (x) => { const f = x - Math.floor(x); return 1 - 4 * Math.abs(f - 0.5); };
  const naFibra = (s) => {   // a luz bate nas paredes do vidro: zigue-zague dentro da fibra
    const p = posEm(s); if (s < sF0 || s > sF1) return p;
    const tg = tanEm(s), up = V(0, 1, 0), n = up.sub(tg.clone().multiplyScalar(tg.y)).normalize();
    return p.addScaledVector(n, RF * 0.62 * tri((s - sF0) / 0.14));
  };
  const subCurva = (s0, s1) => new THREE.CatmullRomCurve3(pts.slice(iDe(s0), iDe(s1) + 1).filter((_, i, a) => i % 4 === 0 || i === a.length - 1), false, 'centripetal');
  // a fibra de vidro (aumentada, claro: a de verdade tem 125 micrômetros)
  const geoFibra = new THREE.TubeGeometry(subCurva(sF0, sF1), 220, RF, 16, false);
  const fibra = new THREE.Mesh(geoFibra, mat('#D4F2FF', { transparent: true, opacity: 0.3, roughness: 0.05, metalness: 0.1, emissive: new THREE.Color('#3BA9D6'), emissiveIntensity: 0.35, depthWrite: false }));
  fibra.renderOrder = 6; fibra.visible = false; scene.add(fibra);
  const zigue = mkLinha('#8EF0FF', 2, 0.4, {}, Math.floor((sF1 - sF0) / 0.07) + 1);
  zigue.userData.definir(Array.from({ length: Math.floor((sF1 - sF0) / 0.07) + 1 }, (_, n) => naFibra(sF0 + n * 0.07)));
  // o fio de cabelo, do mesmo tamanho, ao lado da fibra
  const cabeloPts = Array.from({ length: 40 }, (_, n) => { const s = sF0 + 0.5 + n * 0.05; const p = posEm(s), tg = tanEm(s); const lado = V(-tg.z, 0, tg.x).normalize(); return p.addScaledVector(lado, -0.17 - 0.02 * Math.sin(n * 0.7)).add(V(0, 0.01 * Math.sin(n * 1.3), 0)); });
  const geoCabelo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(cabeloPts), 160, 0.044, 10, false);
  const cabelo = new THREE.Mesh(geoCabelo, mat('#4A2C1A', { roughness: 0.45, metalness: 0.05 })); cabelo.visible = false; scene.add(cabelo);
  // o cabo no fundo do mar
  const geoCabo = new THREE.TubeGeometry(subCurva(sF1, sC1), 260, 0.075, 14, false);
  const mCabo = mat('#262B36', { roughness: 0.5, metalness: 0.2, emissive: new THREE.Color('#1C7FA6'), emissiveIntensity: 0, transparent: true, opacity: 0.62, depthWrite: false });   // translúcido: a luz aparece por dentro
  const cabo = new THREE.Mesh(geoCabo, mCabo); cabo.visible = false; scene.add(cabo);
  // outros cabos (quase toda a internet entre continentes)
  const caboExtra = (x, dy, desvio) => new THREE.CatmullRomCurve3([V(x, -0.36, 2.78), V(x, -0.36, 2.37), V(x, -0.85, 2.3), V(x, -1.5 + dy, 2.08), V(x + desvio, -1.6 + dy, 1.0), V(x - desvio, -1.6 + dy, -0.6), V(x, -1.5 + dy, -2.08), V(x, -0.85, -2.3), V(x, -0.36, -2.37), V(x, -0.36, -2.78)], false, 'centripetal');
  const extras = [caboExtra(1.15, 0.02, 0.12), caboExtra(0.2, 0.0, -0.15)].map((c) => {
    const m = new THREE.Mesh(new THREE.TubeGeometry(c, 200, 0.065, 12, false), mat('#262B36', { roughness: 0.5, metalness: 0.2, emissive: new THREE.Color('#1C7FA6'), emissiveIntensity: 0.3, transparent: true, opacity: 0.62, depthWrite: false }));
    m.visible = false; scene.add(m); c.arcLengthDivisions = 1000;
    return { m, c, L: c.getLength(), pulsos: Array.from({ length: 40 }, () => sprite(texPonto, '#A6F3FF', true, 11)) };
  });
  // o caminho no chão do outro lado, até o prédio (acende quando a luz passa)
  const trilhaLonge = mkLinha('#6FE6FF', 3, 0.6, {}, 40);
  trilhaLonge.userData.definir(Array.from({ length: 40 }, (_, n) => posEm(lerp(sC1, L, n / 39))));
  const pulsos = Array.from({ length: 150 }, () => sprite(texPonto, '#A6F3FF', true, 11));
  // a volta (D5): do prédio 3 pelo chão, pelo cabo e pela fibra até o celular, bem rápido
  const voltaPts = [PIN[2].clone(), V(1.6, 0.09, -7.35), V(1.95, 0.09, -5.4), V(2.05, 0.09, -3.4)];
  for (let i = iDe(sC1); i >= 0; i -= 6) voltaPts.push(pts[i].clone());
  const voltaC = new THREE.CatmullRomCurve3(voltaPts, false, 'centripetal'); voltaC.arcLengthDivisions = 3000;
  const LV = voltaC.getLength(), pulsosVolta = Array.from({ length: 18 }, () => sprite(texPonto, '#C8F7FF', true, 11));
  // os elos no chão entre os prédios (as cópias vão por eles, como luz)
  const elos = [1, 2].map(() => mkLinha('#6FE6FF', 3, 0.7, {}, 2));
  const luzesCopia = [sprite(texPonto, '#C8F7FF', true, 11), sprite(texPonto, '#C8F7FF', true, 11)];

  // ---------- o satélite (apagado: não é por ele) ----------
  const PS = V(0.6, 3.5, 0.2);
  const sat = new THREE.Group(); sat.position.copy(PS); scene.add(sat); sat.visible = false;
  const mSat = mat('#B8C0CF', { metalness: 0.15, roughness: 0.5, transparent: true }), mPainel = mat('#3F6FD6', { metalness: 0.1, roughness: 0.45, transparent: true, emissive: new THREE.Color('#1A3A8A'), emissiveIntensity: 0.45 });
  caixa(-0.13, 0.13, -0.13, 0.13, -0.18, 0.18, mSat, sat); caixa(-0.85, -0.2, -0.14, 0.14, -0.006, 0.006, mPainel, sat); caixa(0.2, 0.85, -0.14, 0.14, -0.006, 0.006, mPainel, sat);   // painéis de frente para a câmera
  caixa(-0.2, -0.13, -0.015, 0.015, -0.015, 0.015, mSat, sat); caixa(0.13, 0.2, -0.015, 0.015, -0.015, 0.015, mSat, sat);
  const antena = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.12, 16, 1, true), mSat); antena.position.set(0, -0.2, 0); antena.rotation.x = Math.PI; sat.add(antena);
  const arcoSat = mkLinha('#9AA1B4', 3, 0.5, { tracejada: true, traco: 0.14, espaco: 0.12 }, 41);
  arcoSat.userData.definir(Array.from({ length: 41 }, (_, n) => { const u = n / 40, a = V(0.4, 0.05, 3.2), b = V(0.4, 0.05, -3.2); const p = a.clone().lerp(b, u); p.y += 4 * (PS.y - 0.05) * u * (1 - u); p.x = lerp(0.4, PS.x, 1 - Math.abs(2 * u - 1)); return p; }));

  // ---------- o disco rígido aberto (sai do armário e cresce na frente do prédio) ----------
  const hdd = new THREE.Group(); hdd.visible = false; scene.add(hdd);
  const PHDD = V(0.0, 1.02, -3.15);
  const mAlu = mat('#8A94A6', { metalness: 0.6, roughness: 0.35 });
  caixa(-0.5, 0.5, -0.69, 0.69, -0.05, 0.05, mAlu, hdd);
  const poco = new THREE.Mesh(new THREE.CircleGeometry(0.47, 64), mat('#2A2F3A', { roughness: 0.6 })); poco.position.set(0, 0.17, 0.052); hdd.add(poco);
  const prato = new THREE.Mesh(new THREE.CircleGeometry(0.42, 96), mat('#FFFFFF', { map: texPrato, metalness: 0.55, roughness: 0.3 })); prato.position.set(0, 0.17, 0.062); hdd.add(prato);
  const borrao = new THREE.Mesh(new THREE.CircleGeometry(0.42, 96), new THREE.MeshBasicMaterial({ map: texBorrao, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })); borrao.position.set(0, 0.17, 0.066); hdd.add(borrao);
  const eixo = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.03, 24), mat('#C9D0DC', { metalness: 0.8, roughness: 0.2 })); eixo.rotation.x = Math.PI / 2; eixo.position.set(0, 0.17, 0.08); hdd.add(eixo);
  const pivo = new THREE.Group(); pivo.position.set(0.34, -0.43, 0.085); hdd.add(pivo);
  const mBraco = mat('#C3CAD6', { metalness: 0.7, roughness: 0.3 });
  caixa(-0.035, 0.035, 0, 0.6, -0.01, 0.01, mBraco, pivo); caixa(-0.03, 0.03, 0.57, 0.65, -0.015, 0.02, mat('#E0E6EF', { metalness: 0.8, roughness: 0.2 }), pivo);
  const baseBr = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.03, 20), mat('#3A404C')); baseBr.rotation.x = Math.PI / 2; pivo.add(baseBr);
  const CPR = V(0, 0.17, 0.07);     // centro do prato (no disco)
  let thW = 0, melhor = 1e9;        // ângulo do braço que põe a cabeça a 0,27 do centro
  for (let th = 0; th < 1.2; th += 0.001) { const hx = 0.34 - 0.61 * Math.sin(th), hy = -0.43 + 0.61 * Math.cos(th); const e = Math.abs(Math.hypot(hx, hy - 0.17) - 0.27); if (e < melhor) { melhor = e; thW = th; } }
  const TH_PARK = -0.38, RW = 0.27;
  const angCabeca = Math.atan2(-0.43 + 0.61 * Math.cos(thW) - 0.17, 0.34 - 0.61 * Math.sin(thW));
  const anel = mkLinha('#FFD166', 6, 1, {}, 97), anelBrilho = mkLinha('#FFD166', 16, 0.3, {}, 97);
  const riscos = [0, 1, 2].map(() => mkLinha('#FFFFFF', 3, 0.5, {}, 13));
  const omega = (t) => {   // voltas por segundo do prato (mostradas mais devagar do que as 120 de verdade)
    if (t < tt.gira - 0.1) return 0.25;
    if (t < tt.cento) return lerp(0.25, 1.6, suave(entre(t, tt.gira - 0.1, tt.gira + 0.4)));
    return lerp(1.6, 4.2, suave(entre(t, tt.cento, tt.cento + 0.5)));
  };
  const anguloPrato = (t) => { let a = 0; const t0 = tt.c2 - 0.4; for (let x = t0; x < t; x += 1 / 240) a += omega(x) * (2 * Math.PI) / 240; return a; };

  // ---------- o fogo ----------
  const baseFogo = [];
  for (let x = -0.66; x <= 0.67; x += 0.22) { baseFogo.push([x, BH + 0.02, 0.56, true]); baseFogo.push([x, BH + 0.02, -0.5, true]); }
  for (let z = -0.4; z <= 0.41; z += 0.27) { baseFogo.push([0.72, BH + 0.02, z, true]); baseFogo.push([-0.72, BH + 0.02, z, true]); }
  for (const [x, y] of [[-0.45, 1.05], [0, 1.08], [0.45, 1.05], [-0.3, 0.6], [0.3, 0.62]]) baseFogo.push([x, y, 0.64, false]);
  for (const [z, y] of [[-0.3, 1.0], [0.25, 0.7]]) baseFogo.push([0.79, y, z, false]);
  const chamas = baseFogo.map(([x, y, z, teto], k) => ({ p: V(x, y, z).add(PB[0]), teto, s: 0.32 + 0.3 * hash(k * 5 + 1), f: hash(k * 7 + 2) * 6.28, r: 9 + 7 * hash(k * 11 + 3), m: sprite(texChama, '#FFFFFF', true, 11) }));
  const fumacas = Array.from({ length: 14 }, (_, k) => ({ x: lerp(-0.55, 0.55, hash(k * 3 + 9)), z: lerp(-0.4, 0.5, hash(k * 5 + 4)), f: hash(k * 13 + 5), m: sprite(texFumaca, '#FFFFFF', false, 10) }));
  const fogoEm = (t) => {  // [intensidade, só no telhado (a hipótese de A3), com fumaça]
    const kA3 = 0.6 * janela(t, tt.pegarA3 - 0.02, tt.a3fim + 0.15, 0.3, 0.5);
    let kD1 = suave(entre(t, tt.pegou - 0.05, tt.pegou + 0.45));
    if (t > tt.d3) kD1 *= 1 - suave(entre(t, tt.d3 + 0.05, tt.d31fim - 0.05));   // o rebobinar desfaz o fogo
    const kD5 = suave(entre(t, tt.pegarD5 - 0.1, tt.pegarD5 + 0.35)) * (1 - suave(entre(t, tt.d5fim + 0.35, tt.d5fim + 1.0)));
    const k = Math.max(kA3, kD1, kD5);
    return [k, kA3 >= Math.max(kD1, kD5), Math.max(kD1, kD5)];
  };

  // ---------- as cinzas da foto ----------
  const NCZ = 64;
  const geoCinza = new THREE.BufferGeometry(); geoCinza.setAttribute('position', new THREE.BufferAttribute(new Float32Array(NCZ * 3), 3));
  const cinzas = new THREE.Points(geoCinza, new THREE.PointsMaterial({ size: 0.045, color: new THREE.Color('#9A9AA0'), transparent: true, depthTest: false, depthWrite: false }));
  cinzas.visible = false; cinzas.renderOrder = 14; scene.add(cinzas);
  const desfaz = (centro, u, op, esc = 1) => {   // u: 0 (foto inteira) a 1 (cinzas no chão); esc: o tamanho da foto
    cinzas.visible = op > 0.01; if (!cinzas.visible) return;
    const R = V(1, 0, 0).applyQuaternion(camera.quaternion), U = V(0, 1, 0).applyQuaternion(camera.quaternion);
    const a = geoCinza.attributes.position.array;
    for (let n = 0; n < NCZ; n++) {
      const gx = (n % 8) / 7 - 0.5, gy = Math.floor(n / 8) / 7 - 0.5;
      const p = centro.clone().addScaledVector(R, esc * (gx * 0.62 + (hash(n) - 0.5) * 0.9 * u)).addScaledVector(U, esc * (gy * 0.5 - 1.1 * u * u * (0.6 + hash(n + 50)) + 0.25 * u * hash(n + 9)));
      a[n * 3] = p.x; a[n * 3 + 1] = p.y; a[n * 3 + 2] = p.z;
    }
    geoCinza.attributes.position.needsUpdate = true; cinzas.material.opacity = op; cinzas.material.size = 0.045 * esc;
  };

  // ---------- os anéis, as distâncias e o contorno da nuvem no fim ----------
  const anelChao = mkLinha('#CFE8FF', 4, 1, {}, 65);
  const aneisSobe = [1, 2].map(() => mkLinha('#CFE8FF', 4, 1, {}, 65));
  const aneisConta = PB.map(() => mkLinha('#FFD166', 6, 1, {}, 65));
  const distancias = [[0, 1], [1, 2], [2, 0]].map(([a, b]) => ({ a, b, l: mkLinha('#FFD166', 6, 1, { tracejada: true, traco: 0.16, espaco: 0.11 }, 2) }));
  const contorno = mkLinha('#FFFFFF', 7, 1, {}, 181), contornoBrilho = mkLinha('#BFDFFF', 22, 0.22, {}, 181);
  const formaNuvem = (u) => {   // um contorno de nuvem (calombos em cima, base reta), em [-1, 1]
    const th = u * Math.PI * 2;
    let x = Math.cos(th), y = Math.sin(th) * 0.62;
    if (Math.sin(th) > -0.05) { const b = 1 + 0.17 * Math.pow(Math.abs(Math.sin(th * 3.5)), 0.6); x *= b; y *= b; }
    return [x, Math.max(y, -0.42)];
  };

  return {
    desenhar(t, { camera: cam }) {
      const R = V(1, 0, 0).applyQuaternion(cam.quaternion), U = V(0, 1, 0).applyQuaternion(cam.quaternion);
      const pv = new THREE.Vector3();
      const noQuadro = (p) => { pv.copy(p).project(cam); return pv.z < 1 && Math.abs(pv.x) < 0.95 && Math.abs(pv.y) < 0.95 ? Math.hypot(pv.x, pv.y * 0.7) : null; };
      const maisPerto = (lista) => { let m = null, d = 1e9; for (const p of lista) { const q = noQuadro(p); if (q !== null && q < d) { d = q; m = p; } } return m; };

      // ondas na água
      ondas.forEach((l, n) => { l.visible = true; const z0 = -2.1 + n * 0.7; l.userData.definir(Array.from({ length: 25 }, (_, i) => { const x = -XW + 0.05 + (i / 24) * (2 * XW - 0.1); return V(x, YA + 0.004, z0 + 0.06 * Math.sin(2.2 * x + t * 0.9 + n)); })); });
      registrar('mar', V(0.9, -0.95, 0), 2.2, true);

      // ---------- o celular e a tela ----------
      registrar('celular', centroCel, 0.72, true);
      const kNuvemTela = suave(entre(t, tt.so - 0.1, tt.so + 0.25)) * (1 - suave(entre(t, tt.d53 + 0.3, tt.d53 + 0.6)));   // a luz que volta (D5.3) devolve a foto à tela
      const kPerdida = suave(entre(t, tt.perdeu, tt.perdeu + 0.3)) * (1 - suave(entre(t, tt.d3 + 0.05, tt.d31fim - 0.05)));
      tNuvem.material.opacity = kNuvemTela; tNuvem.visible = kNuvemTela > 0.01;
      tPerdida.material.opacity = kPerdida; tPerdida.visible = kPerdida > 0.01;

      // ---------- a nuvem do céu ----------
      const kN = 1 - suave(entre(t, tt.predio, tt.predio + 0.7));
      nuvem3d.visible = kN > 0.01; mNuvem.opacity = kN; nuvem3d.scale.setScalar(0.75 + 0.25 * kN);
      if (nuvem3d.visible) registrar('nuvem', NC, 1.4, true);

      // ---------- os prédios ----------
      const kP1 = pop(entre(t, tt.a22 + 0.05, tt.a22 + 0.6));
      const kP23 = pop(entre(t, tt.d34 - 0.02, tt.d34 + 0.5));
      [kP1, kP23, kP23].forEach((k, i) => { const o = predios[i]; o.g.visible = k > 0.01; o.g.scale.set(1, Math.max(k, 0.001), 1); });
      if (kP1 > 0.05) registrar('predio', CPRED, 1.05, true);
      if (kP23 > 0.05) registrar('predios', CTRI, 2.6, true);
      // as janelas acendem quando a foto chega (C1) e os outros dois brilham em "seguram" (D5)
      const kJan = 0.55 + 0.9 * janela(t, tt.entra - 0.1, tt.c2fim, 0.3, 0.8);
      [predios[0].mF, predios[0].mL, predios[0].mFr].forEach((m) => { m.emissiveIntensity = kJan; });
      const kSeg = 0.55 + 1.1 * janela(t, tt.d52, tt.d5fim + 0.6, 0.25, 0.8);
      [1, 2].forEach((i) => { predios[i].mF.emissiveIntensity = kSeg; predios[i].mL.emissiveIntensity = kSeg; });
      // a frente do prédio 1 some e mostra os computadores (C1.3); volta no D1
      const kAberto = suave(entre(t, tt.c13 - 0.1, tt.c13 + 0.45)) * (1 - suave(entre(t, tt.d1 + 0.2, tt.d1 + 0.9)));
      predios[0].mFr.opacity = 1 - kAberto; predios[0].frente.visible = kAberto < 0.99;
      predios[0].racks.forEach((m, k) => { m.emissiveMap = texLeds[Math.floor(t * 7 + k * 1.7) % 3]; });
      if (kAberto > 0.3 && kP1 > 0.5) registrar('computadores', V(0, 0.62, -4.75), 0.6, true);

      // ---------- a foto ----------
      const tPouso = tt.chao - 0.08;
      const pSaida = telaC.clone().addScaledVector(telaN, 0.55).add(V(0, 0.35, 0));
      const pNuvem = V(0, 2.45, -4.15), pChao = V(0, 0.32, -4.45);
      const cinza = (u) => new THREE.Color('#FFFFFF').lerp(new THREE.Color('#5A5A60'), clamp(u));
      let fp = null, fs = 1, fo = 0, raioX = false, fcor = null;
      if (t >= tt.salva && t < tt.a12) {                       // A1.1: salta da tela
        const e = suave(entre(t, tt.salva, tt.fotoA1 + 0.1)); fp = telaC.clone().lerp(pSaida, e); fs = 0.82 + 0.18 * pop(entre(t, tt.salva, tt.fotoA1 + 0.15)); fo = 1;
      } else if (t >= tt.a12 && t < tt.desce) {                // A1.2: sobe em arco até a nuvem
        const e = suave(entre(t, tt.a12, tt.a12 + 0.85)); fp = pSaida.clone().lerp(pNuvem, e); fp.y += 1.0 * Math.sin(Math.PI * e) + 0.04 * Math.sin(t * 6); fo = 1;
      } else if (t >= tt.desce && t < tt.a22 + 0.05) {         // A1.3 e A2.1: mergulha até o chão do outro lado
        const e = entre(t, tt.desce, tPouso); fp = pNuvem.clone().lerp(pChao, e * e * (1.6 - 0.6 * e)); const b = entre(t, tPouso, tPouso + 0.35); if (b > 0 && b < 1) fp.y += 0.08 * Math.sin(Math.PI * b); fo = 1;
      } else if (t >= tt.a22 + 0.05 && t < tt.a3fim + 0.6) {   // A2.2 e A3: dentro do prédio (raio X); pisca em "some?" e some na pausa
        const e = suave(entre(t, tt.a22 + 0.05, tt.a22 + 0.6)); fp = pChao.clone().lerp(PIN[0], e); fs = lerp(1, 0.8, e); fo = 1; raioX = e > 0.3;
        if (t >= tt.a33) fo = 0.45 + 0.55 * Math.abs(Math.cos((t - tt.a33) * 7.5));
        fo *= 1 - suave(entre(t, tt.a3fim + 0.2, tt.a3fim + 0.6));
      } else if (t >= tt.entra - 0.1 && t < tt.c13 + 0.6) {    // C1.2: a luz chega e a foto se monta dentro do prédio; C1.3: entra no armário
        fp = PIN[0].clone(); raioX = true; fs = 0.8 * Math.max(pop(entre(t, tt.entra - 0.1, tt.entra + 0.3)), 0.05); fo = suave(entre(t, tt.entra - 0.1, tt.entra + 0.15));
        if (t >= tt.c13) { const g = suave(entre(t, tt.c13, tt.c13 + 0.55)); fp = PIN[0].clone().lerp(SLOT, g); fs = lerp(0.8, 0.12, g); fo = 1 - g; }
      } else if (t >= tt.d22 - 0.1 && t < tt.d3) {             // D2.2: a foto no prédio em chamas; D2.3: vira cinza
        fp = PIN[0].clone(); fs = 1.5; raioX = true; fo = suave(entre(t, tt.d22 - 0.1, tt.d22 + 0.25));   // maior: a vista de cima é aberta
        if (t >= tt.perdeu) { const u = entre(t, tt.perdeu, tt.perdeu + 0.9); fcor = cinza(u * 2.5); fo *= 1 - suave(entre(u, 0.25, 0.6)); }
      } else if (t >= tt.d3) {                                 // D3: o rebobinar devolve a foto inteira; D5: o fogo a deixa cinza
        fp = PIN[0].clone(); fs = 0.8; raioX = true; fo = suave(entre(t, tt.d3 + 0.15, tt.d31fim - 0.05));
        if (t >= tt.pegarD5) { const u = entre(t, tt.pegarD5 + 0.2, tt.pegarD5 + 0.8); fcor = cinza(suave(u)); fo *= 1 - 0.7 * suave(u); }
      }
      if (fp) { fotoEm(foto, fp, fs, fo, raioX, fcor); haloEm(halo, fp, 0.9 * fs, raioX ? 0.35 * fo : 0); } else { foto.visible = false; halo.visible = false; }
      // a foto em chamas em D2 (só na janela do D2.2 até o rebobinar)
      if (t >= tt.perdeu && t < tt.d31fim + 0.2) {
        const u = entre(t, tt.perdeu + 0.15, tt.perdeu + 1.4);
        const r = t >= tt.d3 ? suave(entre(t, tt.d3 + 0.05, tt.d31fim - 0.05)) : 0;
        desfaz(PIN[0], u * (1 - r), (1 - r) * suave(entre(t, tt.perdeu + 0.1, tt.perdeu + 0.35)) * (1 - 0.4 * suave(entre(u, 0.7, 1))), 1.5);
      } else cinzas.visible = false;
      // a "foto" que a fala pede, em cada momento
      let fReg = null;
      if (t < tt.salva) fReg = telaC;                                   // a foto na tela do celular
      else if (t < tt.a3fim + 0.4) fReg = foto.position;                // voando e dentro do prédio
      else if (t < tt.vira - 0.15) fReg = telaC;                        // de volta ao celular (B1)
      else if (t < tt.b13 + 0.3) fReg = nuvemBits;                      // os quadradinhos
      else if (t >= tt.entra - 0.1 && foto.visible) fReg = foto.position;
      if (t >= tt.perdeu && t < tt.d3) fReg = telaC;                    // "perdeu tudo": a tela do celular
      if (t >= tt.d53 - 0.1) fReg = telaC;                              // a foto volta para o celular
      if (fReg) registrar('foto', fReg, 0.35, true);

      // ---------- o chão onde a foto pousa ----------
      if (t >= tt.desce - 0.4 && t < tt.a22 + 0.4) registrar('chao', V(0, 0.02, -4.45), 0.8, true);
      const uA = entre(t, tPouso, tPouso + 0.75);
      anelChao.visible = uA > 0 && uA < 1;
      if (anelChao.visible) { anelChao.userData.definir(circuloXZ(V(0, 0, -4.45), 0.12 + 0.95 * suave(uA))); anelChao.material.opacity = 0.9 * (1 - uA); }

      // ---------- os bits ----------
      const kBits = t >= tt.vira && t < tt.b13 + NB * DT + 2;
      for (const b of bits) {
        const td = tt.b13 + b.k * DT;               // a hora em que este bit sai
        if (!kBits || (t > td && VEL * (t - td) > L)) { b.s.visible = false; continue; }
        const e0 = entre(t, tt.vira, tt.vira + 0.18);
        const e1 = suave(entre(t, tt.vira + 0.12 + 0.25 * hash(b.k), tt.zeros + 0.3 + 0.2 * hash(b.k + 1)));
        const gx = (b.i - 3.5) * 0.095, gy = (2.5 - b.j) * 0.1;
        const pCluster = nuvemBits.clone().addScaledVector(R, gx * 1.35).addScaledVector(U, gy * 1.35);
        let p = b.naTela.clone().lerp(pCluster, e1);
        const lado = lerp(0.068, 0.05, e1);
        b.s.material.map = e1 > 0.55 ? texPonto : texQuad;
        const kUm = suave(entre(t, tt.uns - 0.05, tt.uns + 0.2));
        if (t > td) {
          const s = VEL * (t - td); const e = suave(entre(t, td, td + 0.25));
          if (s > sF1 && s < sF1 + 0.001 + VEL * 0) { /* nada */ }
          p = p.lerp(naFibra(s), e);
          if (!b.um && s > sF0) { b.s.visible = false; continue; }   // o zero é a luz apagada
        }
        b.s.visible = e0 > 0.01; b.s.position.copy(p);
        const tamanho = b.um ? lado * (1 + 0.5 * kUm) : lado;
        b.s.scale.setScalar(tamanho * (t > td ? 0.9 : 1));
        if (b.um) { b.s.material.color.copy(b.cor).lerp(new THREE.Color('#BFF7FF'), kUm); b.s.material.blending = kUm > 0.5 ? THREE.AdditiveBlending : THREE.NormalBlending; b.s.material.opacity = 1; }
        else { b.s.material.color.copy(b.cor).lerp(new THREE.Color('#2A3242'), kUm); b.s.material.blending = THREE.NormalBlending; b.s.material.opacity = 1; }
        if (t >= tt.uns && t < tt.b13 && b.um) b.s.material.opacity = 0.75 + 0.25 * Math.sin(t * 16 + b.k);
      }
      if (t >= tt.vira - 0.15 && t < tt.b13 + 0.6) registrar('bits', nuvemBits, 0.42, true);

      // ---------- a fibra, o cabelo, o cabo e a luz ----------
      const kF = suave(entre(t, tt.piscadas - 0.45, tt.piscadas + 0.2));
      fibra.visible = kF > 0.01; zigue.visible = fibra.visible && t < tt.b22 + 1.0;
      if (fibra.visible) { geoFibra.setDrawRange(0, Math.ceil(geoFibra.index.count * kF / 6) * 6); zigue.material.opacity = 0.4 * kF * (1 - suave(entre(t, tt.b22, tt.b22 + 1.0))); }
      if (kF > 0.05) { const m = maisPerto(Array.from({ length: 24 }, (_, n) => posEm(lerp(sF0, sF1, n / 23)))); registrar('fibra', m || posEm((sF0 + sF1) / 2), 0.08, true); }
      const kCab = suave(entre(t, tt.cabelo - 0.3, tt.cabelo + 0.2)) * (1 - suave(entre(t, tt.b2 + 0.1, tt.b2 + 0.6)));
      cabelo.visible = kCab > 0.01; if (cabelo.visible) geoCabelo.setDrawRange(0, Math.ceil(geoCabelo.index.count * kCab / 6) * 6);
      const revela = suave(entre(t, tt.b22 - 0.35, tt.caboW + 0.25));
      cabo.visible = revela > 0.01; if (cabo.visible) geoCabo.setDrawRange(0, Math.ceil(geoCabo.index.count * revela / 6) * 6);
      mCabo.emissiveIntensity = 0.25 + 0.6 * janela(t, tt.caboW - 0.1, tt.c1 + 0.5, 0.25, 1.2);
      if (revela > 0.2) { const m = maisPerto(Array.from({ length: 30 }, (_, n) => posEm(lerp(sF1, sF1 + (sC1 - sF1) * revela, n / 29)))); registrar('cabo', m || posEm((sF1 + sC1) / 2), 0.1, true); }
      const kExtra = suave(entre(t, tt.b3 + 0.05, tt.b3 + 0.75));
      const kLonge = suave(entre(t, tt.caboW + 0.2, tt.caboW + 0.8)) * (1 - suave(entre(t, tt.c2fim, tt.c2fim + 1.0)));
      trilhaLonge.visible = kLonge > 0.01; trilhaLonge.material.opacity = 0.55 * kLonge;
      // os pulsos de luz (os uns acesos; os zeros são os vãos)
      const tS = tt.b13, tFimEm = tt.c12fim, kMax = Math.floor((tFimEm - tS) / DT);
      let n = 0; const visiveis = [];
      const kIni = Math.max(NB, Math.ceil((t - tS - L / VEL) / DT)), kFim = Math.min(kMax, Math.floor((t - tS) / DT));
      for (let k = kIni; k <= kFim && n < pulsos.length; k++) {
        if (!ehUm(k)) continue;
        const s = VEL * (t - tS - k * DT);
        if (s < 0 || s > L) continue;
        if (s > sF1 && s - sF1 > (sC1 - sF1) * revela) continue;          // o cabo ainda não apareceu
        if (s > sC1 && kLonge < 0.5) continue;
        const p = naFibra(s), sp = pulsos[n++];
        sp.visible = true; sp.position.copy(p); sp.scale.setScalar(clamp(0.03 + 0.011 * p.distanceTo(cam.position), 0.05, 0.2)); sp.material.opacity = 1;
        visiveis.push(p);
      }
      for (; n < pulsos.length; n++) pulsos[n].visible = false;
      for (const b of bits) if (b.s.visible && t > tt.b13) visiveis.push(b.s.position);
      // os outros cabos
      extras.forEach((x, i) => {
        x.m.visible = kExtra > 0.01; if (x.m.visible) x.m.geometry.setDrawRange(0, Math.ceil(x.m.geometry.index.count * kExtra / 6) * 6);
        let m = 0;
        if (kExtra > 0.6 && t < tt.c1 + 2) for (let k = 0; m < x.pulsos.length; k++) {
          const s = ((t - tt.b3) * VEL * 1.1 + k * 0.17 + i * 0.07);
          if (k * 0.17 > x.L) break;
          if (!ehUm(k + 31 * i)) continue;
          const sp = x.pulsos[m++]; const p = x.c.getPointAt((s % x.L) / x.L);
          sp.visible = true; sp.position.copy(p); sp.scale.setScalar(clamp(0.03 + 0.011 * p.distanceTo(cam.position), 0.05, 0.2)); sp.material.opacity = 0.9 * kExtra;
          visiveis.push(p);
        }
        for (; m < x.pulsos.length; m++) x.pulsos[m].visible = false;
      });
      if (visiveis.length) { const m = maisPerto(visiveis); registrar('luz', m || visiveis[0], 0.12, true); }

      // ---------- o satélite ----------
      const kSat = suave(entre(t, tt.b34 - 0.55, tt.b34 - 0.05)) * (1 - suave(entre(t, tt.satelite + 0.4, tt.satelite + 1.0)));
      sat.visible = kSat > 0.01; arcoSat.visible = sat.visible;
      if (sat.visible) {
        sat.scale.setScalar(1.5 * (0.3 + 0.7 * kSat)); sat.position.copy(PS).add(V(0, 0.6 * (1 - kSat) * (t > tt.satelite ? 1 : 0), 0)); sat.rotation.set(-0.17, 0.59 + 0.2 * (t - tt.b34), 0);
        mSat.opacity = kSat; mPainel.opacity = kSat; arcoSat.material.opacity = 0.5 * kSat;
        registrar('satelite', sat.position, 0.75, true);
      }

      // ---------- o disco rígido ----------
      const kH = suave(entre(t, tt.c2 - 0.25, tt.c2 + 0.45)) * (1 - suave(entre(t, tt.c2fim + 0.05, tt.c2fim + 0.5)));
      hdd.visible = kH > 0.01;
      if (hdd.visible) {
        hdd.position.copy(SLOT).lerp(PHDD, kH); hdd.scale.setScalar(0.72 * Math.max(kH, 0.02)); hdd.rotation.set(-0.18, 0.12, 0);
        const ang = anguloPrato(t);
        prato.rotation.z = -ang; borrao.rotation.z = -ang * 0.37;
        const kRap = suave(entre(t, tt.cento - 0.05, tt.cento + 0.45));
        borrao.material.opacity = 0.15 * suave(entre(t, tt.gira, tt.gira + 0.4)) + 0.75 * kRap;
        pivo.rotation.z = lerp(TH_PARK, thW, suave(entre(t, tt.gravada - 0.15, tt.gravada + 0.25)));
        hdd.updateMatrixWorld(true);
        const eA = suave(entre(t, tt.gravada + 0.1, tt.gravada + 0.75));
        anel.visible = anelBrilho.visible = eA > 0.005;
        if (anel.visible) {
          const pa = Array.from({ length: 97 }, (_, i) => { const a = angCabeca + (i / 96) * eA * Math.PI * 2; return hdd.localToWorld(V(CPR.x + RW * Math.cos(a), CPR.y + RW * Math.sin(a), 0.072)); });
          anel.userData.definir(pa); anelBrilho.userData.definir(pa); anel.material.opacity = kH; anelBrilho.material.opacity = 0.3 * kH;
        }
        riscos.forEach((l, i) => {
          l.visible = kRap > 0.02; if (!l.visible) return;
          const a0 = ang * 0.9 + i * 2.1;
          l.userData.definir(Array.from({ length: 13 }, (_, j) => { const a = a0 + (j / 12) * 0.9; return hdd.localToWorld(V(CPR.x + 0.5 * Math.cos(-a), CPR.y + 0.5 * Math.sin(-a), 0.07)); }));
          l.material.opacity = 0.55 * kRap * kH;
        });
        registrar('disco', hdd.localToWorld(V(0, 0.1, 0)), 0.5 * hdd.scale.x / 0.72, true);
      } else { anel.visible = anelBrilho.visible = false; riscos.forEach((l) => { l.visible = false; }); }

      // ---------- o fogo ----------
      const [kFogo, soTeto, kFumaca] = fogoEm(t);
      for (const c of chamas) {
        const k = soTeto && !c.teto ? 0 : kFogo;
        c.m.visible = k > 0.01; if (!c.m.visible) continue;
        const fl = 0.78 + 0.22 * Math.sin(t * c.r + c.f) + 0.1 * Math.sin(t * c.r * 2.3 + c.f * 2);
        const s = c.s * (soTeto ? 0.75 : 1) * fl * (0.4 + 0.6 * k);
        c.m.position.copy(c.p).add(V(0, s * 0.42, 0)); c.m.scale.set(s * 0.62, s, 1); c.m.material.opacity = (0.65 + 0.35 * fl) * k;
      }
      fumacas.forEach((f) => {
        f.m.visible = kFumaca > 0.05; if (!f.m.visible) return;
        const u = (t * 0.32 + f.f) % 1;
        f.m.position.set(PB[0].x + f.x + 0.25 * u, BH + 0.25 + u * 2.6, PB[0].z + f.z); f.m.scale.setScalar(0.45 + 1.1 * u); f.m.material.opacity = 0.75 * kFumaca * (1 - u) * suave(u * 5);
      });
      luzFogo.intensity = kFogo * (soTeto ? 3 : 4.5) * (1 + 0.25 * Math.sin(t * 13) + 0.15 * Math.sin(t * 21));
      luzFogo.color.set(soTeto ? '#FF3B2A' : '#FF7A2E');
      if (kFogo > 0.08) registrar('fogo', V(0, 1.5, -4.3), 0.9, true);

      // ---------- as cópias (D3): saem do prédio 1 e vão pelo chão, como luz, até os prédios 2 e 3 ----------
      const ce = [];
      [1, 2].forEach((alvo, i) => {
        const m = copias[i], h = halosC[i], luz = luzesCopia[i], elo = elos[i];
        const lado = i === 0 ? -1 : 1;
        const pSai = PIN[0].clone().add(V(0.42 * lado, 0.75, 0.05));
        const ePop = pop(entre(t, tt.copiam, tt.copiam + 0.4));
        const eDesce = suave(entre(t, tt.d34 - 0.05, tt.d34 + 0.2));
        const eCorre = suave(entre(t, tt.d34 + 0.2, tt.d34 + 0.7));
        const eEntra = suave(entre(t, tt.d34 + 0.7, tt.d34 + 0.95));
        const pChaoA = V(PB[0].x + 0.4 * lado, 0.1, PB[0].z - 0.62), pChaoB = V(PB[alvo].x, 0.1, PB[alvo].z + 0.62);
        // o elo no chão
        const kElo = suave(entre(t, tt.d34 + 0.1, tt.d34 + 0.35)) * (1 - suave(entre(t, tt.d34 + 1.1, tt.d34 + 1.8)));
        elo.visible = kElo > 0.01; if (elo.visible) { elo.userData.definir([pChaoA, pChaoB]); elo.material.opacity = 0.75 * kElo; }
        if (t < tt.copiam) { m.visible = h.visible = luz.visible = false; return; }
        if (eDesce < 0.999) {   // a cópia nasce em cima da foto e desce até o chão, encolhendo
          const p = PIN[0].clone().lerp(pSai, ePop).lerp(pChaoA, eDesce);
          fotoEm(m, p, 0.75 * ePop * (1 - eDesce), 1, true); haloEm(h, p, 0.7 * (1 - eDesce), 0.3);
          luz.visible = eDesce > 0.3; if (luz.visible) { luz.position.copy(p); luz.scale.setScalar(0.22); luz.material.opacity = eDesce; }
          ce.push(p);
        } else if (eEntra < 0.999) {   // corre pelo elo e entra no prédio
          const p = pChaoA.clone().lerp(pChaoB, eCorre).lerp(PIN[alvo], eEntra);
          luz.visible = true; luz.position.copy(p); luz.scale.setScalar(0.22 + 0.1 * Math.sin(t * 30)); luz.material.opacity = 1 - eEntra * 0.5;
          fotoEm(m, p, 0.75 * eEntra, eEntra, true); haloEm(h, p, 0.7, 0.3 * eEntra);
          ce.push(p);
        } else {   // dentro do prédio
          luz.visible = false;
          const pulsa = 1 + 0.12 * janela(t, tt.d52, tt.d5fim, 0.2, 0.5) * Math.abs(Math.sin((t - tt.d52) * 6));
          fotoEm(m, PIN[alvo], 0.75 * pulsa, 1, true); haloEm(h, PIN[alvo], 0.8 * pulsa, 0.35 + 0.35 * janela(t, tt.d52, tt.d5fim, 0.2, 0.5));
          ce.push(PIN[alvo]);
        }
      });
      if (ce.length) { const c = ce.reduce((a, p) => a.add(p), V(0, 0, 0)).multiplyScalar(1 / ce.length); registrar('copias', c, Math.max(0.5, ...ce.map((p) => p.distanceTo(c) + 0.3)), true); }

      // ---------- a volta (D5): a luz sai do prédio 3 e chega ao celular ----------
      const tV = tt.d53 - 0.35;   // sai do prédio 3 e chega ao celular em "foto"
      let nv = 0;
      if (t >= tV && t < tV + 1.6) for (let k = 0; k < pulsosVolta.length; k++) {
        const s = (t - tV) * 24 - k * 0.2; if (s < 0 || s > LV) continue;
        const sp = pulsosVolta[nv++], p = voltaC.getPointAt(s / LV);
        sp.visible = true; sp.position.copy(p); sp.scale.setScalar(clamp(0.08 + 0.024 * p.distanceTo(cam.position), 0.1, 0.5)); sp.material.opacity = 1 - k / pulsosVolta.length * 0.6;
      }
      for (; nv < pulsosVolta.length; nv++) pulsosVolta[nv].visible = false;

      // ---------- os anéis de pó quando os prédios sobem e os anéis da contagem ----------
      aneisSobe.forEach((l, i) => { const u = entre(t, tt.d34 + 0.1, tt.d34 + 0.9); l.visible = u > 0 && u < 1; if (l.visible) { l.userData.definir(circuloXZ(PB[i + 1], 0.85 + 0.6 * suave(u))); l.material.opacity = 0.7 * (1 - u); } });
      const tConta = [tt.sao, tt.menos, tt.tres];
      const kContaFim = 1 - suave(entre(t, tt.quilometros + 1.2, tt.quilometros + 2.0));
      aneisConta.forEach((l, i) => { const k = pop(entre(t, tConta[i] - 0.05, tConta[i] + 0.35)) * kContaFim; l.visible = k > 0.01; if (l.visible) { l.userData.definir(circuloXZ(PB[i], 1.0 * k + 0.02, 64, 0.05)); l.material.opacity = Math.min(1, k); } });
      // as distâncias (tracejadas, douradas), ligando os três prédios
      let kD = 0;
      distancias.forEach(({ a, b, l }, i) => {
        const e = suave(entre(t, tt.quilometros - 0.05 + i * 0.22, tt.quilometros + 0.4 + i * 0.22)) * (1 - suave(entre(t, tt.d5fim, tt.d5fim + 0.6)));
        l.visible = e > 0.01; if (!l.visible) return;
        const pa = PB[a].clone().setY(0.06), pb = PB[b].clone().setY(0.06), d = pb.clone().sub(pa).normalize();
        const p0 = pa.clone().addScaledVector(d, 0.95), p1 = pb.clone().addScaledVector(d, -0.95);
        l.userData.definir([p0, p0.clone().lerp(p1, e)]); kD = Math.max(kD, e);
      });
      if (kD > 0.05) registrar('distancia', V(0, 0.06, -7.0), 2.3, true);

      // ---------- o contorno da nuvem em volta dos três prédios (a nuvem são eles) ----------
      const kC = suave(entre(t, tt.comenta - 0.12, tt.comenta + 0.55));
      contorno.visible = contornoBrilho.visible = kC > 0.005;
      if (contorno.visible) {
        const cn = V(0, 1.05, -6.9);
        const pc = Array.from({ length: 181 }, (_, i) => { const [x, y] = formaNuvem(0.75 + (i / 180) * kC); return cn.clone().addScaledVector(R, 2.75 * x).addScaledVector(U, 2.75 * y); });
        contorno.userData.definir(pc); contornoBrilho.userData.definir(pc);
        contorno.material.opacity = 0.95; contornoBrilho.material.opacity = 0.25;
        registrar('nuvem', cn, 2.6, true);
      }
    },
  };
}
