---
title: "Storage CLI: Share a Folder as an Azure SAS Link"
description: "A native Rust CLI that zips a folder, uploads it to Azure Blob Storage and prints a time-limited, read-only SAS URL in one command, with an agent-ready JSON mode."
canonical: "https://spacecorps.tech/blog/storage-cli-azure-blob-sas-link-share-folder-rust.html"
date: "2026-12-16"
updated: "2026-12-16"
---

# Storage CLI: Share a Folder as an Azure SAS Link

SpaceCorps · 16 December 2026 · CLI

![A card for Storage-Cli: a Rust CLI that uploads a file or folder to Azure Blob Storage and returns a time-limited read-only SAS link, MIT licensed](https://spacecorps.tech/blog/media/2026-12-16-storage-cli.webp)

*A card for Storage-Cli: a Rust CLI that uploads a file or folder to Azure Blob Storage and returns a time-limited read-only SAS link, MIT licensed*

The Storage CLI shares a file or a whole folder as a time-limited link: one command zips the folder, uploads it to Azure Blob Storage and prints a read-only Shared Access Signature (SAS) URL. It is a native Rust binary named `storage`, described in its [README](https://github.com/SpaceCorps/Storage-Cli/blob/main/README.md) as a replacement for the legacy .NET tool `Storage.Console` by Niels Bosma. The first stable release is [v1.0.0](https://github.com/SpaceCorps/Storage-Cli/releases/tag/v1.0.0), and the code is at [SpaceCorps/Storage-Cli](https://github.com/SpaceCorps/Storage-Cli) under the MIT licence.

![The project card for the Storage CLI from the repository's docs folder](https://spacecorps.tech/blog/media/storage-cli-azure-blob-sas-link-share-folder-rust-2.webp)

The picture is the `og-image.png` from the repository's `docs` folder, the card of the [project site](https://spacecorps.github.io/Storage-Cli/). A short explainer on the Azure concept the tool is built around:

[Shared access signature in Azure storage account explained, by Cloud Tech Ram](https://www.youtube-nocookie.com/embed/0HBDjEigg6Y)

*Shared access signature in Azure storage account explained, by Cloud Tech Ram. A third-party video, not part of this project.*

## What problem does the Storage CLI solve?

You have a build, a log or a project folder and want to hand it to someone without setting up accounts or permissions. A SAS URL is Azure's answer: a link that grants limited access to a blob for a limited time, explained in Microsoft's [SAS overview](https://learn.microsoft.com/en-us/azure/storage/common/storage-sas-overview). The Storage CLI automates the whole path. The README lists its parts: automatic zip packaging of directories, read-only SAS URLs with a custom expiry (30 days by default), credentials kept in the OS keystore, and a JSON mode for scripts and agents. The data lives in [Azure Blob Storage](https://learn.microsoft.com/en-us/azure/storage/blobs/storage-blobs-introduction), so you need your own Azure storage account.

## How do I install it?

With a Rust toolchain, the README gives one command:

```bash
cargo install --git https://github.com/SpaceCorps/Storage-Cli --locked
```

Pre-built v1.0.0 archives are on the [releases page](https://github.com/SpaceCorps/Storage-Cli/releases/latest) for Apple Silicon and Intel macOS, x86\_64 Linux (static musl) and x64 Windows. The README claims a start-up of 1 to 3 ms with no runtime dependencies. That is its own figure; this post did not measure it.

## How do I set up a storage profile?

A profile is a name that points to a storage account and a container. The README example uses `ivy-tendril`:

```bash
storage accounts add ivy-tendril --account-name stivytelemetry --container ivy-tendril
```

The same profile can be written in `config.yaml` with `provider: azure`, `account_name` and `container_name`. The [authentication guide](https://spacecorps.github.io/Storage-Cli/auth.md) describes two ways to authenticate. If you are logged in with the [Azure CLI](https://learn.microsoft.com/en-us/cli/azure/) (`az login`) and no key is stored, the tool calls `az storage container generate-sas` to produce the tokens. Otherwise you can store an account key or SAS token in the macOS Keychain, Windows DPAPI or Linux Secret Service. In CI, pipe the key in: `echo "$AZURE_STORAGE_KEY" | storage accounts add ... --key-stdin`. The environment variables `STORAGE_SAS_TOKEN` and `STORAGE_ENDPOINT` provide a pre-generated token or an endpoint override for ephemeral containers. The tool reads existing `Storage.Console` profiles, per the README.

## How do I upload a folder and get a link?

```bash
storage upload ivy-tendril ./report.pdf
storage upload ivy-tendril ./my-project
storage upload ivy-tendril ./large-file.log --zipped
storage upload ivy-tendril ./data.csv --expires 2026-12-31
storage upload ivy-tendril ./data.csv --expiry-hours 48
storage upload ivy-tendril ./report.pdf --json
```

A single file is uploaded as it is, and a folder is zipped first, leaving out `.git`, `bin`, `obj` and `node_modules`. `--zipped` forces compression on a single file. The result is a read-only SAS URL that expires after 30 days unless you pass `--expires` with a date or `--expiry-hours`. With `--json` the output is machine-readable. Anyone holding the link can read the blob until it expires, so treat it like a password and pick the shortest expiry that works.

![A diagram of how a storage upload turns a folder into a SAS link, drawn for this article](https://spacecorps.tech/blog/media/storage-cli-azure-blob-sas-link-share-folder-rust-3.webp)

This is a diagram of the README's description, not a screenshot.

## Which other commands are there?

The command reference lists `storage login [name]` to configure a profile and store credentials, `storage accounts list [--check]` to verify connectivity, `storage accounts test <name>` to test credentials and SAS generation, `storage accounts remove <name>` to purge a profile and its stored credentials, and `storage agent-readme [--json]`, a self-documenting manual for autonomous agents. The README also lists structured error envelopes on stderr and `-a` for explicit multi-account selection. The same conventions appear in the [Gmail CLI](https://spacecorps.tech/blog/gmail-cli-rust-search-drafts-ai-agents.html), the [Spaceship CLI](https://spacecorps.tech/blog/spaceship-cli-domains-dns-hosting-rust.html) and the [Reddit CLI](https://spacecorps.tech/blog/reddit-cli-search-scrape-reddit-from-terminal.html), so an agent that learns one can drive the others.

## What does it cost?

The CLI is free under the MIT licence. Azure is separate: the [pricing page](https://spacecorps.github.io/Storage-Cli/pricing.md) says capacity, operations and data transfer are billed by Microsoft, and points to [Azure Blob Storage pricing](https://azure.microsoft.com/en-us/pricing/details/storage/blobs/) for current rates. The README names only Azure, so this post does not claim support for other storage providers. The original is [Storage.Console](https://github.com/nielsbosma/Storage.Console) by Niels Bosma; the Rust port is maintained by SpaceCorps.

## Questions people ask

### How long does the link last?

30 days by default. Use `--expires` with a date or `--expiry-hours` with a number to change it.

### Does it upload node\_modules or .git?

No. Folder uploads are zipped without `.git`, `bin`, `obj` and `node_modules`.

### Where are my keys stored?

In the operating system keystore, or you can rely on an Azure CLI session; the README says secrets never touch plaintext disk.

## Try it

Read the [repository](https://github.com/SpaceCorps/Storage-Cli), start from the [project site](https://spacecorps.github.io/Storage-Cli/), and run `storage agent-readme` after installing. More from SpaceCorps: the [game blog](https://play.spacecorps.tech/blog/) and the [engine blog](https://space3d.dev/blog/).

## More from the blog

-   [namecheap-cli: Namecheap Domains and DNS in Rust](https://spacecorps.tech/blog/namecheap-cli-domain-availability-dns-records-api-sandbox-rust.html)
-   [gh-issue-import: Bulk-Import GitHub Issues Safely](https://spacecorps.tech/blog/github-issue-importer-bulk-import-issues-yaml-json-rust-cli.html)
-   [brainwares: Agent Memory That Flags Stale Code](https://spacecorps.tech/blog/brainwares-markdown-memory-vault-outdated-code-rust-cli.html)
-   [open-browser: Give AI Agents a Real Logged-in Chrome](https://spacecorps.tech/blog/open-browser-agentic-browser-automation-chrome-rust-cli.html)

- [Web Research from the Shell with exa and firecrawl](https://spacecorps.tech/blog/web-research-cli-exa-search-firecrawl-scrape-ai-agents.html)
- [Youtube CLI: Search and Scrape YouTube in Rust](https://spacecorps.tech/blog/youtube-cli-search-scrape-youtube-subtitles-rust.html)
