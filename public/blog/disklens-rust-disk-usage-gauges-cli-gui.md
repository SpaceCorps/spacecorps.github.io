---
title: "DiskLens: Disk Usage Gauges in Rust, CLI and GUI"
description: "DiskLens is a Rust disk space visualizer that shows each folder as a percentage of the whole disk, in a fast terminal CLI with JSON output or a desktop GUI."
canonical: "https://spacecorps.tech/blog/disklens-rust-disk-usage-gauges-cli-gui.html"
date: "2026-12-18"
updated: "2026-12-18"
---

# DiskLens: Disk Usage Gauges in Rust, CLI and GUI

SpaceCorps · 18 December 2026 · Open source

![A card for DiskLens: a disk space visualizer in Rust with per-folder gauges as a percentage of the whole disk, parallel scanning, JSON output and an optional native GUI, v0.1.0, MIT](https://spacecorps.tech/blog/media/2026-12-18-disklens.webp)

*A card for DiskLens: a disk space visualizer in Rust with per-folder gauges as a percentage of the whole disk, parallel scanning, JSON output and an optional native GUI, v0.1.0, MIT*

DiskLens is a disk space visualizer written in Rust that answers one question: which folders are eating my drive? Instead of listing raw sizes, it draws a gauge for each folder showing what percentage of the whole disk it occupies. According to its [README](https://github.com/SpaceCorps/DiskLens/blob/main/README.md) it is a terminal tool first, with an optional native desktop window from the same binary. The code is at [SpaceCorps/DiskLens](https://github.com/SpaceCorps/DiskLens), the only release so far is [v0.1.0](https://github.com/SpaceCorps/DiskLens/releases/tag/v0.1.0) from 26 September 2026, and the licence is MIT.

![The project card for DiskLens, generated from the repository's metadata](https://spacecorps.tech/blog/media/2026-12-18-disklens.webp)

The repository has no screenshots, so the images in this post are drawn for the article from the README's own text. If you prefer a video on the same problem with a different tool, this third-party walkthrough covers the classic `ncdu` on Linux:

[NCDU: Find Out Whats Eating Your Disk Space (Linux), by KristalOfComputer](https://www.youtube-nocookie.com/embed/4slHXd-Z_Mw)

*NCDU: Find Out Whats Eating Your Disk Space (Linux), by KristalOfComputer. A third-party video about a different tool, not part of this project.*

## What does DiskLens show that du does not?

The classic [`du`](https://www.gnu.org/software/coreutils/manual/html_node/du-invocation.html) prints sizes. DiskLens prints sizes too, but its main column is a gauge. The README describes three modes: Disk %, which is the share of your entire storage drive a folder occupies; Folder %, which is the share relative to its siblings in the current directory; and a dual mode that shows both side by side. The point is that 50 GB means little until you know it is 5.4% of the drive.

The gauge is also coloured by severity, using thresholds the README spells out. Massive is anything above 5.0% of the disk, in crimson. Heavy is 1.0% to 5.0%, in amber. Moderate is 0.2% to 1.0%, in sky blue. Light is below 0.2%, in emerald. A scan of a source folder therefore turns red where the real problems are.

## What does the terminal output look like?

Here is the README's example, as shown in the project:

![The README's example CLI output set as an image, not a screenshot](https://spacecorps.tech/blog/media/disklens-rust-disk-usage-gauges-cli-gui-2.webp)

The columns are the gauge, DISK %, DIR %, size, item count and name. The footer reports the total, the percentage of the entire disk and the scan time. One detail worth reading carefully: the README's features list says a terminal scan completes in tens of milliseconds, while its own example footer shows `Scanned in 5734ms` for a 178 GB target whose largest folder holds over 150,000 items. Both are the project's own statements, and this post has not measured either, so treat the speed as workload-dependent.

## How do I install it?

The README offers two routes. The first is a pre-built archive from the [releases page](https://github.com/SpaceCorps/DiskLens/releases) for macOS on Apple Silicon and Intel, Linux x86\_64 (glibc) and Windows x86\_64. The second is Cargo:

```bash
cargo install --git https://github.com/SpaceCorps/DiskLens
```

For a quick install on macOS or Linux, the README downloads the archive with `curl` and moves the `disklens` binary onto your PATH, for example `~/.local/bin`. The binary is a single executable that contains both the terminal tool and the desktop app. The project describes itself as built on Rust edition 2024, so a recent toolchain from [rust-lang.org](https://www.rust-lang.org) is needed for the Cargo route.

## Which commands do I actually need?

The CLI is deliberately small. These are the README's examples:

```bash
disklens                 # scan the current directory
disklens ~/git           # scan a target directory
disklens ~/git -n 10     # top 10 heaviest entries
disklens -a              # include hidden files and dotfolders
disklens ~/git --json    # structured JSON for scripts or LLM tools
```

`-n` limits the list, `-a` includes dotfolders such as `.git` and `.cache`, and `--json` prints structured output for automation. The README does not publish a JSON schema, so check the output yourself before depending on its field names. If you are scripting around other SpaceCorps command-line tools, the [Storage CLI post](https://spacecorps.tech/blog/storage-cli-azure-blob-sas-link-share-folder-rust.html) and the [Notify CLI post](https://spacecorps.tech/blog/notify-cli-rust-slack-webhook-gmail-desktop-alerts.html) show the same agent-friendly habits.

## How does the desktop app work?

Pass `--gui` and the same binary opens a native window:

```bash
disklens --gui
disklens ~/git/spacecorps --gui
```

The README lists an explorer with clickable breadcrumbs, Back, Forward and Up history, a direct path field opened with Cmd+L, a sidebar with Home, Downloads, Documents, Desktop and Root, a drive selector, and pinned bookmarks. Filter presets cover All Items, Folders Only, Heavy (over 100 MB), Massive (over 1 GB) and Dev Artifacts, which means `.git`, `node_modules`, `target` and `build`. That last filter is aimed at the usual suspects on a developer's laptop.

Actions include Reveal in Finder or the file manager, Open in Terminal at the target path, Copy Path and a safe Move to Trash that previews the space you would reclaim. The README gives recipes for a macOS launcher built with `osacompile`, a Linux `.desktop` entry and a Windows shortcut with `--gui` appended.

## How is it built?

The README's architecture section lists `cli.rs` for the parallel scanner and JSON output, `scanner.rs` for the background worker pool and caching, `volume.rs` for disk capacity and a `ui/` folder of panels for the desktop app.

![A diagram of the DiskLens severity bands and engine, drawn for this article](https://spacecorps.tech/blog/media/disklens-rust-disk-usage-gauges-cli-gui-3.webp)

This is a diagram, not a screenshot. Per the README, traversal uses [rayon](https://docs.rs/rayon) parallel iterators across CPU cores and `libc::statvfs` for disk capacity (see the [statvfs man page](https://man7.org/linux/man-pages/man3/statvfs.3.html)). In the GUI, child items list immediately while subdirectory sizes stream back asynchronously, and an in-memory cache makes moving back and forth instant. The desktop look follows the SpaceCorps palette, the same family as the [design system](https://spacecorps.tech/blog/spacecorps-design-system-react-component-library.html).

## Questions people ask

### Is DiskLens stable?

It is early. There is one release, v0.1.0, and the README documents no roadmap. Moving files to the trash is a destructive-adjacent action, so use the preview and check what you select.

### Does it work on Windows and Linux?

The README's badges and download table list macOS, Linux and Windows. The Linux build is x86\_64 with glibc, and the README gives no ARM Linux package.

### How is it different from ncdu or du?

The README does not compare itself to other tools. What it offers is the percentage-of-disk gauge, severity colours, JSON output and an optional GUI in one binary. For another Rust-based SpaceCorps project, read about [Open Glass](https://spacecorps.tech/blog/open-glass-apple-glass-ui-react-rust-webgl2.html).

## Try it

Install with Cargo or download the v0.1.0 archive, then run `disklens ~/ -n 10` and look for the red bars. Start from the [repository](https://github.com/SpaceCorps/DiskLens), its [CI runs](https://github.com/SpaceCorps/DiskLens/actions) and the [README](https://github.com/SpaceCorps/DiskLens/blob/main/README.md). SpaceCorps is also building a game and an engine: the [game blog](https://play.spacecorps.tech/blog/), the [engine blog](https://space3d.dev/blog/) and the [Space3d engine post](https://spacecorps.tech/blog/space3d-engine.html).

## More from the blog

-   [Most Active GitHub Developers by Country, Without a Cap](https://spacecorps.tech/blog/most-active-github-developers-by-country-real-commits.html)
-   [Rutsa: A Mileage Log With Trips Kept on Your Phone](https://spacecorps.tech/blog/rutsa-mileage-log-app-encrypted-trips-on-phone.html)
-   [Gilect: React WebGL Glass UI, Mirror Pattern](https://spacecorps.tech/blog/gilect-react-webgl-glass-ui-mirror-pattern-three-fiber.html)
-   [spacemd: Molecular Dynamics in Rust, Viewed Live](https://spacecorps.tech/blog/spacemd-molecular-dynamics-rust-nanotip-molviewer.html)

- [Samsung Art Mode CLI: Control The Frame TV in Rust](https://spacecorps.tech/blog/samsung-artmode-cli-rust-control-frame-tv-art-mode.html)
- [Web Demo Generator: Patchnote Demo Videos (Archived)](https://spacecorps.tech/blog/web-demo-generator-playwright-patchnote-demo-videos.html)
