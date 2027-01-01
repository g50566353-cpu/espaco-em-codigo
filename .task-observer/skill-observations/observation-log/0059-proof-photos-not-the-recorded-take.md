---
id: 59
title: "Proof photos of a scene filmed inside a live game passed, but the recorded take differed: a fish covered the hero, a pole crossed for one frame, a person walked through another"
status: open
type: open-source
skill: [video-espaco]
proposes_skill: []
target_file: []
siblings_checked: "no family registry — game-universe-studio read (What the validator checks), it covers manifests, not filming; excluded"
area: "Os portões, step 3 (Rascunho); projects that film a running game instead of a plano.json scene"
date: 2027-01-01
session_context: "Announcement video for a game update, filmed frame by frame inside the real game with a seeded random source"
parked_until:
resolved:
resolution:
reference: estudio/espaco/projetos/anuncio_atualizacao/IDEIAS.md
commands_verified: "`node perto.cjs r,s,t,u,q` -> no pair closer than 0.5 m after the fix; `python3 piscadas.py` -> named the scenes with the pole and the fish"
next_actor: review
use_evidence:
escalated:
---

**Issue:** Each scene was approved from three proof photos. The recorded take of the same scene was not the same take: the game runs its own frames before the seed is set, so the crowd, the fish and the animals were in other places. The recording had a big fish in front of the dolphin and of the submarine, a lamp post across a third of the frame for a single frame, a chick inside a hen, and a child walking through a mission character that stood in the lane. The flicker detector pointed at the pole and the fish as suspects. Nothing looked for the two overlaps: they were found by eye in crops at full size, and a distance script written on the spot first missed the mission character because it lives in another list.

A later review of the recorded frames found two more: a submarine held still by a coral while only the camera turned, and a first frame with an empty minimap. The first-frame check had flagged the minimap and its output was not opened.

**Suggested improvement:** Print how far each vehicle travels during its shot, and open every flagged frame before the edit. For projects that film a running game: approve from the recorded frames, never from a separate proof run; keep the two checks made here as standard steps (the flicker strips read as an occlusion alarm, and a minimum-distance check over every frame that includes all lists of actors, fixed ones too); hide or re-route free actors that can cross the camera.

**Principle:** A proof taken from one run of a non-deterministic scene says nothing about the next run; check the take that will be shipped, and count every actor in it, including the ones that are managed elsewhere.
