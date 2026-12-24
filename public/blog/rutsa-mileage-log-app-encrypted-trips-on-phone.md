---
title: "Rutsa: A Mileage Log With Trips Kept on Your Phone"
description: "Rutsa is a prototype mileage log for Android and iOS that keeps trips encrypted on the phone. What works, what leaves the device and what is planned."
canonical: "https://spacecorps.tech/blog/rutsa-mileage-log-app-encrypted-trips-on-phone.html"
date: "2026-12-23"
updated: "2026-12-23"
---

# Rutsa: A Mileage Log With Trips Kept on Your Phone

SpaceCorps · 23 December 2026 · Open source

![A card for rutsa: A mileage log that runs on the phone alone, with trips kept encrypted. Android and iOS code, a prototype run on the Android emulator.](https://spacecorps.tech/blog/media/2026-12-23-rutsa.webp)

*A card for rutsa: A mileage log that runs on the phone alone, with trips kept encrypted. Android and iOS code, a prototype run on the Android emulator.*

Rutsa is a mileage log that runs on the phone alone. You start, pause and stop a trip by hand, or add one afterwards, and the trips are kept encrypted on the phone with no account and no server. It is a prototype written in [React Native](https://reactnative.dev) on [Expo](https://docs.expo.dev) SDK 58, published at [SpaceCorps/rutsa](https://github.com/SpaceCorps/rutsa) under [Apache-2.0](https://github.com/SpaceCorps/rutsa/blob/main/LICENSE).

Read the status first. According to the [README](https://github.com/SpaceCorps/rutsa/blob/main/README.md), the app has been built and run on the Android emulator. It has not yet run in the iOS Simulator or on a real phone, it is not signed for a store, and it is in English only. There is nothing to download from an app store.

## What can the mileage log do today?

Phase 1 is manual recording. One round button starts, pauses, resumes and stops a trip, and Restart begins the open trip again from now. While a trip records, the app shows its time without pauses and its kilometres so far. A trip can also be added by hand, with its route marked on a map so the length of the line becomes its kilometres.

The first parts of phase 2 are built too. The [product spec](https://github.com/SpaceCorps/rutsa/blob/main/docs/spec.md), section 15.4, describes:

-   a map as the home screen, and the route of each recorded trip on its screen
-   saved places such as Home or Office, used to fill From and To when a trip stops near them
-   a search for places and addresses
-   a PDF of one trip, made on the phone and sent through the system share sheet

The spec marks itself as proposed, so treat the design choices in it as open to change.

## What leaves the phone?

Trips, positions and saved places are not sent. A map still needs the network, and the app says so on its first start, before the map loads anything.

![A diagram of the data kept on the phone and the two outside services that receive map and search requests](https://spacecorps.tech/blog/media/rutsa-mileage-log-app-encrypted-trips-on-phone-2.webp)

This is a diagram drawn for this article, not a screenshot.

Map tiles come from [OpenFreeMap](https://openfreemap.org), built on [OpenStreetMap](https://www.openstreetmap.org) data. Its server sees the phone's IP address and the areas shown. While the map follows a recording or shows a route, those areas lie along the trip, so the tile server can tell roughly where it went. Shown tiles are also cached in the app's folder, unencrypted.

Search goes to [Photon](https://github.com/komoot/photon), the geocoder run by komoot. It receives what you type, the middle of the map rounded to about 1 km and the language. A pin you drop sends its point to look up an address. A PDF of a trip leaves the phone only if you choose to share it, and it is not encrypted.

The map is drawn with [MapLibre](https://maplibre.org).

## How is the data protected?

The database is SQLite with [SQLCipher](https://www.zetetic.net/sqlcipher/). The key is 32 random bytes made at first start and kept in the Android Keystore or the iOS Keychain, never next to the file. Android's backup of the app is turned off.

There are trade-offs. On iOS the key may move with the database into an encrypted iPhone backup or to a new iPhone, because the phone holds the only copy of your trips. On Android the key never leaves the phone, so a new Android phone starts with no trips until an export is built.

Location is read while a trip records, through `expo-location`, and the map also shows where you are while it is on screen. On Android a notification says that a trip is recording. On iOS the app asks only for "While Using".

A third-party tutorial on the same Expo building blocks, background location and task manager, is below. It is not about Rutsa's code.

[Background Location Tracking in React Native with Expo, by Coding 4 Dev](https://www.youtube-nocookie.com/embed/LLggE7Fegdg)

*Background Location Tracking in React Native with Expo, by Coding 4 Dev. A third-party video, not about this app.*

## Where does it fit with obop?

Rutsa began as an app inside [obop](https://github.com/SpaceCorps/obop), the open-source business system, and still uses two of its packages unchanged: `@obop/trip-core` for the distance rules and `@obop/ui-native` for the theme and components. The [obop post](https://spacecorps.tech/blog/obop-open-source-business-platform-rust.html) covers the wider project.

The spec describes two shapes. The local app is the one in this repository. A version for companies would be the obop phone app with a `mileage` module, where business trips go to the company's own instance for approval and payment. The backend for that module is built in obop, while the spec marks the product shape as proposed.

![A diagram of Rutsa's phases, showing what is built, built in part and planned](https://spacecorps.tech/blog/media/rutsa-mileage-log-app-encrypted-trips-on-phone-3.webp)

This diagram summarises the spec. It is not a screenshot.

Planned and not built in the local app: sorting trips into business and private, reports for a month or year, a Swedish logbook export, rates and expense claims, and recording that starts and stops by itself. If you need a körjournal that [Skatteverket](https://skatteverket.se) will accept today, do not rely on this prototype.

## How do I run it?

You need Node, [Vite+](https://viteplus.dev) (`vp`) and pnpm 12.6.0, plus the Android SDK with an emulator, or Xcode on a Mac.

```sh
vp install            # the dependencies (pnpm)
vp check              # format, lint and type-check
vp test               # the unit tests
```

On an Android emulator named `rutsa`:

```sh
vp run android:prebuild     # generates android/ (never checked in)
vp run emulator:ship        # check, test, build the release APK, install and open it
```

On a Mac, the README gives `vp run ios:prebuild && vp run ios:pods && vp run ios:build:simulator`, with the caveat above that the iOS build has not been run. The [CI workflow](https://github.com/SpaceCorps/rutsa/blob/main/.github/workflows/ci.yml) is in the repository if you want to see what is checked.

## Questions people ask

### Does Rutsa start recording automatically?

No. You press Start and Stop, or add the trip afterwards. Automatic detection from motion and Bluetooth is a later, proposed phase.

### Can my employer see my trips?

Not through the local app: it has no sign-in and no server code. You decide whether to share a PDF. The company version with obop is a separate, proposed product.

### Can I use it for tax reporting?

Not yet. It records distance and can make a PDF of one trip, but the Swedish logbook export is planned. The spec also says nothing in it is legal or tax advice.

## Try it

Read the [repository](https://github.com/SpaceCorps/rutsa) and [the spec](https://github.com/SpaceCorps/rutsa/blob/main/docs/spec.md), and run it on an emulator. Related posts: [self-hosted bookkeeping for Sweden](https://spacecorps.tech/blog/open-source-bookkeeping-sweden-self-hosted-rust.html) and [on-device AI with Apple Foundation Models](https://spacecorps.tech/blog/oam-tool-calling-apple-foundation-models-swift-cli-server.html), which the spec names as an optional later way to handle unclear trips. More from SpaceCorps: the [engine blog](https://space3d.dev/blog/) and the [game blog](https://play.spacecorps.tech/blog/).

## More from the blog

-   [Most Active GitHub Developers by Country, Without a Cap](https://spacecorps.tech/blog/most-active-github-developers-by-country-real-commits.html)
-   [Gilect: React WebGL Glass UI, Mirror Pattern](https://spacecorps.tech/blog/gilect-react-webgl-glass-ui-mirror-pattern-three-fiber.html)
-   [Web Demo Generator: Patchnote Demo Videos (Archived)](https://spacecorps.tech/blog/web-demo-generator-playwright-patchnote-demo-videos.html)
-   [DiskLens: Disk Usage Gauges in Rust, CLI and GUI](https://spacecorps.tech/blog/disklens-rust-disk-usage-gauges-cli-gui.html)

- [Product Hunt CLI: Search and Scrape Launches in Rust](https://spacecorps.tech/blog/producthunt-cli-search-scrape-launches-topics-rust.html)
- [rux: Rust Toolchain Manager With a Shared Build Cache](https://spacecorps.tech/blog/rux-rust-toolchain-manager-shared-build-store-cli.html)
