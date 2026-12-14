---
title: "Tool Calling on Android's Gemini Nano with Kotlin"
description: "open-android-models adds tool calling, NPCs and decisions to Gemini Nano through ML Kit GenAI. A Kotlin library, pre-release and not yet run on a Gemini Nano device."
canonical: "https://spacecorps.tech/blog/oam-android-gemini-nano-tool-calling-kotlin.html"
date: "2026-12-11"
updated: "2026-12-11"
---

# Tool Calling on Android's Gemini Nano with Kotlin

SpaceCorps · 11 December 2026 · Open source

![A card for open-android-models: agentic tool calling, NPCs and decisions on Android's on-device Gemini Nano via ML Kit GenAI, the sibling of open-apple-models, pre-release](https://spacecorps.tech/blog/media/2026-12-11-open-android-models.webp)

*A card for open-android-models: agentic tool calling, NPCs and decisions on Android's on-device Gemini Nano via ML Kit GenAI, the sibling of open-apple-models, pre-release*

open-android-models is a Kotlin library that adds tool calling to Gemini Nano, Android's built-in on-device model, through the ML Kit GenAI Prompt API. That API has no tool calling, no roles and no chat session, so the library builds all three on top of one prompt-in, text-out call. This post summarises the [repository README](https://github.com/SpaceCorps/open-android-models/blob/main/README.md). The library is pre-release, and the README says plainly that it has not yet run on a Gemini Nano device.

## Why does Gemini Nano need a tool-calling layer?

Gemini Nano runs inside Android's AICore system service, and apps reach it through the [ML Kit GenAI Prompt API](https://developers.google.com/ml-kit/genai). According to the README, the API (through `1.0.0-beta4`) has no tool-calling, so an app cannot give the model a function and get a structured call back. Google has said tool calling will come, but it has not shipped. The library keeps a seam for it, `ModelCapabilities.nativeToolCalling`, which is `false` today, and the plan is to hand tools to ML Kit later without changing the public API. Google's own overview is on the [Gemini Nano page for Android](https://developer.android.com/ai/gemini-nano), and this talk covers the Prompt API itself:

[ML Kit's GenAI Prompt API, by Android Developers](https://www.youtube-nocookie.com/embed/PoqJh_60Wrw)

*ML Kit's GenAI Prompt API, by Android Developers. A third-party video about the platform, not about open-android-models.*

## How does the tool loop work without native support?

Each tool decision is its own model step. The model sees the enabled tools and must answer with a small JSON object, the step envelope: `{"action": "<tool name>" | "respond", "arguments": {…}}`. The loop validates the arguments against the tool's [JSON Schema](https://json-schema.org/), runs the tool, records the result and decides again until the model answers `respond` or a budget runs out.

![A diagram of the decide, validate, run tool and record loop that ends in a respond step, drawn for this article](https://spacecorps.tech/blog/media/oam-android-gemini-nano-tool-calling-kotlin-2.webp)

The diagram is drawn for this article from the README and is not a screenshot. Parsing is lenient: it strips code fences and prose, takes the first balanced JSON object and accepts synonyms such as `tool`, `name` and `args`. If parsing or validation fails, the step is asked again once with the problem quoted. A tool never runs with invalid arguments. Decide steps run at temperature 0 by default, and the default budgets are `maxToolRounds = 4` and `maxToolCalls = 12`.

## What does the Kotlin code look like?

A tool is a name, a description and a schema, plus either a `suspend` handler or an external hand-off to your game. This is the README's agent example:

```kotlin
val inventory = AgentTool.local(
    name = "check_inventory",
    description = "Look up how many of an item the blacksmith has and its price in gold.",
    parameters = JsonSchema.obj("item" to JsonSchema.string(description = "Item name")),
) { call ->
    ToolOutput.of(mapOf("item" to call.string("item"), "stock" to 3, "price_gold" to 45))
}

val gorm = Agent(model = model, instructions = "You are Gorm, a grumpy blacksmith.", tools = listOf(inventory))
val reply = gorm.respond("Got any iron swords? How much?", ToolPolicy(choice = ToolChoice.Required))
```

`ToolChoice` has `Auto`, `Explicit`, `Required`, `Tool(name)` and `None`. On Android `Auto` behaves exactly like `Explicit`, because prompt-based tool use needs an explicit decision anyway. An external tool, made with `AgentTool.external`, pauses the turn and hands the call to your host, which answers with `run.submit(...)`. Structured output works the same way: a runtime schema is coerced, validated and repaired once. Unlike Apple's constrained decoding it can still fail with `GENERATION_FAILED`, so the README tells you to plan a fallback.

## What is in the game layer?

The `oam-game` module adds `NPC` dialogue with memory and relationships, a `DecisionEngine` that always returns one of your option ids, and a `ContentGenerator` for schema-shaped items. An NPC turn asks for a structured reply, retries once as emotion-tagged text if that fails, and only then uses a fallback line. The README warns that Gemini Nano has about 4,000 input tokens for everything, and each decide step carries the tool list, so keep personas short and tool lists small.

There are five Gradle modules: `oam-core`, `oam-game`, `oam-bridge`, `oam-mlkit` (the Android library with `GeminiNanoModel`) and the `sample` app, Mira's Tavern. Engines written in Rust, C or C++ can use `OamJni`, which speaks the same JSON-RPC 2.0 protocol, v1.0, as [open-apple-models](https://github.com/SpaceCorps/open-apple-models). The sibling is covered in [oam: real tool calls from Apple's on-device model](https://spacecorps.tech/blog/oam-tool-calling-apple-foundation-models-swift-cli-server.html) and [on-device NPC dialogue](https://spacecorps.tech/blog/on-device-npc-dialogue-apple-foundation-models-swift.html).

![A table comparing the Apple and Android libraries on model, tool calls, schemas, context and device testing, drawn for this article](https://spacecorps.tech/blog/media/oam-android-gemini-nano-tool-calling-kotlin-3.webp)

## What has actually been measured?

Not Gemini Nano. The README is explicit: everything is tested on the JVM with a scripted model, and the prompt loop was tuned against a proxy, Apple's roughly 3B model served by `oam serve`. On that proxy an innkeeper picked the right action on 27 of 27 player lines over three runs, with 45 of 45 step envelopes valid on the first try, and a gate guard scored 8 of 10. A decide step took about 0.75 s and an agent turn about 2.0 s. These numbers show the loop works on a small on-device model, not how Gemini Nano performs. The README adds that the Android emulator cannot run Gemini Nano and the sample APK has not yet been installed on a phone or emulator.

## What are the limits and the licence catch?

Gemini Nano runs only on AICore devices, in the foreground, under per-app quotas that Google does not publish. The input limit is about 4,000 tokens, and nothing is published to Maven Central or JitPack yet, so you build from source with a composite build or `publishToMavenLocal`. The ML Kit dependency is `com.google.mlkit:genai-prompt:1.0.0-beta4`, a beta.

The important warning is in the README: the [ML Kit GenAI terms](https://developers.google.com/ml-kit/genai-terms) prohibit using these APIs in services directed at, or likely to be accessed by, people under 18, which rules out many games. The library is MIT-licensed, but the model it calls is governed by Google's terms, and the README's summary is not legal advice.

## Questions people ask

### Does it work on the Android emulator?

The emulator cannot run Gemini Nano. Use `ScriptedLanguageModel` there, or `OpenAICompatibleModel` against an OpenAI-compatible server such as `oam serve` on a Mac. `./gradlew :sample:testDebugUnitTest` plays the sample's scripted evening with no device.

### Does it need an API key or a server?

No. Inference runs on the device, with no API keys or server costs, according to the README.

### Can a Rust game engine use it?

That is the design. `OamJni` is the JNI entry point, and the README says the libraries are designed so an engine such as [Space3d](https://spacecorps.tech/blog/space3d-engine.html) can work this way. The JNI path has not yet run inside an Android app, so the host checklist is untested.

## Try it

With JDK 21 and the Android SDK, the README's quick check needs no device:

```sh
git clone https://github.com/SpaceCorps/open-android-models
cd open-android-models
./gradlew :sample:testDebugUnitTest
```

Read the [design notes](https://github.com/SpaceCorps/open-android-models/blob/main/docs/DESIGN.md) and the [protocol differences](https://github.com/SpaceCorps/open-android-models/blob/main/docs/PROTOCOL.md), and see the [repository](https://github.com/SpaceCorps/open-android-models). More from SpaceCorps is on the [game blog](https://play.spacecorps.tech/blog/) and the [engine blog](https://space3d.dev/blog/).

## More from the blog

-   [open-certify: Verifiable Certificates for LinkedIn](https://spacecorps.tech/blog/open-certify-open-badges-linkedin-certificates-rust.html)
-   [open-glass: Apple Glass UI for the Web in React and Rust](https://spacecorps.tech/blog/open-glass-apple-glass-ui-react-rust-webgl2.html)
-   [Open-Source Bookkeeping for Swedish Companies (AB)](https://spacecorps.tech/blog/open-source-bookkeeping-sweden-self-hosted-rust.html)
-   [namecheap-cli: Namecheap Domains and DNS in Rust](https://spacecorps.tech/blog/namecheap-cli-domain-availability-dns-records-api-sandbox-rust.html)

- [oam: Real Tool Calls from Apple's On-Device Model](https://spacecorps.tech/blog/oam-tool-calling-apple-foundation-models-swift-cli-server.html)
- [spacemd: Molecular Dynamics in Rust, Viewed Live](https://spacecorps.tech/blog/spacemd-molecular-dynamics-rust-nanotip-molviewer.html)
