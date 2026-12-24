---
title: "open-glass: Apple Glass UI for the Web in React and Rust"
description: "open-glass is an MIT-licensed, pre-alpha React library for Apple-style frosted glass on the web, with a Rust and WebAssembly optical core. What works, what does not."
canonical: "https://spacecorps.tech/blog/open-glass-apple-glass-ui-react-rust-webgl2.html"
date: "2026-12-05"
updated: "2026-12-05"
---

# open-glass: Apple Glass UI for the Web in React and Rust

SpaceCorps · 5 December 2026 · Open source

![A card for open-glass: Apple-style frosted glass UI for the web, React components over a Rust and WebAssembly optical core on WebGL2, pre-alpha](https://spacecorps.tech/blog/media/2026-12-05-open-glass.webp)

*A card for open-glass: Apple-style frosted glass UI for the web, React components over a Rust and WebAssembly optical core on WebGL2, pre-alpha*

If you want Apple glass UI on the web, open-glass is an open-source attempt at it from SpaceCorps. It is a React component library that draws frosted glass panels, backed by a Rust and WebAssembly optical core that refracts the live page behind each panel on the GPU, with the browser's own `backdrop-filter` as the fallback. It is MIT licensed and pre-alpha, and this post tries to be exact about which half of that sentence is finished.

![open-glass playground: Apple glass UI on the web with a glass window floating over live DOM content and a panel of optical controls](https://spacecorps.tech/blog/media/open-glass-apple-glass-ui-react-rust-webgl2-2.webp)

The picture above is the [live open-glass playground](https://spacecorps.github.io/open-glass/), the single-page app in the repository's `apps/playground` folder.

## What is open-glass?

The [repository README](https://github.com/SpaceCorps/open-glass/blob/main/README.md) describes it as "Apple Glass UI for the web": React components that render frosted glass, plus a Rust core that does the optics. The core models glass as a slab with two surfaces, so light bends when it enters the front face and again when it leaves the back. It combines that with dual-Kawase blur, [Snell's law](https://en.wikipedia.org/wiki/Snell%27s_law) refraction, a Fresnel term ([Schlick's approximation](https://en.wikipedia.org/wiki/Schlick%27s_approximation)) and chromatic dispersion. If you have seen Apple's [Meet Liquid Glass](https://developer.apple.com/videos/play/wwdc2025/219/) session, that is the look the project is reaching for. It is an independent open-source project, not an Apple product and not affiliated with Apple.

## What works today?

The README has a "Project Status" section that it calls the source of truth, and it is blunt: pre-alpha. The working list is:

-   React components: `GlassProvider`, `GlassCanvas`, `GlassCard`, `GlassWindow`, `GlassDock`, `GlassButton` and `GlassNavbar`.
-   Five form controls: `GlassInput`, `GlassToggle`, `GlassSlider`, `GlassCheckbox` and `GlassSelect`. They wrap native elements on purpose, so keyboard and screen-reader behaviour comes from the platform.
-   A DOM capture step that serialises the page behind the glass into an SVG `foreignObject` and rasterises it to an offscreen canvas.
-   Optical physics in Rust, unit-tested under `cargo test` and compiled to WebAssembly with [wasm-pack](https://github.com/rustwasm/wasm-pack).
-   A WebGL2 renderer, written in Rust, that blurs and composites the captured backdrop behind each registered panel.
-   Automatic handover: panels use CSS `backdrop-filter` until the GPU renderer reports that it holds a real backdrop, then switch to the GPU result.

![A status board for open-glass listing what works today, what is not implemented and the roadmap, drawn from the README](https://spacecorps.tech/blog/media/open-glass-apple-glass-ui-react-rust-webgl2-3.webp)

The status board above is a diagram we drew from the README. It is not a screenshot.

## Does open-glass use WebGPU?

Not yet, and this is the point most easily misread. The project's early description mentioned WebGPU, but the README says the WebGPU backend is not implemented: `WebGpuRenderer::new` in `packages/core/src/renderer/webgpu.rs` fails at construction on purpose, so automatic backend selection falls back to WebGL2. The WGSL shaders for that backend exist and are checked by tests, but no renderer reads them. Backend negotiation therefore reports `webgl2` even on a browser that offers [WebGPU](https://developer.mozilla.org/en-US/docs/Web/API/WebGPU_API). For a short orientation on the older API the project actually uses today, this [Fireship primer on WebGL](https://www.youtube.com/watch?v=f-9LEoYYvE4) is a fair start, and Chrome's [introduction to WebGPU](https://www.youtube.com/watch?v=m6T-Mq1BPXg) explains what the planned backend would build on.

[WebGL 3D Graphics Explained in 100 Seconds, by Fireship](https://www.youtube-nocookie.com/embed/f-9LEoYYvE4)

*WebGL 3D Graphics Explained in 100 Seconds, by Fireship. A third-party video about the API open-glass renders with today.*

## How is the project organised?

The README shows a small monorepo: `packages/core` holds the Rust optical engine, the shader sources and the TypeScript facade (`createGlassEngine`, `initWasmEngine`, `calculateFresnel`); `packages/react` holds the declarative components and the context that publishes each element's position, size and corner radius as a "glass quad"; `apps/playground` exercises all of it with a control for every optical parameter. The stacking order is named once in `packages/react/src/layers.ts`: refracted content below, the glass canvas above it, and each panel's borders, text and children on top. If the wasm module fails to load, the engine facade still resolves and the components stay on the CSS fallback, logging why with an `[open-glass]` prefix.

## What are the known gaps?

The README lists them itself. The optical parameters you can edit in the playground do not affect the CSS fallback, whose blur values are fixed literals. The GPU composite is also still less chromatic than the CSS fallback; the README publishes measurements of that gap and records two approaches it tried and rejected. The roadmap, in the README's priority order, starts with moving background texture ingestion into Rust, then the WebGPU backend, then performance work including reduced-motion and reduced-transparency support.

## Questions people ask

### Is open-glass ready for production?

No. It is pre-alpha by its own status section. The component API is real and usable, and the GPU path draws refracted pixels in a browser test, but the gaps above are open.

### Can I get the glass look with CSS alone?

Partly. `backdrop-filter` gives you blur and saturation, and that is exactly what open-glass uses as its fallback; see the [MDN reference for backdrop-filter](https://developer.mozilla.org/en-US/docs/Web/CSS/backdrop-filter). What CSS cannot do is bend the image behind a panel, which is the job of the Rust refraction pass.

### What do I need to build it?

Node.js 22 or newer, pnpm 11 or newer, Rust 1.80 or newer with the `wasm32-unknown-unknown` target, wasm-pack and Vite+ (`vp`). The README gives these commands:

```bash
pnpm install
pnpm run build
pnpm run dev
```

## Try it

Open the [live playground](https://spacecorps.github.io/open-glass/), read the [README](https://github.com/SpaceCorps/open-glass/blob/main/README.md) and browse the [source on GitHub](https://github.com/SpaceCorps/open-glass). The sibling [SpaceCorps design system](https://spacecorps.tech/blog/spacecorps-design-system-react-component-library.html) covers the component library the rest of our sites share, and the [Space3d engine post](https://spacecorps.tech/blog/space3d-engine.html) covers our other Rust graphics project. For the game itself, see the [SpaceCorps 2027 blog](https://play.spacecorps.tech/blog/) and the [Space3d engine blog](https://space3d.dev/blog/).

## More from the blog

-   [Most Active GitHub Developers by Country, Without a Cap](https://spacecorps.tech/blog/most-active-github-developers-by-country-real-commits.html)
-   [Rutsa: A Mileage Log With Trips Kept on Your Phone](https://spacecorps.tech/blog/rutsa-mileage-log-app-encrypted-trips-on-phone.html)
-   [Gilect: React WebGL Glass UI, Mirror Pattern](https://spacecorps.tech/blog/gilect-react-webgl-glass-ui-mirror-pattern-three-fiber.html)
-   [Web Demo Generator: Patchnote Demo Videos (Archived)](https://spacecorps.tech/blog/web-demo-generator-playwright-patchnote-demo-videos.html)

- [AI Agent Job Search CLI: open-apply for Claude Code](https://spacecorps.tech/blog/ai-agent-job-search-cli-open-apply.html)
- [Spaceship CLI: Domains, DNS and Hosting from a Terminal](https://spacecorps.tech/blog/spaceship-cli-domains-dns-hosting-rust.html)
