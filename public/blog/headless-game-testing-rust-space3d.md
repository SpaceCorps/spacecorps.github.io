---
title: "Headless game testing in Rust with Space3d | SpaceCorps Blog"
description: "Test Rust game logic with cargo test in Space3d: fixed ticks, simulated input, golden screenshots and CI, with no window and no GPU for gameplay rules."
canonical: "https://spacecorps.tech/blog/headless-game-testing-rust-space3d.html"
date: "2026-12-28"
updated: "2026-12-28"
---

# Headless game testing in Rust with Space3d

SpaceCorps · 28 December 2026 · How-to

![A card for Space3d: Test Rust game logic with cargo test: fixed ticks, simulated input and golden screenshots in the Space3d engine.](https://spacecorps.tech/blog/media/2026-12-28-space3d-headless-testing.webp)

*A card for Space3d: Test Rust game logic with cargo test: fixed ticks, simulated input and golden screenshots in the Space3d engine.*

Headless game testing means checking your game rules with no window on screen, and in Rust the natural tool for it is `cargo test`. [Space3d](https://github.com/SpaceCorps/Space3d), the open-source Rust engine from SpaceCorps, ships a test harness that steps a game one fixed tick at a time, feeds it simulated keys and touches, and compares rendered frames with saved images. This post walks through it, using the engine's own [testing guide](https://github.com/SpaceCorps/Space3d/blob/main/src/docs/testing.md).

## Why test a game without a window?

A rule such as "holding right for half a second moves the player half of one second's speed" does not need pixels. It needs a world, a system and a known number of steps. Space3d's [README](https://github.com/SpaceCorps/Space3d/blob/main/README.md) puts game logic in systems on a [hecs](https://github.com/Ralith/hecs) entity component system, with simulation in `Stage::FixedUpdate` at 60 Hz by default. The harness, `TestApp`, wraps an app so that every step is exactly one fixed tick, with no wall clock and no window.

That matters for agents as well as people. A coding agent cannot reliably judge a game by looking at a desktop window, but it can read a failing assertion. The wider engine is described in our [Space3d overview](https://spacecorps.tech/blog/space3d-engine.html).

![A golden test image from the Space3d repository: coloured cubes and spheres resting on a grey floor, enlarged from the physics falling bodies story](https://spacecorps.tech/blog/media/headless-game-testing-rust-space3d-2.webp)

The image above is one of the engine's own golden screenshots, the [falling bodies story](https://github.com/SpaceCorps/Space3d/blob/main/src/crates/space3d-stories/tests/__screenshots__/Engine/Physics/Falling_Bodies.png), enlarged.

## How do I start?

The README's quickstart needs [Rust](https://rustup.rs/) 1.98 or newer and creates a game with tests already in it:

```sh
cargo install --locked --git https://github.com/SpaceCorps/Space3d --tag v0.4.0 space3d-cli
space3d new my_game --rev v0.4.0
cd my_game
cargo test --test input
```

The quickstart pins the `v0.4.0` tag, the [latest GitHub release](https://github.com/SpaceCorps/Space3d/releases/latest) when this was written, which also has prebuilt downloads. On Linux, install the [native development libraries](https://github.com/SpaceCorps/Space3d/blob/main/src/docs/platforms.md) first. The [getting started guide](https://github.com/SpaceCorps/Space3d/blob/main/src/docs/getting-started.md) explains the generated files.

In an existing project, the guide says to enable the engine's `test` feature under `[dev-dependencies]`.

## What does a gameplay test look like?

This is the example from the README, with its comment kept:

```rust
use my_game::{GamePlugin, PLAYER_SPEED};
use space3d::prelude::*;
use space3d::test::prelude::*;

#[test]
fn move_right_for_half_a_second() {
    let mut app = TestApp::no_render();
    app.add_plugin(GamePlugin);
    app.step(); // Spawn the player.

    let player = app.find_by_name("player").unwrap();
    let start = app.translation(player);
    app.hold_key(KeyCode::ArrowRight, 30);

    let distance = app.translation(player).x - start.x;
    assert!((distance - PLAYER_SPEED * 0.5).abs() < 1e-3);
}
```

`TestApp::no_render()` runs the simulation only. `hold_key` presses the key, advances 30 ticks and releases it. The [starter game's input tests](https://github.com/SpaceCorps/Space3d/blob/main/src/crates/space3d-cli/templates/basic/tests/input.rs) go further: they check that the player cannot leave the arena, that WASD works, that a touch near the right edge moves right and that Escape quits. The tests are written with Rust's ordinary [test attribute](https://doc.rust-lang.org/book/ch11-01-writing-tests.html), so filtering and reporting work as you expect.

## Which inputs can a test simulate?

The guide lists keys, mouse clicks and drags, touch taps, swipes and pinches, and gamepad presses. Longer sequences are an `InputScript`, a list of events tied to tick numbers that can be saved as [RON](https://github.com/ron-rs/ron). You can record one from a real play session with `InputRecorderPlugin` and replay it in a test.

Because the simulation runs on fixed ticks, the same script gives the same result, and `assert_deterministic` runs two apps side by side and compares a fingerprint of the world on every tick. If you are new to testing in Rust itself, this third-party video is a general introduction. It does not cover Space3d.

[Testing in Rust, by Let's Get Rusty](https://www.youtube-nocookie.com/embed/18-7NoNPO30)

*Testing in Rust, by Let's Get Rusty. A third-party video on Rust's test tools, not about this engine.*

## How do golden screenshots work?

For looks, a test can render with `TestApp::headless(320, 240)` and call `assert_screenshot!`. The first run writes the image to `tests/__screenshots__/`, and you review and commit it. On a later mismatch the test fails and writes an actual image and a diff image beside it. `space3d test --update-snapshots` accepts an intended change.

![A golden test image from the Space3d repository: three ships casting shadows over a grey surface strewn with rocks, enlarged from the directional shadow story](https://spacecorps.tech/blog/media/headless-game-testing-rust-space3d-3.webp)

Screenshot tests need a GPU adapter and skip, rather than fail, when there is none. The second image, also a real golden from the [story tests](https://github.com/SpaceCorps/Space3d/blob/main/src/crates/space3d-stories/tests/__screenshots__/Engine/Lights/Directional_Shadow.png), shows the kind of thing a number cannot check. GPUs differ a little, so `CompareOptions` has tolerances, and per-platform images are available for backends that render visibly differently. To show a single material or scene on its own, the engine also has a [Storybook mode](https://github.com/SpaceCorps/Space3d/blob/main/src/docs/storybook.md).

## Does it work in CI?

The workflow generated by `space3d new` or `space3d ci init` runs format, lint and `cargo test` on Ubuntu with Mesa's software [Vulkan](https://www.vulkan.org/) driver, lavapipe, so screenshot tests really render there. On failure it uploads the actual and diff images. Set `SPACE3D_CI=1` and a missing golden becomes a failure instead of being written silently. `space3d test` adds an HTML report with expected, actual and diff side by side.

Performance can be asserted too: a frame time budget, a limit on draw calls and uploaded bytes, and a cap on per-frame memory allocations. Timing depends on the machine, which is why `SPACE3D_PERF_BUDGET_SCALE` exists to loosen budgets on slow ones.

## Questions people ask

### Do I need a GPU to run Space3d tests?

Not for gameplay rules. `TestApp::no_render()` runs the simulation alone. Screenshot tests need an adapter, software or hardware, and are skipped without one unless you set `SPACE3D_REQUIRE_GPU=1`.

### Are the tests deterministic?

The guide says the same input script on fixed ticks gives the same result, and offers `assert_deterministic` to check it. Rendered pixels can still differ between GPUs, so screenshot comparison uses tolerances.

### Is the engine stable enough to build on?

It is at an early version number and its repository changed its folder layout after 0.2, so pin a tag and commit your `Cargo.lock`. It is licensed under [Apache 2.0](https://www.apache.org/licenses/LICENSE-2.0).

## Try it

Create a game, run `cargo test --test input`, then change `PLAYER_SPEED` and write one rule of your own. [Run headless Rust game tests in CI](https://space3d.dev/docs/testing/) to check fixed ticks and compare golden screenshots. For the version that matches your checkout, see the [guide source](https://github.com/SpaceCorps/Space3d/blob/main/src/docs/testing.md). Browse the [repository](https://github.com/SpaceCorps/Space3d), try the [editor in your browser](https://space3d.dev/play/editor/) and follow the [Space3d blog](https://space3d.dev/blog/). The engine powers [SpaceCorps 2027](https://spacecorps.tech/blog/spacecorps-2027.html), covered on the [game blog](https://play.spacecorps.tech/blog/). Another post on [tools built for agents](https://spacecorps.tech/blog/cli-tools-for-ai-agents-exit-codes-json-errors.html) takes the same idea to the command line.

## More from the blog

-   [Build server for coding agents: a spare PC setup](https://spacecorps.tech/blog/build-server-for-coding-agents-setup.html)
-   [Self-hosted PDF signing with a one-time link](https://spacecorps.tech/blog/self-hosted-pdf-signing-link-obop.html)
-   [Windows 11 build machine setup with PowerShell](https://spacecorps.tech/blog/windows-11-build-machine-setup-powershell.html)
-   [CLI tools for AI agents: exit codes and JSON errors](https://spacecorps.tech/blog/cli-tools-for-ai-agents-exit-codes-json-errors.html)

- [Time tracking to invoice: a self-hosted CLI](https://spacecorps.tech/blog/time-tracking-to-invoice-self-hosted-cli.html)
- [How to share one build queue across Linux workers](https://spacecorps.tech/blog/open-runner-linux-worker-pool.html)
