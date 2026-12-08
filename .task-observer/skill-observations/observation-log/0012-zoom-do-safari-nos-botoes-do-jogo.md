---
id: 12
title: "Nothing in the game skill blocks Safari's double-tap and pinch zoom, so pressing the on-screen buttons zoomed the page on an iPhone"
status: open
type: open-source
skill: [game-universe-studio]
proposes_skill: []
target_file: []
siblings_checked: "none — no family registry in this workspace (skill-families.md absent); the console-* skills are PS2Recomp tools with no browser touch input (their SKILL.md descriptions), so no propagation"
area: "SKILL.md workflow (no phone checks before shipping) and references (no touch-input rules); same gap as observations 0009 and 0010"
date: 2026-12-06
session_context: "Same browser platformer, played in Safari on an iPhone; the user reported that pressing a button sometimes zoomed the page"
parked_until:
resolved:
resolution:
reference:
commands_verified: "run: grep -rn -i -E 'zoom|user-scalable|touch-action|gesture|preventdefault' .claude/skills/game-universe-studio -> one hit, SKILL.md:16 (the audio first user gesture), no zoom or touch rule; run: node test/zoom.js (Chromium, iPhone 13 portrait and landscape) -> the new build passes all 25 checks; on the previously published build only the viewport and touchstart-cancel checks fail, and Chromium never zoomed either build, so the zoom itself was NOT reproduced; NOT RUN: Safari on a real iPhone"
next_actor: review
use_evidence:
  - 2026-12-08 used — T-Rex Run Brasil shipped the whole touch block (viewport without user scaling, non-passive touchstart cancel on the game area, Safari gesture events cancelled); an emulated touchstart on the canvas came back defaultPrevented
escalated:
---

**Issue:** The game had `touch-action: none` on the canvas and the pad, `touch-action: manipulation` on the body, and called `preventDefault` on `pointerdown`. On the user's iPhone, pressing the on-screen buttons sometimes zoomed the page. Safari ignores `user-scalable` limits for pinch, `preventDefault` on pointer events does not stop touch gestures, and a thumb on the arrow plus a thumb on the jump button is a two-finger gesture; the touch-action rules alone did not stop it on that phone. The fix: viewport `maximum-scale=1, user-scalable=no`; a non-passive `touchstart` listener that cancels touches starting in the game area (except its real buttons), which leaves pointer events flowing; Safari `gesturestart/change/end` cancelled; the second of two quick taps outside a button cancelled on `touchend`; `-webkit-text-size-adjust: 100%`.

**Suggested improvement:** Add a "phone browser" block to the skill's references, with one line in SKILL.md before shipping: for on-screen controls, cancel `touchstart` (non-passive) on the game area and drive input with pointer events; cancel Safari `gesture*` events; viewport without user scaling; test two-thumb play (move plus jump) and rapid taps on a phone. Review observations 0009, 0010 and this entry together: the shared fix is one mobile pre-ship checklist.

**Principle:** On a touch screen the browser owns the gestures until the page cancels the touch itself; CSS hints and pointer-event cancels are not enough on every engine, so a game with on-screen buttons has to cancel its own touches and be tested with two thumbs.
