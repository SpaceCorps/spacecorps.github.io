---
title: "Deploy from the Terminal: Spaceship, Cloudflare, Sliplane"
description: "Ship a service from the terminal: register a domain with the Spaceship CLI, set up DNS with Cloudflare-Cli, deploy with the Sliplane CLI. Agent-friendly."
canonical: "https://spacecorps.tech/blog/deploy-workflow-cloudflare-sliplane-spaceship.html"
date: "2026-12-14"
updated: "2026-12-14"
---

# Deploy from the Terminal: Spaceship, Cloudflare, Sliplane

SpaceCorps · 14 December 2026 · How-to

![A card for Sliplane-Cli: One deploy from the terminal: register and delegate a domain with spaceship, deploy and wire it with sliplane, then proxy, SSL-check and purge with cloudflare.](https://spacecorps.tech/blog/media/2026-12-14-deploy-workflow-cloudflare-sliplane-spaceship.webp)

*A card for Sliplane-Cli: One deploy from the terminal: register and delegate a domain with spaceship, deploy and wire it with sliplane, then proxy, SSL-check and purge with cloudflare.*

Shipping a web service from the terminal means three jobs: get a domain, run the container, and put DNS and SSL in front of it. SpaceCorps publishes a command-line tool for each: [Spaceship-Cli](https://github.com/SpaceCorps/Spaceship-Cli) for the registrar, [Sliplane-Cli](https://github.com/SpaceCorps/Sliplane-Cli) for hosting and [Cloudflare-Cli](https://github.com/SpaceCorps/Cloudflare-Cli) for DNS and the edge. This how-to chains them in order, using only commands from their READMEs. We did not run the whole chain against live accounts for this post, so treat it as a plan built from the documentation, and check each step against the README linked beside it.

## Why use three CLIs, and what do you need first?

Each tool wraps one service's API and shares conventions, which is what makes them composable. The READMEs say all three print YAML by default and JSON with `--json`, report failures as an error envelope on stderr, and use the same exit codes: `0` ok, `1` error, `2` network, `3` auth\_required, `4` not\_found, `5` rate\_limited, `6` invalid\_input and `7` no\_account. Each has an `agent-readme` command, an operating manual for AI agents. The Sliplane README adds that every API command takes `--account` explicitly, so there is no default account that could send a delete to the wrong team. For the single-tool deep dives, see the posts on the [Sliplane CLI](https://spacecorps.tech/blog/sliplane-cli-deploy-services-postgres-rust.html), the [Spaceship CLI](https://spacecorps.tech/blog/spaceship-cli-domains-dns-hosting-rust.html) and the [Cloudflare CLI](https://spacecorps.tech/blog/cloudflare-cli-dns-zones-cache-purge-rust.html).

![The project social cards of the Spaceship, Cloudflare and Sliplane CLIs side by side, taken from each repository's docs folder](https://spacecorps.tech/blog/media/deploy-workflow-cloudflare-sliplane-spaceship-2.webp)

The image is a contact sheet of the three projects' own promotional cards, not a screenshot of a deploy.

Before you start you need an account and an API credential at each service, stored once. The READMEs say credentials go to your operating system's keystore (macOS Keychain, Windows DPAPI, Linux Secret Service):

```bash
spaceship login
cloudflare login
sliplane login
```

Scopes matter. Spaceship says each endpoint needs its own API key scope (for example `domains:read`) and a missing one returns HTTP 403 `auth_required`. Cloudflare's README has a permissions table: Zone Edit at account level for `zones add`, DNS Edit for `records`, Zone Settings Edit for `settings`, SSL and Certificates Read for `ssl status` and Cache Purge for `zones purge-cache`. Sliplane's `me` command lists a key's scopes, and `secrets:read` is the one to have if you will touch environment variables.

## Step 1: how do you find and register the domain?

Check availability, then register with a contact id (the `--registrant`) and poll the asynchronous operation, as in the Spaceship README:

```bash
spaceship domains check example.com
spaceship domains register example.com --registrant <contact-id> --years 1
spaceship operations get <asyncOperationId>
```

Registering costs money at the registrar, so decide that yourself rather than letting an agent do it unattended. Nameservers are changed with `spaceship domains nameservers <domain> --provider <p>`, where the README says the choice is basic or custom. Its overview lists no further flags, so read `spaceship domains nameservers --help` before you delegate to Cloudflare. [Spaceship's API docs](https://docs.spaceship.dev/) are the upstream reference.

## Step 2: how do you create the DNS zone first?

Do this before you change nameservers. Cloudflare's README lays out the order: add the zone, import records, verify, and check certificates before updating registrar nameservers.

```bash
cloudflare zones add --name example.com
cloudflare records import --zone example.com --file old_provider_zone.txt
cloudflare records export --zone example.com --out verify_zone.txt
cloudflare ssl status --zone example.com
```

`zones add` needs `CLOUDFLARE_ACCOUNT_ID` set. For a brand-new domain there is no old zone file, so skip the import and add records with `records add`. Cloudflare's own short video shows the same step in the dashboard:

[Adding a new domain to Cloudflare, by Cloudflare](https://www.youtube-nocookie.com/embed/7hY3gp_-9EU)

*Adding a new domain to Cloudflare, by Cloudflare. A third-party explainer, not about the CLI.*

When the zone is ready, point the domain at it with the nameserver command from step 1, using the nameservers shown by `cloudflare zones get --zone example.com`. Cloudflare's [DNS documentation](https://developers.cloudflare.com/dns/) and its page on [proxy status](https://developers.cloudflare.com/dns/proxy-status/) explain what delegation and the orange cloud do.

## Step 3: how do you deploy the service?

The Sliplane README documents creating a container service from an image and redeploying with `--wait`, which blocks until the deploy succeeds or fails. Docker Hub shorthand is expanded, so `nginx` means `docker.io/library/nginx:latest`:

```bash
sliplane services create --project-id <p> --image nginx -a default
sliplane services set-env --project-id <p> --service-id <s> --key MODE --value production -a default
sliplane services deploy --project-id <p> --service-id <s> --wait -a default
sliplane services logs --project-id <p> --service-id <s> --follow --for 2m -a default
```

Use `set-env` for single variables. The README warns that `--env` replaces the variable list, `--merge-env` keeps unmentioned variables, and that without the `secrets:read` scope every value reads back empty, so the CLI refuses a merge it cannot do safely. Variables can also come from files with `--env-file` and `--secret-env-file`. See the [Sliplane CLI README](https://github.com/SpaceCorps/Sliplane-Cli/blob/main/README.md) and the [Sliplane site](https://sliplane.io). The `services` group also has `add-domain` for custom domain routing; its flags are not spelled out in the README overview, so read its `--help` output.

![A diagram of the deploy order: spaceship, cloudflare, sliplane, verify, drawn for this article from the three READMEs](https://spacecorps.tech/blog/media/deploy-workflow-cloudflare-sliplane-spaceship-3.webp)

This diagram was drawn for the article from the READMEs. It is not a screenshot.

## Step 4: how do you proxy, check SSL and purge the cache?

Once the host answers, turn the proxy on for the app host and verify the certificate. Cloudflare's README shows each command, including the SSL mode for an origin that cannot redirect:

```bash
cloudflare records proxy --zone example.com --name app.example.com --on
cloudflare settings set --zone example.com --name ssl --value full
cloudflare ssl status --zone example.com
cloudflare zones purge-cache --zone example.com --everything
```

The purge belongs after a redeploy that changes static assets, and `--file <URL>` limits it to specific files.

## What can an agent be allowed to run?

Point a coding agent at the manuals with `sliplane agent init`, which the README says writes a short section into `AGENTS.md` (or a file you name) telling the agent to run `sliplane agent-readme`, always pass `--account`, never ask for an API key and use `--json`. The stable exit codes let an agent decide whether to retry (`2`), back off (`5`) or stop and ask you (`3`, `7`). A reasonable split is to let it run read commands, `deploy --wait` and `ssl status`, and to keep registrations, deletes and nameserver changes for a human yes. That policy is our suggestion, not something the READMEs prescribe.

## Questions people ask

### Do I need all three tools?

No. Each is independent. You can host on Sliplane and keep DNS wherever it is, or use Cloudflare with any registrar, since step 2 only needs the nameservers changed at the registrar.

### What if a step fails halfway?

The exit code and the stderr envelope say why: `3` is a credential or scope problem, `4` a missing resource, `6` invalid input. The commands are separate, so you re-run the one that failed.

### Is there a pre-built binary for each tool?

The Sliplane README gives an install script for macOS, Linux and Windows. The Spaceship and Cloudflare READMEs list precompiled binaries on their releases pages, or `cargo install --git ... --locked`.

## Try it

Start read-only: `sliplane me`, `spaceship domains list`, `cloudflare zones list`. The docs sites are at [Sliplane-Cli](https://spacecorps.github.io/Sliplane-Cli/), [Spaceship-Cli](https://spacecorps.github.io/Spaceship-Cli/) and [Cloudflare-Cli](https://spacecorps.github.io/Cloudflare-Cli/). For another registrar, see the [namecheap-cli post](https://spacecorps.tech/blog/namecheap-cli-domain-availability-dns-records-api-sandbox-rust.html). More from SpaceCorps is on the [game blog](https://play.spacecorps.tech/blog/) and the [engine blog](https://space3d.dev/blog/).

## More from the blog

-   [Web Research from the Shell with exa and firecrawl](https://spacecorps.tech/blog/web-research-cli-exa-search-firecrawl-scrape-ai-agents.html)
-   [Tic CLI: Swedish Company Lookup from the Terminal](https://spacecorps.tech/blog/tic-cli-swedish-company-lookup-beneficial-owners-rust-ai-agents.html)
-   [Gilect: React WebGL Glass UI, Mirror Pattern](https://spacecorps.tech/blog/gilect-react-webgl-glass-ui-mirror-pattern-three-fiber.html)
-   [Accessible React Forms: Field, Password, Time Input](https://spacecorps.tech/blog/react-accessible-forms-field-password-time-input-spacecorps.html)

- [gh-issue-import: Bulk-Import GitHub Issues Safely](https://spacecorps.tech/blog/github-issue-importer-bulk-import-issues-yaml-json-rust-cli.html)
- [namecheap-cli: Namecheap Domains and DNS in Rust](https://spacecorps.tech/blog/namecheap-cli-domain-availability-dns-records-api-sandbox-rust.html)
