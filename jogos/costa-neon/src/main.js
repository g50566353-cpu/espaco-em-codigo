// Ponto de entrada: monta o mundo, roda a simulação separada do desenho e cuida de menu e pausa.
import { APARELHO, recarrega } from 'jogo/aparelho.js';
import * as THREE from 'three';
import { cliente, encerrarServico } from 'jogo/empregos.js';
import { Moradia } from 'jogo/imoveis.js';
import { VidaUrbana } from 'jogo/vida_urbana.js';
import { celular } from 'jogo/celular.js';
import { reflexos, contatos, viasDetalhadas } from 'jogo/realce.js';
import { construirComercio } from 'jogo/comercio.js';
import { criarCidade, vento } from 'jogo/cidade.js';
import { criarCeu, criarMar } from 'jogo/ceu_mar.js';
import { Pos } from 'jogo/pos.js';
import { Clima } from 'jogo/clima.js';
import { Fitas } from 'jogo/fitas.js';
import { MODELOS } from 'jogo/carros_modelo.js';
import { CLIMA, FASE, materialGeral } from 'jogo/materiais.js';
import { Relogio } from 'jogo/relogio.js';
import { Mar } from 'jogo/nautica.js';
import { Frota, NEUTRO } from 'jogo/veiculos.js';
import { Pessoas } from 'jogo/pessoas.js';
import { visual, visualPolicial } from 'jogo/corpo.js';
import { Efeitos } from 'jogo/efeitos.js';
import { Transito, sinal } from 'jogo/transito.js';
import { Policia, emServico } from 'jogo/policia.js';
import { Jogador } from 'jogo/jogador.js';
import { Camera } from 'jogo/camera.js';
import { Missoes } from 'jogo/missoes.js';
import { Hud, real } from 'jogo/hud.js';
import { Navegacao } from 'jogo/navegacao.js';
import { Som } from 'jogo/audio.js';
import { Entrada, PARADO, UNICAS, giro as viragem, ligaRolagem } from 'jogo/entrada.js';
import { Combate } from 'jogo/combate.js';
import { Pedestres } from 'jogo/pedestres.js';
import { Guardas } from 'jogo/guardas.js';
import { LIM, empurrar, alturaMar, ve, alturaChao, X, VAGA, NIVEL_MAR, naAreia, fundura } from 'jogo/mapa.js';
import { dist, limitar, acaso } from 'jogo/base.js';

const $ = (s) => document.querySelector(s), tela = $('#c'), CHAVE = 'costa-neon';
const TOQUE = APARELHO !== 'computador', PISO = { computador: 0, tablet: 1, celular: 2 }[APARELHO];   // PISO: a melhor imagem que o aparelho pode alcançar
const guardado = (() => { try { return JSON.parse(localStorage.getItem(CHAVE)) || {}; } catch { return {}; } })();

function erroFatal(t) { $('#carrega').hidden = true; $('#erro').hidden = false; $('#erro p').textContent = t; }
let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas: tela, antialias: false, powerPreference: 'high-performance' }); } catch (e) { erroFatal('Este navegador não abriu o WebGL, que o jogo usa para desenhar em 3D. Ative a aceleração de hardware ou tente outro navegador.'); throw e; }
renderer.shadowMap.enabled = true; renderer.shadowMap.type = TOQUE ? THREE.PCFShadowMap : THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = !TOQUE; renderer.info.autoReset = false;

const cena = new THREE.Scene(); cena.fog = new THREE.FogExp2(0xffffff, 0.0019); cena.fog.color = FASE;
const cam3 = new THREE.PerspectiveCamera(62, 1, 0.25, 1500);
const ceu = criarCeu(renderer, cena), mar = criarMar(cena), cidade = criarCidade(cena), geral = materialGeral();
construirComercio(cena,geral);
const sonda=reflexos(renderer),sombraLocal=contatos(cena),vias=viasDetalhadas(cena);
const sol = new THREE.DirectionalLight(0xffc38c, 3.28); sol.castShadow = true;
sol.shadow.mapSize.set(2048, 2048); sol.shadow.bias = -0.0005; sol.shadow.normalBias = 0.05;
Object.assign(sol.shadow.camera, { left: -75, right: 75, top: 75, bottom: -75, near: 1, far: 420 });
const hemi = new THREE.HemisphereLight(0xb2ccff, 0xe1b199, 1.06); cena.add(sol, sol.target, hemi);
const relogio = new Relogio(sol, hemi);
// Farol de verdade do veículo do jogador: ilumina a rua à noite.
const farol = new THREE.SpotLight(0xfff0d2, 0, 62, 0.5, 0.75, 1.25); cena.add(farol, farol.target);
const giro = [new THREE.PointLight(0x2f6bff, 0, 26, 1.6), new THREE.PointLight(0xff2a3c, 0, 26, 1.6)]; cena.add(...giro);
const ambiente=new THREE.PointLight(0xffdaac,0,11,1.6);cena.add(ambiente);
const pos = new Pos(renderer); pos.sol = relogio.solCeu;

// ---------- mundo ----------
const m = { tempo: 0, foco: { x: 0, z: 0 }, som: new Som() };
m.camera = new Camera(cam3);
m.efeitos = new Efeitos(cena, geral); m.pessoas = new Pessoas(cena, geral); m.pessoas.m = m;
m.frota = new Frota(cena, sonda.material, {
  batida(c, f, x, z, o) {
    const eu = m.jogador?.carro, J = c === eu || o === eu; if (dist(x - m.foco.x, z - m.foco.z) < 90) { m.efeitos.faiscas(x, c.y + 0.5, z, Math.min(16, 3 + (f | 0)), c.vx, c.vz); m.som.batida(f, x, z); }
    if (!J || !eu) return;
    m.camera.treme = Math.max(m.camera.treme, Math.min(1, f / 22)); if (c === eu && f > 5) m.missoes.bateu = true;
    if (c === eu && f > 16) m.jogador.machuca((f - 15) * 1.1, 'batida');
    const outro = c === eu ? o : c;
    let culpa = false; if (outro) { const dx = outro.x - eu.x, dz = outro.z - eu.z, d = dist(dx, dz), meu = (eu.px * dx + eu.pz * dz) / d, dele = -(outro.px * dx + outro.pz * dz) / d; culpa = meu > 4 && meu > dele; }
    if (outro?.tipo === 'policia' && outro.motorista === 'npc' && f > 3 && c === eu && culpa && m.tempo > (m.tVtr || 0)) { m.tVtr = m.tempo + 3; m.policia.crime(m.policia.estrelas ? 0.5 : 1, 'Batida em viatura'); }
    else if (outro?.motorista === 'npc' && f > 7 && c === eu && culpa) { m.policia.crime(m.policia.testemunha(x, z) ? 0.6 : 0.2, 'Batida no trânsito'); if (outro.papel === 'transito' && outro.tipo !== 'policia' && !outro.irado) { outro.irado = Math.random() < 0.3 ? 1.4 : -1; } }
  },
  pouso(c, t, q) { if (c === m.jogador.carro) { m.missoes.pouso(c, t); if (t > 0.3) { m.camera.treme = Math.min(0.8, q / 18); m.som.batida(q * 0.5, c.x, c.z); } } if (t > 0.3) for (let k = 0; k < 8; k++) m.efeitos.solta('poeira', c.x + acaso(-1.4, 1.4), c.y + 0.2, c.z + acaso(-1.4, 1.4), acaso(-2, 2), 0.6, acaso(-2, 2)); },
});
m.combate = new Combate(cena, m, geral); m.pedestres = new Pedestres(m); m.guardas = new Guardas(m); m.policia = new Policia(m); m.transito = new Transito(m); if (TOQUE) { m.transito.alvo = 20; m.transito.estacionados = 11; }
m.jogador = new Jogador(m, 281.33, 60.5, Math.PI);
m.entrada = new Entrada(tela, { celular: () => alternaCelular(), pausa: () => (estado === 'celular' ? alternaCelular() : estado === 'jogo' ? pausar() : estado === 'mapa' ? alternaMapa() : estado === 'pausa' && continuar()), mapa: alternaMapa, perdeuFoco: () => estado === 'jogo' && pausar(), soltouMouse: () => estado === 'jogo' && pausar(), semMouse: () => estado === 'jogo' && m.hud.dica('Clique na tela para girar a câmera') });
m.missoes = new Missoes(cena, m); m.hud = new Hud(m);
m.jogador.guarda(guardado.armas); m.jogador.dinheiro = Math.max(0, Number(guardado.dinheiro) || 0); Object.assign(m.missoes.feitas, guardado.feitas); if (guardado.radio >= 0) m.som.estacao = guardado.radio | 0;
m.ganha = (v) => { m.jogador.dinheiro += v; m.som.dinheiro(); };
m.missoes.restauraRecordes(guardado.recordes);
m.salva = () => { try { localStorage.setItem(CHAVE, JSON.stringify({ dinheiro: m.jogador.dinheiro, feitas: m.missoes.feitas, recordes: m.missoes.recordes, radio: m.som.estacao, armas: m.jogador.armas, cidade:m.vidaUrbana?.dados(),moradia:m.moradia?.dados(), fitas: m.fitas?.dados(), onde: ondeEstou() })); } catch { /* modo privado */ } };
m.onde = guardado.onde || null;
/** Lugar para retomar depois. Em missão, fuga, voo, mergulho ou queda vale o último lugar seguro. */
function ondeEstou() {
  if (m.semLugar) return null;   // progresso apagado: só volta a guardar quando a pessoa retoma o jogo
  const J = m.jogador, c = J.carro; if (!m.jogando || !m.vidaUrbana || !m.moradia) return m.onde;
  if (!['pe', 'carro'].includes(J.estado) || m.policia.estrelas || m.missoes.ativa || m.vidaUrbana.saque || J.nadando || (c ? c.noAr || c.destruido || c.vida <= 0 || (c.agua && !c.e.nautico) : !J.p.chao)) return m.onde;
  const n = (v) => +v.toFixed(2), f = c || J.p;
  return (m.onde = { x: n(f.x), z: n(f.z), a: n(f.a), t: n(relogio.t), vida: Math.round(J.vida), colete: Math.round(J.colete), carro: c ? { tipo: c.tipo, cor: c.cor, vida: Math.round(c.vida), fixo: c.fixo ? m.frota.lista.filter((v) => v.fixo).indexOf(c) : -1 } : null });
}
/** Volta ao lugar salvo, no mesmo veículo. Devolve false quando o que foi salvo não serve mais. */
function retoma() {
  const o = m.onde, J = m.jogador, num = (v) => Number.isFinite(v); if (!o || ![o.x, o.z, o.a].every(num) || o.x < LIM.x0 || o.x > LIM.x1 || o.z < LIM.z0 || o.z > LIM.z1) return false;
  if (num(o.t) && o.t >= 0) { relogio.t = o.t % 1440; relogio.aplica(true); } J.vida = limitar(+o.vida || 100, 25, 100); J.colete = limitar(+o.colete || 0, 0, 100);
  const k = o.carro && MODELOS[o.carro.tipo] ? o.carro : null;
  for (const v of [...m.frota.lista]) if (!v.fixo && dist(v.x - o.x, v.z - o.z) < 9) m.frota.remover(v);
  for (const q of [...m.pessoas.lista]) if (q !== J.p && dist(q.x - o.x, q.z - o.z) < 4) m.pessoas.remover(q);
  if (k) {
    const fixo = m.frota.lista.filter((v) => v.fixo)[k.fixo], c = fixo?.tipo === k.tipo ? fixo : m.frota.criar(k.tipo, o.x, o.z, o.a, 'largado', num(k.cor) ? k.cor : undefined);
    Object.assign(c, { x: o.x, z: o.z, a: o.a, vx: 0, vz: 0, vy: 0, w: 0, y: c.e.nautico ? NIVEL_MAR : alturaChao(o.x, o.z), vida: limitar(+k.vida || c.e.vida, c.e.vida * 0.3, c.e.vida), papel: 'jogador', motorista: 'jogador', blindagem: c.blindagem ?? 0.7 });
    Object.assign(J.p, { x: o.x, z: o.z, a: o.a, y: c.y }); J.carro = c; J.estado = 'carro'; J.t = 0; m.hud.carro(c);
  } else { const q = { x: o.x, z: o.z }; empurrar(q, 0.4, alturaChao(o.x, o.z), true); Object.assign(J.p, { ...q, a: o.a, y: alturaMar(q.x, q.z), vx: 0, vz: 0, vy: 0, vel: 0, chao: true }); }
  m.camera.corta(o.a); return true;
}
m.armado = () => m.jogador.estado === 'pe' && m.jogador.arma !== 'punhos';
/** Barulho ou briga: avisa quem está perto, a pé ou dirigindo. */
m.alerta = (x, z, R, tipo, quem) => { m.pedestres.alerta(x, z, R, tipo, quem); if (tipo !== 'briga') for (const c of m.frota.lista) if (c.papel === 'transito' && dist(c.x - x, c.z - z) < R * 0.6) m.transito.panico(c, x, z); };
/** O ponto está à vista? Serve para nada nascer nem sumir na frente do jogador. */
m.visivel = (x, z, R) => {
  const p = cam3.position, dx = x - p.x, dz = z - p.z, d = dist(dx, dz); if (d > R) return false; if (d < 14) return true;
  if ((dx * Math.sin(m.camera.a) + dz * Math.cos(m.camera.a)) / d < Math.cos(Math.atan(Math.tan((cam3.fov * Math.PI) / 360) * cam3.aspect) + 0.16)) return false;
  return ve(p.x, p.z, x, z);
};
m.frota.criar('esportivo', X[6] + VAGA, -4, Math.PI, 'parado', 0xff2a5f);
// Saída junto à porta do Brisa, com a Volta da Orla à frente.
m.frota.criar('conversivel', X[6] + 8.3, 60.3, Math.PI - 0.24, 'parado', 0x35d0c0);
m.relogio = relogio; m.mar = new Mar(m, cena);
m.vidaUrbana=new VidaUrbana(m,cena,guardado.cidade);
m.moradia=new Moradia(m,cena,geral,guardado.moradia);
m.clima = new Clima(m, cena, TOQUE); m.fitas = new Fitas(m, cena, geral, guardado.fitas);
m.nav = new Navegacao(m);
for (const [tipo,x,z,a,cor] of [
  ['compacto',-34,-396.3,Math.PI/2],['utilitario',-234,396.3,-Math.PI/2],
  ['gt',214,-396.3,Math.PI/2],['trilha',-188.7,363,0],['pista',284,-437,0],
  ['moto',284,67,Math.PI,0xff5532], ['moto',-373,72,0,0x00dfbc],
  ['moto',-645,130,Math.PI,0xff5532],['moto',82,-68,0,0x00dfbc],
  ['aviao',-800,221,Math.PI,0xff5c1c],['aviao',-752,-221,0,0x00aacd],
  ['lancha',398,-17,Math.PI/2,0x1f8fc4],['jetski',380.7,-20,0,0xffc21f],['jetski',380.7,-26,0,0xff3f7a],['traineira',402,-7.2,-Math.PI/2,0x2f7f9a],
  ['lancha',534.2,236,0,0xff4f6e],['jetski',542.3,218,Math.PI,0x19d3e6],['conversivel',716,322.5,Math.PI/2,0xffe08a],['trilha',771,262,Math.PI/2,0xeb5b16]
]) {
  const c=m.frota.criar(tipo,x,z,a,'parado',cor);
  c.fixo={x,z,a};
}
m.camera.corta(Math.PI);

// ---------- simulação, sem desenho ----------
function passo(dt, i) {
  m.tempo += dt; if (m.jogando) relogio.passo(dt); m.entrada.nadando = m.jogador.nadando; const J = m.jogador, f = J.carro || J.p; m.foco.x = f.x; m.foco.z = f.z;
  if (i.radio && J.carro) { m.som.trocaRadio(); m.hud.dica(m.som.nomeRadio()); m.salva(); }
  if(m.jogando){
    m.clima.passo(dt);m.fitas.passo(dt);if((m.tSalva=(m.tSalva||0)+dt)>30){m.tSalva=0;m.salva();}
    m.vidaUrbana.passo(dt,i);
    if(estado==='celular')return;
  }
  J.passo(i, dt); m.combate.jogador(i, dt); m.transito.passo(dt); m.mar.passo(dt); m.policia.passo(dt); m.guardas.passo(dt); m.pedestres.passo(dt); m.combate.passo(dt); m.missoes.passo(dt, i); m.frota.passo(dt); m.entrada.ape = !J.carro;
  if ((m.tPov = (m.tPov || 0) - dt) < 0) { m.tPov = 0.3; m.pedestres.povoar(m.foco, m.visivel, TOQUE ? 24 : undefined); m.pessoas.limpaCaidos(0.3, m.visivel); }
  for (const c of [...m.frota.lista]) {
    const v = Math.hypot(c.vx, c.vz), perto = dist(c.x - m.foco.x, c.z - m.foco.z) < 110;
    if(c.y>alturaChao(c.x,c.z)+3.5 && c.vida>0)continue;
    if (v > 1.4) m.efeitos.atropelaObjetos(c, (c, o, v) => { if (perto) { m.som.objeto(o.x0, o.z0); m.efeitos.faiscas(o.x0, 0.5, o.z0, 3); } if (c === J.carro) m.policia.crime(m.policia.testemunha(c.x, c.z) ? 0.4 : 0.2, 'Destruição na via pública'); });
    if (c.irado > 0 && (c.irado -= dt) <= 0 && c.papel === 'transito' && J.carro && Math.hypot(J.carro.vx, J.carro.vz) < 6 && dist(c.x - J.x, c.z - J.z) < 14) m.transito.desce(c, J.p);
    if (v > 3.4 && perto) for (const p of [...m.pessoas.lista]) {
      if (p.papel === 'jogador' || p.nocaute || (p.papel === 'guarda' && c !== J.carro)) continue; const dx = p.x - c.x, dz = p.z - c.z; if (dx * dx + dz * dz > (c.e.L / 2 + 1.5) ** 2) continue; const s = Math.sin(c.a), q = Math.cos(c.a);
      if (Math.abs(dx * s + dz * q) < c.e.L / 2 + 0.3 && Math.abs(-dx * q + dz * s) < c.e.W / 2 + 0.25 && m.pessoas.derrubar(p, c.vx, c.vz, v)) { m.som.batida(v * 0.35, p.x, p.z); m.combate.fere(p, v * 3.6, { x: c.x, z: c.z, quem: c === J.carro ? J.p : null, tipo: 'carro', forca: v * 0.3 }); if (c === J.carro && p.papel === 'pedestre') m.policia.crime(1, 'Atropelamento'); }
    }
    if (perto) efeitosCarro(c, v, dt);
    if (c.vida <= 0 && !c.destruido) { c.fogo += dt; if (c.fogo > (c === J.carro ? 4 : 5)) { c.destruido = true; c.vy = 6; c.noAr = true; m.efeitos.explode(c.x, c.y, c.z); m.som.explosao(c.x, c.z); m.camera.treme = Math.max(m.camera.treme, limitar(1.2 - dist(c.x - J.x, c.z - J.z) / 40, 0, 1)); const d = dist(c.x - J.x, c.z - J.z); if (d < 7 && c !== J.carro) J.machuca(60 * (1 - d / 8), 'explosão'); explodiu(c); c.motorista = c === J.carro ? c.motorista : null; if (c !== J.carro) c.papel = 'largado'; } }
  }
  m.efeitos.passoObjetos(dt, m.foco); m.efeitos.passo(dt);
}
/** A explosão derruba quem está perto, fere outros carros e assusta a rua. */
function explodiu(c) {
  for (const p of [...m.pessoas.lista]) { if (p.papel === 'jogador' || p.nocaute) continue; const dx = p.x - c.x, dz = p.z - c.z, d = dist(dx, dz); if (d > 7.5) continue; m.pessoas.derrubar(p, (dx / d) * 9, (dz / d) * 9, 12); m.combate.fere(p, 110 * (1 - d / 9), { x: c.x, z: c.z, quem: c.autor || null, tipo: 'explosao', forca: 5 }); }
  for (const o of m.frota.lista) { const d = dist(o.x - c.x, o.z - c.z); if (o !== c && d < 7) o.vida = Math.max(0, o.vida - 45 * (1 - d / 8)); }
  m.alerta(c.x, c.z, 75, 'explosao', null); if (c.autor === m.jogador.p) { if (m.policia.testemunha(c.x, c.z)) m.policia.minimo(2, 'Explosão'); else m.pedestres.testemunham(c.x, c.z, 1, null); }
}
function efeitosCarro(c, v, dt) {
  const E = m.efeitos, s = Math.sin(c.a), q = Math.cos(c.a), tras = c.e.L / 2, chance = (n) => Math.random() < n * dt;
  if (c.e.nautico) {
    const v2 = Math.abs(c.vf), M = NIVEL_MAR + 0.1; if (c.respingo > 0.15) { for (let k = 0; k < 16; k++) E.solta('agua', c.x + s * c.e.L * 0.3 + acaso(-1, 1), M, c.z + q * c.e.L * 0.3 + acaso(-1, 1), acaso(-3, 3), acaso(2, 6), acaso(-3, 3)); m.som.respingo?.(c.x, c.z); c.respingo = 0; }
    if (!c.noAr && v2 > 5) { for (const l of [1, -1]) if (chance(v2 * 1.1)) E.solta('agua', c.x + s * c.e.L * 0.18 - q * l * c.e.W * 0.5, M, c.z + q * c.e.L * 0.18 + s * l * c.e.W * 0.5, c.vx * 0.35 - q * l * acaso(1.5, 3.5), acaso(1.2, 2.8), c.vz * 0.35 + s * l * acaso(1.5, 3.5)); if (c.e.monta && c.ctl.acel > 0.2 && chance(46)) E.solta('agua', c.x - s * 1.7, M + 0.1, c.z - q * 1.7, -s * 2 + acaso(-0.7, 0.7), acaso(4, 7.5), -q * 2 + acaso(-0.7, 0.7)); }
    if (c.usandoNitro) for (const l of [0.3, -0.3]) E.solta('nitro', c.x - s * (tras + 0.2) - q * l, c.y + 0.4, c.z - q * (tras + 0.2) + s * l, c.vx * 0.86, 0, c.vz * 0.86);
    if (c.vida < c.e.vida * 0.35 && !c.destruido && chance(12)) E.solta(c.vida <= 0 ? 'fogo' : 'fumo', c.x - s * 1.4, c.y + 1, c.z - q * 1.4, c.vx * 0.4, 1, c.vz * 0.4); if (c.destruido && chance(9)) E.solta('escuro', c.x, M + 0.4, c.z, 0, 1, 0); return;
  }
  const areia = naAreia(c.x, c.z), desliza = !c.noAr && !c.agua && ((c.drift && Math.abs(c.vl) > 3) || (c.ctl.freioMao && v > 6)); E.rastro(c, desliza && !areia);
  if (desliza) for (const l of [1, -1]) if (chance(42)) E.solta(areia ? 'poeira' : 'fumo', c.x - s * c.e.eixo - q * l * 0.8, c.y + 0.2, c.z - q * c.e.eixo + s * l * 0.8, c.vx * 0.2 + acaso(-0.6, 0.6), 0.5, c.vz * 0.2 + acaso(-0.6, 0.6));
  if (areia && v > 7 && !c.noAr && chance(18)) E.solta(c.agua ? 'agua' : 'poeira', c.x - s * 1.4, c.y + 0.2, c.z - q * 1.4, acaso(-1, 1), c.agua ? 4 : 0.7, acaso(-1, 1));
  if (c.usandoNitro) for (const l of [0.5, -0.5]) for (let k = 0; k < 2; k++) E.solta('nitro', c.x - s * (tras + 0.1 + k * 0.2) - q * l, c.y + 0.32, c.z - q * (tras + 0.1 + k * 0.2) + s * l, c.vx * 0.86, 0, c.vz * 0.86);
  if (c.vida < c.e.vida * 0.35 && !c.destruido && chance(12)) E.solta(c.vida <= 0 ? 'fogo' : c.vida < c.e.vida * 0.18 ? 'escuro' : 'fumo', c.x + s * 1.5 + acaso(-0.3, 0.3), c.y + 0.9, c.z + q * 1.5 + acaso(-0.3, 0.3), c.vx * 0.4, 1, c.vz * 0.4);
  if (c.destruido && chance(9)) E.solta(Math.random() < 0.5 ? 'fogo' : 'escuro', c.x + acaso(-1, 1), c.y + 0.8, c.z + acaso(-1, 1), 0, 1, 0);
}

// ---------- desenho ----------
function desenha() {
  const casa=m.moradia.dentro();
  ambiente.intensity=casa?24:relogio.noite*(m.jogador.carro?0:7);
  // À noite, um clarão fraco do lado da câmera mantém a silhueta de quem joga legível fora dos postes.
  if(!casa)ambiente.position.set(m.jogador.x+(cam3.position.x-m.jogador.x)*0.45,m.jogador.p.y+3.1,m.jogador.z+(cam3.position.z-m.jogador.z)*0.45);
  if(casa)ambiente.position.set(casa.x,3.93,casa.z);
  const t = m.tempo, L = m.efeitos.luz; if (Math.abs(relogio.t - (relogio.feito ?? -9)) > 0.5) { relogio.feito = relogio.t; relogio.aplica(); cidade.luzes(relogio.claro, relogio.noite, m.clima.molhado); cena.fog.density = 0.0019 + CLIMA.nub * 0.0005 + m.clima.chuva * 0.0014; } giraSombra(); ceu(t); mar(t, cam3.position); m.mar.desenha(m.frota.tempo || 0, cam3.position); cidade.ilha(cam3.position, t); vento(t); cidade.sinais(sinal(t, 'z'), sinal(t, 'x'));
  let vtr = null, vd = 70;
  for (const c of m.frota.lista) {
    const d = dist(c.x - m.foco.x, c.z - m.foco.z); if (d > 170 || c.destruido) continue; const s = Math.sin(c.a), q = Math.cos(c.a), h = c.e.L / 2, w = c.e.W * 0.32, y = c.y + c.e.H * 0.44;
    const vx = cam3.position.x - c.x, vz = cam3.position.z - c.z, vf = (vx * s + vz * q) / dist(vx, vz), ff = Math.max(0, vf) ** 1.4, ft = Math.max(0, -vf) ** 1.2;
    if (!c.e.nautico && c.tipo !== 'aviao') for (const l of [1, -1]) { if (c.motorista && ff > 0.02) L.poe(c.x + s * (h + 0.08) - q * l * w, y, c.z + q * (h + 0.08) + s * l * w, 1.25, 1.5, 1.25, 0.85, 0.5 * ff); if ((c.motorista || c.luzFreio) && ft > 0.02) L.poe(c.x - s * (h + 0.1) - q * l * w, y + 0.05, c.z - q * (h + 0.1) + s * l * w, c.luzFreio ? 1.5 : 0.8, 2.2, 0.12, 0.14, (c.luzFreio ? 0.9 : 0.45) * ft); }
    if (c.motorista && c.y<3 && d < 95 && !c.e.nautico && relogio.claro < 0.6) m.efeitos.leque(c);
    if (emServico(c) || (c === m.jogador.carro && c.tipo === 'policia' && m.policia.estrelas)) {
      const f = (t * 5 + c.e.L + (c.lado || 0)) % 1; for (const l of [1, -1]) { const on = l > 0 ? f < 0.5 : f >= 0.5; L.poe(c.x - s * 0.35 - q * l * 0.38, c.y + 1.52, c.z - q * 0.35 + s * l * 0.38, on ? 3.4 : 0.7, l > 0 ? 3.2 : 0.2, 0.25, l > 0 ? 0.3 : 3.4, on ? 1 : 0.5); }
      if (d < vd) { vd = d; vtr = c; }
    }
  }
  giro.forEach((g, k) => { g.intensity = 0; if (vtr) { const on = (t * 5) % 1 < 0.5 === (k === 0); g.position.set(vtr.x, vtr.y + 2.3, vtr.z); g.intensity = on ? 90 : 0; } });
  // Sombra acompanha o jogador em passos de um texel, para não tremer.
  const px = 150 / 2048, F = m.foco, ca = m.camera.a, bx = F.x + Math.sin(ca) * 34, bz = F.z + Math.cos(ca) * 34; AL.set(bx, 0, bz).applyQuaternion(QI); AL.x = Math.round(AL.x / px) * px; AL.y = Math.round(AL.y / px) * px; AL.applyQuaternion(QS);
  sol.target.position.copy(AL); sol.position.copy(AL).addScaledVector(relogio.dir, 210);
  m.frota.desenha(cam3.position.x, cam3.position.z); m.pessoas.desenha({ x: cam3.position.x, z: cam3.position.z, a: m.camera.a }, ocupantes()); m.combate.desenha(t); m.efeitos.desenha(m.foco);
  const c = m.jogador.carro; pos.nitro += ((c?.usandoNitro ? 1 : 0) - pos.nitro) * 0.12; pos.dano = Math.max(m.jogador.dor || 0, m.jogador.vida < 28 && estado === 'jogo' ? 0.3 + 0.12 * Math.sin(t * 6) : 0); pos.pb += ((m.jogador.estado === 'fim' ? 0.85 : 0) - pos.pb) * 0.05;
  const N = NIVEIS[nivel]; cidade.perto(cam3.position.x, cam3.position.z, N.fino * (TOQUE ? 0.7 : 1), N.ao ? 85 : 0); if (TOQUE) renderer.shadowMap.needsUpdate = !!(quadroSombra ^= 1);   // no celular a sombra é refeita um quadro sim, outro não
  { const k = c && m.jogador.estado === 'carro' ? relogio.noite : 0; farol.intensity = k && k * (c.e.nautico ? 240 : 420); if (k) { const s = Math.sin(c.a), q = Math.cos(c.a); farol.position.set(c.x + s * c.e.L * 0.46, c.y + c.e.H * 0.5, c.z + q * c.e.L * 0.46); farol.target.position.set(c.x + s * 26, c.y - 1.2, c.z + q * 26); } }
  pos.agua = cam3.position.y < NIVEL_MAR - 0.05 && fundura(cam3.position.x, cam3.position.z) > 0.4 ? 1 : 0; pos.tempo = t; CLIMA.t.value = t % 3600; pos.forcaSol = (1 - relogio.noite) * (1 - CLIMA.nub); { const f = m.jogador.carro || m.jogador.p; m.clima.desenha(t, cam3.position, { x: f.vx || 0, z: f.vz || 0 }, relogio, pos.agua); } m.fitas.desenha(t, cam3.position, L); pos.fim.uniforms.mar.value.setRGB(0.03, 0.27, 0.33).multiplyScalar(1 - relogio.noite * 0.78 + relogio.dia * 0.35);
  renderer.info.reset(); vias(cam3.position);sombraLocal(m);
  sonda.atualiza(c||m.jogador.p,t,nivel>2);
  pos.desenha(cena, cam3);
}
/** Quem dirige aparece atrás do vidro nos carros próximos. Só desenho: não entra na simulação. */
function ocupantes() {
  const l = [], K = cam3.position;
  const passageiro=cliente(m.vidaUrbana.trabalho);if(passageiro)l.push(passageiro);
  for (const c of m.frota.lista) {
    if (c.motorista !== 'npc' || c.leve || dist(c.x - K.x, c.z - K.z) > 36) continue; const [ax, ay, az, esc] = c.e.assento, S = Math.sin(c.a), Q = Math.cos(c.a), pol = c.tipo === 'policia';
    for (const s of pol && !c.dentro ? [1, -1] : [1]) { const k = s > 0 ? 'moto' : 'carona', o = (c[k] ||= { v: pol ? visualPolicial() : visual(), vel: 0, fase: 0, chao: true, visivel: true, sentado: 1, banco: s < 0, esc, dentro: true }); o.piloto=!!c.e.duas;o.motoIncl=c.e.duas?c.incl:0;o.a = c.a; o.x = c.x + Q * ax * s + S * az; o.z = c.z - S * ax * s + Q * az; o.y = c.y + ay; o.olhaX = s > 0 ? -c.dir * 0.5 : 0; l.push(o); }
  }
  return l;
}
const QS = new THREE.Quaternion(), QI = new THREE.Quaternion(), AL = new THREE.Vector3(), MS = new THREE.Matrix4(), ZERO = new THREE.Vector3(), CIMA = new THREE.Vector3(0, 1, 0); let versaoSombra = -1;
/** Eixos do mapa de sombra seguem a direção atual do sol ou da lua. */
function giraSombra() { if (versaoSombra === relogio.versao) return; versaoSombra = relogio.versao; QS.setFromRotationMatrix(MS.lookAt(relogio.dir, ZERO, CIMA)); QI.copy(QS).invert(); }

// ---------- tamanho e qualidade automática ----------
const NIVEIS = [{ px: 1.5, sombra: 2048, brilho: true, am: 4, ao: true, raios: true, fino: 150 }, { px: 1.15, sombra: 2048, brilho: true, am: 2, raios: true, fino: 125 }, { px: 1, sombra: 1024, brilho: true, am: 0, raios: true, fino: 105 }, { px: 0.8, sombra: 1024, brilho: false, am: 0, fino: 85 }, { px: 0.62, sombra: 1024, brilho: false, am: 0, fino: 70 }];
let nivel = TOQUE ? 2 : 0, quadroSombra = 0;
function ajusta() {
  const n = NIVEIS[nivel], W = innerWidth, A = innerHeight, vira = TOQUE && A > W, w = vira ? A : W, h = vira ? W : A; viragem.ligado = vira; document.body.classList.toggle('girado', vira); document.body.style.setProperty('--lw', w + 'px'); document.body.style.setProperty('--lh', h + 'px'); renderer.setPixelRatio(n.px < 1 ? n.px : Math.min(devicePixelRatio || 1, n.px));
  renderer.setSize(w, h, false); const b = renderer.getDrawingBufferSize(new THREE.Vector2()); pos.amostras(n.am); pos.tamanho(b.x, b.y); pos.brilho = n.brilho; pos.sombra = !!n.ao; pos.raios = !!n.raios;
  if (sol.shadow.mapSize.x !== n.sombra) { sol.shadow.mapSize.set(n.sombra, n.sombra); sol.shadow.map?.dispose(); sol.shadow.map = null; }
  cam3.aspect = w / h; cam3.updateProjectionMatrix(); m.efeitos.escala(b.y, 62);
}
const refaz = () => { ajusta(); if (estado === 'pausa') desenha(); };
addEventListener('resize', refaz);
// O iPhone avisa o giro antes de trocar as medidas da janela.
addEventListener('orientationchange', () => { setTimeout(refaz, 120); setTimeout(refaz, 500); });
// O sistema pode tomar a placa de vídeo de uma aba parada: guarda o progresso e recomeça.
tela.addEventListener('webglcontextlost', (e) => { e.preventDefault(); if (estado !== 'menu') m.salva(); quadroAtivo = false; $('#carrega').textContent = 'Recarregando o jogo…'; $('#carrega').hidden = false; setTimeout(recarrega, 4000); });
tela.addEventListener('webglcontextrestored', recarrega);
let tentou = 0, soma = 0, conta = 0, aquece = 3, antesQ = 0, folga = 0, subiu = 0, fixo = false;
/**
 * Qualidade automática, medida em janelas de 2 s. Baixa um nível quando a média passa de 21 ms.
 * Se dois degraus seguidos não ajudaram (tela travada em 30 quadros, por exemplo), devolve a imagem boa e para de mexer.
 * Depois de 20 s estáveis tenta subir de novo, no máximo duas vezes.
 */
function mede(dt) {
  if (aquece > 0) { aquece -= dt; return; }
  soma += dt; conta++; if (soma < 2 || fixo) return;
  const med = soma / conta; soma = conta = 0;
  if (antesQ) {
    if (med >= antesQ * 0.9 && med > 0.021) { if (++tentou < 2 && nivel < NIVEIS.length - 1) { nivel++; aquece = 0.6; } else { nivel -= tentou; fixo = true; } ajusta(); return; }
    antesQ = tentou = 0;
  }
  if (med > 0.021 && nivel < NIVEIS.length - 1) { antesQ = med; nivel++; folga = 0; aquece = 0.6; ajusta(); }
  else if (med < 0.0176 && nivel > PISO && subiu < 2 && ++folga >= 10) { nivel--; subiu++; folga = 0; aquece = 0.6; ajusta(); }
}

// ---------- estados ----------
ajusta();
let quadroAtivo = true, estado = 'menu', antes = 0, giroMenu = 0;
const mostrarApp=celular(m,()=>alternaCelular(),()=>{
  $('#celular').hidden=true;mudar('jogo');alternaMapa();
},()=>{desenha();return tela.toDataURL('image/jpeg',.93);});
function alternaCelular(app){
  if(estado==='celular'){$('#celular').hidden=true;continuar();tela.focus();return;}
  if(estado!=='jogo'||m.jogador.estado==='fim')return;
  mudar('celular');m.som.pausa(true);m.entrada.solta();m.salva();
  $('#celular').hidden=false;mostrarApp(app);$('#fecharCel').focus();
}
m.abrirCelular=alternaCelular;
$('#abrirCel').onclick=()=>alternaCelular();
function mudar(e) {m.vidaUrbana.tocar=false; estado = e; m.jogando = e !== 'menu'; document.body.dataset.estado = e; m.entrada.ativo = e === 'jogo'; m.entrada.limpa(); }
/** Tela cheia e deitada onde o navegador deixa (Android). No iPhone não existe e o jogo segue igual. */
function telaCheia() { if (!TOQUE || document.fullscreenElement) return; try { document.documentElement.requestFullscreen?.({ navigationUI: 'hide' })?.then(() => screen.orientation?.lock?.('landscape')).catch(() => {}); } catch { /* sem permissão */ } }
function jogar(deCasa) { telaCheia(); let a = Math.PI; if (deCasa !== true && retoma()) a = m.onde.a; else m.moradia.nascimento(); mudar('jogo'); aquece = 3; m.som.acorda(); m.som.pausa(false); m.entrada.prende(); m.camera.corta(a); tela.focus?.(); }
function pausar() { mudar('pausa'); m.som.pausa(true); m.entrada.solta(); m.salva(); $('#continuar').focus(); }
function continuar() { m.semLugar = false; mudar('jogo'); aquece = 1; soma = conta = 0; m.som.pausa(false); m.entrada.prende(); }
let antesDoMapa = 'jogo';
function alternaMapa() {
  if (estado === 'mapa') {
    $('#atlas').hidden = true;
    if (antesDoMapa === 'pausa') { mudar('pausa'); $('#verMapa').focus(); }
    else { continuar(); tela.focus(); }
  } else if (estado === 'jogo' || estado === 'pausa') {
    antesDoMapa = estado;
    mudar('mapa'); m.som.pausa(true); m.entrada.solta();
    $('#atlas').hidden = false; m.nav.abrir(); $('#fecharMapa').focus();
  }
}
$('#abrirMapa').onclick = $('#fecharMapa').onclick = $('#verMapa').onclick = alternaMapa;
$('#jogar').onclick = () => jogar(); $('#deCasa').onclick = () => jogar(true);
if (m.onde) { $('#jogar').textContent = 'Continuar'; $('#deCasa').hidden = false; } $('#continuar').onclick = continuar;
for (const b of document.querySelectorAll('.trocaAparelho')) b.onclick = () => { if (estado !== 'menu') m.salva(); const u = new URL(location.href); if (!u.searchParams.has('aparelho')) return location.reload(); u.searchParams.delete('aparelho'); location.replace(u.href); };
$('#reiniciar').onclick = () => { m.salva(); recarrega(); };
$('#zerar').onclick = (e) => { const b = e.currentTarget; if (!b.dataset.certeza) { b.dataset.certeza = 1; b.textContent = 'Apagar tudo mesmo?'; setTimeout(() => { delete b.dataset.certeza; b.textContent = 'Apagar progresso'; }, 3000); return; } try { localStorage.removeItem(CHAVE); } catch { /* nada salvo */ } m.jogador.dinheiro = 0; m.missoes.feitas = {}; m.missoes.recordes = {}; encerrarServico(m.vidaUrbana);Object.assign(m.vidaUrbana,{consertos:0,corridas:0,etapa:0,final:'',banco:0,entregas:0,energia:0,guiando:false,saque:0,trabalho:null});m.vidaUrbana.bloqueios.fill(0);m.moradia.carregar();m.nav.pin=null;m.fitas.zera();m.onde=null;m.semLugar=true;m.salva(); b.textContent = 'Progresso apagado'; };
if (TOQUE) { m.entrada.ligaToque($('#toque')); ligaRolagem(); $('#centro').append($('#dica'), $('#carronome'), $('#bairro')); }
addEventListener('beforeunload', () => estado !== 'menu' && m.salva());
// No celular a aba some sem avisar: guarda assim que o jogo sai da tela.
document.addEventListener('visibilitychange', () => document.hidden && estado !== 'menu' && m.salva());

function quadro(agora) {
  requestAnimationFrame(quadro); if (!quadroAtivo) return; const real = Math.max(0, (agora - antes) / 1000) || 0.016; antes = agora; let dt = Math.min(real, 0.05); if (m.parada > 0) { m.parada -= real; dt *= 0.12; }   // golpe que pega segura a cena por um instante
  if (estado === 'pausa' || estado === 'mapa'||estado==='celular') return;
  if (estado === 'menu') {
    // Cidade viva atrás do menu: a câmera sobrevoa a orla.
    giroMenu += dt * 0.045; passo(dt, PARADO); const a = Math.PI + Math.sin(giroMenu) * 0.5; m.camera.a = a; cam3.position.set(276.5, 3.4 + Math.sin(giroMenu * 1.3) * 0.9, 58 - Math.sin(giroMenu * 0.7) * 16); cam3.lookAt(276 + Math.sin(giroMenu) * 9, 7.5, 0); if (cam3.fov !== 58) { cam3.fov = 58; cam3.updateProjectionMatrix(); } desenha(); return;
  }
  const i = m.entrada.le(), n = dt > 0.024 ? 2 : 1;
  for (let k = 0; k < n && estado==="jogo"; k++) passo(dt / n, k ? { ...i, ...UNICAS } : i);
  m.camera.passo(m.jogador, i, dt); m.hud.passo(dt); m.som.passo(m, dt); desenha(); if (real < 0.25) mede(real);
}
// Porta para os testes: simula sem desenhar e lê o estado.
// Cada unidade vale 1/60 s; window.DT muda o tamanho do passo sem mudar o tempo simulado.
let sobra = 0, pend = {};
window.__jogo = { m, relogio, ondeEstou, retoma, passo: (n, i = {}) => { const dt = window.DT || 1 / 60; for (let k = 0; k < n; k++) { const q = { ...PARADO, ...(typeof i === 'function' ? i(k) : i) }; for (const u in UNICAS) { if (q[u] !== UNICAS[u]) pend[u] = q[u]; q[u] = pend[u] ?? UNICAS[u]; } sobra += 1 / 60; while (sobra >= dt - 1e-9) { sobra -= dt; passo(dt, q); m.camera.passo(m.jogador, q, dt); Object.assign(q, UNICAS); pend = {}; } } }, mede, ajuste: () => ({ nivel, fixo }), desenha: () => { m.hud.passo(0.016); desenha(); }, info: () => ({ ...renderer.info.render }), estado: () => estado, jogar, pausar, nivel: (n) => { if (n >= 0) { nivel = n; ajusta(); } return nivel; }, congela: () => { quadroAtivo = false; }, NEUTRO, alturaChao };
desenha(); $('#carrega').hidden = true; mudar('menu');
$('#total').textContent = m.nav.resumo() + '  •  ' + real(m.jogador.dinheiro);
$('#jogar').focus(); requestAnimationFrame((t) => { antes = t; quadro(t); });
