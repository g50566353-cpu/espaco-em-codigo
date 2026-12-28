// node testes/navegacao.cjs — Playwright com Chromium ou CANAL=chrome.
require('./atual.cjs');
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

const url = pathToFileURL(path.resolve(__dirname, '..', 'COSTA-NEON.html')).href;
async function testar(browser, toque) {
  const page = await browser.newPage({
    viewport: toque ? {width:844,height:390} : {width:1280,height:720},
    hasTouch:toque, isMobile:toque
  });
  const erros = [];
  page.on('pageerror', e => erros.push(e.message));
  page.on('console', m => { if(m.type()==='error') erros.push(m.text().slice(0,160)); });
  const foto = nome => process.env.FOTOS && page.screenshot({path:path.join(process.env.FOTOS, nome+'.jpg'),quality:90});
  const estado = () => page.evaluate(()=>window.__jogo.estado());
  const tocar = sel => toque ? page.tap(sel) : page.click(sel);
  const tecla = key => page.keyboard.press(key);
  const abre = () => toque ? tocar('#abrirMapa') : tecla('m');
  const fecha = () => toque ? tocar('#fecharMapa') : tecla('m');

  await page.goto(url+'?aparelho='+(toque?'celular':'computador'));
  await page.waitForSelector('#jogar');
  // Progresso sintético em contexto temporário. Não usa o perfil do jogador.
  await page.evaluate(()=>localStorage.setItem('costa-neon', JSON.stringify({
    dinheiro:5321,feitas:{e2:1},radio:1,armas:{punhos:{},pistola:{pente:9,reserva:26}}
  })));
  await page.reload();
  await page.waitForSelector('#jogar');
  assert.match(await page.innerText('#total'),/1 de 23.*5.321/);
  await tocar('#jogar');await page.waitForTimeout(630);
  assert.equal(await estado(),'jogo');
  assert.equal(await page.evaluate(()=>__jogo.m.jogador.carroPerto()?.tipo),'conversivel');
  await foto(toque?'toque-jogo':'inicio');
  await abre();assert.equal(await estado(),'mapa');
  const tempo=await page.evaluate(()=>__jogo.m.tempo);
  assert.equal(await page.locator('#roteiro button').count(),23);
  await tocar('[data-missao=e2]');await page.waitForTimeout(350);
  assert.equal(await page.evaluate(()=>__jogo.m.nav.pin.id),'e2');
  assert.equal(await page.evaluate(()=>__jogo.m.tempo),tempo);
  assert.match(await page.innerText('[data-missao=e2]'),/Concluída/);
  await foto(toque?'toque-mapa':'carta');
  await tocar('#limparRota');
  assert.equal(await page.evaluate(()=>__jogo.m.nav.pin),null);
  await page.locator('#cidade').click({position:{x:120,y:162}});
  assert(await page.evaluate(()=>!!__jogo.m.nav.pin));
  await tocar('[data-missao=c1]');await fecha();
  assert.equal(await estado(),'jogo');
  if(!toque) {
    await tecla('e');
    await page.waitForFunction(()=>__jogo.m.jogador.estado==='carro');
    await page.keyboard.down('w');
    await page.waitForFunction(()=>__jogo.m.missoes.ativa?.q.id==='c1',null,{timeout:45000});
    await page.keyboard.up('w');
    await page.waitForTimeout(3350);
    await foto('corrida');
    await abre();
    const t=await page.evaluate(()=>__jogo.m.missoes.ativa.t);
    await page.waitForTimeout(600);
    assert.equal(await page.evaluate(()=>__jogo.m.missoes.ativa.t),t);
    assert(await page.locator('[data-missao=f2]').isDisabled());
    await foto('em-missao');await fecha();
    await tecla('p');await tocar('#verMapa');await tecla('Escape');
    assert.equal(await estado(),'pausa');
    await tecla('p');await page.waitForTimeout(300);
    assert.equal(await estado(),'jogo');
    // Confere a leitura da mesma contagem que rege a perda de estrelas.
    await page.evaluate(()=>{const j=__jogo;j.congela();const m=j.m;
      m.policia.define(2);m.policia.visto=false;m.policia.oculto=4.3;m.nav.passo();});
    assert.match(await page.innerText('#busca'),/3 s/);
    await foto('busca');
    // Exercita as regras de recorde separadamente da largada com teclado.
    const marcas = await page.evaluate(()=>{
      const {missoes:ms,jogador:j}=__jogo.m, q=ms.ativa.q;
      ms.restauraRecordes({c1:-50, f1:'errado', e1:900});
      const retorno = [Object.keys(ms.recordes).length];
      for (const t of [44.1,52.3,40.7]){
        ms.ativa={q,t,carro:j.carro};ms.vence(0,'Teste');retorno.push(ms.recordes.c1);
      }
      return retorno;
    });
    assert.deepEqual(marcas,[0,44.1,44.1,40.7]);
  }
  await page.reload();await page.waitForSelector('#jogar');
  assert.deepEqual(await page.evaluate(()=>{const m=__jogo.m;return [m.jogador.dinheiro,m.missoes.feitas.e2,m.jogador.armas.pistola.pente]}),[5321,1,9]);
  if(!toque)assert.equal(await page.evaluate(()=>__jogo.m.missoes.recordes.c1),40.7);
  assert.deepEqual(erros,[]);
  console.log('OK',toque?'toque':'teclado','mapa, controles, progresso e console');
  await page.close();
}
(async()=>{
  const browser=await chromium.launch(process.env.CANAL?{channel:process.env.CANAL}:{});
  // PARTE=teclado ou PARTE=toque roda só uma metade.
  try{if(process.env.PARTE!=='toque')await testar(browser,false);if(process.env.PARTE!=='teclado')await testar(browser,true);}
  finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
