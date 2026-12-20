---
title: "Notify CLI: Slack, Gmail and Desktop Alerts in Rust"
description: "A native Rust CLI that sends desktop notifications, blocking dialogs, Slack webhook posts and Gmail emails from one command, with JSON output for AI agents."
canonical: "https://spacecorps.tech/blog/notify-cli-rust-slack-webhook-gmail-desktop-alerts.html"
date: "2026-12-17"
updated: "2026-12-17"
---

# Notify CLI: Slack, Gmail and Desktop Alerts in Rust

SpaceCorps · 17 December 2026 · CLI

![A card for Notify-Cli: a Rust CLI that sends a desktop notification, a blocking message box, a Slack webhook post or a Gmail email on macOS, Linux and Windows, v1.0.0, MIT](https://spacecorps.tech/blog/media/2026-12-17-notify-cli.webp)

*A card for Notify-Cli: a Rust CLI that sends a desktop notification, a blocking message box, a Slack webhook post or a Gmail email on macOS, Linux and Windows, v1.0.0, MIT*

The Notify CLI tells you, or your team, that a job is done. One native Rust binary named `notify` sends a desktop notification, a blocking message box, a Slack webhook message or a Gmail email, which makes it a handy last line for a long build, a deploy script or an AI agent. According to its [README](https://github.com/SpaceCorps/Notify-Cli/blob/main/README.md) it runs on macOS, Linux and Windows. The first stable release is [v1.0.0](https://github.com/SpaceCorps/Notify-Cli/releases/tag/v1.0.0), the code is at [SpaceCorps/Notify-Cli](https://github.com/SpaceCorps/Notify-Cli) and the licence is MIT.

![The project card for the Notify CLI, taken from the repository's docs folder](https://spacecorps.tech/blog/media/notify-cli-rust-slack-webhook-gmail-desktop-alerts-2.webp)

The picture is the `og-image.png` from the repository's `docs` folder, the card of the [project site](https://spacecorps.github.io/Notify-Cli/). For the Slack side, this short third-party video shows how an incoming webhook is set up:

[Slack Webhook integration in 2 mins, by Shivesh Abhishek](https://www.youtube-nocookie.com/embed/QbX1wlPxDG4)

*Slack Webhook integration in 2 mins, by Shivesh Abhishek. A third-party video, not part of this project.*

## What can the Notify CLI send?

Four kinds of message, each a subcommand. `notify system` shows a non-blocking desktop notification. `notify message-box` opens a modal dialog and blocks until the user clicks OK. `notify slack` posts to a Slack [incoming webhook](https://api.slack.com/messaging/webhooks). `notify email` sends mail through the [Gmail API](https://developers.google.com/gmail/api). The README adds `notify accounts` for saved profiles and `notify agent-readme`, an embedded manual for agents. The tool began as `Notify.Console` by Niels Bosma, and the [about page](https://spacecorps.github.io/Notify-Cli/about.html) and the [original repository](https://github.com/nielsbosma/Notify.Console) describe that lineage; SpaceCorps rebuilt it in Rust 2024.

![A diagram of the four notify subcommands and where each one sends its message, drawn for this article](https://spacecorps.tech/blog/media/notify-cli-rust-slack-webhook-gmail-desktop-alerts-3.webp)

This is a diagram of the README, not a screenshot. The platform engines in the first two boxes are the ones the README lists.

## How do I install it?

The README gives a Cargo command:

```bash
cargo install --git https://github.com/SpaceCorps/Notify-Cli --locked
```

The README also tabulates standalone archives for macOS (Apple Silicon and Intel), Linux x86\_64 (static musl) and Windows x64. At the time of writing, the v1.0.0 release page lists no attached files, so building from source with Cargo is the route that is certain to work today. The README's cold-start figure of 1 to 3 ms with no runtime dependencies is the project's own claim and was not measured for this post.

## How do I get a desktop notification when a command finishes?

```bash
notify system --title "Build Finished" --description "All tests passed in 3.4s"
```

The README says this uses `osascript` on macOS, `notify-send` on Linux and a PowerShell `NotifyIcon` on Windows, so those tools must be present on the machine. Because it is an ordinary command, you can chain it: `make test && notify system --title "Tests" --description "passed"`. When you need a decision rather than a nudge, the blocking form waits for the user:

```bash
notify message-box --title "Deploy Ready" --message "Review complete. Proceed with deployment?"
```

It uses `display dialog` on macOS, `zenity --info` on Linux and a Windows `MessageBox`, and it blocks the calling process until the dialog is dismissed. The README describes it as a way to get critical user confirmation.

## How do I post to Slack from the terminal?

Slack needs a webhook URL, which you create in Slack following the [webhook guide](https://api.slack.com/messaging/webhooks). Then:

```bash
notify slack --webhook-url "https://hooks.slack.com/services/..." --message "Production deploy completed"
notify slack alerts --message "High CPU alert on worker node 3"
cat alert.json | notify slack alerts
```

The first form passes the URL directly, the second uses a saved profile called `alerts`, and the third pipes a payload from stdin. For rich messages, `--json-payload` accepts custom JSON including [Block Kit](https://api.slack.com/block-kit) blocks, and the README mentions channel and username overrides. Saving a profile is one command, per the [authentication guide](https://spacecorps.github.io/Notify-Cli/auth.md):

```bash
notify accounts add alerts --type slack --webhook-url "https://hooks.slack.com/services/..." --channel "#alerts"
```

## How do I send email, with attachments or as a draft?

```bash
notify email work --to "team@company.com" --subject "Status" --body "All checks green"
notify email work --to "client@company.com" --subject "Invoices" --body "Attached" --attach invoice.pdf
notify email work --to "client@company.com" --subject "Draft Proposal" --body "Draft..." --draft
```

The README lists To, CC and BCC recipients, attachments up to 25 MB, HTML bodies piped through stdin with an automatic plain-text fallback, and `--draft` to create a Gmail draft without sending. Credentials are OAuth 2.0 access tokens or bearer tokens, according to the authentication guide, set with `notify accounts add work --type email --from "me@company.com"` or the `GMAIL_TOKEN` and `NOTIFY_EMAIL_TOKEN` environment variables. The guide does not describe obtaining or refreshing a token for you, so plan for that step. If you want to read and search mail as well, the [Gmail CLI](https://spacecorps.tech/blog/gmail-cli-rust-search-drafts-ai-agents.html) is the companion tool.

## Where are my secrets stored?

In the operating system's keystore: the macOS Keychain, the Linux Secret Service through `secret-tool`, or Windows DPAPI. Per the guide, plaintext storage is opt-in only, through `NOTIFY_ALLOW_PLAINTEXT_STORE=1` for headless runners with no keystore, which writes a `chmod 0600` file. `NOTIFY_CONFIG_DIR` moves the configuration directory. To avoid leaking a webhook into shell history, pipe it: `printf '%s' "$SLACK_WEBHOOK_URL" | notify accounts add alerts --type slack --api-key-stdin`.

## How does it work with AI agents?

Output is YAML by default and JSON with `--json`. Errors come back as a structured envelope with an error message, a code, detail and a remediation line, for example `no_account` with the command that adds the missing profile. The README names the categories `auth_required`, `not_found`, `rate_limited`, `invalid_input` and `no_account`, and `notify agent-readme --json` prints the full manual offline. The site also publishes [llms.txt](https://spacecorps.github.io/Notify-Cli/llms.txt) and the [pricing and licensing page](https://spacecorps.github.io/Notify-Cli/pricing.md). The same conventions appear in the [Bugsink CLI](https://spacecorps.tech/blog/bugsink-cli-self-hosted-error-tracking-rust.html) and the [Namecheap CLI](https://spacecorps.tech/blog/namecheap-cli-domain-availability-dns-records-api-sandbox-rust.html).

## Questions people ask

### Does the message box work on every Linux desktop?

The README says it uses `zenity`, so it needs that program. It does not claim more.

### Can an agent use it to ask for approval?

`notify message-box` blocks until a person responds, which fits a confirmation step. The README gives no further protocol for it.

### Does it cost anything?

No. The tool is MIT-licensed. Slack and Gmail have their own terms.

## Try it

Install with Cargo, run `notify system --title "Hello" --description "It works"`, then save a Slack profile. Start from the [repository](https://github.com/SpaceCorps/Notify-Cli) and the [docs index](https://github.com/SpaceCorps/Notify-Cli/blob/main/docs/index.md). More from SpaceCorps: the [game blog](https://play.spacecorps.tech/blog/) and the [engine blog](https://space3d.dev/blog/).

## More from the blog

-   [Tic CLI: Swedish Company Lookup from the Terminal](https://spacecorps.tech/blog/tic-cli-swedish-company-lookup-beneficial-owners-rust-ai-agents.html)
-   [Storage CLI: Share a Folder as an Azure SAS Link](https://spacecorps.tech/blog/storage-cli-azure-blob-sas-link-share-folder-rust.html)
-   [namecheap-cli: Namecheap Domains and DNS in Rust](https://spacecorps.tech/blog/namecheap-cli-domain-availability-dns-records-api-sandbox-rust.html)
-   [gh-issue-import: Bulk-Import GitHub Issues Safely](https://spacecorps.tech/blog/github-issue-importer-bulk-import-issues-yaml-json-rust-cli.html)

- [Youtube CLI: Search and Scrape YouTube in Rust](https://spacecorps.tech/blog/youtube-cli-search-scrape-youtube-subtitles-rust.html)
- [Samsung Art Mode CLI: Control The Frame TV in Rust](https://spacecorps.tech/blog/samsung-artmode-cli-rust-control-frame-tv-art-mode.html)
