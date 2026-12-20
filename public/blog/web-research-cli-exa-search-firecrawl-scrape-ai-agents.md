---
title: "Web Research from the Shell with exa and firecrawl"
description: "A terminal research workflow for people and AI agents: search and answer with the exa CLI, then scrape, map and crawl pages with the firecrawl CLI, both in Rust."
canonical: "https://spacecorps.tech/blog/web-research-cli-exa-search-firecrawl-scrape-ai-agents.html"
date: "2026-12-15"
updated: "2026-12-15"
---

# Web Research from the Shell with exa and firecrawl

SpaceCorps · 15 December 2026 · How-to

![A card for Firecrawl-Cli: search with exa, read with firecrawl, a research workflow from the shell with YAML output, --json for agents and stable error codes](https://spacecorps.tech/blog/media/2026-12-15-web-research-firecrawl-exa.webp)

*A card for Firecrawl-Cli: search with exa, read with firecrawl, a research workflow from the shell with YAML output, --json for agents and stable error codes*

Web research from the shell takes two steps: find the right pages, then read them. SpaceCorps publishes a Rust command-line tool for each step, [exa](https://github.com/SpaceCorps/Exa-Cli) for AI-powered search and answers on the [Exa](https://exa.ai) API, and [firecrawl](https://github.com/SpaceCorps/Firecrawl-Cli) for scraping, mapping and crawling on the [Firecrawl](https://firecrawl.dev) API. This how-to shows a loop that uses both, with every command taken from their READMEs. Both are at v1.0.0, released on 24 September 2026, and both are MIT licensed.

![The project card of the firecrawl CLI from the repository's docs folder, showing its commands and version 1.0.0](https://spacecorps.tech/blog/media/web-research-cli-exa-search-firecrawl-scrape-ai-agents-2.webp)

The picture is the repository's `og-image.png`, not a screenshot of a research session. It lists the firecrawl commands: `scrape`, `crawl`, `map`, `search`, `login`, `accounts` and `agent-readme`.

## Why use two tools for one research loop?

Each API does one thing well. The exa README describes the Exa API as neural web search and content retrieval, and the firecrawl README describes the Firecrawl v2 API as scraping, crawling, mapping and search. Search tells you which URLs matter; scraping turns a URL into clean markdown. Using both from a terminal means an AI agent, or you, can chain them in a script with no browser. Both tools ship with the same conventions: YAML on stdout, `--json` for machines, keys in the OS keystore, and an `agent-readme` command. They started as .NET prototypes by Niels Bosma, [Exa.Console](https://github.com/nielsbosma/Exa.Console) and [Firecrawl.Console](https://github.com/nielsbosma/Firecrawl.Console), and were rebuilt in Rust.

![A diagram of the research loop: exa search, choose URLs, firecrawl scrape or map or crawl, with the conventions both tools share, drawn for this article](https://spacecorps.tech/blog/media/web-research-cli-exa-search-firecrawl-scrape-ai-agents-3.webp)

This is a diagram drawn for this article from the two READMEs. It is not a screenshot.

## How do I install them and add API keys?

Both READMEs give the same source install, and pre-built archives for macOS, Linux and Windows are on each releases page ([exa](https://github.com/SpaceCorps/Exa-Cli/releases/latest), [firecrawl](https://github.com/SpaceCorps/Firecrawl-Cli/releases/latest)):

```bash
cargo install --git https://github.com/SpaceCorps/Exa-Cli --locked
cargo install --git https://github.com/SpaceCorps/Firecrawl-Cli --locked
```

You need an account with each service. `exa login` opens the Exa dashboard, asks for the key without echo, verifies it and stores it in the OS keystore; `firecrawl login` does the same for Firecrawl. In scripts, use the environment variables the READMEs name, `EXA_API_KEY` and `FIRECRAWL_API_KEY`, or pipe a key in:

```bash
printf %s "$EXA_API_KEY" | exa accounts add ci --api-key-stdin
```

Both services have their own pricing and credits, which this post does not cover; see the [Exa docs](https://docs.exa.ai) and the [Firecrawl docs](https://docs.firecrawl.dev). The firecrawl README says `firecrawl accounts test` shows your credit balance.

## How do I search with exa?

`exa search` takes a natural-language query. The README's examples show the options that matter for research:

```bash
exa search "AI regulation updates" --category news --start-date 2025-01-01 --num 20
exa search "react state management" --include-domains "github.com,dev.to" --text
exa search "frontier AI models comparison" --type deep --summary
```

`--category` accepts `company`, `people`, `news`, `research paper`, `personal site` and `financial report`. `--highlights` returns query-relevant excerpts, `--text` returns full page text as markdown, and `--summary` returns an LLM summary. `--type` runs from `fast` and `instant` to `deep` and `deep-reasoning`. For a direct question, `exa answer "How does transformer attention work?"` returns an answer grounded in web citations, and `exa find-similar` takes a URL and returns related pages. The README adds that `exa contents` needs at least one of `--text`, `--highlights` or `--summary`.

## How do I read the pages with firecrawl?

Take a URL from the search results and hand it to firecrawl. A single page is one command:

```bash
firecrawl scrape https://example.com --formats markdown
```

To see what else a site has, `firecrawl map` discovers URLs and can rank them against a query, and `firecrawl crawl` runs an asynchronous multi-page job:

```bash
firecrawl map https://example.com --search "blog" --limit 50
firecrawl crawl start https://docs.rs/clap --limit 100 --max-depth 2
firecrawl crawl status <ID> --json
firecrawl crawl cancel <ID>
```

`firecrawl search "Rust 2024 edition features" --limit 5 --formats markdown` searches and extracts in one call. If you run a self-hosted Firecrawl instance, the README says to set `FIRECRAWL_API_URL`. A crawl job runs on the service and uses credits, so start with a small `--limit`. This video is a third-party walkthrough of the Firecrawl service itself:

[Firecrawl Complete Tutorial, by Vivek Pol](https://www.youtube-nocookie.com/embed/rmYEVTtxWRc)

*Firecrawl Complete Tutorial, by Vivek Pol. A third-party video about the service, not about these CLIs.*

## How do I wire it into an agent loop?

Both tools print YAML by default and raw JSON with `--json`, so a script can chain them. The exa README shows the pattern with jq:

```bash
exa search "quantum computing" --json | jq '.results[].url'
```

From there the loop is: take the URLs, run `firecrawl scrape` on the ones worth reading, and feed the markdown to the agent. For the agent itself, `exa agent-readme` and `firecrawl agent-readme` print an embedded manual, and `--json` prints it as structured data. Errors go to stderr as a JSON envelope with an exit code from 0 to 7: 2 is a network failure, 3 is a rejected key, 4 is not found, 5 is rate limiting or exhausted credits (in the exa README, an upstream HTTP 429), 6 is invalid input and 7 is no account. The exa README advises retrying a network failure once with backoff and never retrying `auth_required`. Each project also publishes `llms.txt` guidance on its site, for example [Exa's](https://spacecorps.github.io/Exa-Cli/llms.txt).

## What are the limits?

The READMEs claim 1 to 3 ms startup; that is the projects' figure, not measured here. Both are v1.0.0 tools wrapping paid third-party APIs, so results, freshness and limits are whatever Exa and Firecrawl return. Neither README describes writing to the web; they are read-only research tools. For community sources, SpaceCorps has similar tools: the [Stack Overflow CLI](https://spacecorps.tech/blog/stackoverflow-cli-search-scrape-questions-answers-rust.html) and the [Reddit CLI](https://spacecorps.tech/blog/reddit-cli-search-scrape-reddit-from-terminal.html), which follow the same YAML, `--json` and exit-code conventions.

## Questions people ask

### Do I need both tools?

No. exa alone finds pages and can return their text with `--text`; firecrawl alone scrapes, maps and crawls a site you already know. Together they cover search and extraction.

### Can the output go straight into jq?

Yes. Add `--json`, as in `exa search "quantum computing" --json | jq '.results[].url'`.

### Does firecrawl work with a self-hosted server?

The README says to set `FIRECRAWL_API_URL` to use a self-hosted Firecrawl instance.

## Try it

Start with the [exa repository](https://github.com/SpaceCorps/Exa-Cli) and the [firecrawl repository](https://github.com/SpaceCorps/Firecrawl-Cli), and read both project sites: [exa](https://spacecorps.github.io/Exa-Cli/) and [firecrawl](https://spacecorps.github.io/Firecrawl-Cli/). More from SpaceCorps: the [game blog](https://play.spacecorps.tech/blog/) and the [engine blog](https://space3d.dev/blog/).

## More from the blog

-   [Deploy from the Terminal: Spaceship, Cloudflare, Sliplane](https://spacecorps.tech/blog/deploy-workflow-cloudflare-sliplane-spaceship.html)
-   [Tic CLI: Swedish Company Lookup from the Terminal](https://spacecorps.tech/blog/tic-cli-swedish-company-lookup-beneficial-owners-rust-ai-agents.html)
-   [Gilect: React WebGL Glass UI, Mirror Pattern](https://spacecorps.tech/blog/gilect-react-webgl-glass-ui-mirror-pattern-three-fiber.html)
-   [Accessible React Forms: Field, Password, Time Input](https://spacecorps.tech/blog/react-accessible-forms-field-password-time-input-spacecorps.html)

- [Sliplane CLI Changelog: v1.0.0 to v1.4.0](https://spacecorps.tech/blog/sliplane-cli-changelog-v1-0-to-v1-4-autoscaling-ssh.html)
- [Storage CLI: Share a Folder as an Azure SAS Link](https://spacecorps.tech/blog/storage-cli-azure-blob-sas-link-share-folder-rust.html)
