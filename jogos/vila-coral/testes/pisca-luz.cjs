// Procura luz que pisca: com a câmera quase parada e o sol (ou a lua) andando de verdade, nenhum ponto pode clarear e escurecer de um quadro para o outro.
// Passa pelo fim da tarde, pela hora em que os postes acendem e pela noite, a pé e com um carro de farol aceso. Uso: node testes/pisca-luz.cjs
const { abre, PASTA } = require('./abre.cjs');
(async () => {
  const { p, erros, fecha } = await abre({ w: 640, h: 360 }); let mal = 0; if (!erros.length) for (const [hora, x, z, a, carro] of [[12, -56, 92, 0.4], [17.5, 0, 131, 3.1], [18.45, -90, 87.7, 1.57, 'popular'], [21, -90, 87.7, 1.57, 'popular'], [21.5, 0, 131, 3.1], [22, -28, 44, 3.14], [23, 555, 60, 3, 'aviao'], [5.6, 60, 262, 1.57]]) {
    const r = await p.evaluate(([hora, x, z, a, carro]) => {
      const { m, mapa } = __jogo, J = m.jogador, c = document.querySelector('#c'), o = document.createElement('canvas'); __jogo.nivel(1); if (J.carro) J.sai(true); m.ceu.hora = hora; Object.assign(J.p, { x, z, y: mapa.alturaChao(x, z) }); if (carro) J.entra(m.frota.cria(carro, x, z, a)); __jogo.passo(60); m.camera.corta(a); m.ceu.hora = hora; __jogo.mostra(); for (let k = 0; k < 3; k++) __jogo.desenha(0.5, true);
      const W = (o.width = c.width), H = (o.height = c.height), g = o.getContext('2d', { willReadFrequently: true }), P = m.cam.position.clone(), N = 22, v = []; let n = 0; const cel = new Map(), luz = (d, k) => d[k] * 0.3 + d[k + 1] * 0.59 + d[k + 2] * 0.11;
      // Cada quadro anda 15 segundos no relógio do jogo: a sombra dá vários passos dentro da medição.
      for (let q = 0; q < N; q++) { m.ceu.hora = hora + q * 0.004; m.cam.position.set(P.x + q * 0.002, P.y + q * 0.001, P.z - q * 0.002); __jogo.desenha(1 / 60, true); g.drawImage(c, 0, 0); v.push(g.getImageData(0, 0, W, H).data); if (v.length > 3) v.shift(); if (v.length < 3) continue; for (let k = 0; k < v[0].length; k += 4) { const d1 = luz(v[1], k) - luz(v[0], k), d2 = luz(v[2], k) - luz(v[1], k); if (Math.abs(d1) > 22 && Math.abs(d2) > 22 && d1 * d2 < 0) { n++; const X = (k / 4) % W, Y = Math.floor(k / 4 / W), b = Math.floor(X / 30) + ',' + Math.floor(Y / 30); cel.set(b, (cel.get(b) || 0) + 1); } } }
      const t = [...cel].sort((q, w) => w[1] - q[1])[0]; return { n, onde: t?.[0] || '', pior: t?.[1] || 0 };
    }, [hora, x, z, a, carro]); /* Vinte comparações somadas: até 6 pontos por comparação numa região de 30 × 30 é contorno fino de coisa distante. */ const ok = r.pior <= 120; if (!ok) { mal++; await p.screenshot({ path: `${PASTA}/pisca-luz-${hora}.png` }); } console.log(ok ? 'certo' : 'RUIM', `${hora} h em ${x}, ${z}${carro ? ' de ' + carro : ''}: ${r.n} pontos, pior região ${r.pior} (${r.onde})`);
  } console.log(erros.join('\n')); await fecha(); process.exit(mal || erros.length ? 1 : 0);
})();
