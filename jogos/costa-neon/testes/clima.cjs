// Versão 7: clima, continuar de onde parou e fitas. Uso: node testes/clima.cjs <clima|onde|fitas|barcos|tela|telas> [pasta das imagens]
const { chromium } = require('playwright'), path = require('path'), http = require('http'), fs = require('fs');
const RAIZ = path.join(__dirname, '..'), TIPO = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css' }, parte = process.argv[2] || 'clima', PASTA = process.argv[3];
let falhas = 0; const ve = (nome, ok, extra = '') => { if (!ok) falhas++; console.log(`${ok ? 'ok   ' : 'FALHA'} ${nome} ${typeof extra === 'string' ? extra : JSON.stringify(extra)}`); };
(async () => {
  const s = http.createServer((q, r) => { const p = decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html'); fs.readFile(path.join(RAIZ, p), (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': TIPO[path.extname(p)] || 'application/octet-stream' }); r.end(d); }); }); await new Promise((r) => s.listen(0, r));
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist'] }), erros = [], url = `http://localhost:${s.address().port}/`;
  const abre = async (ctx, q = 'aparelho=computador') => { const p = await ctx.newPage(); p.on('pageerror', (e) => erros.push(e.stack)); p.on('console', (m) => { if (['error', 'warning'].includes(m.type()) && !/GPU stall|favicon|404/.test(m.text())) erros.push(m.text().slice(0, 700)); }); await p.addInitScript(() => { Element.prototype.requestPointerLock = () => Promise.resolve(); }); await p.goto(url + '?' + q); await p.waitForFunction(() => window.__jogo, null, { timeout: 60000 }); return p; };
  const ctx = await b.newContext({ viewport: parte === 'telas' ? { width: 1120, height: 630 } : { width: 480, height: 270 } });
  if (parte === 'clima') {
    const p = await abre(ctx);
    const r = await p.evaluate(async () => { const { m, passo, relogio, congela } = __jogo, M = await import('jogo/materiais.js'); congela?.(true); __jogo.jogar(); const o = {}, c = m.clima;
      o.inicio = [c.tipo, c.chuva, c.molhado]; relogio.vai?.(12); relogio.aplica(true); const sol0 = relogio.sol.intensity, d0 = M.dirSol({ set(x, y, z) { this.v = [x, y, z]; return this; }, normalize() { return this; } });
      c.vai('chuva'); let maxPasso = 0, ant = 0; for (let k = 0; k < 400; k++) { passo(10); maxPasso = Math.max(maxPasso, Math.abs(c.nub - ant)); ant = c.nub; } o.chuva = [c.nub, c.chuva, c.molhado, m.frota.molhado]; o.maxPasso = maxPasso;
      relogio.vai?.(12); relogio.aplica(true); o.sol = [sol0, relogio.sol.intensity]; o.faseB = M.FASE.b; o.pingos = m.efeitos.part.filter((q) => q.tipo === 'pingo').length; o.gc = m.pessoas.lista.filter((q) => q.guardaChuva).length; o.ped = m.pessoas.lista.filter((q) => q.papel === 'pedestre').length;
      const freia = (mol) => { const v = m.frota.criar('sedan', -180, 400, Math.PI / 2, 'teste'); m.frota.molhado = mol; v.vx = 25; v.vz = 0; Object.assign(v.ctl, { acel: 0, re: 0, dir: 0, freio: 1, freioMao: false }); const x0 = v.x; let t = 0; while (Math.hypot(v.vx, v.vz) > 1 && t < 12) { v.ctl.acel = -1; m.frota.mover(v, v.ctl, 1 / 60); t += 1 / 60; } const d = v.x - x0; m.frota.remover(v); return +d.toFixed(1); };
      try { o.freio = [freia(0), freia(1)]; } catch (e) { o.freio = String(e); }
      c.vai('limpo'); for (let k = 0; k < 400; k++) passo(10); o.secando = [c.chuva, c.molhado > 0 && c.molhado < 1, c.molhado]; return o; });
    ve('começa limpo e seco', r.inicio[0] === 'limpo' && !r.inicio[1] && !r.inicio[2], r.inicio); ve('chove e molha', r.chuva[0] > 0.85 && r.chuva[1] > 0.6 && r.chuva[2] === 1 && r.chuva[3] === 1, r.chuva);
    ve('muda aos poucos', r.maxPasso < 0.02, r.maxPasso); ve('sol enfraquece', r.sol[1] < r.sol[0] * 0.4, r.sol); ve('altura do sol preservada', r.faseB % 1 > 0.5 && r.faseB > 50, r.faseB); ve('pingos no chão', r.pingos > 3, r.pingos); ve('guarda-chuvas', r.gc > 0, `${r.gc} de ${r.ped}`); ve('freia mais longe na chuva', r.freio[1] > r.freio[0] * 1.05, r.freio); ve('para de chover antes de secar', r.secando[0] === 0 && r.secando[1], r.secando);
  }
  if (parte === 'onde') {
    const vai = async (prepara) => { const c2 = await b.newContext({ viewport: { width: 480, height: 270 } }), p = await abre(c2); const antes = await p.evaluate(prepara); await p.evaluate(() => __jogo.m.salva()); const q = await abre(c2); const depois = await q.evaluate(() => { const botao = document.querySelector('#jogar').textContent, casa = !document.querySelector('#deCasa').hidden; __jogo.jogar(); __jogo.passo(30); const { m } = __jogo, j = m.jogador; return { botao, casa, x: j.x, z: j.z, tipo: j.carro?.tipo, estado: j.estado, fixos: m.frota.lista.filter((v) => v.fixo).length, n: m.frota.lista.filter((v) => v.tipo === j.carro?.tipo && v.fixo).length }; }); await c2.close(); return { antes, depois }; };
    const perto = (r, d = 3) => Math.hypot(r.antes.x - r.depois.x, r.antes.z - r.depois.z) < d;
    let r = await vai(() => { __jogo.jogar(); __jogo.passo(20); Object.assign(__jogo.m.jogador.p, { x: -60, z: 60 }); __jogo.passo(60); const j = __jogo.m.jogador; return { x: j.x, z: j.z }; });
    ve('retoma a pé', perto(r) && r.depois.estado === 'pe' && r.depois.botao === 'Continuar' && r.depois.casa, r);
    r = await vai(() => { const { m, passo } = __jogo; __jogo.jogar(); passo(20); const c = m.frota.criar('gt', -213, 100, 0, 'largado'); Object.assign(m.jogador.p, { x: -211, z: 100 }); m.jogador.entrar(c); passo(200); const j = m.jogador; return { x: j.x, z: j.z, tipo: j.carro?.tipo }; });
    ve('retoma no carro', perto(r) && r.depois.tipo === 'gt' && r.depois.estado === 'carro', r);
    r = await vai(() => { const { m, passo } = __jogo; __jogo.jogar(); passo(20); const c = m.frota.lista.find((v) => v.fixo && v.e.nautico); Object.assign(m.jogador.p, { x: c.x, z: c.z, y: c.y }); m.jogador.entrar(c); passo(200); const j = m.jogador; return { x: j.x, z: j.z, tipo: j.carro?.tipo, fixos: m.frota.lista.filter((v) => v.fixo).length }; });
    ve('retoma no barco, sem cópia', perto(r) && r.depois.tipo === r.antes.tipo && r.depois.fixos === r.antes.fixos, r);
    r = await vai(() => { const { m, passo } = __jogo; __jogo.jogar(); passo(20); Object.assign(m.jogador.p, { x: -60, z: 60 }); passo(30); m.salva(); const j = m.jogador, o = { x: j.x, z: j.z }; m.policia.minimo(3, 'teste'); Object.assign(j.p, { x: 200, z: 200 }); return o; });
    ve('em fuga vale o último lugar seguro', perto(r), r);
    const c3 = await b.newContext(); let p = await c3.newPage(); await p.goto(url); await p.evaluate(() => localStorage.setItem('costa-neon', JSON.stringify({ dinheiro: 50, onde: { x: 'a', z: null, a: 1, carro: { tipo: 'nada' } }, fitas: ['x', 99, 2] }))); await p.close(); p = await abre(c3);
    r = await p.evaluate(() => { __jogo.jogar(); __jogo.passo(30); const { m } = __jogo; return { x: m.jogador.x, q: m.fitas.quantas }; }); ve('salvo estragado não quebra', Number.isFinite(r.x) && r.q === 1, r);
    r = await p.evaluate(() => { const { m, passo } = __jogo; m.salva(); document.querySelector('#zerar').click(); document.querySelector('#zerar').click(); const g = JSON.parse(localStorage.getItem('costa-neon')); return { onde: g.onde, fitas: g.fitas, jogando: m.jogando }; }); ve('apagar progresso limpa lugar e fitas', !r.onde && r.fitas.length === 0, r);
    await p.evaluate(() => { __jogo.pausar(); document.querySelector('#reiniciar').click(); }); await p.waitForTimeout(1500); await p.waitForFunction(() => window.__jogo); r = await p.evaluate(() => [document.querySelector('#jogar').textContent, document.querySelector('#deCasa').hidden]); ve('depois de apagar, o menu começa do zero', r[0] === 'Jogar' && r[1], r);
  }
  if (parte === 'fitas') {
    const p = await abre(ctx);
    const r = await p.evaluate(async () => { const { m, passo } = __jogo, M = await import('jogo/mapa.js'); __jogo.jogar(); passo(10); const j = m.jogador, o = { total: m.fitas.total, ruins: [], naoPega: [] }, d0 = j.dinheiro;
      for (const f of m.fitas.lista) { const q = { x: f.x, z: f.z }; M.empurrar(q, 0.4, f.y, true); if (Math.hypot(q.x - f.x, q.z - f.z) > 0.6 || M.fundura(f.x, f.z) > 0.6) o.ruins.push(f.i);
        // Chega andando, vindo de fora: prova que dá para alcançar por algum lado.
        let ok = false; for (let k = 0; k < 8 && !ok; k++) { const a = k * Math.PI / 4, x = f.x + Math.sin(a) * 5, z = f.z + Math.cos(a) * 5; if (M.fundura(x, z) > 0.8) continue; const t = { x, z }; M.empurrar(t, 0.4, M.alturaChao(x, z), true); if (Math.hypot(t.x - x, t.z - z) > 0.05) continue; m.policia.zera?.(); Object.assign(j.p, { x, z, y: M.alturaChao(x, z), a: a + Math.PI, vx: 0, vz: 0, vy: 0, chao: true }); j.estado = 'pe'; j.vida = 100; m.camera.corta(a + Math.PI); passo(110, { frente: 1, y: 1, w: 1 }); if (!f.pega) for (let n = 0; n < 60 && !f.pega; n++) { const dx = f.x - j.p.x, dz = f.z - j.p.z, L = Math.hypot(dx, dz) || 1; const v = { x: j.p.x + dx / L * 0.08, z: j.p.z + dz / L * 0.08 }; M.empurrar(v, 0.34, j.p.y, true); Object.assign(j.p, v, { y: M.alturaChao(v.x, v.z) }); passo(1); } ok = f.pega; } if (!ok) o.naoPega.push([f.i, f.bairro]); }
      o.quantas = m.fitas.quantas; o.ganho = j.dinheiro - d0; o.bairros = m.fitas.porBairro().length; o.salvo = JSON.parse(localStorage.getItem('costa-neon')).fitas.length; return o; });
    ve('30 fitas em lugar livre', r.total === 30 && !r.ruins.length, r.ruins); ve('todas alcançáveis', !r.naoPega.length && r.quantas === 30, r.naoPega); ve('dinheiro e prêmios', r.ganho >= 30 * 200 + 22500, r.ganho); ve('salva', r.salvo === 30, r.salvo); console.log('bairros', r.bairros);
  }
  if (parte === 'barcos') {
    const p = await abre(ctx);
    const r = await p.evaluate(async () => { const { m, passo } = __jogo, M = await import('jogo/mapa.js'); __jogo.congela(); __jogo.jogar(); passo(5); Object.assign(m.jogador.p, { x: 300, z: -120, y: __jogo.alturaChao(300, -120) }); m.mar.nasce = () => null; m.camera.corta(-Math.PI / 2); const o = { n: 0, presos: [] };
      for (const [x, z] of [[533, 222], [533, 230], [533, 237], [544, 222], [545, 238], [410, -18], [390, -6], [376, -10]]) for (const a of [0, Math.PI / 2, Math.PI, -Math.PI / 2]) { if (M.fundura(x, z) < 1) continue; for (const c of [...m.frota.lista]) if (c.e.nautico && !c.fixo) m.frota.remover(c); const c = m.frota.criar('lancha', x, z, a, 'mar'); c.motorista = 'npc'; c.ritmo = 0.6; let d = 0, k = 0; for (; k < 150 && d < 30; k++) { m.jogador.vida = 100; passo(30); d = m.frota.lista.includes(c) ? Math.hypot(c.x - x, c.z - z) : 99; } o.n++; if (d < 30) o.presos.push([x, z, +a.toFixed(1), +d.toFixed(1)]); } return o; });
    ve('barco encostado no píer sai ou é trocado em 75 s', r.n > 12 && !r.presos.length, r);
  }
  if (parte === 'tela') {
    for (const [w, h, q] of [[667, 375, 'celular'], [568, 320, 'celular'], [1024, 768, 'tablet'], [1280, 720, 'computador']]) {
      const c4 = await b.newContext({ viewport: { width: w, height: h }, hasTouch: q !== 'computador', isMobile: q !== 'computador' }), p = await abre(c4, 'aparelho=' + q);
      const r = await p.evaluate(() => { const d = document.querySelector('#deCasa'); d.hidden = false; document.querySelector('#jogar').textContent = 'Continuar'; const cx = [...document.querySelectorAll('#menu > button, #menu > .outros, #menu > .marca, #menu > p')].filter((e) => e.offsetParent && e.getBoundingClientRect().height > 2 && (e.textContent || e.children.length)).map((e) => [e.id || e.className, e.getBoundingClientRect()]); const ruim = []; cx.forEach(([a, A], i) => { if (A.top < -1 || A.bottom > innerHeight + 1 || A.right > innerWidth + 1) ruim.push('fora ' + a); cx.slice(i + 1).forEach(([n, B]) => { if (Math.min(A.right, B.right) - Math.max(A.left, B.left) > 1 && Math.min(A.bottom, B.bottom) - Math.max(A.top, B.top) > 1) ruim.push(a + ' x ' + n); }); }); return ruim; });
      ve(`menu ${w}x${h}`, !r.length, r); if (PASTA) await p.screenshot({ path: path.join(PASTA, `menu-${w}.png`) }); await c4.close();
    }
  }
  if (parte === 'telas') {
    const p = await abre(ctx); await p.evaluate(() => { __jogo.jogar(); __jogo.congela?.(true); });
    for (const [nome, h, tipo, x, z, a, carro] of [['dia-limpo', 11, 'limpo', 252, 60, Math.PI], ['dia-chuva', 11, 'chuva', 252, 60, Math.PI], ['tarde-chuva', 18.2, 'chuva', 252, 60, Math.PI], ['noite-chuva', 22, 'tempestade', 252, 60, Math.PI], ['noite-limpo', 22, 'limpo', 252, 60, Math.PI], ['calcada-chuva', 13, 'chuva', 280, -60, 0], ['praia-nublado', 11, 'nublado', 325, -30, 1.6], ['fita', 15, 'limpo', 330, 92, 0]]) {
      await p.evaluate(([h, tipo, x, z, a]) => { const { m, passo, relogio } = __jogo; m.clima.vai(tipo, true); relogio.vai(h); Object.assign(m.jogador.p, { x, z, y: __jogo.alturaChao(x, z), a, vx: 0, vz: 0 }); m.camera.corta(a); passo(150); relogio.vai(h); relogio.aplica(true); for (let k = 0; k < 6; k++) __jogo.desenha(); }, [h, tipo, x, z, a]); await p.waitForTimeout(300); await p.screenshot({ path: path.join(PASTA, nome + '.png') });
    }
  }
  ve('sem erros no console', !erros.length, [...new Set(erros)].slice(0, 4)); console.log(falhas ? `${falhas} FALHAS` : 'TUDO CERTO'); await b.close(); s.close(); process.exit(falhas ? 1 : 0);
})();
