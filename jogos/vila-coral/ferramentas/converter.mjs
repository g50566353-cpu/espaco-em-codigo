// Converte os GLB da Vila Coral no pacote do jogo: dados/modelos.bin (comprimido) com três níveis de detalhe por modelo.
// Uso: node ferramentas/converter.mjs [pasta dos GLB]. Não instala nada; usa os 4 processadores.
import { readdirSync, writeFileSync, readFileSync, mkdirSync, rmSync, statSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';
import { deflateSync } from 'node:zlib';
import { tmpdir } from 'node:os';
import { le, mul, trs, doNo, ponto, inversa } from './glb.mjs';
import { solda, reduz, normais } from './reduz.mjs';

const AQUI = dirname(fileURLToPath(import.meta.url)), RAIZ = join(AQUI, '..');
const FONTE = process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2] : join(RAIZ, '../../estudio/espaco/projetos/vila_coral_3d/Modelos');
// Ficam de fora os cenários com borda cortada (praia, oceano, planície...), que o jogo troca por terreno próprio, e a mobília que não aparece na ilha.
const FORA = new Set([56, 57, 58, 64, 65, 66, 68, 75, 77, 78, 97, 98, 107, 108, 110, 111, 113, 114, 115, 118, 119, 120, 121, 122, 123, 124, 125, 126, 127, 134, 135, 136, 140, 141, 142, 143, 144, 150, 160, 161, 162]);
const classe = (n) => (n <= 31 ? 'gente' : n <= 55 ? 'predio' : n <= 79 ? 'natureza' : n <= 95 ? 'veiculo' : n <= 159 ? 'objeto' : n <= 179 ? 'rua' : 'bicho');
// Afastamento tolerado em cada nível, na unidade dos modelos (1 unidade = 27 cm), e tamanho das peças que somem no nível de longe.
const ERRO = { gente: [[0.03, 0], [0.13, 0.32], [0.3, 0.46]], predio: [[0.035, 0], [0.3, 1.3], [0.7, 3.2]], natureza: [[0.05, 0], [0.22, 0.4], [0.55, 1.2]], veiculo: [[0.045, 0], [0.2, 0.55], [0.45, 1.6]], objeto: [[0.04, 0], [0.2, 0.3], [0.4, 0.5]], rua: [[0.05, 0], [0.22, 0.4], [0.5, 0.9]], bicho: [[0.025, 0], [0.1, 0.25], [0.24, 0.5]] };

/** A peça é quase uma caixa alinhada aos eixos? De longe ela vira uma caixa exata, com 12 triângulos e as faces no lugar certo. */
const reta = (P, T, p) => { let v = 0; for (let t = 0; t < T.length; t += 3) { const [a, b, c] = [T[t] * 3, T[t + 1] * 3, T[t + 2] * 3]; v += (P[a] * (P[b + 1] * P[c + 2] - P[b + 2] * P[c + 1]) - P[a + 1] * (P[b] * P[c + 2] - P[b + 2] * P[c]) + P[a + 2] * (P[b] * P[c + 1] - P[b + 1] * P[c])) / 6; } return Math.abs(v) / ((p.b[0] - p.a[0]) * (p.b[1] - p.a[1]) * (p.b[2] - p.a[2])) > 0.84; };
const CAIXA = ({ a, b }) => ({ P: Float64Array.from([0, 1, 2, 3, 4, 5, 6, 7].flatMap((i) => [i & 1 ? b[0] : a[0], i & 2 ? b[1] : a[1], i & 4 ? b[2] : a[2]])), T: [0, 2, 3, 0, 3, 1, 4, 5, 7, 4, 7, 6, 0, 1, 5, 0, 5, 4, 2, 6, 7, 2, 7, 3, 0, 4, 6, 0, 6, 2, 1, 3, 7, 1, 7, 5] });

function converte(arquivo) {
  const num = +arquivo.slice(0, 3), cls = classe(num), j = le(join(FONTE, arquivo)), pai = {}, nos = j.nodes; nos.forEach((n, i) => (n.children || []).forEach((c) => (pai[c] = i)));
  const local = nos.map((n) => { const d = doNo(n); return trs(d.t, d.q, d.s); }), mundo = []; const M = (i) => (mundo[i] ||= pai[i] === undefined ? local[i] : mul(M(pai[i]), local[i])); nos.forEach((_, i) => M(i));
  const pele = j.skins?.[0], guarda = new Set(), some = new Set(pele ? pele.joints.filter((k) => doNo(nos[k]).s.some((x) => Math.abs(x) < 0.01)) : []);
  if (pele) pele.joints.forEach((k) => !some.has(k) && guarda.add(k));
  for (const a of j.animations || []) for (const c of a.channels) if (!some.has(c.target.node)) guarda.add(c.target.node);
  for (const k of [...guarda]) for (let p = pai[k]; p !== undefined; p = pai[p]) guarda.add(p);
  // Pai sempre antes do filho.
  const prof = (i) => (pai[i] === undefined ? 0 : 1 + prof(pai[i])), lista = [...guarda].sort((a, b) => prof(a) - prof(b) || a - b), qual = new Map(lista.map((k, i) => [k, i]));
  const ib = pele ? j.dados(pele.inverseBindMatrices) : null, avisos = [];
  const ossos = lista.map((k) => { const d = doNo(nos[k]), s = pele ? pele.joints.indexOf(k) : -1; let inv = pele ? (s >= 0 ? [...ib.subarray(s * 16, s * 16 + 16)] : null) : inversa(M(k)); if (!inv && !pele) avisos.push('osso sem inversa: ' + nos[k].name); return { n: nos[k].name, p: qual.has(pai[k]) ? qual.get(pai[k]) : -1, t: d.t, q: d.q, s: d.s, ib: inv }; });
  const mats = j.materials.map((m) => { const p = m.pbrMetallicRoughness || {}, c = p.baseColorFactor || [1, 1, 1, 1], e = m.emissiveFactor || [0, 0, 0]; return { n: m.name, c: c.slice(0, 3).map((x) => +x.toFixed(4)), r: +(p.roughnessFactor ?? 1).toFixed(3), e: Math.max(...e) > 0 ? 1 : 0 }; });
  const pecas = [], mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9], cx = [];
  nos.forEach((n, i) => {
    if (n.mesh === undefined) return;
    for (const pr of j.meshes[n.mesh].primitives) {
      if (pr.mode !== undefined && pr.mode !== 4) { avisos.push('primitiva de modo ' + pr.mode); continue; }
      const P0 = j.dados(pr.attributes.POSITION), I = pr.indices !== undefined ? j.dados(pr.indices) : Uint32Array.from({ length: P0.length / 3 }, (_, k) => k), P = new Float64Array(P0.length), comPele = 'skin' in n;
      const m = M(i); for (let k = 0; k < P.length; k += 3) { const q = comPele ? [P0[k], P0[k + 1], P0[k + 2]] : ponto(m, P0[k], P0[k + 1], P0[k + 2]); P[k] = q[0]; P[k + 1] = q[1]; P[k + 2] = q[2]; }
      let J = null, W = null; if (comPele) { const a = j.dados(pr.attributes.JOINTS_0); W = j.dados(pr.attributes.WEIGHTS_0); const usa = new Set(); for (let k = 0; k < a.length; k++) if (W[k] > 0) usa.add(pele.joints[a[k]]); if ([...usa].some((k) => some.has(k))) return; J = Uint8Array.from(a, (x, k) => (W[k] > 0 ? qual.get(pele.joints[x]) : 0)); }
      let osso = 0; if (!comPele && lista.length) { let k = i; while (k !== undefined && !qual.has(k)) k = pai[k]; if (k === undefined) { avisos.push('peça sem osso: ' + n.name); osso = 0; } else osso = qual.get(k); }
      const a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9]; for (let k = 0; k < P.length; k++) { a[k % 3] = Math.min(a[k % 3], P[k]); b[k % 3] = Math.max(b[k % 3], P[k]); }
      for (let k = 0; k < 3; k++) { mn[k] = Math.min(mn[k], a[k]); mx[k] = Math.max(mx[k], b[k]); }
      const det = (m[0] * (m[5] * m[10] - m[6] * m[9]) - m[4] * (m[1] * m[10] - m[2] * m[9]) + m[8] * (m[1] * m[6] - m[2] * m[5]));
      pecas.push({ nome: n.name, P, I, J, W, osso, mat: pr.material ?? 0, a, b, vira: !comPele && det < 0 }); if (Math.max(...b.map((x, k) => x - a[k])) > 0.9) cx.push([...a, ...b]);
    }
  });
  if (cls === 'predio') {
    // Janelas: a folha clara fica a 5 mm do vidro escuro de trás, e as duas superfícies piscam de longe. O vidro coberto sai; caixilho e travessa ganham relevo.
    const folhas = pecas.filter((p) => /^Janela/.test(p.nome)), coberto = (v) => folhas.some((f) => [0, 1, 2].every((k) => f.a[k] < v.b[k] && f.b[k] > v.a[k])); for (let i = pecas.length - 1; i >= 0; i--) if (/^Vidro/.test(pecas[i].nome) && coberto(pecas[i])) pecas.splice(i, 1);
    for (const p of pecas) { const mais = /^Caixilho/.test(p.nome) ? 0.13 : /^(Travessa|Montante)/.test(p.nome) ? 0.26 : /^Janela/.test(p.nome) ? 0.18 : /^(Painel|Maçaneta)/.test(p.nome) ? 0.1 : 0; if (!mais) continue; const e = [0, 1, 2].reduce((m, k) => (p.b[k] - p.a[k] < p.b[m] - p.a[m] ? k : m), 0), c = (p.a[e] + p.b[e]) / 2, f = 1 + (2 * mais) / (p.b[e] - p.a[e]); for (let k = e; k < p.P.length; k += 3) p.P[k] = c + (p.P[k] - c) * f; p.a[e] = c + (p.a[e] - c) * f; p.b[e] = c + (p.b[e] - c) * f; for (const [q, lim, op] of [[p.a[e], mn, Math.min], [p.b[e], mx, Math.max]]) lim[e] = op(lim[e], q); }
  }
  // Os modelos usam a unidade das pessoas; o quadro de posições é comum aos dois níveis.
  const tam = mx.map((x, k) => Math.max(1e-3, x - mn[k])), niveis = [];
  for (const nivel of [0, 1, 2]) {
    const [e0, pequena] = ERRO[cls][nivel], erro = num === 1 && !nivel ? 0.018 : e0;
    const pos = [], nor = [], mat = [], jo = [], pe = [], idx = [];
    for (const p of pecas) {
      const diag = Math.hypot(...p.b.map((x, k) => x - p.a[k])); if (nivel && diag < pequena && pecas.length > 6) continue;
      const { un, tri } = solda(p.P, p.I), Q = new Float64Array(un.length * 3); un.forEach((o, i) => { for (let k = 0; k < 3; k++) Q[i * 3 + k] = p.P[o * 3 + k]; });
      if (p.vira) for (let t = 0; t < tri.length; t += 3) { const x = tri[t]; tri[t] = tri[t + 1]; tri[t + 1] = x; }
      const caixa = nivel && (cls === 'predio' || cls === 'rua') && reta(Q, tri, p) ? CAIXA(p) : null, T = caixa ? caixa.T : reduz(Q, tri, Math.min(erro, diag * [0.05, 0.12, 0.2][nivel]), 4), R = caixa ? caixa.P : Q, g = normais(R, T, 52), base = pos.length / 3;
      for (const v of g.verts) { for (let k = 0; k < 3; k++) { pos.push(Math.round(((R[v.v * 3 + k] - mn[k]) / tam[k]) * 65535)); nor.push(v.n[k]); } mat.push(p.mat); const o = caixa ? 0 : un[v.v]; if (lista.length) { if (p.J) { const w = [0, 1, 2, 3].map((k) => p.W[o * 4 + k]), s = w[0] + w[1] + w[2] + w[3] || 1; for (let k = 0; k < 4; k++) { jo.push(p.J[o * 4 + k]); pe.push(Math.round((w[k] / s) * 255)); } } else { jo.push(p.osso, 0, 0, 0); pe.push(255, 0, 0, 0); } } }
      for (const x of g.idx) idx.push(base + x);
    }
    niveis.push({ pos, nor, mat, jo, pe, idx });
  }
  const clipes = (j.animations || []).map((a) => { let dur = 0; const tr = a.channels.filter((c) => qual.has(c.target.node)).map((c) => { const s = a.samplers[c.sampler], t = [...j.dados(s.input)], v = [...j.dados(s.output)]; dur = Math.max(dur, t.at(-1)); return { o: qual.get(c.target.node), c: { translation: 't', rotation: 'q', scale: 's' }[c.target.path], t, v, degrau: s.interpolation === 'STEP' ? 1 : 0 }; }); return { n: a.name, d: dur, tr }; });
  // Colisores: caixas das peças grandes, sem as que ficam dentro de outra.
  cx.sort((a, b) => (b[3] - b[0]) * (b[4] - b[1]) * (b[5] - b[2]) - (a[3] - a[0]) * (a[4] - a[1]) * (a[5] - a[2])); const col = []; if (cls !== 'gente' && cls !== 'bicho') for (const c of cx) if (!col.some((o) => c[0] >= o[0] - 0.35 && c[1] >= o[1] - 0.35 && c[2] >= o[2] - 0.35 && c[3] <= o[3] + 0.35 && c[4] <= o[4] + 0.35 && c[5] <= o[5] + 0.35)) col.push(c.map((x) => +x.toFixed(2)));
  return { n: arquivo.slice(0, 3), nome: arquivo.slice(4, -4), cls, mn, tam, ossos, mats, clipes, col, niveis, avisos };
}

if (process.argv.includes('--parte')) {
  const [k, n, saida] = process.argv.slice(process.argv.indexOf('--parte') + 1), l = readdirSync(FONTE).filter((f) => f.endsWith('.glb') && !FORA.has(+f.slice(0, 3))).sort((a, b) => statSync(join(FONTE, b)).size - statSync(join(FONTE, a)).size);
  writeFileSync(saida, JSON.stringify(l.filter((_, i) => i % n === +k).map(converte)));
} else {
  const t0 = Date.now(), tmp = join(tmpdir(), 'vila-coral-' + process.pid); mkdirSync(tmp);
  const partes = await Promise.all([0, 1, 2, 3].map((k) => new Promise((ok, erro) => { const s = join(tmp, k + '.json'); spawn(process.execPath, [fileURLToPath(import.meta.url), FONTE, '--parte', k, 4, s], { stdio: 'inherit' }).on('exit', (c) => (c ? erro(new Error('parte ' + k)) : ok(JSON.parse(readFileSync(s))))); })));
  rmSync(tmp, { recursive: true }); const M = partes.flat().sort((a, b) => a.n - b.n), blocos = []; let em = 0;
  const poe = (arr) => { while (em % 4) { blocos.push(Buffer.alloc(1)); em++; } const b = Buffer.from(arr.buffer, arr.byteOffset, arr.byteLength), o = em; blocos.push(b); em += b.length; return [o, arr.length]; };
  // Diferença entre vizinhos: os números ficam pequenos e a compressão rende mais.
  const delta = (l, passo, C) => { const s = new C(l.length); for (let i = 0; i < l.length; i++) s[i] = l[i] - (i >= passo ? l[i - passo] : 0); return s; };
  const cab = M.map((m) => {
    const c = { n: +m.n, nome: m.nome, cls: m.cls, mn: m.mn.map((x) => +x.toFixed(4)), tam: m.tam.map((x) => +x.toFixed(4)), mats: m.mats, col: m.col };
    c.niveis = m.niveis.map((l) => { if (l.pos.length / 3 > 65535) throw new Error('malha grande demais: ' + m.nome); const r = { pos: poe(delta(l.pos, 3, Uint16Array)), nor: poe(delta(l.nor, 3, Int8Array)), mat: poe(Uint8Array.from(l.mat)), idx: poe(delta(l.idx, 1, Uint16Array)) }; if (m.ossos.length) { r.jo = poe(delta(l.jo, 4, Uint8Array)); r.pe = poe(Uint8Array.from(l.pe)); } return r; });
    if (m.ossos.length) { const f = (l, d) => l.map((x) => +x.toFixed(d)); c.ossos = m.ossos.map((o) => ({ n: o.n, p: o.p, t: f(o.t, 5), q: f(o.q, 6), s: f(o.s, 5), ib: o.ib && f(o.ib, 6) })); c.clipes = m.clipes.map((a) => ({ n: a.n, d: +a.d.toFixed(4), tr: a.tr.map((t) => ({ o: t.o, c: t.c, g: t.degrau, t: poe(Float32Array.from(t.t)), v: t.c === 'q' ? poe(delta(t.v.map((x) => Math.round(x * 32767)), 4, Int16Array)) : poe(Float32Array.from(t.v)) })) })); }
    return c;
  });
  const j = Buffer.from(JSON.stringify(cab)), tam = Buffer.alloc(4); tam.writeUInt32LE(j.length); const junto = Buffer.concat([tam, j, Buffer.alloc((4 - (j.length % 4)) % 4), ...blocos]), z = deflateSync(junto, { level: 9 }); writeFileSync(join(RAIZ, 'dados/modelos.bin'), z);
  const soma = {}; for (const m of M) { const s = (soma[m.cls] ||= { modelos: 0, perto: 0, longe: 0, max: 0 }); s.modelos++; s.perto += m.niveis[0].idx.length / 3; s.longe += m.niveis[1].idx.length / 3; s.fundo = (s.fundo || 0) + m.niveis[2].idx.length / 3; s.max = Math.max(s.max, m.niveis[0].idx.length / 3); for (const a of m.avisos) console.log('AVISO', m.nome, a); }
  for (const [k, s] of Object.entries(soma)) console.log(k.padEnd(9), s.modelos, 'modelos | triângulos por modelo: perto', Math.round(s.perto / s.modelos), 'longe', Math.round(s.longe / s.modelos), 'fundo', Math.round(s.fundo / s.modelos), 'maior', s.max);
  if (process.argv.includes('--lista')) for (const m of M) console.log(m.n, m.nome, m.niveis.map((l) => l.idx.length / 3).join(' / '), 'ossos', m.ossos.length, 'caixas', m.col.length);
  console.log(`dados/modelos.bin: ${(z.length / 1048576).toFixed(2)} MB (${(junto.length / 1048576).toFixed(1)} MB aberto), cabeçalho ${(j.length / 1024).toFixed(0)} KB, ${((Date.now() - t0) / 1000).toFixed(0)} s`);
}
