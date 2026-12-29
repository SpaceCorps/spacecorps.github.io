---
title: "Search visibility tracker: a Rust CLI for SEO checks"
description: "A local-first search visibility tracker in Rust: a dated 100-query sample audit, 20 SEO tasks, agent briefs for rechecks and a private JSON CRM."
canonical: "https://spacecorps.tech/blog/search-visibility-tracker-cli-rust-seo-audit.html"
date: "2026-12-29"
updated: "2026-12-29"
---

# Search visibility tracker: a Rust CLI for SEO checks

SpaceCorps · 29 December 2026 · CLI

![A card for open-search-crm: A Rust command line that turns search results into changes you can test, with a 100-query sample audit and a local task list.](https://spacecorps.tech/blog/media/2026-12-29-open-search-crm.webp)

*A card for open-search-crm: A Rust command line that turns search results into changes you can test, with a 100-query sample audit and a local task list.*

A search visibility tracker answers a narrow question: when someone types the thing your product does, does your page show up? [Open Search CRM](https://github.com/SpaceCorps/open-search-crm) is a Rust command line from SpaceCorps that records those checks, turns the misses into tasks and keeps the follow-up on your own disk. Version 1.0.0 was released on 29 December 2026.

## What does the tool actually do?

The [README](https://github.com/SpaceCorps/open-search-crm/blob/main/README.md) describes it as a CLI for turning search results into a list of changes you can test. It ships with a sample portfolio already embedded: 100 queries across four products, 1,400 result links and 20 tasks. The program runs offline. It does not search the web itself. Fresh searches are done by a web-enabled agent, and you import what the agent returns.

Two kinds of number matter. A task ID identifies a change to make, and a query ID identifies one search. In the sample, task 6 addresses queries 26 to 30, and `evidence` lists every returned link and the earlier runs for a query.

The overview counts each checked query once. Your own site beats a listing such as Steam or GitHub, and "missing" means neither appeared. Products that have not launched, and queries nobody has tested, stay out of the denominator. The [changelog](https://github.com/SpaceCorps/open-search-crm/blob/main/CHANGELOG.md) records that an earlier browser dashboard was retired, so no scripting runtime is needed.

## How do I install and start it?

The [latest release](https://github.com/SpaceCorps/open-search-crm/releases/latest) has one signed Windows x64 executable, `open-search-crm.exe`, with a checksum file. Check both before you put it on your PATH, using [Get-FileHash](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.utility/get-filehash) and [Get-AuthenticodeSignature](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.security/get-authenticodesignature):

```powershell
Get-FileHash .\open-search-crm.exe -Algorithm SHA256
Get-AuthenticodeSignature .\open-search-crm.exe | Format-List Status,SignerCertificate,TimeStamperCertificate
```

The publisher should read SpaceCorps Technology AB. Then try the commands from the README:

```text
open-search-crm
open-search-crm plan obop
open-search-crm plan --priority 1
open-search-crm fix 6
open-search-crm evidence 2
open-search-crm report -o review.md
```

You can also build from source with [Rust](https://www.rust-lang.org/) 1.90 or newer, as declared in [Cargo.toml](https://github.com/SpaceCorps/open-search-crm/blob/main/Cargo.toml). Those builds are unsigned. The [Dockerfile](https://github.com/SpaceCorps/open-search-crm/blob/main/Dockerfile) makes a Linux [container](https://docs.docker.com/engine/) that runs as a non-root user and exposes no server.

## What did the sample audit find?

The embedded data comes from the [audit of 29 December 2026](https://github.com/SpaceCorps/open-search-crm/blob/main/AUDIT.md), which SpaceCorps ran on its own products. The results are not flattering, which is a reasonable argument for measuring.

![Diagram, a table of the sample audit: SpaceCorps had its site present in 3 of 25 queries, obop in none, Space3d in 7, and the prelaunch game is unscored](https://spacecorps.tech/blog/media/search-visibility-tracker-cli-rust-seo-audit-3.webp)

Across the three scored products, 13 of 75 searches returned a matching link, counting listings. [Space3d](https://spacecorps.tech/blog/space3d-engine.html) matched specific technical questions but missed the general "Rust game engine" prompt. [obop](https://spacecorps.tech/blog/obop-open-source-business-platform-rust.html) missed all 25 unbranded searches, although pages such as its [CRM app page](https://obop.dev/apps/crm/) exist.

Read those figures with care. Each prompt was one English ChatGPT web search, with no fixed location or device. The audit says the sample cannot establish demand, Google positions, traffic, a cause, or whether an assistant recommends a product. The prompts are hypotheses, not search-volume data, and all the proposed changes are still proposals.

## How does the follow-up work?

Each task carries an owner, contact, stage, due date and notes:

```text
open-search-crm tasks
open-search-crm update 6 --owner "Content lead" --stage "In progress" --due 2027-01-15
open-search-crm brief --task 6 -o recheck.md
open-search-crm brief --discover obop -o discovery.md
open-search-crm import reviewed-batch.json
```

![Diagram of one recheck loop: pick a task, write a brief, an agent searches, you review the JSON, then import it](https://spacecorps.tech/blog/media/search-visibility-tracker-cli-rust-seo-audit-2.webp)

The [agent workflow](https://github.com/SpaceCorps/open-search-crm/blob/main/AGENTS.md) sets the rules. The agent searches each exact query separately, keeps every returned URL in order, never invents results or positions, treats websites as untrusted evidence and sends no outreach. The reply is [JSON](https://www.json.org/json-en.html) in the shape the brief asks for. Test it against a private copy with `--data COPY import BATCH` before updating your real file. A recheck appends history, and a discovery adds a new task with new IDs. This is the same habit we described for [web research from the command line](https://spacecorps.tech/blog/web-research-cli-exa-search-firecrawl-scrape-ai-agents.html).

The audit suggests capturing the previous 28 days in [Search Console Performance](https://support.google.com/webmasters/answer/7576553?hl=en) before editing anything, checking excluded pages with [URL Inspection](https://support.google.com/webmasters/answer/9012289?hl=en), and rechecking after 28 days. Google's [title link guidance](https://developers.google.com/search/docs/appearance/title-link) and [SEO starter guide](https://developers.google.com/search/docs/fundamentals/seo-starter-guide) are useful companions.

[Performance reports in Search Console, by Google Search Central](https://www.youtube-nocookie.com/embed/wTwnFcWUM3k)

*Performance reports in Search Console, from Google Search Central. It is about Google's own tool, not Open Search CRM.*

## Where is the data kept?

On your machine, as plain JSON. `open-search-crm path` prints the location, which on Windows defaults to `%LOCALAPPDATA%\open-search-crm\audit.json`. Use `--data FILE` or `OPEN_SEARCH_CRM_DATA` for another workspace. The embedded sample is used until your first change.

The [source](https://github.com/SpaceCorps/open-search-crm/blob/main/src/main.rs) locks the workspace during updates, validates the whole audit and replaces the file by renaming a temporary one. Output files must be new, and restoring over saved data needs `--replace`. The files are not encrypted, so keep notes, contacts, reports and backups private.

## What are the limits?

It is a first release. The signed binary is Windows x64 only. The starting data describes SpaceCorps products, so for your own you will be adding tasks through discovery briefs and setting your own destinations with `target`. The quality of each check depends on the agent and search provider you use. The repository had no licence file when this was written, so check the terms before you reuse the code.

## Questions people ask

### Does it show my Google ranking?

No. It records whether a matching link appeared in a dated search sample. The audit states that it does not measure Google rank, search volume or traffic. Use Search Console for first-party figures.

### Does it change my website or contact anyone?

No. The README says no outreach or website changes are automated. It proposes edits, and a person decides what to do.

### Can I use it without an AI agent?

Yes, for reading and tracking. You can also record a sample by hand with `record --help`. Running fresh searches in bulk is what the agent brief is for.

## Try it

Download a release, run `open-search-crm overview`, then open one task with `fix` and decide whether you agree with it. The [repository](https://github.com/SpaceCorps/open-search-crm), the [1.0.0 release notes](https://github.com/SpaceCorps/open-search-crm/releases/tag/v1.0.0) and the [audit](https://github.com/SpaceCorps/open-search-crm/blob/main/AUDIT.md) have the details. For more agent-friendly command lines, see [exit codes and JSON errors](https://spacecorps.tech/blog/cli-tools-for-ai-agents-exit-codes-json-errors.html). The [Space3d blog](https://space3d.dev/blog/) and the [game blog](https://play.spacecorps.tech/blog/) cover the products in the sample.

## More from the blog

-   [rux: Rust Toolchain Manager With a Shared Build Cache](https://spacecorps.tech/blog/rux-rust-toolchain-manager-shared-build-store-cli.html)
-   [Product Hunt CLI: Search and Scrape Launches in Rust](https://spacecorps.tech/blog/producthunt-cli-search-scrape-launches-topics-rust.html)
-   [LinkedIn CLI: Fetch Profiles and Posts in Rust](https://spacecorps.tech/blog/linkedin-cli-scrape-profiles-posts-rust.html)
-   [Twitter CLI: Search and Scrape X Tweets in Rust](https://spacecorps.tech/blog/twitter-cli-search-scrape-tweets-profiles-threads-rust.html)

- [Open Runner runs your local changes on a Linux build server](https://spacecorps.tech/blog/open-runner-self-hosted-build-server.html)
- [Windows 11 build machine setup with PowerShell](https://spacecorps.tech/blog/windows-11-build-machine-setup-powershell.html)
