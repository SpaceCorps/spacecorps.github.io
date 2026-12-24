---
title: "Gilect: React WebGL Glass UI, Mirror Pattern | SpaceCorps Blog"
description: "Gilect is an archived React library for Apple-style glass with WebGL. How its Mirror Pattern, GilectRoot and GlassPane work, and what to use instead today."
canonical: "https://spacecorps.tech/blog/gilect-react-webgl-glass-ui-mirror-pattern-three-fiber.html"
date: "2026-12-20"
updated: "2026-12-20"
---

# Gilect: React WebGL Glass UI, Mirror Pattern

SpaceCorps · 20 December 2026 · Open source

![A card for gilect: Deprecated and archived: a React library for Apple-style glass effects with WebGL, using a shared canvas over normal HTML and CSS. MIT.](https://spacecorps.tech/blog/media/2026-12-20-gilect.webp)

*A card for gilect: Deprecated and archived: a React library for Apple-style glass effects with WebGL, using a shared canvas over normal HTML and CSS. MIT.*

A React glass effect with WebGL is what Gilect set out to be: a component library that gives ordinary web layouts Apple-style glass, with refraction, blur and chromatic aberration. It is also deprecated. The [README](https://github.com/SpaceCorps/gilect/blob/main/README.md) opens with a notice that the repository is archived and kept read-only for reference. This post explains what the library does and how it is meant to be used, and says plainly where that leaves you. Everything below comes from the README and the file names in the [repository](https://github.com/SpaceCorps/gilect).

## What is Gilect?

The README calls Gilect a React component library that brings high-performance, "Apple-style" glass UI effects to web applications using [WebGL](https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API). You build layouts with regular HTML and CSS, and the library supplies the shader effects. The repository is TypeScript under the [MIT licence](https://github.com/SpaceCorps/gilect/blob/main/LICENSE).

It sits on two outside projects. [Three.js](https://threejs.org) is the 3D library, and [React Three Fiber](https://r3f.docs.pmnd.rs) is its React renderer. That is why the install line lists both next to the package itself.

## How does the Mirror Pattern work?

The README names one idea: a "Mirror Pattern" that synchronises standard DOM elements with a WebGL overlay. Your content stays real HTML that can be selected, styled and read by a screen reader. A shared canvas sits over the page and draws the glass for each element, so the visual work is done by shaders rather than by CSS filters.

![Diagram of the Mirror Pattern: DOM elements on the left, a Mirror Pattern box in the middle, the shared WebGL canvas on the right](https://spacecorps.tech/blog/media/gilect-react-webgl-glass-ui-mirror-pattern-three-fiber-2.webp)

This is a diagram drawn for this post from the README's description, not a screenshot of Gilect. The README does not go into more detail on the sync, so for the mechanics you have to read the source. The repository's `src/core` folder holds [GilectRoot.tsx](https://github.com/SpaceCorps/gilect/blob/main/src/core/GilectRoot.tsx), [MirrorContext.tsx](https://github.com/SpaceCorps/gilect/blob/main/src/core/MirrorContext.tsx), [OverlayCanvas.tsx](https://github.com/SpaceCorps/gilect/blob/main/src/core/OverlayCanvas.tsx) and [useMirror.ts](https://github.com/SpaceCorps/gilect/blob/main/src/core/useMirror.ts). We have not audited that code and do not describe it here beyond its names.

## How do you install and set it up?

The README gives one install command:

```bash
npm install gilect three @react-three/fiber
```

Then you wrap the application, or only the section that uses glass, in `<GilectRoot>`. The README says this initialises the shared WebGL canvas:

```tsx
import { GilectRoot } from 'gilect';

function App() {
  return (
    <GilectRoot>
      <YourContent />
    </GilectRoot>
  );
}
```

One root means one canvas, which is the point of calling it shared. The published releases on the [releases page](https://github.com/SpaceCorps/gilect/releases) run from v0.0.2 to v0.0.11, so treat it as a 0.0.x library whatever its API looks like.

## How do you make a glass component?

Use `<GlassPane>` for a container with the glass effect. The README says you style it with standard CSS or a `className`:

```tsx
import { GlassPane } from 'gilect';

function Card() {
  return (
    <GlassPane
      className="card"
      tintColor="#000000"  // Hex color of the glass tint
      tintStrength={0.15}  // 0 to 1 (opacity of the tint)
      distortion={-0.15}   // Refraction amount (negative = convex)
    >
      <h1>Hello Glass</h1>
      <p>This content floats above a refractive glass plane.</p>
    </GlassPane>
  );
}
```

The component lives in [GlassPane.tsx](https://github.com/SpaceCorps/gilect/blob/main/src/components/GlassPane.tsx). The `src/components` folder also contains a `GlassButton.tsx`, a `FastGlassMaterial.tsx` and a `GlassPlaneWebGL.tsx`; the README documents none of them, so we do not say what they do.

## What props does GlassPane take?

The README lists three, all optional by virtue of their defaults:

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `tintColor` | string | `"#000000"` | Hex color to tint the glass. |
| `tintStrength` | number | `0.15` | Opacity of the tint layer (0.0 - 1.0). |
| `distortion` | number | `-0.15` | Refraction index/strength. |

![Diagram of the GlassPane props table: tintColor, tintStrength and distortion with their types and defaults](https://spacecorps.tech/blog/media/gilect-react-webgl-glass-ui-mirror-pattern-three-fiber-3.webp)

Again this is a diagram of the README's table, not a screenshot. A negative `distortion` reads as convex glass according to the code comment in the README's example; the README does not say what positive values do, so check the source before relying on them.

## How do you try it locally?

The README's development steps are short: clone the repository, run `npm install`, then `cd playground && npm run dev`. The playground is aliased to the local source, so changes in `src/` show up immediately. The playground code is in [playground/src/App.tsx](https://github.com/SpaceCorps/gilect/blob/main/playground/src/App.tsx), and the package metadata is in [package.json](https://github.com/SpaceCorps/gilect/blob/main/package.json). The README does not mention a hosted demo or screenshots, and we have not found any in the repository.

The video below is a third-party tutorial on building a liquid glass effect with WebGL, Three.js and React Three Fiber. It is not a SpaceCorps video and not a walkthrough of Gilect.

[Apple Liquid Glass using WebGL Threejs React Three Fiber](https://www.youtube-nocookie.com/embed/eQRLi3jI3JA)

*Apple Liquid Glass using WebGL Threejs React Three Fiber, by Anderson Mancini. A third-party tutorial, not a SpaceCorps video.*

## What should you use instead?

Gilect is archived, so new work should start elsewhere. SpaceCorps has a related project, open-glass, which takes a different route: React components over a Rust and WebAssembly optical core on WebGL2, with a CSS fallback, and a pre-alpha label. Our [open-glass post](https://spacecorps.tech/blog/open-glass-apple-glass-ui-react-rust-webgl2.html) covers it, and there is a [hosted open-glass page](https://spacecorps.github.io/open-glass/) and the [open-glass repository](https://github.com/SpaceCorps/open-glass). We make no claim about which is faster or better; neither README gives benchmarks. For the shared React components used across SpaceCorps sites, see the [design system overview](https://spacecorps.tech/blog/spacecorps-design-system-react-component-library.html) and the [accessible forms post](https://spacecorps.tech/blog/react-accessible-forms-field-password-time-input-spacecorps.html).

## Questions people ask

### Is Gilect maintained?

No. The README states the repository is deprecated, archived and no longer maintained, and kept read-only for reference. You can still read it and fork it under the MIT licence.

### Does it need Three.js and React Three Fiber?

Yes. The install command in the README installs `gilect`, `three` and `@react-three/fiber` together, and the README says the root provider initialises the shared WebGL canvas.

### Can I use normal HTML and CSS inside a glass pane?

That is the stated design: you build layouts with regular HTML and CSS, and `GlassPane` accepts standard CSS or a `className`. Its children, such as the `<h1>` and `<p>` in the README example, are ordinary elements.

## Try it

Read the [README](https://github.com/SpaceCorps/gilect/blob/main/README.md) and clone the [repository](https://github.com/SpaceCorps/gilect) if you want to study the Mirror Pattern, and look at [open-glass](https://spacecorps.tech/blog/open-glass-apple-glass-ui-react-rust-webgl2.html) if you need something maintained. For the game and the engine, see the [SpaceCorps 2027 blog](https://play.spacecorps.tech/blog/) and the [Space3d blog](https://space3d.dev/blog/).

## More from the blog

-   [Most Active GitHub Developers by Country, Without a Cap](https://spacecorps.tech/blog/most-active-github-developers-by-country-real-commits.html)
-   [Rutsa: A Mileage Log With Trips Kept on Your Phone](https://spacecorps.tech/blog/rutsa-mileage-log-app-encrypted-trips-on-phone.html)
-   [Web Demo Generator: Patchnote Demo Videos (Archived)](https://spacecorps.tech/blog/web-demo-generator-playwright-patchnote-demo-videos.html)
-   [DiskLens: Disk Usage Gauges in Rust, CLI and GUI](https://spacecorps.tech/blog/disklens-rust-disk-usage-gauges-cli-gui.html)

- [Accessible React Forms: Field, Password, Time Input](https://spacecorps.tech/blog/react-accessible-forms-field-password-time-input-spacecorps.html)
- [Tic CLI: Swedish Company Lookup from the Terminal](https://spacecorps.tech/blog/tic-cli-swedish-company-lookup-beneficial-owners-rust-ai-agents.html)
