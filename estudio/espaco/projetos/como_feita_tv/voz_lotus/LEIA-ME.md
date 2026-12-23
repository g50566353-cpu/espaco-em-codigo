# Voz Lotus de "Como é feita uma TV"

- Voz: Lotus, da ElevenLabs (`hzcQtaL2e6Qrqg03np6e`), modelo `eleven_v4`.
- Uma tomada única com o roteiro inteiro (parágrafos separados por linha em branco): 53,2 s e 876 créditos.
- A primeira tentativa não começou, porque o serviço estava ocupado, e não foi cobrada.
- Tempos de palavra: transcrição da ElevenLabs (`eleven_scribe_v1`), em `palavras_elevenlabs.json`. São 166 palavras, as mesmas do roteiro.

Para refazer os tempos, com a tomada em `voz_final/bruto/tudo.mp3` e as palavras em `voz_final/bruto/palavras.json` (essa pasta fica fora do git), rode a partir da pasta do projeto:

1. `python3 voz_lotus/cortar.py`: corta a tomada por fala e grava `voz_lotus/falas_voz.json`.
2. `node voz_lotus/montar_linhas.mjs`: monta o `linhas.json` com a voz final.
3. `python3 gerar_palavras.py` e `python3 gerar_plano.py`: boca do mascote e plano.
