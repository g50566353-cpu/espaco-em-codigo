---
id: 10
title: "The game manifest has no phone orientation decision, and iOS cannot lock orientation for a web game, so landscape-only was asked for after shipping"
status: open
type: open-source
skill: [game-universe-studio]
proposes_skill: []
target_file: []
siblings_checked: "none — no family registry in this workspace (skill-families.md absent); the console-* skills are PS2Recomp tools with no browser layout (their SKILL.md descriptions), so no propagation"
area: "references/game-manifest-schema.md (viewport block) and the workflow before generation"
date: 2026-12-06
session_context: "Same browser platformer; after it was published, the user asked for it to stay in landscape on the iPhone; 2026-12-09 T-Rex Run Brasil always-landscape request after publishing"
parked_until:
resolved:
resolution:
reference:
commands_verified: "run: grep -rn -i -E 'orientation|landscape|portrait|rotat|mobile|phone|touch' .claude/skills/game-universe-studio -> no orientation field and no mobile rule (the only hit is the touchstart line 62); run: node test/girar.js -> rotated layout, pad hits, safe areas and the landscape/desktop cases pass in Chromium iPhone 13 emulation; NOT RUN: Safari on a real iPhone"
next_actor: review
use_evidence:
  - 2026-12-08 used — T-Rex Run Brasil decided the phone orientation at design time (any) and wrote it into the manifest viewport; the layout adapts to both, and a rotation in the middle of a run pauses it, tested in both orientations
  - 2026-12-09 used — the CSS rotation recipe in this entry was applied to the T-Rex game when the user asked for always-landscape
escalated:
---

**Issue:** The skill's manifest describes the viewport (width, height, aspect ratio) but never asks which orientation a phone player gets. The game shipped with a portrait layout (controls under the picture) plus a "turn your phone" hint; after publishing, the user asked for landscape only. On iOS a web page cannot lock orientation (`screen.orientation.lock` is not supported and the web manifest `orientation` is not honored), so the fix was a CSS 90° rotation of the fixed page roots when the viewport is portrait on a coarse pointer, with touch coordinates and the safe-area insets remapped. The pad's hit test used screen coordinates and would have sent left/right to the wrong buttons without the remap.

**Suggested improvement:** Add `viewport.orientation` (landscape | portrait | any) to `references/game-manifest-schema.md`, checked by the validator, and a short recipe for landscape-only on iOS: rotate the fixed roots by 90° (`translateX(<viewport width>) rotate(90deg)`, origin top left) when portrait and `(pointer: coarse)`; map pointer coordinates back through the same transform; remap `env(safe-area-inset-*)` through CSS variables; set the manifest `orientation` for Android installs.

**Principle:** Decide the phone orientation at design time and write it into the plan; where the platform cannot enforce it, the decision becomes layout and input code that is cheap before the controls exist and costly after.

**Second instance.** The T-Rex game shipped with `viewport.orientation: "any"`. The user had already asked for landscape on the first game, and nothing carried that decision forward. The user asked again with the same words ("deixe a tela sempre deitada"). The fix reused the CSS rotation recipe from this entry (rotate `#app` 90° on coarse-pointer portrait screens, rotate the safe-area insets and the touch coordinates with it).

**Barrier proposal (second violation, so a structure instead of text).** Add a `game-preferences.json` file that the validator reads. Raise a BLOCKER when the manifest's orientation differs from it unless `orientation_override_reason` is set. Step 1 of the game-universe-studio SKILL.md copies the file's values into each new manifest.

**Principle (addition).** A decision about a whole class of work must be stored where the next build reads it automatically.
