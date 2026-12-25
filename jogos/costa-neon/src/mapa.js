// Mapa da Baía Coral em dados puros: ruas, prédios, colisores, chão, visão e rotas.
// Física, câmera, polícia, minimapa e malhas leem daqui, então nunca discordam.
// Eixos: +x é leste (praia e mar), +z é sul. Frente de quem tem ângulo a = (sen a, cos a).
import { casas, planta } from 'jogo/imoveis.js';
import { semente, limitar } from 'jogo/base.js';

export const PASSO = 90;            // distância entre eixos de ruas
export const MEIA_RUA = 10;         // meia largura da avenida
export const MEIO_LOTE = 30.5;      // meia largura útil do quarteirão, sem calçada
export const FAIXAS = [2.7, 6.1];   // centro das faixas a partir do eixo
export const VAGA = 8.85;           // centro do carro estacionado
export const CALCADA = 0.15;
export const X = Array.from({ length: 7 }, (_, i) => -270 + PASSO * i);
export const Z = Array.from({ length: 12 }, (_, j) => -495 + PASSO * j);
export const VIAS = [-630, -540, -450, -360, ...X];
export const LIM = { x0: -890, x1: 1130, z0: -509, z1: 509 };
export const BEIRA = 357;           // até onde carro e pedestre vão na praia da cidade; dali em diante só nadando ou de barco
export const PRAIA = 293;           // onde acaba o calçadão
export const NIVEL_MAR = -0.42;
// ---------- ilha e mar aberto ----------
export const ILHA = { x: 800, z: 210, rx: 215, rz: 250, morro: { x: 806, z: 36, r: 72, h: 17 } };
export const PONTE = { x0: 293, x1: 640, z: 315, meia: 10 };        // liga a orla à ilha, na altura da avenida z = 315
export const PIERES = [                                              // passarelas de madeira: { x0, x1, z0, z1 }
  { x0: 294, x1: 420, z0: -14.6, z1: -9.4 }, { x0: 382, x1: 387, z0: -30, z1: 6 }, { x0: 415, x1: 420, z0: -30, z1: 6 },
  { x0: 536, x1: 606, z0: 227.4, z1: 232.6 }, { x0: 536, x1: 541, z0: 212, z1: 248 },
];
export const DECK = 0.32;
/** Distância até a linha da água da ilha, em metros: positiva em terra. */
export function dentroIlha(x, z) {
  const u = (x - ILHA.x) / ILHA.rx, v = (z - ILHA.z) / ILHA.rz, q = Math.hypot(u, v), a = Math.atan2(u, v);
  return (1 + 0.05 * Math.sin(3 * a + 1) + 0.035 * Math.sin(5 * a + 2.2) - q) * ILHA.rx;
}
export const naPonte = (x, z, folga = 0) => x > PONTE.x0 && x < PONTE.x1 && Math.abs(z - PONTE.z) < PONTE.meia + folga;
/** Lado leste da baía: ponte e ilha. As avenidas da cidade não chegam aqui. */
export const naIlha = (x, z) => x > 440 || naPonte(x, z);
/** Terra e fundo do mar a leste do calçadão, sem ponte nem píer. */
export function terreno(x, z) {
  const d = x - PRAIA;
  let h = CALCADA - d * 0.008 - Math.max(0, d - 44) * 0.06 + Math.sin(z * 0.11) * Math.sin(d * 0.13) * 0.05 * Math.min(1, d / 6);
  h = Math.max(h, -7.4 + Math.sin(x * 0.031) * Math.sin(z * 0.027) * 1.2);
  if (x < 500) return h;
  const i = dentroIlha(x, z), M = ILHA.morro;
  h = Math.max(h, i > 0 ? Math.min(CALCADA, NIVEL_MAR + i * 0.027) : NIVEL_MAR + i * 0.075);
  const k = 1 - Math.hypot(x - M.x, z - M.z) / M.r;
  if (k > 0) h += M.h * k * k * (3 - 2 * k);
  return h;
}
/** Ondas de verdade: a mesma conta mexe a malha do mar, os barcos e quem nada. */
export function onda(x, z, t, fundo = 9) {
  return (Math.sin(x * 0.19 + t * 1.15) * 0.10 + Math.sin(z * 0.16 - t * 0.95 + 1.3) * 0.08 + Math.sin((x + z) * 0.31 + t * 1.7) * 0.05) * limitar(fundo / 2.5, 0.12, 1);
}

// D torre, M médio, A art déco, L lojas, P parque, E pátio com rampas, H hospital, G delegacia
export const PLANTA = [
  'MLMEAA',
  'LDDMPA',
  'MDDLHA',
  'EDPDMA',
  'MDDGLA',
  'LMEMPA',
  'MLMLEA',
];
const r = semente(1986);

export const predios = [];      // {x,z,lx,lz,alt,tipo,cor,face,neon,placa}
export const palmeiras = [];    // {x,z,e,g}
export const postes = [];       // {x,z,ang}
export const objetos = [];      // derrubáveis: {tipo,x,z,ang}
export const rampas = [];       // {x,z,ang,comp,larg,alt}
export const vagas = [];        // {x,z,ang}
export const semaforos = [];    // {x,z,ang,eixo}
export const enfeites = [];     // sem colisão própria: {tipo,x,z,...}
export const quarteiroes = [];  // {i,j,x,z,tipo}

// ---------- colisores ----------
const CEL = 20, GX0 = -940, GZ0 = -570, GN = 106;
const grade = Array.from({ length: GN * GN }, () => []);
export const colisores = [];
/** fino = poste ou tronco: segura carro, mas não atrapalha câmera nem visão. */
export function solido(x, z, lx, lz, alt = 99, fino = false) {
  const c = { x0: x - lx / 2, x1: x + lx / 2, z0: z - lz / 2, z1: z + lz / 2, alt, fino, marca: 0 };
  colisores.push(c);
  const a = limitar(Math.floor((c.x0 - GX0) / CEL), 0, GN - 1), b = limitar(Math.floor((c.x1 - GX0) / CEL), 0, GN - 1);
  const d = limitar(Math.floor((c.z0 - GZ0) / CEL), 0, GN - 1), e = limitar(Math.floor((c.z1 - GZ0) / CEL), 0, GN - 1);
  for (let i = a; i <= b; i++) for (let j = d; j <= e; j++) grade[j * GN + i].push(c);
  return c;
}
let marca = 0;
/** Chama fn(colisor) uma vez para cada colisor perto do ponto. */
export function perto(x, z, raio, fn) {
  marca++;
  const a = limitar(Math.floor((x - raio - GX0) / CEL), 0, GN - 1), b = limitar(Math.floor((x + raio - GX0) / CEL), 0, GN - 1);
  const d = limitar(Math.floor((z - raio - GZ0) / CEL), 0, GN - 1), e = limitar(Math.floor((z + raio - GZ0) / CEL), 0, GN - 1);
  for (let i = a; i <= b; i++) for (let j = d; j <= e; j++) for (const c of grade[j * GN + i]) {
    if (c.aberto || c.marca === marca) continue;
    c.marca = marca;
    fn(c);
  }
}
/**
 * Empurra um círculo para fora dos colisores.
 * Devolve null ou {nx,nz,prof} do contato mais fundo e já corrige p.x e p.z.
 * mar = true para quem pode passar da beira da praia: jogador, barcos e câmera.
 */
export function empurrar(p, raio, y = 0, mar = false) {
  let pior = null;
  perto(p.x, p.z, raio, (c) => {
    if (y > c.alt) return;
    const qx = limitar(p.x, c.x0, c.x1), qz = limitar(p.z, c.z0, c.z1);
    let dx = p.x - qx, dz = p.z - qz;
    const d2 = dx * dx + dz * dz;
    if (d2 >= raio * raio) return;
    let nx, nz, prof;
    if (d2 > 1e-9) {
      const d = Math.sqrt(d2);
      nx = dx / d; nz = dz / d; prof = raio - d;
    } else {                               // centro dentro da caixa: sai pelo lado mais perto
      const e = p.x - c.x0, w = c.x1 - p.x, n = p.z - c.z0, s = c.z1 - p.z, m = Math.min(e, w, n, s);
      nx = m === e ? -1 : m === w ? 1 : 0; nz = nx ? 0 : m === n ? -1 : 1; prof = m + raio;
    }
    p.x += nx * prof; p.z += nz * prof;
    if (!pior || prof > pior.prof) pior = { nx, nz, prof };
  });
  // Bordas do mapa: última garantia de que ninguém cai no vazio.
  const lx = limitar(p.x, LIM.x0 + raio, (mar || p.x > BEIRA + 5 || naPonte(p.x, p.z) ? LIM.x1 : BEIRA) - raio), lz = limitar(p.z, LIM.z0 + raio, LIM.z1 - raio);
  if (lx !== p.x) { pior = { nx: Math.sign(lx - p.x), nz: 0, prof: Math.abs(lx - p.x) }; p.x = lx; }
  if (lz !== p.z) { pior = { nx: 0, nz: Math.sign(lz - p.z), prof: Math.abs(lz - p.z) }; p.z = lz; }
  return pior;
}
/** Fração livre (0 a 1) do segmento até o primeiro prédio. 1 = caminho livre. */
export function raio(x0, y0, z0, x1, y1, z1, folga = 0) {
  const dx = x1 - x0, dy = y1 - y0, dz = z1 - z0, n = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 16));
  let t = 1;
  for (let k = 0; k < n; k++) {
    const m = (k + 0.5) / n;
    perto(x0 + dx * m, z0 + dz * m, 9 + folga, (c) => {
      if (c.fino) return;
      let a = 0, b = t;
      for (const [o, d, lo, hi] of [[x0, dx, c.x0 - folga, c.x1 + folga], [z0, dz, c.z0 - folga, c.z1 + folga], [y0, dy, -5, c.alt + folga]]) {
        if (Math.abs(d) < 1e-9) { if (o < lo || o > hi) return; continue; }
        let u = (lo - o) / d, v = (hi - o) / d;
        if (u > v) { const w = u; u = v; v = w; }
        if (u > a) a = u;
        if (v < b) b = v;
        if (a > b) return;
      }
      if (a < t) t = a;
    });
    if (t < (k + 1) / n) break;
  }
  return t;
}
export const ve = (ax, az, bx, bz) => raio(ax, 1.4, az, bx, 1.4, bz) >= 0.999;

// ---------- chão ----------
export const naRua = (x, z) => {
  if (x > X[6] + MEIA_RUA || x < VIAS[0] - MEIA_RUA || z < Z[0] - MEIA_RUA || z > Z.at(-1) + MEIA_RUA) return false;
  const mx = (((x + 270) % PASSO) + PASSO) % PASSO, mz = (((z + 315) % PASSO) + PASSO) % PASSO;
  return mx <= MEIA_RUA || mx >= PASSO - MEIA_RUA || mz <= MEIA_RUA || mz >= PASSO - MEIA_RUA;
};
/** Superfície onde se fica: o chão ou, no mar, a linha da água. */
export const alturaMar = (x, z) => Math.max(NIVEL_MAR, alturaChao(x, z));
/** Lâmina de água sobre o fundo, em metros; zero em terra. */
export const fundura = (x, z) => (x > PRAIA ? Math.max(0, NIVEL_MAR - alturaChao(x, z)) : 0);
/** Areia fofa: praia da cidade e contorno da ilha, fora das ruas e do gramado. */
export const naAreia = (x, z) => x > PRAIA && !naPonte(x, z) && (x < 500 || (dentroIlha(x, z) < 24 && !naRuaIlha(x, z)));
const gradeRampa = new Map();
export function alturaChao(x, z) {
  if (x < -640) return 0;
  let h;
  if (x > PRAIA) {
    h = naPonte(x, z) ? Math.max(CALCADA, x > 560 ? terreno(x, z) : CALCADA) : terreno(x, z);
    for (const q of PIERES) if (x > q.x0 && x < q.x1 && z > q.z0 && z < q.z1) h = Math.max(h, DECK);
  } else h = naRua(x, z) ? 0 : CALCADA;
  const l = gradeRampa.get(Math.floor(x / 24) * 1000 + Math.floor(z / 24));
  if (l) for (const q of l) {
    const s = Math.sin(q.ang), c = Math.cos(q.ang), dx = x - q.x, dz = z - q.z;
    const f = dx * s + dz * c, lado = -dx * c + dz * s;
    if (Math.abs(lado) > q.larg / 2 || Math.abs(f) > q.comp / 2) continue;
    const t = f / q.comp + 0.5;
    h = Math.max(h, CALCADA + q.alt * (0.55 * t + 0.45 * t * t));
  }
  return h;
}
function rampa(x, z, ang, comp = 11, larg = 6, alt = 2.3) {
  const q = { x, z, ang, comp, larg, alt };
  rampas.push(q);
  const R = Math.hypot(comp, larg) / 2;
  for (let i = Math.floor((x - R) / 24); i <= Math.floor((x + R) / 24); i++)
    for (let j = Math.floor((z - R) / 24); j <= Math.floor((z + R) / 24); j++) {
      const k = i * 1000 + j;
      if (!gradeRampa.has(k)) gradeRampa.set(k, []);
      gradeRampa.get(k).push(q);
    }
}

// ---------- ruas da ilha: um grafo pequeno ----------
export const NOS = [[284, 315], [690, 315], [800, 315], [910, 315], [910, 135], [800, 135], [690, 135]].map(([x, z]) => ({ x, z }));
export const RUAS_ILHA = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 1], [2, 5]];
export const VOLTA_ILHA = [1, 2, 3, 4, 5, 6];
const projeta = (a, b, x, z) => { const dx = b.x - a.x, dz = b.z - a.z, t = limitar(((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz), 0, 1); return { x: a.x + dx * t, z: a.z + dz * t }; };
export const ruaIlhaPerto = (x, z) => { let m = null; for (const [i, j] of RUAS_ILHA) { const p = projeta(NOS[i], NOS[j], x, z), d = Math.hypot(p.x - x, p.z - z); if (!m || d < m.d) m = { ...p, d, i, j }; } return m; };
export const naRuaIlha = (x, z) => x > PRAIA && ruaIlhaPerto(x, z).d < 6.5;
/** Caminho pelas ruas da ilha: entra na rua mais próxima, passa pelos nós e sai perto do destino. */
export function rotaIlha(x0, z0, x1, z1) {
  // Quem já saiu da rua e enxerga o destino vai direto, sem voltar ao asfalto.
  if (x0 > 600 && Math.hypot(x1 - x0, z1 - z0) < 90 && ruaIlhaPerto(x0, z0).d > 7 && ve(x0, z0, x1, z1)) return [{ x: x1, z: z1 }];
  const a = ruaIlhaPerto(x0, z0), b = ruaIlhaPerto(x1, z1), D = (p, q) => Math.hypot(p.x - q.x, p.z - q.z), fim = [{ x: b.x, z: b.z }, { x: x1, z: z1 }];
  if (a.i === b.i && a.j === b.j) return [{ x: a.x, z: a.z }, ...fim];
  const custo = NOS.map(() => 1e9), de = NOS.map(() => -1), feito = new Set();
  for (const k of [a.i, a.j]) custo[k] = D(a, NOS[k]);
  while (feito.size < NOS.length) {
    let k = -1; NOS.forEach((_, i) => { if (!feito.has(i) && (k < 0 || custo[i] < custo[k])) k = i; }); feito.add(k);
    for (const [i, j] of RUAS_ILHA) for (const [u, v] of [[i, j], [j, i]]) if (u === k && custo[k] + D(NOS[u], NOS[v]) < custo[v]) { custo[v] = custo[k] + D(NOS[u], NOS[v]); de[v] = k; }
  }
  let k = custo[b.i] + D(b, NOS[b.i]) < custo[b.j] + D(b, NOS[b.j]) ? b.i : b.j; const nos = [];
  while (k >= 0) { nos.unshift({ x: NOS[k].x, z: NOS[k].z }); k = de[k]; }
  return [{ x: a.x, z: a.z }, ...nos, ...fim];
}

// ---------- rotas pelas avenidas ----------
const maisPerto = (l, v) => l.reduce((m, q) => (Math.abs(q - v) < Math.abs(m - v) ? q : m), l[0]);
export const naVia = (x, z) => {
  const vx = maisPerto(VIAS, x), hz = maisPerto(Z, z);
  return Math.abs(vx - x) < Math.abs(hz - z)
    ? { eixo: 'z', x: vx, z: limitar(z, Z[0], Z.at(-1)) } : { eixo: 'x', x: limitar(x, VIAS[0], X[6]), z: hz };
};
/** Pontos do caminho por ruas entre dois lugares, incluindo o destino real. */
export function rota(x0, z0, x1, z1) {
  // Ponte e ilha: a entrada é uma só, na ponta da avenida z = 315.
  const la = naIlha(x0, z0), lb = naIlha(x1, z1);
  if (la && lb) return rotaIlha(x0, z0, x1, z1);
  if (lb && x0 > X[6] + 5 && Math.abs(z0 - PONTE.z) < 12) return rotaIlha(NOS[0].x, NOS[0].z, x1, z1);
  if (lb) return [...rota(x0, z0, X[6], PONTE.z), ...rotaIlha(NOS[0].x, NOS[0].z, x1, z1)];
  if (la) return rota(x1, z1, x0, z0).reverse();
  // O pátio acessa a malha urbana por avenidas abertas entre os hangares.
  if((x0<-640||x1<-640)&&Math.max(x0,x1)<=-621&&ve(x0,z0,x1,z1))
    return [{x:x0,z:z0},{x:x1,z:z1}];
  if(x0 < -640 && x1>=-640)return rota(x1,z1,x0,z0).reverse();
  if(x1 < -640){
    const z=maisPerto([-315,-135,135,315],z1);
    if(x0>=-640){
      const entrada=rota(x0,z0,-630,z);
      if(ve(-630,z,x1,z1))return [...entrada,{x:x1,z:z1}];
      return [...entrada,{x:-735,z},{x:-735,z:z1},{x:x1,z:z1}];
    }
    if(ve(x0,z0,x1,z1))return [{x:x1,z:z1}];
    const zA=maisPerto([-315,-135,135,315],z0);
    return [{x:x0,z:zA},{x:-735,z:zA},{x:-735,z},{x:x1,z},{x:x1,z:z1}];
  }
  const a = naVia(x0, z0), b = naVia(x1, z1), p = [{ x: a.x, z: a.z }];
  if (a.eixo !== b.eixo) p.push(a.eixo === 'z' ? { x: a.x, z: b.z } : { x: b.x, z: a.z });
  else if (a.eixo === 'z' && a.x !== b.x) {
    const h = Z.reduce((m, q) => (Math.abs(q - a.z) + Math.abs(q - b.z) < Math.abs(m - a.z) + Math.abs(m - b.z) ? q : m));
    p.push({ x: a.x, z: h }, { x: b.x, z: h });
  } else if (a.eixo === 'x' && a.z !== b.z) {
    const v = VIAS.reduce((m, q) => (Math.abs(q - a.x) + Math.abs(q - b.x) < Math.abs(m - a.x) + Math.abs(m - b.x) ? q : m));
    p.push({ x: v, z: a.z }, { x: v, z: b.z });
  }
  p.push({ x: b.x, z: b.z }, { x: x1, z: z1 });
  return p.filter((q, i) => !i || Math.hypot(q.x - p[i - 1].x, q.z - p[i - 1].z) > 0.5);
}

export function bairro(x, z) {
  if (naPonte(x, z)) return 'Ponte do Sol';
  if (x > 440 && dentroIlha(x, z) > 0) return z < 110 ? 'Morro do Mirante' : z > 330 ? 'Praia do Sossego' : 'Vila das Garças';
  if (x > BEIRA + 10) return x < 430 && Math.abs(z + 12) < 24 ? 'Marina Coral' : x > 930 ? 'Mar Aberto' : 'Baía Coral';
  if (x < -640) return 'Aeroporto do Farol';
  if (z < -325) return 'Enseada dos Ventos';
  if (z > 325) return 'Parque da Serra';
  if (x < -450) return 'Jardim dos Ipês';
  if (x < -270) return 'Vila do Trilho';
  if (x > PRAIA) return 'Praia Coral';
  if (x > 170) return 'Orla Art Déco';
  if (x > -190 && x < 10 && z > -230 && z < 140) return 'Centro';
  if (z > 130) return 'Vila Maresia';
  if (z < -220) return 'Porto Norte';
  return 'Baixada das Palmeiras';
}

// ---------- montagem da cidade ----------
const PASTEL = [0xffb3c7, 0xffd7a8, 0xa8e6df, 0xfff0c2, 0xc9b6f2, 0xf7a58b, 0xb7e3b0, 0xffe1ea];
const CONCRETO = [0xd8cfd6, 0xc7b9c9, 0xe6d2c4, 0xb9b3c9, 0xd9bfae, 0xcfd4dd];
const VIDRO = [0x6f7fa8, 0x7a6f9e, 0x4f7d92, 0x8a6a8f, 0x5b6c99];
const NEON = [0x19f0ff, 0xff2bd0, 0xff5a8a, 0x9b5bff, 0xffb02e, 0x2effb0];
let placa = 0;
function predio(x, z, lx, lz, alt, tipo, extra = {}) {
  const cor = r.um(tipo === 'deco' || tipo === 'loja' ? PASTEL : tipo === 'torre' ? VIDRO : CONCRETO);
  const p = { x, z, lx, lz, alt, tipo, cor, neon: r.um(NEON), face: 0, base: CALCADA, ...extra };
  predios.push(p);
  if(extra.base && extra.semColisor)solido(x,z,lx,lz,alt+extra.base);
  if (!extra.semColisor) solido(x, z, lx, lz, alt + CALCADA);
  return p;
}
const comPlaca = (p, face) => { p.placa = placa++; p.face = face; return p; };

function palmeira(x, z, e = r.entre(0.85, 1.25)) {
  const g = r() * 6.28; if (x > 290 && x < 440 && (Math.abs(z - PONTE.z) < 12 || Math.abs(z + 12) < 5)) return;   // passagem da ponte e do píer
  palmeiras.push({ x, z, e, g });
  solido(x, z, 0.6, 0.6, 8, true);
}
const obj = (tipo, x, z, ang = 0) => { if (x > PRAIA && x < 440 && (Math.abs(z - PONTE.z) < 12 || Math.abs(z + 12) < 5)) return; objetos.push({ tipo, x, z, ang }); };

export const lojas = [];
// A fachada aponta para +z ou +x. As mesmas medidas definem paredes, móveis e colisões.
function comercio(x, z, leste=false) {
  const nome = leste && lojas.length < 22 ? 'Café da Lia' : ['Pão de Sol','Mercearia Luz','Casa do Açaí','Pastel da Praça','Caju & Cia','Doce Maré','Café do Cais','Pão de Mel','Bom Dia','Fruta Fina','Flor de Sal','Mundo Verdejante','Ponto do Ipê','Empório da Vila','Grão da Enseada','Flor do Norte','Pão de Lua','Frutas da Baía','Doce Serra','Horta do Zé','Café Manacá','Feira do Vale','Peixaria do Zeca','Sorveteria Garça','Mergulho Azul','Loja da Vela','Roupas da Maré','Empório da Ilha','Café do Mirante','Ferragens Farol'][lojas.length];
  const ponto = (u,v) => leste ? {x:x+v,z:z-u} : {x:x+u,z:z+v};
  const objetos = [];
  function caixa(u,v,w,d,h,tipo) {
    const p=ponto(u,v);
    solido(p.x,p.z,leste?d:w,leste?w:d,h+CALCADA);
    objetos.push({u,v,w,d,h,tipo});
  }
  caixa(0,-7.82,16,.36,5,'parede');
  for (const s of [-1,1]) {
    caixa(s*7.82,0,.36,16,5,'parede');
    caixa(s*4.7,7.82,6.6,.36,5,'frente');
    caixa(s*5,-.3,1.25,7,1.65,'estante');
  }
  caixa(0,-4.5,6.4,1.15,1.12,'balcao');
  lojas.push({x,z,nome,perfil:lojas.length>=22?['peixaria','sorvete','mergulho','nautica','roupas','horta','cafe','ferragens'][lojas.length-22]:lojas.length<14?'mercado':lojas.length%2?'horta':'cafe',objetos,ang:leste?Math.PI/2:0,caixa:ponto(0,-3.1),porta:ponto(0,9.45),cor:[0x1ae6c1,0xff527d,0xffb032][lojas.length%3]});
}
function quadra(tipo,i,j) {
  const cx = X[0]+i*PASSO + PASSO / 2, cz = Z[j] + PASSO / 2;
  quarteiroes.push({ i, j, x: cx, z: cz, tipo });
  const M = MEIO_LOTE;
  if (tipo === 'D') {
    if (r() < 0.5) {
      predio(cx, cz, 54, 54, 9, 'loja', { neonBase: true });
      predio(cx, cz, 32, 32, r.entre(62, 108), 'torre', { base: 9, semColisor: true });
    } else {
      comPlaca(predio(cx - 15, cz - 14, 28, 30, r.entre(48, 92), 'torre'), 0);
      predio(cx + 16, cz + 14, 26, 30, r.entre(40, 78), 'torre');
      comPlaca(predio(cx + 17, cz - 17, 24, 24, r.entre(10, 18), 'medio'), 1);
      predio(cx - 17, cz + 18, 24, 22, r.entre(12, 24), 'medio');
    }
  } else if (tipo === 'M') {
    for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
      const lx = r.entre(22, 27), lz = r.entre(22, 27);
      const casa=casas.find(c=>c.cx===cx&&c.cz===cz&&a===1&&b===1);
      const p = predio(cx + a * (M - lx / 2), cz + b * (M - lz / 2), lx, lz, r.entre(13, 36), 'medio',casa?{semColisor:true}:{});
      if (r() < 0.6) comPlaca(p, a > 0 ? 1 : 3);
      if(casa){predios.pop();planta(casa,solido);}
    }
  } else if (tipo === 'A') {
    for (const a of [-1, 1]) for (const b of [-1, 0, 1]) {
      const lx = r.entre(24, 28), lz = r.entre(16.5, 18.5);
      if(cx===225 && cz===90 && a===1 && b===-1) { comercio(247.5,69.4,true); continue; }
      comPlaca(predio(cx + a * (M - lx / 2), cz + b * 20.6, lx, lz, r.entre(8.5, 17), 'deco'), a > 0 ? 1 : 3);
    }
  } else if (tipo === 'L') {
    comercio(cx,cz-21);
    for(const lado of [-1,1]) predio(cx+18.6*lado,cz-21,20.6,18,r.entre(5.5,8),'medio');
    comPlaca(predio(cx - 21, cz + 12, 18, 34, r.entre(5.5, 10), 'loja', { neonBase: true }), 1);
    for (let k = 0; k < 5; k++) { vagas.push({ x: cx + 2 + k * 5.4, z: cz + 24, ang: 0, patio: true }); }
    palmeira(cx + 28, cz - 6); palmeira(cx + 28, cz + 10);
  } else if(tipo==='F'){
    enfeites.push({tipo:'campo',x:cx,z:cz});
    for(const s of [-1,1]){
      for(const a of [-1,1]){
        palmeira(cx+25*s,cz+27*a);
        solido(cx+3.6*a,cz+24*s,.17,.17,2.5,true);
      }
      for(let i=-2;i<=2;i++) obj('banco',cx+s*23,cz+i*8,-s*Math.PI/2);
    }
  } else if (tipo === 'P') {
    enfeites.push({ tipo: 'parque', x: cx, z: cz });
    enfeites.push({ tipo: 'fonte', x: cx, z: cz });
    solido(cx, cz, 9, 9, 1.4);
    for (let k = 0; k < 14; k++) {
      const a = (k / 14) * 6.283, R = k % 2 ? 25 : 16;
      palmeira(cx + Math.cos(a) * R, cz + Math.sin(a) * R);
    }
    for (let k = 0; k < 6; k++) { const a = (k / 6) * 6.283 + 0.3; obj('banco', cx + Math.cos(a) * 11, cz + Math.sin(a) * 11, -a - Math.PI / 2); }
  } else if (tipo === 'E') {
    enfeites.push({ tipo: 'patio', x: cx, z: cz });
    rampa(cx - 12, cz - 4, 0); rampa(cx + 12, cz + 4, Math.PI);
    for (const [a, b, h] of [[-26, -26, 5.2], [26, 26, 2.6], [-26, 20, 2.6]]) {
      enfeites.push({ tipo: 'container', x: cx + a, z: cz + b, n: h > 3 ? 2 : 1, cor: r.um([0xe2543f, 0x2f8fb5, 0xe0a030, 0x7a4fb0]) });
      solido(cx + a, cz + b, 2.6, 6.2, h);
    }
    for (let k = 0; k < 7; k++) obj('cone', cx - 27 + k * 3, cz + 28);
    for (let k = 0; k < 5; k++) obj('cone', cx + k * 0.01, cz - 20 + k * 9);
  } else {
    const hosp = tipo === 'H';
    comPlaca(predio(cx - 9, cz - 4, 40, 34, 15, 'medio', { cor: hosp ? 0xf4f1f5 : 0xb8c4e0, neon: hosp ? 0xff3b5c : 0x3b7bff, fixa: hosp ? 'HOSPITAL' : 'POLÍCIA' }), 1);
    for (let k = 0; k < 4; k++) vagas.push({ x: cx + 22, z: cz - 18 + k * 9, ang: Math.PI / 2, patio: true, policia: !hosp });
    palmeira(cx + 28, cz + 26); palmeira(cx - 26, cz + 26);
  }
}
PLANTA.forEach((linha,j)=>[...linha].forEach((t,i)=>quadra(t,i,j+2)));
['PLME','MPML','LPEM','PEPL','MPMM','LMEP','PELM'].forEach((linha,j)=>[...linha].forEach((t,i)=>quadra(t,i-4,j+2)));

// Novas quadras depois das originais para manter os índices das lojas nos salvamentos.
for(const [j,linha] of [[0,'PMLMPDLMPA'],[1,'ELPMPMFLMA'],[9,'MPLMFDPLMA'],[10,'EMLPMLPMPA']])
  [...linha].forEach((t,i)=>quadra(t,i-4,j));
enfeites.push({tipo:'farol',x:319,z:-451});
solido(319,-451,8.4,8.4,33);
for(const s of [-1,1]){
  for(const x of [-859,-687]){
    predio(x,s*402,48,92,13,'medio',{cor:0x86a6b1});
    for(const z of [338,467])palmeira(x,s*z);
  }
}
// Fecho do mapa a oeste, norte e sul: fileira de prédios sólidos e molhes de pedra na praia.
for (let z = -480; z <= 480; z += 30) predio(-909, z, 34, 29, r.entre(12, 40), 'medio', { semColisor: true });
for (let x = -870; x <= 270; x += 30) for (const s of [-1, 1]) predio(x, s * 528, 29, 34, r.entre(12, 44), 'medio', { semColisor: true });
solido(-900, 0, 18, 1090); solido(-300, -519, 1240, 18); solido(-300, 519, 1240, 18);
for (const z of [-180,0,180]) {
  predio(-675,z,48,52,10,'medio',{base:0,cor:0x90bbcc});
  for(const dx of [-33,33]) palmeira(-675+dx,z);
}
solido(-704,-87,12,12,26);
for (let z=-300;z<=300;z+=30) palmeira(-877,z);
for (const s of [-1, 1]) { enfeites.push({ tipo: 'molhe', x: 330, z: s * 515 }); solido(330, s * 517, 90, 14, 4); }

// Calçadas: palmeiras, postes, lixeiras, vagas na rua.
const livreCruz = (l, v) => l.every((q) => Math.abs(q - v) > 16);
VIAS.forEach((x, i) => {
  const denso = i%2===0 && i>0;
  for (let z = Z[0] - 6; z <= Z.at(-1) + 6; z += 15) {
    if (!livreCruz(Z, z)) continue;
    for (const s of [-1, 1]) {
      if (denso && !(x===270 && s<0 && Math.abs(z-69.4)<5)) palmeira(x + s * 12, z + (s > 0 ? 4 : 0));
      if (Math.round((z - Z[0]) / 15) % 2) postes.push({ x: x + s * 11.2, z: z + 7, ang: s > 0 ? -Math.PI / 2 : Math.PI / 2 });
      const q = r();
      if (q < 0.16) obj('lixeira', x + s * 13.3, z + 3); else if (q < 0.24) obj('hidrante', x + s * 11.1, z - 3); else if (q < 0.32) obj('jornal', x + s * 13.5, z - 2, s > 0 ? -Math.PI / 2 : Math.PI / 2);
      if (r() < 0.3) vagas.push({ x: x + s * VAGA, z, ang: s > 0 ? Math.PI : 0 });
    }
  }
});
Z.forEach((z, j) => {
  for (let x = VIAS[0] - 6; x <= X[6] + 6; x += 15) {
    if (!livreCruz(VIAS, x)) continue;
    for (const s of [-1, 1]) {
      if (j === 1 || j === 3 || j === 5) palmeira(x, z + s * 12);
      if (Math.round((x - X[0]) / 15) % 2) postes.push({ x: x + 7, z: z + s * 11.2, ang: s > 0 ? Math.PI : 0 });
      const q = r();
      if (q < 0.14) obj('lixeira', x + 3, z + s * 13.3); else if (q < 0.2) obj('hidrante', x - 3, z + s * 11.1); else if (q < 0.27) obj('banco', x - 4, z + s * 13.2, s > 0 ? Math.PI : 0);
      if (r() < 0.3) vagas.push({ x, z: z + s * VAGA, ang: s > 0 ? Math.PI / 2 : -Math.PI / 2 });
    }
  }
});
// Um semáforo por entrada de cruzamento, do lado direito de quem chega.
for (let i = 0; i < VIAS.length; i++) for (let j = 0; j < Z.length; j++) for (const d of [-1, 1]) {
  if (Z[j - d] !== undefined) semaforos.push({ x: VIAS[i] - d * 11, z: Z[j] - d * 11.2, ang: d > 0 ? 0 : Math.PI, eixo: 'z' });
  if (VIAS[i - d] !== undefined) semaforos.push({ x: VIAS[i] - d * 11.2, z: Z[j] + d * 11, ang: d > 0 ? Math.PI / 2 : -Math.PI / 2, eixo: 'x' });
}
for (const s of semaforos) solido(s.x, s.z, 0.3, 0.3, 6, true);
for(const x of [-630,-450,-270,90,270])for(let z=-480;z<490;z+=45)solido(x-12.7,z,.31,.31,8.8,true);
// Obra na pista: cones para atropelar.
for (const [x, z] of [[X[1] + 45, Z[4] + 6.4], [X[4] + 45, Z[7] - 6.4], [X[3] - 6.4, Z[6] + 45]]) {
  enfeites.push({ tipo: 'obra', x, z });
  for (let k = -3; k <= 3; k++) obj('cone', x + (Math.abs(z) % 90 === 45 ? 0 : k * 2.4), z + (Math.abs(z) % 90 === 45 ? k * 2.4 : 0));
}
// Praia: palmeiras, guarda-sóis, cadeiras, postos salva-vidas e rampas.
for (let z = -494; z <= 494; z += 13) {
  if (r() < 0.6) palmeira(PRAIA + r.entre(2, 7), z + r.entre(-3, 3), r.entre(0.95, 1.35));
  if (Math.abs(z+451)>11 && Math.abs(z) % 104 > 26 && r() < 0.85) {
    const x = r.entre(312, 334), q = z + r.entre(-4, 4);
    obj('guardasol', x, q); obj('cadeira', x + 1.7, q + 0.6, Math.PI / 2); if (r() < 0.6) obj('cadeira', x + 1.7, q - 1.2, Math.PI / 2);
  }
}
for (const z of [-200, 20, 215]) { enfeites.push({ tipo: 'posto', x: 326, z }); solido(326, z, 4.6, 4.6, 6); }
rampa(304, -110, 0, 12, 6.5, 2.6); rampa(304, 120, Math.PI, 12, 6.5, 2.6); rampa(306, 262, Math.PI, 12, 6.5, 2.4);

// ---------- vida da calçada ----------
// Sorteio próprio: acrescentar coisas aqui não muda o resto da cidade.
export const pontos = [], quiosques = [];
const r2 = semente(77), vago = (x, z, R) => { const p = { x, z }; return !empurrar(p, R) && !objetos.some((o) => Math.hypot(o.x - x, o.z - z) < R + 0.7) && !postes.some((o) => Math.hypot(o.x - x, o.z - z) < R + 0.4) && !naRua(x, z); };
for (const p of predios) {
  if (p.semColisor || p.tipo === 'torre') continue;
  for (let f = 0; f < 4; f++) {
    const a = f * Math.PI / 2, sx = Math.round(Math.sin(a)), sz = Math.round(Math.cos(a)), L = f % 2 ? p.lz : p.lx, D = (f % 2 ? p.lx : p.lz) / 2, bx = p.x + sx * (D + 0.85), bz = p.z + sz * (D + 0.85), na = !naRua(p.x + sx * (D + 3), p.z + sz * (D + 3)) && naRua(p.x + sx * (D + 7), p.z + sz * (D + 7)); if (!na) continue;
    for (let k = -L / 2 + 2.4; k < L / 2 - 2; k += 2.9) { const x = bx + (f % 2 ? 0 : k), z = bz + (f % 2 ? k : 0), q = r2(); if (q > 0.36 || !vago(x, z, 0.5)) continue; obj(q < 0.13 ? 'mesa' : q < 0.27 ? 'vaso' : q < 0.32 ? 'maquina' : 'cavalete', x, z, a); }
  }
}
// Pontos de ônibus e placas de rua.
for (const [i, j, s] of [[6, 1, -1], [6, 4, -1], [6, 6, -1], [3, 2, 1], [2, 3, -1], [1, 5, 1], [4, 1, -1], [5, 3, 1], [0, 4, 1], [3, 6, -1]]) { const x = X[i] + s * 12.6, z = Z[j+2] + 38; if (!vago(x, z, 1.9)) continue; pontos.push({ x, z, ang: s > 0 ? -Math.PI / 2 : Math.PI / 2 }); solido(x + s * 0.75, z, 0.16, 3.8, 2.5, true); }
// Quiosques no calçadão.
for (const z of [-418,-354,-245, -150, -34, 74, 170, 296,367,449]) for (let d = 0; d < 12; d += 3) if (vago(297.6, z + d, 2.6)) { quiosques.push({ x: 297.6, z: z + d }); solido(297.6, z + d, 3.4, 3.4, 3); for (const k of [-1, 1]) if (vago(294.4, z + d + k * 3.6, 0.7)) obj('mesa', 294.4, z + d + k * 3.6); break; }

// ---------- Ilha das Garças ----------
// Sorteio próprio e depois de tudo: a cidade continua igual e as lojas novas entram no fim da lista.
const r3 = semente(606);
export const rochas = [];           // no mar: {x,z,r,y}
export const passeios = [];         // voltas de pedestre: listas de pontos fora da rua
const foraDaRua = (x, z, f = 9) => ruaIlhaPerto(x, z).d > f && !naPonte(x, z, 4) && !PIERES.some((q) => x > q.x0 - 3 && x < q.x1 + 3 && z > q.z0 - 3 && z < q.z1 + 3);
for (const s of [-1, 1]) solido((338 + 634) / 2, PONTE.z + s * 9.7, 296, 0.4, 1.2);
for (const s of [-0.95, 0.95]) solido(297, -12 + s, 0.5, 0.5, 1.2, true);
for (const [x, z, l] of [[782, 160, 1], [782, 186, 1], [782, 256, 1], [782, 284, 1], [828, 296, 0], [852, 296, 0], [876, 296, 0], [716, 296, 0]]) comercio(x, z, !!l);
for (const [x, z, f] of [[705, 158, 3], [705, 180, 3], [705, 248, 3], [705, 270, 3], [672, 150, 1], [672, 176, 1], [672, 202, 1], [672, 252, 1], [672, 278, 1], [929, 152, 3], [929, 178, 3], [929, 204, 3], [929, 230, 3], [929, 256, 3], [929, 282, 3], [735, 151, 2], [757, 151, 2], [828, 151, 2], [892, 151, 2], [738, 332, 2], [764, 332, 2], [832, 332, 2], [858, 332, 2], [884, 332, 2]])
  predio(x, z, f % 2 ? 12 : 15, f % 2 ? 15 : 12, r3.entre(7.2, 11), 'deco', { face: f, ilha: true });
comPlaca(predio(864, 216, 30, 40, 46, 'torre', { fixa: 'GRANDE HOTEL', ilha: true }), 3);
enfeites.push({ tipo: 'fonte', x: 742, z: 214 }); solido(742, 214, 9, 9, 1.4);
for (let k = 0; k < 6; k++) { const a = (k / 6) * 6.283; obj('banco', 742 + Math.cos(a) * 9.4, 214 + Math.sin(a) * 9.4, -a - Math.PI / 2); palmeira(742 + Math.cos(a + 0.5) * 15, 214 + Math.sin(a + 0.5) * 15, 1); }
for (let k = 0; k < 92; k++) {                                          // coqueiros em volta da praia
  const a = (k / 92) * 6.283, R = 1 + 0.05 * Math.sin(3 * a + 1) + 0.035 * Math.sin(5 * a + 2.2) - r3.entre(18, 34) / ILHA.rx, x = ILHA.x + Math.sin(a) * R * ILHA.rx, z = ILHA.z + Math.cos(a) * R * ILHA.rz;
  if (foraDaRua(x, z, 11) && !empurrar({ x, z }, 2, 0, true)) palmeira(x, z, r3.entre(0.85, 1.3));
}
for (let k = 0; k < 46; k++) { const a = r3() * 6.283, R = r3.entre(16, 66), x = ILHA.morro.x + Math.sin(a) * R, z = ILHA.morro.z + Math.cos(a) * R; if (Math.abs(x - ILHA.morro.x) > 6) { palmeiras.push({ x, z, e: r3.entre(0.8, 1.15), g: r3() * 6.28 }); solido(x, z, 0.6, 0.6, 30, true); } }
for (let k = 0; k < 40; k++) { const a = r3.entre(-1.1, 1.1), R = 1 + 0.05 * Math.sin(3 * a + 1) + 0.035 * Math.sin(5 * a + 2.2) - r3.entre(7, 13) / ILHA.rx, x = ILHA.x + Math.sin(a) * R * ILHA.rx, z = ILHA.z + Math.cos(a) * R * ILHA.rz; if (foraDaRua(x, z, 10)) { obj('guardasol', x, z); obj('cadeira', x + 1.6, z + 0.5, a); } }
for (const [i, j] of RUAS_ILHA.slice(1)) { const a = NOS[i], b = NOS[j], n = Math.round(Math.hypot(b.x - a.x, b.z - a.z) / 27), v = a.x === b.x; for (let k = 0; k < n; k++) { const t = (k + 0.5) / n, s = k % 2 ? 1 : -1; postes.push({ x: a.x + (b.x - a.x) * t + (v ? s * 7.4 : 0), z: a.z + (b.z - a.z) * t + (v ? 0 : s * 7.4), ang: v ? (s > 0 ? -Math.PI / 2 : Math.PI / 2) : s > 0 ? Math.PI : 0 }); } }
for (let x = 350; x < 630; x += 28) postes.push({ x, z: PONTE.z + ((x - 350) % 56 ? 8.9 : -8.9), ang: (x - 350) % 56 ? Math.PI : 0 });
solido(ILHA.morro.x, ILHA.morro.z, 3, 3, 60);
for (const [x, z, R] of [[560, 40, 6], [578, 24, 4], [590, 58, 5], [1032, 96, 7], [1046, 128, 5], [1058, 300, 6], [1040, 330, 4], [990, 452, 5], [700, -52, 5], [690, -70, 3.4], [900, -58, 6], [470, -230, 7], [482, -212, 4], [520, 440, 6], [640, -330, 6], [655, -318, 4], [960, -250, 7]]) { rochas.push({ x, z, r: R }); solido(x, z, R * 1.5, R * 1.5, 3); }
const anel = (x0, x1, z0, z1) => passeios.push([[x0, z0], [x1, z0], [x1, z1], [x0, z1]].map(([x, z]) => ({ x, z })));
anel(697.6, 792.4, 142.6, 307.4); anel(807.6, 902.4, 142.6, 307.4); anel(682.4, 917.6, 127.4, 322.6);
export const PEIXES = [];           // cardumes e corais: enfeite do fundo
for (let k = 0; k < 170; k++) { const x = r3.entre(372, 1090), z = r3.entre(-470, 470), h = terreno(x, z); if (h < -2.2 && fundura(x, z) > 1.5) PEIXES.push({ x, z, y: h, g: r3() * 6.28, e: r3.entre(0.6, 1.5), t: Math.floor(r3() * 4) }); }

// ---------- caminhos por água ----------
/** Pontos de passagem na baía e em volta da ilha; as ligações só valem com água funda e sem obstáculo no meio. */
const AGUAS = [[430, -300], [470, -190], [430, -100], [455, 60], [480, 200], [455, 262], [470, 370], [440, 440], [520, 110], [560, 110], [620, -40], [600, -150], [700, -200], [800, -115], [900, -250], [975, -65], [1060, 60], [1085, 220], [1055, 380], [945, 478], [790, 503], [650, 456], [575, 356], [530, 420]].map(([x, z]) => ({ x, z })).filter((p) => fundura(p.x, p.z) > 1.3);
export const aguaLivre = (ax, az, bx, bz) => { const d = Math.hypot(bx - ax, bz - az), n = Math.ceil(d / 5); for (let i = 1; i < n; i++) if (fundura(ax + ((bx - ax) * i) / n, az + ((bz - az) * i) / n) < 1.1) return false; return raio(ax, 0.6, az, bx, 0.6, bz, 1.6) > 0.99; };
let ligas = null;
/** Rota de barco: reta quando dá; senão contorna a ilha pelos pontos de passagem. */
export function rotaMar(x0, z0, x1, z1) {
  if (aguaLivre(x0, z0, x1, z1)) return [{ x: x1, z: z1 }];
  const D = (p, q) => Math.hypot(p.x - q.x, p.z - q.z), A = AGUAS;
  if (!ligas) ligas = A.map((p, i) => A.map((q, j) => (i !== j && D(p, q) < 330 && aguaLivre(p.x, p.z, q.x, q.z) ? D(p, q) : 0)));
  const ini = { x: x0, z: z0 }, fim = { x: x1, z: z1 }, custo = A.map((p) => (D(p, ini) < 330 && aguaLivre(x0, z0, p.x, p.z) ? D(p, ini) : 1e9)), de = A.map(() => -1), feito = A.map(() => false);
  if (custo.every((c) => c > 1e8)) { let k = 0; A.forEach((p, i) => { if (D(p, ini) < D(A[k], ini)) k = i; }); custo[k] = D(A[k], ini); }
  for (;;) { let k = -1; A.forEach((_, i) => { if (!feito[i] && custo[i] < 1e8 && (k < 0 || custo[i] < custo[k])) k = i; }); if (k < 0) break; feito[k] = true; ligas[k].forEach((l, j) => { if (l && custo[k] + l < custo[j]) { custo[j] = custo[k] + l; de[j] = k; } }); }
  let m = -1, mc = 1e9; A.forEach((p, i) => { if (custo[i] > 1e8) return; const c = custo[i] + D(p, fim) * (D(p, fim) < 330 && aguaLivre(p.x, p.z, x1, z1) ? 1 : 3); if (c < mc) { mc = c; m = i; } });
  const r = [fim]; while (m >= 0) { r.unshift({ x: A[m].x, z: A[m].z }); m = de[m]; } return r;
}
