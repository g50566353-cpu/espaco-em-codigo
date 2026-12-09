// Monta o linhas.json da voz final (formato do voz_final.mjs do kit) a partir dos tempos já alinhados
// (saida/falas_voz.json, feito pelo voz_hibrida.py desta pasta). Guarda a voz-guia em linhas_guia.json.
// Uso (da raiz do repositório): node estudio/espaco/projetos/sol_explodisse/voz_fish/montar_linhas.mjs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { lerRoteiro, lerJson, montarLinhas, gravarJson, duracao } from '../../../ferramentas/comum.mjs';
const pasta = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const arqFalas = process.argv[2] ? path.resolve(process.argv[2]) : path.join(pasta, 'saida', 'falas_voz.json');
const roteiro = lerRoteiro(pasta);
const alinhadas = JSON.parse(fs.readFileSync(arqFalas, 'utf8'));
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
const fim = Math.max(...lin.linhas.map((l) => l.t1));
console.log(`linhas.json com a voz final: fala até ${fim.toFixed(2)} s, total ${lin.total.toFixed(2)} s`);
