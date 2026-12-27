// O palco do vídeo: a rua e a casa cortada (sem a parede da frente), só a construção, sem tempo. Quem anima é o extra.js.
// Em metros; a casa fica na origem, a frente aberta olha para +z e a água do telhado com os painéis também.
import { bloco } from '../como_feita_tv/fabrica.js';
const PI = Math.PI;
// medidas que os capítulos usam (câmera, fios e registros)
export const CASA = {
  X0: -6.5, X1: 6.5, FUNDO: -3.6, PISO: 0.15, TETO: 3.3, DIV: 2.2,
  LAMP: [-2.9, 2.45, -1.7], INT: [0.86, 1.4, -3.5], QUADRO: [3.0, 2.05, -3.45], INV: [4.35, 2.15, -3.4], BAT: [4.35, 0.8, -3.35], CAIXA: [5.75, 2.2, -3.4],
  TEL: [0, 4.275, -0.55], TETA: 0.849, POSTE: [9.36, 6.86, -3.6],
};
export const COR = { cc: '#FFC22E', ca: '#29D3FF', ion: '#3CF08A' };

// ---------- um fio com luz andando dentro: u = até onde está aceso (0 a 1), t = tempo, sentido = 1 ou -1 (0: vai e volta) ----------
export function criarFio(k, pai, pontos, cor, raio = 0.045, passo = 0.42) {
  const { THREE, mat, basico, malha } = k, V = (p) => (p.isVector3 ? p : new THREE.Vector3(...p)), curva = new THREE.CurvePath(), ps = pontos.map(V);
  // cantos arredondados: a linha quebrada com uma curva curta em cada esquina
  const fim = []; for (let i = 0; i < ps.length; i++) { if (i === 0 || i === ps.length - 1) { fim.push(ps[i]); continue; } const a = ps[i - 1], b = ps[i], c = ps[i + 1], r = Math.min(0.14, a.distanceTo(b) / 2.2, b.distanceTo(c) / 2.2); const e = b.clone().add(a.clone().sub(b).setLength(r)), s = b.clone().add(c.clone().sub(b).setLength(r)); const q = new THREE.QuadraticBezierCurve3(e, b, s); for (let j = 0; j <= 6; j++) fim.push(q.getPoint(j / 6)); }
  for (let i = 1; i < fim.length; i++) if (fim[i].distanceTo(fim[i - 1]) > 1e-4) curva.add(new THREE.LineCurve3(fim[i - 1], fim[i]));
  const L = curva.getLength(), seg = Math.max(24, Math.round(L * 14)), RAD = 8;
  const tubo = malha(new THREE.TubeGeometry(curva, seg, raio, RAD), mat('#2B3566', { roughness: 0.5 }), pai);
  const luz = malha(new THREE.TubeGeometry(curva, seg, raio * 1.28, RAD), basico(cor), pai), total = luz.geometry.index.count, n = Math.max(2, Math.floor(L / passo)), bol = [], mb = basico('#FFFFFF');
  for (let i = 0; i < n; i++) { const b = malha(new THREE.SphereGeometry(raio * 2.1, 12, 9), mb, pai); b.userData.encaixe = true; bol.push(b); }
  return { L, tubo, ponto: (u) => curva.getPointAt(Math.min(1, Math.max(0, u))), luz, cor,
    set(u, t = 0, sentido = 1, vel = 1.0) { luz.visible = u > 0.002; luz.geometry.setDrawRange(0, Math.floor(total * Math.min(1, u) / 3 / (RAD * 2)) * 3 * RAD * 2); const fase = sentido === 0 ? 0.5 + 0.32 * Math.sin(t * 7) : (((t * vel * sentido) / (L / n)) % 1 + 1) % 1; bol.forEach((b, i) => { const v = (i + fase) / n; b.visible = u > 0.002 && v <= u; if (b.visible) b.position.copy(curva.getPointAt(Math.min(1, v))); }); } };
}

// ---------- o painel solar: 12 x 6 células, vidro e moldura (o centro na origem, a face para +z) ----------
export function texturaPainel(k, cols = 12, lins = 6) {
  return k.tela(1536, 768, (c, w, h) => { c.fillStyle = '#0B1E6B'; c.fillRect(0, 0, w, h); const a = w / cols, b = h / lins; for (let i = 0; i < cols; i++) for (let j = 0; j < lins; j++) { const x = i * a, y = j * b, g = c.createLinearGradient(x, y, x + a, y + b); g.addColorStop(0, '#2E62F0'); g.addColorStop(1, '#1B3FC4'); c.fillStyle = g; const m = 5, q = 18; c.beginPath(); c.moveTo(x + m + q, y + m); c.lineTo(x + a - m - q, y + m); c.lineTo(x + a - m, y + m + q); c.lineTo(x + a - m, y + b - m - q); c.lineTo(x + a - m - q, y + b - m); c.lineTo(x + m + q, y + b - m); c.lineTo(x + m, y + b - m - q); c.lineTo(x + m, y + m + q); c.closePath(); c.fill(); c.fillStyle = '#DCE8FF'; for (const u of [0.33, 0.67]) c.fillRect(x + a * u - 2.5, y + m, 5, b - 2 * m); c.fillStyle = 'rgba(200,220,255,0.35)'; for (let l = 1; l < 9; l++) c.fillRect(x + m, y + l * b / 9, a - 2 * m, 1.6); } });
}
export function criarPainel(k, pai, w = 2.1, h = 1.05, tx = null) {
  const { THREE, mat, malha, grupo } = k, g = grupo(pai), mM = mat('#F2F6FC', { roughness: 0.3, emissive: new THREE.Color('#8C9ABA'), emissiveIntensity: 0.25 }), e = 0.035 * w;
  const mV = mat('#FFFFFF', { map: tx || texturaPainel(k), roughness: 0.12, metalness: 0.1, emissive: new THREE.Color('#3E7BFF'), emissiveIntensity: 0.12 });
  malha(new THREE.PlaneGeometry(w - e, h - e), mV, g, [0, 0, 0.045]); malha(new THREE.BoxGeometry(w - e, h - e, 0.05), mat('#F4F7FB'), g, [0, 0, 0.015]);
  for (const s of [-1, 1]) { malha(new THREE.BoxGeometry(w, e, 0.09), mM, g, [0, s * (h - e) / 2, 0.015]); malha(new THREE.BoxGeometry(e, h, 0.09), mM, g, [s * (w - e) / 2, 0, 0.015]); }
  return { g, mV };
}

// ---------- os aparelhos da área técnica (o centro na origem, a face para +z) ----------
export function criarInversor(k, pai, s = 1) {
  const { THREE, mat, basico, malha, grupo, tela } = k, g = grupo(pai); g.scale.setScalar(s);
  malha(bloco(THREE, 1.15, 0.95, 0.3, 0.09), mat('#FFFFFF', { roughness: 0.35 }), g); malha(bloco(THREE, 1.15, 0.2, 0.32, 0.06), mat('#FF7A3C', { roughness: 0.4 }), g, [0, -0.37, 0]);
  const cv = document.createElement('canvas'); cv.width = 384; cv.height = 192; const c = cv.getContext('2d'), tx = new THREE.CanvasTexture(cv), tl = malha(new THREE.PlaneGeometry(0.72, 0.36), basico('#FFFFFF', { map: tx }), g, [0, 0.14, 0.157]); let ch = null;
  malha(bloco(THREE, 0.8, 0.44, 0.02, 0.01), mat('#1B2140'), g, [0, 0.14, 0.145]);
  const leds = [-0.24, 0, 0.24].map((x) => { const m = mat('#2B3566', { emissive: new THREE.Color('#3CF08A'), emissiveIntensity: 0 }); malha(new THREE.SphereGeometry(0.045, 14, 10), m, g, [x, -0.18, 0.15]); return m; });
  // a tela: a onda correndo (modo 1), o raio do painel (modo 2), a bateria (modo 3) ou apagada (0)
  const tela_ = (modo, t) => { const chave = modo + ':' + Math.floor(t * 24); if (chave === ch) return; ch = chave; c.fillStyle = modo ? '#0E1A4C' : '#070B1E'; c.fillRect(0, 0, 384, 192); if (modo) { c.lineWidth = 13; c.lineCap = 'round'; c.strokeStyle = modo === 2 ? COR.cc : COR.ca; c.beginPath(); for (let x = 20; x <= 364; x += 6) { const y = modo === 2 ? 96 : 96 + 56 * Math.sin(x * 0.036 - t * 7); if (x === 20) c.moveTo(x, y); else c.lineTo(x, y); } c.stroke(); } tx.needsUpdate = true; };
  return { g, leds, tela: tela_, tl };
}
export function criarBateria(k, pai, s = 1) {
  const { THREE, mat, malha, grupo } = k, g = grupo(pai); g.scale.setScalar(s);
  malha(bloco(THREE, 1.15, 1.25, 0.4, 0.12), mat('#F7FAFF', { roughness: 0.3 }), g); malha(bloco(THREE, 1.17, 0.18, 0.42, 0.06), mat('#19C6B8', { roughness: 0.4 }), g, [0, -0.5, 0]); malha(bloco(THREE, 0.34, 0.86, 0.03, 0.05), mat('#1B2140', { roughness: 0.4 }), g, [0, 0.12, 0.2]);
  const barras = Array.from({ length: 5 }, (_, i) => { const m = mat('#24305E', { roughness: 0.35, emissive: new THREE.Color(COR.ion), emissiveIntensity: 0 }); malha(bloco(THREE, 0.24, 0.12, 0.03, 0.02), m, g, [0, -0.2 + i * 0.16, 0.22]); return m; });
  return { g, carga: (v) => barras.forEach((m, i) => { const a = Math.min(1, Math.max(0, v * 5 - i)); m.color.set(a > 0.5 ? COR.ion : '#24305E'); m.emissiveIntensity = 0.75 * a; }) };
}
export function criarQuadro(k, pai, s = 1) {
  const { THREE, mat, malha, grupo } = k, g = grupo(pai); g.scale.setScalar(s); malha(bloco(THREE, 0.85, 1.1, 0.2, 0.06), mat('#D9E1EF', { roughness: 0.4 }), g); malha(bloco(THREE, 0.7, 0.92, 0.02, 0.02), mat('#46508C'), g, [0, 0, 0.1]); const alav = [];
  for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { const x = (i - 1.5) * 0.16, y = j ? -0.2 : 0.2; malha(bloco(THREE, 0.135, 0.34, 0.08, 0.02), mat('#FFFFFF', { roughness: 0.35 }), g, [x, y, 0.13]); const a = malha(bloco(THREE, 0.06, 0.13, 0.08, 0.02), mat(j ? '#19C6B8' : '#FF7A3C', { roughness: 0.4 }), g, [x, y + 0.05, 0.19]); alav.push(a); }
  return { g, alav };
}
export function criarCaixaCC(k, pai, s = 1) {
  const { THREE, mat, malha, grupo } = k, g = grupo(pai); g.scale.setScalar(s); malha(bloco(THREE, 0.7, 0.85, 0.22, 0.07), mat('#EDF1F8', { roughness: 0.4 }), g); malha(new THREE.CylinderGeometry(0.2, 0.2, 0.05, 32), mat('#FFD23E', { roughness: 0.4 }), g, [0, 0.08, 0.12]).rotation.x = PI / 2; const mao = grupo(g, [0, 0.08, 0.17]); malha(bloco(THREE, 0.1, 0.36, 0.09, 0.03), mat('#F0394B', { roughness: 0.35 }), mao); malha(bloco(THREE, 0.44, 0.1, 0.02, 0.01), mat('#46508C'), g, [0, -0.27, 0.115]);
  return { g, mao };
}
export function criarInterruptor(k, pai, s = 1) {
  const { THREE, mat, malha, grupo } = k, g = grupo(pai); g.scale.setScalar(s); malha(bloco(THREE, 0.5, 0.72, 0.08, 0.07), mat('#FFFFFF', { roughness: 0.3 }), g); malha(bloco(THREE, 0.28, 0.42, 0.04, 0.02), mat('#C9D3E6'), g, [0, 0, 0.03]); const tecla = grupo(g, [0, 0, 0.06]); malha(bloco(THREE, 0.24, 0.37, 0.07, 0.03), mat('#FFF6E0', { roughness: 0.3 }), tecla); const luz = mat('#FF5A4A', { emissive: new THREE.Color('#FF3A2A'), emissiveIntensity: 0.6 }); malha(new THREE.SphereGeometry(0.028, 12, 9), luz, tecla, [0, 0.12, 0.035]);
  return { g, tecla, luz, liga: (e) => { tecla.rotation.x = 0.2 - 0.4 * e; luz.color.set(e > 0.5 ? COR.ion : '#FF5A4A'); luz.emissive.set(e > 0.5 ? '#1FD86A' : '#FF3A2A'); } };
}

// ---------- a casa cortada ----------
export function criarCasa(k, pai) {
  const { THREE, mat, malha, caixa, tela, grupo } = k, g = grupo(pai), { X0, X1, FUNDO, PISO, TETO, DIV } = CASA, rep = (tx, a, b) => { tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.repeat.set(a, b); return tx; };
  const mSala = mat('#FFD79A', { roughness: 0.9 }), mTec = mat('#9FD8FF', { roughness: 0.9 }), mB = mat('#FFFFFF', { roughness: 0.6 }), mF = mat('#FF8A5C', { roughness: 0.8 });
  const madeira = rep(tela(256, 256, (c) => { c.fillStyle = '#D08B4C'; c.fillRect(0, 0, 256, 256); for (let i = 0; i < 4; i++) { c.fillStyle = i % 2 ? '#C47E40' : '#DA9858'; c.fillRect(0, i * 64, 256, 61); } }), 4, 2), lajota = rep(tela(128, 128, (c) => { c.fillStyle = '#E9EEF8'; c.fillRect(0, 0, 128, 128); c.fillStyle = '#C6D2EA'; c.fillRect(0, 0, 64, 64); c.fillRect(64, 64, 64, 64); }), 5, 4);
  caixa(X0 - 0.25, X1 + 0.25, 0, PISO - 0.02, FUNDO - 0.25, 0.45, mat('#8E97B8'), g); caixa(X0, DIV, PISO - 0.02, PISO, FUNDO, 0.3, mat('#FFFFFF', { map: madeira, roughness: 0.6 }), g); caixa(DIV, X1, PISO - 0.02, PISO, FUNDO, 0.3, mat('#FFFFFF', { map: lajota, roughness: 0.5 }), g);
  caixa(X0, DIV, PISO, TETO, FUNDO - 0.15, FUNDO, mSala, g); caixa(DIV, X1, PISO, TETO, FUNDO - 0.15, FUNDO, mTec, g); caixa(X0, DIV, PISO, PISO + 0.16, FUNDO, FUNDO + 0.05, mB, g); caixa(DIV, X1, PISO, PISO + 0.16, FUNDO, FUNDO + 0.05, mB, g);
  for (const x of [X0 - 0.1, X1 + 0.1]) { caixa(x - 0.1, x + 0.1, PISO, TETO, FUNDO - 0.15, 0.3, mF, g); caixa(x - 0.13, x + 0.13, 0, TETO, 0.3, 0.36, mB, g); } caixa(DIV - 0.07, DIV + 0.07, PISO, TETO, FUNDO, 0.3, mB, g); caixa(X0 - 0.2, X1 + 0.2, TETO, TETO + 0.1, FUNDO - 0.15, 0.36, mB, g);
  // a janela da sala e a porta da área técnica
  const mVid = mat('#8FD6FF', { roughness: 0.15, emissive: new THREE.Color('#5FB4F2'), emissiveIntensity: 0.35 }); caixa(-5.9, -4.5, 1.3, 2.6, FUNDO, FUNDO + 0.03, mVid, g); for (const [a, b, c, d] of [[-6.0, -4.4, 2.55, 2.68], [-6.0, -4.4, 1.2, 1.33], [-6.0, -5.88, 1.2, 2.68], [-4.52, -4.4, 1.2, 2.68], [-5.25, -5.15, 1.3, 2.6]]) caixa(a, b, c, d, FUNDO, FUNDO + 0.08, mB, g);
  // o telhado: duas águas; a da frente é um grupo com o eixo y subindo a ladeira e o z saindo da telha
  const telhas = (rx, ry) => rep(tela(256, 256, (c) => { c.fillStyle = '#D6552E'; c.fillRect(0, 0, 256, 256); for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const x = i * 64 + (j % 2) * 32, y = j * 64, gr = c.createLinearGradient(x, 0, x + 64, 0); gr.addColorStop(0, '#B8421F'); gr.addColorStop(0.5, '#F0744A'); gr.addColorStop(1, '#B8421F'); c.fillStyle = gr; for (const dx of [0, -256]) { c.beginPath(); c.roundRect(x + dx + 2, y, 60, 60, [0, 0, 26, 26]); c.fill(); } } }), rx, ry);
  const LT = 2.95, mT = mat('#FFFFFF', { map: telhas(11, 2.4), roughness: 0.8, emissive: new THREE.Color('#FF3A10'), emissiveIntensity: 0 }), agua = grupo(g, CASA.TEL); agua.rotation.x = -CASA.TETA; const fatiaT = (x0, x1) => { const ge = new THREE.BoxGeometry(x1 - x0, LT, 0.1), uv = ge.attributes.uv, a = (x0 - X0 + 0.35) / 13.7, b = (x1 - X0 + 0.35) / 13.7; for (let i = 0; i < uv.count; i++) uv.setX(i, a + (b - a) * uv.getX(i)); return malha(ge, mT, agua, [(x0 + x1) / 2, -0.05, -0.05]); }; fatiaT(X0 - 0.35, 2.3); const tampa = fatiaT(2.3, X1 + 0.35), caibros = grupo(agua), mCb = mat('#C98242', { roughness: 0.8 }), mCb2 = mat('#E0A060', { roughness: 0.8 }); for (let i = 0; i < 5; i++) malha(new THREE.BoxGeometry(0.2, 2.5, 0.2), mCb, caibros, [2.75 + i * 0.85, 0.12, -0.32]); for (let i = 0; i < 6; i++) malha(new THREE.BoxGeometry(4.3, 0.1, 0.08), mCb2, caibros, [4.45, -1.05 + i * 0.44, -0.18]); const ganchos = grupo(agua); for (const y of [-0.98, -0.32, 0.18, 0.84]) for (const x of [2.75, 4.45, 5.3]) malha(new THREE.BoxGeometry(0.09, 0.12, 0.34), mat('#E6ECF5', { roughness: 0.3 }), ganchos, [x, y, -0.1]);
  const costas = grupo(g, [0, CASA.TEL[1], -2.65]); costas.rotation.x = CASA.TETA; malha(new THREE.BoxGeometry(X1 - X0 + 0.7, LT, 0.1), mT, costas, [0, -0.05, 0.05]); malha(new THREE.CylinderGeometry(0.13, 0.13, X1 - X0 + 0.75, 20), mat('#B8421F'), g, [0, 5.2, -1.6]).rotation.z = PI / 2;
  const s = new THREE.Shape(); s.moveTo(-2.1, 0); s.lineTo(2.1, 0); s.lineTo(0, 1.85); s.closePath(); for (const x of [X0 - 0.1, X1 - 0.02]) { const e = malha(new THREE.ExtrudeGeometry(s, { depth: 0.12, bevelEnabled: false }), mF, g, [x, TETO, -1.6]); e.rotation.y = PI / 2; }
  // os trilhos e os painéis (duas fileiras de cinco)
  const trilhos = grupo(agua), mA = mat('#F2F6FC', { roughness: 0.3, emissive: new THREE.Color('#8C9ABA'), emissiveIntensity: 0.3 }); for (const y of [-0.98, -0.32, 0.18, 0.84]) malha(new THREE.BoxGeometry(11.2, 0.07, 0.09), mA, trilhos, [0, y, 0.05]);
  const tx = texturaPainel(k), paineis = []; for (let j = 0; j < 2; j++) for (let i = 0; i < 5; i++) { const p = criarPainel(k, agua, 2.12, 1.06, tx); p.base = [(i - 2) * 2.2, j ? -0.65 : 0.51, 0.14]; p.g.position.set(...p.base); paineis.push(p); }
  // aparelhos
  const inv = criarInversor(k, g), bat = criarBateria(k, g), qua = criarQuadro(k, g, 0.8), cx = criarCaixaCC(k, g, 0.85), int = criarInterruptor(k, g, 0.7); inv.g.position.set(...CASA.INV); bat.g.position.set(...CASA.BAT); qua.g.position.set(...CASA.QUADRO); cx.g.position.set(...CASA.CAIXA); int.g.position.set(...CASA.INT);
  return { g, agua, tampa, caibros, ganchos, trilhos, paineis, inv, bat, qua, cx, int, mT, mVid, mSala, mTec };
}

// ---------- os caminhos da energia dentro da casa ----------
// O cabo do telhado dá a volta por fora do beiral e desce na frente do cano da rua: nenhum fio fura telha, parede ou outro fio.
export function criarFios(k, pai) {
  const { INV: I, BAT: B, QUADRO: Q, CAIXA: C, INT: N, LAMP: L, POSTE: P } = CASA, z = -3.53, T = 3.18;
  return {
    desce: criarFio(k, pai, [[5.3, 4.42, -0.5], [5.8, 4.42, -0.5], [5.8, 3.53, 0.5], [5.8, 3.3, 0.74], [5.8, 3.08, 0.68], [5.75, 3.08, 0.42], [5.75, 3.08, z + 0.16], [5.75, C[1] + 0.3, z + 0.16]], COR.cc, 0.05),
    entra: criarFio(k, pai, [[C[0], C[1] - 0.3, z], [C[0], 1.62, z], [I[0] + 0.3, 1.62, z], [I[0] + 0.3, I[1] - 0.3, z]], COR.cc, 0.05),
    bat: criarFio(k, pai, [[I[0], I[1] - 0.4, z + 0.12], [I[0], B[1] + 0.55, z + 0.12]], COR.cc, 0.05, 0.16),
    quadro: criarFio(k, pai, [[I[0] - 0.45, I[1], z], [Q[0] + 0.3, Q[1], z]], COR.ca, 0.05, 0.3),
    sobe: criarFio(k, pai, [[Q[0], Q[1] + 0.42, z], [Q[0], T, z], [N[0] + 0.11, T, z], [N[0] + 0.11, N[1] + 0.22, z]], COR.ca, 0.05),
    lamp: criarFio(k, pai, [[N[0] - 0.11, N[1] + 0.22, z], [N[0] - 0.11, T, z], [L[0], T, z], [L[0], T, L[2]], [L[0], L[1] + 0.3, L[2]]], COR.ca, 0.05),
    tv: criarFio(k, pai, [[Q[0] - 0.33, Q[1] - 0.25, z], [2.32, Q[1] - 0.25, z], [2.32, 0.42, z], [-0.55, 0.42, z], [-0.55, 0.9, z]], COR.ca, 0.05),
    rua: criarFio(k, pai, [[I[0], I[1] + 0.45, z], [I[0], 3.1, z], [7.05, 3.1, z], P], COR.ca, 0.05),
  };
}

// ---------- a rua: gramado, calçada, asfalto ----------
export function criarRua(k, pai) {
  const { THREE, mat, malha, tela, grupo } = k, g = grupo(pai), plano = (x0, x1, z0, z1, y, m) => { const p = malha(new THREE.PlaneGeometry(x1 - x0, z1 - z0), m, g, [(x0 + x1) / 2, y, (z0 + z1) / 2]); p.rotation.x = -PI / 2; return p; };
  const tx = tela(256, 256, (c) => { c.fillStyle = '#58C24A'; c.fillRect(0, 0, 256, 256); for (let i = 0; i < 260; i++) { c.fillStyle = i % 2 ? 'rgba(40,150,50,0.35)' : 'rgba(150,230,90,0.35)'; c.beginPath(); c.arc((i * 73) % 256, (i * 139) % 256, 5 + (i % 5) * 2, 0, 7); c.fill(); } }); tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.repeat.set(40, 24);
  plano(-160, 160, -140, 60, 0, mat('#FFFFFF', { map: tx, roughness: 1 })); plano(-160, 160, 4.4, 6.0, 0.02, mat('#D8DCE8', { roughness: 0.9 })); plano(-160, 160, 6.0, 12.0, 0.015, mat('#4A5272', { roughness: 0.85 })); plano(-160, 160, 12.0, 13.6, 0.02, mat('#D8DCE8', { roughness: 0.9 })); const mL = mat('#FFE07A'); for (let i = -20; i <= 20; i++) plano(i * 4 - 0.9, i * 4 + 0.9, 8.9, 9.1, 0.03, mL); plano(-1.4, 1.4, 0.4, 4.4, 0.025, mat('#E9DFC8'));
  return g;
}

// ---------- um estúdio para os mergulhos: parede e chão de uma cor só, com brilho no centro ----------
export function criarEstudio(k, pai, x, centro, borda, chaoCor) {
  const { THREE, basico, mat, malha, tela, grupo } = k, g = grupo(pai, [x, 0, 0]), tx = tela(512, 512, (c, w, h) => { const gr = c.createRadialGradient(w / 2, h * 0.52, 20, w / 2, h * 0.52, w * 0.52); gr.addColorStop(0, centro); gr.addColorStop(1, borda); c.fillStyle = gr; c.fillRect(0, 0, w, h); });
  malha(new THREE.PlaneGeometry(46, 26), basico('#FFFFFF', { map: tx, fog: false }), g, [0, 6, -9]); const ch = malha(new THREE.PlaneGeometry(46, 26), mat(chaoCor, { roughness: 0.7, fog: false }), g, [0, 0, 4]); ch.rotation.x = -PI / 2; return g;
}
