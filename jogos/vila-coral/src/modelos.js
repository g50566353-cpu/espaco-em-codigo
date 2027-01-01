// Modelos 3D da Vila Coral: abre o pacote, monta as geometrias sob demanda e cria cópias paradas ou animadas.
import * as THREE from 'three';
import { unzlibSync } from 'fflate';
import { EXTRAS } from 'jogo/pecas.js';
import 'jogo/aeronaves.js';

/** Metros por unidade dos modelos: a pessoa de 6,5 unidades fica com 1,75 m. */
export const U = 0.27;
let M = new Map(), bin = null;
const TIPOS = { pos: Uint16Array, nor: Int8Array, mat: Uint8Array, idx: Uint16Array, jo: Uint8Array, pe: Uint8Array };

/** Texto em base64 para bytes, um pedaço por vez: de uma vez só, o celular guardaria milhões de letrinhas na memória e demoraria vinte vezes mais. */
function desfaz64(t) {
  const P = 1 << 20, n = t.length, o = new Uint8Array((n / 4) * 3 - (t.endsWith('==') ? 2 : t.endsWith('=') ? 1 : 0)); let k = 0;
  for (let i = 0; i < n; i += P) { const s = atob(t.slice(i, i + P)); for (let j = 0; j < s.length; j++) o[k++] = s.charCodeAt(j); } return o;
}
/** Busca o pacote. No arquivo único ele já vem dentro da página. progresso recebe de 0 a 1. */
export async function carrega(progresso = () => {}) {
  const dentro = document.getElementById('pacote'); let z;
  if (dentro) { z = desfaz64(dentro.textContent.trim()); dentro.remove(); progresso(1); }
  else {
    const r = await fetch('dados/modelos.bin'); if (!r.ok) throw new Error('modelos: ' + r.status);
    const total = +r.headers.get('content-length') || 8e6, partes = []; let n = 0; const l = r.body.getReader();
    for (;;) { const { done, value } = await l.read(); if (done) break; partes.push(value); n += value.length; progresso(Math.min(1, n / total)); }
    z = new Uint8Array(n); let o = 0; for (const p of partes) { z.set(p, o); o += p.length; }
  }
  const a = unzlibSync(z), dv = new DataView(a.buffer, a.byteOffset), nj = dv.getUint32(0, true), cab = JSON.parse(new TextDecoder().decode(a.subarray(4, 4 + nj)));
  const ini = 4 + nj + ((4 - (nj % 4)) % 4); bin = a.slice(ini).buffer; M = new Map(cab.map((m) => [m.n, m])); for (const [n, m] of EXTRAS) M.set(n, m);
}
const abre = ([o, n], C, passo) => { const s = new C(bin.slice(o, o + n * C.BYTES_PER_ELEMENT)); if (passo) for (let i = passo; i < n; i++) s[i] += s[i - passo]; return s; };
export const modelo = (n) => M.get(n);
export const lista = () => [...M.values()];

/** Um só material para tudo: a cor vem do vértice, e o quarto número guarda a aspereza (vidro é liso). As janelas acendem à noite. */
export const noite = { value: 0 };
/** Cores do céu agora: o vidro e a pintura lisa refletem este céu. */
export const CEU = { cima: { value: new THREE.Color(0x2f8fe6) }, baixo: { value: new THREE.Color(0xbce7f8) } };
/** Luzes da noite que chegam nos modelos: os postes mais perto (posição e força) e o farol de quem dirige. São contas no material, e não luzes da cena: ligar e apagar não refaz nada. */
export const LUZES = { n: 8, leve: false, postes: { value: [] }, farol: { value: new THREE.Vector4() }, rumo: { value: new THREE.Vector3(0, 0, 1) } };
// Neblina com sol: olhando para o lado do sol, o ar distante fica mais claro e mais quente, igual ao céu atrás dele.
THREE.ShaderChunk.fog_fragment = THREE.ShaderChunk.fog_fragment.replace('gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );', `vec3 corAr = fogColor;
#if ( defined( STANDARD ) || defined( LAMBERT ) ) && NUM_DIR_LIGHTS > 0
 if (fogFactor > 0.0 && fogNear > 5.0) corAr += directionalLights[0].color * pow(max(dot(normalize(-vViewPosition), directionalLights[0].direction), 0.0), 8.0) * 0.06;
#endif
 gl_FragColor.rgb = mix(gl_FragColor.rgb, corAr, fogFactor);`);
if (!THREE.ShaderChunk.fog_fragment.includes('corAr')) throw new Error('a neblina do Three.js mudou de texto');
/** Desenho da luz do sol no fundo do mar: linhas claras que andam sobre tudo o que está abaixo da superfície. */
export const MARE = { t: { value: 0 }, luz: { value: 0 } };
export function caustica(s) {
  s.uniforms.tMar = MARE.t; s.uniforms.luzMar = MARE.luz;
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vMar; uniform float tMar;').replace('#include <project_vertex>', '#include <project_vertex>\n { vec4 qM = vec4(transformed, 1.0);\n#ifdef USE_INSTANCING\n qM = instanceMatrix * qM;\n#endif\n vMar = (modelMatrix * qM).xyz; }');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vMar; uniform float tMar, luzMar;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n if (vMar.y < -0.2 && luzMar > 0.01) { vec2 q = vMar.xz * 0.8; float a = sin(q.x + tMar) + sin(q.y * 1.1 - tMar * 0.8 + sin(q.x * 0.7 + tMar * 0.5) * 1.5), b = sin(q.x * 0.8 - q.y * 0.6 - tMar * 0.9) + sin(q.y * 0.9 + q.x * 0.5 + tMar * 0.7); float k = pow(max(0.0, 1.0 - abs(a) * 0.6), 5.0) + pow(max(0.0, 1.0 - abs(b) * 0.6), 5.0); totalEmissiveRadiance += diffuseColor.rgb * k * luzMar * exp(vMar.y * 0.06); }');
}
export function prepara(mat, extra) {
  mat.onBeforeCompile = (s) => {
    s.uniforms.noite = noite; Object.assign(s.uniforms, { ceuCima: CEU.cima, ceuBaixo: CEU.baixo, lampadas: LUZES.postes, farol: LUZES.farol, rumoFarol: LUZES.rumo }); while (LUZES.postes.value.length < LUZES.n) LUZES.postes.value.push(new THREE.Vector4());
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nuniform float noite; varying float vJanela, vPe; uniform vec3 ceuCima, ceuBaixo, rumoFarol; uniform vec4 lampadas[${LUZES.n}], farol;`)
      // O pé de prédio, árvore e poste recebe menos luz do céu: a cor escurece de leve até 1,4 m do chão.
      .replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.rgb *= vPe;')
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = clamp(vColor.a, 0.12, 1.0);')
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>\n totalEmissiveRadiance += vJanela * noite * vec3(1.0, 0.5, 0.15) * 1.05;\n if (vColor.a > 1.5) totalEmissiveRadiance += vColor.rgb * (0.35 + noite * 1.4);
 { vec3 vis = normalize(vViewPosition), nM = inverseTransformDirection(normal, viewMatrix); float rasa = 1.0 - max(dot(normal, vis), 0.0);
${LUZES.leve ? '#define LEVE' : ''}
#if NUM_HEMI_LIGHTS > 0 && !defined( LEVE )
  // Contorno (no celular fica de fora, com o reflexo do céu: são contas por ponto da tela): a borda da forma pega a luz do céu.
  totalEmissiveRadiance += diffuseColor.rgb * hemisphereLights[0].skyColor * rasa * rasa * rasa * 0.22 * (0.6 + 0.4 * nM.y);
#endif
#ifndef LEVE
  if (vColor.a < 0.5) { vec3 rf = reflect(-inverseTransformDirection(vis, viewMatrix), nM); float pq = rasa * rasa; totalEmissiveRadiance += mix(ceuBaixo, ceuCima, 1.0 - exp(-max(rf.y, 0.0) * 3.4)) * smoothstep(-0.25, 0.1, rf.y) * (0.07 + 0.5 * pq * pq) * (1.0 - vColor.a * 2.0); }
#endif
  // Longe da câmera ninguém nota a luz do poste numa parede: a conta só vale até 45 m.
  if (noite > 0.3 && dot(vViewPosition, vViewPosition) < 2025.0) { float fim = 1.0 - smoothstep(900.0, 2025.0, dot(vViewPosition, vViewPosition)); vec3 som = vec3(0.0); for (int i = 0; i < ${LUZES.n}; i++) { vec4 l = lampadas[i]; if (l.w > 0.0) { vec3 d = l.xyz - vMar; float r = dot(d, d), a = max(0.0, 1.0 - r / 225.0); som += vec3(1.0, 0.56, 0.22) * (l.w * a * a / (1.0 + r * 0.05) * max(0.0, dot(nM, d) * inversesqrt(r) * 0.8 + 0.2)); } }
   if (farol.w > 0.0) { vec3 d = vMar - farol.xyz; float r = length(d); d /= max(r, 0.01); som += vec3(1.0, 0.9, 0.7) * (farol.w * smoothstep(0.86, 0.97, dot(d, rumoFarol)) * max(0.0, 1.0 - r / 38.0) * max(0.0, 0.25 - 0.75 * dot(nM, d))); }
   totalEmissiveRadiance += diffuseColor.rgb * som * fim * 2.6 * smoothstep(0.3, 0.8, noite); } }`);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float janela; varying float vJanela, vPe;').replace('#include <color_vertex>', '#include <color_vertex>\n vJanela = janela; vPe = 1.0;\n#ifdef USE_INSTANCING\n vPe = mix(0.74, 1.0, smoothstep(0.0, 1.4, position.y));\n#endif'); caustica(s); extra?.(s);
  };
  mat.customProgramCacheKey = () => 'vila' + (extra ? extra.name : ''); return mat;
}
export const MAT = prepara(new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0 }));

const geos = new Map();
/** Folha chata dos dois lados: nasce em (0,0,0), alarga no meio e cai na ponta. p.comp, p.larg, p.sobe e p.cai em metros; p.gira é para onde ela aponta. */
function folha(p) {
  const S = Math.sin(p.gira), C = Math.cos(p.gira), L = p.larg / 2, em = (f, y, l) => [S * f + C * l, y, C * f - S * l], B = em(0, 0, 0), D = em(p.comp * 0.5, p.sobe, L), E = em(p.comp * 0.5, p.sobe, -L), T = em(p.comp, p.sobe - p.cai, 0), pos = [B, D, E, E, D, T, B, E, D, D, E, T].flat(), g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.computeVertexNormals();
  // p.clara: os dois lados recebem a mesma luz, e a folha vista de quina não troca de cor.
  if (p.clara) { const n = g.attributes.normal; for (let i = 0; i < n.count; i++) n.setXYZ(i, S * 0.35, 0.87, C * 0.35); } return g;
}
/**
 * Casco por seções: p.sec é uma lista de [z, [[x, y], ...]], da popa à proa, com meia seção da quilha até a borda. O outro lado é o espelho.
 * p.fecha tampa a popa; p.por muda a cor por faixa de altura não é preciso: cada faixa do casco é uma peça própria.
 */
function casco(p) {
  const pos = [], idx = [], L = p.sec.map(([z, m]) => [...m.map(([x, y]) => [x, y, z]).reverse(), ...m.slice(p.aberto || m[0][0] > 1e-4 ? 0 : 1).map(([x, y]) => [-x, y, z])]), n = L[0].length; for (const s of L) for (const q of s) pos.push(...q);
  const corte = p.sec[0][1].length - 1;   // entre a metade direita e a esquerda só há face quando a quilha é uma aresta única
  for (let i = 0; i + 1 < L.length; i++) for (let j = 0; j + 1 < n; j++) { if (p.aberto && j === corte) continue; const a = i * n + j, b = a + 1, c = a + n, d = c + 1; idx.push(a, c, b, b, c, d); }
  if (p.fecha) { const b = pos.length / 3; for (const q of L[0]) pos.push(...q); for (let j = 1; j + 1 < n; j++) idx.push(b, b + j, b + j + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
/**
 * Corpo liso que passa por várias estações, como a fuselagem e a asa. p.est é uma lista de [posição, a, b, ra, rb] ao longo do eixo p.e:
 * em "z" a seção é (x, y); em "x" e em "y" ela é a corda e a grossura de uma asa. p.de e p.ate recortam um pedaço do comprimento e p.t0 e p.t1, um
 * pedaço da volta; com p.sobe, o pedaço fica um pouco acima da pele e vira janela, porta ou faixa que acompanha a curva.
 */
function tubo(p, nivel) {
  const E = p.est, N = E.length - 1, em = (u) => { const i = Math.min(N - 1, Math.floor(u)), t = u - i, q = (k, j) => (k < 0 ? 2 * E[0][j] - E[1][j] : k > N ? 2 * E[N][j] - E[N - 1][j] : E[k][j]); return E[0].map((_, j) => { const a = q(i - 1, j), b = q(i, j), c = q(i + 1, j), d = q(i + 2, j), v = 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t); return p.reto ? b + (c - b) * t : v; }); };
  const onde = (x) => { const s = Math.sign(E[N][0] - E[0][0]); let a = 0, b = N; for (let k = 0; k < 24; k++) { const m = (a + b) / 2; if ((em(m)[0] - x) * s < 0) a = m; else b = m; } return (a + b) / 2; };
  const u0 = p.de === undefined ? 0 : onde(p.de), u1 = p.ate === undefined ? N : onde(p.ate), todo = p.t0 === undefined, t0 = p.t0 ?? 0, t1 = p.t1 ?? Math.PI * 2, n = Math.max(1, Math.round((p.n || (p.reto ? N : N * 3)) * (p.reto ? 1 : [1, 0.67, 0.34][nivel]))), s = Math.max(todo ? 6 : 1, Math.round((p.seg || 20) * [1, 0.65, 0.42][nivel])), pos = [], idx = [], W = todo ? s : s + 1, sb = p.sobe || 0, lug = (a, b, c) => (p.e === 'x' ? [a, c, b] : p.e === 'y' ? [c, a, b] : [b, c, a]);
  const c0 = []; for (let i = 0; i <= n; i++) { const [o, a, b, ra, rb] = em(u0 + ((u1 - u0) * i) / n); c0.push(lug(o, a, b)); for (let j = 0; j < W; j++) { const t = t0 + ((t1 - t0) * j) / s, C = Math.cos(t), S = Math.sin(t), q = p.quad || 1, f = p.e && p.e !== 'z' ? 0.64 + 0.36 * C : 1; pos.push(...lug(o, a + Math.sign(C) * Math.abs(C) ** q * (Math.abs(ra) + sb), b + Math.sign(S) * Math.abs(S) ** q * (Math.abs(rb) + sb) * f)); } }
  for (let i = 0; i < n; i++) for (let j = 0; j < s; j++) { const a = i * W + j, b = i * W + ((j + 1) % W), c = a + W, d = b + W; idx.push(a, b, c, b, d, c); }
  // A face olha sempre para fora: se a primeira do meio aponta para o eixo, todas são viradas.
  const v = (k) => new THREE.Vector3(pos[k * 3], pos[k * 3 + 1], pos[k * 3 + 2]), m = Math.floor(n / 2) * s * 6, [A, B, D] = [v(idx[m]), v(idx[m + 1]), v(idx[m + 2])], nn = B.clone().sub(A).cross(D.clone().sub(A)), ce = new THREE.Vector3(...c0[Math.floor(n / 2)]), fora = A.add(B).add(D).divideScalar(3).sub(ce); if (nn.dot(fora) < 0) for (let k = 0; k < idx.length; k += 3) [idx[k + 1], idx[k + 2]] = [idx[k + 2], idx[k + 1]];
  if (p.fecha) for (const i of [0, n]) { const b = pos.length / 3, c = new THREE.Vector3(...c0[i]), eixo = c.clone().sub(new THREE.Vector3(...c0[i ? n - 1 : 1])); for (let j = 0; j < W; j++) pos.push(...v(i * W + j).toArray()); pos.push(...c.toArray()); const q = v(b).sub(c).cross(v(b + 1).sub(c)).dot(eixo) > 0; for (let j = 0; j < s; j++) { const a = b + j, d = b + ((j + 1) % W); idx.push(b + W, ...(q ? [a, d] : [d, a])); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
/** Formas simples viram uma geometria só, com os mesmos atributos dos modelos do pacote. No nível de longe as peças finas somem e as curvas têm menos lados. */
export function junta(partes, nivel = 0) {
  const P = [], N = [], C = [], I = [], J = [], O = [], o = new THREE.Object3D(), v = new THREE.Vector3(), nm = new THREE.Matrix3(), c = new THREE.Color();
  for (const p of partes) {
    if (p.fino && nivel >= p.fino) continue; const k = [1, 0.7, 0.5][nivel], s = Math.max(4, Math.round((p.seg || 12) * k)); let g;
    if (p.f === 'caixa') g = new THREE.BoxGeometry(p.w, p.h, p.d); else if (p.f === 'cil') g = new THREE.CylinderGeometry(p.r1, p.r0, p.h, p.seg < 4 ? 3 : s, 1, !!p.oco, p.ini || 0, p.arco || Math.PI * 2); else if (p.f === 'folha') g = folha(p); else if (p.f === 'anel') g = new THREE.TorusGeometry(p.r0, p.r1, nivel ? 4 : 6, s, p.arco || Math.PI * 2); else if (p.f === 'ext') { g = new THREE.ExtrudeGeometry(new THREE.Shape(p.pts.map((q) => new THREE.Vector2(...q))), { depth: p.d, bevelEnabled: false, steps: 1 }); g.translate(0, 0, -p.d / 2); } else if (p.f === 'torno') g = new THREE.LatheGeometry(p.pts.map((q) => new THREE.Vector2(...q)), Math.max(6, Math.round((p.seg || 16) * k))); else if (p.f === 'casco') g = casco(p, nivel); else if (p.f === 'tubo') g = tubo(p, nivel); else { g = p.f === 'pedra' ? new THREE.IcosahedronGeometry(0.5, 0) : new THREE.SphereGeometry(0.5, Math.max(p.seg < 7 ? 4 + (nivel < 2) : 6, s), Math.max(p.seg < 7 ? 3 : 4, Math.round(s * 0.65))); g.scale(p.w, p.h, p.d); }
    o.position.set(p.x, p.y, p.z); o.rotation.set(p.rx || 0, p.ry || 0, p.rz || 0); o.updateMatrix(); nm.getNormalMatrix(o.matrix); c.set(p.c); const a = g.attributes, b = P.length / 3;
    for (let i = 0; i < a.position.count; i++) { v.fromBufferAttribute(a.position, i).applyMatrix4(o.matrix); P.push(v.x, v.y, v.z); v.fromBufferAttribute(a.normal, i).applyMatrix3(nm).normalize(); N.push(v.x, v.y, v.z); C.push(c.r, c.g, c.b, p.brilha ? 2 : p.liso ?? 0.85); J.push(p.jan ? 1 : 0); O.push(p.o || 0); }
    if (g.index) for (const i of g.index.array) I.push(b + i); else for (let i = 0; i < a.position.count; i++) I.push(b + i); g.dispose();
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 4)); g.setAttribute('janela', new THREE.Float32BufferAttribute(J, 1)); if (O.some((q) => q)) g.userData.ossos = O; g.setIndex(I); g.computeBoundingSphere(); g.computeBoundingBox(); return g;
}
/** Geometria em metros, já na escala pedida. troca: { nomeDaCor: [r,g,b] } pinta uma variação (carros de outra cor). */
export function geometria(n, nivel = 0, troca = null) {
  const ch = n + '/' + nivel + (troca ? JSON.stringify(troca) : ''); let g = geos.get(ch); if (g) return g;
  const m = M.get(n); if (!m) throw new Error('modelo ' + n + ' não está no pacote');
  if (m.extra) {
    g = junta(m.pinta && troca ? m.partes.map((p) => (troca[p.tinta] ? { ...p, c: new THREE.Color(...troca[p.tinta]) } : p)) : m.partes, nivel); const o = g.userData.ossos, nv = g.attributes.position.count;
    if (m.ossos) { const a = new Uint8Array(nv * 4), b = new Uint8Array(nv * 4); for (let i = 0; i < nv; i++) { a[i * 4] = o ? o[i] : 0; b[i * 4] = 255; } g.setAttribute('skinIndex', new THREE.BufferAttribute(a, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(b, 4, true)); }
    geos.set(ch, g); return g;
  }
  // Variação de cor: só a cor é nova; forma, ossos e índices são os mesmos do original, na mesma memória.
  if (troca) {
    const b = geometria(n, nivel), mat = abre(m.niveis[nivel].mat, TIPOS.mat), cor = b.attributes.color.array.slice(); for (let i = 0; i < mat.length; i++) { const k = troca[m.mats[mat[i]].n]; if (k) cor.set(k, i * 4); }
    g = new THREE.BufferGeometry(); for (const a in b.attributes) g.setAttribute(a, a === 'color' ? new THREE.BufferAttribute(cor, 4) : b.attributes[a]); g.setIndex(b.index); g.boundingSphere = b.boundingSphere; g.boundingBox = b.boundingBox; geos.set(ch, g); return g;
  }
  const l = m.niveis[nivel], q = abre(l.pos, TIPOS.pos, 3), nv = q.length / 3, pos = new Float32Array(q.length), mat = abre(l.mat, TIPOS.mat), cor = new Float32Array(nv * 4), jan = new Float32Array(nv), pele = !!l.jo;
  for (let i = 0; i < q.length; i++) pos[i] = m.mn[i % 3] + (q[i] / 65535) * m.tam[i % 3];
  if (!pele) for (let i = 0; i < pos.length; i++) pos[i] *= U;
  for (let i = 0; i < nv; i++) { const c = m.mats[mat[i]], k = c.c; cor[i * 4] = k[0]; cor[i * 4 + 1] = k[1]; cor[i * 4 + 2] = k[2]; cor[i * 4 + 3] = ACESO.has(c.n) ? 2 : c.r; jan[i] = m.cls === 'predio' && c.n === 'sky' ? 1 : 0; }
  g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(abre(l.nor, TIPOS.nor, 3), 3, true)); g.setAttribute('color', new THREE.BufferAttribute(cor, 4)); g.setAttribute('janela', new THREE.BufferAttribute(jan, 1));
  g.setIndex(new THREE.BufferAttribute(abre(l.idx, TIPOS.idx, 1), 1));
  if (pele) { g.setAttribute('skinIndex', new THREE.BufferAttribute(abre(l.jo, TIPOS.jo, 4), 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(abre(l.pe, TIPOS.pe), 4, true)); }
  g.computeBoundingSphere(); g.computeBoundingBox(); geos.set(ch, g); return g;
}
const ACESO = new Set();

/** Na passada da sombra, no celular e no tablet, vale o modelo de longe: a sombra tem pontos de 8 cm e não mostra a diferença. */
export const SOMBRA = { on: false };
export function sombraLeve(malha, n) { let g = malha.geometry, l = null; Object.defineProperty(malha, 'geometry', { get: () => (SOMBRA.on ? (l ||= geometria(n, 2)) : g), set: (v) => { g = v; }, configurable: true }); return malha; }

const clipes = new Map();
export function clipesDe(n) {
  let c = clipes.get(n); if (c) return c; const m = M.get(n); c = {};
  for (const a of m.clipes || []) {
    const tr = a.tr.map((t) => { const tempo = abre(t.t, Float32Array), alvo = `${t.o}`; let v = t.c === 'q' ? Float32Array.from(abre(t.v, Int16Array, 4), (x) => x / 32767) : abre(t.v, Float32Array); return new (t.c === 'q' ? THREE.QuaternionKeyframeTrack : THREE.VectorKeyframeTrack)(`o${alvo}.${{ t: 'position', q: 'quaternion', s: 'scale' }[t.c]}`, tempo, v, t.g ? THREE.InterpolateDiscrete : undefined); });
    c[a.n] = new THREE.AnimationClip(a.n, a.d, tr);
  }
  clipes.set(n, c); return c;
}
/** Cópia com ossos: { grupo, malha, osso(nome), troca(n) }. O grupo fica em metros, com a frente para +z e os pés em y = 0. */
export function animado(n, troca = null) {
  const m = M.get(n), grupo = new THREE.Group(), ossos = m.ossos.map((o, i) => { const b = new THREE.Bone(); b.name = 'o' + i; b.position.fromArray(o.t); b.quaternion.fromArray(o.q); b.scale.fromArray(o.s); return b; }), raiz = new THREE.Group(); raiz.scale.setScalar(m.extra ? 1 : U); grupo.add(raiz);
  m.ossos.forEach((o, i) => (o.p < 0 ? raiz : ossos[o.p]).add(ossos[i]));
  if (m.extra) raiz.updateMatrixWorld(true);
  const inv = m.ossos.map((o, i) => (m.extra ? ossos[i].matrixWorld.clone().invert() : o.ib ? new THREE.Matrix4().fromArray(o.ib) : new THREE.Matrix4())), malha = new THREE.SkinnedMesh(geometria(n, 0, troca), MAT); malha.bindMode = 'attached';
  raiz.add(malha); malha.bind(new THREE.Skeleton(ossos, inv), new THREE.Matrix4()); malha.castShadow = true; malha.receiveShadow = true; sombraLeve(malha, n);
  // A esfera de corte é fixa e folgada: braço esticado ou asa aberta não faz o corpo sumir na beira da tela.
  const e = new THREE.Box3(new THREE.Vector3(...m.mn), new THREE.Vector3(m.mn[0] + m.tam[0], m.mn[1] + m.tam[1], m.mn[2] + m.tam[2])).getBoundingSphere(new THREE.Sphere()); if (m.extra) { e.center.multiplyScalar(U); e.radius *= U; } e.radius *= 1.25; malha.boundingSphere = e;
  return { n, grupo, raiz, malha, ossos, nivel: 0, osso: (nome) => ossos[m.ossos.findIndex((o) => o.n === nome)], poeNivel(k) { if (k !== this.nivel) { this.nivel = k; malha.geometry = geometria(n, k, troca); } } };
}
