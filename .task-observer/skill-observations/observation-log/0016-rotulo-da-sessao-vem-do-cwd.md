---
id: 16
title: "The session label comes from the shell's current directory, so a cd into the skill folder that the host keeps relabels the project's trace lines"
status: open
type: open-source
skill: [task-observer]
proposes_skill: []
target_file: []
siblings_checked: "none — no family registry in this workspace (skill-families.md absent); task-observer has no siblings installed"
area: "Session-start trace labels: references/observation-log.md (Workspace creation, last line), scripts/session-start-scan.sh lines 697 and 713, scripts/set-fields.sh line 297, and the --pairing check that groups per day and label"
date: 2026-12-07
session_context: "Re-running the Session Start Protocol after a compaction in a cloud Claude Code session; reading the skill's references with a cd into the skill directory moved the host's working directory there, twice, before trace commands; T-Rex Run Brasil game after a compaction: the read of the listed bodies cd'd into the log folder"
parked_until:
resolved:
resolution:
reference:
commands_verified: "run: grep -n 'PWD##' references/*.md scripts/*.sh -> observation-log.md:87, session-start-scan.sh:697 and 713, set-fields.sh:297; run: grep -n -i -E 'persist.{0,40}(cd|cwd|directory)' references/environments.md references/observation-scan.md SKILL.md -> only environments.md 331 and 434, about persistence directories, nothing on a shell cwd the host keeps; run: the workspace-creation command prefixed with cd to the project root -> the trace line carried the project's label, created=none"
next_actor: review
use_evidence:
  - 2026-12-07 used — a cd into observation-log to read note bodies moved the host cwd again; every trace command carried a cd to the project root, so the labels stayed right
escalated:
---

**Issue:** The trace lines the protocol writes (the workspace-creation line, the scan's session-start and checkpoint lines, set-fields' point check) take their bracketed label from `${PWD##*/}`. observation-scan.md (around line 55) says that label names the project, and the scan's `--pairing` check groups lines per day AND label, because a per-day count once let one session's surplus hide another's missing line. In Claude Code's main session the host keeps a `cd` between Bash calls when it stays inside the working directories. Reading the skill's references and scripts invites one: this session ran `cd <skill dir> && grep … references/…` twice, and each time the host reported its primary working directory as `<project>/.claude/skills/task-observer`. The first time came right before the workspace-creation command; only a `cd <project root> &&` prefix added by hand kept the project's label. Without it, that line and the scan run next would both have read `[task-observer]`. The hand-written 4-5 line copies the scan's label, so the pairing would still match, but the label would no longer name the project: two projects whose sessions drift the same way pool under one label, and the hiding that the per-label pairing was built to stop comes back.

**Suggested improvement:** Derive the label from something the shell's directory cannot move. For example, the name of the directory that holds the pinned workspace, or a `label=` pinned in the activation block next to the path, passed to every script and to the workspace-creation snippet. Until then, add one line to step 1: run the trace commands from the project root (`cd "<project root>" && …`), never from the skill directory.

**Principle:** An identifier meant to name the project must come from the project's pinned configuration, not from ambient shell state; in hosts that keep the working directory between calls, any earlier `cd` silently rewrites it.

**Second instance (2026-12-08, after a compaction, same project):** a read-only command `cd <workspace>/skill-observations/observation-log && for f in 0009-*.md …; do sed …; done`, run to read the bodies the per-skill lookup listed, moved the host's primary working directory to the log folder. The trace lines stayed correct only because each one carried a `cd <project root> &&` prefix. A second consequence showed up this time: in the Claude app the user can open only files inside the primary working directory, so while the cwd sat in the log folder the game files the session was about to deliver could not be opened from the app, until a plain `cd <project root>` restored it. The interim rule ("run trace commands from the project root") does not cover it, because the drifting command was a read, not a trace command. Addition to the suggested improvement: never `cd` into the workspace or skill folders at all; pass absolute paths (or use `find`/`grep` with the full path), so no command, read or write, moves the shell.
