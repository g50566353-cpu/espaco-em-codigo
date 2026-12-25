// Combate: tiros, golpes, itens no chão e quem é atingido. Vale para jogador, pedestres e policiais.
import * as THREE from 'three';
import { raio, alturaChao, empurrar, ve } from 'jogo/mapa.js';
import { acaso, amortece, difAng, dist, limitar } from 'jogo/base.js';
import { ARMAS, ORDEM, malhaArma } from 'jogo/armas_modelo.js';
import { Malha, V } from 'jogo/malha.js';

const SEQ = [['jab', 0.36, 1], ['cruz', 0.4, 1.15], ['jab', 0.34, 1], ['chute', 0.56, 1.9]];
/** Itens fixos: voltam 45 s depois de apanhados. */
const FIXOS = [['taco', 285.6, -2.5], ['municao', 285.4, 14], ['vida', 300, 20], ['escopeta', 57, 128], ['colete', 72, 122], ['metralha', 33, -262], ['vida', 150, -62], ['colete', -212, 20], ['metralha', -57, 200], ['pistola', -122, -240], ['escopeta', -212, -120], ['vida', -122, 57], ['municao', -33, -57], ['municao', 212, 57], ['vida', 213, -212], ['colete', 300, -240], ['taco', 147, 240], ['municao', 302, 200]];
export const NOME_ITEM = { vida: 'Água de coco: vida cheia', colete: 'Colete', municao: 'Munição' };

export class Combate {
  constructor(cena, m, mat) {
    this.m = m; this.traco = []; this.itens = []; this.luz = new THREE.PointLight(0xffc070, 0, 16, 1.8); cena.add(this.luz); this.tLuz = 0; this.cena = cena; this.mat = mat;
    const N = (this.nT = 48), g = (this.g = new THREE.BufferGeometry()); this.pt = new Float32Array(N * 6); this.ct = new Float32Array(N * 6);
    g.setAttribute('position', new THREE.BufferAttribute(this.pt, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('color', new THREE.BufferAttribute(this.ct, 3).setUsage(THREE.DynamicDrawUsage)); g.setDrawRange(0, 0);
    const l = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); l.frustumCulled = false; l.renderOrder = 6; cena.add(l);
    this.geos = {}; for (const id of ORDEM) if (id !== 'punhos') { const a = malhaArma(id), q = a.geo(); if (id !== 'taco') q.rotateX(-Math.PI / 2); this.geos[id] = q; }
    let a = new Malha(); a.bola(0, 0, 0, 0.17, 0.19, 0.17, 0x6fae3f, [0.5, 0, 0.1], 14, 9); a.cilindro(0, 0.15, 0, 0.09, 0.075, 0.035, 0xf6eed8, [0.7, 0, 0.1], 12); a.tubo(V(0.02, 0.16, 0), V(0.09, 0.36, 0.03), 0.009, 0.009, 0xff5a8a, [0.4, 0, 0.6]); this.geos.vida = a.suaviza(60).geo();
    a = new Malha(); a.casco([[-0.2, 0.17, 0.1], [0, 0.17, 0.11], [0.16, 0.18, 0.11], [0.24, 0.13, 0.09]].map(([y, x, z]) => Array.from({ length: 14 }, (_, i) => { const t = (i / 14) * 6.283; return V(Math.sin(t) * x, y, Math.cos(t) * z); })), 0x2f5a86, [0.7, 0, 0.1]); for (const x of [-0.075, 0.075]) a.caixa(x, -0.12, 0.1, 0.1, 0.1, 0.04, 0x3f76ad, [0.7, 0, 0.1], { baixo: true }); this.geos.colete = a.suaviza(50).geo();
    a = new Malha(); a.caixa(0, -0.12, 0, 0.4, 0.2, 0.24, 0x4a6b3a, [0.6, 0.1, 0.05], { baixo: true }); a.caixa(0, 0.08, 0, 0.42, 0.04, 0.26, 0x3a5530, [0.6, 0.1, 0.05], { baixo: true }); a.caixa(0, -0.06, 0.122, 0.2, 0.08, 0.01, 0xffd76a, [0.5, 0, 0.6], { baixo: true }); this.geos.municao = a.geo();
    this.aro = new THREE.RingGeometry(0.52, 0.62, 28).rotateX(-Math.PI / 2); this.matAro = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.4, 2.2, 1.4), transparent: true, opacity: 0.8, depthWrite: false });
    for (const [t, x, z] of FIXOS) this.item(t, x, z, true);
  }

  // ---------- itens ----------
  item(tipo, x, z, fixo = false, qtd = 0) {
    const p = { x, z }; empurrar(p, 0.7); const g = new THREE.Group(), o = new THREE.Mesh(this.geos[tipo], this.mat); o.castShadow = true; const e = ARMAS[tipo] ? 1.7 : 1.15; o.scale.setScalar(e); g.add(o, new THREE.Mesh(this.aro, this.matAro));
    g.children[1].position.y = 0.03; g.position.set(p.x, alturaChao(p.x, p.z), p.z); this.cena.add(g); const it = { tipo, x: p.x, z: p.z, fixo, qtd, g, volta: 0, t: 0 }; this.itens.push(it);
    if (!fixo) { const soltos = this.itens.filter((q) => !q.fixo); if (soltos.length > 14) this.tiraItem(soltos[0]); } return it;
  }
  tiraItem(it) { this.cena.remove(it.g); const i = this.itens.indexOf(it); if (i >= 0) this.itens.splice(i, 1); }
  pega(it) {
    const m = this.m, J = m.jogador, A = ARMAS[it.tipo]; let txt = NOME_ITEM[it.tipo];
    if (it.tipo === 'vida') { if (J.vida > 96) return false; J.vida = 100; }
    else if (it.tipo === 'colete') { if (J.colete > 96) return false; J.colete = 100; }
    else if (it.tipo === 'municao') { const l = Object.keys(J.armas).filter((k) => ARMAS[k].pente && J.armas[k].reserva < ARMAS[k].reserva); if (!l.length) return false; for (const k of l) J.armas[k].reserva = Math.min(ARMAS[k].reserva, J.armas[k].reserva + ARMAS[k].pente * 3); }
    else if (J.armas[it.tipo]) { const a = J.armas[it.tipo]; if (!A.pente || a.reserva >= A.reserva) return false; a.reserva = Math.min(A.reserva, a.reserva + (it.qtd || A.pente * 2)); txt = `Munição: ${A.nome}`; }
    else { J.armas[it.tipo] = A.pente ? { pente: A.pente, reserva: it.qtd || A.pente * 3 } : {}; if (J.arma === 'punhos') this.troca(it.tipo); txt = A.nome; }
    m.hud.dica(txt); m.som?.item(); if (it.fixo) { it.volta = 45; it.g.visible = false; } else this.tiraItem(it); return true;
  }

  // ---------- raio contra o mundo ----------
  /** Primeiro contato do raio: { t, tipo, alvo, cabeca, x, y, z }. menor = distância ignorada no começo. */
  raioMundo(ox, oy, oz, dx, dy, dz, max, { menor = 0, fora = null, carroFora = null, soVivos = true } = {}) {
    const m = this.m; let r = { t: max, tipo: null };
    const f = raio(ox + dx * menor, oy + dy * menor, oz + dz * menor, ox + dx * max, oy + dy * max, oz + dz * max); if (f < 0.9995) r = { t: menor + f * (max - menor), tipo: 'predio' };
    if (dy < -1e-4) { let h = alturaChao(ox, oz), t = 0; for (let k = 0; k < 3; k++) { t = (oy - h) / -dy; if (t > max) break; h = alturaChao(ox + dx * t, oz + dz * t); } if (t > menor && t < r.t) r = { t, tipo: 'chao' }; }
    for (const c of m.frota.lista) {
      if (c === carroFora) continue; const px = ox - c.x, pz = oz - c.z, pr = -(px * dx + pz * dz); if (pr < -4 || pr > r.t + 4) continue; if (px * px + pz * pz - pr * pr > 12) continue;
      const s = Math.sin(c.a), q = Math.cos(c.a); let a = menor, b = r.t, bate = true;
      for (const [o, d, lo, hi] of [[px * s + pz * q, dx * s + dz * q, -c.e.L / 2, c.e.L / 2], [-px * q + pz * s, -dx * q + dz * s, -c.e.W / 2, c.e.W / 2], [oy - c.y, dy, 0.12, c.tipo === 'conversivel' ? 0.98 : c.e.H]]) {
        if (Math.abs(d) < 1e-9) { if (o < lo || o > hi) { bate = false; break; } continue; } let u = (lo - o) / d, v = (hi - o) / d; if (u > v) [u, v] = [v, u]; a = Math.max(a, u); b = Math.min(b, v); if (a > b) { bate = false; break; }
      }
      if (bate && a < r.t && a > menor) r = { t: a, tipo: 'carro', alvo: c };
    }
    const A = dx * dx + dz * dz;
    if (A > 1e-6) for (const p of m.pessoas.lista) {
      if (p === fora || !p.visivel || p.dentro || (soVivos && p.nocaute) || (p.papel === 'jogador' && m.jogador.carro)) continue;
      const px = ox - p.x, pz = oz - p.z, R = 0.3, B = px * dx + pz * dz, C = px * px + pz * pz - R * R, D = B * B - A * C; if (D < 0) continue; const t = (-B - Math.sqrt(D)) / A; if (t < menor || t >= r.t) continue;
      const y = oy + dy * t - p.y, alt = p.estado === 'caido' ? 0.5 : p.agacha > 0.5 || p.sentado ? 1.3 : 1.82; if (y < 0 || y > alt) continue; r = { t, tipo: 'gente', alvo: p, cabeca: y > alt - 0.33 };
    }
    r.x = ox + dx * r.t; r.y = oy + dy * r.t; r.z = oz + dz * r.t; return r;
  }

  // ---------- tiro ----------
  /** Dispara de (x,y,z) na direção dada. quem = pessoa que atira. */
  dispara(quem, id, x, y, z, dx, dy, dz, { carro = null, dano = null, abre = null } = {}) {
    const A = ARMAS[id], m = this.m, n = A.bagos || 1, ab = abre ?? A.abre; let acerto = null;
    const bx = x + dx * 0.55, by = y + dy * 0.55, bz = z + dz * 0.55;
    for (let k = 0; k < n; k++) {
      const a = Math.random() * 6.283, r = Math.sqrt(Math.random()) * ab, ux = -dz, uz = dx, l = Math.hypot(ux, uz) || 1; let ex = dx + (ux / l) * Math.cos(a) * r, ey = dy + Math.sin(a) * r, ez = dz + (uz / l) * Math.cos(a) * r; const q = Math.hypot(ex, ey, ez); ex /= q; ey /= q; ez /= q;
      const h = this.raioMundo(x, y, z, ex, ey, ez, A.alcance, { fora: quem, carroFora: carro }); const cai = A.bagos ? limitar(1.25 - h.t / A.alcance, 0.25, 1) : 1;
      this.traco.push({ a: [bx, by, bz], b: [h.x, h.y, h.z], t: 0 }); if (h.tipo) this.impacto(h, ex, ey, ez);
      if (h.tipo === 'gente') { this.fere(h.alvo, (dano ?? A.dano) * cai * (h.cabeca ? 2.1 : 1), { x, z, quem, tipo: 'tiro', forca: 3 }); acerto = h; } else if (h.tipo === 'carro') this.fereCarro(h.alvo, A.carro * cai, quem, dano ?? A.dano);
    }
    this.tLuz = 0.05; this.luz.position.set(bx + dx * 0.3, by + 0.1, bz + dz * 0.3); m.efeitos.solta('clarao', bx, by, bz, dx, 0, dz); m.efeitos.solta('fumaca', bx + dx * 0.2, by, bz + dz * 0.2, dx * 1.4, 0.4, dz * 1.4);
    m.som?.tiro(id, x, z); return acerto;
  }
  impacto(h, dx, dy, dz) {
    const E = this.m.efeitos; if (dist(h.x - this.m.foco.x, h.z - this.m.foco.z) > 80) return;
    if (h.tipo === 'gente') { for (let k = 0; k < 3; k++) E.solta('tecido', h.x, h.y, h.z, -dx * 1.2 + acaso(-0.7, 0.7), acaso(0.2, 1.2), -dz * 1.2 + acaso(-0.7, 0.7)); return; }
    for (let k = 0; k < (h.tipo === 'carro' ? 5 : 3); k++) E.solta('faisca', h.x - dx * 0.05, h.y, h.z - dz * 0.05, -dx * 3 + acaso(-2.5, 2.5), acaso(0.5, 3.4), -dz * 3 + acaso(-2.5, 2.5));
    if (h.tipo !== 'carro') { E.solta('lasca', h.x - dx * 0.1, h.y, h.z - dz * 0.1, -dx * 0.8, 0.5, -dz * 0.8); if (h.tipo === 'predio') E.furo?.(h, dx, dz); }
  }
  fereCarro(c, dano, quem, dp) {
    const m = this.m, J = m.jogador; if (c.destruido) return; c.autor = quem; if (c.vida > 0) { c.vida = Math.max(0, c.vida - dano * (c.blindagem ?? 1)); if (c.vida <= 0) c.fogo = 0; }
    if (c === J.carro && quem !== J.p) { if (Math.random() < 0.3) J.machuca(dp * 0.4, 'tiro'); return; }
    if (quem === J.p) { if (c.tipo === 'policia' && (c.motorista === 'npc' || c.papel === 'equipe')) m.policia.minimo(2, 'Tiro em viatura'); if (c.papel === 'transito') m.transito.panico(c, J.x, J.z); }
  }

  // ---------- quem apanha ----------
  /** quem: pessoa que bateu; tipo: soco, taco, tiro, carro, explosao. */
  fere(p, dano, { x, z, quem = null, tipo = 'soco', forca = 2 } = {}) {
    const m = this.m, J = m.jogador; if (p.nocaute || p.removido) return;
    const dx = p.x - x, dz = p.z - z, d = dist(dx, dz), nx = dx / d, nz = dz / d;
    if (p.papel === 'jogador') { if (J.semProt || J.estado === 'fim') return; if (p.guarda && tipo !== 'tiro' && nx * Math.sin(p.a) + nz * Math.cos(p.a) < 0) { dano *= 0.25; m.som?.soco(p.x, p.z, 0.4); } p.dor = 1; p.kx = nx * forca * 0.6; p.kz = nz * forca * 0.6; J.apanhou = { x, z, t: 1.2 }; J.machuca(dano, tipo); return; }
    p.vida -= dano; p.dor = 1; p.kx = (p.kx || 0) + nx * forca; p.kz = (p.kz || 0) + nz * forca; p.golpe = null;
    const meu = quem === J.p, cai = p.vida <= 0;
    if (meu) { m.hud.acertou(cai); J.tBriga = 1.5; }
    if (cai) { p.nocaute = true; p.tNoc = 0; p.rende = p.celular = p.fala = p.agacha = p.mira = 0; m.pessoas.derrubar(p, nx * (3 + forca), nz * (3 + forca), 2 + forca); if (p.papel === 'guarda') m.guardas.caiu(p); else if (p.papel === 'pedestre') m.pedestres.caiu(p); }
    if (p.papel === 'guarda') { if (!cai) m.guardas.agredido(p, quem); if (meu) { if (cai) { m.policia.minimo(3, 'Policial nocauteado'); m.policia.crime(0.4, 'Policial nocauteado'); } else m.policia.minimo(2, 'Agressão a policial'); } }
    else if (p.papel === 'pedestre') { if (!cai && p.estado !== 'caido') m.pedestres.agredido(p, quem, tipo, x, z); if (meu && tipo !== 'carro') { const g = cai ? 1 : tipo === 'tiro' ? 0.8 : 0.35; if (m.policia.testemunha(p.x, p.z)) m.policia.crime(g, cai ? 'Agressão à vista da polícia' : 'Briga à vista da polícia'); else m.pedestres.testemunham(p.x, p.z, g, p); } }
  }

  // ---------- golpes ----------
  golpear(p, tipo, dur, dano, alcance) { p.golpe = { tipo, t: 0, dur, dano, alcance, deu: false }; p.luta = 1; }
  passoGolpe(p, dt) {
    const g = p.golpe; if (!g) return; g.t += dt;
    if (!g.deu && g.t > g.dur * 0.38) {
      g.deu = true; const m = this.m, s = Math.sin(p.a), q = Math.cos(p.a); let alvo = null, md = g.alcance;
      for (const o of m.pessoas.lista) { if (o === p || !o.visivel || o.dentro || o.nocaute || Math.abs(o.y - p.y) > 1 || (p.papel !== 'jogador' && o !== p.alvoB) || (o.papel === 'jogador' && m.jogador.carro)) continue; const dx = o.x - p.x, dz = o.z - p.z, d = dist(dx, dz); if (d > md || (dx * s + dz * q) / d < 0.45 || !ve(p.x, p.z, o.x, o.z)) continue; md = d; alvo = o; }
      if (alvo) { this.fere(alvo, g.dano, { x: p.x, z: p.z, quem: p, tipo: g.tipo === 'taco' ? 'taco' : 'soco', forca: g.tipo === 'chute' ? 4.6 : g.tipo === 'taco' ? 4 : 1.8 }); m.som?.soco(alvo.x, alvo.z, g.tipo === 'jab' ? 0.7 : 1); m.efeitos.solta('impacto', (p.x + alvo.x) / 2, p.y + 1.3, (p.z + alvo.z) / 2); if (p === m.jogador.p) { m.camera.treme = Math.max(m.camera.treme, g.tipo === 'jab' ? 0.22 : 0.4); m.parada = 0.045; } }
      else if (p === m.jogador.p) {              // carro, vidro ou objeto da rua
        for (const c of m.frota.lista) { const dx = p.x + s - c.x, dz = p.z + q - c.z, S = Math.sin(c.a), Q = Math.cos(c.a); if (Math.abs(dx * S + dz * Q) < c.e.L / 2 && Math.abs(-dx * Q + dz * S) < c.e.W / 2) { this.fereCarro(c, g.dano * 0.16, p, 0); m.efeitos.faiscas(p.x + s, p.y + 1, p.z + q, 3); m.som?.batida(6, p.x, p.z); break; } }
      }
    }
    if (g.t >= g.dur) p.golpe = null;
  }

  // ---------- jogador ----------
  troca(id) { const J = this.m.jogador; if (!J.armas[id] || J.arma === id) return; J.arma = id; J.recarga = 0; J.espera = Math.max(J.espera || 0, 0.22); this.m.som?.saca(); }
  recarrega() { const J = this.m.jogador, A = ARMAS[J.arma], a = J.armas[J.arma]; if (!A.pente || J.recarga > 0 || a.pente >= A.pente || a.reserva <= 0) return; J.recarga = A.recarga; this.m.som?.recarrega(A.recarga); }
  /** Direção do tiro do jogador: mira da câmera, com ajuda leve no mouse e forte no toque. */
  mirar(x, y, z, A) {
    const m = this.m, cam = m.camera.cam, D = VD; cam.getWorldDirection(D); const o = cam.position, menor = Math.max(0, (x - o.x) * D.x + (y - o.y) * D.y + (z - o.z) * D.z) + 0.3, toque = m.entrada.toque, lim = toque ? 0.4 : m.jogador.mirando ? 0.03 : 0.05;
    let melhor = null, mb = lim;
    for (const p of m.pessoas.lista) { if (p.papel === 'jogador' || p.nocaute || !p.visivel || p.dentro || p.estado === 'caido') continue; const h = p.agacha > 0.5 ? 0.7 : 1.2, dx = p.x - o.x, dy = p.y + h - o.y, dz = p.z - o.z, d = Math.hypot(dx, dy, dz); if (d > A.alcance * 0.8 || d < menor) continue; const c = (dx * D.x + dy * D.y + dz * D.z) / d, a = Math.acos(limitar(c, -1, 1)) + (toque ? d * 0.004 : 0) + (p.papel === 'pedestre' && toque ? 0.12 : 0); if (a < mb && ve(x, z, p.x, p.z)) { mb = a; melhor = p; } }
    if (melhor) { const h = melhor.agacha > 0.5 ? 0.7 : 1.2, ax = melhor.x + (melhor.vx || 0) * 0.02 - x, ay = melhor.y + h - y, az = melhor.z - z, l = Math.hypot(ax, ay, az); return [ax / l, ay / l, az / l]; }
    const h = this.raioMundo(o.x, o.y, o.z, D.x, D.y, D.z, A.alcance + menor, { menor, fora: m.jogador.p, carroFora: m.jogador.carro }), ax = h.x - x, ay = h.y - y, az = h.z - z, l = Math.hypot(ax, ay, az) || 1;
    return ax * D.x + az * D.z < 0 ? [D.x, D.y, D.z] : [ax / l, ay / l, az / l];
  }
  jogador(i, dt) {
    const m = this.m, J = m.jogador, p = J.p, pe = J.estado === 'pe', carro = J.estado === 'carro' ? J.carro : null;
    J.espera = Math.max(-dt, (J.espera || 0) - dt); J.tMira = Math.max(0, (J.tMira || 0) - dt); J.tBriga = Math.max(0, (J.tBriga || 0) - dt); J.tCombo = Math.max(0, (J.tCombo || 0) - dt); if (J.apanhou && (J.apanhou.t -= dt) <= 0) J.apanhou = null;
    if (J.nadando || (!pe && !carro)) { J.mirando = false; p.mira = 0; p.golpe = null; return; }
    if (i.arma >= 0 && ORDEM[i.arma]) this.troca(ORDEM[i.arma]);
    if (i.troca) { const l = ORDEM.filter((k) => J.armas[k] && (!carro || k === 'pistola' || k === 'metralha' || k === 'punhos')), k = l.indexOf(J.arma); this.troca(l[(k + i.troca + l.length) % l.length]); }
    const A = ARMAS[J.arma], a = J.armas[J.arma];
    if (J.recarga > 0) { J.recarga -= dt; if (J.recarga <= 0) { const n = Math.min(A.pente - a.pente, a.reserva); a.pente += n; a.reserva -= n; } }
    if (i.recarrega && pe) this.recarrega();
    J.mirando = pe && !!i.mira && !A.corpo; p.guarda = pe && !!i.mira && !!A.corpo; p.arma = pe ? J.arma : null;
    const nm = J.mirando || J.tMira > 0 ? 1 : 0; p.mira = (p.mira || 0) + (nm - (p.mira || 0)) * amortece(nm ? 16 : 7, dt); if (p.mira < 0.01) p.mira = 0; p.recarrega = J.recarga > 0 ? Math.sin((J.recarga / A.recarga) * Math.PI) : 0; p.luta = J.tBriga > 0 || p.guarda ? 1 : Math.max(0, (p.luta || 0) - dt * 3);
    p.pitch = -limitar(m.camera.i - 0.02, -0.6, 0.9) * (J.tMira > 0 || J.mirando ? 1 : 0);
    if (carro) {                                   // atirar da janela: só armas de uma mão
      if ((A.auto ? i.atira : i.atirou) && (J.arma === 'pistola' || J.arma === 'metralha') && J.espera <= 0 && J.recarga <= 0) { if (a.pente <= 0) { if (a.reserva > 0) this.recarrega(); else if (i.atirou) m.som?.vazio(); return; } const y = carro.y + 1.25, [dx, dy, dz] = this.mirar(carro.x, y, carro.z, A); this.atira(A, a, carro.x, y, carro.z, dx, dy, dz, carro, 2.2); }
      return;
    }
    if (A.corpo) {
      if (i.atirou) J.quer = 0.22; else J.quer = Math.max(0, (J.quer || 0) - dt);
      if (J.quer > 0 && !p.golpe && J.espera <= 0 && !p.guarda) {
        J.quer = 0; const alvo = this.maisPerto(p, 2.7, m.camera.a); if (alvo) p.a = Math.atan2(alvo.x - p.x, alvo.z - p.z); else p.a += difAng(p.a, m.camera.a) * 0.9;
        const d = alvo ? dist(alvo.x - p.x, alvo.z - p.z) : 9; if (d > 1.1) { const v = alvo ? Math.min(5, (d - 0.95) * 5) : 2.2; p.kx = Math.sin(p.a) * v; p.kz = Math.cos(p.a) * v; }
        if (J.arma === 'taco') { this.golpear(p, 'taco', 0.6, A.dano, A.alcance); } else { if (!J.tCombo) J.combo = 0; const [t, dur, k] = SEQ[J.combo % 4]; J.combo = (J.combo || 0) + 1; this.golpear(p, t, dur, A.dano * k, A.alcance + (t === 'chute' ? 0.3 : 0)); }
        J.tCombo = 0.95; J.tBriga = 2; m.som?.golpe(); m.alerta(p.x, p.z, 11, 'briga', p);
      }
      return;
    }
    if ((A.auto ? i.atira : i.atirou || (i.atira && A.intervalo > 0.6)) && J.espera <= 0 && J.recarga <= 0) {
      if (a.pente <= 0) { if (a.reserva > 0) this.recarrega(); else if (i.atirou) { m.som?.vazio(); m.hud.dica('Sem munição'); } return; }
      p.a = m.camera.a; const x = p.x, y = p.y + 1.42, z = p.z, [dx, dy, dz] = this.mirar(x, y, z, A); if (m.entrada.toque) p.a = Math.atan2(dx, dz);
      this.atira(A, a, x, y, z, dx, dy, dz, null, (J.mirando ? 1 : 2.4) + Math.min(1.5, p.vel * 0.2)); J.tMira = 0.9; p.mira = Math.max(p.mira, 0.7);
    }
  }
  atira(A, a, x, y, z, dx, dy, dz, carro, k) {
    const m = this.m, J = m.jogador, p = J.p; a.pente--; J.espera += A.intervalo; p.coice = 1; J.abre = Math.min(1, (J.abre || 0) + A.coice * 0.35);
    this.dispara(p, J.arma, x, y, z, dx, dy, dz, { carro, abre: A.abre * k * (1 + J.abre) }); if (!carro) m.camera.i = Math.max(-0.35, m.camera.i - A.coice * 0.022); m.camera.treme = Math.max(m.camera.treme, A.coice * 0.3); m.policia.disparo(x, z); m.alerta(x, z, 58, 'tiro', p);
    if (a.pente <= 0 && a.reserva > 0) this.recarrega();
  }
  maisPerto(p, R, ang) { let r = null, mb = 1e9; for (const o of this.m.pessoas.lista) { if (o === p || o.nocaute || !o.visivel || o.dentro || o.estado === 'caido') continue; const dx = o.x - p.x, dz = o.z - p.z, d = dist(dx, dz); if (d > R) continue; const a = Math.abs(difAng(ang, Math.atan2(dx, dz))); if (a > 1.7) continue; const b = d + a * 1.1 - (o.alvoB === p ? 1 : 0); if (b < mb) { mb = b; r = o; } } return r; }

  passo(dt) {
    const m = this.m, J = m.jogador; J.abre = Math.max(0, (J.abre || 0) - dt * 2.4);
    for (const p of m.pessoas.lista) { this.passoGolpe(p, dt); p.dor = Math.max(0, (p.dor || 0) - dt * 3.2); p.coice = Math.max(0, (p.coice || 0) - dt * 9); }
    this.tLuz = Math.max(0, this.tLuz - dt); this.traco = this.traco.filter((t) => (t.t += dt) < 0.07);
    for (const it of [...this.itens]) {
      it.t += dt; if (it.volta > 0) { it.volta -= dt; if (it.volta <= 0) it.g.visible = true; continue; } if (!it.fixo && it.t > 90) { this.tiraItem(it); continue; }
      if (J.estado === 'pe' && dist(it.x - J.p.x, it.z - J.p.z) < 1.15 && Math.abs(it.g.position.y - J.p.y) < 1.5) this.pega(it);
    }
  }
  desenha(t) {
    this.luz.intensity = this.tLuz > 0 ? 9 : 0; let n = 0;
    for (const q of this.traco.slice(-this.nT)) { const k = q.t / 0.07, i = n * 6; for (let e = 0; e < 3; e++) { this.pt[i + e] = q.a[e] + (q.b[e] - q.a[e]) * k * 0.7; this.pt[i + 3 + e] = q.a[e] + (q.b[e] - q.a[e]) * Math.min(1, k * 0.7 + 0.4); } this.ct.set([0.9, 0.5, 0.2, 3, 2, 0.9], i); n++; }
    this.g.setDrawRange(0, n * 2); if (n) this.g.attributes.position.needsUpdate = this.g.attributes.color.needsUpdate = true;
    for (const it of this.itens) { if (!it.g.visible) continue; const o = it.g.children[0]; o.position.y = 0.75 + Math.sin(t * 2.2 + it.x) * 0.09; o.rotation.set(it.tipo === 'taco' ? -0.7 : 0, t * 1.3 + it.z, 0); if (dist(it.x - this.m.foco.x, it.z - this.m.foco.z) < 90) this.m.efeitos.luz.poe(it.x, it.g.position.y + 0.75, it.z, 1.9, 0.2, 1.1, 0.7, 0.28); }
  }
}
const VD = new THREE.Vector3();
