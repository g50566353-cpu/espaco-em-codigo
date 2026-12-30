// "Como funciona uma fechadura comum por dentro": a porta à noite, a fechadura cortada ao meio, a chave errada e a certa.
// O plano.json só tem a câmera, os sons e os nomes (eventos falsos) que a conferência cobra.
//
// Dois lugares só: a porta da casa (P) e a fechadura ampliada na praça (F). Em metros; a câmera olha do lado +z.
// Tudo é função de t (os quadros saem em qualquer ordem). A altura de cada pino sai do perfil da chave (pecas.js).
import { kit } from '../como_carro/fabrica.js';
import { bloco } from '../como_feita_tv/fabrica.js';
import { criarFaiscas } from '../como_funcionam_fogos/pecas.js';
import { XS, RP, X0, X1, TETO, HD, CORTE, SOLTO, CERTA, ERRADA, COMP, PORTA, perfil, ponta, criarChave, criarFechadura, criarPorta, criarCarimbo } from './pecas.js';
import { CURVAS } from '../../camera.js';
import { criarMascote } from '../mascote.js';
import { carregarVila } from '../vila_coral_3d/vila.js';
import { PALAVRAS } from './palavras_tempo.js';
import * as THREE_ from 'three';

const va = (n, o) => carregarVila(THREE_, n, o);
const [NUVEM, CASA, SOBRADO, ARVORE, PINHEIRO] = await Promise.all([va('076-nuvem', { comprimento: 6 }), va('034-casa-brasileira', { comprimento: 7 }), va('037-sobrado', { comprimento: 7 }), va('059-arvore-frondosa', { altura: 5.4 }), va('060-pinheiro', { altura: 5.4 })]);
await document.fonts.load("900 100px Outfit");
for (const c of [CASA, SOBRADO]) for (const m of c.mats) if (/^(glass|sky)$/.test(m.name)) { m.color.set('#FFD27A'); m.emissive.set('#FFB347'); m.emissiveIntensity = 0.75; m.transparent = false; m.opacity = 1; if (m.transmission) m.transmission = 0; }
for (const m of NUVEM.mats) { m.color.set('#5A66B8'); m.emissive.set('#2E3A86'); m.emissiveIntensity = 0.5; }
const YC = 4.75;   // a altura do eixo da fechadura ampliada

export function montar({ THREE, scene, camera, tempo, registrar }) {
  const PI = Math.PI, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), entre = (t, a, b) => clamp((t - a) / (b - a)), CS = CURVAS.suave, ease = (t, a, b) => CS(entre(t, a, b)), lerp = (a, b, e) => a + (b - a) * e;
  const pop = (x) => { x = clamp(x); const c = 1.7; return x <= 0 ? 0 : 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
  const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }, V = (x, y, z) => new THREE.Vector3(x, y, z), COR = (h) => new THREE.Color(h);
  const kt = kit(THREE), { mat, basico, malha, tela, radial, grupo } = kt, memo = {}, T = (n) => (memo[n] ??= tempo(n, 'extra')), est = (t, a, b) => t >= T(a) - 0.001 && (!b || t < T(b) - 0.001);

  // ---------- céu da noite, luz e a praça ----------
  scene.children.filter((o) => o.isPoints).forEach((o) => { o.visible = false; }); scene.children.filter((o) => o.isAmbientLight).forEach((o) => { o.intensity = 0.3; });
  scene.background = COR('#141A52'); scene.fog = new THREE.Fog(COR('#2B2E7E'), 45, 320); scene.add(new THREE.HemisphereLight(0xB9C4FF, 0x7A78C8, 1.0));
  const chave = new THREE.DirectionalLight(0xFFEBD0, 1.45); chave.position.set(-30, 40, 75); scene.add(chave); const contra = new THREE.DirectionalLight(0x7FA0FF, 0.45); contra.position.set(50, 40, -40); scene.add(contra);
  const texCeu = tela(16, 512, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#0B1040'); gr.addColorStop(0.3, '#161B5E'); gr.addColorStop(0.46, '#3A2F8C'); gr.addColorStop(0.505, '#7A4BB0'); gr.addColorStop(0.52, '#2B2E7E'); gr.addColorStop(1, '#141A52'); g.fillStyle = gr; g.fillRect(0, 0, w, h); });
  const abob = malha(new THREE.SphereGeometry(900, 48, 32), new THREE.MeshBasicMaterial({ map: texCeu, side: THREE.BackSide, fog: false, depthWrite: false }), scene); abob.renderOrder = -10;
  const texGr = tela(256, 256, (c, w, h) => { c.fillStyle = '#2F8F5B'; c.fillRect(0, 0, w, h); for (let i = 0; i < 2600; i++) { c.fillStyle = i % 2 ? 'rgba(10,50,40,0.16)' : 'rgba(150,255,190,0.10)'; c.fillRect((i * 97) % w, (i * 57 + i * i) % h, 3, 3); } }); texGr.wrapS = texGr.wrapT = THREE.RepeatWrapping; texGr.repeat.set(60, 60);
  malha(new THREE.PlaneGeometry(500, 500), mat('#C9D2FF', { map: texGr, roughness: 1 }), scene, [0, -0.1, 0]).rotation.x = -PI / 2;
  malha(new THREE.CylinderGeometry(9.5, 9.5, 0.2, 96), mat('#2C3A96', { roughness: 0.85 }), scene, [0, -0.1, 0]);
  const fundo = grupo(scene), poe = (v, x, z, s = 1, ry = 0) => { const o = v.g.clone(true); o.position.set(x, -0.1, z); o.rotation.y = ry; o.scale.multiplyScalar(s); fundo.add(o); return o; };
  poe(CASA, -9.5, -19, 1.1, 0.25); poe(SOBRADO, 9.5, -20, 1.1, -0.25); for (const [x, z, s] of [[0.2, -23, 0.95], [-2.6, -26, 1.1], [2.9, -26, 1.1], [0.9, -29, 1.2]]) poe(PINHEIRO, x, z, s, x); for (const [x, z, s, p] of [[-3.6, -16, 1, 0], [4.4, -16.5, 0.95, 0], [-15.5, -15, 1.1, 1], [15.5, -15, 1.1, 1], [-6, -30, 1.4, 1], [7.4, -31, 1.4, 1], [-20, -24, 1.4, 0], [20, -25, 1.4, 0]]) poe(p ? PINHEIRO : ARVORE, x, z, s, x);
  for (let i = 0; i < 9; i++) { const o = NUVEM.g.clone(true), lado = i % 2 ? 1 : -1; o.scale.multiplyScalar(0.8 + 0.7 * hash(i * 3)); o.position.set(lado * (6 + 5 * hash(i * 5)), 13 + i * 1.6, -26 - 9 * hash(i * 7)); fundo.add(o); }
  const Fc = criarFaiscas(kt, 700); scene.add(Fc.me); Fc.me.renderOrder = -5; Fc.me.material.depthTest = true;
  for (let i = 0; i < 520; i++) { const a = PI * (0.06 + 0.88 * hash(i * 1.7)), y = 6 + 190 * Math.pow(hash(i * 2.9), 1.15); Fc.poe(230 * Math.cos(a), y, -230 * Math.sin(a), COR(['#FFFFFF', '#BFD0FF', '#FFE3B8'][i % 3]), 0.45 + 0.75 * hash(i * 4.3), 0.55 + 0.4 * hash(i * 6.1)); } Fc.fecha();
  const F = criarFaiscas(kt, 3000); scene.add(F.me); const VERM = COR('#FF2A3C'), VERD = COR('#3DFF9A'), BR = COR('#FFF3D6'), CB = COR('#FF8A3C'), CC = COR('#6FD0FF'), OURO = COR('#FFC94A');

  // ---------- a fechadura ampliada, as duas chaves e o apoio ----------
  const palcoF = grupo(scene), fe = criarFechadura(kt); fe.g.position.y = YC; palcoF.add(fe.g);
  malha(bloco(THREE, 2.2, YC - 1.12 - 0.315, 0.5, 0.05), mat('#3A2BA0', { roughness: 0.7 }), palcoF, [0.1, (YC - 1.12 + 0.315) / 2, -0.62]); malha(bloco(THREE, 3.2, 0.3, 1.5, 0.08), mat('#5B35D5', { roughness: 0.6 }), palcoF, [0.1, 0.16, -0.62]);
  const kE = criarChave(kt, ERRADA, '#FF6B5A', { casinha: true }), kC = criarChave(kt, CERTA, '#FFCF45'); fe.cil.add(kE.g, kC.g);
  // o meio milímetro a mais num dente só (o do meio) e as duas réguas que medem a diferença
  const extraD = malha(new THREE.BoxGeometry(0.24, 1, 0.15), mat('#FF2A3C', { roughness: 0.4, emissive: COR('#FF2A3C'), emissiveIntensity: 0.55 }), fe.cil, [0, 0, 0]); extraD.userData.encaixe = true;
  const regua = [0, 1].map(() => malha(new THREE.BoxGeometry(0.5, 0.012, 0.012), basico('#FFFFFF'), fe.cil, [0.42, 0, 0.16])), DELTA = 0.075;
  const seta = (cor) => { const g = grupo(palcoF), m = basico(cor); malha(new THREE.ConeGeometry(0.13, 0.2, 28), m, g, [0, 0.2, 0]); malha(new THREE.CylinderGeometry(0.05, 0.05, 0.22, 20), m, g, [0, 0, 0]); g.userData.encaixe = true; return g; }, setas = [0, 1, 2, 3, 4].map(() => seta('#FFFFFF'));

  // ---------- a porta da rua ----------
  const po = criarPorta(kt, bloco); scene.add(po.g); const SK = 0.3, dE = criarChave(kt, ERRADA, '#FF6B5A', { casinha: true, lamina: 0.45 }), dC = criarChave(kt, CERTA, '#FFCF45', { lamina: 0.45 }), pChave = [dE, dC].map((c) => { const g = grupo(po.miolo); c.g.rotation.y = PI / 2; c.g.scale.setScalar(SK); g.add(c.g); return g; });
  const luzL = new THREE.PointLight(0xFFC98A, 0, 9, 1.6); luzL.position.set(0.55, 2.1, 0.9); scene.add(luzL);

  // ---------- carimbos ----------
  const REP = criarCarimbo(kt, 'REPROVADO', '#E0213A', "'Outfit', sans-serif"), APR = criarCarimbo(kt, 'APROVADO', '#12A15C', "'Outfit', sans-serif"); scene.add(REP.me, APR.me);
  const r0 = V(0, 0, 0), noQuadro = (nx, ny, D) => { r0.set(nx * 2 - 1, 1 - ny * 2, 0.5).unproject(camera).sub(camera.position).normalize(); const f = V(0, 0, -1).applyQuaternion(camera.quaternion); return r0.clone().multiplyScalar(D / r0.dot(f)).add(camera.position); };
  // o carimbo cai de perto da câmera, bate, e sai encolhendo; nx, ny e larg são frações do quadro
  const carimba = (c, t, a, b, { nx = 0.47, ny = 0.2, larg = 0.74, giro = -0.13 } = {}) => { c.me.visible = t >= a && t < b; if (!c.me.visible) return; const e = entre(t, a, a + 0.13), sai = 1 - ease(t, b - 0.14, b), D = 1.0, A = noQuadro(0, 0.5, D), B = noQuadro(1, 0.5, D), w = A.distanceTo(B) * larg; c.m.opacity = Math.min(1, 0.35 + e) * sai; c.me.position.copy(noQuadro(nx, ny, D)); c.me.quaternion.copy(camera.quaternion); c.me.rotateZ(giro); const treme = t > a + 0.13 ? 1 + 0.05 * Math.exp(-14 * (t - a - 0.13)) * Math.cos(60 * (t - a - 0.13)) : 1; c.me.scale.setScalar(w * lerp(2.1, 1, e * e) * treme * (0.85 + 0.15 * sai)); };

  // ---------- o mascote ----------
  const texSombra = radial([[0, 'rgba(4,6,30,0.5)'], [0.55, 'rgba(4,6,30,0.28)'], [1, 'rgba(4,6,30,0)']]), sM = malha(new THREE.PlaneGeometry(1.2, 0.9), basico('#FFFFFF', { map: texSombra, transparent: true, depthWrite: false }), scene, [0, 0.012, 0]); sM.rotation.x = -PI / 2;
  const m = criarMascote(THREE, kt, { chave: false }); m.g.scale.setScalar(0.8); scene.add(m.g);
  const abertura = (t) => { for (const [a, b] of PALAVRAS) { if (t < a) return 0; if (t <= b) { const u = (t - a) / Math.max(0.06, b - a); return Math.sin(PI * Math.min(1, u)) * (0.65 + 0.35 * Math.abs(Math.sin(t * 21))); } } return 0; };
  const piscada = (t) => { const f = (t + 0.9) % 3.1, g = (t + 2.3) % 7.3; return Math.max(f < 0.13 ? Math.sin(PI * f / 0.13) : 0, g > 0.2 && g < 0.33 ? Math.sin(PI * (g - 0.2) / 0.13) : 0); };
  for (const g of [m.g, fe.g, po.g]) g.userData.corpo = true;

  // a chave força, bate e volta em 0,27 s (dois trancos seguidos nunca se somam): 0 parada, 1 no fim do curso
  const tranco = (t, a) => { const s = t - a; if (s < 0 || s > 0.27) return 0; return s < 0.09 ? CS(s / 0.09) : (1 - CS(entre(s, 0.13, 0.27))) * (1 - 0.18 * Math.sin((s - 0.09) * 95) * Math.exp(-13 * (s - 0.09)) * (s > 0.09 ? 1 : 0)); };
  const TR = { a1: 0.62, a2: T('A1:trava') + 0.02, a3: T('A1:gira') + 0.02, a4: T('A1:jeito') + 0.05, a5: T('A1:nenhum') + 0.08, b: T('B2:gira') - 0.02, c: T('C2:travou') + 0.02, e: T('E1:travar') + 0.05, p1: T('E1:porta') + 0.02, p2: T('E1:inteira') + 0.06 };
  const soma = (t, l) => l.reduce((a, x) => a + tranco(t, x), 0);

  return {
    desenhar(t) {
      F.zera(); const REG = (n, p, r) => registrar(n, p, r, true);
      const pA = t < T('B1') - 0.001, pD = est(t, 'D2.4', 'E1'), pE = est(t, 'E1.5'), naPorta = pA || pD || pE, q1 = est(t, 'Q1');
      palcoF.visible = fundo.visible = !naPorta; po.g.visible = naPorta; luzL.intensity = naPorta ? 1.5 : 0; setas.forEach((s) => { s.visible = false; });

      if (!naPorta) {
        // ---------- a tampa sai e mostra o corte ----------
        const ab = ease(t, T('B1:ela') - 0.05, T('B1:dentro') + 0.22); fe.tampa.visible = ab < 0.985; fe.tampa.position.set(0.4 * ab, -0.3 * ab, 3.2 * ab); fe.tampa.rotation.x = 0.9 * ab; fe.tampa.scale.setScalar(Math.max(0.001, 1 - CS(entre(ab, 0.35, 1))));

        // ---------- as chaves ----------
        const entraE = ease(t, T('C2') - 0.02, T('C2:buraco') + 0.12), saiE = ease(t, T('D1') - 0.16, T('D1') + 0.2), faltaE = 4.6 * (1 - entraE) + 7 * saiE, temE = est(t, 'C2') && saiE < 0.99; kE.g.visible = temE; kE.g.position.x = -faltaE; kE.g.userData.casinha.rotation.z = 0.35 * Math.sin(t * 7) * (1 - 0.6 * ease(t, T('C2:buraco'), T('C2:dentes')));
        const eC = 0.62 * entre(t, T('D1') + 0.1, T('D1:cada')) + 0.38 * ease(t, T('D1:cada'), T('D1:pino') + 0.1), faltaC = 7 * (1 - eC), temC = t > T('D1') + 0.1; kC.g.visible = temC; kC.g.position.x = -faltaC;

        // ---------- a altura da ponta de cada pino ----------
        const livre = est(t, 'D2:gira', 'D2.4') ? ease(t, T('D2:gira') - 0.06, T('D2:livre') + 0.22) : 0, volta = est(t, 'B1:cilindro') && t < T('B1:cinco') ? ease(t, T('B1:cilindro') + 0.02, T('B1:gira') + 0.24) : 0;
        const tr = tranco(t, TR.b) + tranco(t, TR.c) + tranco(t, TR.e); fe.cil.rotation.x = -PI * 2 * volta - (PI / 2) * livre - 0.05 * tr;
        const dd = DELTA * ease(t, T('E1:dente') - 0.02, T('E1:meio') + 0.1), noE1 = est(t, 'E1');
        const vaiA = ease(t, T('B2') - 0.12, T('B2:linha') + 0.12), cL = COR('#FFFFFF'), errado = ease(t, T('B2:atravessar'), T('B2:atravessar') + 0.2) * (1 - ease(t, T('C1') - 0.05, T('C1') + 0.12)) + (est(t, 'C1:atravessam', 'D1') ? ease(t, T('C1:atravessam') - 0.05, T('C1:atravessam') + 0.15) * (1 - 0.0) : 0) * (1 - ease(t, T('D1') - 0.1, T('D1'))) + (noE1 ? ease(t, T('E1:meio'), T('E1:milimetro')) : 0), certo = est(t, 'D2') && !noE1 ? ease(t, T('D2:uma'), T('D2:reta') + 0.1) : noE1 ? 1 - ease(t, T('E1:dente'), T('E1:meio')) : 0;
        cL.lerp(VERM, clamp(errado) * 0.85).lerp(VERD, clamp(certo) * 0.95); fe.mLinha.color.copy(cL); fe.linha.visible = vaiA > 0.01; const c0 = X0 - 0.1, cw = (X1 - X0 + 0.2) * vaiA; fe.linha.scale.set(Math.max(0.001, cw), 1 + 0.6 * certo, 1); fe.linha.position.x = c0 + cw / 2;
        fe.pinos.forEach((p, i) => {
          const chega = T('B1:cinco') - 0.05 + 0.15 * i, u = entre(t, chega, chega + 0.2), q = u >= 1 ? 1 : u * u, quica = t > chega + 0.2 ? 0.1 * Math.exp(-11 * (t - chega - 0.2)) * Math.abs(Math.sin(20 * (t - chega - 0.2))) : 0; let y = SOLTO;
          // sem chave, a mola empurra: os pinos já nascem atravessados. Em "descem" eles sobem um pouco e batem de volta embaixo
          if (t < T('C2')) { const d = T('C1:descem') + 0.06 * i; y = SOLTO + 0.16 * ease(t, T('C1:cima') - 0.1, d - 0.05) * (1 - Math.pow(entre(t, d, d + 0.12), 2)); }
          else y = Math.max(SOLTO, temE ? ponta(ERRADA, i, faltaE) : SOLTO, temC ? ponta(CERTA, i, faltaC) : SOLTO);
          if (noE1 && i === 2) y += dd;
          const topo = y + COMP[i], alto = 2.6 * (1 - q) + quica; p.b.position.y = y + alto; p.c.position.y = topo + 0.007 + alto; p.b.visible = p.c.visible = t > chega; p.b.scale.setScalar(Math.max(0.01, Math.min(1, u * 3))); p.c.scale.copy(p.b.scale);
          const mo = pop(entre(t, T('B1:molas') - 0.08 + 0.05 * i, T('B1:molas') + 0.22 + 0.05 * i)), baseM = topo + HD + 0.007; p.mola.visible = mo > 0.02; p.mola.position.y = lerp(TETO, baseM, Math.min(1, mo)); p.mola.scale.set(1, Math.max(0.01, TETO - p.mola.position.y), 1);
          // o pino que atravessa a linha fica vermelho; o certo ganha um brilho verde na emenda
          const fora = Math.abs(topo - RP) > 0.02 && t > T('B2:pino') && (i === 2 || t >= T('C1')) ? 1 : 0, mede = clamp(errado) * fora, dem = est(t, 'C2', 'D1') ? (topo > RP ? ease(t, T('C2:demais') - 0.12, T('C2:demais') + 0.1) : ease(t, T('C2:menos') - 0.12, T('C2:menos') + 0.1)) : 1, kv = mede * (est(t, 'C2', 'D1') ? dem : 1);
          p.mb.color.copy(CB).lerp(VERM, topo > RP ? kv : 0); p.mc.color.copy(CC).lerp(VERM, topo < RP ? kv : 0); p.mb.emissiveIntensity = topo > RP ? 0.35 * kv : 0; p.mc.emissiveIntensity = topo < RP ? 0.35 * kv : 0; if (kv > 0.02) F.poe(p.x, YC + CORTE, 0.26, VERM, 0.34, 0.75 * kv);
          const ok = est(t, 'D2') && !noE1 ? pop(entre(t, T('D2:cinco') - 0.1 + 0.13 * i, T('D2:cinco') + 0.12 + 0.13 * i)) : 0; if (ok > 0) F.poe(p.x, YC + CORTE, 0.26, VERD, 0.36 * ok, 0.9 * (1 - 0.5 * livre));
          if (est(t, 'B1:molas', 'B2')) F.poe(p.x, YC + 1.7, 0.2, BR, 0.4, 0.22 * mo);
        });
        // os dentes acendem quando a fala fala deles
        const dentes = est(t, 'C2:dentes', 'C2.3') ? [ERRADA, faltaE, VERM, T('C2:dentes')] : est(t, 'D1:dentinho', 'D1:altura') ? [CERTA, faltaC, OURO, T('D1:dentinho')] : null; if (dentes) XS.forEach((x, i) => { const k = pop(entre(t, dentes[3] - 0.08 + 0.07 * i, dentes[3] + 0.14 + 0.07 * i)); if (x - dentes[1] > -3.4) F.poe(x - dentes[1], YC + dentes[0][i] - 0.04, 0.24, dentes[2], 0.3 * k, 0.85); });
        // setas: um subiu demais, outro de menos
        const poeSeta = (s, x, y, baixo, a, b) => { const k = pop(entre(t, a, a + 0.16)) * (1 - ease(t, b - 0.12, b)); s.visible = k > 0.03; if (s.visible) { s.position.set(x, YC + y + 0.05 * Math.sin(t * 9) * (baixo ? -1 : 1), 0.42); s.rotation.z = baixo ? PI : 0; s.scale.setScalar(1.25 * k); } };
        if (est(t, 'C2', 'D1')) { poeSeta(setas[0], XS[0] + 0.3, 1.0, false, T('C2:demais') - 0.1, T('C2:travou')); poeSeta(setas[1], XS[3] + 0.3, 1.0, false, T('C2:demais') - 0.02, T('C2:travou')); poeSeta(setas[2], XS[2] + 0.3, 0.55, true, T('C2:menos') - 0.1, T('C2:travou')); poeSeta(setas[3], XS[4] + 0.3, 0.55, true, T('C2:menos') - 0.02, T('C2:travou')); }
        if (est(t, 'C1', 'C2')) XS.forEach((x, i) => poeSeta(setas[i], x + 0.3, 1.05, true, T('C1:descem') - 0.1 + 0.06 * i, T('C1:atravessam') + 0.1));
        // meio milímetro
        extraD.visible = noE1 && dd > 0.002; extraD.scale.y = Math.max(0.002, dd); extraD.position.y = CERTA[2] + dd / 2; const kr = noE1 ? ease(t, T('E1:meio') - 0.05, T('E1:milimetro')) * (1 - ease(t, T('E1.4') - 0.05, T('E1.4') + 0.1)) : 0; regua.forEach((r, i) => { r.visible = kr > 0.02; r.scale.x = Math.max(0.01, kr); r.position.y = CERTA[2] + (i ? DELTA : 0) - 0.006; }); if (noE1 && dd > 0.002) F.poe(0, YC + CERTA[2] + dd, 0.25, VERM, 0.24, 0.5);

        REG('fechadura', V(0.1, YC + 0.65, 0), 1.9); REG('cilindro', V(0.1, YC, 0), 0.8); REG('pinos', V(0, YC + 0.8, 0), 1.0); REG('molas', V(0, YC + 1.65, 0), 0.5); if (vaiA > 0.3) REG('linha', V(0, YC + CORTE, 0.2), 0.9); REG('dentes', V(noE1 ? 0 : 0.2, YC + 0.1, 0.1), noE1 ? 0.35 : 0.8); if (temE || temC) REG('chave', V(temE ? Math.max(-3.2, -0.6 - faltaE) : Math.max(-3.2, -0.6 - faltaC), YC, 0), 0.8);
      } else {
        // ---------- a porta ----------
        const usaC = !pA, falta = pA ? 0.62 * (1 - ease(t, -0.16, 0.42)) : 0; pChave[0].visible = pA; pChave[1].visible = usaC && !q1; const g = usaC ? pChave[1] : pChave[0]; g.position.z = -1.95 * SK * 0 + falta + 1.95 * SK * 0; (usaC ? dC : dE).g.position.z = -1.95 * SK;
        const vira = pD ? ease(t, T('D2.4') - 0.1, T('D2:puxa') + 0.12) : 0, ab = pD ? ease(t, T('D2:aprovado') - 0.06, T('D2:aprovado') + 0.75) : 0; const tr = pA ? soma(t, [TR.a1, TR.a2, TR.a3, TR.a4, TR.a5]) : pE ? soma(t, [TR.e, TR.p1, TR.p2]) : 0;
        po.miolo.rotation.z = -0.24 * tr - (PI / 2) * vira; po.trinco.position.x = po.X_TRINCO - 0.24 * (pD ? ease(t, T('D2:puxa') + 0.02, T('D2:trinco') + 0.12) : 0) - 0.012 * tr; po.folha.rotation.y = 1.15 * ab + (pE && !q1 ? 0.006 * Math.sin(t * 70) * clamp(tr) : 0); if (dE.g.userData.casinha) dE.g.userData.casinha.rotation.z = 0.5 * Math.sin(t * 8) * (0.35 + 0.65 * Math.exp(-1.2 * t)) + 0.35 * tr;
        const L = V(PORTA.XF, PORTA.YF, 0.3); REG('fechadura', L, 0.36); if (!q1) REG('chave', V(PORTA.XF, PORTA.YF, PORTA.ZF + 0.28 + falta), 0.3); REG('trinco', V(-0.02, PORTA.YF, 0.1), 0.24); REG('porta', V(-PORTA.L / 2, q1 ? 1.3 : PORTA.YF, 0), q1 ? 1.25 : 0.6);
        if (pA && tr > 0.6) for (let i = 0; i < 10; i++) { const a = i * 0.63 + 0.3, s = 0.26 + 0.12 * hash(i * 3); F.poe(PORTA.XF + s * Math.cos(a), PORTA.YF + s * Math.sin(a), 0.3, VERM, 0.05, 0.8 * (tr - 0.6) / 0.4); }
        if (pD) { const k = ease(t, T('D2:trinco') - 0.05, T('D2:trinco') + 0.1) * (1 - ab); F.poe(0.0, PORTA.YF, 0.2, VERD, 0.32, 0.7 * k); }
      }

      // ---------- carimbos ----------
      const a1 = 1.02, r2 = T('C2:reprovado') - 0.1, a2 = T('D2:aprovado') - 0.12; carimba(REP, t, t < 10 ? a1 : r2, t < 10 ? 2.75 : T('D1') + 0.12, t < 10 ? { ny: 0.19 } : { ny: 0.17 }); carimba(APR, t, a2, T('E1') + 0.0, { ny: 0.19, giro: -0.1 });

      // ---------- o mascote ----------
      for (const p of [m.pernaE, m.pernaD, m.bracoE, m.bracoD, m.gCabeca]) p.rotation.set(0, 0, 0); let x = 0, y = 0, z = 1.0, ry = 0, ex = 'feliz';
      const aponta = (lado, k = 1) => { const b = lado > 0 ? m.bracoD : m.bracoE; b.rotation.z = lado * 1.5 * k; b.rotation.x = -0.35 * k; }, festa = (k, bal = 0) => { m.bracoE.rotation.z = -(2.55 + bal * Math.sin(t * 9)) * k; m.bracoD.rotation.z = (2.55 + bal * Math.sin(t * 9 + 1)) * k; }, pula = (h = 0.12) => h * Math.abs(Math.sin(t * 6.2));
      if (pA) { const tr = soma(t, [TR.a1, TR.a2, TR.a3, TR.a4, TR.a5]); x = 0.56; y = 0.12; z = 0.74; ry = -0.72; m.bracoE.rotation.x = -1.5; m.bracoE.rotation.z = -0.62 - 0.1 * tr; ex = t < 0.62 ? 'feliz' : t < T('A1:mas') ? 'chocado' : 'bravo'; m.gCabeca.rotation.z = 0.1 * tr * Math.sin(t * 40) * 0.4; }
      else if (pD) { x = 0.58; y = 0.12 + (t > T('D2:aprovado') ? pula(0.12) : 0); z = 0.72; ry = -0.62; ex = t > T('D2:aprovado') ? 'rindo' : 'surpreso'; const p = ease(t, T('D2:aprovado') - 0.06, T('D2:aprovado') + 0.24); festa(p, 0.15); m.bracoE.rotation.z = lerp(-0.62, m.bracoE.rotation.z / Math.max(0.001, p), p); m.bracoE.rotation.x = -1.5 * (1 - p); }
      else if (pE && !q1) { const tr = soma(t, [TR.e, TR.p1, TR.p2]); x = 0.56; y = 0.12; z = 0.74 + 0.04 * tr; ry = -0.72; m.bracoE.rotation.x = -1.5; m.bracoE.rotation.z = -0.62; m.bracoD.rotation.z = 0.5; ex = 'bravo'; }
      else if (q1) { x = 0.35; y = 0.12; z = 0.75; ry = 0; ex = 'triste'; const sn = est(t, 'Q1.4'), sc = est(t, 'Q1.3', 'Q1.4'); if (sn) { const a = ease(t, T('Q1:sim') - 0.06, T('Q1:sim') + 0.1) * (1 - 0.75 * ease(t, T('Q1:nunca') - 0.08, T('Q1:nunca') + 0.08)), b = ease(t, T('Q1:nunca') - 0.08, T('Q1:nunca') + 0.08); const k = ease(t, T('Q1:sim'), T('Q1:sim') + 0.16); m.bracoE.rotation.z = lerp(-0.95, -1.75 * a - 0.2, k); m.bracoD.rotation.z = lerp(0.95, 1.75 * b + 0.2, k); m.bracoE.rotation.x = m.bracoD.rotation.x = -0.6 * (1 - k); m.gCabeca.rotation.z = 0.14 * (a - b); ex = 'surpreso'; } else if (sc) { const k = ease(t, T('Q1.3') - 0.05, T('Q1.3') + 0.12); m.bracoE.rotation.z = lerp(-0.25, -0.95, k); m.bracoD.rotation.z = lerp(0.25, 0.95, k); m.bracoE.rotation.x = m.bracoD.rotation.x = -0.6 * k; } else { m.gCabeca.rotation.x = 0.1; m.bracoE.rotation.z = -0.25; m.bracoD.rotation.z = 0.25; } }
      else { // embaixo da fechadura ampliada, olhando para cima
        x = 0.1; z = 1.3; ry = 0.0; m.gCabeca.rotation.x = -0.32; const jT = Math.max(tranco(t, TR.b), tranco(t, TR.c));
        ex = est(t, 'C2:travou', 'D1') || est(t, 'B2.2', 'C1.2') ? 'chocado' : est(t, 'D2') && t < T('E1') ? 'rindo' : est(t, 'C2', 'C2.2') || est(t, 'E1') ? 'surpreso' : 'feliz';
        if (est(t, 'B1', 'B2')) festa(0.9 * ease(t, T('B1'), T('B1') + 0.2) * (1 - ease(t, T('B1:cinco'), T('B1:cinco') + 0.2)), 0.08); else if (est(t, 'C2:travou', 'D1')) { m.bracoE.rotation.z = -2.35; m.bracoD.rotation.z = 2.35; m.bracoE.rotation.x = m.bracoD.rotation.x = -0.35; } else if (est(t, 'D2') && t < T('E1')) { festa(ease(t, T('D2:reta'), T('D2:reta') + 0.2), 0.12); y = est(t, 'D2:gira') ? pula(0.12) : 0; } else aponta(t % 5 > 2.5 ? 1 : -1, 0.25); y += 0.03 * jT; }
      const verM = naPorta || est(t, 'B1', 'B1.3') || est(t, 'C2', 'C2.2') || est(t, 'C2:travou', 'D1.2') || est(t, 'D2.3', 'D2.4'); m.g.visible = verM; m.expressao(ex); m.falar(abertura(t)); m.piscar(est(t, 'Q1.4') ? 0 : piscada(t)); m.g.position.set(x, y, z); m.g.rotation.set(0, ry, 0); sM.visible = verM; sM.position.set(x, (naPorta ? 0.12 : 0) + 0.012, z); if (verM) REG('mascote', V(x, y + 0.9, z), 0.9);
      F.fecha();
    },
  };
}
