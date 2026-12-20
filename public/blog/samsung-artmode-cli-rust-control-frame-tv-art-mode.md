---
title: "Samsung Art Mode CLI: Control The Frame TV in Rust"
description: "A native Rust CLI for Samsung The Frame Art Mode: pair over your local network, upload photos, set mattes and brightness, and run a shuffled slideshow."
canonical: "https://spacecorps.tech/blog/samsung-artmode-cli-rust-control-frame-tv-art-mode.html"
date: "2026-12-17"
updated: "2026-12-17"
---

# Samsung Art Mode CLI: Control The Frame TV in Rust

SpaceCorps · 17 December 2026 · CLI

![A card for Samsung-Artmode-Cli: a Rust command line that pairs with a Samsung The Frame TV, uploads art, sets mattes and brightness and runs a slideshow, v1.0.0, MIT](https://spacecorps.tech/blog/media/2026-12-17-samsung-artmode-cli.webp)

*A card for Samsung-Artmode-Cli: a Rust command line that pairs with a Samsung The Frame TV, uploads art, sets mattes and brightness and runs a slideshow, v1.0.0, MIT*

The Samsung Art Mode CLI controls the Art Mode of a Samsung The Frame TV from a terminal: pairing, uploading photos, choosing mattes, setting brightness and running a shuffled slideshow. It is a native Rust binary named `samsung-artmode`, and according to its [README](https://github.com/SpaceCorps/Samsung-Artmode-Cli/blob/main/README.md) it talks to the TV directly over your local network with no cloud service in between. The first stable release is [v1.0.0](https://github.com/SpaceCorps/Samsung-Artmode-Cli/releases/tag/v1.0.0), the code is at [SpaceCorps/Samsung-Artmode-Cli](https://github.com/SpaceCorps/Samsung-Artmode-Cli), and the licence is MIT.

![The project card for the Samsung Art Mode CLI, taken from the repository's docs folder](https://spacecorps.tech/blog/media/samsung-artmode-cli-rust-control-frame-tv-art-mode-2.webp)

The picture is the `og-image.png` from the repository's `docs` folder, the card of the [project site](https://spacecorps.github.io/Samsung-Artmode-Cli/). If you would rather see the on-screen route first, this third-party video shows how to add your own photos to Art Mode on [The Frame](https://www.samsung.com/us/tvs/the-frame/) with the TV's own menus:

[SAMSUNG The Frame: How to Add Your Own Photos to Art Mode, by HardReset.Info](https://www.youtube-nocookie.com/embed/A9ebBkX-9TE)

*SAMSUNG The Frame: How to Add Your Own Photos to Art Mode, by HardReset.Info. A third-party video, not part of this project.*

## What can the Samsung Art Mode CLI do?

The README lists the full Art Mode surface it covers: pairing, status, listing artwork, showing the current artwork, selecting, uploading images, deleting, favourites, brightness, mattes and slideshow automation. Each of those is a subcommand. `samsung-artmode status` reports whether Art Mode is on or off, `list` shows artwork by category (`MY-C0002` is your photos, `MY-C0004` favourites, `MY-C0008` the store), and `current` returns metadata for what is on screen now. The [project site](https://spacecorps.github.io/Samsung-Artmode-Cli/index.md) states the idea in one line: control artwork, upload images, adjust brightness, change frame mattes and automate slideshows over your local network. The README does not name specific TV models beyond The Frame, so check your own set before relying on it.

## How do I install it?

With a Rust toolchain, the README gives one command:

```bash
cargo install --git https://github.com/SpaceCorps/Samsung-Artmode-Cli --locked
```

The [releases page](https://github.com/SpaceCorps/Samsung-Artmode-Cli/releases/latest) also has standalone archives for v1.0.0: macOS on Apple Silicon and Intel, Linux on x86\_64 and ARM64 (static musl builds) and Windows x64. The README says the binary has no runtime dependencies and cold-starts in roughly 1 to 3 ms. That is the project's own figure; this post did not measure it.

## How do I pair with my TV?

Turn the TV on and put it on the same network as your computer, then run:

```bash
samsung-artmode pair --name living-room
samsung-artmode pair 192.168.1.100 --name living-room
```

The first form finds the TV with SSDP discovery, the second targets an IP address. The [authentication guide](https://spacecorps.github.io/Samsung-Artmode-Cli/auth.md) describes what happens: the client first connects to a plain WebSocket on port 8001, the TV shows an on-screen prompt, and when you press **Allow** it issues a token. Later Art Mode commands use a TLS WebSocket on port 8002 with that token. The token is stored in the macOS Keychain, the Linux Secret Service or Windows DPAPI, and device details such as host, model and MAC go to `~/.config/samsung-artmode-cli/config.yaml` with `0600` permissions. Verify it any time with `samsung-artmode accounts test living-room`.

![A diagram of how a samsung-artmode command reaches the TV: pair, token, control and upload, drawn for this article](https://spacecorps.tech/blog/media/samsung-artmode-cli-rust-control-frame-tv-art-mode-3.webp)

This is a diagram of the authentication guide, not a screenshot. The four steps are the ones the docs describe.

## How do I upload a photo and change the matte?

Uploads accept JPEG or PNG and travel over a binary TCP socket. The README's quickstart does the upload, the matte and the display in one line:

```bash
samsung-artmode upload family-photo.jpg --matte flexible_polar --select -a living-room
samsung-artmode matte set SAM-F0206 shadowbox_black -a living-room
samsung-artmode brightness set 7 -a living-room
```

`--select` shows the picture straight away. `matte list` prints the available frame matte styles, `matte set <id> <matte_id>` applies one to an existing image, and `brightness` takes a value from 0 to 10. `delete <id>` removes an image and `favorite <id>` adds it to Favorites, with `--remove` to undo. Per the [pricing page](https://spacecorps.github.io/Samsung-Artmode-Cli/pricing.md), showing your own photos does not need a Samsung Art Store subscription.

## How do I run a slideshow?

```bash
samsung-artmode slideshow --interval 30 --shuffle -a living-room
samsung-artmode slideshow --off -a living-room
```

The first command starts a 30-minute shuffled rotation of your personal photos, and the second turns it off. Because it is a plain command, it fits a cron job, a [launchd](https://www.launchd.info/) agent or any home-automation script that can run a shell command.

## Can it manage more than one TV?

Yes. Every command that talks to a TV takes `--account <name>` (short `-a`) or `--host <ip>`. `accounts list`, `accounts add <name> --host <ip>`, `accounts test` and `accounts remove <name> [--yes]` manage the saved TVs, and removing one also purges its token from the keystore. The README presents this explicit scoping as protection against changing the wrong room by accident. For scripts, `SAMSUNG_TV_HOST` and `SAMSUNG_TV_TOKEN` work as environment fallbacks, according to the auth guide.

## How does it work with AI agents?

The tool is built to be driven by an agent as well as a person. `samsung-artmode agent-readme --json` prints an operating manual, and `--json` is available for output. Errors use stable exit codes: 0 ok, 1 error, 2 network (TV unreachable), 3 `auth_required` (run `pair`), 4 `not_found`, 5 `rate_limited`, 6 `invalid_input` such as brightness above 10, and 7 `no_account`. The same agent conventions appear in the [Gmail CLI](https://spacecorps.tech/blog/gmail-cli-rust-search-drafts-ai-agents.html), the [Storage CLI](https://spacecorps.tech/blog/storage-cli-azure-blob-sas-link-share-folder-rust.html) and the [Namecheap CLI](https://spacecorps.tech/blog/namecheap-cli-domain-availability-dns-records-api-sandbox-rust.html), so a tool-using agent can learn one and drive the rest. The site also publishes [llms.txt](https://spacecorps.github.io/Samsung-Artmode-Cli/llms.txt) and a [full agent manual](https://spacecorps.github.io/Samsung-Artmode-Cli/llms-full.txt).

## Questions people ask

### Does it need a Samsung account or the cloud?

No. The README says it communicates over local WebSocket (ports 8001 and 8002) and TCP sockets with no third-party cloud dependence.

### Where did it come from?

The prototype was the .NET tool [SamsungArtMode.Console](https://github.com/nielsbosma/SamsungArtMode.Console) by Niels Bosma. SpaceCorps ported it to Rust (Edition 2024).

### Does it cost anything?

No. It is MIT-licensed and the pricing page says it is free. Your TV and network are your own.

## Try it

Install with `cargo install`, run `samsung-artmode pair --name living-room`, and press Allow on the TV. Start from the [repository](https://github.com/SpaceCorps/Samsung-Artmode-Cli) and the [docs index](https://github.com/SpaceCorps/Samsung-Artmode-Cli/blob/main/docs/index.md). More from SpaceCorps: the [game blog](https://play.spacecorps.tech/blog/) and the [engine blog](https://space3d.dev/blog/).

## More from the blog

-   [Tic CLI: Swedish Company Lookup from the Terminal](https://spacecorps.tech/blog/tic-cli-swedish-company-lookup-beneficial-owners-rust-ai-agents.html)
-   [Youtube CLI: Search and Scrape YouTube in Rust](https://spacecorps.tech/blog/youtube-cli-search-scrape-youtube-subtitles-rust.html)
-   [Storage CLI: Share a Folder as an Azure SAS Link](https://spacecorps.tech/blog/storage-cli-azure-blob-sas-link-share-folder-rust.html)
-   [namecheap-cli: Namecheap Domains and DNS in Rust](https://spacecorps.tech/blog/namecheap-cli-domain-availability-dns-records-api-sandbox-rust.html)

- [Notify CLI: Slack, Gmail and Desktop Alerts in Rust](https://spacecorps.tech/blog/notify-cli-rust-slack-webhook-gmail-desktop-alerts.html)
- [DiskLens: Disk Usage Gauges in Rust, CLI and GUI](https://spacecorps.tech/blog/disklens-rust-disk-usage-gauges-cli-gui.html)
