---
title: "Rust Task Manager for Windows, macOS and Linux | SpaceCorps Blog"
description: "RustTaskManager is a native, open-source task manager with a desktop app, the rtm command line and an hour of history. No releases yet: build it from source."
canonical: "https://spacecorps.tech/blog/rust-task-manager-windows-macos-linux.html"
date: "2026-12-26"
updated: "2026-12-26"
---

# Rust Task Manager for Windows, macOS and Linux

SpaceCorps · 26 December 2026 · Rust

![A card for RustTaskManager: A native task manager for Windows, macOS and Linux, with a desktop app, a command line and an hour of history.](https://spacecorps.tech/blog/media/2026-12-26-rust-task-manager.webp)

*A card for RustTaskManager: A native task manager for Windows, macOS and Linux, with a desktop app, a command line and an hour of history.*

RustTaskManager is a Rust task manager for Windows, macOS and Linux, with one desktop app and one command line tool called `rtm`. It shows what the computer is doing now, and what was running at any moment in the last hour. The [README](https://github.com/SpaceCorps/RustTaskManager/blob/main/README.md) also says what it leaves out: no web view and no telemetry.

The project is very new. It has no published release yet, so today you build it from source. It is under the [MIT licence](https://github.com/SpaceCorps/RustTaskManager/blob/main/LICENSE).

## What can this task manager show?

The [repository](https://github.com/SpaceCorps/RustTaskManager) lists these pages. Processes are grouped by app or shown as a tree, with icons, status, CPU, memory, disk use and command line, and the shade of a cell shows what is busy. Performance has a chart for the CPU, every logical processor, memory, each disk and each network adapter. Ports shows which process holds a port, and jumps to it. Users shows what each user runs, and Details is a flat list with PID, status, reads, writes and threads.

![Screenshot from the repository: the Processes page, with processes grouped by name and CPU, memory and disk columns shaded by use](https://spacecorps.tech/blog/media/rust-task-manager-windows-macos-linux-2.webp)

The gaps are stated too. There is no GPU use, no network use per process, no startup programs, no services and no temperatures yet. If you need one of those, keep the tool your system ships with.

## How does the one hour history work?

A task manager usually answers the question too late. The fan spins up, you open the window, and the busy process has already finished. Here you click a moment in the last hour and see the busiest and the largest processes at that moment.

The [history source](https://github.com/SpaceCorps/RustTaskManager/blob/main/crates/rtm-engine/src/history.rs) keeps 3,600 moments, which is one hour at the default speed of one sample per second. Each moment stores the eight busiest processes and the four largest. The history lives in memory, so it covers time during which the program was running, not the hour before you started it.

![Screenshot from the repository: the Performance page with a CPU chart for each of four logical processors, and a list of memory, disks and a network adapter](https://spacecorps.tech/blog/media/rust-task-manager-windows-macos-linux-3.webp)

## Which commands does rtm have?

The command line has the same data as a live view, as tables and as JSON:

```console
$ rtm                          # live view
$ rtm list firefox -s memory   # search and sort
$ rtm ports 3000               # who uses port 3000?
$ rtm kill 4242 --tree         # end a process and all of its children
$ rtm status --json
$ rtm bench                    # how fast is all this on my computer?
```

The argument parser is written with [clap](https://docs.rs/clap), and [main.rs](https://github.com/SpaceCorps/RustTaskManager/blob/main/crates/rtm-cli/src/main.rs) shows the rest: `list`, `status` and `ports` accept `--json`, `ports` has `--listening`, and `kill` asks processes to exit unless you add `--force`.

In the desktop app you can end, suspend, resume or reprioritize a process, an app or a whole branch of the tree. Processes the system needs are refused. The [platform crate](https://github.com/SpaceCorps/RustTaskManager/blob/main/crates/rtm-platform/src/lib.rs) protects the first processes, kernel processes, the task manager itself, and named ones such as `launchd` and `WindowServer` on macOS or `lsass.exe` on Windows.

## Why is it fast?

The README gives the design choices. On Windows one system call reads all processes. On Linux the [/proc files](https://man7.org/linux/man-pages/man5/proc.5.html) stay open between samples. Sampling has its own thread, the window draws only when there is new data or input, and only visible rows are laid out. Text search and chart scaling have AVX-512, AVX2, SSE2 and NEON versions, picked with [Rust's architecture features](https://doc.rust-lang.org/std/arch/index.html) when the program starts.

The README also publishes `rtm bench` numbers from a 4-core cloud server with AVX-512: sampling a system with 87 processes took 176 µs, and searching 1,000 long command lines took 163 µs with scalar code and 11 µs with AVX-512. These come from one machine. Run `rtm bench` on yours.

## How do you build it?

You need a current stable [Rust](https://rustup.rs); the [workspace file](https://github.com/SpaceCorps/RustTaskManager/blob/main/Cargo.toml) names 1.95 as the minimum. Then:

```console
$ cargo run --release -p rtm-gui
$ cargo run --release -p rtm-cli
$ cargo test --workspace
```

The desktop app is built on [egui](https://github.com/emilk/egui). The code is split into small crates: one per operating system for reading and controlling processes, one that turns counters into rates and keeps history, and one for sorting and filtering without any UI toolkit.

## Are there installers?

Not yet. [docs/releasing.md](https://github.com/SpaceCorps/RustTaskManager/blob/main/docs/releasing.md) describes what a release is meant to contain: a setup file for Windows, DMG and PKG for macOS, DEB and tar.gz for Linux, and manifests for [winget](https://github.com/microsoft/winget-pkgs) and a Homebrew tap. None of those commands work before a release is published. The same document says the Windows setup is not code-signed and the release workflow does not yet sign or [notarize](https://developer.apple.com/documentation/security/notarizing-macos-software-before-distribution) the macOS build, so expect a warning from the system.

The video below is not about this project. It is the author of the original Windows Task Manager explaining that program, which is useful background on what a task manager has to get right.

[Inside Task Manager with Dave Plummer, the Original Author](https://www.youtube-nocookie.com/embed/Ve95Nh690l0)

*Inside Task Manager with Dave Plummer, the Original Author, by Dave's Garage.*

## Questions people ask

### Does it need administrator or root rights?

Not to start. Some fields of other users' processes stay empty without them: disk use and ports on Linux need root, CPU, memory and disk use on macOS need root, and user and command line on Windows need an administrator. The app never asks for more rights by itself.

### Does it send data anywhere?

The README states there is no telemetry.

### Can it run on another operating system?

Linux, macOS and Windows are supported. The README says a new system means implementing the `Backend` trait in a new crate and adding it to `rtm-platform`.

## Try it

Clone [RustTaskManager](https://github.com/SpaceCorps/RustTaskManager), run the desktop app and then `rtm ports` to see who is listening. For disk space rather than processes, see [DiskLens](https://spacecorps.tech/blog/disklens-rust-disk-usage-gauges-cli-gui.html). For another Rust command line tool from the company, read about [the rux toolchain manager](https://spacecorps.tech/blog/rux-rust-toolchain-manager-shared-build-store-cli.html), or about the [Space3d engine](https://spacecorps.tech/blog/space3d-engine.html). More from SpaceCorps: the [company site](https://spacecorps.tech), the [game blog](https://play.spacecorps.tech/blog/) and the [engine blog](https://space3d.dev/blog/).

## More from the blog

-   [Rust and SQLite Players Online Chart Service](https://spacecorps.tech/blog/rust-sqlite-players-online-chart-status-service.html)
-   [In-game news from a GitHub folder: SpaceCorps 2027](https://spacecorps.tech/blog/in-game-news-from-a-github-folder-game-announcements.html)
-   [Game Promo Videos in Code: Reels, Clocks, RSS](https://spacecorps.tech/blog/game-promo-videos-reel-editor-rss-feeds.html)
-   [SpaceCorps 2027 Mods: Code Your Own HUD and Screens](https://spacecorps.tech/blog/spacecorps-2027-mods-hud-scripting-python-cli.html)

- [Serve Markdown to AI Agents with Caddy](https://spacecorps.tech/blog/serve-markdown-to-ai-agents-caddy.html)
- [CLI tools for AI agents: exit codes and JSON errors](https://spacecorps.tech/blog/cli-tools-for-ai-agents-exit-codes-json-errors.html)
