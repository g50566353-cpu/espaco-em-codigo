---
id: 6
title: "Draft shown with the robotic guide voice was judged as bad audio, because nothing told the approver it was a placeholder"
status: open
type: open-source
skill: [video-espaco]
proposes_skill: []
target_file: []
siblings_checked: "none — no family registry in this workspace (skill-families.md absent); video-espaco has no siblings installed"
area: "Gate 4 (showing the draft to the approver), SKILL.md 'Os portões' item 4 and references/processo.md 'Portão 4: aprovação'"
date: 2026-12-03
session_context: "Short curiosity video dia_mais_longo for a profile owner; the draft (rascunho.mp4, 540x960) was sent with the free guide voice, espeak-ng in a Linux cloud container; Airplane video: preview sent with 8 guide-voice lines while the ElevenLabs account had 0 credits"
parked_until:
resolved:
resolution:
reference:
commands_verified: "run: grep -n -i -E 'voz-guia|robótic|provisóri|placeholder' .claude/skills/video-espaco/SKILL.md .claude/skills/video-espaco/references/processo.md -> SKILL.md lines 3, 53, 56 and processo.md lines 3, 36, all about producing the guide voice, none about telling the approver what it is"
next_actor: review
use_evidence:
  - 2026-12-04 used — na nuvem_dados, com os portões dispensados pela pessoa, a voz final entra antes do rascunho e a voz-guia robótica não é mostrada; avisado na primeira mensagem, com a chance de trocar a voz
  - 2026-12-07 used — avião, prévia mandada com 8 das 14 falas na voz-guia; a legenda e a resposta dizem que essa voz é provisória, o que a substitui e o que julgar (imagem, tempo, legenda)
escalated:
---

**Issue:** The approver watched the draft and answered only "O audio ficou ruim" (the audio was bad). The reply that presented the draft said it used "a voz-guia grátis" (the free guide voice), but not that this voice is robotic, exists only to time the cuts, and is replaced by the final voice before delivery, nor what the draft is for judging. In a cloud container the guide voice is espeak-ng, the most robotic of the three system voices the house profile lists. Gate 4 lists what to send ("o `saida/rascunho.mp4`, com a voz-guia;", processo.md line 36) and the one question to ask (whether the explanation is clear), but nothing about naming the placeholder. The grep in commands_verified found no such rule. The feedback went to the one part of the draft that was never meant to ship. It cost a round trip, and two voice-vendor switches followed from the misreading before the final voice was made.

**Suggested improvement:** In SKILL.md, "Os portões" item 4, and in references/processo.md, "Portão 4: aprovação", add one required line to the message that sends the draft. It says the voice is the free robotic guide voice, used only for timing, that the final voice (the profile's choice) replaces it, and that the draft is for judging images, timing and on-screen text. Optionally, `npm run video -- rascunho` prints that sentence when it finishes, so the agent copies it rather than paraphrasing it away.

**Principle:** When a placeholder is shown to an approver, name it as a placeholder at that moment. Say what will replace it and what to judge instead. Otherwise the approver's feedback goes to the placeholder.

**Second instance (2026-12-07, airplane video):** The paid voice stopped at 6 of 14 lines because the account ran out of credits, so the 540×960 preview went out with 8 lines in the robotic guide voice. This time the placeholder was named, as this entry suggests: the file caption said "8 das 14 falas estão com a voz-guia robótica provisória", and the reply said what replaces it and what to judge (images, timing, captions). The approver still answered "O audio ta ruim, use o eleven labs pro audio". Naming the placeholder did not stop the feedback about the audio. The approver's standing chat instruction is "Sempre chame o eleven labs para fazer o áudio do vídeo", and the earlier use of this entry (2026-12-04) followed it by never showing the guide voice. The house profile still says the opposite: `perfil/perfil_da_casa.md` line 30 sets the guide voice while the video is being built, and line 31 leaves the chosen voice blank. So the rule that worked lives only in chat history. This is the second occurrence, so the improvement should be a barrier, not more wording: (1) write the approver's voice rule into the profile (final voice always, voice Lotus, model eleven_v4, never send the guide voice); (2) when the profile fixes the final voice, `rascunho` builds the preview without the guide voice: final-voice lines where they exist, silence with the captions on screen elsewhere, and a printed line naming the pending lines and why. The guide voice stays an internal timing tool.
