import { casas } from 'jogo/imoveis.js';
import * as THREE from 'three';
import { Malha, V } from 'jogo/malha.js';
import { limitar, amortece, difAng } from 'jogo/base.js';
import { perto, alturaChao, fundura, LIM, lojas } from 'jogo/mapa.js';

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
/** Anel de seção de fuselagem: meia largura, base, topo e o quanto o canto é quadrado. */
const secao=(z,w,y0,y1,e=.72,n=18)=>Array.from({length:n},(_,i)=>{const t=i/n*6.28319,s=Math.sin(t),c=Math.cos(t);return V(Math.sign(s)*Math.abs(s)**e*w,(y0+y1)/2-Math.sign(c)*Math.abs(c)**e*(y1-y0)/2,z);});
/** Aerofólio de verdade: bordo de ataque redondo e fuga fina. est = [x, y, z do bordo de ataque, corda, espessura]. */
function asa(m,est,cor,vertical=false){
  const perfil=[[0,0],[.03,.55],[.12,.9],[.3,1],[.55,.78],[.8,.38],[1,.05],[1,-.05],[.8,-.16],[.5,-.34],[.2,-.42],[.05,-.3]];
  m.casco(est.map(([x,y,z,c,h])=>perfil.map(([u,t])=>vertical?V(-t*h,y,z-u*c):V(x,y+t*h,z-u*c)).reverse()),cor,tinta);
}
/** Monomotor de asa alta: cabine envidraçada, montantes, trem com carenagem, flapes e lemes marcados. */
export function aviao(m,v,e,cor) {
  const creme=0xf7f1e8,cinza=0x8f8c9c,fosco=[.75,.05,0];
  const corpo=[[-3.95,.05,1.36,1.5],[-3.5,.13,1.2,1.62],[-2.6,.27,1.0,1.72],[-1.6,.42,.82,1.72],[-.7,.55,.68,1.62],[.2,.6,.62,1.56],[1.2,.6,.6,1.56],[1.95,.58,.62,1.62],[2.6,.55,.68,1.62],[3.15,.47,.76,1.56],[3.5,.33,.88,1.44]];
  m.casco(corpo.map(([z,w,a,b])=>secao(z,w,a,b)),(i,k)=>{const h=Math.abs(k-9);return h>7?cinza:(h===5||h===4)?cor:(i>7&&h<3)?cor:creme;},tinta);
  // Frestas do capô, entradas de ar, escapamento e painel antirreflexo.
  for(const s of [-1,1]){m.bola(s*.2,1.24,3.47,.1,.075,.06,preto,fosco,10,6);m.caixa(s*.555,1.05,2.6,.02,.3,.02,preto,fosco);m.tubo(V(s*.3,.72,2.7),V(s*.36,.56,2.25),.04,.045,0x5c5560,cromo,8);for(let k=0;k<4;k++)m.caixa(s*.545,1.2,2.35+k*.09,.02,.16,.03,preto,fosco);}
  m.casco([[2.05,.4,1.625],[2.75,.34,1.64],[3.3,.2,1.555]].map(([z,w,y])=>[V(w,y-.02,z),V(w*.6,y+.015,z),V(-w*.6,y+.015,z),V(-w,y-.02,z)]),0x23222c,fosco);
  // Cabine: colunas, vidros grandes, painel e bancos.
  const zb=1.98,zt=1.22,yb=1.56,yt=2.25,zr=-.72;
  for(const s of [-1,1]){
    const X=s*.57,Y=s*.5,q=(a,b,c,d)=>{s>0?v.quad(a,b,c,d,0x54788e,tinta):v.quad(b,a,d,c,0x54788e,tinta);};
    q(V(X,yb,1.92),V(X,yb,.62),V(Y,yt,.62),V(Y,yt,1.24));q(V(X,yb,.54),V(X,yb,-.66),V(Y,yt,-.6),V(Y,yt,.54));
    m.tubo(V(X,yb,1.96),V(Y,yt,1.24),.035,.035,creme,tinta,6);m.tubo(V(X,yb,.58),V(Y,yt,.58),.035,.035,creme,tinta,6);m.tubo(V(X,yb,-.7),V(Y,yt,-.62),.05,.05,creme,tinta,6);
    m.caixa(s*.6,.8,.58,.015,.72,.02,cinza,fosco);m.caixa(s*.605,1.36,.28,.03,.04,.15,cinza,cromo,{baixo:true});
    m.caixa(s*.27,.84,.42,.42,.3,.46,0x5a3a30,fosco);m.caixa(s*.27,1.12,.17,.42,.62,.11,0x7a4c3c,fosco,{baixo:true,afina:.12});
    m.em(s*.27,1.36,1.32,0,.5).caixa(0,0,0,.3,.035,.03,preto,fosco,{baixo:true});m.solta();m.tubo(V(s*.27,1.36,1.32),V(s*.27,1.3,1.55),.018,.018,preto,fosco,6);
  }
  v.quad(V(-.55,yb+.04,zb),V(.55,yb+.04,zb),V(.48,yt,zt),V(-.48,yt,zt),0x54788e,tinta);v.quad(V(.55,yb,zr),V(-.55,yb,zr),V(-.48,yt-.03,zr+.1),V(.48,yt-.03,zr+.1),0x54788e,tinta);
  m.tubo(V(0,yb+.04,zb),V(0,yt,zt),.02,.02,creme,tinta,5);
  m.caixa(0,1.2,1.62,1.08,.38,.12,0x2a2833,fosco);for(let k=0;k<6;k++){m.em(-.38+k*.15,1.44,1.555,Math.PI,-Math.PI/2).cilindro(0,0,0,.055,.055,.01,k%2?0xd8ffe8:0xfff0c8,[.3,0,.9],12);m.solta();}
  m.casco([[-2.3,.2,1.6,1.72],[-1.5,.36,1.6,1.92],[-.72,.5,1.5,2.24]].map(([z,w,a,b])=>secao(z,w,a,b,.7)),creme,tinta);
  // Asa única, com diedro, sobre a cabine; montantes, flapes, ailerons e pontas coloridas.
  asa(m,[[-5.7,2.52,.86,1.05,.05],[-5.35,2.51,1.0,1.28,.09],[-3,2.42,1.16,1.55,.13],[-.5,2.32,1.2,1.62,.15],[.5,2.32,1.2,1.62,.15],[3,2.42,1.16,1.55,.13],[5.35,2.51,1.0,1.28,.09],[5.7,2.52,.86,1.05,.05]],(i)=>i===0||i===6?cor:i===1||i===5?creme:creme);
  for(const s of [-1,1]){
    m.tubo(V(s*.56,.86,.62),V(s*3,2.36,.72),.045,.045,creme,tinta,8);m.tubo(V(s*.56,.86,.34),V(s*3,2.36,.1),.034,.034,creme,tinta,8);
    m.caixa(s*1.75,2.375,-.12,2.3,.012,.03,cinza,fosco,{baixo:true});m.caixa(s*4.1,2.46,-.02,2.2,.012,.03,cinza,fosco,{baixo:true});m.caixa(s*2.95,2.42,-.26,.03,.03,.34,cinza,fosco,{baixo:true});
    m.caixa(s*4.2,2.565,.35,1.2,.014,.5,cor,tinta);m.bola(s*5.72,2.53,.5,.05,.05,.14,s>0?0xff3030:0x1dff9a,aceso,8,5);m.bola(s*2.2,2.36,1.13,.12,.07,.06,0xfff4d2,aceso,8,5);
    // Trem principal em lâmina, roda e carenagem em gota.
    m.casco([[.5,.66,.32],[.95,.42,.26],[1.16,.24,.22]].map(([x,y,z])=>{const r=[V(s*x,y+.03,z+.16),V(s*x,y-.03,z+.16),V(s*x,y-.03,z-.16),V(s*x,y+.03,z-.16)];return s>0?r:r.reverse();}),creme,tinta);
    m.em(s*1.2,.245,.22,0,0,Math.PI/2).cilindro(0,-.08,0,.245,.245,.16,preto,fosco,16);m.solta();
    m.casco([[-.55,.02,.3,.34],[-.3,.1,.2,.46],[0,.14,.14,.52],[.25,.13,.16,.48],[.42,.05,.24,.38]].map(([z,w,a,b])=>secao(z+.22,w,a,b,.9,12).map(p=>V(p.x+s*1.2,p.y,p.z))),cor,tinta);
    m.tubo(V(s*.1,1.5,-3.3),V(s*1.0,1.52,-3.3),.02,.02,cinza,cromo,5);
  }
  m.tubo(V(0,.78,2.75),V(0,.24,2.85),.05,.045,cinza,cromo,8);m.em(0,.215,2.85,0,0,Math.PI/2).cilindro(0,-.065,0,.215,.215,.13,preto,fosco,16);m.solta();
  m.casco([[-.42,.02,.28,.32],[-.2,.09,.18,.42],[.05,.11,.14,.46],[.24,.05,.2,.38]].map(([z,w,a,b])=>secao(z+2.85,w,a,b,.9,12)),cor,tinta);
  // Empenagem: estabilizador, deriva enflechada e lemes.
  asa(m,[[-1.75,1.5,-3.0,.62,.03],[-.2,1.5,-2.75,1.05,.06],[.2,1.5,-2.75,1.05,.06],[1.75,1.5,-3.0,.62,.03]],creme);m.caixa(0,1.54,-3.45,3.3,.012,.03,cinza,fosco);
  asa(m,[[0,1.55,-2.2,1.75,.07],[0,2.05,-2.85,1.15,.06],[0,2.95,-3.4,.78,.035]],(i)=>i?cor:creme,true);m.caixa(0,1.72,-3.62,.09,1.15,.02,cinza,fosco);m.bola(0,2.99,-3.75,.04,.05,.06,0xff4040,aceso,6,4);
  m.tubo(V(0,2.44,-.2),V(0,3.0,-.5),.01,.006,preto,cromo,4);
}
/** Hélice de duas pás torcidas, com cone e o disco borrado que aparece com o motor ligado. */
export function helice(mat){
  const g=new THREE.Group(),m=new Malha();
  for(const s of [1,-1])m.casco([[.1,.07,.05,.9],[.4,.1,.035,.65],[.8,.1,.022,.4],[1.08,.05,.012,.28]].map(([r,w,h,a])=>[[1,-1],[-1,-1],[-1,1],[1,1]].map(([i,j])=>{const x=i*w,z=j*h;return V(s*(x*Math.cos(a)-z*Math.sin(a)),s*r,x*Math.sin(a)+z*Math.cos(a));})),(i)=>i===2?0xffc23a:0x26242e,[.4,.3,0]);
  m.casco([[-.06,.2],[.05,.19],[.2,.12],[.3,.02]].map(([z,r])=>Array.from({length:14},(_,i)=>{const t=i/14*6.28319;return V(Math.sin(t)*r,-Math.cos(t)*r,z);})),0xe8e4f0,[.12,.9,0]);
  const disco=new THREE.Mesh(new THREE.CircleGeometry(1.1,32),new THREE.MeshBasicMaterial({color:0xcfc8d8,transparent:true,opacity:.16,depthWrite:false,side:THREE.DoubleSide}));disco.renderOrder=5;
  const pas=new THREE.Mesh(m.suaviza(40).geo(),mat);pas.castShadow=true;g.add(disco,pas);g.position.set(0,1.18,3.56);return g;
}

// Voo assistido. Com potência mantida o avião ganha altura. Em neutro mantém o nível.
// Na aproximação automática, intercepta o eixo da pista antes de iniciar a descida.
export function voar(frota,c,k,dt) {
  const ar=c.noAr, motor=c.vida>0 && c.motorista && !c.agua;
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
    if(c.y<=h && (c.vy<0 || c.y<h-.4)){
      c.noAr=false;c.y=h;
      if(c.vy < -6 || Math.abs(c.incl)>.55)frota.dano(c,Math.abs(c.vy)*2.2,c.x,c.z,null);
      frota.ev.pouso(c,1,-c.vy);c.vy=0;
    }
  }else if(c.x>300 && fundura(c.x,c.z)>.7){
    // Pouso no mar: o motor apaga e o avião fica boiando até ser recolhido.
    c.agua=true;c.pousar=false;c.y+=(-1.05-c.y)*amortece(1.2,dt);c.vy=0;c.vx*=Math.exp(-2.5*dt);c.vz*=Math.exp(-2.5*dt);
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
