import { visual } from 'jogo/corpo.js';
import { alturaChao } from 'jogo/mapa.js';
import { distCarro } from 'jogo/veiculos.js';

const paradas=[
  [279,85,'Calçadão'],[189,-175,'Praça do Sol'],[98,102,'Mercado'],[-81,183,'Vila Maresia'],
  [-369,-87,'Vila do Trilho'],[-549,74,'Jardim dos Ipês'],[-639,149,'Aeroporto'],[8,-270,'Porto Norte']
].map(([x,z,nome])=>({x,z,nome}));
const distancia=(p,q)=>Math.hypot(p.x-q.x,p.z-q.z);
export const nomes={taxi:'Motorista',oficina:'Socorro mecânico'};
export function abrirServico(m,tipo){
  const u=m.vidaUrbana,j=m.jogador;
  if(u.trabalho||u.guiando||m.missoes.ativa||m.policia.estrelas||!nomes[tipo])return false;
  const possiveis=paradas.filter(p=>distancia(j,p)<680 && distancia(j,p)>28)
    .sort((a,b)=>distancia(j,a)-distancia(j,b));
  const origem=possiveis.find(p=>!m.frota.lista.some(c=>distancia(p,c)<5.6))||possiveis.find(p=>tipo==='taxi');
  if(!origem)return false;
  const t={tipo,nome:nomes[tipo],tempo:185,tempoParado:0,origem};
  if(tipo==='taxi'){
    const alvos=paradas.filter(p=>distancia(p,origem)>310 && distancia(p,origem)<880);
    t.fim=alvos[u.corridas%alvos.length];t.passageiro={v:visual(),fase:0,vel:0,visivel:true,chao:true,esc:.98};
  }else{
    t.veiculo=m.frota.criar('sedan',origem.x,origem.z,Math.PI,'parado',0x3994a4);
    Object.assign(t.veiculo,{missao:true,emReparo:true,vida:16});
  }
  u.trabalho=t;m.nav.pin=null;m.som.bipe(true);return true;
}
export function encerrarServico(u,motivo){
  const t=u.trabalho;if(!t)return;
  if(t.veiculo){t.veiculo.missao=false;t.veiculo.emReparo=false;}
  u.trabalho=null;
  if(motivo)u.m.hud.resultado(false,t.nome||'Entrega expressa',motivo);
}
export function alvoServico(t){
  const p=t.veiculo|| (t.embarcou?t.fim:t.origem);
  const dica=t.tipo==='taxi'?(t.embarcou?'Pare para o desembarque':'Pare de carro junto ao passageiro'):'Desça e fique junto ao carro por 4 s';
  return {x:p.x,z:p.z,nome:t.veiculo?'Socorro mecânico':p.nome,dica:dica+' · '+Math.ceil(t.tempo)+' s'};
}
export function cliente(t){
  if(!t?.passageiro)return null;
  const c=t.embarcou;
  if(!c){
    const x=t.origem.x+2.6,z=t.origem.z;
    return Object.assign(t.passageiro,{x,z,y:alturaChao(x,z),a:-Math.PI/2});
  }
  const [ax,ay,az,esc]=c.e.assento,S=Math.sin(c.a),Q=Math.cos(c.a);
  return Object.assign(t.passageiro,{x:c.x-Q*ax+S*az,z:c.z+S*ax+Q*az,y:c.y+ay,a:c.a,sentado:1,banco:true,esc});
}
export function passoServico(m,dt){
  const u=m.vidaUrbana,t=u.trabalho,j=m.jogador,c=j.carro;
  if(!t?.tipo)return '';
  if(m.policia.estrelas){encerrarServico(u,'Chamado cancelado pela perseguição');return '';}
  let msg='',premio=0;
  if(t.tipo==='taxi'){
    if(t.embarcou && (c!==t.embarcou||c.vida<=0)){encerrarServico(u,'Você deixou o passageiro');return '';}
    const perto=distancia(j,t.embarcou?t.fim:t.origem)<7;
    const valido=c&&j.estado==='carro'&&!c.e.duas&&!['policia','aviao'].includes(c.tipo)&&!c.e.nautico;
    const parado=valido&&Math.hypot(c.vx,c.vz)<1.2;
    t.tempoParado=perto && parado?t.tempoParado+dt:0;
    if(perto)msg=!valido?'Use um carro civil':parado?(t.embarcou?'Desembarcando…':'Embarcando…'):'Pare o carro';
    if(t.tempoParado>1.3){
      if(!t.embarcou){t.embarcou=c;t.vida=c.vida;t.tempoParado=0;m.hud.dica('Destino · '+t.fim.nome);}
      else {u.corridas++;premio=450+Math.round(distancia(t.origem,t.fim)*.65)+(c.vida>=t.vida?160:0);}
    }
  }else{
    const v=t.veiculo;
    if(v.destruido||!v.vida||v.agua||v.removido){encerrarServico(u,'O veículo foi perdido');return '';}
    const perto=distCarro(v,j.x,j.z)<2.65;
    t.tempoParado=perto && j.estado==='pe' && j.p.vel<.5?t.tempoParado+dt:0;
    if(perto)msg=c?'Saia do carro para reparar':t.tempoParado?'Reparando · '+Math.floor(t.tempoParado*25)+'%':'Pare ao lado do carro';
    if(t.tempoParado>=4){u.consertos++;v.vida=v.e.vida;v.fogo=0;premio=520+Math.floor(t.tempo);}
  }
  if(premio){
    const ganho=premio+Math.min(250,Math.floor((u.corridas+u.consertos)/3)*50);
    encerrarServico(u);m.ganha(ganho);m.hud.resultado(true,t.nome,'Serviço concluído',ganho);m.salva();return '';
  }
  return msg;
}
