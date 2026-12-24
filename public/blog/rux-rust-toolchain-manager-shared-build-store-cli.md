---
title: "rux: Rust Toolchain Manager With a Shared Build Cache"
description: "rux is an early Rust CLI that installs toolchains, shares a size-capped build store across git worktrees and returns JSON diagnostics to AI agents."
canonical: "https://spacecorps.tech/blog/rux-rust-toolchain-manager-shared-build-store-cli.html"
date: "2026-12-23"
updated: "2026-12-23"
---

# rux: Rust Toolchain Manager With a Shared Build Cache

SpaceCorps · 23 December 2026 · CLI

![A card for rux: Rust toolchains, a shared, size-capped build store and agent-friendly commands in one CLI with an MCP server. Early 0.1, MIT.](https://spacecorps.tech/blog/media/2026-12-23-rux.webp)

*A card for rux: Rust toolchains, a shared, size-capped build store and agent-friendly commands in one CLI with an MCP server. Early 0.1, MIT.*

rux is a Rust toolchain manager, a size-capped build store and a set of everyday commands in one command-line tool. It targets a familiar problem: Cargo `target/` directories that keep growing, especially when coding agents build the same project in many git worktrees. The code is at [SpaceCorps/rux](https://github.com/SpaceCorps/rux) under the [MIT licence](https://github.com/SpaceCorps/rux/blob/main/LICENSE), and the [README](https://github.com/SpaceCorps/rux/blob/main/README.md) calls it early, version 0.1.

![A screenshot of the rux project site, showing the headline, the early access label and the install tabs](https://spacecorps.tech/blog/media/rux-rust-toolchain-manager-shared-build-store-cli-2.webp)

This is the front page of the [project site](https://spacecorps.github.io/rux/) on the day of writing.

## Why do Cargo target directories get so big?

[Cargo](https://doc.rust-lang.org/cargo/) writes build output to a `target/` directory inside each project by default, as its [build cache documentation](https://doc.rust-lang.org/cargo/reference/build-cache.html) explains. Each new checkout gets its own copy. With [git worktrees](https://git-scm.com/docs/git-worktree), one repository can have several checkouts at once, which is how many people run agents in parallel, and each one starts from an empty build directory.

The project site says its author found 130 GB of target directories across their own projects, mostly left behind by AI agents. That is one person's machine, not a benchmark, but it is the problem rux was written for.

The fix in rux is to move build output out of the projects. It goes into one managed store, `~/.rux/targets`, and by default all worktrees of a git repository share one directory. The store has a size budget, 40 GB unless you change it, and least recently used entries are evicted to stay under it.

![A diagram of several worktrees building into one shared store with least recently used eviction](https://spacecorps.tech/blog/media/rux-rust-toolchain-manager-shared-build-store-cli-3.webp)

This is a diagram drawn for this article, not a screenshot.

## How do I install rux?

Build it from source with Cargo, which means you need a Rust toolchain already for this first step:

```sh
cargo install --git https://github.com/spacecorps/rux
rux doctor
```

The README also shows a `curl | sh` line that runs [install.sh](https://github.com/SpaceCorps/rux/blob/main/install.sh). That script downloads a prebuilt binary from GitHub Releases, and at the time of writing the repository has [no published release](https://github.com/SpaceCorps/rux/releases), so there is nothing for it to download. Use the source build until a release appears. The [release workflow](https://github.com/SpaceCorps/rux/blob/main/.github/workflows/release.yml) is set up to build for macOS and Linux on x86\_64 and arm64. The README lists Windows testing as not done.

Once installed, rux does not need [rustup](https://rustup.rs). It downloads toolchains from `static.rust-lang.org` and verifies each archive against the SHA-256 in the official channel manifest before unpacking it. Installs are lock-guarded, so two agents asking for the same toolchain do not race.

## Which commands does it have?

The everyday set, from the [commands page](https://spacecorps.github.io/rux/docs/commands.html):

```sh
rux use stable       # pin the toolchain in rust-toolchain.toml
rux dev              # watch mode: re-run cargo check on change
rux check            # cargo fmt --check + cargo clippy --all-targets
rux test             # uses cargo-nextest if installed
rux build --release
```

`rux install` accepts `stable`, `beta`, `nightly`, an exact version such as `1.85.0`, or a dated nightly. Toolchain choice follows a fixed order: the `RUX_TOOLCHAIN` variable, then a [rust-toolchain file](https://rust-lang.github.io/rustup/overrides.html) found by walking up from the current directory, then your `rux default`, then stable.

rux does not replace the compiler. It runs cargo, rustc, [clippy](https://doc.rust-lang.org/clippy/) and rustfmt, and uses [nextest](https://nexte.st) and [sccache](https://github.com/mozilla/sccache) when they are installed. Trailing arguments pass through to cargo, and `rux cargo` and `rux exec` cover anything without its own verb.

## How do I control the disk space?

Start by looking. `rux scan` is read-only unless you add both `--delete` and `--yes`, so you can point it at your code folder to see what is already there:

```sh
rux scan ~/git          # list every cargo target/ dir and its size
rux status              # what is stored against the budget
rux gc --dry-run        # preview what would be evicted
```

Automatic garbage collection runs in the background after `build`, `check`, `test` and `run`. According to [how it works](https://spacecorps.github.io/rux/docs/how-it-works.html), it runs at most once per 10 minutes and never evicts an entry used in the last 30 minutes.

Settings live in `~/.rux/config.toml`, described on the [configuration page](https://spacecorps.github.io/rux/docs/config.html). `max_cache` sets the budget, and `target_mode` chooses between `shared` (one directory per repository), `project` (one per workspace path) and `local` (the usual `./target`).

The limit matters: rux 0.1 has no per-crate artifact cache of its own. It relies on Cargo's fingerprinting inside the shared directory, plus sccache if you have it. A content-addressed cache and a build daemon are listed as planned, not built.

For background, this third-party video is about the size of Rust's `target/` folder and work in Cargo itself. It is not about rux.

[Rust's target/ Folder Is Too Big: Cargo Is Finally Fixing It, by Aarambh Dev Hub](https://www.youtube-nocookie.com/embed/VMpTvkGXwjQ)

*Rust's target/ Folder Is Too Big, by Aarambh Dev Hub. A third-party video, not about this tool.*

## How does it work with AI agents?

Report commands take `--json`: `check`, `build`, `lint`, `fmt`, `test`, `status`, `gc`, `scan` and `list`. Diagnostics carry level, code, message, file, line and column, are deduplicated and are capped at 50 per step, so a noisy build does not flood an agent's context. Exit codes are `0` for success, `1` when the check, build or test failed, and `2` when rux itself failed.

`rux mcp` serves the same reports over the [Model Context Protocol](https://modelcontextprotocol.io) on stdio. In [Claude Code](https://claude.com/claude-code) it is one line:

```sh
claude mcp add rux -- rux mcp
```

The [MCP page](https://spacecorps.github.io/rux/docs/mcp.html) lists the tools: `rux_check`, `rux_build`, `rux_test`, `rux_lint`, `rux_status` and `rux_gc`. If you run several agents on one codebase, the related posts on [open-agents](https://spacecorps.tech/blog/open-agents-cli-promptware-memory-claude-codex-gemini.html) and [brainwares memory vaults](https://spacecorps.tech/blog/brainwares-markdown-memory-vault-outdated-code-rust-cli.html) cover other parts of that setup, and [DiskLens](https://spacecorps.tech/blog/disklens-rust-disk-usage-gauges-cli-gui.html) helps find what else is filling the disk.

## Questions people ask

### Does rux replace Cargo?

No. It orchestrates Cargo and the toolchain. Your `Cargo.toml` stays as it is, and Cargo still decides what needs rebuilding.

### Is it ready for daily use?

It is version 0.1. The README lists toolchain install and pinning, the shared store with eviction, structured reports, the MCP server and watch mode as working and tested. The site warns that commands and output formats may still change.

### Can I keep a normal target folder for one setup?

Yes. Set `target_mode = "local"`, or the `RUX_TARGET_MODE` variable, and builds go to `./target` as with plain Cargo.

## Try it

Read the [repository](https://github.com/SpaceCorps/rux) and the [getting started guide](https://spacecorps.github.io/rux/docs/), build it with Cargo and run `rux scan` on your code folder first. More from SpaceCorps: the [Space3d engine](https://spacecorps.tech/blog/space3d-engine.html), which is written in Rust, the [engine blog](https://space3d.dev/blog/) and the [game blog](https://play.spacecorps.tech/blog/).

## More from the blog

-   [Product Hunt CLI: Search and Scrape Launches in Rust](https://spacecorps.tech/blog/producthunt-cli-search-scrape-launches-topics-rust.html)
-   [LinkedIn CLI: Fetch Profiles and Posts in Rust](https://spacecorps.tech/blog/linkedin-cli-scrape-profiles-posts-rust.html)
-   [Twitter CLI: Search and Scrape X Tweets in Rust](https://spacecorps.tech/blog/twitter-cli-search-scrape-tweets-profiles-threads-rust.html)
-   [HeyReach CLI: LinkedIn Outreach from the Terminal](https://spacecorps.tech/blog/heyreach-cli-linkedin-outreach-campaigns-leads-rust.html)

- [Rutsa: A Mileage Log With Trips Kept on Your Phone](https://spacecorps.tech/blog/rutsa-mileage-log-app-encrypted-trips-on-phone.html)
- [Most Active GitHub Developers by Country, Without a Cap](https://spacecorps.tech/blog/most-active-github-developers-by-country-real-commits.html)
