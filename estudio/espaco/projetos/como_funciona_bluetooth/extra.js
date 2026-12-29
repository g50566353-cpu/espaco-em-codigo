// "Como funciona o Bluetooth": a música sai do celular gigante, atravessa o ar e chega no fone do mascote.
// O plano.json só tem a câmera, os sons e os nomes (eventos falsos) que a conferência cobra.
//
// Um palco só, em metros: uma praça. O celular fica à esquerda (x = -1,45), o mascote à direita (x = 1,4) e o "ar" no meio.
// A câmera olha do lado +z. Tudo é função de t (os quadros saem em qualquer ordem). A faixa da legenda cai no chão da praça,
// que é azul-escuro de propósito: a legenda tem palavras douradas, então nada amarelo ou laranja fica ali.
import { kit } from '../como_carro/fabrica.js';
import { BITS, NP, PX, OCUP, criarCelular, criarFone, criarOnda, criarRoteador, criarMicroondas, criarPistas, criarChave, criarCadeado, criarBoneco, criarRei, criarReino } from './pecas.js';
import { CURVAS } from '../../camera.js';
import { criarMascote } from '../mascote.js';
import { carregarVila } from '../vila_coral_3d/vila.js';
import { PALAVRAS } from './palavras_tempo.js';
import * as THREE_ from 'three';

// a caixa das pessoas do pacote sai menor do que elas são, então a escala vem da altura do modelo (6,5 unidades)
const GENTE = (a) => ({ escala: a / 6.5 }), va = (n, o) => carregarVila(THREE_, n, o);
const [NINA, TOM, NUVEM, CASA, SOBRADO, ARVORE, PINHEIRO, MESA, LIVRO, FLOR] = await Promise.all([va('010-nina-estudante', GENTE(1.75)), va('011-tom-estudante', GENTE(1.75)), va('076-nuvem', { comprimento: 2.0 }), va('034-casa-brasileira', { comprimento: 7 }), va('037-sobrado', { comprimento: 7 }), va('059-arvore-frondosa', { altura: 6 }), va('060-pinheiro', { altura: 6 }), va('129-mesa-de-centro', { comprimento: 1.7 }), va('149-livro', { comprimento: 0.62 }), va('070-margarida', { altura: 0.5 })]);

for (const n of [NUVEM]) n.g.traverse((o) => { if (o.isMesh) for (const m of [].concat(o.material)) { m.color.set('#FFFFFF'); if (m.emissive) { m.emissive.set('#C9DCF2'); m.emissiveIntensity = 0.45; } } });

export function montar({ THREE, scene, tempo, registrar }) {
  const PI = Math.PI, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), entre = (t, a, b) => clamp((t - a) / (b - a)), CS = CURVAS.suave, ease = (t, a, b) => CS(entre(t, a, b)), lerp = (a, b, e) => a + (b - a) * e;
  const pop = (x) => { x = clamp(x); const c = 1.7; return x <= 0 ? 0 : 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
  // aparece com um pulo em a e some encolhendo em b
  const vive = (t, a, b, din = 0.32, dout = 0.22) => pop(entre(t, a, a + din)) * (1 - CS(entre(t, b - dout, b)));
  const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }, V = (x, y, z) => new THREE.Vector3(x, y, z);
  const kt = kit(THREE), { mat, basico, malha, tela, radial, grupo } = kt, memo = {}, T = (n) => (memo[n] ??= tempo(n, 'extra')), est = (t, a, b) => t >= T(a) - 0.001 && (!b || t < T(b) - 0.001);
  const poeK = (g, k) => { g.visible = k > 0.02; if (g.visible) g.scale.setScalar(k); };

  // ---------- céu, luz e a praça ----------
  scene.children.filter((o) => o.isPoints).forEach((o) => { o.visible = false; }); scene.children.filter((o) => o.isAmbientLight).forEach((o) => { o.intensity = 0.2; });
  scene.background = new THREE.Color('#A9DCFF'); scene.fog = new THREE.Fog(new THREE.Color('#CDE9FF'), 40, 260); scene.add(new THREE.HemisphereLight(0xEAF5FF, 0xC9BFAE, 0.98));
  const sol = new THREE.DirectionalLight(0xFFF3DC, 1.18); sol.position.set(-40, 90, 70); scene.add(sol); const contra = new THREE.DirectionalLight(0xBFDFFF, 0.3); contra.position.set(60, 60, -40); scene.add(contra);
  const texCeu = tela(8, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#1F7BE0'); gr.addColorStop(0.42, '#5FB6F8'); gr.addColorStop(0.5, '#D2EEFF'); gr.addColorStop(1, '#D2EEFF'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  malha(new THREE.SphereGeometry(900, 32, 24), new THREE.MeshBasicMaterial({ map: texCeu, side: THREE.BackSide, fog: false, depthWrite: false }), scene).renderOrder = -10;
  const texGr = tela(256, 256, (c, w, h) => { c.fillStyle = '#5FC24C'; c.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { c.fillStyle = i % 2 ? 'rgba(30,90,20,0.13)' : 'rgba(220,255,180,0.13)'; c.fillRect((i * 97) % w, (i * 57 + i * i) % h, 3, 3); } }); texGr.wrapS = texGr.wrapT = THREE.RepeatWrapping; texGr.repeat.set(60, 60);
  malha(new THREE.PlaneGeometry(400, 400), mat('#FFFFFF', { map: texGr, roughness: 1 }), scene, [0, -0.1, 0]).rotation.x = -PI / 2;
  // o chão da praça: um disco só, com os desenhos na textura (nada em cima de nada, para não piscar)
  const texPr = tela(2048, 2048, (c) => { c.fillStyle = '#293A90'; c.fillRect(0, 0, 2048, 2048); c.translate(1024, 1024); c.lineWidth = 7; c.strokeStyle = '#3A4DB2'; for (let r = 110; r < 1024; r += 110) { c.beginPath(); c.arc(0, 0, r, 0, 7); c.stroke(); } for (let i = 0; i < 28; i++) { c.beginPath(); c.moveTo(110 * Math.cos(i * PI / 14), 110 * Math.sin(i * PI / 14)); c.lineTo(1024 * Math.cos(i * PI / 14), 1024 * Math.sin(i * PI / 14)); c.stroke(); } c.lineWidth = 34; c.strokeStyle = '#DCE6FF'; c.beginPath(); c.arc(0, 0, 995, 0, 7); c.stroke(); });
  malha(new THREE.CylinderGeometry(9.5, 9.5, 0.2, 96), [mat('#DCE6FF', { roughness: 0.9 }), mat('#FFFFFF', { map: texPr, roughness: 0.85 }), mat('#293A90')], scene, [0, -0.1, 0]);
  const poe = (v, x, z, s = 1, ry = 0) => { const o = v.g.clone(true); o.position.set(x, -0.1, z); o.rotation.y = ry; o.scale.multiplyScalar(s); scene.add(o); return o; };
  poe(CASA, -9.5, -19, 1.1, 0.25); poe(SOBRADO, 9.5, -20, 1.1, -0.25); poe(CASA, 0.5, -27, 1.1, 0); for (const [x, z, s, p] of [[-3.4, -15, 1, 0], [4.2, -15.5, 0.95, 0], [-15.5, -15, 1.1, 1], [15.5, -15, 1.1, 1], [-6, -30, 1.4, 1], [7.4, -31, 1.4, 1], [-20, -24, 1.4, 0], [20, -25, 1.4, 0]]) poe(p ? PINHEIRO : ARVORE, x, z, s, x);
  for (let i = 0; i < 16; i++) { const a = PI * (0.08 + 0.84 * i / 15); poe(FLOR, -10.6 * Math.cos(a), -10.6 * Math.sin(a), 1 + 0.4 * hash(i), i); }
  const ceu = [[-9, 13, -34, 3.6], [7, 16.5, -38, 4.2], [0.5, 11.5, -40, 3.0]].map(([x, y, z, s]) => { const o = NUVEM.g.clone(true); o.scale.multiplyScalar(s); o.position.set(x, y, z); scene.add(o); return { o, x }; });

  // ---------- brilhos, letras e plaquinhas ----------
  const texEstrela = tela(64, 64, (g) => { g.translate(32, 32); g.fillStyle = '#FFFFFF'; for (const a of [0, PI / 2, PI / 4, -PI / 4]) { g.save(); g.rotate(a); g.beginPath(); g.moveTo(-31, 0); g.lineTo(0, -4); g.lineTo(31, 0); g.lineTo(0, 4); g.closePath(); g.fill(); g.restore(); } });
  const sprite = (tex, cor = '#FFFFFF', op = {}) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color: new THREE.Color(cor), transparent: true, depthWrite: false, fog: false, ...op })); s.visible = false; scene.add(s); return s; };
  const estrelas = Array.from({ length: 28 }, () => sprite(texEstrela, '#FFFFFF', { depthTest: false })); estrelas.forEach((s) => { s.renderOrder = 15; }); let nEst = 0;
  const estoura = (t, t0, p, raio, cor = '#FFFFFF', n = 9, tam = 0.45) => { const u = entre(t, t0, t0 + 0.5); if (u <= 0 || u >= 1) return; for (let i = 0; i < n && nEst < estrelas.length; i++) { const s = estrelas[nEst++], a = (i / n) * 2 * PI + 0.4; s.visible = true; s.material.color.set(cor); s.material.opacity = 1 - u * u; s.position.set(p.x + Math.cos(a) * raio * Math.sqrt(u), p.y + Math.sin(a) * raio * Math.sqrt(u), p.z + 0.1); s.scale.setScalar(tam * (1 - 0.6 * u)); } };
  const placa = (alt, w = 512, fonte = 112) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = 170; const g = cv.getContext('2d'), tx = new THREE.CanvasTexture(cv), s = sprite(tx, '#FFFFFF', { depthTest: false }); s.renderOrder = 20; let antes = null;
    return (texto, p, k) => { s.visible = k > 0.02; if (!s.visible) return; if (texto !== antes) { antes = texto; g.clearRect(0, 0, w, 170); g.fillStyle = '#1E2A5A'; g.beginPath(); g.roundRect(8, 8, w - 16, 154, 60); g.fill(); g.lineWidth = 10; g.strokeStyle = '#29D7E8'; g.stroke(); g.font = `900 ${fonte}px Arial, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#FFFFFF'; g.fillText(texto, w / 2, 92); tx.needsUpdate = true; } s.position.copy(p); s.scale.set(alt * k * w / 170, alt * k, 1); }; };
  const letra = (txt, cor, op = {}) => sprite(tela(128, 128, (g) => { g.font = '900 104px Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = 16; g.strokeStyle = '#14204A'; g.strokeText(txt, 64, 68); g.fillStyle = cor; g.fillText(txt, 64, 68); }), '#FFFFFF', op);
  const pPis = placa(0.62, 700), pMil = placa(0.62, 1010, 100), pUm = placa(0.5, 300), pZero = placa(0.5, 300), pWifi = placa(0.42, 420), CN = ['#FFFFFF', '#5CF2FF', '#FF9AD0', '#B7FF7A'];
  const notas = Array.from({ length: 12 }, (_, i) => letra(i % 2 ? '♫' : '♪', CN[i % 4])), digitos = Array.from({ length: 18 }, (_, i) => letra(i % 3 ? '1' : '0', i % 3 ? '#5CF2FF' : '#FF9AD0'));

  // ---------- os objetos ----------
  const cel = criarCelular(kt), gCel = grupo(scene); gCel.add(cel.g); const X0 = -1.45, X1 = 1.4;
  const texSombra = radial([[0, 'rgba(6,10,40,0.5)'], [0.55, 'rgba(6,10,40,0.28)'], [1, 'rgba(6,10,40,0)']]), sombra = (w, d) => { const s = malha(new THREE.PlaneGeometry(w, d), basico('#FFFFFF', { map: texSombra, transparent: true, depthWrite: false }), scene, [0, 0.012, 0]); s.rotation.x = -PI / 2; return s; };
  const sCel = sombra(2.2, 1.0), sM = sombra(1.2, 0.9), sNi = sombra(1.2, 0.9), sTo = sombra(1.2, 0.9), sBo = sombra(1.3, 0.9), sRei = sombra(2.6, 1.8);
  const onda = criarOnda(kt); scene.add(onda.me); const fios = [criarOnda(kt, 90, 8, '#1B2140'), criarOnda(kt, 90, 8, '#1B2140')]; fios.forEach((f) => scene.add(f.me));
  // arcos de onda: um meio anel fino que cresce a partir de um ponto
  const arcos = Array.from({ length: 26 }, () => { const m = malha(new THREE.TorusGeometry(1, 0.03, 10, 48, 1.7), basico('#FFFFFF', { transparent: true, depthWrite: false }), scene); m.visible = false; return m; }); let nAr = 0;
  const irradia = (t, p, dir, cor, k, { n = 4, rmax = 1.5, v = 0.75, esp = 1 } = {}) => { if (k < 0.02) return; for (let i = 0; i < n && nAr < arcos.length; i++) { const a = arcos[nAr++], u = (t * v + i / n) % 1, r = 0.18 + (rmax - 0.18) * u; a.visible = true; a.position.set(p.x, p.y, p.z); a.rotation.z = dir - 0.85; a.scale.set(r, r, esp * 1.4); a.material.color.set(cor); a.material.opacity = 0.95 * k * Math.sin(PI * clamp(u * 1.02)); } };
  const rot = criarRoteador(kt), mic = criarMicroondas(kt); scene.add(rot.g, mic.g, NINA.g, TOM.g);
  const pis = criarPistas(kt); scene.add(pis.g); const contas = Array.from({ length: 11 }, (_, i) => malha(new THREE.SphereGeometry(0.105 - 0.006 * i, 20, 14), basico(i ? '#38E0FF' : '#FFFFFF'), pis.g));
  const chs = [criarChave(kt), criarChave(kt)], cad = criarCadeado(kt); chs.forEach((c) => scene.add(c.g)); scene.add(cad.g);
  const bon = criarBoneco(kt); scene.add(bon.g); const rei = criarRei(kt); scene.add(rei.g); const dk = criarReino(kt, 'dk'), no = criarReino(kt, 'no'); scene.add(dk.g, no.g);
  const balao = sprite(tela(512, 256, (g) => { g.fillStyle = '#FFFFFF'; g.beginPath(); g.roundRect(10, 10, 492, 176, 70); g.fill(); g.beginPath(); g.moveTo(200, 176); g.lineTo(176, 246); g.lineTo(286, 176); g.fill(); g.fillStyle = '#14204A'; g.font = '900 118px Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('?#%!', 256, 104); }), '#FFFFFF', { depthTest: false }); balao.renderOrder = 18;
  const seta = grupo(scene), mSe = mat('#FF3B5C', { roughness: 0.35, emissive: new THREE.Color('#7A0014'), emissiveIntensity: 0.5 }); malha(new THREE.CylinderGeometry(0.13, 0.13, 0.55, 24), mSe, seta, [0, 0.62, 0]); malha(new THREE.ConeGeometry(0.32, 0.42, 32), mSe, seta, [0, 0.2, 0]).rotation.x = PI;
  const gMe = grupo(scene); gMe.add(MESA.g); const topoMesa = MESA.tam.y * MESA.escala; LIVRO.g.position.set(0, topoMesa + 0.01, 0.05); gMe.add(LIVRO.g); const nuv = grupo(scene); nuv.add(NUVEM.g); const HN = NUVEM.tam.y * NUVEM.escala * 1.0;
  const texPag = tela(256, 180, (c) => { c.fillStyle = '#FFFFFF'; c.fillRect(0, 0, 256, 180); c.fillStyle = '#8E9BB5'; for (let i = 0; i < 7; i++) { c.fillRect(16, 20 + i * 22, 90 - (i % 3) * 14, 7); c.fillRect(150, 20 + i * 22, 90 - ((i + 1) % 3) * 14, 7); } c.fillStyle = '#C7D0E0'; c.fillRect(126, 0, 4, 180); });
  const aberto = grupo(gMe, [0, topoMesa + 0.05, 0.05]); for (const s of [-1, 1]) { const p = malha(new THREE.BoxGeometry(0.4, 0.04, 0.52), mat('#FF3B5C', { roughness: 0.6 }), aberto, [s * 0.205, 0.02, 0]); p.rotation.z = s * 0.1; const tx = texPag.clone(); tx.repeat.set(0.5, 1); tx.offset.set(s < 0 ? 0 : 0.5, 0); const f = malha(new THREE.PlaneGeometry(0.37, 0.48), basico('#FFFFFF', { map: tx }), p, [0, 0.032, 0]); f.rotation.x = -PI / 2; } LIVRO.g.visible = false;

  // ---------- o mascote, com o fone na cabeça ----------
  const m = criarMascote(THREE, kt, { chave: false }); m.g.scale.setScalar(0.8); scene.add(m.g); const fone = criarFone(kt); m.gCabeca.add(fone.g); fone.g.position.set(0, 0.36, 0);
  const foneN = criarFone(kt, { cor: '#7B4FD6' }); scene.add(foneN.g); const cabN = NINA.raiz.getObjectByName('Cabeca') || null, pv = V(0, 0, 0);
  const abertura = (t) => { for (const [a, b] of PALAVRAS) { if (t < a) return 0; if (t <= b) { const u = (t - a) / Math.max(0.06, b - a); return Math.sin(PI * Math.min(1, u)) * (0.65 + 0.35 * Math.abs(Math.sin(t * 21))); } } return 0; };
  const piscada = (t) => { const f = (t + 0.7) % 3.1, g = (t + 2.3) % 7.3; return Math.max(f < 0.13 ? Math.sin(PI * f / 0.13) : 0, g > 0.2 && g < 0.33 ? Math.sin(PI * (g - 0.2) / 0.13) : 0); };
  for (const g of [m.g, NINA.g, TOM.g, rei.g, gMe, gCel, rot.g, mic.g, pis.g, dk.g, no.g, cad.g, foneN.g, seta]) g.userData.corpo = true;
  const cP = new THREE.Color(), cBase = new THREE.Color('#4A64B8'), cOc = new THREE.Color('#FF3B4E'), cViv = new THREE.Color('#BFF6FF');

  return {
    desenhar(t) {
      nEst = nAr = 0; estrelas.forEach((s) => { s.visible = false; }); arcos.forEach((a) => { a.visible = false; }); notas.forEach((s) => { s.visible = false; }); digitos.forEach((s) => { s.visible = false; });
      const REG = (n, p, r) => registrar(n, p, r, true); ceu.forEach(({ o, x }, i) => { o.position.x = x + t * 0.06 * (i + 1); });

      // ---------- o celular: gigante, e depois encolhe para dentro do bolso ----------
      const bolso = ease(t, T('E3') - 0.15, T('E3') + 0.45), saiCel = est(t, 'F1') ? 0 : 1, entraCel = t < T('Q1') ? 1 : 0, grita = est(t, 'B2', 'B3') ? 0.05 * Math.sin(t * 42) * (1 - ease(t, T('B2:que'), T('B2:ninguem'))) : 0;
      const kCel = lerp(1, 0.125, bolso) * saiCel * entraCel * (1 + 0.6 * Math.abs(grita));

      // ---------- o mascote ----------
      for (const p of [m.pernaE, m.pernaD, m.bracoE, m.bracoD, m.gCabeca]) p.rotation.set(0, 0, 0);
      let x = X1, y = 0, z = 0.55, ry = -0.35, ex = 'feliz'; const danca = (k) => { m.gCabeca.rotation.z = 0.12 * Math.sin(t * 6.3) * k; m.bracoE.rotation.x = -0.5 * k * Math.max(0, Math.sin(t * 6.3)); m.bracoD.rotation.x = -0.5 * k * Math.max(0, -Math.sin(t * 6.3)); y = 0.05 * k * Math.abs(Math.sin(t * 6.3)); };
      const aponta = (lado, k = 1) => { const b = lado > 0 ? m.bracoD : m.bracoE; b.rotation.z = lado * 1.5 * k; b.rotation.x = -0.35 * k; }, festa = (k) => { m.bracoE.rotation.z = -2.6 * k; m.bracoD.rotation.z = 2.6 * k; };
      if (t < T('A2')) { x = 0.35; ry = 0; danca(1); ex = 'rindo'; if (t > T('A1.2') - 0.05) { m.bracoD.rotation.z = 2.55; m.bracoD.rotation.x = -0.2; } }
      else if (t < T('B1')) { x = lerp(0.35, X1, ease(t, T('A2') + 0.0, T('A2') + 0.75)); danca(0.4); ex = 'surpreso'; aponta(-1, ease(t, T('A2.2') - 0.1, T('A2.2') + 0.15)); }
      else if (t < T('B2')) { aponta(-1, ease(t, T('B1:celular') - 0.1, T('B1:celular') + 0.15) * (1 - ease(t, T('B1:zeros'), T('B1:zeros') + 0.2))); ex = t > T('B1:zeros') ? 'chocado' : 'surpreso'; }
      else if (t < T('B3')) { ry = -0.35 + 0.35 * ease(t, T('B2:que'), T('B2:ninguem')); ex = 'surpreso'; const q = ease(t, T('B2:que'), T('B2:ninguem')); m.gCabeca.rotation.y = 0.55 * q * Math.sin((t - T('B2:que')) * 7); m.bracoE.rotation.z = -0.9 * q; m.bracoD.rotation.z = 0.9 * q; }
      else if (t < T('C1')) { ex = 'feliz'; aponta(-1, 0.9); }
      else if (t < T('C2')) { ex = 'chocado'; ry = -0.2; m.bracoE.rotation.z = -2.45; m.bracoD.rotation.z = 2.45; m.bracoE.rotation.x = m.bracoD.rotation.x = -0.3; m.gCabeca.rotation.y = 0.3 * Math.sin(t * 6); }
      else if (t < T('D1')) { ry = -0.3; ex = t > T('C3') && t < T('C3.2') ? 'chocado' : t > T('C2:mil') || t < T('C2:sao') ? 'rindo' : 'surpreso'; m.gCabeca.rotation.x = -0.18; y = 0.12 * janelaPulo(t); if (t > T('C2:mil') && t < T('C3')) festa(ease(t, T('C2:mil'), T('C2:mil') + 0.2)); if (t > T('C3.2')) festa(ease(t, T('C3.2'), T('C3.2') + 0.2)); }
      else if (t < T('E1')) { ex = t > T('D1:secreta') ? 'rindo' : 'feliz'; if (t < T('D1.2')) danca(1); ry = -0.25; if (t > T('D1:secreta')) festa(ease(t, T('D1:secreta'), T('D1:secreta') + 0.2)); }
      else if (t < T('E2')) { ry = -0.1; const q = ease(t, T('E1.2') - 0.05, T('E1.2') + 0.15); ex = q > 0.5 ? 'chocado' : 'surpreso'; m.gCabeca.rotation.y = (1 - q) * 0.6 * Math.sin((t - T('E1')) * 5.5); m.bracoE.rotation.z = -0.5 * q; m.bracoE.rotation.x = m.bracoD.rotation.x = -1.35 * q; m.bracoD.rotation.z = 0.5 * q; }
      else if (t < T('E3')) { ex = t > T('E2.2') ? 'triste' : 'surpreso'; ry = -0.4; }
      else if (t < T('F1')) { const q = ease(t, T('E3') - 0.1, T('E3') + 0.4); x = lerp(X1, 0.15, q); ry = lerp(-0.4, 2.35, q); ex = 'triste'; m.gCabeca.rotation.y = -0.9 * q; m.gCabeca.rotation.z = 0.08 * Math.sin(t * 9); m.bracoD.rotation.z = 0.15; }
      else if (t < T('Q1')) { x = 2.0; z = 0.85; ry = -0.45; ex = t > T('F1:dente') ? 'rindo' : 'surpreso'; aponta(-1, 0.95 * (1 - janela(t, T('F1.3') - 0.05, T('F1.4') - 0.1))); if (t > T('F1:noruega') + 0.1) festa(ease(t, T('F1:noruega') + 0.1, T('F1:noruega') + 0.3)); }
      else { const q = ease(t, T('Q1.3') - 0.1, T('Q1.3') + 0.25); x = 0; z = lerp(-0.35, 0.1, q); ry = 0; ex = q > 0.4 ? 'rindo' : 'feliz'; const sobe = lerp(0, 1.25, ease(t, T('Q1.3') + 0.05, T('Q1.3') + 1.6)); y = CS(entre(t, T('Q1.3') - 0.1, T('Q1.3') + 0.25)) * (HN - 0.25 + sobe + 0.06 * Math.sin(t * 2.4)); if (t < T('Q1.2')) m.bracoD.rotation.z = 2.4 + 0.25 * Math.sin(t * 13); else { m.gCabeca.rotation.x = 0.28 * (1 - q); m.bracoE.rotation.x = m.bracoD.rotation.x = -0.75 * (1 - q); } m.pernaE.rotation.x = m.pernaD.rotation.x = -1.45 * q; if (q > 0.3) { m.bracoE.rotation.z = -1.35 * q; m.bracoD.rotation.z = 1.35 * q; m.gCabeca.rotation.z = 0.13 * Math.sin(t * 5); } }
      m.expressao(ex); m.falar(abertura(t)); m.piscar(piscada(t)); m.g.position.set(x, y, z); m.g.rotation.set(0, ry, 0); sM.visible = y < 1.0; sM.position.set(x, 0.012, z); REG('mascote', V(x, y + 0.9, z), 0.9); const cab = V(x, y + 1.62, z + 0.05); if (t < T('F1') || t > T('Q1')) REG('fone', cab, 0.5);

      // o bolso de trás da calça, em coordenadas do mundo
      const bx = x + (0.17 * Math.cos(ry) - 0.27 * Math.sin(ry)) * 0.8, bz = z + (-0.17 * Math.sin(ry) - 0.27 * Math.cos(ry)) * 0.8; gCel.visible = kCel > 0.02; gCel.scale.setScalar(Math.max(0.001, kCel)); gCel.position.set(lerp(X0, bx, bolso) + grita * 0.3, lerp(0, 0.5, bolso) + 0.7 * Math.sin(PI * bolso), lerp(-0.05, bz, bolso)); gCel.rotation.y = lerp(0.32, ry + PI, bolso); sCel.visible = bolso < 0.4 && kCel > 0.3; sCel.position.set(X0, 0.012, 0);
      cel.desenha(t, est(t, 'B1:musica') ? ease(t, T('B1:musica') - 0.1, T('B1:uns') + 0.1) * (t < T('D1') ? 1 : 0) : 0); const pA = V(-0.86, 2.62, 0.25); if (gCel.visible && bolso < 0.5) REG('celular', V(X0, 1.5, 0), 1.0);
      const nota = (i, p, tam, k, cinza = 0) => { const s = notas[i]; s.visible = k > 0.02; s.position.copy(p); s.scale.setScalar(tam * k); s.material.color.set('#FFFFFF').lerp(cP.set('#7A8296'), cinza); s.material.opacity = Math.min(1, k); };

      // ---------- A1: o fio que arrebenta e se recolhe ("sem nenhum fio") ----------
      const solta = ease(t, T('A1:nenhum'), T('A1:nenhum') + 0.4), cF = (s) => ({ x: lerp(-0.76, cab.x - 0.5, s), y: lerp(0.9, cab.y - 0.12, s) - 0.55 * Math.sin(PI * s) * (1 - 0.3 * s), z: lerp(0.1, cab.z, s) }); fios.forEach((f, i) => { f.me.visible = solta < 0.98; if (f.me.visible) f.poe({ caminho: cF, amp: () => 0, cinza: () => 1, ini: i ? lerp(0.5, 0.97, solta) : 0, fim: i ? 1 : lerp(0.5, 0.03, solta), r: 0.03 }); }); estoura(t, T('A1:nenhum'), V(-0.25, 0.75, 0.6), 0.8, '#FFFFFF', 9, 0.4);

      // ---------- notas saindo do fone (A1, D1, Q1) ----------
      const toca = t < T('A2') ? 1 : est(t, 'D1', 'E1') ? 0.9 : est(t, 'Q1.2') ? 1 : 0; if (toca && !est(t, 'A2', 'B1')) for (let i = 0; i < 8; i++) { const u = (t * 0.55 + i / 8) % 1, s = i % 2 ? 1 : -1; nota(i, V(cab.x + s * (0.5 + 0.75 * u), cab.y + 0.1 + 0.95 * u + 0.08 * Math.sin(u * 9 + i), cab.z + 0.1), 0.36, toca * Math.sin(PI * u)); }
      // A2: as notas atravessam o ar, do celular ao fone
      if (est(t, 'A2', 'B1')) { for (let i = 0; i < 9; i++) { const u = (t * 0.6 + i / 9) % 1; nota(i, V(lerp(pA.x, cab.x - 0.5, u), lerp(1.9, cab.y, u) + 0.75 * Math.sin(PI * u) + 0.09 * Math.sin(u * 14 + i), 0.5), 0.42, Math.min(1, 6 * Math.min(u, 1 - u)) * ease(t, T('A2') - 0.1, T('A2') + 0.3)); } REG('notas', V(0.05, 2.35, 0.5), 0.9); }

      // ---------- B1: a música vira zeros e uns ----------
      if (est(t, 'B1.3', 'B3')) { const k0 = ease(t, T('B1:zeros') - 0.15, T('B1:zeros') + 0.2) * (1 - ease(t, T('B2:ondas'), T('B2:ondas') + 0.3)); digitos.forEach((s, i) => { const u = (t * 0.5 + i / 18) % 1, k = k0 * Math.min(1, 6 * Math.min(u, 1 - u)); s.visible = k > 0.02; const a = i * 2.4; s.position.set(lerp(X0 + 0.35 + 0.35 * Math.cos(a), 0.55 + 0.35 * Math.cos(a), CS(u)), lerp(1.5, 2.5, u) + 0.32 * Math.sin(a + 2 * u), 0.55 + 0.1 * Math.sin(a)); s.scale.setScalar(0.42 * k); }); if (k0 > 0.4) REG('bits', V(-0.45, 2.0, 0.55), 0.9); }

      // ---------- B2: o grito de rádio, que some da vista ----------
      if (est(t, 'B2', 'B3')) { const some = ease(t, T('B2:ninguem') - 0.1, T('B2:ve') + 0.1), k = ease(t, T('B2:grita') - 0.2, T('B2:grita') + 0.1) * (1 - 0.86 * some); irradia(t, V(-0.8, 2.45, 0.3), -0.25, '#12D8FF', k, { n: 6, rmax: 2.5, v: 0.6, esp: 1.6 }); if (k > 0.1) REG('ondas', V(0.35, 2.3, 0.3), 1.1); }

      // ---------- a onda grande: B3 (um e zero), C1, D1 e E2 ----------
      const mostra = est(t, 'B3', 'C1') ? ease(t, T('B3') - 0.05, T('B3') + 0.3) : est(t, 'D1', 'E1') ? ease(t, T('D1') + 0.05, T('D1') + 0.35) * (1 - ease(t, T('E1') - 0.3, T('E1') - 0.05)) : est(t, 'E2', 'E3') ? ease(t, T('E2.2') - 0.35, T('E2.2') + 0.05) * (1 - ease(t, T('E3') - 0.2, T('E3'))) : 0; onda.me.visible = mostra > 0.02;
      if (est(t, 'B3', 'C1')) {
        // o um fica parado no meio da tela na primeira frase, e o zero na segunda
        const K = 1.2, d = lerp(0.1, 1.1, ease(t, T('B3.2') - 0.25, T('B3.2') + 0.25)) + 0.03 * Math.sin(t * 2); onda.poe({ caminho: (s) => ({ x: lerp(-0.72, 1.0, s), y: 2.75 + 0.15 * Math.sin(PI * s) - 0.35 * s, z: 0.75 }), amp: (s) => 0.42 * Math.min(1, 8 * s, 8 * (1 - s)), fim: Math.max(0.02, mostra), desl: d, K, r: 0.042 });
        // onde está o meio de cada bit à vista: s = (bit + 0,5 + desl) / K
        const pos = (bit) => (bit + 0.5 + d) / K, k1 = pop(entre(t, T('B3:um') - 0.15, T('B3:um') + 0.15)) * (1 - ease(t, T('B3.2') - 0.2, T('B3.2'))), k0 = pop(entre(t, T('B3:zero') - 0.15, T('B3:zero') + 0.15)); pUm('1', V(lerp(-0.72, 1.0, pos(0)), 3.75, 0.8), k1); pZero('0', V(lerp(-0.72, 1.0, pos(-1)), 3.75, 0.8), k0 * (1 - ease(t, T('C1') - 0.15, T('C1')))); REG('onda', V(0.15, 2.7, 0.75), 0.95);
      } else { pUm('', cab, 0); pZero('', cab, 0); }
      if (est(t, 'D1', 'E1')) onda.poe({ caminho: (s) => ({ x: lerp(-0.72, cab.x - 0.48, s), y: lerp(2.35, cab.y, s) + 0.55 * Math.sin(PI * s), z: 0.55 }), amp: (s) => 0.16 * Math.min(1, 6 * s, 6 * (1 - s)), fim: Math.max(0.02, mostra), desl: t * 1.6, K: 3, r: 0.028 });

      // ---------- C1: o ar lotado ----------
      const f1 = T('C2') + 0.15, kNi = est(t, 'C1', 'D1') ? vive(t, T('C1') + 0.0, f1) : 0, kTo = est(t, 'C1', 'D1') ? vive(t, T('C1') + 0.12, f1) : 0, kRo = est(t, 'C1', 'D1') ? vive(t, T('C1.2') - 0.12, f1 + 0.05) : 0, kMi = est(t, 'C1', 'D1') ? vive(t, T('C1.3') - 0.1, f1 + 0.1) : 0, kEs = est(t, 'D1', 'E1') ? vive(t, T('D1') + 0.0, T('D1.2') + 0.1) : 0;
      const niX = kEs > 0 ? 0.15 : 0.62, niZ = kEs > 0 ? -1.3 : -2.0; NINA.g.visible = Math.max(kNi, kEs) > 0.02; NINA.g.position.set(niX, 0, niZ); NINA.g.scale.setScalar(Math.max(0.001, Math.max(kNi, kEs)) * 1.75 / 6.5); NINA.g.rotation.y = kEs > 0 ? 0.1 : -0.1; NINA.animar(kEs > 0 ? 'Andar' : 'Pular', kEs > 0 ? 0.0 : t); sNi.visible = NINA.g.visible; sNi.position.set(niX, 0.012, niZ);
      foneN.g.visible = kEs > 0.02; if (foneN.g.visible) { if (cabN) { NINA.g.updateWorldMatrix(true, true); cabN.getWorldPosition(pv); } else pv.set(niX, 1.35, niZ); foneN.g.position.set(pv.x, pv.y + 0.2, pv.z); foneN.g.rotation.y = 0.1; foneN.g.scale.setScalar(0.58 * kEs); } balao.visible = kEs > 0.02; balao.position.set(niX + 0.5, 2.4, niZ + 0.3); balao.scale.set(1.15 * kEs, 0.575 * kEs, 1);
      TOM.g.visible = sTo.visible = kTo > 0.02; TOM.g.position.set(2.8, 0, -2.0); sTo.position.set(2.8, 0.012, -2.0); TOM.g.scale.setScalar(Math.max(0.001, kTo) * 1.75 / 6.5); TOM.g.rotation.y = -0.3; TOM.animar('Pular', t + 0.5); poeK(rot.g, kRo); rot.g.position.set(-0.3, 0, -2.5); poeK(mic.g, 0.78 * kMi); mic.g.position.set(0.02, 0, 0.75);
      if (est(t, 'C1', 'D1') && t < f1) { irradia(t, V(0.62, 1.95, -1.9), PI / 2 - 0.5, '#C79BFF', kNi, { n: 3, rmax: 1.3 }); irradia(t + 0.2, V(2.75, 1.95, -1.9), PI / 2 + 0.2, '#C79BFF', kTo, { n: 3, rmax: 1.3 }); irradia(t, V(-0.3, 3.75, -2.4), PI / 2, '#5CFF9A', kRo, { n: 4, rmax: 1.5 }); irradia(t, V(-0.3, 3.0, -2.3), PI + 0.1, '#5CFF9A', kRo, { n: 2, rmax: 1.1 }); irradia(t, V(0.02, 1.4, 1.05), PI / 2, '#FF8A4C', kMi, { n: 4, rmax: 1.25 }); irradia(t, V(-0.8, 2.5, 0.3), 0.1, '#12D8FF', 1 - kMi, { n: 3, rmax: 1.4 }); if (kNi > 0.4) REG('vizinhos', V(0.62, 1.3, -1.9), 0.7); if (kRo > 0.4) REG('roteador', V(-0.3, 3.05, -2.4), 0.6); if (kMi > 0.4) REG('microondas', V(0.02, 1.0, 0.8), 0.7); }

      // ---------- C2 e C3: as 79 pistas ----------
      const kP = est(t, 'C2', 'D1') || est(t, 'D1', 'D1.2') ? vive(t, T('C2:bluetooth') - 0.3, T('D1') + 0.12, 0.35, 0.3) : 0; poeK(pis.g, 1.16 * kP); pis.g.position.set(0.1, 2.72, -0.95);
      if (kP > 0.02) {
        const oc = ease(t, T('C3') - 0.05, T('C3:ocupada') + 0.1), livre = (n) => { let v = Math.floor(3 + hash(n * 1.37 + 5) * (NP - 6)); const prev = Math.floor(3 + hash((n - 1) * 1.37 + 5) * (NP - 6)); if (Math.abs(v - prev) < 14) v = (v + 31) % (NP - 6) + 3; if (n >= nOc && v >= OCUP[0] - 2 && v <= OCUP[1] + 2) v = n % 2 ? OCUP[0] - 5 - (n * 5) % 18 : OCUP[1] + 5 + (n * 7) % 18; return v; };
        const V0 = 3.4, tp = T('C2:pula') - 0.15, fase = (tt) => (tt - tp) * V0, nOc = Math.floor(fase(T('C3'))) + 1, H = 5, onde = (p) => { const n = Math.floor(p), f = p - n, e = CS(clamp(f / 0.42)), a = pis.y(livre(n - 1)), b = pis.y(livre(n)); return { x: lerp(-PX / 2 + 0.1, PX / 2 - 0.1, (((p % H) + H) % H) / H), y: lerp(a, b, e), z: 0.1 + 0.34 * Math.sin(PI * e), n }; };
        const p0 = fase(t), act = {}; contas.forEach((c, i) => { const p = p0 - i * 0.085, q = onde(p), u = (((p % H) + H) % H) / H; c.visible = p > 0; c.position.set(q.x, q.y, q.z - 0.004 * i); c.scale.setScalar(Math.max(0.01, Math.min(1, 12 * u, 12 * (1 - u)))); if (c.visible) { const l = Math.round(q.y / 3.36 * NP + (NP - 1) / 2); act[l] = Math.max(act[l] || 0, 1 - i / 11); } });
        for (let i = 0; i < NP; i++) { cP.copy(cBase); if (i >= OCUP[0] && i <= OCUP[1]) cP.lerp(cOc, oc); if (act[i]) cP.lerp(cViv, 0.8 * act[i]); pis.me.setColorAt(i, cP); } pis.me.instanceColor.needsUpdate = true;
        const lid = onde(Math.max(0, p0)); if (kP > 0.4) { REG('pistas', V(0.1, 2.72, -0.9), 1.6); REG('pacote', V(0.1 + 1.16 * lid.x, 2.72 + 1.16 * lid.y, -0.8), 0.35); if (oc > 0.3) REG('ocupada', V(0.1, 2.72, -0.9), 0.8); }
        pWifi('WI-FI', V(0.1, 2.72, -0.6), pop(oc) * (1 - ease(t, T('D1') - 0.25, T('D1') - 0.05))); estoura(t, T('C2:pula'), V(0.1, 3.0, -0.6), 1.7, '#8CF3FF', 11, 0.5);
        pPis('79 pistas', V(0.1, 5.3, -0.9), pop(entre(t, T('C2:setenta') - 0.05, T('C2:setenta') + 0.25)) * (1 - ease(t, T('C2:mil') - 0.2, T('C2:mil') - 0.05))); const kM = pop(entre(t, T('C2:mil') - 0.02, T('C2:mil') + 0.28)) * (1 - ease(t, T('C3') - 0.2, T('C3') - 0.02)); pMil('1.600 por segundo', V(0.1, 5.3, -0.9), kM); if (kM > 0.4) REG('contador', V(0.1, 5.3, -0.9), 1.2);
      } else { pWifi('', cab, 0); pPis('', cab, 0); pMil('', cab, 0); }

      // ---------- D1: as chaves ----------
      const kC = est(t, 'D1', 'E1') ? pop(entre(t, T('D1.2') + 0.1, T('D1.2') + 0.45)) : 0, tro = ease(t, T('D1:dois') + 0.05, T('D1:trocam') + 0.3), junta = ease(t, T('D1:chave') - 0.05, T('D1:chave') + 0.35), fim = 1 - ease(t, T('E1') - 0.28, T('E1') - 0.04);
      const kCa = est(t, 'D1', 'E1') ? pop(entre(t, T('D1:chave') - 0.1, T('D1:chave') + 0.25)) * fim : 0; chs.forEach((c, i) => { const s = i ? 1 : -1, a = V(s < 0 ? -1.05 : 1.45, s < 0 ? 3.35 : 2.55, 0.75), b = V(s < 0 ? 1.45 : -1.05, s < 0 ? 2.55 : 3.35, 0.75), px = lerp(a.x, b.x, tro), py = lerp(a.y, b.y, tro) + s * 0.55 * Math.sin(PI * tro); c.g.visible = kC > 0.02 && junta < 0.98; c.g.position.set(lerp(px, 0.2, junta), lerp(py, 3.65, junta), 0.75 + s * 0.12 + 0.3 * junta); c.g.scale.setScalar(Math.max(0.01, kC * (1 - 0.75 * junta))); c.g.rotation.z = 0.25 * Math.sin(t * 5 + i * 2) + tro * PI * 2 * s; });
      poeK(cad.g, 1.25 * kCa); cad.g.position.set(0.2, 3.62, 0.7); cad.arco.position.y = lerp(0.52, 0.3, ease(t, T('D1:secreta'), T('D1:secreta') + 0.2)); cad.g.rotation.y = 0.3 * Math.sin(t * 2.2); if (kC > 0.4) REG('chaves', junta > 0.5 ? V(0.2, 3.6, 0.7) : V(0.2, 2.95, 0.75), 0.9); estoura(t, T('D1:pareia'), V(-1.05, 3.35, 0.8), 0.7, '#FFE07A', 7, 0.35); estoura(t, T('D1:secreta') + 0.18, V(0.2, 3.6, 1.0), 1.3, '#8CF3FF', 11, 0.5);

      // ---------- E1: o inimigo é você ----------
      const kSe = est(t, 'E1', 'E2') ? vive(t, T('E1.2') - 0.12, T('E2') + 0.05, 0.25) : 0; poeK(seta, 1.15 * kSe); seta.position.set(x, 2.3 + 0.14 * Math.abs(Math.sin(t * 7)), z + 0.1); estoura(t, T('E1.2'), V(x, 1.2, z + 0.5), 1.35, '#FF9AB0', 10, 0.45);

      // ---------- E2: o corpo é cheio de água e engole a onda ----------
      const kBo = est(t, 'E2', 'F1') ? vive(t, T('E2') - 0.05, T('E3') + 0.15) : 0; poeK(bon.g, 1.0 * kBo); sBo.visible = kBo > 0.3; bon.g.position.set(0.0, 0.02, 0.35); sBo.position.set(0.0, 0.012, 0.35); const nv = lerp(0, 1.8, ease(t, T('E2:corpo'), T('E2:agua') + 0.25)); bon.m.uniforms.uN.value = nv * Math.max(0.01, kBo); bon.m.uniforms.uT.value = t; bon.bolhas.forEach((b, i) => { const u = (t * 0.55 + hash(i)) % 1; b.position.set(0.36 * (hash(i * 3) - 0.5), 0.75 + u * (nv - 0.8), 0.3); b.visible = nv > 1.0; b.scale.setScalar(Math.max(0.01, 0.6 + 0.8 * hash(i * 5)) * Math.min(1, 6 * Math.min(u, 1 - u)) + 0.01); }); if (kBo > 0.4) REG('agua', V(0, 1.05, 0.35), 0.9);
      if (est(t, 'E2', 'E3')) onda.poe({ caminho: (s) => ({ x: lerp(-0.68, cab.x - 0.5, s), y: 1.32 + 0.2 * CS(s), z: 0.78 }), amp: (s) => 0.24 * Math.min(1, 7 * s) * (1 - CS(clamp((s - 0.24) / 0.3))), cinza: (s) => CS(clamp((s - 0.24) / 0.3)), fim: Math.max(0.02, mostra), desl: t * 1.6, K: 3, r: 0.034 });

      // ---------- E3: o celular no bolso, a onda morre no corpo e a música falha ----------
      if (est(t, 'E3', 'F1')) { const k = ease(t, T('E3') + 0.4, T('E3') + 0.7); irradia(t, V(bx + 0.06, 0.78, bz + 0.12), 1.9, '#FF5A78', k, { n: 3, rmax: 0.62, v: 0.9, esp: 0.8 }); REG('bolso', V(bx, 0.72, bz), 0.4); for (let i = 0; i < 7; i++) { const u = (t * 0.7 + i / 7) % 1, s = i % 2 ? 1 : -1; nota(i, V(cab.x + s * (0.5 + 0.35 * u), cab.y + 0.35 * Math.sin(PI * Math.min(1, u * 1.6)) - 1.1 * u * u, cab.z + 0.35), 0.32, Math.min(1, 6 * Math.min(u, 1 - u)), 1); } }

      // ---------- F1: o rei Dente Azul e os dois reinos ----------
      const noRei = est(t, 'F1', 'Q1'), kR = noRei ? pop(entre(t, T('F1') - 0.12, T('F1') + 0.3)) : 0; poeK(rei.g, kR); rei.g.position.set(-0.35, 0, -0.35); rei.g.rotation.y = 0.12 * Math.sin(t * 1.3) + 0.08; sRei.visible = kR > 0.3; sRei.position.set(-0.35, 0.012, -0.35); rei.olhos.forEach((o) => { o.scale.y = Math.max(0.1, 1 - piscada(t + 1.1)); }); const bri = est(t, 'F1:dente', 'Q1') ? 1 + 0.45 * Math.max(0, Math.sin((t - T('F1:dente')) * 7)) * (1 - ease(t, T('F1:azul') + 0.3, T('F1:azul') + 0.5)) : 1; rei.dente.scale.setScalar(bri); if (kR > 0.4) { REG('rei', V(-0.35, 2.9, -0.2), 1.1); REG('dente', V(-0.24, 2.63, 0.35), 0.3); estoura(t, T('F1:azul') - 0.05, V(-0.35, 2.75, 0.5), 1.35, '#7FB6FF', 9, 0.35); }
      const kd = noRei ? pop(entre(t, T('F1:uniu') + 0.12, T('F1:uniu') + 0.42)) : 0, kn = noRei ? pop(entre(t, T('F1.5') - 0.05, T('F1.5') + 0.27)) : 0, une = ease(t, T('F1:noruega') + 0.05, T('F1:noruega') + 0.4); poeK(dk.g, kd); poeK(no.g, kn); dk.g.position.set(lerp(-1.32, -1.08, une), 0.86 + 0.03 * Math.sin(t * 3), 1.15); no.g.position.set(lerp(0.76, 0.46, une), 0.86 + 0.03 * Math.sin(t * 3), 1.15); if (kd > 0.4) REG('reinos', V(-0.4, 1.2, 1.2), 1.1); if (noRei) estoura(t, T('F1:noruega') + 0.3, V(-0.31, 1.35, 1.7), 1.3, '#FFFFFF', 11, 0.45);

      // ---------- Q1: estudar ou fugir do mundo ----------
      const kQ = est(t, 'Q1') ? (1 - ease(t, T('Q1.3') - 0.15, T('Q1.3') + 0.15)) : 0; poeK(gMe, kQ); gMe.position.set(0, 0, 0.62); if (kQ > 0.4) REG('estudar', V(0, 0.8, 0.6), 0.8); const kNu = est(t, 'Q1') ? CS(entre(t, T('Q1.3') + 0.12, T('Q1.3') + 0.38)) : 0; poeK(nuv, 1.05 * kNu); nuv.position.set(0, y + 0.42 * 0.8 - HN * kNu, 0); if (kNu > 0.4) REG('fugir', V(0, y + 0.8, 0.1), 1.0);
    },
  };
  function janela(t, a, b, din = 0.2, dout = 0.2) { return CS(entre(t, a - din, a)) * (1 - CS(entre(t, b, b + dout))); }
  function janelaPulo(t) { const u = entre(t, T('C2:pula') - 0.05, T('C2:pula') + 0.45); return 3 * u * (1 - u) * 1.3; }
}
