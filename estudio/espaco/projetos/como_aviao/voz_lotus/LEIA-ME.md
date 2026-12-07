# Voz Lotus do avião: como terminar

> **Atualização (7 de dezembro de 2026, mais tarde):** a pessoa pediu a Fish Audio no lugar da Lotus, e o vídeo agora usa as 14 falas da Fish (veja `../voz_fish/LEIA-ME.md`). Este passo a passo continua valendo para quem quiser voltar para a Lotus quando os créditos da ElevenLabs voltarem.

**Situação (7 de dezembro de 2026):** 6 das 14 falas já estão na voz Lotus (Eleven v4): A1, A2, D1, D3, D4 e Q1. As outras 8 (A3, B1, B2, C1, C2, D2, E1 e E2) estão com a voz-guia robótica, que só serve para marcar o tempo. A conta da ElevenLabs ficou sem créditos no meio da geração (0 de 10.000), e as duas conexões da ElevenLabs usam a mesma conta. Nenhuma fala recusada foi cobrada.

**Falta:** cerca de 533 créditos, um take por fala (A3 52, B1 74, B2 62, C1 55, C2 49, D2 107, E1 53, E2 81).

## Os arquivos desta pasta

| arquivo | o que é |
|---|---|
| `midia.json` | o flow da ElevenLabs, a sessão de cada fala e os tempos de cada palavra das 6 falas Lotus (sem os links assinados, que vencem) |
| `sessoes.txt` | o registro de cada geração e de cada tentativa recusada |
| `voz_hibrida.py` | junta as falas Lotus (com os tempos do `midia.json`) e a voz-guia nas que faltam e grava `saida/falas_voz.json` |
| `montar_linhas.mjs` | transforma `saida/falas_voz.json` no `linhas.json` da voz final |

Os mp3 e wav não vão para o git (o `.gitignore` deixa `voz/` e `voz_final/` fora).

## Passo a passo, quando os créditos voltarem

1. **Se a sessão for nova**, baixe de novo as 6 falas que já existem: `creative_get_flow_run_status` com o `flow_id` e a `sessao` de cada fala (estão em `midia.json`) dá links novos; grave cada mp3 em `voz_final/bruto/<id>.mp3`.
2. **Gere as 8 falas que faltam** no mesmo flow (`IXZrLKYyfmFhBMom0Hqz`), com `eleven_v4`, a voz Lotus e `generations_count` 1. Os textos estão no `roteiro.json`. Grave cada mp3 em `voz_final/bruto/<id>.mp3`.
3. **Tempos de palavra:** transcreva cada fala nova (`creative_transcribe_audio`) e acrescente em `midia.json` uma entrada `{ "id", "words": [[palavra, t0, t1], ...] }`, com os números escritos por extenso, como no roteiro. O `voz_hibrida.py` confere se as palavras batem com o roteiro.
4. **Monte as linhas** (da raiz do repositório):

   ```bash
   python3 estudio/espaco/projetos/como_aviao/voz_lotus/voz_hibrida.py
   ```

   ```bash
   node estudio/espaco/projetos/como_aviao/voz_lotus/montar_linhas.mjs
   ```

5. **Confira a duração.** Nas 6 falas que já saíram, a Lotus durou de 0% a 25% mais que a voz-guia. Se as 8 novas também ficarem uns 20% mais longas, o vídeo passa de 60 s (hoje tem 57,8 s). Se o total passar de 60 s, encurte as pausas no `roteiro.json` antes do render.
6. **Renderize de novo.** Os planos seguem os pedaços da fala, então a câmera se ajusta sozinha aos tempos novos:

   ```bash
   npm run video -- rascunho como_aviao
   ```

   Corrija até zero alertas e depois rode:

   ```bash
   npm run video -- final como_aviao
   ```

   O `final` refaz a pasta `entrega/`, então copie para ela de novo a `capa.png` e o `post.md` (os dois ficam na pasta do projeto; a capa não depende da voz).
