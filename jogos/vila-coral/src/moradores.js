// O que os moradores sabem fazer: conhecer a cidade, entrar nas lojas, sentar, conversar, trabalhar, guiar alguém e falar do que está acontecendo.
import * as THREE from 'three';
import { XS, ZS, FAIXA_PE, alturaChao, empurrar, estaticos, praca } from 'jogo/mapa.js';
import { lugares, estrelas } from 'jogo/povoa.js';
import { dist, limitar, sorteia } from 'jogo/base.js';

/** Esquinas das calçadas: quadra i, j e canto k (0 noroeste, 1 nordeste, 2 sudeste, 3 sudoeste). */
export const canto = (i, j, k) => ({ x: k === 0 || k === 3 ? XS[i] + FAIXA_PE : XS[i + 1] - FAIXA_PE, z: k < 2 ? ZS[j] + FAIXA_PE : ZS[j + 1] - FAIXA_PE });
/** Para onde dá para ir de uma esquina: as duas da mesma quadra e as do outro lado das ruas. */
export function vizinhos(i, j, q) { const l = [[i, j, (q + 1) % 4], [i, j, (q + 3) % 4]], [dx, dz] = [[-1, -1], [1, -1], [1, 1], [-1, 1]][q], sx = [1, 0, 3, 2], sz = [3, 2, 1, 0]; if (i + dx >= 0 && i + dx < 5) l.push([i + dx, j, sx[q]]); if (j + dz >= 0 && j + dz < 4) l.push([i, j + dz, sz[q]]); return l; }
/** O caminho a pé é livre de parede, árvore e poste? */
function livre(x0, z0, x1, z1) { const n = Math.ceil(dist(x1 - x0, z1 - z0) / 0.4); for (let k = 0; k <= n; k++) { const x = x0 + ((x1 - x0) * k) / n, z = z0 + ((z1 - z0) * k) / n, y = alturaChao(x, z), q = { x, z }; if (empurrar(q, 0.3, y + 0.1, y + 1.6)) return false; } return true; }
/** Liga um ponto (porta ou banco) ao lado de quadra mais perto que tenha caminho livre. */
function liga(x, z, longe) {
  let m = null; for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) for (let k = 0; k < 4; k++) { const A = canto(i, j, k), B = canto(i, j, (k + 1) % 4), L = dist(B.x - A.x, B.z - A.z), ux = (B.x - A.x) / L, uz = (B.z - A.z) / L, t = limitar((x - A.x) * ux + (z - A.z) * uz, 0.5, L - 0.5), px = A.x + ux * t, pz = A.z + uz * t, d = dist(px - x, pz - z); if (d < longe && (!m || d < m.d)) m = { d, i, j, k, px, pz }; }
  return m && livre(m.px, m.pz, x, z) ? m : null;
}
/** Portas e bancos da cidade, medidos uma vez. */
export class Cidade {
  constructor(m) {
    this.portas = []; for (const o of m.lojas) { const e = liga(o.l.x, o.l.z, 16); if (e) this.portas.push({ ...e, x: o.l.x, z: o.l.z, a: o.l.a, nome: o.loja.nome, tipo: o.tipo }); }
    for (const l of lugares.casas) { if (this.portas.some((p) => dist(p.x - l.x, p.z - l.z) < 2)) continue; const e = liga(l.x, l.z, 16); if (e) this.portas.push({ ...e, x: l.x, z: l.z, a: l.a, nome: 'casa', tipo: 'casa' }); }
    this.bancos = []; for (const s of estaticos) { if (s.n !== 169) continue; const fx = Math.sin(s.a), fz = Math.cos(s.a), x = s.x + fx * 0.95, z = s.z + fz * 0.95, e = liga(x, z, 20); if (!e) continue; for (const l of [-0.55, 0.55]) this.bancos.push({ ...e, x, z, sx: s.x + fz * l * s.e, sz: s.z - fx * l * s.e, sy: (s.y ?? alturaChao(s.x, s.z)) + 0.52 * s.e, a: s.a, quem: null }); }
  }
  /** Pontos em volta da fonte da praça, onde as pessoas param para olhar e conversar. */
  get fonte() { if (!this.fo) { this.fo = []; for (const [R, n] of [[7.5, 9], [11.5, 12]]) for (let k = 0; k < n; k++) { const a = ((k + (R > 9 ? 0.5 : 0)) / n) * Math.PI * 2, x = praca.x + Math.sin(a) * R, z = praca.z + Math.cos(a) * R, e = liga(x, z, 45); if (e) this.fo.push({ ...e, x, z }); } } return this.fo; }
  /** Menor caminho pelas calçadas até o lado onde fica a porta. */
  caminho(o, p) {
    { const A = canto(p.i, p.j, p.k), B = canto(p.i, p.j, (p.k + 1) % 4), L = dist(B.x - A.x, B.z - A.z), ux = (B.x - A.x) / L, uz = (B.z - A.z) / L, dx = o.x - A.x, dz = o.z - A.z, t = dx * ux + dz * uz; if (Math.abs(dx * uz - dz * ux) < 1.2 && t > -0.5 && t < L + 0.5) return []; }   // já está nesse lado
    const ch = (a) => a.join(), fim = new Set([ch([p.i, p.j, p.k]), ch([p.i, p.j, (p.k + 1) % 4])]), ini = [o.i, o.j, o.q], de = new Map([[ch(ini), null]]), fila = [ini]; let u = null;
    while (fila.length) { const a = fila.shift(); if (fim.has(ch(a))) { u = a; break; } for (const b of vizinhos(...a)) if (!de.has(ch(b))) { de.set(ch(b), a); fila.push(b); } }
    const l = []; for (let a = u; a; a = de.get(ch(a))) l.unshift({ ...canto(...a), i: a[0], j: a[1], q: a[2] }); return l;
  }
}

/* ---------- balões de fala ---------- */
const W = 512, H = 112;
export class Baloes {
  constructor(cena, n = 4) { this.l = Array.from({ length: n }, () => { const c = document.createElement('canvas'); c.width = W; c.height = H; const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false })); s.visible = false; s.center.set(0.5, 0); s.renderOrder = 5; cena.add(s); return { s, c, t, p: null, v: 0 }; }); }
  diz(p, txt, vida = 2.6) {
    const b = this.l.find((q) => q.p === p) || this.l.find((q) => q.v <= 0); if (!b) return false; b.p = p; b.v = b.v0 = vida; if (b.txt !== txt) { b.txt = txt; const g = b.c.getContext('2d'); g.clearRect(0, 0, W, H); g.font = '800 40px system-ui, sans-serif'; const w = Math.min(W - 16, g.measureText(txt).width + 52), x = (W - w) / 2; g.fillStyle = '#fffaf0'; g.strokeStyle = '#123a57'; g.lineWidth = 6; g.lineJoin = 'round'; g.beginPath(); g.roundRect(x, 4, w, 74, 30); g.fill(); g.stroke(); g.beginPath(); g.moveTo(W / 2 - 16, 76); g.lineTo(W / 2, 104); g.lineTo(W / 2 + 16, 76); g.fill(); g.stroke(); g.fillRect(W / 2 - 17, 68, 34, 9); g.fillStyle = '#123a57'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(txt, W / 2, 43, W - 60); b.t.needsUpdate = true; }
    return true;
  }
  cala(p) { for (const b of this.l) if (b.p === p) { b.v = 0; b.s.visible = false; b.p = null; } }
  passo(dt, cam) { for (const b of this.l) { if (b.v <= 0) continue; b.v -= dt; const p = b.p, d = Math.hypot(p.x - cam.x, p.y - cam.y, p.z - cam.z); if (b.v <= 0 || !p.visivel || d > 32) { b.s.visible = false; if (b.v <= 0) b.p = null; continue; } const e = Math.min(1, (b.v0 - b.v) * 7, b.v * 6) * limitar(d / 7, 0.5, 1.8); b.s.visible = true; b.s.position.set(p.x, p.y + p.alt + 0.18, p.z); b.s.scale.set(2.5 * e, (2.5 * e * H) / W, 1); } }
}

/* ---------- quem trabalha fora da cidade ---------- */
/** Cada turma anda entre os pontos dela e para em cada um para trabalhar. */
export const TURMAS = [
  { id: 'quartel', x: 84, z: 9, quem: [7], pts: [[71, 9], [79, 8.6], [87.4, 11], [95.6, 8]], oi: 'Quartel pronto!', falas: ['Este é o Corpo de Bombeiros. O caminhão da garagem do meio pode sair com você.', 'Dentro do caminhão, o rádio avisa onde tem fogo. Chegue perto que a água abre sozinha.', 'A escada sobe quando o caminhão para com a mangueira ligada. Repare!'] },
  { id: 'lavoura', x: -188, z: 160, quem: [20, 30, 3, 12], n: 2, trab: true, pts: [[-203.5, 145], [-188, 145], [-172, 145], [-188, 132], [-188, 160], [-188, 173.4], [-203, 173.4]], oi: 'Olha o milho!', falas: ['Aqui tem milho, girassol, trigo, tomate, abóbora, cana, morango, alface, cenoura e repolho.', 'O pomar de laranja e maçã fica do outro lado do caminho de terra.', 'O moinho gira o dia inteiro. É ele que puxa a água da plantação.', 'Na estufa a alface cresce até no frio.'] },
  { id: 'haras', x: -238, z: 172, quem: [24, 8, 13], pts: [[-229, 164], [-236, 174], [-247, 174], [-228.4, 174]], oi: 'Que cavalo lindo!', falas: ['Os cavalos ficam no cercado grande. Os potrinhos também!', 'Quer um cavalo só seu? Fale com o Otto, no Haras Coral.', 'Coelhos e patos moram no cercado lá embaixo, perto do moinho.'] },
  { id: 'fazenda', x: -230, z: 34, quem: [31, 10, 5], trab: true, pts: [[-238, 31], [-226, 34], [-214, 45], [-219, 52]], oi: 'Dia bom na roça!', falas: ['O chiqueiro e o galinheiro ficam atrás da casa. Tem filhote de monte!', 'As vacas pastam do outro lado da estrada, e as ovelhas ficam no cercado do lado.', 'Pegue o trator se quiser dar uma volta na roça.'] },
  { id: 'porto', x: 212, z: 264, quem: [18, 4, 9], pts: [[204, 262], [213, 266], [220, 261], [209, 257]], oi: 'Maré boa hoje!', falas: ['Os barcos ficam no píer. Pare perto da madeira para descer.', 'Lá para o sul tem três ilhas: a do farol, a do tesouro e a dos coqueiros.', 'Com o submarino dá para ver o fundo do mar sem prender a respiração.', 'Tem um navio afundado perto daqui. Dizem que os baús ainda estão lá.'] },
  { id: 'praia', x: 40, z: 274, quem: [11, 19, 5], n: 2, pts: [[16, 271], [30, 276], [46, 274], [64, 272], [52, 279]], oi: 'Que mar bonito!', falas: ['Sabia que dá para mergulhar? Entre na água e aperte para descer.', 'Os recifes têm peixe de toda cor. É só nadar um pouco para o fundo.', 'Fique de olho no ar quando mergulhar. Para respirar, é só subir.'] },
  { id: 'patio', x: -28, z: 18, quem: [25, 23, 21], pts: [[-34, 19], [-28, 16.5], [-21, 19]], oi: 'Carro novo é aqui!', falas: ['Aqui é a Auto Coral. Chegue perto de um carro do pátio para ver o preço.', 'Ao lado fica a Lar Coral, para quem procura uma casa.'] },
];

/* ---------- conversa ---------- */
const GERAIS = ['Já subiu até o mirante? A vista é linda.', 'Tem missão espalhada pela ilha toda. O mapa mostra onde.', 'Uma baleia mora do lado do mar aberto.', 'O avião fica na outra ilha, depois da ponte vermelha.', 'As capivaras adoram o lago perto da cachoeira.', 'Pode pegar um carro emprestado. Aqui todo mundo se conhece.', 'Na savana tem girafa, leão e elefante. É só seguir a estrada do norte.', 'Leva um casaco! Lá no norte tudo é neve, e os pinguins adoram.', 'Os pandas moram no bambuzal, do outro lado da fazenda.', 'Tem um templo escondido na selva. Dá para subir até o alto!', 'Quer trocar de personagem? Abra a mochila.', 'Faz carinho nos bichos! Eles gostam.', 'A área rural fica toda no oeste: pasto, lavoura, pomar e haras juntos.', 'O corpo de bombeiros fica na avenida norte. O caminhão é novinho!', 'O píer é o melhor lugar para ver o pôr do sol.', 'No fundo do mar tem baú de tesouro. Eu já vi um!'];
export const saudacao = (h) => (h < 5 || h >= 18.5 ? 'Boa noite!' : h < 12 ? 'Bom dia!' : 'Boa tarde!');
export const PAPOS = [['Você viu o jogo?', 'Vi! Foi demais!'], ['Vai na feira?', 'Vou agora!'], ['Que calor hoje!', 'Bora para a praia?'], ['Tudo bem?', 'Tudo ótimo!'], ['Provou a pizza?', 'Uma delícia!'], ['Seu cachorro é fofo!', 'Obrigado!'], ['Vamos ao cinema?', 'Vamos, sim!']];
const DESEJO = { mercado: 'Vou comprar pão', restaurante: 'Vou almoçar', roupas: 'Vou ver roupas', moveis: 'Vou ver um sofá', eletros: 'Vou ver uma TV', pets: 'Vou ver os bichos', oficina: 'Vou buscar o carro', casa: 'Vou para casa' };
export const desejo = (p) => DESEJO[p.tipo] || 'Vou passear';
/** Frases que valem para este morador, agora. As primeiras são as mais ligadas ao que está acontecendo. */
export function assunto(m, o) {
  const l = [], h = m.ceu.hora, J = m.jogador; if (o.turma) l.push(...o.turma.falas);
  if (o.veioDe) l.push(o.veioDe.tipo === 'casa' ? 'Acabei de sair de casa. O dia está só começando!' : `Acabei de sair daqui: ${o.veioDe.nome}. Vale a visita!`); if (o.vaiPara) l.push(`${desejo(o.vaiPara)}. ${o.vaiPara.tipo === 'casa' ? 'Moro aqui pertinho.' : `Fica logo ali: ${o.vaiPara.nome}.`}`); if (o.sentado > 0) l.push('Sentei um pouco para descansar. Este banco é o melhor da vila.');
  if (m.bombeiros?.total) l.push('Foi você que apagou o fogo? A vila inteira está falando nisso!'); if (m.pet) l.push(`Que fofura! ${m.pet.nome} não sai de perto de você.`); if (m.minhas.size) l.push(m.minhas.size > 1 ? `Você já tem ${m.minhas.size} casas? Que chique!` : 'Soube que você comprou uma casa. Bem-vindo à vizinhança!');
  let e = null; estrelas.forEach((s, i) => { if (!m.pegas.has(i)) { const d = dist(s.x - J.x, s.z - J.z); if (!e || d < e.d) e = { d, s }; } }); if (e) l.push(`Vi uma estrela brilhando para o ${rumo(e.s.x - J.x, e.s.z - J.z)}, a uns ${Math.max(10, Math.round(e.d / 10) * 10)} metros daqui.`);
  if (h >= 19 || h < 5) l.push('Já está tarde. Daqui a pouco vou para casa dormir.'); else if (h < 8) l.push('Acordei cedo hoje. A cidade fica tão calma!'); if (h > 17 && h < 18.6) l.push('Corre para o píer: o pôr do sol é agora!'); return { l, geral: GERAIS };
}
export const rumo = (dx, dz) => ['sul', 'sudeste', 'leste', 'nordeste', 'norte', 'noroeste', 'oeste', 'sudoeste'][(Math.round(Math.atan2(dx, dz) / (Math.PI / 4)) + 8) % 8];
/** Escolhe a primeira frase que esta pessoa ainda não disse. */
export function escolhe(m, o) { const d = (o.ditas ||= new Set()), { l, geral } = assunto(m, o); let t = l.find((q) => !d.has(q)); if (!t || (l.length && Math.random() < 0.25)) { const g = geral.filter((q) => !d.has(q)); if (g.length) t = sorteia(g); else { d.clear(); t = l[0] || sorteia(geral); } } d.add(t); return t; }
