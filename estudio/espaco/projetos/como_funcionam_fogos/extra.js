// "Como os fogos de artifício fazem cores e desenhos": a cápsula cortada, o tubo, o pavio, o coração no céu e os quatro metais.
// O plano.json só tem a câmera, os sons e os nomes (eventos falsos) que a conferência cobra.
//
// Noite na Vila Coral, em metros. A câmera olha do lado +z. Tudo é função de t (os quadros saem em qualquer ordem).
// As luzes sobem e descem devagar de propósito: nada de clarão de tela inteira nem de pisca-pisca.
// A faixa da legenda cai em coisa escura (céu, praça, mesa roxa), porque a legenda tem palavras douradas.
import { kit } from '../como_carro/fabrica.js';
import { bloco } from '../como_feita_tv/fabrica.js';
import { NB, R, RC, HT, METAIS, coracao, criarCapsula, criarTubo, criarBancada, criarFaiscas } from './pecas.js';
import { CURVAS } from '../../camera.js';
import { criarMascote } from '../mascote.js';
import { carregarVila } from '../vila_coral_3d/vila.js';
import { PALAVRAS } from './palavras_tempo.js';
import * as THREE_ from 'three';

// a caixa das pessoas do pacote sai menor do que elas são, então a escala vem da altura do modelo (6,5 unidades)
const GENTE = (a) => ({ escala: a / 6.5 }), va = (n, o) => carregarVila(THREE_, n, o);
const [MEL, GUI, ROSA, OTTO, NUVEM, CASA, SOBRADO, ARVORE, PINHEIRO] = await Promise.all([va('029-mel-crianca', GENTE(1.25)), va('030-gui-crianca', GENTE(1.25)), va('008-rosa-professora', GENTE(1.7)), va('022-otto-aposentado', GENTE(1.65)), va('076-nuvem', { comprimento: 6 }), va('034-casa-brasileira', { comprimento: 7 }), va('037-sobrado', { comprimento: 7 }), va('059-arvore-frondosa', { altura: 5.4 }), va('060-pinheiro', { altura: 5.4 })]);
// as janelas acesas e as nuvens da noite
for (const c of [CASA, SOBRADO]) for (const m of c.mats) if (/^(glass|sky)$/.test(m.name)) { m.color.set('#FFD27A'); m.emissive.set('#FFB347'); m.emissiveIntensity = 0.75; m.transparent = false; m.opacity = 1; if (m.transmission) m.transmission = 0; }
for (const m of NUVEM.mats) { m.color.set('#5A66B8'); m.emissive.set('#2E3A86'); m.emissiveIntensity = 0.5; }

export function montar({ THREE, scene, camera, tempo, registrar }) {
  const PI = Math.PI, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), entre = (t, a, b) => clamp((t - a) / (b - a)), CS = CURVAS.suave, ease = (t, a, b) => CS(entre(t, a, b)), lerp = (a, b, e) => a + (b - a) * e;
  const pop = (x) => { x = clamp(x); const c = 1.7; return x <= 0 ? 0 : 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
  const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }, V = (x, y, z) => new THREE.Vector3(x, y, z), COR = (h) => new THREE.Color(h);
  const kt = kit(THREE), { mat, basico, malha, tela, radial, grupo } = kt, memo = {}, T = (n) => (memo[n] ??= tempo(n, 'extra')), est = (t, a, b) => t >= T(a) - 0.001 && (!b || t < T(b) - 0.001);
  const poeK = (g, k) => { g.visible = k > 0.02; if (g.visible) g.scale.setScalar(k); };

  // ---------- céu da noite, luz e a praça ----------
  scene.children.filter((o) => o.isPoints).forEach((o) => { o.visible = false; }); scene.children.filter((o) => o.isAmbientLight).forEach((o) => { o.intensity = 0.22; });
  scene.background = COR('#141A52'); scene.fog = new THREE.Fog(COR('#2B2E7E'), 45, 320); scene.add(new THREE.HemisphereLight(0xA9B8FF, 0x6A70C0, 0.92));
  const chave = new THREE.DirectionalLight(0xFFE9CC, 1.12); chave.position.set(-30, 45, 70); scene.add(chave); const contra = new THREE.DirectionalLight(0x7FA0FF, 0.4); contra.position.set(50, 40, -40); scene.add(contra); const luzF = new THREE.DirectionalLight(0xFFFFFF, 0); luzF.position.set(0, 60, 25); scene.add(luzF);
  const texCeu = tela(16, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0B1040'); gr.addColorStop(0.3, '#161B5E'); gr.addColorStop(0.46, '#3A2F8C'); gr.addColorStop(0.505, '#7A4BB0'); gr.addColorStop(0.52, '#2B2E7E'); gr.addColorStop(1, '#141A52'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  const abob = malha(new THREE.SphereGeometry(900, 48, 32), new THREE.MeshBasicMaterial({ map: texCeu, side: THREE.BackSide, fog: false, depthWrite: false }), scene); abob.renderOrder = -10;
  const texGr = tela(256, 256, (c, w, h) => { c.fillStyle = '#2F8F5B'; c.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { c.fillStyle = i % 2 ? 'rgba(10,50,40,0.16)' : 'rgba(150,255,190,0.10)'; c.fillRect((i * 97) % w, (i * 57 + i * i) % h, 3, 3); } }); texGr.wrapS = texGr.wrapT = THREE.RepeatWrapping; texGr.repeat.set(60, 60);
  malha(new THREE.PlaneGeometry(500, 500), mat('#C9D2FF', { map: texGr, roughness: 1 }), scene, [0, -0.1, 0]).rotation.x = -PI / 2;
  const texPr = tela(2048, 2048, (c) => { c.fillStyle = '#2C3A96'; c.fillRect(0, 0, 2048, 2048); c.translate(1024, 1024); c.lineWidth = 8; c.strokeStyle = '#3F50B8'; for (let r = 130; r < 1000; r += 130) { c.beginPath(); c.arc(0, 0, r, 0, 7); c.stroke(); } for (let i = 0; i < 24; i++) { c.beginPath(); c.moveTo(130 * Math.cos(i * PI / 12), 130 * Math.sin(i * PI / 12)); c.lineTo(1024 * Math.cos(i * PI / 12), 1024 * Math.sin(i * PI / 12)); c.stroke(); } c.lineWidth = 34; c.strokeStyle = '#AEBBFF'; c.beginPath(); c.arc(0, 0, 995, 0, 7); c.stroke(); });
  malha(new THREE.CylinderGeometry(9.5, 9.5, 0.2, 96), [mat('#AEBBFF', { roughness: 0.9 }), mat('#FFFFFF', { map: texPr, roughness: 0.85 }), mat('#2C3A96')], scene, [0, -0.1, 0]);
  const poe = (v, x, z, s = 1, ry = 0) => { const o = v.g.clone(true); o.position.set(x, -0.1, z); o.rotation.y = ry; o.scale.multiplyScalar(s); scene.add(o); return o; };
  poe(CASA, -9.5, -19, 1.1, 0.25); poe(SOBRADO, 9.5, -20, 1.1, -0.25); for (const [x, z, s] of [[0.2, -23, 0.95], [-2.6, -26, 1.1], [2.9, -26, 1.1], [0.9, -29, 1.2]]) poe(PINHEIRO, x, z, s, x); for (const [x, z, s, p] of [[-3.6, -16, 1, 0], [4.4, -16.5, 0.95, 0], [-15.5, -15, 1.1, 1], [15.5, -15, 1.1, 1], [-6, -30, 1.4, 1], [7.4, -31, 1.4, 1], [-20, -24, 1.4, 0], [20, -25, 1.4, 0]]) poe(p ? PINHEIRO : ARVORE, x, z, s, x);
  const nuvens = Array.from({ length: 13 }, (_, i) => { const o = NUVEM.g.clone(true), lado = i % 2 ? 1 : -1; o.scale.multiplyScalar(0.7 + 0.7 * hash(i * 3)); o.position.set(lado * (5.5 + 5 * hash(i * 5)), 12.5 + i * 2.2, -13 - 9 * hash(i * 7)); scene.add(o); return o; });

  // ---------- as faíscas ----------
  const F = criarFaiscas(kt); scene.add(F.me); const Fc = criarFaiscas(kt, 700); scene.add(Fc.me); Fc.me.renderOrder = -5; Fc.me.material.depthTest = true;
  for (let i = 0; i < 520; i++) { const a = PI * (0.06 + 0.88 * hash(i * 1.7)), y = 6 + 190 * Math.pow(hash(i * 2.9), 1.15); Fc.poe(230 * Math.cos(a), y, -230 * Math.sin(a), COR(['#FFFFFF', '#BFD0FF', '#FFE3B8'][i % 3]), 0.45 + 0.75 * hash(i * 4.3), 0.55 + 0.4 * hash(i * 6.1)); } Fc.fecha();
  const BR = COR('#FFF3D6'), LAR = COR('#FF9A3C'), BRASA = COR('#FF5A14'), VERM = COR('#FF1F3D'), HS = coracao(NB), CD = METAIS.map((m) => COR(m.cor)), tmpC = COR('#000');
  const esfera = (n) => Array.from({ length: n }, (_, i) => { const y = 1 - 2 * (i + 0.5) / n, a = i * 2.39996, q = Math.sqrt(1 - y * y); return [q * Math.cos(a), y, q * Math.sin(a)]; }), BOLA = esfera(84);
  // um fogo aberto no céu: as estrelas saem juntas do meio, com rastro, e apagam devagar. Devolve quanta luz ele dá.
  let luz = 0; const corLuz = COR('#000000'), soma = (cor, L) => { luz += L; corLuz.r += cor.r * L; corLuz.g += cor.g * L; corLuz.b += cor.b * L; };
  const fogo = (t, t0, { c, r, cor, coracao: ehC = true, k = 3, vida = 2.2, tam = 0.24, passo = 0.045, rastro = 11, queda = 0.22, brilho = 1 }) => {
    const s = t - t0; if (s <= 0 || s >= vida) return 0; const ab = (q) => 1 - Math.exp(-k * q), al = (1 - CS(entre(s, vida * 0.5, vida))) * entre(s, 0, 0.08) * brilho, D = ehC ? HS : BOLA;
    for (let i = 0; i < D.length; i++) for (let j = 0; j < rastro; j++) { const q = s - j * passo; if (q <= 0) break; const w = 1 - j / rastro, e = ab(q) * r; F.poe(c.x + D[i][0] * e, c.y + D[i][1] * e - queda * q * q, c.z + (D[i][2] || 0) * e, cor, tam * (0.35 + 0.65 * w) * (j ? 0.8 : 1), al * (j ? 0.55 * w * w : 1)); }
    const cl = entre(s, 0, 0.1) * (1 - CS(entre(s, 0.1, 0.75))); F.poe(c.x, c.y, c.z, tmpC.copy(cor).lerp(BR, 0.5), r * 0.8, 0.5 * cl * brilho); soma(cor, al * (1 - 0.5 * entre(s, 0, vida)) * CS(entre(s, 0, 0.45))); return al;
  };
  // uma chama: bolinhas de luz que sobem e afinam
  const chama = (t, x, y, z, cor, h, k, semente = 0, larg = 0.2) => { if (k < 0.02) return; for (let i = 0; i < 74; i++) { const u = (t * 1.25 + hash(i + semente) + i / 74) % 1, a = i * 2.4 + semente, q = larg * (1 - u) * (0.35 + 0.65 * hash(i * 3 + semente)), on = 0.05 * u * Math.sin(t * 5 + i); F.poe(x + q * Math.cos(a) + on, y + h * u, z + q * Math.sin(a), cor, 0.27 * (1 - 0.68 * u) * (0.6 + 0.4 * Math.min(1.2, h)), k * 0.8 * Math.sin(PI * Math.min(1, u * 1.15 + 0.08))); } };

  // ---------- os objetos ----------
  const cap = criarCapsula(kt); scene.add(cap.g); const tubo = criarTubo(kt); scene.add(tubo.g); const ban = criarBancada(kt); scene.add(ban.g); ban.g.position.x = 0;
  const X0 = -0.5, Y0 = 2.72, pedestal = grupo(scene, [X0, 0, 0]); malha(bloco(THREE, 1.5, 0.2, 1.3, 0.06), mat('#5B35D5', { roughness: 0.6 }), pedestal, [0, 0.11, 0]); malha(new THREE.CylinderGeometry(0.42, 0.55, 1.2, 40), mat('#3A2BA0', { roughness: 0.6 }), pedestal, [0, 0.8, 0]); malha(new THREE.CylinderGeometry(0.62, 0.42, 0.16, 40), mat('#5B35D5', { roughness: 0.6 }), pedestal, [0, 1.46, 0]);
  const banco = grupo(scene, [1.42, 0, 0.35]); malha(bloco(THREE, 1.0, 0.72, 0.9, 0.08), mat('#4A34C0', { roughness: 0.7 }), banco, [0, 0.37, 0]);
  const cacos = Array.from({ length: 16 }, (_, i) => malha(bloco(THREE, 0.42, 0.3, 0.06, 0.02), mat(i % 3 ? '#D79A5B' : '#7B3FE0', { roughness: 0.8 }), scene));
  const texSombra = radial([[0, 'rgba(4,6,30,0.5)'], [0.55, 'rgba(4,6,30,0.28)'], [1, 'rgba(4,6,30,0)']]), sM = malha(new THREE.PlaneGeometry(1.2, 0.9), basico('#FFFFFF', { map: texSombra, transparent: true, depthWrite: false }), scene, [0, 0.012, 0]); sM.rotation.x = -PI / 2;
  const m = criarMascote(THREE, kt, { chave: false }); m.g.scale.setScalar(0.8); scene.add(m.g); const povo = [[MEL, -1.35, 0.5, 'Pular'], [GUI, 1.25, 0.6, 'Pular'], [ROSA, -2.25, 0.0, 'Acenar'], [OTTO, 2.2, 0.0, 'Acenar']]; povo.forEach(([p]) => scene.add(p.g));
  const abertura = (t) => { for (const [a, b] of PALAVRAS) { if (t < a) return 0; if (t <= b) { const u = (t - a) / Math.max(0.06, b - a); return Math.sin(PI * Math.min(1, u)) * (0.65 + 0.35 * Math.abs(Math.sin(t * 21))); } } return 0; };
  const piscada = (t) => { const f = (t + 0.9) % 3.1, g = (t + 2.3) % 7.3; return Math.max(f < 0.13 ? Math.sin(PI * f / 0.13) : 0, g > 0.2 && g < 0.33 ? Math.sin(PI * (g - 0.2) / 0.13) : 0); };
  for (const g of [m.g, cap.g, tubo.g, ban.g, pedestal, banco, ...povo.map(([p]) => p.g)]) g.userData.corpo = true;
  const ray = new THREE.Vector3(), alvoCam = () => { ray.set(0, 0.26, 0.5).unproject(camera).sub(camera.position).normalize(); const k = -camera.position.z / ray.z; return V(camera.position.x + ray.x * k, camera.position.y + ray.y * k, 0); };

  return {
    desenhar(t) {
      F.zera(); luz = 0; corLuz.setRGB(0, 0, 0); const REG = (n, p, r) => registrar(n, p, r, true); nuvens.forEach((o, i) => { o.position.x += 0; o.rotation.y = 0.02 * Math.sin(i); });
      const s1 = t < T('C1') - 0.001, s2 = est(t, 'C1', 'C2'), s3 = est(t, 'C2', 'C3.4'), s4 = est(t, 'C3.4', 'D1'), s5 = est(t, 'D1', 'Q1'), s6 = est(t, 'Q1'), bum = T('C3:bum');

      // ---------- a cápsula ----------
      let cx = X0, cy = Y0 + 0.02 * Math.sin(t * 2.2), cz = 0, ck = 1, vis = s1 || s2 || (s3 && t < bum), gira = 0.05 * Math.sin(t * 1.4), pav = 0;
      const fresta = s1 ? ease(t, T('A2') - 0.1, T('A2') + 0.45) : 0, abre = s1 ? 0.27 * fresta + 0.73 * ease(t, T('B1') - 0.12, T('B1') + 0.42) : 1, some = s1 ? CS(entre(t, T('B1') + 0.34, T('B1') + 0.62)) : 1; cap.dobra.visible = some < 0.98 && vis; cap.dobra.rotation.y = -2.5 * abre; cap.dobra.scale.setScalar(Math.max(0.001, 1 - some));
      if (s1) { cy += 1.75 * ease(t, T('B2') - 0.1, T('B2') + 0.75); if (t < T('A2')) gira = -0.35 + 0.3 * entre(t, 0, T('A2')) + 0.02 * Math.sin(t * 24) * (1 - entre(t, T('A2') - 0.35, T('A2') - 0.1)) * 0; }
      const cospe = T('C1:cospe') - 0.04;
      if (s2) { ck = 0.72; const e = ease(t, T('C1:entra') - 0.15, T('C1:tubo') + 0.15); cy = lerp(4.35, 1.5, e); if (t > cospe) cy = 1.5 + 7.5 * (t - cospe) * (t - cospe) + 2.2 * (t - cospe); else if (t > T('C1:explode')) cy += 0.018 * Math.sin(t * 55) * ease(t, T('C1:explode'), T('C1:explode') + 0.2); if (cy > 30) vis = false; }
      if (s3) { const p = alvoCam(); cx = p.x + 0.1 * Math.sin(t * 1.7); cy = p.y - 3.2 * (1 - CS(entre(t, T('C2') - 0.35, T('C2') + 0.3))) + (est(t, 'C2.3', 'C2.4') ? 0.72 : 0) + 0.06 * Math.sin(t * 3.1); ck = 1; gira = 0.1 * Math.sin(t * 1.3); pav = 0.012 + 0.988 * entre(t, T('C2:acende'), T('C2:alto') + 0.25); }
      cap.g.visible = vis; cap.g.position.set(cx, cy, cz); cap.g.scale.setScalar(ck); cap.corpo.rotation.set(0, gira, 0); cap.dobra.parent.rotation.y = 0; const yP = cap.pavio(pav);
      const onda = est(t, 'B1:bolinhas', 'B2') ? (t - T('B1:bolinhas')) * 1.6 : est(t, 'B2:aqui', 'C1') ? (t - T('B2:aqui')) * 1.6 : -9, onda2 = est(t, 'B1:arrumadas', 'B2') ? (t - T('B1:arrumadas')) * 1.15 : -9;
      cap.bolas.forEach((b, i) => { const u = onda - i / NB, u2 = onda2 - i / NB; b.material.emissiveIntensity = 0.24 + (s1 ? 0.3 * ease(t, T('B1:coracao'), T('B1:coracao') + 0.3) : 0.2) + 1.1 * Math.exp(-(u * 7) * (u * 7)) + 1.1 * Math.exp(-(u2 * 7) * (u2 * 7)); });
      cap.miolo.material.emissiveIntensity = s3 ? 1.5 * ease(t, T('C2:alto') + 0.1, bum - 0.05) : 0; cap.miolo.scale.set(1, 1, 0.45).multiplyScalar(s3 ? 1 + 0.25 * ease(t, T('C2:alto') + 0.2, bum) : 1);
      if (vis) { REG('capsula', V(cx, cy, cz), R * ck); if (fresta > 0.5 && t < T('B1') + 0.5) { const q = fresta * (1 - ease(t, T('B1'), T('B1') + 0.4)); F.poe(cx + 0.5, cy, 0.35, VERM, 1.25, 0.38 * q); } if (abre > 0.5) REG('coracao', V(cx, cy, 0.05), 0.85 * ck); }
      pedestal.visible = s1; banco.visible = s1;

      // ---------- os fogos do começo ----------
      if (s1) { fogo(t, -0.55, { c: V(0.9, 7.6, -5), r: 1.9, cor: VERM, vida: 2.9, k: 1.7, tam: 0.26 }); fogo(t, T('A1:explode') - 0.1, { c: V(-2.0, 6.6, -6), r: 1.7, cor: CD[2], coracao: false, vida: 2.0, tam: 0.2 }); if (t < T('A2')) REG('fogo', V(0.9, 7.6, -5), 1.6);
        const q = fogo(t, T('B2:abre') - 0.05, { c: V(-0.35, 8.05, -1), r: 1.75, cor: VERM, vida: 2.6, k: 3.4, tam: 0.24 }); if (est(t, 'B2.2')) REG('fogo', V(-0.35, 8.05, -1), 1.6); }

      // ---------- C1: o tubo e a carga de baixo ----------
      tubo.g.visible = s2; if (s2) {
        tubo.g.position.set(X0, 0, 0); const ex = T('C1:explode') - 0.05, fo = ease(t, ex, ex + 0.35); tubo.mG.emissiveIntensity = 0.0 + 1.3 * fo; poeK(tubo.graos, 1 - ease(t, cospe, cospe + 0.35)); REG('tubo', V(X0, 1.7, 0), 1.3); REG('carga', V(X0, 0.42, 0), 0.5);
        if (fo > 0) { const fim = 1 - ease(t, cospe + 0.7, cospe + 1.5); for (let i = 0; i < 90; i++) { const u = (t * 2.2 + hash(i)) % 1, a = i * 2.4, q = 0.62 * Math.sqrt(hash(i * 7)); F.poe(X0 + q * Math.cos(a), 0.32 + u * (t > cospe ? 3.0 : 0.38), -Math.abs(0.5 * q * Math.sin(a)) + 0.1, i % 3 ? LAR : BR, 0.26 * (1 - 0.5 * u), 0.5 * fo * fim * Math.sin(PI * Math.min(1, u + 0.12))); } soma(LAR, 0.8 * fo * fim); }
        if (t > cospe) for (let i = 0; i < 130; i++) { const t0 = cospe + 0.5 * hash(i * 1.9), s = (t - t0) * 0.8; if (s < 0 || s > 1.4) continue; const a = i * 2.4, v = 4 + 9 * hash(i * 2.7), q = 0.9 * hash(i * 5.3); F.poe(X0 + q * Math.cos(a) * (0.5 + 1.6 * s), HT + v * s - 3.4 * s * s, q * Math.sin(a) * (0.4 + s), i % 3 ? LAR : BR, 0.17 * (1 - 0.55 * s / 1.4), 0.85 * (1 - CS(s / 1.4))); }
        if (t > cospe && vis) for (let i = 0; i < 26; i++) { const u = i / 26; F.poe(cx, cy - 0.8 - 2.6 * u, 0, i % 2 ? LAR : BR, 0.34 * (1 - u), 0.7 * (1 - u)); }
      }

      // ---------- C2: a subida e o pavio ----------
      if (s3 && t < bum) {
        for (let i = 0; i < 210; i++) { const u = (t * 1.5 + hash(i)) % 1; F.poe(cx + 0.55 * (hash(i * 3.1) - 0.5) * (0.5 + 1.6 * u), cy - 1.22 - 5.2 * u, 0.4 * (hash(i * 5.7) - 0.5), i % 4 ? BRASA : LAR, 0.17 * (1 - 0.6 * u), 0.46 * Math.sin(PI * Math.min(1, u + 0.1)) * (1 - 0.55 * ease(t, T('C2:sobe'), bum))); }
        if (pav > 0 && pav < 1) { const y = cy + yP; for (let i = 0; i < 26; i++) { const u = (t * 2.4 + hash(i * 2.3)) % 1, a = i * 2.4; F.poe(cx + 0.24 * u * Math.cos(a), y + 0.24 * u * Math.sin(a), 0.32 + 0.1 * u, i % 2 ? BR : LAR, 0.07 * (1 - 0.6 * u), 0.9 * (1 - u)); } F.poe(cx, y, 0.32, LAR, 0.42, 0.75); F.poe(cx, y, 0.33, BR, 0.17, 1); }
        const q = ease(t, T('C2:alto') + 0.15, bum - 0.03); if (q > 0) F.poe(cx, cy, 0.3, LAR, 0.45 + 0.75 * q, 0.8 * q); REG('pavio', V(cx, cy + yP * (pav > 0 ? 1 : 0.6), 0.1), 0.35);
      }
      // ---------- C3: bum! o coração cresce inteiro ----------
      if (s3 && t >= bum) { const p = V(0, T_Y, 0); fogo(t, bum - 0.12, { c: p, r: 4.2, cor: VERM, vida: 5.2, k: 0.85, tam: 0.42, passo: 0.07, rastro: 15, queda: 0.03 }); REG('fogo', p, 0.9 + 3.2 * (1 - Math.exp(-0.85 * (t - bum)))); }
      cacos.forEach((c, i) => { const s = t - bum; c.visible = s3 && s > 0 && s < 0.9; if (c.visible) { const a = i * 2.4, e = 1.1 + 5.5 * (1 - Math.exp(-2.4 * s)); c.position.set(e * Math.cos(a), T_Y + e * Math.sin(a) * 0.9 - 1.4 * s * s, -1.2 - 1.6 * hash(i) - s); c.rotation.set(s * 7 * hash(i * 3), s * 6, a + s * 5); c.scale.setScalar(Math.max(0.01, 1 - CS(s / 0.9))); } });
      if (s4) { fogo(t, T('C3.4') - 0.32, { c: V(0, 12.2, -7), r: 4.1, cor: VERM, vida: 4.2, k: 1.9, tam: 0.42, rastro: 14, queda: 0.08 }); REG('fogo', V(0, 12.2, -7), 3.0); }

      // ---------- D: os quatro metais ----------
      ban.g.visible = s5; if (s5) {
        const pal = ['D2:cobre', 'D2:estroncio', 'D2:sodio', 'D2:bario'], cp = ['D2:azul', 'D2:vermelho', 'D2:amarelo', 'D2:verde'], esq = ease(t, T('D1:metal') - 0.05, T('D1:metal') + 0.5), CEU = [[-1.5, 5.5], [1.9, 5.9], [-1.3, 5.2], [1.8, 5.7]];
        ban.am.forEach((a, i) => { const e = ease(t, T(pal[i]) + 0.05, T(cp[i]) + 0.12), seg = i < 3 ? 1 - 0.45 * ease(t, T(pal[i + 1]), T(pal[i + 1]) + 0.4) : 1, d3 = i === 0 && est(t, 'D3') ? ease(t, T('D3:azul') + 0.1, T('D3:azul') + 0.55) * (1 - ease(t, T('D3:fazer') - 0.15, T('D3:fazer') + 0.15)) : 0; const c = CD[i].clone(); if (d3) c.lerp(COR('#E8F0FF'), 0.9 * d3);
          const h = lerp(0.45, est(t, 'D3') ? (i === 0 ? 1.7 : 0.6) : 1.5 * seg, e); a.mm.emissiveIntensity = 0.95 * esq * (1 - 0.75 * e); a.q.position.y = 1.4; chama(t, a.x, 1.36, 0.16, c, h, e * (est(t, 'D3') && i ? 0.5 : 1), i * 17, 0.24); if (e > 0.02 && h > 0.6) F.poe(a.x, 1.75, -0.1, c, 0.85, 0.2 * e);
          REG(a.nome, V(a.x, 1.5, 0.1), 0.42); if (t < T('D3')) fogo(t, T(cp[i]) - 0.08, { c: V(CEU[i][0], CEU[i][1], -7), r: 1.75, cor: CD[i], coracao: false, vida: 1.9, tam: 0.2 }); }); REG('metais', V(-0.39, 1.3, 0), 1.5);
        if (est(t, 'D3')) fogo(t, T('D3:fazer') - 0.1, { c: V(-0.2, 4.9, -7), r: 1.6, cor: CD[0], coracao: true, vida: 2.2, tam: 0.24 });
      }
      // ---------- Q1: as quatro cores no céu ----------
      if (s6) { [[-1.85, 11.7, 0], [1.9, 11.2, 1], [-1.8, 8.2, 2], [1.85, 7.6, 3]].forEach(([x, y, i]) => { fogo(t, T('Q1') - 0.25 + 0.27 * i, { c: V(x, y, -7), r: i % 2 ? 1.5 : 1.6, cor: CD[i], coracao: i % 2 === 0, vida: 4.4, k: 2.6, tam: 0.26, queda: 0.05 }); }); REG('cores', V(0, 9.4, -7), 2.6); }

      // ---------- o mascote e a turma ----------
      for (const p of [m.pernaE, m.pernaD, m.bracoE, m.bracoD, m.gCabeca]) p.rotation.set(0, 0, 0); let x = 1.42, y = 0.735, z = 0.35, ry = -0.4, ex = 'feliz', ver = true;
      const aponta = (lado, k = 1) => { const b = lado > 0 ? m.bracoD : m.bracoE; b.rotation.z = lado * 1.5 * k; b.rotation.x = -0.35 * k; }, festa = (k, bal = 0) => { m.bracoE.rotation.z = -(2.55 + bal * Math.sin(t * 9)) * k; m.bracoD.rotation.z = (2.55 + bal * Math.sin(t * 9 + 1)) * k; }, pula = (h = 0.12) => h * Math.abs(Math.sin(t * 6.2));
      if (s1) { if (t < T('A2')) { ex = 'surpreso'; m.gCabeca.rotation.x = -0.25; ry = -0.55; } else if (t < T('B1')) { ex = 'chocado'; aponta(-1, ease(t, T('A2'), T('A2') + 0.2)); } else if (t < T('B2')) { ex = t > T('B1:coracao') ? 'rindo' : 'surpreso'; aponta(-1, (0.85 + 0.12 * Math.sin(t * 5)) * (1 - ease(t, T('B1.2') - 0.3, T('B1.2') - 0.05) * (1 - ease(t, T('B1:coracao') - 0.25, T('B1:coracao') + 0.05)))); } else { ex = 'rindo'; m.gCabeca.rotation.x = -0.3 * ease(t, T('B2:abre') - 0.2, T('B2:abre') + 0.1); festa(ease(t, T('B2:abre'), T('B2:abre') + 0.2), 0.12); } }
      else if (s2) { x = 1.75; y = 0; z = -1.3; ry = -0.45; const p = ease(t, T('C1:carga') - 0.1, T('C1:carga') + 0.25); ex = t > cospe ? 'rindo' : p > 0.5 ? 'chocado' : 'surpreso'; if (t < cospe) { m.bracoE.rotation.z = -2.45 * p; m.bracoD.rotation.z = 2.45 * p; m.bracoE.rotation.x = m.bracoD.rotation.x = -0.3 * p; if (p < 0.5) aponta(-1, 0.8 * (1 - 2 * p)); } else { festa(1, 0.12); m.gCabeca.rotation.x = -0.35; y = pula(); } }
      else if (s3) ver = false;
      else if (s4) { x = 0; y = pula(0.16); z = 0.2; ry = PI + 0.15; m.gCabeca.rotation.x = -0.3; festa(1, 0.2); ex = 'rindo'; }
      else if (s5) { if (t < T('D3')) { x = 2.42; y = 0; z = 0.25; ry = -0.5; ex = t > T('D2') ? 'rindo' : 'surpreso'; aponta(-1, 0.8 + 0.15 * Math.sin(t * 6)); const j = ['D2:azul', 'D2:vermelho', 'D2:amarelo', 'D2:verde'].reduce((a, n) => { const u = entre(t, T(n) - 0.05, T(n) + 0.4); return a + 4 * u * (1 - u); }, 0); y = 0.14 * j; } else { x = -0.5; y = 0; z = 1.05; ry = -0.55; const ok = t > T('D3:fazer') + 0.05; ex = ok ? 'rindo' : 'triste'; if (ok) festa(ease(t, T('D3:fazer') + 0.05, T('D3:fazer') + 0.2), 0.12); else { m.bracoD.rotation.z = 2.35 + 0.18 * Math.sin(t * 9); m.bracoD.rotation.x = -0.5; m.gCabeca.rotation.z = 0.08 * Math.sin(t * 6); } } }
      else { x = 0; y = pula(0.08); z = 0.5; ry = 0; ex = 'rindo'; if (t < T('Q1.3') - 0.05) { festa(0.92, 0.12); } else { const q = ease(t, T('Q1.3') - 0.05, T('Q1.3') + 0.12), b = 0.16 * Math.sin(t * 16); m.bracoE.rotation.z = lerp(-2.4, -0.35, q); m.bracoD.rotation.z = lerp(2.4, 0.35, q); m.bracoE.rotation.x = m.bracoD.rotation.x = (-0.95 + b) * q; m.gCabeca.rotation.x = 0.12 * q; y = 0; } }
      m.g.visible = ver; m.expressao(ex); m.falar(abertura(t)); m.piscar(piscada(t)); m.g.position.set(x, y, z); m.g.rotation.set(0, ry, 0); sM.visible = ver && !s1; sM.position.set(x, 0.012, z); if (ver) REG('mascote', V(x, y + 0.9, z), 0.9);
      povo.forEach(([p, px, pz, an], i) => { p.g.visible = s4 || s6; if (!p.g.visible) return; p.g.position.set(px, 0, pz - (s6 ? 0.7 : 0)); p.g.rotation.y = s4 ? PI - 0.12 * px : -0.12 * px; p.animar(an, t * 0.9 + i * 0.37); });
      luzF.color.copy(corLuz).multiplyScalar(1 / Math.max(0.001, luz)); luzF.intensity = 0.55 * Math.min(1, luz); F.fecha();
    },
  };
}
const T_Y = 34;   // a altura, em metros, em que a cápsula abre
