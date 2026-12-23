---
id: 37
title: "Headless Chromium floods the page with mouse events while the pointer is locked, which filled gigabytes and looked like a memory leak in the game"
status: open
type: open-source
skill: [threejs-scene-setup]
proposes_skill: []
target_file: []
siblings_checked: "none — no family registry (skill-observations/skill-families.md absent); camera-systems and fps-shooter excluded (assumed), they own look control, not the headless smoke check"
area: "Verify, the headless smoke test"
date: 2026-12-23
session_context: "Costa Neon 2, browser tests killed by the kernel for lack of memory"
parked_until:
resolved:
resolution:
reference:
commands_verified: "`grep -rn -i 'pointer.?lock' threejs-scene-setup fps-shooter camera-systems input-systems game-universe-studio` run, no hits"
next_actor: review
use_evidence:
escalated:
---

**Issue:** Test pages crashed and the kernel killed browser processes of up to 8.4 GB. A real leak found first (city build lists kept alive by a closure) explained only part of it, and parallel runs were blamed next. CPU and heap profiles of the simulation were clean. A browser trace grouped by message interface showed over 600 thousand input messages in under a minute. With the pointer locked and nobody touching the mouse, headless Chromium sent about 890 mouse events in 35 seconds; without the lock, none; in a windowed Chromium under a virtual display with the lock held, none.

**Suggested improvement:** In the smoke test section, stub requestPointerLock in every headless check that does not test the mouse itself, and note the symptom. For native memory growth with a small script heap, list the order that worked: read the kernel log for the size of the killed process, compare features on and off per process, then trace messages by interface.

**Principle:** When memory grows but the script heap does not, the cause may be the test browser; prove it by running the same page in a normal windowed browser before changing the product or blaming the machine.
