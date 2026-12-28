// Monta o arquivo único VILA-CORAL.html, que abre com dois cliques (file://), sem servidor.
// Navegadores bloqueiam módulos ES externos em file://, então cada módulo vira um endereço
// "data:" dentro do import map. Os módulos do jogo se importam pelo nome "jogo/arquivo.js".
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..');
const ler = (p) => readFileSync(join(raiz, p), 'utf8');
const dados = (txt) => 'data:text/javascript;charset=utf-8;base64,' + Buffer.from(txt, 'utf8').toString('base64');

const imports = { three: dados(ler('lib/three.module.min.js')), fflate: dados(ler('lib/fflate.module.js')) };
for (const f of readdirSync(join(raiz, 'src')).filter((f) => f.endsWith('.js'))) {
  const txt = ler('src/' + f);
  const relativo = txt.match(/from\s+['"]\.\.?\//);
  if (relativo) throw new Error(`src/${f} usa import relativo; use "jogo/…"`);
  imports['jogo/' + f] = dados(txt);
}

let html = ler('index.html');
const troca = (de, para) => {
  if (!de.test(html)) throw new Error('trecho não encontrado no index.html: ' + de);
  html = html.replace(de, () => para);
};
troca(/<script type="importmap">[\s\S]*?<\/script>/, `<script type="importmap">${JSON.stringify({ imports })}</script>`);
troca(/<link rel="stylesheet" href="estilo\.css">/, `<style>\n${ler('estilo.css')}\n</style>`);
// O pacote de modelos vai dentro da página, em base64; o jogo o lê do elemento #pacote.
troca(/<div id="carrega">/, `<script id="pacote" type="application/octet-stream;base64">${readFileSync(join(raiz, 'dados/modelos.bin')).toString('base64')}</script>\n<div id="carrega">`);
const saida = join(raiz, 'VILA-CORAL.html');
writeFileSync(saida, html);
console.log(`VILA-CORAL.html: ${(html.length / 1024).toFixed(0)} KB, ${Object.keys(imports).length} módulos`);
