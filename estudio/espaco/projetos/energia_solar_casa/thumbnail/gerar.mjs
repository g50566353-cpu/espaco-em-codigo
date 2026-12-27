// Gera entrega/thumbnail_energia_solar.png (1280×720 de desenho, gravada em 2560×1440) e a cópia .jpg para o YouTube (limite de 2 MB).
// O fundo é a própria cena do vídeo, no instante do apagão com a casa acesa; o mascote e a lâmpada entram numa segunda cena, por cima.
// Uso, da raiz do repositório: node estudio/espaco/projetos/energia_solar_casa/thumbnail/gerar.mjs
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { chromium } from '../../../../motor3d/node_modules/playwright-core/index.mjs';
import { opcoesNavegador, FFMPEG } from '../../../../ambiente.mjs';

const AQUI = path.dirname(fileURLToPath(import.meta.url)), RAIZ = path.resolve(AQUI, '../../../..'); // estudio/
const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.ttf': 'font/ttf' };
const servidor = http.createServer((req, res) => {
  const u = decodeURIComponent(new URL(req.url, 'http://local').pathname), p = path.normalize(path.join(RAIZ, u.startsWith('/motor3d') ? u : '/espaco' + u));
  if (!p.startsWith(RAIZ)) { res.writeHead(403); return res.end(); }
  fs.readFile(p, (err, d) => { if (err) { res.writeHead(404); return res.end(); } res.writeHead(200, { 'Content-Type': TIPOS[path.extname(p)] || 'application/octet-stream' }); res.end(d); });
});
await new Promise((ok) => servidor.listen(0, '127.0.0.1', ok));
const nav = await chromium.launch(opcoesNavegador({ swiftshader: true }));
try {
  const pag = await nav.newPage({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 2 });
  pag.on('pageerror', (e) => console.log('[erro]', e.message));
  await pag.goto(`http://127.0.0.1:${servidor.address().port}/index.html?cena=video&w=1280&h=720&estilo=vivo&projeto=energia_solar_casa`);
  await pag.waitForFunction(() => window.__pronto || window.__erro, null, { timeout: 120000 });
  const erro = await pag.evaluate(() => window.__erro); if (erro) throw new Error(erro);
  await pag.evaluate(async () => { const { arte } = await import('/projetos/energia_solar_casa/thumbnail/arte.js'); await arte(); });
  const saida = path.join(AQUI, '..', 'entrega', 'thumbnail_energia_solar.png'); fs.mkdirSync(path.dirname(saida), { recursive: true });
  await pag.screenshot({ path: saida });
  execFileSync(FFMPEG, ['-v', 'error', '-y', '-i', saida, '-vf', 'scale=1280:720:flags=lanczos', '-q:v', '2', saida.replace('.png', '.jpg')]);
  console.log('ok', saida);
} finally { await nav.close(); servidor.close(); }
