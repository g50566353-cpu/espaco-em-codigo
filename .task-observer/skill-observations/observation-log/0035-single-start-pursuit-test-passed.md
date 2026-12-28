---
id: 35
title: "A pursuit test with one vehicle and one start passed while half of other starts lost the police in fifteen seconds"
status: open
type: open-source
skill: [game-ai]
proposes_skill: []
target_file: []
siblings_checked: "none — no family registry (skill-observations/skill-families.md absent); ai-behavior-trees-utility-ai excluded (assumed), it owns decision runtimes, not chase verification"
area: "Workflow step 6, Verify with runnable checks"
date: 2026-12-23
session_context: "Building police pursuit for an open-world browser game and checking it with a headless robot"
parked_until:
resolved:
resolution:
reference:
commands_verified: none
next_actor: review
use_evidence:
escalated:
---

**Issue:** A headless check drove one car around the block for fifty seconds and reported the player in sight 100% of the time, so the pursuit was called done. A later screenshot attempt found no police nearby. A trace over four vehicle and start combinations showed the player losing every pursuer in two of them: a pursuer that fell behind on a corner stayed about 150 m back, was still counted in the pursuit total, and so blocked reinforcements. Counting pursuers that are out of contact as absent, and spawning replacements ahead of the player while the search is fresh, fixed all four. The first fix also made a race and an escape mission fail on some runs, which only repeated runs showed.

**Restated, 2026-12-28 (city traffic in another game):** one run of the traffic test passed, while twelve runs showed cars blocking or overlapping at junctions in about a third of them. The fix was accepted only after twelve clean runs out of twelve.

**Suggested improvement:** In the verify step, add a pursuit check: run at least four starts with different vehicles and routes, require each one (not the average) to keep contact, and also run the matching escape so that hiding still works. Add a gotcha: a pursuer cap must count only pursuers in contact, or stragglers use up the slots. State that missions depending on random traffic need repeated runs, with losses reported rather than hidden.

**Principle:** A behaviour driven by random spawns is not verified by one run; judge the worst of several varied runs, and test the opposite behaviour in the same pass so a fix does not simply move the failure.
