---
title: "React Chart Components: SpaceCorps Design System"
description: "Ten React chart components in @spacecorps/components/charts: area, bar, chord, funnel, gauge, line, pie, radar, Sankey and scatter, tested as visual snapshots."
canonical: "https://spacecorps.tech/blog/react-charts-area-bar-sankey-gauge-spacecorps-components.html"
date: "2026-12-19"
updated: "2026-12-19"
---

# React Chart Components: SpaceCorps Design System

SpaceCorps · 19 December 2026 · Design system

![A card for storybook: area, bar, chord, funnel, gauge, line, pie, radar, Sankey and scatter charts as React components in @spacecorps/components, tested as visual snapshots](https://spacecorps.tech/blog/media/2026-12-19-storybook-charts.webp)

*A card for storybook: area, bar, chord, funnel, gauge, line, pie, radar, Sankey and scatter charts as React components in @spacecorps/components, tested as visual snapshots*

If you need React chart components that share one theme and one set of props, the SpaceCorps design system ships ten of them on a separate `@spacecorps/components/charts` entry: area, bar, chord, funnel, gauge, line, pie, radar, Sankey and scatter. This post covers what the chart set contains, how a chart is called, and how the repository checks every one of them with visual-regression snapshots. For the library as a whole, read our [earlier design system post](https://spacecorps.tech/blog/spacecorps-design-system-react-component-library.html).

One caveat first. The [README](https://github.com/SpaceCorps/storybook/blob/development/README.md) says very little about charts: its overview sentence names them and its build notes list a `charts` entry. Everything below that is not in the README comes from the repository's source, stories and tests, which are linked as we go.

## What chart types are in @spacecorps/components?

The [charts entry file](https://github.com/SpaceCorps/storybook/blob/development/src/charts.ts) exports `AreaChart`, `BarChart`, `ChordChart`, `FunnelChart`, `GaugeChart`, `LineChart`, `PieChart`, `RadarChart`, `SankeyChart` and `ScatterChart`, plus their prop types and helpers such as `getChartColors` and `getChartThemeColors`. Its header comment explains why they sit on their own subpath: [Apache ECharts](https://echarts.apache.org/) is around a megabyte, so importing a button must not pull a charting engine into the entry chunk. The diagram renderers follow the same rule.

The `package.json` on the default branch, `development`, maps `./charts` to `dist/charts.mjs`. That branch reports version 0.3.0 while the latest GitHub release is v0.2.3, so check that the version you install has the entry before you build on it.

## How do you draw a chart?

Charts take a `data` array of plain rows and optional config entries that name the columns. The repository's own stories are the best reference. The `Default` gauge story is two props, and the thresholds story shows the colour bands:

```tsx
import { GaugeChart } from "@spacecorps/components/charts";

<GaugeChart
  value={82}
  label="Utilisation"
  thresholds={[
    { value: 50, color: "#047857" },
    { value: 80, color: "#b45309" },
    { value: 100, color: "#b91c1c" },
  ]}
/>
```

That is the `WithThresholds` story from [GaugeChart.stories.tsx](https://github.com/SpaceCorps/storybook/blob/development/src/stories/GaugeChart.stories.tsx), with the import path of the published package. `min` and `max` default to 0 and 100 in the [component source](https://github.com/SpaceCorps/storybook/blob/development/src/components/charts/GaugeChart.tsx), and a `CustomRange` story sets them to 0 and 500 for a requests-per-second reading.

![The default SpaceCorps Sankey chart snapshot: Search and Social flow into Landing, which splits into Signup and Churn](https://spacecorps.tech/blog/media/react-charts-area-bar-sankey-gauge-spacecorps-components-2.webp)

The image is the repository's committed `charts-sankeychart--default` baseline, cropped. The node names are sample data from the story, not real traffic.

## What can each chart do?

The stories show the variations that the maintainers chose to pin down:

-   **Line and area**: default, single series with a natural curve, a legend and tooltip, a rainbow colour scheme, and stacked and smooth area variants.
-   **Bar**: default, horizontal, rounded and stacked.
-   **Pie**: default, donut, a centre total (`total: { label: "Sessions", formattedValue: "11,800" }`), and custom column names through `dataKey` and `nameKey`.
-   **Funnel**: default, ascending, custom keys and a legend.
-   **Scatter**: default, diamond symbols and a fitted trend line with `line: true, lineType: "Fitting"`.
-   **Radar, chord, Sankey, gauge**: default and rainbow or filled variants, a circular radar shape, sorted chords, and Sankey layout options `nodeAlign`, `nodeWidth` and `nodeGap`.

Every chart accepts `colorScheme`, either `"Default"` or `"Rainbow"`. The types, such as `SankeyChartProps` and `GaugeChartProps`, are in [chartTypes.ts](https://github.com/SpaceCorps/storybook/blob/development/src/components/charts/chartTypes.ts).

## How are the charts themed and sized?

Charts read their colours through the theme provider, so they follow light and dark mode with the rest of the library, and the stories wrap each chart in one. The [story harness](https://github.com/SpaceCorps/storybook/blob/development/src/stories/chart-harness.tsx) records two practical lessons. Charts default to `height="Full"` and ECharts measures its container, so a parent with automatic height renders a zero-pixel canvas; give the chart a sized box. And `PieChart` and `FunnelChart` fall back to columns named `dimension` and `measure`. Hand them differently named columns with no `pies` or `funnels` entry and every slice resolves to `undefined`, an empty canvas rather than an error, which is why a `CustomKeys` story exists.

![The default SpaceCorps gauge chart snapshot, a semicircular dial reading 68 labelled Coverage](https://spacecorps.tech/blog/media/react-charts-area-bar-sankey-gauge-spacecorps-components-3.webp)

This is another committed baseline, `charts-gaugechart--default`, cropped. The value 68 is the story's sample input.

## How are the charts tested?

Per the README's testing section, every story is screenshotted and compared with a committed PNG baseline in `.storybook/__image_snapshots__/`, named `<story-id>-<theme>-<density>.png`. A story passes when at most 1% of pixels differ. The [snapshot folder](https://github.com/SpaceCorps/storybook/tree/development/.storybook/__image_snapshots__) holds directories for all ten chart types. ECharts paints asynchronously, so chart stories wait for a `data-chart-rendered="true"` marker instead of a guessed delay.

The baselines are rendered inside the `mcr.microsoft.com/playwright:v1.63.0-noble-amd64` container on purpose, because text rasterisation differs between Windows, macOS and Linux by more than the 1% threshold. The method is described in Storybook's [visual testing docs](https://storybook.js.org/docs/writing-tests/visual-testing), and the runner is [Playwright](https://playwright.dev/). The video below is a third-party walkthrough of visual tests in Storybook.

[Storybook Test Bootcamp week 7: Visual tests](https://www.youtube-nocookie.com/embed/lYCrn4XzBxY)

*Storybook Test Bootcamp week 7: Visual tests, by Chromatic. A third-party introduction, not a SpaceCorps video.*

## Where do you see the charts running?

The hosted catalog at [storybook.spacecorps.tech](https://storybook.spacecorps.tech) lets you open the chart stories and change props with Storybook's controls, with no install. For the dashboard-style widgets that sit next to the charts, see the design system post, and for another SpaceCorps UI experiment built in React, the [open-glass post](https://spacecorps.tech/blog/open-glass-apple-glass-ui-react-rust-webgl2.html). Our business platform [obop](https://spacecorps.tech/blog/obop-open-source-business-platform-rust.html) uses the same component library.

## Questions people ask

### Do I need ECharts installed myself?

The repository's `package.json` lists `echarts` 6.1.0 and `echarts-for-react` 3.0.6 as dependencies, and the charts are built on them. Check the published package's metadata for how your install resolves them.

### Can I install it from npm?

No. The package is published to GitHub Packages and marked `restricted`, so you need a token with `read:packages` and access to the repository. The install steps are in the design system post.

### Are the charts stable?

Treat them as moving. The latest release is v0.2.3, the development branch is at 0.3.0, and the README does not document the chart props. Read the stories and `chartTypes.ts` for the current shape.

## Try it

Open the [hosted Storybook](https://storybook.spacecorps.tech), read the [repository](https://github.com/SpaceCorps/storybook) and the [README](https://github.com/SpaceCorps/storybook/blob/development/README.md), and read about [accessible forms in the same library](https://spacecorps.tech/blog/react-accessible-forms-field-password-time-input-spacecorps.html). For the game and the engine, see the [SpaceCorps 2027 blog](https://play.spacecorps.tech/blog/) and the [Space3d blog](https://space3d.dev/blog/).

## More from the blog

-   [SpaceCorps Design System: React Components and Storybook](https://spacecorps.tech/blog/spacecorps-design-system-react-component-library.html)
-   [Twitter CLI: Search and Scrape X Tweets in Rust](https://spacecorps.tech/blog/twitter-cli-search-scrape-tweets-profiles-threads-rust.html)
-   [HeyReach CLI: LinkedIn Outreach from the Terminal](https://spacecorps.tech/blog/heyreach-cli-linkedin-outreach-campaigns-leads-rust.html)
-   [Tic CLI: Swedish Company Lookup from the Terminal](https://spacecorps.tech/blog/tic-cli-swedish-company-lookup-beneficial-owners-rust-ai-agents.html)

- [Web Demo Generator: Patchnote Demo Videos (Archived)](https://spacecorps.tech/blog/web-demo-generator-playwright-patchnote-demo-videos.html)
- [Accessible React Forms: Field, Password, Time Input](https://spacecorps.tech/blog/react-accessible-forms-field-password-time-input-spacecorps.html)
