// Gera entrega/aviso_video_longo_domingo.png (2160×2160, quadrada, para o post do canal).
// Uso, da raiz do repositório: node estudio/espaco/projetos/post_videos_longos/gerar.mjs
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from '../../../motor3d/node_modules/playwright-core/index.mjs';
import { opcoesNavegador } from '../../../ambiente.mjs';

const AQUI = path.dirname(fileURLToPath(import.meta.url)), RAIZ = path.resolve(AQUI, '../../..'); // estudio/
const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.ttf': 'font/ttf' };
const servidor = http.createServer((req, res) => {
  const u = decodeURIComponent(new URL(req.url, 'http://local').pathname), p = path.normalize(path.join(RAIZ, u.startsWith('/motor3d') ? u : '/espaco' + u));
  if (!p.startsWith(RAIZ)) { res.writeHead(403); return res.end(); }
  fs.readFile(p, (err, d) => { if (err) { res.writeHead(404); return res.end(); } res.writeHead(200, { 'Content-Type': TIPOS[path.extname(p)] || 'application/octet-stream' }); res.end(d); });
});
await new Promise((ok) => servidor.listen(0, '127.0.0.1', ok));
const nav = await chromium.launch(opcoesNavegador({ swiftshader: true }));
try {
  const pag = await nav.newPage({ viewport: { width: 1080, height: 1080 }, deviceScaleFactor: 2 });
  pag.on('pageerror', (e) => console.log('[erro]', e.message));
  await pag.goto(`http://127.0.0.1:${servidor.address().port}/projetos/post_videos_longos/arte.html`);
  await pag.waitForFunction(() => window.__pronto || window.__erro, null, { timeout: 90000 });
  const erro = await pag.evaluate(() => window.__erro); if (erro) throw new Error(erro);
  const saida = path.join(AQUI, 'entrega', 'aviso_video_longo_domingo.png'); fs.mkdirSync(path.dirname(saida), { recursive: true });
  await pag.screenshot({ path: saida }); console.log('ok', saida);
} finally { await nav.close(); servidor.close(); }
