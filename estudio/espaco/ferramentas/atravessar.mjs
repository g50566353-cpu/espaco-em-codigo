// Procura objeto que entra dentro de outro objeto.
// Em cada instante, sorteia pontos na superfície de cada peça e vê quais caem dentro de outra peça. Só conta o que aparece no quadro.
//   node estudio/espaco/ferramentas/atravessar.mjs <projeto> [--passo 0.5] [--t0 0] [--t1 fim] [--juntos 3] [--limite 7]
// O limite é a profundidade em pixels da tela (num quadro com lado menor de 540). Duas listas saem:
//   MEXENDO: a posição de uma peça em relação à outra muda no vídeo (uma entra na outra de verdade);
//   PARADO: peças de montagens diferentes que nascem uma dentro da outra (uma planta dentro do sofá). Encaixe de propósito também cai aqui: confira no quadro.
// Fio é ligado na tomada: nada é medido dentro de um tubo. Peça com userData.encaixe = true fica fora da conta (chama do forno, por exemplo).
// Peças do mesmo corpo (userData.corpo, num grupo de cima) não são comparadas: braço no ombro é encaixe. Não vê malha instanciada (gotas, grades) nem vidro.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from '../../motor3d/node_modules/playwright-core/index.mjs';
import { opcoesNavegador } from '../../ambiente.mjs';
import { args, pastaProjeto, lerJson, ESPACO } from './comum.mjs';
const A = args(process.argv.slice(2)), nome = A._[0], pasta = pastaProjeto(nome), plano = lerJson(path.join(pasta, 'plano.json')), lin = lerJson(path.join(pasta, 'linhas.json'));
const [W, H] = plano.formato === 'deitado' ? [960, 540] : [540, 960], fim = +(A.t1 || lin.total + (plano.cauda ?? 1.7) - 0.05), passo = +(A.passo || 0.5), limite = +(A.limite || 7), juntos = +(A.juntos || 3);
const RAIZ = path.resolve(ESPACO, '..'), TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.ttf': 'font/ttf', '.otf': 'font/otf' };
const srv = http.createServer((q, r) => { const u = decodeURIComponent(new URL(q.url, 'http://l').pathname), p = path.normalize(path.join(RAIZ, u.startsWith('/motor3d') ? u : '/espaco' + u)); if (!p.startsWith(RAIZ)) { r.writeHead(403); return r.end(); } fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TIPOS[path.extname(p)] || 'application/octet-stream' }); r.end(d); }); });
await new Promise((r) => srv.listen(0, '127.0.0.1', r));
const ts = []; for (let t = +(A.t0 || 0); t < fim; t += passo) ts.push(+t.toFixed(3));
const total = ts.length, pares = new Map();

// roda dentro da página: mede um instante e devolve os pares que se atravessam
function medir([t, LIM, ALTO]) {
  const { THREE, scene, camera } = window.__mundo; window.__desenhar(t); scene.updateMatrixWorld(true); camera.updateMatrixWorld(true);
  const S = (window.__atr ??= { n: 0, geo: new Map(), v: new THREE.Vector3() }), foco = ALTO / 2 / Math.tan(camera.fov * Math.PI / 360);
  const dados = (o) => { const g = o.geometry; let d = S.geo.get(g.uuid); if (d && !o.isSkinnedMesh) return d; const P = g.attributes.position, I = g.index, n = Math.floor((I ? I.count : P.count) / 3), T = new Float32Array(n * 9), v = S.v; let area = 0; const ac = new Float32Array(n), a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
    for (let i = 0; i < n; i++) { [a, b, c].forEach((q, k) => { const j = I ? I.getX(i * 3 + k) : i * 3 + k; if (o.isSkinnedMesh) o.getVertexPosition(j, q); else q.fromBufferAttribute(P, j); q.toArray(T, i * 9 + k * 3); }); area += b.sub(a).cross(c.sub(a)).length(); ac[i] = area; }
    const caixa = new THREE.Box3().setFromArray(T), pts = [], tam = caixa.getSize(new THREE.Vector3()); let s = 7; const al = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    for (let i = 0; i < 160 && area > 0; i++) { const r = al() * area; let x = 0, y = n - 1; while (x < y) { const m = (x + y) >> 1; if (ac[m] < r) x = m + 1; else y = m; } let u = al(), w = al(); if (u + w > 1) { u = 1 - u; w = 1 - w; } const k = x * 9; pts.push([0, 1, 2].map((e) => T[k + e] + u * (T[k + 3 + e] - T[k + e]) + w * (T[k + 6 + e] - T[k + e]))); }
    d = { T, n, caixa, pts, tubo: g.type === 'TubeGeometry', chato: Math.min(tam.x, tam.y, tam.z) < 1e-4 * Math.max(tam.x, tam.y, tam.z) }; S.geo.set(g.uuid, d); return d; };
  // quantas faces ficam adiante e a distância até a mais próxima, para os dois lados (encostar dá zero)
  const raio = (d, p, q) => { let n = 0, perto = 1e9; const T = d.T; for (let i = 0; i < d.n * 9; i += 9) { const ax = T[i], ay = T[i + 1], az = T[i + 2], e1x = T[i + 3] - ax, e1y = T[i + 4] - ay, e1z = T[i + 5] - az, e2x = T[i + 6] - ax, e2y = T[i + 7] - ay, e2z = T[i + 8] - az, hx = q[1] * e2z - q[2] * e2y, hy = q[2] * e2x - q[0] * e2z, hz = q[0] * e2y - q[1] * e2x, det = e1x * hx + e1y * hy + e1z * hz; if (Math.abs(det) < 1e-12) continue; const f = 1 / det, sx = p[0] - ax, sy = p[1] - ay, sz = p[2] - az, u = f * (sx * hx + sy * hy + sz * hz); if (u < 0 || u > 1) continue; const kx = sy * e1z - sz * e1y, ky = sz * e1x - sx * e1z, kz = sx * e1y - sy * e1x, v = f * (q[0] * kx + q[1] * ky + q[2] * kz); if (v < 0 || u + v > 1) continue; const l = f * (e2x * kx + e2y * ky + e2z * kz); perto = Math.min(perto, Math.abs(l)); if (l > 1e-7) n++; } return [n, perto]; };
  const D1 = [0.5773, 0.6113, 0.5413], D2 = [-0.3511, 0.8233, -0.4461], EIXOS = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
  const L = [], tronco = new THREE.Frustum().setFromProjectionMatrix(new THREE.Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse)), anda = (o, corpo, topo) => { if (!o.visible) return; if (o.userData.corpo) corpo = o.userData.corpo; if (o.isMesh && !o.isInstancedMesh && o.geometry?.attributes?.position) { const m = [].concat(o.material)[0]; if (m && m.side !== THREE.BackSide && m.depthWrite !== false && !(m.transparent && m.opacity < 0.6) && m.visible !== false) { const d = dados(o), b = d.caixa.clone().applyMatrix4(o.matrixWorld); if (!d.chato && tronco.intersectsBox(b) && b.getSize(S.v).length() < 60 && Math.abs(o.matrixWorld.determinant()) > 1e-9) L.push({ o, d, b, corpo, topo, id: (o.userData.idA ??= ++S.n) }); } } for (const f of o.children) anda(f, corpo, topo ?? (scene.userData.palcos?.includes(o) || !scene.userData.palcos ? f.uuid : null)); };
  for (const f of scene.children) anda(f, null, null);
  const fora = [], inv = new THREE.Matrix4(), rel = new THREE.Matrix4(), v = new THREE.Vector3(), w = new THREE.Vector3(), diz = (x) => { const o = x.o, m = [].concat(o.material)[0], z = x.b.getSize(new THREE.Vector3()), q = x.b.getCenter(new THREE.Vector3()); return `${x.corpo || o.name || o.geometry.type.replace('Geometry', '')} #${m.color ? m.color.getHexString() : '-'} (${[z.x, z.y, z.z].map((k) => k.toFixed(2)).join('x')}) em ${[q.x, q.y, q.z].map((k) => k.toFixed(1)).join(',')}`; };
  for (let i = 0; i < L.length; i++) for (let j = 0; j < L.length; j++) { if (i === j) continue; const a = L[i], b = L[j]; if (b.d.tubo || a.o.userData.encaixe || b.o.userData.encaixe) continue; if (a.corpo && a.corpo === b.corpo) continue; if (!a.b.intersectsBox(b.b)) continue; inv.copy(b.o.matrixWorld).invert(); rel.multiplyMatrices(inv, a.o.matrixWorld); let pior = 0, onde = null, n = 0;
    for (const p of a.d.pts) { v.fromArray(p).applyMatrix4(rel); if (!b.d.caixa.containsPoint(v)) continue; const q = v.toArray(); if (!(raio(b.d, q, D1)[0] % 2) || !(raio(b.d, q, D2)[0] % 2)) continue; let f = 1e9; for (const x of EIXOS) { const l = raio(b.d, q, x)[1]; if (l < 1e8) { w.fromArray(x).transformDirection(b.o.matrixWorld); f = Math.min(f, l * S.v.fromArray(x).applyMatrix3(new THREE.Matrix3().setFromMatrix4(b.o.matrixWorld)).length()); } } v.fromArray(p).applyMatrix4(a.o.matrixWorld); const px = f * foco / Math.max(0.05, camera.position.distanceTo(v)); w.copy(v).project(camera); if (Math.abs(w.x) > 1 || Math.abs(w.y) > 1) continue; if (px > LIM) n++; if (px > pior) { pior = px; onde = [Math.round((w.x + 1) * 50), Math.round((1 - w.y) * 50)]; } }
    if (pior > LIM) { const m = a.id < b.id ? rel.clone() : rel.clone().invert(); fora.push({ par: [a.id, b.id].sort((x, y) => x - y).join('-'), a: diz(a), b: diz(b), px: +pior.toFixed(1), n, onde, rel: m.elements.map((x) => +x.toFixed(3)), topo: a.topo !== b.topo }); } }
  return fora;
}
async function um() {
  const nav = await chromium.launch(opcoesNavegador({ swiftshader: true })), pag = await nav.newPage({ viewport: { width: W / 4, height: H / 4 } });
  await pag.goto(`http://127.0.0.1:${srv.address().port}/index.html?cena=video&w=${W / 4}&h=${H / 4}&estilo=${plano.estilo || 'classico'}&projeto=${encodeURIComponent(nome)}`);
  await pag.waitForFunction(() => window.__pronto || window.__erro, null, { timeout: 120000 });
  const erro = await pag.evaluate(() => window.__erro); if (erro) throw new Error(erro);
  // os números das peças têm de ser iguais nos vários navegadores: numera tudo uma vez, na ordem da cena
  await pag.evaluate(() => { let n = 0; window.__mundo.scene.traverse((o) => { if (o.isMesh) o.userData.idA = ++n; }); });
  while (ts.length) { const t = ts.shift(); for (const r of await pag.evaluate(medir, [t, limite, H])) { const p = pares.get(r.par) || { ...r, ts: new Set(), rels: [], pior: r }; p.ts.add(t); p.rels.push(r.rel); if (r.px > p.pior.px) p.pior = { ...r, t }; else if (p.pior.t == null) p.pior.t = t; pares.set(r.par, p); } }
  await nav.close();
}
await Promise.all(Array.from({ length: juntos }, um)); srv.close();
const lista = [...pares.values()].map((p) => ({ ...p, ts: [...p.ts].sort((a, b) => a - b), mexe: p.rels.some((r) => r.some((x, i) => Math.abs(x - p.rels[0][i]) > 0.02)) }));
// os tempos em trechos: 12-15.5, 40
const trechos = (v) => { const r = []; for (const t of v) { const u = r[r.length - 1]; if (u && t - u[1] <= passo * 1.5) u[1] = t; else r.push([t, t]); } return r.map(([a, b]) => (a === b ? a : `${a}-${b}`)).join(', '); };
for (const [tit, f] of [['MEXENDO', (p) => p.mexe], ['PARADO', (p) => !p.mexe && p.topo]]) { const l = lista.filter(f).sort((a, b) => a.ts[0] - b.ts[0]); console.log(`\n${tit}: ${l.length} pares`); for (const p of l) console.log(`  ${trechos(p.ts)} s | ${p.pior.px} px em ${p.pior.t} s (tela ${p.pior.onde}) | ${p.pior.a}  DENTRO DE  ${p.pior.b}`); }
console.log(`\n${total} instantes olhados, limite de ${limite} pixels`);
process.exit(0);
