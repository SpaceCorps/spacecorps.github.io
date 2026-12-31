---
title: "What we shipped in December 2026 | SpaceCorps Monthly"
description: "Seven new public repositories, 12 SpaceCorps 2027 updates and a shared Rust and C# runtime. See what shipped across Space3d, obop and our developer tools."
canonical: "https://spacecorps.tech/blog/spacecorps-monthly-december-2026.html"
date: "2026-12-30"
updated: "2026-12-30"
---

# What we shipped in December 2026

SpaceCorps · 30 December 2026 · SpaceCorps Monthly

![The Burj Khalifa and the lake below it in Space3d’s procedural Dubai night scene.](https://spacecorps.tech/blog/media/space3d-dubai-december.webp)

*The Burj Khalifa and the lake below it in Space3d’s procedural Dubai night scene.*

On Christmas Day we opened a mining map on the edge of a black hole. Three days later we published a game engine that Rust and C# developers can share. And between those two releases, we put out a desktop app to answer a familiar question after a machine slows down. Which process was eating the CPU a few minutes ago?

-   **7** new public repositories
-   **12** SpaceCorps 2027 updates
-   **26** software releases
-   **649** public pull requests merged

The game updates are part of those 26 releases. The pull requests span 50 public repositories and include documentation, dependency updates and maintenance. Two projects accounted for most of them, with 250 in obop and 213 in Space3d.

[New projects](#projects) [Space3d](#engine) [SpaceCorps 2027](#game) [obop](#business) [Developer tools](#tools) [Sites and guides](#sites)

## Seven new public repositories

Two of the new projects grew out of the same question. How do you show what somebody actually built?

[Most Active Devs](https://mostactivedevs.com/) lets you explore GitHub activity by country. Pick a country and switch between all commits, an estimate that filters out automation, and features shipped. A developer stays on the list even if they make an unusually large number of commits. The [ranking code](https://github.com/SpaceCorps/mostactivedevs) is public so you can inspect what goes into each measure.

[Open Certify](https://github.com/SpaceCorps/open-certify/releases/tag/v0.1.0) takes a more hands-on approach. To earn our first [obop developer certificate](https://spacecorps.tech/blog/obop-certified-package-developer.html), a developer publishes a working package and a reviewer runs it. The developer gets a signed Open Badge, a link for LinkedIn and a [public page where anyone can check the credential](https://open-certify.sliplane.app/).

![The obop Certified Package Developer programme and its five review criteria](https://spacecorps.tech/blog/media/obop-certified-package-developer-2.webp)

Three more projects solve smaller, everyday problems.

-   **[Rutsa](https://github.com/SpaceCorps/rutsa)** is a mileage log prototype that keeps trips encrypted on the phone. We added a [map with trip routes](https://github.com/SpaceCorps/rutsa/pull/1). The app also gave us a way to try the trip and native interface components from [obop 0.2.3](https://github.com/SpaceCorps/obop/releases/tag/v0.2.3) outside the business platform.
-   **[RustTaskManager](https://github.com/SpaceCorps/RustTaskManager/releases/tag/v0.1.0)** is the app for that CPU spike. Leave it running and you can look back over the last hour, even if the busiest process has already quit. The first release includes downloads for Windows, Linux and macOS.
-   **[Windows Node Setup](https://github.com/SpaceCorps/windows-node-setup)** collects the scripts we use to turn a Windows 11 Pro PC into an always-on build machine. We documented [what the setup changes](https://spacecorps.tech/blog/windows-11-build-machine-setup-powershell.html), including its update settings.

The last two, [Open Runner and Open Search CRM](#tools), help us test a change before it ships and find out whether people can discover it afterwards.

## Space3d gives Rust and C# the same engine

The interesting part of [Space3d 0.4.0](https://github.com/SpaceCorps/Space3d/releases/tag/v0.4.0) is what happens on the second build. Change a rule in your game and you can rebuild the gameplay code while keeping the optimized engine you downloaded. Your debug and release builds can share it. A C# game running in the desktop player loads the same native engine as a Rust game on that platform.

We published [runtime SDKs and desktop starters](https://space3d.dev/downloads/) for Windows x64, Linux x64 and Apple silicon. The C# starter includes a small game called Gem Hunt. The Apple silicon starter shipped as a development preview. At release, we had cross-compiled its player and server but had yet to run them on a Mac.

Gem Hunt also made the trip from desktop to phones. We built [an Android app](https://github.com/SpaceCorps/Space3d/pull/200), got the game running in [Apple’s iOS Simulator](https://github.com/SpaceCorps/Space3d/pull/223) and added [multiplayer on phones](https://github.com/SpaceCorps/Space3d/pull/265). These are engine examples. The simulator milestone is separate from releasing a game on the App Store.

We also merged an [editor with a dockable workspace](https://github.com/SpaceCorps/Space3d/pull/107), multi-selection and a way to play a scene and then restore it. The [XR work](https://github.com/SpaceCorps/Space3d/pull/101) added OpenXR support with Vulkan, WebXR poses and a simulator. You can now reach [Space3d Studio](https://space3d-studio.sliplane.app/#/signup) directly from the engine site.

Two scenes show different sides of the renderer. In [a 20-second bridge defence](https://space3d.dev/video/bridge-defense.mp4), eleven survivors face 10,000 zombies in a scripted scene. For the Dubai skyline on this month’s cover, the trick was to give each part of the city its own rule. The tower has three wings that step back as it rises. A shader decides which windows glow. The result is a made-up street plan with a very recognizable silhouette. Mohamed walks through the geometry and the reflections in [Procedural Dubai in Rust](https://space3d.dev/blog/procedural-dubai-in-space3d/).

For a smaller experiment, try [testing a game without opening a window](https://spacecorps.tech/blog/headless-game-testing-rust-space3d.html). You can advance the simulation a fixed number of ticks and check where an entity ended up.

## SpaceCorps 2027 gets twelve updates in thirty days

We opened December with [a new station interface](https://play.spacecorps.tech/patchnotes-v0.5.14.html). When you press Play, your ship leaves the bay. Return to base and it flies home. By the end of the month, we’d added a new reason to leave the station in the first place.

On 25 December, [Event Horizon](https://play.spacecorps.tech/patchnotes-v0.5.21.html) opened as the second map in the Deep Void. You mine near a black hole while asteroids fall around you. The next day, [all 18 maps got moving skies](https://play.spacecorps.tech/patchnotes-v0.5.22.html). On 28 December we gave [every ship and alien a more detailed model](https://play.spacecorps.tech/patchnotes-v0.5.23.html).

### A different way to build a ship

In our free space MMO, two pilots flying the same hull now have more ways to build it differently. [Version 0.5.16](https://play.spacecorps.tech/patchnotes-v0.5.16.html) introduced four classes and six co-pilots. Level up a hull and you open cells on its module grid. In combat, abilities draw from a resource called Flux, which recovers while you fight.

![Ships exchanging fire in SpaceCorps 2027.](https://spacecorps.tech/img/combat-1600.webp)

*SpaceCorps 2027 in flight, rendered by Space3d.*

The same release opened the PvP Arena and brought snow into space for the Winter Event. Five days later, [0.5.17](https://play.spacecorps.tech/patchnotes-v0.5.17.html) gave each ship kit ability a visible effect. That matters when you’re trying to read what the other pilot just did.

### Less time managing the crafting queue

[Version 0.5.20](https://play.spacecorps.tech/patchnotes-v0.5.20.html) let pilots run three crafting jobs at once and save automatic crafting rules. We [rebuilt the Auto-crafts screen](https://play.spacecorps.tech/patchnotes-v0.5.24.html) five days later.

We kept adjusting the rewards too. In [0.5.25, released on 30 December](https://play.spacecorps.tech/patchnotes-v0.5.25.html), container payouts depend on your pilot level when you open them. A Credits jackpot worth 12 million at level one pays 240 million at level 21. You can also call off your Skylab’s flight home if you change your mind.

[Play SpaceCorps 2027](https://play.spacecorps.tech/) or [catch up on the patch notes](https://play.spacecorps.tech/patchnotes.html).

## Three obop releases, from phone screens to equipment

On a phone, a wide table can leave the action you need several swipes away. In [0.2.3](https://github.com/SpaceCorps/obop/releases/tag/v0.2.3) we reworked the administration screens for phones and tablets, including a card layout for tables.

On 23 December, [0.2.4](https://github.com/SpaceCorps/obop/releases/tag/v0.2.4) added a back-office assistant. It uses the signed-in person’s permissions. If a change needs approval, the assistant can propose it and a person decides. We tested the first version against a scripted stand-in. The same release added file storage choices, e-invoice checks and experimental packages for venues and events.

### Who has the laptop?

A laptop changes hands. Its purchase record stays with the company, a different person now has the device, and a software seat may still belong to the previous owner. The new Equipment entry in the obop catalog lets you track those assignments, purchases, seats and costs per employee.

[obop 0.2.5](https://github.com/SpaceCorps/obop/releases/tag/v0.2.5) also brings metrics, events and structured logs together on shared dashboards. For teams scripting their work, the remote CLI lets you sign in with `obop login`, confirm the account with `obop whoami` and run commands against the instance. Its usual permissions and approvals still apply.

One change to check before upgrading is the licence. Version 0.2.5 uses [AGPL-3.0-only](https://github.com/SpaceCorps/obop/blob/v0.2.5/LICENSE). Version 0.2.4 used Apache-2.0 and previous grants remain in effect. The [obop documentation](https://obop.dev/docs/) is the starting point for running the platform.

## Two tools we use behind the scenes

A small change on a development machine often needs a Linux test before it’s ready for review. With [Open Runner 0.2.2](https://github.com/SpaceCorps/open-runner/releases/tag/v0.2.2), we can send a working copy over SSH, including a new test fixture that we haven’t committed yet. A Linux worker runs the job in Docker and sends the logs back. We can keep working locally.

![Open Runner breaks down disk use by repository and build cache.](https://spacecorps.tech/blog/media/open-runner-dashboard.png)

*The Open Runner dashboard helps us see where build caches are taking up space.*

We wrote up [how to run the first job](https://spacecorps.tech/blog/open-runner-self-hosted-build-server.html) and [how to share a queue across workers](https://spacecorps.tech/blog/open-runner-linux-worker-pool.html).

The second tool tackles a question about our own sites. If someone describes a problem without naming us, can they find the project that solves it? [Open Search CRM 1.1.0](https://github.com/SpaceCorps/open-search-crm/releases/tag/v1.1.0) turns a set of searches and the links they returned into an offline HTML report. You can follow a proposed edit back to the exact question, make the change, then run that search again. [Our walkthrough](https://spacecorps.tech/blog/search-visibility-tracker-cli-rust-seo-audit.html) explains what that sample can and can’t tell us.

### Three more tools worth a look

-   [Open Apple Models 0.1.0](https://github.com/SpaceCorps/open-apple-models/releases/tag/v0.1.0) lets an on-device model call your Swift code. A game character can ask the game what’s in stock before offering a trade.
-   [Claude Sessions CLI](https://github.com/SpaceCorps/Claude-Sessions-Cli/releases/tag/v1.2.0) added session syncing in 1.1.0 and a mirror option in 1.2.0, both on 24 December.
-   [Open Accounting Sweden](https://github.com/SpaceCorps/open-accounting-sweden/pull/31) added a command for crediting an invoice by ID. We also wrote up [how recorded hours become an invoice](https://spacecorps.tech/blog/time-tracking-to-invoice-self-hosted-cli.html).

## Around our sites

**For players.** The [mods catalogue](https://play.spacecorps.tech/mods/) is a good starting point if you want to change the flight display. The [creator guide](https://play.spacecorps.tech/mods/create/) shows how to build your own controls. We also put [four finished game reels](https://github.com/SpaceCorps/promo-media/pull/5) alongside the [projects and scripts](https://github.com/SpaceCorps/promo-media/pull/4) used to make them.

**For developers.** In [Storybook](https://storybook.spacecorps.tech/) you can try the shared components behind our apps. The [DataTable changes](https://github.com/SpaceCorps/storybook/pull/40) brought search, filters and resizable columns together. The sidebar also remembers how you left it.

**For readers.** We published 60 articles and guides on this site in December. You can now browse [game and engine articles](https://spacecorps.tech/blog/topic/games/), [business software](https://spacecorps.tech/blog/topic/business/), [CLI tools](https://spacecorps.tech/blog/topic/cli/), [open source](https://spacecorps.tech/blog/topic/open-source/) and [engineering](https://spacecorps.tech/blog/topic/engineering/) separately.

## What we’re watching next

Can a developer go from a downloaded SDK to a running game without a source build? Can a returning pilot catch up on a month of changes in a few minutes? Those are two useful tests for the guides we publish alongside the software. If you got stuck, [tell us where](https://spacecorps.tech/contact.html) and include the platform and version you tried.

### How we counted

This snapshot runs from 1 December through 11:50 UTC on 30 December 2026. We counted [merged public pull requests](https://github.com/pulls?q=org%3ASpaceCorps+is%3Apublic+is%3Apr+is%3Amerged+merged%3A2026-12-01..2026-12-30T11%3A50%3A00Z) and [public repositories created in December](https://github.com/search?q=org%3ASpaceCorps+created%3A2026-12-01..2026-12-30+fork%3Afalse&type=repositories). We counted 32 published GitHub releases across ten repositories. Six were [promotional posts](https://github.com/SpaceCorps/promo-media/releases), leaving 26 software releases across nine projects. Private work is outside these totals.

[Browse SpaceCorps Monthly](https://spacecorps.tech/blog/monthly/) or [follow just the monthly issues by RSS](https://spacecorps.tech/blog/monthly/feed.xml).

## More from the blog

-   [Rust dedicated game server with Space3d](https://spacecorps.tech/blog/rust-dedicated-game-server-space3d.html)
-   [Self-hosted PDF signing with a one-time link](https://spacecorps.tech/blog/self-hosted-pdf-signing-link-obop.html)
-   [Windows 11 build machine setup with PowerShell](https://spacecorps.tech/blog/windows-11-build-machine-setup-powershell.html)
-   [Search visibility tracker: a Rust CLI for SEO checks](https://spacecorps.tech/blog/search-visibility-tracker-cli-rust-seo-audit.html)

- [GPU particle system in Rust: Space3d and wgpu](https://spacecorps.tech/blog/gpu-particle-system-rust-wgpu-space3d.html)
- [Build server for coding agents: a spare PC setup](https://spacecorps.tech/blog/build-server-for-coding-agents-setup.html)
