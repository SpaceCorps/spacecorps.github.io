---
title: "HeyReach CLI: LinkedIn Outreach from the Terminal"
description: "A native Rust CLI for the HeyReach LinkedIn outreach API: campaigns, lead lists, senders, conversations, stats and webhooks, with JSON output for AI agents."
canonical: "https://spacecorps.tech/blog/heyreach-cli-linkedin-outreach-campaigns-leads-rust.html"
date: "2026-12-21"
updated: "2026-12-21"
---

# HeyReach CLI: LinkedIn Outreach from the Terminal

SpaceCorps · 21 December 2026 · CLI

![A card for Heyreach-Cli: a native Rust CLI and agent interface for the HeyReach LinkedIn outreach API covering campaigns, lead lists, senders, conversations, stats and webhooks, MIT licensed](https://spacecorps.tech/blog/media/2026-12-21-heyreach-cli.webp)

*A card for Heyreach-Cli: a native Rust CLI and agent interface for the HeyReach LinkedIn outreach API covering campaigns, lead lists, senders, conversations, stats and webhooks, MIT licensed*

The HeyReach CLI manages LinkedIn outreach campaigns, lead lists, sender accounts, conversations, stats and webhooks from a terminal or an AI agent. It is a native Rust binary named `heyreach` and a client for the public API of [HeyReach](https://heyreach.io), the LinkedIn outreach platform, according to the [README](https://github.com/SpaceCorps/Heyreach-Cli/blob/main/README.md). The first stable release is [v1.0.0](https://github.com/SpaceCorps/Heyreach-Cli/releases/tag/v1.0.0) from 24 September 2026, and the code is at [SpaceCorps/Heyreach-Cli](https://github.com/SpaceCorps/Heyreach-Cli) under the MIT licence.

![The project card for the HeyReach CLI from the repository's docs folder](https://spacecorps.tech/blog/media/heyreach-cli-linkedin-outreach-campaigns-leads-rust-2.webp)

The picture is the `og-image.png` from the repository's `docs` folder, the card of the [project site](https://spacecorps.github.io/Heyreach-Cli/). It is the project's own image, not a screenshot of a campaign.

## What can the HeyReach CLI do?

The README lists the API surface it covers: campaigns, lead lists, leads, sender accounts, conversations, stats, webhooks and tags. In commands:

-   `heyreach campaigns` lists, gets, pauses and resumes campaigns, adds leads in bulk and stops a single lead.
-   `heyreach lists` and `heyreach leads` create lead lists (user or company), add or remove leads by LinkedIn URL, look a lead up and update its status.
-   `heyreach senders` shows connected LinkedIn sender accounts and their network connections.
-   `heyreach conversations` queries conversations and sends a message to a lead.
-   `heyreach stats get` returns outreach analytics for a date range, campaign or sender.
-   `heyreach webhooks` and `heyreach tags` manage webhook subscribers and workspace tags.

The [agent guide](https://spacecorps.github.io/Heyreach-Cli/llms.txt) also says what it is not: it is not a graphical sequence builder, which stays in the HeyReach web app, and it does not talk to other outreach or email tools.

HeyReach's own product demo shows the platform the CLI controls:

[10x Your LinkedIn Outbound With HeyReach, demo video, by HeyReach](https://www.youtube-nocookie.com/embed/3o3gecljGlE)

*10x Your LinkedIn Outbound With HeyReach, by HeyReach. A third-party video about the platform, not part of this project.*

## How do I install it?

With a Rust toolchain, the README gives one command:

```bash
cargo install --git https://github.com/SpaceCorps/Heyreach-Cli --locked
```

Pre-built archives are on the [releases page](https://github.com/SpaceCorps/Heyreach-Cli/releases/latest) for Apple Silicon and Intel macOS, x86\_64 and ARM64 Linux (static musl) and x64 Windows. The README says the binary has no runtime dependencies and cold-starts in 1 to 3 ms. That figure is the README's own; this post did not measure it.

## How does authentication work?

You need a HeyReach account and an API key. The [authentication guide](https://spacecorps.github.io/Heyreach-Cli/auth.md) says the CLI sends it in the `X-API-KEY` header, and the README shows the main ways to supply it:

```bash
# Interactive login: opens the HeyReach API settings, prompts for the key, saves it to the OS keystore
heyreach login

# Headless login for CI, key read from stdin
echo "$HEYREACH_API_KEY" | heyreach login ci --api-key-stdin

# Or use the environment, then check the key
export HEYREACH_API_KEY="your-api-key"
heyreach auth check
```

The login validates the key with `GET /auth/CheckApiKey` and stores it in the macOS Keychain, Windows DPAPI or the Linux Secret Service under the account name `default`. `-a, --account <name>` picks a stored account, which the README presents as protection for agencies running several clients, and `heyreach accounts list --check` verifies every stored key. Plaintext storage is a fallback only when you set `HEYREACH_ALLOW_PLAINTEXT_STORE=1`.

## How do I run campaigns and import leads?

These are the README's own examples:

```bash
heyreach campaigns list --status active
heyreach campaigns pause 12345
heyreach campaigns resume 12345
cat leads.json | heyreach campaigns add-leads 12345
heyreach lists create --name "Q1 Prospects" --type user
heyreach lists add-lead 12345 --linkedin-url "https://linkedin.com/in/target"
heyreach leads get --linkedin-url "https://linkedin.com/in/target"
```

Output is YAML by default and `--json` gives JSON for [jq](https://jqlang.github.io/jq/) or an agent loop. List commands take `--limit` and `--offset`. The README gives the HeyReach rate limit as 300 requests per minute, and the CLI reports it as a `rate_limited` error. Note that `conversations send` and `add-leads` act on real prospects, so test with a small list first.

![A diagram of how a heyreach command reaches your campaigns through the CLI and the HeyReach API, drawn for this article](https://spacecorps.tech/blog/media/heyreach-cli-linkedin-outreach-campaigns-leads-rust-3.webp)

This is a diagram of the README's description, not a screenshot. Every command group follows the same path.

## How does it work with AI agents?

The README describes native discovery for agents: `heyreach agent-readme [--json]` prints an embedded manual, and the site publishes [llms.txt](https://spacecorps.github.io/Heyreach-Cli/llms.txt), [llms-full.txt](https://spacecorps.github.io/Heyreach-Cli/llms-full.txt), an [A2A agent card](https://spacecorps.github.io/Heyreach-Cli/.well-known/agent-card.json) and an AgentSkills manifest. Errors go to `stderr` as an envelope with `error`, `code`, `detail` and `remediation`, and the exit code is stable:

| Exit code | Code | Meaning |
| :-- | :-- | :-- |
| 0 | ok | Success |
| 1 | error | General error |
| 2 | network | Connection failure or upstream 5xx |
| 3 | auth\_required | Invalid or missing key |
| 4 | not\_found | ID not found |
| 5 | rate\_limited | HeyReach limit reached |
| 6 | invalid\_input | Malformed JSON or argument |
| 7 | no\_account | No account chosen when several exist |

Contributor notes are in [AGENTS.md](https://github.com/SpaceCorps/Heyreach-Cli/blob/main/AGENTS.md). The same conventions run through the [Gmail CLI](https://spacecorps.tech/blog/gmail-cli-rust-search-drafts-ai-agents.html) and the [Open Apply job-search CLI](https://spacecorps.tech/blog/ai-agent-job-search-cli-open-apply.html), so an agent that knows one knows the others.

## What does it cost, and where are the limits?

The CLI is free under the MIT licence. The [pricing page](https://spacecorps.github.io/Heyreach-Cli/pricing.md) says the platform is a separate subscription managed by HeyReach: a free trial exists, plans are monthly or annual, and API access is included with supported tiers. It gives no prices, so see [heyreach.io](https://heyreach.io) and the [API documentation](https://docs.heyreach.io). LinkedIn has its own rules for automation, so read the [LinkedIn User Agreement](https://www.linkedin.com/legal/user-agreement) too. The project is a Rust port of an earlier C# prototype, [Heyreach.Console](https://github.com/nielsbosma/Heyreach.Console) by Niels Bosma.

## Questions people ask

### Do I need a HeyReach account?

Yes. The CLI is only a client for the HeyReach API, and a key comes from your HeyReach account.

### Can it build outreach sequences?

No. The agent guide points sequence design to the HeyReach web app. The CLI manages campaigns, leads, messages, stats and webhooks.

### Can it send messages?

Yes. `heyreach conversations send` takes `--lead`, `--message` and `--sender-id`. Treat it as a live action.

## Try it

Read the [repository](https://github.com/SpaceCorps/Heyreach-Cli), start from the [project site](https://spacecorps.github.io/Heyreach-Cli/), and run `heyreach agent-readme` after installing. More from SpaceCorps: the [game blog](https://play.spacecorps.tech/blog/), the [engine blog](https://space3d.dev/blog/) and the other [command-line tools](https://spacecorps.tech/#open-source).

## More from the blog

-   [Samsung Art Mode CLI: Control The Frame TV in Rust](https://spacecorps.tech/blog/samsung-artmode-cli-rust-control-frame-tv-art-mode.html)
-   [Notify CLI: Slack, Gmail and Desktop Alerts in Rust](https://spacecorps.tech/blog/notify-cli-rust-slack-webhook-gmail-desktop-alerts.html)
-   [Youtube CLI: Search and Scrape YouTube in Rust](https://spacecorps.tech/blog/youtube-cli-search-scrape-youtube-subtitles-rust.html)
-   [Storage CLI: Share a Folder as an Azure SAS Link](https://spacecorps.tech/blog/storage-cli-azure-blob-sas-link-share-folder-rust.html)

- [Tic CLI: Swedish Company Lookup from the Terminal](https://spacecorps.tech/blog/tic-cli-swedish-company-lookup-beneficial-owners-rust-ai-agents.html)
- [Twitter CLI: Search and Scrape X Tweets in Rust](https://spacecorps.tech/blog/twitter-cli-search-scrape-tweets-profiles-threads-rust.html)
