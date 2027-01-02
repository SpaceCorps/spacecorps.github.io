---
title: "Open Runner runs your local changes on a Linux build server"
description: "Run uncommitted changes on your own Linux server with the Open Runner CLI. Send a folder over SSH, run a Docker job and bring the result back."
canonical: "https://spacecorps.tech/blog/open-runner-self-hosted-build-server.html"
date: "2026-12-29"
updated: "2027-01-02"
---

# Open Runner runs your local changes on a Linux build server

SpaceCorps · 29 December 2026 · Developer tools

![Open Runner shows how much disk each repository uses and how much of that space belongs to its build caches.](https://spacecorps.tech/blog/media/open-runner-dashboard.png)

*Open Runner shows how much disk each repository uses and how much of that space belongs to its build caches.*

You change a parser and add a test fixture. The fixture is still untracked. You want to try both on Linux before you decide whether the fix is worth a commit.

That is the point at which we use [Open Runner](https://github.com/SpaceCorps/open-runner). It sends the working directory to a machine we control, runs a command in Docker and streams the log back to our terminal. The test sees the new fixture as long as Git does not ignore it. The shell gets the command’s exit code.

## Try a round trip with one file

Start with a dedicated Linux machine that has Docker and an SSH server. Verify its host key and check that your SSH account can run Docker. On your computer, [download Open Runner v0.3.0](https://github.com/SpaceCorps/open-runner/releases/tag/v0.3.0) for Windows x64, macOS Apple silicon or Linux x64/Arm64 and compare the file with the release [SHA-256 checksums](https://github.com/SpaceCorps/open-runner/releases/download/v0.3.0/SHA256SUMS). Follow the [client setup guide](https://github.com/SpaceCorps/open-runner#setting-up). Only the client needs Open Runner.

Here is a small example for a shell on Linux or macOS. Substitute your SSH destination for `builder@box`.

```sh
export OPEN_RUNNER_HOST=builder@box
open-runner check
mkdir runner-demo
cd runner-demo
printf 'pear\napple\n' > fruit.txt
open-runner run --cpu 1 --mem 256M --out sorted.txt -- 'sort fruit.txt > sorted.txt'
cat open-runner-out/*/sorted.txt
```

You should see `apple` followed by `pear`. The quotes matter. They send the redirection to the container’s shell so the worker writes the file. The `--out` flag brings that file back under a directory named for the job.

## What changes for a real project?

In a Rust workspace, set the image and the limits in a file called `open-runner.toml` at the root.

```toml
image = "rust:1"
cpu = 2
mem = "4G"
timeout = "30m"
cache = ["target", "/usr/local/cargo/registry"]
```

Now run `open-runner run -- cargo test --workspace`. The worker can reuse dependencies and build output between runs. Pin the toolchain image to the version your project needs. If you need a binary from the cache, ask for that path with `--out` when you start the job.

For longer runs, add `--detach` before the double dash. Keep the job ID and use `open-runner logs -f <id>` to follow it later. Closing a terminal leaves the job running. Use `open-runner cancel <id>` to stop it.

## Where the files go

A folder upload includes tracked files and new files outside the ignore rules. Check both before sending a project. A tracked secret still travels with the job. For a test against a particular commit, register a repository on the server and use `--repo` and `--ref` instead.

We use dedicated machines for trusted work. Docker access gives the SSH account control over the host. Anyone who can sign in to the dashboard can submit commands, so keep it on a private connection. Run unreviewed contributions on isolated CI infrastructure.

Open Runner is [MIT-licensed on GitHub](https://github.com/SpaceCorps/open-runner). If two projects are competing for the same machine, see [how to share a queue across Linux workers](https://spacecorps.tech/blog/open-runner-linux-worker-pool.html).

## More from the blog

-   [Space Browser: a web browser written in Rust](https://spacecorps.tech/blog/space-browser-rust-web-browser-developer-preview.html)
-   [Osmos Simulator: a cat game built on Space3d](https://spacecorps.tech/blog/osmos-simulator-cat-game-space3d.html)
-   [Rust dedicated game server with Space3d](https://spacecorps.tech/blog/rust-dedicated-game-server-space3d.html)
-   [Build server for coding agents: a spare PC setup](https://spacecorps.tech/blog/build-server-for-coding-agents-setup.html)

- [How to share one build queue across Linux workers](https://spacecorps.tech/blog/open-runner-linux-worker-pool.html)
- [Search visibility tracker: a Rust CLI for SEO checks](https://spacecorps.tech/blog/search-visibility-tracker-cli-rust-seo-audit.html)
