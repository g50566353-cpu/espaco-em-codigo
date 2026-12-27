// Vídeo longo: renderiza em pedaços independentes, vários ao mesmo tempo, junta, confere e mixa. Um pedaço pronto não é refeito:
// depois de mudar a voz, os tempos ou a cena, use --limpar (ou apague o .ok só dos pedaços que mudaram).
//   node estudio/espaco/ferramentas/render_pedacos.mjs <projeto> --base rascunho [--partes 6] [--juntos 3] [--fps 12] [--so-render] [--limpar]
// O tamanho sai do "formato" do plano.json (deitado = 16:9). rascunho = lado menor 540 a 12 qps; final = 1080 a 24 qps.
import fs from 'node:fs';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import { args, pastaProjeto, lerJson, sair, ESPACO, FFMPEG } from './comum.mjs';
const A = args(process.argv.slice(2)), nome = A._[0], base = A.base || 'rascunho';
const pasta = pastaProjeto(nome), plano = lerJson(path.join(pasta, 'plano.json')), lin = lerJson(path.join(pasta, 'linhas.json'));
const final = base === 'final', fps = +(A.fps || (final ? 24 : 12)), menor = final ? 1080 : 540, maior = final ? 1920 : 960, [w, h] = plano.formato === 'deitado' ? [maior, menor] : [menor, maior];
const dur = lin.total + (plano.cauda ?? 1.7), total = Math.round(dur * fps), partes = +(A.partes || 6), juntos = +(A.juntos || 3), dir = path.join(pasta, 'saida', `pedacos_${base}`);
if (A.limpar) fs.rmSync(dir, { recursive: true, force: true });
fs.mkdirSync(dir, { recursive: true });
const fila = Array.from({ length: partes }, (_, i) => ({ i, a: Math.round((total * i) / partes), b: Math.round((total * (i + 1)) / partes) }));
const rel = (p) => path.relative(ESPACO, p), n2 = (i) => String(i).padStart(2, '0');
async function um(p) {
  const mp4 = path.join(dir, `p${n2(p.i)}.mp4`), pronto = path.join(dir, `p${n2(p.i)}.ok`), tmp = path.join(dir, `q${n2(p.i)}`);
  if (fs.existsSync(pronto) && fs.existsSync(mp4)) return;
  const t0 = Date.now(), log = fs.openSync(path.join(dir, `p${n2(p.i)}.log`), 'w');
  const cod = await new Promise((r) => spawn(process.execPath, ['render.mjs', '--cena', 'video', '--projeto', nome, '--estilo', plano.estilo || 'classico', '--video', rel(mp4), '--fps', String(fps), '--t0', String(p.a / fps), '--dur', String(p.b / fps), '--w', String(w), '--h', String(h), '--ana', rel(path.join(dir, `p${n2(p.i)}.json`)), '--tmp', rel(tmp), '--progresso'], { cwd: ESPACO, stdio: ['ignore', log, log] }).on('close', r));
  fs.rmSync(tmp, { recursive: true, force: true });
  if (cod !== 0 || !fs.existsSync(mp4)) sair(`pedaço ${p.i} falhou; veja ${rel(path.join(dir, `p${n2(p.i)}.log`))}`);
  fs.writeFileSync(pronto, ''); console.log(`pedaço ${p.i + 1}/${partes} pronto (${p.b - p.a} quadros em ${Math.round((Date.now() - t0) / 1000)} s)`);
}
const resta = [...fila]; await Promise.all(Array.from({ length: Math.min(juntos, partes) }, async () => { while (resta.length) await um(resta.shift()); }));
fs.writeFileSync(path.join(dir, 'lista.txt'), fila.map((p) => `file 'p${n2(p.i)}.mp4'`).join('\n'));
const mudo = path.join(pasta, 'saida', `${base}_mudo.mp4`), j = spawnSync(FFMPEG, ['-nostdin', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', path.join(dir, 'lista.txt'), '-c', 'copy', mudo], { stdio: 'inherit' }); if (j.status) sair('não consegui juntar os pedaços');
fs.writeFileSync(path.join(pasta, 'saida', 'analise.json'), JSON.stringify(fila.flatMap((p) => lerJson(path.join(dir, `p${n2(p.i)}.json`)))));
if (A['so-render']) process.exit(0);
const roda = (arq, lista) => { const r = spawnSync(process.execPath, [path.join(ESPACO, 'ferramentas', arq), ...lista], { stdio: 'inherit' }); if (![0, 2].includes(r.status)) sair(`${arq} falhou`); };
roda('conferir_video.mjs', [nome, '--video', `saida/${base}_mudo.mp4`]); roda('mixar.mjs', [nome, '--video', `saida/${base}_mudo.mp4`, '--saida', `saida/${base}.mp4`]);
console.log(`pronto: projetos/${nome}/saida/${base}.mp4 (${w}x${h}, ${fps} qps, ${dur.toFixed(1)} s)`);
