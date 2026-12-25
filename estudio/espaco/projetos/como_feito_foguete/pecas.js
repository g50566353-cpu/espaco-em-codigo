// As peças do vídeo "Como é feito um foguete": só a construção (sem tempo). Quem anima é o extra.js.
// Tudo em metros; a linha corre no eixo x, da esquerda para a direita, e a câmera olha do lado +z.
import { mergeGeometries } from '/motor3d/node_modules/three/examples/jsm/utils/BufferGeometryUtils.js';
import { bloco } from '../como_feita_tv/fabrica.js';
const PI = Math.PI;

export const X = { INI: 0, FRESA: 14, ANEL: 26, TANQUE: 38, VELA: 50, DEZ: 60, MOTOR: 72, COIFA: 85, FIM: 94, MONT: 103, BASE: 126, PRAIA: 170 };
const lerp = (a, b, e) => a + (b - a) * e;

// ---------- o hangar e o lado de fora ----------
export function criarCenario(k) {
  const { THREE, mat, basico, malha, caixa, tela, radial, grupo } = k;
  const g = grupo(), rep = (tx) => { tx.wrapS = tx.wrapT = THREE.RepeatWrapping; return tx; }, XF = X.FIM;
  const chao = (x0, x1, z0, z1, m, lx, lz = lx) => {
    const ge = new THREE.PlaneGeometry(x1 - x0, z1 - z0), cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, p = ge.attributes.position, uv = ge.attributes.uv;
    for (let i = 0; i < p.count; i++) uv.setXY(i, (cx + p.getX(i)) / lx, (cz - p.getY(i)) / lz);
    const me = malha(ge, m, g, [cx, 0, cz]); me.rotation.x = -PI / 2; return me;
  };
  const pinta = (fundo, a, b, n = 4000) => rep(tela(256, 256, (c, w, h) => { c.fillStyle = fundo; c.fillRect(0, 0, w, h); for (let i = 0; i < n; i++) { c.fillStyle = i % 2 ? a : b; c.fillRect((i * 97) % w, (i * 57 + i * i) % h, 3, 3); } }));
  const texPiso = rep(tela(512, 512, (c, w, h) => { c.fillStyle = '#C9D2DE'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(60,80,120,0.28)'; c.lineWidth = 4; c.strokeRect(0, 0, w / 2, h / 2); c.strokeRect(w / 2, h / 2, w / 2, h / 2); c.strokeRect(0, 0, w, h); }));
  const mPiso = mat('#FFFFFF', { map: texPiso, roughness: 0.55 });
  chao(-60, XF, -9, -1.9, mPiso, 4); chao(-60, XF, 5.4, 60, mPiso, 4);
  // a pista da linha, laranja nas bordas, e o corredor verde do mascote
  const faixa = (z0, z1, cor) => chao(-60, XF, z0, z1, mat(cor, { roughness: 0.6 }), 2);
  faixa(-1.9, -1.65, '#FF7A1A'); faixa(-1.65, 1.65, '#51607A'); faixa(1.65, 1.9, '#FF7A1A'); faixa(1.9, 2.05, '#FFFFFF'); faixa(2.05, 5.25, '#19B37D'); faixa(5.25, 5.4, '#FFFFFF');
  // a parede do hangar, com janelões, uma faixa e foguetes pintados
  const L = 15, texPar = rep(tela(1024, 1024, (c, w, h) => {
    c.fillStyle = '#F6F1E6'; c.fillRect(0, 0, w, h); c.fillStyle = '#2C5BD8'; c.fillRect(0, h * 0.83, w, h * 0.17); c.fillStyle = '#FF7A1A'; c.fillRect(0, h * 0.81, w, h * 0.02);
    for (const x of [60, 564]) { c.fillStyle = '#FFFFFF'; c.fillRect(x - 12, 208, 424, 344); const gr = c.createLinearGradient(0, 220, 0, 540); gr.addColorStop(0, '#5FB4F2'); gr.addColorStop(1, '#D3EEFF'); c.fillStyle = gr; c.fillRect(x, 220, 400, 320); c.fillStyle = 'rgba(255,255,255,0.9)'; for (const [dx, dy, r] of [[110, 200, 28], [150, 182, 36], [196, 202, 26]]) { c.beginPath(); c.arc(x + dx, 220 + dy, r, 0, 2 * PI); c.fill(); } c.fillStyle = '#FFFFFF'; c.fillRect(x + 195, 220, 10, 320); c.fillRect(x, 375, 400, 10); }
    c.fillStyle = '#FFC22E'; for (let i = 0; i < 16; i++) { c.beginPath(); c.moveTo(i * 64, h * 0.12); c.lineTo(i * 64 + 32, h * 0.165); c.lineTo(i * 64 + 64, h * 0.12); c.fill(); }
  }));
  const par = malha(new THREE.PlaneGeometry(XF + 60, L), mat('#FFFFFF', { map: texPar, roughness: 0.9 }), g, [(XF - 60) / 2, L / 2, -8.9]); { const uv = par.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * (XF + 60) / L); }
  const mR = mat('#2C5BD8', { roughness: 0.6 }); caixa(-60, XF, L, L + 0.6, -9.3, -8.5, mR, g); caixa(XF - 0.4, XF + 0.4, 0, L + 0.6, -9.3, -8.2, mR, g);
  for (let x = -52.7; x < XF; x += L) caixa(x - 0.3, x + 0.3, 0, L, -8.8, -8.25, mR, g);
  const numero = (n, x) => { const tx = tela(256, 256, (c) => { c.fillStyle = '#FFFFFF'; c.beginPath(); c.arc(128, 128, 126, 0, 2 * PI); c.fill(); c.fillStyle = '#FF7A1A'; c.beginPath(); c.arc(128, 128, 110, 0, 2 * PI); c.fill(); c.fillStyle = '#FFFFFF'; c.font = '900 170px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(n), 128, 138); }); malha(new THREE.CircleGeometry(1.0, 40), basico('#FFFFFF', { map: tx, transparent: true }), g, [x - 3.1, 6.2, -8.2]); };
  [X.FRESA, X.ANEL, X.TANQUE, X.VELA, X.DEZ, X.MOTOR, X.COIFA].forEach((x, i) => numero(i + 1, x));
  // fora: grama, pátio, areia e mar
  const mGr = mat('#FFFFFF', { map: pinta('#63C04C', 'rgba(30,90,20,0.14)', 'rgba(220,255,180,0.14)'), roughness: 1 }), mAr = mat('#FFFFFF', { map: pinta('#FFE0A0', 'rgba(170,110,40,0.12)', 'rgba(255,255,240,0.3)'), roughness: 1 }), mPat = mat('#FFFFFF', { map: pinta('#AEB9C8', 'rgba(255,255,255,0.08)', 'rgba(40,50,70,0.06)', 2500), roughness: 0.8 });
  const PG = 148; chao(-900, XF, -600, -9.2, mGr, 8); chao(-900, -60, -9.2, 60, mGr, 8); chao(XF, PG, 9, 300, mGr, 8); chao(XF, PG, -9, 9, mPat, 6); chao(XF, PG, -17, -9, mGr, 8); chao(PG, 900, -9, 300, mAr, 8); chao(PG, 900, -17, -9, mAr, 8); chao(XF, PG, -24, -17, mAr, 8); chao(PG, 900, -24, -17, mAr, 8);
  const texMar = rep(tela(512, 512, (c, w, h) => { c.fillStyle = '#12A9D6'; c.fillRect(0, 0, w, h); for (let i = 0; i < 160; i++) { c.fillStyle = i % 3 ? 'rgba(255,255,255,0.20)' : 'rgba(0,70,140,0.16)'; const x = (i * 137) % w, y = (i * 71 + i * i) % h; c.beginPath(); c.ellipse(x, y, 34 + (i * 13) % 40, 3 + i % 3, 0, 0, 2 * PI); c.fill(); } }));
  const mar = chao(XF, 900, -700, -24, mat('#FFFFFF', { map: texMar, roughness: 0.35 }), 14, 10); chao(XF, 900, -24.0, -22.8, mat('#F4FDFF', { roughness: 0.6 }), 6).position.y = 0.02;
  // os trilhos que levam o foguete da montagem até a base
  for (const z of [-1.3, 1.3]) caixa(X.MONT - 6, X.BASE + 3, 0, 0.12, z - 0.1, z + 0.1, mat('#5B6A80', { roughness: 0.4, metalness: 0.4 }), g);
  for (let i = 0; i < 34; i++) caixa(X.MONT - 5.6 + i * 0.95, X.MONT - 5.2 + i * 0.95, 0, 0.05, -1.7, 1.7, mat('#8A5A34'), g);
  const texSombra = radial([[0, 'rgba(20,30,50,0.55)'], [0.55, 'rgba(20,30,50,0.32)'], [1, 'rgba(20,30,50,0)']], 128);
  const sombra = (rx, rz) => { const s = malha(new THREE.PlaneGeometry(2 * rx, 2 * rz), new THREE.MeshBasicMaterial({ map: texSombra, transparent: true, depthWrite: false }), g, [0, 0.03, 0]); s.rotation.x = -PI / 2; s.renderOrder = 1; return s; };
  return { g, sombra, mar, texMar };
}

// ---------- o foguete Arara 1: três partes que se separam (a base fica em y = 0) ----------
export const FO = { R: 0.85, Y1: 0.65, Y2: 5.0, Y3: 5.5, Y4: 7.0, TOPO: 9.3 };
export function criarFoguete(k) {
  const { THREE, mat, basico, malha, caixa, tela, grupo } = k, { R, Y1, Y2, Y3, Y4 } = FO;
  const g = grupo(), e1 = grupo(g), base = grupo(e1), e2 = grupo(g), ponta = grupo(g);
  const mE = mat('#2B3446', { roughness: 0.45, metalness: 0.3 }), mL = mat('#FF7A1A', { roughness: 0.45 }), mC = mat('#D98A4E', { roughness: 0.3, metalness: 0.45 });
  const pele = (f, w = 1024, h = 1024) => { const tx = tela(w, h, f); tx.wrapS = THREE.RepeatWrapping; tx.offset.x = 0.5; return mat('#FFFFFF', { map: tx, roughness: 0.38 }); };
  const corpo = (y0, y1, m, r = R, r2 = R) => malha(new THREE.CylinderGeometry(r2, r, y1 - y0, 64, 1, false), m, null, [0, (y0 + y1) / 2, 0]);
  const p1 = pele((c, w, h) => { c.fillStyle = '#FBFDFF'; c.fillRect(0, 0, w, h); c.fillStyle = '#0FA958'; c.fillRect(0, 0, w, 60); c.fillStyle = '#FFC22E'; c.fillRect(0, 60, w, 44); c.fillStyle = '#2C5BD8'; c.fillRect(0, h - 170, w, 170); c.fillStyle = '#FFFFFF'; for (let i = 0; i < 16; i += 2) { c.fillRect(i * 64, h - 170, 64, 42); c.fillRect(i * 64 + 64, h - 128, 64, 42); }
    // o nome escrito de baixo para cima; a largura do cilindro é 5,3 m e a altura é 4,35 m
    for (const x of [w * 0.5, 0, w]) { c.save(); c.translate(x, h * 0.47); c.rotate(-PI / 2); c.scale(1.22, 1); c.fillStyle = '#17305E'; c.font = '900 128px Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('ARARA 1', 0, 6); c.restore(); } });
  e1.add(corpo(Y1, Y2, p1));
  e1.add(corpo(Y2, Y3 - 0.02, mE));
  // a saia, os bocais e as aletas
  base.add(corpo(0.42, Y1, mE, R * 0.92, R));
  for (let i = 0; i < 3; i++) { const a = i * 2 * PI / 3 + PI / 2, b = malha(new THREE.CylinderGeometry(0.13, 0.31, 0.5, 32, 1, true), new THREE.MeshStandardMaterial({ color: new THREE.Color('#D98A4E'), roughness: 0.3, metalness: 0.45, side: THREE.DoubleSide }), base, [0.42 * Math.cos(a), 0.25, 0.42 * Math.sin(a)]); }
  for (let i = 0; i < 4; i++) { const s = new THREE.Shape(); s.moveTo(0, 0.35); s.lineTo(0.72, 0.0); s.lineTo(0.72, 0.55); s.lineTo(0, 1.75); s.closePath(); const f = grupo(base); f.rotation.y = i * PI / 2 + PI / 4; const q = malha(new THREE.ExtrudeGeometry(s, { depth: 0.08, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, bevelSegments: 2 }), mL, f, [R - 0.04, 0, -0.04]); }
  // o segundo estágio, com o bocal dele escondido na parte escura
  const p2 = pele((c, w, h) => { c.fillStyle = '#FBFDFF'; c.fillRect(0, 0, w, h); c.fillStyle = '#FF7A1A'; c.fillRect(0, h - 90, w, 90); c.fillStyle = '#17305E'; c.fillRect(0, 0, w, 36); for (const x of [w * 0.5, 0, w]) { c.fillStyle = '#0FA958'; c.fillRect(x - 130, 130, 260, 170); c.fillStyle = '#FFC22E'; c.beginPath(); c.moveTo(x, 142); c.lineTo(x + 112, 215); c.lineTo(x, 288); c.lineTo(x - 112, 215); c.fill(); c.fillStyle = '#2C5BD8'; c.beginPath(); c.arc(x, 215, 40, 0, 2 * PI); c.fill(); } }, 1024, 420);
  e2.add(corpo(Y3, Y4, p2)); malha(new THREE.CylinderGeometry(0.14, 0.4, 0.62, 32, 1, true), new THREE.MeshStandardMaterial({ color: new THREE.Color('#D98A4E'), roughness: 0.3, metalness: 0.45, side: THREE.DoubleSide }), e2, [0, Y3 - 0.33, 0]);
  // a coifa
  const pts = perfilCoifa(R, FO.TOPO - Y4); malha(new THREE.LatheGeometry(pts, 64), mat('#FBFDFF', { roughness: 0.38 }), ponta, [0, Y4, 0]); malha(new THREE.CylinderGeometry(R + 0.012, R + 0.012, 0.2, 64), mL, ponta, [0, Y4 + 0.12, 0]); caixa(-0.012, 0.012, Y4 + 0.24, Y4 + 1.0, R - 0.01, R + 0.012, mat('#7F8EA3'), ponta);
  return { g, e1, base, e2, ponta };
}
function perfilCoifa(R, H) { const pts = [new k3(0.0001, 0)], n = 28, cil = H * 0.42; pts.push(new k3(R, 0), new k3(R, cil)); for (let i = 1; i <= n; i++) { const u = i / n; pts.push(new k3(Math.max(0.0001, R * Math.sqrt(Math.max(0, 1 - Math.pow(u, 1.9)))), cil + (H - cil) * u)); } return pts; }
class k3 { constructor(x, y) { this.x = x; this.y = y; } clone() { return new k3(this.x, this.y); } }

// ---------- a lata: um rótulo que sobe pela pele do foguete e a tampa com o anel ----------
export function criarLata(k) {
  const { THREE, mat, malha, tela, grupo } = k, g = grupo(), H = FO.Y4, R = FO.R + 0.03;
  const tx = tela(1024, 1024, (c, w, h) => { const gr = c.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#FF3B3B'); gr.addColorStop(1, '#D5123A'); c.fillStyle = gr; c.fillRect(0, 0, w, h); c.fillStyle = '#E8EEF5'; c.fillRect(0, 0, w, 40); c.fillRect(0, h - 44, w, 44); c.fillStyle = '#FFD23E'; for (const x of [-w / 2, 0, w / 2, w]) { c.beginPath(); c.moveTo(x, h * 0.78); c.bezierCurveTo(x + 130, h * 0.66, x + 260, h * 0.92, x + 512, h * 0.78); c.lineTo(x + 512, h * 0.86); c.bezierCurveTo(x + 260, h, x + 130, h * 0.74, x, h * 0.86); c.fill(); }
    for (const x of [w / 2, 0, w]) { c.save(); c.translate(x, h * 0.42); c.fillStyle = '#FFFFFF'; c.font = 'italic 900 128px Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineWidth = 16; c.strokeStyle = '#8E0B28'; c.scale(0.86, 1.55); c.strokeText('REFRI', 0, 0); c.fillText('REFRI', 0, 0); c.restore(); }
    for (let i = 0; i < 46; i++) { c.fillStyle = 'rgba(255,255,255,0.35)'; c.beginPath(); c.arc((i * 173) % w, h * 0.12 + (i * 97) % (h * 0.8), 5 + i % 9, 0, 2 * PI); c.fill(); } });
  tx.wrapS = THREE.RepeatWrapping; tx.offset.x = 0.5;
  const uC = { value: 0 }, m = mat('#FFFFFF', { map: tx, roughness: 0.28, metalness: 0.15 });
  m.onBeforeCompile = (s) => { s.uniforms.uC = uC; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float vYL;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvYL = position.y;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vYL; uniform float uC;').replace('#include <map_fragment>', '#include <map_fragment>\nif (vYL > uC) discard; diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.0), smoothstep(0.14, 0.0, uC - vYL) * step(uC, 3.45));'); };
  malha(new THREE.CylinderGeometry(R, R, H - 0.1, 64, 60, true), m, g, [0, H / 2, 0]);
  const tampa = grupo(g, [0, H, 0]), mM = mat('#D5DEE8', { roughness: 0.25, metalness: 0.5 }), mO = mat('#9FB0C2', { roughness: 0.3, metalness: 0.5 });
  malha(new THREE.CylinderGeometry(R * 0.9, R, 0.12, 64), mM, tampa, [0, 0, 0]); malha(new THREE.TorusGeometry(R * 0.88, 0.05, 14, 64), mM, tampa, [0, 0.08, 0]).rotation.x = PI / 2;
  const anel = malha(new THREE.TorusGeometry(0.2, 0.055, 12, 36), mO, tampa, [0, 0.16, 0.22]); anel.rotation.x = PI / 2; malha(bloco(THREE, 0.2, 0.06, 0.3, 0.03), mO, tampa, [0, 0.15, -0.08]);
  return { g, uC, tampa };
}

// ---------- a chapa em grade, que se curva: `curva(k)` vai de 0 (reta) a 1 (um terço de anel) ----------
export const CH = { W: 2.62, H: 1.9, NX: 8, NY: 5 };
export function criarChapa(k) {
  const { THREE, mat } = k, { W, H, NX, NY } = CH, R = 3 * W / (2 * PI), N = 48;
  const junta = (l) => { const ge = mergeGeometries(l); ge.userData.p0 = ge.attributes.position.array.slice(); ge.userData.n0 = ge.attributes.normal.array.slice(); return ge; };
  const cx = (w, h, d, x, y, z, seg) => { const b = new THREE.BoxGeometry(w, h, d, seg, 1, 1); b.translate(x, y, z); return b; };
  const gF = junta([cx(W, H, 0.05, 0, 0, -0.055, N)]), ner = [];
  for (let j = 0; j <= NY; j++) ner.push(cx(W, 0.07, 0.11, 0, (j / NY - 0.5) * (H - 0.07), 0.02, N)); for (let i = 0; i <= NX; i++) ner.push(cx(0.07, H, 0.11, (i / NX - 0.5) * (W - 0.07), 0, 0.02, 1));
  const gN = junta(ner), mF = mat('#7FA9D6', { roughness: 0.35, metalness: 0.35 }), mN = mat('#E6EEF6', { roughness: 0.3, metalness: 0.35 });
  let antes = -1;
  const curva = (q) => { if (Math.abs(q - antes) < 1e-4) return; antes = q; const c = Math.max(1e-4, q) / R;
    for (const ge of [gF, gN]) { const P = ge.attributes.position.array, M = ge.attributes.normal.array, p = ge.userData.p0, n = ge.userData.n0; for (let i = 0; i < P.length; i += 3) { const a = p[i] * c, s = Math.sin(a), o = Math.cos(a), r = 1 / c - p[i + 2]; P[i] = r * s; P[i + 1] = p[i + 1]; P[i + 2] = 1 / c - r * o; M[i] = n[i] * o - n[i + 2] * s; M[i + 1] = n[i + 1]; M[i + 2] = n[i] * s + n[i + 2] * o; } ge.attributes.position.needsUpdate = ge.attributes.normal.needsUpdate = true; ge.boundingSphere = null; } };
  const nova = (pai) => { const g = k.grupo(pai); for (const [ge, m] of [[gF, mF], [gN, mN]]) { const me = k.malha(ge, m, g); me.frustumCulled = false; } return g; };
  return { nova, curva, R, mF, mN };
}

// ---------- o fogo: camadas de um cone que balança; o topo fica em y = 0 e a chama desce ----------
export function criarFogo(k, r = 1, comp = 4, bojo = 1.32, afina = 0.62) {
  const { THREE, malha, grupo } = k, g = grupo(), us = [];
  const camada = (rr, cc, c1, c2, op, ord) => { const u = { uT: { value: 0 }, uA: { value: 1 }, c1: { value: new THREE.Color(c1) }, c2: { value: new THREE.Color(c2) }, uO: { value: op } }; us.push(u);
    const ge = new THREE.CylinderGeometry(1, 1, 1, 40, 40, true); ge.translate(0, -0.5, 0);
    const m = new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, side: THREE.DoubleSide, vertexShader: `uniform float uT; varying float vV; varying vec3 vN, vE; void main(){ float v = -position.y; vV = v; float a = atan(position.z, position.x); float r = mix(1.0, ${bojo.toFixed(3)}, smoothstep(0.0, 0.28, v)) * pow(max(0.0, 1.0 - v), ${afina.toFixed(3)}) + 0.10 * v * sin(a * 3.0 + uT * 17.0 + v * 9.0) * (1.0 - v); vec3 p = vec3(position.x * r * ${rr.toFixed(3)}, position.y * ${cc.toFixed(3)} * (1.0 + 0.06 * sin(uT * 31.0)), position.z * r * ${rr.toFixed(3)}); vN = normalize(normalMatrix * vec3(position.x, 0.35, position.z)); vec4 q = modelViewMatrix * vec4(p, 1.0); vE = normalize(-q.xyz); gl_Position = projectionMatrix * q; }`,
      fragmentShader: 'uniform float uT, uO, uA; uniform vec3 c1, c2; varying float vV; varying vec3 vN, vE; void main(){ float f = abs(dot(normalize(vN), normalize(vE))); float b = 0.5 + 0.5 * sin(vV * 26.0 - uT * 42.0); vec3 c = mix(c1, c2, smoothstep(0.0, 0.9, vV) ); c += 0.10 * b; float a = uO * uA * smoothstep(0.02, 0.45, f) * (1.0 - smoothstep(0.72, 1.0, vV)); gl_FragColor = vec4(c, a); }' });
    const me = malha(ge, m, g); me.renderOrder = ord; me.frustumCulled = false; };
  camada(r, comp, '#FFB020', '#FF4A12', 0.92, 6); camada(r * 0.72, comp * 0.78, '#FFE36A', '#FF9A1E', 0.95, 7); camada(r * 0.42, comp * 0.5, '#FFFFFF', '#FFF0A0', 1, 8);
  return { g, por: (t, a = 1) => { g.visible = a > 0.01; us.forEach((u) => { u.uT.value = t; u.uA.value = Math.min(1, a); }); } };
}

// ---------- o foguete cortado, com os dois tanques de frente ----------
export function criarTanques(k) {
  const { THREE, mat, basico, malha, caixa, grupo } = k, g = grupo(), R = 1.55, mI = mat('#8FA2BC', { roughness: 0.6, side: THREE.DoubleSide }), mE = mat('#FBFDFF', { roughness: 0.4 }), mL = mat('#FF7A1A', { roughness: 0.45 });
  const casca = (y0, y1, r0, r1) => malha(new THREE.CylinderGeometry(r1, r0, y1 - y0, 48, 1, true, PI / 2, PI), mI, g, [0, (y0 + y1) / 2, 0]);
  casca(0.95, 6.3, R, R); for (const s of [-1, 1]) caixa(s * R - 0.07, s * R + 0.07, 0.95, 6.3, -0.06, 0.06, mE, g); caixa(-R, R, 0.88, 1.02, -0.4, 0.06, mE, g); caixa(-R, R, 6.24, 6.36, -0.4, 0.06, mL, g);
  // a ponta e o motor, inteiros
  const pts = perfilCoifa(R + 0.05, 2.0); malha(new THREE.LatheGeometry(pts, 48), mE, g, [0, 6.34, 0]);
  malha(new THREE.CylinderGeometry(0.25, 0.7, 0.85, 40, 1, true), new THREE.MeshStandardMaterial({ color: new THREE.Color('#D98A4E'), roughness: 0.3, metalness: 0.45, side: THREE.DoubleSide }), g, [0, 0.47, 0]);
  const cap = (w, h, r) => { const s = new THREE.Shape(), a = w / 2, b = h / 2; s.moveTo(-a, -b + r); s.absellipse(0, -b + r, a, r, PI, 2 * PI, false); s.lineTo(a, b - r); s.absellipse(0, b - r, a, r, 0, PI, false); s.lineTo(-a, -b + r); return s; };
  const tanque = (y, h, cor, cor2) => { const t = grupo(g, [0, y, 0]), w = 2 * R - 0.34, fora = cap(w, h, 0.62); fora.holes.push(cap(w - 0.2, h - 0.2, 0.54)); const ge = new THREE.ExtrudeGeometry(fora, { depth: 0.16, bevelEnabled: false, curveSegments: 40 }); malha(ge, mat('#EAF1F8', { roughness: 0.3, metalness: 0.3 }), t, [0, 0, -0.06]);
    malha(new THREE.ShapeGeometry(cap(w - 0.1, h - 0.1, 0.58), 40), basico('#33435F'), t, [0, 0, -0.05]);
    const u = { uN: { value: -9 }, uT: { value: 0 }, a: { value: new THREE.Color(cor) }, b: { value: new THREE.Color(cor2) } };
    const m = new THREE.ShaderMaterial({ uniforms: u, vertexShader: 'varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'uniform float uN, uT; uniform vec3 a, b; varying vec2 vP; void main(){ float n = uN + 0.05 * sin(vP.x * 5.0 + uT * 5.0) + 0.03 * sin(vP.x * 9.0 - uT * 7.0); if (vP.y > n) discard; vec3 c = mix(b, a, smoothstep(-1.4, 1.0, vP.y)); vec2 q = vec2(vP.x * 2.6, vP.y * 2.6 - uT * 1.3); vec2 i = floor(q), f = fract(q) - 0.5; float h = fract(sin(dot(i, vec2(12.9, 78.2))) * 4375.5); float d = length(f - 0.25 * vec2(sin(h * 20.0), cos(h * 30.0))); c += 0.22 * smoothstep(0.05 + 0.13 * h, 0.03 + 0.10 * h, d) * step(0.45, h); c = mix(c, vec3(1.0), 0.6 * smoothstep(0.09, 0.0, n - vP.y)); gl_FragColor = vec4(c, 1.0); }' });
    malha(new THREE.ShapeGeometry(cap(w - 0.2, h - 0.2, 0.54), 40), m, t, [0, 0, 0]); return { y, h, u }; };
  const comb = tanque(2.28, 2.3, '#FF9A2E', '#F2541B'), oxi = tanque(4.95, 2.3, '#5FD0FF', '#1E78F0');
  const mCano = mat('#C6D2E0', { roughness: 0.3, metalness: 0.4 }); caixa(-0.09, 0.09, 3.4, 3.85, -0.1, 0.02, mCano, g);
  return { g, comb, oxi, R };
}

// ---------- a vela na redoma ----------
export function criarVela(k) {
  const { THREE, mat, basico, malha, tela, radial, grupo } = k, g = grupo(), mA = mat('#FF7A1A', { roughness: 0.5 });
  malha(new THREE.CylinderGeometry(1.35, 1.5, 0.9, 56), mat('#2C5BD8', { roughness: 0.5 }), g, [0, 0.45, 0]); malha(new THREE.TorusGeometry(1.3, 0.09, 14, 64), mA, g, [0, 0.92, 0]).rotation.x = PI / 2;
  malha(new THREE.CylinderGeometry(0.36, 0.38, 1.35, 40), mat('#FFF3D6', { roughness: 0.6 }), g, [0, 1.6, 0]); for (let i = 0; i < 5; i++) malha(new THREE.CapsuleGeometry(0.07, 0.2 + 0.12 * (i % 3), 6, 12), mat('#FFF8E6', { roughness: 0.5 }), g, [0.36 * Math.sin(i * 1.3), 2.1 - 0.08 * (i % 3), 0.36 * Math.cos(i * 1.3)]); malha(new THREE.CylinderGeometry(0.03, 0.03, 0.26, 8), mat('#3A2A20'), g, [0, 2.38, 0]);
  const chama = grupo(g, [0, 2.4, 0]), gota = (r, h, c, z) => { const p = []; for (let i = 0; i <= 24; i++) { const u = i / 24; p.push(new THREE.Vector2(Math.max(0.0001, r * Math.sin(PI * Math.pow(u, 0.62)) * (1 - 0.35 * u)), h * u)); } return malha(new THREE.LatheGeometry(p, 32), basico(c), chama, [0, 0, z]); };
  gota(0.3, 1.05, '#FF8A1E', 0); gota(0.21, 0.78, '#FFD23E', 0.12); gota(0.11, 0.45, '#FFFFFF', 0.24);
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: radial([[0, 'rgba(255,220,130,0.85)'], [0.4, 'rgba(255,170,60,0.3)'], [1, 'rgba(255,150,40,0)']], 128), transparent: true, depthWrite: false, fog: false })); halo.position.set(0, 2.85, -0.2); g.add(halo);
  const mV = mat('#CFF1FF', { transparent: true, opacity: 0.2, roughness: 0.06, depthWrite: false, side: THREE.DoubleSide }), pv = [[1.22, 0], [1.22, 2.3]]; for (let i = 1; i <= 14; i++) { const a = i / 14 * PI / 2; pv.push([Math.max(0.0001, 1.22 * Math.cos(a)), 2.3 + 1.05 * Math.sin(a)]); }
  const vidro = malha(new THREE.LatheGeometry(pv.map(([a, b]) => new THREE.Vector2(a, b)), 56), mV, g, [0, 0.94, 0]); vidro.renderOrder = 9; malha(new THREE.SphereGeometry(0.15, 24, 18), mA, g, [0, 4.42, 0]);
  const br = mat('#FFFFFF', { transparent: true, opacity: 0.6, depthWrite: false }); const brilho = malha(new THREE.PlaneGeometry(0.12, 1.7), br, g, [-0.82, 2.2, 0.92]); brilho.rotation.y = -0.7; brilho.renderOrder = 10;
  // o quadro do espaço, que surge atrás da redoma
  const tx = tela(768, 768, (c, w, h) => { c.fillStyle = '#0A1030'; c.beginPath(); c.arc(w / 2, h / 2, w / 2, 0, 2 * PI); c.fill(); c.save(); c.clip(); const gr = c.createRadialGradient(w * 0.7, h * 0.3, 10, w * 0.7, h * 0.3, 380); gr.addColorStop(0, 'rgba(130,70,220,0.55)'); gr.addColorStop(1, 'rgba(130,70,220,0)'); c.fillStyle = gr; c.fillRect(0, 0, w, h); for (let i = 0; i < 150; i++) { c.fillStyle = ['#FFFFFF', '#CFE2FF', '#FFE9B0'][i % 3]; c.beginPath(); c.arc((i * 197) % w, (i * 131 + i * i) % h, 1.2 + (i % 7 === 0 ? 3.2 : (i % 3) * 0.9), 0, 2 * PI); c.fill(); } c.fillStyle = '#FF9F4A'; c.beginPath(); c.arc(w * 0.17, h * 0.27, 46, 0, 2 * PI); c.fill(); c.strokeStyle = '#FFE0A8'; c.lineWidth = 9; c.beginPath(); c.ellipse(w * 0.17, h * 0.27, 82, 18, -0.35, 0, 2 * PI); c.stroke(); c.restore(); });
  const espaco = grupo(g, [0, 3.0, -1.8]); malha(new THREE.CircleGeometry(2.75, 72), basico('#FFFFFF', { map: tx, transparent: true }), espaco); malha(new THREE.TorusGeometry(2.75, 0.1, 14, 90), mA, espaco);
  return { g, chama, halo, vidro, espaco };
}

// ---------- o foguete de dez fatias ----------
export function criarFatias(k) {
  const { THREE, mat, malha, tela, grupo } = k, g = grupo(), R = 1.02, H = 0.5;
  const face = (f) => { const tx = tela(1024, 96, f); tx.wrapS = THREE.RepeatWrapping; tx.offset.x = 0.5; return tx; };
  const branca = face((c, w, h) => { c.fillStyle = '#F4F8FC'; c.fillRect(0, 0, w, h); c.fillStyle = '#51607A'; c.font = '900 62px Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('1 kg', w / 2, h / 2 + 4); });
  const quente = face((c, w, h) => { c.fillStyle = '#FF6A14'; c.fillRect(0, 0, w, h); for (const x of [w / 2 - 92, w / 2, w / 2 + 92]) for (const [s, cor] of [[1, '#FFD23E'], [0.55, '#FFFFFF']]) { c.save(); c.translate(x, h - 10); c.scale(s, s); c.fillStyle = cor; c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(-34, 0, -34, -34, -14, -52); c.bezierCurveTo(-14, -38, -4, -36, -2, -44); c.bezierCurveTo(2, -58, -4, -66, 2, -78); c.bezierCurveTo(12, -58, 32, -44, 30, -22); c.bezierCurveTo(28, -6, 16, 0, 0, 0); c.fill(); c.restore(); } });
  const mT = mat('#C9D6E4', { roughness: 0.35, metalness: 0.3 }), fatias = [];
  for (let i = 0; i < 10; i++) { const f = grupo(g, [0, 0.75 + i * (H + 0.05), 0]), m = mat('#FFFFFF', { map: branca, roughness: 0.4 }), me = malha(new THREE.CylinderGeometry(R, R, H, 56), [m, mT, mT], f); fatias.push({ g: f, m, y: f.position.y }); }
  const bico = malha(new THREE.LatheGeometry(perfilCoifa(R, 1.35).slice(3), 56), mat('#F4F8FC', { roughness: 0.4 }), fatias[9].g, [0, H / 2 - 0.56, 0]);
  const pes = grupo(g); for (let i = 0; i < 4; i++) { const s = new THREE.Shape(); s.moveTo(0, 0.1); s.lineTo(0.7, -0.4); s.lineTo(0.7, 0.2); s.lineTo(0, 1.3); const f = grupo(pes); f.rotation.y = i * PI / 2 + PI / 4; malha(new THREE.ExtrudeGeometry(s, { depth: 0.08, bevelEnabled: false }), mat('#2C5BD8', { roughness: 0.5 }), f, [R - 0.03, 0.5, -0.04]); }
  return { g, fatias, branca, quente };
}

// ---------- o motor, com a parede cortada; uH esquenta, uM derrete ----------
export function criarMotor(k) {
  const { THREE, mat, malha, caixa, grupo } = k, g = grupo(), E = 0.26, AB = 0.95, u = { uH: { value: 0 }, uM: { value: 0 }, uF: { value: 0 }, uT: { value: 0 } };
  // o perfil por dentro: a câmara, a garganta e o sino (y = 0 é a boca)
  const r = (y) => { const c = [[0, 1.38], [0.5, 1.2], [1.0, 0.95], [1.5, 0.64], [1.95, 0.36], [2.2, 0.33], [2.5, 0.52], [2.8, 0.68], [3.6, 0.68]]; for (let i = 0; i < c.length - 1; i++) if (y <= c[i + 1][0]) { let e = (y - c[i][0]) / (c[i + 1][0] - c[i][0]); return lerp(c[i][1], c[i + 1][1], e); } return 0.68; };
  const ys = Array.from({ length: 61 }, (_, i) => 3.6 * i / 60), suave = ys.map((y) => { let s = 0, n = 0; for (let d = -4; d <= 4; d++) { const q = Math.min(3.6, Math.max(0, y + d * 0.05)); s += r(q); n++; } return s / n; });
  const quente = (cor, o = {}) => { const m = mat(cor, { roughness: 0.32, metalness: 0.4, side: THREE.DoubleSide, ...o }); m.onBeforeCompile = (s) => { Object.assign(s.uniforms, u); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uM; varying float vYL;').replace('#include <begin_vertex>', '#include <begin_vertex>\n{ vYL = position.y; float a = atan(position.x, position.z), q = pow(smoothstep(2.0, 0.0, position.y), 1.4); transformed.y -= uM * q * (0.42 + 0.42 * sin(a * 5.0 + 1.0) + 0.2 * sin(a * 11.0)); transformed.xz *= 1.0 + uM * q * 0.10 * sin(a * 3.0); }'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uH; varying float vYL;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\nfloat qh = uH * (0.55 + 0.45 * smoothstep(3.4, 0.6, vYL)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(1.0, 0.25, 0.03), qh); totalEmissiveRadiance += qh * vec3(0.95, 0.24, 0.02);'); }; return m; };
  const mF = quente('#AEBED2'), mD = quente('#D98A4E');
  const lat = (off, a0, len, m, pai) => { const p = ys.map((y, i) => new THREE.Vector2(suave[i] + off, y)); const me = malha(new THREE.LatheGeometry(p, 64, a0, len), m, pai); me.frustumCulled = false; return me; };
  const tras = grupo(g), frente = grupo(g); lat(E, AB, 2 * PI - 2 * AB, mF, tras); lat(0, AB, 2 * PI - 2 * AB, mD, tras); lat(E, -AB, 2 * AB, mF, frente); lat(0, -AB, 2 * AB, mD, frente);
  for (let i = 0; i < 4; i++) { const y = 0.35 + i * 0.42, ra = suave[Math.round(y / 3.6 * 60)] + E; for (const [a0, len, pai] of [[AB, 2 * PI - 2 * AB, tras], [-AB, 2 * AB, frente]]) { const gt = new THREE.TorusGeometry(ra + 0.01, 0.045, 10, 60, len); gt.rotateZ(PI / 2 - a0 - len); gt.rotateX(PI / 2); gt.translate(0, y, 0); malha(gt, mF, pai).frustumCulled = false; } }
  // a parede cortada, com o combustível gelado correndo por dentro
  const mCanal = new THREE.ShaderMaterial({ uniforms: u, side: THREE.DoubleSide, vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }', fragmentShader: 'uniform float uF, uT; varying vec2 vU; void main(){ float b = smoothstep(0.0, 0.10, vU.x) * smoothstep(1.0, 0.90, vU.x); vec3 metal = vec3(0.86, 0.90, 0.95); float s = fract(vU.y * 5.0 + uT * 1.7), on = step(1.0 - vU.y, uF); vec3 agua = mix(vec3(0.05, 0.42, 1.0), vec3(0.62, 0.95, 1.0), smoothstep(0.35, 0.55, s) * smoothstep(0.95, 0.65, s)); gl_FragColor = vec4(mix(metal, mix(vec3(0.20, 0.27, 0.40), agua, on), b), 1.0); }' });
  for (const s of [-1, 1]) { const ge = new THREE.PlaneGeometry(1, 1, 1, 60), p = ge.attributes.position, uv = ge.attributes.uv; for (let i = 0; i < p.count; i++) { const l = i % 2, j = Math.floor(i / 2), ry = suave[60 - j] + l * E, y = ys[60 - j]; p.setXYZ(i, ry * Math.sin(s * AB), y, ry * Math.cos(s * AB)); uv.setXY(i, l, y / 3.6); } const me = malha(ge, mCanal, tras); me.frustumCulled = false; }
  // a tampa de cima e os canos
  const mP = mat('#51607A', { roughness: 0.4, metalness: 0.3 }), mA = mat('#1E78F0', { roughness: 0.35 }), mL = mat('#FF7A1A', { roughness: 0.4 });
  malha(new THREE.CylinderGeometry(0.78, 1.0, 0.36, 48), mP, g, [0, 3.76, 0]); malha(new THREE.CylinderGeometry(0.45, 0.6, 0.5, 40), mP, g, [0, 4.15, 0]);
  const cano = (pts, m) => malha(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((q) => new THREE.Vector3(...q))), 40, 0.13, 16), m, g); cano([[0.3, 5.2, 0], [1.2, 4.7, 0], [1.6, 3.6, 0], [1.35, 3.1, 0], [0.92, 3.0, 0]], mA); cano([[-0.3, 5.2, 0], [-1.0, 4.9, 0], [-1.0, 4.2, 0], [-0.55, 4.05, 0]], mL);
  return { g, u, frente, tras, boca: 1.38 };
}

// ---------- o termômetro ----------
export function criarTermometro(k) {
  const { THREE, mat, basico, malha, caixa, grupo } = k, g = grupo(), mB = mat('#FFFFFF', { roughness: 0.4 });
  malha(bloco(THREE, 0.7, 3.6, 0.2, 0.3), mB, g, [0, 1.9, 0]); malha(new THREE.SphereGeometry(0.44, 32, 24), mB, g, [0, 0.35, 0]); malha(new THREE.CapsuleGeometry(0.13, 2.7, 8, 20), mat('#33435F'), g, [0, 1.95, 0.08]);
  const mQ = basico('#FF2A2A'); malha(new THREE.SphereGeometry(0.33, 32, 24), mQ, g, [0, 0.35, 0.18]); const col = malha(new THREE.CylinderGeometry(0.11, 0.11, 1, 20), mQ, g, [0, 0, 0.16]);
  for (let i = 0; i < 9; i++) caixa(0.17, i % 2 ? 0.25 : 0.31, 0.9 + i * 0.3, 0.93 + i * 0.3, 0.1, 0.115, mat('#17305E'), g);
  return { g, mQ, nivel: (n) => { const h = lerp(0.15, 2.95, n); col.scale.y = h; col.position.y = 0.45 + h / 2; } };
}

// ---------- as duas conchas da coifa e o satélite ----------
export function criarCoifa(k) {
  const { THREE, mat, malha, caixa, tela, grupo } = k, g = grupo(), R = 1.3, H = 4.4, pts = perfilCoifa(R, H).slice(1), pin = perfilCoifa(R - 0.1, H - 0.12).slice(1);
  const conchas = [0, PI].map((a0) => { const c = grupo(g); malha(new THREE.LatheGeometry(pts, 40, a0, PI), mat('#FBFDFF', { roughness: 0.38, side: THREE.DoubleSide }), c); malha(new THREE.LatheGeometry(pin, 40, a0, PI), mat('#C9A25A', { roughness: 0.7, side: THREE.DoubleSide }), c); const b = malha(new THREE.CylinderGeometry(R + 0.015, R + 0.015, 0.34, 40, 1, true, a0, PI), mat('#FF7A1A', { roughness: 0.45, side: THREE.DoubleSide }), c, [0, 0.4, 0]); malha(new THREE.CylinderGeometry(R + 0.015, R + 0.015, 0.14, 40, 1, true, a0, PI), mat('#2C5BD8', { roughness: 0.45, side: THREE.DoubleSide }), c, [0, 0.72, 0]); return c; });
  const sat = grupo(g), mO = mat('#FFC22E', { roughness: 0.25, metalness: 0.2 }), mP = mat('#2C6BE8', { roughness: 0.25, metalness: 0.3 }), mB = mat('#F4F8FC', { roughness: 0.4 });
  malha(bloco(THREE, 0.76, 1.25, 0.76, 0.08), mO, sat, [0, 0.9, 0]); for (let i = 0; i < 3; i++) caixa(-0.28, 0.28, 0.55 + i * 0.3, 0.59 + i * 0.3, 0.375, 0.395, mat('#D98A1E'), sat);
  // os painéis solares, de frente para a câmera
  for (const s of [-1, 1]) { const a = grupo(sat, [s * 0.68, 0.9, 0]); malha(bloco(THREE, 0.5, 1.2, 0.07, 0.03), mP, a); caixa(-0.27, 0.27, -0.03, 0.03, -0.02, 0.045, mB, a); caixa(-0.012, 0.012, -0.57, 0.57, 0.03, 0.045, mB, a); for (const y of [-0.3, 0.3]) caixa(-0.23, 0.23, y - 0.012, y + 0.012, 0.03, 0.045, mB, a); }
  const pr = grupo(sat, [0, 1.62, 0]), gp = new THREE.SphereGeometry(0.55, 36, 12, 0, 2 * PI, 0, 0.95); malha(gp, mat('#FFFFFF', { roughness: 0.35, side: THREE.DoubleSide }), pr, [0, 0.62, 0.14]).rotation.x = PI - 0.75; malha(new THREE.CylinderGeometry(0.05, 0.05, 0.4, 14), mB, pr, [0, 0.06, 0]); malha(new THREE.SphereGeometry(0.075, 16, 12), mat('#FF3B3B'), pr, [0, 0.4, 0.36]);
  malha(new THREE.CylinderGeometry(1.0, 1.15, 0.24, 48), mat('#51607A', { roughness: 0.4 }), g, [0, 0.12, 0]);
  return { g, conchas, sat, R, H };
}

// ---------- a base: o carro do foguete, a torre e o letreiro ----------
export function criarBase(k) {
  const { THREE, mat, basico, malha, caixa, tela, grupo } = k, carro = grupo(), torre = grupo(), mE = mat('#51607A', { roughness: 0.5 }), mL = mat('#FF7A1A', { roughness: 0.5 }), mV = mat('#E0342E', { roughness: 0.5 });
  malha(bloco(THREE, 4.2, 0.5, 3.4, 0.1), mE, carro, [0, 0.55, 0]); caixa(-2.12, 2.12, 0.62, 0.74, 1.66, 1.74, mL, carro); const rodas = []; for (const x of [-1.5, -0.5, 0.5, 1.5]) for (const z of [-1.35, 1.35]) { const r = malha(new THREE.CylinderGeometry(0.28, 0.28, 0.22, 24), mat('#232B3A'), carro, [x, 0.38, z]); r.rotation.x = PI / 2; rodas.push(r); }
  // a torre vermelha e branca, em treliça, do lado esquerdo do foguete
  const H = 11, s = 0.7; for (const x of [-s, s]) for (const z of [-s, s]) for (let i = 0; i < 6; i++) caixa(x - 0.08, x + 0.08, i * H / 6, (i + 1) * H / 6, z - 0.08, z + 0.08, i % 2 ? mat('#FFFFFF', { roughness: 0.5 }) : mV, torre);
  for (let i = 0; i <= 8; i++) { const y = 0.3 + i * (H - 0.4) / 8; caixa(-s, s, y - 0.05, y + 0.05, s - 0.04, s + 0.04, mV, torre); caixa(-s, s, y - 0.05, y + 0.05, -s - 0.04, -s + 0.04, mV, torre); if (i < 8) { const d = malha(new THREE.BoxGeometry(0.07, Math.hypot(2 * s, (H - 0.4) / 8), 0.07), mV, torre, [0, y + (H - 0.4) / 16, s]); d.rotation.z = (i % 2 ? 1 : -1) * Math.atan2(2 * s, (H - 0.4) / 8); } }
  const bracos = [4.6, 7.6].map((y) => { const b = grupo(torre, [s, y, 0]); caixa(0, 1.35, -0.12, 0.12, -0.16, 0.16, mL, b); return b; });
  const tx = tela(1536, 256, (c, w, h) => { c.fillStyle = '#17305E'; c.fillRect(0, 0, w, h); c.fillStyle = '#FFC22E'; c.fillRect(0, 0, w, 14); c.fillRect(0, h - 14, w, 14); c.fillStyle = '#FFFFFF'; c.font = '900 170px Arial, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('ALCÂNTARA', w / 2, h / 2 + 12); });
  const letreiro = grupo(); caixa(-2.3, 2.3, 0.35, 1.2, -0.08, 0.06, mat('#17305E'), letreiro); malha(new THREE.PlaneGeometry(4.4, 0.735), basico('#FFFFFF', { map: tx }), letreiro, [0, 0.775, 0.07]); for (const x of [-1.9, 1.9]) caixa(x - 0.08, x + 0.08, 0, 0.35, -0.08, 0.04, mE, letreiro);
  return { carro, rodas, torre, bracos, letreiro };
}
