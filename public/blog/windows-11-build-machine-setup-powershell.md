---
title: "Windows 11 build machine setup with PowerShell | SpaceCorps Blog"
description: "Set up a Windows 11 Pro PC as an always-on build machine: remove bundled apps, stop sleep and automatic updates with PowerShell, then verify."
canonical: "https://spacecorps.tech/blog/windows-11-build-machine-setup-powershell.html"
date: "2026-12-29"
updated: "2026-12-29"
---

# Windows 11 build machine setup with PowerShell

SpaceCorps · 29 December 2026 · How-to

![A card for windows-node-setup: PowerShell scripts that turn a fresh Windows 11 Pro PC into an always-on build machine. They turn off automatic updates.](https://spacecorps.tech/blog/media/2026-12-29-windows-node-setup.webp)

*A card for windows-node-setup: PowerShell scripts that turn a fresh Windows 11 Pro PC into an always-on build machine. They turn off automatic updates.*

Setting up a Windows 11 build machine usually means an afternoon of clicking through settings so the box stops sleeping, rebooting and advertising things. [windows-node-setup](https://github.com/SpaceCorps/windows-node-setup) is a small set of MIT-licensed PowerShell scripts from SpaceCorps that does it for a fresh Windows 11 Pro PC. It was first used on a Minisforum MS-A2.

## What do the scripts change?

The [README](https://github.com/SpaceCorps/windows-node-setup/blob/main/README.md) lists four areas. It removes the bundled apps named in [apps-to-remove.txt](https://github.com/SpaceCorps/windows-node-setup/blob/main/apps-to-remove.txt), 32 package names when this was written, plus OneDrive. It removes OneDrive, Edge and Logitech auto-start and turns off suggestions and widgets. It stops automatic Windows, driver, Store app and Edge updates. It sets high performance power with no sleep or hibernate, a screen that turns off after 10 minutes and a power button that does nothing.

It keeps Defender, the Store, Terminal, Notepad, Calculator, Photos, Paint, Snipping Tool, drivers and remote access tools. It does not install compilers or build agents. The result is a quiet base to put your own tools on.

## What should I accept before running it?

Automatic updates go off, so **security patches wait until you install them yourself**. Defender definitions still update, some apps update themselves, and Microsoft can occasionally push an update despite the policy. If nobody will patch this machine on a schedule, do not run these scripts on it. Microsoft documents the [Windows Update policy settings](https://learn.microsoft.com/en-us/windows/deployment/update/waas-wu-settings) that are involved.

The README also asks you to read the scripts first. That is quick: [setup.ps1](https://github.com/SpaceCorps/windows-node-setup/blob/main/setup.ps1) is under 40 lines and calls three others.

![Diagram of the order setup.ps1 runs: per-user cleanup, one administrator prompt, machine settings, then verification](https://spacecorps.tech/blog/media/windows-11-build-machine-setup-powershell-2.webp)

## How do I run it?

Finish Windows setup and install the updates you want. Choose Code, then Download ZIP on the repository page, and extract it. Open PowerShell from the Start menu, not as administrator, go to the folder and run:

```powershell
powershell -ExecutionPolicy Bypass -File .\setup.ps1
```

Click Yes on the administrator prompt. Add `-KeepOneDrive` to keep OneDrive, and edit the app list first if you want to keep anything on it.

Do not start the script from a terminal inside another app. A packaged app can keep registry changes in a private copy, so they never reach Windows. The README reports that removing the preinstalled app copies failed with "Access is denied" that way and worked from a normal terminal. The script reports the failure and carries on.

## What happens under the hood?

[cleanup-user.ps1](https://github.com/SpaceCorps/windows-node-setup/blob/main/scripts/cleanup-user.ps1) runs as your own account. It uses [Remove-AppxPackage](https://learn.microsoft.com/en-us/powershell/module/appx/remove-appxpackage) for the listed apps, switches off suggestion and silent-install settings and clears the startup entries.

[lockdown-admin.ps1](https://github.com/SpaceCorps/windows-node-setup/blob/main/scripts/lockdown-admin.ps1) runs elevated. It first tries to create a [restore point](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.management/checkpoint-computer) called "Before windows-node-setup", then writes the update policies, disables the Edge updater services, sets the power options with [powercfg](https://learn.microsoft.com/en-us/windows-hardware/design/device-experiences/powercfg-command-line-options) and removes [provisioned app copies](https://learn.microsoft.com/en-us/powershell/module/dism/remove-appxprovisionedpackage) so new accounts do not get them back. It logs to `%TEMP%\windows-node-setup.log`.

[verify.ps1](https://github.com/SpaceCorps/windows-node-setup/blob/main/scripts/verify.ps1) is read-only and safe to run at any time:

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\verify.ps1
```

It prints OK or FAIL for updates, sleep, hibernation, the power button, the Edge updater and leftover apps, then lists the startup entries still present.

## Which BIOS settings matter?

The [BIOS guide](https://github.com/SpaceCorps/windows-node-setup/blob/main/docs/bios.md) covers two. Set the PC to power on when AC power returns, so it comes back after a power cut. You can also lower the memory reserved for built-in graphics to 512 MB: the guide saw 29.7 GB usable of 32 GB with 2 GB given to graphics. Menu names differ between BIOS versions, and if the screen stays blank afterwards, reset the BIOS to defaults.

## Should I use Ubuntu Server instead?

For a box that only runs jobs, the repository has a [Linux route](https://github.com/SpaceCorps/windows-node-setup/blob/main/linux/README.md). It says Linux uses well under 1 GB of RAM and needs no virtual machine. **Installing erases Windows and everything on the drive.**

![Diagram comparing the Windows scripts and the Ubuntu Server script on data, updates, sleep, power button, developer tools and checks](https://spacecorps.tech/blog/media/windows-11-build-machine-setup-powershell-3.webp)

Download [Ubuntu Server](https://ubuntu.com/download/server), check its SHA-256, and write it with [write-usb.ps1](https://github.com/SpaceCorps/windows-node-setup/blob/main/linux/write-usb.ps1), [Rufus](https://rufus.ie/) or [balenaEtcher](https://etcher.balena.io/). The repository's script refuses disks that are not USB sticks and asks you to type ERASE. After installing, [setup.sh](https://github.com/SpaceCorps/windows-node-setup/blob/main/linux/setup.sh) turns off automatic updates and sleep and installs SSH, Docker, Git, the [GitHub CLI](https://cli.github.com/), [rustup](https://rustup.rs/) and [Tailscale](https://tailscale.com/kb/1031/install-linux). The same patching duty applies.

[How To Setup Ubuntu Server for Beginners, by snowmods](https://www.youtube-nocookie.com/embed/BaZ1btthkMM)

*How To Setup Ubuntu Server for Beginners, by snowmods. A third-party video, not about these scripts.*

## Questions people ask

### Can I undo the changes?

Use the restore point, keeping in mind that Windows makes at most one per 24 hours by default. You can also delete the `WindowsUpdate` policy key under `HKLM\SOFTWARE\Policies\Microsoft\Windows` to turn automatic updates back on. Removed apps can be reinstalled from the Microsoft Store.

### Is it safe for my everyday PC?

It is written for a fresh build machine. It removes apps and stops updates, which is rarely what you want on a daily computer.

### Does it work on other editions or hardware?

The repository names Windows 11 Pro and one first machine, the MS-A2. It makes no claim about other editions, so read the scripts and test before relying on them.

## Try it

Read the [repository](https://github.com/SpaceCorps/windows-node-setup), run the setup on a fresh machine, then run the verify script and check the startup list. If the box will compile [Rust](https://www.rust-lang.org/), see [rux, a shared build store and toolchain manager](https://spacecorps.tech/blog/rux-rust-toolchain-manager-shared-build-store-cli.html), and [DiskLens](https://spacecorps.tech/blog/disklens-rust-disk-usage-gauges-cli-gui.html) for finding what filled the disk. A [deploy workflow post](https://spacecorps.tech/blog/deploy-workflow-cloudflare-sliplane-spaceship.html) covers what happens after the build. More from us on the [Space3d blog](https://space3d.dev/blog/) and the [game blog](https://play.spacecorps.tech/blog/).

## More from the blog

-   [How to share one build queue across Linux workers](https://spacecorps.tech/blog/open-runner-linux-worker-pool.html)
-   [Headless game testing in Rust with Space3d](https://spacecorps.tech/blog/headless-game-testing-rust-space3d.html)
-   [Time tracking to invoice: a self-hosted CLI](https://spacecorps.tech/blog/time-tracking-to-invoice-self-hosted-cli.html)
-   [CLI tools for AI agents: exit codes and JSON errors](https://spacecorps.tech/blog/cli-tools-for-ai-agents-exit-codes-json-errors.html)

- [Search visibility tracker: a Rust CLI for SEO checks](https://spacecorps.tech/blog/search-visibility-tracker-cli-rust-seo-audit.html)
- [Self-hosted PDF signing with a one-time link](https://spacecorps.tech/blog/self-hosted-pdf-signing-link-obop.html)
