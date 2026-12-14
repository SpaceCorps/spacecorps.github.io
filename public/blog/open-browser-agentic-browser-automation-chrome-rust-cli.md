---
title: "open-browser: Give AI Agents a Real Logged-in Chrome"
description: "open-browser gives an agent a persistent Chrome profile and one shell command per browser action, with fleets, automations and a web UI. Rust, early."
canonical: "https://spacecorps.tech/blog/open-browser-agentic-browser-automation-chrome-rust-cli.html"
date: "2026-12-12"
updated: "2026-12-12"
---

# open-browser: Give AI Agents a Real Logged-in Chrome

SpaceCorps · 12 December 2026 · CLI

![A card for open-browser: agentic browser automation in Rust with 24 commands, persistent Chrome profiles, fleets of agents and a web UI generated from one action registry](https://spacecorps.tech/blog/media/2026-12-12-open-browser.webp)

*A card for open-browser: agentic browser automation in Rust with 24 commands, persistent Chrome profiles, fleets of agents and a web UI generated from one action registry*

open-browser gives an AI agent a real Chrome session and one shell command per thing a browser can do. It is a Rust project whose command is `ob`, and its premise, from the [repository README](https://github.com/SpaceCorps/open-browser/blob/main/README.md), is that anything an agent can do in a browser should have a CLI command, because the shell is the only interface the agent has. This post covers how sessions, agents, fleets and automations work, and what the README says about safety. There are no releases yet, so you install from source.

## What is open-browser?

It is a CLI (`ob`), an HTTP service, a React web UI and a [Tauri](https://tauri.app) desktop shell, all built around one idea: browser capabilities are commands. The README's quick start logs you in once by hand and then lets an agent work:

```bash
cargo install --git https://github.com/SpaceCorps/open-browser open-browser-cli
ob doctor

ob session start --headed        # log into whatever you need, once, by hand
ob agent run "find the newest invoice in my email and save it as a PDF"
```

It needs Chrome or Chromium (`ob doctor` looks for it), Rust 1.85 or newer, and [open-agents](https://github.com/SpaceCorps/open-agents) for `ob agent`. Node and pnpm are needed only to build the UI.

## What are the 24 actions?

`ob actions list` prints the complete set. The README groups them: navigate (`goto`, `back`, `forward`, `reload`), interact (`click`, `type`, `press`, `select`, `check`, `hover`, `scroll`, `wait-for`, `upload`), read (`text`, `html`, `attribute`, `links`, `eval`, `url`, `title`), capture (`screenshot`, `pdf`, `download`) and session (`cookies`). `ob actions show click` prints one action's parameters and an example, and `--json` on any command gives the machine-readable form that agents parse. Under the hood the engine speaks the [Chrome DevTools Protocol](https://chromedevtools.github.io/devtools-protocol/), which the README calls the CDP engine.

## How do sessions and logins work?

A session is a persistent Chrome profile. Cookies and logins survive between commands, between runs and across a reboot, so you log into your email once in a visible window and every later agent run is already logged in.

```bash
ob session start work --headed   # a visible window, to log in by hand
ob session list
ob --session work goto mail.example.com
ob session stop work
```

The profile lives in `~/.open-browser/profiles/<session>/`. The README is blunt that it holds real cookies and real logged-in sessions, that it is in `.gitignore`, and that it is the most sensitive thing the project touches. Treat that directory like a password store.

## How does the agent part work?

`ob agent run` hands the task to open-agents with a bundled `Browser` promptware. That promptware tells the agent to drive the `ob` CLI and to write down what it learned about each site, such as the selector for a compose button or the shape of search results, so the next run on the same site does not rediscover it. The repository never calls a model: it shells out to open-agents, where every provider and API key lives. Our post on [open-agents](https://spacecorps.tech/blog/open-agents-cli-promptware-memory-claude-codex-gemini.html) explains promptware and memory in detail.

A third-party video on the same idea, an agent with a real browser through a different tool (Chrome DevTools MCP), and not about open-browser:

[Give Your Coding Agent a Real Browser (Chrome DevTools MCP), by CLI Stack](https://www.youtube-nocookie.com/embed/Wm6-B5sgCl8)

*Give Your Coding Agent a Real Browser (Chrome DevTools MCP), by CLI Stack. A third-party video, not about open-browser.*

## What are fleets and automations?

`ob agent run -n 12 "..."` starts twelve agents in twelve sessions, each with its own browser profile, and `ob runs` follows them.

![A diagram of ob agent run handing a task to open-agents, which drives several sessions each with its own Chrome profile, drawn for this article](https://spacecorps.tech/blog/media/open-browser-agentic-browser-automation-chrome-rust-cli-3.webp)

The diagram is drawn for this article from the README and is not a screenshot. For repeatable work, an automation is a saved YAML sequence of the same actions with inputs: `ob automation new invoices`, then `ob automation run invoices -i month=2026-09`. A step goes through the same `Action::parse` as a CLI command, so an automation cannot reach a capability the shell lacks.

## What are the three surfaces?

An action is declared once in [`crates/open-browser-core/src/actions/`](https://github.com/SpaceCorps/open-browser/tree/main/crates/open-browser-core/src/actions), and that declaration produces the CLI subcommand with its flags and help, the HTTP route (`POST /api/actions/click`, parsed by the identical function), the agent's tool listing (`ob actions list --json`) and the web UI's Actions tab (built from `GET /api/actions`).

![A diagram of one action registry feeding the CLI subcommand, the HTTP route, the agent tool listing and the Actions tab, drawn for this article](https://spacecorps.tech/blog/media/open-browser-agentic-browser-automation-chrome-rust-cli-2.webp)

This is drawn for this article from the README and is not a screenshot. Nothing enumerates actions by hand, so adding one to the registry makes it appear in all four places. Start the service with `ob serve` (it listens on `127.0.0.1:8787`) or `ob serve --ui apps/web/dist` to include the UI. The [web UI README](https://github.com/SpaceCorps/open-browser/blob/main/apps/web/README.md) adds that every panel also shows the `ob` command that would do the same thing, and that its tests build their fixtures from the real binary so the preview cannot drift. The desktop app runs the same UI and service in one window, with the service on a random loopback port only that window knows (`pnpm install`, then `pnpm tauri dev`).

## What does the README say about safety?

Agents are told to stop at a login wall rather than try credentials they were not given, and not to work around a CAPTCHA. Memory holds selectors and the shape of a flow, never credentials and never page content. Profiles are never committed. These are instructions to the agent, not guarantees, so keep the profile directory private and give a session only the accounts a task needs.

## Questions people ask

### Does open-browser need an API key?

Not for itself: the README says the repository never calls a model. Any provider keys are handled by open-agents and the agent CLI it drives.

### Can I use it without an agent?

Yes. Every action is an ordinary command (`ob goto`, `ob click`, `ob text`, `ob screenshot`), and automations are YAML sequences of the same actions, so you can script a browser with no model involved.

### What is the licence and how mature is it?

The README says FSL-1.1-ALv2, the [Functional Source License](https://fsl.software) (source-available, see the [LICENSE](https://github.com/SpaceCorps/open-browser/blob/main/LICENSE)). The repository has no releases, so treat it as early software.

## Try it

Run the install lines above, then `ob doctor`, `ob session start --headed` and `ob actions list`. Read the [README](https://github.com/SpaceCorps/open-browser/blob/main/README.md) and the [repository](https://github.com/SpaceCorps/open-browser). For another SpaceCorps tool an agent can drive from the shell, see [Gmail-Cli](https://spacecorps.tech/blog/gmail-cli-rust-search-drafts-ai-agents.html). More is on the [game blog](https://play.spacecorps.tech/blog/) and the [engine blog](https://space3d.dev/blog/).

## More from the blog

-   [namecheap-cli: Namecheap Domains and DNS in Rust](https://spacecorps.tech/blog/namecheap-cli-domain-availability-dns-records-api-sandbox-rust.html)
-   [gh-issue-import: Bulk-Import GitHub Issues Safely](https://spacecorps.tech/blog/github-issue-importer-bulk-import-issues-yaml-json-rust-cli.html)
-   [TikTok CLI: Scrape TikTok Profiles and Hashtags in Rust](https://spacecorps.tech/blog/tiktok-cli-scrape-tiktok-profiles-hashtags-rust.html)
-   [Stack Overflow CLI: Search and Scrape in Rust](https://spacecorps.tech/blog/stackoverflow-cli-search-scrape-questions-answers-rust.html)

- [open-agents: One CLI for Claude, Codex and Gemini](https://spacecorps.tech/blog/open-agents-cli-promptware-memory-claude-codex-gemini.html)
- [brainwares: Agent Memory That Flags Stale Code](https://spacecorps.tech/blog/brainwares-markdown-memory-vault-outdated-code-rust-cli.html)
