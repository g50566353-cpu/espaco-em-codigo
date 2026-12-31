// Modelos 3D da Vila Coral: abre o pacote, monta as geometrias sob demanda e cria cópias paradas ou animadas.
import * as THREE from 'three';
import { unzlibSync } from 'fflate';
import { EXTRAS } from 'jogo/pecas.js';

/** Metros por unidade dos modelos: a pessoa de 6,5 unidades fica com 1,75 m. */
export const U = 0.27;
let M = new Map(), bin = null;
const TIPOS = { pos: Uint16Array, nor: Int8Array, mat: Uint8Array, idx: Uint16Array, jo: Uint8Array, pe: Uint8Array };

/** Busca o pacote. No arquivo único ele já vem dentro da página. progresso recebe de 0 a 1. */
export async function carrega(progresso = () => {}) {
  const dentro = document.getElementById('pacote'); let z;
  if (dentro) { z = Uint8Array.from(atob(dentro.textContent.trim()), (c) => c.charCodeAt(0)); dentro.remove(); progresso(1); }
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
export function prepara(mat, extra) {
  mat.onBeforeCompile = (s) => {
    s.uniforms.noite = noite; extra?.(s);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float noite; varying float vJanela;')
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = clamp(vColor.a, 0.12, 1.0);')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance += vJanela * noite * vec3(1.0, 0.72, 0.36) * 1.15;\n if (vColor.a > 1.5) totalEmissiveRadiance += vColor.rgb * (0.35 + noite * 1.4);');
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float janela; varying float vJanela;').replace('#include <color_vertex>', '#include <color_vertex>\n vJanela = janela;');
  };
  mat.customProgramCacheKey = () => 'vila' + (extra ? extra.name : ''); return mat;
}
export const MAT = prepara(new THREE.MeshStandardMaterial({ vertexColors: true, metalness: 0 }));

const geos = new Map();
/** Formas simples viram uma geometria só, com os mesmos atributos dos modelos do pacote. No nível de longe as peças finas somem e as curvas têm menos lados. */
export function junta(partes, nivel = 0) {
  const P = [], N = [], C = [], I = [], o = new THREE.Object3D(), v = new THREE.Vector3(), nm = new THREE.Matrix3(), c = new THREE.Color();
  for (const p of partes) {
    if (p.fino && nivel) continue; const k = [1, 0.7, 0.5][nivel], s = Math.max(4, Math.round((p.seg || 12) * k)); let g;
    if (p.f === 'caixa') g = new THREE.BoxGeometry(p.w, p.h, p.d); else if (p.f === 'cil') g = new THREE.CylinderGeometry(p.r1, p.r0, p.h, s, 1, false, p.ini || 0, p.arco || Math.PI * 2); else if (p.f === 'anel') g = new THREE.TorusGeometry(p.r0, p.r1, nivel ? 4 : 6, s); else { g = p.f === 'pedra' ? new THREE.IcosahedronGeometry(0.5, 0) : new THREE.SphereGeometry(0.5, Math.max(6, s), Math.max(4, Math.round(s * 0.65))); g.scale(p.w, p.h, p.d); }
    o.position.set(p.x, p.y, p.z); o.rotation.set(p.rx || 0, p.ry || 0, p.rz || 0); o.updateMatrix(); nm.getNormalMatrix(o.matrix); c.set(p.c); const a = g.attributes, b = P.length / 3;
    for (let i = 0; i < a.position.count; i++) { v.fromBufferAttribute(a.position, i).applyMatrix4(o.matrix); P.push(v.x, v.y, v.z); v.fromBufferAttribute(a.normal, i).applyMatrix3(nm).normalize(); N.push(v.x, v.y, v.z); C.push(c.r, c.g, c.b, p.brilha ? 2 : p.liso ?? 0.85); }
    if (g.index) for (const i of g.index.array) I.push(b + i); else for (let i = 0; i < a.position.count; i++) I.push(b + i); g.dispose();
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 4)); g.setAttribute('janela', new THREE.Float32BufferAttribute(new Float32Array(P.length / 3), 1)); g.setIndex(I); g.computeBoundingSphere(); g.computeBoundingBox(); return g;
}
/** Geometria em metros, já na escala pedida. troca: { nomeDaCor: [r,g,b] } pinta uma variação (carros de outra cor). */
export function geometria(n, nivel = 0, troca = null) {
  const ch = n + '/' + nivel + (troca ? JSON.stringify(troca) : ''); let g = geos.get(ch); if (g) return g;
  const m = M.get(n); if (!m) throw new Error('modelo ' + n + ' não está no pacote');
  if (m.extra) { g = junta(m.partes, nivel); geos.set(ch, g); return g; }
  const l = m.niveis[nivel], q = abre(l.pos, TIPOS.pos, 3), nv = q.length / 3, pos = new Float32Array(q.length), mat = abre(l.mat, TIPOS.mat), cor = new Float32Array(nv * 4), jan = new Float32Array(nv), pele = !!l.jo;
  for (let i = 0; i < q.length; i++) pos[i] = m.mn[i % 3] + (q[i] / 65535) * m.tam[i % 3];
  if (!pele) for (let i = 0; i < pos.length; i++) pos[i] *= U;
  for (let i = 0; i < nv; i++) { const c = m.mats[mat[i]], k = troca?.[c.n] || c.c; cor[i * 4] = k[0]; cor[i * 4 + 1] = k[1]; cor[i * 4 + 2] = k[2]; cor[i * 4 + 3] = ACESO.has(c.n) ? 2 : c.r; jan[i] = m.cls === 'predio' && c.n === 'sky' ? 1 : 0; }
  g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(abre(l.nor, TIPOS.nor, 3), 3, true)); g.setAttribute('color', new THREE.BufferAttribute(cor, 4)); g.setAttribute('janela', new THREE.BufferAttribute(jan, 1));
  g.setIndex(new THREE.BufferAttribute(abre(l.idx, TIPOS.idx, 1), 1));
  if (pele) { g.setAttribute('skinIndex', new THREE.BufferAttribute(abre(l.jo, TIPOS.jo, 4), 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(abre(l.pe, TIPOS.pe), 4, true)); }
  g.computeBoundingSphere(); g.computeBoundingBox(); geos.set(ch, g); return g;
}
const ACESO = new Set();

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
  const m = M.get(n), grupo = new THREE.Group(), ossos = m.ossos.map((o, i) => { const b = new THREE.Bone(); b.name = 'o' + i; b.position.fromArray(o.t); b.quaternion.fromArray(o.q); b.scale.fromArray(o.s); return b; }), raiz = new THREE.Group(); raiz.scale.setScalar(U); grupo.add(raiz);
  m.ossos.forEach((o, i) => (o.p < 0 ? raiz : ossos[o.p]).add(ossos[i]));
  const inv = m.ossos.map((o) => (o.ib ? new THREE.Matrix4().fromArray(o.ib) : new THREE.Matrix4())), malha = new THREE.SkinnedMesh(geometria(n, 0, troca), MAT); malha.bindMode = 'attached';
  raiz.add(malha); malha.bind(new THREE.Skeleton(ossos, inv), new THREE.Matrix4()); malha.castShadow = true; malha.receiveShadow = true;
  // A esfera de corte é fixa e folgada: braço esticado ou asa aberta não faz o corpo sumir na beira da tela.
  const e = new THREE.Box3(new THREE.Vector3(...m.mn), new THREE.Vector3(m.mn[0] + m.tam[0], m.mn[1] + m.tam[1], m.mn[2] + m.tam[2])).getBoundingSphere(new THREE.Sphere()); e.radius *= 1.25; malha.boundingSphere = e;
  return { n, grupo, raiz, malha, ossos, nivel: 0, osso: (nome) => ossos[m.ossos.findIndex((o) => o.n === nome)], poeNivel(k) { if (k !== this.nivel) { this.nivel = k; malha.geometry = geometria(n, k, troca); } } };
}
