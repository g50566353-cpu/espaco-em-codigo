# Voz final do avião na Fish Audio

**Situação (7 de dezembro de 2026):** as 14 falas estão na voz "Narrador de Historias e Ciências" da Fish Audio (modelo `s3-pro`), uma tomada por fala, 759 créditos do pacote grátis. A voz-guia robótica e as 6 falas Lotus saíram do vídeo. A ElevenLabs tinha ficado sem créditos; o caminho para trocar pela Lotus continua em `../voz_lotus/LEIA-ME.md`.

## Os arquivos desta pasta

| arquivo | o que é |
|---|---|
| `sessoes.txt` | a tarefa da Fish de cada fala, os créditos e o link para baixar de novo |
| `voz_fish.py` | converte os mp3, corta o silêncio das pontas, acha o tempo de cada palavra e grava `saida/falas_voz.json` |

O `montar_linhas.mjs` que transforma `saida/falas_voz.json` no `linhas.json` é o mesmo da pasta `voz_lotus`.

## O tempo de cada palavra

A Fish não devolve o tempo das palavras, e transcrever com tempos lá custa 50 créditos por segundo. Por isso o `voz_fish.py` acha os tempos aqui mesmo, sem mandar o áudio para fora:

1. mede a energia do som a cada 10 ms e acha as pausas;
2. escolhe quais pausas caem entre quais palavras (a pontuação do roteiro puxa a pausa; as pausas curtas no meio de palavra, como antes de um "t", ficam de fora);
3. reparte cada trecho entre pausas pelas palavras, no peso de cada uma na voz-guia somado ao número de letras;
4. encosta cada divisa no vale de energia mais próximo, até 60 ms.

Todas as 13 pausas de pontuação caíram no lugar certo (depois de "voa?", "trem,", "dentro,", "tudo,", "oca:", "estranho:", "sempre,", "motores?", "pintura:", "voo:", "teste,", "você:" e "corredor?"). Dentro de um trecho sem pausa, o erro esperado é de algumas dezenas de milissegundos.

## Para refazer numa sessão nova

1. Baixe os 14 mp3 pelos links de `sessoes.txt` para `voz_final/fish/bruto/<id>.mp3` (não gere de novo: cobra outra vez).
2. Da raiz do repositório:

   ```bash
   python3 estudio/espaco/projetos/como_aviao/voz_fish/voz_fish.py
   ```

   ```bash
   node estudio/espaco/projetos/como_aviao/voz_lotus/montar_linhas.mjs
   ```

3. Renderize (`npm run video -- rascunho como_aviao`, depois `final`). O `final` refaz a pasta `entrega/`, então copie para ela de novo a `capa.png` e o `post.md`.
