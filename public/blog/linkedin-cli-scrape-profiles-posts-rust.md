---
title: "LinkedIn CLI: Fetch Profiles and Posts in Rust | SpaceCorps Blog"
description: "A native Rust LinkedIn CLI that fetches profiles and extracts posts through Apify, with section filtering, JSON output and exit codes for agents."
canonical: "https://spacecorps.tech/blog/linkedin-cli-scrape-profiles-posts-rust.html"
date: "2026-12-22"
updated: "2026-12-22"
---

# LinkedIn CLI: Fetch Profiles and Posts in Rust

SpaceCorps · 22 December 2026 · CLI

![A card for Linkedin-Cli: A native Rust CLI and agent interface for fetching LinkedIn profiles and extracting posts via Apify, with --json output and stable exit codes. MIT.](https://spacecorps.tech/blog/media/2026-12-22-linkedin-cli.webp)

*A card for Linkedin-Cli: A native Rust CLI and agent interface for fetching LinkedIn profiles and extracting posts via Apify, with --json output and stable exit codes. MIT.*

The LinkedIn CLI fetches LinkedIn profiles and extracts posts from a terminal or an AI agent. It is a native Rust binary named `linkedin` that gets its data through [Apify](https://www.apify.com) actors, `harvestapi~linkedin-profile-scraper` for profiles and `supreme_coder~linkedin-post` for posts, according to the [README](https://github.com/SpaceCorps/Linkedin-Cli/blob/main/README.md). The first stable release is [v1.0.0](https://github.com/SpaceCorps/Linkedin-Cli/releases/tag/v1.0.0) from 24 September 2026, and the code is at [SpaceCorps/Linkedin-Cli](https://github.com/SpaceCorps/Linkedin-Cli) under the MIT licence.

![The project card for the LinkedIn CLI from the repository's docs folder, showing its help and version output](https://spacecorps.tech/blog/media/linkedin-cli-scrape-profiles-posts-rust-2.webp)

This is the `og-image.png` from the repository's `docs` folder, the card of the [project site](https://spacecorps.github.io/Linkedin-Cli/). It is the project's own artwork, not a screenshot of a profile.

## What can the LinkedIn CLI do?

The command set is small:

-   `linkedin profile <URL>` fetches a member profile.
-   `linkedin post <URL>` fetches posts from an activity, profile, company or search URL.
-   `linkedin me` shows the Apify user and token status.
-   `linkedin login` and `linkedin accounts` manage named tokens.
-   `linkedin agent-readme` prints the embedded manual for agents.

It reads data and does not send messages or run outreach. If you want campaigns and lead lists, that is a different tool with a different API: the [HeyReach CLI](https://spacecorps.tech/blog/heyreach-cli-linkedin-outreach-campaigns-leads-rust.html).

The project replaces an earlier .NET prototype by Niels Bosma. According to [AGENTS.md](https://github.com/SpaceCorps/Linkedin-Cli/blob/main/AGENTS.md), it keeps the `profile` and `post` syntax and section filtering and adds OS keystores, multi-account safety and structured errors.

The README names developers and autonomous AI workflows. In practice that means a script or an agent that already holds a LinkedIn URL and needs structured data back: a profile's experience and skills, or the recent posts of a company page. Because stdout carries only YAML or JSON and progress messages go to `stderr`, the result can be piped to another program without cleanup. The tool does not search for people by name: you give it URLs, including LinkedIn search URLs for the `post` command.

## How do I install it and sign in?

With a Rust toolchain, one [Cargo](https://doc.rust-lang.org/cargo/getting-started/installation.html) command builds it:

```bash
cargo install --git https://github.com/SpaceCorps/Linkedin-Cli --locked
```

The [latest release](https://github.com/SpaceCorps/Linkedin-Cli/releases/latest) also has archives for Apple Silicon and Intel macOS, x86\_64 and ARM64 Linux (static musl) and x64 Windows. Then create a token on the [Apify integrations page](https://console.apify.com/account/integrations) and choose one of these:

```bash
# Interactive login, stored in the OS keystore
linkedin login

# Environment variable
export APIFY_TOKEN=your-token-here

# Scripts: read the token from stdin, out of shell history
printf %s "$APIFY_TOKEN" | linkedin login work --api-key-stdin
```

The [authentication guide](https://spacecorps.github.io/Linkedin-Cli/auth.md) says login validates the key with a live request, then saves it to the macOS Keychain, Linux Secret Service or Windows DPAPI. With one stored account it is picked automatically; with several you must pass `--account <name>`, so one client's token is not used for another's job by accident.

## How do I fetch a profile without wasting tokens?

A full profile is long. The `--include` flag keeps only the sections you name, which the README pitches as a way to cut language model token use:

```bash
linkedin profile https://www.linkedin.com/in/satyanadella
linkedin profile https://www.linkedin.com/in/satyanadella --include experiences,skills,educations
linkedin profile https://www.linkedin.com/in/satyanadella --json | jq '.[0].skills'
```

The documented sections include `experiences`, `skills`, `educations`, `languages`, `projects`, `publications`, `patents`, `courses`, `organizations`, `interests` and `recommendations`, among others. The [full manual](https://spacecorps.github.io/Linkedin-Cli/llms-full.txt) says profile URLs are normalized to `https://www.linkedin.com/in/username`, so a link with tracking parameters works too. Output is YAML by default and JSON with `--json`, ready for [jq](https://jqlang.github.io/jq/).

## How do I extract posts?

```bash
linkedin post https://www.linkedin.com/feed/update/urn:li:activity:123456789 --limit 10
linkedin post https://www.linkedin.com/company/apple --since 2025-01-01 --no-deep
```

`--limit` caps the posts per source URL, `--since` keeps only newer posts, `--no-deep` skips the extra engagement details such as likes and comments, and `--raw` returns the actor's uncleaned output.

![A diagram of how a linkedin command reaches profile and post data through the CLI and Apify actors, drawn for this article](https://spacecorps.tech/blog/media/linkedin-cli-scrape-profiles-posts-rust-3.webp)

This is a diagram of what the docs describe, not a screenshot. A third-party video shows the Apify side of profile scraping without code:

[How to Scrape LinkedIn Profiles Using Apify (No Code Tutorial), by Pinnacle Automations](https://www.youtube-nocookie.com/embed/kwiCs6-uU7Q)

*How to scrape LinkedIn profiles with Apify, by Pinnacle Automations. A third-party video that does not use this CLI, and may use a different actor.*

## How does it work with AI agents?

The README asks agents to start with `linkedin agent-readme --json`, which returns tool metadata, operating rules and the error mapping without a network call. Standard output carries only data, and errors go to `stderr` as an envelope with a `remediation` command. The [agent guide](https://spacecorps.github.io/Linkedin-Cli/llms.txt) lists stable exit codes:

| Exit code | Name | Meaning |
| :-- | :-- | :-- |
| 0 | ok | Success |
| 1 | error | Unclassified error |
| 2 | network | Timeout or Apify server error, retry once |
| 3 | auth\_required | Invalid or missing token |
| 4 | not\_found | Resource not found |
| 5 | rate\_limited | Back off before retrying |
| 6 | invalid\_input | Malformed URL or argument |
| 7 | no\_account | Several accounts, pass `--account` |

The sibling [Product Hunt CLI](https://spacecorps.tech/blog/producthunt-cli-search-scrape-launches-topics-rust.html), [TikTok CLI](https://spacecorps.tech/blog/tiktok-cli-scrape-tiktok-profiles-hashtags-rust.html) and [YouTube CLI](https://spacecorps.tech/blog/youtube-cli-search-scrape-youtube-subtitles-rust.html) use the same style of interface.

## What does it cost, and what should I check first?

The CLI is free. The [pricing page](https://spacecorps.github.io/Linkedin-Cli/pricing.md) says actor runs use Apify credits, that Apify has a recurring free allowance, and that SpaceCorps is not affiliated with Apify and takes no fee. See [Apify pricing](https://apify.com/pricing) and the [profile actor](https://apify.com/harvestapi/linkedin-profile-scraper) and [post actor](https://apify.com/supreme_coder/linkedin-post) pages for current terms.

Profiles and posts are personal data. Read the [LinkedIn User Agreement](https://www.linkedin.com/legal/user-agreement), and check the privacy law that applies to you, before collecting or storing anything about other people.

## Questions people ask

### Does it use the official LinkedIn API?

No. It runs Apify scraper actors with your Apify token, as the README describes.

### Can it send connection requests or messages?

No such command exists in the command reference. It fetches profiles and posts.

### Do I need an Apify account?

Yes. Every data command needs an Apify API token, from the keystore, the environment or `--api-key`.

## Try it

Read the [repository](https://github.com/SpaceCorps/Linkedin-Cli), start at the [project site](https://spacecorps.github.io/Linkedin-Cli/), and run `linkedin agent-readme` after installing. More from SpaceCorps: the [game blog](https://play.spacecorps.tech/blog/), the [engine blog](https://space3d.dev/blog/) and the other [command-line tools](https://spacecorps.tech/#open-source).

## More from the blog

-   [rux: Rust Toolchain Manager With a Shared Build Cache](https://spacecorps.tech/blog/rux-rust-toolchain-manager-shared-build-store-cli.html)
-   [HeyReach CLI: LinkedIn Outreach from the Terminal](https://spacecorps.tech/blog/heyreach-cli-linkedin-outreach-campaigns-leads-rust.html)
-   [Tic CLI: Swedish Company Lookup from the Terminal](https://spacecorps.tech/blog/tic-cli-swedish-company-lookup-beneficial-owners-rust-ai-agents.html)
-   [Samsung Art Mode CLI: Control The Frame TV in Rust](https://spacecorps.tech/blog/samsung-artmode-cli-rust-control-frame-tv-art-mode.html)

- [Twitter CLI: Search and Scrape X Tweets in Rust](https://spacecorps.tech/blog/twitter-cli-search-scrape-tweets-profiles-threads-rust.html)
- [Product Hunt CLI: Search and Scrape Launches in Rust](https://spacecorps.tech/blog/producthunt-cli-search-scrape-launches-topics-rust.html)
