---
title: "TikTok CLI: Scrape TikTok Profiles and Hashtags in Rust"
description: "A native Rust CLI that scrapes TikTok profiles, hashtags, search results and single videos through Apify, with YAML or JSON output and exit codes built for AI agents."
canonical: "https://spacecorps.tech/blog/tiktok-cli-scrape-tiktok-profiles-hashtags-rust.html"
date: "2026-12-09"
updated: "2026-12-09"
---

# TikTok CLI: Scrape TikTok Profiles and Hashtags in Rust

SpaceCorps · 9 December 2026 · CLI

![A card for TikTok-Cli: a native Rust CLI and agent interface for scraping TikTok profiles, videos, hashtags and search results via Apify, MIT licensed](https://spacecorps.tech/blog/media/2026-12-09-tiktok-cli.webp)

*A card for TikTok-Cli: a native Rust CLI and agent interface for scraping TikTok profiles, videos, hashtags and search results via Apify, MIT licensed*

The TikTok CLI scrapes TikTok creator profiles, hashtags, search results and single videos from a terminal or an AI agent. It is a native Rust binary named `tiktok`, and it does the scraping through [Apify](https://apify.com) rather than through a TikTok API, according to the [README](https://github.com/SpaceCorps/TikTok-Cli/blob/main/README.md). The first stable release is [v1.0.0](https://github.com/SpaceCorps/TikTok-Cli/releases/tag/v1.0.0) from 24 September 2026, and the code is at [SpaceCorps/TikTok-Cli](https://github.com/SpaceCorps/TikTok-Cli) under the MIT licence.

![The project card for the TikTok CLI from the repository's docs folder](https://spacecorps.tech/blog/media/tiktok-cli-scrape-tiktok-profiles-hashtags-rust-2.webp)

The picture is the `og-image.png` from the repository's `docs` folder, the card of the [project site](https://spacecorps.github.io/TikTok-Cli/). It is the project's own image, not a screenshot of a scrape.

## What can the TikTok CLI do?

There are four scraping commands, each aimed at one question:

-   `tiktok profile` scrapes the videos of one or more creators, with sorting, date filters and an optional number of comments per video.
-   `tiktok hashtag` scrapes videos for one or more hashtags.
-   `tiktok search` searches TikTok for videos, or for user accounts when you add `--users`.
-   `tiktok video` scrapes specific video URLs, with comments and optionally related videos.

The [agent guide](https://spacecorps.github.io/TikTok-Cli/llms.txt) lists what to pull out of them: video metadata, engagement stats, captions, links, music information and creator data. It is just as plain about what the tool is not for: it is not a visual browser automation recorder, and it does not publish or upload videos. It reads public TikTok data and nothing more.

A short introduction to scraping TikTok with Apify, from Apify itself, shows the service the CLI talks to:

[TikTok Scraper Tutorial: how to scrape videos, profiles and search, by Apify](https://www.youtube-nocookie.com/embed/3-EclpYwDPg)

*TikTok Scraper Tutorial by Apify. A third-party video about the Apify side, not part of this project.*

## How do I install it?

With a Rust toolchain, the README gives one command:

```bash
cargo install --git https://github.com/SpaceCorps/TikTok-Cli --locked
```

Pre-built archives are on the [releases page](https://github.com/SpaceCorps/TikTok-Cli/releases/latest): Apple Silicon and Intel macOS, x86\_64 and ARM64 Linux (static musl) and x64 Windows. The README says the binary needs no runtime, and that it starts in roughly 1 to 3 ms. That figure is the README's own; this post did not measure it.

## How does authentication work?

You need an Apify account and an API token from the [Apify Console integrations page](https://console.apify.com/account/integrations). The README shows three ways to supply it:

```bash
# Interactive login: opens the Apify console, prompts for the token, saves it to the OS keystore
tiktok login

# Or set it in the environment
export APIFY_TOKEN="your-apify-token"

# Or add a named account from stdin
printf %s "$TOKEN" | tiktok accounts add production --api-key-stdin
```

The [authentication guide](https://spacecorps.github.io/TikTok-Cli/auth.md) explains that `tiktok login` validates the token against the Apify `users/me` endpoint and stores it in the macOS Keychain, the Linux Secret Service or Windows DPAPI, under the account name `default` unless you give another. `TIKTOK_API_KEY` works as an alias for `APIFY_TOKEN`, `--api-key` passes a token per call, and `-a <name>` picks a stored account. `tiktok accounts list --check` verifies every stored token, `tiktok accounts test <name>` inspects one, and `tiktok accounts remove <name> --yes` deletes it.

## How do I scrape profiles, hashtags and videos?

These are the README's own examples:

```bash
tiktok profile nike --limit 10
tiktok profile https://www.tiktok.com/@nike --sort popular --json
tiktok hashtag "fitness,workout" --limit 20 --comments 10 --json
tiktok search "machine learning" --limit 10
tiktok search "tech" --users --profiles 5 --json
tiktok video "https://www.tiktok.com/@user/video/1234567890" --comments 20
```

The agent guide adds more filters for profiles: `--since` and `--until` for a date range, and `--sections videos,reposts` with `--comments 5` to include reposts and top comments. Output is YAML by default, which is easy to read in a terminal and compact for a language model, and `--json` gives deterministic JSON you can pipe into [jq](https://jqlang.github.io/jq/). Keep `--limit` small while you experiment, because the scraping is billed by Apify's usage.

![A diagram of how a tiktok command reaches TikTok data through the CLI and the Apify API, drawn for this article](https://spacecorps.tech/blog/media/tiktok-cli-scrape-tiktok-profiles-hashtags-rust-3.webp)

This is a diagram of the README's description, not a screenshot. The same path applies to all four scraping commands.

## How does it work with AI agents?

The README calls it an agent interface. Errors go to `stderr` as a JSON envelope with an `error` message, a stable `code`, a `detail` and a `remediation` command, and the exit code tells a script what to do next:

| Exit code | Code | Meaning |
| :-- | :-- | :-- |
| 0 | ok | Success |
| 2 | network | Network failure or timeout |
| 3 | auth\_required | Invalid or missing token |
| 4 | not\_found | Resource not found |
| 5 | rate\_limited | Rate limit or compute budget exceeded |
| 6 | invalid\_input | Bad parameter |
| 7 | no\_account | No account or token configured |

`tiktok agent-readme` prints an embedded operating manual for an agent, and `tiktok agent-readme --json` prints it as data. The project site publishes [llms.txt](https://spacecorps.github.io/TikTok-Cli/llms.txt) and [llms-full.txt](https://spacecorps.github.io/TikTok-Cli/llms-full.txt), and the contributor notes are in [AGENTS.md](https://github.com/SpaceCorps/TikTok-Cli/blob/main/AGENTS.md). The same conventions run through the [Gmail CLI](https://spacecorps.tech/blog/gmail-cli-rust-search-drafts-ai-agents.html), the [Bugsink CLI](https://spacecorps.tech/blog/bugsink-cli-self-hosted-error-tracking-rust.html) and the [Cloudflare CLI](https://spacecorps.tech/blog/cloudflare-cli-dns-zones-cache-purge-rust.html), so an agent that has learned one can drive the others.

## What does it cost, and where are the limits?

The CLI is free under the MIT licence. The [pricing page](https://spacecorps.github.io/TikTok-Cli/pricing.md) says Apify gives $5 of free compute each month on signup and sells paid plans with more compute, proxies and concurrency; check [Apify's pricing](https://apify.com/pricing) for current terms. The README does not promise that results are complete or fresh, because they are whatever the scraper on Apify returns. Nothing in it writes to TikTok, so treat it as read-only research, and read [TikTok's terms of service](https://www.tiktok.com/legal/page/row/terms-of-service/en) before you decide what to do with scraped data. The project began as a .NET prototype, [TikTok.Console](https://github.com/nielsbosma/TikTok.Console) by Niels Bosma, and was rebuilt in Rust by SpaceCorps.

## Questions people ask

### Does it use the official TikTok API?

No. It calls the Apify API and runs a TikTok scraper on Apify, per the README and the authentication guide.

### Can it scrape comments?

Yes. `--comments` on `profile`, `hashtag` and `video` asks for that many comments per video.

### Is there a similar tool for other sites?

Yes. The [Reddit CLI](https://spacecorps.tech/blog/reddit-cli-search-scrape-reddit-from-terminal.html) and the [Stack Overflow CLI](https://spacecorps.tech/blog/stackoverflow-cli-search-scrape-questions-answers-rust.html) work the same way.

## Try it

Read the [repository](https://github.com/SpaceCorps/TikTok-Cli), start from the [project site](https://spacecorps.github.io/TikTok-Cli/), and run `tiktok agent-readme` after installing. More from SpaceCorps: the [game blog](https://play.spacecorps.tech/blog/), the [engine blog](https://space3d.dev/blog/) and the other [command-line tools](https://spacecorps.tech/#open-source).

## More from the blog

-   [namecheap-cli: Namecheap Domains and DNS in Rust](https://spacecorps.tech/blog/namecheap-cli-domain-availability-dns-records-api-sandbox-rust.html)
-   [gh-issue-import: Bulk-Import GitHub Issues Safely](https://spacecorps.tech/blog/github-issue-importer-bulk-import-issues-yaml-json-rust-cli.html)
-   [brainwares: Agent Memory That Flags Stale Code](https://spacecorps.tech/blog/brainwares-markdown-memory-vault-outdated-code-rust-cli.html)
-   [open-browser: Give AI Agents a Real Logged-in Chrome](https://spacecorps.tech/blog/open-browser-agentic-browser-automation-chrome-rust-cli.html)

- [Swindle: A Mac Trading Game with On-Device AI Vendors](https://spacecorps.tech/blog/swindle-on-device-ai-trading-game-mac.html)
- [On-Device NPC Dialogue with Apple Foundation Models](https://spacecorps.tech/blog/on-device-npc-dialogue-apple-foundation-models-swift.html)
