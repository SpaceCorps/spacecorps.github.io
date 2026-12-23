---
title: "Twitter CLI: Search and Scrape X Tweets in Rust | SpaceCorps Blog"
description: "A native Rust CLI that searches and scrapes Twitter/X tweets, profiles and threads through Apify, with YAML or JSON output and exit codes built for AI agents."
canonical: "https://spacecorps.tech/blog/twitter-cli-search-scrape-tweets-profiles-threads-rust.html"
date: "2026-12-21"
updated: "2026-12-21"
---

# Twitter CLI: Search and Scrape X Tweets in Rust

SpaceCorps · 21 December 2026 · CLI

![A card for Twitter-Cli: a native Rust CLI and agent interface for searching and scraping Twitter/X tweets, profiles and threads via Apify, MIT licensed](https://spacecorps.tech/blog/media/2026-12-21-twitter-cli.webp)

*A card for Twitter-Cli: a native Rust CLI and agent interface for searching and scraping Twitter/X tweets, profiles and threads via Apify, MIT licensed*

The Twitter CLI searches and scrapes Twitter/X tweets, profiles and threads from a terminal or an AI agent. It is a native Rust binary named `twitter`, and it gets the data through [Apify](https://apify.com) and its `apidojo~tweet-scraper` actor, not through the official X API, according to the [README](https://github.com/SpaceCorps/Twitter-Cli/blob/main/README.md). The first stable release is [v1.0.0](https://github.com/SpaceCorps/Twitter-Cli/releases/tag/v1.0.0) from 24 September 2026, and the code is at [SpaceCorps/Twitter-Cli](https://github.com/SpaceCorps/Twitter-Cli) under the MIT licence.

![The project card for the Twitter CLI from the repository's docs folder](https://spacecorps.tech/blog/media/twitter-cli-search-scrape-tweets-profiles-threads-rust-2.webp)

The picture is the `og-image.png` from the repository's `docs` folder, the card of the [project site](https://spacecorps.github.io/Twitter-Cli/). It is the project's own image, not a screenshot of a search.

## What can the Twitter CLI do?

Two commands do the work, and a few more manage credentials:

-   `twitter search <query>` finds tweets by keyword, hashtag or mention. Filters are `--max`, `--sort`, `--lang`, `--verified`, `--images`, `--videos`, `--since` and `--until`.
-   `twitter scrape <url>` scrapes a user profile, a single tweet or a whole thread. It also takes `--max`, `--followers`, `--following` and `--retweeters`.
-   `twitter me` shows the identity and plan behind your token.
-   `twitter login`, `twitter accounts` and `twitter agent-readme` handle sign-in, named accounts and the embedded agent manual.

The [agent guide](https://spacecorps.github.io/Twitter-Cli/llms.txt) is clear about the limit: do not use the tool if you need official write access, such as posting tweets or sending direct messages. It reads public data and nothing else.

Apify's own walkthrough of getting Twitter data without the official API shows the service behind the actor:

[How to get Twitter data without the API, Twitter Scraper Tutorial, by Apify](https://www.youtube-nocookie.com/embed/col_4Y34Z8U)

*How to get Twitter data without the API, by Apify. A third-party video about the Apify side, not part of this project.*

## How do I install it?

With a Rust toolchain, the README gives one command:

```bash
cargo install --git https://github.com/SpaceCorps/Twitter-Cli --locked
```

Pre-built archives are on the [releases page](https://github.com/SpaceCorps/Twitter-Cli/releases/latest) for Apple Silicon and Intel macOS, x86\_64 Linux (static musl) and x64 Windows. The README says the binary has no runtime dependencies and starts in about 1 to 3 ms. That figure is the README's own; this post did not measure it.

## How does authentication work?

You need an Apify account and an API token from the [Apify Console integrations page](https://console.apify.com/account/integrations). The README shows three ways to give it to the CLI:

```bash
# Interactive login: opens the Apify console, prompts for the token, saves it to the OS keystore
twitter login

# Headless login for CI, token read from stdin
echo "$APIFY_TOKEN" | twitter login ci --api-key-stdin

# Or just set it in the environment
export APIFY_TOKEN=your-apify-token
```

The [authentication guide](https://spacecorps.github.io/Twitter-Cli/auth.md) says `twitter login` checks the token with a live request to `GET /v2/users/me` and stores it in the macOS Keychain, the Linux Secret Service or Windows DPAPI under the account name `default`. `TWITTER_API_TOKEN` is an alias for `APIFY_TOKEN`, and `--api-key` passes a token for one call. `twitter accounts list --check` verifies every stored account, and `twitter accounts remove <name> --yes` deletes one. The README also notes strict account scoping, so a multi-client setup does not mix tokens.

## How do I search tweets and scrape threads?

These are the README's own examples:

```bash
twitter search "agentic coding"
twitter search "Claude Code" --sort Top --max 10
twitter search "AI coding" --lang en --since 2025-01-01 --until 2025-12-31
twitter search "rust lang" --json | jq '.[0].text'
twitter scrape "https://x.com/username" --max 50
twitter scrape "@username" --max 20
twitter scrape "https://x.com/username/status/123456789"
```

Output is YAML by default, which is easy to read in a terminal and compact for a language model. `--json` gives raw JSON you can pipe into [jq](https://jqlang.github.io/jq/). The agent guide warns that a search or scrape runs synchronously on Apify and typically takes 30 to 60 seconds, so build timeouts into scripts and keep `--max` small while you experiment.

![A diagram of how a twitter command reaches tweet data through the CLI and the Apify actor, drawn for this article](https://spacecorps.tech/blog/media/twitter-cli-search-scrape-tweets-profiles-threads-rust-3.webp)

This is a diagram of the README's description, not a screenshot. Both `search` and `scrape` follow the same path.

## How does it work with AI agents?

The README calls it an agent interface. Errors go to `stderr` as a JSON envelope with stable exit codes, so a script can decide what to do next:

| Exit code | Code | Meaning |
| :-- | :-- | :-- |
| 0 | ok | Success |
| 1 | error | Unclassified error |
| 2 | network | Network or transport error |
| 3 | auth\_required | Invalid or expired token |
| 4 | not\_found | Not found |
| 5 | rate\_limited | Rate limit reached |
| 6 | invalid\_input | Bad arguments |
| 7 | no\_account | No account or token provided |

`twitter agent-readme` prints an embedded operating manual, and `twitter agent-readme --json` prints it as data. The site publishes [llms.txt](https://spacecorps.github.io/Twitter-Cli/llms.txt) and [llms-full.txt](https://spacecorps.github.io/Twitter-Cli/llms-full.txt), and contributor notes are in [AGENTS.md](https://github.com/SpaceCorps/Twitter-Cli/blob/main/AGENTS.md). The same conventions run through the [TikTok CLI](https://spacecorps.tech/blog/tiktok-cli-scrape-tiktok-profiles-hashtags-rust.html), the [Reddit CLI](https://spacecorps.tech/blog/reddit-cli-search-scrape-reddit-from-terminal.html) and the [Stack Overflow CLI](https://spacecorps.tech/blog/stackoverflow-cli-search-scrape-questions-answers-rust.html), so an agent that has learned one can drive the others.

## What does it cost, and where are the limits?

The CLI is free under the MIT licence. The [pricing page](https://spacecorps.github.io/Twitter-Cli/pricing.md) says the CLI adds no fee or markup, Apify has a free tier with monthly credits, and further use is billed at Apify's actor pricing, which it puts at roughly $0.40 per 1,000 tweets. Check the [actor page](https://apify.com/apidojo/tweet-scraper) and [Apify's pricing](https://apify.com/pricing) for current terms. The README does not promise complete or fresh results, since they are whatever the actor returns. Read [X's terms of service](https://x.com/tos) before deciding what to do with scraped data.

## Questions people ask

### Does it use the official X API?

No. It calls the Apify API and runs the `apidojo~tweet-scraper` actor, per the README and the authentication guide.

### Can it post tweets?

No. The agent guide says not to use it for official write access such as posting tweets or sending direct messages.

### Is there a similar tool for other sites?

Yes. The [YouTube CLI](https://spacecorps.tech/blog/youtube-cli-search-scrape-youtube-subtitles-rust.html) and the [web research CLIs](https://spacecorps.tech/blog/web-research-cli-exa-search-firecrawl-scrape-ai-agents.html) follow the same pattern.

## Try it

Read the [repository](https://github.com/SpaceCorps/Twitter-Cli), start from the [project site](https://spacecorps.github.io/Twitter-Cli/), and run `twitter agent-readme` after installing. More from SpaceCorps: the [game blog](https://play.spacecorps.tech/blog/), the [engine blog](https://space3d.dev/blog/) and the other [command-line tools](https://spacecorps.tech/#open-source).

## More from the blog

-   [rux: Rust Toolchain Manager With a Shared Build Cache](https://spacecorps.tech/blog/rux-rust-toolchain-manager-shared-build-store-cli.html)
-   [Product Hunt CLI: Search and Scrape Launches in Rust](https://spacecorps.tech/blog/producthunt-cli-search-scrape-launches-topics-rust.html)
-   [Tic CLI: Swedish Company Lookup from the Terminal](https://spacecorps.tech/blog/tic-cli-swedish-company-lookup-beneficial-owners-rust-ai-agents.html)
-   [Samsung Art Mode CLI: Control The Frame TV in Rust](https://spacecorps.tech/blog/samsung-artmode-cli-rust-control-frame-tv-art-mode.html)

- [HeyReach CLI: LinkedIn Outreach from the Terminal](https://spacecorps.tech/blog/heyreach-cli-linkedin-outreach-campaigns-leads-rust.html)
- [LinkedIn CLI: Fetch Profiles and Posts in Rust](https://spacecorps.tech/blog/linkedin-cli-scrape-profiles-posts-rust.html)
