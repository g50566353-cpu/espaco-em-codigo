// Garante que COSTA-NEON.html foi montado com o código atual. Sem isto, os testes do arquivo único aprovam a versão anterior.
const fs = require('fs'), path = require('path'), raiz = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(raiz, 'COSTA-NEON.html'), 'utf8');
const velhos = fs.readdirSync(path.join(raiz, 'src')).filter((f) => f.endsWith('.js') && !html.includes(fs.readFileSync(path.join(raiz, 'src', f)).toString('base64')));
if (!html.includes(fs.readFileSync(path.join(raiz, 'estilo.css'), 'utf8'))) velhos.push('estilo.css');
if (velhos.length) { console.error('COSTA-NEON.html está desatualizado (' + velhos.join(', ') + '). Rode: node ferramentas/montar.mjs'); process.exit(1); }
