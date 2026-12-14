---
title: "Loopia CLI: Manage Domains and DNS Records in Rust"
description: "A native Rust command line for the Loopia XML-RPC API: list domains, add subdomains, edit DNS records and read invoices, with JSON output for scripts and agents."
canonical: "https://spacecorps.tech/blog/loopia-cli-dns-records-rust.html"
date: "2026-12-05"
updated: "2026-12-05"
---

# Loopia CLI: Manage Domains and DNS Records in Rust

SpaceCorps · 5 December 2026 · CLI

![A card for Loopia-Cli: a native Rust CLI and agent interface for the Loopia XML-RPC API covering domains, subdomains, DNS records and billing, MIT licensed](https://spacecorps.tech/blog/media/2026-12-05-loopia-cli.webp)

*A card for Loopia-Cli: a native Rust CLI and agent interface for the Loopia XML-RPC API covering domains, subdomains, DNS records and billing, MIT licensed*

If your domains are at [Loopia](https://www.loopia.se), the Swedish registrar and web host, the Loopia CLI lets you manage them from a terminal. It is a native Rust command-line tool and agent interface for the Loopia [XML-RPC](https://en.wikipedia.org/wiki/XML-RPC) API: it lists domains, creates subdomains, adds, updates and removes DNS records, shows invoices, and covers reseller operations. It is at version 1.0.0 and MIT licensed.

![The Loopia CLI documentation site: The High-Performance Native Loopia CLI for Humans and AI Agents, with the cargo install command and feature cards](https://spacecorps.tech/blog/media/loopia-cli-dns-records-rust-2.webp)

The screenshot is the project's [documentation site](https://spacecorps.github.io/Loopia-Cli/).

## What does the Loopia CLI do?

The [README](https://github.com/SpaceCorps/Loopia-Cli/blob/main/README.md) describes the surface as the complete XML-RPC API: domains, subdomains, DNS zone records (A, AAAA, CNAME, TXT, MX and others), invoices and billing, and reseller operations, against `https://api.loopia.se/RPCSERV`. Each area is a command group: `loopia domains`, `loopia subdomains`, `loopia records`, `loopia billing` and `loopia reseller`. It speaks the XML-RPC protocol ([specification](https://xmlrpc.com/spec.md)) so you do not have to. If DNS itself needs a refresher, the video below is a quick one.

[DNS Explained in 100 Seconds, by Fireship](https://www.youtube-nocookie.com/embed/UVR9lhUGAyU)

*DNS Explained in 100 Seconds, by Fireship. A third-party primer on the records the CLI edits.*

## How do I log in?

`loopia login` stores your API password in the operating system keystore (macOS Keychain, Linux Secret Service or Keyutils, Windows DPAPI). The README gives interactive, named and headless variants:

```bash
loopia login -u user@example.com
loopia login production -u prod@example.com
echo "$LOOPIA_PASSWORD" | loopia login ci -u user@example.com --password-stdin
```

The last form reads the password from standard input, so it never lands in your shell history. Switch accounts with `-a <name>` or `LOOPIA_ACCOUNT`; resellers can act for a sub-client with `--customer-number`. Install with `cargo install --git https://github.com/SpaceCorps/Loopia-Cli --locked` or download a binary for macOS, Linux or Windows from the [v1.0.0 release](https://github.com/SpaceCorps/Loopia-Cli/releases/tag/v1.0.0).

## How do I manage DNS records?

The README's examples cover the day-to-day cases. Records are addressed by domain (`-d`), subdomain (`-s`, with `@` for the root) and, for changes, a record id:

```bash
loopia domains list
loopia subdomains add -d example.com -s api
loopia records list -d example.com -s www
loopia records add -d example.com -s @ --type A --value 192.0.2.1 --ttl 3600
loopia records update -d example.com -s @ --record-id 12345 --type A --value 192.0.2.2 --ttl 300
loopia records remove -d example.com -s @ --record-id 12345
```

`192.0.2.1` is a documentation address, not a real server. TXT records work the same way, for instance for an [SPF](https://en.wikipedia.org/wiki/Sender_Policy_Framework) entry, and `loopia domains check -d example.com` tells you whether a name is available. The record types follow the standard DNS model of [RFC 1035](https://datatracker.ietf.org/doc/html/rfc1035).

![The Loopia CLI project card from its repository, showing a terminal window with the loopia command and its subcommands](https://spacecorps.tech/blog/media/loopia-cli-dns-records-rust-3.webp)

The card is the `og-image.png` from the repository's `docs` folder.

## What about billing and resellers?

`loopia billing invoices` lists unpaid invoices, `loopia billing invoice --reference <ref>` shows line items, and `loopia billing pay-invoice --reference <ref>` pays an invoice from your prepaid account credits. That last one moves money, so it is the command to run by hand, not to leave unattended. The reseller group lists sub-customers, checks domain availability across TLDs, reads order status and can transfer credits between accounts. Everything is in the command tables of the README.

## How does it work with scripts and agents?

Output is YAML by default and `--json` gives JSON, as in `loopia domains list --json | jq -r '.[].domain'`. Errors go to `stderr` as a structured envelope with a `code`, a `message` and a `remediation`. Exit codes are stable: 0 ok, 1 error, 2 network (retry with backoff), 3 auth required, 4 not found, 5 rate limited, 6 invalid input and 7 no account. `loopia agent-readme` prints a manual for AI agents, and the site publishes [llms.txt](https://spacecorps.github.io/Loopia-Cli/llms.txt). The environment variables include `LOOPIA_CONFIG_DIR`, `LOOPIA_SECRET_STORE` and `LOOPIA_API_URL` for mock testing; `LOOPIA_USERNAME` and `LOOPIA_PASSWORD` bypass the keystore. The project's [AGENTS.md](https://github.com/SpaceCorps/Loopia-Cli/blob/main/AGENTS.md) is the contributor guide. Its llms.txt also says what the tool is not for: other DNS providers such as Cloudflare or Route 53, and graphical administration, which stays in Loopia's own customer portal.

## Why manage DNS from a command line?

DNS changes are small, exact and easy to get subtly wrong, which makes them a good fit for commands you can read back. A `records list` before and after a change shows precisely what moved. The same commands can sit in a runbook or a script, and `--json` output means a script can check the result instead of a person squinting at a web form. Short TTLs such as the `--ttl 300` in the update example are a common way to make a change easy to roll back, and the record id in `records update` and `records remove` makes sure you edit the entry you listed, not a lookalike. None of this removes the need to be careful: a wrong record at the root of a domain can take a site or its mail offline, so list first and change second.

## Questions people ask

### Does the Loopia CLI work with other DNS providers?

No. It talks only to the Loopia API. Our [Spaceship CLI](https://spacecorps.tech/blog/spaceship-cli-domains-dns-hosting-rust.html) does the same job for a different registrar.

### Where is my Loopia password stored?

In the OS keystore by default. The README says a plaintext file store, with permissions 0600, needs the explicit opt-in `LOOPIA_ALLOW_PLAINTEXT_STORE=1`.

### Can I use it in CI?

Yes. Use `loopia login ci -u ... --password-stdin`, or set `LOOPIA_USERNAME` and `LOOPIA_PASSWORD` as secrets for a run that bypasses the keystore.

## Try it

Read the [repository](https://github.com/SpaceCorps/Loopia-Cli) and the [project site](https://spacecorps.github.io/Loopia-Cli/). It shares its conventions with the [Bugsink CLI](https://spacecorps.tech/blog/bugsink-cli-self-hosted-error-tracking-rust.html), the [Gmail CLI](https://spacecorps.tech/blog/gmail-cli-rust-search-drafts-ai-agents.html) and the [Claude Sessions CLI](https://spacecorps.tech/blog/transfer-claude-code-sessions-between-accounts.html). More from SpaceCorps: the [game blog](https://play.spacecorps.tech/blog/) and the [engine blog](https://space3d.dev/blog/).

## More from the blog

-   [namecheap-cli: Namecheap Domains and DNS in Rust](https://spacecorps.tech/blog/namecheap-cli-domain-availability-dns-records-api-sandbox-rust.html)
-   [gh-issue-import: Bulk-Import GitHub Issues Safely](https://spacecorps.tech/blog/github-issue-importer-bulk-import-issues-yaml-json-rust-cli.html)
-   [brainwares: Agent Memory That Flags Stale Code](https://spacecorps.tech/blog/brainwares-markdown-memory-vault-outdated-code-rust-cli.html)
-   [open-browser: Give AI Agents a Real Logged-in Chrome](https://spacecorps.tech/blog/open-browser-agentic-browser-automation-chrome-rust-cli.html)

- [Gmail CLI: Search, Threads and Drafts for AI Agents](https://spacecorps.tech/blog/gmail-cli-rust-search-drafts-ai-agents.html)
- [obop: An Open-Source Business Platform in Rust](https://spacecorps.tech/blog/obop-open-source-business-platform-rust.html)
