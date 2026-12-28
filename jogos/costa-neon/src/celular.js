import { abrirServico,encerrarServico } from 'jogo/empregos.js';
import { casas } from 'jogo/imoveis.js';
import { capitulos, paradas } from 'jogo/vida_urbana.js';
import { real } from 'jogo/hud.js';
import { bairro, lojas } from 'jogo/mapa.js';
const $=id=>document.getElementById(id);
const apps=[
  ['historia','História','#ffc953','M4 3h16v14H9l-5 4V3m4 5h8m-8 4h5'],
  ['gps','Lojas','#51e3c3','M4 10h16v11H4zM2 10l3-7h14l3 7M9 21v-7h6v7'],
  ['onibus','Ônibus','#86cdff','M4 18V5q0-2 2-2h12q2 0 2 2v13H4m2 0v3m12-3v3M4 11h16M7 15h1m8 0h1'],
  ['frete','Trabalho','#ff8596','M3 6h18v15H3zM9 6V3h6v3M3 12h18m-9-1v3'],
  ['banco','Banco','#acff84','M2 8l10-6 10 6H2m4 3v7m6-7v7m6-7v7M3 21h18'],
  ['oficina','Oficina','#fdab70','M3 15l2-6 3-4h8l3 4 2 6v4H3zM5 10h14M6 15h2m8 0h2'],
  ['musica','Rádio','#dfacff','M8 17V5l12-2v12M8 9l12-2M8 17a3 3 0 1 1-3-3h3m12 1a3 3 0 1 1-3-3h3'],
  ['foto','Câmera','#fd9ddf','M2 7h5l2-3h6l2 3h5v14H2zM16 14a4 4 0 1 1-8 0 4 4 0 0 1 8 0'],
  ['casas','Casas','#ffd48d','M2 11L12 3l10 8M5 9v12h14V9m-9 12v-7h4v7'],
  ['tempo','Tempo','#9fc4ff','M7 15a4 4 0 1 1 1-8 5 5 0 0 1 9 2 3 3 0 0 1 0 6H7m1 3l-1 3m5-3l-1 3m5-3l-1 3'],
  ['fitas','Fitas','#ff9ecb','M2 5h20v14H2zM9 12a2 2 0 1 1-4 0 2 2 0 0 1 4 0m10 0a2 2 0 1 1-4 0 2 2 0 0 1 4 0M7 19l1-3h8l1 3'],
  ['mapa','Mapa','#70ebfa','M2 5l7-2 6 2 7-2v16l-7 2-6-2-7 2zM9 3v16m6-14v16']
];
export function celular(m,fechar,mapa,fotografar){
  const u=m.vidaUrbana,j=m.jogador,t=$('apps'),titulo=$('appTitulo'),aviso=$('notificacao');
  function tag(tipo,txt,classe=''){
    const el=document.createElement(tipo);el.textContent=txt;el.className=classe;t.append(el);return el;
  }
  function botao(txt,fn,classe=''){
    const b=tag('button',txt,classe);b.onclick=fn;return b;
  }
  function gasto(preco,fn){
    if(j.dinheiro<preco){aviso.textContent='Saldo insuficiente';return;}
    j.dinheiro-=preco;fn();m.salva();
  }
  function tela(id='inicio',msg=''){
    t.replaceChildren();t.scrollTop=0;
    aviso.textContent=msg;
    const app=apps.find(a=>a[0]===id);
    titulo.textContent=app?app[1]:id==='loja'?u.caixa()?.nome:'Baía Coral';
    $('appVoltar').hidden=id==='inicio';
    $('saldoCel').textContent=real(j.dinheiro);
    const cap=capitulos[u.etapa];
    if(id==='inicio'){
      tag('small',bairro(j.x,j.z).toUpperCase());
      const hero=botao('',()=>tela('historia'),'chamada');
      hero.innerHTML='<small>FREQUÊNCIA 87   /   '+(u.etapa===7?'FIM':'CAP. 0'+(u.etapa+1))+'</small><strong>'+cap[1]+'</strong><span>'+cap[0]+'   →</span>';
      const area=tag('div','','icones');
      for(const [nome,label,cor,d] of apps){
        const b=botao('',()=>nome==='mapa'?mapa():tela(nome));
        b.dataset.app=nome;b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true" style="background:'+cor+'"><path d="'+d+'"/></svg>'+label;
        area.append(b);
      }
    }else if(id==='historia'){
      tag('small','FREQUÊNCIA 87   /   '+(u.etapa===7?'EPÍLOGO':'CAPÍTULO '+(u.etapa+1)+' DE 7'));
      tag('h3',cap[1]);tag('strong',cap[0]);tag('p',cap[2],'fala');
      if(u.etapa===7){
        tag('p',u.final==='bairro'?'Os moradores fundaram a Cooperativa Coral. Sua comida agora é grátis em todas as lojas.':'A reportagem virou capa. O jornal contratou você para as entregas e paga um adicional por pedido.');
      }else if(m.missoes.ativa||u.trabalho)tag('p','Termine a atividade atual para acompanhar a história.');
      else if(u.etapa===6){
        for(const [dest,txt,v] of [['bairro','Publicar no bairro · R$ 2.500',2500],['jornal','Exclusiva do jornal · R$ 4.000',4000]]){
          botao(txt,()=>{u.final=dest;u.guiando=false;u.avanca(v);tela('historia','+'+real(v));},'principal');
        }
      }else{
        botao(u.guiando?'Voltar ao objetivo':'Seguir história',()=>{u.seguir();fechar();},'principal');
        if(u.guiando)botao('Pausar história e explorar',()=>{u.guiando=false;fechar();});
      }
      for(let a=u.etapa-1;a>=0;a--){tag('small',capitulos[a][0]);tag('p',capitulos[a][2]);}
    }else if(id==='loja'){
      tag('p','Escolha no balcão. O pedido é consumido na hora.');
      const perfil=u.caixa()?.perfil;
      const extra=perfil==='horta'?['Vitamina de frutas · +55 de vida',19,()=>j.vida=Math.min(100,j.vida+55)]:
        perfil==='cafe'?['Café com broa · +25 de vida e corrida rápida',18,()=>{j.vida=Math.min(100,j.vida+25);u.energia=110;}]:
        perfil==='peixaria'?['Moqueca da casa · vida completa e meio colete',48,()=>{j.vida=100;j.colete=Math.max(j.colete,50);}]:
        perfil==='sorvete'?['Picolé de cajá · +40 de vida e corrida rápida',12,()=>{j.vida=Math.min(100,j.vida+40);u.energia=60;}]:
        perfil==='mergulho'?(u.mergulhador?['Revisão do cilindro · fôlego cheio',15,()=>j.folego=1]:['Cilindro e pé de pato · fôlego triplo e nado mais rápido',650,()=>u.mergulhador=true]):
        perfil==='nautica'?['Moto aquática nova · entregue no píer da ilha',900,()=>{for(const v of [...m.frota.lista])if(v.seu&&v!==j.carro)m.frota.remover(v);const c=m.frota.criar('jetski',534.7,221,0,'largado',0xff3f7a);c.seu=true;m.nav.pin={x:535,z:222,nome:'Sua moto aquática'};}]:
        perfil==='roupas'?['Roupa nova · troca o visual',80,()=>{m.moradia.roupa=(m.moradia.roupa+1)%4;m.moradia.vestir();}]:
        perfil==='ferragens'?['Taco e munição para as armas que você tem',220,()=>{j.armas.taco||={};j.guarda(Object.fromEntries(Object.entries(j.armas).filter(([,a])=>a.pente!==undefined).map(([k,a])=>[k,{pente:a.pente,reserva:9999}])));}]:null;
      for(let [item,preco,fn] of [
        ...(extra?[extra]:[]),
        ...(['roupas','ferragens','mergulho','nautica'].includes(perfil)?[['Água de coco · +20 de vida',8,()=>j.vida=Math.min(100,j.vida+20)]]:[]),
        ['Pão de queijo · +30 de vida',14,()=>j.vida=Math.min(100,j.vida+30)],
        ['Prato feito · vida completa',35,()=>j.vida=100],
        ['Café forte · corrida rápida por 90 s',9,()=>u.energia=90]
      ]){
        if(u.final==='bairro')preco=0;
        botao(item+' • '+real(preco),()=>gasto(preco,()=>{fn();m.hud.dica(item);fechar();}));
      }
      tag('small','VIDA   '+Math.round(j.vida)+' / 100');
      tag('p','Para assaltar, volte ao jogo e segure G no caixa. No toque, segure o botão do balcão. O saque só entra na carteira depois da fuga.');
    }else if(id==='casas'){
      const h=m.moradia,proxima=h.perto();
      tag('small','CARTEIRA + BANCO   •   '+real(j.dinheiro+u.banco));
      if(proxima && h.tem(proxima)){
        tag('h3',proxima.nome);
        if(!m.policia.estrelas&&!u.trabalho&&!m.missoes.ativa){
          botao('Descansar e recuperar a vida',()=>{j.vida=100;fechar();m.hud.dica('Descanso completo');},'principal');
          botao('Trocar roupa',()=>{h.roupa=(h.roupa+1)%4;h.vestir();m.salva();fechar();});
        }
      }
      tag('p','A compra usa a carteira e, se necessário, o banco. Você começa em casa ao recarregar.');
      const lista=[...casas].sort((a,b)=>Number(b===proxima)-Number(a===proxima));
      for(const c of lista){
        const dono=h.tem(c);
        tag('strong',c.nome+(h.base===c.id?'  •  Início':''));
        tag('small',c.bairro+'   /   '+(dono?'Sua casa':real(c.preco)));
        botao('Marcar entrada',()=>{
          if(u.trabalho||m.missoes.ativa){aviso.textContent='Termine a atividade antes.';return;}
          u.guiando=false;m.nav.pin={...c.porta,nome:c.nome};fechar();
        });
        if(!dono)botao('Comprar por '+real(c.preco),()=>{
          if(m.policia.estrelas){aviso.textContent='Despiste a polícia primeiro';return;}
          if(j.dinheiro+u.banco<c.preco){aviso.textContent='Faltam '+real(c.preco-j.dinheiro-u.banco);return;}
          t.replaceChildren();tag('h3',c.nome);tag('p','Confirma a compra por '+real(c.preco)+'? A casa será seu novo ponto de partida.');
          botao('Confirmar compra',()=>{if(h.comprar(c))tela('casas','Chaves recebidas • '+c.nome);},'principal');
          botao('Cancelar',()=>tela('casas'));
        },'principal');
        else {
          if(h.base!==c.id)botao('Definir como início',()=>{h.base=c.id;m.salva();tela('casas');});
          botao('Ir para casa',()=>{if(u.viagem(c.porta))fechar();else aviso.textContent='Viaje a pé e fora de atividades.';});
        }
      }
    }else if(id==='onibus'){
      tag('p','Passe livre municipal. Viaje a pé, fora de perseguições e entregas.');
      paradas.forEach(([nome,x,z,a])=>botao(nome,()=>{
        if(!u.viagem({x,z,a})){aviso.textContent='Desça ou conclua a etapa de transporte.';return;}
        m.hud.dica('Chegada · '+nome);fechar();
      }));
    }else if(id==='gps'){
      tag('p','Marque a entrada no GPS. Entre pela porta iluminada e use E no caixa.');
      for(const l of [...lojas].sort((a,b)=>Math.hypot(j.x-a.x,j.z-a.z)-Math.hypot(j.x-b.x,j.z-b.z))){
        botao(l.nome+'  ·  '+Math.round(Math.hypot(j.x-l.x,j.z-l.z))+' m',()=>{
          if(m.missoes.ativa || u.trabalho){aviso.textContent='Termine a atividade primeiro.';return;}
          u.guiando=false;m.nav.pin={...l.porta,nome:l.nome};fechar();
        });
      }
    }else if(id==='frete'){
      tag('small',u.entregas+' ENTREGAS   /   '+u.corridas+' CORRIDAS   /   '+u.consertos+' REPAROS');
      if(u.trabalho){
        tag('h3',u.trabalho.nome||'Entrega expressa');tag('p',u.destino().dica);
        botao('Cancelar serviço',()=>{encerrarServico(u);tela('frete','Serviço cancelado');});return;
      }
      if(u.guiando || m.missoes.ativa || m.policia.estrelas){
        tag('p','Pause a história ou termine a missão e despiste a polícia antes de trabalhar.');return;
      }
      const aceitar=tipo=>{if(abrirServico(m,tipo))fechar();else aviso.textContent='Sem vagas por perto. Tente em outra rua.';};
      tag('h3','Motorista');
      tag('p','Pare para embarcar e desembarcar em um carro civil. Ganhe R$ 450 mais a distância e R$ 160 se não bater.');
      botao('Aceitar corrida',()=>aceitar('taxi'),'principal');
      tag('h3','Socorro mecânico');
      tag('p','Encontre o carro com defeito e fique 4 segundos a pé ao lado dele. Ganhe R$ 520 mais o tempo restante. A cada três serviços de carro, o bônus aumenta R$ 50 até R$ 250.');
      botao('Aceitar conserto',()=>aceitar('oficina'),'principal');
      tag('h3','Entrega expressa');
      tag('p','Leve uma encomenda ao balcão marcado em 125 segundos. Ganhe '+real(u.final==='jornal'?330:180)+' mais R$ 3 por segundo de sobra.');
      botao('Aceitar pedido',()=>{if(u.iniciarFrete()){fechar();m.som.bipe(true);}},'principal');
    }else if(id==='banco'){
      tag('small','SALDO PROTEGIDO');tag('h3',real(u.banco));tag('p','O dinheiro guardado fica protegido das multas. Operações disponíveis fora de perseguições.');
      if(!m.policia.estrelas && !u.saque){
        const transferir=v=>{j.dinheiro-=v;u.banco+=v;m.salva();tela('banco','Transferência concluída');};
        for(const v of [100,500])if(j.dinheiro>v)botao('Depositar '+real(v),()=>transferir(v));
        if(j.dinheiro>0)botao('Depositar tudo',()=>transferir(j.dinheiro));
        if(u.banco>0)botao('Sacar tudo',()=>transferir(-u.banco));
      }
    }else if(id==='oficina'){
      const c=j.carro;
      tag('p','Assistência móvel. Pare o veículo, fora de missão ou perseguição. O serviço recupera a integridade do veículo.');
      if(!c||c.noAr||Math.hypot(c.vx,c.vz)>1||m.policia.estrelas||m.missoes.ativa||c.vida<=0)tag('small','SERVIÇO INDISPONÍVEL');
      else if(c.vida>=c.e.vida)tag('p','Seu veículo está em ótimo estado.');
      else botao('Reparar '+c.e.nome+' · R$ 95',()=>gasto(95,()=>{c.vida=c.e.vida;tela('oficina','Reparo concluído');}),'principal');
      tag('h3','Onde encontrar veículos');
      for(const v of m.frota.lista.filter(v=>v.fixo&&!v.motorista&&v.vida>0&&!v.agua).sort((a,b)=>Math.hypot(a.x-j.x,a.z-j.z)-Math.hypot(b.x-j.x,b.z-j.z))){
        botao(v.e.nome+' · '+Math.round(Math.hypot(j.x-v.x,j.z-v.z))+' m',()=>{
          if(m.missoes.ativa||u.trabalho){aviso.textContent='Termine a atividade primeiro.';return;}
          u.guiando=false;m.nav.pin={x:v.x,z:v.z,nome:v.e.nome};fechar();
        });
      }
    }else if(id==='tempo'){
      const c=m.clima;
      tag('small','AGORA EM '+bairro(j.x,j.z).toUpperCase());tag('h3',c.nome);
      tag('p',c.fixo?'Tempo travado por você. Escolha Automático para ele voltar a mudar sozinho.':'O tempo muda sozinho. Durante missões e trabalhos ele não vira.');
      tag('p','Com a pista molhada o carro demora mais para frear e escorrega nas curvas.');
      for(const [tipo,nome] of [[null,'Automático'],['limpo','Céu limpo'],['nublado','Nublado'],['chuva','Chuva'],['tempestade','Tempestade']])
        botao(nome+(c.fixo===tipo?'  •  Escolhido':''),()=>{c.escolhe(tipo);tela('tempo');},c.fixo===tipo?'principal':'');
    }else if(id==='fitas'){
      const f=m.fitas;
      tag('small','FITAS DA FREQUÊNCIA 87');tag('h3',f.quantas+' de '+f.total);
      tag('p','São fitas cor-de-rosa que giram e brilham. Passe por cima, a pé ou dirigindo. Cada uma vale '+real(f.VALOR)+'. Há prêmio extra com 10, 20 e 30. A última dobra a duração do nitro.');
      const falta=f.maisPerto(j.x,j.z);
      if(falta)botao('Marcar a mais próxima • '+real(120),()=>{
        if(u.trabalho||m.missoes.ativa){aviso.textContent='Termine a atividade antes.';return;}
        gasto(120,()=>{u.guiando=false;m.nav.pin={x:falta.x,z:falta.z,nome:'Fita'};fechar();});
      },'principal');
      for(const [b,a,n] of f.porBairro())tag('p',b+'   •   '+a+' / '+n+(a===n?'   ✓':''));
    }else if(id==='musica'){
      tag('small','RÁDIO DO VEÍCULO');tag('h3',m.som.nomeRadio());tag('p','Sua seleção toca quando você dirige.');
      botao('Próxima estação',()=>{m.som.trocaRadio();m.salva();tela('musica');},'principal');
    }else if(id==='foto'){
      const img=tag('img','');img.alt='Foto de '+bairro(j.x,j.z);img.src=fotografar();
      tag('p',img.alt);const a=tag('a','Salvar foto');a.href=img.src;a.download='Costa-Neon-'+Date.now()+'.jpg';
    }
  }
  $('appVoltar').onclick=()=>tela();$('fecharCel').onclick=fechar;
  return tela;
}
