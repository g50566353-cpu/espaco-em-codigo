// A mesma projeção serve para o mapa da cidade e para a rota no minimapa.
import { giro } from 'jogo/entrada.js';
import { casas } from 'jogo/imoveis.js';
import { MISSOES, ROTULO } from 'jogo/missoes.js';
import { lojas, bairro, empurrar, LIM, naVia, rota, ve, fundura, rotaMar } from 'jogo/mapa.js';
import { real } from 'jogo/hud.js';

export const CORES = { tesouro: '#ffb04a', resgate: '#ff9ad2', apoio:'#63ffab', corrida: '#19f0ff', fuga: '#ff6c84', entrega: '#ffc23a' };
const GPS = '#ffec64', FUNDO = '#160b2b';
const $ = id => document.getElementById(id);
const distancia = (a,b) => Math.hypot(a.x-b.x,a.z-b.z);
const VISTAS = { cidade: { x: -920, z: -655 }, baia: { x: -60, z: -655 } }, lado = 1310;
let origem = VISTAS.cidade;
const texto = (e,t) => { if (e.textContent !== t) e.textContent = t; };
const instrucao = q => q.tipo==='tesouro'?'Entre no feixe laranja, nade até cada ponto e segure X para mergulhar até o baú.':q.tipo==='resgate'?'Chegue de barco ao feixe rosa, recolha quem está na água devagar e volte ao píer.':q.mar?'Entre de barco no feixe vermelho e alcance o esconderijo do outro lado da ilha.':q.nautica?'Entre de barco ou moto aquática no feixe azul e cruze os pontos a tempo.':q.tipo==='apoio'?'Entre no feixe verde e pare dois segundos em cada ponto, a pé ou de veículo.':q.tipo === 'corrida' ? 'Entre de carro no feixe azul e cruze os pontos a tempo.'
  : q.tipo === 'fuga' ? 'Entre no feixe vermelho e alcance o esconderijo sem a polícia na cola.'
  : 'Entre no feixe amarelo e leve o carro indicado sem bater.';
const marcadores = { tesouro:'T', resgate:'R', apoio:'A', corrida: 'C', fuga: 'F', entrega: 'E' };
const total = m => MISSOES.filter(q => m.missoes.feitas[q.id] > 0).length;
function caminho(j,d) {
  if (!d) return [];
  if(j.carro?.e.nautico){const c=j.carro;if(!c.gps||c.gps.d!==d||Math.hypot(c.gps.x-c.x,c.gps.z-c.z)>9)c.gps={d,x:c.x,z:c.z,r:rotaMar(c.x,c.z,d.x,d.z)};return [{x:j.x,z:j.z},...c.gps.r];}
  if(j.carro?.tipo==="aviao"||j.nadando||(fundura(d.x,d.z)>1&&j.x>300))return [{x:j.x,z:j.z},d];
  if (distancia(j,d) < 49 && ve(j.x,j.z,d.x,d.z)) return [{x:j.x,z:j.z},d];
  const pontos = rota(j.x,j.z,d.x,d.z);
  return [{x:j.x,z:j.z},...pontos];
}
function orienta(j,d,cam,rotaAtual) {
  // Ignora a projeção inicial sobre o eixo da avenida enquanto o jogador está na pista.
  const p = rotaAtual.slice(1).find(p=>distancia(j,p)>14) || d;
  const ang = cam - Math.atan2(p.x-j.x,p.z-j.z);
  return Math.atan2(Math.sin(ang),Math.cos(ang));
}
function circulo(g,x,z,r,cor) {
  g.beginPath();g.arc(x,z,r,0,Math.PI*2);
  g.fillStyle=cor;g.fill();g.lineWidth=2.1;g.strokeStyle=FUNDO;g.stroke();
}
function legenda(g,t,x,z,cor,tam,contorno=true) {
  g.font='bold '+tam+'px "Segoe UI",sans-serif';g.textAlign='center';g.textBaseline='middle';
  if (contorno) {g.strokeStyle='#1a0b2cc9';g.lineWidth=3.7;g.lineJoin='round';g.strokeText(t,x,z);}
  g.fillStyle=cor;g.fillText(t,x,z);
}
export class Navegacao {
  constructor(m) {
    this.m=m;this.pin=null;this.pontos=[];this.anterior=null;
    this.canvas=$('cidade');this.painel=$('guia');this.buscador=$('busca');
    this.botoes=MISSOES.map(q=>{
      const btn=document.createElement('button');
      btn.dataset.missao=q.id;
      btn.style.setProperty('--tom',CORES[q.tipo]);
      btn.innerHTML='<i></i><div><b></b><span></span></div><strong></strong>';
      btn.querySelector('i').textContent=marcadores[q.tipo];
      btn.querySelector('b').textContent=q.nome;
      btn.onclick=()=>this.seleciona(q);
      $('roteiro').append(btn);return btn;
    });
    $('limparRota').onclick=()=>this.seleciona(null);
    $('trocaVista').onclick=()=>{this.vista=this.vista==='baia'?'cidade':'baia';this.abrir();};
    this.canvas.onclick=e=>{
      if(m.missoes.ativa)return;
      const r=this.canvas.getBoundingClientRect(),fx=(e.clientX-r.left)/r.width,fz=(e.clientY-r.top)/r.height,[px,pz]=giro.ligado?[fz,1-fx]:[fx,fz];
      let p={x:origem.x+lado*px,z:origem.z+lado*pz};
      const casa=casas.find(c=>distancia(c,p)<22);
      if(casa){this.seleciona({...casa.porta,nome:casa.nome});return;}
      const loja=lojas.find(l=>distancia(l,p)<19);
      if(loja){this.seleciona({...loja.porta,nome:loja.nome});return;}
      const veiculo=m.frota.lista.find(c=>c.fixo && distancia(c,p)<21 && !c.motorista);
      if(veiculo){this.seleciona({x:veiculo.x,z:veiculo.z,nome:veiculo.e.nome});return;}
      const q=MISSOES.find(q=>distancia(q,p)<19);
      if(q){this.seleciona(q);return;}
      if(this.pin&&distancia(this.pin,p)<11){this.seleciona(null);return;}
      p.x=Math.min(LIM.x1-3,Math.max(LIM.x0+3,p.x));
      p.z=Math.min(LIM.z1-3,Math.max(LIM.z0+3,p.z));
      // Destinos no interior de edifícios são deslocados para a via de acesso.
      if(empurrar({...p},1.2,0,true)&&p.x<300)p=naVia(p.x,p.z);
      this.seleciona({...p,nome:bairro(p.x,p.z)});
    };
  }
  resumo(){return total(this.m)+' de '+MISSOES.length+' missões concluídas';}
  seleciona(q){
    if(this.m.missoes.ativa||this.m.vidaUrbana.trabalho)return;
    this.m.vidaUrbana.guiando=false;
    this.pin=q;this.abrir();
  }
  destino(){return this.m.missoes.destino()||this.m.vidaUrbana.destino()||this.pin;}
  abrir(){
    if(!this.vista||$('atlas').dataset.novo!=='0')this.vista=this.m.jogador.x>330?'baia':'cidade';
    $('atlas').dataset.novo='0';origem=VISTAS[this.vista];
    texto($('trocaVista'),this.vista==='baia'?'Ver a cidade':'Ver a baía e a ilha');
    const {missoes:ms,jogador:j}=this.m,ativa=ms.ativa,d=this.destino(),q=ativa?.q||d||this.pin;
    $('concluidas').textContent=total(this.m)+' / '+MISSOES.length;
    this.botoes.forEach((btn,i)=>{
      const v=MISSOES[i],feita=ms.feitas[v.id]>0;
      btn.disabled=!!ativa||!!this.m.vidaUrbana.trabalho;
      btn.setAttribute('aria-pressed',String(v===q));
      const marca=ms.marca(v);
      btn.querySelector('span').textContent=ROTULO[v.tipo]+' · '+Math.round(distancia(j,v))+' m'+(feita?' · ✓ '+(marca||'Concluída'):'');
      btn.querySelector('strong').textContent=real(v.premio);
    });
    const info=$('destino');
    texto(document.querySelector('#atlas footer em'),ativa
      ? 'Jogo pausado. Volte para continuar a missão.'
      : 'Selecione uma missão ou marque um ponto no mapa.');
    const recorde=q?.id&&ms.marca(q);
    info.querySelector('b').textContent=(ativa?'Missão em andamento':d?q.nome:'Explore a cidade')+(recorde?' · Melhor marca '+recorde:'');
    info.querySelector('p').textContent=ativa?ativa.q.nome+' · '+Math.round(distancia(j,d))+' m até o objetivo.'
      :q?.id?instrucao(q):d?.dica?d.dica:d?'Destino marcado a '+Math.round(distancia(j,d))+' m.':'Escolha uma missão ou toque na cidade para traçar a rota.';
    $('limparRota').hidden=(!this.pin&&!this.m.vidaUrbana.guiando)||!!ativa;
    this.desenha(d,q);
  }
  desenha(d,q){
    const {jogador:j,hud,frota}=this.m,ctx=this.canvas.getContext('2d'),s=this.canvas.width/lado;
    ctx.save();ctx.scale(s,s);ctx.translate(-origem.x,-origem.z);
    ctx.fillStyle=FUNDO;ctx.fillRect(origem.x,origem.z,lado,lado);
    ctx.drawImage(hud.base,-930,-550,2180,1100);
    const meio=origem.x+lado/2;
    legenda(ctx,'⌂  Casas    L  Lojas    M  Motos    C  Carros    B  Barcos    ✈  Aviões',meio,-591,'#7affd9',33,false);
    legenda(ctx,'C   /   Celular para viagens e história',meio,586,'#ffd575',32,false);
    for(const [t,x,z] of [['ENSEADA DOS VENTOS',-225,-432],['PARQUE DA SERRA',-207,414],['AEROPORTO',-785,93],['JARDIM DOS IPÊS',-540,-180],['VILA DO TRILHO',-365,89],['PORTO NORTE',-118,-272],['CENTRO',-48,-101],['VILA MARESIA',-107,179],['BAIXADA',125,-184],['ORLA ART DÉCO',213,18],['PRAIA CORAL',323,202],['MARINA CORAL',440,-44],['PONTE DO SOL',480,296],['VILA DAS GARÇAS',845,196],['MORRO DO MIRANTE',806,70],['PRAIA DO SOSSEGO',800,392],['BAÍA CORAL',560,-230],['MAR ABERTO',1010,-300]]){
      ctx.save();ctx.translate(x,z);if(x===323)ctx.rotate(-Math.PI/2);
      legenda(ctx,t,0,0,'#f4def5',16);ctx.restore();
    }
    for(const c of frota.lista){
      if(c.destruido||c===j.carro)continue;
      if(c.tipo==='policia'&&c.motorista==='npc')circulo(ctx,c.x,c.z,4,'#ff537d');
      else if(!c.motorista&&c.vida>0)circulo(ctx,c.x,c.z,3.65,'#76ffd3');
    }
    if(d){
      ctx.beginPath();ctx.lineJoin=ctx.lineCap='round';
      caminho(j,d).forEach((p,i)=>i?ctx.lineTo(p.x,p.z):ctx.moveTo(p.x,p.z));
      ctx.strokeStyle=FUNDO;ctx.lineWidth=8;ctx.stroke();ctx.strokeStyle=GPS;ctx.lineWidth=4.5;ctx.stroke();
    }
    for(const h of casas){circulo(ctx,h.x,h.z,17,this.m.moradia.tem(h)?'#ffc566':'#fff6ed');legenda(ctx,'⌂',h.x,h.z-1,FUNDO,25,false);}
    for(const l of lojas){circulo(ctx,l.x,l.z,13,'#39ffc6');legenda(ctx,'L',l.x,l.z,FUNDO,17,false);}
    for(const c of frota.lista)if(c.fixo&&!c.destruido&&!c.motorista){
      circulo(ctx,c.x,c.z,14,'#f5edff');legenda(ctx,c.e.nautico?'B':c.e.duas?'M':c.tipo==='aviao'?'✈':'C',c.x,c.z,FUNDO,18,false);
    }
    for(const v of MISSOES){
      if(v===q&&!this.m.missoes.ativa)circulo(ctx,v.x,v.z,19.5,GPS);
      circulo(ctx,v.x,v.z,14,CORES[v.tipo]);
      legenda(ctx,marcadores[v.tipo],v.x,v.z+.33,FUNDO,17,false);
    }
    if(d&&!d.id){circulo(ctx,d.x,d.z,9,GPS);circulo(ctx,d.x,d.z,2.5,FUNDO);}
    ctx.translate(j.x,j.z);ctx.rotate(Math.PI-(j.carro||j.p).a);
    ctx.beginPath();ctx.moveTo(0,-13);ctx.lineTo(10,10);ctx.lineTo(0,6);ctx.lineTo(-10,10);ctx.closePath();
    ctx.fillStyle='white';ctx.fill();ctx.strokeStyle=FUNDO;ctx.lineWidth=2.5;ctx.stroke();ctx.restore();
  }
  passo() {
    const {jogador:j,missoes:ms,policia:p,camera:cam}=this.m,ativa=ms.ativa;
    if(ativa)this.pin=null;
    if(this.pin&&!this.pin.id&&distancia(j,this.pin)<7){this.pin=null;this.m.hud.dica('Você chegou ao destino');}
    // Uma tentativa mal sucedida deixa o ponto de partida marcado para o retorno.
    if(this.anterior&&!ativa&&this.vitorias===(ms.feitas[this.anterior.id]||0))this.pin=this.anterior;
    this.anterior=ativa?.q||null;
    if(ativa)this.vitorias=ms.feitas[ativa.q.id]||0;
    this.buscador.hidden=!p.estrelas||j.estado==='fim';
    if(!this.buscador.hidden){
      const preso=p.preso>.15;
      const progresso=preso?p.preso/(j.carro?2.6:1.5):p.oculto/7;
      texto(this.buscador.firstElementChild,preso?'Risco de prisão':p.visto?'Em perseguição':'Busca · −1 ★ em '+Math.max(1,Math.ceil(7-p.oculto))+' s');
      this.buscador.classList.toggle('perigo',preso||p.visto);
      this.buscador.lastElementChild.hidden=p.visto&&!preso;
      this.buscador.querySelector('i').style.width=Math.round(Math.min(1,progresso)*100)+'%';
    }
    const d=this.destino();
    this.pontos=caminho(j,d);
    this.inicio ??= this.m.tempo;
    const sugere=!j.carro?.fixo&&!this.m.vidaUrbana.interior()&&!d&&!total(this.m)&&!p.estrelas&&this.m.tempo-this.inicio<35;
    this.painel.hidden=(!d&&!sugere)||j.estado==='fim'||ativa?.espera>0;
    this.painel.classList.toggle('emMissao',!!ativa);
    if(this.painel.hidden)return;
    const alvo=d||MISSOES[0],r=Math.round(distancia(j,alvo));
    const ang=orienta(j,alvo,cam.a,d?this.pontos:caminho(j,alvo));
    this.painel.firstElementChild.style.transform='rotate('+ang+'rad)';
    const corrida=alvo.tipo==='corrida'&&!j.carro,barco=alvo.nautica||alvo.mar||alvo.tipo==='resgate';
    const nome=ativa?'Objetivo':alvo.nome;
    texto(this.painel.querySelector('b'),nome+' · '+r+' m');
    texto(this.painel.querySelector('span'),ativa?'':alvo.dica?alvo.dica:corrida||(barco&&!j.carro?.e.nautico&&alvo.id)?(barco?'Vá de barco: há barcos nos píeres':'Pegue um carro para correr'):alvo.id?'Entre no feixe '+({tesouro:'laranja',resgate:'rosa',apoio:'verde',corrida:'azul',fuga:'vermelho',entrega:'amarelo'}[alvo.tipo]):'Destino marcado');
  }
}
