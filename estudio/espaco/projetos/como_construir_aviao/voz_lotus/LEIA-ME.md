# Voz Lotus de "Como é construído um avião"

- Gerada na ElevenLabs em 20 de dezembro de 2026: voz Lotus (`hzcQtaL2e6Qrqg03np6e`), modelo `eleven_v4`, uma tomada só com o roteiro inteiro (656 créditos), flow `Eh5U5PMc9zb7335QYZec`, sessão `bhJSPyUwhp7LvCKinwZo`, geração `Kt9C0wOMPr3Uz5rsz92B`. Duração: 42,7 s.
- Tempos de palavra: vieram junto com a própria geração (não precisou de transcrição Scribe). Estão em `palavras_elevenlabs.json`; as 129 palavras batem com o roteiro.
- `cortar.py` corta a tomada por fala em `voz_final/<id>.wav` (fora do git) e grava `falas_voz.json`; `montar_linhas.mjs` refaz o `linhas.json` da voz final (a voz-guia fica em `linhas_guia.json`). Depois, `python3 gerar_palavras.py` refaz a boca do mascote.
- Para refazer do zero: baixe a tomada para `voz_final/bruto/tudo.mp3`, copie `palavras_elevenlabs.json` para `voz_final/bruto/palavras.json` e rode, da pasta do projeto, `python3 voz_lotus/cortar.py`; depois, da raiz, `node estudio/espaco/projetos/como_construir_aviao/voz_lotus/montar_linhas.mjs`.
