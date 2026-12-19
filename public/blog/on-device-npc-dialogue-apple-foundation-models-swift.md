---
title: "On-Device NPC Dialogue with Apple Foundation Models"
description: "Game AI on Apple's on-device model: grounded NPC dialogue, a DecisionEngine and ContentGenerator in Swift, with measured latency and guardrail fallbacks."
canonical: "https://spacecorps.tech/blog/on-device-npc-dialogue-apple-foundation-models-swift.html"
date: "2026-12-10"
updated: "2026-12-10"
---

# On-Device NPC Dialogue with Apple Foundation Models

SpaceCorps · 10 December 2026 · Game

![A card for open-apple-models: NPC dialogue, decisions and content generation on Apple's on-device model, a grounded shopkeeper, guardrail fallbacks and engine-executed tools](https://spacecorps.tech/blog/media/2026-12-10-open-apple-models-npc.webp)

*A card for open-apple-models: NPC dialogue, decisions and content generation on Apple's on-device model, a grounded shopkeeper, guardrail fallbacks and engine-executed tools*

On-device NPC dialogue means a game character that talks, decides and invents content with a model running on the player's own device, with no cloud call per line. The `OpenAppleModelsGame` library in open-apple-models builds that on Apple's roughly 3B-parameter Foundation Model for iOS, iPadOS, macOS and visionOS games. This post covers the game layer only and sticks to the [game documentation](https://github.com/SpaceCorps/open-apple-models/blob/main/docs/GAMES.md) and the [README](https://github.com/SpaceCorps/open-apple-models/blob/main/README.md). The tool-calling foundation under it is in [a separate post](https://spacecorps.tech/blog/oam-tool-calling-apple-foundation-models-swift-cli-server.html). The project is pre-release.

## What does the game layer give you?

Five types, according to docs/GAMES.md: `WorldState`, a thread-safe JSON blackboard of game state with dot paths and observers; `Persona`, a character sheet rendered into compact instructions; `NPC`, a conversational character; `DecisionEngine`, which picks one of N options; and `ContentGenerator`, which makes schema-shaped items, quests and loot. All the data types are `Codable`. It is engine-agnostic Swift for SpriteKit, SceneKit, RealityKit, SwiftUI and Metal, and Unity, Godot and Unreal reach it through the JSON-RPC bridge described in the [protocol document](https://github.com/SpaceCorps/open-apple-models/blob/main/docs/PROTOCOL.md).

## How do you build a grounded shopkeeper?

The documented quick start gives a blacksmith, Gorm, a `check_inventory` tool and a few world facts:

```swift
let gorm = try NPC(
    persona: Persona(name: "Gorm", role: "the village blacksmith",
        personality: "Gruff and proud, but fair. Secretly soft-hearted.",
        speakingStyle: "Short, blunt sentences. Calls people 'lad' or 'lass'.",
        goals: ["Sell his weapons at a fair price"]),
    tools: [inventory],
    world: world,
    options: NPCOptions(
        groundingTool: "check_inventory",
        worldContextPaths: ["player.name", "player.gold", "time_of_day"],
        memoryTools: .changeRelationship))

let turn = try await gorm.talk("Evening! Got any iron swords? How much?")
```

In the documented live run, the first turn called `check_inventory` and answered that Aria could have an iron sword for 45 gold, in 4.4 to 5.2 seconds including the tool round. A turn returns a `DialogueTurn` with the line, an emotion, suggested player replies, a relationship score and an `isFallback` flag. The reasoning for grounding is in the docs: with `.auto` the model skips tools and makes up plausible prices, so small always-relevant facts go in `worldContextPaths` and per-turn lookups use a `groundingTool`.

![A table of measured latencies for NPC turns, decisions, barks and content items, drawn for this article](https://spacecorps.tech/blog/media/on-device-npc-dialogue-apple-foundation-models-swift-2.webp)

The table is drawn for this article from the README and docs/GAMES.md. It is not a screenshot, and the numbers are from macOS 27 on a Mac only.

## How do decisions and generated content work?

`DecisionEngine` picks one of your option ids. The id is an enum in the output schema, so the model cannot return anything else, and the schema asks for `reasoning` first, then `choice`, then `confidence`. The documented example has a cornered goblin with 3 of 20 HP choose between attack, flee and beg: the live run chose `flee` with confidence 75 to 78 in 1.3 to 1.5 seconds. Pass `fallbackOptionID` and a guardrail block returns that option instead of an error. `decideMany` runs a crowd's decisions with bounded concurrency, though the docs note the model largely serializes work.

`ContentGenerator` fills a schema you define, for example an item with a name, flavor text, rarity and damage, in 1.2 to 1.5 seconds. For lists, the docs say to use one array call, not one call per item.

## What happens when Apple's guardrails block a line?

Games meet this quickly, and the docs measure it. Six typical fantasy lines such as "bandits killed my brother" were sent to a structured NPC: with the raw player line 5 of 6 were blocked, and with the `Player: ...` framing the library now always applies, 3 of 6. Guided (JSON) output trips the guardrails far more often than plain text. So a turn goes through up to three stages, with `replyFormat: .automatic` as the default: a structured reply, then one plain-text retry with tools off, then an in-character canned line with `isFallback == true`.

![A diagram of the three stages an NPC turn goes through when guardrails block it, drawn for this article](https://spacecorps.tech/blog/media/on-device-npc-dialogue-apple-foundation-models-swift-3.webp)

This diagram is drawn for this article from docs/GAMES.md, not a screenshot. Apple's guidance on the framework is covered in its WWDC25 deep dive:

[WWDC25: Deep dive into the Foundation Models framework, by Apple Developer](https://www.youtube-nocookie.com/embed/6Wgg7DIY29E)

*WWDC25: Deep dive into the Foundation Models framework, by Apple Developer. A third-party video about the platform, not about open-apple-models.*

The documentation's advice is to give every AI path a scripted fallback, and it adds that `permissiveContentTransformations` applies only to plain-text generation and is never enabled for you. Apple's [acceptable use requirements](https://developer.apple.com/apple-intelligence/acceptable-use-requirements-for-the-foundation-models-framework/) apply either way.

## What else does an NPC remember and keep?

`NPCMemory` stores facts, a relationship from -100 to 100 and a summary, injected into the instructions each turn. With `memoryTools` set, the model can call `remember_fact` or `change_relationship`, capped at 10 per call by default. The context window is 8,192 tokens, so after 8 turns older ones are summarized in the background and the 2 most recent stay verbatim. Secrets stay out of the prompt until the relationship reaches 50, because the small model leaked a "guarded" secret twice in about ten replies. Barks, single ambient lines with no history, took 0.7 to 0.9 seconds. State saves with `settledState()` and restores through `NPC(restoring:)`.

## How does a game engine run the NPC's actions?

An external tool has no Swift handler: the turn pauses until the game submits a result, so the engine can open the gate or check its own state. The README shows the same exchange over JSON-RPC 2.0 for engines in other languages, with bindings for [C, Python and Unity](https://github.com/SpaceCorps/open-apple-models/blob/main/bindings/README.md). The README says the libraries are designed so that an engine such as SpaceCorps' Space3d can work this way, which is intent, not a shipped integration. For a shipped Mac game with on-device AI characters, read the [Swindle post](https://spacecorps.tech/blog/swindle-on-device-ai-trading-game-mac.html), and for the engine see [Space3d](https://spacecorps.tech/blog/space3d-engine.html) and the [SpaceCorps 2027](https://spacecorps.tech/blog/spacecorps-2027.html) game.

## Questions people ask

### Can I try an NPC without writing code?

Yes. On a Mac with macOS 27 and Apple Intelligence on, `swift run oam demo tavern` lets you talk to Mira, an innkeeper who checks a menu and takes your gold through tool calls.

### How slow is the model for dialogue?

The docs measured 3.1 to 5.2 seconds for a structured turn with a forced tool round and 1.4 to 1.9 seconds for a plain-text turn. The full structured schema is slower than a trimmed one, and the numbers come from one Mac.

### Does it work on iPhone or Android?

iOS, iPadOS and visionOS are supported targets, but nothing has been measured on an iPhone, iPad or Vision Pro yet. [open-android-models](https://github.com/SpaceCorps/open-android-models) is the earlier-stage Android sibling.

## Try it

Read [docs/GAMES.md](https://github.com/SpaceCorps/open-apple-models/blob/main/docs/GAMES.md), clone the [repository](https://github.com/SpaceCorps/open-apple-models), and browse the [documentation site](https://spacecorps.github.io/open-apple-models/). More posts are on the [game blog](https://play.spacecorps.tech/blog/) and the [engine blog](https://space3d.dev/blog/), and the platform is documented by [Apple](https://developer.apple.com/documentation/foundationmodels).

## Read next on our other sites

-   [SpaceCorps 2027: free space MMO](https://play.spacecorps.tech/)
-   [SpaceCorps 2027 game blog](https://play.spacecorps.tech/blog/)

## More from the blog

-   [Swindle: A Mac Trading Game with On-Device AI Vendors](https://spacecorps.tech/blog/swindle-on-device-ai-trading-game-mac.html)
-   [SpaceCorps 2027 is out: a free space MMO built on our own engine](https://spacecorps.tech/blog/spacecorps-2027.html)
-   [Accessible React Forms: Field, Password, Time Input](https://spacecorps.tech/blog/react-accessible-forms-field-password-time-input-spacecorps.html)
-   [React Chart Components: SpaceCorps Design System](https://spacecorps.tech/blog/react-charts-area-bar-sankey-gauge-spacecorps-components.html)

- [TikTok CLI: Scrape TikTok Profiles and Hashtags in Rust](https://spacecorps.tech/blog/tiktok-cli-scrape-tiktok-profiles-hashtags-rust.html)
- [oam: Real Tool Calls from Apple's On-Device Model](https://spacecorps.tech/blog/oam-tool-calling-apple-foundation-models-swift-cli-server.html)
