---
title: "Stack Overflow CLI: Search and Scrape Questions in Rust | SpaceCorps Blog"
description: "A native Rust CLI that searches and scrapes Stack Overflow questions, tags and top answers through Apify, with YAML or JSON output and exit codes built for AI agents."
canonical: "https://spacecorps.tech/blog/stackoverflow-cli-search-scrape-questions-answers-rust.html"
date: "2026-12-07"
updated: "2026-12-07"
---

# Stack Overflow CLI: Search and Scrape Questions in Rust

SpaceCorps · 7 December 2026 · CLI

![A card for Stackoverflow-Cli: a native Rust CLI and agent interface for searching and scraping Stack Overflow questions, tags and answers via Apify, MIT licensed](https://spacecorps.tech/blog/media/2026-12-07-stackoverflow-cli.webp)

*A card for Stackoverflow-Cli: a native Rust CLI and agent interface for searching and scraping Stack Overflow questions, tags and answers via Apify, MIT licensed*

The Stack Overflow CLI searches [Stack Overflow](https://stackoverflow.com) questions and scrapes tags, question pages and top answers from a terminal, or lets an AI agent do it. It is a native Rust binary, and the [README](https://github.com/SpaceCorps/Stackoverflow-Cli/blob/main/README.md) says it gets its data through [Apify](https://apify.com). The latest release is [v1.0.0](https://github.com/SpaceCorps/Stackoverflow-Cli/releases/tag/v1.0.0), and the repository is [SpaceCorps/Stackoverflow-Cli](https://github.com/SpaceCorps/Stackoverflow-Cli).

![The project card for the Stack Overflow CLI, taken from the repository's docs folder](https://spacecorps.tech/blog/media/stackoverflow-cli-search-scrape-questions-answers-rust-2.webp)

The picture is `og-image.png` from the repository's `docs` folder. It lists the commands the tool ships with: `search`, `scrape`, `login`, `accounts` and `agent-readme`. The [project site](https://spacecorps.github.io/Stackoverflow-Cli/) carries the same documentation.

## What does the Stack Overflow CLI do?

Two commands do the work. `stackoverflow search` finds questions matching keywords, with filters for tags, sort order and how many to return. `stackoverflow scrape` takes comma-separated tags or a Stack Overflow URL, a tag page or a single question, and returns the questions on it. Both can include the top answers. The README says it was ported from the C# prototype [Stackoverflow.Console](https://github.com/nielsbosma/Stackoverflow.Console) by Niels Bosma, and the project's [AGENTS.md](https://github.com/SpaceCorps/Stackoverflow-Cli/blob/main/AGENTS.md) says the commands, flags and YAML-first output stay compatible with it.

## How do I install it and log in?

The README lists prebuilt binaries for macOS, Linux and Windows on the [releases page](https://github.com/SpaceCorps/Stackoverflow-Cli/releases/latest), or a build from source:

```bash
cargo install --git https://github.com/SpaceCorps/Stackoverflow-Cli --locked
```

Then run `stackoverflow login`. According to the [authentication guide](https://github.com/SpaceCorps/Stackoverflow-Cli/blob/main/docs/auth.md), it opens the [Apify integrations page](https://console.apify.com/account/integrations), takes your token with a masked prompt, checks it against `GET /v2/users/me` and stores it in the OS keystore (macOS Keychain, Windows DPAPI or Linux Secret Service). Scripts can set `APIFY_TOKEN` or pass `--api-key`. For several accounts, `stackoverflow accounts add work` stores a named one, and CI can pipe the token in:

```bash
printf %s "$APIFY_TOKEN" | stackoverflow accounts add ci --api-key-stdin
```

## How do I search Stack Overflow from the terminal?

These examples are from the README:

```bash
stackoverflow search "AI coding agent orchestration"
stackoverflow search "code review automation" --tagged "python,ai" --answers
stackoverflow search "multi-agent workflow" --sort newest --max 20
stackoverflow search "memory leak debugging" --json
```

`--tagged` filters by comma-separated tags, `--answers` includes each question's top answers, `--sort` takes `relevance`, `newest`, `votes` or `activity`, and `--max` limits the number of questions. `--site` selects another [Stack Exchange](https://stackexchange.com) site; the default is `stackoverflow`. If you drive tools like this from scripts, this short video explains the REST API pattern that Apify's interface follows:

[RESTful APIs in 100 Seconds, by Fireship](https://www.youtube-nocookie.com/embed/-MTSQjw5DrM)

*RESTful APIs in 100 Seconds, by Fireship. A third-party introduction to the kind of API the CLI calls.*

## How do I scrape tags and question pages?

```bash
stackoverflow scrape "ai-agent,llm"
stackoverflow scrape "https://stackoverflow.com/questions/tagged/ai-agent" --max 20
stackoverflow scrape "https://stackoverflow.com/questions/12345678/some-question"
stackoverflow scrape "rust" --no-answers
```

The target is either tags or a URL. Answers are included by default for `scrape`, and `--no-answers` gives a faster run without answer bodies. `--sort` accepts `newest`, `votes` or `activity` here, and `--max` caps the count.

![A diagram of how one stackoverflow command reaches Stack Overflow data through Apify, drawn for this article](https://spacecorps.tech/blog/media/stackoverflow-cli-search-scrape-questions-answers-rust-3.webp)

This is a diagram of the documentation, not a screenshot. The authentication guide names the actor behind it, `sheshinmcfly~stackoverflow-scraper`, run through the [Apify API v2](https://docs.apify.com/api/v2).

## How does it work with scripts and agents?

Output is YAML on stdout by default, which the README says reads well for people and language models, and `--json` gives JSON:

```bash
stackoverflow search "quantum computing" --json | jq '.[].title'
```

That pipes into [jq](https://jqlang.github.io/jq/). Errors go to stderr as a JSON envelope with `error`, `code`, `detail` and `remediation`, and the exit code matches the `code`: 0 ok, 1 error, 2 network (retry once with backoff), 3 auth required (do not retry), 4 not found, 5 rate limited, 6 invalid input, 7 no account. Because every account must be named with `--account` (`-a`) when several exist, a job cannot silently run on the wrong one. `stackoverflow agent-readme` prints an operating manual for an agent, and the site publishes [llms.txt](https://spacecorps.github.io/Stackoverflow-Cli/llms.txt), [llms-full.txt](https://spacecorps.github.io/Stackoverflow-Cli/llms-full.txt) and an [A2A agent card](https://spacecorps.github.io/Stackoverflow-Cli/.well-known/agent-card.json). The [Reddit CLI](https://spacecorps.tech/blog/reddit-cli-search-scrape-reddit-from-terminal-rust.html) follows the same conventions, as do the [Gmail CLI](https://spacecorps.tech/blog/gmail-cli-rust-search-drafts-ai-agents.html) and the [Bugsink CLI](https://spacecorps.tech/blog/bugsink-cli-self-hosted-error-tracking-rust.html).

## What does it cost, and what should I watch?

The CLI is MIT licensed and free. The [pricing page](https://github.com/SpaceCorps/Stackoverflow-Cli/blob/main/docs/pricing.md) says Apify provides $5.00 of free monthly credits for personal and evaluation use, and that further usage is billed by Apify by actor runtime and data transfer. For current numbers see [Apify pricing](https://apify.com/pricing). The tool runs a third-party scraper actor, so its results and limits are the actor's, not an official Stack Exchange API's. It is v1.0.0, so check the options in the README before wiring it into anything important, and follow Stack Overflow's own terms for how you use the content.

## Questions people ask

### Can I search other Stack Exchange sites?

Yes. `--site` takes a Stack Exchange site name, with `stackoverflow` as the default.

### Does it include answers?

`search` includes top answers with `--answers`. `scrape` includes them by default and skips them with `--no-answers`.

### Where is my token stored?

In the OS keystore after `stackoverflow login`, or in the environment if you use `APIFY_TOKEN`.

## Try it

Start with the [repository](https://github.com/SpaceCorps/Stackoverflow-Cli) and the [project site](https://spacecorps.github.io/Stackoverflow-Cli/). Related reading: the [Reddit CLI](https://spacecorps.tech/blog/reddit-cli-search-scrape-reddit-from-terminal-rust.html), the [Sliplane CLI](https://spacecorps.tech/blog/sliplane-cli-deploy-services-postgres-rust.html) and the [Spaceship CLI](https://spacecorps.tech/blog/spaceship-cli-domains-dns-hosting-rust.html). More from SpaceCorps: the [game blog](https://play.spacecorps.tech/blog/) and the [engine blog](https://space3d.dev/blog/).

## More from the blog

-   [Reddit CLI: Search and Scrape Reddit in Rust](https://spacecorps.tech/blog/reddit-cli-search-scrape-reddit-from-terminal-rust.html)
-   [Sliplane CLI: Deploy Services and Postgres in Rust](https://spacecorps.tech/blog/sliplane-cli-deploy-services-postgres-rust.html)
-   [Cloudflare CLI: DNS, Zones and Cache Purge in Rust](https://spacecorps.tech/blog/cloudflare-cli-dns-zones-cache-purge-rust.html)
-   [Spaceship CLI: Domains, DNS and Hosting from a Terminal](https://spacecorps.tech/blog/spaceship-cli-domains-dns-hosting-rust.html)
-   [AI Agent Job Search CLI: open-apply for Claude Code](https://spacecorps.tech/blog/ai-agent-job-search-cli-open-apply.html)
