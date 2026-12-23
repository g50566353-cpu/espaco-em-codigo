---
id: 3
title: "Guide voice overstates duration: the paid voice came out about 20% faster and below the requested 45–60 s"
status: open
type: open-source
skill: [video-espaco]
proposes_skill: []
target_file: [estudio/espaco/ferramentas/voz_final.mjs]
siblings_checked: "none — no family registry in this workspace (skill-families.md absent)"
area: "Step 5: the cost check before the paid voice (voz-final without --confirmo)"
date: 2026-11-29
session_context: "Vênus short, user asked for 45 to 60 s; rascunho with espeak-ng guide voice (taxa 190) ran 53.0 s; ElevenLabs Lotus on eleven_multilingual_v2 at default speed; TV video, Lotus voice"
parked_until:
resolved:
resolution:
reference:
commands_verified: "run: grep -n -i 'duração|segundos|caracteres|speed|velocidade|ritmo' .claude/skills/video-espaco/SKILL.md -> line 93 'De 15 a 60 s' only; no prediction of the final duration before paying"
next_actor: review
use_evidence:
  - 2026-12-03 used — roteiro dia_mais_longo medido pela velocidade da voz Lotus antes do sim (885 caracteres, cerca de 53 s), dentro dos 45 a 60 s sem esticar a voz
  - 2026-12-03 used — dia_mais_longo refeito com o eleven_v4 a pedido da pessoa; o mesmo texto na mesma voz Lotus deu 57,65 s de fala contra 46,4 s no eleven_multilingual_v2 (24% mais lento), e foi preciso atempo 1,10 para o vídeo caber em 60 s; a previsão de duração tem de ser feita por modelo, não só por voz
  - 2026-12-04 used — roteiro da nuvem_dados medido antes da voz paga pelo ritmo que o eleven_v4 mostrou no dia_mais_longo (uns 15,35 caracteres por segundo); 782 caracteres e 4,95 s de pausas dão uns 56 s, dentro dos 45 a 60 s sem esticar a voz
  - 2026-12-06 used — como_carro medido antes da voz paga pelo ritmo do eleven_v4 na voz Lotus (15,2 caracteres por segundo); 782 caracteres e 4,25 s de pausas dão uns 57,5 s, dentro dos 45 a 60 s
  - 2026-12-07 used — como_aviao, eleven_v4 Lotus against the guide voice line by line ran 16 to 25 percent longer on 4 of 6 lines and equal on 2, so the error has either sign; every shot is tied to word references, which re-time when the final voice lands
escalated:
---

**Issue:** The approved rascunho with the free guide voice lasted 53.0 s, but the paid voice for the same 715 characters gave 37.5 s of audio (about 19–22 characters per second of speech), which would have made the video 43.1 s — under the 45–60 s the user asked for. This was found only after the 715 credits were spent, and was fixed with ffmpeg `atempo=0.9` (47.2 s). `voz-final` without `--confirmo` prints only the character count; SKILL.md sets "De 15 a 60 s" (line 93) but nothing predicts the final length from the paid voice's pace.

**Suggested improvement:** Make `voz-final` without `--confirmo` print a predicted final duration (characters ÷ about 20 per second for ElevenLabs voices, or a per-voice rate kept in the perfil, plus the pauses and the cauda). When the request names a range and the prediction falls outside it, set the voice's `speed` (0.7–1.2) in the generation, or lengthen the pauses, before asking for the yes — rather than time-stretching after.

**Principle:** A number the user fixed (here, the length) is checked against a prediction before the irreversible paid step, not measured after it.

**Counter-example (2026-12-23).** In the "Como é feita uma TV" project the silent guide (timings estimated from the text, no audio) gave 50.1 s and the Lotus take came out at 53.2 s (54.7 s with the gaps), about 6% longer. So the guide's error is not a fixed 20% in one direction: it depends on the guide mode and on the voice. The rule should be a tolerance band and a re-check of the plan after the paid voice, not a correction factor.
