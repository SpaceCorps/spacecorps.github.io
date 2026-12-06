---
title: "Stack Overflow CLI: Search and Scrape via Apify | SpaceCorps Blog"
description: "A native Rust CLI that searches and scrapes Stack Overflow questions, tags and answers through Apify, with YAML or JSON output and a manual for AI agents."
canonical: "https://spacecorps.tech/blog/stackoverflow-cli-search-scrape-stack-overflow-apify-rust.html"
date: "2026-12-06"
updated: "2026-12-06"
---

# Stack Overflow CLI: Search and Scrape via Apify

SpaceCorps · 6 December 2026 · CLI

![A card for Stackoverflow-Cli: a native Rust CLI and agent interface for searching and scraping Stack Overflow questions, tags and answers via Apify, MIT licensed](https://spacecorps.tech/blog/media/2026-12-06-stackoverflow-cli.webp)

*A card for Stackoverflow-Cli: a native Rust CLI and agent interface for searching and scraping Stack Overflow questions, tags and answers via Apify, MIT licensed*

The Stack Overflow CLI searches and scrapes Stack Overflow questions, tags and answers from a terminal, or lets an AI agent do it. It is a native Rust command-line tool that runs the work through [Apify](https://apify.com) and prints YAML by default, according to the [README](https://github.com/SpaceCorps/Stackoverflow-Cli/blob/main/README.md). The latest release is [v1.0.0](https://github.com/SpaceCorps/Stackoverflow-Cli/releases/tag/v1.0.0), and the code is at [SpaceCorps/Stackoverflow-Cli](https://github.com/SpaceCorps/Stackoverflow-Cli) under the MIT licence.

![The project card for the Stack Overflow CLI from the repository's docs folder](https://spacecorps.tech/blog/media/stackoverflow-cli-search-scrape-stack-overflow-apify-rust-2.webp)

The picture is the `og-image.png` from the repository's `docs` folder, the card of the [project site](https://spacecorps.github.io/Stackoverflow-Cli/).

## What does the Stack Overflow CLI do?

It has two data commands. `stackoverflow search` finds questions matching keywords, and `stackoverflow scrape` collects questions from tags or from a specific URL. Both can include top answers. Beside them are `login` and `accounts` for credentials and `agent-readme` for an embedded manual aimed at LLM agents. The README lists a one-to-three millisecond cold start from a standalone static binary, keystore storage for tokens and support for several named accounts. `--site` selects the Stack Exchange site, and the default is `stackoverflow`. If you are new to web APIs, this primer is short:

[RESTful APIs in 100 Seconds, by Fireship](https://www.youtube-nocookie.com/embed/-MTSQjw5DrM)

*RESTful APIs in 100 Seconds, by Fireship. A third-party primer on the kind of API Apify exposes.*

## How do I install it and log in?

Download a prebuilt binary for macOS, Linux or Windows from the [releases page](https://github.com/SpaceCorps/Stackoverflow-Cli/releases/latest), or build from source:

```sh
cargo install --git https://github.com/SpaceCorps/Stackoverflow-Cli --locked
```

You need an Apify token from the [Apify Console integrations page](https://console.apify.com/account/integrations). `stackoverflow login` opens that page, prompts for the token without echo, verifies it and stores it in the macOS Keychain, Windows DPAPI or Linux Secret Service. Other routes, all from the README:

```sh
stackoverflow accounts add work
printf %s "$APIFY_TOKEN" | stackoverflow accounts add ci --api-key-stdin
stackoverflow accounts list --check
export APIFY_TOKEN="your-apify-token"
```

The [authentication guide](https://spacecorps.github.io/Stackoverflow-Cli/auth.md) adds that the CLI calls the Apify REST API and runs the actor `sheshinmcfly~stackoverflow-scraper`. Target a stored account on any command with `--account work` (`-a work`).

## How do I search Stack Overflow from the terminal?

```sh
stackoverflow search "AI coding agent orchestration"
stackoverflow search "code review automation" --tagged "python,ai" --answers
stackoverflow search "multi-agent workflow" --sort newest --max 20
```

`--tagged` filters by comma-separated tags, `--answers` includes the top answers for each question, `--max` limits the number of questions, and `--sort` takes relevance, newest, votes or activity.

![A diagram comparing the search and scrape commands, drawn for this article](https://spacecorps.tech/blog/media/stackoverflow-cli-search-scrape-stack-overflow-apify-rust-3.webp)

This is a diagram of the README's options, not a screenshot: search starts from keywords, scrape from tags or a URL.

## How do I scrape tags or a question?

```sh
stackoverflow scrape "ai-agent,llm"
stackoverflow scrape "https://stackoverflow.com/questions/tagged/ai-agent" --max 20
stackoverflow scrape "rust" --no-answers
```

The target is a comma-separated list of tags or a Stack Overflow URL, for a tag page or a single question. Answers are included by default, and `--no-answers` makes the scrape faster. Sorting accepts newest, votes or activity. The agent manual warns that a query or tag scrape can take 15 to 45 seconds on the Apify actor, so a script should expect to wait.

## How does it work with scripts and AI agents?

Pass `--json` to any command for JSON, and pipe it into [jq](https://jqlang.github.io/jq/):

```sh
stackoverflow search "quantum computing" --json | jq '.[].title'
```

Errors go to `stderr` as a JSON envelope with `error`, `code`, `detail` and `remediation`, and the exit codes are stable: 0 ok, 1 error, 2 network (retry once with backoff), 3 auth required (do not retry), 4 not found, 5 rate limited (back off), 6 invalid input, 7 no account. `stackoverflow agent-readme` prints the manual and `--json` gives it as data. The site publishes [llms.txt](https://spacecorps.github.io/Stackoverflow-Cli/llms.txt), a fuller [llms-full.txt](https://spacecorps.github.io/Stackoverflow-Cli/llms-full.txt), an A2A agent card and an AgentSkills manifest.

## What does it cost, and what should I watch?

The CLI is free under the MIT licence. The [pricing notes](https://github.com/SpaceCorps/Stackoverflow-Cli/blob/main/docs/pricing.md) say Apify provides monthly free credits for personal and evaluation use and bills extra usage by actor runtime and data transfer, so check [Apify's pricing](https://apify.com/pricing) and the [actor page](https://apify.com/sheshinmcfly/stackoverflow-scraper) before big jobs. It is at v1.0.0, the first stable release. It is a scraper front end, not an official Stack Overflow client, so you remain responsible for the terms of Stack Overflow and Apify. The project is a Rust port of the C# prototype [Stackoverflow.Console](https://github.com/nielsbosma/Stackoverflow.Console) by Niels Bosma.

## Questions people ask

### Does it need an Apify account?

Yes. Every command needs an Apify token, from the keystore, an environment variable or `--api-key`.

### Can it search other Stack Exchange sites?

The README documents a `--site` option with `stackoverflow` as its default, for choosing a Stack Exchange site.

### Is there a Reddit version?

Yes, the [Reddit CLI](https://spacecorps.tech/blog/reddit-cli-search-scrape-reddit-from-terminal-apify-rust.html) works the same way.

## Try it

Read the [repository](https://github.com/SpaceCorps/Stackoverflow-Cli) and the [project site](https://spacecorps.github.io/Stackoverflow-Cli/). It shares conventions with the [Sliplane CLI](https://spacecorps.tech/blog/sliplane-cli-deploy-services-postgres-rust.html), the [Cloudflare CLI](https://spacecorps.tech/blog/cloudflare-cli-dns-zones-cache-purge-rust.html), the [Gmail CLI](https://spacecorps.tech/blog/gmail-cli-rust-search-drafts-ai-agents.html) and the [Bugsink CLI](https://spacecorps.tech/blog/bugsink-cli-self-hosted-error-tracking-rust.html). More from SpaceCorps: the [game blog](https://play.spacecorps.tech/blog/) and the [engine blog](https://space3d.dev/blog/).

## More from the blog

-   [Sliplane CLI: Deploy Services and Postgres in Rust](https://spacecorps.tech/blog/sliplane-cli-deploy-services-postgres-rust.html)
-   [Reddit CLI: Search and Scrape Reddit via Apify](https://spacecorps.tech/blog/reddit-cli-search-scrape-reddit-from-terminal-apify-rust.html)
-   [Cloudflare CLI: DNS, Zones and Cache Purge in Rust](https://spacecorps.tech/blog/cloudflare-cli-dns-zones-cache-purge-rust.html)
-   [Spaceship CLI: Domains, DNS and Hosting from a Terminal](https://spacecorps.tech/blog/spaceship-cli-domains-dns-hosting-rust.html)
-   [AI Agent Job Search CLI: open-apply for Claude Code](https://spacecorps.tech/blog/ai-agent-job-search-cli-open-apply.html)
