---
title: "namecheap-cli: Namecheap Domains and DNS in Rust"
description: "namecheap-cli checks Namecheap domain availability and manages DNS host records and nameservers from a Rust CLI, with JSON output and a sandbox mode."
canonical: "https://spacecorps.tech/blog/namecheap-cli-domain-availability-dns-records-api-sandbox-rust.html"
date: "2026-12-14"
updated: "2026-12-14"
---

# namecheap-cli: Namecheap Domains and DNS in Rust

SpaceCorps · 14 December 2026 · CLI

![A card for namecheap-cli: Check domain availability, manage DNS host records and nameservers at Namecheap from a fast Rust CLI, with JSON output and a sandbox mode.](https://spacecorps.tech/blog/media/2026-12-14-namecheap-cli.webp)

*A card for namecheap-cli: Check domain availability, manage DNS host records and nameservers at Namecheap from a fast Rust CLI, with JSON output and a sandbox mode.*

namecheap-cli is a Rust command-line tool for [Namecheap](https://www.namecheap.com/): it checks domain availability, lists the domains in your account, and adds, deletes and switches DNS host records and nameservers from the terminal. If you manage domains at Namecheap and want to script it, this is the tool the README describes. This post follows the [repository README](https://github.com/SpaceCorps/namecheap-cli/blob/main/README.md) step by step, starting with the part that trips people up: the API only accepts requests from a whitelisted IP address.

## What can namecheap-cli do?

The README lists these features: availability and premium pricing checks for several domains at once; listing registered domains with search, sort and paging; domain details (status, expiration, nameservers, WhoisGuard); listing, adding and deleting DNS host records (A, AAAA, CNAME, TXT, MX and so on); switching between Namecheap BasicDNS and custom nameservers; storing credentials in local config, environment variables or flags; a helper that prints your public IP; and structured JSON output for any command with `--json`.

The project is licensed under the [MIT License](https://github.com/SpaceCorps/namecheap-cli/blob/main/LICENSE) and has a [v1.0.0 release](https://github.com/SpaceCorps/namecheap-cli/releases/tag/v1.0.0), published on 24 September 2026. That release has no prebuilt binary attached, so you build it yourself, as the next section shows.

![A diagram of the four setup steps: find your IP, whitelist it, store credentials, then use the commands, drawn for this article from the README](https://spacecorps.tech/blog/media/namecheap-cli-domain-availability-dns-records-api-sandbox-rust-2.webp)

The diagram above was drawn for this article from the README's setup section. It is not a screenshot.

## How do you install it and set up API access?

There is no package or installer in the README. You need [Rust](https://www.rust-lang.org/) (1.80 or newer is recommended) and you build from source:

```bash
git clone https://github.com/SpaceCorps/namecheap-cli.git
cd namecheap-cli
cargo build --release
```

The binary is then at `target/release/namecheap-cli`. If you want prebuilt binaries and an installer, the README does not offer that for this project; some of the sibling SpaceCorps CLIs do, such as the [Sliplane CLI](https://spacecorps.tech/blog/sliplane-cli-deploy-services-postgres-rust.html).

Next, the credentials. The Namecheap API needs three things, according to the README: an API username, an API key (generated under Profile, Tools, Business and Dev Tools, Namecheap API Access) and a whitelisted client IP, because Namecheap enforces IP whitelisting. Namecheap's own pages on [API access](https://www.namecheap.com/support/api/intro/) and the [API methods](https://www.namecheap.com/support/api/methods/) are the reference for the account side. Those pages sit behind bot protection, so open them in a browser.

The CLI has a helper for the IP step. Run it, then add the printed address to Whitelisted IPs in the dashboard:

```bash
namecheap-cli ip
```

Then save the credentials once:

```bash
namecheap-cli config set --api-user <YOUR_USER> --api-key <YOUR_KEY> --client-ip <YOUR_IP>
namecheap-cli config show
```

Or use environment variables instead: `NAMECHEAP_API_USER`, `NAMECHEAP_API_KEY`, `NAMECHEAP_CLIENT_IP` and `NAMECHEAP_SANDBOX`. Credentials can also be passed as flags. The README says "stored securely in local configuration" but does not say where the file lives or whether it uses an OS keystore, so treat the config file as sensitive. If your public IP changes, for example on a home connection, the whitelist step has to be repeated; that is a Namecheap rule, not something the CLI can bypass.

## How do you check domain availability?

Give `domains check` one or more names. The README says it reports availability and premium pricing for all of them in one call:

```bash
namecheap-cli domains check example.com mycoolapp.io rustacean.dev
namecheap-cli domains check example.com --json
```

To see what you already own, use `domains list` (with `--search`, `--page` and `--page-size`) and `domains info example.com` for status, expiration, nameservers and WhoisGuard. For comparison, the [Spaceship CLI post](https://spacecorps.tech/blog/spaceship-cli-domains-dns-hosting-rust.html) covers the same availability workflow at a different registrar, including registering a domain, which namecheap-cli does not do according to its README.

## How do you manage DNS records from the terminal?

The README shows list, add and delete for host records:

```bash
namecheap-cli dns list example.com
namecheap-cli dns add example.com --name "@" --type "A" --address "192.0.2.1" --ttl 1800
namecheap-cli dns add example.com --name "www" --type "CNAME" --address "example.com."
namecheap-cli dns delete example.com --name "www" --type "CNAME"
```

If you want to see the same steps in the dashboard first, here is a third-party video on adding A, CNAME and TXT records at Namecheap. It is not about this tool:

[How to Add DNS Records in Namecheap (A, CNAME, TXT) - Step-by-Step 2026, by Checkmark Academy](https://www.youtube-nocookie.com/embed/022sjge1pQM)

*How to Add DNS Records in Namecheap (A, CNAME, TXT), by Checkmark Academy. A third-party video, not about namecheap-cli.*

The README does not document an update command or a record-by-ID selector; `delete` takes a name and a type. It also does not describe how a delete treats several records with the same name and type, so run `dns list` before and after.

## How do you move DNS to Cloudflare or another provider?

Two commands switch who answers DNS for the domain:

```bash
namecheap-cli dns set-custom example.com --nameservers "ns1.example.com,ns2.example.com"
namecheap-cli dns set-default example.com
```

`set-custom` points the domain at custom nameservers, with Cloudflare and Route53 named as examples in the README, and `set-default` goes back to Namecheap DNS. A sensible order if you are moving to Cloudflare is to create the zone and import the records first, then change nameservers. The [Cloudflare CLI post](https://spacecorps.tech/blog/cloudflare-cli-dns-zones-cache-purge-rust.html) shows the zone and import side, and the [Cloudflare DNS documentation](https://developers.cloudflare.com/dns/) explains the model. At a Swedish registrar the equivalent is in the [Loopia CLI post](https://spacecorps.tech/blog/loopia-cli-dns-records-rust.html).

![A diagram of the namecheap-cli command groups: domains, dns, nameservers and global flags, drawn for this article from the README](https://spacecorps.tech/blog/media/namecheap-cli-domain-availability-dns-records-api-sandbox-rust-3.webp)

Again a diagram drawn for this article, not a screenshot.

## How do you test safely with the sandbox?

Pass `--sandbox` as a global flag, or set `--sandbox true` in `config set`, to run against the Namecheap Sandbox API instead of production:

```bash
namecheap-cli --sandbox domains check sandbox-test-123.com
```

The README gives no more detail, so check Namecheap's [API FAQ](https://www.namecheap.com/support/knowledgebase/article.aspx/9739/63/api-faq/) for how the sandbox account and its credentials differ from production.

## Questions people ask

### Why does the CLI say my IP is not whitelisted?

Namecheap enforces IP whitelisting on the API, and the CLI sends the client IP you configured. Run `namecheap-cli ip`, add that address in the dashboard and make sure the same value is in `config set --client-ip` or `NAMECHEAP_CLIENT_IP`. The README states the requirement but lists no specific error text.

### Can it register or renew domains?

Not according to the README. Its features are availability checks, listing and inspecting domains, host records and nameservers. Registration is not listed.

### Can an AI agent use it?

The README says every command can print structured JSON with `--json`, which makes it scriptable. Unlike the Sliplane, Gmail and Cloudflare CLIs from SpaceCorps, it does not document an `agent-readme` command or stable exit codes, so an agent would need those details supplied separately.

## Try it

Build the binary, run `namecheap-cli ip`, whitelist the address, run `config set`, and start with `domains check`. Source and issues are in the [namecheap-cli repository](https://github.com/SpaceCorps/namecheap-cli). More from SpaceCorps is on the [game blog](https://play.spacecorps.tech/blog/) and the [engine blog](https://space3d.dev/blog/), and the related [deploy workflow post](https://spacecorps.tech/blog/deploy-workflow-cloudflare-sliplane-spaceship.html) chains three sibling CLIs together.

## More from the blog

-   [gh-issue-import: Bulk-Import GitHub Issues Safely](https://spacecorps.tech/blog/github-issue-importer-bulk-import-issues-yaml-json-rust-cli.html)
-   [brainwares: Agent Memory That Flags Stale Code](https://spacecorps.tech/blog/brainwares-markdown-memory-vault-outdated-code-rust-cli.html)
-   [open-browser: Give AI Agents a Real Logged-in Chrome](https://spacecorps.tech/blog/open-browser-agentic-browser-automation-chrome-rust-cli.html)
-   [open-agents: One CLI for Claude, Codex and Gemini](https://spacecorps.tech/blog/open-agents-cli-promptware-memory-claude-codex-gemini.html)

- [Deploy from the Terminal: Spaceship, Cloudflare, Sliplane](https://spacecorps.tech/blog/deploy-workflow-cloudflare-sliplane-spaceship.html)
- [Sliplane CLI Changelog: v1.0.0 to v1.4.0](https://spacecorps.tech/blog/sliplane-cli-changelog-v1-0-to-v1-4-autoscaling-ssh.html)
