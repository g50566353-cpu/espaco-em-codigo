import * as T from 'three';
import { Malha,V } from 'jogo/malha.js';

// A origem fica no centro da sala. O acesso é sempre pelo sul.
export const casas=[
  ['trilho','Casa do Trilho',-405,-180,1800,0x6baf9c,'Vila do Trilho'],
  ['vila','Casa das Buganvílias',-135,180,3600,0xf0ae65,'Vila Maresia'],
  ['porto','Chalé do Cais',-45,-270,5900,0x829ec9,'Porto Norte'],
  ['sol','Villa Poente',135,0,9200,0xead9c3,'Baixada das Palmeiras'],
  ['vento','Casa dos Ventos',-495,-450,2600,0x74b5c8,'Enseada dos Ventos'],
  ['duna','Vila das Dunas',135,-360,7600,0xeac087,'Enseada dos Ventos'],
  ['serra','Refúgio da Serra',-315,360,4200,0x8da77c,'Parque da Serra'],
  ['ipe','Solar dos Ipês',45,450,10800,0xd88770,'Parque da Serra']
].map(([id,nome,cx,cz,preco,cor,bairro])=>({id,nome,cx,cz,preco,cor,bairro,x:cx+17,z:cz+16,porta:{x:cx+17,z:cz+25,a:Math.PI}}));

export function planta(c,solido){
  const detalhes=[];
  function parte(x,z,w,d,h,tipo){
    const b=solido(c.x+x,c.z+z,w,d,h+.15);
    detalhes.push({x,z,w,d,h,tipo});return b;
  }
  parte(0,-6.85,17,.3,4.5,'parede');
  for(const l of [-1,1]){
    parte(l*8.35,0,.3,14,4.5,'parede');
    parte(l*4.87,6.85,7.26,.3,4.5,'parede');
    parte(l*3.55,10.2,.28,.28,3.4,'pilar');
    parte(l*7.2,11.6,6.1,1.4,1,'jardim');
  }
  c.portao=solido(c.x,c.z+6.85,2.5,.3,4.5);
  parte(-5.7,-4.4,3.25,4.2,.94,'cama');
  parte(4.8,-5.8,6.3,1.1,1.1,'pia');
  parte(5.6,.3,1.6,4.5,1.2,'sofa');
  parte(3,.3,1.35,2.45,.5,'mesa');
  parte(-7.5,2,1,4,2.65,'armario');
  if(Math.abs(c.cz)>325){
    parte(-3.18,-4.41,.21,4.57,3.32,'divisoria');
    parte(-5.86,5.9,3.2,1.06,1.28,'escrivaninha');
    parte(6.97,5.7,2.19,1.35,2.1,'livros');
  }
  c.partes=detalhes;
}

const madeira=0x864528,azul=0x233950,branco=0xfff1db,luz=[.4,.02,1.6],vidro=[.14,.58,.12],base={baixo:true};
function construir(c,cena,mat) {
  const g=new Malha(),b=(...p)=>g.caixa(...p);
  for(const {x,z,w,d,h,tipo} of c.partes){
    const forma=cor=>b(x,0,z,w,h,d,cor);
    switch(tipo){
      case 'parede':forma(c.cor);b(x,0,z,w+.04,.38,d+.05,0x574d4a);break;
      case 'pilar':forma(madeira);b(x,0,z,.5,.61,.5,branco);break;
      case 'jardim':
        b(x,0,z,w,.39,d,0xd4ae86);
        for(let i=-4;i<=4;i++){
          g.bola(x+i*.64,.7,z,.63,.49+.13*Math.sin(i*13),.72,i%2?0x317348:0x516f35,undefined,8,5);
          for(let a=0;a<4;a++)g.bola(x+i*.64+.24*Math.sin(a*3),.93+.19*Math.cos(i+a),z+.5*Math.sin(a*2),.145,.127,.155,c.id==='vila'?0xea2889:0xfbe8c4,undefined,6,4);
        }break;
      case 'cama':
        b(x,0,z,w,.4,d,madeira);b(x,.4,z,w,.32,d,branco);b(x,.72,z+.5,w,.21,d-1,c.cor);
        for(const s of [-1,1])g.bola(x+s*.75,.79,z-1.45,.71,.21,.48,branco);
        b(x,.27,z-2,w,1.25,.18,madeira);break;
      case 'pia':
        forma(madeira);b(x,1.08,z,w+.05,.11,d+.12,branco);
        for(let i=-2;i<3;i++){b(x+i*1.2,.17,z+.56,1.14,.81,.06,c.cor);b(x+i*1.2,.85,z+.6,.4,.04,.06,azul);}
        b(x,1.19,z,1.3,.02,.78,azul);
        g.cilindro(x,1.18,z-.42,.043,.043,.45,0xbbcccf,vidro);break;
      case 'sofa':
        b(x,0,z,w,.51,d,azul);b(x+.65,.4,z,.4,.85,d,azul);
        for(let i=-1;i<=1;i++)b(x-.13,.5,z+i*1.45,1.32,.26,1.42,0x447283);
        for(const s of [-1,1])b(x,.5,z+s*2,w,.44,.33,azul);break;
      case 'mesa':
        b(x,0,z,w-.4,.43,d-.4,azul);b(x,.43,z,w,.07,d,madeira,undefined,base);
        g.cilindro(x,.5,z,.14,.19,.33,branco);g.bola(x,.92,z,.29,.22,.3,0x307550);break;
      case 'divisoria':
        for(let j=-9;j<=9;j++)b(x,0,z+j*.235,w,h,.145,madeira);
        b(x,0,z,w+.13,.51,d,madeira);b(x,3.3,z,w+.13,.12,d,madeira);break;
      case 'escrivaninha':
        b(x,.86,z,w,.1,d,madeira,undefined,base);
        for(const s of [-1,1])b(x+1.34*s,0,z,.14,.86,.89,azul);
        b(x,.96,z+.14,.117,.36,.12,azul);
        b(x,1.194,z+.16,1.26,.76,.09,azul);
        b(x,1.26,z+.09,1.14,.61,.055,0x226790,luz);
        b(x,.96,z-.26,.91,.054,.31,azul);break;
      case 'livros':
        b(x,0,z+.56,w,h,.09,madeira);
        for(let i=0;i<=4;i++){
          b(x,i*.51,z,w,.075,d-.16,madeira);
          if(i<4)for(let j=0;j<11;j++)b(x-.91+j*.178,.078+i*.51,z-.27,.161,.28+.076*Math.cos(j*3+i),.55,[0xc57149,azul,c.cor,branco,0x489a89][(i+j)%5]);
        }
        for(const s of [-1,1])b(x+s*1.05,0,z,.1,h,d-.16,madeira);break;
      case 'armario':
        forma(madeira);for(let i=-1;i<=1;i++)b(x+.51,.1,z+1.3*i,.09,2.42,1.23,0xc7916a);break;
    }
  }
  b(0,0,0,17,.04,14,madeira);
  for(let i=-16;i<=16;i++)g.chapa(i*.48,.052,0,.47,13.45,[0xb28258,0xb9875a,0xb9835a][(i+16)%3]);
  g.chapa(3.3,.057,.3,5,5.3,0x87454d);
  for(const s of [-1,1]){
    g.chapa(3.3+s*2.28,.061,.3,.065,4.95,0xf0c292);
    g.chapa(3.3,.061,.3+s*2.43,4.6,.065,0xf0c292);
    // Pendentes sobre o balcão.
    g.cilindro(4.7+s*1.4,2.75,-5.15,.018,.018,1.75,azul);
    g.cilindro(4.7+s*1.4,2.52,-5.15,.37,.095,.42,0x984324);
    g.bola(4.7+s*1.4,2.5,-5.15,.15,.11,.15,0xffc46d,luz);
    // Arandelas e prateleiras do quarto.
    b(-5.7+s*1.96,.02,-5.94,.58,.58,.7,madeira);
    g.cilindro(-5.7+s*1.96,.57,-5.94,.063,.054,.49,azul);
    g.cilindro(-5.7+s*1.96,1,-5.94,.31,.17,.39,0xffd5a0,luz);
    b(s*1.27,.04,6.92,.11,3.15,.45,0x523121);
    b(s*1.42,0,7.09,.15,3.16,.12,0x552d1c);
  }
  // Azulejos e armários acima da pia.
  for(let i=0;i<16;i++)for(let j=0;j<3;j++)
    b(1.93+i*.395,1.17+j*.38,-6.66,.377,.36,.065,(i+j)%3===0?0x8aa8ae:branco);
  for(let i=0;i<5;i++){
    b(2.39+i*1.21,2.34,-6.42,1.19,1.01,.54,0xb7825f,undefined,base);
    b(2.39+i*1.21,2.38,-6.14,.51,.036,.05,0xe9b167);
    b(2.39+i*1.21,2.302,-6.22,1.12,.04,.16,0xffe7ab,luz);
  }
  b(-.42,1.16,-6.63,3.06,1.96,.16,madeira);b(-.42,1.23,-6.52,2.91,1.82,.09,branco);
  const paisagem=[0xf09b6b,0xfec585,0xffd49a,0x84b2be,0x6594a2,0x477187,0x315369];
  for(let i=0;i<7;i++)b(-.42,1.33+.23*i,-6.46,2.66,.235,.055,paisagem[i],[.67,0,.26]);
  g.bola(-.82,2.21,-6.4,.34,.34,.04,0xffb849,luz,18,9);
  for(let i=0;i<3;i++)g.bola(-.95+i*.55,1.69,-6.39,.77,.16+i*.1,.04,0x28475a);
  for(let i=0;i<5;i++)b(-.97+i*.077,1.44+i*.039,-6.33,.25,.021,.02,0xffc861);
  b(0,3.08,7.12,2.72,.15,.12,madeira);
  g.cilindro(-2.67,0,-5.8,.28,.41,.79,0xce8361);
  for(let i=0;i<17;i++){
    const a=i*2.4;g.em(-2.67,.72,-5.8,a,.22+(i%5)*.26);
    g.bola(0,.63,0,.187,.72,.052,[0x226452,0x357447,0x76a447][i%3]);g.solta();
  }
  if(Math.abs(c.cz)>325){
    if(c.cz>0){
      // Duas águas com telha cerâmica.
      for(const s of [-1,1])for(let i=0;i<19;i++)
        b(s*(.23+.46*i),6.53-i*.11,0,.56,.16,14.94,i%2?0xa94b30:0xb95e3e);
      for(let i=0;i<18;i++)b(0,4.61+i*.11,0,16.8-.91*i,.12,13.8,c.cor);
    }else{
      for(const s of [-1,1]){
        b(0,4.6,6.91*s,17.35,.67,.23,branco);
        b(s*8.43,4.6,0,.23,.67,13.8,branco);
      }
      g.cilindro(-4,4.62,-3,1.56,1.84,1.8,0x386792,undefined,20);
      g.cilindro(-4,6.42,-3,1.94,1.8,.18,azul,undefined,20);
    }
  }
  b(0,4.47,0,17.5,.16,14.6,branco,undefined,base);
  b(0,3.36,8.9,8.1,.24,4.6,madeira,undefined,base);
  b(0,3.1,6.86,2.55,1.4,.35,c.cor);
  for(let i=-6;i<=6;i++)b(i*.59,3.6,8.83,.16,.12,4.7,0x583629);
  for(const s of [-1,1]){
    const x=s*5.31;
    b(x,.8,7.04,4.23,2.27,.14,branco);
    b(x,.94,7.13,3.94,1.99,.07,0x38526a,vidro);
    b(x,.73,7.12,4.65,.13,.52,branco);
    for(let i=-1;i<=1;i++)b(x+i*.98,.91,7.19,.061,2.03,.08,0x241c21);
    b(s*1.61,1.82,7.15,.21,.57,.21,0xffca75,luz);
    for(let i=0;i<5;i++)b(s*(2.12+i*.176),0,7.09,.11,3.37,.2,madeira);
    g.em(0,5.62,s*3.85,0,s*.266).caixa(0,0,0,18.45,.21,8.12,0x983a23,undefined,base);
    for(let j=0;j<14;j++)g.caixa(0,.21,-3.9+j*.6,18.48,.085,.095,0xc15934);
    for(let j=-22;j<=22;j++)g.tubo(V(j*.41,.24,-4.04),V(j*.41,.24,4.04),.081,.081,0xbc5b35,undefined,6);
    g.solta();
    g.tri(V(s*8.42,4.56,-7.16*s),V(s*8.42,6.72,0),V(s*8.42,4.56,7.16*s),c.cor);
    b(s*3.4,4.39,0,1.8,.08,.72,0xffcf87,luz,base);
  }
  for(let i=0;i<7;i++)g.chapa(0,.048,7.46+i*1.46,2.9,1.36,0xe5cdb4);
  const o=new T.Mesh(g.geo(),mat);o.castShadow=o.receiveShadow=true;o.position.set(c.x,.15,c.z);cena.add(o);
  const porta=new T.Mesh(new T.BoxGeometry(2.48,3.1,.31),new T.MeshStandardMaterial({color:madeira}));
  porta.position.set(c.x,1.7,c.z+6.86);porta.castShadow=true;cena.add(porta);
  const ripas=new Malha();
  for(let i=0;i<9;i++)ripas.caixa(0,-1.53+.34*i,.162,2.43,.316,.036,i%2?0x8f5437:0x82492c);
  ripas.caixa(.92,-.68,.235,.065,1.39,.07,0xd9b076,[.28,.71,0]);
  porta.add(new T.Mesh(ripas.geo(),mat));
  const tela=document.createElement('canvas');tela.width=768;tela.height=156;
  const t=tela.getContext('2d'),tex=new T.CanvasTexture(tela);tex.colorSpace=T.SRGBColorSpace;
  const placa=new T.Mesh(new T.PlaneGeometry(5.2,1.06),new T.MeshBasicMaterial({map:tex}));
  placa.position.set(c.x,3.03,c.z+11.28);cena.add(placa);
  c.atualiza=dono=>{
    c.portao.aberto=dono;porta.visible=!dono;
    t.fillStyle='#162f38';t.fillRect(0,0,768,156);t.textAlign='center';
    t.fillStyle='#fff6dc';t.font='bold 60px Arial';t.fillText(c.nome.toUpperCase(),384,69,722);
    t.font='bold 43px Arial';t.fillStyle=dono?'#78ffcc':'#ffcb65';
    t.fillText(dono?'SUA CASA':'VENDE-SE   •   R$ '+c.preco.toLocaleString('pt-BR'),384,131);
    tex.needsUpdate=true;
  };
}
const looks=[
  [0xb53b29,0x26374c,0xffe6c2],[0x194552,0xe7cfae,0xffefdb],[0x252135,0x393347,0xe99028],[0xd4b88c,0x302536,0xf1efe8]
];
export class Moradia{
  constructor(m,cena,mat,s){
    this.m=m;
    for(const c of casas)construir(c,cena,mat);
    this.carregar(s);
  }
  carregar(s={}){
    this.chaves=casas.filter(c=>Array.isArray(s?.chaves)&&s.chaves.includes(c.id)).map(c=>c.id);
    this.base=this.chaves.includes(s?.base)?s.base:null;
    this.roupa=s?.roupa|0;if(!looks[this.roupa])this.roupa=0;
    for(const c of casas)c.atualiza(this.tem(c));
    this.vestir();
  }
  dados(){return {chaves:this.chaves,base:this.base,roupa:this.roupa};}
  tem(c){return this.chaves.includes(c.id);}
  vestir(){
    const [jaqueta,calca,camisa]=looks[this.roupa];
    Object.assign(this.m.jogador.p.v,{jaqueta,calca,camisa,manga:jaqueta,coxa:calca});
  }
  nascimento(){
    const c=casas.find(c=>c.id===this.base);
    if(c)Object.assign(this.m.jogador.p,{x:c.x,z:c.z+2,y:.2,a:Math.PI});
  }
  dentro(){const j=this.m.jogador;return casas.find(c=>Math.abs(j.x-c.x)<8.5&&Math.abs(j.z-c.z)<7);}
  perto(){
    const j=this.m.jogador;if(j.estado!=='pe')return null;
    return this.dentro()||casas.find(c=>Math.hypot(j.x-c.porta.x,j.z-c.porta.z)<4.5);
  }
  comprar(c){
    const j=this.m.jogador,u=this.m.vidaUrbana;
    if(!casas.includes(c)||this.tem(c)||this.m.policia.estrelas||j.dinheiro+u.banco<c.preco)return false;
    const valor=Math.min(j.dinheiro,c.preco);j.dinheiro-=valor;u.banco-=c.preco-valor;
    this.chaves.push(c.id);this.base=c.id;c.atualiza(true);this.m.som.dinheiro();this.m.salva();return true;
  }
}
