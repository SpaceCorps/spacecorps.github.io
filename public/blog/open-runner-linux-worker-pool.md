---
title: "How to share one build queue across Linux workers"
description: "Add an ARM64 worker to an x64 build server with Open Runner. Route Docker jobs by architecture, set a memory budget and recover from a lost SSH connection."
canonical: "https://spacecorps.tech/blog/open-runner-linux-worker-pool.html"
date: "2026-12-29"
updated: "2026-12-29"
---

# How to share one build queue across Linux workers

SpaceCorps · 29 December 2026 · How-to

![The coordinator runs jobs locally or sends them to a second Linux worker. It collects the logs and requested files from both.](https://spacecorps.tech/blog/media/open-runner-pool.png)

*The coordinator runs jobs locally or sends them to a second Linux worker. It collects the logs and requested files from both.*

Suppose your team has an x64 Linux server and an ARM64 machine. A test fails only on ARM. You want to send that test to the smaller machine and keep the x64 server available for everyone else.

[Open Runner](https://github.com/SpaceCorps/open-runner) gives the two machines one queue. The server you already connect to becomes the coordinator. It can still run jobs itself, under the name `local`. Every client keeps the same SSH destination.

## Add the second machine

If this is your first job, [check the single-server setup first](https://spacecorps.tech/blog/open-runner-self-hosted-build-server.html). Both machines need Linux and Docker. Use dedicated accounts and trusted hosts because the worker receives the command, source files and job environment.

From the coordinator, verify the host key for your ARM machine and run `ssh builder@mini docker info`. Make sure the connection works without a prompt. Then run these commands from your usual client, with its host set to the coordinator.

```sh
open-runner worker add mini builder@mini --budget 6G
open-runner worker list
open-runner run --worker mini --cpu 1 --mem 256M -- uname -m
```

On an ARM64 Linux worker, expect `aarch64`. The example gives jobs a combined budget of 6 GB on that worker. Choose a value that leaves room for the operating system and other processes.

## Choose a machine or an architecture

Use the worker name to reproduce a problem on that specific machine. Use the architecture when any matching machine will do.

```sh
open-runner run --arch aarch64 --cpu 2 --mem 3G --image rust:1 -- cargo test
open-runner run --arch x86_64 --cpu 2 --mem 3G --image rust:1 -- cargo test
```

Those commands run in sequence in a shell. Add `--detach` to each job to let them overlap. The image must support the requested architecture. The `--os` filter checks the host distribution. To choose the software inside the container, change `--image`.

## Why is my job waiting?

With a fixed 6 GB budget, a running job that reserves 4 GB leaves 2 GB for other jobs on that worker. A second 3 GB ARM job waits even if the x64 machine is idle. A request for 8 GB on that same 6 GB worker is rejected because waiting cannot make it fit.

Check `open-runner status --json` for current reservations and `open-runner worker list` for availability. Caches live on individual workers, so a first build on a second machine can start with an empty cache. Request outputs up front with `--out` so they return through the coordinator.

## When SSH drops mid-build

A worker may finish while the coordinator cannot reach it. Open Runner polls again and marks the job lost after 15 consecutive failed checks. Check the original worker before retrying a command that might publish or write data. Open Runner does not automatically run it a second time.

To retire an idle machine, use `open-runner worker remove mini`. Its files stay on that machine. The [worker pool reference](https://github.com/SpaceCorps/open-runner#one-queue-for-several-machines) covers scheduling, cleanup and recovery.

## More from the blog

-   [Windows 11 build machine setup with PowerShell](https://spacecorps.tech/blog/windows-11-build-machine-setup-powershell.html)
-   [Time tracking to invoice: a self-hosted CLI](https://spacecorps.tech/blog/time-tracking-to-invoice-self-hosted-cli.html)
-   [CLI tools for AI agents: exit codes and JSON errors](https://spacecorps.tech/blog/cli-tools-for-ai-agents-exit-codes-json-errors.html)
-   [Web Research from the Shell with exa and firecrawl](https://spacecorps.tech/blog/web-research-cli-exa-search-firecrawl-scrape-ai-agents.html)

- [Headless game testing in Rust with Space3d](https://spacecorps.tech/blog/headless-game-testing-rust-space3d.html)
- [Open Runner runs your local changes on a Linux build server](https://spacecorps.tech/blog/open-runner-self-hosted-build-server.html)
