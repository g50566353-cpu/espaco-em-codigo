// Custo por quadro em celular e tablet, com a cidade cheia e sempre com a mesma gente: lógica, preparo do quadro, pintura (feita pelo processador) e dados enviados à placa.
// Depois um passeio sem aquecer nada, para achar engasgos. O navegador de teste não tem placa de vídeo: os milissegundos só comparam versões na mesma máquina.
// Uso: node testes/ritmo.cjs <celular|tablet> [nivel] [código a rodar antes]. Rode um de cada vez.
const { abre } = require('./abre.cjs'), ap = process.argv[2] || 'celular', nv = +(process.argv[3] ?? 2), antes = process.argv[4] || '';
(async () => {
  const { p, erros, fecha } = await abre({ aparelho: ap, emula: ap === 'tablet' ? 'iPad (gen 7) landscape' : 'iPhone 13 landscape', semente: 7 });
  const r = await p.evaluate(async ([nv, antes]) => {
    const { m, mapa } = __jogo, J = m.jogador, gl = m.renderer.getContext(), px = new Uint8Array(4), R = {}; m.salva = () => {}; __jogo.nivel(nv); m.ceu.hora = 10; m.renderer.info.autoReset = false; if (antes) await (0, eval)(`(async () => { ${antes} })()`);
    let bytes = 0; for (const f of ['bufferData', 'bufferSubData', 'texSubImage2D', 'texImage2D']) { const o = gl[f].bind(gl); gl[f] = (...a) => { const d = a.find((q) => ArrayBuffer.isView(q)); bytes += d ? d.byteLength : 0; return o(...a); }; }
    const ord = (l, q = 0.5) => [...l].sort((a, b) => a - b)[Math.min(l.length - 1, Math.floor(l.length * q))], med = (l, q) => +ord(l, q).toFixed(2), vai = (x, z, sob) => { if (J.carro) J.sai(true); J.sub = !!sob; Object.assign(J.p, { x, z, y: sob ? mapa.terreno(x, z) + 2 : mapa.alturaChao(x, z), vx: 0, vy: 0, vz: 0 }); }, quadro = (e) => { const a = performance.now(); __jogo.passo(1, e); m.tela.passo(1 / 60); const b = performance.now(); bytes = 0; m.renderer.info.reset(); __jogo.desenha(1 / 60); const c = performance.now(); gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px); return [b - a, c - b, performance.now() - c]; };
    // O passeio vem primeiro: é quando modelos e efeitos aparecem pela primeira vez.
    vai(0, 131); m.camera.corta(3.1); const g0 = m.renderer.info.memory.geometries, eng = []; for (let k = 0; k < 150; k++) { if (k % 75 === 74) { vai(k > 75 ? -200 : -90, k > 75 ? 120 : 87.7); m.camera.corta(1.57); } const q = quadro({ y: 1, corre: true, ox: 0.01 }); eng.push(q[0] + q[1]); for (let j = 0; j < 3; j++) __jogo.passo(1, { y: 1, corre: true }); }
    R['passeio (engasgos)'] = { 'lógica ms': med(eng), 'preparo ms': med(eng, 0.99), 'pintura ms': med(eng, 1), 'KB enviados': m.renderer.info.memory.geometries - g0 };
    for (const [nome, x, z, carro, sob] of [['praça', 0, 131], ['rua, de carro', -90, 87.7, 'popular'], ['fazenda', -200, 120], ['porto', 215, 272], ['recife', 290, 400, null, 1]]) {
      vai(x, z, sob); m.camera.corta(nome === 'praça' ? 3.1 : 1.57); for (let k = 0; k < 600; k++) { m.mar.ar = 60; if (k % 120 === 0) __jogo.mostra(); __jogo.passo(1); }
      if (carro) J.entra(m.frota.cria(carro, x, z, Math.PI / 2));
      const L = [], D = [], G = [], B = [], C = [], T = []; for (let k = 0; k < 26; k++) { m.mar.ar = 60; const q = quadro({ y: 1 }); if (k > 5) { L.push(q[0]); D.push(q[1]); G.push(q[2]); B.push(bytes / 1024); C.push(m.renderer.info.render.calls); T.push(m.renderer.info.render.triangles / 1000); } }
      R[nome] = { 'lógica ms': med(L), 'preparo ms': med(D), 'pintura ms': med(G), 'KB enviados': med(B), chamadas: med(C), 'mil tri': med(T) };
    } return R;
  }, [nv, antes]); console.log(ap, 'nível', nv, antes.slice(0, 60)); console.table(r); console.log('no passeio: mediana, 99% e pior quadro em ms (lógica e preparo) e geometrias novas'); if (erros.length) console.log(erros.join('\n')); await fecha();
})();
