// Missões (corrida, fuga, entrega), marcadores de luz no chão e dinheiro por manobra.
import * as THREE from 'three';
import { alturaChao, alturaMar, fundura, terreno, NIVEL_MAR } from 'jogo/mapa.js';
import { Malha, V } from 'jogo/malha.js';
import { materialGeral } from 'jogo/materiais.js';
import { dist } from 'jogo/base.js';
import { NEUTRO } from 'jogo/veiculos.js';

export const MISSOES = [
  { id: 'c1', tipo: 'corrida', nome: 'Volta da Orla', x: 286.5, z: 38, premio: 1500, pontos: [[270, -45], [270, -225], [90, -225], [90, -45], [180, -45], [180, 135], [270, 135], [270, 45]] },
  { id: 'c2', tipo: 'corrida', nome: 'Circuito do Centro', x: -225, z: 23, premio: 2500, pontos: [[-180, -45], [-180, -225], [-90, -225], [-90, -45], [0, -45], [0, -135], [90, -135], [90, 45], [-90, 45], [-90, 135], [-270, 135], [-270, -45]] },
  { id: 'f1', tipo: 'fuga', nome: 'Saída Quente', x: -45, z: 203, premio: 2000, estrelas: 2, fim: [-122, -255] },
  { id: 'f2', tipo: 'fuga', nome: 'Noite no Porto', x: 45, z: -247, premio: 3500, estrelas: 3, fim: [-212, 193] },
  { id: 'e1', tipo: 'entrega', nome: 'Encomenda Falena', x: 57, z: -78, premio: 2200, carro: [62, -98, 0], cor: 0xffd21a, fim: [-225, -22], folga: 24 },
  { id: 'e2', tipo: 'entrega', nome: 'Carro do Colecionador', x: 147, z: 102, premio: 3200, carro: [152, 84, 0], cor: 0x7b2bff, fim: [286.5, -285], folga: 14 },
  {id:'c3',tipo:'corrida',nome:'Reta do Farol',x:-711,z:135,premio:2400,pontos:[[-752,135],[-752,-135],[-630,-135],[-630,-225],[-450,-225],[-450,135],[-630,135],[-708,135]]},
  {id:'c4',tipo:'corrida',nome:'Copa dos Ipês',x:-543,z:190,premio:3100,pontos:[[-540,135],[-360,135],[-360,-45],[-180,-45],[-180,-225],[-540,-225],[-540,190]]},
  {id:'f3',tipo:'fuga',nome:'Último Trem',x:-365,z:-81,premio:2900,estrelas:2,fim:[-705,-135]},
  {id:'e3',tipo:'entrega',nome:'Relíquia do Cais',x:-631,z:18,premio:3500,carro:[-637,30,0],cor:0x05b597,fim:[-90,-285],folga:32},
  {id:'a1',tipo:'apoio',nome:'Plantão Coral',x:186,z:-64,premio:2100,tempo:125,pontos:[[185,45,'Busque o kit de primeiros socorros'],[275,135,'Atenda a equipe da praia'],[95,-45,'Retorne ao hospital']]},
  {id:'a2',tipo:'apoio',nome:'Rádio nos Bairros',x:-455,z:8,premio:2850,tempo:158,pontos:[[-535,135,'Recolha a antena'],[-355,225,'Ajuste o transmissor'],[-85,135,'Teste o sinal'],[5,-135,'Entregue a gravação']]},
  // Baía e Ilha das Garças. nautica = largada e percurso só de barco ou moto aquática.
  {id:'c5',tipo:'corrida',nautica:true,nome:'Regata da Baía',x:440,z:-22,premio:2600,pontos:[[520,-90],[620,-170],[720,-130],[640,-20],[545,60],[500,150],[455,70],[440,-22]]},
  {id:'c6',tipo:'corrida',nautica:true,nome:'Slalom das Boias',x:440,z:58,premio:2200,pontos:[[470,95],[448,135],[492,165],[455,205],[500,240],[460,262],[520,215],[480,120],[440,58]]},
  {id:'c7',tipo:'corrida',nome:'Volta da Vila',x:690,z:296,premio:2300,pontos:[[690,225],[690,135],[800,135],[800,225],[800,315],[910,315],[910,225],[910,135],[800,135],[690,135],[690,296]]},
  {id:'c8',tipo:'corrida',nautica:true,nome:'Contorno da Ilha',x:548,z:190,premio:4200,pontos:[[560,110],[620,-40],[800,-110],[975,-60],[1060,60],[1075,220],[1050,380],[940,475],[790,500],[650,452],[575,352]]},
  {id:'t1',tipo:'tesouro',nome:'Baús da Enseada',x:380,z:-12,premio:3200,tempo:260,pontos:[[404,38],[432,-52],[470,-6],[438,62]]},
  {id:'t2',tipo:'tesouro',nome:'Naufrágio das Garças',x:538,z:214,premio:4400,tempo:300,pontos:[[520,236],[506,196],[528,164],[498,268],[472,224]]},
  {id:'r1',tipo:'resgate',nome:'Banhistas à Deriva',x:417,z:-14,premio:2700,tempo:170,pontos:[[486,-70],[560,-30],[520,70],[430,-24]]},
  {id:'r2',tipo:'resgate',nome:'Tempestade ao Largo',x:538,z:246,premio:3900,tempo:240,pontos:[[600,-60],[760,-112],[950,-96],[1062,40],[524,238]]},
  {id:'e4',tipo:'entrega',nome:'Presente para a Ilha',x:254,z:321,premio:3300,carro:[262,300,0],cor:0xff6a3a,fim:[838,322],folga:22},
  {id:'f4',tipo:'fuga',nome:'Fuga pelo Mar',x:414,z:-28,premio:3800,estrelas:3,mar:true,fim:[1078,214]},
  {id:'a3',tipo:'apoio',nome:'Correio das Garças',x:772,z:232,premio:2600,tempo:190,pontos:[[797,175,'Recolha as cartas na vila'],[846,322,'Entregue na Praia do Sossego'],[806,52,'Suba ao Morro do Mirante'],[772,220,'Volte à praça']]}
];
const CORES = { tesouro: 0xffa028, resgate: 0xff7ac0, apoio:0x55ff9b, corrida: 0x19f0ff, fuga: 0xff3b5c, entrega: 0xffc23a, fim: 0x4dff9a };
export const ROTULO = { tesouro: 'Mergulho', resgate: 'Resgate', apoio:'Apoio', corrida: 'Corrida', fuga: 'Fuga', entrega: 'Entrega' };
const R = 3.4;
/** O que falta para largar numa corrida: o veículo certo para terra ou para água. */
const falta0 = (q, J) => (q.tipo === 'corrida' ? (!J.carro || J.carro.tipo === 'aviao' || !!J.carro.e.nautico !== !!q.nautica ? (q.nautica ? 'barco' : 'carro') : '') : (q.tipo === 'resgate' || q.mar) && !J.carro?.e.nautico ? 'barco' : '');
const AVISO = { barco: 'Volte de barco ou moto aquática', carro: 'Volte com um carro para correr' };

export class Missoes {
  constructor(cena, m) {
    this.m = m; this.ativa = null; this.feitas = {}; this.pausa = 0; this.marcas = MISSOES.map((q) => this.feixe(cena, CORES[q.tipo], q.x, q.z)); this.alvo = this.feixe(cena, CORES.fim, 0, 0, 1.6); this.alvo.visible = false; this.prox = this.feixe(cena, CORES.corrida, 0, 0, 1.2); this.prox.visible = false;
    this.drift = 0; this.tDrift = 0;
    this.recordes = {}; this.nadadores = [];
    // Baú de madeira com moedas, usado nas missões de mergulho.
    const b = new Malha(), M = [0.6, 0.05, 0.05], O = [0.25, 0.8, 0.5]; b.caixa(0, 0, 0, 1.1, 0.5, 0.7, 0x7a4a2a, M, { baixo: true }); b.em(0, 0.52, -0.33, 0, -0.9).caixa(0, 0, 0.33, 1.12, 0.16, 0.7, 0x8a5632, M, { baixo: true }); b.solta(); for (const x of [-0.42, 0.42]) b.caixa(x, -0.01, 0, 0.09, 0.53, 0.73, 0xffc84a, O, { baixo: true }); for (let k = 0; k < 16; k++) b.bola(-0.42 + (k % 8) * 0.12, 0.5 + (k % 3) * 0.05, -0.16 + Math.floor(k / 8) * 0.26, 0.09, 0.05, 0.09, 0xffd35a, [0.2, 0.7, 0.9], 8, 5);
    this.bau = new THREE.Mesh(b.geo(), materialGeral()); this.bau.scale.setScalar(1.25); this.bau.visible = false; cena.add(this.bau);
  }
  feixe(cena, cor, x, z, e = 1) {
    const g = new THREE.Group(), geo = new THREE.CylinderGeometry(R * 0.92, R * 0.92, 1, 28, 1, true); geo.translate(0, 0.5, 0);
    const mat = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, uniforms: { c: { value: new THREE.Color(cor) }, t: { value: 0 } }, vertexShader: 'varying vec2 u; void main(){ u = uv; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }', fragmentShader: 'varying vec2 u; uniform vec3 c; uniform float t; void main(){ float f = pow(1.0-u.y,1.7); float r = 0.72+0.28*sin(u.y*46.0-t*5.0); gl_FragColor = vec4(c*f*r, f*0.55); }' });
    const cil = new THREE.Mesh(geo, mat); cil.scale.y = 17; const aro = new THREE.Mesh(new THREE.TorusGeometry(R, 0.09, 6, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: new THREE.Color(cor).multiplyScalar(2.4) }));
    aro.position.y = 0.12; g.add(cil, aro); g.scale.set(e, 1, e); g.userData.mat = mat; g.renderOrder = 7; this.poe(g, x, z); cena.add(g); return g;
  }
  poe(g, x, z, fundo = false) { g.position.set(x, fundo ? alturaChao(x, z) : alturaMar(x, z) + (fundura(x, z) > 0.5 ? 0.12 : 0), z); }

  perto() { const J = this.m.jogador; return MISSOES.find((q) => dist(q.x - J.x, q.z - J.z) < (J.carro?.e.nautico && q.tipo !== 'tesouro' ? 8.5 : R + 0.4)) || null; }
  comeca(q) {
    const m = this.m, J = m.jogador;
    const f0 = falta0(q, J); if (f0) { m.hud.dica(AVISO[f0]); return; }
    if (m.policia.estrelas && q.tipo !== 'fuga') { m.hud.dica('Despiste a polícia antes'); return; }
    const a = (this.ativa = { q, k: 0, t: 0, fora: 0 });
    m.hud.titulo(q.nome, ROTULO[q.tipo]); m.som?.missao();
    if (q.tipo === 'corrida') { let L = 0, p = [q.x, q.z]; for (const c of q.pontos) { L += Math.abs(c[0] - p[0]) + Math.abs(c[1] - p[1]); p = c; } if (q.nautica) { L = 0; p = [q.x, q.z]; for (const c of q.pontos) { L += Math.hypot(c[0] - p[0], c[1] - p[1]); p = c; } } a.limite = Math.round(q.nautica ? L / 15 + 22 : L / 19 + 10); a.espera = 3; a.carro = J.carro; }
    else if(q.tipo==='apoio'){a.limite=q.tempo;a.atendimento=0;}
    else if (q.tipo === 'tesouro') { a.limite = q.tempo; m.hud.dica(m.entrada.toque ? 'Segure Descer perto do feixe' : 'Segure X para mergulhar, Espaço para subir'); }
    else if (q.tipo === 'resgate') { a.limite = q.tempo; this.nadadores = q.pontos.slice(0, -1).map(([x, z]) => { const p = m.pessoas.criar(x, z, 0, undefined, 'resgate'); Object.assign(p, { estado: 'nada', nadando: true, nado: 0.1, y: NIVEL_MAR - 1.3 }); return p; }); }
    else if (q.tipo === 'fuga') { m.policia.define(q.estrelas); a.limite = 240; }
    else {
      for (const c of [...m.frota.lista]) if (c !== J.carro && dist(c.x - q.carro[0], c.z - q.carro[1]) < 6) m.frota.remover(c);
      a.carro = m.frota.criar('esportivo', q.carro[0], q.carro[1], q.carro[2], 'parado', q.cor); a.carro.missao = true; a.carro.blindagem = 0.8;
      a.limite = Math.round((Math.abs(q.fim[0] - q.carro[0]) + Math.abs(q.fim[1] - q.carro[1])) / 15 + q.folga + 18);
    }
  }
  /** Destino atual, para o minimapa e a rota. */
  destino() {
    const a = this.ativa; if (!a) return null; const q = a.q;
    if (['corrida', 'apoio', 'tesouro', 'resgate'].includes(q.tipo)) return { x: q.pontos[a.k][0], z: q.pontos[a.k][1] };
    if (q.tipo === 'entrega' && this.m.jogador.carro !== a.carro) return { x: a.carro.x, z: a.carro.z };
    return { x: q.fim[0], z: q.fim[1] };
  }
  encerra() {
    const a = this.ativa; if (a?.carro?.missao) { a.carro.missao = false; if (a.carro !== this.m.jogador.carro) a.carro.papel = 'largado'; }
    for (const p of this.nadadores) if (!p.removido) this.m.pessoas.remover(p); this.nadadores = []; this.bau.visible = false;
    this.ativa = null; this.pausa = 4; this.alvo.visible = this.prox.visible = false;
  }
  falha(motivo) { if (!this.ativa) return; const n = this.ativa.q.nome; this.encerra(); this.m.hud.resultado(false, n, motivo); this.m.som?.falhou(); }
  restauraRecordes(dados) {
    for (const q of MISSOES) {
      const v = dados?.[q.id];
      if (Number.isFinite(v) && v > 0 && v <= (q.tipo === 'entrega' ? 100 : 240)) this.recordes[q.id] = v;
    }
  }
  marca(q) {
    const v = this.recordes[q.id];
    if (!v) return '';
    return q.tipo === 'entrega' ? v + '% intacto' : v.toFixed(1).replace('.', ',') + ' s';
  }
  vence(valor, extra) {
    const {q, t, carro} = this.ativa;
    const entrega = q.tipo === 'entrega';
    const v = entrega ? Math.ceil(carro.vida * 100 / carro.e.vida) : Math.max(0.1, Math.round(t * 10) / 10);
    const anterior = this.recordes[q.id];
    if (!anterior || (entrega ? v > anterior : v < anterior)) {
      this.recordes[q.id] = v;
      extra += ' · ' + (anterior ? 'Novo recorde!' : 'Marca pessoal');
    }
    this.feitas[q.id] = (this.feitas[q.id] || 0) + 1;
    this.encerra(); this.m.ganha(valor);
    this.m.hud.resultado(true, q.nome, extra, valor);
    this.m.som?.venceu(); this.m.salva();
  }

  passo(dt, i) {
    const m = this.m, J = m.jogador, a = this.ativa; this.pausa = Math.max(0, this.pausa - dt);
    this.manobras(dt);
    this.marcas.forEach((g, k) => { g.visible = !a && m.jogando && !m.vidaUrbana?.guiando && !m.vidaUrbana?.trabalho; g.userData.mat.uniforms.t.value = m.tempo; });
    for (const g of [this.alvo, this.prox]) g.userData.mat.uniforms.t.value = m.tempo;
    if (J.estado === 'fim') return;
    if (!a) {
      if (J.carro?.tipo==='aviao' || m.vidaUrbana?.guiando || m.vidaUrbana?.trabalho)return;
      const q = this.perto(); if (!q) this.saiu = true;
      if (q && !this.pausa && (J.estado === 'pe' || J.estado === 'carro')) {
        const motivo = falta0(q, J) ? 'carro' : m.policia.estrelas && q.tipo !== 'fuga' ? 'policia' : '';
        if (this.saiu || (this.bloqueio && motivo !== this.bloqueio)) {
          this.saiu = false; this.bloqueio = motivo; this.comeca(q);
        }
      }
      return;
    }
    const q = a.q, d = this.destino(), falta = dist(d.x - J.x, d.z - J.z);
    if (a.espera > 0) {                                         // largada: 3, 2, 1
      const n = Math.ceil(a.espera); if (n !== a.n) { a.n = n; m.hud.contagem(n); m.som?.bipe(false); } a.espera -= dt; if (J.carro) { Object.assign(J.carro.ctl, NEUTRO, { freioMao: true }); J.carro.vx *= 0.9; J.carro.vz *= 0.9; }
      if (a.espera <= 0) { m.hud.contagem('VAI!'); m.som?.bipe(true); }
    } else a.t += dt;
    const resta = a.limite - a.t;
    if (q.tipo === 'corrida') {
      this.poe(this.alvo, d.x, d.z); this.alvo.visible = true; this.alvo.scale.set(2.3, 1, 2.3); const p = q.pontos[a.k + 1]; this.prox.visible = !!p; if (p) this.poe(this.prox, p[0], p[1]);
      a.fora = J.carro ? 0 : a.fora + dt;
      m.hud.missao(`${q.nome}: ponto ${a.k + 1} de ${q.pontos.length}`, resta, J.carro ? '' : `Volte ao carro: ${Math.ceil(10 - a.fora)}`);
      if (a.fora > 10) return this.falha('Você largou o carro');
      if (falta < (q.nautica ? 13 : 9.5) && J.carro && !!J.carro.e.nautico === !!q.nautica) { a.k++; m.som?.bipe(true); if (a.k >= q.pontos.length) return this.vence(q.premio + Math.round(resta) * 20, `Tempo de ${a.t.toFixed(1).replace('.', ',')} s`); m.hud.pisca(`${a.k}/${q.pontos.length}`); }
    } else if (q.tipo === 'tesouro') {
      this.poe(this.alvo, d.x, d.z, true); this.alvo.visible = true; this.alvo.scale.set(0.8, 1, 0.8); const y = terreno(d.x, d.z); this.bau.visible = true; this.bau.position.set(d.x, y - 0.05, d.z); this.bau.rotation.y = a.k * 1.9;
      m.hud.missao(`${q.nome}: baú ${a.k + 1} de ${q.pontos.length}`, resta, falta < 7 ? (J.nadando ? `Desça ${Math.max(0, J.p.y - y).toFixed(0)} m até o baú` : 'Mergulhe aqui') : '');
      if (J.nadando && falta < 2.6 && J.p.y - y < 2.3) { a.k++; m.som?.dinheiro(); m.hud.pisca(`${a.k}/${q.pontos.length}`); if (a.k >= q.pontos.length) return this.vence(q.premio + Math.round(resta) * 6, 'Todos os baús encontrados'); }
    } else if (q.tipo === 'resgate') {
      this.poe(this.alvo, d.x, d.z); this.alvo.visible = true; this.alvo.scale.set(1.7, 1, 1.7); const volta = a.k === q.pontos.length - 1, c = J.carro, ok = c?.e.nautico, lento = ok && Math.abs(c.vf) < 5; this.nadadores.forEach((p) => { p.rende = 0.6 + 0.4 * Math.sin(m.tempo * 5); });
      m.hud.missao(volta ? `${q.nome}: leve todos ao píer` : `${q.nome}: ${a.k + 1} de ${q.pontos.length - 1}`, resta, !ok ? 'Volte ao barco' : falta < 16 && !lento ? 'Diminua para embarcar' : '');
      if (lento && falta < 8.5) { if (volta) return this.vence(q.premio + Math.round(resta) * 8, 'Todos a salvo'); const p = this.nadadores[a.k]; if (p && !p.removido) m.pessoas.remover(p); a.k++; m.som?.bipe(true); m.hud.pisca(`${a.k}/${q.pontos.length - 1}`); }
    } else if(q.tipo==='apoio'){
      this.poe(this.alvo,d.x,d.z);this.alvo.visible=true;this.alvo.scale.set(1.45,1,1.45);
      const parado=J.carro?Math.hypot(J.carro.vx,J.carro.vz)<1.25 && !J.carro.noAr:J.p.vel<.75;
      a.atendimento=falta<5.5&&parado&&!m.policia.estrelas?a.atendimento+dt:0;
      m.hud.missao(q.pontos[a.k][2],resta,m.policia.estrelas?'Despiste a polícia':(a.k+1)+' / '+q.pontos.length+(a.atendimento?' · '+Math.floor(a.atendimento*50)+'%':' · Pare por 2 s'));
      if(a.atendimento>=2){
        a.atendimento=0;a.k++;m.som.bipe(true);
        if(a.k===q.pontos.length)return this.vence(q.premio+Math.round(resta)*5,'Todos os pontos atendidos');
      }
    } else if (q.tipo === 'fuga') {
      this.poe(this.alvo, d.x, d.z); this.alvo.visible = true; this.alvo.scale.set(1.6, 1, 1.6);
      const colado = m.policia.estrelas && m.policia.perto < 13 && m.policia.visto;
      m.hud.missao(`${q.nome}: chegue ao esconderijo`, resta, falta < 7 && colado ? 'Polícia colada: abra distância e volte' : '');
      if (falta < 6 && !colado) { m.policia.soltaTodos(); return this.vence(q.premio, 'Fuga em ' + a.t.toFixed(1).replace('.', ',') + ' s'); }
    } else {
      const c = a.carro, dentro = J.carro === c; this.alvo.visible = true; this.alvo.scale.set(1.4, 1, 1.4); this.poe(this.alvo, d.x, d.z);
      if (c.vida <= 0 || c.destruido || c.removido) return this.falha('O carro foi destruído');
      if (c.agua) { a.molhado = (a.molhado || 0) + dt; if (a.molhado > 3) return this.falha('O carro afundou no mar'); }
      a.fora = dentro || !a.pegou ? 0 : a.fora + dt; if (dentro) a.pegou = true; if (a.fora > 25) return this.falha('Você abandonou a encomenda');
      const integridade = Math.ceil(100 * c.vida / c.e.vida);
      m.hud.missao(dentro ? `${q.nome}: entregue sem bater` : `${q.nome}: entre no Falena GT`, resta, dentro && falta < 8 && Math.abs(c.vf) >= 7 ? 'Freie para entregar' : `Carro: ${integridade}%`);
      if (dentro && falta < 5.5 && Math.abs(c.vf) < 7) { const v = Math.round(q.premio * (0.4 + 0.6 * (c.vida / c.e.vida))); return this.vence(v, `Carro entregue com ${integridade}%`); }
    }
    if (this.ativa && resta <= 0) this.falha('O tempo acabou');
  }

  /** Dinheiro por drift longo; paga uma vez, quando o drift termina. */
  manobras(dt) {
    const m = this.m, c = m.jogador.estado === 'carro' ? m.jogador.carro : null;
    if (c && c.drift && c.vf > 4) { this.tDrift += dt; this.solta = 0.45; this.drift += Math.abs(c.vl) * dt * 5; if (this.tDrift > 0.7) m.hud.manobra(`DRIFT ${Math.round(this.drift)}`); }
    else if (this.tDrift > 0) { this.solta -= dt; if (this.solta <= 0 || !c) { if (this.tDrift > 0.9 && c && !this.bateu) { const v = Math.round(this.drift / 5) * 5; m.ganha(v); m.hud.manobra(`DRIFT +R$ ${v.toLocaleString('pt-BR')}`, true); } else m.hud.manobra(null); this.tDrift = this.drift = 0; this.bateu = false; } }
  }
  pouso(c, t) { if (c !== this.m.jogador.carro || c.tipo==="aviao" || t < (c.e.nautico ? 0.6 : 0.75)) return; const v = Math.round((t * 160) / 10) * 10; this.m.ganha(v); this.m.hud.manobra(`SALTO ${t.toFixed(1).replace('.', ',')} s +R$ ${v.toLocaleString('pt-BR')}`, true); }
}
