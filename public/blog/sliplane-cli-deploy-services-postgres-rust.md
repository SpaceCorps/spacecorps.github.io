---
title: "Sliplane CLI: Deploy Services and Postgres in Rust"
description: "A native Rust CLI for the Sliplane API: deploy Docker services, read logs, manage Postgres and S3 buckets, open SSH tunnels, with JSON output and guardrails for agents."
canonical: "https://spacecorps.tech/blog/sliplane-cli-deploy-services-postgres-rust.html"
date: "2026-12-06"
updated: "2026-12-06"
---

# Sliplane CLI: Deploy Services and Postgres in Rust

SpaceCorps · 6 December 2026 · CLI

![A card for Sliplane-Cli: a native Rust CLI and agent interface for the Sliplane cloud hosting and deployment API, MIT licensed](https://spacecorps.tech/blog/media/2026-12-06-sliplane-cli.webp)

*A card for Sliplane-Cli: a native Rust CLI and agent interface for the Sliplane cloud hosting and deployment API, MIT licensed*

The Sliplane CLI manages [Sliplane](https://sliplane.io) servers, services, PostgreSQL databases and S3 buckets from a terminal, or lets an AI agent do it. It is a single static binary built in Rust that covers the whole Sliplane API (v0, OpenAPI spec 0.13.0), according to the [README](https://github.com/SpaceCorps/Sliplane-Cli/blob/main/README.md). The latest release is [v1.4.0](https://github.com/SpaceCorps/Sliplane-Cli/releases/tag/v1.4.0), and the repository is [SpaceCorps/Sliplane-Cli](https://github.com/SpaceCorps/Sliplane-Cli).

![The project card for the Sliplane CLI from the repository's docs folder](https://spacecorps.tech/blog/media/sliplane-cli-deploy-services-postgres-rust-2.webp)

The picture is the `og-image.png` from the repository's `docs` folder, the card of the [project site](https://spacecorps.github.io/Sliplane-Cli/).

## What does the Sliplane CLI cover?

The command groups follow the Sliplane dashboard. `projects` and `servers` handle projects and compute servers, including metrics, volumes and autoscaling. `services` creates, updates, deploys, pauses and deletes container services, reads logs and manages environment variables, domains and volumes. `presets` deploys ready-made apps from the dashboard catalog, the README names Postgres, Redis, n8n and Grafana among about 70 more. `postgres` covers managed databases, `buckets` and `s3` cover object storage, `ssh-keys` and `credentials` cover access and registry logins. If containers are new to you, this primer is short:

[Docker in 100 Seconds, by Fireship](https://www.youtube-nocookie.com/embed/Gjnup-PuquQ)

*Docker in 100 Seconds, by Fireship. A third-party primer on the containers Sliplane runs.*

## How do I install it and log in?

On macOS, Linux and WSL the README gives a one-line installer, and PowerShell has its own:

```sh
curl -fsSL https://github.com/SpaceCorps/Sliplane-Cli/releases/latest/download/install.sh | sh
```

The installer downloads the binary for your platform, verifies its SHA-256 checksum and needs no admin rights. `sliplane update` updates it, and `cargo install --git https://github.com/SpaceCorps/Sliplane-Cli --locked` builds from source. The README notes that Sliplane also ships an official CLI with the same name; the two keep separate settings, and whichever comes first on your PATH wins. Then:

```sh
sliplane login
sliplane me -a default
sliplane projects list -a default
sliplane services logs --project-id prj_123 --service-id srv_abc -a default
```

`sliplane login` opens the API keys page, reads the key without echo, checks it and stores it in the OS keystore (macOS Keychain, Windows DPAPI or Linux Secret Service). The [authentication guide](https://github.com/SpaceCorps/Sliplane-Cli/blob/main/docs/auth.md) has the details. In CI, pipe the key in with `--api-key-stdin`.

## Why does every command need --account?

Every command that talks to the API takes `--account` (`-a`). The README says this is deliberate: a machine can hold keys for several Sliplane teams, and there is no default that could send a delete to the wrong one. Wherever a command takes an id such as `--service-id`, it also takes a name (`--service`), and a name shared by two resources is refused with their ids instead of guessed. Other guardrails are described in the README's operational notes: `services update --env` replaces the whole environment and aborts if variables would be dropped, `--merge-env` keeps the rest, and `services set-env` changes a single variable. Secret values are write-only in Sliplane, so a key without the Secrets: Read scope is refused rather than allowed to overwrite plain variables with empty values.

## How do I run SQL, SSH and tunnels?

`sliplane postgres query --postgres-id <id> --sql "<sql>"` runs SQL and returns rows as data. The README says the connection always uses TLS with the certificate verified, logs in with SCRAM-SHA-256 and is read-only unless you pass `--write`. It calls that a guard against accidents, not a sandbox: the database role's privileges are the real boundary. If nothing answers, the error points at the IP allow list, and `sliplane postgres allowlist add --my-ip` adds your address. `0.0.0.0/0` needs an explicit `--allow-open`. For services, `sliplane services ssh --service web -a work -- ls -la /app` runs a command over [OpenSSH](https://www.openssh.com), and `services tunnel` forwards a local port into a service.

![A diagram of the temporary key lifecycle of one services ssh session, drawn for this article](https://spacecorps.tech/blog/media/sliplane-cli-deploy-services-postgres-rust-3.webp)

This is a diagram of the README's description, not a screenshot. Each session makes a throwaway ed25519 key with an expiry, attaches it, runs `ssh`, then detaches and deletes it.

## How does it work with scripts and agents?

Output is YAML, and `--json` gives JSON for `jq`. Errors go to `stderr` as a JSON envelope with `code`, `message` and `remediation`, with stable exit codes: 0 ok, 1 error, 2 network (retry once), 3 auth required, 4 not found, 5 rate limited, 6 invalid input, 7 no account. `sliplane agent-readme` prints a manual, and `sliplane agent init` writes a short section into `AGENTS.md` (or `--file CLAUDE.md`) pointing a coding agent at it. The site publishes [llms.txt](https://spacecorps.github.io/Sliplane-Cli/llms.txt), and the contributor guide is [AGENTS.md](https://github.com/SpaceCorps/Sliplane-Cli/blob/main/AGENTS.md). Commands that cost money have a way to look first: `presets deploy` and `autoscaling set` accept `--dry-run`, which prints the exact request and changes nothing, and `sliplane pricing` shows standard prices. The README also says presets print generated passwords once, because the API cannot read secrets back.

## Who is it for, and what should I watch?

It is for people already on Sliplane who want deploys, logs and databases in scripts or in an agent's hands. It is not a Sliplane substitute or a general Docker tool. Some commands are destructive or cost money, such as `servers rescale`, `postgres restore` and `s3 rm`, so read the README's command tables and use `--dry-run` where it exists. The `s3` commands use an S3 key of their own, created by `s3 connect` and kept in the keystore, never your API key. Check the [Sliplane documentation](https://docs.sliplane.io) for the platform itself.

## Questions people ask

### Can I use a name instead of an id?

Yes. `--project`, `--service`, `--server`, `--postgres` and `--bucket` accept a name or an id.

### Is it the official Sliplane CLI?

No. It is a SpaceCorps project built on the public API, and the README says it can coexist with the official one.

### Does it work with other hosts?

No, only Sliplane. For DNS see the [Cloudflare CLI](https://spacecorps.tech/blog/cloudflare-cli-dns-zones-cache-purge-rust.html), the [Loopia CLI](https://spacecorps.tech/blog/loopia-cli-dns-records-rust.html) and the [Spaceship CLI](https://spacecorps.tech/blog/spaceship-cli-domains-dns-hosting-rust.html).

## Try it

Read the [repository](https://github.com/SpaceCorps/Sliplane-Cli) and the [project site](https://spacecorps.github.io/Sliplane-Cli/). It shares conventions with the [Bugsink CLI](https://spacecorps.tech/blog/bugsink-cli-self-hosted-error-tracking-rust.html), the [Gmail CLI](https://spacecorps.tech/blog/gmail-cli-rust-search-drafts-ai-agents.html) and the [Claude Sessions CLI](https://spacecorps.tech/blog/transfer-claude-code-sessions-between-accounts.html). More from SpaceCorps: the [game blog](https://play.spacecorps.tech/blog/) and the [engine blog](https://space3d.dev/blog/).

## More from the blog

-   [namecheap-cli: Namecheap Domains and DNS in Rust](https://spacecorps.tech/blog/namecheap-cli-domain-availability-dns-records-api-sandbox-rust.html)
-   [gh-issue-import: Bulk-Import GitHub Issues Safely](https://spacecorps.tech/blog/github-issue-importer-bulk-import-issues-yaml-json-rust-cli.html)
-   [brainwares: Agent Memory That Flags Stale Code](https://spacecorps.tech/blog/brainwares-markdown-memory-vault-outdated-code-rust-cli.html)
-   [open-browser: Give AI Agents a Real Logged-in Chrome](https://spacecorps.tech/blog/open-browser-agentic-browser-automation-chrome-rust-cli.html)

- [Cloudflare CLI: DNS, Zones and Cache Purge in Rust](https://spacecorps.tech/blog/cloudflare-cli-dns-zones-cache-purge-rust.html)
- [obop Certified Package Developer: How to Earn It](https://spacecorps.tech/blog/obop-certified-package-developer.html)
