# A voz deste vídeo

Voz Lotus da ElevenLabs (`hzcQtaL2e6Qrqg03np6e`), modelo `eleven_v4`, uma tomada por bloco.

**Situação em 27/12/2026:** a conta da ElevenLabs estava sem créditos e nada foi gerado. O vídeo usa tempos provisórios (`linhas.json` com voz `muda`). São cerca de 5.300 créditos para os cinco blocos.

Passos quando houver crédito:

1. Gerar o `bloco1.txt` sozinho e confirmar que saiu. Medir a duração dele, projetar pelos caracteres para o roteiro inteiro (5.363) e confirmar que o total passa de 300 segundos; só então os blocos 2 a 5 (mesma voz, mesmo modelo, uma tomada).
2. Transcrever cada bloco com `eleven_scribe_v1` e salvar em `voz_final/bruto/bloco<n>.mp3` e `voz_final/bruto/palavras<n>.json` (pasta fora do git).
3. `python3 voz_lotus/cortar.py`, `node voz_lotus/montar_linhas.mjs` (da raiz do repositório), `python3 gerar_palavras.py` e `python3 gerar_plano.py`.
4. Conferir que a duração total ficou entre 5 e 8 minutos e refazer o rascunho e o final com `ferramentas/render_pedacos.mjs`, sempre com `--limpar`: sem essa opção ele reaproveita os pedaços já prontos, que têm os tempos provisórios, e o vídeo sai fora de sincronia com a voz.
