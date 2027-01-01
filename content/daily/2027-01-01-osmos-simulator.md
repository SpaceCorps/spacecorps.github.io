---
title: Osmos Simulator: a cat game built on Space3d
description: Osmos Simulator is a cat game in development on the Space3d engine: fifteen homes, up to four cats, and installers for macOS, Windows and Linux still to come.
date: 2027-01-01
slug: osmos-simulator-cat-game-space3d
tag: Game
keywords: cat game, Osmos Simulator, cat simulator game, co-op cat game, Space3d game, Rust game, indie game in development
preview: stack Osmos
image: 2027-01-01-osmos-simulator.webp
image_width: 1200
image_height: 630
alt: A card for osmos-simulator-releases: You are a cat and you want their dinner. Fifteen homes, up to four cats, built on Space3d. In development; no installers released yet.
---

Osmos Simulator is a cat game where you are Osmos, and your job is to steal dinner and get out before somebody fetches the cat carrier. It is built on [Space3d](https://github.com/SpaceCorps/Space3d) and is still in development, so there is nothing to install yet. This post collects what the public [releases repository](https://github.com/SpaceCorps/osmos-simulator-releases) says about the game and how it will be shipped.

## What do you do in Osmos Simulator?

You are a cat who wants someone else's food. The [README](https://github.com/SpaceCorps/osmos-simulator-releases/blob/main/README.md) describes fifteen homes, from a small flat to a royal palace, and up to four cats playing together. Osmos is a real cat, and the meows in the game are his.

The pictures give a sense of the tone. The title screen offers to plot something, bring more cats or just be annoying, and lets you pick a coat. Meow too much and you meet the vet.

![The Osmos Simulator title screen with a Siamese cat sitting on a desk in front of bookshelves and menu buttons on the left](media/osmos-simulator-cat-game-space3d-2.webp)

## When can you play it?

Not yet through a download. Installers for macOS, Windows and Linux will appear on the [releases page](https://github.com/SpaceCorps/osmos-simulator-releases/releases). At the time of writing, the only published release there is [assets-1](https://github.com/SpaceCorps/osmos-simulator-releases/releases/tag/assets-1), which holds scanned furniture and people and states that there is no game in it. No release date or price is given in the repository.

When installers do arrive, the README warns that they are not signed, so macOS and Windows will warn when they are first opened. The game's source code is private, so you cannot build it from this repository.

![A scene at the vet: a cat on a steel table, a vet in green scrubs and a line of dialogue saying the cat screams all day](media/osmos-simulator-cat-game-space3d-3.webp)

## What will the installers contain?

The packaging scripts in the repository show the planned shapes:

- macOS: a universal disk image for Apple silicon and Intel, with a minimum of macOS 12.0, made by [macos.sh](https://github.com/SpaceCorps/osmos-simulator-releases/blob/main/packaging/macos.sh).
- Windows: an x64 setup program built with [Inno Setup](https://jrsoftware.org/isinfo.php) that installs without administrator rights, described in [windows.iss](https://github.com/SpaceCorps/osmos-simulator-releases/blob/main/packaging/windows.iss).
- Linux: a `.deb` package and a plain `.tar.gz` for x86_64, made by [linux.sh](https://github.com/SpaceCorps/osmos-simulator-releases/blob/main/packaging/linux.sh). The package depends on Vulkan and ALSA libraries.

Every installer also carries a browser version of the game. The workflow comment explains why: whoever hosts can hand it to friends who do not own the game. The macOS bundle asks for local network access to play with other cats on your network. We have not tested multiplayer for this post.

## How are the builds made?

A GitHub Actions workflow, [installers.yml](https://github.com/SpaceCorps/osmos-simulator-releases/blob/main/.github/workflows/installers.yml), builds everything. It reads the private source with a read-only token, fixes one commit for all platforms and puts the files into a draft release that only people with write access can see. Someone tries the installers and then publishes by hand. This is the command from the README:

```bash
gh workflow run installers.yml -R SpaceCorps/osmos-simulator-releases -f version=0.3.0 -f ref=main
```

The version in it is an example of the format, not a released version. Because a public repository shows its logs to others, the workflow keeps compiler output on the runner and prints only crate names and error numbers when a build fails. That matters because compiler messages can quote private source. The same care could apply to any project that builds closed code from a public repository.

The workflow runs in stages. The first checks the version number and the token, notes the exact source commit and opens the draft release. The second builds the browser version and uploads it. The third builds the three desktop systems side by side, on macOS, Windows and Ubuntu runners, and packs the browser version into each one. If a version is already published, the workflow stops and asks for a new number. At the end of each desktop build it also writes SHA-256 sums of the files it made.

The large 3D scans do not fit in git, at 126 MB. [scans.sh](https://github.com/SpaceCorps/osmos-simulator-releases/blob/main/packaging/scans.sh) downloads them from the release and stops if a file does not match its entry in [SHA256SUMS](https://github.com/SpaceCorps/osmos-simulator-releases/blob/main/assets/SHA256SUMS).

## Which engine and assets does it use?

The engine is [Space3d](https://github.com/SpaceCorps/Space3d), SpaceCorps' Rust engine, under the Apache 2.0 licence. You can read what it does in our [Space3d post](/blog/space3d-engine.html). The video below is the engine's tour, and its footage comes from a different game, SpaceCorps 2027, not from Osmos Simulator.

<figure class="figure">
<video controls playsinline preload="metadata" poster="media/space3d-engine-poster.jpg">
<source src="media/space3d-engine.mp4" type="video/mp4" />
</video>
<figcaption>Space3d engine tour with SpaceCorps 2027 footage. Not Osmos Simulator.</figcaption>
</figure>

The [credits](https://github.com/SpaceCorps/osmos-simulator-releases/blob/main/CREDITS.md) name the sources. Furniture, household things and materials are scans from [Poly Haven](https://polyhaven.com), released as CC0. People are [Microsoft Rocketbox](https://github.com/microsoft/Microsoft-Rocketbox) avatars, recoloured, under the MIT licence. The voice of Osmos is not offered for reuse, and everything else, including the name, icon and pictures, belongs to SpaceCorps with all rights reserved.

## Questions people ask

### Is Osmos Simulator free?

The repository does not say what it will cost. Treat any price you see elsewhere as unconfirmed until SpaceCorps publishes one.

### Can I play it with friends?

The README says up to four cats can play together, and the installers are planned to include a browser version that a host can share. Since there is no released build, we cannot describe how joining works in practice.

### Is the game open source?

No. The releases repository is public, but the game source is private and the game itself is all rights reserved. The engine it runs on, Space3d, is open source under Apache 2.0.

## Try it

Watch [the releases page](https://github.com/SpaceCorps/osmos-simulator-releases/releases) for the first installers, or read the [public repository](https://github.com/SpaceCorps/osmos-simulator-releases). If you like making games in Rust, see how we do [headless game testing](/blog/headless-game-testing-rust-space3d.html) and run a [dedicated game server](/blog/rust-dedicated-game-server-space3d.html) with Space3d. Another SpaceCorps game is [Swindle](/blog/swindle-on-device-ai-trading-game-mac.html), and there are more notes on the [engine blog](https://space3d.dev/blog/) and the [game blog](https://play.spacecorps.tech/blog/).
