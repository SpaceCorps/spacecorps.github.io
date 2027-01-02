---
title: "Engineering | SpaceCorps Blog"
description: "How we build and test software, from remote Linux workers to accessible React components and computational physics."
canonical: "https://spacecorps.tech/blog/topic/engineering/"
updated: "2027-01-02"
---

# Engineering

[Monthly archive](https://spacecorps.tech/blog/monthly/) [RSS](https://spacecorps.tech/blog/feed.xml)

How we build and test software, from remote Linux workers to accessible React components and computational physics.

## Articles and guides

[All articles](https://spacecorps.tech/blog/#articles) [Games & engines](https://spacecorps.tech/blog/topic/games/) [Business software](https://spacecorps.tech/blog/topic/business/) [CLI tools](https://spacecorps.tech/blog/topic/cli/) [Open source](https://spacecorps.tech/blog/topic/open-source/) [Engineering](https://spacecorps.tech/blog/topic/engineering/)

Product 1 Jan 2027

### [Space Browser: a web browser written in Rust](https://spacecorps.tech/blog/space-browser-rust-web-browser-developer-preview.html)

Space Browser is an experimental Rust web browser for Windows with its own HTML, CSS and layout engine. What works in 0.1.1, what does not, and how to try it.

How-to 31 Dec 2026

### [Build server for coding agents: a spare PC setup](https://spacecorps.tech/blog/build-server-for-coding-agents-setup.html)

Turn a spare x86\_64 PC into a build server for coding agents and GitHub Actions with Ubuntu, SSH, Docker and Open Runner, plus what is still untested.

How-to 30 Dec 2026

### [Self-hosted PDF signing with a one-time link](https://spacecorps.tech/blog/self-hosted-pdf-signing-link-obop.html)

Get a PDF signed through a one-time link on your own obop instance: the steps, the evidence kept, the limits of a simple e-signature and what is untested.

How-to 29 Dec 2026

### [Windows 11 build machine setup with PowerShell](https://spacecorps.tech/blog/windows-11-build-machine-setup-powershell.html)

Set up a Windows 11 Pro PC as an always-on build machine: remove bundled apps, stop sleep and automatic updates with PowerShell, then verify.

Developer tools 29 Dec 2026

### [Open Runner runs your local changes on a Linux build server](https://spacecorps.tech/blog/open-runner-self-hosted-build-server.html)

Run uncommitted changes on your own Linux server with the Open Runner CLI. Send a folder over SSH, run a Docker job and bring the result back.

How-to 29 Dec 2026

### [How to share one build queue across Linux workers](https://spacecorps.tech/blog/open-runner-linux-worker-pool.html)

Add an ARM64 worker to an x64 build server with Open Runner. Route Docker jobs by architecture, set a memory budget and recover from a lost SSH connection.

How-to 27 Dec 2026

### [CLI tools for AI agents: exit codes and JSON errors](https://spacecorps.tech/blog/cli-tools-for-ai-agents-exit-codes-json-errors.html)

How SpaceCorps CLI tools are built for AI agents: shared exit codes 0 to 7, error envelopes, JSON output, explicit accounts and a built-in manual.

Rust 26 Dec 2026

### [Rust Task Manager for Windows, macOS and Linux](https://spacecorps.tech/blog/rust-task-manager-windows-macos-linux.html)

RustTaskManager is a native, open-source task manager with a desktop app, the rtm command line and an hour of history. Download it for Windows, Linux or macOS.

Web 26 Dec 2026

### [Serve Markdown to AI Agents with Caddy](https://spacecorps.tech/blog/serve-markdown-to-ai-agents-caddy.html)

How play.spacecorps.tech serves Markdown to AI agents from a static Caddy site: Accept header, ?mode=agent, .md addresses, a Markdown 404 and tests in CI.

Design system 19 Dec 2026

### [Accessible React Forms: Field, Password, Time Input](https://spacecorps.tech/blog/react-accessible-forms-field-password-time-input-spacecorps.html)

How @spacecorps/components wires accessible React forms: Field passes aria attributes to inputs, plus a password toggle, 24-hour TimeInput and one spacing rule.

Design system 19 Dec 2026

### [React Chart Components: SpaceCorps Design System](https://spacecorps.tech/blog/react-charts-area-bar-sankey-gauge-spacecorps-components.html)

Ten React chart components in @spacecorps/components/charts: area, bar, chord, funnel, gauge, line, pie, radar, Sankey and scatter, tested as visual snapshots.

How-to 15 Dec 2026

### [Web Research from the Shell with exa and firecrawl](https://spacecorps.tech/blog/web-research-cli-exa-search-firecrawl-scrape-ai-agents.html)

A terminal research workflow for people and AI agents: search and answer with the exa CLI, then scrape, map and crawl pages with the firecrawl CLI, both in Rust.

How-to 14 Dec 2026

### [Deploy from the Terminal: Spaceship, Cloudflare, Sliplane](https://spacecorps.tech/blog/deploy-workflow-cloudflare-sliplane-spaceship.html)

Ship a service from the terminal: register a domain with the Spaceship CLI, set up DNS with Cloudflare-Cli, deploy with the Sliplane CLI. Agent-friendly.

Design system 5 Dec 2026

### [SpaceCorps Design System: React Components and Storybook](https://spacecorps.tech/blog/spacecorps-design-system-react-component-library.html)

The SpaceCorps design system is @spacecorps/components: React primitives, renderers, charts and widgets with a hosted Storybook. What is in it and how to use it.

Case study 16 Oct 2026

### [47,000× faster electron emission: spaceemit vs GETELEC](https://spacecorps.tech/blog/getelec-spaceemit.html)

Custom Rust physics software for a client: 17 µs per point instead of 650 ms, with matching results.

## Blogs and docs of our products

Business platform

### obop

Manage leads, quotes and invoices together. AI agents can prepare drafts for your approval.

-   [obop: AI-first business platform](https://obop.dev/)
-   [obop blog](https://obop.dev/blog/)
-   [obop documentation](https://obop.dev/docs/)

Game

### SpaceCorps 2027

A free-to-play space MMO: download it, read how features work and look up ships and aliens.

-   [SpaceCorps 2027: free space MMO](https://play.spacecorps.tech/)
-   [SpaceCorps 2027 game blog](https://play.spacecorps.tech/blog/)
-   [SpaceCorps 2027 wiki](https://play.spacecorps.tech/wiki.html)

Engine

### Space3d

Our open-source Rust game engine, with runnable examples and headless rendering.

-   [Space3d: Rust game engine](https://space3d.dev/)
-   [Space3d engine blog](https://space3d.dev/blog/)
