---
id: 29
title: "An underwater scene was lit dim and desaturated by default, and the user asked mid-render for more vivid, brighter colors"
status: open
type: internal
skill: [video-espaco]
proposes_skill: []
target_file: [perfil/perfil_da_casa.md]
siblings_checked: "video family: video-espaco, video-director — video-espaco primary (its 'Cena e câmera' color rules speak only of space: 'O espaço é preto'); video-director assumed (not used in this channel's pipeline, not read)"
area: "Cena e câmera: palette and lighting for scenes that are not outer space"
date: 2026-12-19
session_context: "Video 'E se a gente respirasse debaixo d'água?' (seabed stage, mascot, Lotus voice); object quality pass on the flying and underwater videos"
parked_until:
resolved:
resolution:
reference:
commands_verified: "run — grep -n -i 'cor|vivo|claro' perfil/perfil_da_casa.md returned no color preference; the fix (brighter water #2FB4D8, sand #E2CC92, stronger hemisphere and front light, larger planes so no dark band at the horizon) was checked on 8 test frames before the final render"
next_actor: review
use_evidence:
escalated:
---

**Issue:** The seabed stage was built with the dark, low-key palette the skill teaches for space (dark blue water #0F5C7E, close fog, low ambient light, sand at #D9C79A), plus a dark navy band at the horizon where the background showed past the sand and surface planes. The draft passed with zero alerts, but while the final render ran the user asked for "cores mais vividas e claras". The first correction overshot (sand and the beaker blown out by the vivo style's bloom) and needed a second pass. The house profile has no color or brightness preference, and the skill's only palette rule is about space ("O espaço é preto").

**Follow-up, same session:** During the next final render the user asked again: "Melhore a qualidade do video e adicionando mais detalhes". The stage had only sand, rocks, seaweed and particles. Adding a reef (branching, brain and fan corals, anemones, urchins, starfish, shells, a background school of fish), a scale texture on the fish and marks on the beaker took four test-frame rounds: decor placed "behind" the action still landed visually inside the 1-litre boxes and in front of the mouse. The dark horizon band also came back: enlarging the planes had not fixed it, because past the planes' edge the renderer showed black; a large back-side sphere that takes the fog colour removed it. Render settings (CRF 16, antialias) were already at their maximum, so "quality" here meant scene detail.

**Suggested improvement:** Record in `perfil/perfil_da_casa.md` that this channel wants vivid, bright, saturated colors. In video-espaco "Cena e câmera", add that a stage on Earth (sea, cliff, kitchen) is lit bright and saturated, with the light, fog and ground checked on one test frame against blown highlights under the vivo bloom, and that the ground and backdrop planes must cover the whole fog distance so the background never shows as a band (a back-side sphere in the fog colour is the reliable fix). Also add that an Earth stage gets set dressing from the start (props that belong to the place), placed off the camera's line to every station, and checked on the frame of each station, because this owner asked for more detail after two renders.

**Principle:** A look rule written for one kind of scene (dark space) quietly becomes the default for every scene; state the look per scene type and record the owner's taste where every new project reads it, so it is not discovered after the render.

**Third request, later session:** After both videos were re-rendered with the approved mascot, the owner asked "Melhore a qualidade dos objetos dos videos". The contact sheets showed why: many props were still the first primitive that stood for the thing. Rocks were 12-face dodecahedrons. Seaweed was one flat strip. The 1-litre tanks were a box with line edges. The gull's wings were three flat boxes. The pedal plane's wings were white slabs. The arm wings were two triangles. Clouds were single stretched spheres. Each was rebuilt with stock three.js tools in one pass and checked on one test frame per station: noise-deformed spheres with vertex colour, tapered ribbons, rounded boxes with a metal frame, Shape outlines with a canvas texture and UVs fitted to the outline's box, an airfoil-deformed segmented box, and clusters of spheres. Draft and final were then rendered again. So "quality" here meant the fidelity of each object, not more objects and not the render settings.

**Added improvement:** In video-espaco ("Quando o vocabulário do plano não basta", or a short checklist in the extra.js section), name the primitives that read as placeholders (a lone box, a dodecahedron, a flat plane, a line-edged box) and the cheap upgrade for each one, so a first version already ships at that level.
