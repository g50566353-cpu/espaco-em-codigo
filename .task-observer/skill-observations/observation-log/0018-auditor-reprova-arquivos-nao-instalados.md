---
id: 18
title: "A pre-install audit of a multi-skill repository returned FAIL from files the installer never copies, and the documented batch loop assumes a flat skills/*/ layout"
status: open
type: open-source
skill: [skill-security-auditor]
proposes_skill: []
target_file: []
siblings_checked: "none — no family registry in this workspace (skill-families.md absent); plugin-audit and dependency-auditor excluded (assumed: they audit plugins and package dependencies, not skill folders before an install)"
area: "Audit Workflow and Batch Audit: what the verdict covers when the target holds many skills plus tests, docs and CI files"
date: 2026-12-07
session_context: "Reviewing an 80-skill game-development repository (skills nested as skills/<category>/<name>/ plus a top-level router/) before installing it with npx skills"
parked_until:
resolved:
resolution:
reference:
commands_verified: "run: grep -n -i -E 'test|ship|installed|install |batch|exclude|skip' SKILL.md -> lines 53 and 67 (pattern tables), 87 (FAIL = do not install without remediation), 141 (Batch Audit); no rule about files that are not installed. run: the script's argparse block (lines 1036-1060) -> path, --skill, --strict, --json, --cleanup; no option to limit the scan. NOT RUN: the Batch Audit loop, quoted from SKILL.md lines 141-147 only to show its one-level skills/*/ glob"
next_actor: review
use_evidence:
escalated:
---

**Issue:** Before an install, the auditor was run on the repository root. It returned FAIL with 8 critical and 9 high findings. Of those 17, 13 were in paths the installer never copies: tests/ (9: the repository's own example runner, fake image bytes, symlink fixtures), the repository's scripts/ (2: a site generator removing its own output folder, and a docstring), docs/ (1: security advice text read as an injection) and .github/ (1). One more was a structural finding about the root itself, which holds no SKILL.md because it is not a skill. Only 3 were in installed files, in two scripts, and both were legitimate on reading: one decodes base64 data URIs from build files, the other packages a macOS app, globs a system tool and removes the .app it built before. The verdict line ("Do NOT install without remediation") described none of what would be installed, and every finding had to be traced by hand to reach a decision. The documented Batch Audit (SKILL.md lines 141-147) loops over `skills/*/`, one level deep. On this layout it would have audited the nine category folders instead of the 80 skills, and missed the top-level router/.

**Suggested improvement:** In "Audit Workflow" and "Batch Audit", start from what will be installed: list every folder that holds a SKILL.md, at any depth, audit each of those folders, and compute the verdict over that set only. Report findings in the rest of the repository (tests, docs, CI, site or build scripts) under a separate "not installed" heading that never drives the verdict. In the script, either discover the SKILL.md folders when given a repository or add an option that limits the scan to them, and replace the `skills/*/` loop with a search for SKILL.md files.

**Principle:** A pre-install verdict has to be computed over exactly the files that will be installed. Findings in files that never ship belong in a separate list; otherwise the verdict blocks safe installs and teaches reviewers to ignore it.
