// Monta a pasta que vai para o GitHub Pages: o jogo em arquivo único, os ícones e o manifesto do atalho.
// Uso: node jogos/costa-neon/ferramentas/montar-site.cjs <pasta de saída>
const fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const saida = path.resolve(process.argv[2] || ''); if (!process.argv[2]) { console.error('diga a pasta de saída'); process.exit(1); }
const desenho = (margem) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><defs><linearGradient id="c" x2="0" y2="1"><stop stop-color="#2a0f5c"/><stop offset=".55" stop-color="#ff3fb4"/><stop offset="1" stop-color="#ffc23a"/></linearGradient><linearGradient id="s" x2="0" y2="1"><stop stop-color="#fff0a0"/><stop offset="1" stop-color="#ff7a3f"/></linearGradient></defs>
<rect width="512" height="512" fill="url(#c)"/><g transform="translate(256 256) scale(${margem}) translate(-256 -256)"><circle cx="256" cy="250" r="140" fill="url(#s)"/><g fill="#ff3fb4" opacity=".85"><rect x="100" y="262" width="312" height="9"/><rect x="100" y="292" width="312" height="13"/><rect x="100" y="326" width="312" height="17"/></g>
<rect x="-300" y="366" width="1112" height="500" fill="#170b2b"/><rect x="-300" y="362" width="1112" height="8" fill="#22e6f5"/>
<path d="M132 452L186 214L326 452L380 214" fill="none" stroke="#170b2b" stroke-width="66" stroke-linejoin="round" stroke-linecap="round"/><path d="M132 452L186 214L326 452L380 214" fill="none" stroke="#22e6f5" stroke-width="40" stroke-linejoin="round" stroke-linecap="round"/><path d="M132 452L186 214L326 452L380 214" fill="none" stroke="#fff" stroke-width="13" stroke-linejoin="round" stroke-linecap="round"/></g></svg>`;
(async () => {
  fs.mkdirSync(path.join(saida, 'icons'), { recursive: true });
  const b = await chromium.launch();
  for (const [nome, t, m] of [['apple-touch-icon', 180, 0.92], ['icon-192', 192, 0.92], ['icon-512', 512, 0.92], ['icon-maskable-512', 512, 0.72], ['favicon-32', 32, 1]]) {
    const p = await b.newPage({ viewport: { width: t, height: t } });
    await p.setContent(`<style>*{margin:0}svg{display:block;width:${t}px;height:${t}px}</style>${desenho(m)}`);
    await p.screenshot({ path: path.join(saida, 'icons', nome + '.png') }); await p.close();
  }
  await b.close();
  const icone = (n, s, purpose = 'any') => ({ src: `icons/${n}.png`, sizes: s, type: 'image/png', purpose });
  fs.writeFileSync(path.join(saida, 'costa-neon.webmanifest'), JSON.stringify({ id: './', name: 'Costa Neon', short_name: 'Costa Neon', lang: 'pt-BR', description: 'Mundo aberto 3D numa cidade de praia: carros, motos, aviões e missões.', start_url: './', scope: './', display: 'fullscreen', display_override: ['fullscreen', 'standalone'], background_color: '#170b2b', theme_color: '#170b2b', icons: [icone('icon-192', '192x192'), icone('icon-512', '512x512'), icone('icon-maskable-512', '512x512', 'maskable')] }, null, 2) + '\n');
  const html = fs.readFileSync(path.join(__dirname, '..', 'COSTA-NEON.html'), 'utf8'), antigo = /<link rel="icon"[^\n]*>\n/;
  if (!antigo.test(html)) throw new Error('não achei o ícone no cabeçalho do jogo');
  fs.writeFileSync(path.join(saida, 'index.html'), html.replace(antigo, () => `<link rel="icon" type="image/png" sizes="32x32" href="icons/favicon-32.png">
<link rel="apple-touch-icon" sizes="180x180" href="icons/apple-touch-icon.png">
<link rel="manifest" href="costa-neon.webmanifest">
<meta name="theme-color" content="#170b2b">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="apple-mobile-web-app-title" content="Costa Neon">
`));
  console.log('pronto: ' + saida);
})();
