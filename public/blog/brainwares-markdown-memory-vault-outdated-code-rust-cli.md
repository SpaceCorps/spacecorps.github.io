---
title: "brainwares: Agent Memory That Flags Stale Code | SpaceCorps Blog"
description: "brainwares (bw) keeps wiki-linked markdown memory for coding agents and marks a note OUTDATED when the code it references changes. Rust CLI, MIT, early."
canonical: "https://spacecorps.tech/blog/brainwares-markdown-memory-vault-outdated-code-rust-cli.html"
date: "2026-12-13"
updated: "2026-12-13"
---

# brainwares: Agent Memory That Flags Stale Code

SpaceCorps · 13 December 2026 · CLI

![A card for brainwares: a memory vault for code, wiki-linked markdown notes tied to file hashes so memories go OUTDATED when the code changes. Rust CLI, MIT](https://spacecorps.tech/blog/media/2026-12-13-brainwares.webp)

*A card for brainwares: a memory vault for code, wiki-linked markdown notes tied to file hashes so memories go OUTDATED when the code changes. Rust CLI, MIT*

brainwares is agent memory for coding agents that notices when it has gone stale. It is a Rust command-line tool, `bw`, that stores an Obsidian-style vault of markdown notes, ties each note to the code files it describes by hash, and reports a note as `OUTDATED` the moment one of those files changes. This post explains how the vault, the hashes and the commands fit together, using only what the [repository README](https://github.com/SpaceCorps/brainwares/blob/main/README.md) says. There are no releases yet, so you build it from source.

## What is brainwares?

Its README describes it as "Obsidian-style cross-referenced markdown memory storage meets Promptware", a cross-platform, dependency-free CLI written in [Rust](https://www.rust-lang.org) for agents such as Claude Code. The agent keeps a local, compounding knowledge graph of memories, and each memory can point at real source files. When a referenced file changes, the memory is flagged, which tells the agent to reflect and update what it knows instead of trusting a note that no longer matches the code.

The build is two commands, from the README:

```bash
git clone https://github.com/SpaceCorps/brainwares.git
cd brainwares
cargo build --release
```

Then move `target/release/brainwares` (or `bw`) onto your `PATH`. The only prerequisite is Rust and Cargo.

## What does a memory look like?

A note is a plain markdown file with YAML frontmatter. The [YAML](https://yaml.org) block holds a title, tags, a timestamp and a list of references, each a file path plus its hash. The README's example:

```markdown
---
title: Auth Flow
references:
  - path: "src/auth.rs"
    hash: "a1c2d3e4f5..."
tags: [auth, security]
last_updated: 2026-07-10T11:47:30Z
---

# Auth Flow

This page documents the authentication mechanics implemented in [[src/auth.rs]].
```

The `[[double-bracket]]` syntax is the same [internal link](https://help.obsidian.md/links) style that [Obsidian](https://obsidian.md) uses, so notes can link to each other and brainwares resolves backlinks. If you want a visual primer on that idea, here is a third-party video on backlinks in Obsidian, not about brainwares:

[How to See Backlinks in Obsidian (Step by Step), by Lvl 99 TechSkillz](https://www.youtube-nocookie.com/embed/BgXYKWMau04)

*How to See Backlinks in Obsidian (Step by Step), by Lvl 99 TechSkillz. A third-party video, not about brainwares.*

## How does a memory become OUTDATED?

`bw link <memory_name> <code_path>` adds a file and its current hash to the note's frontmatter. The repository's [hash module](https://github.com/SpaceCorps/brainwares/blob/main/src/hash.rs) computes a SHA-256 digest of the file. `bw status` recomputes the hashes of every referenced file, checks for broken wiki-links and lists orphan notes. A mismatch is reported as `[OUTDATED CODE]` next to the file. `bw update <memory_name> [code_path]` recalculates the stored hashes once the note matches the code again.

The README's agent loop has four steps: the agent runs `bw compile refactor --file src/main.rs` and receives instructions plus the relevant memories; it edits `src/main.rs`, which changes the hash; `bw status` reports that memory `auth-flow` has an outdated reference; the agent rewrites `auth-flow.md` to match the new code and runs `bw update auth-flow`.

![A diagram of the brainwares loop: compile, edit, status flags OUTDATED, rewrite the note, update the hash, drawn for this article](https://spacecorps.tech/blog/media/brainwares-markdown-memory-vault-outdated-code-rust-cli-2.webp)

The diagram is drawn for this article from the README and is not a screenshot. Note what the hash does and does not tell you: it says a file changed, not that the note is wrong, so a person or agent still has to read both and decide.

## What is inside the vault?

`bw init` creates a `.brainwares/` directory in the current project, laid out like this:

-   `config.json` for settings such as ignore patterns and paths.
-   `memories/` for the markdown pages, with `index.md` as the entry point.
-   `programs/` for promptware templates, which are agent instructions such as `refactor.md`.
-   `logs/` for execution history.

A global vault is also possible: `bw add <name> --global` creates a note in a user-wide vault. The repository itself ships a vault, so you can open its [getting-started note](https://github.com/SpaceCorps/brainwares/blob/main/.brainwares/memories/getting-started.md) and its [refactor program](https://github.com/SpaceCorps/brainwares/blob/main/.brainwares/programs/refactor.md) as working examples. The getting-started note even suggests a test: run `bw status`, add a space to `Cargo.toml`, run it again and watch the note flip to outdated, then fix it with `bw update getting-started`.

![A diagram of the vault folders feeding bw compile and bw status, drawn for this article](https://spacecorps.tech/blog/media/brainwares-markdown-memory-vault-outdated-code-rust-cli-3.webp)

This is also drawn for this article, not captured from the tool.

## What can the commands do?

The README's reference table lists these commands:

-   `bw init`, `bw add`, `bw link`, `bw update`: create the vault, create a note, attach a code file, re-verify.
-   `bw status`, `bw shake`: audit hashes and links; `shake` reports dead links, prunes orphan notes and deletes empty log files.
-   `bw query <term>`, `bw read <memory_name>`: search by title, tag or content, and render a page with its reference status and backlinks.
-   `bw compile <program> [args...]`: build one payload from Firmware, a Program, the memory and your arguments. This is the promptware compiler.
-   `bw index`: scan top-level directories and bootstrap a note for each, linking key files.
-   `bw integrate`, `bw doctor`: configure global Antigravity agent rules and audit your installation.
-   `bw ui [--port <port>]`: a minimal web dashboard to explore memories and backlinks.

The repository also carries a [CLAUDE.md](https://github.com/SpaceCorps/brainwares/blob/main/CLAUDE.md) that tells an agent to run `bw status` before changing code, read notes with `bw read` or `bw query`, and update outdated notes afterwards. That file is the practical way to make an agent follow the loop.

## How does it relate to other SpaceCorps tools?

brainwares is the memory half of an idea the company's agent tools share. The [open-agents post](https://spacecorps.tech/blog/open-agents-cli-promptware-memory-claude-codex-gemini.html) covers a CLI that drives several agent CLIs with promptware memory, [open-browser](https://spacecorps.tech/blog/open-browser-agentic-browser-automation-chrome-rust-cli.html) gives an agent a real Chrome, and [open-apply](https://spacecorps.tech/blog/ai-agent-job-search-cli-open-apply.html) is an agent-driven CLI for job search. The source repositories are [open-agents](https://github.com/SpaceCorps/open-agents) and [open-browser](https://github.com/SpaceCorps/open-browser). The README itself does not describe how brainwares is wired into those tools, so treat them as neighbours, not as a documented integration.

## Questions people ask

### Does brainwares need a server or an API key?

The README calls it dependency-free and local: the vault is files in your project. It does not describe any model call, so no key is needed by the tool itself. The optional `bw ui` dashboard is a local web page.

### Is it only for Claude Code?

No. The README names Claude Code as an example and `bw integrate` configures Antigravity rules, but the format is plain markdown and a CLI, so any agent that can run shell commands can use it. The repository also includes `.cursorrules` and `.windsurfrules` files alongside `CLAUDE.md`.

### How mature is it and what is the licence?

It is early: the repository has no releases and you build it with `cargo build --release`. The licence is [MIT](https://opensource.org/license/mit), see the [LICENSE file](https://github.com/SpaceCorps/brainwares/blob/main/LICENSE).

## Try it

Build it as above, run `bw init` and `bw add auth-flow`, link a file with `bw link auth-flow src/auth.rs`, then change that file and run `bw status`. The code is in the [source folder](https://github.com/SpaceCorps/brainwares/tree/main/src) of the [brainwares repository](https://github.com/SpaceCorps/brainwares). More SpaceCorps writing is on the [game blog](https://play.spacecorps.tech/blog/) and the [engine blog](https://space3d.dev/blog/).

## More from the blog

-   [namecheap-cli: Namecheap Domains and DNS in Rust](https://spacecorps.tech/blog/namecheap-cli-domain-availability-dns-records-api-sandbox-rust.html)
-   [open-agents: One CLI for Claude, Codex and Gemini](https://spacecorps.tech/blog/open-agents-cli-promptware-memory-claude-codex-gemini.html)
-   [TikTok CLI: Scrape TikTok Profiles and Hashtags in Rust](https://spacecorps.tech/blog/tiktok-cli-scrape-tiktok-profiles-hashtags-rust.html)
-   [Stack Overflow CLI: Search and Scrape in Rust](https://spacecorps.tech/blog/stackoverflow-cli-search-scrape-questions-answers-rust.html)

- [open-browser: Give AI Agents a Real Logged-in Chrome](https://spacecorps.tech/blog/open-browser-agentic-browser-automation-chrome-rust-cli.html)
- [gh-issue-import: Bulk-Import GitHub Issues Safely](https://spacecorps.tech/blog/github-issue-importer-bulk-import-issues-yaml-json-rust-cli.html)
