---
name: spacecorps
description: Find and use SpaceCorps resources. Use when a task needs thermal-field electron emission numbers (the spaceemit REST API), a command-line tool for Sliplane, Cloudflare, Spaceship, Loopia, Namecheap, Gmail, LinkedIn, Reddit, YouTube and similar services (the SpaceCorps Rust CLIs), or facts about the SpaceCorps 2027 game, the Space3d engine or obop.
---

# SpaceCorps

SpaceCorps Technology AB (Sweden) builds obop, an open-source business platform, along with developer tools, games, the Space3d engine and simulation software. Company site: https://spacecorps.tech. Index for agents: https://spacecorps.tech/llms.txt.

## Electron emission: the spaceemit API

Use it for current density, Nottingham heat, energy spectra, barrier profile, transmission or I–V fitting of thermal-field electron emission from metal or semiconductor surfaces.

- Base URL: `https://spaceemit-api.sliplane.app`. No API key; the hosted instance is free and rate-limited.
- Spec: https://spacecorps.tech/openapi.json (OpenAPI 3.1). Units: field in V/nm, work function and energies in eV, radius in nm (omit for planar), temperature in K.
- Many points: pass arrays for any field of `POST /v1/emission`; for long runs use `POST /v1/jobs` and poll `GET /v1/jobs/{job_id}`.

```bash
curl -sS https://spaceemit-api.sliplane.app/v1/emission \
  -H 'Content-Type: application/json' \
  -d '{"field": 5, "workFunction": 4.5, "radius": 50, "temperature": 300}'
```

Errors are `application/problem+json`. `GET /v1/info` returns defaults, units, models and citations.

## Command-line tools

MIT-licensed Rust CLIs at `https://github.com/SpaceCorps/<Name>-Cli` (also `namecheap-cli`, `open-apply`): Sliplane, Cloudflare, Spaceship, Loopia, Namecheap, Storage, Exa, Firecrawl, Tic, Gmail, Notify, Bugsink, HeyReach, Reddit, Twitter/X, LinkedIn, YouTube, TikTok, Product Hunt, Stack Overflow, Samsung Art Mode, Claude Sessions, open-apply. Output is YAML by default; pass `--json` for JSON. Install steps are in each repository's README. Credentials are kept in the OS keystore.

## Products

- SpaceCorps 2027, free-to-play space MMO: https://play.spacecorps.tech/ (release feed https://play.spacecorps.tech/release.json, agent docs https://play.spacecorps.tech/llms.txt).
- Space3d, Rust game engine (Apache-2.0): https://space3d.dev/ (agent docs https://space3d.dev/llms.txt).
- obop, our flagship business platform (AGPL-3.0-only): https://obop.dev/.

## Limits

There is no SpaceCorps MCP server, no API-key service and no sandbox. Do not invent endpoints: the only HTTP API is the one in openapi.json. Contact: hello@spacecorpstechnology.com.
