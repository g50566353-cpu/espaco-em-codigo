// Jogo salvo num ponto que hoje fica dentro de um prédio: ao abrir, a pessoa aparece livre e consegue andar. Uso: node testes/salvo.cjs
const { abre } = require('./abre.cjs');
(async () => {
  let mal = 0; const ok = (c, t) => { console.log(c ? 'ok   ' : 'FALHA', t); if (!c) mal++; }; const { p, erros, fecha } = await abre({ w: 480, h: 270 });
  const r = await p.evaluate(() => { const { m, mapa } = __jogo, L = [], presos = []; for (const s of mapa.estaticos) if (s.n >= 330 && s.n < 340 || s.x < -140 && s.x > -270 && s.z > 0 && s.z < 200 && s.n < 330) for (const [a, b] of [[0, 0], [2.5, 2], [-3, -1.5]]) L.push([s.x + a, s.z + b]); for (const [x, z] of L) { const q = { x, z }, y = mapa.alturaChao(x, z); mapa.empurrar(q, 0.35, y, y + 1.6); if (!mapa.temSaida(q.x, q.z)) presos.push([+x.toFixed(1), +z.toFixed(1)]); } return { pontos: L.length, presos, inicio: mapa.temSaida(mapa.praca.x + 15.5, mapa.praca.z + 15.5) }; });
  ok(r.inicio, 'a praça tem saída'); console.log('      pontos', r.pontos, 'sem saída', JSON.stringify(r.presos.slice(0, 12)), r.presos.length);
  // Abre de novo com o jogo salvo em cada ponto ruim (até três) e nos prédios novos, e anda de verdade.
  const casos = [...r.presos.slice(0, 3), [84, -8], [92.9, -3]]; for (const [x, z] of casos) {
    await p.evaluate(([x, z]) => { const k = 'vila-coral-progresso-1', s = JSON.parse(localStorage.getItem(k) || '{}'); s.pos = { x, z, a: 0 }; const t = JSON.stringify(s); window.addEventListener('pagehide', () => localStorage.setItem(k, t)); localStorage.setItem(k, t); }, [x, z]); await p.reload(); await p.waitForFunction(() => window.__jogo, null, { timeout: 60000 });
    const v = await p.evaluate(() => { const { m } = __jogo, J = m.jogador, x0 = J.p.x, z0 = J.p.z; let d = 0; for (let k = 0; k < 8; k++) { m.camera.a = k * 0.785; J.p.x = x0; J.p.z = z0; __jogo.passo(150, { y: 1 }); d = Math.max(d, Math.hypot(J.p.x - x0, J.p.z - z0)); } return { x0: +x0.toFixed(1), z0: +z0.toFixed(1), anda: +d.toFixed(1) }; }); ok(v.anda > 4, `salvo em ${x},${z}: aparece em ${v.x0},${v.z0} e anda ${v.anda} m`);
  }
  ok(!erros.length, 'nenhum erro ' + erros.slice(0, 3).join(' | ')); await fecha(); process.exit(mal ? 1 : 0);
})();
