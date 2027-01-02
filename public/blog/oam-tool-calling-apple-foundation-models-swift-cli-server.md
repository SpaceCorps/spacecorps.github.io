---
title: "oam: Real Tool Calls from Apple's On-Device Model"
description: "Real tool calls from Apple's on-device Foundation Models: a Swift package, oam CLI and OpenAI-compatible server. v0.1.0, Apple silicon macOS 27+."
canonical: "https://spacecorps.tech/blog/oam-tool-calling-apple-foundation-models-swift-cli-server.html"
date: "2026-12-10"
updated: "2027-01-02"
---

# oam: Real Tool Calls from Apple's On-Device Model

SpaceCorps · 10 December 2026 · Open source

![A card for open-apple-models: tool calling, agent loops and game AI for Apple's on-device Foundation Models, a Swift package, the oam CLI and an OpenAI-compatible server, from the original pre-release announcement](https://spacecorps.tech/blog/media/2026-12-10-open-apple-models.webp)

*A card for open-apple-models: tool calling, agent loops and game AI for Apple's on-device Foundation Models, a Swift package, the oam CLI and an OpenAI-compatible server, from the original pre-release announcement*

open-apple-models is an open-source Swift package that adds working tool calling to Apple's on-device Foundation Models, the model behind Apple Intelligence. It ships as a Swift library, a command-line tool called `oam` and an OpenAI-compatible server that returns real `tool_calls`. Everything in this post comes from the [repository README](https://github.com/SpaceCorps/open-apple-models/blob/main/README.md) and its docs. The first tagged [v0.1.0 release](https://github.com/SpaceCorps/open-apple-models/releases/tag/v0.1.0) is now available; the original research and measurement limits below still apply.

![A table comparing tool calling on fm serve, the FoundationModels Tool API and open-apple-models, drawn for this article](https://spacecorps.tech/blog/media/oam-tool-calling-apple-foundation-models-swift-cli-server-2.webp)

The table above is drawn for this article from the README. It is not a screenshot of any tool.

## Why does Apple's on-device model need a tool-calling layer?

The README says macOS 27 ships Apple's `fm` CLI and an OpenAI-style `fm serve`, but neither gives tool calls back to you. The authors measured the platform before writing code, and the evidence is in [docs/RESEARCH.md](https://github.com/SpaceCorps/open-apple-models/blob/main/docs/RESEARCH.md). With `tool_choice: "auto"`, `fm serve` returned 0 tool calls in 54 requests. With `"required"` or a named function it returned HTTP 500 in 26 of 26 requests.

The Swift [FoundationModels framework](https://developer.apple.com/documentation/foundationmodels) does support tools, but its `toolCallingMode: .required` applies to every step of the framework's internal loop, so the model can never answer: the research notes saw more than 40 calls in a single `respond`, in 3 of 3 runs. With `.allowed` the small model often skips tools and invents facts.

## How does it fix the tool loop?

The package steers each model step separately. According to the README's "How it works" section, a `SteeredLanguageModel` wraps a model's executor and rewrites every step's request: the tool-calling mode, the enabled tools, the budgets and the visible history. `.required` then applies to the first step only, so a forced call cannot loop. The framework's native, schema-constrained tool calls still do the work, so no tool-call JSON is parsed out of text.

![A diagram of how a prompt passes through the steering layer, the on-device model and a tool, drawn for this article](https://spacecorps.tech/blog/media/oam-tool-calling-apple-foundation-models-swift-cli-server-3.webp)

This diagram is drawn for this article from the README's diagram, not a screenshot. Apple presents the underlying framework in its WWDC25 session:

[WWDC25: Meet the Foundation Models framework, by Apple Developer](https://www.youtube-nocookie.com/embed/mJMvFyBvZEk)

*WWDC25: Meet the Foundation Models framework, by Apple Developer. A third-party video about the platform, not about open-apple-models.*

## How do I try the oam CLI?

For the released CLI, use an Apple silicon Mac on macOS 27 or later. [Download the v0.1.0 archive](https://github.com/SpaceCorps/open-apple-models/releases/download/v0.1.0/open-apple-models-0.1.0-macos-arm64.tar.gz) and its [SHA-256 checksum](https://github.com/SpaceCorps/open-apple-models/releases/download/v0.1.0/open-apple-models-0.1.0-macos-arm64.tar.gz.sha256). Compare the archive with the checksum before running it. Live model responses need Apple Intelligence turned on and the model downloaded. You can also build from the tagged source with the macOS 27 SDK:

```sh
git clone --branch v0.1.0 https://github.com/SpaceCorps/open-apple-models
cd open-apple-models
swift run oam available        # {"available": true, "model": "system", "contextSize": 8192, ...}
swift run oam demo tavern      # talk to Mira, an NPC innkeeper
```

`oam` works like Apple's `fm` and adds tools. A tools file holds OpenAI tool definitions, and an `x-oam` block makes a tool run a local command. A tool without a command is external: `oam` exits with code 10 and prints the pending calls, and you continue the same turn with `--resume` and `--tool-output`. Exit codes are stable (0 success, 2 usage, 3 model unavailable, 4 guardrail or refusal, 5 context exceeded, 10 tool calls pending), which suits scripts and agents. The full list is in [docs/CLI.md](https://github.com/SpaceCorps/open-apple-models/blob/main/docs/CLI.md), and `oam agent-readme` prints a manual for AI agents.

## What does the OpenAI-compatible server do?

`oam serve` starts a server on `127.0.0.1:1976` that the README calls a replacement for `fm serve` whose `tool_calls` work. It supports `tool_choice` (`auto`, `none`, `required`, named functions), parallel calls, streaming and `json_schema` responses, and it is stateless: you send tool results back as `role: "tool"` messages, as with OpenAI. This is the request from the README:

```sh
curl -s http://127.0.0.1:1976/v1/chat/completions -H 'Content-Type: application/json' -d '{
  "model": "system",
  "messages": [{"role": "user", "content": "What is the weather in Paris?"}],
  "tools": [{"type": "function", "function": {"name": "get_weather", "description": "Current weather for a city.",
             "parameters": {"type": "object", "properties": {"city": {"type": "string"}}, "required": ["city"]}}}],
  "tool_choice": "required"}'
```

The reply has `finish_reason` `tool_calls`. An OpenAI client works when you point its `base_url` at `http://127.0.0.1:1976/v1`, as described in [docs/SERVER.md](https://github.com/SpaceCorps/open-apple-models/blob/main/docs/SERVER.md), which also compares the server with `fm serve` feature by feature. The shape of the API follows the [OpenAI Chat Completions reference](https://platform.openai.com/docs/api-reference/chat).

## How do I use it from Swift or a game engine?

For Swift, the tagged README specifies Swift tools 6.2 or newer and the version 27 SDKs. Pin the v0.1.0 package and link the `OpenAppleModels` product:

```swift
dependencies: [
    .package(url: "https://github.com/SpaceCorps/open-apple-models.git", exact: "0.1.0"),
],
```

An `Agent` takes tools and a `ToolPolicy`, with choices `.auto`, `.explicit`, `.required`, `.tool("name")` and `.none`, plus budgets (`maxToolRounds` defaults to 4, `maxToolCalls` to 12). An external tool pauses the turn until your code submits the result, so a game can animate a door first. For other languages the package speaks one JSON-RPC 2.0 protocol, v1.0, over stdio (`oam stdio`), a C ABI or Swift; see [docs/PROTOCOL.md](https://github.com/SpaceCorps/open-apple-models/blob/main/docs/PROTOCOL.md) and the [JSON-RPC specification](https://www.jsonrpc.org/specification). Bindings for C, Python and Unity are in the [bindings README](https://github.com/SpaceCorps/open-apple-models/blob/main/bindings/README.md). The game layer built on top has its own post: [on-device NPC dialogue with Apple Foundation Models](https://spacecorps.tech/blog/on-device-npc-dialogue-apple-foundation-models-swift.html).

## What is early, missing or unmeasured?

The initial tagged release is v0.1.0 for the macOS arm64 CLI. The library version is `0.1.0`, protocol v1.0. All measurements come from macOS 27 on an Apple silicon Mac. iOS, iPadOS and visionOS are supported targets, and CI builds the Swift libraries for iOS, but nothing has been measured on an iPhone, iPad or Vision Pro. The context window is 8,192 tokens. The docs also record an upstream crash in `streamResponse` with tool calls, which `AgentConfiguration(streamsResponses: false)` avoids, and the Android sibling, [open-android-models](https://github.com/SpaceCorps/open-android-models), is earlier still. Where SpaceCorps ships on-device AI in a game, see [Swindle](https://spacecorps.tech/blog/swindle-on-device-ai-trading-game-mac.html), and for the same company's agent-friendly tools see the [Gmail CLI](https://spacecorps.tech/blog/gmail-cli-rust-search-drafts-ai-agents.html).

## Questions people ask

### Does open-apple-models need an API key or a cloud service?

No. The README says that by default everything runs on the device's own model, with no API key or cloud service. Apple Intelligence must be on and the model downloaded.

### Can I test without Apple Intelligence?

Yes. A `ScriptedLanguageModel` plays back scripted steps and plugs into FoundationModels like a real model, so you can build and test integrations without it. `oam` reads a script from `OAM_SCRIPT`.

### Is it a replacement for Apple's own tools?

It is an addition. It targets the gaps the research found in `fm serve` and the framework's `.required` mode, and Apple's [acceptable use requirements](https://developer.apple.com/apple-intelligence/acceptable-use-requirements-for-the-foundation-models-framework/) still apply to the model.

## Try it

Start with the [repository](https://github.com/SpaceCorps/open-apple-models) and the [tagged release and checksum](https://github.com/SpaceCorps/open-apple-models/releases/tag/v0.1.0), run `swift run oam demo tavern`, and read the [architecture notes](https://github.com/SpaceCorps/open-apple-models/blob/main/docs/ARCHITECTURE.md). More from the same company is on the [game blog](https://play.spacecorps.tech/blog/) and the [engine blog](https://space3d.dev/blog/), where [Space3d](https://spacecorps.tech/blog/space3d-engine.html) is the Rust engine the libraries are designed to work with.

## More from the blog

-   [Most Active GitHub Developers by Country, Without a Cap](https://spacecorps.tech/blog/most-active-github-developers-by-country-real-commits.html)
-   [Rutsa: A Mileage Log With Trips Kept on Your Phone](https://spacecorps.tech/blog/rutsa-mileage-log-app-encrypted-trips-on-phone.html)
-   [Gilect: React WebGL Glass UI, Mirror Pattern](https://spacecorps.tech/blog/gilect-react-webgl-glass-ui-mirror-pattern-three-fiber.html)
-   [Web Demo Generator: Patchnote Demo Videos (Archived)](https://spacecorps.tech/blog/web-demo-generator-playwright-patchnote-demo-videos.html)

- [On-Device NPC Dialogue with Apple Foundation Models](https://spacecorps.tech/blog/on-device-npc-dialogue-apple-foundation-models-swift.html)
- [Tool Calling on Android's Gemini Nano with Kotlin](https://spacecorps.tech/blog/oam-android-gemini-nano-tool-calling-kotlin.html)
