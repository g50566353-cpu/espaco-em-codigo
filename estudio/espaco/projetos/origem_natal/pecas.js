// As peças do vídeo "A origem do Natal": só a construção (sem tempo). Quem anima é o extra.js. Tudo em metros.
import { RoundedBoxGeometry } from '/motor3d/node_modules/three/examples/jsm/geometries/RoundedBoxGeometry.js';
const PI = Math.PI;
export const bloco = (THREE, w, h, d, r = 0.1, seg = 3) => new RoundedBoxGeometry(w, h, d, seg, Math.min(r, w / 2.01, h / 2.01, d / 2.01));

// ---------- o estábulo de madeira com telhado de palha e a manjedoura ----------
export function criarEstabulo(k) {
  const { THREE, mat, malha, caixa, tela, grupo } = k;
  const g = grupo(), mM = mat('#A8652E', { roughness: 0.8 }), mE = mat('#7C4420', { roughness: 0.85 });
  const palha = tela(512, 256, (c, w, h) => { c.fillStyle = '#E9B548'; c.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { c.strokeStyle = ['#FFD873', '#C98B25', '#F4C455'][i % 3]; c.lineWidth = 3; const x = (i * 71) % w, y = (i * 37) % h; c.beginPath(); c.moveTo(x, y); c.lineTo(x + (i % 7) - 3, y + 42); c.stroke(); } });
  palha.wrapS = palha.wrapT = THREE.RepeatWrapping; const mP = mat('#FFFFFF', { map: palha, roughness: 1 });
  const W = 4.6, D = 2.6, H = 2.5;
  for (const x of [-W / 2, W / 2]) for (const z of [-D / 2, D / 2]) caixa(x - 0.13, x + 0.13, 0, H, z - 0.13, z + 0.13, mE, g);
  for (let i = 0; i < 12; i++) { const x = -W / 2 + W * (i + 0.5) / 12; caixa(x - 0.18, x + 0.18, 0, H, -D / 2 - 0.05, -D / 2 + 0.03, i % 2 ? mM : mE, g); }
  caixa(-W / 2 - 0.2, W / 2 + 0.2, H - 0.05, H + 0.17, D / 2 - 0.13, D / 2 + 0.13, mE, g);
  for (const s of [-1, 1]) { const t = malha(bloco(THREE, W / 2 + 0.95, 0.26, D + 0.9, 0.1), mP, g, [s * (W / 4 + 0.12), H + 0.75, 0]); t.rotation.z = -s * 0.47; }
  const tri = new THREE.Shape(); tri.moveTo(-W / 2, 0); tri.lineTo(W / 2, 0); tri.lineTo(0, 1.17); tri.closePath(); malha(new THREE.ShapeGeometry(tri), mat('#8D5226', { side: THREE.DoubleSide }), g, [0, H + 0.12, D / 2 - 0.05]);
  malha(new THREE.CircleGeometry(2.6, 40), mP, g, [0, 0.03, 0.2]).rotation.x = -PI / 2;
  // a manjedoura
  const mj = grupo(g, [0, 0, 0.75]);
  for (const s of [-1, 1]) { const p = malha(bloco(THREE, 1.3, 0.42, 0.09, 0.03), mM, mj, [0, 0.66, s * 0.36]); p.rotation.x = s * 0.4; for (const x of [-0.5, 0.5]) { const q = malha(bloco(THREE, 0.1, 1.0, 0.1, 0.02), mE, mj, [x, 0.4, 0]); q.rotation.x = s * 0.62; } }
  const pal = malha(new THREE.SphereGeometry(0.62, 28, 16), mP, mj, [0, 0.7, 0]); pal.scale.set(1.02, 0.34, 0.6);
  for (let i = 0; i < 40; i++) { const c = malha(new THREE.CylinderGeometry(0.012, 0.012, 0.42, 5), mP, mj, [Math.sin(i * 7.1) * 0.52, 0.78 + 0.08 * Math.sin(i * 3), Math.cos(i * 5.3) * 0.28]); c.rotation.set(Math.sin(i * 2.3), i, Math.cos(i * 4.1)); }
  // o menino, enrolado num pano, com a luz em volta
  const jesus = grupo(mj, [0, 0.98, 0.06]), mPano = mat('#FFFFFF', { roughness: 0.7, emissive: new THREE.Color('#FFF2D0'), emissiveIntensity: 0.25 }), mPele = mat('#D9935F', { roughness: 0.6, emissive: new THREE.Color('#2A1608') });
  const corpo = malha(new THREE.CapsuleGeometry(0.17, 0.4, 10, 24), mPano, jesus, [0.12, 0, 0]); corpo.rotation.z = PI / 2;
  const cab = malha(new THREE.SphereGeometry(0.175, 28, 20), mPele, jesus, [-0.32, 0.07, 0.02]); const touca = malha(new THREE.SphereGeometry(0.195, 28, 16, 0, 2 * PI, 0, PI * 0.5), mPano, jesus, [-0.33, 0.08, 0.0]); touca.rotation.z = 0.9;
  const mO = mat('#2A1608'); for (const s of [-1, 1]) { const o = malha(new THREE.TorusGeometry(0.032, 0.009, 6, 12, PI), mO, jesus, [-0.32 + s * 0.06, 0.08, 0.19]); o.rotation.z = PI; } const r = malha(new THREE.TorusGeometry(0.04, 0.009, 6, 12, PI), mO, jesus, [-0.32, 0.02, 0.19]); r.rotation.z = PI;
  for (let i = 0; i < 3; i++) malha(new THREE.TorusGeometry(0.176, 0.013, 6, 26), mat('#E8C987'), jesus, [0.0 + i * 0.13, 0, 0]).rotation.y = PI / 2;
  return { g, mj, jesus };
}

// ---------- a estrela de Belém, com cauda ----------
export function criarEstrela(k) {
  const { THREE, malha, basico, grupo } = k; const g = grupo(), s = new THREE.Shape();
  for (let i = 0; i < 16; i++) { const a = i / 16 * 2 * PI + PI / 2, r = i % 2 ? 0.2 : i % 4 ? 0.48 : 0.86; i ? s.lineTo(r * Math.cos(a), r * Math.sin(a)) : s.moveTo(r * Math.cos(a), r * Math.sin(a)); } s.closePath();
  const e = new THREE.ExtrudeGeometry(s, { depth: 0.1, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2 }); malha(e, basico('#FFF3B0'), g);
  const cauda = malha(new THREE.ConeGeometry(0.3, 3.4, 24, 1, true), basico('#FFE07A', { transparent: true, opacity: 0.4, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }), g, [-1.35, 1.05, 0]); cauda.rotation.z = 0.91; return { g, cauda };
}

// ---------- a árvore: camadas de pinheiro, maçãs, velas, bolas e a estrela no topo ----------
export function criarArvore(k, maca) {
  const { THREE, mat, basico, malha, cil, grupo } = k; const g = grupo(), mV = [mat('#1FA34A', { roughness: 0.8 }), mat('#17893C', { roughness: 0.85 })];
  cil(0.28, 0.9, 'y', mat('#7C4420', { roughness: 0.9 }), g, [0, 0.45, 0], 18); malha(bloco(THREE, 1.1, 0.6, 1.1, 0.12), mat('#D8323A', { roughness: 0.6 }), g, [0, 0.3, 0]);
  const N = 6; for (let i = 0; i < N; i++) { const R = 1.95 - i * 0.29, y = 1.1 + i * 0.76, ge = new THREE.ConeGeometry(R, 1.45, 44, 5, true), p = ge.attributes.position; for (let j = 0; j < p.count; j++) { const x = p.getX(j), z = p.getZ(j), yy = p.getY(j), a = Math.atan2(z, x), q = (0.72 - yy) / 1.45, b = 1 + 0.12 * q * Math.abs(Math.sin(a * 5.5 + i)); p.setXYZ(j, x * b, yy - 0.12 * q * Math.abs(Math.cos(a * 5.5 + i)), z * b); } ge.computeVertexNormals(); malha(ge, mV[i % 2], g, [0, y + 0.5, 0]); malha(new THREE.CircleGeometry(R * 0.98, 32), mV[1], g, [0, y - 0.2, 0]).rotation.x = PI / 2; }
  const pos = []; for (let i = 0; i < 44; i++) { const u = (i + 0.5) / 44, y = 1.05 + 4.1 * u, cam = Math.min(5, Math.floor((y - 0.9) / 0.76)), yb = 1.1 + cam * 0.76 - 0.22, q = 1 - (y - yb) / 1.45, r = (1.95 - cam * 0.29) * Math.max(0.12, q) + 0.06, a = i * 2.39996; pos.push([r * Math.cos(a), y, r * Math.sin(a)]); }
  const macas = grupo(g), luzes = grupo(g), bolas = [];
  pos.forEach((p, i) => { if (i % 2 === 0) { const m = maca.g.clone(true); m.position.set(...p); m.position.y -= 0.17; m.userData.s = m.scale.x; macas.add(m); m.userData.p = p; } else { const c = ['#FFD84A', '#FF5FA2', '#4FC3FF', '#FFFFFF'][(i >> 1) % 4], b = malha(new THREE.SphereGeometry(0.095, 16, 12), basico(c), luzes, p); bolas.push(b); } });
  const s = criarEstrela(k); s.cauda.visible = false; s.g.scale.setScalar(0.62); s.g.position.set(0, 6.15, 0); g.add(s.g);
  return { g, macas, luzes, bolas, estrela: s.g };
}

// ---------- o calendário de parede num cavalete; `folha(mes, dia)` desenha a página ----------
export function criarCalendario(k) {
  const { THREE, mat, basico, malha, caixa, cil, grupo } = k; const g = grupo(), mM = mat('#8D5226', { roughness: 0.7 });
  for (const s of [-1, 1]) { const p = malha(bloco(THREE, 0.14, 3.7, 0.14, 0.04), mM, g, [s * 0.95, 1.82, -0.2]); p.rotation.z = s * -0.09; } caixa(-1.15, 1.15, 0.72, 0.86, -0.22, 0.06, mM, g);
  malha(bloco(THREE, 2.4, 2.62, 0.12, 0.06), mat('#FFFFFF', { roughness: 0.6 }), g, [0, 2.2, 0]); for (let i = 0; i < 7; i++) malha(new THREE.TorusGeometry(0.075, 0.02, 8, 18), mat('#C9D3DE', { roughness: 0.3, metalness: 0.4 }), g, [-0.9 + i * 0.3, 3.52, 0.02]).rotation.y = PI / 2;
  const cv = document.createElement('canvas'); cv.width = 640; cv.height = 700; const c = cv.getContext('2d'), tx = new THREE.CanvasTexture(cv); let antes = null;
  const face = malha(new THREE.PlaneGeometry(2.28, 2.5), basico('#FFFFFF', { map: tx }), g, [0, 2.2, 0.068]);
  const folha = (mes, dia) => { const kk = mes + dia; if (kk === antes) return; antes = kk; c.fillStyle = '#FFFDF6'; c.fillRect(0, 0, 640, 700); c.fillStyle = '#E0262E'; c.fillRect(0, 0, 640, 176); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#FFFFFF'; c.font = '900 92px Arial, sans-serif'; c.fillText(mes, 320, 96); c.fillStyle = dia === '?' ? '#E0262E' : '#1E3557'; c.font = '900 410px Arial, sans-serif'; c.fillText(dia, 320, 456); tx.needsUpdate = true; };
  const vira = malha(new THREE.PlaneGeometry(2.28, 2.5), basico('#F4EEDD', { side: THREE.DoubleSide }), g); vira.geometry.translate(0, -1.25, 0); vira.position.set(0, 3.45, 0.09);
  return { g, face, folha, vira };
}

// ---------- a Bíblia aberta, num suporte ----------
export function criarBiblia(k) {
  const { THREE, mat, basico, malha, tela, grupo } = k; const g = grupo(), mM = mat('#8D5226', { roughness: 0.7 }), capa = mat('#7A1F2B', { roughness: 0.6 });
  malha(new THREE.CylinderGeometry(0.1, 0.14, 1.15, 18), mM, g, [0, 0.58, 0]); malha(new THREE.CylinderGeometry(0.42, 0.48, 0.12, 32), mM, g, [0, 0.06, 0]);
  const l = grupo(g, [0, 1.72, 0.16]); l.rotation.x = -0.3; const pag = (dir) => tela(400, 520, (c) => { c.fillStyle = '#FFF6DE'; c.fillRect(0, 0, 400, 520); c.fillStyle = '#5B4630'; if (!dir) { c.font = '900 60px Georgia, serif'; c.textAlign = 'center'; c.fillText('BÍBLIA', 200, 78); } for (let i = 0; i < 13; i++) for (let q = 0; q < 2; q++) c.fillRect(30 + q * 182, (dir ? 40 : 118) + i * (dir ? 36 : 30), 158 - ((i * 37 + q * 13) % 34), 11); });
  for (const s of [-1, 1]) { const m = grupo(l); m.rotation.y = s * -0.2; malha(bloco(THREE, 1.12, 1.5, 0.06, 0.02), capa, m, [s * 0.56, 0, -0.08]); malha(bloco(THREE, 1.04, 1.4, 0.12, 0.02), mat('#FFF6DE'), m, [s * 0.53, 0, 0]); malha(new THREE.PlaneGeometry(1.02, 1.36), basico('#FFFFFF', { map: pag(s > 0) }), m, [s * 0.53, 0, 0.064]); }
  return { g };
}

// ---------- o templo de Roma e o Sol ----------
export function criarTemplo(k) {
  const { THREE, mat, malha, caixa, cil, tela, basico, grupo } = k; const g = grupo(), m = mat('#FFF1DA', { roughness: 0.7 }), m2 = mat('#F1D9B4', { roughness: 0.8 }), W = 6.4;
  for (let i = 0; i < 3; i++) caixa(-W / 2 - 0.6 + i * 0.25, W / 2 + 0.6 - i * 0.25, i * 0.22, (i + 1) * 0.22, -1.8 + i * 0.1, 2.0 - i * 0.3, i % 2 ? m2 : m, g);
  for (let i = 0; i < 6; i++) { const x = -W / 2 + 0.3 + i * (W - 0.6) / 5; const c = new THREE.CylinderGeometry(0.27, 0.32, 3.2, 20); malha(c, m, g, [x, 2.26, 0.9]); caixa(x - 0.38, x + 0.38, 3.82, 4.02, 0.52, 1.28, m2, g); caixa(x - 0.38, x + 0.38, 0.62, 0.78, 0.52, 1.28, m2, g); }
  caixa(-W / 2 + 0.1, W / 2 - 0.1, 0.66, 4.0, -1.5, -0.2, mat('#C9564A', { roughness: 0.8 }), g); caixa(-W / 2 - 0.25, W / 2 + 0.25, 4.02, 4.62, -1.6, 1.35, m, g);
  const tx = tela(1024, 110, (c) => { c.fillStyle = '#FFF1DA'; c.fillRect(0, 0, 1024, 110); c.fillStyle = '#8C3B22'; c.font = '900 92px Georgia, serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('R O M A', 512, 60); }); malha(new THREE.PlaneGeometry(5, 0.54), basico('#FFFFFF', { map: tx }), g, [0, 4.32, 1.36]);
  const t = new THREE.Shape(); t.moveTo(-W / 2 - 0.4, 0); t.lineTo(W / 2 + 0.4, 0); t.lineTo(0, 1.35); t.closePath(); malha(new THREE.ExtrudeGeometry(t, { depth: 2.9, bevelEnabled: false }), m2, g, [0, 4.62, -1.55]);
  return { g };
}
export function criarSol(k) {
  const { THREE, basico, malha, grupo } = k; const g = grupo(), raios = grupo(g); malha(new THREE.SphereGeometry(1.0, 40, 28), basico('#FFC21E'), g).scale.z = 0.35; malha(new THREE.TorusGeometry(1.0, 0.07, 12, 60), basico('#FF9A1A'), g);
  for (let i = 0; i < 14; i++) { const a = i / 14 * 2 * PI, r = grupo(raios); r.rotation.z = a; malha(new THREE.ConeGeometry(0.17, i % 2 ? 0.55 : 0.85, 4), basico('#FFB31A'), r, [0, i % 2 ? 1.42 : 1.56, 0]); }
  const o = basico('#8C4A00'); for (const s of [-1, 1]) malha(new THREE.SphereGeometry(0.1, 14, 10), o, g, [s * 0.33, 0.14, 0.34]); const b = malha(new THREE.TorusGeometry(0.34, 0.05, 8, 24, PI), o, g, [0, -0.12, 0.35]); b.rotation.z = PI; return { g, raios };
}

// ---------- a casinha da janela, com lareira ----------
export function criarCasa(k) {
  const { THREE, mat, basico, malha, caixa, grupo } = k; const g = grupo(), mP = mat('#FFD9A0', { roughness: 0.85 }), mM = mat('#7C4420', { roughness: 0.8 }), mT = mat('#D9553A', { roughness: 0.8 }), W = 3.8, H = 2.7, D = 2.6;
  malha(bloco(THREE, W, H, D, 0.06), mP, g, [0, H / 2, 0]); for (const s of [-1, 1]) { caixa(s * W / 2 - 0.1, s * W / 2 + 0.1, 0, H, D / 2 - 0.08, D / 2 + 0.06, mM, g); const t = malha(bloco(THREE, W / 2 + 0.7, 0.2, D + 0.6, 0.06), mT, g, [s * (W / 4 + 0.08), H + 0.62, 0]); t.rotation.z = -s * 0.56; }
  const tri = new THREE.Shape(); tri.moveTo(-W / 2, 0); tri.lineTo(W / 2, 0); tri.lineTo(0, 1.18); tri.closePath(); malha(new THREE.ExtrudeGeometry(tri, { depth: D - 0.1, bevelEnabled: false }), mP, g, [0, H, -D / 2 + 0.05]);
  caixa(0.85, 1.4, H, H + 1.75, -0.5, 0.05, mat('#B0452E', { roughness: 0.9 }), g); caixa(0.78, 1.47, H + 1.7, H + 1.88, -0.57, 0.12, mM, g);
  // a janela aberta, acesa, à esquerda; a porta, à direita
  const jx = -0.72, jy = 1.55; malha(new THREE.PlaneGeometry(1.15, 1.15), basico('#FFCE5A'), g, [jx, jy, D / 2 + 0.012]); for (const [a, b, c, d] of [[-0.66, 0.66, 0.56, 0.68], [-0.72, 0.72, -0.7, -0.56], [-0.66, -0.55, -0.6, 0.6], [0.55, 0.66, -0.6, 0.6]]) caixa(jx + a, jx + b, jy + c, jy + d, D / 2, D / 2 + 0.16, mM, g);
  for (const s of [-1, 1]) { const f = grupo(g, [jx + s * 0.66, jy, D / 2 + 0.1]); f.rotation.y = -s * -0.55; malha(bloco(THREE, 0.6, 1.18, 0.07, 0.02), mat('#2E8B57', { roughness: 0.7 }), f, [s * 0.32, 0, 0]); }
  malha(bloco(THREE, 0.95, 1.85, 0.12, 0.05), mat('#2E8B57', { roughness: 0.7 }), g, [0.95, 0.93, D / 2 + 0.03]); malha(new THREE.SphereGeometry(0.06, 14, 10), mat('#FFC22E', { metalness: 0.3 }), g, [0.63, 0.92, D / 2 + 0.14]);
  return { g, janela: [jx, jy, D / 2 + 0.1] };
}

// ---------- o saquinho de ouro, o saco de presentes e os presentes ----------
export function criarSaquinho(k) {
  const { THREE, mat, malha, grupo } = k; const g = grupo(), m = mat('#B4672B', { roughness: 0.9 }), o = mat('#FFC61A', { roughness: 0.3, metalness: 0.25, emissive: new THREE.Color('#5A3A00') }); const c = malha(new THREE.SphereGeometry(0.24, 24, 18), m, g); c.scale.y = 0.95; malha(new THREE.CylinderGeometry(0.16, 0.09, 0.16, 18), m, g, [0, 0.27, 0]); malha(new THREE.TorusGeometry(0.1, 0.028, 8, 20), o, g, [0, 0.2, 0]).rotation.x = PI / 2;
  const d = malha(new THREE.CylinderGeometry(0.12, 0.12, 0.03, 24), o, g, [0, 0.0, 0.225]); d.rotation.x = PI / 2; for (const [x, z] of [[0.05, 0.02], [-0.06, 0.04], [0, -0.05]]) { const q = malha(new THREE.CylinderGeometry(0.08, 0.08, 0.025, 18), o, g, [x, 0.36, z]); q.rotation.set(1.2, x * 9, 0); } return { g };
}
export function criarPresente(k, w, h, c1, c2) { const { THREE, mat, malha, grupo } = k; const g = grupo(), m = mat(c1, { roughness: 0.6 }), f = mat(c2, { roughness: 0.4 }); malha(bloco(THREE, w, h, w, 0.04), m, g, [0, h / 2, 0]); malha(bloco(THREE, w * 1.03, h * 1.02, w * 0.2, 0.02), f, g, [0, h / 2, 0]); malha(bloco(THREE, w * 0.2, h * 1.02, w * 1.03, 0.02), f, g, [0, h / 2, 0]); for (const s of [-1, 1]) { const l = malha(new THREE.TorusGeometry(w * 0.17, w * 0.05, 8, 20), f, g, [s * w * 0.16, h + w * 0.12, 0]); l.rotation.y = 0.3 * s; } return g; }
export function criarSaco(k) { const { THREE, mat, malha, grupo } = k; const g = grupo(), m = mat('#C98A46', { roughness: 0.9 }); const c = malha(new THREE.SphereGeometry(0.62, 32, 22), m, g, [0, 0.58, 0]); c.scale.y = 1.05; malha(new THREE.CylinderGeometry(0.44, 0.34, 0.3, 28), m, g, [0, 1.2, 0]); const p = criarPresente(k, 0.36, 0.36, '#3C8DF0', '#FFD84A'); p.position.set(-0.13, 1.18, 0.05); p.rotation.z = 0.25; g.add(p); const q = criarPresente(k, 0.3, 0.4, '#E0262E', '#FFFFFF'); q.position.set(0.18, 1.2, 0); q.rotation.z = -0.3; g.add(q); return g; }

// ---------- a placa de caminho, que troca de lugar ----------
export function criarPoste(k) {
  const { THREE, mat, basico, malha, cil, grupo } = k; const g = grupo(), mM = mat('#7C4420', { roughness: 0.8 }); cil(0.08, 2.7, 'y', mM, g, [0, 1.35, 0], 16); malha(new THREE.SphereGeometry(0.13, 18, 14), mM, g, [0, 2.72, 0]);
  const q = grupo(g, [0, 2.2, 0.1]); malha(bloco(THREE, 2.3, 0.62, 0.12, 0.08), mat('#FFC22E', { roughness: 0.6 }), q); const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 240; const c = cv.getContext('2d'), tx = new THREE.CanvasTexture(cv); let antes; malha(new THREE.PlaneGeometry(2.16, 0.506), basico('#FFFFFF', { map: tx }), q, [0, 0, 0.065]);
  const escreve = (s) => { if (s === antes) return; antes = s; c.fillStyle = '#1E6B3C'; c.fillRect(0, 0, 1024, 240); c.fillStyle = '#FFFFFF'; let f = 170; do { c.font = `900 ${f}px Arial, sans-serif`; f -= 6; } while (c.measureText(s).width > 940); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(s, 512, 128); tx.needsUpdate = true; }; return { g, q, escreve };
}

// ---------- o moinho da Holanda ----------
export function criarMoinho(k) {
  const { THREE, mat, malha, caixa, grupo } = k; const g = grupo(), mB = mat('#FFF3E0', { roughness: 0.8 }), mR = mat('#C9402E', { roughness: 0.7 }), mM = mat('#7C4420', { roughness: 0.8 }); malha(new THREE.CylinderGeometry(1.0, 1.6, 5.2, 8), mB, g, [0, 2.6, 0]); malha(new THREE.ConeGeometry(1.25, 1.3, 8), mR, g, [0, 5.85, 0]); malha(bloco(THREE, 0.8, 1.5, 0.2, 0.05), mM, g, [0, 0.75, 1.45]);
  const h = grupo(g, [0, 5.0, 1.35]); malha(new THREE.SphereGeometry(0.24, 18, 14), mM, h); for (let i = 0; i < 4; i++) { const p = grupo(h); p.rotation.z = i * PI / 2 + 0.4; malha(bloco(THREE, 0.12, 3.3, 0.08, 0.02), mM, p, [0, 1.65, 0]); malha(bloco(THREE, 0.62, 2.5, 0.05, 0.02), mR, p, [0.34, 2.0, 0]); malha(bloco(THREE, 0.42, 0.7, 0.06, 0.02), mB, p, [0.34, 1.7, 0.01]); } return { g, h };
}

// ================= o figurino: roupas por cima das pessoas do pacote (nas medidas de cada modelo) =================
export function medir(k, v) {
  const { THREE } = k; v.raiz.updateMatrixWorld(true); const osso = v.peca('Cabeca'), inv = v.raiz.matrixWorld.clone().invert(), p = new THREE.Vector3().setFromMatrixPosition(osso.matrixWorld).applyMatrix4(inv); let cab, tronco;
  v.raiz.traverse((o) => { if (!o.isMesh) return; const n = o.name.normalize('NFC'); if (n === 'Cabeça' || n === 'Camiseta') { o.geometry.computeBoundingBox(); if (n === 'Camiseta') tronco = o.geometry.boundingBox.clone(); else cab = o.geometry.boundingBox.clone(); } });
  return { osso, pescoco: p.y, y1: cab.max.y - p.y, hx: cab.max.x, hz: cab.max.z, tx: tronco.max.x, tz: tronco.max.z, ty: tronco.max.y };
}
export const esconder = (v, re) => v.raiz.traverse((o) => { if (o.isMesh && re.test(o.name.normalize('NFC'))) o.visible = false; });
export function tunica(k, v, m, cor, { faixa, borda, abre = 1.32 } = {}) {
  const { THREE, mat, malha, grupo } = k; const g = grupo(v.raiz), mt = mat(cor, { roughness: 0.85 }), H = m.ty - 0.12, pts = [[m.tx * abre * 1.05, 0], [m.tx * abre, 0.06], [m.tx * 1.14, H * 0.45], [m.tx * 1.06, H * 0.82], [m.tx * 0.86, H * 0.98], [m.tx * 0.5, H]].map(([a, b]) => new THREE.Vector2(a, b));
  const t = malha(new THREE.LatheGeometry(pts, 48), mt, g, [0, 0.1, 0]); t.scale.z = (m.tz * 1.18) / m.tx; const anel = (y, r, c, e) => { const a = malha(new THREE.CylinderGeometry(r, r * 1.02, e, 48, 1, true), mat(c, { roughness: 0.6, side: THREE.DoubleSide }), g, [0, y, 0]); a.scale.z = t.scale.z * 1.01; return a; };
  if (faixa) anel(H * 0.5, m.tx * 1.15, faixa, 0.26); if (borda) anel(0.32, m.tx * abre * 1.02, borda, 0.42); return { g, mt };
}
export function veu(k, m, cor, desce = 0.55) {
  const { THREE, mat, malha, grupo } = k; const g = grupo(m.osso), mt = mat(cor, { roughness: 0.85 }), a = m.hx, b = m.hz, y = m.y1; malha(bloco(THREE, 2 * a + 0.5, 0.34, 2 * b + 0.42, 0.16), mt, g, [0, y + 0.18, -0.06]); malha(bloco(THREE, 2 * a + 0.5, y + desce + 0.2, 0.34, 0.16), mt, g, [0, (y - desce) / 2 + 0.1, -b - 0.12]); for (const s of [-1, 1]) malha(bloco(THREE, 0.24, y + desce + 0.2, 1.72 * b, 0.11), mt, g, [s * (a + 0.13), (y - desce) / 2 + 0.1, -0.2 * b]); return g;
}
export function barba(k, m, cor, { larg = 0.86, alt = 0.8, y = 0.02, prof = 0.36, curta = false } = {}) { const { THREE, mat, malha, grupo } = k; const g = grupo(m.osso), mt = mat(cor, { roughness: 0.95 }); for (const [x, yy, r] of [[0, y - 0.16, 1], [-0.42, y + 0.12, 0.72], [0.42, y + 0.12, 0.72], [-0.7, y + 0.42, 0.45], [0.7, y + 0.42, 0.45]].slice(0, curta ? 1 : 5)) { const e = malha(new THREE.SphereGeometry(1, 26, 18), mt, g, [x * m.hx * larg, yy, m.hz * 0.84]); e.scale.set(m.hx * larg * 0.62 * r, alt * r, prof * (0.7 + 0.3 * r)); } return g; }
export function mitra(k, m, cor, fita) {
  const { THREE, mat, malha, caixa, grupo } = k; const g = grupo(m.osso, [0, m.y1 - 0.12, 0]), w = m.hx * 0.92, h = 1.75, s = new THREE.Shape(); s.moveTo(-w, 0); s.lineTo(-w * 1.06, h * 0.5); s.quadraticCurveTo(-w * 0.6, h * 0.86, 0, h); s.quadraticCurveTo(w * 0.6, h * 0.86, w * 1.06, h * 0.5); s.lineTo(w, 0); s.closePath();
  const mt = mat(cor, { roughness: 0.6 }), mf = mat(fita, { roughness: 0.35, metalness: 0.2, emissive: new THREE.Color('#3A2600') }); for (const z of [0.3, -0.5]) { const e = new THREE.ExtrudeGeometry(s, { depth: 0.18, bevelEnabled: true, bevelSize: 0.04, bevelThickness: 0.04, bevelSegments: 2 }); malha(e, mt, g, [0, 0, z]).rotation.x = z > 0 ? -0.09 : 0.09; } caixa(-w * 1.05, w * 1.05, 0, 0.3, -0.62, 0.56, mf, g); caixa(-0.09, 0.09, 0.3, h * 0.86, 0.45, 0.53, mf, g); caixa(-0.36, 0.36, h * 0.5, h * 0.6, 0.44, 0.52, mf, g); return g;
}
export function gorro(k, osso, hx, hz, y) {
  const { THREE, mat, malha, grupo } = k; const g = grupo(osso, [0, y, 0]), v = mat('#E0202A', { roughness: 0.8 }), b = mat('#FFFFFF', { roughness: 0.95 }); const aba = malha(bloco(THREE, 2 * hx + 0.42, 0.48, 2 * hz + 0.42, 0.22), b, g, [0, 0, 0]);
  const pts = [[0, 0.1, 0], [0.05, 0.75, 0], [0.42, 1.25, 0], [1.02, 1.22, 0.05], [1.35, 0.72, 0.1]], cur = new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));
  for (let i = 0; i < 26; i++) { const u = i / 25, p = cur.getPoint(u), r = Math.max(0.16, (1 - Math.pow(u, 0.85)) * hx * 0.98); const e = malha(new THREE.SphereGeometry(r, 22, 16), v, g, [p.x, p.y + 0.05, p.z]); e.scale.z = 0.82; } malha(new THREE.IcosahedronGeometry(0.3, 3), b, g, [1.42, 0.5, 0.12]); return g;
}
export function cajado(k, pai, x, z, H, cor) { const { THREE, mat, malha, cil, grupo } = k; const g = grupo(pai, [x, 0, z]), m = mat(cor, { roughness: 0.4, metalness: 0.2, emissive: new THREE.Color('#2A1A00') }); malha(new THREE.CylinderGeometry(0.075, 0.075, H, 14), m, g, [0, H / 2, 0]); const t = malha(new THREE.TorusGeometry(0.42, 0.085, 12, 34, PI * 1.45), m, g, [0.42, H, 0]); t.rotation.z = -PI * 0.45; return g; }
