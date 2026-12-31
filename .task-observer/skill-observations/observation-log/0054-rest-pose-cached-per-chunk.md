---
id: 54
title: "A bone's rest pose cached on first use depended on which frame each parallel render chunk drew first, and no check compares a frame rendered alone with the same frame in sequence"
status: open
type: open-source
skill: [video-espaco]
proposes_skill: []
target_file: []
siblings_checked: "no family registry — threejs-gltf-loading read (Gotchas), it covers mixer and clones, not scene code that must be a pure function of time; excluded"
area: "extra.js scene code, parallel chunk render, verification"
date: 2026-12-31
session_context: "short vertical video with walking costumed characters, rendered in eight parallel chunks"
parked_until:
resolved:
resolution:
reference:
commands_verified: none
next_actor:
use_evidence:
escalated:
---

**Issue:** A helper that turns a character's arm read the bone's rest rotation the first time it was called and kept it. In a chunk that starts in the middle of a walking scene, the walk clip had already posed the bone, so the kept value was a walking pose instead of the rest pose. Arms and head could then jump at the boundary between two chunks. Test frames taken by jumping straight to that scene had the same error, so they could not reveal it. A reviewer found it by reading the code; the flicker and overlap checks had both passed.

**Suggested improvement:** In the extra.js section, state that every value kept between frames must be captured at construction, before any clip is applied, because chunks and test frames start anywhere. Add a check that renders a few frames on each side of every chunk boundary twice, once alone and once after earlier frames, and fails when the images differ.

**Principle:** When frames can be drawn in any order, no state may be captured lazily during drawing. Prove it by rendering the same instant from two different starting points and comparing.
