---
id: 2
title: "Final voice has no path without an API key: connector audio plus transcript timings were glued to linhas.json by hand"
status: open
type: open-source
skill: [video-espaco]
proposes_skill: []
target_file: [estudio/espaco/ferramentas/voz_final.mjs]
siblings_checked: "none — no family registry in this workspace (skill-families.md absent); no other installed skill builds linhas.json"
area: "Step 5 (voz final e entrega) and the voz_final.mjs import of paid audio"
date: 2026-11-29
session_context: "Cloud session, Vênus short for @Procureiea: no ELEVENLABS_API_KEY in .env, ElevenLabs reachable only through its MCP connector, word timings through the AI Producer connector; como_aviao 2026-12-07, Fish Audio final voice without word timings after the ElevenLabs credits ran out"
parked_until:
resolved:
resolution:
reference:
commands_verified: "run: grep -n -i 'conector|mcp|ai producer|ELEVENLABS_API_KEY|with-timestamps' .claude/skills/video-espaco/SKILL.md estudio/espaco/ferramentas/voz_final.mjs -> SKILL.md 0 hits; voz_final.mjs:25,30,35 require the key, :61 calls with-timestamps"
next_actor: review
use_evidence:
  - 2026-12-03 used — dia_mais_longo, o conector completo da ElevenLabs agora devolve o tempo de cada palavra (campo words do creative_get_flow_run_status), então a transcrição saiu do caminho; a cola até linhas.json continuou manual
  - 2026-12-03 used — retomada do dia_mais_longo com o eleven_v4, de novo colada à mão até linhas.json; como o voz_final do roteiro.json foi editado depois de montar o linhas.json, o aviso de voz antiga do video.mjs (linha 43, compara só a data dos arquivos) disparou à toa e saiu com touch linhas.json depois de conferir que as palavras batiam; num caminho pelo conector o roteiro tem de ser escrito antes do linhas.json
  - 2026-12-04 used — nuvem_dados, 14 falas do eleven_v4 pelo conector com o campo words, coladas à mão até linhas.json pela terceira vez; o voz_final do roteiro.json foi escrito antes do linhas.json e a data do roteiro ficou mais velha, então o aviso de voz antiga não tem por que disparar
  - 2026-12-06 used — vídeo como_carro, quarta vez colando a voz do conector à mão (15 tomadas, o limite por minuto do plano grátis recusou a 15ª e ela foi refeita depois, atempo 1.04 para caber em 60 s)
  - 2026-12-07 used — como_aviao, voz final na Fish Audio, que não devolve tempo de palavra; tempos alinhados aqui com voz_fish.py e colados à mão pela quinta vez
escalated:
---

**Issue:** `voz_final.mjs` only runs with `ELEVENLABS_API_KEY` in `.env` and the `with-timestamps` endpoint (lines 25–35 refuse otherwise; line 61 is the only generation path). In a cloud session the key is absent but the ElevenLabs MCP connector works, so the paid voice was generated per fala through the connector (estimate_only first, generations_count 1), downloaded, converted to 44.1 kHz mono, and then an ad-hoc pipeline was written on the spot: one transcription of all falas joined with 1 s gaps (AI Producer), numbers heard as digits expanded back to the script's words ("225" → "duzentos e vinte e cinco", time split by syllables), per-fala offsets subtracted, and `montarLinhas` called from a scratch script with `lin.voz = 'final'` and the `linhas_guia.json` backup copied from `voz_final.mjs`. SKILL.md step 5 (line 79) describes only the `.env` route.

**Suggested improvement:** Add an import mode to `voz_final.mjs` (for example `--importar <pasta> --tempos <json>`) that takes one audio file per fala plus word timings from any source (character alignment or a transcript with digits), expands numbers, checks the word count per fala, writes `voz_final/<id>.wav` and `linhas.json` exactly as the API path does, and keeps `linhas_guia.json`. In SKILL.md step 5, one line on the connector route: price with estimate_only, one take per fala, then the import.

**Principle:** When a paid step can run through more than one channel, the step that turns its output into project files should accept every channel, so the glue is not rewritten under pressure after the money is spent.

**Fifth instance (2026-12-07, como_aviao, Fish Audio):** the ElevenLabs account ran out of credits mid-run and the person switched the final voice to the Fish Audio MCP connector. Fish returns audio only (no character alignment, no word list), and its transcription with timestamps costs 50 credits per second, about 2,800 credits for a 56 s video, more than the remaining balance. Word timings were therefore derived locally with numpy alone (no speech recognizer was installed, and installing one needs the person's ok): frame-energy pauses; a small dynamic program that assigns pauses to word boundaries, with punctuation as the prior and a skip cost for short dips such as stop closures; a proportional split of each pause-free stretch weighted by the guide voice's speech-only word durations plus letter counts; and a snap of each boundary to an energy dip within 60 ms. All 13 punctuation pauses landed on the right boundary. The glue (`voz_fish/voz_fish.py` to `saida/falas_voz.json` to `voz_lotus/montar_linhas.mjs`) was written by hand for the fifth time.

**Extension to the suggested improvement:** the import mode should also accept audio that comes with no timings at all and fall back to this local alignment, which needs only the script text, the guide voice in `linhas_guia.json` and numpy. It should print which pause it matched to which punctuation mark, so the result can be checked without listening.
