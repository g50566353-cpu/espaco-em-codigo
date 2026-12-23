// Robô de teste: joga pelas mesmas intenções do jogador, sem desenhar.
// Uso: node testes/robo.cjs <parte>   partes: transito, policia, missoes, bordas, tela, arquivo
const { chromium } = require('playwright'), path = require('path'), http = require('http'), fs = require('fs');
const RAIZ = path.join(__dirname, '..'), parte = process.argv[2] || 'transito', res = [];
const ok = (n, v, x = '') => { res.push(!!v); console.log(`${v ? 'ok   ' : 'FALHA'} ${n} ${x}`); };
const TIPO = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css' };
const serv = http.createServer((q, s) => fs.readFile(path.join(RAIZ, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')), (e, d) => { s.writeHead(e ? 404 : 200, { 'content-type': TIPO[path.extname(q.url)] || 'text/html' }); s.end(d); }));

const AJUDA = () => {
  const J = window.__jogo, m = J.m; J.congela(); J.jogar();
  window.dif = (a, b) => { let d = (b - a) % 6.283185; if (d > Math.PI) d -= 6.283185; if (d < -Math.PI) d += 6.283185; return d; };
  window.R = window.R || null;
  window.ruim = [];
  /** Confere a cada passo: nada vira NaN, ninguém entra em prédio nem fica abaixo do chão. */
  window.vigia = () => { const K = m.camera.cam.position; window.mapa.perto(K.x, K.z, 0.1, (c) => { if (!c.fino && K.x > c.x0 && K.x < c.x1 && K.z > c.z0 && K.z < c.z1 && K.y < c.alt) ruim.push('câmera dentro de prédio ' + [K.x, K.y, K.z].map((v) => v.toFixed(1))); }); const p = m.jogador.carro || m.jogador.p, q = { x: p.x, z: p.z }; if (![p.x, p.y, p.z, p.a].every(Number.isFinite)) ruim.push('NaN'); if (p.y < J.alturaChao(p.x, p.z) - 0.35) ruim.push('abaixo do chão ' + [p.x, p.y, p.z].map((v) => v.toFixed(1))); if (window.mapa.empurrar(q, 0.05, p.y) && Math.hypot(q.x - p.x, q.z - p.z) > 0.1) ruim.push('dentro de parede ' + [p.x, p.z].map((v) => v.toFixed(1))); };
  window.poe = (tipo, x, z, a) => { for (const c of [...m.frota.lista]) if (Math.hypot(c.x - x, c.z - z) < 7) m.frota.remover(c); const c = m.frota.criar(tipo, x, z, a), P = m.jogador; if (P.carro) P.sair(true); Object.assign(P.p, { x: x + Math.cos(a) * 1.7, z: z - Math.sin(a) * 1.7 }); P.trocou = 0; J.passo(1, { entra: true }); J.passo(40); return c; };
  window.guia = (d, cauto = 1) => {
    const c = m.jogador.carro; if (!c) return {};
    window.re = Math.max(0, (window.re || 0) - 1); if (window.re) return { y: -1, x: window.reD };
    const cam = window.mapa.rota(c.x, c.z, d.x, d.z), p = Math.hypot(d.x - c.x, d.z - c.z) < 26 ? d : cam.find((q) => Math.hypot(q.x - c.x, q.z - c.z) > 11) || d, dist = Math.hypot(p.x - c.x, p.z - c.z), dd = dif(c.a, Math.atan2(p.x - c.x, p.z - c.z));
    let v = Math.min(34 * cauto, 9 + dist * 0.5); if (Math.abs(dd) > 0.5) v = Math.min(v, 9);
    const s = Math.sin(c.a), q = Math.cos(c.a); let lado = 0;
    for (const o of m.frota.lista) if (o !== c) { const dx = o.x - c.x, dz = o.z - c.z, f = dx * s + dz * q, l = -dx * q + dz * s; if (f > 0 && f < 8 + c.vf * 1.1 && Math.abs(l) < 2.6) { lado = l > 0 ? -1 : 1; if (f < 5 + c.vf * 0.55) v = Math.min(v, Math.max(3, o.vf)); } }
    window.trav = Math.abs(c.vf) < 1 ? (window.trav || 0) + 1 : 0; if (window.trav > 50) { window.trav = 0; window.re = 55; window.reD = dd > 0 ? 1 : -1; }
    return { y: c.vf < v ? 1 : c.vf > v + 3 ? -1 : 0, x: Math.max(-1, Math.min(1, -dd * 2.4 + lado * 0.5)) };
  };
};
(async () => {
  await new Promise((r) => serv.listen(0, r)); const url = `http://localhost:${serv.address().port}/`;
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] }), erros = [];
  const abre = async (u = url, op = {}) => { const x = await b.newContext({ viewport: { width: 960, height: 540 }, ...op }), p = await x.newPage(); p.on('pageerror', (e) => erros.push(e.stack)); p.on('console', (q) => q.type() === 'error' && erros.push(q.text())); await p.goto(u); await p.waitForFunction(() => window.__jogo, null, { timeout: 60000 }); return p; };
  const pronto = async (p) => { await p.evaluate(async (dt) => { window.DT = dt; window.mapa = await import('jogo/mapa.js'); }, Number(process.env.HZ) ? 1 / Number(process.env.HZ) : 0); await p.evaluate(AJUDA); };

  if (parte === 'transito') {
    const p = await abre(); await pronto(p);
    const r = await p.evaluate(() => { const m = __jogo.m, t0 = performance.now(); let pico = 0, cal = 0, n = 0; const N = 60 * 240, sit = []; m.jogador.p.x = -90 + 13; m.jogador.p.z = -45 + 14;
      for (let k = 0; k < N; k++) { __jogo.passo(1); if (k % 60 === 0) { const tr = m.frota.lista.filter((c) => c.papel === 'transito'); n = tr.length; pico = Math.max(pico, ...tr.map((c) => c.quieto)); cal += tr.filter((c) => !window.mapa.naRua(c.x, c.z)).length / Math.max(1, n); if (k % 1800 === 0) sit.push([n, +(tr.reduce((s, c) => s + Math.abs(c.vf), 0) / n).toFixed(1)]); } }
      return { ms: (performance.now() - t0) / N, n, sit, pico, fora: cal / (N / 60), rec: m.transito.reciclados, pessoas: m.pessoas.lista.length, nan: m.frota.lista.some((c) => !Number.isFinite(c.x + c.z)) }; });
    console.log(JSON.stringify(r)); ok('trânsito cheio', r.n >= 15, r.n); ok('trânsito anda', r.sit.slice(1).every((s) => s[1] > 3)); ok('ninguém preso mais de 30 s à vista', r.pico < 45, r.pico.toFixed(1) + ' s'); ok('carros ficam na rua', r.fora < 0.06, (r.fora * 100).toFixed(1) + '%'); ok('sem NaN', !r.nan); ok('passo da simulação abaixo de 3 ms', r.ms < 3, r.ms.toFixed(2) + ' ms');
  }
  if (parte === 'policia') {
    const p = await abre(); await pronto(p);
    const r = await p.evaluate(() => { const m = __jogo.m, P = m.policia, o = {}; const zera = () => { P.soltaTodos(); m.jogador.vida = 100; };
      const patr = () => m.frota.lista.filter((c) => c.tipo === 'policia' && c.motorista === 'npc').length; __jogo.passo(300); o.patrulha = patr();
      let c = poe('sedan', 6, 0, 0); let v = m.frota.criar('policia', 6, 24, 0, 'transito'); v.motorista = 'npc'; v.via = { eixo: 'z', i: 3, s: 1, f: 1 }; v.prox = 4; m.transito.zera(v); v.cruzeiro = 0; for (let k = 0; k < 200 && !P.estrelas; k++) __jogo.passo(1, { y: 1 }); o.viatura = P.estrelas; m.frota.remover(v); zera();
      c = poe('esportivo', -6.1, 200, Math.PI); v = m.frota.criar('policia', 13, 90, 0, 'transito'); v.motorista = 'npc'; v.via = { eixo: 'z', i: 3, s: 1, f: 1 }; v.prox = 5; m.transito.zera(v); v.solto = 99; for (const q of [...m.frota.lista]) if (q !== c && q !== v) m.frota.remover(q); for (let k = 0; k < 420 && !P.estrelas; k++) { __jogo.passo(1, { y: 1 }); } o.velocidade = P.estrelas; zera(); for (const q of [...m.frota.lista]) if (q.tipo === 'policia') m.frota.remover(q);
      c = poe('sedan', 45 - 33, -270 + 28, Math.PI / 2); for (let k = 0; k < 240 && !P.estrelas; k++) __jogo.passo(1, { y: 1 }); o.cones = P.estrelas; o.caidos = m.efeitos.vivos.size; zera();
      const ped = m.pessoas.criar(287, 100, 0); c = poe('sedan', 287, 84, 0); ped.x = 287; ped.z = 100; ped.estado = 'praia'; for (let k = 0; k < 200 && !P.estrelas; k++) { ped.x = c.x; __jogo.passo(1, { y: 1 }); } o.atropela = P.estrelas; o.pedestre = ped.estado; zera();
      // Cinco estrelas: chegam viaturas, veem, e perdem o jogador escondido longe.
      c = poe('esportivo', 180 - 6, 0, Math.PI); P.define(5); for (let k = 0; k < 60 * 14; k++) { __jogo.passo(1, {}); m.jogador.vida = 100; P.preso = 0; c.vida = 100; } o.chegaram = m.frota.lista.filter((q) => q.papel === 'perseguicao').length; o.viram = P.visto; o.perto = +P.perto.toFixed(1);
      m.jogador.sair(true); Object.assign(m.jogador.p, { x: -45 + 2, z: -45 + 45 - 90 + 90 + 45 }); for (const q of [...m.frota.lista]) if (q.papel === 'perseguicao') { q.x = 270 - 3; q.z = -300; } P.t = 99; let t = 0; while (P.estrelas && t < 60 * 60) { P.t = 9; for (const q of m.frota.lista) if (q.papel === 'perseguicao') { q.x = 267; q.vx = q.vz = 0; } __jogo.passo(1); t++; } o.fuga = +(t / 60).toFixed(1); o.livre = P.estrelas;
      // Perseguição em movimento: volta de quarteirões a uns 100 km/h com três estrelas.
      o.persegue = []; for (const t of ['esportivo', 'conversivel', 'sedan', 'esportivo']) { P.soltaTodos(); c = poe(t, -90 - 6, 100, Math.PI); P.t = 0; P.define(3); const V = [[-90, -225], [90, -225], [90, 135], [-90, 135]]; let i = 0, vi = 0, cola = 0, n = 0; for (let k = 0; k < 60 * 30; k++) { const q = V[i % 4]; if (Math.hypot(q[0] - c.x, q[1] - c.z) < 14) i++; __jogo.passo(1, guia({ x: q[0], z: q[1] }, 0.85)); c.vida = 100; m.jogador.vida = 100; P.preso = 0; if (k > 480) { n++; vi += P.estrelas && P.visto ? 1 : 0; cola += P.perto < 30 ? 1 : 0; } } o.persegue.push([+(vi / n).toFixed(2), +(cola / n).toFixed(2), P.estrelas]); zera(); }
      // Preso: parado com viatura colada.
      c = poe('sedan', 90 + 6, 0, 0); P.t = 0; P.define(1); m.jogador.dinheiro = 1000; t = 0; while (m.jogador.estado !== 'fim' && t < 60 * 60) { __jogo.passo(1); m.jogador.vida = 100; t++; } o.preso = m.jogador.fim; o.tPreso = +(t / 60).toFixed(1); __jogo.passo(60 * 5); o.voltou = m.jogador.estado; o.grana = m.jogador.dinheiro; o.est = P.estrelas;
      return o; });
    console.log(JSON.stringify(r)); ok('patrulha com zero estrelas', r.patrulha >= 1, r.patrulha); ok('estrela por bater em viatura', r.viatura >= 1); ok('estrela por velocidade perto da polícia', r.velocidade >= 1); ok('estrela por derrubar objetos', r.cones >= 1, r.caidos + ' objetos'); ok('estrela por atropelar', r.atropela >= 1, r.pedestre); ok('cinco estrelas trazem viaturas', r.chegaram >= 4, r.chegaram); ok('viaturas encontram o jogador', r.viram && r.perto < 25, r.perto + ' m'); ok('perseguição acompanha quem foge rodando', r.persegue.every((q) => q[2] > 0 && q[0] > 0.4), 'visto, colado e estrelas em 4 fugas: ' + JSON.stringify(r.persegue)); ok('esconder limpa as estrelas', r.livre === 0, r.fuga + ' s'); ok('parado e cercado, é preso', r.preso === 'preso', r.tPreso + ' s'); ok('volta com menos dinheiro e sem estrelas', r.voltou === 'pe' && r.grana < 1000 && r.est === 0, '$' + r.grana);
  }
  if (parte.startsWith('missoes')) {
    const q = { missoes1: ['c1', 'e1'], missoes2: ['c2', 'f2'], missoes3: ['f1', 'e2'], missoes4: [] }[parte], p = await abre(); await pronto(p);
    for (const id of q) {
      // A polícia e o trânsito têm sorte no meio: o robô tem até 3 tentativas, e cada derrota fica escrita.
      let r; const falhas = []; for (let vez = 1; vez <= 3; vez++) { r = await p.evaluate(async (id) => { const { MISSOES } = await import('jogo/missoes.js'); const m = __jogo.m, M = m.missoes, q = MISSOES.find((k) => k.id === id); ruim.length = 0; if (m.jogador.estado === 'fim') __jogo.passo(60 * 5); M.pausa = 0; m.policia.soltaTodos(); m.jogador.vida = 100; const g0 = m.jogador.dinheiro;
        if (q.tipo === 'entrega') { if (m.jogador.carro) m.jogador.sair(true); Object.assign(m.jogador.p, { x: q.x, z: q.z }); M.saiu = true; __jogo.passo(3); const c = M.ativa?.a || M.ativa?.carro; if (!c) return { erro: 'não começou' }; Object.assign(m.jogador.p, { x: c.x + 1.7, z: c.z }); m.jogador.trocou = 0; __jogo.passo(1, { entra: true }); __jogo.passo(40); if (m.jogador.carro !== c) return { erro: 'não entrou no carro' }; }
        else { poe('esportivo', q.x, q.z + (q.id === 'c1' ? 9 : 0), Math.PI); M.saiu = true; __jogo.passo(2); if (!M.ativa) for (let k = 0; k < 300 && !M.ativa; k++) __jogo.passo(1, guia(q, 0.4)); }
        if (!M.ativa) return { erro: 'não começou' }; const lim = M.ativa.limite; let t = 0; m.hud.resultado = (ok, n, txt, v) => { window.R = { ok, txt, v, pol: Math.round(m.policia.perto), em: [m.jogador.x, m.jogador.z].map(Math.round), carro: m.jogador.carro?.vida | 0 }; }; window.R = null;
        while (M.ativa && t < 60 * 250) { const d = M.destino(); let i = guia(d, { entrega: 0.62, corrida: 1, fuga: 1.35 }[q.tipo]); if (q.tipo === 'entrega' && Math.hypot(d.x - m.jogador.x, d.z - m.jogador.z) < 16) i.y = m.jogador.carro?.vf > 5 ? -1 : 0.4; __jogo.passo(1, i); vigia(); t++; }
        return { ...window.R, lim, t: +(t / 60).toFixed(1), ganho: m.jogador.dinheiro - g0, ruim: ruim.slice(0, 3), vida: m.jogador.vida | 0 }; }, id); if (r.ok || r.ruim?.length) break; falhas.push(r.erro || r.txt); }
      console.log(id, JSON.stringify(r)); ok(`${id} dá para vencer`, r.ok, (r.erro || r.txt) + (falhas.length ? ` (antes perdeu: ${falhas.join('; ')})` : '')); ok(`${id} sem atravessar nada`, r.ruim?.length === 0, r.ruim);
    }
    if (parte === 'missoes4') {
      const r = await p.evaluate(async () => { const { MISSOES } = await import('jogo/missoes.js'); const m = __jogo.m, M = m.missoes, o = {}; let R; m.hud.resultado = (ok, n, t) => { R = { ok, t }; };
        const ini = (id) => { const q = MISSOES.find((k) => k.id === id); R = null; M.pausa = 0; m.policia.soltaTodos(); m.jogador.vida = 100; if (m.jogador.estado === 'fim') __jogo.passo(60 * 5); M.comeca(q); return q; };
        if (m.jogador.carro) m.jogador.sair(true); ini('c1'); o.aPe = !M.ativa;
        poe('sedan', 286.5, 60, 0); ini('c1'); M.ativa.t = 9999; M.ativa.espera = 0; __jogo.passo(2); o.tempo = R?.t; ini('c1'); M.ativa.espera = 0; m.jogador.sair(true); __jogo.passo(60 * 11); o.largou = R?.t;
        ini('e1'); M.ativa.carro.vida = 0; __jogo.passo(2); o.destruido = R?.t; ini('e1'); m.jogador.encerra('apagou'); o.apagou = R?.t; __jogo.passo(60 * 5); o.voltou = m.jogador.estado;
        ini('f1'); o.est = m.policia.estrelas; m.jogador.encerra('preso'); o.preso = R?.t; __jogo.passo(60 * 5); ini('f1'); o.repete = !!M.ativa; M.falha('x');
        // Dinheiro por manobra: salto na rampa da praia e drift na avenida.
        let g = m.jogador.dinheiro; poe('esportivo', 304, -160, 0); let noAr = 0; for (let k = 0; k < 420; k++) { __jogo.passo(1, { y: 1, x: Math.max(-1, Math.min(1, (m.jogador.carro.x - 304) * 0.3)), corre: k > 30 }); noAr = Math.max(noAr, m.jogador.carro.ar); } o.salto = m.jogador.dinheiro - g; o.ar = +noAr.toFixed(2);
        // Drift de verdade: virar a esquina da avenida com freio de mão, em várias velocidades e pontos de freada.
        o.drift = 0; o.curvas = 0; o.tDrift = 0; for (const D of [18, 24, 30]) for (const vm of [17, 22, 27]) { const c = poe('esportivo', 90, 225, Math.PI); for (const q of [...m.frota.lista]) if (q !== c) m.frota.remover(q); m.missoes.bateu = false; g = m.jogador.dinheiro; let fr = 0, t = 0; for (let k = 0; k < 480; k++) { m.transito.t = 9; const ini = c.z < 135 + D; if (ini) t++; const da = window.dif(c.a, Math.PI / 2 + 0); __jogo.passo(1, !ini ? { y: c.vf < vm ? 1 : 0 } : t < 34 ? { x: 1, y: 0.5, freioMao: true } : { y: c.vf > 24 ? 0 : 1, x: Math.max(-1, Math.min(1, -da * 1.6)) }); fr = Math.max(fr, m.missoes.tDrift); } const v = m.jogador.dinheiro - g; if (v > 0) o.curvas++; o.drift = Math.max(o.drift, v); o.tDrift = Math.max(o.tDrift, +fr.toFixed(2)); }
        return o; });
      console.log(JSON.stringify(r)); ok('corrida pede carro', r.aPe); ok('falha por tempo', /tempo/.test(r.tempo)); ok('falha por largar o carro', /largou/.test(r.largou)); ok('falha por destruir o carro', /destru/.test(r.destruido)); ok('falha ao apagar e volta', /apagou/.test(r.apagou) && r.voltou === 'pe'); ok('fuga começa com estrelas', r.est === 2); ok('falha ao ser preso', /preso/.test(r.preso)); ok('missão pode repetir', r.repete); ok('salto paga', r.salto > 0, `$${r.salto}, ${r.ar} s no ar`); ok('drift na esquina paga', r.curvas >= 3, `${r.curvas} de 9 curvas, até $${r.drift}, ${r.tDrift} s`);
    }
  }
  if (parte === 'bordas') {
    const p = await abre(); await pronto(p);
    const lug = await p.evaluate(async () => { const { MISSOES } = await import('jogo/missoes.js'), l = []; const v = (n, x, z, r) => { const q = { x, z }; window.mapa.empurrar(q, r); if (Math.hypot(q.x - x, q.z - z) > 0.01) l.push(n); }; for (const q of MISSOES) { v(q.id + ' início', q.x, q.z, 3); if (q.fim) v(q.id + ' fim', ...q.fim, 3); if (q.carro) v(q.id + ' carro', q.carro[0], q.carro[1], 2.4); for (const c of q.pontos || []) v(q.id + ' ponto', c[0], c[1], 5); } return l; });
    ok('marcadores em lugar livre', !lug.length, lug.join(', '));
    const r = await p.evaluate(() => { const m = __jogo.m, o = {}, L = window.mapa.LIM; ruim.length = 0; const J = m.jogador;
      // A pé, empurrando contra a borda em toda a volta.
      const anda = (x, z, a, n) => { if (J.carro) J.sair(true); Object.assign(J.p, { x, z, y: 0.2 }); m.camera.a = a; for (let k = 0; k < n; k++) { m.camera.a = a; __jogo.passo(1, { y: 1, corre: true, pula: k % 70 === 0 }); vigia(); } return [J.p.x, J.p.z].map(Math.round); };
      o.leste = anda(330, 60, Math.PI / 2, 500); o.oeste = anda(-281, 0, -Math.PI / 2, 200); o.norte = anda(40, -326, Math.PI, 200); o.sul = anda(40, 326, 0, 200); o.ne = anda(340, -300, Math.PI * 0.75, 600);
      // De carro a toda contra prédios, bordas e mar.
      const bate = (x, z, a, n) => { const c = poe('esportivo', x, z, a); for (let k = 0; k < n; k++) { c.nitro = 1; c.vida = 100; J.vida = 100; __jogo.passo(1, { y: 1, corre: true, x: k % 90 > 70 ? 1 : 0 }); if (J.carro) vigia(); } const q = [c.x, c.z].map(Math.round); if (J.carro) J.sair(true); return q; };
      let s = 7; const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647); o.batidas = 0; for (let k = 0; k < 26; k++) { const v = k % 2 ? [window.mapa.X[(rnd() * 7) | 0] + 3, -300 + rnd() * 600] : [-260 + rnd() * 520, window.mapa.Z[(rnd() * 8) | 0] + 3]; bate(v[0], v[1], rnd() * 6.28, 260); o.batidas++; }
      o.mar = bate(300, 60, Math.PI / 2, 500); o.fimSul = bate(320, 290, 0, 300); m.policia.soltaTodos();
      // Entrar e sair de todo tipo de carro, e sair colado na parede.
      o.troca = 0; for (const t of ['sedan', 'taxi', 'policia', 'esportivo', 'conversivel', 'picape', 'van']) { const c = poe(t, -180 - 6, 20, 0); if (J.carro === c && J.estado === 'carro') o.troca++; __jogo.passo(20); __jogo.passo(1, { entra: true }); if (J.estado === 'pe') o.troca++; __jogo.passo(40); vigia(); }
      const { predios } = window.mapa, pr = predios.find((q) => !q.semColisor && q.tipo === 'medio'); poe('sedan', pr.x + pr.lx / 2 + 1.05, pr.z, 0); J.sair(true); __jogo.passo(5); vigia();
      // Carro colado atrás, de vários lados: a câmera não pode ficar dentro da lataria.
      const naLata = () => { const K = m.camera.cam.position; return m.frota.lista.some((q) => { const S = Math.sin(q.a), Q = Math.cos(q.a), dx = K.x - q.x, dz = K.z - q.z; return Math.abs(dx * S + dz * Q) < q.e.L / 2 && Math.abs(-dx * Q + dz * S) < q.e.W / 2 && K.y < q.y + q.e.H; }); };
      o.lata = 0; for (const [t, gap] of [['policia', 4.7], ['picape', 5.2], ['van', 6], ['policia', 7], ['policia', 8]]) { const c = poe('sedan', 180 + 6, 0, Math.PI); for (const q of [...m.frota.lista]) if (q !== c) m.frota.remover(q); m.camera.corta(Math.PI); __jogo.passo(60); m.frota.criar(t, c.x, c.z + gap, Math.PI, 'parado'); for (let k = 0; k < 60; k++) { m.transito.t = 9; __jogo.passo(1); if (k > 20 && naLata()) o.lata++; } }
      o.ruim = ruim.slice(0, 6); o.nRuim = ruim.length; return o; });
    console.log(JSON.stringify(r)); ok('limites seguram a pé', r.leste[0] <= 357 && r.oeste[0] >= -285 && r.norte[1] >= -330 && r.sul[1] <= 330); ok('nunca dentro de prédio, abaixo do chão ou NaN', r.nRuim === 0, r.ruim.join(' | ')); ok('câmera fora do carro colado atrás', r.lata === 0, r.lata + ' quadros dentro'); ok('carro para no mar', r.mar[0] <= 357, r.mar); ok('entra e sai dos 7 modelos', r.troca === 14, r.troca + '/14');
  }
  if (parte === 'tela') {
    const conta = () => { const E = ['#topo', '#missao', '#canto', '#painel', '#aviso', '#manobra', '#titulo', '#conta', '#dica', '#carronome', '#bairro', ...[...document.querySelectorAll('#toque button, #pino')].filter((e) => getComputedStyle(e.parentElement).display !== 'none')], R = E.map((e) => { const q = typeof e === 'string' ? document.querySelector(e) : e, r = q.getBoundingClientRect(); return { n: typeof e === 'string' ? e : q.dataset.b || q.id, l: r.left, t: r.top, r: r.right, b: r.bottom, c: r.width > 0 && !!q.closest('#toque') && q.id !== 'pino', w: getComputedStyle(q).visibility === 'hidden' ? 0 : r.width }; }).filter((r) => r.w > 0), o = []; for (const a of R) if (a.l < 0 || a.t < 0 || a.r > innerWidth || a.b > innerHeight) o.push(a.n + ' fora da tela'); const cru = (a, b) => { if (a.c && b.c) { const d = Math.hypot((a.l + a.r - b.l - b.r) / 2, (a.t + a.b - b.t - b.b) / 2); return d < (a.r - a.l + b.r - b.l) / 4 + Math.min(a.b - a.t, b.b - b.t) * 0 + 2; } return a.l < b.r && b.l < a.r && a.t < b.b && b.t < a.b; }; for (let i = 0; i < R.length; i++) for (let j = i + 1; j < R.length; j++) if (cru(R[i], R[j])) o.push(R[i].n + ' x ' + R[j].n); return o; };
    for (const t of [0, 1]) { const p = await abre(url, { viewport: { width: 844, height: 390 }, hasTouch: !!t, isMobile: !!t }); await pronto(p);
    for (const [w, h] of t ? [[568, 320], [667, 375], [844, 390], [932, 430], [1180, 820]] : [[1920, 1080], [1366, 768], [1024, 640], [800, 500]]) { await p.setViewportSize({ width: w, height: h });
      const o = await p.evaluate(async (f) => { const m = __jogo.m; poe('esportivo', 270 + 6, 60, 0); m.policia.define(5); m.jogador.dinheiro = 1234567; m.hud.missao('Encomenda Falena: entregue sem bater', 125, 'Carro: 100%'); m.ganha(3500); __jogo.passo(3); __jogo.desenha(); m.hud.aviso('Excesso de velocidade perto da polícia', 'ruim'); m.hud.manobra('DRIFT +$1.250', true); m.hud.titulo('Carro do Colecionador', 'Entrega'); m.hud.dica('Clique na tela para girar a câmera'); m.hud.carro(m.jogador.carro); m.hud.mostra('bairro', 3000); if (!m.entrada.toque) m.hud.contagem(3); await new Promise((r) => setTimeout(r, 450)); const mede = new Function('return (' + f + ')()'), o = mede(); if (!m.entrada.toque) return o;
        // No toque só um aviso aparece por vez: mede cada um sozinho, com a pilha parada.
        const F = [...document.querySelectorAll('#centro > *')], antes = F.map((e) => e.className); if (!document.querySelector('#conta').textContent) document.querySelector('#conta').textContent = '3';
        for (const e of F) { for (const x of F) { x.classList.toggle('on', x === e); x.style.animation = 'none'; } o.push(...mede().map((q) => '[' + e.id + '] ' + q)); } F.forEach((e, i) => { e.className = antes[i]; e.style.animation = ''; }); return [...new Set(o)]; }, conta.toString());
      ok(`painel sem sobreposição ${w}x${h}${t ? ' toque' : ''}`, !o.length, o.join(', ')); if (process.env.FOTOS) await p.screenshot({ path: `${process.env.FOTOS}/tela_${w}.png` });
    } await p.context().close(); }
  }
  if (parte === 'arquivo') {
    // Qualidade automática com tempos de quadro simulados.
    const q = await abre(); const r = await q.evaluate(async () => { __jogo.congela(); __jogo.jogar(); const roda = (s, f) => { let t = 0; while (t < s) { const d = f(__jogo.ajuste().nivel); __jogo.mede(d); t += d; } return __jogo.ajuste(); }; return { fraca: roda(30, (n) => 0.034 / (1 + n * 0.45)), volta: roda(60, () => 0.0167) }; }); const q2 = await abre(); const t30 = await q2.evaluate(() => { __jogo.congela(); __jogo.jogar(); let t = 0; while (t < 30) { __jogo.mede(0.0333); t += 0.0333; } return __jogo.ajuste(); });
    ok('placa fraca baixa a qualidade', r.fraca.nivel >= 1, JSON.stringify(r)); ok('volta a subir a 60 Hz', r.volta.nivel < r.fraca.nivel); ok('tela travada em 30 não perde imagem', t30.nivel === 0 && t30.fixo, JSON.stringify(t30)); await q.context().close(); await q2.context().close();
    // O arquivo único, por file://, com teclado e mouse de verdade.
    const p = await abre('file://' + path.join(RAIZ, 'COSTA-NEON.html')); const est = () => p.evaluate(() => __jogo.estado());
    ok('abre no menu', (await est()) === 'menu'); await p.click('#jogar'); await p.waitForTimeout(400); ok('botão Jogar começa', (await est()) === 'jogo'); const preso = await p.evaluate(() => !!document.pointerLockElement);
    const z0 = await p.evaluate(() => __jogo.m.jogador.p.z); const ate = (fn, x) => p.waitForFunction(fn, x, { timeout: 25000 }).then(() => true, () => false); await p.keyboard.down('KeyW'); const andou = await ate((z) => __jogo.m.jogador.p.z < z - 0.4, z0); await p.keyboard.up('KeyW'); ok('W anda', andou);
    const a0 = await p.evaluate(() => __jogo.m.camera.a); await p.mouse.move(400, 300); await p.mouse.down(); await p.mouse.move(520, 300, { steps: 4 }); const girou = await ate((a) => Math.abs(__jogo.m.camera.a - a) > 0.05, a0); await p.mouse.up(); ok('mouse gira a câmera', girou);
    if (preso) { await p.evaluate(() => document.exitPointerLock()); await p.waitForTimeout(300); ok('soltar o mouse (ESC do navegador) pausa', (await est()) === 'pausa'); } else { await p.keyboard.press('Escape'); ok('ESC pausa', (await est()) === 'pausa'); }
    const t0 = await p.evaluate(() => __jogo.m.tempo); await p.waitForTimeout(300); ok('pausa congela o jogo', (await p.evaluate(() => __jogo.m.tempo)) === t0); ok('pausa cala o som', (await p.evaluate(() => __jogo.m.som.c?.state)) !== 'running'); await p.keyboard.press('Escape'); await p.waitForTimeout(250); ok('ESC continua', (await est()) === 'jogo');
    await p.evaluate(() => { const m = __jogo.m, c = m.frota.lista.find((q) => q.papel === 'parado'); Object.assign(m.jogador.p, { x: c.x + 1.8, z: c.z }); }); await p.keyboard.press('KeyE'); ok('E entra no carro', await ate(() => __jogo.m.jogador.estado === 'carro'));
    await ate(() => document.querySelector('#radio').textContent); const r0 = await p.textContent('#radio'); await p.keyboard.press('KeyR'); ok('R troca a rádio', await ate((t) => document.querySelector('#radio').textContent !== t, r0), r0 + ' → ' + (await p.textContent('#radio'))); const som = await p.evaluate(async () => { const S = __jogo.m.som, a = S.c.createAnalyser(); a.fftSize = 2048; S.mestre.connect(a); const b = new Float32Array(2048); let pico = 0, soma = 0, n = 0; for (let k = 0; k < 40; k++) { await new Promise((r) => setTimeout(r, 50)); a.getFloatTimeDomainData(b); for (const v of b) { pico = Math.max(pico, Math.abs(v)); soma += v * v; n++; } } return { pico: +pico.toFixed(3), rms: +Math.sqrt(soma / n).toFixed(4) }; }); ok('motor e rádio soam sem estourar', som.rms > 0.01 && som.pico < 1.6, JSON.stringify(som)); ok('som ligado', (await p.evaluate(() => __jogo.m.som.c?.state)) === 'running');
  }
  ok('nenhum erro no console', !erros.length, erros.slice(0, 3).join('\n').slice(0, 900)); await b.close(); serv.close(); console.log(`${parte}: ${res.filter(Boolean).length} de ${res.length}`); process.exit(res.every(Boolean) ? 0 : 1);
})();
