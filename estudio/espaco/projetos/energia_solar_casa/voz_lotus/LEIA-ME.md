# A voz deste vídeo

**Voz final: Elodie, no Eleven v4, gerada pela Higgsfield em 27/12/2026** (voz `8b95a259-62fd-545d-b0f0-7b521a972b6b`), uma tomada por bloco, cerca de 25 créditos no total. O plano era a Lotus, mas a conta da ElevenLabs só tinha 94 créditos e o roteiro pede cerca de 5.300; a pessoa dona do canal escolheu a Elodie para este vídeo. Nos outros vídeos a regra continua sendo a Lotus. O nome da pasta ficou o antigo.

Os tempos de cada palavra vieram da transcrição do OpusClip AI Producer, feita sobre os cinco blocos juntos (`narracao.mp4`, com 2 s de silêncio entre eles).

Como refazer (a pasta `voz_final/` fica fora do git):

1. Pôr em `voz_final/bruto/`: `bloco1.mp3` a `bloco5.mp3` (textos em `voz_lotus/bloco<n>.txt`), `inicios.json` (início e duração de cada bloco na narração inteira) e `ouvidas.json` (lista de `[início_ms, fim_ms, texto]`).
2. `python3 voz_lotus/alinhar.py` casa as palavras ouvidas com as do roteiro e escreve `palavras1.json` a `palavras5.json`. Se a voz for gerada de novo, os limites da tabela `FALTAM` precisam ser medidos de novo ou apagados.
3. `python3 voz_lotus/cortar.py`, `node voz_lotus/montar_linhas.mjs` (da raiz do repositório), `python3 gerar_palavras.py` e `python3 gerar_plano.py`.
4. Refazer o rascunho e o final com `ferramentas/render_pedacos.mjs`, sempre com `--limpar`: sem essa opção ele reaproveita os pedaços já prontos, que têm os tempos antigos, e o vídeo sai fora de sincronia com a voz.
