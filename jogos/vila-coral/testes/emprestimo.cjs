// Pega emprestado, pelo botão de verdade, veículos do trânsito: quem dirigia tem de descer, aparecer no chão e fora de tudo, e chegar à calçada. Uso: node testes/emprestimo.cjs [pasta das fotos]
const { abre } = require('./abre.cjs');
(async () => {
  const { p, erros, fecha } = await abre({ w: 960, h: 540 }); if (erros.length) { console.log(erros.join('\n')); process.exit(1); }
  await p.evaluate(async () => {
    const { m, mapa } = __jogo, J = m.jogador, { distVeiculo } = await import('jogo/frota.js'); m.transito.passo = () => {};
    window.E = {
      cria(tipo, e, lado, t = 0.5, inverte = false) {
        for (const c of [...m.frota.lista]) if (c.trilho || c.emprestado) m.transito.tira(c); for (const o of m.gente.lista) o.p.some(); m.gente.lista.length = 0; m.gente.t = 1e9;
        const de = inverte ? e.b : e.a, em = inverte ? e.a : e.b, A = mapa.NOS[de], B = mapa.NOS[em], ux = (B.x - A.x) / e.L, uz = (B.z - A.z) / e.L, x = A.x + (B.x - A.x) * t - uz * 1.75, z = A.z + (B.z - A.z) * t + ux * 1.75, c = m.frota.cria(tipo, x, z, Math.atan2(ux, uz));
        c.trilho = { de, em, vai: mapa.NOS[em].viz.find((k) => k !== de) ?? de }; c.dono = 'npc'; c.v = 5; c.cruza = 8; const w = c.W / 2 + 0.7, C = Math.cos(c.a), S = Math.sin(c.a); Object.assign(J.p, { x: x + C * w * lado, z: z - S * w * lado, vx: 0, vz: 0, vy: 0, modo: 'pe' }); J.p.y = mapa.piso(J.p.x, J.p.z, c.y + 1.2); return c;
      },
      ve(o, c) { const p = o.p, g = p.corpo.grupo, mal = []; if (!p.visivel || !g.visible) mal.push('invisível'); if (Math.abs(p.y - mapa.alturaChao(p.x, p.z)) > 0.15) mal.push('fora do chão ' + (p.y - mapa.alturaChao(p.x, p.z)).toFixed(2)); for (const k of m.frota.lista) if (Math.abs(k.y - p.y) < 2 && distVeiculo(k, p.x, p.z) < 0.12) mal.push('dentro de ' + k.tipo); const q = { x: p.x, z: p.z }; mapa.empurrar(q, 0.2, p.y + 0.3, p.y + 1.6); if (Math.hypot(q.x - p.x, q.z - p.z) > 0.12) mal.push('dentro de objeto'); if (!J.carro && Math.hypot(J.p.x - p.x, J.p.z - p.z) < 0.6) mal.push('dentro do jogador'); return mal; },
    };
  });
  const r = await p.evaluate(() => {
    const { m, mapa } = __jogo, J = m.jogador, N = mapa.NOS, ruas = mapa.ARESTAS.filter((e) => N[e.a].viz.length > 1 && N[e.b].viz.length > 1), cid = ruas.filter((e) => N[e.a].cidade && N[e.b].cidade), est = ruas.filter((e) => !cid.includes(e) && e.L > 14), ruim = []; let casos = 0, sem = 0;
    const T = ['popular', 'esportivo', 'caminhonete', 'van', 'caminhao', 'onibus', 'viatura', 'moto'], lista = []; T.forEach((t, i) => { for (const lado of [1, -1]) { lista.push([t, cid[(i * 7 + (lado > 0 ? 3 : 0)) % cid.length], lado]); lista.push([t, est[(i * 5 + (lado > 0 ? 2 : 0)) % est.length], lado]); } }); est.filter((e) => e.vao || e.tipo === 'ponte').slice(0, 4).forEach((e, i) => lista.push(['popular', e, i % 2 ? 1 : -1]));
    for (const [t, e, lado] of lista) {
      casos++; const c = E.cria(t, e, lado, 0.5, casos % 3 === 0), nome = [t, e.a + '-' + e.b, lado]; __jogo.passo(1, { entra: true }); if (J.carro !== c) { ruim.push([...nome, 'não entrou']); continue; } const o = m.gente.lista.find((q) => q.desceu); if (!o || m.gente.lista.length !== 1) { ruim.push([...nome, 'ninguém desceu', m.gente.lista.length]); J.sai(true); continue; }
      __jogo.passo(8); const mal = E.ve(o, c); if (o.p.n === J.p.n) mal.push('igual ao jogador'); const x0 = o.x, z0 = o.z; let pior = 0, caiu = null;
      __jogo.passo(100, { y: 0.55 }); for (let k = 0; k < 60 && !mal.length; k++) { __jogo.passo(15, { freioMao: true }); if (!m.gente.lista.includes(o)) { caiu = 'sumiu'; break; } const s = E.ve(o, c); if (s.length) mal.push('andando: ' + s); const d = mapa.rua(o.x, o.z)?.d ?? 99; if (d > 4) pior = 1; if (pior) break; }
      if (!pior) mal.push('não saiu da pista ' + (caiu || '')); if (Math.hypot(o.x - x0, o.z - z0) < 0.5) mal.push('não andou'); if (mal.length) ruim.push([...nome, ...new Set(mal)]); if (J.carro) J.sai(true);
    }
    // Carro estacionado está vazio, e trânsito retirado não larga ninguém na rua.
    const c = E.cria('popular', cid[0], 1); c.trilho = null; c.dono = null; c.v = 0; __jogo.passo(1, { entra: true }); if (J.carro !== c || m.gente.lista.length) sem++; J.sai(true); const d = E.cria('popular', cid[1], 1); m.transito.tira(d); if (m.gente.lista.length) sem++;
    return { casos, vazio: sem, ruim };
  });
  console.log(JSON.stringify(r).slice(0, 2500));
  if (process.argv[2]) { for (const [n, tipo, k, lado, t] of [['cidade', 'popular', 0, 1, 12], ['anda', 'popular', 0, 1, 190], ['moto', 'moto', 1, 1, 12], ['onibus', 'onibus', 2, -1, 12]]) { await p.evaluate(([tipo, k, lado, t]) => { const { m, mapa } = __jogo, N = mapa.NOS, cid = mapa.ARESTAS.filter((e) => N[e.a].cidade && N[e.b].cidade); if (m.jogador.carro) m.jogador.sai(true); m.ceu.hora = 10; __jogo.nivel(1); const c = E.cria(tipo, cid[k * 5 + 8], lado); __jogo.passo(1, { entra: true }); __jogo.passo(t); const o = m.gente.lista[0]; const S = Math.sin(c.a), C = Math.cos(c.a), s = -lado; __jogo.olha(c.x + C * s * 7 + S * 6, c.y + 3.2, c.z - S * s * 7 + C * 6, (c.x + o.x) / 2, c.y + 0.9, (c.z + o.z) / 2); }, [tipo, k, lado, t]); await p.screenshot({ path: `${process.argv[2]}/emp-${n}.png` }); } }
  await fecha(); const mal = r.ruim.length || r.vazio || erros.length; console.log(mal ? 'FALHA ' + erros.join('\n').slice(0, 600) : 'emprestimo: tudo certo'); process.exit(mal ? 1 : 0);
})().catch((e) => { console.log('FALHA', e.message.slice(0, 700)); process.exit(1); });
