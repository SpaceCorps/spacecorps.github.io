---
title: "open-agents: One CLI for Claude, Codex and Gemini"
description: "open-agents is a Rust CLI that drives claude, codex, gemini and four more agent CLIs with one set of flags, plus promptware memory the agent writes itself."
canonical: "https://spacecorps.tech/blog/open-agents-cli-promptware-memory-claude-codex-gemini.html"
date: "2026-12-12"
updated: "2026-12-12"
---

# open-agents: One CLI for Claude, Codex and Gemini

SpaceCorps · 12 December 2026 · CLI

![A card for open-agents: drive claude, codex, gemini, opencode, copilot, agy or any OpenAI-compatible proxy from one CLI, with promptware memory the agent writes itself](https://spacecorps.tech/blog/media/2026-12-12-open-agents.webp)

*A card for open-agents: drive claude, codex, gemini, opencode, copilot, agy or any OpenAI-compatible proxy from one CLI, with promptware memory the agent writes itself*

open-agents is a Rust command-line tool that drives any locally installed coding-agent CLI from one interface and gives the agent memory that survives the run. It ships as the binary `oa` (also called `open-agents`). This post summarises the [repository README](https://github.com/SpaceCorps/open-agents/blob/main/README.md): what the two ideas are, which providers it supports, and what the README says about licence and limits. The repository has no releases yet, so you install it from source.

## What problem does open-agents solve?

Claude Code, Codex, Gemini CLI and the others all take a prompt and stream back JSON, but each spells it differently. According to the README, open-agents knows each one's argv, its environment, its stdin convention, its reasoning-effort levels and how it signals that it is done. You pick a provider and a model, and the flags stay the same. It never installs or authenticates these tools: it drives the binary you already have, with the credentials it already has.

## Which providers does it drive?

Seven, listed in the README: `claude` ([Claude Code](https://claude.com/claude-code)), `codex` ([Codex](https://github.com/openai/codex)), `gemini` ([Gemini CLI](https://github.com/google-gemini/gemini-cli), which has no effort levels), `opencode` ([opencode.ai](https://opencode.ai)), `copilot` (run through `gh`, the [Copilot CLI](https://github.com/github/copilot-cli)), `antigravity` (binary `agy`, [Antigravity](https://antigravity.google)) and `proxy`, which is any [OpenAI-compatible](https://platform.openai.com/docs/api-reference/chat) endpoint reached through opencode with `--base-url`.

![A table of the seven providers, their binaries and notes, redrawn for this article from the README](https://spacecorps.tech/blog/media/open-agents-cli-promptware-memory-claude-codex-gemini-3.webp)

The table above is redrawn from the README and is not a screenshot. `oa doctor` reports which of these binaries are on your PATH and links the rest. `oa models list --provider=codex` prints what a provider advertises, which the README says is not a whitelist.

## What is a promptware?

A promptware is a folder with a `Program.md`, a `Memory/` directory and a `Tools/` directory. When you run one, open-agents compiles it into a single immutable prompt the README calls firmware. The firmware lists the agent's current memory, tells it how to read those files, and ends with a Reflection step that tells it to write back what it learned. The next run starts with that memory in the prompt.

![A diagram of Program.md, Memory and Tools compiled into firmware, sent through oa run to an agent CLI, with a reflection step writing memory back, drawn for this article](https://spacecorps.tech/blog/media/open-agents-cli-promptware-memory-claude-codex-gemini-2.webp)

This diagram is drawn for this article from the README and is not a screenshot. On disk it looks like this under `~/.open-agents/`: `agents/Reflect/Program.md` (what the agent is for), `agents/Reflect/Memory/*.md` (what it learned), `agents/Reflect/Tools/*` (scripts its program may call), `runs/00007.prompt.md` (the exact firmware sent), `runs/00007.jsonl` (the raw event stream) and `runs.sqlite3` (the run index). Memory files are one fact each, named for the fact, cross-referenced with `[[other-file]]`.

## How do I run it?

The README's quick start is three lines:

```bash
cargo install --git https://github.com/SpaceCorps/open-agents open-agents-cli
oa doctor
oa run --promptware=Reflect "find the slowest test in this repo and say why it is slow"
```

Other commands from the README: `oa run --provider=codex --effort=high "..."` for a one-off run with no memory, `echo "..." | oa run --provider=claude` to feed a prompt on stdin, `oa promptware new Researcher` and `oa promptware edit Researcher` to create and edit one, and `--dry-run` to see exactly what would be sent without sending it. Every command takes `--json`, so anything you can do interactively you can script, and `oa completions zsh > ~/.zfunc/_oa` sets up shell completion.

## How does the memory actually learn?

By prose, not code. The README is direct about this: nothing in the repository parses a reflection, scores a memory or expires one. The agent writes memories by shelling back into `open-agents memory write`, because the firmware told it to. You can also manage memory by hand with `oa memory list`, `read`, `write` and `delete`. The README's consequence is that you can change how your agents learn by editing prose, and that memory files are plain markdown in a plain directory: commit them, diff them, delete stale ones. The same idea of memory as markdown files appears in the sibling repository [brainwares](https://github.com/SpaceCorps/brainwares), a memory vault system for code files.

Here is a video on giving coding agents a memory, by a third party and not about open-agents:

[Give Your Coding Agents a Brain, by Coding Crash Courses](https://www.youtube-nocookie.com/embed/mHkK1EKT3ns)

*Give Your Coding Agents a Brain (Works for Claude Code, Codex and Cursor), by Coding Crash Courses. A third-party video, not about open-agents.*

## How do I run long jobs and configure defaults?

Use `--detach` to start a run in the background, then `oa runs list`, `oa runs logs 00007 --follow` and `oa runs cancel 00007`. Defaults live in `~/.open-agents/config.yaml` with per-promptware overrides: the README's example sets `provider: claude`, `effort: high` and `timeoutSeconds: 1800`, then overrides the `Researcher` promptware to use `codex` at `xhigh`. Precedence is global, then per-promptware, then the command line. The library crate `open-agents-core` (providers, the firmware compiler, the run supervisor and store) is usable on its own, and [AGENTS.md](https://github.com/SpaceCorps/open-agents/blob/main/AGENTS.md) lists the invariants that are easy to break.

For a real consumer, see [open-browser](https://github.com/SpaceCorps/open-browser), which hands its tasks to open-agents. We cover it in [giving an agent a real logged-in Chrome](https://spacecorps.tech/blog/open-browser-agentic-browser-automation-chrome-rust-cli.html). Other agent-facing tools from SpaceCorps include [open-apply](https://spacecorps.tech/blog/ai-agent-job-search-cli-open-apply.html) and [Gmail-Cli](https://spacecorps.tech/blog/gmail-cli-rust-search-drafts-ai-agents.html), and [Claude-Sessions-Cli](https://spacecorps.tech/blog/transfer-claude-code-sessions-between-accounts.html) moves Claude Code sessions between accounts.

## Questions people ask

### Does open-agents call a model API itself?

No. It shells out to the provider CLI you already have installed and logged in. The `proxy` provider is the exception in spirit: it points opencode at any OpenAI-compatible endpoint you give with `--base-url`.

### What is the licence?

The README says FSL-1.1-ALv2, the [Functional Source License](https://fsl.software): source-available, free for any use that is not a competing product, converting to Apache 2.0 two years after each release. It is not an OSI open-source licence, and the [LICENSE file](https://github.com/SpaceCorps/open-agents/blob/main/LICENSE) is in the repository.

### Is it ready for production?

The repository has no releases and the README makes no stability claims, so treat it as early. Run `cargo test`, `cargo clippy --all-targets -- -D warnings` and `cargo fmt --all --check` if you build it yourself.

## Try it

Install with the `cargo install` line above, run `oa doctor`, and read the [README](https://github.com/SpaceCorps/open-agents/blob/main/README.md) or browse the [repository](https://github.com/SpaceCorps/open-agents). Built in [Rust](https://www.rust-lang.org). More from SpaceCorps is on the [game blog](https://play.spacecorps.tech/blog/) and the [engine blog](https://space3d.dev/blog/).

## More from the blog

-   [namecheap-cli: Namecheap Domains and DNS in Rust](https://spacecorps.tech/blog/namecheap-cli-domain-availability-dns-records-api-sandbox-rust.html)
-   [gh-issue-import: Bulk-Import GitHub Issues Safely](https://spacecorps.tech/blog/github-issue-importer-bulk-import-issues-yaml-json-rust-cli.html)
-   [brainwares: Agent Memory That Flags Stale Code](https://spacecorps.tech/blog/brainwares-markdown-memory-vault-outdated-code-rust-cli.html)
-   [TikTok CLI: Scrape TikTok Profiles and Hashtags in Rust](https://spacecorps.tech/blog/tiktok-cli-scrape-tiktok-profiles-hashtags-rust.html)

- [spacemd: Molecular Dynamics in Rust, Viewed Live](https://spacecorps.tech/blog/spacemd-molecular-dynamics-rust-nanotip-molviewer.html)
- [open-browser: Give AI Agents a Real Logged-in Chrome](https://spacecorps.tech/blog/open-browser-agentic-browser-automation-chrome-rust-cli.html)
