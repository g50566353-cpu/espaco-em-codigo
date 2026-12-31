// Fotografa os modelos do pacote lado a lado. Uso: node testes/folha.cjs <pasta das fotos> [cena...]
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), RAIZ = path.join(__dirname, '..'), FOTOS = process.argv[2], so = process.argv.slice(3);
const T = { '.js': 'text/javascript', '.html': 'text/html' }, s = http.createServer((q, r) => fs.readFile(path.join(RAIZ, decodeURIComponent(q.url.split('?')[0])), (e, d) => { r.writeHead(e ? 404 : 200, { 'content-type': T[path.extname(q.url)] || 'application/octet-stream' }); r.end(d); }));
(async () => {
  await new Promise((r) => s.listen(0, r)); const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 1500, height: 800 } }); p.on('pageerror', (e) => console.log('ERRO', e.message)); p.on('console', (m) => m.type() === 'error' && console.log('ERRO', m.text()));
  await p.goto(`http://localhost:${s.address().port}/testes/folha.html`); await p.waitForFunction(() => window.pronto, null, { timeout: 60000 });
  const cenas = await p.evaluate(() => {
    const M = modelos, c = {}, fila = (l, z0, op = {}) => { let x = 0; const o = l.map((n) => { const m = M.find((q) => q.n === n), w = Math.max(m.tam[0], op.lado ? m.tam[2] : 0) * U * (op.e || 1); x += w / 2 + (op.vao || 0.4); const r = { n, x, z: z0, ...op }; x += w / 2; return r; }); for (const i of o) i.x -= x / 2; return { o, x }; };
    const vista = (l, op, k = 1) => { const f = fila(l, 0, op); return [f.o, { cam: [f.x * 0.12, f.x * 0.32 * k, f.x * 0.78 * k], alvo: [0, f.x * 0.06, 0], fov: 38 }]; };
    c.escala = [[{ n: 1, x: -9 }, { n: 80, x: -6.5 }, { n: 32, x: 0, z: -6 }, { n: 59, x: 5, z: 0 }, { n: 164, x: 6.6, z: 0 }, { n: 192, x: 8, a: 0.6 }, { n: 84, x: 12, z: -2 }, { n: 61, x: 15 }, { n: 169, x: 3.4, z: 1 }, { n: 39, x: -14, z: -10 }], { cam: [0, 5, 24], alvo: [0, 3, 0], fov: 50 }];
    c.gente1 = vista([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11]); c.gente2 = vista([12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22]); c.gente3 = vista([23, 24, 25, 26, 27, 28, 29, 30, 31, 1, 1]);
    c.gentelonge = vista([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], { l: 1 }); c.gentefundo = vista([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], { l: 2 });
    c.casas = vista([32, 33, 34, 35, 36, 37]); c.predios = vista([38, 39, 40, 41, 42, 43, 44, 45]); c.outros = vista([46, 47, 48, 49, 50, 51, 52, 53, 54, 55]); c.predioslonge = vista([32, 34, 38, 42, 45, 41], { l: 2 });
    c.janelas = [[{ n: 38, x: -10 }, { n: 39 }, { n: 45, x: 10 }], { cam: [12, 14, 60], alvo: [0, 7, 0], fov: 22 }]; c.janelas1 = [[{ n: 38, x: -10, l: 1 }, { n: 39, l: 1 }, { n: 45, x: 10, l: 2 }], { cam: [12, 14, 60], alvo: [0, 7, 0], fov: 22 }];
    c.natureza = vista([59, 60, 61, 62, 63, 67, 69, 70, 71, 72, 73, 74, 76, 79]); c.veiculos = vista([80, 81, 82, 83, 84, 85, 86, 87], { a: 0.7, lado: 1 }); c.veiculos2 = vista([88, 89, 90, 91, 92, 93, 94, 95], { a: 0.7, lado: 1 });
    c.rua = vista([163, 164, 165, 166, 167, 168, 169, 170, 171, 172, 173, 174, 175, 176, 177, 178, 179]); c.objetos = vista([96, 99, 100, 101, 102, 103, 104, 105, 106, 109, 112, 116, 117, 128, 129, 130, 131, 132, 133], { vao: 0.15 }); c.objetos2 = vista([137, 138, 139, 145, 146, 147, 148, 149, 151, 152, 153, 154, 155, 156, 157, 158, 159], { vao: 0.15 });
    c.bichos1 = vista([180, 181, 182, 183, 184, 185, 186, 187, 188, 189], { vao: 0.2 }); c.bichos2 = vista([190, 191, 192, 193, 194, 195, 196], { vao: 0.2 }); c.bichos3 = vista([197, 198, 199, 200, 201, 202, 203, 204, 205, 206, 207, 208, 209], { vao: 0.2 });
    c.extras1 = vista([300, 301, 302, 303, 304, 305, 306, 307, 308, 309, 310]); c.extras2 = vista([311, 312, 313, 314, 315, 317, 318, 319, 320, 322, 323, 325, 324]);
    c.poses = [[['Andar', 0.27], ['Correr', 0.17], ['Pular', 0.75], ['Sentar', 1.9], ['Acenar', 1.2]].map(([k, t], i) => ({ n: 1, clipe: k, t, x: i * 1.7 - 3.4, a: 0.7 })), { cam: [0, 1.6, 8], alvo: [0, 0.9, 0], fov: 34 }];
    window.cenas = c; return Object.keys(c);
  });
  for (const n of cenas) { if (so.length && !so.includes(n)) continue; const i = await p.evaluate((n) => { const r = mostra(...cenas[n]); return [r.calls, r.triangles]; }, n); await p.screenshot({ path: `${FOTOS}/folha-${n}.png` }); console.log(n, i.join(' chamadas, ') + ' triângulos'); }
  await b.close(); s.close();
})();
