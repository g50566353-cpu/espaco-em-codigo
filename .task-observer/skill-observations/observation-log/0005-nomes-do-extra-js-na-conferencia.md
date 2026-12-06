---
id: 5
title: "Names drawn by extra.js count as unknown to the check unless declared as fake events"
status: open
type: open-source
skill: [video-espaco]
proposes_skill: []
target_file: [estudio/espaco/ferramentas/conferir_video.mjs, estudio/espaco/projetos/LEIA_O_PLANO.md]
siblings_checked: "none — no family registry in this workspace (skill-families.md absent); no other installed skill runs this check"
area: "extra.js effects and the script-name check of the conferência"
date: 2026-12-03
session_context: "Two kit videos in a row (venus_dia, dia_mais_longo) whose new effects (relógio, giro, régua, espelho; before: inicio, giro, normal, rumo) are drawn by extra.js"
parked_until:
resolved:
resolution:
reference: "estudio/espaco/projetos/dia_mais_longo/plano.json and venus_dia/plano.json, the tremor events with forca 0"
commands_verified: "run: grep -n nomesValidos estudio/espaco/ferramentas/conferir_video.mjs -> line 22 builds the valid names from plano.objetos, plano.eventos (nome or tipo) and corte destaques only; run: grep -n registrar estudio/espaco/projetos/LEIA_O_PLANO.md -> line 227 says registrar(nome, ...) is how the check sees the effect"
next_actor: review
use_evidence:
  - 2026-12-04 used — nuvem_dados declares its 17 extra.js names (celular, foto, nuvem, predio, fibra, cabo, satelite and others) as zero-strength tremor events again, third video in a row
  - 2026-12-06 used — como_carro declara os 28 nomes do extra.js como tremor de força zero, quarto vídeo seguido
escalated:
---

**Issue:** LEIA_O_PLANO.md (line 227) and the skill (SKILL.md line 125) say an `extra.js` effect becomes visible to the check by calling `registrar(nome, ...)`. But the name check in `conferir_video.mjs` (line 22) only accepts names from `plano.objetos`, `plano.eventos` and `corte` highlights, so a script piece that asks for an effect drawn only by `extra.js` is flagged as a name missing from the plan. In both videos the workaround was the same: declare every extra name as a fake event, `{ "tipo": "tremor", "nome": "relogio", "em": "inicio", "forca": 0, "dur": 0.01 }`, which works but hides intent and could shake the camera if someone edits the strength.

**Suggested improvement:** Let the plan declare extra names explicitly (for example `"extra_nomes": ["relogio", "giro", "regua", "espelho"]` beside `"extra"`) and add them to `nomesValidos`, or have the render write the names `registrar` saw into the analysis file and accept those. Then document the field in LEIA_O_PLANO.md next to `registrar`.

**Principle:** When a tool offers an extension point, the validator must accept what the extension point produces; otherwise every user rediscovers the same disguise, and the disguise outlives the reason for it.
