---
title: "Swindle: A Mac Trading Game with On-Device AI Vendors"
description: "Swindle is a top-down pixel-art trading game for Mac with vendors played by Apple on-device Foundation Models. What 0.1.0 needs, how to install it and what is missing."
canonical: "https://spacecorps.tech/blog/swindle-on-device-ai-trading-game-mac.html"
date: "2026-12-09"
updated: "2026-12-09"
---

# Swindle: A Mac Trading Game with On-Device AI Vendors

SpaceCorps · 9 December 2026 · Game

![A card for Swindle: a top-down pixel-art trading game for Mac with vendors played by Apple's on-device Foundation Models, release 0.1.0](https://spacecorps.tech/blog/media/2026-12-09-swindle.webp)

*A card for Swindle: a top-down pixel-art trading game for Mac with vendors played by Apple's on-device Foundation Models, release 0.1.0*

Swindle is a top-down pixel-art trading game for the Mac in which the bazaar's vendors are played by an AI model that runs on your own machine. Its tagline is "100 days. One debt. Every word for sale." The first public release is [Swindle 0.1.0](https://github.com/SpaceCorps/swindle-releases/releases/tag/v0.1.0) of 26 September 2026, published through the [swindle-releases](https://github.com/SpaceCorps/swindle-releases) repository, which holds downloads only. This post sticks to what that README, the release notes and the [SpaceCorps site](https://spacecorps.tech/) say: the game is early, and there is no source code to read in that repository.

![A facts table for Swindle 0.1.0 drawn from the release page](https://spacecorps.tech/blog/media/swindle-on-device-ai-trading-game-mac-2.webp)

The table is drawn for this article from the release page. It is not a screenshot of the game, because the repository publishes none.

## What is Swindle?

According to the [README](https://github.com/SpaceCorps/swindle-releases/blob/main/README.md), Swindle is a top-down pixel-art trading game from SpaceCorps. The vendors are played by Apple's on-device Foundation Models, "so they talk, haggle, remember and judge your lies in character, with nothing leaving the device." The [SpaceCorps home page](https://spacecorps.tech/#products) gives the shape of a run: a trading game with on-device AI characters, where you have 100 days to hit a quota in a bazaar of LLM-driven characters. Nothing more about the rules, the map or the goods is published, so this post does not guess.

## Why run the vendors on the device?

Most games with talking characters call a cloud model. Swindle takes the other route: Apple's [Foundation Models framework](https://developer.apple.com/documentation/foundationmodels) gives apps access to the model that ships with Apple Intelligence, and the README states the consequence plainly, nothing leaves the device. For a game built around bargaining and lying that has practical meaning. What you type to a vendor stays on your Mac, according to the README.

Apple presents the framework in its developer sessions, including this one on what is new:

[WWDC26: What's new in the Foundation Models framework, by Apple Developer](https://www.youtube-nocookie.com/embed/Xrv8m_EHCbg)

*WWDC26: What's new in the Foundation Models framework, by Apple Developer. A third-party video about the platform, not about Swindle itself.*

## What do I need to play it?

The README lists the requirements:

-   macOS 27 or later on Apple silicon.
-   Apple Intelligence turned on for the on-device vendors. Without it, scripted vendors play, and the release notes say the title screen tells you so.
-   iPhone and iPad: coming later.

The Mac build is a single archive, `swindle-v0.1.0-macos-arm64.tar.gz`, about 10.7 MB, which contains `Swindle.app`. There is no Intel Mac or Windows build in the release.

![A diagram of who plays the vendors in Swindle with Apple Intelligence on and off, drawn for this article](https://spacecorps.tech/blog/media/swindle-on-device-ai-trading-game-mac-3.webp)

This is a diagram of the README's description, not a screenshot. It shows the two modes the release notes describe.

## How do I install it?

The README gives two places to get the game: [Hangar](https://hangar.sliplane.app) or the [Releases page](https://github.com/SpaceCorps/swindle-releases/releases). Download the archive, unpack it and open `Swindle.app`. The README also warns about the first launch: the Mac build is not notarized yet, so macOS blocks it the first time. Open the app once, go to System Settings, then Privacy & Security, and click **Open Anyway** next to "Swindle was blocked". That is a normal macOS path for software that is not notarized, and it is a real cost of an early build, so only do it if you trust the source. The only source this post vouches for is the SpaceCorps repository above.

## What is the technology behind the AI characters?

The Swindle repository does not describe its internals. The SpaceCorps home page does list a second project next to Swindle: [open-apple-models](https://github.com/SpaceCorps/open-apple-models), described as agentic tool calling for Apple Foundation Models, as a Swift package, a command-line tool and an OpenAI-compatible server for on-device game AI, NPC dialogue and decisions. Its [README](https://github.com/SpaceCorps/open-apple-models/blob/main/README.md) is a good picture of what is possible with the framework. It explains that the small on-device model needs steering to call tools reliably, it offers NPC personas with memory and a relationship score, and it picks decisions from a fixed list of options. It is marked pre-release, with measurements only from macOS 27 on an Apple silicon Mac. Whether Swindle uses it is not stated in the Swindle repository, so read the two as related projects, not as one product.

## What is early or missing?

Be clear about the state of 0.1.0. The build is not notarized. It runs on Apple silicon Macs with macOS 27 or later only. iPhone and iPad versions are announced as coming later, with no date. The repository has no source, no screenshots and no changelog beyond the first release note, and this post has not played the game or measured it, so it makes no claim about how good the vendors' haggling is. What exists today is a release you can download and try.

## Where does it fit in SpaceCorps?

SpaceCorps builds games, a game engine and tools in Rust. The multiplayer space game [SpaceCorps 2027](https://spacecorps.tech/blog/spacecorps-2027.html) runs on the in-house engine described in [Space3d: a Rust 3D engine built for AI agents](https://spacecorps.tech/blog/space3d-engine.html); Swindle is a separate, Mac-only game built around Apple's on-device model. Both have a place on the [game blog](https://play.spacecorps.tech/blog/) and the [engine blog](https://space3d.dev/blog/). If you like the idea of software that agents and people both operate, the same company's command-line tools such as the [Gmail CLI](https://spacecorps.tech/blog/gmail-cli-rust-search-drafts-ai-agents.html) follow it.

## Questions people ask

### Does Swindle need an internet connection?

The README says the vendors run on-device and nothing leaves the device. It does not say whether the download or any other feature needs a connection, so check the release page.

### Can I play without Apple Intelligence?

Yes, in a reduced form: scripted vendors play instead, and the title screen says so.

### Is Swindle on iPhone or iPad?

Not yet. The README says iPhone and iPad are coming later.

## Try it

Get the build from the [Releases page](https://github.com/SpaceCorps/swindle-releases/releases) or [Hangar](https://hangar.sliplane.app), read the [README](https://github.com/SpaceCorps/swindle-releases/blob/main/README.md), and see the [open-apple-models research notes](https://github.com/SpaceCorps/open-apple-models/blob/main/docs/RESEARCH.md) for the framework behind it all. Apple's own page on [Apple Intelligence](https://www.apple.com/apple-intelligence/) explains what the setting enables.

## Read next on our other sites

-   [SpaceCorps 2027: free space MMO](https://play.spacecorps.tech/)
-   [SpaceCorps 2027 game blog](https://play.spacecorps.tech/blog/)

## More from the blog

-   [On-Device NPC Dialogue with Apple Foundation Models](https://spacecorps.tech/blog/on-device-npc-dialogue-apple-foundation-models-swift.html)
-   [SpaceCorps 2027 is out: a free space MMO built on our own engine](https://spacecorps.tech/blog/spacecorps-2027.html)
-   [Accessible React Forms: Field, Password, Time Input](https://spacecorps.tech/blog/react-accessible-forms-field-password-time-input-spacecorps.html)
-   [React Chart Components: SpaceCorps Design System](https://spacecorps.tech/blog/react-charts-area-bar-sankey-gauge-spacecorps-components.html)

- [Stack Overflow CLI: Search and Scrape in Rust](https://spacecorps.tech/blog/stackoverflow-cli-search-scrape-questions-answers-rust.html)
- [TikTok CLI: Scrape TikTok Profiles and Hashtags in Rust](https://spacecorps.tech/blog/tiktok-cli-scrape-tiktok-profiles-hashtags-rust.html)
