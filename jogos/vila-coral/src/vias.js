// Ruas e estradas: o grafo por onde os carros andam, as esquinas arredondadas e as peças de asfalto, linha, guia, calçada e talude.
// Tudo aqui é dado puro, sem Three.js: a mesma conta serve para desenhar, para pisar e para o teste que procura buraco e sobreposição.
import { limitar, mistura } from 'jogo/base.js';

export const SOLO = 2.4;                 // altura do chão da cidade
export const LADO = 56, MEIA = 4.5;      // distância entre ruas da cidade e meia largura de toda pista, na cidade e fora dela
export const GUIA = 0.14;
export const CALCADA_FORA = 2.6;         // largura da calçada que contorna a cidade e das calçadas das estradas
export const PASSEIO = MEIA + CALCADA_FORA, ACOST = PASSEIO + 2.2;   // onde termina a calçada e onde o talude encosta no terreno
export const FAIXA_PE = 8.7;             // distância da faixa de pedestres até o centro do cruzamento
export const XS = [-140, -84, -28, 28, 84, 140], ZS = [30, 86, 142, 198, 254];
export const PONTE = { x0: 384, x1: 446, z: 30, meia: 5.9, y: 3.2 };
export const CURVA = 6, CURVA_CIDADE = 2;   // raio das esquinas

/* ---------- grafo ---------- */
export const NOS = [], ARESTAS = [];     // nó: {x,z,h,cidade,viz}; aresta: {a,b,tipo,meia}
const no = (x, z, h = SOLO, cidade = false) => { NOS.push({ x, z, h, cidade, viz: [] }); return NOS.length - 1; };
const liga = (a, b, tipo) => { const e = { a, b, tipo, meia: MEIA }; ARESTAS.push(e); NOS[a].viz.push(b); NOS[b].viz.push(a); return e; };
const G = ZS.map((z) => XS.map((x) => no(x, z, SOLO, true)));
for (let j = 0; j < ZS.length; j++) for (let i = 0; i < XS.length; i++) { if (i + 1 < XS.length) liga(G[j][i], G[j][i + 1], 'rua'); if (j + 1 < ZS.length) liga(G[j][i], G[j + 1][i], 'rua'); }

const N = [0, -1], S = [0, 1], L = [1, 0], O = [-1, 0], RETA = 18, dir = (x, z) => { const l = Math.hypot(x, z); return [x / l, z / l]; };
/**
 * Estrada entre dois nós, passando pelos pontos [x, z, altura]. `sai` e `chega` são as direções em que ela deixa cada ponta:
 * os primeiros 18 m são retos e planos, então toda esquina encontra a rua em ângulo certo e as linhas não quebram.
 */
function estrada(de, pontos, ate, { sai = null, chega = null, passo = 6 } = {}) {
  const A = NOS[de], P = [A]; if (sai) P.push({ x: A.x + sai[0] * RETA, z: A.z + sai[1] * RETA, h: A.h, reta: sai }); for (const [x, z, h = SOLO] of pontos) P.push({ x, z, h });
  if (ate !== null) { const B = NOS[ate]; if (chega) P.push({ x: B.x + chega[0] * RETA, z: B.z + chega[1] * RETA, h: B.h, reta: [-chega[0], -chega[1]] }); P.push(B); }
  const c = P.map((p, i) => (i ? Math.hypot(p.x - P[i - 1].x, p.z - P[i - 1].z) : 0)), T = P.map((p, i) => { if (p.reta) return p.reta; const a = P[i - 1], b = P[i + 1]; if (!a) return P[1].reta || dir(b.x - p.x, b.z - p.z); if (!b) return a.reta || dir(p.x - a.x, p.z - a.z); const u = c[i], v = c[i + 1]; return dir(((p.x - a.x) / u) * v + ((b.x - p.x) / v) * u, ((p.z - a.z) / u) * v + ((b.z - p.z) / v) * u); });
  let ant = de; for (let i = 0; i + 1 < P.length; i++) { const a = P[i], b = P[i + 1], l = c[i + 1], gira = Math.acos(limitar(T[i][0] * T[i + 1][0] + T[i][1] * T[i + 1][1], -1, 1)), n = Math.max(1, Math.round(l / passo), Math.ceil(gira / 0.1)); for (let k = 1; k <= n; k++) { const t = k / n, t2 = t * t, t3 = t2 * t, f = (s, q) => (2 * t3 - 3 * t2 + 1) * a[s] + (t3 - 2 * t2 + t) * T[i][q] * l + (3 * t2 - 2 * t3) * b[s] + (t3 - t2) * T[i + 1][q] * l, fim = i + 2 === P.length && k === n, id = fim && ate !== null ? ate : no(f('x', 0), f('z', 1), mistura(a.h, b.h, t2 * (3 - 2 * t))); liga(ant, id, 'estrada'); ant = id; } }
  return ant;
}
// Entroncamentos: a estrada principal passa reta e a outra chega de lado.
const NE = dir(1, -0.86), SE = [-NE[1], NE[0]];
export const oeste = no(-314, 0), norte = no(-40, -306), nordeste = no(262, -146), leste = no(308, 30), aero = no(498, 30, 2.6), serra = no(-40, -650);
// Volta da ilha: fazenda a oeste, floresta e costa norte, haras a leste.
estrada(G[1][0], [[-250, 104], [-306, 58]], oeste, { sai: O, chega: S });
estrada(oeste, [[-288, -84], [-250, -160], [-196, -232], [-120, -286]], norte, { sai: N, chega: O });
estrada(norte, [[50, -306], [136, -278], [206, -214]], nordeste, { sai: L, chega: [-SE[0], -SE[1]] });
estrada(nordeste, [[300, -78]], leste, { sai: SE, chega: N });
estrada(leste, [[296, 86], [252, 130]], G[2][5], { sai: S, chega: L });
estrada(G[0][5], [[220, 22]], leste, { sai: L, chega: O });
estrada(G[0][0], [[-190, 24], [-240, 10]], oeste, { sai: O, chega: L });
// Subida do morro até o mirante.
export const mirante = estrada(G[0][3], [[24, -66, 5], [58, -112, 10], [96, -162, 17], [84, -220, 23], [32, -252, 27], [-24, -254, 29]], null, { sai: N });
// Estrada dos biomas: sai pelo oeste, contorna o deserto, o bambuzal e a selva, cruza a serra e volta pela savana.
estrada(oeste, [[-410, 4], [-500, 26], [-590, 34], [-662, -20], [-684, -120], [-656, -226], [-592, -316], [-506, -384], [-420, -452], [-338, -540], [-240, -612], [-130, -650]], serra, { sai: O, chega: O });
estrada(serra, [[60, -654], [176, -634], [288, -590], [378, -520], [414, -424], [398, -322], [336, -222]], nordeste, { sai: L, chega: NE });
estrada(norte, [[-34, -400], [-6, -480], [-30, -570]], serra, { sai: N, chega: S });
// Terra gelada: fim de linha perto dos pinguins.
export const gelo = estrada(serra, [[-52, -740], [-100, -812], [-104, -872]], null, { sai: N });
// Ponte e ilha do aeroporto.
const cabeca = no(PONTE.x0, 30, PONTE.y), outra = no(PONTE.x1, 30, PONTE.y); estrada(leste, [[348, 30, 2.8]], cabeca, { sai: L }); liga(cabeca, outra, 'estrada'); estrada(outra, [[466, 30, 2.9]], aero, { chega: O });
estrada(aero, [[503, 68]], no(503, 94), { sai: S }); export const patio = estrada(aero, [[530, 29], [541, 23]], no(543, 12.05), { sai: L });
// Porto: desce da orla até a entrada do píer.
export const porto = estrada(G[4][5], [[178, 256, 2.2], [212, 258, 1.7], [225.6, 258, 1.5]], no(231.5, 258, 1.5), { sai: L });

for (const e of ARESTAS) {
  const a = NOS[e.a], b = NOS[e.b], mx = (a.x + b.x) / 2; e.L = Math.hypot(b.x - a.x, b.z - a.z); e.ux = (b.x - a.x) / e.L; e.uz = (b.z - a.z) / e.L;
  // Toda estrada tem calçada dos dois lados, menos no vão da ponte, que tem piso próprio.
  e.vao = mx > PONTE.x0 && mx < PONTE.x1 && Math.abs(a.z - PONTE.z) < 2; e.calc = e.tipo === 'estrada' && !e.vao; e.cais = mx > 225.6 && mx < 232 && Math.abs(a.z - 258) < 2;
}
export const ponta = (i) => NOS[i].cidade || NOS[i].viz.length !== 2;
NOS.forEach((n, i) => { n.anel = n.viz.length === 1 && i !== porto && i !== patio; });   // fim de linha com calçada em volta

/* ---------- esquinas ---------- */
/** Cada esquina: ápice (onde as duas guias se cruzariam), centro do arco, raio, direções dos dois braços e quanto o arco avança em cada um. */
export const ESQUINAS = [];
NOS.forEach((n, i) => {
  const B = n.viz.map((k) => { const q = NOS[k], u = dir(q.x - n.x, q.z - n.z); return { k, u, g: Math.atan2(u[1], u[0]), corte: n.cidade ? PASSEIO : 0, rua: n.cidade && q.cidade }; }).sort((a, b) => a.g - b.g); n.bracos = B; if (B.length < 3 && !(n.cidade && B.some((b) => !b.rua))) return;
  n.lados = B.map((a, m) => { const b = B[(m + 1) % B.length]; let g = b.g - a.g; if (g <= 0) g += Math.PI * 2; if (a.rua && b.rua) return null; if (Math.abs(g - Math.PI) < 0.03) return { a, b, reto: true }; if (g > Math.PI) { if (n.cidade) return { a, b, reto: true }; throw new Error(`entroncamento sem lado reto em ${n.x},${n.z}`); }
    const R = n.cidade ? CURVA_CIDADE : CURVA, t = Math.tan(g / 2), p = [-a.u[1], a.u[0]], em = (s) => ({ x: n.x + a.u[0] * (s / t) + p[0] * s, z: n.z + a.u[1] * (s / t) + p[1] * s }), q = { a, b, no: i, cidade: n.cidade, h: n.h, R, g, L: R / t, apice: em(MEIA), c: em(MEIA + R) }; if (!n.cidade) { const c = (MEIA + R) / t; a.corte = Math.max(a.corte, c); b.corte = Math.max(b.corte, c); } ESQUINAS.push(q); return q; });
});
const braco = (i, k) => NOS[i].bracos.find((b) => b.k === k), corteDe = (i, k) => braco(i, k).corte;
const perto = new Map(); ESQUINAS.forEach((q) => { for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { const k = Math.floor(q.apice.x / 20) + a + ',' + (Math.floor(q.apice.z / 20) + b); (perto.get(k) || perto.set(k, []).get(k)).push(q); } });
/** Dentro do quadrado de uma esquina, a distância até o eixo segue o arco; fora dele devolve null. */
export function naEsquina(x, z) {
  for (const q of perto.get(Math.floor(x / 20) + ',' + Math.floor(z / 20)) || []) { const dx = x - q.apice.x, dz = z - q.apice.z, u = q.a.u, v = q.b.u, D = u[0] * v[1] - u[1] * v[0], a = (dx * v[1] - dz * v[0]) / D, b = (u[0] * dz - u[1] * dx) / D; if (a < 0 || b < 0 || a > q.L || b > q.L) continue; return { q, d: MEIA + q.R - Math.hypot(x - q.c.x, z - q.c.z) }; }
  return null;
}

/* ---------- peças ---------- */
/** Trechos seguidos de ponta a ponta: listas de nós entre dois entroncamentos. */
export function linhas() {
  const l = [], vistas = new Set(), ar = arestaDe(); NOS.forEach((n, i) => { if (!ponta(i)) return; for (const k of n.viz) { let a = i, b = k; const e0 = ar.get(a + ',' + b); if (e0.tipo === 'rua' || vistas.has(e0)) continue; const q = [a]; for (;;) { vistas.add(ar.get(a + ',' + b)); q.push(b); if (ponta(b)) break; const c = NOS[b].viz.find((o) => o !== a); a = b; b = c; } l.push(q); } }); return l;
}
let mapaAr = null; export const arestaDe = () => { if (!mapaAr) { mapaAr = new Map(); for (const e of ARESTAS) { mapaAr.set(e.a + ',' + e.b, e); mapaAr.set(e.b + ',' + e.a, e); } } return mapaAr; };
/** Estações de um trecho entre os cortes das pontas: { p, n: normal à direita de quem vai, f: folga da emenda, s: metros, e: aresta seguinte }. */
export function estacoes(l) {
  const ar = arestaDe(), E = l.slice(1).map((k, i) => ar.get(l[i] + ',' + k)), U = E.map((e, i) => (e.a === l[i] ? [e.ux, e.uz] : [-e.ux, -e.uz])), s = [0]; E.forEach((e, i) => s.push(s[i] + e.L)); const t0 = corteDe(l[0], l[1]), t1 = s.at(-1) - corteDe(l.at(-1), l.at(-2)), o = [];
  const em = (t) => { let i = 0; while (i + 1 < E.length && s[i + 1] <= t + 1e-6) i++; const a = NOS[l[i]], b = NOS[l[i + 1]], f = (t - s[i]) / E[i].L; return { p: { x: mistura(a.x, b.x, f), z: mistura(a.z, b.z, f), y: mistura(a.h, b.h, f) }, n: [-U[i][1], U[i][0]], f: 1, s: t, e: E[i] }; };
  o.push(em(t0)); for (let i = 1; i < l.length - 1; i++) { if (s[i] < t0 + 0.4 || s[i] > t1 - 0.4) continue; const a = U[i - 1], b = U[i], m = dir(-(a[1] + b[1]), a[0] + b[0]), n = NOS[l[i]]; o.push({ p: { x: n.x, z: n.z, y: n.h }, n: m, f: 1 / Math.max(0.5, -m[0] * a[1] + m[1] * a[0]), s: s[i], e: E[i] }); } o.push(em(t1)); return o;
}
const FAIXA_LINHA = 1;   // faixa de 1 m junto da guia onde fica a linha branca
/**
 * Todas as peças de estrada: { m, p: [4 pontos [x,y,z]], uv? }. m: 'pista' (com textura), 'lisa' (asfalto sem pintura), 'forro' (asfalto debaixo das emendas), 'faixa' (pedestres), 'guia', 'passeio', 'talude' ou 'terra'.
 * Peças vizinhas dividem os mesmos pontos e nenhuma cobre a outra.
 */
export function pecas() {
  const o = [], poe = (m, p, uv) => o.push({ m, p, uv }), lat = (e, d) => [e.p.x + e.n[0] * e.f * d, e.p.y, e.p.z + e.n[1] * e.f * d], sobe = (p, y) => [p[0], p[1] + y, p[2]];
  // Beirada: uma lista de funções que dão o ponto a d metros da guia (positivo é para fora da pista).
  const beira = (B, tipo = 'calcada') => { for (let k = 0; k + 1 < B.length; k++) { const a = B[k], b = B[k + 1]; if (tipo === 'terra') { poe('terra', [a(0), a(4), b(4), b(0)].map((p, i) => sobe(p, i === 1 || i === 2 ? -0.5 : 0))); continue; } if (tipo === 'nada') continue; const w = CALCADA_FORA, t = ACOST - MEIA; poe('guia', [sobe(a(0), -0.12), sobe(a(0), GUIA), sobe(b(0), GUIA), sobe(b(0), -0.12)]); poe('passeio', [sobe(a(0), GUIA), sobe(a(w), GUIA), sobe(b(w), GUIA), sobe(b(0), GUIA)]); poe('talude', [sobe(a(w), GUIA), sobe(a(t), -0.5), sobe(b(t), -0.5), sobe(b(w), GUIA)]); } };
  const tampa = (a) => { const w = CALCADA_FORA; poe('guia', [sobe(a(0), -0.5), sobe(a(0), GUIA), sobe(a(w), GUIA), sobe(a(w), -0.5)]); poe('guia', [sobe(a(w), -0.5), sobe(a(w), GUIA), sobe(a(ACOST - MEIA), -0.5), sobe(a(ACOST - MEIA), -0.5)]); };
  const tipoDe = (e, lado) => (e.vao || (e.cais && lado > 0) ? 'nada' : e.calc ? 'calcada' : 'terra');
  // Forro: uma tira de asfalto 5 cm abaixo de cada emenda. Sem ela, entre duas peças com pontos diferentes escapa um pixel da cor do terreno, que pisca.
  const forro = (e, u, t) => { const q = (a, d) => [e.p.x + u[0] * a + e.n[0] * d, e.p.y - 0.05, e.p.z + u[1] * a + e.n[1] * d], w = MEIA - 0.05; poe('forro', [q(t - 0.5, -w), q(t - 0.5, w), q(t + 0.5, w), q(t + 0.5, -w)]); };
  const LARG = [-MEIA, -MEIA + FAIXA_LINHA, -0.5, 0.5, MEIA - FAIXA_LINHA, MEIA], U = (d) => (d + MEIA) / (2 * MEIA);
  for (const l of linhas()) {
    const E = estacoes(l), ini = NOS[l[0]].cidade, fim = NOS[l.at(-1)].cidade;
    // Na saída da cidade: asfalto liso, faixa de pedestres e só então as linhas.
    const boca = (e, s) => { const F0 = FAIXA_PE - 1.5 - PASSEIO, F1 = F0 + 3, u = [e.n[1] * s, -e.n[0] * s], q = (t, d) => [e.p.x + u[0] * t + e.n[0] * d, e.p.y, e.p.z + u[1] * t + e.n[1] * d], a = -MEIA * s, b = MEIA * s; forro(e, u, -CALCADA_FORA); forro(e, u, F0); forro(e, u, F1); poe('lisa', [q(-CALCADA_FORA, a), q(-CALCADA_FORA, b), q(F0, b), q(F0, a)]); poe('faixa', [q(F0, a), q(F0, b), q(F1, b), q(F1, a)], [0, 0, 1, 0, 1, 1, 0, 1]); return F1; };
    for (const e of [E[0], E.at(-1)]) forro(e, [e.n[1], -e.n[0]], 0);
    let E2 = E; if (ini || fim) { E2 = [...E]; const corta = (e, t) => ({ ...e, p: { x: e.p.x + e.n[1] * t, z: e.p.z - e.n[0] * t, y: e.p.y }, s: e.s + t }); if (ini) E2[0] = corta(E[0], boca(E[0], 1)); if (fim) E2[E2.length - 1] = corta(E.at(-1), -boca(E.at(-1), -1)); }
    // O tracejado é esticado de leve para começar e terminar sempre com o mesmo espaço vazio, sem pedaço de faixa cortado.
    const compr = E2.at(-1).s - E2[0].s, vezes = Math.max(1, Math.round(compr / 7)), T = (e) => ((e.s - E2[0].s) / compr) * vezes - 0.225; for (let k = 0; k + 1 < E2.length; k++) { const a = E2[k], b = E2[k + 1], q = Math.floor(T(a)), v = T(a) - q, v1 = T(b) - q; if (!a.e.vao) for (let c = 0; c + 1 < LARG.length; c++) poe('pista', [lat(a, LARG[c]), lat(a, LARG[c + 1]), lat(b, LARG[c + 1]), lat(b, LARG[c])], [U(LARG[c]), v, U(LARG[c + 1]), v, U(LARG[c + 1]), v1, U(LARG[c]), v1]); }
    for (const lado of [1, -1]) { const f = (e) => (d) => lat(e, lado * (MEIA + d)), solto = (i) => NOS[i].viz.length === 1 && !NOS[i].anel; let ant = null; for (let k = 0; k + 1 < E.length; k++) { const t = tipoDe(E[k].e, lado); beira([f(E[k]), f(E[k + 1])], t); if (t === 'calcada' && (ant === null ? solto(l[0]) : ant !== 'calcada')) tampa(f(E[k])); if (ant === 'calcada' && t !== 'calcada') tampa(f(E[k])); ant = t; } if (ant === 'calcada' && solto(l.at(-1))) tampa(f(E.at(-1))); }
  }
  // Esquinas, lados retos e miolo dos entroncamentos.
  const arco = (q, n = 10) => Array.from({ length: n + 1 }, (_, k) => { const g = Math.PI - q.g, p0 = [q.a.u[1], -q.a.u[0]], t = (k / n) * g, C = Math.cos(t), S1 = Math.sin(t), r = [p0[0] * C + p0[1] * S1, -p0[0] * S1 + p0[1] * C]; return (d) => [q.c.x + r[0] * (q.R - d), q.h, q.c.z + r[1] * (q.R - d)]; });
  const uv = [0.2, 0, 0.2, 0, 0.2, 0, 0.2, 0], faixa = (B, borda) => { for (let k = 0; k + 1 < B.length; k++) { const a = B[k], b = B[k + 1], c = FAIXA_LINHA / (2 * MEIA); poe('pista', [a(0), a(-FAIXA_LINHA), b(-FAIXA_LINHA), b(0)], [0, 0, c, 0, c, 0.4, 0, 0.4]); } B.forEach((f) => borda.push(f(-FAIXA_LINHA))); };
  const leque = (c, borda) => { for (let k = 0; k < borda.length; k++) { const a = borda[k], b = borda[(k + 1) % borda.length]; if (Math.hypot(a[0] - b[0], a[2] - b[2]) > 0.01) poe('pista', [c, a, b, b], uv); } };
  NOS.forEach((n) => {
    if (n.anel) { const u = n.bracos[0].u, B = Array.from({ length: 17 }, (_, k) => { const t = (k / 16) * Math.PI, C = Math.cos(t), S1 = Math.sin(t), r = [-u[1] * C - u[0] * S1, u[0] * C - u[1] * S1]; return (d) => [n.x + r[0] * (MEIA + d), n.h, n.z + r[1] * (MEIA + d)]; }), borda = []; beira(B); faixa(B, borda); leque([n.x, n.h, n.z], borda); return; }
    if (!n.lados) return; const borda = []; for (const q of n.lados) {
      if (!q) continue; const reta = (b, s, t) => (d) => [n.x + b.u[0] * t - b.u[1] * s * (MEIA + d), n.h, n.z + b.u[1] * t + b.u[0] * s * (MEIA + d)];
      if (n.cidade) { if (q.reto) continue; const B = arco(q, 6), w = CALCADA_FORA, ca = (a, b) => [q.apice.x + q.a.u[0] * a + q.b.u[0] * b, n.h, q.apice.z + q.a.u[1] * a + q.b.u[1] * b], O2 = ca(w, w), P = [ca(w, 0), ...B.map((f) => f(0)), ca(0, w)]; for (let k = 0; k + 1 < P.length; k++) { poe('passeio', [sobe(O2, GUIA), sobe(P[k], GUIA), sobe(P[k + 1], GUIA), sobe(P[k + 1], GUIA)]); poe('guia', [sobe(P[k], -0.12), sobe(P[k], GUIA), sobe(P[k + 1], GUIA), sobe(P[k + 1], -0.12)]); if (k && k + 2 < P.length) poe('lisa', [ca(0, 0), P[k], P[k + 1], P[k + 1]]); } continue; }
      const B = q.reto ? [reta(q.a, 1, q.a.corte), reta(q.b, -1, q.b.corte)] : arco(q); if (!q.reto) { const c = (MEIA + q.R) / Math.tan(q.g / 2); if (q.a.corte > c + 0.01) B.unshift(reta(q.a, 1, q.a.corte)); if (q.b.corte > c + 0.01) B.push(reta(q.b, -1, q.b.corte)); } beira(B); faixa(B, borda); }
    if (!n.cidade) leque([n.x, n.h, n.z], borda);
  });
  return o;
}
/** Estradas que saem da cidade: { x, z, ex, ez, lados } com a direção da saída e, para cada lado da saída, se há esquina (senão a calçada segue reta). */
export const SAIDAS = []; NOS.forEach((n) => { if (n.cidade) for (const b of n.bracos) if (!b.rua) { const ex = Math.round(b.u[0]), ez = Math.round(b.u[1]), tem = (s) => ESQUINAS.some((q) => NOS[q.no] === n && (q.a === b || q.b === b) && (ex ? (q.apice.z - n.z) * s : (q.apice.x - n.x) * s) > 0); SAIDAS.push({ x: n.x, z: n.z, ex, ez, antes: tem(-1), depois: tem(1) }); } });
