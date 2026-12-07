---
id: 15
title: "The accessibility scanner flags every non-English page for a missing skip link, and reads CSS files as pages"
status: open
type: open-source
skill: [a11y-audit]
proposes_skill: []
target_file: []
siblings_checked: "none — no family registry in this workspace (skill-families.md absent); nearest installed skill accessibility-review (design plugin) excluded — its folder holds only SKILL.md and no scanner (ls), so the rule cannot apply to it"
area: "a11y-audit scripts/a11y_scanner.py: the landmark-no-skip-link rule (lines 231-236) and the file filter that sends .css files to the page-level landmark rules"
date: 2026-12-07
session_context: "Final accessibility check of a 52-page static store site written in Portuguese, built in a cloud session"
parked_until:
resolved:
resolution:
reference:
commands_verified: "run: grep -n -i skip a11y_scanner.py -> line 232 re.search(r'skip.{0,10}(nav|main|content)', content, re.I); run: a11y_scanner.py on the built site -> 57 SERIOUS landmark-no-skip-link, one of them on css/site.css, plus landmark-no-main and landmark-no-nav on the same CSS file; run: a find and grep over the 52 pages -> every page has the skip anchor to #conteudo and a main element with id conteudo, 0 missing"
next_actor: review
use_evidence:
escalated:
---

**Issue:** Every page of the site opens with `<a class="pular" href="#conteudo">Pular para o conteúdo</a>` ("skip to content" in Portuguese) and has `<main id="conteudo">`, yet the scanner reported 57 SERIOUS `landmark-no-skip-link` findings: 52 on real pages, 4 on one-link redirect pages and 1 on the stylesheet. The rule is the regex `skip.{0,10}(nav|main|content)` over the file's text, so it recognises English wording only. The scanner also walks `.css` files and applies `landmark-no-main`, `landmark-no-skip-link` and `landmark-no-nav` to them. The first run reported 116 SERIOUS findings; the two real ones (`role="status"` regions without an explicit `aria-live`, and redirect pages without `<main>`) sat among them, and the rule's own fix text ("Add `<a href="#main">Skip to main content</a>`") would put an English link on a Portuguese page.

**Suggested improvement:** Detect the skip link by structure: among the first focusable elements, an `<a>` whose `href` is `#id` and whose target is the `<main>` element (or `role="main"`), whatever its text; keep the wording regex only as a fallback. Run page-level landmark rules on `.html`/`.htm` pages and component entry points only, never on `.css`. Print a count per rule before the details, so one rule firing on every file reads as a likely false positive instead of dozens of separate SERIOUS items.

**Principle:** An accessibility check that keys on visible wording is a language test, not a structure test; detect structure (link targets, roles, relationships) so the check holds in every language, and run page-level rules only on files that are pages.
