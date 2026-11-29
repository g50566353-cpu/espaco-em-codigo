---
id: 4
title: "A workspace committed on main is absent on a feature branch checkout, so the session-start probe failed"
status: open
type: open-source
skill: [task-observer]
proposes_skill: []
target_file: []
siblings_checked: "none — no family registry in this workspace (skill-families.md absent); task-observer has no siblings installed"
area: "references/environments.md, anchoring the workspace in a cloud container whose only durable store is the git repo"
date: 2026-11-29
session_context: "Cloud Claude Code session; workspace pinned at <repo>/.task-observer and committed on main; the video work ran on branch video-venus-dia, created before the install"
parked_until:
resolved:
resolution:
reference:
commands_verified: "run: ls <repo>/.task-observer/skill-observations on branch video-venus-dia -> No such file or directory; git ls-tree -r main -- .task-observer -> the workspace files; after git merge main the scan ran: files 1 parsed 1"
next_actor: review
use_evidence:
escalated:
---

**Issue:** In a cloud container the git repo is the only store that outlives the session, so the workspace was pinned inside the repo and committed on main. Work on a feature branch created before the install removed the folder from the working tree: the session-start probe failed with "No such file or directory" although the log existed on main. It was restored by merging main into the branch. environments.md covers ephemeral checkouts (worktrees, temporary clones) and report-back mode, but not a durable repo whose branches disagree about whether the workspace exists (grep -n -i 'branch' references/environments.md: lines 244, 544 and 1216–1277 are about other branches of logic, not git branches).

**Suggested improvement:** In "Anchoring the workspace", add the git-branch case: when the workspace lives in the project repo, a failed probe first runs `git ls-tree -r <default-branch> -- <workspace>`; if the log is there, bring it in (merge or check out the folder from the default branch) before writing, and never create a fresh empty workspace on the branch, which would split the log.

**Principle:** A probe failure caused by which branch is checked out is not a missing log; the check that splits "first run" from "mount missing" needs a third case for "present on another branch".
