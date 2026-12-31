// "Como funciona a ponta da caneta esferográfica": a caneta sem bolinha jorrando, a ponta ampliada e cortada, o furo do
// tubo, o furo da tampa. O plano.json só tem a câmera, os sons e os nomes (eventos falsos) que a conferência cobra.
//
// Três lugares, no mesmo ponto da praça, um de cada vez: o caderno gigante (P), a ponta ampliada (Z) e o cartaz do corpo (G).
// Tudo é função de t (os quadros saem em qualquer ordem). Em metros; a câmera olha do lado +z.
import { kit } from '../como_carro/fabrica.js';
import { bloco } from '../como_feita_tv/fabrica.js';
import { criarFaiscas } from '../como_funcionam_fogos/pecas.js';
import { YP, FRENTE, FURO_Y, RB, S, TA, G, criarCaderno, criarCaneta, criarPonta, criarDesodorante, criarCorte, criarTampa, criarGarganta, criarCoracao, criarContas, criarCarimbo, geoPoca, materiais } from './pecas.js';
import { CURVAS } from '../../camera.js';
import { criarMascote } from '../mascote.js';
import { carregarVila } from '../vila_coral_3d/vila.js';
import { PALAVRAS } from './palavras_tempo.js';
import * as THREE_ from 'three';

const va = (n, o) => carregarVila(THREE_, n, o);
const [NUVEM, CASA, SOBRADO, ARVORE, PINHEIRO] = await Promise.all([va('076-nuvem', { comprimento: 6 }), va('034-casa-brasileira', { comprimento: 7 }), va('037-sobrado', { comprimento: 7 }), va('059-arvore-frondosa', { altura: 5.4 }), va('060-pinheiro', { altura: 5.4 })]);
await document.fonts.load("900 100px Outfit");
const YB = 3.9;   // a altura do centro da bolinha ampliada quando ela encosta no papel

export function montar({ THREE, scene, camera, tempo, registrar }) {
  const PI = Math.PI, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), entre = (t, a, b) => clamp((t - a) / (b - a)), CS = CURVAS.suave, ease = (t, a, b) => CS(entre(t, a, b)), lerp = (a, b, e) => a + (b - a) * e;
  const pop = (x) => { x = clamp(x); const c = 1.7; return x <= 0 ? 0 : 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
  const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }, V = (x, y, z) => new THREE.Vector3(x, y, z), COR = (h) => new THREE.Color(h);
  const kt = kit(THREE), { mat, basico, malha, tela, radial, grupo } = kt, memo = {}, T = (n) => (memo[n] ??= tempo(n, 'extra')), est = (t, a, b) => t >= T(a) - 0.001 && (!b || t < T(b) - 0.001);

  // ---------- fim de tarde na praça ----------
  scene.children.filter((o) => o.isPoints).forEach((o) => { o.visible = false; }); scene.children.filter((o) => o.isAmbientLight).forEach((o) => { o.intensity = 0.3; });
  scene.background = COR('#5A3FC0'); scene.fog = new THREE.Fog(COR('#E58AA0'), 40, 260); scene.add(new THREE.HemisphereLight(0xFFE0D8, 0x8C7AE0, 1.0));
  const sol = new THREE.DirectionalLight(0xFFE6C8, 1.45); sol.position.set(-30, 42, 70); scene.add(sol); const contra = new THREE.DirectionalLight(0xFF9AB8, 0.45); contra.position.set(50, 35, -40); scene.add(contra);
  const texCeu = tela(16, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#3B35B0'); gr.addColorStop(0.28, '#6A48CC'); gr.addColorStop(0.42, '#C866C0'); gr.addColorStop(0.495, '#FF9A7E'); gr.addColorStop(0.52, '#E58AA0'); gr.addColorStop(1, '#5A3FC0'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  const abob = malha(new THREE.SphereGeometry(900, 48, 32), new THREE.MeshBasicMaterial({ map: texCeu, side: THREE.BackSide, fog: false, depthWrite: false }), scene); abob.renderOrder = -10;
  const texGr = tela(256, 256, (c, w, h) => { c.fillStyle = '#2FA38A'; c.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { c.fillStyle = i % 2 ? 'rgba(10,60,60,0.14)' : 'rgba(170,255,210,0.10)'; c.fillRect((i * 97) % w, (i * 57 + i * i) % h, 3, 3); } }); texGr.wrapS = texGr.wrapT = THREE.RepeatWrapping; texGr.repeat.set(60, 60);
  malha(new THREE.PlaneGeometry(500, 500), mat('#FFFFFF', { map: texGr, roughness: 1 }), scene, [0, -0.1, 0]).rotation.x = -PI / 2; malha(new THREE.CylinderGeometry(9.5, 9.5, 0.2, 96), mat('#5B4AC4', { roughness: 0.85 }), scene, [0, -0.12, 0]);
  const fundo = grupo(scene), poe = (v, x, z, s = 1, ry = 0) => { const o = v.g.clone(true); o.position.set(x, -0.1, z); o.rotation.y = ry; o.scale.multiplyScalar(s); fundo.add(o); return o; };
  poe(CASA, -9.5, -19, 1.1, 0.25); poe(SOBRADO, 9.5, -20, 1.1, -0.25); for (const [x, z, s] of [[0.2, -23, 0.95], [-2.6, -26, 1.1], [2.9, -26, 1.1], [0.9, -29, 1.2]]) poe(PINHEIRO, x, z, s, x); for (const [x, z, s, p] of [[-3.6, -16, 1, 0], [4.4, -16.5, 0.95, 0], [-15.5, -15, 1.1, 1], [15.5, -15, 1.1, 1], [-6, -30, 1.4, 1], [7.4, -31, 1.4, 1], [-20, -24, 1.4, 0], [20, -25, 1.4, 0]]) poe(p ? PINHEIRO : ARVORE, x, z, s, x);
  for (let i = 0; i < 9; i++) { const o = NUVEM.g.clone(true), lado = i % 2 ? 1 : -1; o.scale.multiplyScalar(0.8 + 0.7 * hash(i * 3)); o.position.set(lado * (6 + 5 * hash(i * 5)), 13 + i * 1.6, -26 - 9 * hash(i * 7)); fundo.add(o); }
  const F = criarFaiscas(kt, 1200); scene.add(F.me); const VERM = COR('#FF2A3C'), VERD = COR('#3DFF9A'), BR = COR('#FFF3D6'), CIA = COR('#8FF4FF');
  const MT = materiais(kt), setaDe = (pai, esc = 1) => { const g = grupo(pai), m = basico('#FFFFFF'); malha(new THREE.ConeGeometry(0.13, 0.2, 28), m, g, [0, -0.2, 0]).rotation.x = PI; malha(new THREE.CylinderGeometry(0.05, 0.05, 0.22, 20), m, g, [0, 0, 0]); g.userData.encaixe = true; g.userData.m = m; g.scale.setScalar(esc); return g; };

  // ---------- P: o caderno, a caneta inteira, a poça, a caneta cortada e a tampa ----------
  const P = grupo(scene); P.add(criarCaderno(kt, bloco)); const ca = criarCaneta(kt); P.add(ca.g);
  /* tinta solta fosca: numa superfície que ondula, o brilho pontual pula de quadro em quadro e parece piscar */ const MJ = mat('#101C66', { roughness: 0.62, side: THREE.DoubleSide, emissive: COR('#0A1250'), emissiveIntensity: 0.45 });
  const poca = malha(geoPoca(THREE), MJ, P), pBase = poca.geometry.attributes.position.array.slice(); poca.frustumCulled = false; poca.userData.encaixe = true; const jato = malha(new THREE.BufferGeometry(), MJ, P); jato.userData.encaixe = true; jato.frustumCulled = false;
  const gotas = criarContas(kt, MJ, 320); P.add(gotas.me); const escorre = [-1.05, -0.62, -0.2, 0.12, 0.47, 0.8].map((x, i) => { const g = grupo(P, [x, YP - 0.015, FRENTE + 0.03]); const r = 0.05 + 0.02 * hash(i), c = malha(new THREE.CapsuleGeometry(r, 1, 8, 18), MJ, g, [0, -0.5 - r, 0]); g.userData = { encaixe: true, c }; c.userData.encaixe = true; c.scale.z = 0.7; return g; });
  const anel = malha(new THREE.TorusGeometry(1, 0.07, 14, 64), basico('#FFFFFF'), scene); anel.userData.encaixe = true;
  const co = criarCorte(kt), SX = -0.45; co.g.position.set(SX, YP + 0.035, 0); P.add(co.g); const ar = criarContas(kt, mat('#E9FDFF', { roughness: 0.3, emissive: COR('#7FEFFF'), emissiveIntensity: 0.55 }), 200); scene.add(ar.me);
  const texFita = tela(512, 64, (c, w, h) => { c.fillStyle = '#FFE9C9'; c.fillRect(0, 0, w, h); c.fillStyle = '#E9A07A'; for (let i = 0; i < 8; i++) c.fillRect(i * 64, 0, 6, i % 4 ? 16 : 28); }); texFita.wrapS = THREE.RepeatWrapping; texFita.repeat.set(4 * 4.55 / 8.8, 1);
  const fita = malha(new THREE.BoxGeometry(4.55, 0.03, 0.6), [0, 1, 2, 3, 4, 5].map((i) => mat(i === 2 ? '#FFFFFF' : '#E9C79A', i === 2 ? { map: texFita, roughness: 0.9 } : {})), P, [-2.125, YP + 0.018, 0.05]), linS = malha(new THREE.BoxGeometry(1, 0.008, 0.075), MT.tinta, P); linS.userData.encaixe = true;
  const setasS = [0, 1, 2].map(() => setaDe(co.g, 0.42)), nivelL = malha(new THREE.BoxGeometry(0.26, 0.022, 0.02), basico('#FFFFFF'), co.g, [0, 0, 0.17]); nivelL.userData.encaixe = true;
  const banco = malha(bloco(THREE, 0.95, 0.5, 0.8, 0.06), mat('#FF8A5C', { roughness: 0.6 }), P, [0, YP + 0.25, 0]), tp = criarTampa(kt); P.add(tp.g); const cor = criarCoracao(kt); P.add(cor);

  // ---------- Z: a ponta ampliada, a mesa de papel e o desodorante ----------
  const Z = grupo(scene), pt = criarPonta(kt); Z.add(pt.g); const de = criarDesodorante(kt); Z.add(de.g);
  const texPag = tela(512, 512, (c, w, h) => { c.fillStyle = '#CFCBF4'; c.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { c.strokeStyle = i % 2 ? 'rgba(120,110,190,0.28)' : 'rgba(255,255,255,0.5)'; c.lineWidth = 2; const x = (i * 193) % w, y = (i * 71 + i * i) % h, a = i * 1.7; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 16 * Math.cos(a), y + 16 * Math.sin(a)); c.stroke(); } c.fillStyle = '#8F9AE6'; c.fillRect(0, 0, 14, h); }); texPag.wrapS = texPag.wrapT = THREE.RepeatWrapping; texPag.repeat.set(6, 1.6);
  const yMesa = YB - RB, L_M = 18; malha(new THREE.BoxGeometry(L_M, yMesa - 0.01, 4.4), mat('#5A46C0', { roughness: 0.9 }), Z, [0, (yMesa - 0.01) / 2, -0.7]); malha(new THREE.PlaneGeometry(L_M, 4.4), mat('#FFFFFF', { map: texPag, roughness: 0.95 }), Z, [0, yMesa, -0.7]).rotation.x = -PI / 2; malha(new THREE.BoxGeometry(L_M, 0.16, 0.03), mat('#A79EE8', { roughness: 0.9 }), Z, [0, yMesa - 0.09, 1.52]);
  const risco = malha(new THREE.BoxGeometry(1, 0.03, 0.62), MT.tinta, Z); risco.userData.encaixe = true; const setasZ = [0, 1, 2].map(() => setaDe(pt.g, 0.95)), aro = malha(new THREE.TorusGeometry(0.83, 0.035, 14, 80), basico('#3DFF9A'), pt.g, [0, -0.45, 0]); aro.rotation.x = PI / 2; aro.userData.encaixe = true;

  // ---------- G: o cartaz do corpo, com a tampa parada na passagem do ar ----------
  const ga = criarGarganta(kt, bloco); scene.add(ga.g); const tc = criarTampa(kt, { cortada: true }); ga.g.add(tc.g); const ESC_T = 0.97;

  // ---------- carimbos ----------
  const REP = criarCarimbo(kt, 'REPROVADO', '#E0213A', "'Outfit', sans-serif"), APR = criarCarimbo(kt, 'APROVADO', '#12A15C', "'Outfit', sans-serif"); scene.add(REP.me, APR.me);
  const r0 = V(0, 0, 0), noQuadro = (nx, ny, D) => { r0.set(nx * 2 - 1, 1 - ny * 2, 0.5).unproject(camera).sub(camera.position).normalize(); const f = V(0, 0, -1).applyQuaternion(camera.quaternion); return r0.clone().multiplyScalar(D / r0.dot(f)).add(camera.position); };
  const carimba = (c, t, a, b, { nx = 0.47, ny = 0.2, larg = 0.74, giro = -0.13 } = {}) => { c.me.visible = t >= a && t < b; if (!c.me.visible) return; const e = entre(t, a, a + 0.13), sai = 1 - ease(t, b - 0.14, b), D = 1.0, w = noQuadro(0, 0.5, D).distanceTo(noQuadro(1, 0.5, D)) * larg; c.m.opacity = Math.min(1, 0.35 + e) * sai; c.me.position.copy(noQuadro(nx, ny, D)); c.me.quaternion.copy(camera.quaternion); c.me.rotateZ(giro); const treme = t > a + 0.13 ? 1 + 0.05 * Math.exp(-14 * (t - a - 0.13)) * Math.cos(60 * (t - a - 0.13)) : 1; c.me.scale.setScalar(w * lerp(2.1, 1, e * e) * treme * (0.85 + 0.15 * sai)); };

  // ---------- o mascote ----------
  const texSombra = radial([[0, 'rgba(30,8,50,0.45)'], [0.55, 'rgba(30,8,50,0.25)'], [1, 'rgba(30,8,50,0)']]), sM = malha(new THREE.PlaneGeometry(1.2, 0.9), basico('#FFFFFF', { map: texSombra, transparent: true, depthWrite: false }), scene, [0, 0.012, 0]); sM.rotation.x = -PI / 2;
  const EM = 0.8, m = criarMascote(THREE, kt, { chave: false }); m.g.scale.setScalar(EM); scene.add(m.g);
  // onde fica a mão em cada braço (o ponto mais baixo das malhas do osso, nos eixos da junta)
  const mao = {}; m.g.updateMatrixWorld(true); for (const [n, o, j] of [['E', 'BracoR', m.bracoE], ['D', 'BracoL', m.bracoD]]) { const inv = j.matrixWorld.clone().invert(), v = V(0, 0, 0), pts = []; m.ossos[o].traverse((me) => { if (!me.isMesh) return; const p = me.geometry.attributes.position; for (let i = 0; i < p.count; i += 3) pts.push(v.fromBufferAttribute(p, i).applyMatrix4(me.matrixWorld).applyMatrix4(inv).clone()); }); const y = Math.min(...pts.map((p) => p.y)), c = pts.filter((p) => p.y < y + 0.12); mao[n] = V(c.reduce((a, p) => a + p.x, 0) / c.length, y + 0.06, c.reduce((a, p) => a + p.z, 0) / c.length); }
  const maoEm = (n) => { m.g.updateMatrixWorld(true); return (n === 'E' ? m.bracoE : m.bracoD).localToWorld(mao[n].clone()); };
  // o bolso da camisa com a caneta, e os respingos na roupa
  const bolso = grupo(m.peito); { const bx = 0.15, by = -0.02; malha(m.caixaRedonda(0.21, 0.2, 0.03, 0.012, 6), mat('#4F93FF', { roughness: 0.8 }), bolso, [bx, by - 0.05, 0.02]); malha(new THREE.BoxGeometry(0.21, 0.022, 0.034), mat('#DCE8FF', { roughness: 0.8 }), bolso, [bx, by + 0.04, 0.021]); const pn = grupo(bolso, [bx + 0.02, by + 0.05, 0.012]), az = mat('#1636D8', { roughness: 0.35 }), cl = mat('#F2F7FF', { roughness: 0.3 }); malha(new THREE.CylinderGeometry(0.026, 0.026, 0.17, 6), cl, pn, [0, 0.06, 0]).rotation.y = PI / 6; malha(new THREE.BoxGeometry(0.012, 0.15, 0.004), az, pn, [0, 0.065, 0.024]); malha(new THREE.CylinderGeometry(0.02, 0.028, 0.03, 24), az, pn, [0, 0.16, 0]); bolso.userData.encaixe = true; }
  const manchas = [[-0.12, 0.02, 0.075, 0.45], [0.1, -0.14, 0.06, 0.7], [0.02, -0.3, 0.09, 1.0], [-0.17, -0.22, 0.05, 1.25], [0.17, 0.05, 0.045, 1.4]].map(([x, y, r, em]) => { const e = malha(new THREE.SphereGeometry(1, 24, 16), MT.tinta, m.peito, [x, y, 0.004]); e.userData = { r, em, encaixe: true }; return e; });
  const abertura = (t) => { for (const [a, b] of PALAVRAS) { if (t < a) return 0; if (t <= b) { const u = (t - a) / Math.max(0.06, b - a); return Math.sin(PI * Math.min(1, u)) * (0.65 + 0.35 * Math.abs(Math.sin(t * 21))); } } return 0; };
  const piscada = (t) => { const f = (t + 0.9) % 3.1, g = (t + 2.3) % 7.3; return Math.max(f < 0.13 ? Math.sin(PI * f / 0.13) : 0, g > 0.2 && g < 0.33 ? Math.sin(PI * (g - 0.2) / 0.13) : 0); };
  for (const g of [m.g, ca.g, co.g, pt.g, de.g, tp.g, ga.g]) g.userData.corpo = true;

  // ---------- a tinta que jorra (A1) ----------
  const TIP = V(-0.12, YP + 0.62, 0.12), TILT = 0.16, tcorte = T('A1:nao') - 0.12, yPoca = YP + 0.05;
  const respingos = Array.from({ length: 74 }, (_, i) => { const a = hash(i * 3.1) * 2 * PI, d = 0.35 + 1.25 * Math.pow(hash(i * 5.7), 0.7), x = TIP.x + d * Math.cos(a) * 1.05, z = clamp(TIP.z + d * Math.sin(a), -1.7, FRENTE - 0.1), nasce = -0.5 + 0.058 * i, voo = 0.3 + 0.16 * hash(i * 7.3); return { x, z, nasce, voo, r: 0.028 + 0.045 * hash(i * 9.1), pe: x > 0.32 && x < 1.0 && z > -0.5 && z < 0.5 }; });
  const perfilJato = (y0, y1, t) => { const pts = [], n = 26; for (let i = 0; i <= n; i++) { const u = i / n, y = lerp(y1, y0, u), topo = 0.056 + 0.055 * ease(u, 0, 0.25), pe = 0.09 * Math.pow(clamp((u - 0.78) / 0.22), 2); pts.push(new THREE.Vector2(Math.max(0.004, topo + pe + 0.018 * Math.sin(y * 21 + t * 22) + 0.008 * Math.sin(y * 37 + t * 30)), y)); } return pts; };

  // ---------- quanto a bolinha rolou (Z) ----------
  const VEL = 2.3, t0C = T('C1') + 0.12, rolou = (t) => { const s = Math.max(0, t - t0C), r = 0.25; return VEL * (s < r ? s * s / (2 * r) : s - r / 2); };
  // ---------- o caminho do ar no corte (S): entra pelo furo, sobe por dentro e desce em cima da tinta ----------
  const FYW = YP + 0.035 + S.FY, cam = new THREE.CatmullRomCurve3([V(SX + 1.35, FYW + 0.5, 0.14), V(SX + 0.85, FYW + 0.12, 0.12), V(SX + S.R, FYW, 0.03), V(SX + 0.27, FYW + 0.12, 0.04), V(SX + 0.265, YP + 2.45, 0.04), V(SX + 0.13, YP + 2.66, 0.06), V(SX, YP + 2.45, 0.1)]), uFuro = 0.42;
  const tTampa = T('D2:tampar') + 0.12, tTrava = T('D2:trava') + 0.02, nivel = (t) => { const a = T('D1.4') - 0.1, s = Math.min(t, tTrava) - a; return 2.25 - 0.1 * Math.max(0, s); };
  const tranco = (t, a) => { const s = t - a; return s < 0 || s > 0.4 ? 0 : Math.exp(-9 * s) * Math.sin(48 * s); };
  // ---------- o ar na garganta (G) ----------
  const GY = 0, tEntala = T('E2:tampa') + 0.06, yTampaG = (t) => { const a = T('E2:engolir') - 0.12; return lerp(1.95, G.YE + 0.02, Math.pow(entre(t, a + 0.08, tEntala), 1.7)); };

  return {
    desenhar(t) {
      F.zera(); gotas.zera(); ar.zera(); const REG = (n, p, r) => registrar(n, p, r, true);
      const A = t < T('B1') - 0.001, bol = est(t, 'A1.4', 'B1'), noZ = est(t, 'B1', 'D1'), D1a = est(t, 'D1', 'D1.4'), noS = est(t, 'D1.4', 'E1'), E1 = est(t, 'E1', 'E2'), noG = est(t, 'E2', 'Q1'), q1 = est(t, 'Q1');
      P.visible = !noZ && !noG; Z.visible = noZ; ga.g.visible = noG; ca.g.visible = (A && !bol) || D1a || q1; co.g.visible = fita.visible = linS.visible = noS; tp.g.visible = E1; cor.visible = false; banco.visible = D1a || noS || q1; anel.visible = false; poca.visible = jato.visible = false; escorre.forEach((e) => { e.visible = false; });
      let furoP = null; const circ = (p, r, k, cor_ = '#FFFFFF', q = camera.quaternion) => { if (k < 0.02) return; anel.visible = true; anel.position.copy(p); anel.quaternion.copy(q); anel.scale.setScalar(r * k); anel.material.color.set(cor_); };

      if (A && !bol) {
        // ---------- a caneta sem bolinha jorrando; a bolinha entra e a tinta para ----------
        const treme = t < tcorte ? 0.012 * Math.sin(t * 47) : 0; ca.g.position.set(TIP.x + treme, TIP.y, TIP.z); ca.g.rotation.set(0, 0, TILT);
        const vem = ease(t, T('A1:faz') - 0.14, tcorte); ca.bola.visible = t > T('A1.3') - 0.05; ca.bola.position.set(lerp(0.55, 0, vem), lerp(-0.25, 0.03, vem) + 0.12 * Math.sin(PI * vem), lerp(0.35, 0, vem)); ca.boca.visible = true;
        const yT = t < tcorte ? TIP.y + 0.03 : TIP.y - 0.02 - 4.9 * (t - tcorte) ** 2 - 0.3 * (t - tcorte); if (yT > yPoca + 0.02) { jato.visible = true; jato.geometry.dispose(); jato.geometry = new THREE.LatheGeometry(perfilJato(yPoca - 0.03, yT, t), 28); jato.position.set(TIP.x + treme, 0, TIP.z); }
        const cresce = Math.sqrt(clamp((Math.min(t, tcorte + 0.15) + 0.5) / 2.9)); poca.visible = true; poca.position.set(TIP.x, YP + 0.002, 0); { const p = poca.geometry.attributes.position, h = 0.055 + 0.01 * Math.sin(t * 9); for (let i = 0; i < p.count; i++) { const z = 0.2 + pBase[3 * i + 2] * 0.85 * cresce, B = FRENTE + 0.075; p.setXYZ(i, pBase[3 * i] * 1.3 * cresce, z > B ? -0.03 : pBase[3 * i + 1] * h * Math.sqrt(clamp((B - z) / 0.12)), Math.min(B, z)); } p.needsUpdate = true; poca.geometry.computeVertexNormals(); const nn = poca.geometry.attributes.normal; for (let i = 0; i < p.count; i++) if (p.getZ(i) > FRENTE - 0.06 || !(Math.hypot(nn.getX(i), nn.getY(i), nn.getZ(i)) > 0.5)) nn.setXYZ(i, 0, 1, 0); /* na beira os triângulos se achatam e a normal zerada faria pontos brancos */ } /* a poça para na beira da página */
        escorre.forEach((e, i) => { const a = 0.95 + 0.75 * Math.abs(e.position.x - TIP.x) + 0.15 * hash(i * 3), c = 0.62 * (1 - Math.exp(-0.9 * Math.max(0, t - a))); e.visible = c > 0.03; e.userData.c.scale.y = Math.max(0.02, c); e.userData.c.position.y = -0.5 * c - 0.02; });
        for (const r of respingos) { const s = t - r.nasce; if (r.nasce > tcorte || s < 0) continue; const u = s / r.voo; if (u < 1) gotas.poe(lerp(TIP.x, r.x, u), YP + 0.06 + 4 * (0.22 + 0.25 * r.voo) * u * (1 - u), lerp(TIP.z, r.z, u), r.r * 0.8, r.r * 1.0); else if (!r.pe) { const e = pop(Math.min(1, (s - r.voo) / 0.12)); gotas.poe(r.x, YP + 0.004, r.z, r.r * 1.9 * e, 0.014, r.r * 1.35 * e); } }
        REG('ponta', TIP, 0.16); REG('tinta', V(TIP.x, YP + 0.3, TIP.z), 0.36);
        if (t < T('A1:faz') - 0.1 && t > T('A1:ponta') - 0.1) circ(V(TIP.x, TIP.y + 0.03, TIP.z + 0.12), 0.13 + 0.012 * Math.sin(t * 14), pop(entre(t, T('A1:ponta') - 0.1, T('A1:ponta') + 0.12)));
      }
      gotas.fecha();
      bolso.visible = bol; manchas.forEach((e) => { const k = A && !bol ? pop(entre(t, e.userData.em, e.userData.em + 0.12)) : 0; e.visible = k > 0.02; e.scale.set(e.userData.r * k, e.userData.r * 1.15 * k, 0.022 * k); });

      if (noZ) {
        // ---------- a ponta ampliada ----------
        const escreve = est(t, 'C1'), sobe = 1.15 * (est(t, 'B2') ? ease(t, T('B2') + 0.06, T('B2:escrever') + 0.2) : 1) * (1 - ease(t, T('C1') - 0.04, T('C1') + 0.16)), fecha = ease(t, T('B2:fecha') - 0.06, T('B2:fecha') + 0.1), r = rolou(t);
        pt.g.position.set(0, YB + sobe, 0); const bate = 0.03 * tranco(t, T('B1:certinho')) + 0.06 * tranco(t, T('B2:fecha') + 0.06); pt.g.position.y += bate * 0.6;
        /* parada, a bolinha desce até encostar na borda do bico (0,12 fecha o vão); no papel ela é empurrada para cima */ const yBola = escreve ? 0.02 : -0.115 * fecha; pt.bola.position.set(0, yBola, 0); pt.bola.rotation.z = -r / RB - (est(t, 'B1.4', 'B2') ? 1.3 * Math.sin((t - T('B1.4')) * 3) * ease(t, T('B1.4'), T('B1.4') + 0.3) * (1 - ease(t, T('B2') - 0.25, T('B2'))) : 0);
        pt.pel.position.copy(pt.bola.position); const rP = Math.max(0, r - rolou(T('C1:gira') + 0.12)); pt.pinta(escreve ? Math.max(-PI / 2, 0.75 - rP / RB) : 9);
        // o papel anda para a esquerda e leva o risco que a bolinha deixou
        texPag.offset.x = (r / L_M) * 6; const des = Math.max(0, rP - RB * (PI / 2 + 0.75)); risco.visible = des > 0.02 || est(t, 'B2', 'C1'); if (risco.visible) { const c = escreve ? Math.min(8, des) : 8; risco.scale.x = c; risco.position.set(-c / 2, yMesa + 0.006, 0); }
        // a tinta empurra para baixo; com o bico fechado, as setas batem na bolinha e param
        const mS = est(t, 'B2.2', 'C1') ? 1 : escreve ? 1 : 0; setasZ.forEach((s, i) => { const parado = !escreve, u = parado ? 0 : (r * 0.33 + i / 3) % 1, y = parado ? 1.35 + 0.62 * i + 0.1 * (1 - fecha) + 0.05 * Math.sin(t * 7 - i) * (1 - 0.7 * ease(t, T('B2:nao'), T('B2:escorre'))) : lerp(3.2, 1.15, u), k = mS * (parado ? pop(entre(t, T('B2:tinta') - 0.12 + 0.07 * i, T('B2:tinta') + 0.1 + 0.07 * i)) : Math.min(1, 6 * u, 6 * (1 - u)) * ease(t, T('C1:pega') - 0.15, T('C1:pega') + 0.05)); s.visible = k > 0.03; s.position.set(0, y, 0.06); s.scale.setScalar(0.95 * Math.max(0.01, k)); s.userData.m.color.set('#FFFFFF').lerp(VERM, parado ? ease(t, T('B2:nao') - 0.05, T('B2:nao') + 0.12) : 0); });
        const kA = est(t, 'B2') && !escreve ? pop(entre(t, T('B2:fecha') - 0.02, T('B2:fecha') + 0.2)) : est(t, 'B1:certinho', 'B1.4') || est(t, 'B1:encaixada', 'B1.4') ? pop(entre(t, T('B1:certinho') - 0.1, T('B1:certinho') + 0.12)) : 0; aro.visible = kA > 0.03; aro.scale.setScalar(0.94 + 0.06 * kA + 0.012 * Math.sin(t * 13)); aro.material.color.set('#3DFF9A');
        if (est(t, 'B1:dura', 'B1.3')) { const k = Math.sin(PI * entre(t, T('B1:dura'), T('B1:dura') + 0.45)); F.poe(-0.24, YB + sobe + yBola + 0.32, 1.0, BR, 0.42 * k, 0.95 * k); }
        const dx = lerp(7, 2.75, ease(t, T('B1:igual') - 0.1, T('B1:igual') + 0.3)); de.g.visible = est(t, 'B1:igual') && t < T('B2') - 0.001; de.g.position.set(dx, YB + 1.15, 0); de.bola.rotation.y = 0; de.bola.parent.rotation.z = -1.3 * Math.sin((t - T('B1.4')) * 3) * ease(t, T('B1.4'), T('B1.4') + 0.3);
        const cb = V(0, YB + sobe + yBola, 0); if (est(t, 'B1:bolinha', 'B1.3')) circ(cb.clone().add(V(0, 0, 0.1)), 0.95 + 0.015 * Math.sin(t * 12), pop(entre(t, T('B1:bolinha') - 0.05, T('B1:bolinha') + 0.18)) * (1 - ease(t, T('B1:encaixada') - 0.2, T('B1:encaixada') - 0.05)), '#FFFFFF', new THREE.Quaternion()); REG('bico', V(0, YB + sobe + 0.3, 0), 1.15); REG('bolinha', cb, RB); REG('tinta', V(0, YB + sobe + 1.7, 0), 0.8); REG('papel', V(0, yMesa, 0.4), 1.0); if (risco.visible) REG('risco', V(-0.9, yMesa, 0), 0.8); if (de.g.visible) REG('desodorante', V(dx, YB + 1.5, 0), 1.2);
      }

      if (D1a || q1) { ca.g.position.set(-0.45, YP, 0.05); ca.g.rotation.set(0, 0, 0); ca.bola.visible = true; ca.bola.position.set(0, 0.03, 0); ca.boca.visible = false; furoP = V(-0.45, YP + FURO_Y, 0.05 + ca.furoZ); REG('furo', furoP, 0.13); const k = D1a ? pop(entre(t, T('D1:furinho') - 0.1, T('D1:furinho') + 0.12)) : pop(entre(t, T('Q1:furinho') - 0.1, T('Q1:furinho') + 0.12)); circ(furoP.clone().add(V(0, 0, 0.02)), 0.12 + 0.01 * Math.sin(t * 12), k * (q1 ? 1.25 : 1), '#FFFFFF', new THREE.Quaternion()); }

      if (noS) {
        // ---------- a caneta cortada: o ar entra, a tinta desce; tampou, travou ----------
        const y = nivel(t), par = Math.min(t, tTrava) - T('D1.4') + 0.6, preso = t > tTampa, vac = ease(t, T('D2:forma') - 0.05, T('D2:vacuo') + 0.15); co.nivel(y + 0.02 * tranco(t, tTrava)); nivelL.position.y = y + 0.01; co.parede.color.set('#3E7FB8').lerp(COR('#B03A5A'), 0.85 * vac);
        for (let i = 0; i < 17; i++) { const per = 2.0, id = i / 17; let u = ((t * 1.0) / per + id) % 1; let k = Math.min(1, 9 * u, 9 * (1 - u)) * ease(t, T('D1:deixa') - 0.1, T('D1:ar') + 0.02);
          if (preso) { const u0 = ((tTampa * 1.0) / per + id) % 1; if (u0 < uFuro) { u = u0; k = Math.min(1, 9 * u0) * (1 - ease(t, tTampa, tTampa + 0.12)); } else { u = Math.min(0.97, u0 + 0.2 * (1 - Math.exp(-3 * (t - tTampa)))); k = Math.min(1, 9 * (1 - u0)) * (1 - 0.8 * vac); } }
          const p = cam.getPoint(clamp(u)); if (u > 0.9) p.y = Math.max(y + YP + 0.08, p.y); ar.poe(p.x, p.y, p.z, 0.042 * k); }
        setasS.forEach((s, i) => { const u = ((par * 0.55) + i / 3) % 1, k = Math.min(1, 6 * u, 6 * (1 - u)); s.visible = true; s.position.set(0, lerp(y - 0.25, S.Y0 + 0.2, u), 0.17); s.scale.setScalar(0.42 * Math.max(0.02, t > tTrava ? Math.max(0.6, k) : k)); s.userData.m.color.set('#FFFFFF').lerp(VERM, ease(t, tTrava - 0.05, tTrava + 0.08)); });
        const corr = 1.1 * par, parou = 1.1 * Math.max(0, t - tTrava); texFita.offset.x = ((1.1 * (t - T('D1.4') + 0.6)) / 8.8) * 4; const x1 = SX - parou, x0 = Math.max(-4.3, SX - 3.4 - corr - parou); linS.scale.x = Math.max(0.01, x1 - x0); linS.position.set((x0 + x1) / 2, YP + 0.037, 0.0);
        furoP = V(SX + S.R, FYW, 0); REG('furo', furoP, 0.16); REG('ar', V(SX + 0.3, FYW + 0.35, 0), 0.4); REG('tinta', V(SX, YP + 1.6, 0), 0.6); if (!preso) circ(furoP.clone().add(V(0, 0, 0.12)), 0.17 + 0.012 * Math.sin(t * 12), 1, t > T('D1:pressao') - 0.05 ? '#3DFF9A' : '#FFFFFF');
        if (vac > 0.02) F.poe(SX, YP + 2.72, 0.1, VERM, 0.3, 0.5 * vac);
      }

      if (E1) {
        // ---------- a tampa e o furo do topo ----------
        const e = pop(entre(t, T('E1') - 0.02, T('E1') + 0.22)); tp.g.position.set(-0.3, YP + 0.004, 0.05); tp.g.scale.setScalar(Math.max(0.01, 1.25 * e)); tp.g.rotation.y = PI - 0.5; const topo = V(-0.3, YP + 1.25 * (TA.H + 0.02), 0.05); REG('tampa', V(-0.3, YP + 0.95, 0.05), 0.85);
        const k = pop(entre(t, T('E1:furo') - 0.12, T('E1:furo') + 0.12)) * (1 - ease(t, T('E1:salvar') - 0.15, T('E1:salvar'))), qf = new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), PI / 2); circ(topo.clone().add(V(0, 0.02, 0)), 0.2 + 0.014 * Math.sin(t * 12), k, '#FFFFFF', qf);
        const kc = pop(entre(t, T('E1:salvar') - 0.1, T('E1:salvar') + 0.16)); cor.visible = kc > 0.02; cor.position.set(topo.x, topo.y + 0.12 + 0.42 * kc, topo.z); cor.scale.setScalar(0.62 * Math.max(0.01, kc) * (1 + 0.09 * Math.max(0, Math.sin((t - T('E1:salvar')) * 11)))); cor.rotation.y = 0.35 * Math.sin(t * 3);
      }

      if (noG) {
        // ---------- a tampa para no meio do caminho; o ar passa pelo furo ----------
        ga.g.position.set(0, GY, 0); const y = yTampaG(t), en = t > tEntala, passa = ease(t, T('E2:ar') - 0.12, T('E2:ar') + 0.1), aviso = ease(t, tEntala, tEntala + 0.1) * (1 - passa); tc.g.position.set(0, y + 0.02 * tranco(t, tEntala), 0); tc.g.scale.setScalar(ESC_T * Math.max(0.01, pop(entre(t, T('E2:engolir') - 0.14, T('E2:engolir') + 0.02)))); tc.g.visible = t > T('E2:engolir') - 0.13;
        const resp = passa * (0.5 + 0.5 * Math.sin((t - T('E2:ar')) * 6 - PI / 2)); ga.mPul.color.set('#FF8FA8').lerp(COR('#6FEFFF'), passa * (0.75 + 0.25 * resp)); ga.mPul.emissive.set('#17C8E6'); ga.mPul.emissiveIntensity = 0.3 * passa * (0.6 + 0.4 * resp); ga.pul.forEach((p) => p.scale.setScalar(1 + 0.05 * resp));
        // antes de entalar o ar desce livre; depois só passa quem vai pelo furo
        const topoT = G.YE + 0.02 + ESC_T * TA.H; for (let i = 0; i < 46; i++) { const per = 1.15, u = (t / per + i / 46) % 1, yy = lerp(3.5, 0.56, u), fx = hash(i * 3.3) - 0.5, aberto = yy > topoT + 0.25 ? 1 : yy > topoT - 0.02 ? lerp(TA.FR * 0.55 / 0.36, 1, CS((yy - topoT + 0.02) / 0.27)) : yy > topoT - 0.16 ? TA.FR * 0.55 / 0.36 : yy > G.YE ? 0.42 : 0.6, larg = en || t > T('E2:engolir') ? aberto : 0.8, k = Math.min(1, 10 * u, 10 * (1 - u)) * (t < T('E2:engolir') - 0.1 ? 1 : passa > 0 ? passa : 1 - ease(t, T('E2:engolir') - 0.1, T('E2:engolir') + 0.05)); ar.poe(0.72 * fx * larg, yy, 0.05 + 0.03 * (hash(i * 7) - 0.5), 0.05 * k); }
        if (aviso > 0.02) F.poe(0, G.YE + 1.5, 0.35, VERM, 0.75, 0.75 * aviso); if (passa > 0.02) F.poe(0, topoT, 0.3, VERD, 0.34, 0.7 * passa);
        REG('garganta', V(0, 1.9, 0), 1.2); REG('ar', V(0, 2.2, 0), 0.8); REG('tampa', V(0, y + 0.7, 0), 0.7);
      }
      ar.fecha();

      // ---------- carimbos ----------
      carimba(REP, t, 1.02, T('A1.2') - 0.02, { ny: 0.17 }); carimba(APR, t, T('C1:aprovado') - 0.1, T('D1') + 0.0, { ny: 0.17, giro: -0.1 });

      // ---------- o mascote ----------
      for (const p of [m.pernaE, m.pernaD, m.bracoE, m.bracoD, m.gCabeca]) p.rotation.set(0, 0, 0); let ry = 0, ex = 'feliz', ver = true; const pos = V(0, YP, 0); m.g.position.set(0, 0, 0); const vira = (r) => { ry = r; m.g.rotation.set(0, r, 0); };
      const pula = (h = 0.12) => h * Math.abs(Math.sin(t * 6.2)), festa = (k, bal = 0) => { m.bracoE.rotation.z = -(2.55 + bal * Math.sin(t * 9)) * k; m.bracoD.rotation.z = (2.55 + bal * Math.sin(t * 9 + 1)) * k; };
      if (A && !bol) { // segura a caneta pela mão esquerda da tela; a caneta fica onde está e o corpo se ajeita
        vira(-0.35); const susto = t < tcorte; m.bracoE.rotation.z = -1.42; m.bracoE.rotation.x = -0.2; m.bracoD.rotation.z = susto ? 1.9 + 0.35 * Math.sin(t * 17) : 0.35; m.gCabeca.rotation.x = 0.12; m.gCabeca.rotation.z = susto ? 0.05 * Math.sin(t * 19) : 0; ex = susto ? 'chocado' : 'surpreso'; const h = maoEm('E'), yG = YP + h.y; pos.x = TIP.x - Math.tan(TILT) * (yG - TIP.y) + 0.12 - h.x; pos.z = TIP.z - 0.02 - h.z; }
      else if (bol) { vira(0); pos.set(0, YP, 0.1); const k = ease(t, T('A1.4') - 0.02, T('A1:bolso')); m.bracoE.rotation.z = -0.35; m.bracoE.rotation.x = -0.9 * k; m.bracoD.rotation.z = 0.3; m.gCabeca.rotation.x = 0.14 * k; m.gCabeca.rotation.y = 0.12 * k; ex = 'rindo'; }
      else if (noZ) { ver = est(t, 'B1.4', 'B2') || est(t, 'C1.4'); vira(0); pos.set(est(t, 'B1.4', 'B2') ? 1.3 : 0.9, 0 + (est(t, 'C1.4') ? pula(0.14) : 0), 2.3); m.gCabeca.rotation.x = -0.32; if (est(t, 'C1.4')) { festa(ease(t, T('C1.4') - 0.05, T('C1.4') + 0.15), 0.12); ex = 'rindo'; } else { m.bracoE.rotation.z = -0.5; m.bracoD.rotation.z = 0.5; ex = 'surpreso'; } }
      else if (D1a) { vira(-0.3); pos.y = YP + 0.5; m.bracoE.rotation.z = -1.5; m.bracoE.rotation.x = -0.25; m.bracoD.rotation.z = 0.35; ex = 'surpreso'; const h = maoEm('E'); pos.x = -0.45 + 0.42 - h.x; pos.z = 0.2 - h.z; }
      else if (noS) { vira(-0.25); pos.y = YP + 0.5; const k = ease(t, T('D2') - 0.05, tTampa), alvo = FYW; let mz = -1.4, md = 9; if (k > 0) for (let a = -1.0; a >= -2.2; a -= 0.03) { m.bracoE.rotation.z = a; const d = Math.abs(maoEm('E').y + pos.y - alvo); if (d < md) { md = d; mz = a; } } m.bracoE.rotation.z = lerp(-0.4, mz, k); m.bracoD.rotation.z = lerp(0.4, 0.6, k); ex = t > tTrava - 0.05 ? 'chocado' : k > 0.5 ? 'surpreso' : 'feliz'; m.bracoE.rotation.z = mz === -1.4 && k <= 0 ? -0.4 : lerp(-0.4, mz, k); const zero = m.bracoE.rotation.z; m.bracoE.rotation.z = mz; const h = maoEm('E'); m.bracoE.rotation.z = zero; pos.x = SX + S.R + 0.0 - h.x + 0.35 * (1 - k); pos.z = 0.02 - h.z; }
      else if (E1) { vira(-0.35); pos.set(0.72, YP + (t > T('E1:salvar') ? pula(0.08) : 0), 0.0); const k = ease(t, T('E1') + 0.1, T('E1:furo')); m.bracoE.rotation.z = -2.0 * k; m.bracoE.rotation.x = -0.3 * k; m.bracoD.rotation.z = 0.35; ex = t > T('E1:salvar') - 0.05 ? 'rindo' : 'surpreso'; }
      else if (noG) ver = false;
      else { // a pergunta final
        vira(-0.12); pos.set(0.62, YP + 0.5, 0.1); const ap = ease(t, T('Q1.2'), T('Q1:furinho')) * (1 - ease(t, T('Q1:sim') - 0.12, T('Q1:sim') + 0.06)), s = ease(t, T('Q1:sim') - 0.06, T('Q1:sim') + 0.1) * (1 - ease(t, T('Q1:ou'), T('Q1:descobriu') + 0.05)), a = ease(t, T('Q1:ou') + 0.05, T('Q1:descobriu') + 0.15); m.bracoE.rotation.z = -0.3 - 1.2 * ap; m.bracoE.rotation.x = -0.3 * ap; m.bracoD.rotation.z = 0.3 + 2.1 * s + 0.75 * a; m.bracoE.rotation.z -= 0.75 * a; m.bracoE.rotation.x -= 0.5 * a; m.bracoD.rotation.x = -0.5 * a; m.gCabeca.rotation.z = 0.12 * (a - s); m.gCabeca.rotation.y = -0.35 * ap; ex = a > 0.4 ? 'surpreso' : 'feliz'; }
      if (banco.visible) banco.position.set(pos.x, YP + 0.25, pos.z + 0.02);
      m.g.visible = ver; m.expressao(ex); m.falar(abertura(t)); m.piscar(piscada(t)); m.g.position.copy(pos); m.g.rotation.set(0, ry, 0); sM.visible = ver && !(A && !bol); sM.position.set(pos.x, (banco.visible ? YP + 0.5 : noZ ? 0 : YP) + 0.012, pos.z); sM.scale.setScalar(banco.visible ? 0.62 : 1); if (ver) REG('mascote', V(pos.x, pos.y + 0.9, pos.z), 0.9); if (bol) REG('bolso', V(pos.x + 0.13, pos.y + 0.85, pos.z + 0.25), 0.2);
      F.fecha();
    },
  };
}
