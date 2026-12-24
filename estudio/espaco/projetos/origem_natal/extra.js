// "A origem do Natal": uma praça só. O Natal completo some peça por peça e volta na ordem em que a história o montou.
// O plano.json só tem a câmera, os sons e os nomes (eventos falsos) que a conferência cobra.
//
// O palco, em metros: o calendário e Roma à esquerda, o estábulo no centro (x = 0), a árvore e a casa da janela à direita.
// Tudo é função de t (os quadros saem em qualquer ordem). A maquete é ilustrativa e não está em escala.
import { kit } from '../como_carro/fabrica.js';
import { bloco, criarEstabulo, criarEstrela, criarArvore, criarCalendario, criarBiblia, criarTemplo, criarSol, criarCasa, criarSaquinho, criarPresente, criarSaco, criarPoste, criarMoinho, medir, esconder, tunica, veu, barba, mitra, gorro, cajado } from './pecas.js';
import { CURVAS } from '../../camera.js';
import { criarMascote } from '../mascote.js';
import { carregarVila } from '../vila_coral_3d/vila.js';
import { PALAVRAS } from './palavras_tempo.js';
import * as THREE_ from 'three';

// a caixa das pessoas do pacote sai menor do que elas são, então a escala vem da altura do modelo (6,5 unidades)
const GENTE = (altura) => ({ escala: altura / 6.5 });
const [ANA, ANDRE, CAIO, OTTO, SOLT, DAVI, MEL, GUI, VACA, BURRO, CAVALO, OVELHA, REFRI, MACA, CASA1, CASA2, PALMEIRA, ARVORE, PINHEIRO] = await Promise.all([
  carregarVila(THREE_, '027-ana-executiva', GENTE(1.7)), carregarVila(THREE_, '026-andre-executivo', GENTE(1.75)), carregarVila(THREE_, '003-caio-medico', GENTE(1.75)), carregarVila(THREE_, '022-otto-aposentado', GENTE(2.05)),
  carregarVila(THREE_, '019-sol-turista', GENTE(1.7)), carregarVila(THREE_, '009-davi-professor', GENTE(1.75)), carregarVila(THREE_, '029-mel-crianca', GENTE(1.75)), carregarVila(THREE_, '030-gui-crianca', GENTE(1.75)),
  carregarVila(THREE_, '193-vaca', { altura: 1.55 }), carregarVila(THREE_, '192-cavalo', { altura: 1.5 }), carregarVila(THREE_, '192-cavalo', { altura: 2.3 }), carregarVila(THREE_, '195-ovelha', { altura: 0.95 }),
  carregarVila(THREE_, '155-refrigerante', { altura: 1.9 }), carregarVila(THREE_, '151-maca', { altura: 0.36 }), carregarVila(THREE_, '032-casa-simples', { altura: 5.2 }), carregarVila(THREE_, '034-casa-brasileira', { altura: 5.4 }),
  carregarVila(THREE_, '062-palmeira', { altura: 7 }), carregarVila(THREE_, '059-arvore-frondosa', { altura: 6.5 }), carregarVila(THREE_, '060-pinheiro', { altura: 6.5 }),
]);

export function montar({ THREE, scene, tempo, registrar }) {
  const PI = Math.PI;
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const entre = (t, a, b) => clamp((t - a) / (b - a));
  const CS = CURVAS.suave;
  const ease = (t, a, b) => CS(entre(t, a, b));
  const lerp = (a, b, e) => a + (b - a) * e;
  const pop = (x) => { x = clamp(x); const c = 1.7; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
  const janela = (t, a, b, din = 0.25, dout = 0.3) => CS(entre(t, a - din, a)) * (1 - CS(entre(t, b, b + dout)));
  const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const V = (x, y, z) => new THREE.Vector3(x, y, z);
  const kt = kit(THREE);
  const { mat, basico, malha, caixa, cil, tela, radial, grupo } = kt;

  // ---------- os tempos, presos à fala ----------
  const tt = {};
  for (const [n, v] of Object.entries({
    a1: 'A1', arv: 'A1.2', noel: 'A1.3', data: 'A1:data', a2: 'A2', tudo: 'A2.2', b1: 'B1', nasc: 'B1.2', jesus: 'B1.3', belem: 'B1:belem', b2: 'B2', dia: 'B2:dia', c1: 'C1', trez: 'C1.2', roma: 'C1.3', c2: 'C2', vinte: 'C2:vinte', dez: 'C2.2',
    c3: 'C3', sol: 'C3.2', c4: 'C4', nove: 'C4.2', c4b: 'C4:marco', d1: 'D1', bispo: 'D1.2', ouro: 'D1.3', jan: 'D1.4', d2: 'D2', e1: 'E1', fran: 'E1.2', monta: 'E1.3', boi: 'E1:boi', burro: 'E1:burro', e2: 'E2', alem: 'E2.2', macas: 'E2.3',
    f1: 'F1', hol: 'F1.2', virou: 'F1.3', f2: 'F2', santa: 'F2.2', nosso: 'F2.3', f3: 'F3', nao: 'F3.2', refri: 'F3.3', antiga: 'F3.4', q1: 'Q1', qarv: 'Q1.2', qpre: 'Q1.3', com: 'Q1.4', fim: 'fim',
  })) tt[n] = tempo(v, 'extra');
  const C = (n) => tt[n] - 0.001;

  // ---------- céu e luz: fim de tarde bem colorido ----------
  scene.children.filter((o) => o.isPoints).forEach((o) => { o.visible = false; });
  scene.children.filter((o) => o.isAmbientLight).forEach((o) => { o.intensity = 0.22; });
  scene.background = new THREE.Color('#3A2FA8'); scene.fog = new THREE.Fog(new THREE.Color('#C46BC8'), 90, 520);
  scene.add(new THREE.HemisphereLight(0xE9E2FF, 0xC9B48E, 0.98));
  const sol = new THREE.DirectionalLight(0xFFEFD6, 1.1); sol.position.set(-40, 80, 80); scene.add(sol);
  const contra = new THREE.DirectionalLight(0xC9A6FF, 0.35); contra.position.set(60, 40, -50); scene.add(contra);
  const amb = tela(512, 256, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#E6DDFF'); gr.addColorStop(0.5, '#C9B2DE'); gr.addColorStop(1, '#7B6E88'); g.fillStyle = gr; g.fillRect(0, 0, w, h); }); amb.mapping = THREE.EquirectangularReflectionMapping; scene.environment = amb;
  const texCeu = tela(1024, 1024, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#16206E'); gr.addColorStop(0.3, '#3436B8'); gr.addColorStop(0.42, '#7A46D6'); gr.addColorStop(0.485, '#F0729E'); gr.addColorStop(0.51, '#FFC38A'); gr.addColorStop(1, '#FFC38A'); g.fillStyle = gr; g.fillRect(0, 0, w, h); for (let i = 0; i < 420; i++) { const y = 440 * Math.pow(hash(i * 3.3), 0.8); g.fillStyle = `rgba(255,255,255,${0.95 - y / 520})`; const r = 0.6 + 1.3 * hash(i * 7.7); g.beginPath(); g.arc(hash(i * 1.9) * w, y, r, 0, 2 * PI); g.fill(); } });
  malha(new THREE.SphereGeometry(900, 48, 32), new THREE.MeshBasicMaterial({ map: texCeu, side: THREE.BackSide, fog: false, depthWrite: false }), scene).renderOrder = -10;

  // ---------- o chão: grama, a praça de pedra e os morros ----------
  const texG = tela(256, 256, (c) => { c.fillStyle = '#3DBB5C'; c.fillRect(0, 0, 256, 256); for (let i = 0; i < 1500; i++) { c.fillStyle = ['#48CC69', '#33A850', '#59D677'][i % 3]; c.fillRect((i * 61) % 256, (i * 37 + i * i) % 256, 3, 7); } }); texG.wrapS = texG.wrapT = THREE.RepeatWrapping; texG.repeat.set(70, 70);
  malha(new THREE.CircleGeometry(260, 64), mat('#FFFFFF', { map: texG, roughness: 1 }), scene, [0, -0.02, 0]).rotation.x = -PI / 2;
  const texP = tela(512, 512, (c) => { c.fillStyle = '#E9B987'; c.fillRect(0, 0, 512, 512); for (let y = 0; y < 8; y++) for (let x = -1; x < 9; x++) { c.fillStyle = ['#F2C898', '#EBBC8A', '#F7D2A6'][(x * 7 + y * 3 + 9) % 3]; c.beginPath(); c.roundRect(x * 64 + (y % 2) * 32 + 3, y * 64 + 3, 58, 58, 12); c.fill(); } }); texP.wrapS = texP.wrapT = THREE.RepeatWrapping; texP.repeat.set(14, 14);
  const praca = malha(new THREE.CircleGeometry(15, 80), mat('#FFFFFF', { map: texP, roughness: 0.95 }), scene, [1.2, 0.0, 1.5]); praca.rotation.x = -PI / 2; const bor = malha(new THREE.RingGeometry(15, 15.6, 80), mat('#B9674A', { roughness: 0.9 }), scene, [1.2, 0.002, 1.5]); bor.rotation.x = -PI / 2;
  const texO = tela(512, 512, (c) => { c.fillStyle = '#D9936B'; c.fillRect(0, 0, 512, 512); c.fillStyle = '#B4696C'; for (let k = 0; k < 4; k++) { c.beginPath(); for (let x = 0; x <= 512; x += 8) c.lineTo(x, k * 128 + 32 + 26 * Math.sin(x / 512 * 2 * PI)); for (let x = 512; x >= 0; x -= 8) c.lineTo(x, k * 128 + 96 + 26 * Math.sin(x / 512 * 2 * PI + 0.0)); c.fill(); } }); texO.wrapS = texO.wrapT = THREE.RepeatWrapping; texO.repeat.set(12, 2);
  const calcada = malha(new THREE.PlaneGeometry(48, 7), mat('#FFFFFF', { map: texO, roughness: 0.95 }), scene, [1, 0.008, 7.6]); calcada.rotation.x = -PI / 2; for (const z of [4.0, 11.2]) caixa(-23, 25, 0, 0.03, z, z + 0.16, mat('#FFE3B8', { roughness: 0.9 }), scene);
  [['#2E9E6B', -46, 13, -78], ['#2A8C74', 10, 17, -98], ['#37AE66', 52, 12, -72], ['#2A8C74', -92, 19, -108], ['#2E9E6B', 100, 18, -104]].forEach(([c, x, h, z]) => { malha(new THREE.SphereGeometry(1, 40, 24), mat(c, { roughness: 1 }), scene, [x, -2, z]).scale.set(h * 2.6, h, h * 1.4); });

  // ---------- a vila de hoje: casas, luzinhas e fitas; some quando a história começa ----------
  const hoje = grupo(scene), poe = (v, x, z, ry, s = 1) => { const o = v.g.clone(true); o.position.set(x, 0, z); o.rotation.y = ry; o.scale.multiplyScalar(s); hoje.add(o); };
  poe(CASA1, -11, -13, 0.3); poe(CASA2, -4.2, -15.5, 0.1); poe(CASA1, 4.5, -16.5, -0.1, 1.05); poe(CASA2, 12, -13.5, -0.35);
  const verde = (v, x, z, s) => { const o = v.g.clone(true); o.position.set(x, 0, z); o.rotation.y = x * 2.3; o.scale.multiplyScalar(s); scene.add(o); };
  for (let i = 0; i < 26; i++) { const a = -1.32 + 2.64 * (i + 0.5) / 26, R = 23 + 9 * hash(i * 1.7); verde([PALMEIRA, ARVORE, PINHEIRO][i % 3], 1 + R * Math.sin(a), 2 - R * Math.cos(a), 0.85 + 0.5 * hash(i)); }
  const coresL = ['#FFD84A', '#FF5FA2', '#4FC3FF', '#7DFF9B', '#FF8A3D'], lamps = []; const mastro = mat('#5B3AA8', { roughness: 0.6 });
  for (const [x, z] of [[-6.6, -4.6], [8.6, -4.6]]) { cil(0.1, 6.8, 'y', mastro, hoje, [x, 3.4, z], 14); malha(new THREE.SphereGeometry(0.2, 18, 14), mat('#FFC22E'), hoje, [x, 6.9, z]); }
  for (let f = 0; f < 2; f++) { const pts = []; for (let i = 0; i <= 24; i++) { const u = i / 24; pts.push(V(lerp(-6.6, 8.6, u), 6.7 - f * 0.9 - (1.5 + f * 0.5) * 4 * u * (1 - u) * 0.55, -4.6 + f * 0.25)); } malha(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 60, 0.022, 6), mat('#2B2350'), hoje); pts.forEach((p, i) => { if (i % 24 === 0) return; const m = basico(coresL[(i + f) % 5]); malha(new THREE.SphereGeometry(0.12, 14, 10), m, hoje, [p.x, p.y - 0.13, p.z]); lamps.push({ m, c: new THREE.Color(coresL[(i + f) % 5]), i }); }); }

  // ---------- brilhos ----------
  const texPonto = radial([[0, 'rgba(255,255,255,1)'], [0.35, 'rgba(255,255,255,0.8)'], [0.65, 'rgba(255,255,255,0.22)'], [1, 'rgba(255,255,255,0)']]);
  const texEstrela = tela(64, 64, (g) => { g.translate(32, 32); g.fillStyle = '#FFFFFF'; for (const a of [0, PI / 2, PI / 4, -PI / 4]) { g.save(); g.rotate(a); g.beginPath(); g.moveTo(-31, 0); g.lineTo(0, -4); g.lineTo(31, 0); g.lineTo(0, 4); g.closePath(); g.fill(); g.restore(); } });
  const sprite = (tex, cor, op = {}) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color: new THREE.Color(cor), transparent: true, depthWrite: false, fog: false, ...op })); s.visible = false; scene.add(s); return s; };
  const estrelas = Array.from({ length: 40 }, () => sprite(texEstrela, '#FFFFFF', { depthTest: false })); estrelas.forEach((s) => { s.renderOrder = 15; });
  let nEst = 0;
  const estoura = (t, t0, p, raio, cor = '#FFFFFF', n = 9, tam = 0.5) => { const u = entre(t, t0, t0 + 0.5); if (u <= 0 || u >= 1) return; for (let i = 0; i < n && nEst < estrelas.length; i++) { const s = estrelas[nEst++], a = (i / n) * 2 * PI + 0.4; s.visible = true; s.material.color.set(cor); s.material.opacity = 1 - u * u; s.position.set(p.x + Math.cos(a) * raio * Math.sqrt(u), p.y + Math.sin(a) * raio * Math.sqrt(u), p.z + 0.1); s.scale.setScalar(tam * (1 - 0.6 * u)); } };
  const halo = (cor) => { const s = sprite(texPonto, cor, { blending: THREE.AdditiveBlending }); return (p, w, h, o) => { s.visible = o > 0.01; s.position.copy(p); s.scale.set(w, h, 1); s.material.opacity = o; }; };
  const hBebe = halo('#FFE9A8'), hEstrela = halo('#FFF0B0'), hSol = halo('#FFB84A'), hJan = halo('#FFD060');
  // uma plaquinha dourada com texto; ela sempre olha para a câmera
  const placa = (alt, w = 760, fonte = 118) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = 180; const g = cv.getContext('2d'), tx = new THREE.CanvasTexture(cv), s = sprite(tx, '#FFFFFF', { depthTest: false }); s.renderOrder = 20; let antes = null;
    return (texto, p, k) => { s.visible = k > 0.01; if (texto !== antes) { antes = texto; g.clearRect(0, 0, w, 180); g.fillStyle = '#7A1F2B'; g.beginPath(); g.roundRect(8, 8, w - 16, 164, 60); g.fill(); g.lineWidth = 12; g.strokeStyle = '#FFC22E'; g.stroke(); g.fillStyle = '#FFE9A8'; let f = fonte; do { g.font = `900 ${f}px Arial, sans-serif`; f -= 4; } while (g.measureText(texto).width > w - 90); g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(texto, w / 2, 97); tx.needsUpdate = true; } s.position.copy(p); s.scale.set(alt * k * w / 180, alt * k, 1); }; };
  const pAno = placa(0.82), pConta = placa(0.72, 640);
  const sombra = (rx, rz) => { const m = malha(new THREE.PlaneGeometry(2 * rx, 2 * rz), new THREE.MeshBasicMaterial({ color: '#3A1E3A', map: texPonto, transparent: true, opacity: 0.42, depthWrite: false }), scene); m.rotation.x = -PI / 2; m.renderOrder = 1; m.position.y = 0.02; return m; };

  // ---------- as peças do palco ----------
  const ZE = -1.6, est = criarEstabulo(kt); est.g.position.set(0, 0, ZE); scene.add(est.g); const estr = criarEstrela(kt); scene.add(estr.g);
  const XT = 3.75, ZT = -2.2, arv = criarArvore(kt, MACA); arv.g.position.set(XT, 0, ZT); scene.add(arv.g);
  const XC = -3.95, ZC = 0.1, cal = criarCalendario(kt); cal.g.position.set(XC, 0, ZC); cal.g.rotation.y = 0.16; scene.add(cal.g);
  const bib = criarBiblia(kt); bib.g.position.set(0.2, 0, 1.55); scene.add(bib.g);
  const XR = -7.6, ZR = -5.2, rom = criarTemplo(kt); rom.g.position.set(XR, 0, ZR); rom.g.rotation.y = 0.2; scene.add(rom.g); const so = criarSol(kt); scene.add(so.g);
  const XH = 9.9, ZH = -1.6, cas = criarCasa(kt); cas.g.position.set(XH, 0, ZH); scene.add(cas.g); const PJ = V(XH + cas.janela[0], cas.janela[1], ZH + cas.janela[2]);
  const poste = criarPoste(kt), moi = criarMoinho(kt); scene.add(poste.g, moi.g); moi.g.position.set(6.4, 0, -6.4);
  const saq = [0, 1, 2].map(() => { const s = criarSaquinho(kt); scene.add(s.g); return s.g; });
  const saco = criarSaco(kt); scene.add(saco);
  const pres = [[0.62, 0.55, '#3C8DF0', '#FFD84A'], [0.5, 0.7, '#E0262E', '#FFFFFF'], [0.72, 0.42, '#8E4FE0', '#FFD84A'], [0.46, 0.46, '#22B65A', '#FF5FA2']].map((a) => { const g = criarPresente(kt, ...a); scene.add(g); return g; });
  scene.add(REFRI.g); { const R = Math.max(REFRI.tam.x, REFRI.tam.z) / 2, rot = tela(1024, 256, (c) => { c.fillStyle = '#FFFFFF'; c.fillRect(0, 0, 1024, 256); c.fillStyle = '#E0202A'; c.font = '900 170px Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('REFRI', 512, 138); }); const e = malha(new THREE.CylinderGeometry(R * 1.02, R * 1.02, REFRI.tam.y * 0.3, 48, 1, true, -1.3, 2.6), basico('#FFFFFF', { map: rot }), REFRI.g, [0, REFRI.tam.y * 0.5, 0]); }
  // o quadro antigo com o Papai Noel de vermelho
  const quadro = grupo(scene); malha(bloco(THREE, 1.75, 2.15, 0.12, 0.05), mat('#C9912E', { roughness: 0.4, metalness: 0.2 }), quadro); malha(new THREE.PlaneGeometry(1.5, 1.9), basico('#FFFFFF', { map: tela(480, 608, (c) => { c.fillStyle = '#EBD3A0'; c.fillRect(0, 0, 480, 608); c.fillStyle = '#B9462F'; c.beginPath(); c.ellipse(240, 500, 170, 190, 0, 0, 2 * PI); c.fill(); c.beginPath(); c.moveTo(130, 215); c.quadraticCurveTo(240, 10, 390, 150); c.lineTo(350, 215); c.fill(); c.fillStyle = '#F7EBD0'; c.beginPath(); c.arc(396, 160, 30, 0, 2 * PI); c.fill(); c.fillStyle = '#D79A6B'; c.beginPath(); c.arc(240, 262, 98, 0, 2 * PI); c.fill(); c.fillStyle = '#F7EBD0'; c.beginPath(); c.roundRect(112, 190, 256, 46, 22); c.fill(); c.beginPath(); c.ellipse(240, 392, 104, 96, 0, 0, 2 * PI); c.fill(); c.beginPath(); c.ellipse(195, 300, 48, 20, -0.2, 0, 2 * PI); c.ellipse(285, 300, 48, 20, 0.2, 0, 2 * PI); c.fill(); c.fillStyle = '#3A2414'; for (const s of [-1, 1]) { c.beginPath(); c.arc(240 + s * 38, 262, 14, 0, 2 * PI); c.fill(); } c.fillStyle = 'rgba(120,70,20,0.13)'; for (let i = 0; i < 260; i++) c.fillRect((i * 83) % 480, (i * 47 + i * i) % 608, 5, 3); }) }), quadro, [0, 0, 0.065]);

  // ---------- o elenco, com figurino por cima ----------
  const OCULOS = /^(Armação|Haste|Ponte|Lente|Reflexo)/, PALETO = /^(Lapela|Colarinho|Gravata|Nó|Peitilho|Botão|Bolso|Bolsa|Correia|Brinco|Pétala|Miolo|Coroa|Canela|Coxa|Crachá|Caneta)/;
  const mats = (v, re, cor) => { const feito = new Set(); v.raiz.traverse((o) => { if (o.isMesh && re.test(o.name.normalize('NFC'))) { if (!feito.has(o.material)) { feito.add(o.material); o.userData.novo = o.material.clone(); } const n = o.material.clone(); n.color.set(cor); o.material = n; } }); };
  const gente = [ANA, ANDRE, CAIO, OTTO, SOLT, DAVI]; [...gente, MEL, GUI].forEach((v) => { v.raiz.position.y = 0; }); const M = new Map(gente.map((v) => [v, medir(kt, v)])); gente.forEach((v) => { esconder(v, PALETO); scene.add(v.g); }); [ANDRE, CAIO, OTTO, SOLT, DAVI].forEach((v) => esconder(v, OCULOS));
  mats(ANA, /^(Manga|Gola|Camiseta)/, '#F6D9E4'); tunica(kt, ANA, M.get(ANA), '#F6D9E4', { faixa: '#3C6FE0' }); veu(kt, M.get(ANA), '#2F6BE6', 1.3);
  mats(ANDRE, /^(Manga|Gola|Camiseta)/, '#9A6232'); tunica(kt, ANDRE, M.get(ANDRE), '#9A6232', { faixa: '#E9C98C' }); veu(kt, M.get(ANDRE), '#E9C98C', 0.7); barba(kt, M.get(ANDRE), '#4A2C17', { alt: 0.4, y: 0.12, larg: 1.15, curta: true }); cajado(kt, ANDRE.raiz, 1.75, 0.35, 5.6, '#7C4420');
  mats(CAIO, /^(Manga|Gola|Camiseta)/, '#8A5A34'); tunica(kt, CAIO, M.get(CAIO), '#8A5A34', { faixa: '#F4E6C4' }); esconder(CAIO, /^(Cabelo|Mecha)/); barba(kt, M.get(CAIO), '#5A3518', { alt: 0.32, y: 0.12, larg: 1.0, curta: true }); { const m = M.get(CAIO), h = malha(new THREE.TorusGeometry(m.hx * 1.0, 0.3, 14, 36), mat('#8A5A34', { roughness: 0.9 }), m.osso, [0, -0.02, -0.1]); h.rotation.x = PI / 2 - 0.2; const c = malha(new THREE.TorusGeometry(m.hx * 0.94, 0.2, 12, 40), mat('#5A3518', { roughness: 0.95 }), m.osso, [0, m.y1 * 0.8, -0.03]); c.rotation.x = PI / 2; }
  for (const [v, f] of [[SOLT, '#E0262E'], [DAVI, '#8E4FE0']]) { mats(v, /^(Manga|Gola|Camiseta)/, '#FFFDF6'); tunica(kt, v, M.get(v), '#FFFDF6', { borda: f }); const m = M.get(v), s = malha(new THREE.TorusGeometry(m.tx * 1.05, 0.26, 12, 40), mat(f, { roughness: 0.8 }), v.raiz, [0, m.ty * 0.72, 0]); s.rotation.set(PI / 2, 0.62, 0); s.scale.set(1, 0.72, 1); }
  // Otto é Nicolau, Sinterklaas e Papai Noel: a mesma pessoa troca de roupa
  const mO = M.get(OTTO); barba(kt, mO, '#FFFFFF', { alt: 1.05, y: -0.12, larg: 0.98, prof: 0.42 });
  const mangas = []; OTTO.raiz.traverse((o) => { if (o.isMesh && /^(Manga|Gola|Camiseta)/.test(o.name.normalize('NFC'))) { o.material = o.material.clone(); mangas.push(o.material); } });
  const fig = { bispo: [tunica(kt, OTTO, mO, '#FFFDF6', { borda: '#FFC22E', faixa: '#FFC22E' }).g, mitra(kt, mO, '#FFFDF6', '#FFC22E'), cajado(kt, OTTO.raiz, -1.75, 0.45, 5.2, '#FFC22E')], sinter: [tunica(kt, OTTO, mO, '#C8202A', { borda: '#FFC22E', faixa: '#FFFFFF' }).g, mitra(kt, mO, '#C8202A', '#FFC22E'), cajado(kt, OTTO.raiz, -1.75, 0.45, 5.2, '#FFC22E')], noel: [] };
  { const tn = tunica(kt, OTTO, mO, '#E0202A', { borda: '#FFFFFF', abre: 1.5 }); fig.noel.push(tn.g, gorro(kt, mO.osso, mO.hx, mO.hz, mO.y1 - 0.28)); tn.g.scale.x = 1.12; tn.g.scale.z = 1.2; const c = malha(new THREE.CylinderGeometry(mO.tx * 1.2, mO.tx * 1.26, 0.34, 40, 1, true), mat('#1B1B22', { roughness: 0.5, side: THREE.DoubleSide }), tn.g, [0, 1.95, 0]); c.scale.z = 0.76; malha(bloco(THREE, 0.62, 0.5, 0.14, 0.05), mat('#FFC22E', { roughness: 0.3 }), tn.g, [0, 1.95, mO.tx * 0.94]); }
  const vesteOtto = (n) => { for (const [k, l] of Object.entries(fig)) l.forEach((o) => { o.visible = k === n; }); const c = { bispo: '#FFFDF6', sinter: '#C8202A', noel: '#E0202A' }[n]; mangas.forEach((m) => m.color.set(c)); };
  // o burro: o cavalo pequeno, cinza e com orelhas compridas; o cavalo branco do Sinterklaas
  const tinge = (v, mapa) => v.mats.forEach((m) => { if (mapa[m.name]) m.color.set(mapa[m.name]); });
  tinge(BURRO, { canela: '#9A8F8A', cocoa: '#5B504C', cream: '#C9C0B8', baunilha: '#E9E2DA' }); BURRO.raiz.traverse((o) => { if (/^Orelha(003)?$/.test(o.name)) o.scale.y = 1.75; }); tinge(CAVALO, { canela: '#FFFFFF', cocoa: '#E9E4DC', baunilha: '#FFF1DE' });
  const ov2 = OVELHA.g.clone(true); [VACA, BURRO, CAVALO, OVELHA, MEL, GUI].forEach((v) => scene.add(v.g)); scene.add(ov2);
  const som = new Map([ANA, ANDRE, CAIO, OTTO, SOLT, DAVI, MEL, GUI].map((v) => [v, sombra(0.75, 0.55)]));
  const poePessoa = (v, k, x, z, ry, y = 0) => { const s = v.escala; v.g.visible = k > 0.01; v.g.position.set(x, y, z); v.g.rotation.set(0, ry, 0); v.g.scale.setScalar(Math.max(0.001, k) * s); const o = som.get(v); if (o) { o.visible = k > 0.3; o.position.set(x, 0.02, z); } };

  // ---------- o mascote ----------
  const S = 0.8, m = criarMascote(THREE, kt, { chave: false }); m.g.scale.setScalar(S); scene.add(m.g); const sM = sombra(0.75, 0.55), chapeu = gorro(kt, m.ossos.Cabeca, 1.02, 0.86, 2.0);
  const abertura = (t) => { for (const [a, b] of PALAVRAS) { if (t < a) return 0; if (t <= b) { const u = (t - a) / Math.max(0.06, b - a); return Math.sin(PI * Math.min(1, u)) * (0.65 + 0.35 * Math.abs(Math.sin(t * 21))); } } return 0; };
  const piscada = (t) => { const f = (t + 0.7) % 3.1, g = (t + 2.3) % 7.3; return Math.max(f < 0.13 ? Math.sin(PI * f / 0.13) : 0, g > 0.2 && g < 0.33 ? Math.sin(PI * (g - 0.2) / 0.13) : 0); };
  scene.traverse((o) => { if (o.isMesh) for (const a of [].concat(o.material)) if (a.isMeshStandardMaterial) a.envMapIntensity = 0.36; });

  const MESES = ['MARÇO', 'ABRIL', 'MAIO', 'JUNHO', 'JULHO', 'AGOSTO', 'SETEMBRO', 'OUTUBRO', 'NOVEMBRO', 'DEZEMBRO'];

  return {
    desenhar(t) {
      nEst = 0; estrelas.forEach((s) => { s.visible = false; }); const REG = (n, p, r) => registrar(n, p, r, true), est_ = (a, b) => t >= C(a) && t < C(b), emQ = t >= C('q1'), emA = t < C('b1');
      const some = (t0) => 1 - ease(t, t0, t0 + 0.32);                       // desaparece encolhendo
      // ---------- a vila de hoje ----------
      const kH = emQ ? 1 : t < C('b1') ? some(tt.tudo - 0.1) : 0; hoje.visible = kH > 0.01; hoje.scale.set(1, Math.max(0.001, kH), 1); lamps.forEach((l) => l.m.color.copy(l.c).multiplyScalar(0.62 + 0.38 * Math.sin(t * 5 + l.i * 1.7)));

      // ---------- o estábulo: some no começo e volta em Belém ----------
      const kE = t < C('a2') ? 1 : t < C('b1') ? some(tt.a2 + 0.05) : pop(entre(t, tt.b1 + 0.02, tt.b1 + 0.4)); est.g.visible = kE > 0.01; est.g.scale.setScalar(Math.max(0.001, kE)); const comBebe = !est_('b1', 'jesus') || t > tt.nasc + 0.1;
      est.jesus.visible = comBebe; const kJ = est_('b1', 'b2') ? pop(entre(t, tt.jesus - 0.25, tt.jesus + 0.1)) : 1; est.jesus.scale.setScalar(Math.max(0.001, kJ)); hBebe(V(0, 1.0, ZE + 0.7), 3.2, 2.5, kE * kJ * (0.5 + 0.08 * Math.sin(t * 3)) * (t > tt.c1 && t < tt.e1 ? 0.6 : 1));
      const kEs = t < C('a2') ? 1 : t < C('b1') ? some(tt.a2) : 1, voa = est_('b1', 'b2') ? ease(t, tt.b1 - 0.2, tt.nasc + 0.1) : 1, pe = V(lerp(-6.5, 0, voa), lerp(8.8, 5.0, voa), lerp(-4, ZE, voa)); estr.g.visible = kEs > 0.01; estr.g.position.copy(pe); estr.g.rotation.z = 0.06 * Math.sin(t * 2.4); estr.g.scale.setScalar(Math.max(0.001, kEs * (1 + 0.06 * Math.sin(t * 6)))); hEstrela(pe, 3.2, 3.2, 0.34 * kEs); estr.cauda.visible = est_('b1', 'b2') && voa < 0.985;
      if (emA || est_('b1', 'c1') || est_('e1', 'e2') || emQ) { if (kE > 0.5) REG('estabulo', V(0, 1.5, ZE), 1.9); if (kEs > 0.5) REG('estrela', pe, 0.8); if (kE * kJ > 0.5) REG('jesus', V(0, 1.0, ZE + 0.8), 0.55); }
      REG('natal', V(0.4, 2.0, -1), 3.2);
      // Maria, José e as ovelhas: no nascimento e no presépio de hoje
      const fam = t < C('a2') ? 1 : t < C('b1') ? some(tt.a2 + 0.05) : t < C('c1') + 0.4 ? pop(entre(t, tt.b1 + 0.2, tt.b1 + 0.6)) : emQ ? 1 : 0;
      poePessoa(ANA, fam, -1.05, ZE + 0.55, 0.62); poePessoa(ANDRE, fam, 1.1, ZE + 0.45, -0.62); OVELHA.g.visible = ov2.visible = fam > 0.01; OVELHA.g.scale.setScalar(Math.max(0.001, fam) * OVELHA.escala); ov2.scale.setScalar(Math.max(0.001, fam) * OVELHA.escala * 0.8); OVELHA.g.position.set(emQ || t < C('b1') ? -1.55 : -2.35, 0, emQ || t < C('b1') ? 1.0 : ZE + 1.75); OVELHA.g.rotation.y = 0.9; ov2.position.set(2.15, 0, ZE + 1.95); ov2.rotation.y = -0.8; OVELHA.animar('Repouso', t);

      // ---------- a Bíblia ----------
      const kB = est_('b2', 'c1') ? pop(entre(t, tt.b2 - 0.05, tt.b2 + 0.3)) : 0; bib.g.visible = kB > 0.01; bib.g.scale.setScalar(Math.max(0.001, kB) * 1.12); if (kB > 0.4) REG('biblia', V(0.2, 1.8, 1.7), 1.0); const kD = est_('b2', 'c1') ? pop(entre(t, tt.dia - 0.1, tt.dia + 0.2)) : 0;

      // ---------- o calendário ----------
      const kC = t < C('b1') ? some(tt.a2 - 0.34) : t < C('b2') ? 0 : t < C('c1') ? 0 : t < C('d1') || emQ ? 1 : 0; let mes = 'DEZEMBRO', dia = '25', vira = 1;
      if (est_('c1', 'c2')) { mes = 'NATAL'; dia = '?'; } else if (est_('c2', 'c3')) { if (t < tt.vinte - 0.02) { mes = 'NATAL'; dia = '?'; } else vira = entre(t, tt.vinte - 0.02, tt.vinte + 0.28); }
      const passo = Math.max(0.05, (tt.d1 - 0.45 - tt.nove) / 9), nM = est_('c4', 'd1') ? clamp(Math.floor((t - tt.nove) / passo) + 1, 0, 9) : 9; if (est_('c4', 'd1')) { mes = MESES[nM]; vira = nM > 0 && t < tt.nove + 9 * passo ? entre(t, tt.nove + (nM - 1.2) * passo, tt.nove + (nM - 0.6) * passo) : 1; if (t < tt.c4 + 0.3) vira = entre(t, tt.c4, tt.c4 + 0.3); }
      cal.folha(mes, dia); cal.vira.visible = vira > 0 && vira < 0.98; cal.vira.rotation.x = -lerp(0.05, 2.7, vira); const largo = emQ || t < C('b1'); cal.g.position.set(largo ? -2.55 : XC, 0, largo ? 1.15 : ZC); const xCal = cal.g.position.x, zCal = cal.g.position.z; cal.g.visible = kC > 0.01; cal.g.scale.setScalar(Math.max(0.001, kC) * (largo ? 0.74 : 1) * (1 + 0.05 * janela(t, tt.vinte, tt.dez + 0.3, 0.15, 0.3))); if (kC > 0.4) REG('calendario', V(xCal, largo ? 1.65 : 2.2, zCal), largo ? 1.0 : 1.35);
      const kN = est_('c4', 'd1') ? pop(entre(t, tt.nove - 0.1, tt.nove + 0.2)) : 0; if (kD > 0) pConta('que dia?', V(0.2, 3.15, 1.9), kD); else pConta(nM + (nM === 1 ? ' mês' : ' meses'), V(XC, 4.35, ZC + 0.4), kN); if (kN > 0.4) REG('conta', V(XC, 4.35, ZC + 0.4), 0.8); estoura(t, tt.vinte + 0.05, V(XC, 2.2, ZC + 0.4), 1.8, '#FFE07A', 10, 0.6);

      // ---------- Roma e a festa do Sol ----------
      const kR = est_('c1', 'd1') ? pop(entre(t, tt.trez + 0.1, tt.trez + 0.6)) : 0; rom.g.visible = kR > 0.01; rom.g.scale.setScalar(Math.max(0.001, kR)); if (kR > 0.4) REG('roma', V(XR, 3.0, ZR + 1), 2.6);
      const kSol = est_('c3', 'd1') ? ease(t, tt.c3 + 0.05, tt.sol + 0.25) * (1 - ease(t, tt.c4 + 0.1, tt.c4 + 0.6)) : 0, pS = V(XR + 0.3, lerp(3.2, 7.35, kSol), ZR - 1.9); so.g.visible = kSol > 0.01; so.g.position.copy(pS); so.g.scale.setScalar(1.18); so.raios.rotation.z = t * 0.7; hSol(pS, 6.5, 6.5, 0.6 * kSol); if (kSol > 0.35) REG('sol', pS, 1.4);
      [[SOLT, XR + 0.1, ZR + 3.4, 0.3], [DAVI, XR + 1.55, ZR + 4.0, 0.1]].forEach(([v, x, z, ry], i) => { const k = est_('c1', 'd1') ? pop(entre(t, tt.roma - 0.2 + i * 0.12, tt.roma + 0.15 + i * 0.12)) : 0, f = janela(t, tt.sol, tt.c4 + 0.1); poePessoa(v, k, x, z, ry, 0); if (k > 0.01) v.animar(f > 0.3 ? 'Pular' : 'Acenar', t + i * 0.4); });

      // ---------- os anos ----------
      let ano = '', pA = V(0, 0, 0), kA = 0; const mostra = (s, p, a, b) => { if (t >= a - 0.05 && t < b) { ano = s; pA = p; kA = pop(entre(t, a - 0.05, a + 0.3)); } };
      mostra('há 2 mil anos', V(0, 3.05, ZE + 1.7), tt.nasc, C('b2')); mostra('ano 336', V(XC - 0.6, 5.0, 0.3), tt.trez, tt.vinte - 0.1); mostra('anos 300', V(8.6, 5.75, 0), tt.d1 + 0.1, C('e1')); mostra('ano 1223', V(0, 3.05, ZE + 1.7), tt.e1 + 0.1, C('e2')); mostra('ano 1605', V(XT, 7.4, ZT), tt.alem, C('f1')); mostra('antes de 1931', V(8.0, 4.75, 0.6), tt.antiga, C('q1'));
      pAno(ano || ' ', pA, ano ? kA : 0); if (kA > 0.3) REG('ano', pA, 0.8);

      // ---------- a casa, o ouro na janela ----------
      const kCa = est_('d1', 'q1') ? (t < C('e1') || t >= C('f1') ? pop(entre(t, tt.d1 - 0.02, tt.d1 + 0.3)) : 0) : 0; cas.g.visible = kCa > 0.01; cas.g.scale.setScalar(Math.max(0.001, kCa)); hJan(PJ, 2.6, 2.6, 0.45 * kCa); if (kCa > 0.4) REG('janela', PJ, 0.75);
      const XN = 7.2, ZN = 1.35, noD = est_('d1', 'e1'); let jogo = 0;
      saq.forEach((s, i) => { const t0 = tt.ouro + 0.02 + i * ((tt.d2 - 0.35 - tt.ouro) / 3), u = entre(t, t0, t0 + 0.62); s.visible = noD && u > 0 && u < 1; jogo = Math.max(jogo, noD ? Math.sin(PI * entre(t, t0 - 0.22, t0 + 0.3)) : 0); if (s.visible) { const p0 = V(XN + 0.65, 1.7, ZN + 0.2); s.position.lerpVectors(p0, PJ, u); s.position.y += 1.25 * 4 * u * (1 - u) * 0.8; s.rotation.z = -5 * u; s.scale.setScalar(1.25); REG('ouro', s.position.clone(), 0.42); } if (noD) estoura(t, t0 + 0.58, PJ, 0.95, '#FFD84A', 8, 0.5); });

      // ---------- Nicolau, Sinterklaas, Papai Noel ----------
      const veste = t < C('d1') || t >= tt.santa - 0.12 ? 'noel' : t < tt.virou - 0.1 ? 'bispo' : 'sinter'; vesteOtto(veste); let kO = 0, xO = XN, zO = ZN, rO = 0.75, pulo = 0;
      if (t < C('b1')) { kO = some(tt.data - 0.42); xO = 2.0; zO = 1.35; rO = -0.2; } else if (noD) { kO = pop(entre(t, tt.d1 + 0.15, tt.d1 + 0.5)); rO = t > tt.d2 ? 0.0 : t > tt.ouro - 0.25 ? 0.95 : 0.15; } else if (est_('f1', 'q1')) { kO = 1; rO = 0; for (const a of [tt.virou - 0.1, tt.santa - 0.12]) { const u = entre(t, a - 0.3, a + 0.3); rO += 2 * PI * CS(u); pulo += 0.35 * Math.sin(PI * u); } } else if (emQ) { kO = 1; xO = 2.05; zO = 1.45; rO = -0.25; }
      poePessoa(OTTO, kO, xO, zO, rO, pulo); if (kO > 0.01) OTTO.animar(jogo > 0.1 || veste === 'noel' || t > tt.d2 && noD ? 'Acenar' : 'Andar', veste === 'noel' || !noD ? t : t > tt.d2 ? t : jogo * 0.5);
      if (veste !== 'noel' && !(noD && (jogo > 0.1 || t > tt.d2))) OTTO.animar('Acenar', 0);
      const pO = V(xO, 1.15 + pulo, zO); if (kO > 0.5) { if (veste === 'noel') REG('noel', pO, 1.05); else REG('nicolau', pO, 1.05); if (veste === 'sinter') REG('sinter', pO, 1.05); if (veste !== 'noel') REG('noel', pO, 1.05); }
      estoura(t, tt.virou - 0.1, V(XN, 1.4, ZN + 0.6), 1.7, '#FFE07A', 11, 0.65); estoura(t, tt.santa - 0.12, V(XN, 1.4, ZN + 0.6), 1.8, '#FFFFFF', 12, 0.7);
      const kP = est_('e2', 'q1') ? 1 : 0; poste.g.visible = kP > 0 && t > tt.alem - 0.2; const noF = t >= C('f1'); poste.g.position.set(noF ? 5.75 : 5.95, 0, noF ? -0.1 : -0.2); poste.escreve(t < C('f1') ? 'ALEMANHA' : t < tt.f2 - 0.05 ? (t < tt.hol - 0.1 ? 'TURQUIA' : 'HOLANDA') : t < tt.nosso - 0.05 ? 'ESTADOS UNIDOS' : 'BRASIL'); let gp = 0; for (const a of [tt.hol - 0.1, tt.f2 - 0.05, tt.nosso - 0.05]) gp += PI * 2 * CS(entre(t, a - 0.18, a + 0.22)); poste.q.rotation.y = gp; poste.g.scale.setScalar(pop(entre(t, tt.alem - 0.2, tt.alem + 0.12))); if (poste.g.visible) REG('placa', V(poste.g.position.x, 2.2, poste.g.position.z), 0.9);
      const kMo = est_('f1', 'f2') ? pop(entre(t, tt.hol - 0.1, tt.hol + 0.3)) : 0; moi.g.visible = kMo > 0.01; moi.g.scale.setScalar(Math.max(0.001, kMo)); moi.h.rotation.z = -t * 1.3;
      const kCv = est_('f1', 'f2') ? pop(entre(t, tt.virou, tt.virou + 0.35)) : 0; CAVALO.g.visible = kCv > 0.01; CAVALO.g.scale.setScalar(Math.max(0.001, kCv) * CAVALO.escala); CAVALO.g.position.set(9.3, 0, 0.75); CAVALO.g.rotation.y = -0.55; CAVALO.animar('Repouso', t);
      const kS = t < C('b1') ? some(tt.data - 0.42) : est_('f1', 'q1') ? pop(entre(t, tt.santa, tt.santa + 0.3)) * some(tt.f3 + 0.2) : emQ ? 1 : 0; saco.visible = kS > 0.01; saco.scale.setScalar(Math.max(0.001, kS) * 1.1); saco.position.set(noF && !emQ ? 8.35 : 3.05, 0, noF && !emQ ? 1.1 : 1.0);
      [[MEL, 6.25, 2.45, 0.3], [GUI, 8.2, 2.5, -0.3]].forEach(([v, x, z, ry], i) => { const k = est_('f2', 'f3') ? pop(entre(t, tt.nosso - 0.15 + i * 0.1, tt.nosso + 0.2 + i * 0.1)) : 0; poePessoa(v, k, x, z, ry); if (k > 0.01) v.animar('Pular', t * 1.2 + i * 0.3); });

      // ---------- o refrigerante e o quadro antigo ----------
      const kRe = est_('f3', 'q1') ? pop(entre(t, tt.nao + 0.05, tt.nao + 0.4)) : 0, cai = ease(t, tt.antiga - 0.15, tt.antiga + 0.3); REFRI.g.visible = kRe > 0.01; REFRI.g.scale.setScalar(Math.max(0.001, kRe) * REFRI.escala); REFRI.g.position.set(8.75 + 0.1 * cai, 0.6 * cai, 1.5 + 0.2 * cai); REFRI.g.rotation.set(0, -0.12, -1.5 * cai + 0.05 * Math.sin(t * 9) * (1 - cai)); if (kRe > 0.4) REG('refri', V(8.75, 0.95, 1.5), 0.95);
      const kQ = est_('f3', 'q1') ? pop(entre(t, tt.antiga - 0.05, tt.antiga + 0.3)) : 0; quadro.visible = kQ > 0.01; quadro.scale.setScalar(Math.max(0.001, kQ)); quadro.position.set(8.75, 2.75, 0.6); quadro.rotation.set(0, -0.15, 0.04 * Math.sin(t * 5)); if (kQ > 0.4) REG('quadro', V(8.75, 2.75, 0.6), 0.95);

      // ---------- São Francisco e o presépio vivo ----------
      const noE1 = est_('e1', 'e2'); poePessoa(CAIO, noE1 ? pop(entre(t, tt.fran - 0.3, tt.fran + 0.05)) : 0, -2.45, ZE + 2.1, 0.6); if (noE1) { CAIO.animar('Acenar', t); if (t > tt.fran - 0.05) REG('francisco', V(-2.45, 1.0, ZE + 2.1), 0.95); }
      const chega = (v, t0, x0, x1, z, ry, n) => { const u = noE1 ? ease(t, t0 - 0.75, t0 + 0.1) : emQ || t < C('a2') ? 1 : 0, vis = (noE1 && t > t0 - 0.75) || emQ || (t < C('a2') + 0.3), kk = t < C('b1') ? some(tt.a2 + 0.05) : 1; v.g.visible = vis && kk > 0.01; v.g.scale.setScalar(Math.max(0.001, kk) * v.escala); v.g.position.set(lerp(x0, x1, u), 0, z); v.g.rotation.y = u < 0.97 ? (x1 > x0 ? PI / 2 : -PI / 2) : ry; v.animar(u < 0.97 ? 'Andar' : 'Repouso', t * 1.3); if (v.g.visible && u > 0.35) REG(n, V(v.g.position.x, 0.85, z), 0.8); };
      chega(VACA, tt.boi, -6, noE1 ? -1.3 : -1.62, noE1 ? ZE + 0.15 : ZE - 0.45, 0.75, 'boi'); chega(BURRO, tt.burro, 6, noE1 ? 1.35 : 1.62, noE1 ? ZE + 0.15 : ZE - 0.45, -0.75, 'burro');

      // ---------- a árvore ----------
      const kAr = t < C('b1') ? some(tt.noel - 0.2) : est_('e2', 'q1') ? pop(entre(t, tt.e2 + 0.05, tt.e2 + 0.55)) : emQ ? 1 : 0; arv.g.visible = kAr > 0.01; arv.g.scale.setScalar(Math.max(0.001, kAr) * (1 + 0.04 * janela(t, tt.qarv + 0.1, tt.qpre - 0.1, 0.15, 0.2))); const moderna = emQ || t < C('b1'); arv.luzes.visible = moderna; arv.estrela.visible = moderna; arv.bolas.forEach((b, i) => b.scale.setScalar(1 + 0.22 * Math.sin(t * 6 + i)));
      arv.macas.children.forEach((c, i) => { const k = moderna ? 1 : pop(entre(t, tt.macas - 0.25 + i * 0.022, tt.macas + 0.05 + i * 0.022)); c.visible = k > 0.01; c.scale.setScalar(c.userData.s * Math.max(0.01, k)); c.position.y = c.userData.p[1] - 0.17 + 1.1 * (1 - Math.min(1, k)); });
      if (kAr > 0.4 && (moderna || est_('e2', 'f1'))) { REG('arvore', V(XT, 3.0, ZT), 2.6); if (moderna || t > tt.macas) REG('macas', V(XT, 2.9, ZT + 1), 1.8); }
      pres.forEach((p, i) => { const k = t < C('b1') ? some(tt.noel - 0.2) : emQ ? 1 : 0; p.visible = k > 0.01; p.scale.setScalar(Math.max(0.001, k)); p.position.set(XT - 1.5 + i * 0.86, 0, ZT + 2.0 + 0.35 * (i % 2)); p.rotation.y = i * 0.7; });
      estoura(t, tt.noel - 0.05, V(XT, 2.6, ZT + 2), 2.3, '#7DFF9B', 9, 0.6); estoura(t, tt.data - 0.27, V(2.0, 1.2, 1.7), 1.4, '#FF6A6A', 9, 0.55); estoura(t, tt.a2 - 0.2, V(-2.55, 1.7, 1.5), 1.6, '#FFFFFF', 9, 0.55);

      // ---------- o mascote ----------
      for (const p of [m.pernaE, m.pernaD, m.bracoE, m.bracoD, m.gCabeca]) p.rotation.set(0, 0, 0);
      let x = 0, y = 0, z = 2.6, ry = 0, ex = 'feliz'; const aponta = (lado, k = 1) => { const b = lado > 0 ? m.bracoD : m.bracoE; b.rotation.z = lado * 1.55 * k; b.rotation.x = -0.35 * k; }, festa = (k) => { m.bracoE.rotation.z = -2.6 * k; m.bracoD.rotation.z = 2.6 * k; }, ombros = (k) => { m.bracoE.rotation.z = -0.95 * k; m.bracoD.rotation.z = 0.95 * k; m.bracoE.rotation.x = m.bracoD.rotation.x = -0.5 * k; };
      if (t < C('b1')) { x = -0.5; z = 2.7; const a = janela(t, tt.arv, tt.noel - 0.05, 0.2, 0.1), b = janela(t, tt.noel + 0.05, tt.data - 0.25, 0.1, 0.1), c = janela(t, tt.data - 0.1, tt.a2 - 0.1, 0.15, 0.15); aponta(1, Math.max(a, b)); aponta(-1, c); m.gCabeca.rotation.y = 0.5 * Math.max(a, b) - 0.5 * c; ex = t > tt.a2 ? 'surpreso' : t > tt.arv + 0.2 ? 'chocado' : 'rindo'; if (t > C('a2')) { ombros(ease(t, tt.a2 + 0.1, tt.a2 + 0.4)); m.gCabeca.rotation.z = 0.12 * Math.sin((t - tt.a2) * 4); } }
      else if (t < C('b2')) { x = -2.2; z = 1.9; ry = 0.75; m.gCabeca.rotation.x = -0.18 * (1 - ease(t, tt.nasc, tt.jesus)); ex = 'surpreso'; if (t > tt.jesus) ex = 'feliz'; aponta(1, janela(t, tt.b1 + 0.1, tt.nasc + 0.3)); }
      else if (t < C('c1')) { x = -1.45; z = 2.15; ry = 0.55; aponta(1, janela(t, tt.b2 + 0.1, tt.dia - 0.1)); ombros(ease(t, tt.dia - 0.1, tt.dia + 0.2)); ex = t > tt.dia ? 'surpreso' : 'feliz'; }
      else if (t < C('d1')) { x = XC + 1.72; z = 1.7; ry = -0.6; ex = t > tt.c2 && t < tt.c3 ? 'surpreso' : t > tt.sol && t < tt.c4 ? 'rindo' : 'feliz'; aponta(-1, janela(t, tt.vinte, tt.c3 - 0.1) + janela(t, tt.nove, tt.d1 - 0.1) + janela(t, tt.trez, tt.c2 - 0.2)); m.gCabeca.rotation.x = -0.15 * janela(t, tt.c3, tt.c4); }
      else if (t < C('e1')) { x = 5.6; z = 1.9; ry = 0.6; ex = t > tt.d2 - 0.1 ? 'surpreso' : t > tt.ouro ? 'rindo' : 'feliz'; const k = ease(t, tt.d2 - 0.1, tt.d2 + 0.15); ry = lerp(0.6, 0.0, k); m.bracoD.rotation.z = 0.5 * k; m.bracoD.rotation.x = -2.5 * k; aponta(1, janela(t, tt.jan, tt.d2 - 0.3) * (1 - k)); if (k > 0) { m.bracoD.rotation.z = 0.35 * k; m.bracoD.rotation.x = -2.45 * k; } }
      else if (t < C('e2')) { x = 2.2; z = 1.0; ry = -0.65; ex = t > tt.boi ? 'rindo' : 'feliz'; aponta(-1, janela(t, tt.monta, tt.boi - 0.2)); }
      else if (t < C('f1')) { x = 1.6; z = 1.2; ry = 0.6; ex = t > tt.macas - 0.1 ? 'rindo' : 'chocado'; const k = ease(t, tt.macas - 0.1, tt.macas + 0.2); festa(k); y = 0.16 * k * Math.abs(Math.sin(t * 9)); if (k < 0.1) aponta(1, ease(t, tt.e2 + 0.1, tt.e2 + 0.3)); m.gCabeca.rotation.x = -0.18; }
      else if (t < C('q1')) { x = 5.3; z = 2.3; ry = 0.75; ex = t > tt.refri && t < tt.antiga ? 'surpreso' : t > tt.nosso ? 'rindo' : 'surpreso'; const f = janela(t, tt.nosso, tt.f3 - 0.1, 0.2, 0.15); aponta(1, janela(t, tt.virou, tt.f2 - 0.1) + janela(t, tt.f3 + 0.1, tt.antiga)); if (f > 0) { festa(f); y = 0.16 * f * Math.abs(Math.sin(t * 9)); } }
      else { x = -0.5; z = 2.7; ry = 0.08 * Math.sin(t * 1.3); ex = t > tt.com ? 'rindo' : 'feliz'; const a = janela(t, tt.qarv, tt.qpre - 0.15, 0.2, 0.12), b = janela(t, tt.qpre + 0.02, tt.com - 0.05, 0.12, 0.15), c = ease(t, tt.com, tt.com + 0.25); aponta(1, a); if (a < 0.05 && c < 0.05) { m.bracoE.rotation.z = -0.9 * b; m.bracoE.rotation.x = 0.9 * b; } m.bracoD.rotation.z += (2.45 + 0.35 * Math.sin(t * 9)) * c; m.gCabeca.rotation.y = 0.45 * a - 0.35 * b; }
      chapeu.visible = moderna && !(t > tt.tudo && t < tt.b1); m.expressao(ex); m.falar(abertura(t)); m.piscar(piscada(t)); m.g.position.set(x, y, z); m.g.rotation.set(0, ry, 0); sM.position.set(x, 0.02, z); REG('mascote', V(x, y + 0.95, z), 0.95);
    },
  };
}
