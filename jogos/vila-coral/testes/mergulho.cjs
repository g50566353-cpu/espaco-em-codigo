// Mergulho de verdade: desce, respira, sobe, abre baú, entra e sai do submarino, sobe no píer, descobre lugares e guarda tudo no progresso.
const { abre, PASTA } = require('./abre.cjs');
(async () => {
  const { p, erros, fecha } = await abre({ w: 800, h: 450 }); let mal = 0; const ve = (ok, t, x = '') => { if (!ok) mal++; console.log(ok ? 'ok   ' : 'FALHA', t, x); };
  if (!erros.length) {
    const r = await p.evaluate(() => {
      const { m, mapa } = __jogo, J = m.jogador, R = {}, anda = (n, e = {}) => __jogo.passo(n, e), poe = (x, z, y = -0.3) => { if (J.carro) J.sai(true); Object.assign(J.p, { x, z, y, vx: 0, vy: 0, vz: 0 }); J.sub = false; J.semAr = false; m.mar.ar = 60; anda(20); };
      poe(284, 372); R.boia = J.p.modo === 'nada' && !J.sub && J.y > -0.7; anda(120, { mergulha: true }); R.desce = J.sub && J.y < -3; __jogo.mostra(); R.camera = m.cam.position.y < 0; R.neblina = m.cena.fog.far < 100 && !m.ceu.domo.visible; R.chao = J.y >= mapa.terreno(J.x, J.z) - 0.05;
      const ar = m.mar.ar; anda(60); R.gasta = ar - m.mar.ar > 0.8; anda(240, { freioMao: true }); __jogo.mostra(); R.sobe = !J.sub && J.y > -0.7; R.volta = m.cena.fog.far > 500 && m.ceu.domo.visible; anda(180); R.enche = m.mar.ar > 59;
      // Fôlego no fim: sobe sozinho e ninguém se machuca.
      poe(262, 440); anda(200, { mergulha: true }); m.mar.ar = 0.5; anda(420, { mergulha: true }); R.semAr = J.y > -1.2 && !J.semAr;
      // Fonte de bolhas.
      poe(284, 398); anda(150, { mergulha: true }); m.mar.ar = 12; anda(150, { mergulha: true }); R.bolhas = m.mar.ar > 40;
      // Baú do porão.
      const antes = J.moedas, q = m.mar.baus[0]; poe(262, 419.4); J.sub = true; J.p.y = q.y + 0.3; anda(20, { mergulha: true }); R.acao = document.querySelector('#acao span').textContent; anda(1, { entra: true }); __jogo.mostra(); anda(90); R.bau = m.baus.has(0) && J.moedas - antes >= 75; R.tampa = q.t.rotation.x < -1.5; R.lugar = m.achados.has('naufragio');
      // Submarino: entra na tona, afunda, sai lá embaixo e volta.
      const s = m.frota.lista.find((c) => c.tipo === 'submarino'); if (J.carro) J.sai(true); s.x = 300; s.z = 420; s.y = -0.2; Object.assign(J.p, { x: 303, z: 420, y: -0.3 }); J.sub = false; anda(5); J.entra(s); anda(200, { mergulha: true, y: 1 }); R.sub = s.y < -5; R.subChao = s.y >= mapa.terreno(s.x, s.z) + 1; anda(60); R.piloto = Math.hypot(J.p.x - s.x, J.p.z - s.z) < 2; for (let k = 0; k < 200 && Math.hypot(s.vx, s.vz) > 6; k++) anda(1); anda(1, { entra: true }); anda(10); R.saiFundo = !J.carro && J.sub && J.y < -3; R.dist = +Math.hypot(J.p.x - s.x, J.p.z - s.z).toFixed(1); J.entra(s); anda(400, { freioMao: true }); R.tona = Math.abs(s.y + 0.2) < 0.15; J.sai(true); anda(5);
      // Embaixo do píer não sobe por dentro da madeira; ao lado, sobe nele.
      poe(228.5, 340, -4); J.sub = true; J.p.y = -4; anda(200, { freioMao: true }); R.pier = J.y < -0.9; poe(232, 326); anda(30); anda(1, { pula: true }); anda(5); R.subiu = J.y > 1 && J.p.modo === 'pe';
      m.salva(); const g = JSON.parse(localStorage.getItem('vila-coral-progresso-1')); R.salvo = g.baus.includes(0) && g.achados.includes('naufragio'); return R;
    });
    for (const [k, v] of Object.entries(r)) if (typeof v === 'boolean') ve(v, k); else console.log('     ', k, v); ve(/baú/.test(r.acao), 'botão do baú'); ve(r.dist < 4.5, 'saiu perto do submarino');
    // Nenhum lugar, baú ou bicho fica dentro da terra ou fora do mapa; progresso antigo e estragado abrem do mesmo jeito.
    const l = await p.evaluate(async () => { const { BAUS, LOCAIS_MAR, NADADORES } = await import('jogo/recifes.js'), T = __jogo.mapa.terreno, L = __jogo.mapa.LIM, x = []; for (const b of BAUS) if (b.x < L.x0 || b.x > L.x1 || b.z > L.z1) x.push('baú fora ' + b.id); for (const q of LOCAIS_MAR) if (q.fundo ? T(q.x, q.z) > -3 : T(q.x, q.z) < 0.5) x.push('altura ' + q.id); for (const n of NADADORES) for (let a = 0; a < 6.28; a += 0.2) { const t = T(n.x + Math.sin(a) * n.r, n.z + Math.cos(a) * n.r); if (t > -2.4) { x.push(`raso ${n.n} ${n.x},${n.z} ${t.toFixed(1)}`); break; } } return x; }).catch((e) => ['não leu: ' + e.message]); ve(!l.length, 'lugares do mar', l.join(' | '));
  }
  ve(!erros.length, 'sem erros', erros.join('\n')); await fecha();
  const b = await abre({ w: 640, h: 360, salvo: { moedas: 50, feitas: ['pao'], pegas: [0, 59], baus: [3, 99, 'x', -1], achados: ['nada', 'recife'] } }); const v = await b.p.evaluate(() => [[...__jogo.m.baus], [...__jogo.m.achados], __jogo.m.pegas.size]).catch((e) => String(e)); ve(JSON.stringify(v) === '[[3],["recife"],2]' && !b.erros.length, 'progresso com valores estranhos', JSON.stringify(v)); await b.fecha(); void PASTA; process.exit(mal ? 1 : 0);
})();
