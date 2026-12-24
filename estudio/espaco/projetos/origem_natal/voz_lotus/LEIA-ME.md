# A voz de "A origem do Natal"

- Voz: Lotus - Educacional e Cativante (ElevenLabs, modelo `eleven_v4`), uma tomada só do roteiro inteiro, 50,4 s, 812 créditos.
- Tempos de palavra: transcrição da própria ElevenLabs (`eleven_scribe_v1`, sem custo), guardada em `palavras_elevenlabs.json`. Foram 150 palavras, as mesmas do roteiro.
- `cortar.py` corta a tomada por fala e escreve `falas_voz.json`. `montar_linhas.mjs` monta o `linhas.json` com esses tempos e guarda a voz-guia em `linhas_guia.json`.
- Ordem: `cortar.py`, `montar_linhas.mjs` (da raiz do repositório), `gerar_palavras.py`, `gerar_plano.py`.
