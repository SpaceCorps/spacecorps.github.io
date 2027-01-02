---
title: "RustTaskManager | Open-source task manager for Windows, macOS and Linux"
description: "Download RustTaskManager, a native Rust desktop task manager and CLI for Windows, macOS and Linux. Inspect processes, system performance, open ports and the last hour of activity."
canonical: "https://spacecorps.tech/rust-task-manager/"
updated: "2027-01-02"
---

# RustTaskManager

Know what your computer is doing.

See live resource use, find the process occupying a port and investigate activity recorded while the app was open. A native desktop task manager and terminal utility for Windows, macOS and Linux.

[Download for your OS](#download) [Source on GitHub](https://github.com/SpaceCorps/rust-task-manager)

v0.1.3 · MIT [Latest release](https://github.com/SpaceCorps/rust-task-manager/releases/latest) [Release history](https://github.com/SpaceCorps/rust-task-manager/releases)

![Official RustTaskManager Performance view showing four CPU utilization charts and memory, disk and network adapter counters.](https://spacecorps.tech/img/rust-task-manager-performance.webp)

*Actual product screenshot from the v0.1.0 repository documentation*

## Find the process behind the activity.

A single native app to explore resource usage, identify bottlenecks and handle everyday process diagnostics.

Processes

### Live process tree

Search apps or individual processes, inspect CPU, memory and disk activity, and view commands. Manage or reprioritize processes where operating-system permissions allow.

Performance

### Resource graphs

Inspect CPU utilization by logical processor, memory usage, disks and network adapters instead of judging a system by a single number.

History & ports

### See what changed

Investigate up to an hour of activity captured while the app was running, find which process owns a port and jump to its details.

![Official Processes view with grouped shell processes and resource usage cells.](https://spacecorps.tech/img/rust-task-manager-processes.webp)

*Actual product screenshot from the v0.1.0 repository documentation*

## At home in your terminal, too.

Use the included `rtm` command for live tables, sorting, port lookup and structured JSON. The app samples in the background and uses CPU-specific code paths where supported. No WebView or telemetry is part of the task manager.

$ rtm list firefox -s memory
$ rtm ports 3000
$ rtm status --json

Some information about other users' processes needs additional operating-system permissions. Linux GPU monitoring is available with driver-dependent details. GPU monitoring on Windows and macOS, startup programs and service management are not available in v0.1.3.

## Choose your operating system.

Verified downloadable assets from the public v0.1.3 GitHub release. For newer builds or release notes, check the latest release.

### Windows

Intel, AMD and Arm64 computers

[x64 installer (.exe)](https://github.com/SpaceCorps/rust-task-manager/releases/download/v0.1.3/RustTaskManager-windows-x64-setup.exe) [Arm64 installer (.exe)](https://github.com/SpaceCorps/rust-task-manager/releases/download/v0.1.3/RustTaskManager-windows-arm64-setup.exe)

### macOS

Universal packages for Apple silicon and Intel

[Disk image (.dmg)](https://github.com/SpaceCorps/rust-task-manager/releases/download/v0.1.3/RustTaskManager-macos.dmg) [Installer (.pkg)](https://github.com/SpaceCorps/rust-task-manager/releases/download/v0.1.3/RustTaskManager-macos.pkg)

### Linux

x64 (AMD64) or Arm64 packages

[x64 Debian package (.deb)](https://github.com/SpaceCorps/rust-task-manager/releases/download/v0.1.3/RustTaskManager-linux-amd64.deb) [Arm64 Debian package (.deb)](https://github.com/SpaceCorps/rust-task-manager/releases/download/v0.1.3/RustTaskManager-linux-arm64.deb) [x64 archive (.tar.gz)](https://github.com/SpaceCorps/rust-task-manager/releases/download/v0.1.3/RustTaskManager-linux-amd64.tar.gz) [Arm64 archive (.tar.gz)](https://github.com/SpaceCorps/rust-task-manager/releases/download/v0.1.3/RustTaskManager-linux-arm64.tar.gz)

**Verify before installing.** Compare your downloaded file against the release SHA-256 checksums. Check your operating system’s publisher and signature information before installing; a checksum alone does not establish publisher identity.

**Windows updates.** If you are using v0.1.1 or earlier, close Rust Task Manager and manually run the matching v0.1.3 installer after verifying its checksum. Windows website installations check GitHub daily for stable releases. Use Settings → About to check now or disable daily checks. The daily check is not an automatic installation. Close the app before running a new installer.

[Latest GitHub release](https://github.com/SpaceCorps/rust-task-manager/releases/latest) [SHA-256 checksums](https://github.com/SpaceCorps/rust-task-manager/releases/download/v0.1.3/SHA256SUMS) [v0.1.3 release notes](https://github.com/SpaceCorps/rust-task-manager/releases/tag/v0.1.3)

## Built in Rust. Available to everyone.

RustTaskManager is published under the MIT license. Inspect the source, report a reproducible issue or follow its development directly on GitHub.

[Explore the repository](https://github.com/SpaceCorps/rust-task-manager)

[Report an issue](https://github.com/SpaceCorps/rust-task-manager/issues) [Browse releases](https://github.com/SpaceCorps/rust-task-manager/releases) [Read the SpaceCorps article](https://spacecorps.tech/blog/rust-task-manager-windows-macos-linux.html)
