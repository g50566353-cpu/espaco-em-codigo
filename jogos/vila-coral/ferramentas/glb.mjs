// Leitura de um GLB simples (sem textura nem compressão) e contas de matriz 4x4 em coluna.
import { readFileSync } from 'node:fs';
const TIPO = { 5120: Int8Array, 5121: Uint8Array, 5122: Int16Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array }, N = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 };
export function le(caminho) {
  const b = readFileSync(caminho), n = b.readUInt32LE(12), j = JSON.parse(b.subarray(20, 20 + n).toString('utf8')), ini = 20 + n + 8;
  j.dados = (i) => { const a = j.accessors[i], v = j.bufferViews[a.bufferView], C = TIPO[a.componentType], k = N[a.type], tam = C.BYTES_PER_ELEMENT, passo = v.byteStride || k * tam, o0 = ini + (v.byteOffset || 0) + (a.byteOffset || 0), s = new C(a.count * k), dv = new DataView(b.buffer, b.byteOffset); if (a.sparse) throw new Error('acessor esparso: ' + caminho);
    const g = { 5120: 'getInt8', 5121: 'getUint8', 5122: 'getInt16', 5123: 'getUint16', 5125: 'getUint32', 5126: 'getFloat32' }[a.componentType]; for (let e = 0; e < a.count; e++) for (let c = 0; c < k; c++) s[e * k + c] = dv[g](o0 + e * passo + c * tam, true);
    if (a.normalized) { const m = { 5121: 255, 5123: 65535, 5120: 127, 5122: 32767 }[a.componentType]; return Float32Array.from(s, (x) => Math.max(-1, x / m)); } return s; };
  return j;
}
export const mul = (a, b) => { const o = new Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; };
export function trs(t, q, s) { const [x, y, z, w] = q; return [(1 - 2 * (y * y + z * z)) * s[0], 2 * (x * y + z * w) * s[0], 2 * (x * z - y * w) * s[0], 0, 2 * (x * y - z * w) * s[1], (1 - 2 * (x * x + z * z)) * s[1], 2 * (y * z + x * w) * s[1], 0, 2 * (x * z + y * w) * s[2], 2 * (y * z - x * w) * s[2], (1 - 2 * (x * x + y * y)) * s[2], 0, ...t, 1]; }
export const doNo = (n) => { if (n.matrix) throw new Error('nó com matriz'); return { t: n.translation || [0, 0, 0], q: n.rotation || [0, 0, 0, 1], s: n.scale || [1, 1, 1] }; };
export const ponto = (m, x, y, z) => [m[0] * x + m[4] * y + m[8] * z + m[12], m[1] * x + m[5] * y + m[9] * z + m[13], m[2] * x + m[6] * y + m[10] * z + m[14]];
export function inversa(m) {
  const a = [0, 1, 2, 3].map((r) => [m[r], m[4 + r], m[8 + r], m[12 + r], ...[0, 1, 2, 3].map((c) => +(c === r))]);
  for (let c = 0; c < 4; c++) { let p = c; for (let r = c; r < 4; r++) if (Math.abs(a[r][c]) > Math.abs(a[p][c])) p = r; if (Math.abs(a[p][c]) < 1e-9) return null; [a[c], a[p]] = [a[p], a[c]]; const d = a[c][c]; for (let k = 0; k < 8; k++) a[c][k] /= d; for (let r = 0; r < 4; r++) if (r !== c) { const f = a[r][c]; for (let k = 0; k < 8; k++) a[r][k] -= f * a[c][k]; } }
  const o = []; for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o.push(a[r][4 + c]); return o;
}
