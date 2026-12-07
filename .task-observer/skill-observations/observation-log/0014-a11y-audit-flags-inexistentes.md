---
id: 14
title: "The accessibility skill documents script flags that do not exist, so its documented commands fail and its Verify phase has no baseline option"
status: open
type: open-source
skill: [a11y-audit]
proposes_skill: []
target_file: []
siblings_checked: "none — no family registry in this workspace (skill-families.md absent); nearest installed skill accessibility-review (design plugin) excluded — its folder holds only SKILL.md and no scripts (ls), so a script-flag drift cannot apply to it"
area: "a11y-audit SKILL.md Quick Start, Three-Phase Workflow and Tools Reference, for scripts/contrast_checker.py and scripts/a11y_scanner.py"
date: 2026-12-07
session_context: "Final accessibility check of a static store site built in a cloud session; the site's color pairs were checked with the command the skill documents"
parked_until:
resolved:
resolution:
reference:
commands_verified: "run: contrast_checker.py --fg '#333333' --bg '#FFFFFF' -> error, unrecognized arguments --fg --bg; run: contrast_checker.py -h -> positional foreground background, --suggest COLOR, --batch CSS_FILE, --json, --demo, --sample; run: a11y_scanner.py -h -> path, --json, --format {text,json}, --severity; run: grep -n on SKILL.md for the documented flags -> lines 58, 61, 79, 89, 140-147 and 156-162 name flags the scripts lack"
next_actor: review
use_evidence:
escalated:
---

**Issue:** SKILL.md documents `contrast_checker.py --fg COLOR --bg COLOR`, `--file`, `--tailwind`, `--suggest` (as a switch) and `--level`, and `a11y_scanner.py --format {table,csv}`, `--framework`, `--baseline`, `--report`, `--output`, `--quiet` and `--ci`. The scripts' own help shows different interfaces: the contrast checker takes the two colors as positional arguments plus `--suggest COLOR` (it suggests backgrounds), `--batch CSS_FILE`, `--json` and `--demo`; the scanner takes a path plus `--json`, `--format {text,json}` and `--severity`. The first documented command failed for all 22 color pairs with "unrecognized arguments: --fg --bg" until the help was read. Phase 3 (Verify) is written around `--baseline`, which does not exist, so the documented verify step cannot run as written; the `/a11y-audit --fix`, `--report` and `--ci` flags of the slash command have no script support either. Found with `grep -n` on SKILL.md: lines 58, 61, 79, 89, 140–147 and 156–162.

**Suggested improvement:** Rewrite the Quick Start, the Phase 1 and Phase 3 commands and the Tools Reference from each script's `-h` output (paste the argparse help, or generate the section from it). Make Phase 3 something the scanner can do today: re-run with `--json` and compare the two result files by rule and file. Keep them aligned with a small check that extracts every `--flag` from SKILL.md's fenced commands and fails when the script's `-h` does not list it.

**Principle:** A skill's documented command lines drift from the scripts it ships unless something compares one with the other; generate the usage text from the scripts' own help, or test the documented commands, instead of writing it by hand.
