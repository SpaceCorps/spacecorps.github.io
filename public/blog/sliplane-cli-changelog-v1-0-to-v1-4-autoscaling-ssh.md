---
title: "Sliplane CLI Changelog: v1.0.0 to v1.4.0 | SpaceCorps Blog"
description: "Version-by-version Sliplane CLI changelog: 65 to 78 API operations, presets, SSH tunnels, read-only SQL, autoscaling and what each release says is unverified."
canonical: "https://spacecorps.tech/blog/sliplane-cli-changelog-v1-0-to-v1-4-autoscaling-ssh.html"
date: "2026-12-15"
updated: "2026-12-15"
---

# Sliplane CLI Changelog: v1.0.0 to v1.4.0

SpaceCorps · 15 December 2026 · Release notes

![A card for Sliplane-Cli: five releases from v1.0.0 to v1.4.0 adding presets, SSH, read-only SQL, bucket access, autoscaling and hidden Postgres secrets](https://spacecorps.tech/blog/media/2026-12-15-sliplane-cli-changelog.webp)

*A card for Sliplane-Cli: five releases from v1.0.0 to v1.4.0 adding presets, SSH, read-only SQL, bucket access, autoscaling and hidden Postgres secrets*

The Sliplane CLI changelog runs from v1.0.0 on 23 September 2026 to v1.4.0 on 27 November 2026: five releases of a Rust command-line tool for the [Sliplane](https://sliplane.io) hosting API. This post goes through them one by one, using the [release notes](https://github.com/SpaceCorps/Sliplane-Cli/releases) as the only source. If you want the overview of what the tool is, read the earlier [Sliplane CLI introduction](https://spacecorps.tech/blog/sliplane-cli-deploy-services-postgres-rust.html) first; here the question is what changed, and what the maintainers say they have not checked.

![A diagram of the five Sliplane CLI releases with their dates, API operation counts and main additions, drawn for this article](https://spacecorps.tech/blog/media/sliplane-cli-changelog-v1-0-to-v1-4-autoscaling-ssh-2.webp)

The picture is a diagram drawn for this article from the release notes. It is not a screenshot. The dates are the UTC publication dates of the releases.

## What did v1.0.0 ship?

[v1.0.0](https://github.com/SpaceCorps/Sliplane-Cli/releases/tag/v1.0.0) was the first stable release, published on 23 September 2026. Its notes list a native Rust binary, login that verifies the token against `GET /v0/me` and stores it in the OS keychain, and 65 endpoints from Sliplane's OpenAPI spec 0.5.0, covering servers, web services, managed PostgreSQL, S3 buckets, domains and access keys. For agents it offered `--json` output, error envelopes with stable exit codes and an `llms.txt` guide. The notes also describe account scoping and say secret values are preserved on partial environment updates. The "sub-3ms startup" claim is the project's own, repeated in the [README](https://github.com/SpaceCorps/Sliplane-Cli/blob/main/README.md); it was not measured for this post.

![The repository's own project card, from its docs folder, showing sliplane --help and the 1.0.0 version it was made for](https://spacecorps.tech/blog/media/sliplane-cli-changelog-v1-0-to-v1-4-autoscaling-ssh-3.webp)

This is the repository's `og-image.png`. It still shows version 1.0.0 and 65 endpoints, which is where the story below starts.

## What changed in v1.1.0 and v1.2.0?

[v1.1.0](https://github.com/SpaceCorps/Sliplane-Cli/releases/tag/v1.1.0) (25 October) moved to Sliplane API 0.10.0 and covers all 77 operations, up from 65. New commands include `ssh-keys list / create / delete`, attaching SSH keys to services, volume attach, update and detach, `postgres metrics` and `pricing`. The notes say a private key is refused, and that attaching, updating or detaching a volume redeploys the service while a detached volume keeps its data.

The fixes are the interesting part. API keys now have per-area scopes, and without `secrets:read` every environment value reads back empty. A plain variable sent back empty is overwritten, so `services update --merge-env` used to blank variables. It now refuses with `auth_required` and points to `services set-env` or a key with Secrets: Read. Separately, `--from` and `--to` on the metrics commands always failed with HTTP 400 because the default `--range 1h` was sent along; the two options now conflict.

[v1.2.0](https://github.com/SpaceCorps/Sliplane-Cli/releases/tag/v1.2.0) (29 October) is small. It adds API 0.11.0 and `rotate-deploy-hook`, which issues a new deploy hook URL and invalidates the old one immediately:

```bash
sliplane services rotate-deploy-hook --project-id <p> --service-id <s> -a <account>
```

A `403 insufficient_scope` now points to `sliplane me`. The notes list what was left out: server autoscaling could be read but not changed, and the `Sliplane-Client-IP` header was not surfaced. They also say the command was run against the live API on a throwaway service, where the new URL was returned and the old one answered 404.

## What did v1.3.0 add?

[v1.3.0](https://github.com/SpaceCorps/Sliplane-Cli/releases/tag/v1.3.0) (1 November) is the largest. It ported the useful parts of the official Sliplane CLI, and a file called [PARITY.md](https://github.com/SpaceCorps/Sliplane-Cli/blob/main/PARITY.md) records what was ported, declined and why. The notes group the additions:

-   **Install and update:** one-line installers, five platform archives, `sliplane update [--check]`, shell completion and `sliplane version`.
-   **Services:** `presets list|show|deploy`, `--wait` on deploys, `services logs --since/--follow`, `services ssh` and `services tunnel`.
-   **Names or ids:** projects, services, servers, databases and buckets can be addressed by name.
-   **Postgres:** `allowlist` commands with `--my-ip`, `restore`, and `query`, which returns rows as data and is read-only unless you pass `--write`.
-   **Buckets:** `s3 connect|ls|upload|download|rm`.
-   **Agents:** `agent init` writes a pointer to `agent-readme` into `AGENTS.md`.

It was also the first release with `checksums.txt`, which is why `sliplane update` works from there on. The installers check the SHA-256, and builds can be checked with `gh attestation verify`. A short third-party video shows the kind of container update the CLI can now script:

[How to update Docker containers on Sliplane, by Lukas](https://www.youtube-nocookie.com/embed/BZ_9NDtgUhA)

*How to update Docker containers on Sliplane, by Lukas. A third-party video, not part of this project.*

## What does v1.4.0 do about autoscaling and secrets?

[v1.4.0](https://github.com/SpaceCorps/Sliplane-Cli/releases/tag/v1.4.0) (27 November) is checked against API spec 0.13.0. It adds `servers autoscaling get|set|clear` and `postgres autoscaling get|set|clear`; until then the dashboard was the only way to change a policy. `set` changes only the rules you name, such as `--cpu-threshold` and `--cpu-minutes`, plus limits like `--max-instance-type` and `--max-disk-gb`, and keeps the rest of the policy. Limits are checked against the catalog before anything is sent, `--dry-run` prints the exact request, and `clear` prints the removed policy with an `undo` command.

The second change is a safer default. `postgres get`, `list`, `update` and the other commands that print a database now show `connection.password` and `connection.uri` as `<hidden>`. Pass `--show-secrets` to see them. That matters when output goes into a log or an AI agent's context. The notes list two known limits: `GET /postgres/{id}` does not report a compute tier, so the CLI cannot refuse a `--max-instance-type` that leaves no room to grow, and `servers create` and `postgres create` take no policy yet.

## What do the release notes say is not verified?

Each release is candid, and that is the most useful section for anyone deciding how far to trust it. v1.2.0 says the `insufficient_scope` message was tested only with mocks and unit tests. v1.3.0 has a heading, "Not verified against the live Sliplane service": it was tested against mocks and local MinIO, PostgreSQL and sshd, not a real account, so `--wait` event timing, `$SLIPLANE_DOMAIN` expansion, the allowlist client-IP header, the S3 signing region, the SSH gateway and Sliplane's Postgres hosts are open. v1.4.0 repeats that list and adds that no autoscaling write has been sent to a real account: only GETs and `--dry-run` ran against the live API. It is still open whether the API accepts those bodies, when a server's `202` means the policy is stored, and whether a policy write counts against the 10-per-hour rescale limit. Treat autoscaling writes as something to try on a throwaway project first.

## How do I update or pin a version?

The README says `sliplane update` installs the latest release after checking its checksum, `sliplane update --check` only reports, and `sliplane update --version v1.3.0` can pin a version. Releases up to 1.2.0 have no `checksums.txt`, so neither the installer nor `update` will install them. A fresh install is one line:

```sh
curl -fsSL https://github.com/SpaceCorps/Sliplane-Cli/releases/latest/download/install.sh | sh
```

The [project site](https://spacecorps.github.io/Sliplane-Cli/) has the guides, and [Sliplane's own documentation](https://docs.sliplane.io) covers the service. Another SpaceCorps Rust CLI for infrastructure is the [Cloudflare CLI](https://spacecorps.tech/blog/cloudflare-cli-dns-zones-cache-purge-rust.html), and the [deploy workflow post](https://spacecorps.tech/blog/deploy-workflow-cloudflare-sliplane-spaceship.html) shows Sliplane next to two other tools.

## Questions people ask

### How many API operations does the Sliplane CLI cover?

65 in v1.0.0, 77 in v1.1.0 and 78 in v1.2.0, according to the release notes. The README says it covers the whole Sliplane API at spec 0.13.0.

### Can the CLI change autoscaling?

Yes, since v1.4.0, for servers and managed Postgres. The notes say no write has yet been sent to a real account, only reads and dry runs.

### Why do Postgres passwords show as hidden?

Since v1.4.0 `connection.password` and `connection.uri` print as `<hidden>` unless you pass `--show-secrets`.

## Try it

Browse the [repository](https://github.com/SpaceCorps/Sliplane-Cli), read the [releases](https://github.com/SpaceCorps/Sliplane-Cli/releases) and run `sliplane agent-readme` after installing. More from SpaceCorps: the [game blog](https://play.spacecorps.tech/blog/) and the [engine blog](https://space3d.dev/blog/).

## More from the blog

-   [Tic CLI: Swedish Company Lookup from the Terminal](https://spacecorps.tech/blog/tic-cli-swedish-company-lookup-beneficial-owners-rust-ai-agents.html)
-   [Gilect: React WebGL Glass UI, Mirror Pattern](https://spacecorps.tech/blog/gilect-react-webgl-glass-ui-mirror-pattern-three-fiber.html)
-   [Accessible React Forms: Field, Password, Time Input](https://spacecorps.tech/blog/react-accessible-forms-field-password-time-input-spacecorps.html)
-   [React Chart Components: SpaceCorps Design System](https://spacecorps.tech/blog/react-charts-area-bar-sankey-gauge-spacecorps-components.html)

- [namecheap-cli: Namecheap Domains and DNS in Rust](https://spacecorps.tech/blog/namecheap-cli-domain-availability-dns-records-api-sandbox-rust.html)
- [Web Research from the Shell with exa and firecrawl](https://spacecorps.tech/blog/web-research-cli-exa-search-firecrawl-scrape-ai-agents.html)
