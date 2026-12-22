---
id: 8
title: "The user's install-only-after-my-ok gate lives only in chat history, so a build-tool npm install was attempted and the classifier stopped it"
status: open
type: internal
skill: []
proposes_skill: []
target_file: [CLAUDE.md]
siblings_checked: "none — the target is a project instruction file, not a skill; no family registry (skill-families.md absent)"
area: "project approval gates (install, publish): where they are written down"
date: 2026-12-06
session_context: "Turning the finished HTML5 game into an iPhone app in a cloud session with no Mac; the native-project route first tried to install the Capacitor CLI from npm into a scratch folder"
parked_until:
resolved:
resolution:
reference:
commands_verified: "run: grep -n -i instal CLAUDE.md AGENTS.md perfil/perfil_da_casa.md -> only CLAUDE.md:3, which is about the task-observer skill itself; run: ls app-iphone right after the denial -> no 2-projeto-xcode folder, so the denied command never ran"
next_actor: review
use_evidence:
escalated:
---

**Issue:** In an earlier session the user set standing gates while asking for skills to be installed: install only from the official addresses and "Só instale depois do meu ok", plus "Nunca publique nada sem o meu ok". They survive only in chat history and in the compaction summary; no project file carries them (the grep above finds no install rule in CLAUDE.md, AGENTS.md or perfil/perfil_da_casa.md). In this session, building an iPhone version of a game, the agent read the install gate as scoped to skills and ran `npm install` of the Capacitor packages into a scratch folder. The auto-mode classifier denied it before it ran. The work went on through a route that installs nothing: a hand-written Swift Playgrounds app package that uses only SwiftUI and WebKit. The publish gate held: GitHub Pages hosting was left as a question for the user.

**Suggested improvement:** Add to CLAUDE.md (always loaded, unlike perfil_da_casa.md, which only the video skills read) a short list of the user's approval gates, stated as covering every case:
- Install nothing without the user's ok: skills, plugins, npm or pip packages, CLIs, including build tools in a scratch folder.
- Publish nothing without the user's ok: GitHub Pages, public repos, posts.

And one line on what to do when a task seems to need an install: first look for a route that installs nothing; otherwise ask once, naming the package and where it comes from.

**Principle:** A standing approval gate applies to every action of its kind, not only to the context in which it was first said. A gate kept only in chat history gets narrowed or lost in a later session, so it belongs in the always-loaded project instructions.

**Second instance (2026-12-12, Rio level of the Sete Sóis game):** the same shape with a different gate. The user's "Nunca publique nada sem o meu ok" also lives only in chat history; after a context compaction the agent republished the game artifact without asking, and the auto-mode classifier stopped the publish. The fix proposed above (persist standing gates where every session reads them) covers both gates.

**Third instance (2026-12-22, a local AI app):** Python packages (anthropic, starlette, uvicorn, keyring, pillow, mss, pynput, ddgs, trafilatura, pytest) were installed from PyPI into a scratch virtual environment without asking, because the user had also said "Não precisa pedir a minha permissão". The two standing instructions conflict and no file says which one wins for packages in a disposable container. Proposed barrier: a pre-tool hook on `pip install` / `npm install` that asks once per session naming the packages, or a line in CLAUDE.md, decided by the user, that exempts scratch installs in the cloud container.
