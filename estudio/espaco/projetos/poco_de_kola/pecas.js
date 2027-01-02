// As peças de "E se você caísse no poço de Kola?": o poço em corte, o túnel visto de baixo, a tundra com a aurora, a base do poço,
// a régua, o corte da crosta, o paraquedas, o termômetro, o ovo, as setas, a tampa soldada e o painel do cronômetro.
// Só construção (sem tempo): quem anima é o extra.js. Medidas em metros, na escala do mascote (1,76 m de altura).
import { bloco, cartao, escreve, criarContas, criarCarimbo2, criarRelogio } from '../corpo_sem_acucar/pecas.js';
export { bloco, cartao, escreve, criarContas, criarCarimbo2 };
const PI = Math.PI, fixa = (m) => { m.userData.encaixe = true; return m; }, hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };   // "fixa" só para peça colada em outra da mesma coisa (parafuso na tampa, rótulo na placa)

// ---------- a rocha: manchas grandes e compridas, sem desenho repetido, para rolar depressa sem cintilar ----------
export const PER = 9;   // metros de altura que a textura cobre
export function texRocha(k, { claro = '#FFFFFF', medio = '#C9C6D8', escuro = '#8F8BAA', W = 512, H = 2048, n = 90 } = {}) {
  const { THREE, tela } = k, tx = tela(W, H, (c) => { c.fillStyle = medio; c.fillRect(0, 0, W, H); for (let i = 0; i < n; i++) { const x = W * hash(i * 3.1), y = H * hash(i * 7.7), rx = 30 + 90 * hash(i * 5.3), ry = rx * (1.8 + 2.2 * hash(i * 2.9)); c.fillStyle = i % 2 ? claro : escuro; c.globalAlpha = 0.16 + 0.2 * hash(i * 11); for (const dy of [-H, 0, H]) for (const dx of [-W, 0, W]) { c.beginPath(); c.ellipse(x + dx, y + dy, rx, ry, 0.25 * (hash(i) - 0.5), 0, 7); c.fill(); } }
    c.globalAlpha = 0.55; c.strokeStyle = escuro; for (let i = 0; i < 16; i++) { const x = W * hash(i * 17), y = H * hash(i * 23); c.lineWidth = 5 + 6 * hash(i); for (const dy of [-H, 0, H]) { c.beginPath(); c.moveTo(x, y + dy); c.lineTo(x + 50 * (hash(i * 3) - 0.5), y + 150 + dy); c.lineTo(x + 90 * (hash(i * 5) - 0.5), y + 330 + dy); c.stroke(); } } c.globalAlpha = 1; });
  tx.wrapS = tx.wrapT = THREE.RepeatWrapping; return tx;
}

// ---------- o poço em corte: duas paredes e o fundo escuro; a superfície com neve fica no topo das paredes ----------
export const LARG = 0.92, TOPO = 6, ALT = 14;   // meia largura do poço, altura máxima do topo e altura das paredes
export function criarPoco(k) {
  const { THREE, mat, basico, malha, tela, grupo } = k, g = grupo(), txF = texRocha(k); txF.repeat.set(1, ALT / PER); const mF = mat('#FFFFFF', { map: txF, roughness: 0.95 }), mL = mat('#FFFFFF', { map: txF, roughness: 0.95 });
  const lado = (l) => { const p = grupo(g); const b = malha(new THREE.BoxGeometry(3, ALT, 2.2), [mL, mL, mL, mL, mF, mF], p, [l * 1.5, -ALT / 2, -0.3]); const n = malha(bloco(THREE, 3.1, 0.24, 2.3, 0.08), mat('#EAF2FF', { roughness: 0.8, emissive: new THREE.Color('#3A4A80'), emissiveIntensity: 0.35 }), p, [l * 1.5, 0.1, -0.3]); fixa(n); return { p, b, n }; };
  const E = lado(-1), D = lado(1), txT = texRocha(k, { claro: '#4A4480', medio: '#2A2558', escuro: '#15113A', n: 70 }); txT.repeat.set(0.8, ALT / PER); const mT = basico('#FFFFFF', { map: txT }), tras = malha(new THREE.PlaneGeometry(3.4, ALT), mT, g, [0, -ALT / 2, -1.36]);
  // o escuro lá embaixo, na frente da parede de trás e atrás de quem cai
  const esc = malha(new THREE.PlaneGeometry(3.4, 6), new THREE.MeshBasicMaterial({ map: tela(8, 256, (c) => { const q = c.createLinearGradient(0, 0, 0, 256); q.addColorStop(0, 'rgba(8,5,28,0)'); q.addColorStop(0.55, 'rgba(8,5,28,0.85)'); q.addColorStop(1, 'rgba(8,5,28,1)'); c.fillStyle = q; c.fillRect(0, 0, 8, 256); }), transparent: true, depthWrite: false }), g, [0, -2.2, -1.3]); fixa(esc);
  // uma claridade atrás de quem cai, para a calça e o cabelo não sumirem no escuro
  const mH = new THREE.MeshBasicMaterial({ color: '#8C90FF', map: k.radial([[0, 'rgba(255,255,255,0.62)'], [0.5, 'rgba(255,255,255,0.34)'], [1, 'rgba(255,255,255,0)']], 128), transparent: true, depthWrite: false }), halo = fixa(malha(new THREE.PlaneGeometry(2.6, 3.9), mH, g, [0, 0, -1.25]));
  const ceu = malha(new THREE.PlaneGeometry(16, 9), basico('#FFFFFF', { map: texAurora(k) }), g, [0, 4, -2.4]); fixa(ceu);
  return { g, E, D, txF, txT, mF, mL, mT, tras, esc, ceu, halo };
}

// ---------- o túnel visto de baixo: quem cai vem na direção da câmera e a boca do poço some lá em cima ----------
export function criarTunel(k) {
  const { THREE, basico, malha, tela, grupo } = k, g = grupo(), R = 1.55, L = 46, tx = texRocha(k, { claro: '#8F88D0', medio: '#5A54A0', escuro: '#2C2768', n: 110 }); tx.repeat.set(3, L / PER); const ge = new THREE.CylinderGeometry(R, R, L, 72, 40, true), P = ge.attributes.position, C = new Float32Array(P.count * 3);
  for (let i = 0; i < P.count; i++) { const u = (P.getY(i) + L / 2) / L, v = Math.pow(1 - u, 2.6); C[i * 3] = C[i * 3 + 1] = C[i * 3 + 2] = 0.06 + 1.1 * v; } ge.setAttribute('color', new THREE.BufferAttribute(C, 3)); const m = basico('#FFFFFF', { map: tx, side: THREE.BackSide, vertexColors: true }), cil = malha(ge, m, g, [0, 0, 6 - L / 2]); cil.rotation.x = -PI / 2; fixa(cil);
  const halo = fixa(malha(new THREE.CircleGeometry(1, 64), basico('#FFFFFF', { map: k.radial([[0, 'rgba(190,240,255,1)'], [0.42, 'rgba(170,230,255,1)'], [0.5, 'rgba(120,190,255,0.5)'], [1, 'rgba(90,120,255,0)']], 256), transparent: true, depthWrite: false }), g, [0, 0, -30]));
  return { g, tx, m, halo };
}

// ---------- o céu de crepúsculo com aurora ----------
export function texAurora(k) {
  return k.tela(1024, 1024, (c, W, H) => { const q = c.createLinearGradient(0, 0, 0, H); q.addColorStop(0, '#141A5E'); q.addColorStop(0.5, '#3B3FA8'); q.addColorStop(0.8, '#B05CC8'); q.addColorStop(1, '#FF9E7A'); c.fillStyle = q; c.fillRect(0, 0, W, H); for (let i = 0; i < 90; i++) { c.fillStyle = `rgba(255,255,255,${0.4 + 0.5 * hash(i)})`; c.beginPath(); c.arc(W * hash(i * 3), H * 0.5 * hash(i * 7), 1.2 + 2 * hash(i * 5), 0, 7); c.fill(); }
    for (const [y0, cor, a] of [[250, '70,255,170', 0.5], [380, '60,230,255', 0.36], [170, '190,110,255', 0.3]]) for (let x = 0; x < W; x += 4) { const y = y0 + 70 * Math.sin(x / 150 + y0) + 26 * Math.sin(x / 47), h = 150 + 60 * Math.sin(x / 90 + y0), l = c.createLinearGradient(0, y - h, 0, y + 30); l.addColorStop(0, `rgba(${cor},0)`); l.addColorStop(0.8, `rgba(${cor},${a})`); l.addColorStop(1, `rgba(${cor},0)`); c.fillStyle = l; c.fillRect(x, y - h, 4, h + 30); } });
}

// ---------- a tundra e a base do poço. O furo tem 23 cm de verdade na escala do mascote ----------
export const BASE = 0.5, FURO = { x: 0, z: 0.5, r: 0.115 };
export function criarTundra(k) {
  const { THREE, mat, basico, malha, tela, grupo } = k, g = grupo(); fixa(malha(new THREE.PlaneGeometry(22, 9.4), basico('#FFFFFF', { map: texAurora(k) }), g, [0, 3.3, -9]));
  const neve = tela(512, 512, (c) => { c.fillStyle = '#46519C'; c.fillRect(0, 0, 512, 512); for (let i = 0; i < 46; i++) { c.fillStyle = i % 2 ? 'rgba(120,140,220,0.22)' : 'rgba(38,44,110,0.25)'; c.beginPath(); c.ellipse(512 * hash(i), 512 * hash(i * 3), 40 + 60 * hash(i * 5), 14 + 18 * hash(i * 7), 0, 0, 7); c.fill(); } }); neve.wrapS = neve.wrapT = THREE.RepeatWrapping; neve.repeat.set(4, 4); const ch = malha(new THREE.PlaneGeometry(30, 22), mat('#FFFFFF', { map: neve, roughness: 0.95 }), g, [0, 0, 2]); ch.rotation.x = -PI / 2; fixa(ch);
  // a laje de concreto com o furo e o colar de metal
  const laje = malha(bloco(THREE, 2.9, BASE, 2.3, 0.06), mat('#5A61A0', { roughness: 0.85 }), g, [0, BASE / 2, 0]), topo = tela(1024, 812, (c, W, H) => { c.fillStyle = '#A9B2DA'; c.fillRect(0, 0, W, H); for (let i = 0; i < 60; i++) { c.fillStyle = i % 2 ? 'rgba(255,255,255,0.12)' : 'rgba(70,78,140,0.14)'; c.beginPath(); c.ellipse(W * hash(i * 2), H * hash(i * 9), 30 + 70 * hash(i), 20 + 40 * hash(i * 4), 0, 0, 7); c.fill(); } }); const tp = fixa(malha(new THREE.PlaneGeometry(2.78, 2.18), mat('#FFFFFF', { map: topo, roughness: 0.9 }), g, [0, BASE + 0.006, 0])); tp.rotation.x = -PI / 2;
  const furo = fixa(malha(new THREE.CircleGeometry(FURO.r, 64), basico('#05030F'), g, [FURO.x, BASE + 0.016, FURO.z])); furo.rotation.x = -PI / 2; const colar = fixa(malha(new THREE.TorusGeometry(FURO.r + 0.016, 0.016, 16, 72), mat('#FF8A3D', { roughness: 0.4, metalness: 0.2 }), g, [FURO.x, BASE + 0.016, FURO.z])); colar.rotation.x = PI / 2;
  // a torre de perfuração, atrás
  const torre = grupo(g, [-1.75, 0, -3.6]), mT = mat('#FF6B4A', { roughness: 0.55 }), barra = (a, b, r) => { const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), m = fixa(malha(new THREE.CylinderGeometry(r, r, A.distanceTo(B), 10), mT, torre)); m.position.copy(A).add(B).multiplyScalar(0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), B.sub(A).normalize()); };
  const HT = 4.6, e = (y) => 0.95 - 0.68 * y / HT; for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) barra([x * e(0), 0, z * e(0)], [x * e(HT), HT, z * e(HT)], 0.055); for (let i = 0; i < 5; i++) { const y = i * HT / 5, y2 = (i + 1) * HT / 5, a = e(y), b = e(y2); barra([-a, y, a], [b, y2, b], 0.03); barra([a, y, a], [-b, y2, b], 0.03); barra([-b, y2, b], [b, y2, b], 0.03); barra([-a, y, -a], [-b, y2, b], 0.03); barra([a, y, -a], [b, y2, b], 0.03); } fixa(malha(bloco(THREE, 0.9, 0.3, 0.9, 0.05), mat('#FFD04A', { roughness: 0.5 }), torre, [0, HT + 0.15, 0]));
  return { g, laje, colar, furo };
}
export function criarPlacaKola(k) {
  const { THREE, mat, malha, grupo } = k, g = grupo(), p = cartao(k, 1.5, 0.72, '#1F6BE0', (c, W, H) => { c.fillStyle = '#1F6BE0'; c.fillRect(0, 0, W, H); c.lineWidth = 9; c.strokeStyle = '#FFFFFF'; c.strokeRect(14, 14, W - 28, H - 28); escreve(c, 'POÇO DE', W / 2, H * 0.33, 92, W - 80, '#FFFFFF'); escreve(c, 'KOLA', W / 2, H * 0.68, 150, W - 80, '#FFD84A'); }, { d: 0.08 }); p.g.position.y = 1.36; g.add(p.g); for (const x of [-0.5, 0.5]) fixa(malha(new THREE.CylinderGeometry(0.035, 0.035, 1.1, 14), mat('#E8ECFF', { roughness: 0.5 }), g, [x, 0.55, -0.02])); return { g };
}
export function criarBandeira(k) {
  const { THREE, mat, malha, grupo } = k, g = grupo(); fixa(malha(new THREE.CylinderGeometry(0.03, 0.03, 3.0, 14), mat('#E8ECFF', { roughness: 0.4 }), g, [0, 1.5, 0])); const f = grupo(g, [0.035, 2.7, 0]), ge = () => new THREE.PlaneGeometry(0.9, 0.2, 18, 1), faixas = ['#FFFFFF', '#2456D6', '#E5213E'].map((c, i) => fixa(malha(ge(), mat(c, { side: THREE.DoubleSide, roughness: 0.7, emissive: new THREE.Color(c), emissiveIntensity: 0.25 }), f, [0.45, 0.2 - i * 0.2, 0]))); const base = faixas.map((m) => m.geometry.attributes.position.array.slice());
  return { g, pano: f, onda: (t) => faixas.forEach((m, j) => { const P = m.geometry.attributes.position; for (let i = 0; i < P.count; i++) { const x = base[j][i * 3] + 0.45; P.setZ(i, 0.07 * x * Math.sin(5 * x - 5 * t) * 1.3); } P.needsUpdate = true; m.geometry.computeVertexNormals(); }) };
}

// ---------- a régua amarela de 23 cm e a cota ----------
export function criarRegua(k) {
  const W = 2 * FURO.r, g = k.grupo(), r = cartao(k, W, 0.055, '#FFD23C', (c, w, h) => { c.fillStyle = '#FFD23C'; c.fillRect(0, 0, w, h); c.fillStyle = '#2A1660'; for (let i = 0; i <= 23; i++) c.fillRect(Math.min(w - 4, i * w / 23), 0, i % 5 ? 3 : 5, h * (i % 5 ? 0.35 : 0.62)); }, { d: 0.014, px: 2400, r: 0.004 }); g.add(r.g); return { g };
}

// ---------- a crosta em corte, com o furo que desce 12.262 metros ----------
export const CORTE = { x: -1.28, y0: 0.72, esc: 4.35 / 12262 };
export function criarCorte(k) {
  const { THREE, mat, basico, malha, tela, grupo } = k, g = grupo(), H = 5.4, tx = tela(1024, 1400, (c, W, h) => { const q = c.createLinearGradient(0, 0, 0, h); [[0, '#6E5BB8'], [0.12, '#564A9E'], [0.4, '#4A2F7C'], [0.7, '#7A2450'], [0.9, '#B8331F'], [1, '#E0521A']].forEach(([o, s]) => q.addColorStop(o, s)); c.fillStyle = q; c.fillRect(0, 0, W, h); for (let i = 0; i < 13; i++) { c.strokeStyle = i % 2 ? 'rgba(255,255,255,0.10)' : 'rgba(10,0,40,0.18)'; c.lineWidth = 12 + 20 * hash(i); c.beginPath(); for (let x = -20; x <= W + 20; x += 20) c.lineTo(x, 60 + i * 108 + 16 * Math.sin(x / 130 + i * 2)); c.stroke(); } });
  malha(new THREE.PlaneGeometry(5, H), basico('#FFFFFF', { map: tx }), g, [0, CORTE.y0 - H / 2, 0]); fixa(malha(bloco(THREE, 5, 0.16, 0.9, 0.06), mat('#EAF2FF', { roughness: 0.8, emissive: new THREE.Color('#3A4A80'), emissiveIntensity: 0.35 }), g, [0, CORTE.y0 + 0.02, -0.3])); fixa(malha(new THREE.PlaneGeometry(9, 6), basico('#FFFFFF', { map: texAurora(k) }), g, [0, CORTE.y0 + 2.2, -2]));
  const poco = fixa(malha(new THREE.PlaneGeometry(0.15, 1), basico('#0A0620'), g, [CORTE.x, 0, 0.02])), luz = fixa(malha(new THREE.PlaneGeometry(0.06, 1), basico('#7FF3FF'), g, [CORTE.x, 0, 0.03])), broca = fixa(malha(new THREE.ConeGeometry(0.1, 0.2, 24), mat('#FFD23C', { roughness: 0.35, emissive: new THREE.Color('#8A5A00'), emissiveIntensity: 0.5 }), g, [CORTE.x, 0, 0.1])); broca.rotation.x = PI;
  const marcas = [3, 6, 9, 12].map((n) => { const m = cartao(k, 0.56, 0.24, '#1E1560', (c, W, h) => { c.fillStyle = '#1E1560'; c.fillRect(0, 0, W, h); escreve(c, `${n} km`, W / 2, h / 2 + 4, 76, W - 20, '#FFFFFF'); }, { d: 0.03 }); m.g.position.set(CORTE.x + 0.45, CORTE.y0 - n * 1000 * CORTE.esc, 0.05); g.add(m.g); return { g: m.g, n }; });
  return { g, poco, luz, broca, marcas };
}

// ---------- o paraquedas: a mochila, as alças e o pano que não consegue abrir ----------
export function criarPano(k) {
  const { THREE, mat, malha, grupo } = k, g = grupo(), ge = new THREE.SphereGeometry(1, 72, 20, 0, 2 * PI, 0, PI / 2), P = ge.attributes.position, base = P.array.slice(), C = new Float32Array(P.count * 3), cs = ['#FF3B6B', '#FFFFFF', '#FFC21A', '#FFFFFF'].map((c) => new THREE.Color(c)); for (let i = 0; i < P.count; i++) { const a = (Math.atan2(base[i * 3 + 2], base[i * 3]) + PI) / (2 * PI); cs[Math.min(11, Math.floor(a * 12)) % 4].toArray(C, i * 3); } ge.setAttribute('color', new THREE.BufferAttribute(C, 3));
  const m = malha(ge, mat('#FFFFFF', { vertexColors: true, side: THREE.DoubleSide, roughness: 0.75, emissive: new THREE.Color('#4A1030'), emissiveIntensity: 0.3 }), g);
  // abre: 0 murcho, 1 cheio (até a parede); murcho, o pano fica enrugado e comprido
  const poe = (abre, t, meia) => { const r = meia * (0.3 + 0.7 * abre), h = 0.52 - 0.12 * abre; for (let i = 0; i < P.count; i++) { const x = base[i * 3], y = base[i * 3 + 1], z = base[i * 3 + 2], a = Math.atan2(z, x), q = Math.hypot(x, z), ru = (1 - abre) * 0.24 * Math.sin(a * 7 + 3 * y + 9 * t) * q, e = Math.min(1, 1 - 0.16 + ru * 0.6); P.setXYZ(i, r * x * e, h * y + 0.05 * (1 - abre) * Math.sin(5 * x + 8 * t), Math.min(r, 0.7) * z * e); } P.needsUpdate = true; ge.computeVertexNormals(); return { r: r * 0.84 }; };
  return { g, m, poe };
}
export const criarFio = (k, cor = '#FFFFFF', r = 0.011) => { const { THREE, basico, malha } = k, m = fixa(malha(new THREE.CylinderGeometry(r, r, 1, 8), basico(cor))), Y = new THREE.Vector3(0, 1, 0), d = new THREE.Vector3(); return { m, liga: (a, b) => { d.copy(b).sub(a); m.position.copy(a).addScaledVector(d, 0.5); m.scale.y = Math.max(0.001, d.length()); m.quaternion.setFromUnitVectors(Y, d.normalize()); } }; };

// ---------- o termômetro com placa de valor ----------
export function criarTermometro(k, valores) {
  const { THREE, mat, malha, grupo } = k, g = grupo(), H = 1.5; malha(bloco(THREE, 0.34, H + 0.2, 0.14, 0.14), mat('#FFFFFF', { roughness: 0.35 }), g, [0, H / 2, 0]); fixa(malha(bloco(THREE, 0.15, H, 0.03, 0.01), mat('#2A2166', { roughness: 0.8 }), g, [0.02, H / 2, 0.065])); const mq = mat('#FF2E3E', { roughness: 0.3, emissive: new THREE.Color('#FF2E3E'), emissiveIntensity: 0.5 }), col = fixa(malha(bloco(THREE, 0.1, 1, 0.03, 0.01), mq, g, [0.02, 0, 0.085])); fixa(malha(new THREE.SphereGeometry(0.24, 32, 22), mq, g, [0, -0.1, 0.02])); for (let i = 1; i < 9; i++) fixa(malha(bloco(THREE, i % 2 ? 0.05 : 0.08, 0.018, 0.02, 0.004), mat('#2A1660'), g, [-0.11, i * H / 9, 0.07]));
  const pl = Object.fromEntries(valores.map((v) => { const c = cartao(k, 1.02, 0.42, '#E3132F', (q, W, h) => { q.fillStyle = '#E3132F'; q.fillRect(0, 0, W, h); q.lineWidth = 9; q.strokeStyle = '#FFFFFF'; q.strokeRect(10, 10, W - 20, h - 20); escreve(q, v, W / 2, h / 2 + 5, 132, W - 50, '#FFFFFF'); }, { d: 0.08 }); c.g.position.set(-0.2, H + 0.42, 0.1); g.add(c.g); return [v, c.g]; }));
  return { g, nivel: (u) => { const q = Math.max(0.03, Math.min(1, u)) * (H - 0.05); col.scale.y = q; col.position.y = q / 2; }, pl };
}

// ---------- o ovo inteiro, as cascas e o ovo frito ----------
export function criarOvo(k) {
  const { THREE, mat, malha, grupo } = k, g = grupo(), mO = mat('#FFF3DF', { roughness: 0.5, side: THREE.DoubleSide }), perfil = (a, b) => { const p = []; for (let i = 0; i <= 24; i++) { const u = a + (b - a) * i / 24; p.push(new THREE.Vector2(Math.max(0.0001, 0.2 * Math.sin(u) * (1 - 0.13 * Math.cos(u))), 0.27 * Math.cos(u))); } return new THREE.LatheGeometry(p, 40); }; const inteiro = malha(perfil(0, PI), mO, g), c1 = malha(perfil(0, PI * 0.48), mO, g), c2 = malha(perfil(PI * 0.52, PI), mO, g), fr = grupo(g), s = new THREE.Shape(); for (let i = 0; i <= 60; i++) { const a = i / 60 * 2 * PI, r = 0.33 + 0.045 * Math.sin(3 * a + 0.6) + 0.025 * Math.sin(5 * a); s[i ? 'lineTo' : 'moveTo'](r * Math.cos(a), r * Math.sin(a)); } malha(new THREE.ExtrudeGeometry(s, { depth: 0.03, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.025, bevelSegments: 5 }), mat('#FFFFFF', { roughness: 0.35, emissive: new THREE.Color('#6A5A70'), emissiveIntensity: 0.3 }), fr); const gema = fixa(malha(new THREE.SphereGeometry(0.145, 32, 22), mat('#FFB81A', { roughness: 0.2, emissive: new THREE.Color('#B05A00'), emissiveIntensity: 0.4 }), fr, [0.02, 0.01, 0.06])); gema.scale.z = 0.62; return { g, inteiro, c1, c2, frito: fr };
}

// ---------- a seta grossa (aponta para +x) ----------
export function criarSeta(k) {
  const { THREE, mat, malha, grupo } = k, g = grupo(), s = new THREE.Shape(); [[-0.34, 0.11], [0.02, 0.11], [0.02, 0.25], [0.34, 0], [0.02, -0.25], [0.02, -0.11], [-0.34, -0.11]].forEach(([x, y], i) => s[i ? 'lineTo' : 'moveTo'](x, y)); s.closePath(); malha(new THREE.ExtrudeGeometry(s, { depth: 0.1, bevelEnabled: true, bevelSize: 0.025, bevelThickness: 0.025, bevelSegments: 3 }), mat('#FFD21F', { roughness: 0.4, emissive: new THREE.Color('#B06A00'), emissiveIntensity: 0.5 }), g); return { g };
}

// ---------- o chão do fundo: rocha rachada em brasa ----------
export function criarFundo(k) {
  const { THREE, mat, malha, tela, grupo } = k, g = grupo(), rac = (c, W, H, n, fundo) => { c.fillStyle = fundo; c.fillRect(0, 0, W, H); for (let i = 0; i < n; i++) { let x = W * hash(i * 3), y = H * hash(i * 7); for (const [l, s] of [[13, 'rgba(255,90,20,0.45)'], [5, '#FFC04A']]) { c.lineWidth = l; c.strokeStyle = s; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); for (let j = 1; j < 5; j++) c.lineTo(x + (hash(i * 11 + j) - 0.5) * 190, y + (hash(i * 13 + j) - 0.5) * 120); c.stroke(); } } };
  const t1 = tela(1024, 512, (c, W, H) => rac(c, W, H, 9, '#5A1A24')), t2 = tela(1024, 1024, (c, W, H) => { rac(c, W, H, 0, '#3A1030'); for (const [x0, l, s] of [[232, 1, 1], [318, 0.7, 2], [706, 0.75, 3], [790, 1, 4]]) for (const [w, cor] of [[16, 'rgba(255,90,20,0.45)'], [6, '#FFC04A']]) { c.lineWidth = w; c.strokeStyle = cor; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(x0, -10); for (let j = 1; j < 9; j++) c.lineTo(x0 + 46 * (hash(s * 31 + j) - 0.5), j * 62 * l); c.stroke(); } }); malha(new THREE.BoxGeometry(5, 4, 2.4), [0, 1, 2, 3, 4, 5].map((i) => mat('#FFFFFF', { map: i === 2 ? t1 : t2, roughness: 0.9, emissive: new THREE.Color('#FFFFFF'), emissiveMap: i === 2 ? t1 : t2, emissiveIntensity: 0.35 })), g, [0, -2, -0.15]); return { g };
}

// ---------- a tampa de aço enferrujada, com 12 parafusos e o cordão de solda ----------
export const TAMPA = { r: 0.28, h: 0.05 };
export function criarTampa(k) {
  const { THREE, mat, malha, tela, grupo } = k, g = grupo(), { r, h } = TAMPA, aco = tela(512, 512, (c) => { c.fillStyle = '#9CA6C6'; c.fillRect(0, 0, 512, 512); for (let i = 0; i < 46; i++) { c.fillStyle = i % 2 ? 'rgba(255,255,255,0.10)' : 'rgba(60,70,110,0.14)'; c.fillRect(0, 512 * hash(i * 3), 512, 4 + 10 * hash(i)); } for (let i = 0; i < 26; i++) { const a = i * 2.4, q = 256 * (0.55 + 0.45 * hash(i * 3)); c.fillStyle = `rgba(196,98,46,${0.25 + 0.35 * hash(i * 5)})`; c.beginPath(); c.ellipse(256 + q * Math.cos(a), 256 + q * Math.sin(a), 14 + 34 * hash(i), 8 + 18 * hash(i * 7), a, 0, 7); c.fill(); } }), mA = mat('#FFFFFF', { map: aco, roughness: 0.45, emissive: new THREE.Color('#4A5580'), emissiveIntensity: 0.55 }), mB = mat('#7F8AB2', { roughness: 0.5 });
  malha(new THREE.CylinderGeometry(r, r, h, 64), [mB, mA, mA], g, [0, h / 2, 0]);
  // oito parafusos sextavados, com arruela, e a alça no meio
  for (let i = 0; i < 8; i++) { const a = i * PI / 4 + PI / 8, x = r * 0.78 * Math.cos(a), z = r * 0.78 * Math.sin(a); fixa(malha(new THREE.CylinderGeometry(0.036, 0.036, 0.01, 24), mB, g, [x, h + 0.004, z])); fixa(malha(new THREE.CylinderGeometry(0.026, 0.026, 0.034, 6), mat('#E9EDFA', { roughness: 0.3, metalness: 0 }), g, [x, h + 0.02, z])); }
  const al = fixa(malha(new THREE.TorusGeometry(0.075, 0.014, 14, 40, PI), mat('#E9EDFA', { roughness: 0.3, metalness: 0 }), g, [0, h, 0])); al.rotation.y = 0.3;
  const solda = []; for (let i = 0; i < 60; i++) { const a = -PI / 2 - i / 60 * 2 * PI, m = mat('#5C6488', { roughness: 0.4, emissive: new THREE.Color('#FF8A1F'), emissiveIntensity: 0 }), e = fixa(malha(new THREE.SphereGeometry(0.019, 14, 10), m, g, [(r + 0.006) * Math.cos(a), 0.008, -(r + 0.006) * Math.sin(a)])); solda.push({ e, m }); } return { g, solda };
}
export function criarPerigo(k) {
  const { THREE, mat, malha, grupo } = k, g = grupo(), t = new THREE.Shape(); t.moveTo(0, 0.3); t.lineTo(0.3, -0.22); t.lineTo(-0.3, -0.22); t.closePath(); fixa(malha(new THREE.ExtrudeGeometry(t, { depth: 0.04, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.015, bevelSegments: 3 }), mat('#FFD23C', { roughness: 0.4, emissive: new THREE.Color('#8A5A00'), emissiveIntensity: 0.4 }), g, [0, 0.95, 0])); fixa(malha(bloco(THREE, 0.07, 0.22, 0.02, 0.01), mat('#2A1660'), g, [0, 0.98, 0.065])); fixa(malha(new THREE.SphereGeometry(0.042, 14, 10), mat('#2A1660'), g, [0, 0.8, 0.055])); fixa(malha(new THREE.CylinderGeometry(0.028, 0.028, 0.72, 14), mat('#E8ECFF', { roughness: 0.4 }), g, [0, 0.36, 0.0])); return { g };
}

// ---------- os riscos de velocidade: compridos e opacos, para não piscar ----------
export function criarRiscos(k, n, cor) {
  const { THREE, basico } = k, me = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), basico(cor), n), o = new THREE.Object3D(); me.frustumCulled = false; fixa(me); me.instanceMatrix.setUsage(THREE.DynamicDrawUsage); return { me, poe: (i, x, y, z, l, h, d) => { o.position.set(x, y, z); o.scale.set(l, h, d); o.updateMatrix(); me.setMatrixAt(i, o.matrix); }, fecha: () => { me.instanceMatrix.needsUpdate = true; } };
}

// ---------- o painel do alto da tela: o cronômetro e a profundidade ----------
export function criarPainel(k) {
  const { THREE, malha, tela } = k, W = 1000, H = 250; let c; const tx = tela(W, H, (q) => { c = q; }), m = new THREE.MeshBasicMaterial({ map: tx, transparent: true, depthTest: false, depthWrite: false, fog: false, toneMapped: false }), me = fixa(malha(new THREE.PlaneGeometry(1, H / W), m)); me.renderOrder = 40; me.frustumCulled = false; let ult = '';
  const cel = (s, x, y, tam, cor) => { c.font = `900 ${tam}px Outfit`; c.fillStyle = cor; c.textAlign = 'center'; c.textBaseline = 'middle'; const w = (q) => (/[0-9]/.test(q) ? 0.62 : q === ' ' ? 0.28 : q === 'm' ? 0.95 : 0.32) * tam, tot = [...s].reduce((a, q) => a + w(q), 0); let p = x - tot / 2; for (const q of s) { c.fillText(q, p + w(q) / 2, y); p += w(q); } };
  const relogio = (x, y, r, a) => { c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); c.fillRect(x - 11, y - r - 20, 22, 24); c.lineWidth = 11; c.strokeStyle = '#FF3B55'; c.beginPath(); c.arc(x, y, r - 5, 0, 7); c.stroke(); c.strokeStyle = '#1E1560'; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (r - 24) * Math.sin(a), y - (r - 24) * Math.cos(a)); c.stroke(); };
  // tempo em segundos (ou null) e profundidade em metros (ou null)
  const poe = (seg, met, cor) => { const s = seg == null ? '' : met == null ? `${Math.floor(seg / 60)}:${String(Math.floor(seg % 60)).padStart(2, '0')},${Math.floor(seg * 10 % 10)}` : `${Math.floor(seg / 60)}:${String(Math.floor(seg % 60)).padStart(2, '0')}`, d = met == null ? '' : `${Math.round(met).toLocaleString('pt-BR').replace(/\s/g, '.')} m`, ch = s + '|' + d + cor; if (ch === ult) return; ult = ch; c.clearRect(0, 0, W, H); c.fillStyle = '#1E1560'; c.beginPath(); c.roundRect(6, 6, W - 12, H - 12, 58); c.fill(); c.lineWidth = 10; c.strokeStyle = '#FFFFFF'; c.stroke();
    if (s && !d) { relogio(190, 134, 72, seg / 60 * 2 * PI); cel(s, 590, 134, 184, cor); } else if (s) { relogio(92, 138, 44, seg / 60 * 2 * PI); cel(s, 266, 132, 104, '#FFFFFF'); c.fillStyle = '#6A60C8'; c.fillRect(398, 48, 7, H - 96); cel(d, 694, 132, 106, cor); } else cel(d, W / 2, 132, 190, cor); tx.needsUpdate = true; };
  return { me, m, prop: H / W, poe };
}
