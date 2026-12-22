---
id: 32
title: "The API skill recommends the dynamic-filtering web search as the default without saying that citations are only documented for direct calls, or that page-fetch citations carry no URL"
status: open
type: open-source
skill: [claude-api]
proposes_skill: []
target_file: []
siblings_checked: "none — no family registry (skill-observations/skill-families.md absent) and no other installed skill covers the Messages API server tools"
area: "API Drift table, web search / web fetch row; Server Tools quick reference"
date: 2026-12-22
session_context: "Building a personal assistant app whose research mode shows numbered sources"
parked_until:
resolved:
resolution:
reference:
commands_verified: "run: grep -rn -i citation over the skill's markdown filtered on search, fetch and filter -> no line about allowed_callers and citations; NOT RUN against the live API, no key in the session"
next_actor: review
use_evidence:
escalated:
---

**Issue:** The skill's drift table says to use the 20260318 search and fetch tools on current models. On those versions `allowed_callers` defaults to code execution, so results pass through filtering code before the model reads them. The official page shows citations only for a direct call and says the filtered response also carries code execution blocks. An app built from the skill alone would ship a research mode whose sources might never appear. A second trap: citations of a fetched page are `char_location` entries with a document index and a title, no URL, so code that reads `citation.url` drops them silently. Both were found only by reading the two official pages after a reviewer asked for it; the first version had passed its own tests, because the fake server sent the shape the code expected.

**Suggested improvement:** In the web search / web fetch row and the Server Tools reference, add: when the product shows sources, set `allowed_callers: ["direct"]`; for fetched pages, map `document_index` or `document_title` to the URL of the matching `web_fetch_tool_result`; searches cost US$ 10 per 1,000 and are reported in `usage.server_tool_use.web_search_requests`.

**Principle:** A default chosen for token savings can switch off a feature the product depends on. And a fake service written from the same assumptions as the code confirms the assumptions, not the contract: copy its payloads from the official examples.
