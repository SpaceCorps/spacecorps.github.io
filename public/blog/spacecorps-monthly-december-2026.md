---
title: "What we shipped in December 2026 | SpaceCorps Monthly"
description: "Space3d gets a shared runtime for Rust and C#, SpaceCorps 2027 opens a PvP arena, and obop adds equipment tracking. Plus two new tools for our team."
canonical: "https://spacecorps.tech/blog/spacecorps-monthly-december-2026.html"
date: "2026-12-30"
updated: "2026-12-30"
---

# What we shipped in December 2026

SpaceCorps · 30 December 2026 · SpaceCorps Monthly

![The Burj Khalifa and the lake below it in Space3d’s procedural Dubai night scene.](https://spacecorps.tech/blog/media/space3d-dubai-december.webp)

*The Burj Khalifa and the lake below it in Space3d’s procedural Dubai night scene.*

The city on this month’s cover started with a question. How much of Dubai’s skyline could we draw with code alone? The tower, its lit windows and even the fountain in the lake come from a Rust example you can run yourself.

That’s one way into the work we shipped at SpaceCorps Technology through 30 December. If you play our space MMO, there’s a new place to fight. If you build games, you can now try our engine without compiling it from source. And if you look after a team’s laptops, obop has a place to record who took the last one home.

## Space3d gives Rust and C# the same engine

The interesting part of [Space3d 0.4.0](https://github.com/SpaceCorps/Space3d/releases/tag/v0.4.0) is what happens on the second build. Change a rule in your game and you can rebuild the gameplay code while keeping the optimized engine you downloaded. Your debug and release builds can share it. A C# game running in the desktop player loads the same native engine as a Rust game on that platform.

We published [runtime SDKs and desktop starters](https://space3d.dev/downloads/) for Windows x64, Linux x64 and Apple silicon. The C# starter includes a small game called Gem Hunt. The Apple silicon starter shipped as a development preview. At release, we had cross-compiled its player and server but had yet to run them on a Mac.

For the skyline, the trick was to give each part of the city its own rule. The tower has three wings that step back as it rises. A shader decides which windows glow. The result is a made-up street plan with a very recognizable silhouette. Mohamed walks through the geometry and the reflections in [Procedural Dubai in Rust](https://space3d.dev/blog/procedural-dubai-in-space3d/).

For a smaller experiment, try [testing a game without opening a window](https://spacecorps.tech/blog/headless-game-testing-rust-space3d.html). You can advance the simulation a fixed number of ticks and check where an entity ended up.

## SpaceCorps 2027 opens the arena

In our free space MMO, two pilots flying the same hull now have more ways to build it differently. [Version 0.5.16](https://play.spacecorps.tech/patchnotes-v0.5.16.html) introduced four classes and six co-pilots. Level up a hull and you open cells on its module grid. In combat, abilities draw from a resource called Flux, which recovers while you fight.

![Ships exchanging fire in SpaceCorps 2027.](https://spacecorps.tech/img/combat-1600.webp)

*SpaceCorps 2027 in flight, rendered by Space3d.*

The same release opened the PvP Arena and brought snow into space for the Winter Event. Five days later, [0.5.17](https://play.spacecorps.tech/patchnotes-v0.5.17.html) gave each ship kit ability a visible effect. That matters when you’re trying to read what the other pilot just did.

We kept adjusting the rewards too. In [0.5.25, released on 30 December](https://play.spacecorps.tech/patchnotes-v0.5.25.html), container payouts depend on your pilot level when you open them. A Credits jackpot worth 12 million at level one pays 240 million at level 21. You can also call off your Skylab’s flight home if you change your mind.

[Play SpaceCorps 2027](https://play.spacecorps.tech/) or [catch up on the patch notes](https://play.spacecorps.tech/patchnotes.html).

## obop tracks the equipment behind a team

A laptop changes hands. Its purchase record stays with the company, a different person now has the device, and a software seat may still belong to the previous owner. The new Equipment entry in the obop catalog lets you track those assignments, purchases, seats and costs per employee.

[obop 0.2.5](https://github.com/SpaceCorps/obop/releases/tag/v0.2.5) also brings metrics, events and structured logs together on shared dashboards. For teams scripting their work, the remote CLI lets you sign in with `obop login`, confirm the account with `obop whoami` and run commands against the instance. Its usual permissions and approvals still apply.

One change to check before upgrading is the licence. Version 0.2.5 uses [AGPL-3.0-only](https://github.com/SpaceCorps/obop/blob/v0.2.5/LICENSE). Version 0.2.4 used Apache-2.0 and previous grants remain in effect. The [obop documentation](https://obop.dev/docs/) is the starting point for running the platform.

## Two tools we use behind the scenes

A small change on a development machine often needs a Linux test before it’s ready for review. With [Open Runner 0.2.2](https://github.com/SpaceCorps/open-runner/releases/tag/v0.2.2), we can send a working copy over SSH, including a new test fixture that we haven’t committed yet. A Linux worker runs the job in Docker and sends the logs back. We can keep working locally.

![Open Runner breaks down disk use by repository and build cache.](https://spacecorps.tech/blog/media/open-runner-dashboard.png)

*The Open Runner dashboard helps us see where build caches are taking up space.*

We wrote up [how to run the first job](https://spacecorps.tech/blog/open-runner-self-hosted-build-server.html) and [how to share a queue across workers](https://spacecorps.tech/blog/open-runner-linux-worker-pool.html).

The second tool tackles a question about our own sites. If someone describes a problem without naming us, can they find the project that solves it? [Open Search CRM 1.1.0](https://github.com/SpaceCorps/open-search-crm/releases/tag/v1.1.0) turns a set of searches and the links they returned into an offline HTML report. You can follow a proposed edit back to the exact question, make the change, then run that search again. [Our walkthrough](https://spacecorps.tech/blog/search-visibility-tracker-cli-rust-seo-audit.html) explains what that sample can and can’t tell us.

## What we’re watching next

Can a developer go from a downloaded SDK to a running game without a source build? Can a returning pilot catch up on a month of changes in a few minutes? Those are two useful tests for the guides we publish alongside the software. If you got stuck, [tell us where](https://spacecorps.tech/contact.html) and include the platform and version you tried.

[Browse SpaceCorps Monthly](https://spacecorps.tech/blog/monthly/) or [follow just the monthly issues by RSS](https://spacecorps.tech/blog/monthly/feed.xml).

## More from the blog

-   [Search visibility tracker: a Rust CLI for SEO checks](https://spacecorps.tech/blog/search-visibility-tracker-cli-rust-seo-audit.html)
-   [Open Runner runs your local changes on a Linux build server](https://spacecorps.tech/blog/open-runner-self-hosted-build-server.html)
-   [How to share one build queue across Linux workers](https://spacecorps.tech/blog/open-runner-linux-worker-pool.html)
-   [Headless game testing in Rust with Space3d](https://spacecorps.tech/blog/headless-game-testing-rust-space3d.html)

- [Windows 11 build machine setup with PowerShell](https://spacecorps.tech/blog/windows-11-build-machine-setup-powershell.html)
