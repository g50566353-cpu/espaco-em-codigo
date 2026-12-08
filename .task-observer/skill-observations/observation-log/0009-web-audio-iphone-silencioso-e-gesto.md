---
id: 9
title: "Web Audio unlock rule names touchstart and omits the iPhone silent switch, so a shipped browser game played with no sound on an iPhone"
status: open
type: open-source
skill: [game-universe-studio]
proposes_skill: []
target_file: []
siblings_checked: "none — no family registry in this workspace (skill-families.md absent); the other installed game skills (console-sound, console-controller and the rest of console-*) are PS2Recomp tools with no browser Web Audio (their SKILL.md descriptions), so no propagation"
area: "references/web-audio-synth-primitives.md, Production Guidelines (line 62); SKILL.md workflow step 3"
date: 2026-12-06
session_context: "Browser platformer built with the skill and published to GitHub Pages; the user opened it in Safari on an iPhone and reported no sound"
parked_until:
resolved:
resolution:
reference:
commands_verified: "run: grep -rn -i -E 'ios|safari|silent|audiosession|touchend|pointerup|interrupted|gesture' .claude/skills/game-universe-studio -> one hit, SKILL.md:16 (resume on the first user gesture), no iOS or silent-switch rule; run: grep -rn -i -E 'orientation|landscape|portrait|rotat|mobile|phone|touch' .claude/skills/game-universe-studio -> one hit, web-audio-synth-primitives.md:62 lists touchstart as an unlock event; run: node test/girar.js (Chromium, iPhone 13 emulation) -> context running after a tap with the fix; NOT RUN: a real iPhone with the silent switch on, none in the cloud container"
next_actor: review
use_evidence:
  - 2026-12-08 used — T-Rex Run Brasil reused the fix (audio session set to playback before the context, resume plus a silent buffer on touchend, pointerup, click and keydown); in an emulated iPhone the first tap left the context running, the silent switch itself untestable without a real phone
escalated:
---

**Issue:** The game followed the skill: it created and resumed the `AudioContext` on the first touch (`pointerdown`, the `touchstart` family that `references/web-audio-synth-primitives.md:62` lists) and on the menu `click`. On the user's iPhone in Safari the game had no sound. The guidance has two gaps. (1) `touchstart` and touch `pointerdown` are not user-activation events (HTML spec; WebKit unlocks audio on `touchend`, `pointerup`, `click`, `keydown`), and iOS can leave the context `interrupted` after a call or an app switch, which a `state === 'suspended'` check misses. (2) Web Audio on iOS is muted by the ring/silent switch unless the page sets `navigator.audioSession.type = 'playback'` (Safari's Audio Session API). Which gap caused it on this phone is unconfirmed (no iPhone in the container); the game now fixes both: audio session set to playback before the context exists, and resume plus a one-sample silent buffer on every `touchend`/`pointerup`/`click`/`keydown` while the state is not `running`.

**Suggested improvement:** In `references/web-audio-synth-primitives.md`, Production Guidelines: replace "(`click`, `keydown`, or `touchstart`)" with the activation events (`touchend`, `pointerup`, `click`, `keydown`); resume whenever `state !== 'running'` (covers `interrupted`); keep the listeners after the first unlock; add the iOS silent-switch rule with an `if (navigator.audioSession)` guard. In SKILL.md step 3, say the same in one clause, and add "test on a phone with the silent switch on" to the pre-ship checks.

**Principle:** A rule that names platform events has to name the ones the strictest target platform accepts; guidance written against desktop autoplay policy fails silently on phones, and no desktop test shows it.
