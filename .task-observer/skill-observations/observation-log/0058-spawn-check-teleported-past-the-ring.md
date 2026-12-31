---
id: 58
title: "A crew-presence check teleported the player next to the spot, skipped the spawn ring real players cross, and failed one run in three"
status: open
type: open-source
skill: [game-ai]
proposes_skill: []
target_file: []
siblings_checked: "none — no family registry (skill-observations/skill-families.md absent); ai-behavior-trees-utility-ai excluded (assumed), it covers decision runtimes, not spawning; level-design excluded (SKILL.md, Check it), it has no spawning rules"
area: "Workflow step 6, Verify with runnable checks"
date: 2026-12-31
session_context: "Testing workers that appear at the farm, the pier and the fire station of an open-world browser game"
parked_until:
resolved:
resolution:
reference:
commands_verified: "`node testes/moradores.cjs` failed in about one run in three before the change and passed in three parallel runs and in the full suite after it"
next_actor: review
use_evidence:
escalated:
---

**Issue:** Workers appear only where the player cannot see them, or beyond 60 m. The check moved the player to 54 m from the place, then to the place itself, so in some runs no point qualified and the worker never appeared. Two causes were mixed: a real one, the few character models were all in use by pedestrians, and an artefact, the test skipped the distance ring that every real player crosses. Two fixes to the game came before the log of each spawn decision showed the second cause.

**Suggested improvement:** In step 6, add: test hidden spawning by walking or stepping the player through the spawn ring, never by teleporting inside it; run the check at least three times, because spawning is random; on the first intermittent failure, log each spawn decision (free models, free points, reason for refusal) before changing the rule. In the design part, add: when few models are shared between a crowd and fixed workers, reserve the workers' models while the player is near their place.

**Principle:** A test that places the player where no player arrives from tests the shortcut, not the game; and an intermittent failure needs a decision log before a fix.
