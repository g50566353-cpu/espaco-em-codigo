// Procura superfície que pisca (duas faces quase no mesmo lugar, brigando pela mesma profundidade).
// Desenha o mesmo instante duas vezes, mudando só o plano de perto da câmera: a imagem deveria sair igual; o que muda é o que pisca no vídeo.
//   node estudio/espaco/ferramentas/piscar.mjs <projeto> [--passo 1] [--t0 0] [--t1 fim] [--juntos 3] [--limite 60]
// Saída: a lista dos instantes acima do limite (em pixels, num quadro com lado menor de 540) e saida/piscar/<t>.png com o lugar pintado de vermelho.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from '../../motor3d/node_modules/playwright-core/index.mjs';
import { opcoesNavegador } from '../../ambiente.mjs';
import { args, pastaProjeto, lerJson, ESPACO } from './comum.mjs';
const A = args(process.argv.slice(2)), nome = A._[0], pasta = pastaProjeto(nome), plano = lerJson(path.join(pasta, 'plano.json')), lin = lerJson(path.join(pasta, 'linhas.json'));
const [W, H] = plano.formato === 'deitado' ? [960, 540] : [540, 960], fim = +(A.t1 || lin.total + (plano.cauda ?? 1.7) - 0.05), passo = +(A.passo || 1), limite = +(A.limite || 60), juntos = +(A.juntos || 3);
const RAIZ = path.resolve(ESPACO, '..'), TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.ttf': 'font/ttf', '.otf': 'font/otf' };
const srv = http.createServer((q, r) => { const u = decodeURIComponent(new URL(q.url, 'http://l').pathname), p = path.normalize(path.join(RAIZ, u.startsWith('/motor3d') ? u : '/espaco' + u)); if (!p.startsWith(RAIZ)) { r.writeHead(403); return r.end(); } fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TIPOS[path.extname(p)] || 'application/octet-stream' }); r.end(d); }); });
await new Promise((r) => srv.listen(0, '127.0.0.1', r));
const dir = path.join(pasta, 'saida', 'piscar'); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
const ts = []; for (let t = +(A.t0 || 0); t < fim; t += passo) ts.push(+t.toFixed(3));
const achados = [], total = ts.length;
async function um() {
  const nav = await chromium.launch(opcoesNavegador({ swiftshader: true })), pag = await nav.newPage({ viewport: { width: W, height: H } }), cmp = await nav.newPage();
  await pag.goto(`http://127.0.0.1:${srv.address().port}/index.html?cena=video&w=${W}&h=${H}&estilo=${plano.estilo || 'classico'}&projeto=${encodeURIComponent(nome)}`);
  await pag.waitForFunction(() => window.__pronto || window.__erro, null, { timeout: 120000 });
  const erro = await pag.evaluate(() => window.__erro); if (erro) throw new Error(erro);
  while (ts.length) {
    const t = ts.shift(), foto = async (k) => { await pag.evaluate(([x, y]) => { window.__perto = y; window.__desenhar(x); }, [t, k]); return (await pag.screenshot()).toString('base64'); };
    const a = await foto(1), b = await foto(0.61);
    const r = await cmp.evaluate(async ([a, b]) => {
      const le = async (s) => { const i = new Image(); i.src = 'data:image/png;base64,' + s; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(i, 0, 0); return [c, g, g.getImageData(0, 0, c.width, c.height)]; };
      const [c, g, x] = await le(a), [, , y] = await le(b); let n = 0, x0 = 1e9, y0 = 1e9, x1 = 0, y1 = 0;
      for (let i = 0; i < x.data.length; i += 4) { const d = Math.max(Math.abs(x.data[i] - y.data[i]), Math.abs(x.data[i + 1] - y.data[i + 1]), Math.abs(x.data[i + 2] - y.data[i + 2])); if (d > 28) { n++; const px = (i / 4) % c.width, py = Math.floor(i / 4 / c.width); x0 = Math.min(x0, px); x1 = Math.max(x1, px); y0 = Math.min(y0, py); y1 = Math.max(y1, py); x.data[i] = 255; x.data[i + 1] = 0; x.data[i + 2] = 0; } }
      g.putImageData(x, 0, 0); return { n, caixa: [x0, y0, x1, y1], png: n ? c.toDataURL('image/png').split(',')[1] : '' };
    }, [a, b]);
    if (r.n > limite) { achados.push({ t, ...r }); fs.writeFileSync(path.join(dir, `${t}.png`), Buffer.from(r.png, 'base64')); }
  }
  await nav.close();
}
await Promise.all(Array.from({ length: juntos }, um)); srv.close();
achados.sort((a, b) => a.t - b.t); for (const x of achados) console.log(`  ${String(x.t).padStart(6)} s: ${x.n} pixels, x ${x.caixa[0]}-${x.caixa[2]}, y ${x.caixa[1]}-${x.caixa[3]}`);
console.log(`${achados.length} de ${total} instantes com superfície piscando (mais de ${limite} pixels)`);
process.exit(0);
