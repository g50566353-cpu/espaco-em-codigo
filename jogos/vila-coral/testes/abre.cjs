// Abre o jogo num navegador sem tela e devolve a página pronta, com os erros coletados. Usado pelos outros testes.
const { chromium, devices } = require('playwright'), fs = require('fs'), path = require('path');
exports.abre = async ({ aparelho = 'computador', url = process.env.URL_JOGO || 'http://localhost:8123/', w = 1280, h = 720, emula = null, salvo = null, joga = true, escala = 1, semente = 0 } = {}) => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] }), c = await b.newContext(emula ? { ...devices[emula] } : { viewport: { width: w, height: h }, deviceScaleFactor: escala }), p = await c.newPage(), erros = [];
  p.on('pageerror', (e) => erros.push(String(e.stack || e).slice(0, 600))); p.on('console', (m) => { if (m.type() === 'error' && !/ERR_FAILED/.test(m.text())) erros.push(m.text().slice(0, 600)); });
  // Com o mouse preso, o navegador sem tela manda eventos sem parar e enche a memória.
  await p.addInitScript(() => { Element.prototype.requestPointerLock = function () { return Promise.resolve(); }; });
  // Com semente, o sorteio é sempre o mesmo: duas versões recebem a mesma gente nos mesmos lugares.
  if (semente) await p.addInitScript((n) => { Math.random = () => { n = (n + 0x6d2b79f5) | 0; let t = Math.imul(n ^ (n >>> 15), 1 | n); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }, semente);
  await p.route('**/__mudou', (r) => r.abort()); const u = url + (aparelho ? '?aparelho=' + aparelho : ''); 
  // O progresso de exemplo é gravado antes, numa página leve do mesmo endereço. Num arquivo local, ler o armazenamento no primeiro instante da página às vezes devolve vazio.
  if (salvo) { const leve = new URL('estilo.css', url).href; if (leve.startsWith('http')) await p.route(leve, (r) => r.fulfill({ contentType: 'text/plain', body: '' }), { times: 1 }); await p.goto(leve); await p.evaluate((s) => localStorage.setItem('vila-coral-progresso-1', JSON.stringify(s)), salvo); }
  await p.goto(u, { waitUntil: 'commit' }); if (aparelho) { try { await p.waitForFunction(() => window.__jogo || document.querySelector('#erro')?.hidden === false, null, { timeout: 40000 }); } catch (e) { erros.push('não abriu: ' + e.message.split('\n')[0]); } if (joga && !erros.length) await p.evaluate(() => { __jogo.nivel(3); __jogo.m.congelado = true; __jogo.joga(); }); }
  return { b, p, erros, fecha: () => b.close() };
};
exports.PASTA = process.env.PASTA || path.join(require('os').tmpdir(), 'vila-coral'); fs.mkdirSync(exports.PASTA, { recursive: true });
