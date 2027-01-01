// Filma cenas do jogo de verdade, quadro a quadro. Uso: node gravar.cjs <cenas separadas por vírgula> [--fotos] [--aparelho celular|tablet|computador]
const fs = require('fs'), path = require('path'), { abre } = require('../../../../jogos/vila-coral/testes/abre.cjs');
process.env.URL_JOGO ||= 'file://' + path.resolve(__dirname, '../../../../jogos/vila-coral/PROCUREI-E-ACHEI-GAME.html');
const A = process.argv.slice(3), fotos = A.includes('--fotos'), ap = A.includes('--aparelho') ? A[A.indexOf('--aparelho') + 1] : null, FPS = 24;
const TELA = { celular: { emula: 'iPhone 13 landscape', aparelho: 'celular' }, tablet: { emula: 'iPad (gen 7) landscape', aparelho: 'tablet' }, computador: { w: 1280, h: 720, aparelho: 'computador' } };
(async () => {
  for (const nome of process.argv[2].split(',')) {
    const o = ap ? TELA[ap] : { w: 540, h: 960, escala: fotos ? 1 : 2 }, salvo = { moedas: 640, hora: 10, pos: { x: 0, z: 131, a: 0 }, n: 1, pegas: [...Array(40).keys()], conhece: [1], feitas: [] };
    const { p, erros, fecha } = await abre({ ...o, url: process.env.URL_JOGO, salvo }); if (erros.length) throw new Error(erros.join('\n'));
    await p.evaluate(() => { let s = 7; Math.random = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; __jogo.nivel(0); __jogo.m.ceu.hora = 10; __jogo.m.salva = () => {}; });
    p.on('console', (c) => { if (!/GPU|WebGL/.test(c.text())) console.log('  ', c.text().slice(0, 200)); }); await p.addScriptTag({ path: path.join(__dirname, 'cenas_jogo.js') });
    const { dur, hud } = await p.evaluate(async (n) => { const c = (window.CE = CENAS[n]); if (!c.hud) { const s = document.createElement('style'); s.textContent = 'body > *:not(#c) { visibility: hidden !important; } body > *:not(#c) * { visibility: hidden !important; }'; document.head.append(s); } await c.ini(); return { dur: c.dur, hud: !!c.hud }; }, nome); void hud;
    const dir = path.join(__dirname, 'saida', 'q', nome + (ap ? '_' + ap : '')); fs.rmSync(dir, { recursive: true, force: true }); fs.mkdirSync(dir, { recursive: true });
    // Só os quadros que a montagem usa. As cenas dos aparelhos são a mesma corrida, cada aparelho no seu trecho.
    const chave = nome + (ap ? '_' + ap : ''), CT = require('./cortes.json').cortes, c0 = CT.find((c) => c.cena === chave), ini = ap ? c0.de - CT.find((c) => c.cena === 'v_celular').de : 0, usa = c0.ate - c0.de, n = ini + usa, quer = fotos ? new Set([1, Math.round(n * 0.5), n - 1]) : null; if (n > dur * FPS + 14) throw new Error(nome + ' curta: ' + n); const t0 = Date.now();
    for (let k = 0; k < n; k++) { await p.evaluate(([t, k]) => CE.q(t, k), [k / FPS, k]); if (quer ? quer.has(k) : k >= ini) await p.screenshot({ path: path.join(dir, String(k - (quer ? 0 : ini)).padStart(4, '0') + '.jpg'), type: 'jpeg', quality: fotos ? 85 : 96 }); }
    console.log(nome, n, 'quadros', ((Date.now() - t0) / 1000).toFixed(0) + ' s', erros.join(' | ').slice(0, 300)); await fecha();
  }
})().catch((e) => { console.log('ERRO', e.message.slice(0, 500)); process.exit(1); });
