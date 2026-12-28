// Entra e sai de todos os veículos pelo botão de verdade e confere se o personagem aparece, fora do veículo e no chão. Uso: node testes/saida.cjs
const { abre } = require('./abre.cjs');
(async () => {
  const { p, erros, fecha } = await abre({ w: 480, h: 270 }); if (erros.length) { console.log(erros.join('\n')); process.exit(1); }
  const r = await p.evaluate(async () => {
    const { m, mapa } = __jogo, J = m.jogador, { TIPOS } = await import('jogo/frota.js'), ruim = [], casos = []; m.transito.passo = () => {};
    for (const [t, e] of Object.entries(TIPOS)) for (const parado of [true, false]) {
      const agua = e.meio === 'agua', x = agua ? 300 : 548, z = agua ? 372 : 60, y = mapa.alturaChao(x, z), c = m.frota.cria(t, x, z, 0.4); Object.assign(J.p, { x: x + c.W / 2 + 0.8, z, y: agua ? -0.5 : y, vx: 0, vz: 0, vy: 0, modo: 'pe' }); J.entra(c); __jogo.passo(20); if (!parado) __jogo.passo(40, { y: 0.4 }); __jogo.passo(1, { entra: true }); let n = 0; while (J.carro && n++ < 900) { __jogo.passo(6, { mergulha: true, y: c.v > 0.5 ? -0.4 : 0 }); __jogo.passo(1, { entra: true }); }
      const saiu = !J.carro, logo = [J.p.visivel, J.p.corpo.grupo.visible]; __jogo.passo(20); const p = J.p, g = p.corpo.grupo, dx = p.x - c.x, dz = p.z - c.z, S = Math.sin(c.a), C = Math.cos(c.a), l = Math.abs(dx * C - dz * S), f = Math.abs(dx * S + dz * C), fora = l > c.W / 2 || f > c.L / 2, chao = p.modo === 'nada' || Math.abs(p.y - mapa.piso(p.x, p.z, p.y)) < 0.1; casos.push(t);
      if (!saiu || !logo[0] || !p.visivel || !g.visible || !fora || !chao || Math.hypot(g.position.x - p.x, g.position.z - p.z) > 0.05) ruim.push([t, parado, { saiu, logo, v: p.visivel, g: g.visible, fora, chao, l: +l.toFixed(2), f: +f.toFixed(2) }]); if (J.carro) J.sai(true); m.frota.tira(c);
    } return { casos: casos.length, tipos: Object.keys(TIPOS).length, ruim };
  });
  console.log(JSON.stringify(r)); await fecha(); const mal = r.ruim.length || erros.length; console.log(mal ? 'FALHA ' + erros : 'saida: tudo certo'); process.exit(mal ? 1 : 0);
})().catch((e) => { console.log('FALHA', e.message.slice(0, 500)); process.exit(1); });
