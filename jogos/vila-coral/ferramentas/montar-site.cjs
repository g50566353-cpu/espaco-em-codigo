// Monta a pasta que vai para o GitHub Pages: o jogo em arquivo único, os ícones e o manifesto do atalho.
// Uso: node jogos/vila-coral/ferramentas/montar-site.cjs <pasta de saída>
const fs = require('fs'), path = require('path'), { chromium } = require('playwright');
if (!process.argv[2]) { console.error('diga a pasta de saída'); process.exit(1); } const saida = path.resolve(process.argv[2]);
const desenho = (m) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" fill="#29b6d8"/><rect y="372" width="512" height="140" fill="#ffe0a3"/><g transform="translate(256 256) scale(${m}) translate(-256 -256)"><path d="M256 70l53 114 125 14-93 85 26 124-111-62-111 62 26-124-93-85 125-14z" fill="#ffd23c" stroke="#123a5a" stroke-width="20" stroke-linejoin="round"/></g></svg>`;
(async () => {
  fs.mkdirSync(path.join(saida, 'icons'), { recursive: true }); const b = await chromium.launch();
  for (const [nome, t, m] of [['apple-touch-icon', 180, 0.95], ['icon-192', 192, 0.95], ['icon-512', 512, 0.95], ['icon-maskable-512', 512, 0.72], ['favicon-32', 32, 1.1]]) { const p = await b.newPage({ viewport: { width: t, height: t } }); await p.setContent(`<style>*{margin:0}svg{display:block;width:${t}px;height:${t}px}</style>${desenho(m)}`); await p.screenshot({ path: path.join(saida, 'icons', nome + '.png') }); await p.close(); }
  await b.close(); const icone = (n, s, purpose = 'any') => ({ src: `icons/${n}.png`, sizes: s, type: 'image/png', purpose });
  fs.writeFileSync(path.join(saida, 'vila-coral.webmanifest'), JSON.stringify({ id: './', name: 'Vila Coral', short_name: 'Vila Coral', lang: 'pt-BR', description: 'Mundo aberto 3D numa ilha colorida: 13 missões, veículos, bichos e estrelas escondidas.', start_url: './', scope: './', display: 'fullscreen', display_override: ['fullscreen', 'standalone'], background_color: '#5cc6ea', theme_color: '#29b6d8', icons: [icone('icon-192', '192x192'), icone('icon-512', '512x512'), icone('icon-maskable-512', '512x512', 'maskable')] }, null, 1));
  const html = fs.readFileSync(path.join(__dirname, '..', 'VILA-CORAL.html'), 'utf8'), antigo = /<link rel="icon"[^\n]*>\n/; if (!antigo.test(html)) throw new Error('não achei o ícone no cabeçalho do jogo');
  fs.writeFileSync(path.join(saida, 'index.html'), html.replace(antigo, () => `<link rel="icon" type="image/png" sizes="32x32" href="icons/favicon-32.png">
<link rel="apple-touch-icon" sizes="180x180" href="icons/apple-touch-icon.png">
<link rel="manifest" href="vila-coral.webmanifest">
<meta name="description" content="Vila Coral: jogo 3D de mundo aberto numa ilha colorida, para celular, tablet e computador.">
<meta name="theme-color" content="#29b6d8">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="apple-mobile-web-app-title" content="Vila Coral">
`)); console.log('pronto: ' + saida);
})();
