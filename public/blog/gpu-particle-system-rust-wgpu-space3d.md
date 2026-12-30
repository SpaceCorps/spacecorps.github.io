---
title: "GPU particle system in Rust: Space3d and wgpu | SpaceCorps Blog"
description: "Add explosions, lasers and engine trails to a Rust game with the Space3d particle system: wgpu compute, RON effect files and a CPU fallback for WebGL2."
canonical: "https://spacecorps.tech/blog/gpu-particle-system-rust-wgpu-space3d.html"
date: "2026-12-30"
updated: "2026-12-30"
---

# GPU particle system in Rust: Space3d and wgpu

SpaceCorps · 30 December 2026 · Engine

![A card for Space3d: GPU particle effects for Rust games: built-in explosions, beams and trails, RON effect files and a CPU fallback for WebGL2.](https://spacecorps.tech/blog/media/2026-12-30-space3d-particles.webp)

*A card for Space3d: GPU particle effects for Rust games: built-in explosions, beams and trails, RON effect files and a CPU fallback for WebGL2.*

A GPU particle system in Rust has to do more than move dots. It has to emit them on time, keep them stable when the frame rate changes, and still draw something on hardware without compute shaders. [Space3d](https://github.com/SpaceCorps/Space3d), SpaceCorps' open-source game engine, ships that as the `space3d-particles` crate, built on [wgpu](https://wgpu.rs/) and licensed under [Apache 2.0](https://github.com/SpaceCorps/Space3d/blob/main/LICENSE).

## What can the particle system draw?

The [particle documentation](https://github.com/SpaceCorps/Space3d/blob/main/src/docs/graphics/particles.md) describes data-driven effects made of sprite particles, ribbons, beams and light flashes. There are 14 built-ins: `EXPLOSION`, `HIT_SPARK`, `SHIELD_RIPPLE`, `WARP_IN`, `WARP_OUT`, `ENGINE_EXHAUST`, `ENGINE_AFTERBURNER`, `LASER_TRAIL`, `LASER_BEAM`, `LASER_SHOT`, `MISSILE_TRAIL`, `DEBRIS_SPARKS`, `EMP` and `REPAIR_BEAM`. Some also bend the image behind them, such as the shockwave of an explosion.

The built-ins are sized for a top-down space battle: 40-unit ship hulls seen at about 1.4 pixels per world unit. If your camera is closer or your objects are smaller, plan to use `scale`, or write your own effects.

![A golden test image of the Space3d particle battle scene: engine glows, laser bolts, beams, missile smoke and explosions, seen from above](https://spacecorps.tech/blog/media/gpu-particle-system-rust-wgpu-space3d-2.webp)

That picture is one of the engine's own reference images, upscaled. It renders a load test with 300 ships, and it is not a screenshot of a released game.

## How do you spawn an effect?

Add the plugin, then spawn with one call. This is from the quick start:

```rust
use space3d::prelude::*;
use space3d::particles::prelude::*;

app.add_plugin(ParticlesPlugin::default());

ctx.spawn_effect(builtin::EXPLOSION, EffectSpawn::at(pos).scale(2.0));
ctx.spawn_effect(builtin::HIT_SPARK, EffectSpawn::at(hit).facing(-bolt_dir).tint(laser_color));
```

A one-shot effect spawns an entity and removes it when the last particle has died. Looping effects, like engine exhaust, sit on a `ParticleEmitter` component, and `rate_scale` works as the throttle. `follow(entity)` attaches an effect to a ship. Note the trap the docs point out: with `follow`, the position is local to the followed entity, so passing the ship's world position puts the effect at twice that position. Use `follow_world` to convert a world transform.

The `particles` feature turns it on in the facade crate, as the [example manifest](https://github.com/SpaceCorps/Space3d/blob/main/src/examples/particles/Cargo.toml) shows.

## How do you write your own effect?

An effect is data in [RON](https://github.com/ron-rs/ron), a Rust-style object notation, so you only list what differs from the defaults:

```ron
ParticleEffect(
    name: "sparks",
    duration: 0.1,
    layers: [(
        spawn: (bursts: [(count: (20, 30))]),
        shape: Sphere(radius: 2.0, inner: 1.0),
        speed: (80.0, 200.0), drag: 2.5,
        lifetime: (0.3, 0.6),
        size: 1.5,
    )],
)
```

Files ending in `.pfx.ron` load as assets and hot reload, so you can tune a spark while the game runs. An effect can hold at most 16 layers across sprites, ribbons, beams and its light flash. The layer options cover emission shape, drag, gravity, attractors, turbulence, curl noise, color curves and soft fading against scene depth. The data format lives in its own [particle data crate](https://github.com/SpaceCorps/Space3d/tree/main/src/crates/space3d-particle-data).

![A golden test image of the built-in explosion: an orange fireball with a soft halo and sparks flying outward on a dark background](https://spacecorps.tech/blog/media/gpu-particle-system-rust-wgpu-space3d-3.webp)

## What happens without compute shaders?

There are two backends. The automatic setting picks the GPU one when the device supports compute and indirect draws, and the CPU one otherwise. [WebGL2](https://developer.mozilla.org/en-US/docs/Web/API/WebGL2RenderingContext) has no compute shaders, so browsers without [WebGPU](https://www.w3.org/TR/webgpu/) run on the CPU. Both are meant to hold the same particles: the [architecture notes](https://github.com/SpaceCorps/Space3d/blob/main/src/crates/space3d-particles/ARCHITECTURE.md) describe a shared tick log, ring slots and random streams, checked by [parity tests](https://github.com/SpaceCorps/Space3d/blob/main/src/crates/space3d-particles/tests/it/parity.rs).

Budgets differ a lot. The default limit is 262,144 particles on the GPU (65,536 on Android and iOS), against 16,384 on a native CPU and 8,192 on the web. When the pool fills, low-priority effects are refused first, so engine glows give way before explosions. Quality presets and distance-based detail reduce counts on weaker hardware. Design for the small number if the web is a target.

## How fast is it, and where is it weak?

The documentation reports one machine, an Apple M4 Max on Metal. With 100,000 particles alive, one tick of simulation and compaction took 0.044 ms when nothing else ran on the GPU, and drawing 100,000 billboards took 0.38 ms. It also says that inside real frames the simulation timestamps span 0.08 to 0.09 ms, over the project's own 0.06 ms target. Treat these as the project's own measurements on fast hardware, not a promise for yours.

One cost is stated plainly. A game that moves emitters in the per-frame `Update` stage makes the CPU fill the gap between ticks on every frame. Moving gameplay into `FixedUpdate`, which runs at 60 Hz by default, avoids it. A GPU version of that step is described as planned.

For background on the compute approach, this Rust tutorial by Codynn builds a cloth simulation with wgpu compute shaders. It is a general lesson and does not use Space3d.

[Rust wgpu Tutorial: Build a GPU Cloth Simulation with Compute Shaders (Part 3), by Codynn](https://www.youtube-nocookie.com/embed/0R-nBk1PbF4)

*A wgpu compute shader tutorial from Codynn. It is not about Space3d.*

## Questions people ask

### Is the simulation deterministic?

The docs say the simulated state depends only on the ticks and seeds, so rendering every tick gives the same image as rendering once at the end. That suits screenshot tests, which fit the approach in [testing a Rust game without a GPU](https://spacecorps.tech/blog/headless-game-testing-rust-space3d.html).

### Does it need the whole engine?

The plugin is made for Space3d's app, entity system and renderer. It is not documented as a standalone particle library for other engines. Read [the engine overview](https://spacecorps.tech/blog/space3d-engine.html) first if you are new to it.

### Which release should I use?

[Space3d 0.4.0](https://github.com/SpaceCorps/Space3d/releases/tag/v0.4.0) is the latest release at the time of writing. Pin the tag, because an engine this young can change between versions.

## Try it

Clone the [repository](https://github.com/SpaceCorps/Space3d) and run the small space battle from its root:

```bash
cargo run -p particles
```

Press Space for an explosion, `E` for an EMP, `Q` to cycle quality and `D` to toggle distortion. You can also [play it in the browser](https://space3d.dev/play/particles/), read the [particle docs on space3d.dev](https://space3d.dev/docs/graphics/particles/) or follow the [Space3d blog](https://space3d.dev/blog/). The game the effects were sized for has its own news at [play.spacecorps.tech](https://play.spacecorps.tech/blog/).

## Read next on our other sites

-   [A procedural jungle shooter in Rust: the Space3d OVERGROWTH demo](https://space3d.dev/blog/procedural-jungle-shooter-rust-engine-overgrowth/)
-   [Space3d engine blog](https://space3d.dev/blog/)
-   [Space3d, the Rust game engine](https://space3d.dev/)

## More from the blog

-   [Space3d: a Rust 3D engine built for AI agents](https://spacecorps.tech/blog/space3d-engine.html)
-   [Windows 11 build machine setup with PowerShell](https://spacecorps.tech/blog/windows-11-build-machine-setup-powershell.html)
-   [Search visibility tracker: a Rust CLI for SEO checks](https://spacecorps.tech/blog/search-visibility-tracker-cli-rust-seo-audit.html)
-   [Open Runner runs your local changes on a Linux build server](https://spacecorps.tech/blog/open-runner-self-hosted-build-server.html)

- [Self-hosted PDF signing with a one-time link](https://spacecorps.tech/blog/self-hosted-pdf-signing-link-obop.html)
- [What we shipped in December 2026](https://spacecorps.tech/blog/spacecorps-monthly-december-2026.html)
