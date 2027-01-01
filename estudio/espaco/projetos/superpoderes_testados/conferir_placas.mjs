// Lista as placas (userData.placa) que encostam ou passam da borda do quadro. Uso: node estudio/espaco/projetos/superpoderes_testados/conferir_placas.mjs superpoderes_testados [--passo 0.5] [--juntos 2] [--t0 0] [--t1 fim]
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from '../../../motor3d/node_modules/playwright-core/index.mjs';
import { opcoesNavegador } from '../../../ambiente.mjs';
import { args, pastaProjeto, lerJson, ESPACO } from '../../ferramentas/comum.mjs';
const A = args(process.argv.slice(2)), nome = A._[0], pasta = pastaProjeto(nome), plano = lerJson(path.join(pasta, 'plano.json')), lin = lerJson(path.join(pasta, 'linhas.json'));
const [W, H] = plano.formato === 'deitado' ? [960, 540] : [540, 960], fim = +(A.t1 || lin.total + (plano.cauda ?? 1.7) - 0.05), passo = +(A.passo || 0.5), limite = +(A.limite || 7), juntos = +(A.juntos || 3);
const RAIZ = path.resolve(ESPACO, '..'), TIPOS = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.ttf': 'font/ttf', '.otf': 'font/otf' };
const srv = http.createServer((q, r) => { const u = decodeURIComponent(new URL(q.url, 'http://l').pathname), p = path.normalize(path.join(RAIZ, u.startsWith('/motor3d') ? u : '/espaco' + u)); if (!p.startsWith(RAIZ)) { r.writeHead(403); return r.end(); } fs.readFile(p, (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': TIPOS[path.extname(p)] || 'application/octet-stream' }); r.end(d); }); });
await new Promise((r) => srv.listen(0, '127.0.0.1', r));
const ts = []; for (let t = +(A.t0 || 0); t < fim; t += passo) ts.push(+t.toFixed(3));
const saida = []; const total = ts.length, pares = new Map();

// roda dentro da página: mede um instante e devolve os pares que se atravessam
function medir([t]) { const { THREE, scene, camera } = window.__mundo; window.__desenhar(t); scene.updateMatrixWorld(true); camera.updateMatrixWorld(true); const r = [], d = new THREE.Vector3(1,0,0).transformDirection(camera.matrixWorld), u = new THREE.Vector3(0,1,0).transformDirection(camera.matrixWorld);
 scene.traverseVisible((o) => { if (!o.userData.placa) return; const p = o.getWorldPosition(new THREE.Vector3()); let x0=9,x1=-9,y0=9,y1=-9; for (const [i,j] of [[-1,-1],[1,-1],[-1,1],[1,1]]) { const q = p.clone().addScaledVector(d, i*o.scale.x/2).addScaledVector(u, j*o.scale.y/2).project(camera); x0=Math.min(x0,q.x);x1=Math.max(x1,q.x);y0=Math.min(y0,q.y);y1=Math.max(y1,q.y); } if (x0<-0.97||x1>0.97||y1>0.95||y0<-0.62) r.push([o.userData.placa, x0,x1,y0,y1].map((v)=>typeof v==='number'?+v.toFixed(2):v)); }); return r; }
async function um() {
  const nav = await chromium.launch(opcoesNavegador({ swiftshader: true })), pag = await nav.newPage({ viewport: { width: W / 4, height: H / 4 } });
  await pag.goto(`http://127.0.0.1:${srv.address().port}/index.html?cena=video&w=${W / 4}&h=${H / 4}&estilo=${plano.estilo || 'classico'}&projeto=${encodeURIComponent(nome)}`);
  await pag.waitForFunction(() => window.__pronto || window.__erro, null, { timeout: 120000 });
  const erro = await pag.evaluate(() => window.__erro); if (erro) throw new Error(erro);
  // os números das peças têm de ser iguais nos vários navegadores: numera tudo uma vez, na ordem da cena
  await pag.evaluate(() => { let n = 0; window.__mundo.scene.traverse((o) => { if (o.isMesh) o.userData.idA = ++n; }); });
  while (ts.length) { const t = ts.shift(); for (const r of await pag.evaluate(medir, [t])) { saida.push([t, ...r]); continue; const p = pares.get(r.par) || { ...r, ts: new Set(), rels: [], pior: r }; p.ts.add(t); p.rels.push(r.rel); if (r.px > p.pior.px) p.pior = { ...r, t }; else if (p.pior.t == null) p.pior.t = t; pares.set(r.par, p); } }
  await nav.close();
}
await Promise.all(Array.from({ length: juntos }, um)); srv.close();

saida.sort((a,b)=>a[0]-b[0]); const g={}; for (const [t,n,...v] of saida) (g[n]??=[]).push([t,...v]); for (const [n,l] of Object.entries(g)) console.log(n,'|',l[0][0]+'-'+l[l.length-1][0],l.length,'| x',Math.min(...l.map(v=>v[1])),Math.max(...l.map(v=>v[2])),'y',Math.min(...l.map(v=>v[3])),Math.max(...l.map(v=>v[4]))); console.log(total,'instantes'); process.exit(0);