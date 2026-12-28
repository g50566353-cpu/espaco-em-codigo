// Monta a pasta que vai para o GitHub Pages: o jogo em arquivo único, os ícones e o manifesto do atalho.
// Uso: node jogos/vila-coral/ferramentas/montar-site.cjs <pasta de saída>
const fs = require('fs'), path = require('path'), { chromium } = require('playwright');
if (!process.argv[2]) { console.error('diga a pasta de saída'); process.exit(1); } const saida = path.resolve(process.argv[2]);
// O ícone é a foto do jogo sobre o mesmo amarelo dela, para não sobrar canto vazio no quadrado do celular.
const foto = 'data:image/webp;base64,' + fs.readFileSync(path.join(__dirname, '..', 'dados', 'foto.webp')).toString('base64');
(async () => {
  fs.mkdirSync(path.join(saida, 'icons'), { recursive: true }); const b = await chromium.launch();
  for (const [nome, t, m] of [['apple-touch-icon', 180, 1], ['icon-192', 192, 1], ['icon-512', 512, 1], ['icon-maskable-512', 512, 1], ['favicon-32', 32, 1]]) { const p = await b.newPage({ viewport: { width: t, height: t } }); await p.setContent(`<style>*{margin:0}body{background:${t === 32 ? 'transparent' : '#fdc31f'}}img{display:block;width:${t * m}px;margin:${(t * (1 - m)) / 2}px}</style><img src="${foto}">`); await p.waitForFunction(() => document.images[0].complete); await p.screenshot({ path: path.join(saida, 'icons', nome + '.png'), omitBackground: true }); await p.close(); }
  await b.close(); const icone = (n, s, purpose = 'any') => ({ src: `icons/${n}.png`, sizes: s, type: 'image/png', purpose });
  fs.writeFileSync(path.join(saida, 'vila-coral.webmanifest'), JSON.stringify({ id: './', name: 'Procurei e Achei Game', short_name: 'Procurei e Achei', lang: 'pt-BR', description: 'Mundo aberto 3D numa ilha colorida: 13 missões, veículos, bichos e estrelas escondidas.', start_url: './', scope: './', display: 'fullscreen', display_override: ['fullscreen', 'standalone'], background_color: '#5cc6ea', theme_color: '#29b6d8', icons: [icone('icon-192', '192x192'), icone('icon-512', '512x512'), icone('icon-maskable-512', '512x512', 'maskable')] }, null, 1));
  const html = fs.readFileSync(path.join(__dirname, '..', 'PROCUREI-E-ACHEI-GAME.html'), 'utf8'), antigo = /<link rel="icon"[^\n]*>\n/; if (!antigo.test(html)) throw new Error('não achei o ícone no cabeçalho do jogo');
  fs.writeFileSync(path.join(saida, 'index.html'), html.replace(antigo, () => `<link rel="icon" type="image/png" sizes="32x32" href="icons/favicon-32.png">
<link rel="apple-touch-icon" sizes="180x180" href="icons/apple-touch-icon.png">
<link rel="manifest" href="vila-coral.webmanifest">
<meta name="description" content="Procurei e Achei Game: jogo 3D de mundo aberto numa ilha colorida, para celular, tablet e computador.">
<meta name="theme-color" content="#29b6d8">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="apple-mobile-web-app-title" content="Procurei e Achei">
`)); console.log('pronto: ' + saida);
})();
