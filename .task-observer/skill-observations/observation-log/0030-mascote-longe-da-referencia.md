---
id: 30
title: "The channel mascot drifted from the owner's reference images (pale, tall, sharp-cornered) because the reference was never stored where the mascot code lives"
status: open
type: internal
skill: [video-espaco]
proposes_skill: []
target_file: [estudio/espaco/projetos/mascote.js, perfil/perfil_da_casa.md]
siblings_checked: "video family: video-espaco, video-director — video-espaco primary (its extra.js section names shared assets but no character reference); video-director assumed (not used in this channel's pipeline, not read)"
area: "Shared assets: the channel mascot and its visual reference"
date: 2026-12-19
session_context: "After two videos with the mascot, the user asked for photos of it, then sent six screenshots of the real mascot and asked to match them; owner's 3D mascot loaded from GLB"
parked_until:
resolved:
resolution:
reference: "estudio/espaco/projetos/mascote_referencia/ (ref_1..ref_6.jpg, LEIA-ME.md, mascote_atual.jpg)"
commands_verified: "run — grep -rn 'mascote' perfil/ estudio/espaco/projetos/*.md returned no reference to a character sheet; the rebuilt mascote.js was checked on 8 rendered photos against the six references"
next_actor: review
use_evidence:
escalated:
---

**Issue:** The user had earlier sent an image of the channel's mascot ("Voce tem que usar esse personagem no video"). The shared `projetos/mascote.js` was written from it once, but the image itself was kept only in the chat. Over later videos the mascot stayed tall (2.6 units), with tight corner radii, pale skin (#EBC9A2) and a dull blue shirt. When the user saw photos of it, they sent six screenshots of the real character and asked for it to be shorter, rounder, more vivid and happier, with different expressions. The rebuilt module needed two render rounds: in the first, the front hair roll covered the eyebrows, the pants matched the shirt, and the forearm and hand read as two balls.

**Follow-up, same session:** The user judged the first rebuild ugly ("O personagem ficou feio", then "nao bom"), naming the face, the expressions and the 3D finish. Guessing at fixes from memory of the references failed twice. What converged was rendering each expression next to the matching reference photo in one image and fixing the visible differences one by one: straight eyebrow bars instead of arcs, a smaller and thinner mouth, tan skin, a squarer head, flatter hair, and soft studio light with an environment map.

**Suggested improvement:** Keep a character sheet next to every shared character module (reference images plus a short list of the traits that must hold, as now in `projetos/mascote_referencia/`). In video-espaco's extra.js guidance, say that a shared character is checked against its sheet on one close-up and one full-body test frame before a video uses it. In `perfil/perfil_da_casa.md`, point to the sheet.

**Principle:** A visual reference that lives only in a conversation decays into the agent's approximation; store the reference beside the asset and compare against it, or each reuse drifts further from what the owner sees as their character.

**Follow-up, later session:** The owner then sent the real character as a zip: a rigged GLB with five poses, the .blend file and pose renders. The many rounds of rebuilding the mascot in code by eye ended there. The model's pieces were each weighted to one bone, so `mascote.js` now loads the GLB and turns the pieces into plain meshes on the bones. It keeps the old API through joint proxies (rotations in the character's axes) and adds pivots for the eyes, brows and mouths. Both video scenes ran unchanged. Two traps came up while loading it. The studio has colour management off, so glTF linear colour factors had to be converted to sRGB by hand. The GLTFLoader also strips dots from node names, so 'Braco.R' arrives as 'BracoR'.

**Added improvement:** When a channel's mascot exists as a 3D file, the skill should load that file rather than rebuild the figure in code, and it should ask for the file before the first round of modelling by eye.
