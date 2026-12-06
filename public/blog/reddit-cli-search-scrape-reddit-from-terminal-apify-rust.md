---
title: "Reddit CLI: Search and Scrape Reddit via Apify | SpaceCorps Blog"
description: "A native Rust CLI that searches and scrapes Reddit posts, comments, communities and users through Apify, with YAML or JSON output and a manual for AI agents."
canonical: "https://spacecorps.tech/blog/reddit-cli-search-scrape-reddit-from-terminal-apify-rust.html"
date: "2026-12-06"
updated: "2026-12-06"
---

# Reddit CLI: Search and Scrape Reddit via Apify

SpaceCorps · 6 December 2026 · CLI

![A card for Reddit-Cli: a native Rust CLI and agent interface for scraping and searching Reddit communities, posts and comments via Apify, MIT licensed](https://spacecorps.tech/blog/media/2026-12-06-reddit-cli.webp)

*A card for Reddit-Cli: a native Rust CLI and agent interface for scraping and searching Reddit communities, posts and comments via Apify, MIT licensed*

The Reddit CLI searches and scrapes Reddit posts, comments, communities and user profiles from a terminal, or lets an AI agent do it. It is a native Rust command-line tool, and it does the scraping through [Apify](https://apify.com) rather than through Reddit's own API, according to the [README](https://github.com/SpaceCorps/Reddit-Cli/blob/main/README.md). The latest release is [v1.0.0](https://github.com/SpaceCorps/Reddit-Cli/releases/tag/v1.0.0), and the code is at [SpaceCorps/Reddit-Cli](https://github.com/SpaceCorps/Reddit-Cli) under the MIT licence.

![The project card for the Reddit CLI from the repository's docs folder](https://spacecorps.tech/blog/media/reddit-cli-search-scrape-reddit-from-terminal-apify-rust-2.webp)

The picture is the `og-image.png` from the repository's `docs` folder, the card of the [project site](https://spacecorps.github.io/Reddit-Cli/).

## What does the Reddit CLI do?

It has two main commands. `reddit search` looks for posts by default, and with a flag it searches comments (`--comments`), communities (`--communities`) or users (`--users`). `reddit scrape` takes a Reddit URL of a post, a community or a user page and returns the content, including comment hierarchies. Beside them are `reddit login` and `reddit accounts` for credentials, and `reddit agent-readme` for the agent manual. The README lists a one-to-three millisecond startup from a static binary with no .NET, Node or Python runtime, and says the tool sends no telemetry: the only outbound HTTPS calls go to Apify's API. If you have not met Rust, this primer is short:

[Rust in 100 Seconds, by Fireship](https://www.youtube-nocookie.com/embed/5C_HPTJg5ek)

*Rust in 100 Seconds, by Fireship. A third-party primer on the language the CLI is written in.*

## How do I install it?

The README gives two routes. From source with Cargo:

```sh
cargo install --git https://github.com/SpaceCorps/Reddit-Cli --locked
```

Or download a prebuilt archive from the [releases page](https://github.com/SpaceCorps/Reddit-Cli/releases/latest): macOS on Apple Silicon and Intel, Linux x86\_64 as a static musl build, and Windows x64. The binary is called `reddit`.

## How do I authenticate?

You need an Apify token, which you create on the [Apify Console integrations page](https://console.apify.com/account/integrations). The [authentication guide](https://github.com/SpaceCorps/Reddit-Cli/blob/main/docs/auth.md) describes four ways to supply it:

```sh
reddit login                                  # prompts, validates, stores in the OS keystore
export APIFY_TOKEN="your-apify-token"         # or REDDIT_API_KEY
reddit search "rust 2024" --api-key "your-apify-token"
echo "$APIFY_TOKEN" | reddit login --api-key-stdin   # CI, Docker, agents
```

`reddit login` opens the Apify page, reads the token with a masked prompt, checks it against `GET /v2/users/me` and stores it in the macOS Keychain, Windows DPAPI or Linux Secret Service. For several Apify accounts, `reddit accounts list --check` verifies each token, `reddit accounts test work` tries one, and `-a work` selects it on any command.

![A diagram of one reddit search call, drawn for this article](https://spacecorps.tech/blog/media/reddit-cli-search-scrape-reddit-from-terminal-apify-rust-3.webp)

This is a diagram of the README's description, not a screenshot: the command, the token, the Apify actor and the output.

## How do I search and scrape?

The README's examples cover most uses:

```sh
reddit search "async await" --community csharp
reddit search "rust vs go" --sort top --time month --max-items 20
reddit scrape https://www.reddit.com/r/csharp/ --max-posts 20
reddit scrape https://www.reddit.com/r/programming/ --skip-comments
reddit scrape https://www.reddit.com/r/dotnet/ --since 2025-01-01
```

Search can be sorted by relevance, hot, top, new, rising or comments and limited to an hour, day, week, month, year or all time, according to the agent manual. Defaults are 10 items, 10 posts per page and 10 comments per post, so raise `--max-items`, `--max-posts` or `--max-comments` when you want more. `--skip-comments` makes scraping faster, and `--since` and `--comments-since` take dates in `YYYY-MM-DD` form.

## How does it work with scripts and AI agents?

Results are YAML on stdout by default, and `--json` switches to JSON for [jq](https://jqlang.github.io/jq/). Errors arrive as a structured envelope on stderr with a code, a message and a remediation, and the exit codes are stable: 0 ok, 1 error, 2 network (retry once), 3 auth required, 4 not found, 5 rate limited, 6 invalid input, 7 no account. `reddit agent-readme` prints the operating manual, and `--json` gives the same rules as data. The manual warns that scraping runs on the Apify actor `trudax/reddit-scraper-lite` and can take 15 to 60 seconds, so a script should expect to wait. The site publishes [llms.txt](https://spacecorps.github.io/Reddit-Cli/llms.txt), and the contributor notes are in [AGENTS.md](https://github.com/SpaceCorps/Reddit-Cli/blob/main/AGENTS.md).

## What does it cost, and what should I watch?

The CLI is free under the MIT licence. The scraping runs on Apify, whose [pricing notes in the repository](https://github.com/SpaceCorps/Reddit-Cli/blob/main/docs/pricing.md) describe a monthly free tier credit and paid plans for high volume, so check your own Apify plan and the [actor's page](https://apify.com/trudax/reddit-scraper-lite) before large jobs. It is at v1.0.0, the first stable release, so expect the surface to grow. It is a scraper front end, not an official Reddit client, and you remain responsible for following Reddit's and Apify's terms. The project began as a .NET prototype, [Reddit.Console](https://github.com/nielsbosma/Reddit.Console) by Niels Bosma, and was re-architected in Rust by SpaceCorps.

## Questions people ask

### Does it use the Reddit API?

No. The README says it scrapes via Apify, and the only network calls go to Apify's API.

### Can I use it without an Apify account?

No. Every command needs an Apify token, from a flag, the environment or the keystore.

### Is there a free tier?

The CLI is free. Apify's own free credit and paid plans apply to the scraping, as described in the pricing notes.

## Try it

Read the [repository](https://github.com/SpaceCorps/Reddit-Cli) and the [project site](https://spacecorps.github.io/Reddit-Cli/). It shares conventions with the [Sliplane CLI](https://spacecorps.tech/blog/sliplane-cli-deploy-services-postgres-rust.html), the [Cloudflare CLI](https://spacecorps.tech/blog/cloudflare-cli-dns-zones-cache-purge-rust.html), the [Gmail CLI](https://spacecorps.tech/blog/gmail-cli-rust-search-drafts-ai-agents.html) and the [Bugsink CLI](https://spacecorps.tech/blog/bugsink-cli-self-hosted-error-tracking-rust.html). More from SpaceCorps: the [game blog](https://play.spacecorps.tech/blog/) and the [engine blog](https://space3d.dev/blog/).

## More from the blog

-   [Stack Overflow CLI: Search and Scrape via Apify](https://spacecorps.tech/blog/stackoverflow-cli-search-scrape-stack-overflow-apify-rust.html)
-   [Sliplane CLI: Deploy Services and Postgres in Rust](https://spacecorps.tech/blog/sliplane-cli-deploy-services-postgres-rust.html)
-   [Cloudflare CLI: DNS, Zones and Cache Purge in Rust](https://spacecorps.tech/blog/cloudflare-cli-dns-zones-cache-purge-rust.html)
-   [Spaceship CLI: Domains, DNS and Hosting from a Terminal](https://spacecorps.tech/blog/spaceship-cli-domains-dns-hosting-rust.html)
-   [AI Agent Job Search CLI: open-apply for Claude Code](https://spacecorps.tech/blog/ai-agent-job-search-cli-open-apply.html)
