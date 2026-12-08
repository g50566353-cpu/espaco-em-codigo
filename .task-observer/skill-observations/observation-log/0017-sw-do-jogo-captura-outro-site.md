---
id: 17
title: "A game PWA's service worker treated every navigation in its scope as the game, so a second site published under the same Pages path would replace the game's offline copy"
status: open
type: open-source
skill: [game-universe-studio]
proposes_skill: []
target_file: []
siblings_checked: "none — no family registry in this workspace (skill-families.md absent); the console-* skills are PS2Recomp tools with no browser service worker (their SKILL.md descriptions), so no propagation"
area: "Shipping a browser game as an installable PWA (service worker scope, caching and upgrade); the skill has no PWA section"
date: 2026-12-07
session_context: "Publishing a second, unrelated site in a subfolder of the GitHub Pages project site that already served the game PWA at its root"
parked_until:
resolved:
resolution:
reference:
commands_verified: "run: grep -rn -i -E 'service ?worker|scope|\\bpwa\\b|offline|caches?\\b' over the skill's .md, .py and .json files -> 1 line, SKILL.md:10 (camera moves are out of scope), nothing on service workers or PWAs; run: a Playwright test serving the game at <root>/ and a test page at <root>/store/ -> published worker 2 failures (the game's stored index.html became the store page; offline, the game opened as the store), new worker all pass; run: the same test with the published worker installed, then the new sw.js swapped in after a 6 s pause and the store opened -> the new worker took over and deleted the old cache in about 3 s, twice; without the pause it flaked once"
next_actor: review
use_evidence:
  - 2026-12-08 used — before publishing a third site under the same Pages path (trex-run-brasil/) the root sw.js was read; its fetch handler returns early for any pathname outside the game's own file list, so the new page goes straight to the network
escalated:
---

**Issue:** The game's service worker was registered at the Pages project root, so its scope covered every path under it. Its fetch handler treated every navigation in scope as the game: network-first, the response stored under `./index.html`, and on a network slower than 3 s or offline it answered any in-scope navigation with that stored copy, read through `caches.match` across all caches. Publishing a second site in a subfolder of the same Pages site would have (a) overwritten the game's offline copy with the other site's page — a Playwright test showed the game opening as the other site when offline — and (b) shown the game for the other site's URLs on a slow network. The worker had been written ad hoc in a follow-up request to turn the game into an iPhone app; game-universe-studio has nothing on PWAs (grep in commands_verified). Found while preparing the second site's publication, before it went live. The fix: the worker handles only the game's own files (pathnames derived from its precache list) and returns early for everything else; it reads only its own versioned cache; and the cache version hashes the worker's rules along with the game files, so a worker-only fix still ships as an update. Devices that already run the old worker keep it until the browser's update check; the upgrade test showed the new worker replacing it about 3 s after the other site was opened. That test first flaked because the file swap raced the browser's own update check after the game page loaded; a pause before the swap made it deterministic.

**Suggested improvement:** Add a "Ship as an installable PWA" section, or a reference file, to game-universe-studio: (1) the service worker handles only an allowlist of the game's own URLs and returns early for everything else, so other sites under the same scope pass through untouched; (2) it reads only its own versioned cache (`caches.open(VERSION)` then `match`), never `caches.match` across every cache; (3) the cache version is derived from the game files and the worker's code; (4) install calls skipWaiting, and activate deletes the older versioned caches and calls clients.claim, so an installed old worker is replaced on the next visit; (5) before anything else is published under the same path, a test with two sites under one scope and an upgrade test from the currently published worker.

**Principle:** A service worker's scope is shared address space: a worker that treats every navigation in its scope as its own app captures any site later published beneath it. It should claim only the URLs it owns, and a change to a deployed worker is tested as an upgrade from the published one, not only as a fresh install.
