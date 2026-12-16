---
id: 1
title: "Activation block names the per-skill lookup but not its command, so the first batch cannot carry it"
status: open
type: open-source
skill: [task-observer]
proposes_skill: []
target_file: []
siblings_checked: "none — no family registry in this workspace (skill-families.md absent); task-observer has no siblings installed"
area: "Session Start Protocol step 2 (per-skill lookup) and the activation block template"
date: 2026-11-29
session_context: "First session after installing the skill in a cloud Claude Code project; the first batch held the workspace ls and the Skill call, and skill-load.sh ran one batch later"
parked_until:
resolved:
resolution:
reference:
commands_verified: "run: bash scripts/skill-load.sh <workspace> task-observer -> task-observer 0 open observations, exit 0"
next_actor: review
use_evidence:
  - 2026-12-06 used — after a compaction the first batch carried skill-load.sh only by guessing its arguments, the block still names no command
  - 2026-12-15 used — after another compaction the first batch guessed the argument order wrong (skill name before workspace), the script refused with exit 2 and the lookup ran one call late
escalated:
---

**Issue:** The activation block says the first call is one batch holding "an `ls` of the workspace path below, the skill load and its per-skill lookup", but it does not name the lookup command or the script path. On the first session after install the agent has not read SKILL.md yet, so it cannot know `scripts/skill-load.sh <workspace-root> <skill-name>`; the lookup ran one batch late.

**Suggested improvement:** In the activation block template (references/environments.md, "The activation block"), spell the per-skill lookup out as a command with the installed skill directory substituted at install time, the same way the workspace path is pinned — for example `bash "<SKILL DIR>/scripts/skill-load.sh" "<ABSOLUTE PATH>" task-observer`.

**Principle:** An instruction that must run before a skill is loaded has to carry everything it needs inline; pointing at a command defined inside the not-yet-loaded skill makes the first run miss it by construction.
