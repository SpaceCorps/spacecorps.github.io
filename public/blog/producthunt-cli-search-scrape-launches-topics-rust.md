---
title: "Product Hunt CLI: Search and Scrape Launches in Rust"
description: "A Rust Product Hunt CLI that searches launches and scrapes topics through Apify, with YAML or JSON output and stable exit codes for AI agents."
canonical: "https://spacecorps.tech/blog/producthunt-cli-search-scrape-launches-topics-rust.html"
date: "2026-12-22"
updated: "2026-12-22"
---

# Product Hunt CLI: Search and Scrape Launches in Rust

SpaceCorps · 22 December 2026 · CLI

![A card for Producthunt-Cli: A native Rust CLI and agent interface for searching and scraping Product Hunt launches, products and topics via Apify, with --json output. MIT.](https://spacecorps.tech/blog/media/2026-12-22-producthunt-cli.webp)

*A card for Producthunt-Cli: A native Rust CLI and agent interface for searching and scraping Product Hunt launches, products and topics via Apify, with --json output. MIT.*

The Product Hunt CLI searches Product Hunt and scrapes launch pages, topics and collections from a terminal or an AI agent. It is a native Rust binary named `producthunt`, and it gets the data by running the `cloud9_ai/producthunt-scraper` actor on [Apify](https://apify.com), according to the [README](https://github.com/SpaceCorps/Producthunt-Cli/blob/main/README.md) and the [authentication guide](https://spacecorps.github.io/Producthunt-Cli/auth.md). The first stable release is [v1.0.0](https://github.com/SpaceCorps/Producthunt-Cli/releases/tag/v1.0.0) from 24 September 2026, and the code is at [SpaceCorps/Producthunt-Cli](https://github.com/SpaceCorps/Producthunt-Cli) under the MIT licence.

![The project card for the Product Hunt CLI from the repository's docs folder, showing its help and version output](https://spacecorps.tech/blog/media/producthunt-cli-search-scrape-launches-topics-rust-2.webp)

This is the `og-image.png` from the repository's `docs` folder, the card of the [project site](https://spacecorps.github.io/Producthunt-Cli/). It is the project's own artwork, not a screenshot of a search.

## What can the Product Hunt CLI do?

Two commands fetch data, and the rest manage identity and credentials:

-   `producthunt search "<query>"` searches products, launches, categories or keywords. It takes `--max` (default 10), `--sort` (`popular`, the default, or `newest`) and `--time-frame` (`today`, `this-week`, `this-month` or `all-time`).
-   `producthunt scrape "<url>"` scrapes a product post, launch page, topic or collection URL. `--max` also defaults to 10.
-   `producthunt me` shows the Apify user behind your token.
-   `producthunt login` and `producthunt accounts` store, list, test and remove named tokens.
-   `producthunt agent-readme` prints the embedded operating manual.

The [agent guide](https://spacecorps.github.io/Producthunt-Cli/llms.txt) says the scraper extracts descriptions, links, maker details, media and vote counts from product pages. It also states what the tool is not for: upvoting or posting comments, because the actor is read-only, and calling Product Hunt's private GraphQL endpoints without an Apify token.

The project began as a .NET prototype, [Producthunt.Console](https://github.com/nielsbosma/Producthunt.Console) by Niels Bosma, and was rewritten in Rust.

## How do I install it?

With a Rust toolchain that supports the 2024 edition (the README badge says 1.89 or newer), one [Cargo](https://doc.rust-lang.org/cargo/getting-started/installation.html) command builds it from source:

```bash
cargo install --git https://github.com/SpaceCorps/Producthunt-Cli --locked
```

Pre-built binaries are on the [releases page](https://github.com/SpaceCorps/Producthunt-Cli/releases) for Apple Silicon and Intel macOS, static musl Linux on x86\_64 and aarch64, and x64 Windows. The README puts the binary at about 5 to 8 MB with a start time of 1 to 3 ms and no .NET, Node.js or Python runtime. Those are the project's own figures; this post did not measure them.

## How does authentication work?

You need an Apify account and an API token from the [Apify Console integrations page](https://console.apify.com/account/integrations). The README shows these routes:

```bash
# Interactive: opens the browser and stores the token in the OS keystore
producthunt login work

# Scripts and CI: read the token from stdin
printf %s "$APIFY_TOKEN" | producthunt accounts add work --api-key-stdin

# Or use the environment variable
export APIFY_TOKEN="apify_api_..."
```

The login flow checks the token with a live request before saving it. Storage is the macOS Keychain, Windows DPAPI or the Linux Secret Service, and a plaintext file is strictly opt-in. `--account <name>` selects a stored token, `--api-key` passes one for a single call, and `producthunt accounts list --check` verifies every account against the live API.

## How do I search launches and scrape topics?

These examples come from the README:

```bash
producthunt search "AI coding"
producthunt search "developer tools" --sort popular --max 20
producthunt search "database" --sort newest --time-frame this-month --account work
producthunt search "robotics" --json | jq '.[].name'
producthunt scrape "https://www.producthunt.com/topics/artificial-intelligence" --max 30
producthunt scrape "https://www.producthunt.com/posts/cursor" --json
```

Output is YAML by default and JSON with `--json`, which pipes into [jq](https://jqlang.github.io/jq/). The agent guide warns that a search or scrape runs synchronously and typically takes 30 to 60 seconds, so give scripts a generous timeout.

![A diagram of how a producthunt command reaches Product Hunt data through the CLI and an Apify actor, drawn for this article](https://spacecorps.tech/blog/media/producthunt-cli-search-scrape-launches-topics-rust-3.webp)

This is a diagram of what the docs describe, not a screenshot.

For background on the service underneath, this third-party video walks through using Apify actors in general:

[Scrape Anything with Apify and n8n (Step-by-Step Guide), by Chase AI](https://www.youtube-nocookie.com/embed/4OhrZFQ2ZQE)

*Scrape Anything with Apify & n8n, by Chase AI. A third-party video about Apify, not about this CLI.*

## How does it work with AI agents?

Every failure prints a structured envelope to `stderr` with `error`, `code`, `detail` and `remediation` fields, and exits with a stable number. The README tells an agent what to do with each:

| Exit code | Name | Agent action |
| :-- | :-- | :-- |
| 0 | ok | Parse stdout |
| 2 | network | Retry once |
| 3 | auth\_required | Show the remediation to a human |
| 4 | not\_found | Do not retry |
| 5 | rate\_limited | Back off, then retry |
| 6 | invalid\_input | Fix the arguments |
| 7 | no\_account | List accounts |

Code 1 covers unclassified failures. The full manual is in [llms-full.txt](https://spacecorps.github.io/Producthunt-Cli/llms-full.txt), and contributor notes are in [AGENTS.md](https://github.com/SpaceCorps/Producthunt-Cli/blob/main/AGENTS.md), including how to test with a throwaway config directory. The same conventions run through the [Reddit CLI](https://spacecorps.tech/blog/reddit-cli-search-scrape-reddit-from-terminal.html), the [Twitter CLI](https://spacecorps.tech/blog/twitter-cli-search-scrape-tweets-profiles-threads-rust.html) and the [LinkedIn CLI](https://spacecorps.tech/blog/linkedin-cli-scrape-profiles-posts-rust.html).

## What does it cost, and what are the limits?

The CLI is free under the MIT licence. The [pricing page](https://spacecorps.github.io/Producthunt-Cli/pricing.md) says Apify bills actor runs separately, includes monthly prepaid credits on its free plan, and offers paid tiers for heavier use. Check [Apify's pricing](https://apify.com/pricing) and the [actor page](https://apify.com/cloud9_ai/producthunt-scraper) for current terms. Results are whatever the actor returns, and the docs make no promise about completeness or freshness. Read Product Hunt's terms before you decide what to do with scraped data, in particular maker details that identify people.

## Questions people ask

### Does it use the official Product Hunt API?

No. It calls the Apify API and runs a scraper actor, as the authentication guide describes.

### Can it upvote or comment?

No. The agent guide says the underlying actor is read-only.

### Do I need .NET to run it?

No. The original prototype was a .NET tool, while this release is a standalone native binary.

## Try it

Read the [repository](https://github.com/SpaceCorps/Producthunt-Cli), start at the [project site](https://spacecorps.github.io/Producthunt-Cli/), and run `producthunt agent-readme` after installing. More from SpaceCorps: the [web research CLIs](https://spacecorps.tech/blog/web-research-cli-exa-search-firecrawl-scrape-ai-agents.html), the [game blog](https://play.spacecorps.tech/blog/), the [engine blog](https://space3d.dev/blog/) and the other [command-line tools](https://spacecorps.tech/#open-source).

## More from the blog

-   [rux: Rust Toolchain Manager With a Shared Build Cache](https://spacecorps.tech/blog/rux-rust-toolchain-manager-shared-build-store-cli.html)
-   [Twitter CLI: Search and Scrape X Tweets in Rust](https://spacecorps.tech/blog/twitter-cli-search-scrape-tweets-profiles-threads-rust.html)
-   [HeyReach CLI: LinkedIn Outreach from the Terminal](https://spacecorps.tech/blog/heyreach-cli-linkedin-outreach-campaigns-leads-rust.html)
-   [Tic CLI: Swedish Company Lookup from the Terminal](https://spacecorps.tech/blog/tic-cli-swedish-company-lookup-beneficial-owners-rust-ai-agents.html)

- [LinkedIn CLI: Fetch Profiles and Posts in Rust](https://spacecorps.tech/blog/linkedin-cli-scrape-profiles-posts-rust.html)
- [Rutsa: A Mileage Log With Trips Kept on Your Phone](https://spacecorps.tech/blog/rutsa-mileage-log-app-encrypted-trips-on-phone.html)
