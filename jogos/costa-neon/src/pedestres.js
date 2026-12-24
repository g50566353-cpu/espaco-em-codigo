// Pedestres: rotina (andar, conversar, sentar, atravessar no sinal) e reações com personalidade.
import { VIAS as X, Z, PASSO, PRAIA, ve, naRua } from 'jogo/mapa.js';
import { acaso, sorteia, dist, limitar } from 'jogo/base.js';
import { sinal } from 'jogo/transito.js';
import { desvia } from 'jogo/pessoas.js';

const JEITOS = ['medroso', 'medroso', 'medroso', 'curioso', 'curioso', 'cidadao', 'cidadao', 'valente'];
const CALMOS = new Set(['anda', 'conversa', 'senta', 'praia', 'espera', 'filma']);
export class Pedestres {
  constructor(m) { this.m = m; this.ligando = null; this.crimes = []; this.tBanco = 0; this.conta = { foge: 0, agacha: 0, liga: 0, briga: 0, cruza: 0, conversa: 0, senta: 0, filma: 0, rende: 0 }; }
  marca(k) { this.conta[k]++; }
  prepara(p) { p.jeito = sorteia(JEITOS); p.vida = p.jeito === 'valente' ? 85 : 60; p.passada = acaso(1.15, 1.55); if (p.jeito !== 'valente' && Math.random() < 0.09) p.passada = 3.1; p.tel = Math.random() < 0.14 && p.passada < 2; p.social = acaso(2, 14); return p; }

  /** Mantém gente nas calçadas em volta do foco, sem nascer nem sumir à vista. */
  povoar(foco, visivel, alvo = 34) {
    const m = this.m, ped = m.pessoas.lista.filter((p) => p.papel === 'pedestre' && !p.dentro);
    for (const p of ped) if (dist(p.x - foco.x, p.z - foco.z) > 125 && !visivel(p.x, p.z, 60)) { this.solta(p); m.pessoas.remover(p); }
    if (ped.length >= alvo) return;
    for (let k = 0; k < 4; k++) {
      const a = acaso(0, 6.283), R = acaso(ped.length < alvo * 0.6 ? 22 : 60, 112), x = foco.x + Math.cos(a) * R, z = foco.z + Math.sin(a) * R;
      if (visivel(x, z, 75)) continue;
      if (x > 281 && x < 345 && Math.abs(z) < 318) {
        const p = this.prepara(m.pessoas.criar(x < PRAIA ? 287 : x, z, acaso(0, 6.28))); if (x < PRAIA) p.rota = { calcadao: true, s: sorteia([1, -1]) }; else { p.estado = 'praia'; p.danca = Math.random() < 0.45; }
        return;
      }
      if (x < X[0] || x > X.at(-1) || z < Z[0] || z > Z.at(-1)) continue;
      const i = Math.floor((x - X[0]) / PASSO), j = Math.floor((z - Z[0]) / PASSO), cx = X[0] + (i + 0.5) * PASSO, cz = Z[0] + (j + 0.5) * PASSO, lado = Math.floor(acaso(0, 4)), u = acaso(-30, 30), M = 33.1, q = [[u, -M], [M, u], [u, M], [-M, u]][lado];
      if (visivel(cx + q[0], cz + q[1], 75)) continue;
      const p = this.prepara(m.pessoas.criar(cx + q[0], cz + q[1])); p.rota = { cx, cz, lado, s: sorteia([1, -1]), M: acaso(31.9, 33.9) }; return;
    }
  }

  // ---------- o que acontece em volta ----------
  /** tipo: tiro, briga, explosao. Cada um percebe com um atraso próprio. */
  alerta(x, z, R, tipo, quem) {
    for (const p of this.m.pessoas.lista) {
      if (p.papel !== 'pedestre' || p === quem || p.estado === 'caido' || p.nocaute || p.dentro || p.alvoB) continue; const d = dist(p.x - x, p.z - z); if (d > R || (p.susto && p.susto.tipo !== 'briga')) continue;
      if (d > 14 && tipo !== 'explosao' && !ve(x, z, p.x, p.z) && d > R * 0.5) continue; p.susto = { x, z, tipo, t: acaso(0.1, 0.45) + d * 0.006, d };
    }
  }
  reage(p, s) {
    const d = dist(p.x - s.x, p.z - s.z), r = Math.random();
    if (s.tipo === 'briga') {
      if (!CALMOS.has(p.estado) || p.estado === 'filma') return; if (p.jeito === 'medroso' && d < 9) return this.foge(p, s.x, s.z, acaso(3, 5));
      if (p.jeito === 'curioso' || r < 0.25) { p.estado = 'filma'; p.t = 0; p.dura = acaso(5, 9); p.ver = { x: s.x, z: s.z }; this.marca('filma'); }
      return;
    }
    if (p.estado === 'liga') { this.solta(p); }
    if (p.estado === 'foge' || p.estado === 'agacha') { p.medo = { x: s.x, z: s.z }; p.dura = Math.max(p.dura, p.t + 6); return; }
    if (d < 13 && r < (p.jeito === 'medroso' ? 0.5 : 0.22)) { p.estado = 'agacha'; p.t = 0; p.dura = acaso(3.5, 7); p.medo = { x: s.x, z: s.z }; this.marca('agacha'); return; }
    if (p.jeito === 'curioso' && d > 26 && r < 0.6) { p.estado = 'filma'; p.t = 0; p.dura = acaso(4, 7); p.ver = { x: s.x, z: s.z }; this.marca('filma'); return; }
    this.foge(p, s.x, s.z, acaso(9, 15));
  }
  foge(p, x, z, dura) { this.solta(p); p.estado = 'foge'; p.t = 0; p.dura = dura; p.medo = { x, z }; p.alvoB = null; p.tRumo = 0; this.marca('foge'); if (Math.random() < 0.5) this.m.som?.grito(p.x, p.z, p.v.fem); }
  solta(p) { if (this.ligando === p) this.ligando = null; p.celular = p.fala = p.agacha = 0; p.sentado = 0; p.danca = false; if (p.banco) { p.banco.dono = null; p.banco = null; } if (p.par) { p.par.par = null; p.par.fala = 0; if (p.par.estado === 'conversa') p.par.estado = 'anda'; p.par = null; } }
  agredido(p, quem, tipo, x, z) {
    this.solta(p); const J = this.m.jogador, armado = quem === J.p && this.m.armado();
    if (tipo !== 'tiro' && p.vida > 24 && !armado && (p.jeito === 'valente' || (p.jeito !== 'medroso' && Math.random() < 0.35))) { this.briga(p, quem); return; }
    this.foge(p, x, z, acaso(8, 13));
  }
  briga(p, quem) { if (!quem) return; this.solta(p); if (p.estado !== 'briga') this.marca('briga'); p.estado = 'briga'; p.t = 0; p.alvoB = quem; p.tGolpe = acaso(0.3, 0.8); }
  caiu(p) { this.solta(p); p.alvoB = null; this.crimes.push({ x: p.x, z: p.z, g: 0, t: 12, corpo: true }); }
  /** Alguém viu? Um cidadão liga para a polícia; se nada o impedir, vira estrela. */
  testemunham(x, z, g, vitima) {
    const c = this.crimes.find((q) => !q.corpo && dist(q.x - x, q.z - z) < 25); if (c) { c.g = Math.min(1.3, c.g + g * 0.6); c.t = 12; } else this.crimes.push({ x, z, g, t: 12 });
    if (this.ligando || this.m.policia.estrelas) return; let melhor = null, md = 38;
    for (const p of this.m.pessoas.lista) { if (p.papel !== 'pedestre' || p === vitima || p.nocaute || p.estado === 'caido' || p.estado === 'liga' || p.alvoB || p.dentro || p.jeito === 'medroso' && Math.random() < 0.5) continue; const d = dist(p.x - x, p.z - z); if (d > 5 && d < md && ve(x, z, p.x, p.z)) { md = d - (p.jeito === 'cidadao' ? 12 : 0); melhor = p; } }
    if (melhor) melhor.vaiLigar = 1.2;
  }
  comecaLigar(p) { if (this.ligando || this.m.policia.estrelas) return; this.solta(p); p.estado = 'liga'; p.t = 0; p.celular = 1; this.ligando = p; this.marca('liga'); this.m.hud.aviso('Testemunha ligando para a polícia', 'ruim'); }

  // ---------- passo ----------
  passo(dt) {
    const m = this.m, J = m.jogador, jp = J.carro || J.p, carros = m.frota.lista, mirando = J.mirando && J.estado === 'pe'; for (const c of this.crimes) c.t -= dt; this.crimes = this.crimes.filter((c) => c.t > 0);
    for (const p of [...m.pessoas.lista]) {
      if (p.papel !== 'pedestre' || p.dentro || p.removido) continue; if (!p.jeito) this.prepara(p);
      if (m.pessoas.caindo(p, dt)) { this.solta(p); continue; } if (p.levantou) { p.levantou = false; const a = p.alvoB; if (!(a && !a.nocaute && p.vida > 30 && a === J.p && !m.armado())) this.foge(p, jp.x, jp.z, 8); else p.estado = 'briga'; }
      p.t += dt; const dj = dist(p.x - J.x, p.z - J.z), longe = dj > 70;
      if (p.susto && (p.susto.t -= dt) <= 0) { const s = p.susto; p.susto = null; this.reage(p, s); }
      if (p.vaiLigar > 0) { p.vaiLigar -= dt; if (p.vaiLigar <= 0 && p.estado !== 'caido' && dj > 4) this.comecaLigar(p); }
      this.carroVindo(p, carros, J);
      // Arma apontada de perto: mãos para cima.
      if (mirando && dj < 10 && p.estado !== 'briga' && p.estado !== 'foge') { const dx = (p.x - J.p.x) / dj, dz = (p.z - J.p.z) / dj; if (dx * Math.sin(m.camera.a) + dz * Math.cos(m.camera.a) > 0.975 && ve(J.p.x, J.p.z, p.x, p.z)) { if (p.estado !== 'rende') { this.solta(p); p.estado = 'rende'; this.marca('rende'); } p.t = 0; } }
      const alvoR = p.estado === 'rende' ? 1 : 0, alvoA = p.estado === 'agacha' ? 1 : 0; p.rende = (p.rende || 0) + limitar(alvoR - (p.rende || 0), -dt * 4, dt * 5); p.agacha = (p.agacha || 0) + limitar(alvoA - (p.agacha || 0), -dt * 4, dt * 6); if (p.estado !== 'briga') p.luta = 0;
      let ang = null, vel = 0, olha = null; const est = p.estado;
      if (est === 'foge') {
        vel = p.jeito === 'medroso' ? 5.6 : 5; p.tRumo -= dt; if (p.tRumo <= 0) { p.tRumo = acaso(0.25, 0.45); const a = Math.atan2(p.x - p.medo.x, p.z - p.medo.z); p.dir = desvia(p, a, 6); } ang = p.dir;
        if (p.t > p.dura) { p.rota = null; p.estado = 'anda'; p.t = 0; const c = this.crimes.find((q) => dist(q.x - p.x, q.z - p.z) < 80); if (c && !c.corpo && p.jeito !== 'medroso') this.comecaLigar(p); }
      } else if (est === 'agacha') { if (p.t > p.dura) this.foge(p, p.medo.x, p.medo.z, acaso(7, 11)); }
      else if (est === 'rende') { olha = Math.atan2(J.p.x - p.x, J.p.z - p.z); if (p.t > 1.6) this.foge(p, J.p.x, J.p.z, 9); }
      else if (est === 'liga') {
        // Afasta-se enquanto fala; se o jogador chega perto, desliga e corre.
        const c = this.crimes.find((q) => !q.corpo); ang = desvia(p, Math.atan2(p.x - J.x, p.z - J.z), 5); vel = dj < 14 ? 2.4 : 0; olha = dj < 14 ? null : Math.atan2(J.x - p.x, J.z - p.z);
        if (dj < 4.5) { this.foge(p, J.x, J.z, 8); m.hud.aviso('A ligação caiu', 'bom'); } else if (p.t > 5.5) { this.solta(p); p.estado = 'anda'; p.rota = null; if (c || !m.policia.estrelas) m.policia.crime(0.5 + Math.max(0.5, c?.g ?? 0.5), 'Uma testemunha chamou a polícia'); }
      } else if (est === 'briga') { [ang, vel, olha] = this.luta(p, dt); }
      else if (est === 'filma') { olha = Math.atan2(p.ver.x - p.x, p.ver.z - p.z); p.celular = 2; const d = dist(p.ver.x - p.x, p.ver.z - p.z); if (d < 6) { ang = desvia(p, Math.atan2(p.x - p.ver.x, p.z - p.ver.z), 3); vel = 1.6; } if (p.t > p.dura) { p.celular = 0; p.estado = 'anda'; } }
      else if (est === 'conversa') { const o = p.par; if (!o || o.removido || o.estado !== 'conversa' || p.t > p.dura) { this.solta(p); p.estado = 'anda'; } else { olha = Math.atan2(o.x - p.x, o.z - p.z); p.fala = Math.sin(p.t * 0.9 + (p.primeiro ? 0 : 3.14)) > 0 ? 1 : 0; const d = dist(o.x - p.x, o.z - p.z); if (d > 1.35) { ang = olha; vel = 0.9; } } }
      else if (est === 'senta') { p.vel = 0; if (p.t > p.dura || !p.banco || p.banco.solto) { this.solta(p); p.estado = 'anda'; p.rota = null; } else { const b = p.banco; p.sentado = 1; p.a = b.a0; p.x = b.x0 + Math.sin(b.a0) * 0.02 + Math.cos(b.a0) * p.vagaB; p.z = b.z0 + Math.cos(b.a0) * 0.02 - Math.sin(b.a0) * p.vagaB; p.fase += dt * 0.5; continue; } }
      else if (est === 'espera') {                // no meio-fio, esperando o sinal dos carros fechar
        const e = p.cruzE; olha = p.rota ? Math.atan2(e.dx, e.dz) : null; const u = m.tempo; if (p.t > 26 || !p.rota) { p.estado = 'anda'; } else if (sinal(u, e.eixo) === 0 && sinal(u + 7, e.eixo) !== 2 && !this.vemCarro(p, e, carros)) { p.rota.cx += e.dx * PASSO; p.rota.cz += e.dz * PASSO; p.estado = 'anda'; p.cruza = 9; this.marca('cruza'); }
      } else if (est === 'praia') { vel = p.danca ? 0 : Math.sin(p.t * 0.2 + p.esc * 60) > 0.2 ? 1.1 : 0; if (vel && p.x > 340) p.rumo = p.a = -Math.PI / 2; if (vel && p.x < 298) p.rumo = p.a = Math.PI / 2; ang = p.rumo ?? p.a; if (p.danca) p.fase += dt * 3.7; }
      else { [ang, vel] = this.rotina(p, dt); if (p.cruza > 0) { p.cruza -= dt; vel = Math.max(vel, 2.1); } p.celular = p.tel && !p.cruza ? 1 : 0; if (p.vel < 2) this.social(p, dt); }
      const b = m.pessoas.andar(p, ang, vel, dt, { carros: longe ? null : carros, olha, foco: !longe }); if (b && est === 'foge') p.tRumo = 0; else if (b && est === 'anda' && p.rota && !p.cruza) { p.trava = (p.trava || 0) + dt; if (p.trava > 1.5) { p.trava = 0; p.rota.s = -(p.rota.s || 1); } }
    }
  }
  vemCarro(p, e, carros) { for (const c of carros) { if(c.y>2.3)continue;const dx = c.x - (p.x + e.dx * 10), dz = c.z - (p.z + e.dz * 10), d = dist(dx, dz); if (d < 26 && Math.hypot(c.vx, c.vz) > 5 && -(c.vx * dx + c.vz * dz) / (d * Math.hypot(c.vx, c.vz)) > 0.6) return true; } return false; }
  carroVindo(p, carros, J) {
    if (p.estado === 'senta') return;
    for (const c of carros) {
      const dx = p.x - c.x, dz = p.z - c.z; if (dx * dx + dz * dz > 170) continue; const v = Math.hypot(c.vx, c.vz); if (v < 5) continue;
      const d = dist(dx, dz), vem = (c.vx * dx + c.vz * dz) / (v * d); if (vem < 0.72 || d > 4 + v * 0.45 || !(c === J.carro || (d < 5 && naRua(p.x, p.z)))) continue;
      const l = Math.sign(c.vx * dz - c.vz * dx) || 1; if (p.estado !== 'foge' || p.t > 0.5) { this.solta(p); p.estado = 'foge'; p.t = 0; p.dura = 2.6; p.medo = { x: p.x + (c.vz * l) / v * 6, z: p.z - (c.vx * l) / v * 6 }; p.tRumo = 0.6; p.dir = Math.atan2(-c.vz * l, c.vx * l); p.alvoB = null; }
    }
  }
  luta(p, dt) {
    const m = this.m, J = m.jogador, o = p.alvoB, jog = o === J.p; if (!o || o.removido || o.nocaute || (jog && J.estado === 'fim') || (!jog && o.estado === 'foge' && p.t > 4)) { p.alvoB = null; p.estado = 'anda'; p.rota = null; return [null, 0, null]; }
    const c = jog && J.carro ? J.carro : o, dx = c.x - p.x, dz = c.z - p.z, d = dist(dx, dz), a = Math.atan2(dx, dz); p.luta = 1;
    if (p.vida < 20 || d > 22 || p.t > 40 || (jog && m.armado() && Math.random() < dt * 2.2)) { this.foge(p, c.x, c.z, 9); return [null, 0, null]; }
    p.tGolpe -= dt; if (p.golpe) return [a, 0, a];
    if (d < 1.35 && p.tGolpe <= 0 && !(jog && J.carro)) { p.a = a; m.combate.golpear(p, Math.random() < 0.55 ? 'jab' : 'cruz', 0.62, p.jeito === 'valente' ? 8 : 6, 1.6); m.som?.golpe(); p.tGolpe = acaso(0.75, 1.5); return [a, 0, a]; }
    if (d > 1.25) return [desvia(p, a, Math.min(5, d)), d > 3.5 ? 4.6 : 2.6, a];
    return [a + 1.57 * p.mao, 0.9, a];               // gira em volta enquanto espera a vez
  }
  social(p, dt) {
    p.social -= dt; if (p.social > 0 || p.cruza > 0) return; p.social = acaso(5, 14); const m = this.m;
    for (const o of m.pessoas.lista) if (o !== p && o.papel === 'pedestre' && o.estado === 'anda' && !o.par && o.vel < 2 && !o.cruza && !naRua(o.x, o.z) && !naRua(p.x, p.z) && dist(o.x - p.x, o.z - p.z) < 3.2) { const dura = acaso(7, 15); for (const [a, b] of [[p, o], [o, p]]) { a.estado = 'conversa'; a.par = b; a.t = 0; a.dura = dura; a.celular = 0; a.social = 40; } p.primeiro = true; o.primeiro = false; this.marca('conversa'); return; }
    if (Math.random() < 0.6) for (const b of m.efeitos.porTipo.banco) if (!b.solto && !b.dono && dist(b.x0 - p.x, b.z0 - p.z) < 5) { b.dono = p; p.banco = b; p.vagaB = acaso(-0.5, 0.5); p.estado = 'senta'; p.t = 0; p.dura = acaso(12, 30); this.marca('senta'); return; }
  }
  rotina(p, dt) {
    let vel = p.passada || 1.35;
    if (p.rota?.calcadao) { if (p.z * p.rota.s > 318) p.rota.s *= -1; return [Math.atan2(limitar(287.6 + p.mao - p.x, -1, 1) * 0.6, p.rota.s), vel]; }
    if (!p.rota) {
      const i = limitar(Math.floor((p.x - X[0]) / PASSO), 0, X.length-2), j = limitar(Math.floor((p.z - Z[0]) / PASSO), 0, Z.length-2), cx = X[0] + (i + 0.5) * PASSO, cz = Z[0] + (j + 0.5) * PASSO, x = p.x - cx, z = p.z - cz;
      if (p.x > 281) { p.rota = { calcadao: true, s: sorteia([1, -1]) }; return [p.a, vel]; }
      p.rota = { cx, cz, s: sorteia([1, -1]), M: acaso(31.9, 33.9), lado: Math.abs(x) > Math.abs(z) ? (x > 0 ? 1 : 3) : z > 0 ? 2 : 0 };
    }
    const { cx, cz, M, s } = p.rota, x = p.x - cx, z = p.z - cz; let l = p.rota.lado; const H0 = l % 2 === 0, sen = (l === 0 || l === 1 ? 1 : -1) * s;
    if ((H0 ? x : z) * sen > M - 0.6) {
      const i = Math.round((cx - X[0]) / PASSO - 0.5) + (H0 ? sen : 0), j = Math.round((cz - Z[0]) / PASSO - 0.5) + (H0 ? 0 : sen);
      if (!(p.cruza > 0) && i >= 0 && i < X.length-1 && j >= 0 && j < Z.length-1 && Math.random() < 0.42) { p.estado = 'espera'; p.t = 0; p.cruzE = { dx: H0 ? sen : 0, dz: H0 ? 0 : sen, eixo: H0 ? 'z' : 'x' }; return [null, 0]; }
      p.rota.lado = l = (l + s + 4) % 4; p.cruza = 0;
    }
    const H = l % 2 === 0, SE = (l === 0 || l === 1 ? 1 : -1) * s, fix = l === 0 || l === 3 ? -M : M, erro = limitar(fix - (H ? z : x), -1, 1); return [H ? Math.atan2(SE, erro * 0.8) : Math.atan2(erro * 0.8, SE), vel];
  }
}
