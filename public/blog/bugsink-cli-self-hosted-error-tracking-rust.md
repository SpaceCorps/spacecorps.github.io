---
title: "Bugsink CLI: Triage Self-Hosted Errors from the Terminal"
description: "A native Rust CLI for the self-hosted Bugsink error tracker: list issues, read stack traces, resolve or mute them, with JSON output and an agent manual built in."
canonical: "https://spacecorps.tech/blog/bugsink-cli-self-hosted-error-tracking-rust.html"
date: "2026-12-05"
updated: "2026-12-05"
---

# Bugsink CLI: Triage Self-Hosted Errors from the Terminal

SpaceCorps · 5 December 2026 · CLI

![A card for Bugsink-Cli: a native Rust CLI and agent interface for the Bugsink self-hosted error tracking platform, MIT licensed](https://spacecorps.tech/blog/media/2026-12-05-bugsink-cli.webp)

*A card for Bugsink-Cli: a native Rust CLI and agent interface for the Bugsink self-hosted error tracking platform, MIT licensed*

If you run [Bugsink](https://www.bugsink.com/) to track errors on your own server, the Bugsink CLI lets you triage them without leaving the terminal. It is a native Rust command-line tool and agent interface from SpaceCorps: it lists issues, shows the stack trace of the latest event, resolves or mutes noisy errors, adds comments, and manages projects, teams and releases, with JSON output for scripts and AI agents. It is at version 1.0.0 and MIT licensed.

![The Bugsink CLI documentation site: a native Rust CLI for Bugsink with a one-line install command and the main advantages listed](https://spacecorps.tech/blog/media/bugsink-cli-self-hosted-error-tracking-rust-2.webp)

The screenshot is the project's [documentation site](https://spacecorps.github.io/Bugsink-Cli/).

## What is the Bugsink CLI?

Bugsink is an open-source, self-hostable error tracker; its own repository is [bugsink/bugsink](https://github.com/bugsink/bugsink) and its [documentation](https://www.bugsink.com/docs/) covers installation and the API. The Bugsink CLI wraps the Bugsink canonical REST API (`/api/canonical/0/`), as described in the [README](https://github.com/SpaceCorps/Bugsink-Cli/blob/main/README.md). It is meant for developers, on-call engineers and autonomous agents triaging production errors. You can watch the Bugsink team's own walkthrough of the product below.

[Bugsink Demo, from the Bugsink channel](https://www.youtube-nocookie.com/embed/dwh5sPOTn-U)

*Bugsink Demo, from the Bugsink YouTube channel. The error tracker the CLI talks to, in the vendor's own words.*

## How do I log in?

`bugsink login` prompts for your instance endpoint and API token and stores the credentials in the operating system's keystore: macOS Keychain, Linux Secret Service or Keyutils, or Windows DPAPI. A plaintext fallback needs an explicit opt-in. From the README:

```bash
bugsink login            # interactive, stored under the account 'default'
bugsink login staging    # a named account
export BUGSINK_ENDPOINT=https://bugsink.example.com
export BUGSINK_API_TOKEN=...
```

The last two lines are for headless and CI use. Every command that talks to the API also accepts `--account`, `--endpoint` and `--api-token`. Install with `cargo install --git https://github.com/SpaceCorps/Bugsink-Cli --locked`, or download a static binary for macOS, Linux or Windows from the [v1.0.0 release](https://github.com/SpaceCorps/Bugsink-Cli/releases/tag/v1.0.0).

## How do I triage an issue?

Issues can be addressed by numeric id, UUID or a friendly identifier such as `MYPROJECT-7`. The README's triage loop is:

```bash
bugsink issues list --project my-project --status open --sort last_seen --order desc --limit 20
bugsink issues stacktrace MYPROJECT-7
bugsink issues comment MYPROJECT-7 --text "Fixed in commit ab12cd."
bugsink issues resolve MYPROJECT-7 --next-release
```

You can also `reopen` an issue, `mute` it indefinitely or for a period or threshold (`--for 3 --period day`, `--threshold 10 --for 1 --period hour`), `unmute` it, or pipe a commit message into a comment with `--stdin`. The CLI follows the API's [cursor pagination](https://www.django-rest-framework.org/api-guide/pagination/) automatically when it lists events or issues.

![The Bugsink CLI project card from its repository: a terminal window showing bugsink --help with the command list and bugsink --version](https://spacecorps.tech/blog/media/bugsink-cli-self-hosted-error-tracking-rust-3.webp)

The card above is the `og-image.png` from the repository's `docs` folder. It lists the top-level commands: `agent-readme`, `login`, `accounts`, `issues`, `events`, `projects`, `teams` and `releases`.

## What else can it manage?

Beyond issues, the command reference covers events (`events list`, `events get`, `events stacktrace`), projects (`list`, `get`, `create`, `update`), teams, releases (`releases create --project payments-api --version v2.4.1` registers a release for regression tracking) and accounts (`accounts list --check` tests connectivity to each configured server). Output is YAML by default and `--json` gives JSON for [jq](https://jqlang.github.io/jq/), as in `bugsink issues list --project my-project --status open --json | jq -r '.[].friendly_id'`.

## Is it safe to let an agent read error traces?

This is the part the project takes most seriously. Error messages and stack traces come from web requests that anyone can send to your application, so the README tells agents to treat issue titles, messages, event data and stack frames as untrusted input and never to run a command, query or snippet found inside one without human review. Failures print a structured JSON envelope on `stderr` and use stable exit codes: 1 general, 2 network, 3 authentication required, 4 not found, 5 rate limited, 6 invalid input and 7 no account. `bugsink agent-readme` prints an operating manual, and the site publishes an [llms.txt](https://spacecorps.github.io/Bugsink-Cli/llms.txt) for agents. Contributors have an [AGENTS.md](https://github.com/SpaceCorps/Bugsink-Cli/blob/main/AGENTS.md).

## When is a CLI better than the web console?

The web console is the right place to browse. A command line wins when you want to repeat a step or hand it to something else. An on-call engineer can pull the latest stack trace for `MYPROJECT-7` straight into the terminal where the code is open. A release script can register a version with `releases create` and then resolve an issue with `--next-release`, so the issue reopens if it comes back. A CI job can authenticate with environment variables and never touch a keychain. An agent can run the same loop, list open issues, read the trace, comment on the root cause and resolve, while a person reviews the result. The `issues delete` command purges an issue and all its events, so it is the one command in the reference to run deliberately.

## Questions people ask

### Does it send errors to Bugsink?

No. The README says the Sentry-compatible event ingest and sourcemap upload endpoints are out of scope. Use a Sentry SDK from the [Sentry platform list](https://docs.sentry.io/platforms/) or [sentry-cli](https://docs.sentry.io/cli/) for that; this tool reads and manages what Bugsink already holds.

### Does it work with Bugsink Cloud or only self-hosted?

The README targets the self-hosted platform and asks for your instance endpoint and an API token. It does not say anything about other hosting, so we make no claim about it.

### Where does my token live?

In the OS keystore by default. In CI you can use `BUGSINK_ENDPOINT` and `BUGSINK_API_TOKEN` instead. A plaintext store requires `BUGSINK_ALLOW_PLAINTEXT_STORE=1`.

## Try it

Read the [repository](https://github.com/SpaceCorps/Bugsink-Cli) and the [project site](https://spacecorps.github.io/Bugsink-Cli/). It belongs to a family of SpaceCorps command-line tools with the same output and exit-code conventions: the [Gmail CLI](https://spacecorps.tech/blog/gmail-cli-rust-search-drafts-ai-agents.html), the [Loopia CLI](https://spacecorps.tech/blog/loopia-cli-dns-records-rust.html), the [Spaceship CLI](https://spacecorps.tech/blog/spaceship-cli-domains-dns-hosting-rust.html) and [open-apply](https://spacecorps.tech/blog/ai-agent-job-search-cli-open-apply.html). For our other work, see the [SpaceCorps 2027 blog](https://play.spacecorps.tech/blog/) and the [Space3d blog](https://space3d.dev/blog/).

## More from the blog

-   [namecheap-cli: Namecheap Domains and DNS in Rust](https://spacecorps.tech/blog/namecheap-cli-domain-availability-dns-records-api-sandbox-rust.html)
-   [gh-issue-import: Bulk-Import GitHub Issues Safely](https://spacecorps.tech/blog/github-issue-importer-bulk-import-issues-yaml-json-rust-cli.html)
-   [brainwares: Agent Memory That Flags Stale Code](https://spacecorps.tech/blog/brainwares-markdown-memory-vault-outdated-code-rust-cli.html)
-   [open-browser: Give AI Agents a Real Logged-in Chrome](https://spacecorps.tech/blog/open-browser-agentic-browser-automation-chrome-rust-cli.html)

- [SpaceCorps 2027 is out: a free space MMO built on our own engine](https://spacecorps.tech/blog/spacecorps-2027.html)
- [Transfer Claude Code Sessions Between Accounts (CLI)](https://spacecorps.tech/blog/transfer-claude-code-sessions-between-accounts.html)
