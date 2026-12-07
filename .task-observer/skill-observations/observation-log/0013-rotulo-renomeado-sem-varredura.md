---
id: 13
title: "A renamed button kept its old name in FAQ copy stored in a data file, because the same-name rule has no rename sweep"
status: open
type: open-source
skill: [frontend-design, ux-copy]
proposes_skill: []
target_file: []
siblings_checked: "none — no family registry in this workspace (skill-families.md absent); ux-copy added (SKILL.md:30 states the same consistency principle, no rename step); copy-editing excluded — assumed (prose editing, no interface controls)"
area: "frontend-design SKILL.md, the writing section (line 67, 'An action keeps the same name through the whole flow'); ux-copy SKILL.md principle 3 (line 30, 'Same terms for the same things everywhere')"
date: 2026-12-07
session_context: "Static sales site built from a template script plus a JSON data file; adding a second payment method meant re-reading the FAQ"
parked_until:
resolved:
resolution:
reference:
commands_verified: "run: grep -n -i -E 'same name|rename|consisten|vocabulary|label' frontend-design/SKILL.md -> line 67 holds the rule, no step for renames; run: same grep on ux-copy/SKILL.md -> line 30 'Consistent', no step for renames; run: grep -rn '<old label>' src tools dist after the fix -> 0; run: each label quoted in copy checked against the generated buttons -> all match"
next_actor: review
use_evidence:
escalated:
---

**Issue:** Earlier in the session the order form's submit button was shortened (old label: "Enviar pedido pelo WhatsApp"; new: "Enviar pelo WhatsApp") so it would not wrap on a 390 px phone. The FAQ answer that tells the customer which button to press lives in the site's JSON data file, not in the template, and kept the old label. The mismatch was only noticed later, while re-reading the FAQ for an unrelated change (adding card payment). The rule that forbids this is in the loaded frontend-design skill (line 67) and in ux-copy (line 30), but neither says what to do at the moment a label changes, and a review of the templates alone cannot see copy that lives in data files.

**Suggested improvement:** In frontend-design's writing section, after "An action keeps the same name through the whole flow", add one line: when you rename a control, search every place copy lives (templates, data and content files, help and FAQ text, toasts, emails) for the old label and update each quote in the same change; before delivery, check that each label quoted in instructions matches a control that exists. The same line fits ux-copy's "Consistent" principle. Where the project has a build step, the barrier is a build check that fails when quoted control names do not match generated buttons.

**Principle:** A label is quoted outside the component that renders it (in help text, FAQs and data files), so renaming it is a search-and-replace across all copy, not an edit to one template; a consistency rule with no rename step drifts silently.
