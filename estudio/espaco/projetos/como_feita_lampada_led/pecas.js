// As peças do vídeo "Como é feita uma lâmpada de LED": só a construção (sem tempo). Quem anima é o extra.js.
// Tudo em metros; a linha corre no eixo x, da esquerda para a direita, e a câmera olha do lado +z.
import { bloco } from '../como_feita_tv/fabrica.js';
const PI = Math.PI;
export const X = { INI: 0, CAD: 13, FAT: 25, FORNO: 37, CHIP: 49, ELE: 61, PASTA: 73, PLACA: 85, CIRC: 96, MONT: 107, CONTA: 118, SALA: 134 };

// ---------- o galpão ----------
export function criarCenario(k) {
  const { THREE, mat, basico, malha, caixa, tela, radial, grupo } = k;
  const g = grupo(), rep = (tx) => { tx.wrapS = tx.wrapT = THREE.RepeatWrapping; return tx; }, X0 = -60, X1 = 260;
  const chao = (z0, z1, m, l) => { const ge = new THREE.PlaneGeometry(X1 - X0, z1 - z0), cx = (X0 + X1) / 2, cz = (z0 + z1) / 2, p = ge.attributes.position, uv = ge.attributes.uv; for (let i = 0; i < p.count; i++) uv.setXY(i, (cx + p.getX(i)) / l, (cz - p.getY(i)) / l); const me = malha(ge, m, g, [cx, 0, cz]); me.rotation.x = -PI / 2; return me; };
  const texPiso = rep(tela(512, 512, (c, w, h) => { c.fillStyle = '#DDD8F2'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(90,70,170,0.28)'; c.lineWidth = 4; c.strokeRect(0, 0, w / 2, h / 2); c.strokeRect(w / 2, h / 2, w / 2, h / 2); c.strokeRect(0, 0, w, h); }));
  const mPiso = mat('#FFFFFF', { map: texPiso, roughness: 0.55 }); chao(-9, -2.0, mPiso, 4); chao(5.4, 90, mPiso, 4);
  const faixa = (z0, z1, cor) => chao(z0, z1, mat(cor, { roughness: 0.6 }), 2);
  faixa(-2.0, -1.8, '#19C6B8'); faixa(-1.8, 1.8, '#46508C'); faixa(1.8, 2.0, '#19C6B8'); faixa(2.0, 2.12, '#FFFFFF'); faixa(2.12, 5.28, '#FFB81F'); faixa(5.28, 5.4, '#FFFFFF');
  const L = 15, texPar = rep(tela(1024, 1024, (c, w, h) => {
    c.fillStyle = '#6A55E8'; c.fillRect(0, 0, w, h); c.fillStyle = '#4534B8'; c.fillRect(0, h * 0.82, w, h * 0.18); c.fillStyle = '#19C6B8'; c.fillRect(0, h * 0.8, w, h * 0.02);
    for (const x of [60, 564]) { c.fillStyle = '#FFFFFF'; c.fillRect(x - 12, 188, 424, 324); const gr = c.createLinearGradient(0, 200, 0, 500); gr.addColorStop(0, '#5FB4F2'); gr.addColorStop(1, '#D3EEFF'); c.fillStyle = gr; c.fillRect(x, 200, 400, 300); c.fillStyle = 'rgba(255,255,255,0.9)'; for (const [dx, dy, r] of [[110, 180, 28], [150, 162, 36], [196, 182, 26]]) { c.beginPath(); c.arc(x + dx, 200 + dy, r, 0, 2 * PI); c.fill(); } c.fillStyle = '#FFFFFF'; c.fillRect(x + 195, 200, 10, 300); c.fillRect(x, 345, 400, 10); }
    // um varal de luzinhas no alto
    for (let i = 0; i < 16; i++) { c.fillStyle = ['#FFD23E', '#FF6FAE', '#5CF0D8', '#FFFFFF'][i % 4]; c.beginPath(); c.arc(i * 64 + 32, h * 0.13 + 10 * Math.sin(i * PI / 4), 13, 0, 2 * PI); c.fill(); }
  }));
  const par = malha(new THREE.PlaneGeometry(X1 - X0, L), mat('#FFFFFF', { map: texPar, roughness: 0.9 }), g, [(X0 + X1) / 2, L / 2, -8.9]); { const uv = par.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * (X1 - X0) / L); }
  const mV = mat('#FF7A3C', { roughness: 0.6 }); caixa(X0, X1, L, L + 0.6, -9.3, -8.5, mV, g); for (let x = X0 + 7.5; x < X1; x += L) caixa(x - 0.3, x + 0.3, 0, L, -8.8, -8.25, mV, g);
  const numero = (n, x) => { const tx = tela(256, 256, (c) => { c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(128, 128, 126, 0, 2 * PI); c.fill(); c.fillStyle = '#19B3A6'; c.beginPath(); c.arc(128, 128, 110, 0, 2 * PI); c.fill(); c.fillStyle = '#FFFFFF'; c.font = '900 170px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(n), 128, 138); }); malha(new THREE.CircleGeometry(1.0, 40), basico('#FFFFFF', { map: tx, transparent: true }), g, [x - 3.1, 6.2, -8.2]); };
  [X.CAD, X.FAT, X.FORNO, X.CHIP, X.ELE, X.PASTA, X.PLACA, X.CIRC, X.MONT].forEach((x, i) => numero(i + 1, x));
  const texSombra = radial([[0, 'rgba(20,20,60,0.55)'], [0.55, 'rgba(20,20,60,0.32)'], [1, 'rgba(20,20,60,0)']], 128);
  const sombra = (rx, rz) => { const s = malha(new THREE.PlaneGeometry(2 * rx, 2 * rz), new THREE.MeshBasicMaterial({ map: texSombra, transparent: true, depthWrite: false }), g, [0, 0.03, 0]); s.rotation.x = -PI / 2; s.renderOrder = 1; return s; };
  return { g, sombra };
}
// um estrado redondo e um painel escuro redondo, para a luz aparecer
export function estrado(k, pai, x, r = 1.6, cor = '#FFFFFF') { const { THREE, mat, malha } = k; malha(new THREE.CylinderGeometry(r, r + 0.15, 0.4, 64), mat(cor, { roughness: 0.5 }), pai, [x, 0.2, 0]); malha(new THREE.TorusGeometry(r + 0.02, 0.07, 14, 80), mat('#FF7A3C', { roughness: 0.45 }), pai, [x, 0.38, 0]).rotation.x = PI / 2; }
export function painel(k, pai, x, y, r, z = -1.7) { const { THREE, mat, basico, malha, tela } = k; const tx = tela(512, 512, (c, w, h) => { const gr = c.createRadialGradient(w / 2, h / 2, 20, w / 2, h / 2, w / 2); gr.addColorStop(0, '#24357E'); gr.addColorStop(1, '#101A4A'); c.fillStyle = gr; c.fillRect(0, 0, w, h); }); malha(new THREE.CircleGeometry(r, 72), basico('#FFFFFF', { map: tx }), pai, [x, y, z]); malha(new THREE.TorusGeometry(r, 0.11, 14, 90), mat('#FF7A3C', { roughness: 0.45 }), pai, [x, y, z]); }

// ---------- a lâmpada: rosca, corpo, placa com os pontinhos e a capinha (a base fica em y = 0) ----------
export const LA = { Y1: 0.8, Y2: 2.0, TOPO: 3.8 };
export function criarRosca(k, pai, cor = '#D6DEE8') {
  const { THREE, mat, malha, grupo } = k, g = grupo(pai), m = mat(cor, { roughness: 0.25, metalness: 0.45 });
  malha(new THREE.CylinderGeometry(0.4, 0.4, 0.56, 48), m, g, [0, 0.5, 0]); malha(new THREE.CylinderGeometry(0.38, 0.17, 0.16, 48), mat('#1E2436', { roughness: 0.5 }), g, [0, 0.14, 0]); malha(new THREE.SphereGeometry(0.13, 24, 12), m, g, [0, 0.08, 0]);
  const pts = []; for (let i = 0; i <= 150; i++) { const a = i / 150 * 3.5 * 2 * PI; pts.push(new THREE.Vector3(0.41 * Math.cos(a), 0.27 + 0.46 * i / 150, 0.41 * Math.sin(a))); } malha(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 220, 0.05, 10), m, g);
  return g;
}
export function criarPlaca(k, pai, r = 0.95, n = 12) {
  const { THREE, mat, malha, grupo } = k, g = grupo(pai); malha(new THREE.CylinderGeometry(r, r, 0.08, 64), mat('#F4F7FB', { roughness: 0.4 }), g, [0, 0.04, 0]); malha(new THREE.TorusGeometry(r * 0.97, 0.025, 8, 64), mat('#C9A24A', { metalness: 0.3 }), g, [0, 0.085, 0]).rotation.x = PI / 2;
  const mP = mat('#2E8BFF', { roughness: 0.3, emissive: new THREE.Color('#1E7BFF'), emissiveIntensity: 0 }), mT = mat('#FFFFFF', { roughness: 0.4 }), mA = mat('#FFC61E', { roughness: 0.35, emissive: new THREE.Color('#FFB000'), emissiveIntensity: 0.15 }), pontos = [], capas = grupo(g);
  for (let i = 0; i < n; i++) { const dentro = i >= n * 2 / 3, q = dentro ? n / 3 : n * 2 / 3, a = (i % q) / q * 2 * PI + (dentro ? 0.4 : 0), rr = r * (dentro ? 0.33 : 0.72), p = grupo(g, [rr * Math.cos(a), 0.09, rr * Math.sin(a)]); malha(bloco(THREE, r * 0.25, 0.07, r * 0.25, 0.03), mT, p, [0, 0.03, 0]); malha(bloco(THREE, r * 0.17, 0.05, r * 0.17, 0.02), mP, p, [0, 0.07, 0]); pontos.push(p); const c = malha(new THREE.SphereGeometry(r * 0.12, 20, 10, 0, 2 * PI, 0, PI / 2), mA, capas, [rr * Math.cos(a), 0.17, rr * Math.sin(a)]); c.scale.y = 0.6; }
  return { g, pontos, mP, mA, capas };
}
export function criarLampada(k, pai) {
  const { THREE, mat, malha, grupo } = k, g = grupo(pai), rosca = criarRosca(k, g), corpo = grupo(g), mC = mat('#EEF2F8', { roughness: 0.35, metalness: 0.15, emissive: new THREE.Color('#FF3A1E'), emissiveIntensity: 0 });
  malha(new THREE.CylinderGeometry(1.0, 0.46, 1.2, 64), mC, corpo, [0, 1.4, 0]); for (let i = 0; i < 20; i++) { const a = i / 20 * 2 * PI, f = malha(bloco(THREE, 0.05, 1.12, 0.12, 0.02), mC, corpo, [0.74 * Math.sin(a), 1.4, 0.74 * Math.cos(a)]); f.rotation.order = 'YXZ'; f.rotation.y = a; f.rotation.x = Math.atan2(0.54, 1.2); }
  const placa = criarPlaca(k, g); placa.g.position.y = LA.Y2;
  const capa = grupo(g, [0, LA.Y2, 0]), pts = []; for (let i = 0; i <= 40; i++) { const a = -0.42 + (PI / 2 + 0.42) * i / 40; pts.push(new THREE.Vector2(Math.max(0.0001, 1.12 * Math.cos(a)), 0.46 + 1.12 * Math.sin(a) * (a > 0 ? 1.12 : 1))); }
  const mD = mat('#F7F9FF', { roughness: 0.45, side: THREE.DoubleSide, emissive: new THREE.Color('#FFFFFF'), emissiveIntensity: 0 }); malha(new THREE.LatheGeometry(pts, 64), mD, capa);
  return { g, rosca, corpo, placa, capa, mC, mD, acende: (a, cor = '#FFFFFF') => { mD.emissive.set(cor); mD.emissiveIntensity = 0.55 * a; } };
}
export function criarAntiga(k, pai) {
  const { THREE, mat, malha, basico, grupo } = k, g = grupo(pai); criarRosca(k, g, '#D9B56A'); const pts = []; for (let i = 0; i <= 50; i++) { const u = i / 50, y = 3.0 * u; pts.push(new THREE.Vector2(Math.max(0.0001, u < 0.35 ? 0.4 + 0.72 * Math.pow(u / 0.35, 1.5) * 0.7 : Math.sqrt(Math.max(0, 1 - Math.pow((u - 0.6) / 0.4, 2))) * 1.12 * (u < 0.6 ? 1 : 1)), y)); }
  const lisa = pts.map((p, i) => { let s = 0, n = 0; for (let d = -5; d <= 5; d++) { const q = pts[Math.min(50, Math.max(0, i + d))]; s += q.x; n++; } return new THREE.Vector2(i > 45 ? p.x : s / n, p.y); });
  const vid = malha(new THREE.LatheGeometry(lisa, 56), mat('#FFE9B8', { transparent: true, opacity: 0.35, roughness: 0.08, depthWrite: false, side: THREE.DoubleSide }), g, [0, 0.75, 0]); vid.renderOrder = 9;
  const mF = basico('#FF9A1E'), mA = mat('#8A8F9C'); for (const s of [-1, 1]) { const h = malha(new THREE.CylinderGeometry(0.03, 0.03, 1.6, 8), mA, g, [s * 0.24, 1.55, 0]); h.rotation.z = -s * 0.16; } const f = []; for (let i = 0; i <= 80; i++) { const u = i / 80; f.push(new THREE.Vector3(-0.4 + 0.8 * u, 2.4 + 0.07 * Math.sin(u * 60), 0.07 * Math.cos(u * 60))); } malha(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(f), 200, 0.03, 8), mF, g); return { g };
}

// ---------- o cadinho, o pó e o cristal que cresce ----------
export function perfilCristal(THREE, h = 2.3, r = 0.78) { return [[0.0001, 0], [r * 0.7, 0.03], [r, 0.16], [r, h - 0.75], [r * 0.86, h - 0.45], [r * 0.45, h - 0.16], [0.14, h], [0.0001, h]].map(([a, b]) => new THREE.Vector2(a, b)); }
export function matSafira(k) { const { THREE, mat } = k; return mat('#8FE4FF', { roughness: 0.08, metalness: 0.1, transparent: true, opacity: 0.82, emissive: new THREE.Color('#2AA8E8'), emissiveIntensity: 0.32 }); }
export function criarCadinho(k) {
  const { THREE, mat, basico, malha, grupo, caixa } = k, g = grupo(), mP = mat('#5B6690', { roughness: 0.4, metalness: 0.3 }), mB = mat('#FF7A1A', { roughness: 0.4, emissive: new THREE.Color('#FF4A00'), emissiveIntensity: 0.2 });
  malha(new THREE.CylinderGeometry(1.35, 1.15, 1.5, 64, 1, true), new THREE.MeshStandardMaterial({ color: new THREE.Color('#5B6690'), roughness: 0.4, metalness: 0.3, side: THREE.DoubleSide }), g, [0, 1.2, 0]); malha(new THREE.CylinderGeometry(1.15, 1.15, 0.1, 64), mP, g, [0, 0.47, 0]); malha(new THREE.TorusGeometry(1.35, 0.09, 14, 72), mP, g, [0, 1.95, 0]).rotation.x = PI / 2;
  for (let i = 0; i < 4; i++) malha(new THREE.TorusGeometry(1.36 + 0.035 * i, 0.075, 12, 72), mB, g, [0, 0.72 + i * 0.3, 0]).rotation.x = PI / 2;
  const uM = { value: 0 }, liq = malha(new THREE.CircleGeometry(1.3, 64), basico('#FFB52E'), g, [0, 1.75, 0]); liq.rotation.x = -PI / 2;
  const mPo = mat('#FFFFFF', { roughness: 1 }), po = grupo(g, [0, 1.72, 0]); const pp = []; for (let i = 0; i <= 20; i++) { const u = i / 20; pp.push(new THREE.Vector2(1.28 * (1 - u) + 0.0001, 0.95 * Math.pow(u, 0.8) + 0.03 * Math.sin(i * 2.1))); } pp.reverse(); malha(new THREE.LatheGeometry(pp, 48), new THREE.MeshStandardMaterial({ color: new THREE.Color('#FFFFFF'), roughness: 1, side: THREE.DoubleSide }), po);
  const haste = grupo(g); malha(new THREE.CylinderGeometry(0.09, 0.09, 6, 20), mat('#C9D6E4', { roughness: 0.3, metalness: 0.4 }), haste, [0, 3, 0]); malha(new THREE.ConeGeometry(0.17, 0.3, 24), mat('#FF6FAE'), haste, [0, 0.1, 0]).rotation.x = PI;
  const cristal = malha(new THREE.LatheGeometry(perfilCristal(THREE), 8), matSafira(k), g); cristal.material.flatShading = true;
  for (const s of [-1, 1]) caixa(s * 2.0 - 0.14, s * 2.0 + 0.14, 0, 7.4, -1.2, -0.9, mat('#2B3566', { roughness: 0.6 }), g); caixa(-2.2, 2.2, 7.2, 7.6, -1.25, -0.6, mat('#19B3A6', { roughness: 0.5 }), g); caixa(-0.35, 0.35, 6.8, 7.25, -1.0, 0.3, mat('#2B3566'), g);
  return { g, liq, po, haste, cristal, mB };
}

// ---------- fatias: o cristal deitado e o pão ----------
export function criarFatias(k, n = 9) {
  const { THREE, mat, malha, grupo, caixa } = k, g = grupo(), mS = matSafira(k), discos = [], paes = [], L = 2.5, e = L / n, mE = mat('#2B3566', { roughness: 0.6 });
  caixa(-2.1, 2.1, 1.0, 1.2, -0.7, 0.9, mE, g); caixa(-2.1, 2.1, 1.02, 1.18, 0.9, 0.97, mat('#19C6B8'), g); for (const s of [-1, 1]) caixa(s * 1.8 - 0.1, s * 1.8 + 0.1, 0, 1.0, -0.5, 0.7, mE, g); caixa(-2.1, 2.1, 2.88, 3.04, -0.9, 0.7, mE, g); caixa(-2.1, 2.1, 2.9, 3.02, 0.7, 0.77, mat('#19C6B8'), g); for (const s of [-1, 1]) caixa(s * 2.0 - 0.08, s * 2.0 + 0.08, 1.0, 3.0, -0.8, -0.6, mE, g);
  for (let i = 0; i < n; i++) { const d = malha(new THREE.CylinderGeometry(0.82, 0.82, e * 0.9, 56), mS, g); d.rotation.z = PI / 2; discos.push(d); }
  const s = new THREE.Shape(); s.moveTo(-0.55, 0); s.lineTo(0.55, 0); s.quadraticCurveTo(0.6, 0.55, 0.62, 0.72); s.bezierCurveTo(0.8, 1.2, -0.8, 1.2, -0.62, 0.72); s.quadraticCurveTo(-0.6, 0.55, -0.55, 0); const s2 = new THREE.Shape(s.getPoints(20).map((p) => new THREE.Vector2(p.x * 0.88, 0.07 + p.y * 0.88)));
  const mC = mat('#C9782E', { roughness: 0.8 }), mM = mat('#FFE6B0', { roughness: 0.9 }); for (let i = 0; i < n; i++) { const p = grupo(g), c = grupo(p); c.rotation.y = PI / 2; malha(new THREE.ExtrudeGeometry(s, { depth: e * 0.84, bevelEnabled: false, curveSegments: 16 }), mC, c, [0, 0, -e * 0.42]); malha(new THREE.ExtrudeGeometry(s2, { depth: e * 0.88, bevelEnabled: false, curveSegments: 16 }), mM, c, [0, 0, -e * 0.44]); paes.push(p); }
  const faca = [0, 1].map(() => { const f = grupo(g); malha(bloco(THREE, 0.04, 1.5, 1.9, 0.015), mat('#EAF1F8', { roughness: 0.2, metalness: 0.4 }), f, [0, 0.75, 0]); malha(bloco(THREE, 0.16, 0.24, 2.1, 0.05), mat('#FF6FAE', { roughness: 0.4 }), f, [0, 1.55, 0]); return f; });
  const disco = grupo(g); malha(new THREE.CylinderGeometry(1.3, 1.3, 0.06, 72), mS, disco).rotation.x = PI / 2; malha(new THREE.TorusGeometry(1.3, 0.035, 10, 80), mat('#E8FAFF', { roughness: 0.2, emissive: new THREE.Color('#7FD8FF'), emissiveIntensity: 0.5 }), disco); for (const [x, r] of [[-0.5, 0.09], [-0.25, 0.04]]) { const b = malha(new THREE.PlaneGeometry(r * 2, 1.7), new THREE.MeshBasicMaterial({ color: new THREE.Color('#FFFFFF'), transparent: true, opacity: 0.55, depthWrite: false }), disco, [x, 0.15, 0.05]); b.rotation.z = -0.5; }
  return { g, discos, paes, faca, disco, n, L, e };
}

// ---------- o forno aberto, o disco girando e as camadas ----------
export const CAM = ['#FF5FA8', '#FFD23E', '#4CE08A', '#8A5CFF'];
export function criarForno(k) {
  const { THREE, mat, basico, malha, caixa, tela, grupo } = k, g = grupo(), mE = mat('#EEF1FA', { roughness: 0.4 }), mL = mat('#FF7A3C', { roughness: 0.45 }), W = 2.25;
  const fundo = tela(256, 256, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#B23A10'); gr.addColorStop(0.7, '#FF7A1A'); gr.addColorStop(1, '#FFC23E'); c.fillStyle = gr; c.fillRect(0, 0, w, h); });
  malha(new THREE.PlaneGeometry(2 * W, 3.7), basico('#FFFFFF', { map: fundo }), g, [0, 2.6, -1.1]); for (const s of [-1, 1]) caixa(s * W - 0.2, s * W + 0.2, 0.4, 4.9, -1.2, 0.9, mE, g); caixa(-W - 0.2, W + 0.2, 0.4, 0.8, -1.2, 0.9, mE, g); caixa(-W - 0.2, W + 0.2, 4.5, 5.0, -1.2, 0.9, mE, g); caixa(-W - 0.22, W + 0.22, 4.62, 4.78, 0.88, 0.94, mL, g); caixa(-W - 0.2, W + 0.2, 0, 0.4, -1.1, 0.8, mat('#46508C'), g);
  const mR = mat('#FF5A12', { emissive: new THREE.Color('#FF3A00'), emissiveIntensity: 0.6 }); for (const s of [-1, 1]) for (let i = 0; i < 6; i++) malha(new THREE.SphereGeometry(0.11, 16, 12), mR, g, [s * (W - 0.24), 1.2 + i * 0.55, 0.1]);
  malha(new THREE.CylinderGeometry(1.45, 1.2, 0.34, 56), mat('#8D98BC', { roughness: 0.35, metalness: 0.3 }), g, [0, 4.32, 0]); malha(new THREE.CylinderGeometry(0.2, 0.2, 1.4, 24), mat('#19B3A6'), g, [0, 5.5, 0]); malha(new THREE.CylinderGeometry(0.16, 0.24, 0.7, 24), mat('#5B6690'), g, [0, 1.1, 0]); malha(new THREE.CylinderGeometry(1.6, 1.6, 0.14, 64), mat('#5B6690', { roughness: 0.4 }), g, [0, 1.5, 0]);
  const pilha = grupo(g, [0, 1.57, 0]); malha(new THREE.CylinderGeometry(1.35, 1.35, 0.26, 64), matSafira(k), pilha, [0, 0.13, 0]); const camadas = CAM.map((c, i) => { const m = malha(new THREE.CylinderGeometry(1.35, 1.35, 0.2, 64), mat(c, { roughness: 0.35, emissive: new THREE.Color(c), emissiveIntensity: 0.18 }), pilha, [0, 0.36 + i * 0.2, 0]); return m; });
  return { g, camadas, pilha };
}

// ---------- o disco que se parte em pedacinhos e o grão de arroz ----------
export function criarPedacinhos(k) {
  const { THREE, mat, malha, grupo } = k, g = grupo(), N = 27, R = 1.6, passo = 2 * R / N, pos = []; for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { const x = (i + 0.5) * passo - R, y = (j + 0.5) * passo - R; if (Math.hypot(x, y) < R - 0.03) pos.push([x, y]); }
  const me = new THREE.InstancedMesh(new THREE.BoxGeometry(passo, passo, 0.06), mat('#FFFFFF', { roughness: 0.3, emissive: new THREE.Color('#5FB0FF'), emissiveIntensity: 0.4 }), pos.length), c = new THREE.Color(), cs = ['#6FD8FF', '#8FA8FF', '#B98CFF', '#7FF0E0', '#5FB8FF']; pos.forEach(([x, y], i) => { me.setColorAt(i, c.set(cs[(Math.floor((x + y) * 2.2 + 20) + (i % 7 === 0 ? 1 : 0)) % 5])); }); me.frustumCulled = false; g.add(me);
  const arroz = grupo(); const pr = []; for (let i = 0; i <= 40; i++) { const u = i / 40, a = -PI / 2 + PI * u; pr.push(new THREE.Vector2(Math.max(0.0001, 0.42 * Math.pow(Math.cos(a), 0.75)), 1.45 * Math.sin(a))); } const gr = malha(new THREE.LatheGeometry(pr, 40), mat('#FFF9E8', { roughness: 0.5, emissive: new THREE.Color('#FFF1CC'), emissiveIntensity: 0.12 }), arroz); gr.rotation.z = PI / 2 - 0.08;
  const chip = grupo(arroz, [0.35, 0.62, 0.1]); malha(bloco(THREE, 0.44, 0.1, 0.44, 0.02), mat('#5FB8FF', { roughness: 0.2, emissive: new THREE.Color('#2A8CFF'), emissiveIntensity: 0.5 }), chip); malha(bloco(THREE, 0.4, 0.04, 0.07, 0.01), mat('#FFC22E', { metalness: 0.3 }), chip, [0, 0.06, 0]);
  return { g, me, pos, passo, arroz, chip };
}

// ---------- os elétrons: o andar de cima, a queda e os buraquinhos ----------
export const EL = { ALTO: 3.55, BAIXO: 1.95, BORDA: -0.55, FUROS: [0.05, 0.85, 1.65], RF: 0.33 };
export function criarDegrau(k) {
  const { THREE, mat, malha, grupo, basico, tela } = k, g = grupo(), s = new THREE.Shape(); s.moveTo(-2.2, 0.55); s.lineTo(2.2, 0.55); s.lineTo(2.2, EL.BAIXO); for (const c of [...EL.FUROS].reverse()) { s.lineTo(c + EL.RF, EL.BAIXO); s.absarc(c, EL.BAIXO, EL.RF, 0, PI, true); } s.lineTo(EL.BORDA, EL.BAIXO); s.lineTo(EL.BORDA, EL.ALTO); s.lineTo(-2.2, EL.ALTO); s.closePath();
  malha(new THREE.ExtrudeGeometry(s, { depth: 1.0, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2, curveSegments: 24 }), mat('#FF7EB6', { roughness: 0.45 }), g, [0, 0, -0.5]);
  const mR = mat('#5CF0D8', { roughness: 0.3, emissive: new THREE.Color('#1FD8B8'), emissiveIntensity: 0.4 }); for (const c of EL.FUROS) { const t = malha(new THREE.TorusGeometry(EL.RF + 0.02, 0.04, 10, 40, PI), mR, g, [c, EL.BAIXO, 0.54]); t.rotation.z = PI; }
  const eletron = () => { const e = grupo(g), m = mat('#FFD23E', { roughness: 0.35, emissive: new THREE.Color('#FFB000'), emissiveIntensity: 0.25 }); malha(new THREE.SphereGeometry(0.26, 28, 20), m, e); for (const q of [-1, 1]) malha(new THREE.SphereGeometry(0.05, 12, 10), mat('#1B2140'), e, [q * 0.09, 0.06, 0.23]); malha(bloco(THREE, 0.16, 0.035, 0.03, 0.01), mat('#1B2140'), e, [0, -0.08, 0.245]); return e; };
  const onda = () => { const p = []; for (let i = 0; i <= 40; i++) p.push(new THREE.Vector3(0.13 * Math.sin(i / 40 * 4 * PI), i / 40 * 1.0, 0)); const o = grupo(g), m = basico('#4FC3FF', { transparent: true }); malha(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(p), 80, 0.05, 10), m, o); malha(new THREE.ConeGeometry(0.13, 0.24, 20), m, o, [0, 1.12, 0]); return { g: o, m }; };
  return { g, eletrons: Array.from({ length: 9 }, eletron), ondas: Array.from({ length: 7 }, onda) };
}
export function criarRaio(k, s = 1) { const { THREE, mat, malha, grupo } = k, g = grupo(), f = new THREE.Shape(); [[0.12, 1], [-0.42, 0.05], [-0.05, 0.05], [-0.2, -0.9], [0.42, 0.22], [0.06, 0.22], [0.36, 1]].forEach(([x, y], i) => f[i ? 'lineTo' : 'moveTo'](x * s, y * s)); malha(new THREE.ExtrudeGeometry(f, { depth: 0.16 * s, bevelEnabled: true, bevelSize: 0.03 * s, bevelThickness: 0.03 * s, bevelSegments: 2 }), mat('#FFD23E', { roughness: 0.35, emissive: new THREE.Color('#FFB000'), emissiveIntensity: 0.35 }), g, [0, 0, -0.08 * s]); return g; }
export function criarMedalha(k) {
  const { THREE, mat, malha, tela, grupo, basico } = k, g = grupo(), mO = mat('#FFC93E', { roughness: 0.25, metalness: 0.35 }); malha(new THREE.CylinderGeometry(0.85, 0.85, 0.14, 64), mO, g).rotation.x = PI / 2; malha(new THREE.TorusGeometry(0.85, 0.07, 12, 72), mO, g); const tx = tela(512, 512, (c, w) => { c.fillStyle = '#FFD95E'; c.beginPath(); c.arc(w / 2, w / 2, w / 2, 0, 2 * PI); c.fill(); c.fillStyle = '#A8690A'; c.font = '900 128px Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('NOBEL', w / 2, w * 0.45); c.font = '900 84px Arial, sans-serif'; c.fillText('2014', w / 2, w * 0.68); }); malha(new THREE.CircleGeometry(0.78, 64), basico('#FFFFFF', { map: tx, transparent: true }), g, [0, 0, 0.08]);
  for (const s of [-1, 1]) { const f = malha(bloco(THREE, 0.42, 1.5, 0.05, 0.02), mat(s < 0 ? '#2E6BFF' : '#1FB8E8', { roughness: 0.6 }), g, [s * 0.32, 1.45, -0.05]); f.rotation.z = -s * 0.32; } return g;
}

// ---------- o LED de perto, a seringa e o quadro das cores ----------
export function criarPasta(k) {
  const { THREE, mat, malha, grupo, basico } = k, g = grupo(), mT = mat('#FFFFFF', { roughness: 0.4 }); const y = 1.0;
  malha(bloco(THREE, 2.3, 0.4, 1.7, 0.1), mat('#46508C'), g, [0, 0.6, 0.6]); malha(new THREE.CylinderGeometry(0.98, 1.05, 0.36, 4, 1), mT, g, [0, y, 0.6]).rotation.y = PI / 4; malha(new THREE.CylinderGeometry(0.78, 0.7, 0.05, 48), mat('#D9E2F2'), g, [0, y + 0.18, 0.6]);
  const mC = mat('#3E9BFF', { roughness: 0.2, emissive: new THREE.Color('#1E7BFF'), emissiveIntensity: 0.9 }), chip = malha(bloco(THREE, 0.5, 0.14, 0.5, 0.03), mC, g, [0, y + 0.28, 0.6]);
  const mA = mat('#FFC61E', { roughness: 0.25, emissive: new THREE.Color('#FFB000'), emissiveIntensity: 0.2 }), gota = malha(new THREE.SphereGeometry(0.74, 40, 20, 0, 2 * PI, 0, PI / 2), mA, g, [0, y + 0.2, 0.6]), pingo = malha(new THREE.SphereGeometry(0.17, 24, 18), mA, g);
  const ser = grupo(g); malha(new THREE.CylinderGeometry(0.32, 0.32, 1.7, 40), mA, ser, [0, 1.35, 0]); malha(new THREE.CylinderGeometry(0.36, 0.36, 1.9, 40, 1, true), mat('#EAF4FF', { transparent: true, opacity: 0.35, depthWrite: false }), ser, [0, 1.4, 0]).renderOrder = 9; malha(new THREE.CylinderGeometry(0.36, 0.09, 0.4, 32), mat('#EAF4FF'), ser, [0, 0.35, 0]); malha(new THREE.CylinderGeometry(0.05, 0.05, 0.4, 14), mat('#8D98BC'), ser, [0, 0, 0]); malha(new THREE.CylinderGeometry(0.42, 0.42, 0.12, 32), mat('#FF6FAE'), ser, [0, 2.4, 0]); malha(new THREE.CylinderGeometry(0.1, 0.1, 0.7, 16), mat('#FF6FAE'), ser, [0, 2.7, 0]);
  const u = { uB: { value: 0 }, uY: { value: 0 }, uS: { value: 0 }, uT: { value: 0 } }, quadro = malha(new THREE.PlaneGeometry(4.5, 4.2), new THREE.ShaderMaterial({ uniforms: u, vertexShader: 'varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'uniform float uB, uY, uS, uT; varying vec2 vP; void main(){ vec3 c = vec3(0.055, 0.085, 0.26); float R = 1.12; float a = length(vP - vec2(-uS, 0.25)), b = length(vP - vec2(uS, 0.25)); float ma = smoothstep(R, R - 0.03, a) + 0.45 * exp(-max(0.0, a - R) * 3.0) * step(R - 0.03, a), mb = smoothstep(R, R - 0.03, b) + 0.45 * exp(-max(0.0, b - R) * 3.0) * step(R - 0.03, b); c += uB * ma * vec3(0.04, 0.34, 0.95) + uY * mb * vec3(0.95, 0.62, 0.0); gl_FragColor = vec4(min(c, vec3(1.0)), 1.0); }' }), g, [0, 4.05, -1.4]);
  malha(bloco(THREE, 4.8, 4.5, 0.2, 0.15), mat('#FF7A3C', { roughness: 0.45 }), g, [0, 4.05, -1.54]); for (const s of [-1, 1]) malha(new THREE.CylinderGeometry(0.1, 0.1, 2.0, 16), mat('#46508C'), g, [s * 1.7, 1.0, -1.5]);
  return { g, mC, chip, gota, pingo, ser, u, y };
}

// ---------- o circuito, a tomada e a onda ----------
export function criarCircuito(k) {
  const { THREE, mat, malha, caixa, grupo } = k, g = grupo(), mE = mat('#46508C', { roughness: 0.6 });
  caixa(-2.35, 2.35, 0.3, 1.35, -0.9, 0.9, mE, g); caixa(-2.35, 2.35, 1.12, 1.28, 0.9, 0.96, mat('#19C6B8'), g);
  const to = grupo(g, [-1.5, 2.35, 0.3]); malha(bloco(THREE, 1.35, 1.8, 0.24, 0.16), mat('#FFFFFF', { roughness: 0.4 }), to); malha(new THREE.CylinderGeometry(0.52, 0.52, 0.06, 6), mat('#D5DEEE'), to, [0, 0, 0.13]).rotation.set(PI / 2, PI / 6, 0); for (const [x, y] of [[-0.24, 0.05], [0.24, 0.05], [0, -0.1]]) malha(new THREE.CylinderGeometry(0.075, 0.075, 0.06, 20), mat('#1B2140'), to, [x, y, 0.15]).rotation.x = PI / 2;
  const pl = grupo(g, [1.15, 2.35, 0.3]); malha(bloco(THREE, 2.1, 1.7, 0.12, 0.06), mat('#12A866', { roughness: 0.45 }), pl); const mD = mat('#FFD23E', { metalness: 0.3 }); for (const [a, b, c, d] of [[-0.95, 0.95, 0.6, 0.64], [-0.95, -0.2, -0.66, -0.62], [0.1, 0.95, -0.45, -0.41], [-0.5, -0.46, -0.6, 0.6], [0.5, 0.54, -0.4, 0.6]]) caixa(a, b, c, d, 0.06, 0.075, mD, pl);
  const cil = (r, h, cor, x, y) => { const c = malha(new THREE.CylinderGeometry(r, r, h, 32), mat(cor, { roughness: 0.35 }), pl, [x, y, 0.06 + h / 2]); c.rotation.x = PI / 2; malha(new THREE.CylinderGeometry(r * 0.8, r * 0.8, 0.02, 32), mat('#E8EEF8'), pl, [x, y, 0.07 + h]).rotation.x = PI / 2; }; cil(0.27, 0.6, '#2E6BFF', -0.68, 0.18); cil(0.2, 0.45, '#FF6FAE', 0.75, 0.2); const bob = grupo(pl, [0.0, 0.1, 0.3]); malha(bloco(THREE, 0.62, 0.62, 0.44, 0.06), mat('#FFC22E'), bob); malha(bloco(THREE, 0.7, 0.24, 0.5, 0.05), mat('#8A5A34'), bob); malha(bloco(THREE, 0.5, 0.3, 0.14, 0.03), mat('#1B2140'), pl, [0.35, -0.55, 0.12]);
  const u = { uT: { value: 0 }, uA: { value: 0 }, uV: { value: 0 } }; malha(bloco(THREE, 4.8, 1.9, 0.2, 0.2), mat('#FF7A3C', { roughness: 0.45 }), g, [0, 4.5, -0.25]);
  malha(new THREE.PlaneGeometry(4.5, 1.6), new THREE.ShaderMaterial({ uniforms: u, vertexShader: 'varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'uniform float uT, uA, uV; varying vec2 vP; float f(float x){ float m = smoothstep(-0.1, 0.9, x) * uA; return mix(0.62 * sin(x * 9.0 - uT * 11.0), 0.0, m); } void main(){ float y = f(vP.x), dx = (f(vP.x + 0.01) - f(vP.x - 0.01)) / 0.02; float d = abs(vP.y - y) / sqrt(1.0 + dx * dx); vec3 c = vec3(0.055, 0.085, 0.26); c += 0.05 * (step(0.96, fract(vP.x * 2.5)) + step(0.96, fract(vP.y * 2.5))); vec3 l = mix(vec3(1.0, 0.25, 0.22), vec3(0.25, 1.0, 0.55), smoothstep(-0.1, 0.9, vP.x) * uA); float v = step(vP.x, mix(-2.4, 2.4, uV)); c = mix(c, l, v * smoothstep(0.075, 0.045, d)); c += v * l * 0.25 * exp(-d * 7.0); gl_FragColor = vec4(c, 1.0); }' }), g, [0, 4.5, -0.14]);
  return { g, u, to, pl };
}
export function criarSoquete(k, pai, x) { const { THREE, mat, malha, grupo } = k, g = grupo(pai, [x, 0, 0]); malha(new THREE.CylinderGeometry(0.62, 0.8, 0.7, 48), mat('#2B3566', { roughness: 0.5 }), g, [0, 0.75, 0]); malha(new THREE.TorusGeometry(0.55, 0.09, 14, 56), mat('#19C6B8'), g, [0, 1.1, 0]).rotation.x = PI / 2; return g; }

// ---------- as duas salas ----------
export function criarSala(k, pai, x0, x1, parede, chaoCor, luz) {
  const { THREE, mat, basico, malha, caixa, grupo } = k, g = grupo(pai), cx = (x0 + x1) / 2; caixa(x0, x1, 0, 5.6, -2.7, -2.55, mat(parede, { roughness: 0.9, emissive: new THREE.Color(luz), emissiveIntensity: 0.16 }), g); caixa(x0, x1, 0.0, 0.08, -2.6, 1.3, mat(chaoCor, { roughness: 0.7 }), g); caixa(x0, x1, 5.45, 5.65, -2.7, 0.6, mat('#FFFFFF', { roughness: 0.6 }), g);
  malha(new THREE.CylinderGeometry(0.025, 0.025, 0.8, 8), mat('#1B2140'), g, [cx, 5.1, -0.8]); const cone = malha(new THREE.CylinderGeometry(0.25, 1.15, 3.6, 40, 1, true), new THREE.MeshBasicMaterial({ color: new THREE.Color(luz), transparent: true, opacity: 0.2, depthWrite: false, side: THREE.DoubleSide }), g, [cx, 2.0, -0.8]); cone.renderOrder = 5; return { g, cx, cone };
}
