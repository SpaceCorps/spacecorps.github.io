---
title: "Web Demo Generator: Patchnote Demo Videos (Archived)"
description: "Web Demo Generator turned a patchnote or real components into a Playwright-recorded demo video, WebM or MP4. The repo is now archived; here is what it did."
canonical: "https://spacecorps.tech/blog/web-demo-generator-playwright-patchnote-demo-videos.html"
date: "2026-12-18"
updated: "2026-12-18"
---

# Web Demo Generator: Patchnote Demo Videos (Archived)

SpaceCorps · 18 December 2026 · Open source

![A card for web-demo-generator: an archived and deprecated TypeScript tool that generated animated demo videos of UI changes for patchnotes and PR reviews, recorded with Playwright](https://spacecorps.tech/blog/media/2026-12-18-web-demo-generator.webp)

*A card for web-demo-generator: an archived and deprecated TypeScript tool that generated animated demo videos of UI changes for patchnotes and PR reviews, recorded with Playwright*

Web Demo Generator was a [TypeScript](https://www.typescriptlang.org) tool for making a short demo video of a UI change, for release patchnotes, changelogs and pull request reviews. The [README](https://github.com/SpaceCorps/web-demo-generator/blob/main/README.md) says plainly at the top that the repository is deprecated, archived and kept read-only for reference. This post describes what the tool did and how, so you can learn from the design or rebuild the idea. Do not expect updates: GitHub shows the repository as archived at [SpaceCorps/web-demo-generator](https://github.com/SpaceCorps/web-demo-generator).

![The project card for web-demo-generator, generated from the repository's metadata](https://spacecorps.tech/blog/media/2026-12-18-web-demo-generator.webp)

The repository ships no screenshots or sample videos, so the other images here are diagrams drawn for this article from the README. For the recording technology underneath, this third-party video demonstrates the Playwright screencast API:

[Playwright Screencast API | Record Browser Tests with Annotations, by KidzCode AI](https://www.youtube-nocookie.com/embed/Ayq3rSg-2yA)

*Playwright Screencast API | Record Browser Tests with Annotations, by KidzCode AI. A third-party video, not part of this project.*

## What problem did it solve?

The README's premise is that showing what changed in a release usually means spinning up an environment, positioning windows and screen recording by hand, which is slow. The tool automated that. You give it a patchnote, a PR description or a feature explanation, it gets a page in front of a headless browser, scripts an interaction tour and records a video.

## How did it get a page to record?

There were two routes, shown in this diagram of the README's architecture chart:

![A diagram of the pipeline from a patchnote or template through Claude or a component harness to Playwright, WebM and MP4](https://spacecorps.tech/blog/media/web-demo-generator-playwright-patchnote-demo-videos-2.webp)

The first route used [Claude](https://docs.anthropic.com): for UI you do not have on hand, the model writes a self-contained HTML, CSS and JavaScript page that mimics the change and orchestrates the animation. That needs an `ANTHROPIC_API_KEY` in the environment. The second route rendered your real components. A Vite dev server on loopback mounted a template, a React module that renders a component with deterministic fixture data, and the recorder drove a scripted tour of it. The README stresses that this records "the real thing" rather than an imitation.

## How did I run it?

The README showed a TypeScript API and a CLI. After cloning and running `pnpm install`, the API looked like this:

```typescript
import { WebDemoGenerator } from '@spacecorps/web-demo-generator';

const generator = new WebDemoGenerator();
const result = await generator.generateDemo({
  changeDescription: "Add a new dark mode toggle switch in the top navigation bar with a smooth moon-sun transition animation",
  targetUrl: "https://example.com",
  durationSeconds: 5,
  outputPath: "./output/patchnote-demo.mp4"
});
console.log(`Demo video saved to: ${result.videoPath}`);
```

The README adds a rule worth copying in any tool: read `result.videoPath` rather than assuming the path you asked for, because without ffmpeg the recorder writes a truthfully named `.webm` instead of an `.mp4`. From the command line:

```bash
npx web-demo-generator --prompt "Add dark mode toggle to navigation bar" --format mp4
npx web-demo-generator --prompt-file ./prompts/demo.md
cat feature.md | npx web-demo-generator --format mp4
```

For Firefox or WebKit recording, the README says to run `npx playwright install firefox` or `npx playwright install webkit` first, as the [Playwright browsers guide](https://playwright.dev/docs/browsers) explains. The package name `@spacecorps/web-demo-generator` is what the README imports; this post has not checked whether it was ever published to npm, so the cloned repository is the sure route.

## What did component demos need?

`generateComponentDemo` took a template name such as `tendril/TendrilDashboardDemo`, a theme, a duration, an output path and an interaction script. The harness rendered components from `@spacecorps/components-storybook`, which the README calls private and unpublished. It was resolved from a checkout on disk through a Vite alias: the `componentsPath` option, then the `COMPONENTS_STORYBOOK_PATH` environment variable, then a sibling `../components-storybook` folder. That repository is not public, so the component route cannot be reproduced from outside the organisation. For public SpaceCorps components, see the [design system post](https://spacecorps.tech/blog/spacecorps-design-system-react-component-library.html).

Templates ship as source and are transformed by [Vite](https://vite.dev) at harness startup, so the normal TypeScript build excludes them and `npm run lint:templates` type-checks them separately.

## How did the video output work?

[Playwright](https://playwright.dev/docs/videos) records WebM with the [VP8](https://www.webmproject.org) codec only, and nothing changes that. An MP4 therefore needs a transcode with [ffmpeg](https://ffmpeg.org) to H.264.

![A table of output path, transcode setting and ffmpeg state, redrawn from the README](https://spacecorps.tech/blog/media/web-demo-generator-playwright-patchnote-demo-videos-3.webp)

The table is the README's own, redrawn. A `.webm` output needs no ffmpeg. An `.mp4` output with the default `'auto'` setting transcodes if ffmpeg is found and throws, naming the install command, if it is missing, while keeping the raw `.webm`. With `'off'` you get a `.webm` whose extension is corrected to match. With `'require'` it throws if ffmpeg is missing even for WebM. The README gives `brew install ffmpeg`, `apt install ffmpeg` and the `FFMPEG_PATH` variable. The design rule is that it never renames a WebM payload to `.mp4`, since a file that will not play in QuickTime is worse than an error.

## What was planned and never shipped?

The README's roadmap ticks off the scaffolding, the recording engine and the component harness with H.264 transcoding. Unticked items are multi-turn refinement loops, automated GIF and WebP conversion, and integration with a Tendril execution pipeline for PR demos. Since the repository is archived, treat these as unbuilt.

## Questions people ask

### Is Web Demo Generator still maintained?

No. The README opens with a deprecation notice and the repository is archived and read-only.

### What licence does it use?

The README states MIT in its badge and closing line, but GitHub shows no licence file in the repository, so check before reusing any code.

### Where can I see other SpaceCorps tooling?

For an agent-friendly command-line tool built in the same period, see the [Notify CLI post](https://spacecorps.tech/blog/notify-cli-rust-slack-webhook-gmail-desktop-alerts.html), and for a disk space tool in Rust, the [DiskLens post](https://spacecorps.tech/blog/disklens-rust-disk-usage-gauges-cli-gui.html).

## Try it

Read the [README](https://github.com/SpaceCorps/web-demo-generator/blob/main/README.md) and the [repository](https://github.com/SpaceCorps/web-demo-generator) for reference, and use Playwright and ffmpeg directly if you want the idea today. For visuals from the company, see the [Open Glass post](https://spacecorps.tech/blog/open-glass-apple-glass-ui-react-rust-webgl2.html), the [game blog](https://play.spacecorps.tech/blog/) and the [engine blog](https://space3d.dev/blog/).

## More from the blog

-   [Most Active GitHub Developers by Country, Without a Cap](https://spacecorps.tech/blog/most-active-github-developers-by-country-real-commits.html)
-   [Rutsa: A Mileage Log With Trips Kept on Your Phone](https://spacecorps.tech/blog/rutsa-mileage-log-app-encrypted-trips-on-phone.html)
-   [Gilect: React WebGL Glass UI, Mirror Pattern](https://spacecorps.tech/blog/gilect-react-webgl-glass-ui-mirror-pattern-three-fiber.html)
-   [spacemd: Molecular Dynamics in Rust, Viewed Live](https://spacecorps.tech/blog/spacemd-molecular-dynamics-rust-nanotip-molviewer.html)

- [DiskLens: Disk Usage Gauges in Rust, CLI and GUI](https://spacecorps.tech/blog/disklens-rust-disk-usage-gauges-cli-gui.html)
- [React Chart Components: SpaceCorps Design System](https://spacecorps.tech/blog/react-charts-area-bar-sankey-gauge-spacecorps-components.html)
