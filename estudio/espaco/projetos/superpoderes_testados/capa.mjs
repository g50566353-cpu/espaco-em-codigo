// Thumbnail do vídeo, com a cena 3D da abertura. Uso: node estudio/espaco/projetos/superpoderes_testados/capa.mjs [saida.png]
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from '../../../motor3d/node_modules/playwright-core/index.mjs';
import { opcoesNavegador } from '../../../ambiente.mjs';
import { ESPACO } from '../../ferramentas/comum.mjs';
const RAIZ = path.resolve(ESPACO, '..'), nome = 'superpoderes_testados', W = 1920, H = 1080, saida = process.argv[2] || path.join(ESPACO, 'projetos', nome, 'entrega', 'thumbnail.png');
const TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.ttf': 'font/ttf', '.otf': 'font/otf' };
const srv = http.createServer((q, r) => { const u = decodeURIComponent(new URL(q.url, 'http://l').pathname), p = path.normalize(path.join(RAIZ, u.startsWith('/motor3d') ? u : '/espaco' + u)); if (!p.startsWith(RAIZ)) { r.writeHead(403); return r.end(); } fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TIPOS[path.extname(p)] || 'application/octet-stream' }); r.end(d); }); });
await new Promise((r) => srv.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${srv.address().port}`, nav = await chromium.launch(opcoesNavegador({ swiftshader: true })), pag = await nav.newPage({ viewport: { width: W, height: H } });
await pag.goto(`${base}/index.html?cena=video&w=${W}&h=${H}&estilo=vivo&projeto=${nome}`);
await pag.waitForFunction(() => window.__pronto || window.__erro, null, { timeout: 120000 });
await pag.evaluate(() => {
  // 9,1 s: a abertura, num plano sem legenda. Aqui a cena é reposicionada para a capa.
  window.__capa = ({ scene, camera, CARIMBOS, mascote }) => {
    for (const s of Object.values(CARIMBOS)) s.visible = false;
    scene.traverse((o) => { const c = o.userData.corpo; if (c === 'metade0' || c === 'metade1') { const l = c === 'metade1' ? 1 : -1; o.position.set(l * 1.5, 1.3, 0.2); o.rotation.z = -l * 0.2; } else if (['paco', 'dora'].includes(c)) o.visible = false; });
    const m = mascote(9.3, 0, -1.2, 1.5, { s: 2.05, cara: 'chocado', d: 2.5, e: 2.5, mudo: true, sombraK: 0, cab: [-0.06, 0, 0] }); m.falar(1); m.sobrancelhas.forEach((s, i) => { s.rotation.z = (i ? -1 : 1) * 0.26; s.position.y += 0.05; }); m.olhos.forEach((o) => o.scale.setScalar(1.14));
    camera.clearViewOffset(); camera.fov = 36; camera.position.set(0, 1.5, 10.2); camera.lookAt(0, 2.0, 0); camera.updateProjectionMatrix(); camera.updateMatrixWorld(true);
  };
  window.__desenhar(9.1);
});
const fundo = 'data:image/png;base64,' + (await pag.screenshot()).toString('base64');
const p2 = await nav.newPage({ viewport: { width: W, height: H } });
const fonte = 'data:font/ttf;base64,' + fs.readFileSync(path.join(ESPACO, 'fontes', 'Outfit.ttf')).toString('base64');
await p2.setContent(`<style>@font-face{font-family:O;src:url(${fonte});font-weight:100 900}body{margin:0;width:${W}px;height:${H}px;background:url(${fundo});position:relative;overflow:hidden;font-family:O;font-weight:900}
.t{position:absolute;left:0;right:0;top:24px;text-align:center;font-size:222px;line-height:1;letter-spacing:-4px;color:#FFD21F;-webkit-text-stroke:44px #10123F;paint-order:stroke fill;filter:drop-shadow(0 10px 0 #0009)}
.c{position:absolute;left:50%;bottom:58px;transform:translateX(-50%) rotate(-4deg);background:#fff;border:14px solid #fff;border-radius:34px;box-shadow:0 12px 30px #0008}.c div{border:16px solid #E0122B;border-radius:22px;color:#E0122B;font-size:158px;line-height:1;padding:10px 46px 20px;letter-spacing:2px}</style><div class=t>SUPERPODERES</div><div class=c><div>REPROVADO!</div></div>`);
await p2.evaluate(() => document.fonts.ready); await p2.waitForTimeout(300); await p2.screenshot({ path: saida });
await nav.close(); srv.close(); process.exit(0);
