// Comércio, campanha e serviços. O progresso durável é gravado junto com o saldo.
import { passoServico,encerrarServico,alvoServico } from 'jogo/empregos.js';
import * as T from 'three';
import { lojas, alturaChao, alturaMar, empurrar } from 'jogo/mapa.js';
import { distCarro } from 'jogo/veiculos.js';
import { real } from 'jogo/hud.js';

const d=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const perto=(j,tipo)=>j.m.frota.lista.filter(c=>(c.tipo===tipo || tipo==='moto'&&c.e.duas) && c.fixo && c.vida>0)
  .sort((a,b)=>d(a,j)-d(b,j))[0];
const lia=lojas.find(l=>l.ang), arquivo=lojas.find(l=>l.x===-495),
  radio=lojas.find(l=>l.x===45 && l.z===-111);
const texto=(el,s)=>{if(el.textContent!==s)el.textContent=s;};
const ponto=(p,nome,dica)=>({x:p.x,z:p.z,nome,dica,historia:true});
const rotaLoja=(j,l,dica)=>ponto(d(j,l)<10?l.caixa:l.porta,l.nome,dica);
export const capitulos=[
  ['Lia • Café da Lia','O último café','Dani, o Serpa diz que comprou a orla inteira. Meu pai nunca vendeu o café. Tem uma assinatura falsa no contrato. Vem ao balcão, antes que levem as caixas amanhã.'],
  ['Dani • Motofrete','Via de mão dupla','Lia me deu o contrato. Vou levar de moto até o arquivo de Beto, no Jardim dos Ipês. Ele guardou as plantas originais.'],
  ['Beto • Cartógrafo','Papel carbono','Essa rubrica é minha, mas é de outro documento. Entra na loja e vem ao caixa. Vou te mostrar onde estão aterrando a baía.'],
  ['Iara • Pilota','Olhos no céu','Deixei dois Albatrozes no aeroporto. Decole em linha reta e atravesse o arco dourado. A câmera de bordo vai registrar a obra clandestina.'],
  ['Iara • Pilota','Terra firme','Foto recebida. O número da licença na placa é o de uma escola! Pouse no aeroporto e desça do avião. O Serpa já sabe do voo.'],
  ['Lia • Café da Lia','Sinal aberto','Serpa denunciou o avião como roubado. Despiste as viaturas e leve a foto e os papéis ao caixa do nosso ponto de rádio no Centro.'],
  ['Nina • Rádio da Baía','A voz da orla','Tenho as provas. A gente pode abrir os documentos para o bairro ou dar a exclusiva ao jornal. Você decide, Dani.'],
  ['Lia • Café da Lia','Café por conta da casa','A obra foi embargada. A orla fica! Amanhã tem roda de samba e o primeiro café é seu.']
];

export class VidaUrbana {
  constructor(m,cena,s={}) {
    this.m=m;this.etapa=Math.min(7,Math.max(0,s?.etapa|0));this.banco=Math.max(0,s?.banco|0);
    this.final=s?.final==='jornal'?'jornal':s?.final==='bairro'?'bairro':'';
    this.corridas=Math.max(0,s?.corridas|0);this.consertos=Math.max(0,s?.consertos|0);this.entregas=Math.max(0,s?.entregas|0);this.mergulhador=!!s?.mergulhador;this.energia=0;this.assalto=0;this.guiando=false;
    this.bloqueios=lojas.map((_,k)=>Math.min(180,Math.max(0,(s?.bloqueios?.[k]||0)-Date.now())/1000));
    this.anel=new T.Mesh(new T.TorusGeometry(27,1.15,8,64),new T.MeshBasicMaterial({color:0xffd125}));
    this.anel.visible=false;cena.add(this.anel);
    this.sinal=new T.Mesh(new T.OctahedronGeometry(.56),new T.MeshBasicMaterial({color:0xffdf43}));
    this.sinal.visible=false;cena.add(this.sinal);
    this.acao=document.getElementById('acao');this.tocar=false;
    this.acao.onpointerdown=e=>{if(!m.entrada.toque)return;this.acao.setPointerCapture(e.pointerId);this.tocar=true;};
    this.acao.onlostpointercapture=this.acao.onpointercancel=()=>this.tocar=false;
    this.acao.onpointerup=()=>{if(this.tocar && this.assalto<.38)this.usar=true;this.tocar=false;};
  }
  dados(){
    return {etapa:this.etapa,banco:this.banco,final:this.final,entregas:this.entregas,corridas:this.corridas,consertos:this.consertos,mergulhador:this.mergulhador,
      bloqueios:this.bloqueios.map(t=>t>0?Date.now()+t*1000:0)};
  }
  interior(){
    const j=this.m.jogador;
    return lojas.find(l=>Math.abs(l.x-j.x)<8 && Math.abs(l.z-j.z)<8);
  }
  caixa(){
    const l=this.interior(),j=this.m.jogador;
    return j.estado==='pe' && l && d(j,l.caixa)<2.65 ? l:null;
  }
  destino(){
    const j=this.m.jogador,c=j.carro;
    if(this.trabalho?.tipo)return alvoServico(this.trabalho);
    if(this.trabalho)return rotaLoja(j,this.trabalho.loja,'Entrega · '+Math.ceil(this.trabalho.tempo)+' s · E no caixa');
    if(!this.guiando)return null;
    const moto=perto(j,'moto'),aviao=perto(j,'aviao');
    switch(this.etapa){
      case 0:return rotaLoja(j,lia,'A pé · E no balcão para falar com Lia');
      case 1:return c?.e.duas?ponto(arquivo.porta,arquivo.nome,'Chegue de moto ao estacionamento'):ponto(moto||lia.porta,'Pegue uma moto','E ao lado da moto');
      case 2:return rotaLoja(j,arquivo,'Desça e fale com Beto no caixa · E');
      case 3:return c?.tipo==='aviao'?ponto(this.arco(c),'Cruze o arco a 100 m','Segure W desde a largada'):ponto(aviao||{x:-800,z:221},'Embarque no Albatroz','E ao lado do avião');
      case 4:return c?.tipo==='aviao'?ponto({x:-800,z:0},'Pouse no aeroporto','O para pousar · E para sair'):ponto({x:-798,z:221},'Volte ao aeroporto','Encontre Iara na pista');
      case 5:return rotaLoja(j,radio,this.m.policia.estrelas?'Perca a polícia antes de entregar':'E no caixa · entregar provas');
      default:return null;
    }
  }
  arco(c){return {x:c.fixo.x,z:c.fixo.z>0?-80:80};}
  seguir(){
    this.guiando=this.etapa<7;this.m.nav.pin=null;
    this.m.hud.dica(this.etapa===6?'C · Escolha o final em História':capitulos[this.etapa][1]);
  }
  avanca(valor=0){
    if(this.etapa>=7)return;
    this.etapa++;const m=this.m;
    if(valor)m.ganha(valor);
    m.hud.titulo(capitulos[this.etapa][1],(valor?'+'+real(valor)+' · ':'')+'C  /  Mensagem de '+capitulos[this.etapa][0].split(' •')[0]);
    m.som.bipe(true);m.salva();
  }
  conversa(l){
    return this.guiando && (this.etapa===0 && l===lia || this.etapa===2 && l===arquivo || this.etapa===5 && l===radio);
  }
  interagir(l){
    const m=this.m;
    if(this.conversa(l)){
      if(m.policia.estrelas){m.hud.dica('Despiste a polícia primeiro');return;}
      this.avanca(this.etapa===0?120:this.etapa===2?600:900);
      m.abrirCelular('historia');return;
    }
    if(this.trabalho?.loja===l){
      if(m.policia.estrelas){m.hud.dica('Despiste a polícia para entregar');return;}
      const premio=(this.final==="jornal"?330:180)+Math.ceil(this.trabalho.tempo)*3;
      this.entregas++;this.trabalho=null;m.ganha(premio);
      m.hud.resultado(true,'Entrega expressa','Pedido recebido',premio);m.salva();return;
    }
    m.abrirCelular('loja');
  }
  iniciarFrete(){
    const j=this.m.jogador,l=lojas.filter(l=>d(j,l)>210 && d(j,l)<760 && (l.x>440)===(j.x>440));
    if(!l.length)return false;
    this.trabalho={loja:l[Math.floor(Math.random()*l.length)],tempo:125};
    this.m.nav.pin=null;return true;
  }
  viagem(p){
    const m=this.m,j=m.jogador;
    if(j.estado!=='pe'||m.policia.estrelas||m.missoes.ativa||this.trabalho||this.saque||this.guiando && [1,4].includes(this.etapa))return false;
    for(const dx of [0,1,-1,2,-2,3,-3]){
      const q={x:p.x+dx,z:p.z};
      if(empurrar(q,.48,0,true)||m.frota.lista.some(c=>distCarro(c,q.x,q.z)<.65))continue;
      Object.assign(j.p,q,{y:alturaChao(q.x,q.z),a:p.a||Math.PI,vx:0,vz:0,vy:0,vel:0,kx:0,kz:0,chao:true});
      j.semProt=1.2;m.camera.corta(j.p.a);m.nav.pin=null;return true;
    }
    return false;
  }
  passo(dt,i){
    const m=this.m,j=m.jogador,c=j.carro;
    this.energia=Math.max(0,this.energia-dt);
    for(const [k,t] of this.bloqueios.entries())if(t>0)this.bloqueios[k]=Math.max(0,t-dt);
    // Reposição dos veículos especiais perdidos, fora da vista do jogador.
    for(const v of m.frota.lista)if(v.fixo&&!v.motorista){
      if((v.destruido || v.agua || d(v,v.fixo)>(v.e.nautico?14:55)) && d(j,v)>85 && d(j,v.fixo)>28 && !m.visivel(v.x,v.z,170)){
        Object.assign(v,v.fixo,{vx:0,vy:0,vz:0,vf:0,w:0,arfa:0,incl:0,noAr:false,agua:false,vida:v.e.vida,destruido:false,fogo:0,papel:'parado',pousar:false,y:v.e.nautico?-.42:alturaMar(v.fixo.x,v.fixo.z)});
      }
    }
    if(j.estado==='fim'){
      this.assalto=0;this.saque=0;encerrarServico(this);this.acao.hidden=true;this.anel.visible=this.sinal.visible=false;return;
    }
    if(this.saque && this.interior()===this.roubada){m.policia.minimo(2,'Alarme ativo');m.policia.oculto=0;}
    if(this.saque&&!m.policia.estrelas){
      m.ganha(this.saque);m.hud.resultado(true,'Fuga do comércio','Você escapou',this.saque);
      this.saque=0;m.salva();
    }
    if(this.trabalho && (this.trabalho.tempo-=dt)<=0){
      encerrarServico(this,'O prazo acabou. Tente de novo no celular.');
    }
    this.anel.visible=this.guiando && this.etapa===3 && c?.tipo==='aviao';
    if(this.guiando){
      if(this.etapa===1 && c?.e.duas && d(j,arquivo.porta)<21)this.avanca(300);
      else if(this.anel.visible){
        const a=this.arco(c);this.anel.position.set(a.x,100,a.z);
        if(Math.abs(c.z-a.z)<4 && Math.hypot(c.x-a.x,c.y-100)<27){this.avanca(650);this.anel.visible=false;}
      }else if(this.etapa===4 && !c && j.estado==='pe' && j.x<-640){
        this.avanca();m.policia.minimo(2,'Denúncia de Serpa');m.policia.oculto=0;
      }
    }
    const servico=passoServico(m,dt);
    const alvo=this.destino();this.sinal.visible=!!alvo && d(j,alvo)<90 && !this.anel.visible && d(j,alvo)>2.5;
    if(this.sinal.visible){this.sinal.position.set(alvo.x,2.4+Math.sin(m.tempo*3)*.23,alvo.z);this.sinal.rotation.y=m.tempo*2;}
    const l=this.caixa(),k=lojas.indexOf(l);
    let dica='';
    const usar=i.entra || this.usar, casa=m.moradia.perto();
    if(casa && !this.saque){
      this.assalto=0;
      dica=(m.entrada.toque?'Toque':'E')+' · '+casa.nome+(m.moradia.tem(casa)?' · Minha casa':' · '+real(casa.preco));
      if(usar){this.usar=false;i.entra=false;m.abrirCelular('casas');}
    }else if(l){
      const ocupado=this.conversa(l)||this.trabalho?.loja===l;
      if(usar){this.usar=false;i.entra=false;if(!this.saque)this.interagir(l);}
      const espera=this.bloqueios[k];
      const botao=m.entrada.toque?'Toque':'E';
      dica=botao+' · '+(ocupado?'Entregar / falar':'Comprar')+(espera?'   |   Caixa vazio · '+Math.ceil(espera)+' s':this.saque?'':'   |   '+(m.entrada.toque?'Segure':'Segure G')+' para assaltar');
      if((i.assalta || this.tocar) && !espera && !this.saque && !usar){
        this.assalto+=dt;dica='Assaltando  ·  '+Math.min(100,Math.floor(this.assalto/2.4*100))+'%';
        if(this.assalto>=2.4){
          this.assalto=0;this.tocar=false;this.roubada=l;this.saque=430+Math.floor(Math.random()*390);
          this.bloqueios[k]=180;m.alerta(l.x,l.z,65,'tiro',j.p);
          m.policia.minimo(2,'Alarme de '+l.nome);m.policia.oculto=0;m.policia.armado=6;
          m.som.bipe(false);m.salva();
        }
      }else this.assalto=0;
    }else{
      this.assalto=0;
      const dentro=this.interior();
      if(dentro&&!c)dica=dentro.nome+' · Aproxime-se do caixa';
      if(c?.tipo==='aviao'){
        if((i.pousa || this.usar)&&c.noAr){c.pousar=!c.pousar;c.aproxima=true;}
        dica=c.pousar?'Pouso automático · '+(m.entrada.toque?'Toque aqui':'O')+' cancela':c.noAr?(c.retorno?'Curva de segurança':m.entrada.toque?'Toque aqui para pousar':'W subir · S descer · O pousar'):m.entrada.toque?'Segure Subir para decolar · Freio para parar':'W decolar · A/D virar · Espaço frear';
        dica=Math.round(c.y)+' m  |  '+dica;
      }
      if(this.saque)dica='Despiste a polícia para ficar com '+real(this.saque);
      if(!dica && this.guiando && this.etapa===6)dica=(m.entrada.toque?'Celular':'C')+' · História · Escolha o final';
      if(!dica && this.energia)dica='Café · corrida rápida por '+Math.ceil(this.energia)+' s';
    }
    
    if(this.saque && this.interior()===this.roubada)dica='Saia da loja · Alarme ativo';
    this.usar=false;
    if(servico)dica=servico;
    this.acao.hidden=!dica;texto(this.acao,dica);
  }
}
export const paradas=[
  ['Orla • Fagulha',285.5,67,Math.PI],['Café da Lia',258,69.4,-Math.PI/2],['Centro • Rádio',radio.porta.x,radio.porta.z+1,Math.PI],
  ['Jardim dos Ipês',arquivo.porta.x,arquivo.porta.z+1,Math.PI],
  ['Aeroporto • Pista 01',-798,221,Math.PI],['Aeroporto • Pista 19',-750,-221,0],
  ['Terminal • Moto',-643.5,130,Math.PI],
  ['Enseada • Farol',285,-442,Math.PI/2],['Parque da Serra • Campo',-204,360,Math.PI/2],
  ['Marina Coral • Píer',290,-6,Math.PI/2],['Ilha das Garças • Praça',742,232,Math.PI],['Ilha das Garças • Píer',612,230,-Math.PI/2],['Ilha • Praia do Sossego',800,352,0]
];
