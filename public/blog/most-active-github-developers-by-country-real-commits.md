---
title: "Most Active GitHub Developers by Country, Without a Cap"
description: "Most Active Devs ranks GitHub developers by country by real commits and features shipped. Open source in Rust, MIT, with a JSON API and rank badges."
canonical: "https://spacecorps.tech/blog/most-active-github-developers-by-country-real-commits.html"
date: "2026-12-24"
updated: "2026-12-24"
---

# Most Active GitHub Developers by Country, Without a Cap

SpaceCorps · 24 December 2026 · Open source

![A card for commit-rankings: Top GitHub developers by country, ranked by real commits and features shipped over the last year. No commit cap.](https://spacecorps.tech/blog/media/2026-12-24-mostactivedevs.webp)

*A card for commit-rankings: Top GitHub developers by country, ranked by real commits and features shipped over the last year. No commit cap.*

Most Active Devs is an open source leaderboard of the most active GitHub developers in each country and region. It ranks them by real commits and features shipped over the last year, with no commit cap. The site is [mostactivedevs.com](https://mostactivedevs.com) and the code is [SpaceCorps/commit-rankings](https://github.com/SpaceCorps/commit-rankings), written in Rust under the [MIT licence](https://github.com/SpaceCorps/commit-rankings/blob/main/LICENSE).

The project is brand new: the repository was created on 24 December 2026 and has no tagged release. Rankings are still being collected and checked, so expect gaps.

![The project's README screenshot of a ranking page for Sweden, with made-up sample developers and columns for real commits, all commits and features shipped](https://spacecorps.tech/blog/media/most-active-github-developers-by-country-real-commits-2.webp)

This screenshot comes from the [README](https://github.com/SpaceCorps/commit-rankings/blob/main/README.md). The names and numbers in it are made-up sample data.

## Why another GitHub ranking by country?

The README describes it as a Rust alternative to [committers.top](https://committers.top), with two differences. First, nobody is removed for committing a lot. committers.top leaves people above yearly limits off its main tabs, while here every developer stays and the All commits tab shows GitHub's full count. Second, automated commits do not count as real. A small language model samples each listed developer's commits and labels the ones made by scheduled jobs, bots and data dumps.

The list of places comes from committers.top as well, under its MIT licence, which is kept in [THIRD\_PARTY\_LICENSE](https://github.com/SpaceCorps/commit-rankings/blob/main/THIRD_PARTY_LICENSE). You can read the places in [locations.toml](https://github.com/SpaceCorps/commit-rankings/blob/main/src/locations/locations.toml). The README counts more than 150 countries and regions, plus a [worldwide ranking](https://mostactivedevs.com/worldwide/).

## What are real commits and features shipped?

For the 8 repositories a developer committed to most, the [judge](https://github.com/SpaceCorps/commit-rankings/tree/main/src/judge) reads up to 20 commit messages from each quarter of the year, plus up to 100 merged pull request titles. Messages that differ only in numbers are grouped. The model returns only the numbers of the items that are automated or that ship a feature, so nothing it writes reaches the site.

The arithmetic is short: real commits equal all commits times one minus the automated share, with each repository's sample weighted by the commits made there. Code written with an AI assistant counts as real. Features are feature pull requests, scaled up from the sample, plus feature commits in repositories where the developer has no pull request. The [FAQ](https://mostactivedevs.com/faq/) says fixes, refactors, docs, tests and dependency updates do not count as features.

![A diagram of five steps: collect users, sample commit messages, judge them with a small model, rank, and export static files](https://spacecorps.tech/blog/media/most-active-github-developers-by-country-real-commits-3.webp)

This is a diagram drawn for this article, not a screenshot.

Both figures are estimates, and the project says so. Commit messages are written by the person being judged, so someone can phrase automated commits to pass. Only public repositories are read.

## Who gets ranked, and why am I not listed?

GitHub cannot sort users by commits. Each location therefore takes its 1,000 most-followed users, ranks those and lists the top 256. Your profile location also has to name the country or one of its larger cities. Locations on GitHub are free text, so someone who names several places is ranked in each.

A developer marked "not checked" has not been judged yet, and all of their commits count for now. The busiest developers are judged first, and everyone is judged again about once a month. To see why your own profile shows fewer contributions than you expect, GitHub's page on [contributions on your profile](https://docs.github.com/en/account-and-profile/concepts/contributions-on-your-profile) is the place to start.

This third-party video covers that GitHub behaviour. It is not about Most Active Devs.

[Why are my contributions not showing up on my GitHub profile?, by Tech Mereja](https://www.youtube-nocookie.com/embed/uoJJ0d0gqwk)

*Why are my contributions not showing up on my GitHub profile?, by Tech Mereja. A third-party video, not about this project.*

## Is there an API or a badge?

The data is static JSON with no key needed. [/api/locations.json](https://mostactivedevs.com/api/locations.json) lists every place with its slug, and each place has a file of its own, such as [/api/worldwide.json](https://mostactivedevs.com/api/worldwide.json). There is also an [OpenAPI](https://spec.openapis.org/oas/latest.html) description at [openapi.json](https://mostactivedevs.com/openapi.json), an [llms.txt](https://mostactivedevs.com/llms.txt) file following the [llms.txt idea](https://llmstxt.org), and a Markdown version of every page.

A developer who is listed can put a rank badge in a GitHub profile README:

```markdown
[![My rank](https://mostactivedevs.com/badge/sweden/real/USERNAME.svg)](https://mostactivedevs.com/sweden/)
```

The metric in the path is `real`, `features`, `commits`, `public` or `all`, and the login is written in lowercase.

## How do I run my own copy?

You need Rust, Node 24, pnpm and a GitHub token with no scopes. Judging also needs a [LiteLLM](https://docs.litellm.ai) or other OpenAI-compatible proxy. The quick start from the README:

```sh
export GITHUB_TOKEN=...
export LITELLM_BASE_URL=... LITELLM_API_KEY=...   # optional
cargo run -- collect sweden      # collect one location
cargo run -- judge <login>       # judge one developer
cargo run -- export              # JSON and badges into ./export
cd site && pnpm install && pnpm run build         # the website, into site/dist
```

Counts come from the [GitHub GraphQL API](https://docs.github.com/en/graphql). The website is generated from the export and built with [Vite+](https://viteplus.dev). For hosting, the [Dockerfile](https://github.com/SpaceCorps/commit-rankings/blob/main/Dockerfile) packs the collector, judge, site generator and [Caddy](https://caddyserver.com) into one container. Mount a volume at `/data`, expose port 8080, use `/healthz` as the health check and run one instance.

The judge model defaults to `claude-haiku-5-5`, set by `JUDGE_MODEL`. [create-judge-key.sh](https://github.com/SpaceCorps/commit-rankings/blob/main/scripts/create-judge-key.sh) makes a budget-limited key for it. `CONSIDER` changes how many users are ranked per place, and `CONTACT` sets the email shown in the FAQ for removal and disputes.

Related SpaceCorps tools that work with GitHub or public profiles include the [GitHub issue importer](https://spacecorps.tech/blog/github-issue-importer-bulk-import-issues-yaml-json-rust-cli.html) and, for another Rust project about developer machines, [rux](https://spacecorps.tech/blog/rux-rust-toolchain-manager-shared-build-store-cli.html).

## Questions people ask

### Is it affiliated with GitHub?

No. Counts come from GitHub's public API, and the project is not affiliated with GitHub.

### Does using an AI coding agent lower my real commits?

No. Code written with an AI assistant or agent counts as real. The share that is removed is scheduled jobs, bots, data dumps, mirrored or generated content and empty streak filling.

### Can the ranking be wrong?

Yes. A model reads only a sample, and the README calls both real commits and features shipped estimates. Treat a rank as a rough view of public activity, not a measure of skill.

## Try it

Look up your country on [mostactivedevs.com](https://mostactivedevs.com), read the [FAQ](https://mostactivedevs.com/faq/) and browse the [repository](https://github.com/SpaceCorps/commit-rankings). More from SpaceCorps: the [Space3d engine](https://spacecorps.tech/blog/space3d-engine.html), the [engine blog](https://space3d.dev/blog/) and the [game blog](https://play.spacecorps.tech/blog/).

## More from the blog

-   [Rutsa: A Mileage Log With Trips Kept on Your Phone](https://spacecorps.tech/blog/rutsa-mileage-log-app-encrypted-trips-on-phone.html)
-   [Gilect: React WebGL Glass UI, Mirror Pattern](https://spacecorps.tech/blog/gilect-react-webgl-glass-ui-mirror-pattern-three-fiber.html)
-   [Web Demo Generator: Patchnote Demo Videos (Archived)](https://spacecorps.tech/blog/web-demo-generator-playwright-patchnote-demo-videos.html)
-   [DiskLens: Disk Usage Gauges in Rust, CLI and GUI](https://spacecorps.tech/blog/disklens-rust-disk-usage-gauges-cli-gui.html)

- [rux: Rust Toolchain Manager With a Shared Build Cache](https://spacecorps.tech/blog/rux-rust-toolchain-manager-shared-build-store-cli.html)
- [SpaceCorps 2027 Mods: Code Your Own HUD and Screens](https://spacecorps.tech/blog/spacecorps-2027-mods-hud-scripting-python-cli.html)
