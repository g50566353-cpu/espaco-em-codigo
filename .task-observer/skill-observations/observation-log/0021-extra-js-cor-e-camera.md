---
id: 21
title: "The extra.js section omits two render rules: no color space on textures, and a camera moved in desenhar needs borrao false"
status: open
type: open-source
skill: [video-espaco]
proposes_skill: []
target_file: [estudio/espaco/projetos/LEIA_O_PLANO.md]
siblings_checked: "none — no family registry in this workspace (skill-families.md absent)"
area: "LEIA_O_PLANO.md, section extra.js"
date: 2026-12-07
session_context: "Short video on how an airplane is built: canvas textures for the sky, floor and runway, and a camera in extra.js that follows the airplane through the takeoff"
parked_until:
resolved:
resolution:
reference:
commands_verified: "run: grep -rn -E 'ColorManagement|outputColorSpace' estudio/espaco (outside projetos) -> index.html:27 ColorManagement.enabled = false, index.html:38 outputColorSpace = LinearSRGB; run: grep -n -i -E 'colorspace|espaço de cor|gerenciamento de cor' LEIA_O_PLANO.md, LEIAME.md, the skill and its references -> no hit; run: grep -n 'extra.desenhar' estudio/espaco/cenas/video.js -> 503, after the shot camera and its motion blur are set (line 476, when borrao is not false)"
next_actor: review
use_evidence:
escalated:
---

**Issue:** Two rules an `extra.js` author needs are only in the code. (1) The studio turns three.js color management off (`index.html` lines 27 and 38: the design color is the screen color), so a canvas texture tagged `SRGBColorSpace` — the usual three.js advice — is converted a second time and comes out darker. This session caught it while reading the kit, before any render. (2) `desenhar(t, { plano, camera })` runs after the shot camera is applied (`video.js` line 503), so `extra.js` can move the camera — here, a camera that follows the airplane through the takeoff and the final question — but the motion blur was already computed from the shot's own camera (line 476), so every shot whose camera is moved in `extra.js` must carry `"borrao": false`, or it gets the blur of a camera that is not the one on screen. The extra.js section (line 225) lists only `montar`, `tempo` and `registrar`.

**Suggested improvement:** Add two lines to the extra.js section: "Textures: do not set `colorSpace` (the studio has color management off; the color in the code is the color on screen)" and "You may move the camera in `desenhar` (it runs after the shot's camera); then set `"borrao": false` on those shots, because the motion blur follows the shot's camera".

**Principle:** When an extension point can override something the host already computed from it, the documentation names what still follows the old value.
