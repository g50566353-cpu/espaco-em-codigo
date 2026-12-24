// Policiais a pé: descem da viatura, prendem, atiram com cobertura, procuram quem sumiu e voltam para o carro.
import { ve, rota, empurrar, alturaChao } from 'jogo/mapa.js';
import { acaso, dist, limitar, amortece } from 'jogo/base.js';
import { visualPolicial } from 'jogo/corpo.js';
import { ARMAS } from 'jogo/armas_modelo.js';
import { desvia } from 'jogo/pessoas.js';
import { distCarro } from 'jogo/veiculos.js';

export const MAX_GUARDAS = 10;
export class Guardas {
  constructor(m) { this.m = m; this.total = 0; this.embarques=0; this.tiros = 0; this.acertos = 0; }
  get lista() { return this.m.pessoas.lista.filter((p) => p.papel === 'guarda' && !p.nocaute); }
  /** Quem persegue atira? Três estrelas, ou jogador que já usou arma. */
  get hostil() { return this.m.policia.estrelas >= 3 || this.m.policia.armado > 0; }

  tentaDescer(c, alvo, d, dt) {
    const m = this.m, J = m.jogador, vj = J.carro ? Math.hypot(J.carro.vx, J.carro.vz) : 0; if (vj > 3 || Math.abs(c.vf) > 4.5 || d > (this.hostil ? 26 : 15) || !c.ve || J.estado === 'fim' || c.vida <= 0) { c.tDesce = 0; return; }
    c.tDesce = (c.tDesce || 0) + dt; const vivos = this.lista.length; if (c.tDesce < 0.25 || vivos >= MAX_GUARDAS) return;
    c.papel = 'equipe'; c.motorista = null; Object.assign(c.ctl, { acel: 0, dir: 0, freioMao: true, nitro: false }); c.equipe = []; c.via = null; c.tDesce = 0;
    for (const l of vivos >= MAX_GUARDAS - 1 ? [-1] : [-1, 1]) {
      const q = J.porta(c, l, 0.6); empurrar(q, 0.34); c.equipe.push(this.nasce(q.x, q.z, c.a, c, l));
    }
    c.dentro = 0; m.som?.porta();
  }
  nasce(x, z, a, c, l) {
    const m = this.m, e = m.policia.estrelas, g = m.pessoas.criar(x, z, a, visualPolicial(), 'guarda'); this.total++;
    return Object.assign(g, { y: alturaChao(x, z), vida: 80, carro: c, lado: l, vol: l, estado: 'age', pensa: 0, t: 0, arma: null, rajada: 0, tTiro: acaso(0.6, 1.2), arsenal: e >= 5 && l > 0 ? 'metralha' : e >= 4 && l > 0 ? 'escopeta' : 'pistola' });
  }
  /** Desliga o policial da viatura. Se era o último fora, ela parte com quem já entrou ou fica largada. */
  desliga(g) { const c = g.carro; g.carro = null; if (!c?.equipe) return; c.equipe = c.equipe.filter((q) => q !== g); if (!c.equipe.length && c.papel === 'equipe') { if (c.dentro) this.parte(c); else { c.papel = 'largado'; c.equipe = null; } } }
  sai(g) { this.desliga(g); this.m.pessoas.remover(g); }
  parte(c) { for (const q of c.equipe || []) q.carro = null; c.equipe = null; c.dentro = 0; c.motorista = 'npc'; c.ctl.freioMao = false; this.m.som?.porta(); if (this.m.policia.estrelas) this.m.policia.recruta(c); else this.m.policia.devolve(c); }
  caiu(g) { this.desliga(g); this.m.combate.item(g.arsenal || 'pistola', g.x + acaso(-0.5, 0.5), g.z + acaso(-0.5, 0.5), false, 12); }
  agredido(g, quem) { g.bravo = 8; if (quem === this.m.jogador.p) this.m.policia.ultimo = { x: quem.x, z: quem.z }; }
  /** Fim da perseguição: cada um volta para a viatura; quem ficou sem carro sai andando. */
  dispensa() { for (const g of this.lista) { g.bravo = 0; g.estado = 'volta'; g.t = 0; g.golpe = null; } }
  recolhe(c) { for (const g of [...(c.equipe || [])]) this.m.pessoas.remover(g); c.equipe = null; }
  embarca(g) {
    this.embarques++;
    const c = g.carro; this.m.pessoas.remover(g); c.equipe = c.equipe.filter((q) => q !== g); c.dentro = (c.dentro || 0) + 1;
    // Sai assim que os dois entram; se o parceiro está longe, não espera.
    if (c.equipe.some((q) => distCarro(c, q.x, q.z) < 14)) return; this.parte(c);
  }

  passo(dt) {
    const m = this.m, P = m.policia, J = m.jogador, jc = J.carro, alvo = jc || J.p, vj = jc ? Math.hypot(jc.vx, jc.vz) : J.p.vel, hostil = this.hostil, L = this.lista;
    for (const g of L) {
      if (m.pessoas.caindo(g, dt)) { g.mira = 0; continue; } g.levantou = false; if (g.estado === 'anda') g.estado = 'age';
      g.t += dt; g.pensa -= dt; g.bravo = Math.max(0, (g.bravo || 0) - dt); g.tTiro -= dt; const c = g.carro && !g.carro.removido && !g.carro.destruido && g.carro.vida > 0 && (g.carro.papel === 'equipe') ? g.carro : null;
      const dx = alvo.x - g.x, dz = alvo.z - g.z, d = dist(dx, dz), aj = Math.atan2(dx, dz);
      if (g.pensa <= 0) { g.pensa = acaso(0.14, 0.24); g.ve = alvo.y<13 && P.estrelas > 0 && d < 65 && ve(g.x, g.z, alvo.x, alvo.z); }
      if (g.ve) P.ultimo = { x: alvo.x, z: alvo.z };
      // Volta para o carro quando o jogador foge dirigindo ou quando acabou.
      if (P.estrelas && g.estado !== 'volta' && c && jc && vj > 6 && d > 13) { g.estado = 'volta'; g.t = 0; } if (g.estado === 'volta' && P.estrelas && !(jc && vj > 4) && d < 30) g.estado = 'age';
      if (!c && g.estado === 'volta' && P.estrelas) g.estado = 'age';
      if (d > 95 && !m.visivel(g.x, g.z, 90)) { this.sai(g); continue; }
      let ang = null, vel = 0, olha = null, mira = 0; g.luta = 0;
      if (g.estado === 'volta') {
        if (c) { const q = J.porta(c, g.lado, 0.45), qx = q.x - g.x, qz = q.z - g.z, dq = dist(qx, qz); if (dq < 0.9 || (g.t > 14 && dq < 5)) { this.embarca(g); continue; } vel = P.estrelas ? 5.4 : 2; ang = this.contorna(g, c, q, Math.atan2(qx, qz)); }
        else { vel = 1.4; ang = desvia(g, g.a, 5); if (g.t > 8 && !m.visivel(g.x, g.z, 60)) { m.pessoas.remover(g); continue; } }
      } else if (!P.estrelas) { g.estado = 'volta'; g.t = 0; }
      else if (!g.ve) {                              // perdeu de vista: vai ao último lugar e olha em volta
        const u = P.ultimo || { x: g.x, z: g.z }, ux = u.x - g.x, uz = u.z - g.z, du = dist(ux, uz); mira = hostil ? 0.6 : 0; if (du > 2.2) { vel = 4.4; ang = this.caminho(g, u, Math.atan2(ux, uz)); } else { olha = g.a + 0.35 * g.lado; g.procura = (g.procura || 0) + dt; if (g.procura > 2.5) { g.procura = 0; P.ultimo = { x: g.x + acaso(-14, 14), z: g.z + acaso(-14, 14) }; } }
      } else if (hostil) {
        [ang, vel, olha, mira] = this.combate(g, dt, c, alvo, d, aj, vj);
      } else {                                       // prende: corre até encostar; se apanha, revida com o cassetete
        olha = aj; vel = d > 1.35 ? (d > 5 ? 5.9 : 4.6) : 0; ang = d > 1.35 ? this.caminho(g, alvo, aj) : aj; g.luta = d < 4 ? 1 : 0; g.arma = g.bravo > 0 ? 'taco' : null; g.aponta = d > 3 && d < 12 && g.lado > 0;
        if (g.bravo > 0 && d < 1.9 && !g.golpe && g.tTiro <= 0 && !jc) { g.a = aj; m.combate.golpear(g, 'taco', 0.7, 11, 2); g.alvoB = J.p; g.tTiro = acaso(0.9, 1.6); }
      }
      if (mira || hostil) { g.arma = g.arsenal; g.aponta = false; } g.mira = (g.mira || 0) + (mira - (g.mira || 0)) * amortece(8, dt); if (g.mira < 0.02) g.mira = 0; g.pitch = limitar(((jc ? alvo.y + 0.6 : alvo.y + 1.2) - g.y - 1.4) / Math.max(d, 3), -0.6, 0.6);
      if (g.golpe) vel = 0; m.pessoas.andar(g, ang, vel, dt, { carros: m.frota.lista, olha, foco: d < 70, giro: 9 });
    }
  }
  /** Reto se dá; senão desvia; se há prédio inteiro no meio, segue pelas ruas. */
  caminho(g, u, a) {
    g.tCam = (g.tCam || 0) - 1; if (g.tCam > 0 && g.cam !== undefined) return g.cam; g.tCam = 12;
    if (ve(g.x, g.z, u.x, u.z)) return (g.cam = desvia(g, a, 3)); const p = rota(g.x, g.z, u.x, u.z).find((q) => dist(q.x - g.x, q.z - g.z) > 5) || u; return (g.cam = desvia(g, Math.atan2(p.x - g.x, p.z - g.z), 6));
  }
  /** Dá a volta no próprio carro para chegar à porta certa. */
  contorna(g, c, q, a) { const s = Math.sin(c.a), k = Math.cos(c.a), l = -(g.x - c.x) * k + (g.z - c.z) * s; if (Math.sign(l) === -Math.sign(g.lado) || Math.abs(l) > c.e.W * 1.5) return desvia(g, a, 3); const f = (g.x - c.x) * s + (g.z - c.z) * k, pf = (f >= 0 ? 1 : -1) * (c.e.L / 2 + 1.1); if (Math.abs(f) < c.e.L / 2 + 0.7 && Math.abs(l) < c.e.W / 2 + 1) return Math.atan2(s * Math.sign(pf), k * Math.sign(pf)); return a; }
  /** Caminho até um ponto do outro lado do próprio carro: contorna o canto mais próximo. */
  rodeia(g, c, qx, qz, dq) {
    const S = Math.sin(c.a), K = Math.cos(c.a), a = Math.atan2(qx, qz), dentro = (x, z) => { const dx = x - c.x, dz = z - c.z; return Math.abs(dx * S + dz * K) < c.e.L / 2 + 0.25 && Math.abs(-dx * K + dz * S) < c.e.W / 2 + 0.25; };
    const corta = [0.35, 0.8, 1.4, 2].some((k) => k < dq && dentro(g.x + (qx / dq) * k, g.z + (qz / dq) * k)); if (!corta) return a;
    let r = a, md = 1e9; for (const f of [1, -1]) for (const w of [1, -1]) { const x = c.x + S * f * (c.e.L / 2 + 0.6) - K * w * (c.e.W / 2 + 0.6), z = c.z + K * f * (c.e.L / 2 + 0.6) + S * w * (c.e.W / 2 + 0.6), d1 = dist(x - g.x, z - g.z), n = d1 + dist(g.x + qx - x, g.z + qz - z); if (d1 > 0.35 && ![0.35, 0.8].some((k) => k < d1 && dentro(g.x + ((x - g.x) / d1) * k, g.z + ((z - g.z) / d1) * k)) && n < md) { md = n; r = Math.atan2(x - g.x, z - g.z); } } return r;
  }
  combate(g, dt, c, alvo, d, aj, vj) {
    const m = this.m, A = ARMAS[g.arsenal], J = m.jogador, perto = g.arsenal === 'escopeta' ? 7 : 10, longe = g.arsenal === 'escopeta' ? 13 : 20; let ang = aj, vel = 0; g.ag = 0;
    // Cobertura: atrás da viatura, do lado oposto ao jogador.
    if (c && d > 7 && d < 30 && dist(c.x - g.x, c.z - g.z) < 12) {
      const cx = c.x - alvo.x, cz = c.z - alvo.z, dc = dist(cx, cz), ux = cx / dc, uz = cz / dc, S = Math.sin(c.a), K = Math.cos(c.a), f = Math.abs(ux * S + uz * K), w = Math.abs(-ux * K + uz * S), r = Math.min((c.e.L / 2) / Math.max(f, 0.01), (c.e.W / 2) / Math.max(w, 0.01)) + 0.75, l = g.lado * 0.55, tx = c.x + ux * r - uz * l, tz = c.z + uz * r + ux * l, qx = tx - g.x, qz = tz - g.z, dq = dist(qx, qz); if (dq > 0.7) { ang = this.rodeia(g, c, qx, qz, dq); vel = dq > 3 ? 4.6 : 2.4; } else g.coberto = true; if (dq > 1.4) g.coberto = false;
    } else {
      g.coberto = false; g.tVira = (g.tVira || 0) - dt; if (g.tVira <= 0) { g.tVira = acaso(0.9, 2.2); g.vol = Math.random() < 0.5 ? 1 : -1; }
      if (d > longe) { ang = this.caminho(g, alvo, aj); vel = 4.8; } else if (d < perto * 0.55) { ang = desvia(g, aj + Math.PI, 3); vel = 3; } else { ang = desvia(g, aj + 1.57 * g.vol + (d > perto ? -0.4 * g.vol : 0), 2.5); vel = 1.7; }
    }
    // Rajadas curtas com pausa; quem está na linha de um colega anda de lado antes de atirar.
    const emRajada = g.rajada > 0; if (g.coberto && !emRajada && g.tTiro > 0.35) g.agacha = Math.min(0.75, (g.agacha || 0) + dt * 5); else g.agacha = Math.max(0, (g.agacha || 0) - dt * 7);
    if (g.tTiro <= 0 && d < 42 && (g.agacha || 0) < 0.15 && g.mira > 0.8 && !J.semProt) {
      if (this.colegaNaFrente(g, alvo, d)) { g.tTiro = 0.3; g.vol *= -1; return [aj + 1.57 * g.vol, 2.6, aj, 1]; }
      if (!emRajada) g.rajada = A.auto ? 5 : A.bagos ? 1 : 2 + (Math.random() * 2 | 0); g.rajada--; g.tTiro = g.rajada > 0 ? (A.auto ? 0.12 : 0.42) : acaso(1.1, 2) * (this.m.policia.estrelas > 4 ? 0.8 : 1); this.atira(g, A, alvo, d, vj);
    }
    return [ang, vel, aj, 1];
  }
  colegaNaFrente(g, alvo, d) { const dx = (alvo.x - g.x) / d, dz = (alvo.z - g.z) / d; return this.m.pessoas.lista.some((o) => { if (o === g || o.papel === 'jogador' || o.nocaute || o.dentro) return false; const px = o.x - g.x, pz = o.z - g.z, f = px * dx + pz * dz; return f > 0.4 && f < d - 0.5 && Math.abs(-px * dz + pz * dx) < 0.65; }); }
  atira(g, A, alvo, d, vj) {
    const m = this.m, J = m.jogador, x = g.x, y = g.y + 1.42, z = g.z, jc = J.carro, ty = jc ? jc.y + 0.75 : J.p.y + 1.15; g.coice = 1; this.tiros++;
    // Erra mais de longe e contra quem se move; assim correr protege.
    const chance = limitar(0.6 - d * 0.012 - Math.min(vj, 12) * 0.045, 0.07, 0.55), certo = Math.random() < chance; if (certo) this.acertos++; const er = certo ? 0 : acaso(0.045, 0.11) * (Math.random() < 0.5 ? 1 : -1); const dx = alvo.x - x, dy = ty - y, dz = alvo.z - z, l = Math.hypot(dx, dy, dz), s = Math.sin(er), c = Math.cos(er);
    m.combate.dispara(g, g.arsenal, x, y, z, (dx * c + dz * s) / l, dy / l + (certo ? 0 : acaso(-0.02, 0.05)), (-dx * s + dz * c) / l, { carro: g.carro, dano: A.bagos ? 2.2 : A.auto ? 3 : 6, abre: certo ? 0.006 : 0.02 }); m.pedestres.alerta(x, z, 40, 'tiro', g);
  }
}
