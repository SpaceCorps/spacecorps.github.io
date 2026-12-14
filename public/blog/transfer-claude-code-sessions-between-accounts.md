---
title: "Transfer Claude Code Sessions Between Accounts (CLI)"
description: "Lost your Claude desktop Code-tab sessions after switching account or organization? claude-sessions, a Rust CLI, copies them to the profile the app shows."
canonical: "https://spacecorps.tech/blog/transfer-claude-code-sessions-between-accounts.html"
date: "2026-12-05"
updated: "2026-12-05"
---

# Transfer Claude Code Sessions Between Accounts (CLI)

SpaceCorps · 5 December 2026 · CLI

![A card for Claude-Sessions-Cli: transfer Claude desktop Code-tab sessions between accounts and organizations, a Rust command-line tool, MIT licensed](https://spacecorps.tech/blog/media/2026-12-05-claude-sessions-cli.webp)

*A card for Claude-Sessions-Cli: transfer Claude desktop Code-tab sessions between accounts and organizations, a Rust command-line tool, MIT licensed*

If your Claude desktop Code-tab sessions vanished after you signed in with another account or switched organization, you can transfer them back. `claude-sessions` is a small Rust command-line tool from SpaceCorps that copies Claude desktop Code-tab sessions between accounts and organizations on one machine. It does not touch the network, and it never modifies the profile it copies from. It is unofficial, so read the caveat below before you use it.

![The Claude Sessions CLI documentation site: Recover and transfer Claude desktop Code-tab sessions, with an install button and the dry-run command](https://spacecorps.tech/blog/media/transfer-claude-code-sessions-between-accounts-2.webp)

The screenshot is the project's [documentation site](https://spacecorps.github.io/Claude-Sessions-Cli/).

## Why do my Claude Code sessions disappear when I switch accounts?

The [README](https://github.com/SpaceCorps/Claude-Sessions-Cli/blob/main/README.md) explains the cause. The Claude desktop app keeps a separate session list for every account and organization. Sign in with a different account, or switch organization, and the sidebar looks empty, even though every session is still on disk. The conversation transcripts live in `~/.claude/projects/` and are shared by all accounts, so only the per-profile index is missing. `claude-sessions transfer` copies those index entries into the list the app is showing now. If you are new to the tool itself, Anthropic's [Claude Code](https://www.anthropic.com/claude-code) page and the introduction video below show what the Code tab is for.

[Introducing Claude Code, by Anthropic](https://www.youtube-nocookie.com/embed/AJpK3YTTKZ4)

*Introducing Claude Code, by Anthropic. Background on the product whose desktop sessions this tool moves around.*

## How do I transfer Claude Code sessions?

The README's quick start is two commands. Run the dry run first, look at what would move, then copy:

```bash
claude-sessions transfer --dry-run   # see what would move
claude-sessions transfer             # copy it
```

Then quit Claude completely (Cmd+Q on macOS) and reopen it, because the app only reads its session index at start-up. Install with Cargo, or download a binary for macOS (Apple Silicon or Intel), Linux (x86\_64 or ARM64) or Windows from the [v1.0.0 release](https://github.com/SpaceCorps/Claude-Sessions-Cli/releases/tag/v1.0.0):

```bash
cargo install --git https://github.com/SpaceCorps/Claude-Sessions-Cli --locked
```

A sensible order is to run `claude-sessions list` first to see every profile on the machine and how many sessions each holds, then `claude-sessions sessions` to inspect one, and only then `transfer`. The tool detects the signed-in account and its active organization from the app's local configuration, so by default you do not have to name a destination. If detection fails it exits with the `no_account` code and asks for `--to`. For the broader picture of Claude Code, see Anthropic's [Claude Code documentation](https://docs.claude.com/en/docs/claude-code/overview).

## Which commands does it have?

There are four, according to the README's command table:

| Command | What it does |
| :-- | :-- |
| `claude-sessions list` | Every account and org profile on this machine, its session count, and which one the app shows |
| `claude-sessions sessions [ACCOUNT[/ORG]]` | Sessions with id, title, working directory, archived flag and last activity |
| `claude-sessions transfer` | Copy sessions from every other profile into the current one |
| `claude-sessions agent-readme [--json]` | An operating manual for AI agents |

Output is YAML, and `--json` gives JSON. A profile is an `ACCOUNT/ORG` pair of UUIDs, and any unambiguous prefix works, as in `--from 1a2b/3c4d`. The `transfer` command also takes `--to`, `--session ID`, `--skip-archived` and `--dry-run`.

![The Claude Sessions CLI project card from its repository: a terminal window with the claude-sessions command and its subcommands](https://spacecorps.tech/blog/media/transfer-claude-code-sessions-between-accounts-3.webp)

The image above is the `og-image.png` from the repository's `docs` folder.

## How does it decide what to copy?

The README describes the rules. On macOS the app stores its index in `~/Library/Application Support/Claude/claude-code-sessions/<account>/<org>/`; Windows uses `%APPDATA%\Claude` and Linux `~/.config/Claude`. Each session has a `local_<uuid>.json` metadata file, deleted sessions leave a `deleted_<uuid>` tombstone, and `archived-sessions.idx` lists archived ids. If the destination already has a session but another profile holds a newer copy, the newer one replaces it and appears under `updated`, since continuing a session can move it to a new transcript. A session is skipped, with a stated `reason`, when the destination is already up to date, when you deleted it there, when its git worktree no longer exists, or when a newer copy lives in another profile. Rerunning is always safe. Scheduled tasks and organization-level connectors are not transferred, because they belong to the old account.

## Is it safe, and who is it for?

The README is direct: this tool is unofficial. It reads and writes the Claude desktop app's private session index, which can change between app versions, and it only ever copies. Set `CLAUDE_SESSIONS_DATA_DIR` to point it at another data directory. The tests run against a throwaway directory and never touch the real one. The project's [AGENTS.md](https://github.com/SpaceCorps/Claude-Sessions-Cli/blob/main/AGENTS.md) is the guide for contributors, and the site publishes an [llms.txt manual](https://spacecorps.github.io/Claude-Sessions-Cli/llms.txt) for agents. That manual lists the exit codes, for example `4` when no profile or session matched and `7` when the signed-in account cannot be detected. Those exit codes follow the same convention as our other command-line tools, such as the [Bugsink CLI](https://spacecorps.tech/blog/bugsink-cli-self-hosted-error-tracking-rust.html) and the [Gmail CLI](https://spacecorps.tech/blog/gmail-cli-rust-search-drafts-ai-agents.html), and our [open-apply post](https://spacecorps.tech/blog/ai-agent-job-search-cli-open-apply.html) shows the same agent-first approach to a different job.

## Questions people ask

### Will it delete my sessions or change my other account?

No. It copies, and the source profile is never modified, moved or deleted, according to the README.

### Does it need an internet connection or an API key?

No. The README states it makes no network calls, needs no API keys and sends no telemetry.

### What if the Claude app changes its storage format?

Then the tool may stop working until it is updated, as the README warns. Run `--dry-run` first and keep your transcripts in `~/.claude/projects/`, which the tool does not modify.

## Try it

Read the [repository](https://github.com/SpaceCorps/Claude-Sessions-Cli), the [README](https://github.com/SpaceCorps/Claude-Sessions-Cli/blob/main/README.md) and the [project site](https://spacecorps.github.io/Claude-Sessions-Cli/). More from SpaceCorps: the [Space3d engine post](https://spacecorps.tech/blog/space3d-engine.html), the [SpaceCorps 2027 game blog](https://play.spacecorps.tech/blog/) and the [engine blog](https://space3d.dev/blog/).

## More from the blog

-   [namecheap-cli: Namecheap Domains and DNS in Rust](https://spacecorps.tech/blog/namecheap-cli-domain-availability-dns-records-api-sandbox-rust.html)
-   [gh-issue-import: Bulk-Import GitHub Issues Safely](https://spacecorps.tech/blog/github-issue-importer-bulk-import-issues-yaml-json-rust-cli.html)
-   [brainwares: Agent Memory That Flags Stale Code](https://spacecorps.tech/blog/brainwares-markdown-memory-vault-outdated-code-rust-cli.html)
-   [open-browser: Give AI Agents a Real Logged-in Chrome](https://spacecorps.tech/blog/open-browser-agentic-browser-automation-chrome-rust-cli.html)

- [Bugsink CLI: Triage Self-Hosted Errors from the Terminal](https://spacecorps.tech/blog/bugsink-cli-self-hosted-error-tracking-rust.html)
- [Gmail CLI: Search, Threads and Drafts for AI Agents](https://spacecorps.tech/blog/gmail-cli-rust-search-drafts-ai-agents.html)
