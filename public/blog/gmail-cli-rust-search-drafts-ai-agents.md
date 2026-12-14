---
title: "Gmail CLI: Search, Threads and Drafts for AI Agents"
description: "A native Rust command line for the Gmail API: search mail, read threads, fetch attachments and write drafts that are never sent. Made for developers and AI agents."
canonical: "https://spacecorps.tech/blog/gmail-cli-rust-search-drafts-ai-agents.html"
date: "2026-12-05"
updated: "2026-12-05"
---

# Gmail CLI: Search, Threads and Drafts for AI Agents

SpaceCorps · 5 December 2026 · CLI

![A card for Gmail-Cli: a native Rust CLI and agent interface for Gmail mailbox search, threads, messages, attachments and drafts, MIT licensed](https://spacecorps.tech/blog/media/2026-12-05-gmail-cli.webp)

*A card for Gmail-Cli: a native Rust CLI and agent interface for Gmail mailbox search, threads, messages, attachments and drafts, MIT licensed*

The Gmail CLI is a native Rust command-line tool and agent interface for the [Google Gmail API](https://developers.google.com/gmail/api): you search your mailbox, read messages and threads, download attachments and write drafts from the terminal, with output an AI agent can parse. One rule defines it. The CLI creates, updates and replies to drafts, and it never sends an email. It is at version 1.0.0 and MIT licensed.

![The Gmail CLI documentation site: A Lightning Fast CLI for Gmail, with the install command and four core advantages](https://spacecorps.tech/blog/media/gmail-cli-rust-search-drafts-ai-agents-2.webp)

The screenshot is the project's [documentation site](https://spacecorps.github.io/Gmail-Cli/).

## What can you do with the Gmail CLI?

The [README](https://github.com/SpaceCorps/Gmail-Cli/blob/main/README.md) groups the commands into setup and accounts, mailbox operations and drafts. For the mailbox you get `gmail search`, `gmail message get`, `gmail thread get`, `gmail attachment get` and `gmail label list`. For drafts you get `create`, `reply`, `list`, `get`, `update` and `delete`. Output is YAML by default and `--json` gives JSON. The tool is a port of a .NET console utility by Niels Bosma, [Gmail.Console](https://github.com/nielsbosma/Gmail.Console), rewritten in Rust by SpaceCorps.

## How do I set it up?

Authentication is OAuth 2.0 with PKCE in a browser, and the credentials go to your operating system's keystore: macOS Keychain, Linux Secret Service or Windows DPAPI. The README gives three forms of `gmail setup`:

```bash
gmail setup --account work                     # browser PKCE flow
gmail setup --account work --client-id "$CLIENT_ID" --client-secret "$CLIENT_SECRET"
gmail setup --account ci --manual              # headless, paste the code
```

You need a Google Cloud project with the Gmail API enabled and a Desktop-type OAuth client; the project's [authentication guide](https://github.com/SpaceCorps/Gmail-Cli/blob/main/docs/auth.md) walks through it in the [Google Cloud console](https://console.cloud.google.com/). One warning from the README is worth repeating: Google expires refresh tokens after seven days for projects in "Testing" status, so move the app to "In Production" to avoid weekly re-authentication. The flow follows [RFC 7636](https://datatracker.ietf.org/doc/html/rfc7636) (PKCE); if OAuth is new to you, the video below explains the grant flows.

[OAuth 2 Explained In Simple Terms, by ByteByteGo](https://www.youtube-nocookie.com/embed/ZV5yTm4pT8g)

*OAuth 2 Explained In Simple Terms, by ByteByteGo. A third-party introduction to the flow \`gmail setup\` runs for you.*

## How do I search and read mail?

Every mailbox command takes `--account <name>`, because the tool deliberately refuses to guess which mailbox you mean. Queries use [Gmail's own search operators](https://support.google.com/mail/answer/7190):

```bash
gmail search "is:unread newer_than:7d" --account work
gmail search "from:boss@example.com" --limit 5 --account work
gmail message get 18e4f1a2b3c4d5e6 --account work
gmail thread get 18e4f1a2b3c4d5e6 --account work
```

`--limit` caps how many results are fetched with their bodies (the default is 10), and `--no-hydrate` skips the bodies for a fast listing. `gmail message get` has `clean`, `full`, `html` and `raw` modes. Attachments are saved with `gmail attachment get <msg-id> <att-id> --output ./downloads`, and filenames are sanitised, so a name containing `../` cannot escape the output directory.

![The Gmail CLI project card from its repository, showing a terminal window with the gmail command and a short description](https://spacecorps.tech/blog/media/gmail-cli-rust-search-drafts-ai-agents-3.webp)

The image above is the `og-image.png` from the repository's `docs` folder.

## How do drafts stay safe?

The README calls it the Draft Safety Guarantee. `gmail draft create --to partner@example.com --subject "Project Update" --body "Draft notes" --account work` creates a draft, and `gmail draft reply <msg-id> --body "..."` composes a reply with the `In-Reply-To` and `References` headers filled in so it threads correctly under [RFC 5322](https://datatracker.ietf.org/doc/html/rfc5322); `--reply-all` includes the other participants. Each draft comes with a direct Gmail compose link, so a person reads and sends it. There is no send command. The Gmail API's [drafts guide](https://developers.google.com/workspace/gmail/api/guides/drafts) describes the underlying resource.

## What about prompt injection?

Email is text written by strangers, which makes it a bad thing to feed to an agent unchecked. The CLI wraps subjects, bodies, snippets and senders in standard delimiters (`--- untrusted email content begins ---`), so an agent can tell content from instructions. Errors arrive on `stderr` as a structured envelope, for example `auth_required` with a `remediation` line, and the exit codes are stable: 0 ok, 1 error, 2 network, 3 auth required, 4 not found, 5 rate limited, 6 invalid input and 7 no account. `gmail agent-readme --json` prints a machine-readable manual, and there are [llms.txt](https://spacecorps.github.io/Gmail-Cli/llms.txt) and llms-full.txt files for crawlers. `gmail doctor` checks the keystore, clock skew and API reachability. For more on the API itself, Google keeps a [Gmail API video library](https://developers.google.com/workspace/gmail/videos).

## How is it configured?

Configuration is a handful of environment variables, listed in the README. `GMAIL_CONFIG_DIR` moves the directory holding `config.yaml` (the default is `~/.config/gmail` or the operating system's equivalent), `GMAIL_SECRET_STORE` forces a credential store (`keychain`, `libsecret`, `dpapi` or `plaintext`), and `GMAIL_API_URL` and `GMAIL_TOKEN_URL` override the endpoints, which is useful for testing against a mock server instead of Google. Nothing here needs a paid plan: the tool talks to Google's public API with your own OAuth client.

## Questions people ask

### Can the Gmail CLI send email?

No, by design. It creates, updates and replies to drafts only, and each draft carries a web link for a human check.

### Where are my tokens stored?

In the OS keystore. On a headless Linux machine without one, you can opt into a file store with permissions 0600 by setting `GMAIL_ALLOW_PLAINTEXT_STORE=1`.

### Can it manage several Gmail accounts?

Yes. Every mailbox command needs an explicit account name, and `gmail account list` shows what is configured, so one command cannot silently act on the wrong mailbox.

## Try it

Install with `cargo install --git https://github.com/SpaceCorps/Gmail-Cli --locked`, or take a binary from the [v1.0.0 release](https://github.com/SpaceCorps/Gmail-Cli/releases/tag/v1.0.0) for macOS, Linux or Windows. Read the [repository](https://github.com/SpaceCorps/Gmail-Cli) and its [AGENTS.md](https://github.com/SpaceCorps/Gmail-Cli/blob/main/AGENTS.md). Related SpaceCorps tools: the [Bugsink CLI](https://spacecorps.tech/blog/bugsink-cli-self-hosted-error-tracking-rust.html) for error tracking and [open-apply](https://spacecorps.tech/blog/ai-agent-job-search-cli-open-apply.html), whose reply triage takes email text as input. The company blogs are at [play.spacecorps.tech](https://play.spacecorps.tech/blog/) and [space3d.dev](https://space3d.dev/blog/).

## More from the blog

-   [namecheap-cli: Namecheap Domains and DNS in Rust](https://spacecorps.tech/blog/namecheap-cli-domain-availability-dns-records-api-sandbox-rust.html)
-   [gh-issue-import: Bulk-Import GitHub Issues Safely](https://spacecorps.tech/blog/github-issue-importer-bulk-import-issues-yaml-json-rust-cli.html)
-   [brainwares: Agent Memory That Flags Stale Code](https://spacecorps.tech/blog/brainwares-markdown-memory-vault-outdated-code-rust-cli.html)
-   [open-browser: Give AI Agents a Real Logged-in Chrome](https://spacecorps.tech/blog/open-browser-agentic-browser-automation-chrome-rust-cli.html)

- [Transfer Claude Code Sessions Between Accounts (CLI)](https://spacecorps.tech/blog/transfer-claude-code-sessions-between-accounts.html)
- [Loopia CLI: Manage Domains and DNS Records in Rust](https://spacecorps.tech/blog/loopia-cli-dns-records-rust.html)
