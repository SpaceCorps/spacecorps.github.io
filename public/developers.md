---
title: "Developers: spaceemit API, Rust CLIs and docs | SpaceCorps"
description: "For developers: the spaceemit electron emission REST API (no key needed), 24 open-source Rust CLIs, the Space3d engine docs and machine-readable files for agents."
canonical: "https://spacecorps.tech/developers.html"
updated: "2026-12-29"
---

# Developers: APIs, CLIs and docs.

Everything SpaceCorps publishes for developers and AI agents, on one page.

## spaceemit API

A REST API for thermal-field electron emission from metal and semiconductor surfaces: current density, Nottingham heat, energy spectra, barrier, transmission and I–V fitting. It is the engine behind the [spaceemit case study](https://spacecorps.tech/blog/getelec-spaceemit.html).

-   **Base URL:** `https://spaceemit-api.sliplane.app`
-   **Specification:** [openapi.json](https://spacecorps.tech/openapi.json) (OpenAPI 3.1.0, API version 0.1.0)
-   **Authentication:** none. The hosted instance is free and rate-limited; it needs no API key and there is no sign-up.
-   **Errors:** `application/problem+json` (RFC 9457). **Versioning:** in the path (`/v1`), with Deprecation and Sunset headers 90 days before a version is retired.
-   **Long runs:** `POST /v1/jobs` answers 202 with a job to poll; `POST /v1/batch` runs several operations in one call; `POST /v1/emission` accepts an `Idempotency-Key` header.

### Quickstart

```
curl -sS https://spaceemit-api.sliplane.app/v1/emission \
  -H 'Content-Type: application/json' \
  -d '{"field": 5, "workFunction": 4.5, "radius": 50, "temperature": 300}'
```

Fields: `field` in V/nm, `workFunction` in eV, `radius` in nm (omit for a planar surface), `temperature` in K. Any field can be an array to compute many points in one request. `GET /v1/info` lists the defaults, units and models.

### Endpoints

| Method | Path | What it does |
| --- | --- | --- |
| GET | `/health` | Liveness |
| GET | `/v1/info` | Version, defaults, units, endpoints, models and citations |
| POST | `/v1/emission` | Batch current density and Nottingham heat |
| POST | `/v1/spectra` | Total, normal and parallel energy distributions of one point |
| POST | `/v1/barrier` | Barrier potential profile and top |
| POST | `/v1/transmission` | Transmission probability vs normal energy for one point |
| POST | `/v1/iv-fit` | Fit measured I–V data |
| POST | `/v1/batch` | Execute batch / bulk operations |
| POST | `/v1/jobs` | Submit long-running asynchronous simulation job |
| GET | `/v1/jobs` | List recent simulation jobs |
| GET | `/v1/jobs/{job_id}` | Poll asynchronous simulation job status |

## Open Runner

Run local changes on a Linux build server over SSH. The [MIT-licensed Rust CLI](https://github.com/SpaceCorps/open-runner) queues Docker jobs, streams logs and retrieves build artifacts. Start with [one remote job](https://spacecorps.tech/blog/open-runner-self-hosted-build-server.html) or [share a queue across multiple Linux workers](https://spacecorps.tech/blog/open-runner-linux-worker-pool.html).

## Rust command-line tools

24 MIT-licensed CLIs for services such as Sliplane, Cloudflare, Gmail and LinkedIn. Each prints YAML by default and JSON with `--json`, so agents can call them directly. Browse them on the [home page](https://spacecorps.tech/#open-source) or at [github.com/SpaceCorps](https://github.com/SpaceCorps); each repository's README has install steps.

## Space3d engine

The Rust game engine behind SpaceCorps 2027, Apache-2.0. Docs at [space3d.dev](https://space3d.dev/) (agent docs: [llms.txt](https://space3d.dev/llms.txt)), source at [github.com/SpaceCorps/Space3d](https://github.com/SpaceCorps/Space3d).

## Game data

SpaceCorps 2027 publishes a machine-readable release feed at [play.spacecorps.tech/release.json](https://play.spacecorps.tech/release.json) and agent docs at [play.spacecorps.tech/llms.txt](https://play.spacecorps.tech/llms.txt).

## Machine-readable files on this site

-   [llms.txt](https://spacecorps.tech/llms.txt): what SpaceCorps is and when to use it, for AI agents. [blog/llms.txt](https://spacecorps.tech/blog/llms.txt) lists the posts.
-   Markdown: every page has a twin at the same address ending in `.md` (for example [/developers.md](https://spacecorps.tech/developers.md)), also served to requests with `Accept: text/markdown`.
-   [openapi.json](https://spacecorps.tech/openapi.json) and the API catalog at [/.well-known/api-catalog](https://spacecorps.tech/.well-known/api-catalog) (RFC 9727).
-   [Agent Skills index](https://spacecorps.tech/.well-known/agent-skills/index.json) and the [ARD catalog](https://spacecorps.tech/.well-known/ard.json).
-   [sitemap.xml](https://spacecorps.tech/sitemap.xml), [blog RSS feed](https://spacecorps.tech/blog/feed.xml), [pricing.md](https://spacecorps.tech/pricing.md).

Questions: [hello@spacecorpstechnology.com](mailto:hello@spacecorpstechnology.com).
