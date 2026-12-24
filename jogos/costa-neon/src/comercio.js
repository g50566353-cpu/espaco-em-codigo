import * as T from 'three';
import { Malha, V } from 'jogo/malha.js';
import { lojas } from 'jogo/mapa.js';

const pedra=0x30283f, creme=0xffefd8, metal=0x455370, luz=[.45,0,1.6];
function letreiro(cena,t,x,y,z,a,w,h,cor) {
  const c=document.createElement('canvas'); c.width=768;c.height=128;
  const g=c.getContext('2d');g.fillStyle='#1b1430';g.fillRect(0,0,768,128);
  g.fillStyle=cor;g.textAlign='center';g.font='italic 900 82px Arial';g.fillText(t,384,93,728);
  const tex=new T.CanvasTexture(c); tex.colorSpace=T.SRGBColorSpace;
  const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tex}));
  m.position.set(x,y,z);m.rotation.y=a;cena.add(m);
}
function monta(cena,m,mat) {
  const obj=new T.Mesh(m.geo(),mat);obj.castShadow=obj.receiveShadow=true;cena.add(obj);return obj;
}
export function construirComercio(cena,mat) {
  for(const l of lojas) {
    const m=new Malha(),c=l.cor;
    const box=(...args)=>m.caixa(...args);
    const cafe=l.perfil==='cafe',horta=l.perfil==='horta';
    if(cafe||horta){
      // Toldos de lona, ripado de fundo e iluminação pendente sobre o caixa.
      for(let i=-9;i<=9;i++){
        box(i*.79,3.3,9.22,.79,.13,2.52,i%2?creme:c,undefined,{baixo:true});
        box(i*.79,3.05,10.43,.79,.31,.1,i%2?creme:c);
        box(i*.8,.17,-7.54,.766,4.72,.08,cafe?0x654230:0x2b5a46);
      }
      for(const i of [-2,0,2]){
        m.cilindro(i,2.72,-4.25,.022,.022,2.34,metal);
        m.cilindro(i,2.57,-4.25,.41,.12,.42,0x995027);
        m.bola(i,2.55,-4.25,.22,.12,.22,0xffda98,luz);
      }
    }
    box(0,0,0,16,.04,16,creme);
    for(let x=-7;x<=7;x++)for(let z=-7;z<=7;z++)if((x+z)%2===0)m.chapa(x,.045,z,.99,.99,0xd4c4bc);
    box(0,5,0,16.5,.4,16.5,pedra,undefined,{baixo:true});
    box(0,3.22,7.8,16,1.83,.5,pedra);
    for(const {u,v,w,d,h,tipo} of l.objetos) {
      if(tipo==='estante'&&horta){
        box(u,0,v,w,.68,d,0x8a5634);
        for(let j=-2;j<=2;j++){
          box(u,.68,v+j*1.37,w,.15,1.32,0xc79760);
          for(const s of [-1,1])box(u+s*.58,.74,v+j*1.37,.085,.23,1.31,0xb67b45);
          for(let k=0;k<12;k++){
            const x=u+((k%3)-1)*.307,z=v+j*1.37+(Math.floor(k/3)-1.5)*.306;
            m.bola(x,.945,z,.153,.157,.153,[0xf29d17,0x86bb34,0xd5392a,0xd5bc37,0x77314b][j+2],undefined,7,4);
            m.bola(x+.045,1.096,z,.056,.028,.044,0x385621,undefined,5,3);
          }
        }
      }else if(tipo==='estante'&&cafe){
        box(u,0,v,w,.81,d,0x7f4837);
        for(const s of [-1,1])box(u+s*.55,.15,v,.1,.73,d,0xba764a);
        box(u,.82,v,w+.1,.12,d,creme);
        for(let j=-3;j<=3;j++){
          box(u,.94,v+j*.93,.92,.057,.86,0x61422f);
          for(const s of [-1,1]){
            m.bola(u+s*.197,1.108,v+j*.93,.174,.132,.364,0xe49237);
            for(let i=-1;i<=1;i++)m.bola(u+s*.197,1.227,v+j*.93+i*.14,.093,.012,.031,creme);
          }
        }
        for(const s of [-1,1])box(u+s*.53,.98,v,.046,.07,d,0x607f8a,[.13,.62,.22]);
        for(const t of [-1,1])for(const s of [-1,1])box(u+s*.52,.98,v+t*3.39,.052,.54,.05,metal);
        for(const s of [-1,1])box(u+s*.51,1.47,v,.055,.06,d,metal);
        box(u,1.47,v,.14,.058,d,0x92b4bd,[.16,.59,0],{baixo:true});
      }else if(tipo==='estante'){
        box(u,0,v,.24,h,d,metal);
        for(let j=0;j<4;j++){
          box(u,.13+j*.45,v,w,.09,d,creme);
          for(let k=-6;k<=6;k++)for(const lado of [-1,1]){
            const cor=[0xf05567,0xff943d,0x27b992,0x4f84ea,0xffd53e][(k+7+j)%5];
            box(u+lado*.36,.22+j*.45,v+k*.5,.33,.24,.37,cor);
          }
        }
      }else if(tipo==='balcao'){
        box(u,0,v,w,h,d,0xa25c3e);box(u,h,v,w+.18,.1,d+.2,creme);
        box(u,.84,v+.58,w,.095,.05,c,luz);
        box(u,1.2,v, .65,.34,.45,pedra);box(u,1.31,v+.23,.46,.16,.02,0x36efb2,luz);
      }else{
        box(u,0,v,w,h,d,creme);
        if(tipo==='frente'){
          box(u,.65,v+.2,w-.24,2.36,.06,0x31536c,[.16,.5,.15]);
          for(const s of [-1,0,1])box(u+1.8*s,.68,v+.25,.08,2.32,.1,pedra);
        }
      }
    }
    for(const s of [-1,1]){
      box(1.41*s,0,8,.14,3.32,.12,c,luz);
      box(3.3*s,4.89,0,.36,.1,13,creme,luz,{baixo:true});
      box(5*s,1,-7.48,3,2.75,.28,c);
      for(let k=0;k<3;k++)box(5*s,1.22+k*.86,-7.26,2.4,.56,.18,pedra);
    }
    box(0,3.18,8.35,16,.14,1.5,c,luz,{baixo:true});
    box(0,.05,7.72,2.6,.035,1.6,pedra);
    for(let k=-1;k<=1;k++)box(k*.68,.09,7.72,.4,.02,.075,c,luz);
    // Atendente, avental e viseira.
    m.cilindro(0,0,-5.93,.25,.29,1.44,metal);
    box(0,.92,-5.93,.54,.57,.39,c);
    m.bola(0,1.69,-5.93,.205,.246,.2,0xad6246);
    m.bola(0,1.81,-5.96,.219,.167,.21,pedra);
    box(0,1.80,-5.82,.44,.06,.39,c);
    for(const s of [-1,1]){
      m.bola(.082*s,1.68,-5.74,.025,.025,.025,pedra);
      m.tubo(V(.27*s,1.38,-5.9),V(.32*s,1.22,-5.1),.087,.068,0xad6246);
    }
    const o=monta(cena,m,mat);o.position.set(l.x,.15,l.z);o.rotation.y=l.ang;
    const placa=(t,z,y,w,h)=>letreiro(cena,t,l.x+Math.sin(l.ang)*z,y,l.z+Math.cos(l.ang)*z,l.ang,w,h,'#fff4df');
    placa(l.nome.toUpperCase(),8.09,4.24,10,1.43);
    placa(horta?'HORTA   •   FRUTAS':cafe?'CAFÉ   •   PÃES':'CAIXA   •   ABERTO',-7.43,cafe||horta?3.98:3.17,6,1);
  }
  // Silhuetas atrás da zona jogável, visíveis durante o sobrevoo.
  const serra=new Malha();
  serra.chapa(-780,-1,0,2220,3100,0x367466);
  for(let k=0;k<130;k++){
    const lado=k%2?1:-1, u=Math.sin(k*293.47),v=Math.cos(k*17.33);
    const x=k<96?-1050+Math.floor(k/2)*29:-1060+v*47;
    const z=k<96?lado*(766+u*99):v*605;
    serra.bola(x,-28,z,123+21*u,95+65*v,112+u*11,[0x346b60,0x365669,0x497265,0x396268][k%4],undefined,9,5);
  }
  monta(cena,serra,mat).castShadow=false;
  const p=new Malha();
  p.chapa(-800,.018,0,48,583,0x34354b);
  // Faixa paralela de treinamento e marcações de cabeceira.
  p.chapa(-752,.018,0,29,543,0x524f60);
  for(const s of [-1,1]){
    p.chapa(-752+s*13,.032,0,.3,533,creme);
    for(let k=0;k<6;k++)p.chapa(-762+k*4,.034,s*250,1.8,17,creme);
    for(let k=-2;k<=2;k++)p.chapa(-752+k*5,.03,s*200,2,10,0xd4c1a7);
  }
  for(let z=-224;z<=224;z+=24)p.chapa(-752,.037,z,.46,9,creme);
  for(const s of [-1,1]){
    p.chapa(-800+s*22,.032,0,.45,576,creme);
    for(let z=-286;z<290;z+=12)p.cilindro(-800+s*24,.03,z,.24,.18,.28,0x44deff,luz);
    for(let k=0;k<10;k++)p.chapa(-818+k*4,.034,s*272,2.3,23,creme);
    for(let z=-300;z<310;z+=30)p.chapa(-853,.01,z,46,30,0x548761);
  }
  for(let z=-240;z<=240;z+=24)p.chapa(-800,.035,z,.64,13,creme);
  for(const z of [-135,135])p.chapa(-708,.016,z,136,.28,0xffb72e);
  p.cilindro(-704,0,-87,6,3.6,23,creme);
  p.cilindro(-704,22,-87,5,8,2,metal);
  p.cilindro(-704,24,-87,8,8,3,0x349cb4,[.2,.4,.6]);
  p.cilindro(-704,27,-87,8.6,8.6,.65,creme);
  p.cilindro(-704,27,-87,.16,.1,6,pedra);p.bola(-704,33,-87,.5,.5,.5,0xff3254,luz);
  for(const z of [-180,0,180]){
    p.caixa(-675,10.2,z,49,1,53,metal);
    for(const s of [-1,1])p.caixa(-675,11.23,z+s*23,49,.3,.4,0x23eaff,luz);
  }
  monta(cena,p,mat);
  letreiro(cena,'AEROPORTO DO FAROL',-650.8,7,0,Math.PI/2,32,4,'#5dffea');
  letreiro(cena,'TERMINAL   01',-699.3,7,0,-Math.PI/2,21,3,'#ffe197');
}
