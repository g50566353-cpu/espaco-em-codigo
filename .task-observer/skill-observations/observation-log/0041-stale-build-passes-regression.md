---
id: 41
title: "Regression tests that open a built single file passed on the previous build, because nothing compares the build with the sources"
status: open
type: open-source
skill: [threejs-scene-setup]
proposes_skill: []
target_file: []
siblings_checked: "none - no family registry entry covers browser game build checks; game-universe-studio excluded, assumed, it validates manifests and not builds"
area: "Verify"
date: 2026-12-28
session_context: "Adding weather and save resume to a browser game that ships both as modules and as one inlined HTML file"
parked_until:
resolved:
resolution:
reference: "jogos/costa-neon/testes/atual.cjs"
commands_verified: "node testes/atual.cjs run: exit 0 after building, exit 1 naming the file after a source edit"
---

**Issue:** A regression batch ran 28 parts after a feature was written. Four of them opened the inlined single-file build, which had not been rebuilt, so they reported on the previous version. Two passes and two failures were read as evidence about the new code until the test sources were opened.

**Suggested improvement:** In Verify, say that when the project ships a built file, the smoke test first compares the build with the sources and refuses to run on a stale one. A content comparison works after a fresh clone, where file dates do not.

**Principle:** A test of a built artefact must prove which sources it was built from before its result counts, whether that result is a pass or a failure.
