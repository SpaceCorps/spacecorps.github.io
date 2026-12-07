---
title: "Reddit CLI: Search and Scrape Reddit in Rust | SpaceCorps Blog"
description: "A native Rust CLI that searches and scrapes Reddit posts, comments, communities and users through Apify, with YAML or JSON output and stable exit codes for AI agents."
canonical: "https://spacecorps.tech/blog/reddit-cli-search-scrape-reddit-from-terminal-rust.html"
date: "2026-12-07"
updated: "2026-12-07"
---

# Reddit CLI: Search and Scrape Reddit in Rust

SpaceCorps · 7 December 2026 · CLI

![A card for Reddit-Cli: a native Rust CLI and agent interface for scraping and searching Reddit communities, posts and comments via Apify, MIT licensed](https://spacecorps.tech/blog/media/2026-12-07-reddit-cli.webp)

*A card for Reddit-Cli: a native Rust CLI and agent interface for scraping and searching Reddit communities, posts and comments via Apify, MIT licensed*

The Reddit CLI searches and scrapes [Reddit](https://www.reddit.com) posts, comments, communities and user profiles from a terminal, or lets an AI agent do it. It is a native Rust binary, and according to the [README](https://github.com/SpaceCorps/Reddit-Cli/blob/main/README.md) it fetches data through [Apify](https://apify.com) rather than through Reddit's own API. The latest release is [v1.0.0](https://github.com/SpaceCorps/Reddit-Cli/releases/tag/v1.0.0), and the code lives in [SpaceCorps/Reddit-Cli](https://github.com/SpaceCorps/Reddit-Cli).

![The project card for the Reddit CLI, taken from the repository's docs folder](https://spacecorps.tech/blog/media/reddit-cli-search-scrape-reddit-from-terminal-rust-2.webp)

The picture is `og-image.png` from the repository's `docs` folder. It shows the command list the tool ships with: `search`, `scrape`, `login`, `accounts` and `agent-readme`. The [project site](https://spacecorps.github.io/Reddit-Cli/) hosts the same documentation.

## What does the Reddit CLI do?

It has two jobs. `reddit search` looks for posts, and with flags also for comments (`--comments`), communities (`--communities`) or users (`--users`). `reddit scrape` takes a Reddit URL (a single post with its comments, a community page, or a user page) and returns what is on it. The README says it is built in Rust Edition 2024 as a static binary with no runtime to install, and that it replaced a .NET prototype, [Reddit.Console](https://github.com/nielsbosma/Reddit.Console) by Niels Bosma, which it credits as its lineage. If you are weighing whether Rust is a good fit for small command-line tools, this short primer covers the language:

[Rust in 100 Seconds, by Fireship](https://www.youtube-nocookie.com/embed/5C_HPTJg5ek)

*Rust in 100 Seconds, by Fireship. A third-party primer on the language the CLI is written in.*

## How do I install it and log in?

The README offers `cargo install` and prebuilt archives for Apple Silicon and Intel macOS, x86\_64 Linux (musl, static) and x64 Windows on the [releases page](https://github.com/SpaceCorps/Reddit-Cli/releases/latest):

```bash
cargo install --git https://github.com/SpaceCorps/Reddit-Cli --locked
```

You need an Apify account and an API token from the [Apify console](https://console.apify.com/account/integrations). The token can be given three ways, per the README: `reddit login` stores it in the OS keystore (macOS Keychain, Linux Secret Service or Keyutils, Windows DPAPI), the `APIFY_TOKEN` environment variable, or `--api-key` on a command. The [authentication guide](https://github.com/SpaceCorps/Reddit-Cli/blob/main/docs/auth.md) adds that login opens the Apify page, takes the token with a masked prompt and checks it against `GET /v2/users/me` before saving it. For CI there is `--api-key-stdin`, and an alias variable `REDDIT_API_KEY`.

## How do I search Reddit from the command line?

These examples are straight from the README:

```bash
reddit search "dotnet 10"
reddit search "async await" --community csharp
reddit search "performance" --comments
reddit search "rust vs go" --sort top --time month --max-items 20
reddit search "rust 2024" --json
```

The first is a plain post search, the second limits it to one community, the third searches comments, and the fourth sorts by top posts of the past month and caps the result at 20 items. `--max-items` defaults to 10. The command reference in the [agent manual](https://spacecorps.github.io/Reddit-Cli/llms.txt) lists the sort orders (`relevance`, `hot`, `top`, `new`, `rising`, `comments`), the time limits (`all`, `hour`, `day`, `week`, `month`, `year`) and an `--nsfw` switch for including adult results.

## How do I scrape a thread, a community or a user?

Give `reddit scrape` a URL:

```bash
reddit scrape https://www.reddit.com/r/dotnet/comments/abc123/some_post/
reddit scrape https://www.reddit.com/r/csharp/ --max-posts 20
reddit scrape https://www.reddit.com/user/someuser/
reddit scrape https://www.reddit.com/r/dotnet/ --since 2025-01-01
```

Comments come with posts unless you pass `--skip-comments`, which the README recommends for faster results. `--max-comments` limits comments per post (default 10), and `--since` and `--comments-since` take a date in `YYYY-MM-DD` form, so a repeated job only collects what is new.

![A diagram of how one reddit command reaches Reddit data through Apify, drawn for this article](https://spacecorps.tech/blog/media/reddit-cli-search-scrape-reddit-from-terminal-rust-3.webp)

This is a diagram of the README's description, not a screenshot. The pricing page names the Apify actor behind it, `trudax/reddit-scraper-lite`, reached through the [Apify API v2](https://docs.apify.com/api/v2).

## How does it work with scripts and AI agents?

Output is YAML by default and JSON with `--json`, so a result can go to `jq` or to a model. Status messages go to stderr, which keeps stdout pure data. Errors are a JSON envelope on stderr with a `code`, a `remediation` and a stable exit code: 0 ok, 1 error, 2 network (retry once), 3 auth required (do not retry), 4 not found, 5 rate limited (back off), 6 invalid input, 7 no account. For several Apify accounts, `reddit accounts list --check` verifies every stored token and `-a work` picks one; with several accounts and no flag, the CLI stops with code 7 instead of guessing. `reddit agent-readme` prints a manual for an agent to read, and `--json` makes it structured. The repository's [AGENTS.md](https://github.com/SpaceCorps/Reddit-Cli/blob/main/AGENTS.md) is for people changing the code. The same conventions appear in the [Stack Overflow CLI](https://spacecorps.tech/blog/stackoverflow-cli-search-scrape-questions-answers-rust.html) and in the [Gmail CLI](https://spacecorps.tech/blog/gmail-cli-rust-search-drafts-ai-agents.html).

## What does it cost, and what should I watch?

The CLI is MIT licensed and free. The scraping runs on Apify, and the [pricing page](https://github.com/SpaceCorps/Reddit-Cli/blob/main/docs/pricing.md) says Apify has a monthly free credit suitable for moderate querying and testing, with paid plans for high-volume work. It does not quote prices, so check [Apify's own pricing](https://apify.com/pricing). Two practical points: results depend on the Apify actor, not on Reddit's API, and the README says the CLI makes outbound calls only to Apify and sends no telemetry. Respect [Reddit's rules](https://www.redditinc.com/policies/user-agreement) for the data you collect. This is a v1.0.0 release, so read the options reference before building on it.

## Questions people ask

### Do I need a Reddit account or API key?

No Reddit credentials appear in the docs. You need an Apify token.

### Can it export comment threads?

Yes. `reddit scrape` on a post URL returns the post with its comments, limited by `--max-comments`.

### Is it only for agents?

No. It is a normal command-line tool first. The agent features are the JSON output, the exit codes and `agent-readme`.

## Try it

Start with the [repository](https://github.com/SpaceCorps/Reddit-Cli) and the [project site](https://spacecorps.github.io/Reddit-Cli/). For a similar search tool see the [Stack Overflow CLI](https://spacecorps.tech/blog/stackoverflow-cli-search-scrape-questions-answers-rust.html), and for other tools in this family the [Sliplane CLI](https://spacecorps.tech/blog/sliplane-cli-deploy-services-postgres-rust.html) and the [Cloudflare CLI](https://spacecorps.tech/blog/cloudflare-cli-dns-zones-cache-purge-rust.html). More from SpaceCorps: the [game blog](https://play.spacecorps.tech/blog/) and the [engine blog](https://space3d.dev/blog/).

## More from the blog

-   [Stack Overflow CLI: Search and Scrape Questions in Rust](https://spacecorps.tech/blog/stackoverflow-cli-search-scrape-questions-answers-rust.html)
-   [Sliplane CLI: Deploy Services and Postgres in Rust](https://spacecorps.tech/blog/sliplane-cli-deploy-services-postgres-rust.html)
-   [Cloudflare CLI: DNS, Zones and Cache Purge in Rust](https://spacecorps.tech/blog/cloudflare-cli-dns-zones-cache-purge-rust.html)
-   [Spaceship CLI: Domains, DNS and Hosting from a Terminal](https://spacecorps.tech/blog/spaceship-cli-domains-dns-hosting-rust.html)
-   [AI Agent Job Search CLI: open-apply for Claude Code](https://spacecorps.tech/blog/ai-agent-job-search-cli-open-apply.html)
