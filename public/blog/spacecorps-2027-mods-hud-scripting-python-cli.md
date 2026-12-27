---
title: "SpaceCorps 2027 Mods: Code Your Own HUD and Screens"
description: "How to make SpaceCorps 2027 mods: JSON presets, screen layouts, a small canvas scripting language and a Python CLI to pack, check and upload them."
canonical: "https://spacecorps.tech/blog/spacecorps-2027-mods-hud-scripting-python-cli.html"
date: "2026-12-24"
updated: "2026-12-24"
---

# SpaceCorps 2027 Mods: Code Your Own HUD and Screens

SpaceCorps · 24 December 2026 · Game

![A card for play: Make HUD, screen and audio mods for SpaceCorps 2027: JSON packages, a small canvas scripting language and a Python CLI.](https://spacecorps.tech/blog/media/2026-12-24-spacecorps-mods.webp)

*A card for play: Make HUD, screen and audio mods for SpaceCorps 2027: JSON packages, a small canvas scripting language and a Python CLI.*

SpaceCorps 2027 mods let you change the flight HUD, menus and sound mix of the space MMO with a JSON file. You can draw your own controls in a small scripting language, check the package with a Python script and publish it for other pilots. This guide follows the [creator guide](https://play.spacecorps.tech/mods/create/) and the files in [SpaceCorps/play](https://github.com/SpaceCorps/play).

Some context first. The [trailer](https://play.spacecorps.tech/blog/2026-12-14-trailer/) calls the game early alpha. The game itself is developed in a private repository; the public `play` repository holds the download site, the mod pages and the tools, and it has no licence file. The game is free to [download](https://play.spacecorps.tech/), and our [earlier post about SpaceCorps 2027](https://spacecorps.tech/blog/spacecorps-2027.html) introduces it.

![A game screenshot from the mod catalogue: the Pulse mod replaces the hull and shield meters and adds a row of buttons above the ship](https://spacecorps.tech/blog/media/spacecorps-2027-mods-hud-scripting-python-cli-2.webp)

This is the Pulse mod in flight, a screenshot from the repository's [mods folder](https://github.com/SpaceCorps/play/tree/main/mods), taken on client 0.5.17.

## What can a SpaceCorps 2027 mod change?

There are three kinds of package. A JSON file uploaded as it is can carry HUD colours, a drawing program, an audio mix, screen layouts or a mix of these. It may be 8 KiB in format 1 and 64 KiB in formats 2 and 3. A ZIP up to 8 MiB holds client assets, fonts, sound packs or tools, and players download and install it by hand. An SCMod file up to 4 MiB is for developers with authorised source access.

The [mod catalogue](https://play.spacecorps.tech/mods/) includes official examples such as Ice Vector, Orbit, Pulse, Relay, Vector, Pink Kitty and Monochrome. The [0.5.20 patch notes](https://play.spacecorps.tech/patchnotes.html) gave Mods their own tab under Settings, at the station and in flight, and show mods as picture cards. Layouts apply on computers only; on a phone the two tinted themes still apply their tint.

## How do I make my first HUD?

Start from a working file. Download [ice-vector.json](https://play.spacecorps.tech/mods/ice-vector.json), open it in a text editor and replace `#78DEFF` with another colour such as `#FFCF82` inside the `Telemetry` component. Save it as `my-hud.json` in UTF-8. The smallest preset is just a format number and a HUD:

```json
{
  "format": 1,
  "hud": {
    "hull": "#80FFBB",
    "shield": "#BEAFFF",
    "accent": "#F0FF98",
    "corners": 6,
    "script": "10 5 hull 200 * 4 box.hull"
  }
}
```

Use six-digit hex colours. The package has to pass a brightness check, and corners range from 0 to 12. A format 1 file can also hold only an `audio` object with `music`, `sfx`, `ambient` and `ui`, each from 0 to 100 as a percentage of the player's own setting. A muted channel stays muted. There is a combined [example.json](https://play.spacecorps.tech/mods/example.json), and the [JSON format](https://www.json.org/json-en.html) rules apply: double quotes and no trailing commas.

## How does canvas scripting work?

Format 3 lets you draw a control from scratch. A program runs from top to bottom every frame, variables are numbers, and drawing calls include `rect`, `line`, `circle`, `ring`, `text` and `number`. Flight readings such as `hp`, `maxHp`, `shield` and `speed` are inputs, and `clicked` and `hovered` report the pointer. This gauge from the guide switches between hit points and percentage on a click:

```
state percent = 0;
let r = min(w, h) * .38;
let ratio = clamp(hp / max(1, maxHp), 0, 1);
if (clicked) { percent = 1 - percent; }
circle(w/2, h/2, r, "#091F30");
ring(w/2, h/2, r, 3, "color");
if (percent) {
  number(w/2, h/2, 20, ratio*100, "color");
} else {
  number(w/2, h/2, 20, hp, "color");
}
```

A layout file places the canvas on a screen such as `hud`, with a rectangle in logical units. [station.json](https://play.spacecorps.tech/mods/station.json) shows a format 2 layout with a menu, dashboard, hangar, inventory and HUD, and [relay.json](https://play.spacecorps.tech/mods/relay.json) is a larger coded example.

![A game screenshot of the shop page drawn by the Relay mod, a list of items with prices and Review buttons](https://spacecorps.tech/blog/media/spacecorps-2027-mods-hud-scripting-python-cli-3.webp)

This is the Relay mod's shop, another screenshot from the repository.

## What can a script not do?

Scripts cannot read files, use the network, import libraries, enter text or issue arbitrary game commands. Actions such as buying or crafting start only from a real click inside your canvas, and the game then shows its own confirmation. Sign-in, payments, consent and confirmation dialogs stay under game control. Each program is limited to 16 KiB, 32 variables, 2,048 tokens, 8,192 operations and 256 draws.

If a layout hides something you need, press Ctrl + Shift + F12 or choose Default UI. Note that Ice Vector, Solar Relay and Mint Circuit replace the flight display, including the top toolbar with Return to Base.

## How do I check and publish a mod?

The tool is [scmods.py](https://github.com/SpaceCorps/play/blob/main/mods/scmods.py). It needs [Python](https://www.python.org/downloads/) 3.9 or later and no extra packages; you can also [download it from the site](https://play.spacecorps.tech/mods/scmods.py). Save the gauge as `gauge.scui` and the layout as `layout.json`, then:

```sh
python scmods.py pack layout.json --component Gauge=gauge.scui --out my-gauge.json
python scmods.py check my-gauge.json
python scmods.py upload my-gauge.json --pilot YourPilot --name "My Gauge" --category Interface --publish
```

Packing and checking work offline. The server checks HUD instructions and image sizes at publish time. Upload asks for your password at a private terminal prompt, and the CLI keeps the session in memory only. `--publish` confirms that you may share the files: your pilot name, files, pictures and description become public. You can also upload from the browser at the [mods page](https://play.spacecorps.tech/mods/?upload=1).

To release a new version, use `update` with the listing number and the current revision. Subscribers get it on refresh. Each pilot can publish 20 mods and 20 collections and subscribe directly to 50 items.

## What happens when two mods conflict?

Mods that claim the same screen, palette, HUD or audio mix conflict automatically. The newest direct subscription wins, then collections in their saved order, and the whole losing package pauses. A format 2 package can also list other mod numbers under `incompatible`. The Subscriptions view shows which mod won.

For a look at the game these mods sit on top of, this is the official trailer:

[SpaceCorps 2027 Trailer | Free Space MMO (Early Alpha)](https://www.youtube-nocookie.com/embed/Mbr-jYsxyNI)

*SpaceCorps 2027 Trailer, by SpaceCorps. It shows the game, not the mod tools.*

## Questions people ask

### Do I need the game's source code?

No. JSON presets and screen layouts need only a text editor. Source patches in SCMod files are for developers who have authorised access.

### Can a mod buy or craft things on its own?

No. Scripts cannot purchase or craft automatically, send chat or supply server commands. A click in your canvas opens the game's own review, and the player decides. ZIPs, DLLs and Rust patches never run through the scripting system.

### Why did nothing change after I subscribed?

Check the package type and your game version. ZIP and source packages need manual installation. On a current client, refresh Mods and check which preset won a conflict.

## Try it

Read the [creator guide](https://play.spacecorps.tech/mods/create/), browse the [repository](https://github.com/SpaceCorps/play) and get the [latest release](https://github.com/SpaceCorps/play/releases/latest). The [wiki](https://play.spacecorps.tech/wiki.html) and the [how to play guide](https://play.spacecorps.tech/blog/2026-12-14-how-to-play/) explain the screens you are restyling. More from SpaceCorps: the [Space3d engine](https://spacecorps.tech/blog/space3d-engine.html), the [game blog](https://play.spacecorps.tech/blog/) and the [engine blog](https://space3d.dev/blog/).

## Read next on our other sites

-   [SpaceCorps 2027: free space MMO](https://play.spacecorps.tech/)
-   [SpaceCorps 2027 game blog](https://play.spacecorps.tech/blog/)

## More from the blog

-   [On-Device NPC Dialogue with Apple Foundation Models](https://spacecorps.tech/blog/on-device-npc-dialogue-apple-foundation-models-swift.html)
-   [Swindle: A Mac Trading Game with On-Device AI Vendors](https://spacecorps.tech/blog/swindle-on-device-ai-trading-game-mac.html)
-   [SpaceCorps 2027 is out: a free space MMO built on our own engine](https://spacecorps.tech/blog/spacecorps-2027.html)
-   [In-game news from a GitHub folder: SpaceCorps 2027](https://spacecorps.tech/blog/in-game-news-from-a-github-folder-game-announcements.html)

- [Most Active GitHub Developers by Country, Without a Cap](https://spacecorps.tech/blog/most-active-github-developers-by-country-real-commits.html)
- [Rust and SQLite Players Online Chart Service](https://spacecorps.tech/blog/rust-sqlite-players-online-chart-status-service.html)
