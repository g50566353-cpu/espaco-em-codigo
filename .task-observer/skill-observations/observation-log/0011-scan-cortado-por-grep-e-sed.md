---
id: 11
title: "The session-start scan output was piped through grep and sed in a chained command, although the rule says to read it whole"
status: open
type: open-source
skill: [task-observer]
proposes_skill: []
target_file: []
siblings_checked: "none — no family registry in this workspace (skill-families.md absent); task-observer has no siblings installed"
area: "SKILL.md Session Start Protocol step 2 (never cut the scan output), applied to a --brief re-run"
date: 2026-12-06
session_context: "Re-checking the log after writing two observations; the brief scan was chained after ls and git diff in one Bash call and the whole chain was piped through grep -v and sed -n to cap its length; T-Rex Run Brasil after a compaction: brief scan piped through grep and head to confirm entry 0024 parsed"
parked_until:
resolved:
resolution:
reference:
commands_verified: "run: bash session-start-scan.sh --brief <workspace> piped to grep -v '^$' and sed -n '1,40p' -> the end-of-scan line and all 10 entries came through, only blank lines were removed; nothing was lost this time"
next_actor: review
use_evidence:
  - 2026-12-16 used — second occurrence: a --brief re-run of the scan was piped through grep -v in a chained commit command; the rule was in context (loaded skill) and no hook refused it, so the fix must be a barrier (a PreToolUse hook that refuses a pipe after session-start-scan.sh), not reworded text
  - 2026-12-20 used — third occurrence: the first post-compaction scan was piped through head -40 and the retry through head -50; the end-of-scan line came through, so nothing was lost, but no hook refused either pipe
escalated:
---

**Issue:** The rule "Never cut its output with tail, head or grep: read it whole" was in context (SKILL.md was loaded this session). The scan was re-run with `--brief` at the end of a chained command (`ls`, `git diff`, scan), and the habit of capping long chained output put `grep -v '^$' | sed -n '1,40p'` on the whole chain, the scan included. The output was under 40 lines and the end-of-scan line came through, so no entry was lost; with a longer log the sed cap would have dropped entries, with only the footer's byte count to show it.

**Suggested improvement:** First occurrence, so a text rule is still allowed, but a barrier is cheap: a PreToolUse hook that refuses a Bash command in which `session-start-scan.sh` output reaches `head`, `tail`, `grep` or `sed -n`; or the scan writes its full output to a file on every run, so a cut print can be checked against it.

**Principle:** A read-it-whole rule loses to a generic output-capping habit when the command is chained; run an instrument that must be read whole in its own call, never inside a pipeline built for other output.

**Second instance (2026-12-08, same project, after a compaction; no actioned fix in between):** to confirm that a newly created entry parsed, the scan ran as `grep … checkpoints.log | tail …; bash session-start-scan.sh --brief <workspace> | grep -v "^[0-9]* | " | head -12`. That is chained and piped through grep and head, so the entry lines were removed on purpose, to keep the output short. Protection in play: the rule was written down and loaded (SKILL.md had been re-invoked in full about an hour earlier, after the compaction). This very entry was listed by `skill-load.sh task-observer` at the start of the same context, and its title was read then. Nothing was lost: the footer reported files 24, parsed 24. But all three text protections were present and the habit still won. Per the second-violation rule, the improvement is now the barrier alone, with no rewording. Add a PreToolUse hook on Bash that refuses a command in which `session-start-scan.sh` appears with a pipe, a `;` or a `&&` after it, or after anything before it. The refusal message names the reason and the right form: one call, the scan alone, `--brief` for a cheap re-run. A softer alternative that still works without hooks: when stdout is not a terminal or a file, the script prints a refusal and exits 2, unless `--entries-to` names a file.
