// As peças de "30 dias sem açúcar": a cozinha, o bolo gigante, o cérebro com cara, a vara com a rosquinha, a parede de tijolo,
// a língua, o espelho, a bateria, o alvo, a balança e o contador de dias. Só construção (sem tempo): quem anima é o extra.js.
import { bloco, cartao, escreve } from '../origem_ano_novo/pecas.js';
export { bloco, cartao, escreve };
const PI = Math.PI, solta = (m) => { m.userData.encaixe = true; return m; }, hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

// ---------- a cozinha: parede clara em cima; embaixo tudo escuro, porque a legenda cai ali ----------
export const ZP = -3;
export function criarCozinha(k) {
  const { THREE, mat, basico, malha, tela, grupo } = k, g = grupo();
  const azul = tela(512, 512, (c) => { c.fillStyle = '#2FB3C6'; c.fillRect(0, 0, 512, 512); for (let y = 0; y < 8; y++) for (let x = -1; x < 5; x++) { c.fillStyle = ['#3CC3D4', '#38BBCD', '#43CADA'][(x * 5 + y * 3 + 8) % 3]; c.fillRect(x * 128 + (y % 2) * 64 + 3, y * 64 + 3, 122, 58); } }); azul.wrapS = azul.wrapT = THREE.RepeatWrapping; azul.repeat.set(5, 3.2);
  malha(new THREE.PlaneGeometry(13, 8), mat('#FFFFFF', { map: azul, roughness: 0.9 }), g, [0, 4, ZP]);
  const piso = tela(512, 512, (c) => { for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) { c.fillStyle = (x + y) % 2 ? '#3B2C86' : '#453499'; c.fillRect(x * 128, y * 128, 128, 128); } }); piso.wrapS = piso.wrapT = THREE.RepeatWrapping; piso.repeat.set(5, 5);
  malha(new THREE.PlaneGeometry(16, 16), mat('#FFFFFF', { map: piso, roughness: 0.9 }), g, [0, 0, 4]).rotation.x = -PI / 2;
  // o balcão escuro de ponta a ponta, com portas e puxadores
  malha(bloco(THREE, 12, 1.0, 0.7, 0.03), mat('#2B2372', { roughness: 0.7 }), g, [0, 0.5, ZP + 0.36]); malha(bloco(THREE, 12.1, 0.1, 0.84, 0.04), mat('#F1ECFF', { roughness: 0.5 }), g, [0, 1.06, ZP + 0.43]);
  for (let i = -5; i <= 5; i++) { solta(malha(bloco(THREE, 0.98, 0.78, 0.05, 0.03), mat('#352C8A', { roughness: 0.7 }), g, [i * 1.08, 0.5, ZP + 0.725])); solta(malha(new THREE.SphereGeometry(0.035, 14, 10), mat('#FFC93A', { roughness: 0.35 }), g, [i * 1.08 + 0.36, 0.72, ZP + 0.78])); }
  // a janela
  const ceu = tela(256, 256, (c) => { const gr = c.createLinearGradient(0, 0, 0, 256); gr.addColorStop(0, '#5FB8FF'); gr.addColorStop(1, '#D8F3FF'); c.fillStyle = gr; c.fillRect(0, 0, 256, 256); c.fillStyle = '#FFFFFF'; for (const [x, y, r] of [[70, 90, 22], [95, 80, 28], [122, 92, 20], [180, 150, 18], [200, 142, 22], [222, 152, 16]]) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); } c.fillStyle = '#58B868'; c.beginPath(); c.ellipse(70, 262, 130, 46, 0, 0, 7); c.fill(); c.fillStyle = '#48A558'; c.beginPath(); c.ellipse(200, 266, 110, 38, 0, 0, 7); c.fill(); });
  malha(bloco(THREE, 1.9, 1.9, 0.12, 0.05), mat('#FFFFFF', { roughness: 0.6 }), g, [1.25, 2.55, ZP + 0.06]); solta(malha(new THREE.PlaneGeometry(1.66, 1.66), basico('#F2F6FF', { map: ceu }), g, [1.25, 2.55, ZP + 0.13])); solta(malha(new THREE.BoxGeometry(0.07, 1.68, 0.05), mat('#FFFFFF'), g, [1.25, 2.55, ZP + 0.15])); solta(malha(new THREE.BoxGeometry(1.68, 0.07, 0.05), mat('#FFFFFF'), g, [1.25, 2.55, ZP + 0.155]));
  // a prateleira com potes
  malha(bloco(THREE, 1.9, 0.09, 0.4, 0.03), mat('#F08A4B', { roughness: 0.7 }), g, [-1.3, 2.2, ZP + 0.21]); ['#FF6F91', '#FFD04A', '#7EDB7A'].forEach((c, i) => { malha(new THREE.CylinderGeometry(0.17, 0.17, 0.42, 28), mat(c, { roughness: 0.4 }), g, [-1.85 + i * 0.52, 2.46, ZP + 0.21]); malha(new THREE.CylinderGeometry(0.18, 0.18, 0.08, 28), mat('#FFFFFF', { roughness: 0.5 }), g, [-1.85 + i * 0.52, 2.715, ZP + 0.21]); });
  // o lustre
  for (const x of [-1.5, 1.5]) { malha(new THREE.CylinderGeometry(0.015, 0.015, 1.9, 8), mat('#3A2E88'), g, [x * 1.6, 5.3, -1.6]); malha(new THREE.CylinderGeometry(0.1, 0.42, 0.34, 36), mat('#FF7A59', { roughness: 0.5 }), g, [x * 1.6, 4.2, -1.6]); }
  return { g };
}

// ---------- a mesa escura da frente (a legenda cai nela) ----------
export function criarMesa(k, w = 3.3, h = 0.95, d = 1.0, tampo = '#FF9A62') {
  const { THREE, mat, malha, grupo } = k, g = grupo(); malha(bloco(THREE, w, 0.1, d, 0.04), mat(tampo, { roughness: 0.6 }), g, [0, h - 0.05, 0]); malha(bloco(THREE, w - 0.16, h - 0.1, d - 0.12, 0.04), mat('#31267F', { roughness: 0.75 }), g, [0, (h - 0.1) / 2, 0]); return { g, h };
}

// ---------- o bolo gigante, de três andares, com calda e cereja ----------
export function criarBolo(k) {
  const { THREE, mat, malha, grupo } = k, g = grupo(), mC = mat('#7B3A22', { roughness: 0.55 }), mR = mat('#FF7FB0', { roughness: 0.5 }), mB = mat('#FFF4F8', { roughness: 0.45 }), calda = mat('#4A1F12', { roughness: 0.25 });
  malha(new THREE.CylinderGeometry(1.0, 1.06, 0.12, 72), mat('#6D4BE0', { roughness: 0.4 }), g, [0, 0.06, 0]);
  const AND = [[0.9, 0.12, 0.82, mC], [0.66, 0.94, 0.7, mR], [0.42, 1.64, 0.56, mC]]; AND.forEach(([r, y, h, m], i) => {
    malha(new THREE.CylinderGeometry(r, r, h, 72), m, g, [0, y + h / 2, 0]); solta(malha(new THREE.TorusGeometry(r, 0.05, 14, 72), i ? mB : mat('#B8285E', { roughness: 0.45 }), g, [0, y + 0.06, 0])).rotation.x = PI / 2;
    const cob = i === 1 ? mB : calda; solta(malha(new THREE.CylinderGeometry(r + 0.03, r + 0.03, 0.1, 72), cob, g, [0, y + h - 0.045, 0])); const n = Math.round(r * 15); for (let j = 0; j < n; j++) { const a = j / n * 2 * PI + 0.1, L = 0.1 + 0.2 * hash(j + i * 50); solta(malha(new THREE.CapsuleGeometry(0.052, L, 4, 12), cob, g, [r * Math.cos(a), y + h - 0.08 - L / 2, r * Math.sin(a)])); } });
  for (let j = 0; j < 46; j++) { const a = j * 2.39996, i = j % 2, r = [0.9, 0.66][i] + 0.012, y = i ? 1.05 + 0.25 * hash(j * 3) : 0.28 + 0.28 * hash(j * 3), s = solta(malha(new THREE.CapsuleGeometry(0.018, 0.06, 3, 8), mat(['#FFD84A', '#5FE0FF', '#FFFFFF', '#8BF08A', '#FF5FA2'][j % 5], { roughness: 0.4 }), g, [r * Math.cos(a), y, r * Math.sin(a)])); s.rotation.set(0, PI / 2 - a, j); }
  for (let j = 0; j < 7; j++) { const a = j / 7 * 2 * PI + 0.2; solta(malha(new THREE.SphereGeometry(0.085, 22, 16), mB, g, [0.3 * Math.cos(a), 2.26, 0.3 * Math.sin(a)])); } solta(malha(new THREE.SphereGeometry(0.15, 30, 22), mat('#E01533', { roughness: 0.2 }), g, [0, 2.36, 0])); const c = solta(malha(new THREE.CylinderGeometry(0.014, 0.014, 0.28, 8), mat('#3E8E3A'), g, [0.05, 2.6, 0])); c.rotation.z = -0.35;
  for (const [x, z] of [[-0.78, 0.0], [0.78, 0.0], [0, 0.78], [-0.55, 0.55], [0.55, 0.55]]) solta(malha(new THREE.SphereGeometry(0.1, 22, 16), mB, g, [x, 0.97, z]));
  return { g };
}

// ---------- a rosquinha ----------
export function criarRosquinha(k, r = 0.34) {
  const { THREE, mat, malha, grupo } = k, g = grupo(); malha(new THREE.TorusGeometry(r, r * 0.46, 24, 56), mat('#D98A3D', { roughness: 0.7 }), g); const gl = solta(malha(new THREE.TorusGeometry(r, r * 0.47, 24, 56), mat('#FF6FAE', { roughness: 0.3 }), g, [0, 0, r * 0.1])); gl.scale.z = 0.95;
  for (let i = 0; i < 26; i++) { const a = i * 2.39996, q = r * (0.78 + 0.44 * hash(i * 3)), z = r * 0.1 + 0.95 * Math.sqrt(Math.max(0, (r * 0.47) ** 2 - (q - r) ** 2)), s = solta(malha(new THREE.CapsuleGeometry(r * 0.035, r * 0.12, 3, 8), mat(['#FFFFFF', '#FFE14A', '#55D8FF', '#8BF08A'][i % 4], { roughness: 0.4 }), g, [q * Math.cos(a), q * Math.sin(a), z])); s.rotation.z = i; } return { g };
}

// ---------- o cérebro com cara (centro em 0,0,0; cerca de 1 de raio) ----------
export function criarCerebro(k) {
  const { THREE, mat, malha, grupo } = k, g = grupo(), ge = new THREE.SphereGeometry(1, 150, 110); ge.rotateY(PI / 2); const P = ge.attributes.position, C = new Float32Array(P.count * 3), cA = new THREE.Color('#FF9DB8'), cB = new THREE.Color('#C94F7E'), c = new THREE.Color();
  for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), u = 5.2 * Math.abs(x) + 1.5 * Math.sin(3.7 * y + 1.3 * z) + 0.9 * Math.sin(6.1 * z + 2 * y), v = 5.6 * y + 1.3 * Math.sin(4.3 * x * Math.sign(x) + 2.1 * z), f = Math.abs(Math.sin(u + 0.9 * Math.sin(v))), d = (1 - f) ** 3, s = Math.exp(-((x / 0.06) ** 2)) * (y > -0.2 ? 1 : 0.3), r = 1 - 0.1 * d - 0.13 * s; P.setXYZ(i, x * r, y * r * 0.86 - (y < -0.5 ? 0.25 * (y + 0.5) : 0), z * r * 0.92); c.copy(cA).lerp(cB, Math.min(1, 0.9 * d + 0.8 * s)).toArray(C, i * 3); }
  ge.setAttribute('color', new THREE.BufferAttribute(C, 3)); ge.computeVertexNormals(); const massa = malha(ge, mat('#FFFFFF', { vertexColors: true, roughness: 0.5, emissive: new THREE.Color('#5A1030'), emissiveIntensity: 0.35 }), g);
  // a cara: olhos, sobrancelhas e três bocas
  const cara = grupo(g, [0, -0.06, 0]), esc = basicoEscuro(k), olhos = [-1, 1].map((l) => { const o = grupo(cara, [l * 0.33, 0.1, 0.84]); solta(malha(new THREE.SphereGeometry(0.21, 32, 24), mat('#FFFFFF', { roughness: 0.25 }), o)).scale.z = 0.55; const p = grupo(o, [-l * 0.03, 0, 0.1]); solta(malha(new THREE.SphereGeometry(0.1, 24, 18), esc, p)).scale.z = 0.5; solta(malha(new THREE.SphereGeometry(0.032, 14, 10), mat('#FFFFFF', { roughness: 0.2, emissive: new THREE.Color('#FFFFFF'), emissiveIntensity: 0.4 }), p, [0.035, 0.04, 0.045])); return { o, p }; });
  const sob = [-1, 1].map((l) => solta(malha(new THREE.CapsuleGeometry(0.045, 0.3, 6, 14), mat('#6B1F42', { roughness: 0.6 }), cara, [l * 0.34, 0.4, 0.9])));
  const arco = (a0, a1, r, y) => { const pts = Array.from({ length: 21 }, (_, i) => { const a = a0 + (a1 - a0) * i / 20; return new THREE.Vector3(r * Math.cos(a), y + 0.62 * r * Math.sin(a), 0.93 - 0.35 * (r * Math.cos(a)) ** 2); }); return solta(malha(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, 0.035, 10), esc, cara)); };
  const bocas = { malvado: arco(PI * 1.08, PI * 1.92, 0.3, -0.2), feliz: null, calmo: arco(PI * 1.2, PI * 1.8, 0.24, -0.16) }; const sh = new THREE.Shape(); sh.moveTo(-0.27, 0); sh.lineTo(0.27, 0); sh.absellipse(0, 0, 0.27, 0.27, 0, -PI, true); const bf = grupo(cara, [0, -0.24, 0.84]); solta(malha(new THREE.ExtrudeGeometry(sh, { depth: 0.07, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 3, curveSegments: 30 }), esc, bf)); const li = solta(malha(new THREE.SphereGeometry(0.13, 22, 16), mat('#FF5570', { roughness: 0.4 }), bf, [0, -0.17, 0.07])); li.scale.set(1.2, 0.7, 0.35); bocas.feliz = bf;
  const expr = (n) => { for (const [q, b] of Object.entries(bocas)) b.visible = q === n; sob.forEach((s, i) => { const l = i ? 1 : -1; s.rotation.z = PI / 2 + l * (n === 'malvado' ? 0.42 : n === 'feliz' ? -0.07 : 0); s.position.y = n === 'malvado' ? 0.36 : n === 'feliz' ? 0.45 : 0.4; }); }; expr('calmo');
  return { g, massa, cara, olhos, expr };
}
const basicoEscuro = (k) => k.mat('#2A0E2E', { roughness: 0.35 });

// um braço fino com mão (do ombro em 0 até a mão em p), para o cérebro
export function criarBraco(k, p, cor = '#F07FA4') {
  const { THREE, mat, malha, grupo } = k, g = grupo(), m = mat(cor, { roughness: 0.6 }), a = new THREE.Vector3(...p), c = new THREE.Vector3(a.x * 0.5, a.y * 0.5 - 0.16, a.z * 0.5); solta(malha(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(new THREE.Vector3(), c, a), 24, 0.06, 12), m, g)); solta(malha(new THREE.SphereGeometry(0.12, 22, 16), mat('#FFFFFF', { roughness: 0.5 }), g, p)); return g;
}

// ---------- o relógio de ponteiros que corre ----------
export function criarRelogio(k) {
  const { THREE, mat, basico, malha, tela, grupo } = k, g = grupo(); solta(malha(new THREE.TorusGeometry(0.5, 0.07, 20, 72), mat('#FF4B5C', { roughness: 0.35 }), g)); const f = solta(malha(new THREE.CircleGeometry(0.49, 64), basico('#FFFFFF', { map: tela(512, 512, (c) => { c.fillStyle = '#FFFFFF'; c.fillRect(0, 0, 512, 512); c.translate(256, 256); for (let i = 0; i < 12; i++) { c.save(); c.rotate(i * PI / 6); c.fillStyle = '#2A1660'; c.fillRect(i % 3 ? -7 : -11, -226, i % 3 ? 14 : 22, i % 3 ? 40 : 62); c.restore(); } }) }), g, [0, 0, 0.0]));
  for (const l of [-1, 1]) { const s = solta(malha(new THREE.SphereGeometry(0.15, 24, 14, 0, 2 * PI, 0, PI / 2), mat('#FFC93A', { roughness: 0.3 }), g, [l * 0.36, 0.46, -0.02])); s.rotation.z = -l * 0.65; }
  const pont = (w, h, cor, z) => { const p = grupo(g, [0, 0, z]); solta(malha(bloco(THREE, w, h, 0.02, 0.01), basico(cor), p, [0, h / 2 - 0.04, 0])); return p; }, hora = pont(0.06, 0.28, '#2A1660', 0.03), minuto = pont(0.045, 0.42, '#E0213A', 0.055); solta(malha(new THREE.SphereGeometry(0.05, 16, 12), mat('#2A1660'), g, [0, 0, 0.06])); return { g, hora, minuto };
}

// ---------- o medidor vertical (dopamina, doçura) ----------
export function criarMedidor(k, nome, cor, h = 1.7) {
  const { THREE, mat, basico, malha, tela, grupo } = k, g = grupo(); malha(bloco(THREE, 0.4, h + 0.14, 0.16, 0.08), mat('#FFFFFF', { roughness: 0.4 }), g, [0, h / 2, 0]); solta(malha(bloco(THREE, 0.27, h, 0.04, 0.02), mat('#241A66', { roughness: 0.8 }), g, [0, h / 2, 0.08])); const b = solta(malha(bloco(THREE, 0.23, 1, 0.05, 0.02), mat(cor, { roughness: 0.4, emissive: new THREE.Color(cor), emissiveIntensity: 0.45 }), g, [0, 0, 0.095]));
  const pl = cartao(k, 1.16, 0.28, '#2A1A78', (c, W, H) => { c.fillStyle = '#2A1A78'; c.fillRect(0, 0, W, H); escreve(c, nome, W / 2, H / 2 + 4, 88, W - 36, '#FFFFFF'); }, { d: 0.06 }); pl.g.position.set(0, h + 0.26, 0.05); g.add(pl.g); pl.g.traverse(solta); const nivel = (u) => { const q = Math.max(0.02, u) * (h - 0.06); b.scale.y = q; b.position.y = 0.03 + q / 2; }; nivel(0); return { g, nivel, m: b.material };
}

// ---------- o tijolo mordido: uma placa com 0, 1, 2 ou 3 mordidas na borda de cima ----------
export function criarTijolo(k) {
  const { THREE, mat, malha, tela, grupo } = k, g = grupo(), W = 1.02, H = 0.5, D = 0.2, tx = tela(512, 256, (c) => tijolos(c, 512, 256, 128, 64)); tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.repeat.set(0.98, 1.96); const mF = mat('#FFFFFF', { map: tx, roughness: 0.9 }), mL = mat('#D98E6A', { roughness: 0.95 });
  const forma = (n) => { const s = new THREE.Shape(); s.moveTo(-W / 2, -H / 2); s.lineTo(W / 2, -H / 2); s.lineTo(W / 2, H / 2); const B = [[0, 0.115], [0.29, 0.115], [-0.29, 0.115]].slice(0, n).sort((a, b) => b[0] - a[0]); for (const [x, r] of B) { s.lineTo(x + r, H / 2); s.absarc(x, H / 2, r, 0, PI, true); } s.lineTo(-W / 2, H / 2); s.closePath(); return new THREE.ExtrudeGeometry(s, { depth: D, bevelEnabled: false, curveSegments: 20 }); };
  const fases = [0, 1, 2, 3].map((n) => { const m = malha(forma(n), [mF, mL], g, [0, 0, -D / 2]); return m; }); return { g, fases, H, D };
}
const tijolos = (c, W, H, w, h) => { c.fillStyle = '#E9C9B0'; c.fillRect(0, 0, W, H); for (let y = 0; y * h < H; y++) for (let x = -1; x * w < W; x++) { c.fillStyle = ['#C4472F', '#B53D28', '#CF5238'][(x * 5 + y * 3 + 9) % 3]; c.fillRect(x * w + (y % 2) * w / 2 + 4, y * h + 4, w - 8, h - 8); } };
// o muro de trás, com o buraco de onde o pedaço saiu
export function criarMuro(k) {
  const { THREE, mat, basico, malha, tela, grupo } = k, g = grupo(), tx = tela(512, 512, (c) => tijolos(c, 512, 512, 128, 64)); tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.repeat.set(4.4, 3.4); malha(new THREE.PlaneGeometry(9, 7), mat('#FFFFFF', { map: tx, roughness: 0.95 }), g, [0, 3.5, 0]);
  const s = new THREE.Shape(), N = 11; for (let i = 0; i <= N * 8; i++) { const a = i / (N * 8) * 2 * PI, r = 0.5 - 0.07 * Math.abs(Math.cos(a * N / 2)); s[i ? 'lineTo' : 'moveTo'](1.15 * r * Math.cos(a), r * Math.sin(a)); } const furo = (x, y, e) => { const f = solta(malha(new THREE.ShapeGeometry(s, 8), basico('#2A0F1E'), g, [x, y, 0.012])); f.scale.setScalar(e); const b = solta(malha(new THREE.ShapeGeometry(s, 8), basico('#F0C6A6'), g, [x, y, 0.006])); b.scale.setScalar(e * 1.14); return [f, b]; }; const furos = [furo(-1.1, 2.2, 0.95), furo(1.16, 1.95, 0.85), furo(-1.25, 1.1, 0.55)]; malha(new THREE.PlaneGeometry(12, 9), mat('#33267E', { roughness: 0.9 }), g, [0, 0, 4]).rotation.x = -PI / 2; malha(bloco(THREE, 9, 0.62, 0.1, 0.03), mat('#2B2372', { roughness: 0.8 }), g, [0, 0.31, 0.06]); return { g, furos };
}

// ---------- a língua com as papilas ----------
export function criarLingua(k) {
  const { THREE, mat, malha, grupo } = k, g = grupo(), s = new THREE.Shape(); s.moveTo(-0.72, 0.95); s.bezierCurveTo(-0.86, 0.1, -0.78, -0.95, 0, -1.02); s.bezierCurveTo(0.78, -0.95, 0.86, 0.1, 0.72, 0.95); s.bezierCurveTo(0.4, 1.12, -0.4, 1.12, -0.72, 0.95);
  malha(new THREE.ExtrudeGeometry(s, { depth: 0.2, bevelEnabled: true, bevelSize: 0.1, bevelThickness: 0.1, bevelSegments: 8, curveSegments: 40 }), mat('#F2577A', { roughness: 0.45 }), g, [0, 0, -0.2]); const sul = solta(malha(new THREE.CapsuleGeometry(0.022, 1.3, 6, 12), mat('#C43A5E', { roughness: 0.6 }), g, [0, -0.02, 0.1])); sul.scale.z = 0.5;
  const pap = []; for (let y = 0; y < 6; y++) for (let x = 0; x < 3; x++) for (const l of [-1, 1]) { const px = l * (0.17 + x * 0.2), py = 0.74 - y * 0.3; if ((px / 0.74) ** 2 + (Math.min(0, py + 0.05) / 0.93) ** 2 > 0.82) continue; const m = mat('#B8456A', { roughness: 0.4, emissive: new THREE.Color('#FFB020'), emissiveIntensity: 0 }), e = solta(malha(new THREE.SphereGeometry(0.068, 20, 14), m, g, [px, py, 0.1])); e.scale.z = 0.7; pap.push({ e, m, d: Math.hypot(px, py + 0.9) }); } return { g, pap };
}

// ---------- a moldura do espelho (a pessoa é o reflexo) ----------
export function criarEspelho(k) {
  const { THREE, mat, malha, grupo } = k, g = grupo(), R = 1.18, aro = solta(malha(new THREE.TorusGeometry(R, 0.12, 24, 90), mat('#FFC23A', { roughness: 0.35, metalness: 0.1 }), g)); aro.scale.y = 1.12; const fu = malha(new THREE.CircleGeometry(R, 72), mat('#BFE9FF', { roughness: 0.4, emissive: new THREE.Color('#5FB0E0'), emissiveIntensity: 0.3 }), g, [0, 0, -1.25]); fu.scale.set(1.1, 1.23, 1); const lamps = []; for (let i = 0; i < 12; i++) { const a = i * PI / 6 + PI / 12; lamps.push(solta(malha(new THREE.SphereGeometry(0.075, 20, 14), mat('#FFF8DC', { emissive: new THREE.Color('#FFE9A0'), emissiveIntensity: 0.8 }), g, [R * Math.cos(a), 1.12 * R * Math.sin(a), 0.12]))); } return { g, aro, lamps };
}

// ---------- a bateria ----------
export function criarBateria(k) {
  const { THREE, mat, malha, grupo } = k, g = grupo(); malha(bloco(THREE, 1.06, 1.9, 0.5, 0.14), mat('#FFFFFF', { roughness: 0.35 }), g, [0, 0.95, 0]); malha(bloco(THREE, 0.42, 0.18, 0.3, 0.05), mat('#8E86C8', { roughness: 0.4 }), g, [0, 1.97, 0]); solta(malha(bloco(THREE, 0.86, 1.68, 0.05, 0.02), mat('#241A66', { roughness: 0.8 }), g, [0, 0.95, 0.25])); const barras = Array.from({ length: 5 }, (_, i) => solta(malha(bloco(THREE, 0.74, 0.27, 0.07, 0.03), mat('#FFFFFF', { roughness: 0.4, emissive: new THREE.Color('#000000') }), g, [0, 0.31 + i * 0.32, 0.275]))); return { g, barras };
}

// ---------- o alvo e o dardo (a ponta do dardo em 0,0,0, voando para -z) ----------
export function criarAlvo(k) {
  const { THREE, mat, malha, grupo } = k, g = grupo(); [[0.82, '#FFFFFF'], [0.66, '#E5213E'], [0.5, '#FFFFFF'], [0.34, '#E5213E'], [0.17, '#FFD23C']].forEach(([r, c], i) => { const d = solta(malha(new THREE.CylinderGeometry(r, r, 0.12, 64), mat(c, { roughness: 0.6 }), g, [0, 0, i * 0.014])); d.rotation.x = PI / 2; });
  const dardo = grupo(); const p = solta(malha(new THREE.ConeGeometry(0.03, 0.18, 16), mat('#C8CCE0', { roughness: 0.3 }), dardo, [0, 0, 0.09])); p.rotation.x = -PI / 2; const c = solta(malha(new THREE.CylinderGeometry(0.045, 0.045, 0.34, 18), mat('#2A1A78', { roughness: 0.4 }), dardo, [0, 0, 0.35])); c.rotation.x = PI / 2; for (let i = 0; i < 4; i++) { const a = solta(malha(bloco(THREE, 0.17, 0.02, 0.24, 0.008), mat('#21C36B', { roughness: 0.5 }), dardo, [0.085 * Math.cos(i * PI / 2), 0.085 * Math.sin(i * PI / 2), 0.56])); a.rotation.z = i * PI / 2; } return { g, dardo, face: 0.06 + 4 * 0.014 };
}

// ---------- a balança: a plataforma no chão e o mostrador de ponteiro ----------
export function criarBalanca(k) {
  const { THREE, mat, basico, malha, tela, grupo } = k, g = grupo(); malha(bloco(THREE, 1.5, 0.16, 1.2, 0.06), mat('#6D4BE0', { roughness: 0.4 }), g, [0, 0.08, 0]); solta(malha(bloco(THREE, 1.3, 0.03, 1.0, 0.01), mat('#3A2F92', { roughness: 0.8 }), g, [0, 0.165, 0])); malha(bloco(THREE, 0.16, 2.3, 0.16, 0.05), mat('#F4F0FF', { roughness: 0.4 }), g, [1.0, 1.15, -0.42]); solta(malha(bloco(THREE, 0.5, 0.14, 0.3, 0.05), mat('#6D4BE0', { roughness: 0.4 }), g, [0.86, 0.08, -0.42]));
  const m = grupo(g, [1.0, 2.5, -0.3]); solta(malha(new THREE.TorusGeometry(0.56, 0.07, 18, 64), mat('#6D4BE0', { roughness: 0.4 }), m)); solta(malha(new THREE.CircleGeometry(0.55, 64), basico('#FFFFFF', { map: tela(512, 512, (c) => { c.fillStyle = '#FFFFFF'; c.fillRect(0, 0, 512, 512); c.translate(256, 290); c.lineWidth = 50; const A = ['#22B866', '#9AD23C', '#FFC93A', '#FF8A3D', '#E5213E']; A.forEach((q, i) => { c.strokeStyle = q; c.beginPath(); c.arc(0, 0, 175, PI * (1.02 + i * 0.192), PI * (1.02 + (i + 1) * 0.192)); c.stroke(); }); escreve(c, 'PESO', 0, 120, 84, 300, '#2A1660'); }) }), m, [0, 0, 0.0])); const p = grupo(m, [0, -0.07, 0.03]); solta(malha(bloco(THREE, 0.04, 0.44, 0.02, 0.01), basico('#2A1660'), p, [0, 0.2, 0])); solta(malha(new THREE.SphereGeometry(0.055, 16, 12), mat('#2A1660'), m, [0, -0.07, 0.03]));
  const s = new THREE.Shape(); s.moveTo(0, -0.42); s.lineTo(0.36, -0.02); s.lineTo(0.15, -0.02); s.lineTo(0.15, 0.42); s.lineTo(-0.15, 0.42); s.lineTo(-0.15, -0.02); s.lineTo(-0.36, -0.02); s.closePath(); const seta = solta(malha(new THREE.ExtrudeGeometry(s, { depth: 0.1, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 3 }), mat('#22B866', { roughness: 0.4, emissive: new THREE.Color('#0B5A2C'), emissiveIntensity: 0.5 }), g)); return { g, pont: p, seta, mostrador: m };
}

// ---------- o cubo de açúcar e o frasco com alerta ----------
export function criarCubo(k, l = 0.62) {
  const { THREE, mat, malha, tela, grupo } = k, g = grupo(), tx = tela(256, 256, (c) => { c.fillStyle = '#F7F4FF'; c.fillRect(0, 0, 256, 256); for (let i = 0; i < 1500; i++) { c.fillStyle = i % 3 ? 'rgba(160,150,210,0.28)' : '#FFFFFF'; c.fillRect(256 * hash(i), 256 * hash(i * 3.3), 5, 5); } }); malha(bloco(THREE, l, l, l, 0.05), mat('#FFFFFF', { map: tx, roughness: 0.7, emissive: new THREE.Color('#6A62A0'), emissiveIntensity: 0.25 }), g); return { g };
}
export function criarFrasco(k) {
  const { THREE, mat, malha, tela, grupo } = k, g = grupo(); const P = [[0.001, -0.5], [0.36, -0.5], [0.4, -0.46], [0.4, 0.16], [0.3, 0.3], [0.17, 0.38], [0.17, 0.54], [0.001, 0.54]].map(([x, y]) => new THREE.Vector2(x, y)); malha(new THREE.LatheGeometry(P, 56), mat('#8A35E0', { roughness: 0.25, emissive: new THREE.Color('#3A0F80'), emissiveIntensity: 0.5 }), g); malha(new THREE.CylinderGeometry(0.22, 0.22, 0.2, 40), mat('#2A1660', { roughness: 0.5 }), g, [0, 0.645, 0]);
  const t = new THREE.Shape(); t.moveTo(0, 0.25); t.lineTo(0.26, -0.19); t.lineTo(-0.26, -0.19); t.closePath(); solta(malha(new THREE.ExtrudeGeometry(t, { depth: 0.03, bevelEnabled: true, bevelSize: 0.035, bevelThickness: 0.015, bevelSegments: 3 }), mat('#FFD23C', { roughness: 0.4 }), g, [0, -0.13, 0.4])); solta(malha(bloco(THREE, 0.06, 0.19, 0.02, 0.01), mat('#2A1660'), g, [0, -0.1, 0.455])); solta(malha(new THREE.SphereGeometry(0.036, 14, 10), mat('#2A1660'), g, [0, -0.255, 0.45])); return { g };
}

// ---------- o sinal de proibido, o "Z" e o coração de energia ----------
export function criarProibido(k, r = 0.78) {
  const { THREE, mat, malha, grupo } = k, g = grupo(), m = mat('#F01E3C', { roughness: 0.35, emissive: new THREE.Color('#70081A'), emissiveIntensity: 0.5 }); solta(malha(new THREE.TorusGeometry(r, 0.11, 20, 72), m, g)); const b = solta(malha(bloco(THREE, 2 * r - 0.06, 0.2, 0.14, 0.06), m, g)); b.rotation.z = -PI / 4; return { g };
}
export function criarZ(k, e = 1) {
  const { THREE, mat, malha } = k, s = new THREE.Shape(); [[-0.2, 0.25], [0.2, 0.25], [0.2, 0.15], [-0.04, -0.15], [0.2, -0.15], [0.2, -0.25], [-0.2, -0.25], [-0.2, -0.15], [0.04, 0.15], [-0.2, 0.15]].forEach(([x, y], i) => s[i ? 'lineTo' : 'moveTo'](x * e, y * e)); s.closePath(); return solta(malha(new THREE.ExtrudeGeometry(s, { depth: 0.08, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2 }), mat('#5B3FE8', { roughness: 0.4, emissive: new THREE.Color('#3A1FC0'), emissiveIntensity: 0.5 })));
}

// ---------- bolinhas soltas (suor, migalhas, açúcar, brilho): opacas, para não piscar ----------
export function criarContas(k, MAX = 400) {
  const { THREE, mat } = k, me = new THREE.InstancedMesh(new THREE.SphereGeometry(1, 14, 10), mat('#FFFFFF', { roughness: 0.35, emissive: new THREE.Color('#3A3A44') }), MAX), o = new THREE.Object3D(), c = new THREE.Color(); me.frustumCulled = false; me.userData.encaixe = true; me.instanceMatrix.setUsage(THREE.DynamicDrawUsage); me.setColorAt(0, c); let n = 0;
  return { me, zera: () => { n = 0; }, poe: (x, y, z, r, cor, sy = 1) => { if (n >= MAX || r < 0.004) return; o.position.set(x, y, z); o.scale.set(r, r * sy, r); o.updateMatrix(); me.setMatrixAt(n, o.matrix); me.setColorAt(n, c.set(cor)); n++; }, fecha: () => { me.count = n; me.visible = n > 0; me.instanceMatrix.needsUpdate = true; me.instanceColor.needsUpdate = true; } };
}

// ---------- coisas coladas na tela: o carimbo de uma ou duas linhas e o contador de dias ----------
const naTela = (k, tx, prop, ordem) => { const { THREE, malha } = k, m = new THREE.MeshBasicMaterial({ map: tx, transparent: true, depthTest: false, depthWrite: false, fog: false, toneMapped: false }), me = solta(malha(new THREE.PlaneGeometry(1, prop), m)); me.renderOrder = ordem; me.frustumCulled = false; return { me, m }; };
export function criarCarimbo2(k, linhas, cor) {
  const W = 1200, H = linhas.length > 1 ? 560 : 330; return { ...naTela(k, k.tela(W, H, (c) => { c.fillStyle = cor; c.beginPath(); c.roundRect(10, 10, W - 20, H - 20, 46); c.fill(); c.lineWidth = 16; c.strokeStyle = '#FFFFFF'; c.beginPath(); c.roundRect(34, 34, W - 68, H - 68, 30); c.stroke(); linhas.forEach((s, i) => escreve(c, s, W / 2, linhas.length > 1 ? [190, 395][i] : H / 2 + 8, linhas.length > 1 ? [190, 200][i] : 190, W - 150, '#FFFFFF')); }), H / W, 50), prop: H / W };
}
export function criarContador(k) {
  const { THREE, malha, tela, grupo } = k, g = grupo(), W = 900, H = 250, fundo = naTela(k, tela(W, H, (c) => { c.fillStyle = '#1E1560'; c.beginPath(); c.roundRect(4, 4, W - 8, H - 8, 54); c.fill(); c.lineWidth = 10; c.strokeStyle = '#FFFFFF'; c.stroke(); }), H / W, 40); g.add(fundo.me);
  const faces = {}, face = (s) => (faces[s] ??= (() => { const f = naTela(k, tela(820, 160, (c) => escreve(c, s, 410, 86, 150, 800, '#FFFFFF')), 160 / 820, 42); f.me.scale.setScalar(820 / W); f.me.position.y = 0.035; g.add(f.me); return f.me; })());
  for (let i = 1; i <= 30; i++) face(`DIA ${i}`); for (const s of ['DIAS 1 A 3', 'DIAS 7 A 10', 'QUANTOS DIAS?']) face(s);
  const cel = Array.from({ length: 30 }, (_, i) => { const m = new THREE.MeshBasicMaterial({ color: '#4A3FA8', transparent: true, depthTest: false, depthWrite: false, fog: false, toneMapped: false }), me = solta(malha(new THREE.PlaneGeometry(0.022, 0.042), m, g, [-0.4205 + i * 0.029, -0.083, 0])); me.renderOrder = 42; me.frustumCulled = false; return m; });
  return { g, mostra: (s) => { for (const [n, f] of Object.entries(faces)) f.visible = n === s; }, cel };
}
