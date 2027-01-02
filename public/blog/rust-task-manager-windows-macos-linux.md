---
title: "Rust Task Manager for Windows, macOS and Linux | SpaceCorps Blog"
description: "RustTaskManager is a native, open-source task manager with a desktop app, the rtm command line and an hour of history. Download it for Windows, Linux or macOS."
canonical: "https://spacecorps.tech/blog/rust-task-manager-windows-macos-linux.html"
date: "2026-12-26"
updated: "2027-01-02"
---

# Rust Task Manager for Windows, macOS and Linux

SpaceCorps · 26 December 2026 · Rust

![A card for RustTaskManager: A native task manager for Windows, macOS and Linux, with a desktop app, a command line and an hour of history.](https://spacecorps.tech/blog/media/2026-12-26-rust-task-manager.webp)

*A card for RustTaskManager: A native task manager for Windows, macOS and Linux, with a desktop app, a command line and an hour of history.*

The loudest fan in the room goes quiet the moment you open Task Manager. The CPU graph has a peak on it. The process that caused it is gone.

**What was running when the machine slowed down?** We built [Rust Task Manager](https://spacecorps.tech/rust-task-manager/) so you could answer that question after the fact. Leave it open while you work and you can go back to that peak, click it and see which processes were busiest at the time.

It’s free, [open source on GitHub](https://github.com/SpaceCorps/rust-task-manager) and runs on Windows, macOS and Linux. It comes with a native desktop app and a command line tool called `rtm`.

[Video](https://spacecorps.tech/blog/media/rust-task-manager-v013.mp4)

*Watch Rust Task Manager v0.1.3 on Linux. In 32 seconds, we pause the CPU charts, trace a spike to two finished jobs and find out what’s listening on port 3000.*

## The process you’d miss if you sorted by CPU

When we pause the charts in the video, overall CPU use is **58.7%**. The busiest CPU thread is at **100%**. A single-threaded job can hit that limit even when the computer has capacity to spare.

Once the spike passes, we open **History** and click a point 13 seconds in the past. Two `gzip` jobs used 25% of the CPU each at that moment. Both have since exited, so you’d miss them in the live list.

A separate example shows why it pays to look beyond CPU use. In the [Processes screenshot](https://spacecorps.tech/blog/media/rust-task-manager-windows-macos-linux-2.webp), three shells together account for 37.5% of the CPU. Expand the group and you can see how the work splits between them. The group row already includes those three figures, so counting all four rows would double the total.

A few lines down, the two Python processes barely register at **0.5% CPU**. Read across the same row and the picture changes. They’re using **749 MiB of memory** and moving **40 MiB/s on disk**. If the machine feels slow while you’re copying files, that’s the row worth investigating first.

Open **Performance** to check the individual disks. You can also switch between memory, network adapters and the [CPU thread charts](https://spacecorps.tech/blog/media/rust-task-manager-windows-macos-linux-3.webp). That gives you a way to check a suspicion before you stop anyone’s work.

## Freeze the list or pause the program?

When a list is sorted by CPU, the row you’re trying to read can jump just as you reach it. Open the three-dot menu and choose **Pause updates**. Take your hand off the mouse. Read the command line, check the memory column and compare the rows. The programs keep running. Choose **Paused. Continue** when you’re ready to follow them again.

**Suspend** does something different. It pauses execution of the selected process. Say you started a long batch job and need the CPU back for a few minutes. Suspend that job, then use **Resume** to let it carry on. A suspended process can still hold memory and files open, so use this on work you recognise and control.

## Catch a job that has already finished

Try this with a build or export that takes at least a few seconds. Start Rust Task Manager first, run the job and wait until it finishes. Then open **History** using the clock icon.

Choose **2 minutes** for a short job. Click the peak in the CPU graph. The list below the chart now shows what was running at the selected moment. Click a quieter point to compare the names, then choose **Back to now**. For a longer investigation, switch to **10 minutes** or **1 hour**.

There’s a deliberate limit here. At the default one-second interval, the [history buffer](https://github.com/SpaceCorps/rust-task-manager/blob/v0.1.3/crates/rtm-history/src/lib.rs) holds 3,600 samples in memory. Each sample keeps up to eight processes with the highest CPU use, then up to four memory-heavy processes from the rest. A short-lived job can fall between samples. The app can only show the time it was running and collecting readings.

## How does it compare with Windows Task Manager?

Windows Task Manager has a handy shortcut of its own. [Hold Ctrl to freeze the process list](https://www.bleepingcomputer.com/news/microsoft/windows-task-manager-refresh-can-be-paused-using-ctrl-key/) and release it to continue. It’s also where we’d go on Windows to [manage startup apps and services](https://support.microsoft.com/en-us/accessibility/windows/use-a-screen-reader-to-navigate-windows-support-tools).

We use Rust Task Manager when we want to revisit a spike, trace a port back to a process or follow the same steps on a Mac and a Linux workstation. Some hardware details vary by system. In v0.1.3, the detailed GPU readings are for supported AMD hardware on Linux.

A monitor you leave running has a cost of its own. On Windows, Rust Task Manager reads the process list with one system call. The interface lays out the visible rows and stops drawing when minimised. In the [project’s published benchmark](https://github.com/SpaceCorps/rust-task-manager/blob/v0.1.3/README.md#performance), sampling a four-core server with 87 processes took 176 microseconds. That measures one sampling pass. It doesn’t tell us how much CPU or RAM the two desktop apps use side by side.

## Who’s listening on port 3000?

A development server says the port is taken. In the desktop app, open **Ports**, find 3000 and jump to the process that owns it. If you already have a terminal open, one command answers the same question.

```sh
rtm ports 3000
```

You can also sort matching processes by memory, get a machine-readable status report or time the sampler on your own hardware.

```sh
rtm list firefox -s memory
rtm status --json
rtm bench
```

## Get Rust Task Manager

For Windows, macOS and Linux, [download v0.1.3 from GitHub](https://github.com/SpaceCorps/rust-task-manager/releases/tag/v0.1.3). The Windows installers are signed by SpaceCorps Technology AB. Choose x64 for Intel or AMD, or Arm64 for Windows on Arm. Linux builds come as Debian packages and compressed archives for both architectures.

For macOS, get the [universal disk image](https://github.com/SpaceCorps/rust-task-manager/releases/download/v0.1.3/RustTaskManager-macos.dmg) or [package installer](https://github.com/SpaceCorps/rust-task-manager/releases/download/v0.1.3/RustTaskManager-macos.pkg). Both work on Apple silicon and Intel Macs. The [release list](https://github.com/SpaceCorps/rust-task-manager/releases) has the latest files for every platform.

The next time you start a build, open Rust Task Manager first. Let the build finish. Then click the busiest second and see whether the process at the top is the one you expected.

## More from the blog

-   [Rust and SQLite Players Online Chart Service](https://spacecorps.tech/blog/rust-sqlite-players-online-chart-status-service.html)
-   [Space Browser: a web browser written in Rust](https://spacecorps.tech/blog/space-browser-rust-web-browser-developer-preview.html)
-   [Osmos Simulator: a cat game built on Space3d](https://spacecorps.tech/blog/osmos-simulator-cat-game-space3d.html)
-   [Rust dedicated game server with Space3d](https://spacecorps.tech/blog/rust-dedicated-game-server-space3d.html)

- [Serve Markdown to AI Agents with Caddy](https://spacecorps.tech/blog/serve-markdown-to-ai-agents-caddy.html)
- [CLI tools for AI agents: exit codes and JSON errors](https://spacecorps.tech/blog/cli-tools-for-ai-agents-exit-codes-json-errors.html)
