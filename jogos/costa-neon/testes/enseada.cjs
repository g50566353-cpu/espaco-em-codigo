// Cobertura específica da expansão. Aproxima o jogador dos pontos de interesse e usa os controles reais.
require('./atual.cjs');
const {chromium}=require('playwright');
const path=require('node:path'),{pathToFileURL}=require('node:url'),assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({channel:process.env.CANAL,headless:true});
 try{
  const p=await b.newPage({viewport:{width:1140,height:660}});
  const erros=[];
  p.on('pageerror',e=>erros.push(e.message.slice(0,120)));
  p.on('console',e=>{if(e.type()==='error')erros.push(e.text().slice(0,130));});
  const foto=async n=>{if(process.env.FOTOS){await p.waitForTimeout(300);await p.screenshot({path:path.join(process.env.FOTOS,'x-'+n+'.jpg')});}};
  await p.goto(pathToFileURL(path.resolve(__dirname,'../COSTA-NEON.html')).href+'?aparelho=computador');
  await p.waitForFunction(()=>window.__jogo);
  await p.evaluate(async()=>{
    const {m,passo,desenha}=__jogo;
    __jogo.congela();m.entrada.prende=()=>{};__jogo.nivel(1);__jogo.jogar();
    const {casas}=await import('jogo/imoveis.js'),{lojas,ve,empurrar}=await import('jogo/mapa.js');
    const {paradas}=await import('jogo/vida_urbana.js');
    const j=m.jogador,h=m.moradia;
    j.dinheiro=75000;
    for(const [,x,z,a] of paradas.slice(7))if(!m.vidaUrbana.viagem({x,z,a}))throw Error('Parada bloqueada');
    window.pos=(x,z,a=Math.PI,i=.16)=>{
      if(j.carro)j.sair(true);
      Object.assign(j.p,{x,z,a,vel:0,vx:0,vz:0,y:__jogo.alturaChao(x,z)});
      j.trocou=0;m.camera.corta(a);m.camera.i=i;passo(4);desenha();
    };
    window.casas=casas;window.lojas=lojas;
    if(casas.length!==8||lojas.length!==30)throw Error('Inventário');
    for(const c of casas.slice(4)){
      if(!h.comprar(c))throw Error('Compra '+c.nome);
      pos(c.porta.x,c.porta.z);passo(65,{y:1});
      if(h.dentro()!==c)throw Error('Entrada '+c.nome);
    }
    const l=lojas[14],P=m.policia;
    pos(l.x,l.z);
    const v=m.frota.criar('policia',l.x+10,l.z,0);
    P.recruta(v);P.define(2);P.t=99;P.passo(1/60);
    if(v.ve||ve(l.x,l.z,v.x,v.z))throw Error('Viatura enxerga através da parede');
    v.x=l.x;v.z=l.z+11;v.vejo=0;P.passo(1/60);
    if(!v.ve||!P.visto)throw Error('Não reconheceu pela porta');
    P.soltaTodos();m.frota.remover(v);
    for(const c of m.frota.lista.filter(c=>c.fixo)){
      const q={x:c.x,z:c.z};
      if(empurrar(q,c.r,c.y))throw Error('Vaga bloqueada '+c.tipo);
    }
    pos(284,-439,1.88,-.23);
  });
  console.log('OK casas, duas paradas, vagas e linha de visão');
  await foto('farol5');
  for(const tipo of ['compacto','utilitario','gt','pista','trilha']){
    await p.evaluate(tipo=>{
      const {m,passo,desenha}=__jogo,j=m.jogador;
      const c=m.frota.lista.find(c=>c.fixo&&c.tipo===tipo);
      pos(c.x+Math.cos(c.a)*1.65,c.z-Math.sin(c.a)*1.65,c.a);
      passo(1,{entra:true});passo(37);
      if(j.carro!==c)throw Error('Embarque '+tipo+' '+j.estado);
      m.camera.corta(c.a+.78);passo(1);desenha();
    },tipo);
    await foto(tipo+'5');
    const velocidades=await p.evaluate(()=>{
      const {m,passo}=__jogo,c=m.jogador.carro;
      passo(56,{y:1});const v=c.vf;passo(50,{y:-1});const fim=c.vf;
      if(v<6||fim>3||!Number.isFinite(fim))throw Error(c.tipo+' '+v+' '+fim);
      passo(14);passo(1,{entra:true});passo(55);
      if(m.jogador.carro)throw Error('Saída '+c.tipo);
      return [v,fim].map(n=>n.toFixed(1));
    });
    console.log('OK',tipo,velocidades);
  }
  await p.evaluate(()=>{const c=casas.at(-1);pos(c.x,c.z+2,Math.PI+.36);});
  await foto('solar5');
  for(const n of [14,15]){
    await p.evaluate(n=>{const l=lojas[n];pos(l.x,l.z+2,Math.PI+.46);},n);
    await foto('loja5-'+n);
    await p.evaluate(n=>{const l=lojas[n];pos(l.x,l.z-2.7);__jogo.passo(1,{entra:true});},n);
    const item=p.locator('#apps button').first();
    assert.match(await item.innerText({timeout:4000}),n===14?/broa/:/Vitamina/);
    await item.click();
  }
  await p.keyboard.press('m');await foto('atlas5');
  assert.deepEqual(erros,[]);console.log('OK compras locais e console limpo');
 }finally{await b.close();}
})().catch(e=>{console.error(e.message.slice(0,350));process.exitCode=1;});
