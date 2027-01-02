---
id: 26
title: "After a compaction, the summary's resume-directly instruction pulled two tool calls ahead of the Session Start Protocol, although the activation block was in context"
status: open
type: open-source
skill: [task-observer]
proposes_skill: []
target_file: [".claude/settings.json"]
siblings_checked: "none — no family registry (skill-observations/skill-families.md absent) and no installed sibling of task-observer; the fix proposed is a project hook, not skill text"
area: "references/environments.md, Compaction behaviour (the barrier paragraph); the activation block in the project instruction file"
date: 2026-12-15
session_context: "Building a new level for a browser platformer, on the first turn after a context compaction; Adding weapons, officers on foot and smarter pedestrians to an open-world browser game; Costa Neon 2, city visual layer, context after a further compaction; Costa Neon 2 delivery, page update and online editor link; TV video, resumed after compaction"
parked_until:
resolved:
resolution:
reference:
commands_verified: none
next_actor: review
use_evidence:
  - 2027-01-02 used — recurred on the Kola well video, scene fixes, a full draft, a commit, a review and a final render start came before the scan, although the summary listed the protocol first
  - 2027-01-01 used — recurred on the game sound and light task, three reading batches and the task list came before the scan, although the summary listed the protocol first
  - 2027-01-01 used — recurred on the game update video, the voice generation, its upload and two reading batches came before the scan, although the summary listed the protocol first
  - 2026-12-31 used — recurred on the open-world game sea update, patches, a commit and two full test runs came before the scan, although the summary listed the protocol first
  - 2026-12-31 used — recurred on the New Year video, two scene-writing calls and a test render came before the scan, although the summary listed the protocol first
  - 2026-12-31 used — recurred on the pen video, fixes, commits and one full final render came before the scan, although the summary listed the protocol first
  - 2026-12-30 used — recurred on the lock video, edits, two commits, a review and the final render start came before the scan, although the summary listed the protocol first
  - 2026-12-29 used — recurred on the Bluetooth video, props, scene and two frame sheets came before the scan, although the summary listed the protocol first
  - 2026-12-29 used — missed again after a later compaction, several tool calls ran before the protocol
  - 2026-12-18 used — recurred after a second compaction on a video task, the task-list call and a paid-flow status poll came before the scan
  - 2026-12-21 used — third occurrence on a car video, the scene was written and drafted before the scan ran
  - 2026-12-22 used — fourth occurrence on an app build, the server, the page and the first test run came before the scan
  - 2026-12-22 used — fifth occurrence on the bones video, a file-reading batch and a search batch came before the scan
  - 2026-12-23 used — sixth occurrence on an open-world game, test edits, a commit and a review came before the scan
  - 2026-12-25 used — recurred twice in one day on the open-world game sea update, several patches, tests and screenshots came before the scan
  - 2026-12-27 used — recurred on the long solar video after two compactions, script, renders and a commit came before the scan
  - 2026-12-27 used — again on the long solar video, four transcript page reads came before the scan
  - 2026-12-28 used — third time that day on the open-world game, street edits and four test batches came before the scan, although the summary listed the protocol first
escalated:
---

**Issue:** The first turn after a compaction opened with a task-list update and then a shell write that added the new level generator and regenerated every level file. The Session Start Protocol ran only after those two calls. Three texts in the resumed context pointed straight at the work: the summary's closing instruction to resume directly without any recap, its "next step" list naming the exact edits to make, and the harness block saying not to re-execute skills invoked earlier. The activation block in the project instruction file (which names the first turn after a compaction) arrived in the same message as a system reminder, and the skill's Compaction behaviour section already says the protocol runs again in full on that turn and that the block wins over the re-execute note. Protection in play: written down and loaded into context; no hook, no marker, no checkpoint. When it did run, the protocol ran in full (probe, full scan, workspace creation, per-skill lookups) and found nothing that changed the two calls already made, but the level-design lookup came after the level-design write it should have preceded.

**Again, 2026-12-28:** a second compaction in the same day had the same result, and this time dozens of calls ran before the protocol. The activation block was in context, so wording alone does not hold: the improvement needs a hook on the compaction event that runs the scan.

Again on 2027-01-01, twice in the same task: after each compaction the first calls continued the render, and the protocol ran several calls later. The summary carried the protocol as an explicit first step and it still ran late, so a written reminder is not enough.


**Suggested improvement:** Install in this project the barrier that the Compaction behaviour section already describes: a session-start hook matched on compaction writes a per-session marker and injects one line naming the protocol; a pre-tool hook refuses tool calls while the marker exists (subagent calls, the deferred-tool loader and the task-list tool excepted); loading the task-observer skill clears the marker; after three refusals, or on any hook error, the call passes and the pass is logged. The activation block itself needs no new wording: it was loaded and still lost to the resume instruction.

**Principle:** A resumed context carries its own instruction to resume work at once, and that instruction sits closer to the first tool call than any standing rule; a duty that must run before that call needs a barrier that refuses the call, not a sentence the resumed context has to weigh against "resume directly".

**Recurrence (2026-12-18):** after another compaction, during a video build, a task-list call and an ElevenLabs flow status poll ran before the scan. Second occurrence of the same rule break with no fix in between, so the barrier (hook) is the only proposal that fits.

**Recurrence (2026-12-21):** after another compaction, the scene file, the plan and a full draft render came before the scan. The resumed context even listed the protocol as step 1 of its next steps, and it was still skipped. Third occurrence; the hook remains the only proposal that fits.

**Recurrence (2026-12-22):** after another compaction, the server module, the whole page and the first test run came before the scan, although the summary listed the protocol first and quoted this entry. Fourth occurrence; written reminders do not work here, only the hook does.

**Recurrence (2026-12-22, second of the day):** after another compaction, on the bones video, one batch of file reads and one batch of searches came before the scan. The summary again listed the protocol as step 1. Fifth occurrence.

**Recurrence (2026-12-23):** after another compaction, on an open-world browser game, several edit-and-test calls, a commit and a review call came before the scan. A later compaction in the same task did run the protocol first. Sixth occurrence.

**Recurrence (2026-12-23, second of the day):** after another compaction of the same game task, the review call, a skill lookup and five batches of game code came before the scan. The summary listed the protocol first, with every command written out. Seventh occurrence; only the hook is left as a fix.

**Recurrence (2026-12-23, third of the day):** after another compaction of the same game task, a fix-and-render batch, a file read and the whole city visual layer (one new module, seven edited files, two renders) came before the scan. The summary opened with the protocol, listed every command and said it had been skipped seven times. The tools were called in the first message anyway. Eighth occurrence; the hook is the only remaining fix, and it needs the user's approval because it changes the project settings.

Ninth occurrence. After the compaction the first call was a test run, and three user turns (final tests and delivery, page update, editor link request) passed before the protocol ran. The activation block was in context the whole time and the summary itself named the batch as the first step. A written rule and a written reminder both failed again, which supports the structural fix: a session-start hook on compaction that runs the scan by itself.

**Tenth occurrence (2026-12-23).** After another compaction the summary itself listed the protocol as the "FIRST BATCH before ANY other tool call" and gave the exact commands. The agent still opened with the work (writing the scene and rendering contact sheets) and ran the protocol only after eight tool calls. The protection in play was text loaded in context, twice (the activation block and the summary). This confirms that more wording does not help: the fix must be a hook that runs the scan at session start and after a compaction, or that refuses the first tool call until the trace line exists.

**Recurrence (2026-12-25, twice):** on the sea update of the open-world game, file reads came before the scan at the start of the task, and after a compaction the first patches, test runs and a screenshot sheet came before it, although the summary listed the protocol as the first step. The hook remains the only proposal that fits.

**Recurrence (2026-12-25):** the protocol ran late again after a compaction, several tool batches into the turn; the activation block and a written reminder in the summary were both in context.

**Recurrence (2026-12-31):** after a compaction in the sea update of the open-world game, patches, a commit and two full test runs came before the scan. The summary listed the protocol as the first batch with every command. The next compaction in the same task did run it first. The hook remains the only proposal that fits; it changes the project settings, so it needs the user's approval.

**Recurrence (2027-01-02):** after a compaction on the Kola well video, scene fixes, a full draft, a commit, a review and the start of the final render came before the scan. The summary again listed the protocol as the first batch with every command. The hook remains the only proposal that fits; it changes the project settings, so it needs the user's approval.
