import { casas } from 'jogo/imoveis.js';
import { V } from 'jogo/malha.js';
import { limitar, amortece, difAng } from 'jogo/base.js';
import { perto, alturaChao, LIM, lojas } from 'jogo/mapa.js';

const preto=0x181726, branco=0xfff3de, cromo=[.18,.86,0], aceso=[.25,0,2.7], tinta=[.22,.4,0];
export function moto(m,v,e,cor,tipo) {
  const tubo=(a,b,r,c)=>m.tubo(V(...a),V(...b),r,r,c,cromo,9);
  for(const s of [-1,1]){
    const x=s*.14;
    tubo([x,.33,.78],[x,1.15,.49],.046,0xd5bd84);
    tubo([x,.33,-.78],[x,.38,.1],.05,0x484056);
    tubo([x,.34,-.78],[x,.77,-.44],.033,cor);
    tubo([x,.4,.1],[x,.87,-.39],.042,cor);
    tubo([x,1.09,.52],[s*.42,1.1,.41],.032,preto);
    tubo([s*.36,1.1,.42],[s*.42,1.25,.49],.013,preto);
    m.bola(s*.43,1.26,.5,.078,.051,.04,preto);
    m.bola(x,1,.7,.04,.03,.04,0xffbb24,aceso);
  }
  m.caixa(0,.23,0,.39,.45,.62,preto,cromo,{baixo:true});
  for(let j=0;j<5;j++)m.caixa(0,.34+j*.055,.05,.426,.022,.37,0x948698,cromo);
  tubo([.23,.31,.2],[.23,.42,-.84],.074,0x71687a);
  m.bola(0,.75,.16,.258,.222,.365,cor,tinta,12);
  m.bola(0,.73,-.41,.22,.11,.46,preto);
  m.bola(0,.72,-.7,.197,.135,.35,cor,tinta);
  m.caixa(0,.76,-1,.26,.055,.062,0xff233a,aceso);
  m.bola(0,.97,.62,.195,.218,.139,cor,tinta);
  m.bola(0,.98,.739,.14,.089,.045,0xffe4a9,aceso);
  v.bola(0,1.17,.61,.18,.19,.05,0x354562);
  if(tipo==='trilha'){
    m.caixa(0,.84,.84,.26,.075,.58,cor,tinta,{afina:.1});
    m.caixa(0,.79,-.68,.39,.14,.82,preto);
    m.caixa(0,.91,-.86,.59,.36,.46,0x272b39,cromo,{baixo:true});
    m.caixa(0,1.22,-.86,.64,.075,.51,0x7e8b97,cromo);
    for(const s of [-1,1]){
      m.caixa(.296*s,1,-.86,.04,.14,.3,cor);
      m.caixa(.39*s,1.1,.52,.21,.077,.105,cor);
      tubo([s*.167,.37,.76],[s*.167,1.1,.53],.037,0xedd265);
    }
  }else if(tipo==='pista'){
    for(const s of [-1,1]){
      m.bola(s*.197,.624,.325,.172,.342,.334,cor,tinta,12);
      m.bola(s*.202,.969,.561,.151,.155,.278,cor,tinta,12);
      m.caixa(s*.215,1,.804,.162,.049,.061,0xacf6ff,aceso);
      m.caixa(s*.232,.45,-.73,.083,.089,.57,preto,cromo);
      for(let i=0;i<3;i++)m.caixa(s*.36,.55+i*.055,.32-i*.028,.016,.022,.14,preto);
    }
    m.caixa(0,.265,.09,.51,.125,.69,cor,tinta);
    m.bola(0,.84,-.83,.21,.12,.28,cor,tinta);
    v.bola(0,1.176,.61,.246,.228,.114,0x263046);
  }
}
export function aviao(m,v,e,cor) {
  m.bola(0,1.18,0,.75,.7,3.85,branco,tinta,18,12);
  m.bola(0,1.22,2.55,.62,.58,1.17,cor,tinta,14);
  v.bola(0,1.69,.69,.64,.67,1.43,0x49698b,tinta,16,10);
  m.caixa(0,1.13,-3.27,.2,1.67,1.26,cor,tinta,{baixo:true,afina:.59});
  m.caixa(0,1.24,-3.1,4.4,.12,1.09,branco,tinta,{baixo:true,afina:.1});
  for(const s of [-1,1]){
    m.bola(s*2.83,1.12,.2,3.3,.151,1.01,cor,tinta,16,8);
    m.caixa(s*4.82,1.04,.2,.32,.169,1.43,branco,tinta,{baixo:true});
    m.bola(s*6,1.17,.19,.105,.079,.112,s>0?0xff3030:0x1dff9a,aceso);
    m.tubo(V(s*.36,.91,0),V(s*1.19,.28,-.25),.092,.06,preto);
    m.em(s*1.19,.255,-.25,0,0,Math.PI/2).cilindro(0,-.086,0,.255,.255,.172,preto,undefined,14);m.solta();
    m.tubo(V(s*.62,1.22,1.7),V(s*.35,1.24,-3.01),.067,.044,cor,tinta);
  }
  m.tubo(V(0,.79,2.2),V(0,.23,2.2),.06,.06,preto);
  m.em(0,.208,2.2,0,0,Math.PI/2).cilindro(0,-.075,0,.21,.21,.15,preto,undefined,12);m.solta();
  m.bola(0,1.19,3.69,.22,.22,.34,preto);
}

// Voo assistido. Com potência mantida o avião ganha altura. Em neutro mantém o nível.
// Na aproximação automática, intercepta o eixo da pista antes de iniciar a descida.
export function voar(frota,c,k,dt) {
  const ar=c.noAr, motor=c.vida>0 && c.motorista;
  let v=Math.hypot(c.vx,c.vz),dir=k.dir,gas=motor?k.acel:0;
  const auto=motor && c.pousar;
  if(auto){
    const alvo=c.aproxima?{x:-800,z:225}:{x:-800,z:-190};
    if(c.aproxima && Math.hypot(c.x+800,c.z-225)<55)c.aproxima=false;
    dir=-limitar(difAng(c.a,Math.atan2(alvo.x-c.x,alvo.z-c.z))*2.7,-1,1);
    gas=0;
  }
  const freio=!ar && (k.freioMao || gas<0 || !motor || auto);
  const alvoV=auto?(ar?(c.aproxima?34:25):0):gas>0?(k.nitro?69:53):ar?(gas<0?23:39):0;
  v+=limitar(alvoV-v,-(freio?18:ar?9:3)*dt,(motor?12:0)*dt);
  c.dir+=(dir-c.dir)*amortece(6,dt);
  let w=-c.dir*(ar?Math.min(1.35,47/Math.max(v,1)):Math.min(1.1,v*.19));
  if(ar && !auto){
    // Inicia uma curva para o interior antes de chegar à borda.
    const x=c.x+Math.sin(c.a)*v*1.9,z=c.z+Math.cos(c.a)*v*1.9;
    if(x<LIM.x0||x>LIM.x1||Math.abs(z)>LIM.z1-9){
      w=limitar(difAng(c.a,Math.atan2(-260-c.x,-c.z))*3,-1.65,1.65);
      c.retorno=true;
    }else c.retorno=false;
  }else c.retorno=false;
  c.w+=(w-c.w)*amortece(5,dt);c.a+=c.w*dt;
  const s=Math.sin(c.a),q=Math.cos(c.a);
  c.vx=v*s;c.vz=v*q;c.vf=v;c.vl=0;c.luzFreio=freio;
  c.x=limitar(c.x+c.vx*dt,LIM.x0+5,LIM.x1-5);c.z=limitar(c.z+c.vz*dt,LIM.z0+5,LIM.z1-5);
  if(!ar && v>24 && gas>0 && !freio)c.noAr=true;
  if(c.noAr){
    let alvoY=!motor?-19:auto?limitar(((c.aproxima?125:Math.max(-2,(c.z+62)*.3))-c.y)*1.6,-14,16):gas>0?18:gas<0?-8:0;
    if(v<21)alvoY=-11;
    c.vy+=(alvoY-c.vy)*amortece(3.8,dt);
    c.y=Math.min(162,c.y+c.vy*dt);
    if(c.y===162)c.vy=0;
    const h=Math.max(0,alturaChao(c.x,c.z));
    if(c.y<=h && c.vy<0){
      c.noAr=false;c.y=h;
      if(c.vy < -6 || Math.abs(c.incl)>.55)frota.dano(c,Math.abs(c.vy)*2.2,c.x,c.z,null);
      frota.ev.pouso(c,1,-c.vy);c.vy=0;
    }
  }else{
    c.y=Math.max(0,alturaChao(c.x,c.z));c.vy=0;
    if(auto&&v<.5)c.pousar=false;
  }
  c.arfa+=(Math.atan2(c.vy,Math.max(24,v))*.68-c.arfa)*amortece(4,dt);
  c.incl+=((c.noAr?-c.w*.54:0)-c.incl)*amortece(4,dt);
  // Testa o nariz, fuselagem e pontas das asas contra prédios e obstáculos.
  let impacto=c.y<7 && casas.some(l=>Math.abs(l.x-c.x)<9 && Math.abs(l.z-c.z)<8) || c.y<5.6 && lojas.some(l=>Math.abs(l.x-c.x)<8 && Math.abs(l.z-c.z)<8);
  for (const [l,f] of [[0,3.2],[0,0],[-5.7,.2],[5.7,.2],[-3,.2],[3,.2]]){
    const x=c.x+l*q+f*s,z=c.z-l*s+f*q;
    perto(x,z,.76,b=>{if(c.y+.25<b.alt && x>b.x0-.7&&x<b.x1+.7&&z>b.z0-.7&&z<b.z1+.7)impacto=true;});
  }
  if(impacto && v>0){
    c.x=limitar(c.x-s*(.1+v*dt),LIM.x0+5,LIM.x1-5);c.z=limitar(c.z-q*(.1+v*dt),LIM.z0+5,LIM.z1-5);
    if(v>6)frota.dano(c,v,c.x,c.z,null);
    if(c.noAr){c.a+=Math.PI;c.pousar=false;}else if(motor)c.a+=Math.PI;
    c.vx=c.vz=c.vf=0;
  }
}
