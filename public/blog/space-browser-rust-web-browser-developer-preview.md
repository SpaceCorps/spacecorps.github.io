---
title: "Space Browser: a web browser written in Rust | SpaceCorps Blog"
description: "Space Browser is an experimental Rust web browser for Windows with its own HTML, CSS and layout engine. What works in 0.1.1, what does not, and how to try it."
canonical: "https://spacecorps.tech/blog/space-browser-rust-web-browser-developer-preview.html"
date: "2027-01-01"
updated: "2027-01-01"
---

# Space Browser: a web browser written in Rust

SpaceCorps · 1 January 2027 · Product

![A card for space-browser: A native Rust browser project with its own HTML, CSS and layout engine. Experimental developer preview for Windows, not for daily browsing.](https://spacecorps.tech/blog/media/2027-01-01-space-browser.webp)

*A card for space-browser: A native Rust browser project with its own HTML, CSS and layout engine. Experimental developer preview for Windows, not for daily browsing.*

[Space Browser](https://github.com/SpaceCorps/space-browser) is a Rust web browser project from SpaceCorps that parses HTML, applies CSS and lays out pages with its own code. It is pre-alpha: the [README](https://github.com/SpaceCorps/space-browser/blob/main/README.md) calls it a public experimental developer preview and says it is not a general-purpose secure web browser. Version [0.1.1](https://github.com/SpaceCorps/space-browser/releases/tag/v0.1.1) is a Windows preview, and this post covers what it does today and what it does not.

## What is Space Browser?

It is a Rust-first browser project aiming at low latency, memory efficiency and modern CPUs while keeping web compatibility and security. Those are goals, not results. The project states that no speed or memory advantage is claimed until it has been measured, and no full-browser comparison has been attempted.

The first milestones in the README are a small desktop shell with tabs and a test harness, an evaluation of [Servo](https://servo.org/) as a Rust rendering engine, a narrow boundary between untrusted page content and privileged code, and measured budgets for speed and memory. The native engine parts described below are what exists in the repository now. The [product page](https://spacecorps.tech/space-browser/) has the download buttons.

![The Space Browser 0.1.1 window showing its local home page with tabs, an address bar and three preview cards](https://spacecorps.tech/blog/media/space-browser-rust-web-browser-developer-preview-2.webp)

## What can version 0.1.1 do?

The preview renders trusted local documents and public HTTP(S) HTML or text that you type in explicitly. It uses bounded parsing, CSS, layout and CPU painting, and it can render approved same-origin stylesheets and PNG, JPEG or WebP images. Installed copies check the official releases in the background, and Ctrl+Shift+U lets you approve an update, postpone it, skip it or turn checking off. Portable copies never install updates by themselves.

The list of what is missing matters more. Remote JavaScript, forms, cookies, logins, downloads, general extension support and an operating-system sandbox for untrusted sites are not available. Do not use it for personal accounts, passwords, payments or websites you do not trust.

## How does the engine work?

The [HTML parser](https://github.com/SpaceCorps/space-browser/blob/main/docs/parser.md) is a streaming UTF-8 tokenizer that builds a compact arena DOM. It handles all 2,231 named character references from the [WHATWG HTML standard](https://html.spec.whatwg.org/multipage/parsing.html), uses AVX2 scanning where the CPU has it with a scalar fallback, and enforces hard limits such as 500,000 nodes and an open element depth of 512.

The [CSS cascade](https://github.com/SpaceCorps/space-browser/blob/main/docs/css.md) supports a bounded subset of selectors, specificity and inheritance. The [layout stage](https://github.com/SpaceCorps/space-browser/blob/main/docs/layout.md) turns the styled tree into a display list with block flow, a single-line flex subset and explicit grid columns. Text is measured with a fixed-width approximation in the local SVG preview, and many parts of CSS are not implemented.

![A local SVG preview painted by the project's layout example, with a header, a text box and an image placeholder](https://spacecorps.tech/blog/media/space-browser-rust-web-browser-developer-preview-3.webp)

The picture above comes from the repository's own layout preview. To run the parser yourself, clone the repository and use:

```sh
cargo test --locked
cargo run --release --locked -- --parse fixtures/parser-pilot.html --chunk 7 --tree
cargo run --locked --example paint_page -- fixtures/layout-pilot.html 640 360 0 > preview.svg
```

The [compatibility matrix](https://github.com/SpaceCorps/space-browser/blob/main/docs/web-compatibility.md) records 33 small HTML and CSS conformance cases, with 32 passing and one known gap in formatting reconstruction. The document is clear that this is an engineering coverage list, not a share of websites that work.

For background on the pipeline every browser runs, this talk is a good start. It is about browsers in general, not about Space Browser.

[Ryan Seddon: So how does the browser actually render a website, JSConf EU 2015](https://www.youtube-nocookie.com/embed/SmE4OwHztCc)

*Ryan Seddon at JSConf EU 2015. General background, not about Space Browser.*

## How can an AI agent use it?

There is a [local agent control pilot](https://github.com/SpaceCorps/space-browser/blob/main/agent_control/README.md) that speaks a subset of the [Model Context Protocol](https://modelcontextprotocol.io/) over stdin and stdout. The operator chooses which local files the agent may see, and nothing listens on a network port. Scrolling, resizing and navigation each need their own flag.

```powershell
cargo run --manifest-path agent_control/Cargo.toml --locked -- --page pilot=fixtures/layout-pilot.html --start pilot --viewport 640x360 --allow-scroll --allow-viewport
```

There is also a native [WebMCP registry](https://github.com/SpaceCorps/space-browser/blob/main/webmcp/README.md), following the ideas in the [WebMCP draft](https://webmachinelearning.github.io/webmcp/). Every tool call needs a trusted approval, and the agent cannot approve its own action. It is not a JavaScript implementation, and no live website tools run through it.

JavaScript exists only as a [separate foundation](https://github.com/SpaceCorps/space-browser/blob/main/docs/JAVASCRIPT-FOUNDATION.md) for trusted offline fixtures, and the [renderer process work](https://github.com/SpaceCorps/space-browser/blob/main/docs/RENDERER-PROCESS.md) says plainly that it is not yet a sandbox for hostile sites.

If you need an agent to drive a real, logged-in Chrome today, that is a different project: see [open-browser](https://spacecorps.tech/blog/open-browser-agentic-browser-automation-chrome-rust-cli.html).

## How do you install and verify it?

The preview needs Windows 10 version 2004 or newer, or Windows 11, on x64. There is a [signed Setup.exe](https://github.com/SpaceCorps/space-browser/releases/download/v0.1.1/space-browser-v0.1.1-windows-x64-setup.exe) and a [portable ZIP](https://github.com/SpaceCorps/space-browser/releases/download/v0.1.1/space-browser-v0.1.1-windows-x64.zip). Before running either, check that the file matches `SHA256SUMS` on the release and that Windows shows SpaceCorps Technology AB as the publisher. Do not bypass an invalid signature or a missing checksum. The [release guide](https://github.com/SpaceCorps/space-browser/blob/main/docs/RELEASING.md) explains how releases are built and signed. If you installed 0.1.0, run the new installer once, because 0.1.0 had no updater.

Linux and macOS downloads are deferred. The repository also contains an [Android preview](https://github.com/SpaceCorps/space-browser/blob/main/android/README.md), but its build produces an unsigned candidate, not an official release.

## Questions people ask

### Is Space Browser open source?

The repository is public, but the README says no licence is claimed for the project's own source code. Third-party notices are included with the built artifacts. Read that before reusing any code.

### Is it faster than Chrome?

No such claim exists. The [benchmark plan](https://github.com/SpaceCorps/space-browser/blob/main/docs/benchmarks.md) describes how browsers should be compared on the same machine. Its parser and CSS figures are engineering samples from a busy development machine and are not browser comparisons.

### Can I use it as my daily browser?

No. It cannot run website scripts, log you in or keep cookies, and it has no sandbox for untrusted sites. It is for developers who want to follow or try the engine.

## Try it

Get the code from [github.com/SpaceCorps/space-browser](https://github.com/SpaceCorps/space-browser) or the builds from the [releases page](https://github.com/SpaceCorps/space-browser/releases). For more from SpaceCorps, read about [Space3d](https://spacecorps.tech/blog/space3d-engine.html), our Rust engine, or [brainwares](https://spacecorps.tech/blog/brainwares-markdown-memory-vault-outdated-code-rust-cli.html), a memory tool for coding agents. There is also the [engine blog](https://space3d.dev/blog/) and the [game blog](https://play.spacecorps.tech/blog/).

## Read next on our other sites

-   [obop, the AI-first business platform](https://obop.dev/)
-   [obop blog](https://obop.dev/blog/)
-   [obop documentation](https://obop.dev/docs/)

## More from the blog

-   [obop: An Open-Source Business Platform in Rust](https://spacecorps.tech/blog/obop-open-source-business-platform-rust.html)
-   [obop: one business, one platform](https://spacecorps.tech/blog/obop.html)
-   [Rust dedicated game server with Space3d](https://spacecorps.tech/blog/rust-dedicated-game-server-space3d.html)
-   [Build server for coding agents: a spare PC setup](https://spacecorps.tech/blog/build-server-for-coding-agents-setup.html)

- [Osmos Simulator: a cat game built on Space3d](https://spacecorps.tech/blog/osmos-simulator-cat-game-space3d.html)
