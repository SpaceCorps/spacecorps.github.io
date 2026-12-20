---
title: "SpaceCorps Design System: React Components and Storybook"
description: "The SpaceCorps design system is @spacecorps/components: React primitives, renderers, charts and widgets with a hosted Storybook. What is in it and how to use it."
canonical: "https://spacecorps.tech/blog/spacecorps-design-system-react-component-library.html"
date: "2026-12-05"
updated: "2026-12-05"
---

# SpaceCorps Design System: React Components and Storybook

SpaceCorps · 5 December 2026 · Design system

![A card for storybook, the SpaceCorps design system: a React component library with renderers and widgets, browsable in Storybook, MIT licensed](https://spacecorps.tech/blog/media/2026-12-05-storybook.webp)

*A card for storybook, the SpaceCorps design system: a React component library with renderers and widgets, browsable in Storybook, MIT licensed*

A React component library earns its keep when more than one product uses it. The SpaceCorps design system is that library: `@spacecorps/components`, with UI primitives, content renderers, diagrams, charts and product widgets, documented in a hosted Storybook and shared by our sites and tools. This post covers what is in it, how you install and use it, and how it is tested.

![The hosted SpaceCorps Storybook open on the AgentDashboard component, with the component tree on the left and the controls panel below](https://spacecorps.tech/blog/media/spacecorps-design-system-react-component-library-2.webp)

The screenshot above is the real hosted Storybook at [storybook.spacecorps.tech](https://storybook.spacecorps.tech), showing the `AgentDashboard` story.

## What is in the SpaceCorps design system?

The [repository README](https://github.com/SpaceCorps/storybook/blob/main/README.md) describes the package as a React component library, renderers, diagrams, charts and product widgets, MIT licensed, built with TypeScript, [Tailwind CSS](https://tailwindcss.com/) 4, [React](https://react.dev/) 19 and [Vite+](https://viteplus.dev/). It is published as `@spacecorps/components` and splits into subpath exports so a project imports only what it needs:

-   `@spacecorps/components`: the root entry with common components, utilities and the theme provider.
-   `@spacecorps/components/ui`: more than 38 primitives built on [Radix UI](https://www.radix-ui.com/) and [shadcn/ui](https://ui.shadcn.com/), such as Button, Input, Card and Dialog.
-   `@spacecorps/components/renderers`: Markdown, JSON, XML, HTML, code and chat renderers, plus an error boundary.
-   `@spacecorps/components/diagrams`: [Mermaid](https://mermaid.js.org/) and [Graphviz](https://graphviz.org/) renderers that load their engines lazily on first render.
-   `@spacecorps/components/workbench`: the SpaceCorps execution widgets, shell layout, diff inspection and dashboard analytics.
-   `@spacecorps/components/styles/*`: the design tokens and stylesheets.

## How do I install @spacecorps/components?

The package is on GitHub Packages, not npmjs.com, and the README says it is `restricted`, so you need access. You point the `@spacecorps` scope at the GitHub registry once per project, with a token that has the `read:packages` scope (see GitHub's [Packages documentation](https://docs.github.com/en/packages)):

```ini
@spacecorps:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=${GITHUB_TOKEN}
```

Then install it with `pnpm add @spacecorps/components`, `npm install` or `vp install`. The peer dependencies are `react` and `react-dom` 19. In your entry point you import the stylesheet, which includes the design tokens:

```css
@import "@spacecorps/components/styles/index.css";
```

Projects without Tailwind can import the precompiled `@spacecorps/components/style.css` bundle instead. The README adds that tokens must never be committed in an `.npmrc`, and that Docker builds should pass the token as a build secret.

## What does using it look like?

The README's first example wraps an app in the theme provider and renders two primitives:

```tsx
import { ThemeProvider, useTheme, Button, Card } from "@spacecorps/components";

function App() {
  return (
    <ThemeProvider defaultTheme="system" storageKey="app-theme">
      <Card>
        <Button>Hello World</Button>
      </Card>
    </ThemeProvider>
  );
}
```

The renderers take content as a prop, so `MarkdownRenderer`, `JsonRenderer`, `MermaidRenderer` and `GraphvizRenderer` can show a Markdown string, a JSON value or a diagram definition with no extra wiring. The workbench entry adds heavier building blocks: `WorkbenchShell`, `AgentViewer`, `PlanMarkdown`, `AgentDashboard`, `ContentInput` and `BadgeSelect`.

![The AgentDashboard story from the repository's visual-regression snapshots: KPI tiles, a cost chart, pull request bars and an active jobs list, drawn from sample data](https://spacecorps.tech/blog/media/spacecorps-design-system-react-component-library-3.webp)

The image is one of the repository's own visual-regression snapshots of the `AgentDashboard` story. All numbers in it are sample data from the story.

## How is the library tested?

The README describes a catalog of stories grouped as Foundation, UI Primitives, Renderers, Shell, Widgets, Inputs and Controls, and Specialized Components. Tests run against the stories with Playwright: accessibility audits through `@storybook/addon-a11y` and axe fail the run on any violation by default, an opt-out needs a written reason, and there is a keyboard sweep and visual-regression baselines. You can run the catalog yourself:

```bash
pnpm run storybook
pnpm run test-storybook:install
pnpm run test-storybook
```

The hosted catalog is a static [Storybook](https://storybook.js.org/) build served by a small nginx container on a [Sliplane](https://sliplane.io/) server; every push to `main` rebuilds it, and the image is built and smoke-tested on every pull request. A short, independent introduction to the tool itself is Fireship's video below.

[Storybook in 100 Seconds, by Fireship](https://www.youtube-nocookie.com/embed/gdlTFPebzAU)

*Storybook in 100 Seconds, by Fireship. A third-party introduction to Storybook, the tool our catalog is built with.*

## Who uses it?

The README names SpaceCorps sites as consumers and documents a consumer set-up, including stylesheet import, fonts and a note on Tauri WebView compatibility. The web panel of [open-accounting-sweden](https://spacecorps.tech/blog/open-source-bookkeeping-sweden-self-hosted-rust.html) is built on it, and the [open-glass](https://spacecorps.tech/blog/open-glass-apple-glass-ui-react-rust-webgl2.html) glass components are a separate experiment in the same spirit. The README also keeps a "Breaking changes since 0.1.2" section with what to do about each, and the repository has a [CHANGELOG.md](https://github.com/SpaceCorps/storybook/blob/main/CHANGELOG.md) and an [AGENTS.md](https://github.com/SpaceCorps/storybook/blob/main/AGENTS.md) for contributors, human or agent. The latest release at the time of writing is v0.2.3, so expect the API to keep moving.

## Questions people ask

### Is @spacecorps/components on npm?

No. It is published to GitHub Packages and marked restricted, so installing it needs a token with `read:packages` and access granted to your repository. That is a deliberate setup, not an oversight, and it means you cannot try it with a plain `npm install`.

### Can I browse the components without installing anything?

Yes. The hosted catalog at storybook.spacecorps.tech needs no login, and the README says its health check answers at `/healthz`.

### Is it only for SpaceCorps products?

The code is MIT licensed in a public repository, so you can read it and reuse it under that licence. It is built for our products first, so a stable general-purpose API is not promised.

## Try it

Open the [hosted Storybook](https://storybook.spacecorps.tech), read the [README](https://github.com/SpaceCorps/storybook/blob/main/README.md) and browse the [repository](https://github.com/SpaceCorps/storybook). The design system also powers [obop](https://spacecorps.tech/blog/obop-open-source-business-platform-rust.html), our open-source business platform. For the game and the engine, see the [SpaceCorps 2027 blog](https://play.spacecorps.tech/blog/) and the [Space3d blog](https://space3d.dev/blog/).

## More from the blog

-   [Accessible React Forms: Field, Password, Time Input](https://spacecorps.tech/blog/react-accessible-forms-field-password-time-input-spacecorps.html)
-   [React Chart Components: SpaceCorps Design System](https://spacecorps.tech/blog/react-charts-area-bar-sankey-gauge-spacecorps-components.html)
-   [Tic CLI: Swedish Company Lookup from the Terminal](https://spacecorps.tech/blog/tic-cli-swedish-company-lookup-beneficial-owners-rust-ai-agents.html)
-   [Gilect: React WebGL Glass UI, Mirror Pattern](https://spacecorps.tech/blog/gilect-react-webgl-glass-ui-mirror-pattern-three-fiber.html)

- [Spaceship CLI: Domains, DNS and Hosting from a Terminal](https://spacecorps.tech/blog/spaceship-cli-domains-dns-hosting-rust.html)
- [Cloudflare CLI: DNS, Zones and Cache Purge in Rust](https://spacecorps.tech/blog/cloudflare-cli-dns-zones-cache-purge-rust.html)
