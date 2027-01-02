---
title: "Spaceship CLI: Domains, DNS and Hosting from a Terminal"
description: "A native Rust CLI for the Spaceship API: check and register domains, edit DNS records, manage SellerHub listings and Hyperlift apps, with JSON output."
canonical: "https://spacecorps.tech/blog/spaceship-cli-domains-dns-hosting-rust.html"
date: "2026-12-05"
updated: "2027-01-02"
---

# Spaceship CLI: Domains, DNS and Hosting from a Terminal

SpaceCorps · 5 December 2026 · CLI

![A card for Spaceship-Cli: a native Rust CLI and agent interface for the Spaceship domain registrar, DNS and hosting API, MIT licensed](https://spacecorps.tech/blog/media/2026-12-05-spaceship-cli.webp)

*A card for Spaceship-Cli: a native Rust CLI and agent interface for the Spaceship domain registrar, DNS and hosting API, MIT licensed*

The Spaceship CLI is a native Rust command-line tool for the [Spaceship API](https://docs.spaceship.dev/): you check and register domains, edit DNS records, manage contacts, work with SellerHub listings and run Hyperlift applications from the terminal. It is built for developers and for AI agents, with YAML or JSON output, and it started as a .NET prototype by Niels Bosma that SpaceCorps ported to Rust. It is at version 1.0.0 and MIT licensed. This is the SpaceCorps client for the provider's API, not the domain registrar itself.

## Install Spaceship CLI

[Download SpaceCorps' Spaceship CLI v1.0.0 release](https://github.com/SpaceCorps/Spaceship-Cli/releases/tag/v1.0.0) for Windows x64, macOS Apple silicon or Intel, or Linux x64 and Arm64 (musl). Select the archive for your platform and compare its SHA-256 with the digest shown beside that asset on the release page.

If you already have Rust and Cargo, the [repository installation guide](https://github.com/SpaceCorps/Spaceship-Cli#installation) also documents building from source:

```bash
cargo install --git https://github.com/SpaceCorps/Spaceship-Cli --locked
```

![The Spaceship CLI documentation site: a native Rust CLI for the Spaceship domain registrar, DNS and hosting API with the install command](https://spacecorps.tech/blog/media/spaceship-cli-domains-dns-hosting-rust-2.webp)

The screenshot is the project's [documentation site](https://spacecorps.github.io/Spaceship-Cli/).

## What does the Spaceship CLI cover?

The [README](https://github.com/SpaceCorps/Spaceship-Cli/blob/main/README.md) has a long command table in five groups. `spaceship domains` covers list, get, availability checks (single, or a batch of up to 20), register, renew, restore, delete, auto-renewal, nameservers, contacts, privacy, email protection, transfer authorisation codes, transfer status and lock, and personal nameservers (glue records). `spaceship dns` lists, saves and deletes records. `spaceship contacts` stores contact details and registry-specific attributes. `spaceship sellerhub` handles listings, checkout links, ownership verification, sold domains and SafePay transactions. `spaceship hyperlift` lists applications, triggers builds, reads build and runtime logs, queries metrics, restarts or scales an app and gets or sets its environment variables. A [domain registrar](https://en.wikipedia.org/wiki/Domain_name_registrar) is the company that holds your domain registration, and [spaceship.com](https://www.spaceship.com) is Spaceship's own site. Domain registration, renewal, restore and transfer are asynchronous, so you poll the returned operation with `spaceship operations get <id>`.

## How do I authenticate?

Spaceship's API needs both an API key and an API secret, sent as `X-API-Key` and `X-API-Secret`. The README offers three ways, with the OS keystore recommended (macOS Keychain, Windows DPAPI or Linux Secret Service):

```bash
spaceship login
spaceship accounts add work --api-key "your-key" --api-secret "your-secret"
spaceship domains list -a work
```

You can also export `SPACESHIP_API_KEY` and `SPACESHIP_API_SECRET`, or pass `--api-key` and `--api-secret` on a single command. Each endpoint family needs its own API key scope, such as `domains:read`, `dnsrecords:write`, `sellerhub:read` or `hyperlift:execute`, and a missing scope comes back as HTTP 403 with the `auth_required` code. A third-party walkthrough of buying a domain at Spaceship in the video below shows the service side of the story.

[How to Buy a Domain on Spaceship in 2026, by TheFigCo](https://www.youtube-nocookie.com/embed/r1QAbnMiwNQ)

*How to Buy a Domain on Spaceship in 2026, by TheFigCo. A third-party tutorial for the web dashboard, not made by SpaceCorps.*

## How do I check, register and manage domains?

The README's examples:

```bash
spaceship domains list --take 10
spaceship domains check example.com
spaceship domains check-batch "example.com,example.net,example.org"
spaceship domains register example.com --registrant <contact-id> --years 1
spaceship operations get <asyncOperationId>
```

`register`, `renew` and `delete` change the account and cost money or remove a domain, so treat them as commands to run on purpose, especially when an agent is driving. The `example.com` names here are placeholders.

## How do I edit DNS records?

```bash
spaceship dns list example.com
spaceship dns list example.com --type CNAME
spaceship dns list example.com --name www
spaceship dns save example.com --file records.json
echo '[{"name":"www","type":"CNAME","cname":"example.com"}]' | spaceship dns delete example.com
```

`dns list` pages through the whole zone and filters locally by type or name. `dns save` adds records or updates TTLs from a JSON file or from standard input, and `dns delete` removes them the same way. The llms.txt manual lists the supported record types: A, AAAA, CNAME, MX, TXT, SRV, CAA, NS, ALIAS, HTTPS, SVCB and TLSA. Our [Loopia CLI post](https://spacecorps.tech/blog/loopia-cli-dns-records-rust.html) covers the equivalent for a different registrar.

![The Spaceship CLI project card from its repository, showing a terminal window with the spaceship command and its subcommands](https://spacecorps.tech/blog/media/spaceship-cli-domains-dns-hosting-rust-3.webp)

The card above is the `og-image.png` from the repository's `docs` folder.

## What does the output look like for scripts and agents?

YAML is the default, because it is compact and readable. `--json` or `--format json` gives JSON for pipelines such as `spaceship domains list --json | jq '.items[] | .name'` ([jq](https://jqlang.github.io/jq/)), and `--verbose` prints the HTTP method, URL and status to stderr. Failures are structured too, with an `error`, a `code` and a `detail`, and the exit codes are 0 success, 1 general error, 2 network or server error (retry once), 3 `auth_required`, 4 `not_found`, 5 `rate_limited`, 6 `invalid_input` and 7 `no_account`. `spaceship agent-readme` prints the operating manual, the repository ships an `opencli.yaml` description of the commands, and the site publishes an [llms.txt](https://spacecorps.github.io/Spaceship-Cli/llms.txt). Contributors should read [AGENTS.md](https://github.com/SpaceCorps/Spaceship-Cli/blob/main/AGENTS.md).

## What are SellerHub and Hyperlift?

They are two Spaceship products that the API exposes, and the CLI mirrors them. SellerHub is for selling domains: `spaceship sellerhub create`, `update` and `delete` manage listings, `checkout` creates a checkout link, `verification` returns the ownership verification records, `sold` lists sold domains and the `safepay` subcommands list, get and create SafePay transactions. Hyperlift is application hosting: `spaceship hyperlift build <id>` triggers a build, `build-logs` and `logs` read build and runtime output, `scale <id> --scale 0` stops an app and `--scale 1` starts it, and `env get` and `env set` read and replace its environment variables. `env set` replaces the whole set, so read first. We describe these from the README's command table; for what the products themselves offer, Spaceship's [API documentation](https://docs.spaceship.dev/) is the source.

## Questions people ask

### Is this an official Spaceship tool?

No. It is a SpaceCorps project that wraps Spaceship's public API, documented at docs.spaceship.dev. The README credits Niels Bosma for the original .NET prototype.

### Why does a command return 403?

Probably a missing scope. Each endpoint needs its own scope on the API key, and the README says a missing one returns HTTP 403 `auth_required` with "Insufficient permissions".

### Can I use it for several accounts?

Yes. Store named accounts with `spaceship accounts add` and select one with `-a` or `--account`; `spaceship accounts list` shows what exists.

## Try it

Read the [repository](https://github.com/SpaceCorps/Spaceship-Cli) and the [project site](https://spacecorps.github.io/Spaceship-Cli/). The same output and exit-code conventions run through the [Bugsink CLI](https://spacecorps.tech/blog/bugsink-cli-self-hosted-error-tracking-rust.html), the [Gmail CLI](https://spacecorps.tech/blog/gmail-cli-rust-search-drafts-ai-agents.html) and [open-apply](https://spacecorps.tech/blog/ai-agent-job-search-cli-open-apply.html). For the rest of the company, see the [SpaceCorps 2027 game blog](https://play.spacecorps.tech/blog/) and the [Space3d engine blog](https://space3d.dev/blog/).

## More from the blog

-   [Search visibility tracker: a Rust CLI for SEO checks](https://spacecorps.tech/blog/search-visibility-tracker-cli-rust-seo-audit.html)
-   [rux: Rust Toolchain Manager With a Shared Build Cache](https://spacecorps.tech/blog/rux-rust-toolchain-manager-shared-build-store-cli.html)
-   [Product Hunt CLI: Search and Scrape Launches in Rust](https://spacecorps.tech/blog/producthunt-cli-search-scrape-launches-topics-rust.html)
-   [LinkedIn CLI: Fetch Profiles and Posts in Rust](https://spacecorps.tech/blog/linkedin-cli-scrape-profiles-posts-rust.html)

- [open-glass: Apple Glass UI for the Web in React and Rust](https://spacecorps.tech/blog/open-glass-apple-glass-ui-react-rust-webgl2.html)
- [SpaceCorps Design System: React Components and Storybook](https://spacecorps.tech/blog/spacecorps-design-system-react-component-library.html)
