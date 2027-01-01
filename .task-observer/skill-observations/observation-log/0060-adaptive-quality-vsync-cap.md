---
id: 60
title: "The performance skill never mentions adaptive quality, so an auto-quality loop mistook a 30 fps cap for slowness and its first fix stranded weak devices"
status: open
type: open-source
skill: [performance-optimization]
proposes_skill: []
target_file: []
siblings_checked: "no registry exists; threejs-scene-setup checked by description only (assumed), its reference covers adaptive resolution but not this decision rule"
area: "Gotchas, mobile frame pacing"
date: 2027-01-01
session_context: "making a browser game lighter on phones and tablets without a real device"
parked_until:
resolved:
resolution:
reference:
commands_verified: "`grep -n -i 'adaptive|dynamic resolution|low power|cap' SKILL.md` lists only frame-cap advice, nothing on automatic quality"
next_actor: review
use_evidence:
escalated:
---

**Issue:** The game lowered quality whenever the frame time passed 23.5 ms. In a phone's low power mode the browser delivers 30 frames per second whatever the load, so quality fell to the worst level with no gain. The first correction concluded "cap" after two levels without improvement. With vsync, a weak device can show 33.3 ms on three levels in a row and only reach 16.7 ms on the last one, so that rule left it at 30 frames per second. A reviewer found it; a synthetic test with a quantised frame time then reproduced it.

**Suggested improvement:** Add a gotcha: automatic quality must tell a frame cap from a slow device, and may conclude "cap" only after the lowest level gives no gain, then restore the starting level. Keep the decision in a pure function and test it with invented frame times: steady 60, capped 30, vsync-quantised slow device that is smooth only at the last level, single spikes, 120 Hz, and frames above the pause threshold.

**Principle:** Under vsync, frame time moves in steps, so "no improvement" from a small reduction is not evidence that the load is not the cause.
