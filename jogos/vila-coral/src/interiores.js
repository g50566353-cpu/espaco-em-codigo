// Dentro das lojas e das casas. Cada interior é uma cena à parte, vista de frente como uma casinha de boneca:
// a câmera nunca precisa atravessar parede. O personagem de fora fica parado na porta; aqui dentro anda um segundo corpo.
import * as THREE from 'three';
import { geometria, animado, clipesDe, modelo, MAT, U } from 'jogo/modelos.js';
import { Pessoa, nomeDe } from 'jogo/gente.js';
import { LOJAS, PARTES, escrita, cabe, arredonda, corRGB, maquetes } from 'jogo/comercio.js';
import { CORES } from 'jogo/frota.js';
import { amortece, limitar } from 'jogo/base.js';

const cor = (c, r = 0.9) => new THREE.MeshStandardMaterial({ color: c, roughness: r }), RAIO = 0.3, POR = 'Comprar';
const medida = (n, e, a = 0) => { const t = modelo(n).tam, w = t[0] * U * e, d = t[2] * U * e, vira = Math.abs(Math.sin(a)) > 0.7; return { w: vira ? d : w, d: vira ? w : d, h: t[1] * U * e }; };

export class Interior {
  /** oque: { loja } ou { casa }. */
  constructor(m, oque) {
    this.m = m; this.oque = oque; this.cena = new THREE.Scene(); this.caixas = []; this.pontos = []; this.lixo = []; this.anima = []; this.t = 0; this.giro = 0; this.sobe = 0;
    if (oque.loja) this.montaLoja(oque.loja, LOJAS[oque.loja]); else this.montaCasa(oque.casa);
    this.luzes(); this.p = new Pessoa(this.cena, m.jogador.p.n, 0, 0, this.d / 2 - 0.75, Math.PI); this.p.vx = this.p.vz = this.p.vy = 0; this.pulou = 9; this.olho = new THREE.Vector3(0, 0, this.p.z); this.p.passo(0.01, 0); this.pontos.push({ tipo: 'sair', x: 0, z: this.d / 2 - 0.3, r: 1.35, t: 'Sair', f: () => m.sai() });
  }
  /* ---------- montagem ---------- */
  luzes() {
    const c = this.cena; c.background = new THREE.Color(this.fundo); c.add(new THREE.HemisphereLight(0xfff6e6, 0xb89f80, 1.75)); const s = new THREE.DirectionalLight(0xfff0d6, 2.1), k = Math.max(this.w, this.d) / 2 + 1; s.position.set(-this.w * 0.28, 9, this.d * 0.75); s.castShadow = true; s.shadow.mapSize.setScalar(this.m.toque ? 1024 : 2048); Object.assign(s.shadow.camera, { left: -k, right: k, top: k, bottom: -k, near: 1, far: 30 }); s.shadow.bias = -0.0004; s.shadow.normalBias = 0.03; c.add(s, s.target); this.lixo.push(s.shadow);
  }
  peca(g, mat, x, y, z, a = 0, sombra = true) { const o = new THREE.Mesh(g, mat); o.position.set(x, y, z); o.rotation.y = a; o.castShadow = o.receiveShadow = sombra; this.cena.add(o); return o; }
  bloco(w, h, d, mat, x, y, z, solido = false) { const g = new THREE.BoxGeometry(w, h, d); this.lixo.push(g); if (solido) this.caixas.push({ x0: x - w / 2, x1: x + w / 2, z0: z - d / 2, z1: z + d / 2, h: y + h / 2, n: 'bloco' }); return this.peca(g, mat, x, y, z); }
  /** Móvel do pacote: entra na cena, na lista de obstáculos e na conferência de sobreposição. */
  movel(n, x, z, a = 0, e = 1, { y = 0, solido = true, nome = modelo(n).nome } = {}) { const q = medida(n, e, a), m = modelo(n), S = Math.sin(a), C = Math.cos(a), cx = (m.mn[0] + m.tam[0] / 2) * U * e, cz = (m.mn[2] + m.tam[2] / 2) * U * e, o = this.peca(geometria(n, 0), MAT, x - (cx * C + cz * S), y - m.mn[1] * U * e, z - (-cx * S + cz * C), a); o.scale.setScalar(e); const b = { x0: x - q.w / 2, x1: x + q.w / 2, z0: z - q.d / 2, z1: z + q.d / 2, y0: y, h: y + q.h, n: nome, solto: !solido }; this.caixas.push(b); return b; }
  /** Sala: chão, parede do fundo e as duas dos lados. A da frente fica aberta para a câmera. */
  sala(w, d, { parede, chao, rodape, fundo = 0x2b3a4a, piso = 'tabua' }) {
    this.w = w; this.d = d; this.fundo = fundo; const H = 3.3, P = cor(parede), R = cor(rodape), v = escrita(256, 256, (g) => { g.fillStyle = '#fff'; g.fillRect(0, 0, 256, 256); if (piso === 'tabua') for (let i = 0; i < 4; i++) { g.fillStyle = ['#f3f3f3', '#ffffff', '#e9e9e9', '#f8f8f8'][i]; g.fillRect(0, i * 64, 256, 64); g.fillStyle = '#c9c9c9'; g.fillRect(0, i * 64, 256, 2); g.fillRect((i * 97) % 256, i * 64, 2, 64); } else { g.fillStyle = '#e6e6e6'; g.fillRect(0, 0, 128, 128); g.fillRect(128, 128, 128, 128); } }); v.wrapS = v.wrapT = THREE.RepeatWrapping; v.repeat.set(w / 2, d / 2);
    const ch = new THREE.PlaneGeometry(w, d); ch.rotateX(-Math.PI / 2); this.peca(ch, new THREE.MeshStandardMaterial({ color: chao, map: v, roughness: 0.85 }), 0, 0, 0).castShadow = false; this.lixo.push(ch, v);
    const pl = (l) => { const g = new THREE.PlaneGeometry(l, H); this.lixo.push(g); return g; }; for (const [l, x, z, a] of [[w, 0, -d / 2, 0], [d, -w / 2, 0, Math.PI / 2], [d, w / 2, 0, -Math.PI / 2]]) { this.peca(pl(l), P, x, H / 2, z, a).castShadow = false; }
    this.bloco(w, 0.16, 0.05, R, 0, 0.08, -d / 2 + 0.025); for (const s of [-1, 1]) this.bloco(0.05, 0.16, d - 0.05, R, s * (w / 2 - 0.025), 0.08, 0.025); this.bloco(1.7, 0.03, 0.8, cor(0xb5523b), 0, 0.015, d / 2 - 0.42);
  }
  janela(x, z = -this.d / 2, a = 0) { this.caixas.push(a ? { x0: x - 0.06, x1: x + 0.06, z0: z - 0.85, z1: z + 0.85, y0: 1.2, h: 2.5, n: 'janela', solto: true, parede: true } : { x0: x - 0.85, x1: x + 0.85, z0: z, z1: z + 0.1, y0: 1.2, h: 2.5, n: 'janela', solto: true }); const g = new THREE.Group(), q = new THREE.BoxGeometry(1.7, 1.3, 0.08), v = new THREE.PlaneGeometry(1.5, 1.1), noite = this.m.ceu.hora < 6 || this.m.ceu.hora > 18.5, b = new THREE.BoxGeometry(0.06, 1.1, 0.03), h = new THREE.BoxGeometry(1.5, 0.06, 0.03), br = cor(0xffffff); this.lixo.push(q, v, b, h); g.add(new THREE.Mesh(q, br)); const k = new THREE.Mesh(v, new THREE.MeshBasicMaterial({ color: noite ? 0x23345e : 0x9fdcf2 })); k.position.z = 0.045; g.add(k); for (const f of [b, h]) { const r = new THREE.Mesh(f, br); r.position.z = 0.062; g.add(r); } g.position.set(x, 1.85, z); g.rotation.y = a; g.translateZ(0.04); this.cena.add(g); }
  /** Etiqueta flutuante, sempre virada para quem olha. */
  etiqueta(x, y, z, a, b, fundo = '#fffaf0') { const t = escrita(320, 128, (g) => { g.fillStyle = fundo; arredonda(g, 4, 4, 312, 120, 26); g.fill(); g.fillStyle = '#123a57'; cabe(g, a, 160, 42, 290, 42, 800); g.fillStyle = b.startsWith('Seu') || b.startsWith('Sua') || b.startsWith('Na sua') || b.startsWith('Usando') || b.startsWith('Com') ? '#23803d' : '#c5392d'; cabe(g, b, 160, 92, 290, 42); }), s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false })); s.scale.set(1.45, 0.58, 1); s.position.set(x, y, z); this.cena.add(s); return s; }
  tira(o) { this.cena.remove(o); o.traverse((q) => { if (q.isSprite) { q.material.map?.dispose(); q.material.dispose(); } }); }

  /* ---------- lojas ---------- */
  /**
   * Os produtos ficam encostados nas paredes e o meio da loja é um salão vazio: dá para andar em linha reta da porta até qualquer um.
   * A sala cresce até tudo caber, com pelo menos 4,5 m livres no centro.
   */
  montaLoja(tipo, L) {
    const lista = tipo === 'imobiliaria' ? maquetes(this.m.casas) : L.filas.flat(), VAO = 0.45, BALCAO = 3.6, B = lista.map((i) => { const t = i.tipo === 'tinta' ? { w: 0.7, d: 0.7 } : medida(i.n, i.e); return { i, w: Math.max(1.3, t.w + 0.3), d: Math.max(0.9, t.d + 0.2) }; });
    // Reparte a lista em quatro trechos de parede (esquerda, fundo à esquerda, fundo à direita, direita), cheios por igual.
    const reparte = (cap, f) => { const o = [[], [], [], []]; let k = 0, usado = 0; for (const b of B) { while (k < 4 && usado + b.w > cap[k] * f + 1e-6) { k++; usado = 0; } if (k > 3) return null; o[k].push(b); usado += b.w + VAO; } return o; };
    let w = 10, d, T = null; for (; !T; w += 0.5) { d = Math.max(8, w * 0.72); const fundo = Math.max(0.9, ...B.map((b) => b.d)); const lado = Math.min(fundo, 9), meio = w / 2 - BALCAO / 2, so = B.reduce((q, b) => q + b.w + VAO, 0); const capF = meio - 0.4; if (so <= 2 * capF) { T = reparte([0, capF, capF, 0], 1) || null; if (T) break; } const cF = meio - lado - 0.5, cL = d - fundo - 2.6; if (w - 2 * lado < 4.5 || d - fundo < 4.6 || cL < 1.3) continue; for (let f = 0.4; f <= 1.0001 && !T; f += 0.05) T = reparte([cL, Math.max(0, cF), Math.max(0, cF), cL], f); if (T) break; if (w > 40) throw new Error('loja sem lugar: ' + tipo); }
    this.sala(w, d, { parede: 0xf6e7cf, chao: 0xe8d3b0, rodape: L.cor, piso: ['moveis', 'imobiliaria', 'haras'].includes(tipo) ? 'tabua' : 'xadrez' });
    const madeira = cor(0xb9824e), claro = cor(0xfff3df), base = cor(L.cor, 0.7); this.bloco(2.6, 0.95, 0.6, madeira, 0, 0.475, -d / 2 + 1.55, true); this.bloco(2.8, 0.08, 0.74, claro, 0, 0.99, -d / 2 + 1.55);
    // Tapete da porta até o balcão: mostra o caminho livre.
    const tp = new THREE.PlaneGeometry(1.9, d - 3.6); tp.rotateX(-Math.PI / 2); this.lixo.push(tp); this.peca(tp, base, 0, 0.011, 0.55).castShadow = false;
    const v = (this.vendedor = new Pessoa(this.cena, L.n, 0, 0, -d / 2 + 0.7, 0)); v.acena(2.6); this.caixas.push({ x0: -0.35, x1: 0.35, z0: -d / 2 + 0.38, z1: -d / 2 + 1.05, h: v.alt, n: 'vendedor' }); this.pontos.push({ tipo: 'vendedor', x: 0, z: -d / 2 + 2.45, r: 1.1, t: 'Falar com ' + nomeDe(L.n), f: () => { v.acena(1.6); this.m.tela.conversa(L.n, nomeDe(L.n), [L.ola]); } });
    const nome = new THREE.Mesh(new THREE.PlaneGeometry(4, 0.8), new THREE.MeshStandardMaterial({ roughness: 0.8, map: escrita(800, 160, (g, W, H) => { g.fillStyle = L.cor; g.fillRect(0, 0, W, H); g.fillStyle = '#fff'; cabe(g, L.nome, W / 2, H / 2 + 4, W - 60, 110); }) })); nome.position.set(0, 2.5, -d / 2 + 0.04); this.cena.add(nome); for (const s of [-1, 1]) this.janela(s * (w / 2 - 1.6));
    const espalha = (l, a, b, fn) => { if (!l.length) return; const soma = l.reduce((q, o) => q + o.w, 0), folga = Math.min(1.1, (b - a - soma) / l.length), larg = soma + folga * (l.length - 1); let t = (a + b) / 2 - larg / 2; for (const o of l) { fn(o, t + o.w / 2); t += o.w + folga; } }, FD = Math.max(0.9, ...T[1].concat(T[2]).map((o) => o.d), 1.9);
    espalha(T[0], -d / 2 + FD + 0.5, d / 2 - 1.7, (o, t) => this.expoe(o.i, -w / 2 + 0.16 + o.d / 2, t, o.d, o.w, base, claro, Math.PI / 2)); espalha(T[3], -d / 2 + FD + 0.5, d / 2 - 1.7, (o, t) => this.expoe(o.i, w / 2 - 0.16 - o.d / 2, t, o.d, o.w, base, claro, -Math.PI / 2));
    const canto = (l) => (l.length ? Math.max(...l.map((o) => o.d)) + 0.6 : 0.35); espalha(T[1], -w / 2 + canto(T[0]), -BALCAO / 2, (o, t) => this.expoe(o.i, t, -d / 2 + 0.16 + o.d / 2, o.w, o.d, base, claro, 0)); espalha(T[2], BALCAO / 2, w / 2 - canto(T[3]), (o, t) => this.expoe(o.i, t, -d / 2 + 0.16 + o.d / 2, o.w, o.d, base, claro, 0));
  }
  /** Produto no pedestal, com etiqueta de preço e o botão de compra quando a pessoa chega perto. */
  expoe(i, x, z, w, d, base, claro, a = 0) {
    this.bloco(w, i.h, d, base, x, i.h / 2, z, true); this.bloco(w - 0.08, 0.03, d - 0.08, claro, x, i.h + 0.015, z); const y = i.h + 0.03; let alto;
    if (i.tipo === 'tinta') { const g = new THREE.CylinderGeometry(0.26, 0.26, 0.5, 24), t = new THREE.CylinderGeometry(0.21, 0.21, 0.02, 24); this.lixo.push(g, t); this.peca(g, cor(0xc9d2da, 0.45), x, y + 0.25, z); this.peca(t, cor(i.cor, 0.4), x, y + 0.505, z); const f = new THREE.CylinderGeometry(0.265, 0.265, 0.26, 24, 1, true); this.lixo.push(f); this.peca(f, cor(i.cor, 0.6), x, y + 0.24, z); alto = 0.55; }
    else if (i.tipo === 'roupa') { const c = animado(1, { [PARTES[i.parte][0]]: corRGB(i.cor) }); c.grupo.position.set(x, y, z); c.grupo.rotation.y = a * 0.7; this.cena.add(c.grupo); this.animado(c, 1, 0); alto = modelo(1).tam[1] * U; }
    else if (modelo(i.n).ossos && i.tipo === 'pet') { const c = animado(i.n); c.grupo.scale.setScalar(i.e); c.grupo.position.set(x, y, z); c.grupo.rotation.y = a ? a * 0.75 : 0.35; this.cena.add(c.grupo); this.animado(c, i.n, 1); alto = medida(i.n, i.e).h; }
    else if (modelo(i.n).ossos) { const m = modelo(i.n), q = [(m.mn[0] + m.tam[0] / 2) * U * i.e, (m.mn[2] + m.tam[2] / 2) * U * i.e], S = Math.sin(a), C = Math.cos(a), c = animado(i.n); c.grupo.scale.setScalar(i.e); c.grupo.position.set(x - (q[0] * C + q[1] * S), y - m.mn[1] * U * i.e, z - (-q[0] * S + q[1] * C)); c.grupo.rotation.y = a; this.cena.add(c.grupo); if (i.vivo) this.animado(c, i.n, 1); alto = medida(i.n, i.e).h; }
    else { const b = this.movel(i.n, x, z, a, i.e, { y, solido: false }); alto = b.h - y; }
    const p = { tipo: 'produto', i, x, z, w, d, a, ex: x, ey: y + alto + 0.38, ez: z }; this.pontos.push(p); this.marca(p);
  }
  animado(c, n, vivo) { const mx = new THREE.AnimationMixer(c.grupo), k = clipesDe(n); if (vivo && k.Repouso) { mx.clipAction(k.Repouso).play(); mx.setTime(Math.random() * 2); this.anima.push(mx); } }
  /** Texto do botão e da etiqueta conforme o que a pessoa já tem. */
  situacao(i) {
    const m = this.m, tem = m.temItem(i); if (i.tipo === 'comida') return { b: `${i.preco} moedas`, t: `${POR} ${i.nome} · ${i.preco}` };
    if (!tem) return { b: `${i.preco} moedas`, t: `${i.tipo === 'pet' ? 'Adotar' : POR} ${i.nome} · ${i.preco}` };
    if (i.tipo === 'casa') return { b: 'Sua casa', t: `Marcar caminho: ${i.nome}` }; if (i.tipo === 'carro') return { b: 'Na sua garagem', t: '' };
    if (i.tipo === 'roupa') return m.veste[i.parte] === i.cor ? { b: 'Usando', t: 'Tirar ' + i.nome } : { b: 'Seu', t: 'Vestir ' + i.nome }; if (i.tipo === 'pet') return m.petNum === i.n ? { b: 'Com você', t: 'Deixar em casa: ' + i.nome } : { b: 'Seu', t: 'Levar para passear: ' + i.nome }; if (i.tipo === 'tinta') return m.pintura === i.cor ? { b: 'Usando', t: 'Voltar à cor original' } : { b: 'Seu', t: 'Usar ' + i.nome }; return { b: 'Seu', t: '' };
  }
  marca(p) { const s = this.situacao(p.i); if (p.b === s.b) return; p.b = s.b; if (p.placa) this.tira(p.placa); p.placa = this.etiqueta(p.ex, p.ey, p.ez, p.i.nome, s.b); }
  remarca() { for (const p of this.pontos) if (p.tipo === 'produto') this.marca(p); }

  /* ---------- casas ---------- */
  montaCasa(c) {
    const m = this.m, tem = (n) => m.moveis.has(n), G = c.porte, [w, d] = [[11.4, 8.4], [13, 9], [16.5, 10.6]][G], [parede, chao, rodape] = [[0xf7e3c0, 0xd9a86c, 0xc9772b], [0xd5ecdf, 0xc99a62, 0x2f8f7a], [0xe6dcf5, 0xb98452, 0x6a4bb0]][G]; this.sala(w, d, { parede, chao, rodape }); const X = w / 2, Z = d / 2; this.janela(-X + 1.55); if (G) this.janela(0.4); this.janela(X, 0.4 - G * 0.2, -Math.PI / 2); this.janela(-X, 1.6, Math.PI / 2);
    // Quarto, no fundo à esquerda.
    this.movel(96, -X + 1.45, -Z + 1.55); this.pontos.push({ tipo: 'cama', x: -X + 1.45, z: -Z + 3.3, r: 1.15, get t() { return m.ceu.hora >= 18 || m.ceu.hora < 6 ? 'Dormir até de manhã' : 'Descansar até a noite'; }, f: () => this.dorme() }); const gx = -X + 4.75 + G * 0.3; this.movel(102, gx, -Z + 0.6); this.pontos.push({ tipo: 'armario', x: gx, z: -Z + 1.6, r: 1.0, t: 'Abrir o guarda-roupa', f: () => m.guardaRoupa() });
    if (tem(116)) { this.bloco(0.5, 0.55, 0.5, cor(0xb9824e), -X + 3.0, 0.275, -Z + 0.35, true); this.movel(116, -X + 3.0, -Z + 0.36, 0, 0.55, { y: 0.55, solido: false }); }
    // Cozinha, no fundo à direita.
    let k = X - 0.75; for (const [n, l] of [[104, 1.2], [105, 1.2], [106, 1.65]]) { if (tem(n)) this.movel(n, k - (l - 1.2) / 2, -Z + 0.7); k -= l + 0.06; }
    // Sala: televisão na parede da esquerda e o sofá de frente para ela.
    const tz = Z - 2.35; if (tem(133)) { this.bloco(0.6, 0.45, 2.2, cor(0x8a5a34), -X + 0.42, 0.225, tz, true); this.movel(133, -X + 0.42, tz, Math.PI / 2, 0.85, { y: 0.45, solido: false }); }
    if (tem(99) || tem(129) || tem(128)) { const g = new THREE.PlaneGeometry(3.3, 3); g.rotateX(-Math.PI / 2); this.lixo.push(g); this.peca(g, cor([0x2f9e8f, 0xe07a5f, 0x7a5fc0][G]), -X + 2.55, 0.012, tz).castShadow = false; } if (tem(129)) this.movel(129, -X + 2.15, tz, Math.PI / 2, 0.8); if (tem(99)) this.movel(99, -X + 3.75, tz, -Math.PI / 2, 0.92); if (tem(128)) this.movel(128, -X + 2.15, Z - 0.75, Math.PI, 0.88); if (tem(117)) this.movel(117, -X + 0.5, -Z + 3.75, 0, 0.85);
    // Jantar, escritório e enfeites, à direita.
    const mx = X - 3.1 - G * 0.5, mz = Z - 3.3; if (tem(100)) { this.movel(100, mx, mz); for (const s of [-1, 1]) this.movel(101, mx, mz + s * 1.12, s > 0 ? Math.PI : 0, 0.85); }
    if (tem(131)) { this.movel(100, X - 0.62, mz + 0.9, -Math.PI / 2, 0.85, { nome: 'escrivaninha' }); this.movel(131, X - 0.62, mz + 0.9, -Math.PI / 2, 0.78, { y: medida(100, 0.85).h, solido: false }); }
    if (tem(103)) { const b = this.movel(103, X - 0.45, -Z + 2.75, -Math.PI / 2, 0.95); for (const s of [-0.3, 0, 0.3]) this.movel(149, X - 0.45, -Z + 2.75 + s * 1.3, s, 0.5, { y: b.h, solido: false }); } if (tem(109)) this.movel(109, X - 0.65, Z - 0.7, 0, 0.9); if (tem(139)) this.movel(139, G === 1 ? 1.75 : gx + 1.75, -Z + 0.09, 0, 0.6, { y: 1.95, solido: false });
    const P = [...m.pets].slice(0, 6); P.forEach((n, i) => { if (n === m.petNum) return; const x = i < 3 ? X - 5.1 + i * 1.2 : X - 4.1 + (i - 3) * 1.1, z = i < 3 ? -1.75 : Z - 0.75, a = animado(n); a.grupo.position.set(x, 0, z); a.grupo.rotation.y = 0.5 - i * 0.4; this.cena.add(a.grupo); this.animado(a, n, 1); this.caixas.push({ x0: x - 0.3, x1: x + 0.3, z0: z - 0.4, z1: z + 0.4, h: 1, n: 'pet' }); this.pontos.push({ tipo: 'pet', x, z, r: 1.1, t: 'Levar para passear', f: () => { m.passeia(n); this.cena.remove(a.grupo); this.pontos = this.pontos.filter((q) => q.pet !== n); this.caixas = this.caixas.filter((q) => q.pet !== n); }, pet: n }); this.caixas.at(-1).pet = n; });
    if (!m.moveis.size) this.vazia = true;
  }
  dorme() { const m = this.m; const noite = m.ceu.hora >= 18 || m.ceu.hora < 6; m.tela.foto(); if (m.ceu.hora >= 18) m.novoDia(); m.ceu.hora = noite ? 7 : 19; m.energia = Math.max(m.energia, 180); m.som.seq([60, 64, 67, 72], 'sine', 0.14, 0.16); m.tela.titulo(noite ? 'Bom dia!' : 'Boa noite!', 'Mais energia e jogo salvo'); m.salva(); }

  /* ---------- a cada quadro ---------- */
  /** O que o botão de ação faz aqui dentro. */
  proxima() {
    const p = this.p; let b = null; for (const q of this.pontos) { let d; if (q.tipo === 'produto') { const dx = Math.max(0, Math.abs(p.x - q.x) - q.w / 2), dz = Math.max(0, Math.abs(p.z - q.z) - q.d / 2); d = Math.hypot(dx, dz) + Math.hypot(p.x - q.x, p.z - q.z) * 0.05; if (d > 1.25) continue; } else { d = Math.hypot(p.x - q.x, p.z - q.z); if (d > q.r) continue; } if (!b || d < b.d) b = { d, q }; }
    // A etiqueta do produto escolhido cresce e passa para a frente de tudo.
    const s0 = b?.q.placa || null; if (s0 !== this.viva) { for (const [s, on] of [[this.viva, false], [s0, true]]) if (s) { s.scale.set(on ? 1.85 : 1.45, on ? 0.74 : 0.58, 1); s.material.depthTest = !on; s.renderOrder = on ? 5 : 0; } this.viva = s0; }
    if (!b) return null; const q = b.q; if (q.tipo !== 'produto') return q; const s = this.situacao(q.i); return s.t ? { t: s.t, f: () => { this.m.compra(q.i); this.remarca(); } } : null;
  }
  passo(dt, e) {
    this.t += dt; const p = this.p, A = Math.PI + this.giro, f = Math.hypot(e.x, e.y); this.giro = limitar(this.giro - e.ox * 0.0018, -0.8, 0.8); this.sobe = limitar(this.sobe + e.oy * 0.0014, -0.18, 0.35); let vm = e.corre ? 6.2 : 4.2; if (this.m.toque && f < 0.55) vm *= 0.55;
    const s = Math.sin(A), q = Math.cos(A), dx = f > 0.08 ? (s * e.y - q * e.x) / Math.max(1, f) : 0, dz = f > 0.08 ? (q * e.y + s * e.x) / Math.max(1, f) : 0, k = amortece(12, dt); p.vx += (dx * vm - p.vx) * k; p.vz += (dz * vm - p.vz) * k; if (f > 0.08) p.vira(Math.atan2(dx, dz), dt, 11); p.x += p.vx * dt; p.z += p.vz * dt;
    for (let v = 0; v < 2; v++) for (const c of this.caixas) { if (c.solto || c.y0 > 1.7) continue; const nx = limitar(p.x, c.x0, c.x1), nz = limitar(p.z, c.z0, c.z1), ex = p.x - nx, ez = p.z - nz, d = Math.hypot(ex, ez); if (d >= RAIO) continue; if (d > 1e-5) { p.x = nx + (ex / d) * RAIO; p.z = nz + (ez / d) * RAIO; } else { const l = [[p.x - c.x0, -1, 0], [c.x1 - p.x, 1, 0], [p.z - c.z0, 0, -1], [c.z1 - p.z, 0, 1]].sort((a, b) => a[0] - b[0])[0]; p.x += l[1] * (l[0] + RAIO); p.z += l[2] * (l[0] + RAIO); } }
    p.x = limitar(p.x, -this.w / 2 + RAIO + 0.06, this.w / 2 - RAIO - 0.06); p.z = limitar(p.z, -this.d / 2 + RAIO + 0.06, this.d / 2 - RAIO); p.vel = Math.hypot(p.vx, p.vz); if (e.acena) p.acena(2.2); p.passo(dt, 0); this.vendedor?.passo(dt, 0); for (const x of this.anima) x.update(dt);
    if (this.m.som.ok && p.vel > 0.6) { this.pas = (this.pas || 0) + p.vel * dt; if (this.pas > 1.35) { this.pas = 0; this.m.som.chia(this.m.som.c.currentTime, 0.04, 0.05, 'lowpass', 900); } }
  }
  /** Câmera de frente: acompanha a pessoa de leve e aceita um giro curto. */
  filma(cam, dt = 1) {
    const p = this.p, k = amortece(6, dt), o = this.olho, fov = 42, meia = Math.tan((fov * Math.PI) / 360), D = this.oque.loja ? limitar(this.d * 0.55 + 3.6, 8.2, 12.5) : 8, vis = D * meia * cam.aspect, lim = Math.max(0, this.w / 2 - vis * 0.72); o.x += (limitar(p.x, -lim, lim) - o.x) * k; o.z += (limitar(p.z, -this.d / 2 + 2.6, this.d / 2 - 1.8) - o.z) * k; const i = (this.oque.loja ? 0.55 : 0.5) + this.sobe, a = this.giro;
    cam.position.set(o.x + Math.sin(a) * Math.cos(i) * D, 1 + Math.sin(i) * D, o.z + Math.cos(a) * Math.cos(i) * D); cam.lookAt(o.x, 1, o.z - 0.3); if (cam.fov !== fov) { cam.fov = fov; cam.updateProjectionMatrix(); }
  }
  desfaz() { for (const x of this.lixo) x.dispose(); this.cena.traverse((o) => { if (o.isMesh && !o.isSkinnedMesh) for (const m of [o.material].flat()) if (m !== MAT) { m.map?.dispose(); m.dispose(); } else void m; if (o.isSprite) { o.material.map?.dispose(); o.material.dispose(); } if (o.isSkinnedMesh) o.skeleton.dispose(); }); this.cena.clear(); }
}
void CORES;
