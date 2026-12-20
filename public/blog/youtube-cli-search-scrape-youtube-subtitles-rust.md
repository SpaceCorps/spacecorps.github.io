---
title: "Youtube CLI: Search and Scrape YouTube in Rust | SpaceCorps Blog"
description: "A native Rust CLI that searches YouTube and scrapes videos, Shorts, channels and playlists through Apify, with SRT, VTT and plain-text subtitle download."
canonical: "https://spacecorps.tech/blog/youtube-cli-search-scrape-youtube-subtitles-rust.html"
date: "2026-12-16"
updated: "2026-12-16"
---

# Youtube CLI: Search and Scrape YouTube in Rust

SpaceCorps · 16 December 2026 · CLI

![A card for Youtube-Cli: a Rust CLI that searches YouTube and scrapes videos, channels and playlists via Apify, with subtitle download, v1.0.0, MIT](https://spacecorps.tech/blog/media/2026-12-16-youtube-cli.webp)

*A card for Youtube-Cli: a Rust CLI that searches YouTube and scrapes videos, channels and playlists via Apify, with subtitle download, v1.0.0, MIT*

The Youtube CLI searches YouTube and scrapes videos, Shorts, streams, channels, playlists and hashtags from a terminal or from an AI agent, and it can download subtitles as SRT, VTT or plain text. It is a native Rust binary named `youtube`, and it gets its data through [Apify](https://apify.com) rather than through the official YouTube API, according to the [README](https://github.com/SpaceCorps/Youtube-Cli/blob/main/README.md). The first stable release is [v1.0.0](https://github.com/SpaceCorps/Youtube-Cli/releases/tag/v1.0.0), and the code is at [SpaceCorps/Youtube-Cli](https://github.com/SpaceCorps/Youtube-Cli) under the MIT licence.

![The project card for the Youtube CLI from the repository's docs folder](https://spacecorps.tech/blog/media/youtube-cli-search-scrape-youtube-subtitles-rust-2.webp)

The picture is the `og-image.png` from the repository's `docs` folder, the card of the [project site](https://spacecorps.github.io/Youtube-Cli/). A short primer on the platform behind the tool:

[How to scrape YouTube videos, channels, and comments, by Apify](https://www.youtube-nocookie.com/embed/RjHzznQy6hI)

*How to scrape YouTube videos, channels, and comments, by Apify. A third-party video, not part of this project.*

## What can the Youtube CLI do?

There are two jobs. `youtube search <QUERY>` searches YouTube for videos, Shorts and live streams. `youtube scrape <URL>` takes a YouTube URL (a video, a channel, a playlist or a hashtag) and returns its details. Around them sit `youtube login`, `youtube accounts` for managing stored tokens, and `youtube agent-readme`, an embedded manual for agents. The [authentication guide](https://spacecorps.github.io/Youtube-Cli/auth.md) says the CLI drives an Apify YouTube scraper actor over the Apify REST API v2, and the [pricing page](https://spacecorps.github.io/Youtube-Cli/pricing.md) names it as `streamers~youtube-scraper`. So the CLI is a fast client for an Apify actor, not a scraper of its own. The [actor's page](https://apify.com/streamers/youtube-scraper) describes the data side.

## How do I install it?

With a Rust toolchain, the README gives one command:

```bash
cargo install --git https://github.com/SpaceCorps/Youtube-Cli --locked
```

Pre-built archives for v1.0.0 are on the [releases page](https://github.com/SpaceCorps/Youtube-Cli/releases/latest) for Apple Silicon and Intel macOS, x86\_64 Linux (static musl) and x64 Windows. The README claims a cold start of roughly 1 to 3 ms with no runtime dependencies. That is its own figure; this post did not measure it.

## How do I log in?

You need an Apify account and a personal token from the [Apify Console integrations page](https://console.apify.com/account/integrations). The README shows several ways to supply it:

```bash
youtube login
youtube login work
echo "$APIFY_TOKEN" | youtube login ci --api-key-stdin
export APIFY_TOKEN=your-token-here
```

`youtube login` stores the token in the macOS Keychain, the Linux Secret Service or Windows DPAPI. The auth guide adds that the token is checked with a live request to `GET /v2/users/me` before it is saved, and that `YOUTUBE_API_KEY` works as an alias for `APIFY_TOKEN`. Named profiles are selected with `--account <name>`, and `youtube accounts list --check` verifies the stored tokens.

## How do I search YouTube from the terminal?

The README's examples show the range of filters:

```bash
youtube search "rust programming tutorial"
youtube search "cooking recipes" --max-results 5 --max-shorts 3 --max-streams 2
youtube search "tech news" --sort date --date today
youtube search "conference keynote" --4k --download-subs --subs-lang en
youtube search "ai agents" --json
```

The options table lists `--sort` (relevance, rating, date, views), `--date` (hour, today, week, month, year), `--length` (under4, between420, plus20), `--hd` and `--4k`. `--max-results` defaults to 10, while `--max-shorts` and `--max-streams` default to 0, so Shorts and streams only appear when you ask for them. Output is YAML by default, readable in a terminal, and `--json` gives JSON for [jq](https://jqlang.github.io/jq/) or an agent loop.

## How do I scrape channels and download subtitles?

`youtube scrape` handles the other URL types:

```bash
youtube scrape "https://www.youtube.com/@Fireship" --max-results 10
youtube scrape "https://www.youtube.com/@Fireship" --sort POPULAR --max-results 5
youtube scrape "https://www.youtube.com/watch?v=dQw4w9WgXcQ" --download-subs --subs-format srt
```

For channels, `--sort` takes NEWEST, POPULAR or OLDEST, and `--since` limits results to videos published after a date such as `2025-01-01` or `7 days`. Subtitles are controlled by `--download-subs`, `--subs-lang` (default `en`) and `--subs-format`, which accepts `srt`, `vtt`, `xml` and `plaintext`. The formats are the common ones: [SubRip](https://en.wikipedia.org/wiki/SubRip) and [WebVTT](https://www.w3.org/TR/webvtt1/). Plain text is handy when you want a transcript to read or feed to a language model.

![A diagram of how a youtube command reaches YouTube data through the CLI, the Apify API and an actor, drawn for this article](https://spacecorps.tech/blog/media/youtube-cli-search-scrape-youtube-subtitles-rust-3.webp)

This is a diagram of the README and auth guide, not a screenshot. Every command follows the same four steps.

## How does it work with AI agents?

The README calls it an agent interface: structured YAML by default, `--json` for tool loops, structured error envelopes on `stderr` and `youtube agent-readme`, which prints rules, capabilities and exit codes (add `--json` for machine-readable output). The documented exit codes are 0 success, 1 unclassified error, 2 network error (retry once), 3 `auth_required` (stop and prompt the user), 4 `not_found`, 5 `rate_limited` (back off), 6 `invalid_input` and 7 `no_account`. The same conventions run through the [Reddit CLI](https://spacecorps.tech/blog/reddit-cli-search-scrape-reddit-from-terminal.html), the [TikTok CLI](https://spacecorps.tech/blog/tiktok-cli-scrape-tiktok-profiles-hashtags-rust.html) and the [Stack Overflow CLI](https://spacecorps.tech/blog/stackoverflow-cli-search-scrape-questions-answers-rust.html), so an agent that learns one can drive the others.

## What does it cost?

The CLI is free under the MIT licence. Apify is separate. The pricing page says free Apify accounts include a monthly credit of $5, and that higher volume is billed by Apify on compute units and proxy usage; see [Apify pricing](https://apify.com/pricing) for current terms. Keep `--max-results` low while you experiment. The README does not promise complete or fresh results, which are whatever the actor returns, and it describes no write actions: this is read-only research. The project began as a .NET prototype, [Youtube.Console](https://github.com/nielsbosma/Youtube.Console) by Niels Bosma, and was rebuilt in Rust by SpaceCorps.

## Questions people ask

### Does it use the official YouTube API?

No. It calls the Apify API and runs an Apify actor, per the README and auth guide.

### Can it download subtitles in other languages?

Yes. Pass `--subs-lang` with a code such as `es`, `de` or `fr`, together with `--download-subs`.

### Is there a similar tool for other sites?

Yes, the [Reddit CLI](https://spacecorps.tech/blog/reddit-cli-search-scrape-reddit-from-terminal.html) and the [TikTok CLI](https://spacecorps.tech/blog/tiktok-cli-scrape-tiktok-profiles-hashtags-rust.html) work the same way.

## Try it

Read the [repository](https://github.com/SpaceCorps/Youtube-Cli), start from the [project site](https://spacecorps.github.io/Youtube-Cli/), and run `youtube agent-readme` after installing. More from SpaceCorps: the [game blog](https://play.spacecorps.tech/blog/) and the [engine blog](https://space3d.dev/blog/).

## More from the blog

-   [Tic CLI: Swedish Company Lookup from the Terminal](https://spacecorps.tech/blog/tic-cli-swedish-company-lookup-beneficial-owners-rust-ai-agents.html)
-   [Samsung Art Mode CLI: Control The Frame TV in Rust](https://spacecorps.tech/blog/samsung-artmode-cli-rust-control-frame-tv-art-mode.html)
-   [namecheap-cli: Namecheap Domains and DNS in Rust](https://spacecorps.tech/blog/namecheap-cli-domain-availability-dns-records-api-sandbox-rust.html)
-   [gh-issue-import: Bulk-Import GitHub Issues Safely](https://spacecorps.tech/blog/github-issue-importer-bulk-import-issues-yaml-json-rust-cli.html)

- [Storage CLI: Share a Folder as an Azure SAS Link](https://spacecorps.tech/blog/storage-cli-azure-blob-sas-link-share-folder-rust.html)
- [Notify CLI: Slack, Gmail and Desktop Alerts in Rust](https://spacecorps.tech/blog/notify-cli-rust-slack-webhook-gmail-desktop-alerts.html)
