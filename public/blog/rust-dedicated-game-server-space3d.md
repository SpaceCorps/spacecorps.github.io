---
title: "Rust dedicated game server with Space3d | SpaceCorps Blog"
description: "Run an authoritative Rust dedicated game server with Space3d: quickstart commands, player service and rooms, Docker, measured numbers and the limits of v1."
canonical: "https://spacecorps.tech/blog/rust-dedicated-game-server-space3d.html"
date: "2026-12-31"
updated: "2026-12-31"
---

# Rust dedicated game server with Space3d

SpaceCorps · 31 December 2026 · Engine

![A card for Space3d: Authoritative dedicated game servers in Rust: clients send input, rooms tick at 60 Hz, one binary runs all-in-one or split.](https://spacecorps.tech/blog/media/2026-12-31-space3d-dedicated-server.webp)

*A card for Space3d: Authoritative dedicated game servers in Rust: clients send input, rooms tick at 60 Hz, one binary runs all-in-one or split.*

A Rust dedicated game server has one main job: it owns the game state, so a modified client cannot simply announce a new position. [Space3d](https://github.com/SpaceCorps/Space3d), SpaceCorps' open-source engine, ships that as a server where native, mobile and browser clients only send input and never send state. The [server guide](https://github.com/SpaceCorps/Space3d/blob/main/src/docs/server.md) is the source for everything below, and it can be ahead of the latest tagged release.

## What runs where?

There are two roles. The player service owns accounts, sessions, player data, leaderboards, matchmaking, lobbies and checkpoints, and clients reach it over HTTPS JSON. The game server owns rooms, which are isolated simulations ticking at a fixed rate, and clients reach it over a [WebSocket](https://developer.mozilla.org/en-US/docs/Web/API/WebSockets_API). One setting, `role`, chooses `all-in-one`, `player-service` or `game-server`.

![Diagram: clients call one player service over HTTPS and play on one of several game servers over WebSocket, while each game server dials the player service](https://spacecorps.tech/blog/media/rust-dedicated-game-server-space3d-2.webp)

For a small game or development, run everything as one process on one port. To scale, run one player service and several game servers. A game server dials the player service, so it needs no inbound internal port. The reasoning behind this split is in the [design document](https://github.com/SpaceCorps/Space3d/blob/main/src/docs/design/game-server.md).

## How do you try it locally?

Clone the repository and start the [arena example](https://github.com/SpaceCorps/Space3d/tree/main/src/examples/multiplayer_arena):

```sh
cargo run -p multiplayer_arena --bin server
cargo run -p multiplayer_arena --bin client -- --ps http://127.0.0.1:7777 --name alice
cargo run -p multiplayer_arena --bin client -- --ps http://127.0.0.1:7777 --name bob
```

Run each in its own terminal and move with WASD or the arrow keys. With no arguments the server uses a development config: loopback only, dev auth on and a public signing key. Production mode refuses that key. For a smaller starting point, `space3d new party --template multiplayer` creates a client and authoritative server with JSON messages, described in the [networking guide](https://github.com/SpaceCorps/Space3d/blob/main/src/docs/networking.md).

## How does a player get into a room?

![Diagram of the join sequence: guest sign-in, quick play, an assignment with a join ticket, a Hello over WebSocket, then a Welcome with a resume token](https://spacecorps.tech/blog/media/rust-dedicated-game-server-space3d-3.webp)

The client signs in as a guest, asks for quick play and receives an assignment with a server address, room and join ticket. The ticket lasts 60 seconds, is single-use and is verified offline by the game server. If the connection drops, the client can resume the same slot within 20 seconds.

Your game and its clients share one protocol plugin that registers replicated components, inputs and the predicted simulation. Movement is predicted on the client and reconciled with server snapshots. Gabriel Gambetta's [series on client-server game architecture](https://www.gabrielgambetta.com/client-server-game-architecture.html) explains the technique in general terms. So does the talk below on Overwatch's netcode, which is not about Space3d.

[Overwatch Gameplay Architecture and Netcode, by GDC Festival of Gaming](https://www.youtube-nocookie.com/embed/W3aieHjyNvw)

*A GDC talk on netcode. General background, not about Space3d.*

## How do you deploy it?

The repository has a [Dockerfile and deployment files](https://github.com/SpaceCorps/Space3d/tree/main/src/crates/space3d-server/deploy). The image is distroless, runs as a non-root user and is about 71 MB. Build the arena server from the repository root:

```sh
docker build -f src/crates/space3d-server/deploy/Dockerfile \
  --build-arg BIN=server --build-arg CARGO_ARGS="-p multiplayer_arena --no-default-features" \
  -t multiplayer-arena-server .
```

Production mode will not start without real secrets for signing keys, and the admin port should stay private. Terminate TLS at your load balancer, since a browser on an https page needs `wss://`. Give a game server a long stop timeout so matches can drain; the default limit is 15 minutes.

Kubernetes manifests are included, using a [StatefulSet](https://kubernetes.io/docs/concepts/workloads/controllers/statefulset/) for game servers. They pass schema validation, but the guide says they have not been run on a cluster. Probes, ingress and drain behaviour there are unverified.

## What did the project measure?

In one recorded load test, a 16-core Apple M4 Max ran the server and 200 bots on loopback, spread over 10 rooms of moving cubes. Mean server tick was 0.084 ms with p99 at or under 0.5 ms and no skipped ticks, and each client received about 7.8 KB/s. These are moving cubes on one machine, not your game over the internet. The guide says to size real games by measuring them.

There is also a [lossy network test](https://github.com/SpaceCorps/Space3d/blob/main/src/crates/space3d-server/tests/it/acceptance.rs) with 100 ms round trip and 5 percent loss. The player's own predicted position matched on 94.2 percent of ticks, and every tick was exact once the server had the inputs.

## What are the limits?

Version one has a single player service instance on [SQLite in WAL mode](https://sqlite.org/wal.html). A Postgres store and a highly available matchmaker are deferred. WebSocket over TCP is the only transport, so packet loss shows as stalls; QUIC and WebTransport are deferred too. If the player service goes down, rooms keep playing and results queue on the game servers, but logins and matchmaking pause.

## Questions people ask

### Can browser players join the same server?

Yes. The same protocol serves native and browser clients, and the client crate compiles to WebAssembly. The server itself is native only.

### Can I test netcode without real players?

The arena client has a `--headless --bot` mode, and there is a load test tool. The approach builds on [headless game testing in Space3d](https://spacecorps.tech/blog/headless-game-testing-rust-space3d.html).

### Which version should I pin?

[Space3d 0.4.0](https://github.com/SpaceCorps/Space3d/releases/tag/v0.4.0) is the latest release at the time of writing. Pin a tag or commit, and check that the feature you read about is in it.

## Try it

Start with the [Space3d repository](https://github.com/SpaceCorps/Space3d) and the [server guide on space3d.dev](https://space3d.dev/docs/server/). New to the engine? Read the [engine overview](https://spacecorps.tech/blog/space3d-engine.html) or see its [GPU particle system](https://spacecorps.tech/blog/gpu-particle-system-rust-wgpu-space3d.html). Follow the [Space3d blog](https://space3d.dev/blog/) and the news for the game it was built for at [play.spacecorps.tech](https://play.spacecorps.tech/blog/).

## Read next on our other sites

-   [A procedural jungle shooter in Rust: the Space3d OVERGROWTH demo](https://space3d.dev/blog/procedural-jungle-shooter-rust-engine-overgrowth/)
-   [Space3d engine blog](https://space3d.dev/blog/)
-   [Space3d, the Rust game engine](https://space3d.dev/)

## More from the blog

-   [GPU particle system in Rust: Space3d and wgpu](https://spacecorps.tech/blog/gpu-particle-system-rust-wgpu-space3d.html)
-   [Space3d: a Rust 3D engine built for AI agents](https://spacecorps.tech/blog/space3d-engine.html)
-   [Space Browser: a web browser written in Rust](https://spacecorps.tech/blog/space-browser-rust-web-browser-developer-preview.html)
-   [What we shipped in December 2026](https://spacecorps.tech/blog/spacecorps-monthly-december-2026.html)

- [Build server for coding agents: a spare PC setup](https://spacecorps.tech/blog/build-server-for-coding-agents-setup.html)
- [Osmos Simulator: a cat game built on Space3d](https://spacecorps.tech/blog/osmos-simulator-cat-game-space3d.html)
