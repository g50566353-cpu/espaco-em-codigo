// O robô encurta viagens para isolar as interações, colisões e transições de estado.
require('./atual.cjs');
const {chromium}=require('playwright');
const path=require('node:path'),{pathToFileURL}=require('node:url'),assert=require('node:assert/strict');
(async()=>{
  const b=await chromium.launch({channel:process.env.CANAL,headless:true});
  try{
    const p=await b.newPage({viewport:{width:1080,height:630}});
    const erros=[];
    p.on('pageerror',e=>{erros.push(e.message.slice(0,110));console.log(erros.at(-1));});
    p.on('console',e=>{if(e.type()==='error')erros.push(e.text().slice(-270));else if(e.type()==='log')console.log(e.text().slice(0,150));});
    await p.addInitScript(()=>{if(!localStorage.getItem('costa-neon'))localStorage.setItem('costa-neon',JSON.stringify({dinheiro:1600,cidade:{banco:200},feitas:{c1:1}}))});
    const foto=async n=>{await p.waitForTimeout(320);if(process.env.FOTOS)await p.screenshot({path:path.join(process.env.FOTOS,'x-'+n+'.jpg')});};
    await p.goto(pathToFileURL(path.resolve(__dirname,'../COSTA-NEON.html')).href+'?aparelho=computador');
    const inicia=async()=>{await p.waitForFunction(()=>window.__jogo);await p.evaluate(()=>{__jogo.congela();__jogo.m.entrada.prende=()=>{};__jogo.nivel(1);});await p.click('#jogar');};
    await inicia();
    await p.evaluate(async()=>{
      const {casas}=await import('jogo/imoveis.js');
      const {m,passo,desenha}=__jogo,j=m.jogador,h=m.moradia;
      for(const c of casas){
        if(!c.portao)throw Error(c.nome+' sem porta');
        Object.assign(j.p,c.porta,{y:.15,vel:0});m.camera.corta(Math.PI);
        passo(90,{y:1});if(h.dentro())throw Error('Porta trancada atravessada');
      }
      Object.assign(j.p,{x:casas[0].x,z:casas[0].z+16,y:.15,vel:0,a:Math.PI});
      m.camera.corta(Math.PI);passo(7);desenha();
    });
    await foto('moradia');
    const clique=txt=>p.getByRole('button',{name:txt,exact:true}).click({timeout:4000});
    const app=async nome=>{await p.keyboard.press('c');await p.click('[data-app='+nome+']',{timeout:3500});};
    await app('casas');await clique('Comprar por R$ 3.600');assert.match(await p.innerText('#notificacao'),/Faltam/);
    await clique('Comprar por R$ 1.800');await clique('Confirmar compra');await p.keyboard.press('c');
    await p.evaluate(()=>{
      const {m,passo,desenha}=__jogo,j=m.jogador,h=m.moradia;
      if(j.dinheiro||m.vidaUrbana.banco||h.base!=='trilho')throw Error('Compra');
      passo(165,{y:1,corre:true});passo(30);desenha();
      if(!h.dentro())throw Error('Porta da casa comprada');
      j.vida=62;passo(1,{entra:true});
    });
    await clique('Descansar e recuperar a vida');await p.evaluate(()=>{if(__jogo.m.jogador.vida!==100)throw Error('Descanso');__jogo.desenha();});
    await foto('sala');await app('casas');await clique('Trocar roupa');await p.reload();await inicia();
    await p.evaluate(()=>{
      const h=__jogo.m.moradia;if(h.dentro()?.id!=='trilho'||h.roupa!==1||!__jogo.m.missoes.feitas.c1)throw Error('Restauração');
      console.log('OK compra, saldo, interiores, guarda-roupa e início salvo');
    });
    await app('frete');await foto('trabalho');await clique('Aceitar conserto');
    await p.evaluate(()=>{
      const {m,passo,desenha}=__jogo,u=m.vidaUrbana,j=m.jogador,c=u.trabalho.veiculo;
      Object.assign(j.p,{x:c.x+1.9,z:c.z,vel:0,y:.15});passo(70);desenha();
    });
    await foto('mecanico');
    await p.evaluate(()=>{
      const {m,passo}=__jogo;passo(210);
      if(!m.vidaUrbana.consertos||m.jogador.dinheiro<520)throw Error('Reparo');
      console.log('OK mecânico');
    });
    await app('frete');await clique('Aceitar corrida');
    await p.evaluate(()=>{
      const {m,passo,desenha}=__jogo,u=m.vidaUrbana,j=m.jogador,t=u.trabalho;
      const c=m.frota.criar('taxi',t.origem.x,t.origem.z,Math.PI);j.entrar(c);passo(170);desenha();
      if(!t.embarcou)throw Error('Embarque');console.log('OK passageiro');
    });
    await foto('taxi');
    await p.evaluate(()=>{
      const {m,passo}=__jogo,u=m.vidaUrbana,j=m.jogador;
      const c=j.carro,fim=u.trabalho.fim;
      for(const outro of [...m.frota.lista])if(outro!==c&&Math.hypot(outro.x-fim.x,outro.z-fim.z)<6)m.frota.remover(outro);
      Object.assign(c,{x:fim.x,z:fim.z,vx:0,vz:0});passo(105);
      if(!u.corridas||u.trabalho)throw Error('Desembarque');console.log('OK corrida paga');
      j.sair(true);m.frota.remover(c);
    });
    await app('frete');await clique('Aceitar corrida');
    await p.evaluate(async()=>{
      const {MISSOES}=await import('jogo/missoes.js');
      const {m,passo}=__jogo,u=m.vidaUrbana,j=m.jogador,M=m.missoes;
      u.trabalho.tempo=.005;passo(2);if(u.trabalho)throw Error('Expiração');
      for(const q of MISSOES.slice(6,12)){
        m.policia.soltaTodos();M.pausa=0;M.saiu=true;
        if(j.carro)j.sair(true);
        Object.assign(j.p,{x:q.x,z:q.z,y:.15,vel:0});j.semProt=100;
        if(q.tipo==='corrida'){j.entrar(m.frota.criar('esportivo',q.x,q.z,Math.PI));passo(72);}
        passo(3);if(M.ativa?.q!==q)throw Error('Ativação '+q.id);
        if(q.tipo==='corrida')passo(189);
        if(q.tipo==='entrega'){j.entrar(M.ativa.carro);passo(72);}
        const pontos=q.pontos||[q.fim];
        for(const [x,z] of pontos){
          const v=j.carro||j.p;
          for(const c of [...m.frota.lista])if(c!==v&&Math.hypot(c.x-x,c.z-z)<9)m.frota.remover(c);
          Object.assign(v,{x,z,vx:0,vz:0,vf:0,vel:0,vy:0,y:0});passo(q.tipo==='apoio'?132:4);
        }
        if(!M.feitas[q.id]||!M.recordes[q.id]||M.ativa)throw Error('Vitória '+q.id);
        console.log('OK '+q.nome);
      }
    });
    await p.reload();await inicia();
    assert.deepEqual(await p.evaluate(()=>{const u=__jogo.m.vidaUrbana;return [u.corridas,u.consertos,Object.keys(__jogo.m.missoes.feitas).length]}),[1,1,7]);
    assert.deepEqual(erros,[]);console.log('OK trabalhos e missões persistem. Console limpo.');
  }finally{await b.close();}
})().catch(e=>{console.error(e.message.slice(0,370));process.exitCode=1;});
