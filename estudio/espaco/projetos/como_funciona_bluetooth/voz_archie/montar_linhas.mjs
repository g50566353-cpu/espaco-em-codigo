// Monta o linhas.json da voz final (Archie, Higgsfield) a partir de voz_archie/falas_voz.json,
// feito cortando a tomada única por fala com os tempos de palavra da transcrição (OpusClip AI Producer).
// Guarda a voz-guia em linhas_guia.json. Uso (da raiz do repositório):
//   node estudio/espaco/projetos/como_funciona_bluetooth/voz_archie/montar_linhas.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { lerRoteiro, lerJson, montarLinhas, gravarJson, duracao } from '../../../ferramentas/comum.mjs';
const pasta = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const roteiro = lerRoteiro(pasta);
const alinhadas = JSON.parse(fs.readFileSync(path.join(pasta, 'voz_archie', 'falas_voz.json'), 'utf8'));
const falas = roteiro.falas.map((f, i) => {
  const a = alinhadas[i];
  if (a.id !== f.id) throw new Error(`ordem: ${a.id} != ${f.id}`);
  return { dur: duracao(path.join(pasta, a.arquivo)), palavras: a.palavras, arquivo: a.arquivo };
});
const guia = fs.existsSync(path.join(pasta, 'linhas.json')) ? lerJson(path.join(pasta, 'linhas.json')) : null;
if (guia && guia.voz !== 'final') gravarJson(path.join(pasta, 'linhas_guia.json'), guia);
const lin = montarLinhas(roteiro, falas);
lin.voz = 'final';
gravarJson(path.join(pasta, 'linhas.json'), lin);
console.log(`linhas.json com a voz final: total ${lin.total.toFixed(2)} s`);
