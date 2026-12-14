---
title: "Cloudflare CLI: DNS, Zones and Cache Purge in Rust"
description: "A native Rust command line for the Cloudflare v4 API: manage zones and DNS records, migrate with BIND files, check SSL and purge the cache, with JSON output for agents."
canonical: "https://spacecorps.tech/blog/cloudflare-cli-dns-zones-cache-purge-rust.html"
date: "2026-12-06"
updated: "2026-12-06"
---

# Cloudflare CLI: DNS, Zones and Cache Purge in Rust

SpaceCorps · 6 December 2026 · CLI

![A card for Cloudflare-Cli: a native Rust CLI and agent interface for the Cloudflare v4 API covering DNS, zones, page rules and cache purge, MIT licensed](https://spacecorps.tech/blog/media/2026-12-06-cloudflare-cli.webp)

*A card for Cloudflare-Cli: a native Rust CLI and agent interface for the Cloudflare v4 API covering DNS, zones, page rules and cache purge, MIT licensed*

The Cloudflare CLI is a native Rust command-line tool and agent interface for the [Cloudflare](https://www.cloudflare.com) v4 REST API. It manages zones, DNS records, BIND zone-file migrations, the edge proxy toggle, SSL status, zone settings, page rules and cache purges from a terminal or from an AI tool-calling workflow. It is at version 1.0.0, MIT licensed, and the repository is [SpaceCorps/Cloudflare-Cli](https://github.com/SpaceCorps/Cloudflare-Cli).

![The project card for the Cloudflare CLI from the repository's docs folder](https://spacecorps.tech/blog/media/cloudflare-cli-dns-zones-cache-purge-rust-2.webp)

The picture is the `og-image.png` from the repository's `docs` folder, the card of the [project site](https://spacecorps.github.io/Cloudflare-Cli/).

## What does the Cloudflare CLI do?

Everything is a command group under `cloudflare <command> [subcommand] [options]`, per the [README](https://github.com/SpaceCorps/Cloudflare-Cli/blob/main/README.md). `zones` lists zones, shows status and nameservers, adds a domain and purges cache. `records` lists, adds, updates, deletes, exports and imports DNS records (A, AAAA, CNAME, MX, TXT, SRV) and toggles the proxy. `settings` reads and sets zone settings such as `ssl` or `always_use_https`, `ssl status` reports encryption mode, Universal SSL and certificate packs, and `pagerules` lists and adds page rules. Wherever `--zone` is expected you can pass the domain name or its 32-character hex ID. For background on the records themselves, this primer is short:

[DNS Explained in 100 Seconds, by Fireship](https://www.youtube-nocookie.com/embed/UVR9lhUGAyU)

*DNS Explained in 100 Seconds, by Fireship. A third-party primer on the records the CLI edits.*

## How do I log in and install it?

Binaries for macOS (Apple Silicon and Intel), Linux (static musl, x86\_64 and ARM64) and Windows x64 are on the [releases page](https://github.com/SpaceCorps/Cloudflare-Cli/releases), or build from source:

```bash
cargo install --git https://github.com/SpaceCorps/Cloudflare-Cli --locked
```

`cloudflare login [account_name]` opens the browser to create a token, reads it without terminal echo, verifies it against the API and stores it in the OS keystore (macOS Keychain, Windows DPAPI or Linux Secret Service). The [authentication guide](https://github.com/SpaceCorps/Cloudflare-Cli/blob/main/docs/auth.md) lists the token permissions each command needs, for example Zone DNS Edit for all `records` commands and Cache Purge for `zones purge-cache`. Create the token in the [Cloudflare dashboard](https://dash.cloudflare.com/profile/api-tokens) and give it only those scopes. For CI, set `CLOUDFLARE_API_TOKEN` (and `CLOUDFLARE_ACCOUNT_ID` for `zones add`), or manage named profiles with `cloudflare accounts add prod --api-token-stdin`.

## How do I migrate DNS with a BIND zone file?

The README argues for importing a complete [BIND zone file](https://en.wikipedia.org/wiki/Zone_file) instead of relying on Cloudflare's automatic record scan, which it says can miss MX or SRV records. Its three steps:

```bash
cloudflare zones add --name example.com
cloudflare records import --zone example.com --file old_provider_zone.txt
cloudflare records export --zone example.com --out verify_zone.txt
diff old_provider_zone.txt verify_zone.txt
```

Add the zone and note the assigned nameservers, import the file, export it back and diff it against the source. Reading the diff is the verification, so do it before you change nameservers at the registrar. The record formats follow [RFC 1035](https://datatracker.ietf.org/doc/html/rfc1035).

![A diagram of the four-step BIND migration from the README, drawn for this article](https://spacecorps.tech/blog/media/cloudflare-cli-dns-zones-cache-purge-rust-3.webp)

This is a diagram of the sequence above, not a screenshot of the tool.

## How do I toggle the proxy, check SSL and purge the cache?

The proxy toggle routes chosen hosts through the Cloudflare edge and leaves the rest alone:

```bash
cloudflare records proxy --zone example.com --name app.example.com --on
cloudflare records proxy --zone example.com --name api.example.com --off
```

Before pointing a registrar at Cloudflare, `cloudflare ssl status --zone example.com` shows whether edge certificates are active. For an origin that cannot cope with redirects, the README sets `ssl` to `full` and `always_use_https` to `off` with `cloudflare settings set`, and enforces HTTPS on chosen paths with `cloudflare pagerules add --zone example.com --url "secure.example.com/*" --always-use-https`. Purging is `cloudflare zones purge-cache --zone example.com --everything`, or repeat `--file <URL>` to purge specific files. A full purge sends every visitor back to your origin, so prefer the file form when only a stylesheet changed.

## How does it work with scripts and agents?

Output is readable YAML by default, and `--json` gives JSON. Errors go to `stderr` as an envelope with `code`, `error`, `detail` and `remediation`, and exit codes are stable: 0 ok, 1 error, 2 network (retry once), 3 auth required, 4 not found, 5 rate limited, 6 invalid input, 7 no account. `cloudflare agent-readme` prints an operating manual for agents, and the site publishes [llms.txt](https://spacecorps.github.io/Cloudflare-Cli/llms.txt), which also says what the tool is not for: graphical dashboard work and non-Cloudflare providers such as Route 53. The contributor guide is [AGENTS.md](https://github.com/SpaceCorps/Cloudflare-Cli/blob/main/AGENTS.md). The tool is a Rust port of the .NET tool `Cloudflare.Console` by [Niels Bosma](https://github.com/nielsbosma), per the README's acknowledgements.

## Why manage Cloudflare from a command line?

DNS and edge changes are small, exact and easy to get subtly wrong, which suits commands you can read back. A `records list` before and after a change shows what moved, and the same commands can sit in a runbook or a CI job. Short, repeatable invocations also make review easier: a colleague can read `cloudflare records proxy --zone example.com --name app.example.com --off` and know what it does, which is harder with a sequence of dashboard clicks. The structured errors and stable exit codes mean a script can tell a rate limit from a bad token and react differently. None of this removes the need for care: a wrong record at the root of a domain can take a site or its mail offline, so list first and change second.

## Questions people ask

### Can I use a domain name instead of a zone ID?

Yes. `--zone` takes either, and names are resolved to IDs automatically.

### Does it work with other DNS providers?

No, only Cloudflare. For registrars see the [Loopia CLI](https://spacecorps.tech/blog/loopia-cli-dns-records-rust.html) and the [Spaceship CLI](https://spacecorps.tech/blog/spaceship-cli-domains-dns-hosting-rust.html).

### Where is my API token stored?

In the OS keystore, not in plaintext. In headless runs you can pass it with the environment variable or `--api-token` instead.

## Try it

Read the [repository](https://github.com/SpaceCorps/Cloudflare-Cli), the [project site](https://spacecorps.github.io/Cloudflare-Cli/) and the [Cloudflare API documentation](https://developers.cloudflare.com/api/). It shares conventions with the [Bugsink CLI](https://spacecorps.tech/blog/bugsink-cli-self-hosted-error-tracking-rust.html), the [Gmail CLI](https://spacecorps.tech/blog/gmail-cli-rust-search-drafts-ai-agents.html) and the [Claude Sessions CLI](https://spacecorps.tech/blog/transfer-claude-code-sessions-between-accounts.html). More from SpaceCorps: the [game blog](https://play.spacecorps.tech/blog/) and the [engine blog](https://space3d.dev/blog/).

## More from the blog

-   [namecheap-cli: Namecheap Domains and DNS in Rust](https://spacecorps.tech/blog/namecheap-cli-domain-availability-dns-records-api-sandbox-rust.html)
-   [gh-issue-import: Bulk-Import GitHub Issues Safely](https://spacecorps.tech/blog/github-issue-importer-bulk-import-issues-yaml-json-rust-cli.html)
-   [brainwares: Agent Memory That Flags Stale Code](https://spacecorps.tech/blog/brainwares-markdown-memory-vault-outdated-code-rust-cli.html)
-   [open-browser: Give AI Agents a Real Logged-in Chrome](https://spacecorps.tech/blog/open-browser-agentic-browser-automation-chrome-rust-cli.html)

- [SpaceCorps Design System: React Components and Storybook](https://spacecorps.tech/blog/spacecorps-design-system-react-component-library.html)
- [Sliplane CLI: Deploy Services and Postgres in Rust](https://spacecorps.tech/blog/sliplane-cli-deploy-services-postgres-rust.html)
