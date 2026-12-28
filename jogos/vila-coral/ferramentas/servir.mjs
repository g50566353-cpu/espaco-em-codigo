// Serve o jogo por HTTP e recarrega a página quando um arquivo muda. Não usa dependências.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const RAIZ = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PORTA = Number(process.env.PORT) || 3000;
const TIPO = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.bin': 'application/octet-stream', '.webp': 'image/webp', '.png': 'image/png' };
const AVISO = '<script>new EventSource("/__mudou").onmessage = () => location.reload();</script>';
const abertas = new Set();

// Compara datas em vez de usar fs.watch, que não funciona igual em todos os sistemas.
const retrato = () => ['index.html', 'estilo.css', ...fs.readdirSync(path.join(RAIZ, 'src')).map((n) => 'src/' + n)]
  .map((n) => { try { return n + fs.statSync(path.join(RAIZ, n)).mtimeMs; } catch { return n; } }).join();
let visto = retrato(), mudou = 0;
setInterval(() => {
  const agora = retrato();
  // Espera a pessoa parar de digitar: recarregar a cada letra reiniciaria o jogo.
  if (agora !== visto) { visto = agora; mudou = Date.now(); }
  else if (mudou && Date.now() - mudou > 1200) { mudou = 0; for (const s of abertas) s.write('data: 1\n\n'); }
}, 400);

http.createServer((pedido, resposta) => {
  let rota;
  try { rota = decodeURIComponent(pedido.url.split('?')[0]); } catch { resposta.writeHead(400).end(); return; }
  if (rota === '/__mudou') {
    resposta.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-store' });
    resposta.write('\n'); abertas.add(resposta); pedido.on('close', () => abertas.delete(resposta)); return;
  }
  const arquivo = path.join(RAIZ, rota.endsWith('/') ? rota + 'index.html' : rota);
  if (!arquivo.startsWith(RAIZ + path.sep)) { resposta.writeHead(403).end(); return; }
  fs.readFile(arquivo, (erro, dados) => {
    if (erro) { resposta.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' }).end('Não encontrado'); return; }
    resposta.writeHead(200, { 'content-type': TIPO[path.extname(arquivo)] || 'application/octet-stream', 'cache-control': 'no-store' });
    resposta.end(arquivo === path.join(RAIZ, 'index.html') ? dados + AVISO : dados);
  });
}).listen(PORTA, () => console.log(`Procurei e Achei Game em http://localhost:${PORTA}`));
