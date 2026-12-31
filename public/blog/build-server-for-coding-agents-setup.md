---
title: "Build server for coding agents: a spare PC setup"
description: "Turn a spare x86_64 PC into a build server for coding agents and GitHub Actions with Ubuntu, SSH, Docker and Open Runner, plus what is still untested."
canonical: "https://spacecorps.tech/blog/build-server-for-coding-agents-setup.html"
date: "2026-12-31"
updated: "2026-12-31"
---

# Build server for coding agents: a spare PC setup

SpaceCorps · 31 December 2026 · How-to

![A card for agent-runner-setup: Set up a spare PC as a build machine for coding agents and GitHub Actions. One box recorded; no second machine set up from the guide yet.](https://spacecorps.tech/blog/media/2026-12-31-agent-runner-setup.webp)

*A card for agent-runner-setup: Set up a spare PC as a build machine for coding agents and GitHub Actions. One box recorded; no second machine set up from the guide yet.*

A build server for coding agents gives Claude Code, another agent or you a place to compile and test that is not your laptop. [agent-runner-setup](https://github.com/SpaceCorps/agent-runner-setup) is SpaceCorps' written route from a bare x86\_64 PC to that machine. It is a guide with a few scripts, under the [MIT license](https://github.com/SpaceCorps/agent-runner-setup/blob/main/LICENSE), not an installer that does everything for you.

## What do you end up with?

The [README](https://github.com/SpaceCorps/agent-runner-setup/blob/main/README.md) names two results. The first is a place where agents and people run builds and tests through [Open Runner](https://github.com/SpaceCorps/open-runner). The second, which is optional, is a host for GitHub Actions runners. Open Runner has one coordinator, which holds the queue and the web page, and any number of workers. A worker needs only Linux, Docker and SSH.

Read the status before you start. The base setup was recorded from one working box, a Minisforum MS-A2 with 32 threads and 32 GB running Ubuntu Server 26.04. No second machine has been set up with the guide. The path for joining an existing instance comes from reading Open Runner 0.2.2's code and has never been run. Expect to fix details.

![Screenshot from the Open Runner repository: the Repositories page of its web dashboard, with example repositories, disk use per repository and Docker cache totals](https://spacecorps.tech/blog/media/build-server-for-coding-agents-setup-2.webp)

The screenshot shows Open Runner's own dashboard with example data. It is what path B leads to, not a picture of this setup guide.

## How is the machine prepared?

Steps 1 to 6 are shared. You make a USB stick, set the BIOS, install [Ubuntu Server](https://ubuntu.com/download/server), sign in with an SSH key, run the setup script and fix the address. On Windows the repository has a [write-usb.ps1](https://github.com/SpaceCorps/agent-runner-setup/blob/main/linux/write-usb.ps1) script that erases and writes the stick. On other systems the README points to [balenaEtcher](https://etcher.balena.io/) or [Rufus](https://rufus.ie/). The [BIOS notes](https://github.com/SpaceCorps/agent-runner-setup/blob/main/docs/bios.md) suggest the smallest graphics memory setting and powering on after a power cut.

Then, on the box, read [setup.sh](https://github.com/SpaceCorps/agent-runner-setup/blob/main/linux/setup.sh) and run it:

```bash
git clone https://github.com/SpaceCorps/agent-runner-setup
sudo bash agent-runner-setup/linux/setup.sh
sudo reboot
```

The script installs SSH, Docker, Git, the GitHub CLI, `jq` and `rustup`. It also turns off sleep and automatic updates, which means security patches then wait for you. It adds your user to the `docker` group, which the README calls as good as root. No firewall is turned on, and password sign-in over SSH stays on until you turn it off yourself. Never forward port 22 from your router.

## Should it join a pool or start one?

![Diagram: shared setup steps lead to path A, joining an existing Open Runner instance as a worker, or path B, becoming the first coordinator, with GitHub Actions runners optional](https://spacecorps.tech/blog/media/build-server-for-coding-agents-setup-3.webp)

Path A makes the machine a worker. You create an `openrunner` user, let the coordinator sign in with its key, and register the worker:

```bash
open-runner worker add mm2 mm2 --budget <memory>
```

From that moment, jobs from everyone using the instance can land on it. The new machine also receives those jobs' source and environment, so use a trusted, dedicated computer. [Sharing one build queue across Linux workers](https://spacecorps.tech/blog/open-runner-linux-worker-pool.html) covers the queue itself.

Path B is for the first machine. You sign in to GitHub, install Open Runner with Cargo, set a memory budget and start the web page as a service. Whoever signs in to that page can run any command on the box, and the page is not encrypted. Use a password you use nowhere else, keep it on a private network and never put it on a machine with a public address. The [single-server guide](https://spacecorps.tech/blog/open-runner-self-hosted-build-server.html) shows a first job.

## Can the same box run GitHub Actions?

Yes, as a separate thing. Runners from the [GitHub runner guide](https://github.com/SpaceCorps/agent-runner-setup/blob/main/linux/github-runners.md) are registered per machine and are not part of Open Runner's pool. The guide offers two models. An isolated runner gets its own Linux user per organisation, without `sudo` or Docker. Shared slots can use Docker, but a job on one can take over the whole box, so the guide limits them to private repositories with workflow authors you trust. Even the isolated model is not a sandbox. GitHub's own page on [self-hosted runners](https://docs.github.com/en/actions/concepts/runners/self-hosted-runners) is worth reading first.

The video below is a homelab walkthrough of GitHub Actions on your own hardware by Christian Lempa. It does not use this repository.

[Let's learn GitHub Actions in a self-hosted Homelab!, by Christian Lempa](https://www.youtube-nocookie.com/embed/tIWDpG7sNTU)

*Christian Lempa on GitHub Actions in a homelab. General background, not this guide.*

## What should an agent do, and what only you?

The repository includes [AGENTS.md](https://github.com/SpaceCorps/agent-runner-setup/blob/main/AGENTS.md) for a coding agent carrying out the guide. It tells the agent to run each step's check before the next and to stop when one fails. The BIOS, the installer, password prompts, the router, browser sign-ins and token creation stay with you. The agent is told never to ask for a password or token in chat. On a coordinator that others already use, it changes only what the two named steps need, and only after a yes.

## Questions people ask

### Does this work on a Mac mini or an ARM board?

The guide asks for an x86\_64 PC that may be erased, wired to the network, and says other architectures are not covered. Open Runner itself can route jobs to ARM64 workers, but that is outside this setup document.

### Can a Windows 11 machine join the pool?

No. [docs/windows.md](https://github.com/SpaceCorps/agent-runner-setup/blob/main/docs/windows.md) cleans up and locks down a Windows 11 build machine, and states it cannot join an Open Runner pool. See [setting up a Windows 11 build machine](https://spacecorps.tech/blog/windows-11-build-machine-setup-powershell.html).

### How do I watch the machine's load?

Optionally install the `rtm-cli` package from [RustTaskManager](https://github.com/SpaceCorps/RustTaskManager), and Open Runner's Task Manager page shows the box. There is more on that tool in [the task manager post](https://spacecorps.tech/blog/rust-task-manager-windows-macos-linux.html).

## Try it

Clone [the repository](https://github.com/SpaceCorps/agent-runner-setup), read the "What has been tested" and "What only you can do" sections, and pick a PC whose drive you can erase. Get the client from [Open Runner's releases](https://github.com/SpaceCorps/open-runner/releases/latest), and see its [Claude Code notes](https://github.com/SpaceCorps/open-runner/blob/main/docs/claude-code.md) for agents. More from SpaceCorps: the [game news](https://play.spacecorps.tech/blog/) and the [Space3d engine blog](https://space3d.dev/blog/).

## More from the blog

-   [Self-hosted PDF signing with a one-time link](https://spacecorps.tech/blog/self-hosted-pdf-signing-link-obop.html)
-   [Windows 11 build machine setup with PowerShell](https://spacecorps.tech/blog/windows-11-build-machine-setup-powershell.html)
-   [How to share one build queue across Linux workers](https://spacecorps.tech/blog/open-runner-linux-worker-pool.html)
-   [Headless game testing in Rust with Space3d](https://spacecorps.tech/blog/headless-game-testing-rust-space3d.html)

- [What we shipped in December 2026](https://spacecorps.tech/blog/spacecorps-monthly-december-2026.html)
- [Rust dedicated game server with Space3d](https://spacecorps.tech/blog/rust-dedicated-game-server-space3d.html)
