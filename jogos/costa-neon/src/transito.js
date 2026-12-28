// Trânsito: carros que seguem faixas, param no sinal, freiam para não bater e somem longe da vista.
import { VIAS as X, Z, FAIXAS, MEIA_RUA, vagas, naRua, naIlha, NOS, VOLTA_ILHA, ruaIlhaPerto } from 'jogo/mapa.js';
import { acaso, sorteia, limitar, difAng, dist } from 'jogo/base.js';

export const CICLO = 24;
/** Estado do sinal de cada eixo: 0 vermelho, 1 amarelo, 2 verde. */
export function sinal(t, eixo) {
  const u = (t + (eixo === 'x' ? CICLO / 2 : 0)) % CICLO;
  return u < CICLO / 2 - 3.4 ? 2 : u < CICLO / 2 - 1.2 ? 1 : 0;
}
const eixos = (v) => (v.eixo === 'z' ? [X, Z] : [Z, X]);
/** Ponto na faixa. Direita de quem vai para +z é -x; de quem vai para +x é +z. */
export function naFaixa(v, u) {
  const [l] = eixos(v), d = FAIXAS[v.f] * v.s;
  return v.eixo === 'z' ? { x: l[v.i] - d, z: u } : { x: u, z: l[v.i] + d };
}
const angVia = (v) => (v.eixo === 'z' ? (v.s > 0 ? 0 : Math.PI) : v.s > 0 ? Math.PI / 2 : -Math.PI / 2);

/** Trânsito da ilha: uma volta pelas ruas da vila, sempre pela direita. s = 1 ou -1 é o sentido. */
function entraNaVolta(c) {
  const n = VOLTA_ILHA.length; let m = null;
  for (let i = 0; i < n; i++) for (const s of [1, -1]) { const A = NOS[VOLTA_ILHA[i]], B = NOS[VOLTA_ILHA[(i + s + n) % n]], L = Math.hypot(B.x - A.x, B.z - A.z), ux = (B.x - A.x) / L, uz = (B.z - A.z) / L, t = limitar((c.x - A.x) * ux + (c.z - A.z) * uz, 0, L), d = Math.hypot(A.x + ux * t - c.x, A.z + uz * t - c.z) + (Math.sin(c.a) * ux + Math.cos(c.a) * uz < 0 ? 8 : 0); if (!m || d < m.d) m = { d, i: (i + s + n) % n, s }; }
  c.volta = { i: m.i, s: m.s };
}
/** Ponto a perseguir na volta da ilha, já deslocado para a faixa da direita. */
function alvoIlha(c) {
  const v = c.volta, n = VOLTA_ILHA.length, P = (k) => NOS[VOLTA_ILHA[(k + n * 9) % n]]; let B = P(v.i), A = P(v.i - v.s), L = Math.hypot(B.x - A.x, B.z - A.z), ux = (B.x - A.x) / L, uz = (B.z - A.z) / L, t = (c.x - A.x) * ux + (c.z - A.z) * uz;
  if (t > L - 7) { v.i = (v.i + v.s + n) % n; A = B; B = P(v.i); L = Math.hypot(B.x - A.x, B.z - A.z); ux = (B.x - A.x) / L; uz = (B.z - A.z) / L; t = Math.max(0, (c.x - A.x) * ux + (c.z - A.z) * uz); }
  const q = Math.min(L, t + 7 + Math.max(0, c.vf) * 0.5); return { x: A.x + ux * q - uz * 2.9, z: A.z + uz * q + ux * 2.9, falta: L - t };
}
/** Encaixa um carro qualquer na via mais próxima, no sentido em que já aponta. */
export function encaixa(c) {
  if (naIlha(c.x, c.z)) { c.via = null; c.curva = null; c.plano = null; c.prox = 0; entraNaVolta(c); return; }
  c.volta = null;
  const vx = X.reduce((m, q, i) => (Math.abs(q - c.x) < Math.abs(X[m] - c.x) ? i : m), 0), hz = Z.reduce((m, q, i) => (Math.abs(q - c.z) < Math.abs(Z[m] - c.z) ? i : m), 0);
  const fx = Math.sin(c.a), fz = Math.cos(c.a), dv = Math.abs(X[vx] - c.x), dh = Math.abs(Z[hz] - c.z);
  const eixo = dv < MEIA_RUA && dh < MEIA_RUA ? (Math.abs(fz) > Math.abs(fx) ? 'z' : 'x') : dv < dh ? 'z' : 'x';
  let s = Math.sign(eixo === 'z' ? fz : fx) || 1; const L = eixo === 'z' ? Z : X, u = eixo === 'z' ? c.z : c.x;
  let k = L.findIndex((q, i) => (q - u) * s > 12 && (s > 0 ? true : L[i + 1] === undefined || (L[i + 1] - u) * s <= 12));
  if (k < 0) { s = -s; k = s > 0 ? L.findIndex((q) => q - u > 12) : L.length - 1 - [...L].reverse().findIndex((q) => u - q > 12); }
  c.via = { eixo, i: eixo === 'z' ? vx : hz, s, f: 1 }; c.prox = limitar(k, 0, L.length - 1); c.curva = null; c.plano = null;
}

function planeja(c) {
  const v = c.via, [, L] = eixos(v), outro = v.eixo === 'z' ? X : Z, op = [];
  const dir = v.eixo === 'z' ? -v.s : v.s;
  if (L[c.prox + v.s] !== undefined) op.push('reto', 'reto', 'reto');
  if (outro[v.i + dir] !== undefined && (v.f === 1 || !op.length)) op.push('dir', 'dir');
  if (outro[v.i - dir] !== undefined && (v.f === 0 || !op.length)) op.push('esq');
  c.plano = sorteia(op);
}
function vira(c) {
  const v = c.via, [, L] = eixos(v);
  if (c.plano === 'reto') { c.prox += v.s; c.plano = null; return; }
  const dir = (v.eixo === 'z' ? -v.s : v.s) * (c.plano === 'dir' ? 1 : -1), n = { eixo: v.eixo === 'z' ? 'x' : 'z', i: c.prox, s: dir, f: c.plano === 'dir' ? 1 : 0 };
  const A = naFaixa(v, L[c.prox] - v.s * 11), B = naFaixa(n, (v.eixo === 'z' ? X : Z)[v.i] + dir * 12), Q = v.eixo === 'z' ? { x: A.x, z: B.z } : { x: B.x, z: A.z };
  c.curva = []; for (let k = 1; k <= 8; k++) { const t = k / 8, a = (1 - t) ** 2, b = 2 * t * (1 - t), d = t * t; c.curva.push({ x: a * A.x + b * Q.x + d * B.x, z: a * A.z + b * Q.z + d * B.z }); }
  c.prox = v.i + dir; c.via = n; c.plano = null;
}

export class Transito {
  constructor(mundo) { this.m = mundo; this.t = 0; this.alvo = 30; this.estacionados = 16; this.reciclados = 0; }

  dirige(c, dt) {
    const m = this.m, k = c.ctl; if (!c.via && !c.volta) encaixa(c); const v = c.via, L = v ? eixos(v)[1] : null;
    k.nitro = false; k.freioMao = false;
    if (c.solto > 0) { c.solto -= dt; k.acel = 0; k.dir = 0; if (c.solto <= 0 && (!v || Math.abs(difAng(c.a, angVia(v))) > 1.9) && !c.curva) encaixa(c); return; }
    if (c.panico > 0) c.panico -= dt; const medo = c.panico > 0; let alvo, quer = medo ? 23 : c.cruzeiro * (1 - 0.16 * (m.frota.molhado || 0));
    if (c.curva) {
      while (c.curva.length && dist(c.curva[0].x - c.x, c.curva[0].z - c.z) < 3.2) c.curva.shift();
      if (!c.curva.length) c.curva = null; else { alvo = c.curva[Math.min(1, c.curva.length - 1)]; quer = Math.min(quer, medo ? 10 : 6.4); }
    }
    if (!alvo && c.volta) { alvo = alvoIlha(c); quer = Math.min(quer, alvo.falta < 16 ? 6 : 10.5); c.noSinal = false; }
    // Sirene atrás: encosta na faixa da direita e quase para.
    if (v && !c.curva && c.tipo !== 'policia' && m.policia.estrelas) for (const o of m.frota.lista) if (o.papel === 'perseguicao' && !o.e.nautico) { const dx = c.x - o.x, dz = c.z - o.z, f = dx * Math.sin(c.a) + dz * Math.cos(c.a); if (f > 3 && f < 34 && Math.abs(-dx * Math.cos(c.a) + dz * Math.sin(c.a)) < 6 && o.vf > 8) { v.f = 1; quer = Math.min(quer, 3.5); c.cede = m.tempo; break; } }
    if (!alvo) {
      const u = v.eixo === 'z' ? c.z : c.x, falta = (L[c.prox] - u) * v.s;
      if (!c.plano && falta < 42) planeja(c);
      if (c.plano && c.plano !== 'reto') quer = Math.min(quer, 5.5 + Math.max(0, falta - 12) * 0.5);
      // Para antes da faixa de pedestres no vermelho; no amarelo, só se ainda dá.
      const luz = sinal(m.tempo, v.eixo), linha = falta - 17.5;
      if (!medo && linha > -2 && linha < 34 && (luz === 0 || (luz === 1 && linha > c.vf * 0.5))) quer = Math.min(quer, Math.max(0, linha) * 0.75), (c.noSinal = linha < 14);
      else c.noSinal = false;
      if (falta < 11.5) { vira(c); if (c.curva) alvo = c.curva[1]; }
      alvo ||= naFaixa(c.via, u + v.s * (7 + Math.max(0, c.vf) * 0.55));
    }
    // Olha o corredor à frente: carros, jogador e gente.
    const s = Math.sin(c.a), q = Math.cos(c.a); let bloqueio = null, livre = 99;
    const olha = (x, z, larg, meio, quem) => { const dx = x - c.x, dz = z - c.z, f = dx * s + dz * q; if (f < 1 || f > 32) return; if (Math.abs(-dx * q + dz * s) > larg) return; const g = f - c.e.L / 2 - meio; if (g < livre) { livre = g; bloqueio = quem; } };
    for (const o of m.frota.lista) if (o !== c && o.y<2) olha(o.x, o.z, 1.75, o.e.L / 2, o);
    for (const p of m.pessoas.lista) if (p.visivel && !p.sentado && p.estado !== 'caido') olha(p.x, p.z, 1.6, 0.6, p);
    if (livre < 99) quer = Math.min(quer, Math.max(0, livre - 1.8) * 0.85);
    if (bloqueio && livre < 7 && c.vf < 1.5) {
      c.espera += dt;
      if (bloqueio === m.jogador.p || bloqueio === m.jogador.carro) { if (c.espera > 1.2 && c.buzina <= 0) { c.buzina = acaso(2.5, 5); m.som?.buzina(c.x, c.z); } }
      const imovel = v && bloqueio.e && !bloqueio.via && Math.abs(bloqueio.vf) < 0.5;
      if (imovel && c.espera > 2.2) { if (c.espera < 4) { k.acel = -0.6; k.dir = 0; return; } c.via.f ^= 1; c.espera = 0; }
    } else c.espera = Math.max(0, c.espera - dt * 2);
    c.buzina -= dt;
    // Encostou em parede ou calçada: ré curta.
    if (quer > 2 && Math.abs(c.vf) < 0.4) c.preso += dt; else c.preso = Math.max(0, c.preso - dt);
    if (c.preso > 2) { c.re = 1.1; c.preso = 0; }
    if (c.re > 0) { c.re -= dt; k.acel = -0.8; k.dir = 0.5; return; }
    const d = difAng(c.a, Math.atan2(alvo.x - c.x, alvo.z - c.z));
    k.dir = limitar(-d * 2.6, -1, 1);
    const e = quer - c.vf; k.acel = quer < 0.3 ? (c.vf > 0.2 ? -0.5 : 0) : limitar(e * 0.45, -1, 0.75);
    if (quer < 0.3 && c.vf < 0.8) k.freioMao = true;
  }

  nascer(tipo, longe = 90, serve = null, tentativas = 12) {
    if (this.m.foco.x > 500) return this.nascerIlha(tipo, Math.min(longe, 70));
    const { foco } = this.m;
    for (let t = 0; t < tentativas; t++) {
      const eixo = sorteia(['z', 'x']), L = eixo === 'z' ? Z : X, i = Math.floor(acaso(0, eixo === 'z' ? X.length : Z.length)), k = Math.floor(acaso(0, L.length - 1)), s = sorteia([1, -1]), v = { eixo, i, s, f: sorteia([0, 1]) };
      const p = naFaixa(v, L[k] + acaso(20, 68)), d = dist(p.x - foco.x, p.z - foco.z);
      if (d < longe || d > 215 || (serve && !serve(p.x, p.z, d)) || (d < 165 && this.m.visivel(p.x, p.z, 165)) || this.m.frota.lista.some((c) => dist(c.x - p.x, c.z - p.z) < 13)) continue;
      const c = this.m.frota.criar(tipo, p.x, p.z, angVia(v), 'transito');
      c.via = v; c.prox = s > 0 ? k + 1 : k; c.motorista = 'npc'; this.zera(c); c.vx = Math.sin(c.a) * 9; c.vz = Math.cos(c.a) * 9; c.vf = 9;
      return c;
    }
    return null;
  }
  /** Nasce na volta da ilha, longe da vista. */
  nascerIlha(tipo, longe = 60) {
    const F = this.m.foco, n = VOLTA_ILHA.length;
    for (let k = 0; k < 10; k++) {
      const i = Math.floor(acaso(0, n)), s = sorteia([1, -1]), A = NOS[VOLTA_ILHA[i]], B = NOS[VOLTA_ILHA[(i + s + n) % n]], L = Math.hypot(B.x - A.x, B.z - A.z), t = acaso(12, L - 12), ux = (B.x - A.x) / L, uz = (B.z - A.z) / L, x = A.x + ux * t - uz * 2.9, z = A.z + uz * t + ux * 2.9, d = dist(x - F.x, z - F.z);
      if (d < longe || d > 330 || (d < 165 && this.m.visivel(x, z, 165)) || this.m.frota.lista.some((c) => dist(c.x - x, c.z - z) < 13)) continue;
      const c = this.m.frota.criar(tipo, x, z, Math.atan2(ux, uz), 'transito'); c.via = null; c.volta = { i: (i + s + n) % n, s }; c.motorista = 'npc'; this.zera(c); c.vx = ux * 7; c.vz = uz * 7; c.vf = 7; return c;
    }
    return null;
  }
  zera(c) { c.cruzeiro = acaso(10.5, 14.5); c.espera = 0; c.buzina = 0; c.preso = 0; c.re = 0; c.curva = null; c.plano = null; c.quieto = 0; c.panico = 0; }
  /** Motorista ouviu tiro ou explosão: acelera e fura o sinal, ou larga o carro e corre se estiver preso. */
  panico(c, x, z) {
    if (c.papel !== 'transito' || c.tipo === 'policia' || c.panico > 0) return; c.panico = acaso(6, 10);
    if (Math.abs(c.vf) < 2.5 && dist(c.x - x, c.z - z) < 22 && Math.random() < 0.45) this.desce(c, null, x, z);
  }
  /** Tira o motorista do carro: para brigar com alguém ou para fugir de um ponto. */
  desce(c, alvo, x = c.x, z = c.z) {
    const m = this.m, q = m.jogador.porta(c, -1, 0.6), p = m.pedestres.prepara(m.pessoas.criar(q.x, q.z, c.a)); c.papel = 'largado'; c.motorista = null; c.via = null; Object.assign(c.ctl, { acel: 0, dir: 0, freioMao: true, nitro: false }); m.som?.porta();
    if (alvo) { p.jeito = 'valente'; p.vida = 85; m.pedestres.briga(p, alvo); } else m.pedestres.foge(p, x, z, 12); return p;
  }

  passo(dt) {
    const { frota, foco } = this.m;
    for (const c of frota.lista) if (c.papel === 'transito') {
      this.dirige(c, dt);
      c.quieto = Math.abs(c.vf) < 0.6 && !c.noSinal ? c.quieto + dt : 0;
    }
    this.t -= dt; if (this.t > 0) return; this.t = 0.25;
    let n = 0, pat = 0, est = 0;
    for (const c of [...frota.lista]) {
      if (c.e.nautico || c.fixo || c.missao || c === this.m.jogador.carro || c.papel === 'perseguicao' || c.papel === 'equipe') continue;
      const d = dist(c.x - foco.x, c.z - foco.z), visto = d < 170 && this.m.visivel(c.x, c.z, 170);
      const lixo = c.papel === 'transito' && (c.quieto > 22 || !naRua(c.x, c.z) && !c.volta && c.quieto > 6 || c.vida <= 0);
      if (!visto && !c.seu && (d > 235 || (lixo && d > 45) || (c.papel === 'largado' && d > 130))) { if (lixo) this.reciclados++; if (c.vaga) c.vaga.c = null; frota.remover(c); continue; }
      if (c.papel === 'transito') c.tipo === 'policia' ? pat++ : n++; else if (c.papel === 'parado') est++;
    }
    // Carros largados não se acumulam: passou de 16, sai o mais longe que ninguém está vendo; passou de 22, sai o mais longe.
    const larg = frota.lista.filter((c) => c.papel === 'largado' && !c.fixo && !c.missao && !c.seu && c !== this.m.jogador.carro).map((c) => ({ c, d: dist(c.x - foco.x, c.z - foco.z) })).sort((a, b) => b.d - a.d);
    if (larg.length > 16) { const q = larg.find((o) => o.d > 30 && !this.m.visivel(o.c.x, o.c.z, 170)) || (larg.length > 22 ? larg[0] : null); if (q) { if (q.c.vaga) q.c.vaga.c = null; frota.remover(q.c); } }
    if (n < (foco.x > 500 ? 8 : this.alvo)) this.nascer(sorteia(['sedan', 'sedan', 'sedan', 'taxi', 'conversivel', 'picape', 'van', 'compacto', 'utilitario', 'pista', 'trilha', 'gt', 'esportivo']), n < this.alvo * 0.5 ? 45 : 90);
    // Sempre há patrulha rodando, mesmo sem estrelas.
    if (pat < (foco.x > 500 ? 1 : 2) && !this.m.policia.estrelas) this.nascer('policia', 70);
    if (est < this.estacionados) for (let t = 0; t < 14; t++) {
      const v = sorteia(vagas), d = dist(v.x - foco.x, v.z - foco.z);
      if (v.c || d > 135 || d < 14 || this.m.visivel(v.x, v.z, 110) || frota.lista.some((c) => dist(c.x - v.x, c.z - v.z) < 5.4)) continue;
      const c = frota.criar(v.policia ? 'policia' : sorteia(['sedan', 'esportivo', 'conversivel', 'picape', 'van', 'compacto', 'utilitario', 'pista', 'trilha', 'gt', 'esportivo', 'conversivel']), v.x, v.z, v.ang, 'parado'); c.vaga = v; v.c = c; break;
    }
  }
}
