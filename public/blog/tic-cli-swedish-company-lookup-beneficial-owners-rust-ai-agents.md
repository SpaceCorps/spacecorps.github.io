---
title: "Tic CLI: Swedish Company Lookup from the Terminal"
description: "Tic CLI is a Rust command-line tool for Swedish company, beneficial owner, debtor, vehicle and bankruptcy lookups via the TIC API, with JSON output for AI agents."
canonical: "https://spacecorps.tech/blog/tic-cli-swedish-company-lookup-beneficial-owners-rust-ai-agents.html"
date: "2026-12-20"
updated: "2026-12-20"
---

# Tic CLI: Swedish Company Lookup from the Terminal

SpaceCorps · 20 December 2026 · CLI

![A card for Tic-Cli: A native Rust CLI and agent interface for the TIC API: Swedish company, person, vehicle and bankruptcy lookup, with --json output and stable exit codes. MIT.](https://spacecorps.tech/blog/media/2026-12-20-tic-cli.webp)

*A card for Tic-Cli: A native Rust CLI and agent interface for the TIC API: Swedish company, person, vehicle and bankruptcy lookup, with --json output and stable exit codes. MIT.*

A Swedish company lookup CLI saves you from clicking through a web portal when you want an organisation number, an owner or a debtor record. Tic CLI, written in Rust by SpaceCorps, is a command-line tool and agent interface for the [TIC](https://tic.io) search and business intelligence API. This post covers what the [README](https://github.com/SpaceCorps/Tic-Cli/blob/main/README.md) says it does, how to authenticate and what you need to bring: a TIC API key, because the data belongs to TIC, not to us.

## What does Tic CLI do?

The README describes company, person, vehicle and bankruptcy lookup through one binary named `tic`. For companies it lists search, get, beneficial owners, an ownership graph, a tree hierarchy, board parties, a Kronofogden debtor summary, registered vehicles and property holdings. Output is YAML by default and JSON with `--json`. The code is MIT-licensed and the README credits an original .NET prototype by Niels Bosma. The latest release is v1.0.0, tagged on the [releases page](https://github.com/SpaceCorps/Tic-Cli/releases/latest), and the [docs site](https://spacecorps.github.io/Tic-Cli/) mirrors the README.

![The Tic CLI social card from its docs site: the tic name, a terminal showing tic --help with the command list and tic 1.0.0](https://spacecorps.tech/blog/media/tic-cli-swedish-company-lookup-beneficial-owners-rust-ai-agents-2.webp)

This is the project's own card image from its docs site (`og-image.png`), a rendering of the help output rather than a live session.

## How do you install it?

The README gives a Cargo route and pre-built archives:

```bash
cargo install --git https://github.com/SpaceCorps/Tic-Cli --locked
```

Standalone binaries for v1.0.0 are listed for macOS on Apple Silicon and Intel, Linux x86\_64 (musl static) and Windows x64 (MSVC). The README says the binary has no runtime dependencies and claims cold starts of about 1 to 3 ms; we have not measured that, so treat it as the project's figure. Source code is in the `src/commands` folder, for example [company.rs](https://github.com/SpaceCorps/Tic-Cli/blob/main/src/commands/company.rs).

## How does authentication work?

You need a TIC account and API key from [tic.io](https://tic.io). The [authentication guide](https://github.com/SpaceCorps/Tic-Cli/blob/main/docs/auth.md) lists four ways to supply it:

-   `tic login [name]` opens the TIC portal, prompts for your token, verifies it and stores it in the OS keystore (macOS Keychain, Windows DPAPI, Linux Secret Service).
-   `tic accounts add prod --api-key "$TIC_API_KEY"`, or `--api-key-stdin` for scripts and CI.
-   The `TIC_API_KEY` environment variable.
-   A per-command `--api-key` flag.

Several accounts can live side by side and you pick one with `-a, --account <name>`. `tic accounts test <name>` checks credentials. Pricing is separate: the [pricing page](https://github.com/SpaceCorps/Tic-Cli/blob/main/docs/pricing.md) says the CLI is free and the data plans, quotas and tiers are set by TIC.

## What can you look up?

The README's quickstart is the best map. Companies take a registration number, with or without hyphens:

```bash
tic company get 556792-6687
tic company search "Bosma Interactive"
tic company beneficial-owners 3325421
tic company debtor-summary 3325421
```

The numeric argument to the deeper commands is TIC's internal company ID, which `tic company get-by-id` also accepts. A beneficial owner (UBO) is a person who ultimately owns or controls a company, so the owner, graph and tree commands answer who is behind it. `tic company parties` returns board members, the CEO, auditors and signatories, and `tic company intelligence` returns anomalies and warnings. People, vehicles and bankruptcies have their own groups: `tic person search`, `tic vehicle search "ABC123"` and `tic bankruptcy search`, which supports `--filter-by` and `--sort-by`. Person lookups take a personal identity number, which is sensitive data; handle results with care and follow the rules that apply to you.

![Diagram of the tic command groups: company, person and others such as vehicle, bankruptcy, search, login, accounts and agent-readme](https://spacecorps.tech/blog/media/tic-cli-swedish-company-lookup-beneficial-owners-rust-ai-agents-3.webp)

This is a diagram made for this post from the README's command table, not a screenshot.

## How is it built for AI agents?

Three things stand out in the README. `--json` prints structured JSON for `jq` and tool-calling loops. Errors use stable exit codes: 0 ok, 2 network (retry once), 3 auth\_required, 4 not\_found, 5 rate\_limited (back off), 6 invalid\_input and 7 no\_account. And `tic agent-readme` prints a self-describing manual. The docs site also publishes [llms.txt](https://spacecorps.github.io/Tic-Cli/llms.txt) and a [full agent manual](https://spacecorps.github.io/Tic-Cli/llms-full.txt). The same pattern runs through our other tools, such as the [Gmail CLI](https://spacecorps.tech/blog/gmail-cli-rust-search-drafts-ai-agents.html), the [web research CLIs](https://spacecorps.tech/blog/web-research-cli-exa-search-firecrawl-scrape-ai-agents.html) and [notify-cli](https://spacecorps.tech/blog/notify-cli-rust-slack-webhook-gmail-desktop-alerts.html). Bookkeeping fans can also look at [open-accounting-sweden](https://spacecorps.tech/blog/open-source-bookkeeping-sweden-self-hosted-rust.html).

## Why check beneficial owners at all?

Ownership chains can hide who is in control, which is why due diligence looks through shells to the person behind them. The README lists "automating corporate due diligence" among its uses; it makes no compliance claims, so do not read the tool as a legal check. The video below is a third-party explainer on shell companies and ultimate beneficial owners, not about Tic CLI.

[Shell Companies and The Ultimate Beneficial Owner](https://www.youtube-nocookie.com/embed/CfuiUG61jxI)

*Shell Companies and The Ultimate Beneficial Owner, by The KYB. A third-party video, not a SpaceCorps video.*

## Questions people ask

### Is Tic CLI free?

The CLI is, under the MIT licence. The data is not necessarily: you need a TIC API key, and the pricing page says data subscriptions and quotas are managed by TIC.

### Does it work outside Sweden?

The README describes Swedish companies, vehicles and bankruptcy records, and nothing else. We make no claim about other countries.

### Where is the API key stored?

If you use `tic login`, in your operating system keystore. You can instead use an environment variable, a stored account or a flag, per the authentication guide.

## Try it

Install with Cargo, run `tic login`, then `tic company get 556792-6687`. Start from the [repository](https://github.com/SpaceCorps/Tic-Cli) and the [docs site](https://spacecorps.github.io/Tic-Cli/). For the game and the engine, see the [SpaceCorps 2027 blog](https://play.spacecorps.tech/blog/) and the [Space3d blog](https://space3d.dev/blog/).

## More from the blog

-   [Twitter CLI: Search and Scrape X Tweets in Rust](https://spacecorps.tech/blog/twitter-cli-search-scrape-tweets-profiles-threads-rust.html)
-   [Samsung Art Mode CLI: Control The Frame TV in Rust](https://spacecorps.tech/blog/samsung-artmode-cli-rust-control-frame-tv-art-mode.html)
-   [Notify CLI: Slack, Gmail and Desktop Alerts in Rust](https://spacecorps.tech/blog/notify-cli-rust-slack-webhook-gmail-desktop-alerts.html)
-   [Youtube CLI: Search and Scrape YouTube in Rust](https://spacecorps.tech/blog/youtube-cli-search-scrape-youtube-subtitles-rust.html)

- [Gilect: React WebGL Glass UI, Mirror Pattern](https://spacecorps.tech/blog/gilect-react-webgl-glass-ui-mirror-pattern-three-fiber.html)
- [HeyReach CLI: LinkedIn Outreach from the Terminal](https://spacecorps.tech/blog/heyreach-cli-linkedin-outreach-campaigns-leads-rust.html)
