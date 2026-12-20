# Voz Lotus de "Como se faz um chão de vidro no ar"

- Gerada na ElevenLabs em 20 de dezembro de 2026: voz Lotus (`hzcQtaL2e6Qrqg03np6e`), modelo `eleven_v4`, uma tomada só com o roteiro inteiro (833 créditos), flow `Z71G1Di2H5jw9JTiDEDc`, sessão `tZAQCCSpcpwbNqygKJ3B`, geração `NgQEiXDDrxUFzDV3UWZ7`. Duração: 51,8 s.
- Tempos de palavra: vieram junto com a geração (`palavras_elevenlabs.json`); as 149 palavras batem com o roteiro.
- `cortar.py` corta a tomada por fala em `voz_final/<id>.wav` (fora do git) e grava `falas_voz.json`; `montar_linhas.mjs` refaz o `linhas.json`; depois `python3 gerar_palavras.py` refaz a boca do mascote.
- Para refazer: baixe a tomada para `voz_final/bruto/tudo.mp3`, copie `palavras_elevenlabs.json` para `voz_final/bruto/palavras.json`, rode `python3 voz_lotus/cortar.py` na pasta do projeto e, da raiz, `node estudio/espaco/projetos/mirante_vidro/voz_lotus/montar_linhas.mjs`.
