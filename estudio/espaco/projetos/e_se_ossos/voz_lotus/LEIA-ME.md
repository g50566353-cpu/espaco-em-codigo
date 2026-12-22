# Voz Lotus de "E se os seus ossos fossem indestrutíveis?"

- Gerada na ElevenLabs em 22 de dezembro de 2026: voz Lotus (`hzcQtaL2e6Qrqg03np6e`), modelo `eleven_v4`, uma tomada só com o roteiro inteiro (808 créditos), flow `wb4DPSP02kLQw8mZ8Brk`, geração `vc0A0oahx7GU20R0ltOb`. Duração: 52,2 s.
- Tempos de palavra: transcrição Scribe no mesmo flow, sem custo (`palavras_elevenlabs.json`); as 157 palavras batem com o roteiro.
- `cortar.py` corta a tomada por fala em `voz_final/<id>.wav` (fora do git) e grava `falas_voz.json`; `montar_linhas.mjs` refaz o `linhas.json`; depois `python3 gerar_palavras.py` refaz a boca do mascote.
- Para refazer: baixe a tomada para `voz_final/bruto/tudo.mp3`, copie `palavras_elevenlabs.json` para `voz_final/bruto/palavras.json`, rode `python3 voz_lotus/cortar.py` na pasta do projeto e, da raiz, `node estudio/espaco/projetos/e_se_ossos/voz_lotus/montar_linhas.mjs`.
