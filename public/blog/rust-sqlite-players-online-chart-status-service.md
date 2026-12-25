---
title: "Rust and SQLite Players Online Chart Service | SpaceCorps Blog"
description: "A small Rust service and one SQLite file record players online every minute for SpaceCorps 2027. Storage tiers, the read API and how to run it."
canonical: "https://spacecorps.tech/blog/rust-sqlite-players-online-chart-status-service.html"
date: "2026-12-25"
updated: "2026-12-25"
---

# Rust and SQLite Players Online Chart Service

SpaceCorps · 25 December 2026 · Rust

![A card for spacecorps.github.io: the company website repository, with a small Rust and SQLite service that records players online over time.](https://spacecorps.tech/blog/media/2026-12-25-player-status.webp)

*A card for spacecorps.github.io: the company website repository, with a small Rust and SQLite service that records players online over time.*

A players online chart needs surprisingly little: something that asks the game how many people are connected, somewhere to keep the answers, and an API the page can read. For SpaceCorps 2027 that is one Rust service with one SQLite file in one container. It lives in the `status/` folder of the [company website repository](https://github.com/SpaceCorps/spacecorps.github.io), and its output is the [live status page](https://play.spacecorps.tech/status/).

## What does the recorder collect?

Once a minute the service reads the game's public server list, the same list the client shows before login. For every server it stores the pilots connected (menus included), the pilots flying, and whether the server is up. A server that is updating, in maintenance or down counts as down. A total row sums all servers.

Every ten minutes it also reads the number of different pilots who played on each UTC day, for the last 400 days. That is one number per day and nothing about any pilot. A day is never lowered: the database keeps the larger value. From game version 0.5.11 each server also reports a split by client, such as Steam, desktop, iOS and Android. An older server leaves it out, and the recorder writes nothing for it, because absent is not zero.

![Diagram of the data flow: the game server is read by the status service, which serves the status page through the company site](https://spacecorps.tech/blog/media/rust-sqlite-players-online-chart-status-service-2.webp)

The [status README](https://github.com/SpaceCorps/spacecorps.github.io/blob/main/status/README.md) is the source for all of this. If the main server cannot be read, a sample is still written as down with 0 online, so the history shows the gap.

## How is a year of minutes stored in SQLite?

Every sample goes into three resolutions at once, using an [upsert](https://sqlite.org/lang_upsert.html) per tier, so there is no separate roll-up job. One-minute buckets are kept for 2 days, five-minute buckets for 95 days, and hourly buckets for ever. The README puts the hourly tier at about 35,000 rows a year for four series. The database runs in [WAL mode](https://sqlite.org/wal.html).

![Diagram of three storage tiers: one-minute buckets kept 2 days, five-minute buckets kept 95 days, hourly buckets kept for ever](https://spacecorps.tech/blog/media/rust-sqlite-players-online-chart-status-service-3.webp)

Each bucket holds the sample count, the sum and the peak of players online, and how many samples were up. From those the API works out the mean, the peak and the share of time the server was up. Nothing is filled in: the first sample ever written is the true beginning, and the API reports that date as `since`.

## What does the read API return?

There are two public, read-only routes, cached for 30 seconds in memory and through [Cache-Control](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Cache-Control):

```sh
curl "https://spacecorps.tech/api/status/series?range=week"
curl "https://spacecorps.tech/api/status/daily?range=month"
```

`range` takes `day`, `week`, `month`, `quarter`, `year` or `all`. The series route chooses the finest step that keeps a series under 400 points, from one minute up to one week. A missing bucket is simply missing from the answer. Add `by=platform` to split the series by client. The daily route gives each day's pilots and a seven-day average, which is `null` for today because the day is not over, and `null` where one of the seven days is unknown.

Note one difference in meaning. `online` says how many are connected at the same time, while the daily figure says how many different people used the game.

## How do you run it yourself?

You need the [Rust toolchain](https://www.rust-lang.org/tools/install). From the `status/` folder, as the README shows:

```sh
cargo test
cargo run
docker build -t spacecorps-status . && docker run --rm -p 8090:8090 -v status-data:/data spacecorps-status
```

The tests need no network, since a local HTTP server stands in for the game; the README counts 31 of them. Settings are environment variables: `STATUS_DB` for the file, `STATUS_ADDR` for the listening address, `STATUS_SOURCE_URL` and `STATUS_DAILY_URL` for what to sample, and `STATUS_RECORD=off` to serve a database without recording. To see the chart before you have history, `cargo run --example seed_demo -- demo.db 400 60` writes synthetic samples. Keep that file apart from any real one.

The defaults point at the SpaceCorps game servers. To watch your own game you would serve the same JSON shape or change the code.

## How is it deployed?

It runs as a second [Sliplane](https://sliplane.io) service next to the website, built from `status/Dockerfile` with a [Docker volume](https://docs.docker.com/engine/storage/volumes/) at `/data`. The site's [Caddy configuration](https://github.com/SpaceCorps/spacecorps.github.io/blob/main/deploy/Caddyfile) proxies `/api/status/*` to it with a [reverse proxy](https://caddyserver.com/docs/caddyfile/directives/reverse_proxy) set by `STATUS_UPSTREAM`. Without that variable the path answers 502 and the rest of the site is unaffected.

The chart page itself is in the separate [play repository](https://github.com/SpaceCorps/play). It reads the API across origins, which [CORS](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CORS) allows here, because the game site is on GitHub Pages and cannot proxy. The volume holds the only copy of the history, so back up `status.db` with it.

The game whose servers are counted looks like this:

[SpaceCorps 2027 Trailer | Free Space MMO (Early Alpha)](https://www.youtube-nocookie.com/embed/Mbr-jYsxyNI)

*SpaceCorps 2027 Trailer, by SpaceCorps. It shows the game, not the status service.*

## Questions people ask

### Does it store anything about individual players?

No. It stores counts per server and per day. The daily figure comes from the game as one number.

### What happens if the recorder is down?

Minute samples from that time are not there. The daily counts catch up on the next read, because the game answers with 400 days at once.

### Can the whole website repository be reused?

The repository carries an [MIT licence](https://github.com/SpaceCorps/spacecorps.github.io/blob/main/LICENSE). It is the source of [spacecorps.tech](https://spacecorps.tech), so expect company content around the service.

## Try it

Open the [status page](https://play.spacecorps.tech/status/), read the [service folder](https://github.com/SpaceCorps/spacecorps.github.io/tree/main/status), or [download the game](https://play.spacecorps.tech/) and join the count. Related posts: [an introduction to SpaceCorps 2027](https://spacecorps.tech/blog/spacecorps-2027.html), [deploying with Sliplane](https://spacecorps.tech/blog/deploy-workflow-cloudflare-sliplane-spaceship.html) and [the Sliplane CLI](https://spacecorps.tech/blog/sliplane-cli-deploy-services-postgres-rust.html). More from the company: the [game blog](https://play.spacecorps.tech/blog/) and the [engine blog](https://space3d.dev/blog/).

## More from the blog

-   [Most Active GitHub Developers by Country, Without a Cap](https://spacecorps.tech/blog/most-active-github-developers-by-country-real-commits.html)
-   [rux: Rust Toolchain Manager With a Shared Build Cache](https://spacecorps.tech/blog/rux-rust-toolchain-manager-shared-build-store-cli.html)
-   [Rutsa: A Mileage Log With Trips Kept on Your Phone](https://spacecorps.tech/blog/rutsa-mileage-log-app-encrypted-trips-on-phone.html)
-   [Product Hunt CLI: Search and Scrape Launches in Rust](https://spacecorps.tech/blog/producthunt-cli-search-scrape-launches-topics-rust.html)

- [SpaceCorps 2027 Mods: Code Your Own HUD and Screens](https://spacecorps.tech/blog/spacecorps-2027-mods-hud-scripting-python-cli.html)
- [Game Promo Videos in Code: Reels, Clocks, RSS](https://spacecorps.tech/blog/game-promo-videos-reel-editor-rss-feeds.html)
