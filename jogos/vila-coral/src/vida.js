// Quem mora na ilha: carros que seguem as ruas, gente nas calçadas e bichos no pasto, na mata, na reserva e no mar.
import * as THREE from 'three';
import { animado, clipesDe, modelo, U } from 'jogo/modelos.js';
import { Pessoa, nomeDe } from 'jogo/gente.js';
import { CORES, distVeiculo } from 'jogo/frota.js';
import { aoLado } from 'jogo/jogador.js';
import { NOS, ARESTAS, XS, ZS, FAIXA_PE, PASSEIO, MEIA, SOLO, GUIA, LAGO, alturaChao, empurrar, fundura, nivelAgua, raio, rua, dentro } from 'jogo/mapa.js';
import { acaso, amortece, difAng, dist, limitar, sorteia } from 'jogo/base.js';

const entre = new Map(); ARESTAS.forEach((e) => { entre.set(e.a + ',' + e.b, e); entre.set(e.b + ',' + e.a, e); });
const FAIXA = 1.75, LIVRES = new Set(ARESTAS.filter((e) => !(NOS[e.a].viz.length === 1 || NOS[e.b].viz.length === 1)));
/** Beco sem saída: estradas que levam a um ponto final ficam só para quem joga. */
for (let mudou = true; mudou; ) { mudou = false; const g = new Map(); for (const e of LIVRES) for (const n of [e.a, e.b]) g.set(n, (g.get(n) || 0) + 1); for (const e of LIVRES) if (g.get(e.a) === 1 || g.get(e.b) === 1) { LIVRES.delete(e); mudou = true; } }

const SOLTAS = [...LIVRES];

export class Transito {
  constructor(m, total = 13) { this.m = m; this.total = total; this.t = 0; this.trava = new Map(); this.fila = new Map(); }
  proximo(de, em) { const op = NOS[em].viz.filter((k) => k !== de && LIVRES.has(entre.get(em + ',' + k))); return op.length ? sorteia(op) : de; }
  nasce() {
    const J = this.m.jogador, F = this.m.frota, aqui = SOLTAS.filter((e) => { const n = NOS[e.a], d = dist(n.x - J.x, n.z - J.z); return d > 40 && d < 190; }); if (!aqui.length) return null; for (let k = 0; k < 14; k++) {
      const e = this.pesa(aqui); const s = Math.random() < 0.5, a = NOS[s ? e.a : e.b], b = NOS[s ? e.b : e.a], t = acaso(0.2, 0.8), ux = (b.x - a.x) / e.L, uz = (b.z - a.z) / e.L, x = a.x + (b.x - a.x) * t - uz * FAIXA, z = a.z + (b.z - a.z) * t + ux * FAIXA, d = dist(x - J.x, z - J.z); if (d < 60 || d > 175 || (d < 120 && this.m.visivel(x, 1.5, z)) || F.lista.some((c) => dist(c.x - x, c.z - z) < 14) || NOS.some((n) => (n.cidade || n.viz.length > 2) && dist(n.x - x, n.z - z) < 19)) continue;
      const tipo = sorteia(['popular', 'popular', 'popular', 'popular', 'esportivo', 'caminhonete', 'van', 'van', 'caminhao', 'onibus', 'viatura', 'moto']), c = F.cria(tipo, x, z, Math.atan2(ux, uz), CORES[tipo] ? sorteia(CORES[tipo][1]) : null);
      c.trilho = { de: s ? e.a : e.b, em: s ? e.b : e.a }; c.trilho.vai = this.proximo(c.trilho.de, c.trilho.em); c.dono = 'npc'; c.cruza = acaso(7, 10); c.v = 6; c.espera = 0; if (!c.e.fechado) { c.piloto = new Pessoa(this.m.cena, sorteia([24, 28, 25]), x, 0, z); c.piloto.modo = 'senta'; } return c;
    } return null;
  }
  /** Sorteio por comprimento: um trecho longo vale mais que um pedaço de curva. */
  pesa(l) { let s = 0; for (const e of l) s += e.L; s *= Math.random(); for (const e of l) if ((s -= e.L) <= 0) return e; return l[0]; }
  solta(c) { for (const [k, v] of this.trava) if (v.c === c) this.trava.delete(k); c.trilho = null; c.dono = null; c.vx = Math.sin(c.a) * c.v; c.vz = Math.cos(c.a) * c.v; c.emprestado = true; if (c.piloto) { c.piloto.some(); c.piloto = null; } }
  /** Alguém pega o veículo emprestado: ele para, e quem dirigia desce do lado oposto ao de quem chegou. */
  empresta(c, quem) { const n = c.piloto?.n; c.v = 0; this.solta(c); this.m.gente?.desce(c, quem, n); }
  tira(c) { this.solta(c); this.m.frota.tira(c); }
  conduz(c, dt) {
    const m = this.m, r = c.trilho; if (c.susto > 0) { c.susto -= dt; c.v *= Math.exp(-4 * dt); c.x += c.vx * dt; c.z += c.vz * dt; c.vx *= Math.exp(-3 * dt); c.vz *= Math.exp(-3 * dt); this.chao(c, dt); return; }
    const A = NOS[r.de], B = NOS[r.em], L = dist(B.x - A.x, B.z - A.z), ux = (B.x - A.x) / L, uz = (B.z - A.z) / L, t = (c.x - A.x) * ux + (c.z - A.z) * uz, falta = L - t, olha = 4.5 + c.v * 0.55; let ax, az; const N = NOS[r.vai], L2 = dist(N.x - B.x, N.z - B.z), vx = (N.x - B.x) / L2, vz = (N.z - B.z) / L2, curva = Math.abs(difAng(Math.atan2(ux, uz), Math.atan2(vx, vz)));
    // O ponto para onde o carro aponta anda pela estrada adiante, passando por quantos trechos curtos for preciso.
    const segue = (m) => { let de = r.de, em = r.em, ux1 = ux, uz1 = uz, f = falta, X = A.x + ux * t, Z = A.z + uz * t; for (let k = 0; m > f && k < 14; k++) { m -= f; const n = k ? NOS[em].viz.length === 2 && !NOS[em].cidade ? NOS[em].viz.find((q) => q !== de) : null : r.vai; X = NOS[em].x; Z = NOS[em].z; if (n == null) return { X, Z, ux: ux1, uz: uz1, m: 0 }; const l = dist(NOS[n].x - X, NOS[n].z - Z); ux1 = (NOS[n].x - X) / l; uz1 = (NOS[n].z - Z) / l; de = em; em = n; f = l; } return { X, Z, ux: ux1, uz: uz1, m: Math.min(m, f) }; };
    { const q = segue(olha); ax = q.X + q.ux * q.m - q.uz * FAIXA; az = q.Z + q.uz * q.m + q.ux * FAIXA; }
    let quer = c.cruza * (B.cidade || A.cidade ? 1 : 1.35); if (falta < 16) quer = Math.min(quer, curva > 0.5 ? 4.6 : curva > 0.2 ? 7 : quer); { const q = segue(13), g = Math.abs(difAng(Math.atan2(ux, uz), Math.atan2(q.ux, q.uz))); quer = Math.min(quer, g > 0.9 ? 5 : g > 0.5 ? 7 : g > 0.25 ? 9.5 : quer); }
    // Cruzamento: um carro por vez. Quem chega pega a vez; quem não pegou espera antes da faixa.
    // Em trecho curto, o cruzamento seguinte já conta: sem isso o carro só pediria a vez quando não dá mais para parar.
    const adiante = [[r.em, falta, vx, vz]]; for (let de = r.em, em = r.vai, f = falta + L2; f < 19 + c.L * 0.5; ) { adiante.push([em, f, 0, 0]); if (NOS[em].cidade || NOS[em].viz.length !== 2) break; const k = NOS[em].viz.find((q) => q !== de); de = em; em = k; f += dist(NOS[em].x - NOS[de].x, NOS[em].z - NOS[de].z); }
    for (const [id, f, dx, dz] of adiante) {
      const E = NOS[id], saida = dx || dz; if (!(E.viz.length > 2 || (saida ? curva > 0.5 : E.cidade)) || f >= 19 + c.L * 0.5) continue; const P = E.cidade ? 10.5 : 8.5, v = this.trava.get(id), linha = f - P - c.L * 0.5, meio = v && v.c !== c && dist(v.c.x - E.x, v.c.z - E.z) < P + 0.5 + v.c.L * 0.5, sx = E.x + dx * (P + 0.5 + c.L * 0.5) - dz * FAIXA, sz = E.z + dz * (P + 0.5 + c.L * 0.5) + dx * FAIXA;
      // Só entra se couber do outro lado: ninguém para no meio e fecha o cruzamento.
      const cheio = saida && v?.c !== c && m.frota.lista.some((o) => o !== c && o.v < 1.5 && Math.cos(o.a - Math.atan2(dx, dz)) > 0.5 && dist(o.x - sx, o.z - sz) < (o.L + c.L) * 0.5 + 0.5 && Math.abs(-(o.x - sx) * dz + (o.z - sz) * dx) < 1.6);
      // Quem está esperando há mais tempo é o próximo a passar.
      const fila = this.fila.get(id), outro = fila && fila.c !== c && m.tempo - fila.visto < 0.3 && m.frota.lista.includes(fila.c); if (!cheio && !outro && v?.c !== c && linha < 4) this.fila.set(id, { c, visto: m.tempo });
      if (!cheio && (v?.c === c || (!outro && (!v || !m.frota.lista.includes(v.c) || (m.tempo - v.t > 7 && !meio))))) { if (fila?.c === c) this.fila.delete(id); if (!v || v.c !== c) this.trava.set(id, { c, t: m.tempo }); } else if (linha > -1.5) quer = Math.min(quer, Math.max(0, linha) * 0.8);
    }
    if (falta < Math.min(2.5, L * 0.4)) { r.de = r.em; r.em = r.vai; r.vai = this.proximo(r.de, r.em); r.passou = r.de; } if (r.passou !== undefined) { const p = NOS[r.passou]; if (dist(p.x - c.x, p.z - c.z) > (p.cidade ? 10 : 8) + c.L * 0.5) { const v = this.trava.get(r.passou); if (v?.c === c) this.trava.delete(r.passou); r.passou = undefined; } }
    const S = Math.sin(c.a), C = Math.cos(c.a); let livre = 99, quem = null; const ve = (x, z, larg, meio, q) => { const dx = x - c.x, dz = z - c.z, f = dx * S + dz * C; if (f < 0.5 || f > 24) return; if (Math.abs(-dx * C + dz * S) > larg) return; const g = f - c.L / 2 - meio; if (g < livre) { livre = g; quem = q; } };
    for (const o of m.frota.lista) if (o !== c && Math.abs(o.y - c.y) < 3) { const cruz = Math.abs(Math.sin(o.a - c.a)); if (Math.cos(o.a - c.a) < -0.6 && o.trilho) continue; if (!o.trilho && !o.dono && Math.abs(o.v) < 0.3) { const t1 = (o.x - A.x) * ux + (o.z - A.z) * uz, lat = t1 < L ? -(o.x - A.x) * uz + (o.z - A.z) * ux : -(o.x - B.x) * vz + (o.z - B.z) * vx; if (Math.abs(lat - FAIXA) > (c.W + mistura2(o.W, o.L, cruz)) / 2 - 0.2) continue; } ve(o.x, o.z, c.W / 2 + mistura2(o.W, o.L, cruz) / 2 + (o.trilho || o.dono ? 0.04 : -0.18), mistura2(o.L, o.W, cruz) / 2, o); } if (!m.jogador.carro) ve(m.jogador.p.x, m.jogador.p.z, c.W / 2 + 0.7, 0.5, m.jogador); for (const p of m.gente?.lista || []) ve(p.p.x, p.p.z, c.W / 2 + 0.45, 0.5, p); for (const b of m.bichos?.lista || []) if (b.perto) ve(b.x, b.z, c.W / 2 + b.raio, b.raio, b);
    if (livre < 24) quer = Math.min(quer, Math.max(0, livre - 1.6) * 0.8); if (livre < 5 && c.v < 0.6) { c.espera += dt; if (quem === m.jogador && c.espera > 1.6) { m.som?.buzina(c.x, c.z); c.espera = -3; } } else c.espera = Math.max(0, c.espera - dt); c.travado = c.v < 0.3 ? (c.travado || 0) + dt : 0;
    c.v += limitar(quer - c.v, -11 * dt, 3.6 * dt); const d = difAng(c.a, Math.atan2(ax - c.x, az - c.z)), g = limitar(d * 2.8, -1.9, 1.9) * limitar(c.v / 3, 0, 1); c.a += g * dt; c.dir = limitar(-d * 1.6, -1, 1); c.vx = Math.sin(c.a) * c.v; c.vz = Math.cos(c.a) * c.v; c.x += c.vx * dt; c.z += c.vz * dt; c.roda += (c.v * dt) / (c.eixos[0]?.r || 0.4); this.chao(c, dt);
  }
  chao(c, dt) { const h = alturaChao(c.x, c.z); c.y += (h - c.y) * amortece(18, dt); if (c.piloto) { c.banco(V); Object.assign(c.piloto, { monta: c.e.monta || null, x: V.x, y: V.y - c.piloto.quadril, z: V.z, a: c.a }); } }
  passo(dt) {
    const F = this.m.frota, J = this.m.jogador, l = F.lista.filter((c) => c.trilho); for (const c of l) { this.conduz(c, dt); const d = dist(c.x - J.x, c.z - J.z); if (c.piloto) { c.piloto.visivel = d < 130; c.piloto.passo(dt, d < 25 ? 0 : d < 60 ? 1 : 2); } if (d > 200 || (c.travado > 22 && d > 40 && !this.m.visivel(c.x, 1.5, c.z))) this.tira(c); } for (const c of [...F.lista]) if (c.emprestado && !c.dono && !c.reservado && dist(c.x - J.x, c.z - J.z) > 170) F.tira(c);
    this.t -= dt; if (this.t <= 0) { this.t = 0.5; const n = J.y > 60 || this.m.missao?.M.calmo ? 4 : this.total; if (l.length < n) this.nasce(); }
  }
}
const V = new THREE.Vector3(), mistura2 = (a, b, t) => a + (b - a) * t;

/* ---------- gente ---------- */
const BEIRA = FAIXA_PE, canto = (i, j, k) => ({ x: k === 0 || k === 3 ? XS[i] + BEIRA : XS[i + 1] - BEIRA, z: k < 2 ? ZS[j] + BEIRA : ZS[j + 1] - BEIRA });
const FALAS = ['Bom dia! Já subiu até o mirante? A vista é linda.', 'Aperte M para abrir o mapa. Tem missão espalhada pela ilha toda.', 'Dizem que uma baleia mora do lado do mar aberto.', 'Se cair na água, é só nadar até a praia.', 'O avião fica na outra ilha, depois da ponte vermelha.', 'Já achou alguma estrela dourada? São sessenta!', 'As capivaras adoram o lago perto da cachoeira.', 'Pode pegar um carro emprestado. Aqui todo mundo se conhece.', 'À noite a praça fica toda iluminada.', 'Na savana tem girafa, leão e elefante. É só seguir a estrada do norte.', 'Leva um casaco! Lá no norte tudo é neve, e os pinguins adoram.', 'Os pandas moram no bambuzal, do outro lado da fazenda.', 'Tem um templo escondido na selva. Dá para subir até o alto!', 'Quer trocar de personagem? Abra a mochila com a tecla C.', 'Faz carinho nos bichos! Eles gostam.', 'Quer comprar uma casa? Fale com a Ana, na imobiliária Lar Coral, perto da praça.', 'Os carros mais bonitos estão na Auto Coral. Dá para olhar um por um.', 'O píer é o melhor lugar para ver o pôr do sol.'];
export class Gente {
  constructor(m, total) { this.m = m; this.lista = []; this.total = total; this.sorte = [3, 4, 5, 8, 9, 10, 11, 12, 13, 18, 19, 20, 21, 22, 23, 24, 25, 30, 31, 7]; this.t = 0; }
  livre(n) { return !this.lista.some((o) => o.p.n === n) && this.m.jogador.p.n !== n && !this.m.fixos?.lista.some((o) => o.p.n === n); }
  nasce() { const J = this.m.jogador, l = this.sorte.filter((n) => this.livre(n)); if (!l.length) return; for (let k = 0; k < 12; k++) { const i = Math.floor(acaso(0, 5)), j = Math.floor(acaso(0, 4)), q = Math.floor(acaso(0, 4)), A = canto(i, j, q), B = canto(i, j, (q + 1) % 4), t = Math.random(), x = A.x + (B.x - A.x) * t, z = A.z + (B.z - A.z) * t, d = dist(x - J.x, z - J.z); if (d < 28 || d > 105 || (d < 80 && this.m.visivel(x, 3.4, z))) continue; const p = new Pessoa(this.m.cena, sorteia(l), x, SOLO + GUIA, z); this.lista.push({ p, i, j, q: (q + 1) % 4, s: 1, v: acaso(1.1, 1.7), para: 0, foge: 0, preso: 0, raio: 0.32, get x() { return p.x; }, get z() { return p.z; }, get y() { return p.y; } }); return; } }
  alvo(o) { return o.rumo || canto(o.i, o.j, o.q); }
  /** Quem dirigia desce, acena e vai para a calçada: na cidade segue passeando; na estrada, espera na beira. */
  desce(c, quem, n) {
    const C = Math.cos(c.a), S = Math.sin(c.a), lado = (quem.x - c.x) * C - (quem.z - c.z) * S >= 0 ? 0 : 1, v = aoLado(c, (i, q, y) => (i === lado ? 3 : i > 1 ? 1.5 : 0) + (dist(q.x - quem.x, q.z - quem.z) < 0.9 ? 6 : 0) + (this.m.frota.lista.some((o) => o !== c && Math.abs(o.y - y) < 2 && distVeiculo(o, q.x, q.z) < 0.4) ? 6 : 0) + (this.lista.some((o) => dist(o.x - q.x, o.z - q.z) < 0.7) ? 3 : 0));
    const l = this.sorte.filter((k) => this.livre(k)), p = new Pessoa(this.m.cena, n || sorteia(l.length ? l : this.sorte), v.x, v.y, v.z, c.a), r = rua(v.x, v.z), o = { p, i: 0, j: 0, q: 0, v: acaso(1.4, 1.8), para: 0, foge: 0, preso: 0, raio: 0.32, fala: 2.2, desceu: true, get x() { return p.x; }, get z() { return p.z; }, get y() { return p.y; } };
    if (r) { const A = NOS[r.e.a], B = NOS[r.e.b], ux = (B.x - A.x) / r.e.L, uz = (B.z - A.z) / r.e.L, t = (v.x - A.x) * ux + (v.z - A.z) * uz, s = -(v.x - A.x) * uz + (v.z - A.z) * ux >= 0 ? 1 : -1, cid = A.cidade && B.cidade, k = s * (cid ? BEIRA : (MEIA + PASSEIO) / 2); o.rumo = { x: A.x + ux * t - uz * k, z: A.z + uz * t + ux * k }; o.fica = !cid; }
    let m = 1e9; const R = o.rumo || p; for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) for (let q = 0; q < 4; q++) { const k = canto(i, j, q), d = dist(k.x - R.x, k.z - R.z); if (d < m) { m = d; Object.assign(o, { i, j, q }); } }
    p.a = Math.atan2(quem.x - p.x, quem.z - p.z); p.acena(1.8); this.lista.push(o); return o;
  }
  segue(o) { const op = [[o.i, o.j, (o.q + 1) % 4], [o.i, o.j, (o.q + 3) % 4]], [dx, dz] = [[-1, -1], [1, -1], [1, 1], [-1, 1]][o.q], sx = [1, 0, 3, 2], sz = [3, 2, 1, 0]; if (o.i + dx >= 0 && o.i + dx < 5) op.push([o.i + dx, o.j, sx[o.q]]); if (o.j + dz >= 0 && o.j + dz < 4) op.push([o.i, o.j + dz, sz[o.q]]); const bons = op.filter((q) => q.join() !== o.veio); o.veio = [o.i, o.j, o.q].join(); [o.i, o.j, o.q] = sorteia(bons.length ? bons : op); }
  passo(dt) {
    const J = this.m.jogador, cam = this.m.cam.position; for (const o of [...this.lista]) {
      const p = o.p, d = dist(p.x - J.x, p.z - J.z); if (d > 125 || p.n === J.p.n) { p.some(); this.lista.splice(this.lista.indexOf(o), 1); continue; } let v = 0;
      // Carro vindo: corre para o lado. Ninguém é atropelado nesta ilha.
      for (const c of this.m.frota.lista) { const vel = Math.hypot(c.vx, c.vz); if (vel < 2.5 || c.trilho || Math.abs(c.y - p.y) > 2.5) continue; const dx = p.x - c.x, dz = p.z - c.z, f = (dx * c.vx + dz * c.vz) / vel, l = (-dx * c.vz + dz * c.vx) / vel; if (f > -2 && f < 5 + vel * 0.75 && Math.abs(l) < c.W / 2 + 1.5) { if (o.foge <= 0) { this.m.fx.solta('susto', p.x, p.y + p.alt + 0.4, p.z, { tam: 0.7, vy: 0.6, esp: 0.05, vida: 0.8 }); this.m.som?.susto(p.x, p.z); } o.foge = 0.9; const s = l >= 0 ? 1 : -1; o.fa = Math.atan2(-c.vz * s, c.vx * s); } }
      if (o.foge > 0) { o.foge -= dt; p.vira(o.fa, dt, 16); v = 6.2; } else if (o.fala > 0) { o.fala -= dt; p.vira(Math.atan2(J.x - p.x, J.z - p.z), dt, 8); } else if (o.para > 0) o.para -= dt;
      else { const q = this.alvo(o), dx = q.x - p.x, dz = q.z - p.z, l = dist(dx, dz); if (l < 0.7 && o.rumo) { if (o.fica) o.para = 1e9; else o.rumo = null; } else if (l < 0.7) { this.segue(o); if (Math.random() < 0.18) o.para = acaso(1.5, 5); } else { const naRua = Math.abs(p.y - SOLO) < 0.07; let espera = false; if (!naRua && l > 7) { const f = 1 / l, x = p.x + dx * f * 3, z = p.z + dz * f * 3; if (Math.abs(alturaChao(x, z) - SOLO) < 0.01) espera = this.m.frota.lista.some((c) => Math.hypot(c.vx, c.vz) > 1.5 && dist(c.x - x, c.z - z) < 15); } if (!espera) { p.vira(Math.atan2(dx, dz), dt, 6); v = naRua ? 2.6 : o.v; } } }
      p.vel += (v - p.vel) * amortece(8, dt); const x0 = p.x, z0 = p.z; p.x += Math.sin(p.a) * p.vel * dt; p.z += Math.cos(p.a) * p.vel * dt; { const b = empurrar(p, 0.3, p.y, p.y + 1.6); if (b && v > 0) { const lx = Math.cos(p.a), lz = -Math.sin(p.a); p.x += lx * dt * 0.8; p.z += lz * dt * 0.8; } for (const c of this.m.frota.lista) for (const k of c.pontos) { const cx = c.x + Math.sin(c.a) * k, cz = c.z + Math.cos(c.a) * k, e = dist(p.x - cx, p.z - cz), r = c.rc + 0.28; if (e < r && Math.abs(c.y - p.y) < 1.5) { p.x = cx + ((p.x - cx) / e) * r; p.z = cz + ((p.z - cz) / e) * r; } } }
      // Quem se cruza dá passagem: cada um desvia um pouco para o próprio lado.
      for (const w of [...this.lista, ...(this.m.fixos?.lista || [])]) { if (w === o) continue; const dx = p.x - w.x, dz = p.z - w.z, e = dist(dx, dz); if (e > 1.1 || Math.abs(w.y - p.y) > 1.5) continue; const nx = e > 0.01 ? dx / e : Math.cos(p.a), nz = e > 0.01 ? dz / e : -Math.sin(p.a); if (e < 0.68) { p.x += nx * (0.68 - e) * 0.6; p.z += nz * (0.68 - e) * 0.6; } p.x += -Math.cos(p.a) * dt * 0.7; p.z += Math.sin(p.a) * dt * 0.7; }
      empurrar(p, 0.3, p.y, p.y + 1.6);
      if (v > 0 && dist(p.x - x0, p.z - z0) < v * dt * 0.25) o.preso += dt; else o.preso = Math.max(0, o.preso - dt); if (o.preso > 1.2) { o.preso = 0; if (o.fica) o.para = 1e9; else if (o.rumo) o.rumo = null; else this.segue(o); }
      p.y += (alturaChao(p.x, p.z) - p.y) * amortece(16, dt); const dc = Math.hypot(p.x - cam.x, p.z - cam.z); p.visivel = dc < 120; o.pula = (o.pula || 0) + dt; if (dc < 45 || o.pula > 0.05) { p.passo(o.pula, dc < 16 * this.m.fino ? 0 : dc < 42 ? 1 : 2); o.pula = 0; }
    }
    this.t -= dt; if (this.t <= 0) { this.t = 0.35; if (this.lista.length < this.total && dist(J.x, J.z - 140) < 260) this.nasce(); }
  }
  fala(o) { o.fala = 4; o.p.acena(1.6); return { n: o.p.n, nome: nomeDe(o.p.n), txt: sorteia(FALAS) }; }
}

/* ---------- bichos ---------- */
const casa = (n, qtd, x, z, r, op = {}) => ({ n, qtd, x, z, r, ...op });
const LARES = [
  // Área rural: pasto das vacas, pasto das ovelhas, chiqueiro e galinheiro, haras e o cercado dos bichos pequenos
  casa(193, 4, -268, -40, 18), casa(193, 4, -226, -38, 18), casa(193, 2, -246, -34, 14, { e: 0.6 }), casa(195, 7, -181, -34, 15), casa(195, 3, -181, -40, 13, { e: 0.62 }),
  casa(194, 5, -245, 72, 10), casa(194, 4, -236, 70, 9, { e: 0.55 }), casa(200, 7, -254, 72, 9), casa(200, 5, -256, 70, 8, { e: 0.5 }), casa(200, 3, -226, 30, 8),
  casa(192, 4, -272, 138, 15), casa(192, 3, -248, 138, 14), casa(192, 2, -258, 134, 13, { e: 0.62 }), casa(182, 6, -254, 227, 7), casa(201, 5, -242, 227, 7), casa(180, 1, -224, 40, 9), casa(181, 1, -254, 28, 7),
  // Savana
  casa(186, 3, 300, -372, 24), casa(190, 3, 340, -470, 26), casa(191, 2, 372, -366, 30), casa(191, 2, 300, -500, 26), casa(196, 4, 352, -410, 26), casa(196, 3, 450, -430, 22),
  // Terra Gelada
  casa(202, 6, -128, -826, 16), casa(202, 5, -72, -908, 16), casa(202, 3, 20, -836, 18),
  // Mata dos Pinheiros
  casa(189, 2, 54, -470, 24), casa(189, 1, -112, -510, 22), casa(184, 3, 26, -536, 24), casa(205, 3, -70, -440, 20), casa(182, 4, -66, -530, 20),
  // Selva
  casa(188, 2, -470, -326, 24), casa(188, 1, -390, -400, 20), casa(198, 5, -520, -440, 24), casa(199, 2, -400, -500, 14), casa(203, 4, -452, -334, 22), casa(204, 4, -376, -436, 18), casa(206, 3, -436, -338, 9),
  // Bambuzal
  casa(185, 4, -628, -190, 24), casa(187, 2, -600, -130, 24),
  // Terra dos Coalas
  casa(197, 4, -560, 80, 22), casa(197, 3, -540, -12, 18),
  // Pantanal
  casa(183, 4, LAGO.x + 26, LAGO.z + 34, 13), casa(201, 4, LAGO.x, LAGO.z, 17, { agua: 1 }), casa(206, 3, LAGO.x - 34, LAGO.z + 30, 9), casa(207, 1, LAGO.x + 44, LAGO.z + 14, 8), casa(203, 2, LAGO.x - 46, LAGO.z + 6, 8),
  // Floresta, praia, mar e cidade
  casa(182, 3, -160, -110, 20), casa(184, 1, -200, -150, 22), casa(205, 1, -170, -196, 18), casa(207, 3, -110, 296, 14), casa(203, 2, 150, 270, 12), casa(208, 6, 244, 330, 12, { agua: 1, fundo: -0.75 }), casa(208, 5, 268, 318, 16, { agua: 1, fundo: -0.9 }), casa(209, 1, 430, 260, 50, { agua: 1, fundo: -1.15, e: 1.5 }), casa(180, 2, 14, 130, 14), casa(181, 2, -16, 104, 13), casa(181, 1, 106, 146, 9), casa(192, 1, 290, 110, 10),
];
const ESPECIE = { 180: 'Cachorro', 181: 'Gato', 182: 'Coelho', 183: 'Capivara', 184: 'Raposa', 185: 'Panda', 186: 'Leão', 187: 'Tigre', 188: 'Onça-pintada', 189: 'Urso', 190: 'Elefante', 191: 'Girafa', 192: 'Cavalo', 193: 'Vaca', 194: 'Porco', 195: 'Ovelha', 196: 'Zebra', 197: 'Coala', 198: 'Macaco', 199: 'Bicho-preguiça', 200: 'Galinha', 201: 'Pato', 202: 'Pinguim', 203: 'Arara', 204: 'Tucano', 205: 'Coruja', 206: 'Sapo', 207: 'Tartaruga', 208: 'Peixe-palhaço', 209: 'Baleia' };
export const especies = Object.entries(ESPECIE).map(([n, nome]) => ({ n: +n, nome }));
const VEL = { 190: 1.4, 191: 1.8, 197: 0.35, 199: 0.25, 207: 0.4, 206: 0.8, 200: 0.9, 202: 0.7, 209: 3.2, 208: 1.1, 201: 0.8 };
export class Bicho {
  constructor(m, n, x, z, lar) { this.m = m; this.n = n; this.lar = lar; this.nome = ESPECIE[n]; this.x = x; this.z = z; this.a = acaso(0, 6.28); this.v = 0; this.t = acaso(0, 4); this.e = lar.e || 1; this.raio = Math.min(1.6, Math.min(modelo(n).tam[0], modelo(n).tam[2]) * U * 0.42 * this.e); this.alt = modelo(n).tam[1] * U * this.e; this.vm = VEL[n] || 1.5; this.y = 0; this.perto = false; this.acum = 0; this.chao(1); }
  mostra(sim) { if (sim === this.perto) return; this.perto = sim; if (sim) { const c = (this.corpo = animado(this.n)); c.grupo.scale.setScalar(this.e); this.m.cena.add(c.grupo); this.mx = new THREE.AnimationMixer(c.grupo); const k = clipesDe(this.n); this.ac = {}; this.p = {}; for (const q in k) { this.ac[q] = this.mx.clipAction(k[q]); this.ac[q].play(); this.ac[q].setEffectiveWeight(0); this.p[q] = 0; } } else { this.m.cena.remove(this.corpo.grupo); this.corpo = null; } }
  chao(k) { const f = fundura(this.x, this.z); this.nada = f > 0.3; const h = this.nada ? nivelAgua(this.x, this.z) + (this.lar.fundo ?? -this.alt * 0.34) : alturaChao(this.x, this.z); this.y += (h - this.y) * k; }
  /** Escolhe para onde ir: dentro do lar, em chão firme para quem é da terra e na água para quem é da água. */
  escolhe() { const L = this.lar; for (let k = 0; k < 8; k++) { const a = acaso(0, 6.283), r = L.r * Math.sqrt(Math.random()), x = L.x + Math.sin(a) * r, z = L.z + Math.cos(a) * r, f = fundura(x, z); if (L.agua ? f < 0.8 : f > 0) continue; if (raio(this.x, this.y + 0.5, this.z, x, alturaChao(x, z) + 0.5, z) < 0.98 && !L.agua) continue; this.alvo = { x, z }; return; } this.alvo = null; }
  passo(dt, J, cam) {
    const d = dist(this.x - J.x, this.z - J.z), dc = Math.hypot(this.x - cam.x, this.y - cam.y, this.z - cam.z); const vis = this.n === 209 ? 300 : limitar(this.alt * 85, 70, 150) * this.m.parados.q; this.mostra(dc < vis * (this.perto ? 1.1 : 1)); if (!this.perto && !this.segue) return; let quer = 0; this.t -= dt;
    if (this.segue) { const s = this.segue, l = dist(s.x - this.x, s.z - this.z); if (l > 2.2) { this.vai(Math.atan2(s.x - this.x, s.z - this.z), dt, 7); quer = limitar(l * 1.5, 1.5, 11); } if (l > 45 && !s.carro) { this.x = s.x - Math.sin(J.p.a) * 3; this.z = s.z - Math.cos(J.p.a) * 3; } }
    else if (this.carinho > 0) { this.carinho -= dt; this.vai(Math.atan2(J.x - this.x, J.z - this.z), dt, 4); }
    else if (this.alvo) { const dx = this.alvo.x - this.x, dz = this.alvo.z - this.z, l = dist(dx, dz); this.vai(Math.atan2(dx, dz), dt, this.lar.agua ? 1.2 : 3); quer = this.vm * (this.corre ? 2.6 : 1); if (l < 0.8 + this.raio || this.t < -14) { this.alvo = null; this.t = this.lar.agua ? 0.1 : acaso(2, 9); this.corre = false; } } else if (this.t < 0) { this.escolhe(); this.t = 0; this.corre = Math.random() < 0.15; }
    this.v += (quer - this.v) * amortece(4, dt); if (this.v > 0.02) { this.x += Math.sin(this.a) * this.v * dt; this.z += Math.cos(this.a) * this.v * dt; if (!this.lar.agua && empurrar(this, this.raio + 0.1, this.y, this.y + Math.min(1.5, this.alt), 0.3) && !this.segue) { this.batidas = (this.batidas || 0) + dt; if (this.batidas > 0.5) { this.alvo = null; this.t = acaso(0.5, 2); this.batidas = 0; } } } this.chao(amortece(10, dt));
    if (!this.perto) return; this.acum += dt; if (dc > 50 && this.acum < 0.07) return; const w = this.acum; this.acum = 0; this.corpo.malha.castShadow = dc < 48; this.corpo.poeNivel(dc < 15 * this.m.fino * (1 + this.alt * 0.25) ? 0 : dc < 48 ? 1 : 2); const tem = (n) => this.ac[n], al = this.nada && tem('Nadar') ? 'Nadar' : this.v < 0.12 ? 'Repouso' : this.v > this.vm * 1.7 && tem('Correr') ? 'Correr' : tem('Andar') ? 'Andar' : tem('Pular') ? 'Pular' : 'Nadar'; for (const q in this.p) { this.p[q] += ((q === al ? 1 : 0) - this.p[q]) * amortece(7, w); this.ac[q].setEffectiveWeight(this.p[q] < 0.004 ? 0 : this.p[q]); } if (tem('Andar')) this.ac.Andar.setEffectiveTimeScale(limitar(this.v / (0.9 * Math.max(0.5, this.alt)), 0.6, 2.4)); this.mx.update(w); const g = this.corpo.grupo; g.position.set(this.x, this.y + (this.n === 209 ? Math.sin(this.m.tempo * 0.5) * 0.35 : 0), this.z); g.rotation.y = this.a;
  }
  vai(a, dt, k) { this.a += difAng(this.a, a) * amortece(k, dt); }
}
export class Bichos {
  constructor(m) { this.m = m; this.lista = []; for (const L of LARES) for (let k = 0; k < L.qtd; k++) { let x = L.x, z = L.z; for (let t = 0; t < 40; t++) { const a = acaso(0, 6.283), r = L.r * Math.sqrt(Math.random()), X = L.x + Math.sin(a) * r, Z = L.z + Math.cos(a) * r, f = fundura(X, Z), q = { x: X, z: Z }; if (L.agua ? f < 0.8 : f > 0) continue; if (!L.agua && empurrar(q, 1, alturaChao(X, Z), alturaChao(X, Z) + 1.5, 0.2)) continue; x = X; z = Z; break; } this.lista.push(new Bicho(m, L.n, x, z, L)); } }
  maisPerto(x, z, r) { let m = null; for (const b of this.lista) { if (!b.perto) continue; const d = dist(b.x - x, b.z - z) - b.raio; if (d < r && (!m || d < m.d)) m = { b, d }; } return m?.b; }
  passo(dt) { const J = this.m.jogador, c = this.m.cam.position; for (const b of this.lista) b.passo(dt, J, c); }
}
void dentro;
