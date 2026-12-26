---
title: "Game Promo Videos in Code: Reels, Clocks, RSS | SpaceCorps Blog"
description: "How SpaceCorps 2027 promo videos are made with code: a JSON reel editor, a slowed clock for filming without a GPU, and RSS feeds that drive posting."
canonical: "https://spacecorps.tech/blog/game-promo-videos-reel-editor-rss-feeds.html"
date: "2026-12-25"
updated: "2026-12-25"
---

# Game Promo Videos in Code: Reels, Clocks, RSS

SpaceCorps · 25 December 2026 · Game tools

![A card for promo-media: a reel editor, a tool that slows a program's clock for filming, and RSS posting feeds.](https://spacecorps.tech/blog/media/2026-12-25-promo-media.webp)

*A card for promo-media: a reel editor, a tool that slows a program's clock for filming, and RSS posting feeds.*

A game promo video does not have to start in a desktop editor. The public [promo-media repository](https://github.com/SpaceCorps/promo-media) for the space MMO [SpaceCorps 2027](https://play.spacecorps.tech/) holds the finished videos together with the code around them: a reel editor driven by JSON, a small library that slows a game's clock while filming, and RSS feeds that drive posting.

Here are the first seconds of one finished reel from the repository.

[Video](https://spacecorps.tech/blog/media/game-promo-videos-reel-editor-rss-feeds.mp4)

*The first 9 seconds of spacecorps-ships.mp4, re-encoded smaller from the [reels folder](https://github.com/SpaceCorps/promo-media/tree/main/reels/videos).*

## What is in the repository?

The [README](https://github.com/SpaceCorps/promo-media/blob/main/README.md) lists five parts. Releases named `v<version>` hold videos, and a release called `cards` holds picture posts. A [schedule file](https://github.com/SpaceCorps/promo-media/blob/main/schedule.json) gives every post of the history series a day and an hour in Stockholm time. The `feeds/` folder has one RSS feed per channel. Then there are three working folders: `reel-editor/`, `reels/` and `filming/`.

This is not a packaged product. The repository has no licence file, so ask before you reuse the code. It is mostly useful to read, if you are a small team working out how to market a game without hiring an editor.

![Three frames from the ships reel: the opening title, a ship card for Paragon and a card for the Raptor ship with four ability chips](https://spacecorps.tech/blog/media/game-promo-videos-reel-editor-rss-feeds-2.webp)

These are three frames from the same reel. The titles, ship names and ability chips are all entries in the project file.

## How does the reel editor work?

A project is one JSON file that describes a 1080x1920 video: clips, captions, sound effects and music. The [editor's README](https://github.com/SpaceCorps/promo-media/blob/main/reel-editor/README.md) gives two ways in. By hand, a browser timeline lets you drag, trim, split and caption. By script, the renderer produces exactly what the editor shows, frame by frame:

```sh
node serve.mjs projects/NAME.json
node render.mjs projects/NAME.json OUT.mp4
```

For a quick check, `--still 1.5,4` makes pictures of those seconds, and `--from 3 --to 6` renders only a part. The requirements are [Node](https://nodejs.org), [Playwright](https://playwright.dev) with Chromium, [ffmpeg](https://ffmpeg.org), and [NumPy](https://numpy.org) for the music. A script called `music.py` makes an original music bed in one of three styles: dread, chase or space.

The format is small. Clips follow one another and can ramp speed, zoom, pan, shake or take a colour grade. Captions come in styles such as big words shown one by one, a stamp, a counter or a name card. Sounds can duck the music. One practical rule is written into the docs: keep words between 0.12 and 0.72 of the height and away from the right edge, because the video apps put their own buttons there.

The [reels README](https://github.com/SpaceCorps/promo-media/blob/main/reels/README.md) lists the finished videos and the project files behind them. The filmed clips, the game's sounds and pictures, and the scripts that stage scenes are not in the repository. A project renders again only once its media files are in place.

## How do you film a game without a graphics card?

The answer in the [filming folder](https://github.com/SpaceCorps/promo-media/blob/main/filming/README.md) is to give the computer more time. [warp.c](https://github.com/SpaceCorps/promo-media/blob/main/filming/warp.c) is a small library for Linux on x86-64 that makes a program's clock run slower than real time. When the game and its local server share one slow clock, the machine can draw every frame, and the saved frames play back smoothly at full speed.

It is loaded with [LD\_PRELOAD](https://man7.org/linux/man-pages/man8/ld.so.8.html), so the game does not need to be rebuilt for it. The library replaces the usual time calls, including [clock\_gettime](https://man7.org/linux/man-pages/man2/clock_gettime.2.html), sleeps and timed waits, and scales them by the same factor. A helper, [warpctl.py](https://github.com/SpaceCorps/promo-media/blob/main/filming/warpctl.py), changes the speed while the program runs: `Page(path).speed(20)` makes the clock 20 times slower and `speed(1)` puts it back. A [run script](https://github.com/SpaceCorps/promo-media/blob/main/filming/run.sh) builds the library, creates the shared clock and starts your Python script on it:

```sh
./run.sh NAME /full/path/SCRIPT.py args
```

## How do the RSS feeds post the videos?

The posting side avoids writing an integration for each social network. A Python script, [feeds.py](https://github.com/SpaceCorps/promo-media/blob/main/scripts/feeds.py), reads the schedule and writes one [RSS](https://www.rssboard.org/rss-specification) feed per channel: YouTube, Instagram reels, Instagram photos, TikTok and Reddit. A post enters its feed only when its slot arrives. [Zapier](https://zapier.com/apps/rss/integrations) watches each feed, and each channel is one two-step automation: a new item arrives, then it gets posted. The script's notes say this fits Zapier's free plan.

Reddit gets only the first post of the day. Because a two-step automation cannot add a first comment, the links go into the post body, along with a line saying the author works on the game.

![A SpaceCorps 2027 picture post for update 0.5.15: a grey ship over a star field with the word Unlock and a short description](https://spacecorps.tech/blog/media/game-promo-videos-reel-editor-rss-feeds-3.webp)

This is one of the picture posts, from the [0.5.15 release assets](https://github.com/SpaceCorps/promo-media/releases/tag/np-0.5.15).

## Why does the workflow restart itself?

The feeds are updated by a [GitHub Actions workflow](https://github.com/SpaceCorps/promo-media/blob/main/.github/workflows/feeds.yml) with slots at 10:00, 15:00 and 20:00 Stockholm. Its comments record a problem: [scheduled runs](https://docs.github.com/en/actions/writing-workflows/choosing-when-your-workflow-runs/events-that-trigger-workflows) proved unreliable here, with 3 runs a day instead of 96. So each run publishes what is due, sleeps until two minutes after the next slot, publishes again and then starts the next run itself. The sleep is capped at 5 hours 40 minutes to stay under the job limit. The schedule stays as a backup that restarts the chain if it breaks.

## Questions people ask

### Can I use the reel editor for my own game?

The project format is general, and the repository already cuts reels for a second title, Zombies by Sunday. There is no licence file, though, so reuse needs permission.

### Does the slowed clock work on macOS or Windows?

The documentation says Linux on x86-64. Nothing in the repository covers other systems.

### Do the feeds post directly to social networks?

No. They only publish RSS. A separate automation service reads each feed and does the posting.

## Try it

Read the [repository](https://github.com/SpaceCorps/promo-media), watch the [releases](https://github.com/SpaceCorps/promo-media/releases), and get the game on the [download page](https://play.spacecorps.tech/). The [game trailer post](https://play.spacecorps.tech/blog/2026-12-14-trailer/) shows the finished look. Related reading: [recording patch note demos with Playwright](https://spacecorps.tech/blog/web-demo-generator-playwright-patchnote-demo-videos.html), [coding your own HUD mods](https://spacecorps.tech/blog/spacecorps-2027-mods-hud-scripting-python-cli.html), the [Space3d engine](https://spacecorps.tech/blog/space3d-engine.html), the [game blog](https://play.spacecorps.tech/blog/) and the [engine blog](https://space3d.dev/blog/). The [Discord](https://discord.gg/VjW67tkrTb) is the place to ask questions.

## More from the blog

-   [Rust Task Manager for Windows, macOS and Linux](https://spacecorps.tech/blog/rust-task-manager-windows-macos-linux.html)
-   [SpaceCorps 2027 Mods: Code Your Own HUD and Screens](https://spacecorps.tech/blog/spacecorps-2027-mods-hud-scripting-python-cli.html)
-   [Most Active GitHub Developers by Country, Without a Cap](https://spacecorps.tech/blog/most-active-github-developers-by-country-real-commits.html)
-   [rux: Rust Toolchain Manager With a Shared Build Cache](https://spacecorps.tech/blog/rux-rust-toolchain-manager-shared-build-store-cli.html)

- [Rust and SQLite Players Online Chart Service](https://spacecorps.tech/blog/rust-sqlite-players-online-chart-status-service.html)
- [Serve Markdown to AI Agents with Caddy](https://spacecorps.tech/blog/serve-markdown-to-ai-agents-caddy.html)
