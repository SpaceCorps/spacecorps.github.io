---
title: "Time tracking to invoice: a self-hosted CLI | SpaceCorps Blog"
description: "Log hours from a terminal and turn them into an invoice with open-accounting-sweden, a pre-alpha self-hosted Rust CLI for Swedish companies and its limits."
canonical: "https://spacecorps.tech/blog/time-tracking-to-invoice-self-hosted-cli.html"
date: "2026-12-28"
updated: "2026-12-28"
---

# Time tracking to invoice: a self-hosted CLI

SpaceCorps · 28 December 2026 · How-to

![A card for open-accounting-sweden: Track hours from the command line and build an invoice from them. Self-hosted, pre-alpha, domestic Swedish VAT only.](https://spacecorps.tech/blog/media/2026-12-28-open-accounting-time-invoicing.webp)

*A card for open-accounting-sweden: Track hours from the command line and build an invoice from them. Self-hosted, pre-alpha, domestic Swedish VAT only.*

Going from time tracking to invoice usually means copying hours out of one tool and typing them into another. [open-accounting-sweden](https://github.com/SpaceCorps/open-accounting-sweden), a SpaceCorps project, keeps both in one self-hosted system with a command line: you log hours against a project, then build an invoice from them. It is pre-alpha, MIT licensed and aimed at Swedish small companies, and its [README](https://github.com/SpaceCorps/open-accounting-sweden/blob/main/README.md) says nothing in it is tax or legal advice.

This post covers only the hours-to-invoice path. For the whole system, read our [overview of open-source bookkeeping for Swedish companies](https://spacecorps.tech/blog/open-source-bookkeeping-sweden-self-hosted-rust.html).

## How do the hours become an invoice?

The path has five steps: set up a project with a rate, log time, build the invoice, get a draft voucher in the ledger, and have a person approve it.

![Diagram, not a screenshot: project, logged hours, invoice, draft voucher and human approval in open-accounting-sweden](https://spacecorps.tech/blog/media/time-tracking-to-invoice-self-hosted-cli-2.webp)

The [architecture draft](https://github.com/SpaceCorps/open-accounting-sweden/blob/main/docs/architecture.md) lists the commands that exist today. These are from that list:

```bash
oas project add "Acme" --alias acme --hourly 1150
oas time log --activity meeting --project acme --date 2026-10-21 --from 11:00 --to 12:00
oas time report --week --project acme
oas invoice from-time --customer "Acme AB" --project acme --from ... --to ...
```

The `...` marks are in the source: fill in your own date range. Run `oas agent-readme` to see every flag before you rely on one.

## How do I log time?

You can log an entry afterwards with a date, a start and an end, or run a live timer:

```bash
oas time start --activity building --project acme
oas time stop
```

Activity types are your own, such as meeting, building or strategizing, and each can carry a default message that pre-fills the note. Times are stored as UTC plus a timezone, with [Europe/Stockholm](https://en.wikipedia.org/wiki/Time_in_Sweden) as the default, and overlapping entries are refused by default. Projects can have aliases and a client, and once a project has entries it can be archived but not deleted.

A misspelled project name does not create a new project by accident. A script or agent gets an `invalid_input` error with the closest matches, and can retry with a confirmed `--create-project` flag. That shared error style is covered in our post on [exit codes and JSON errors](https://spacecorps.tech/blog/cli-tools-for-ai-agents-exit-codes-json-errors.html).

You can export entries with `oas time export --from 2026-10-01 --to 2026-10-31`. The export is [CSV](https://www.rfc-editor.org/rfc/rfc4180), one row per entry, and values starting with `=`, `+`, `-` or `@` are escaped so a spreadsheet does not run them as [formulas](https://owasp.org/www-community/attacks/CSV_Injection).

## What can the invoice do, and what can it not?

The README is specific. Invoices are built from tracked hours at the project's hourly rate, or from a fixed fee. Hours cannot be billed twice. A fixed fee can be billed without logged time, once per period. The number series has no gaps and a number is assigned at issue, and you get a printable HTML invoice.

![Diagram, not a screenshot: what invoicing covers today, such as hours or a fixed fee and domestic VAT, and what is not built](https://spacecorps.tech/blog/media/time-tracking-to-invoice-self-hosted-cli-3.webp)

The limits are just as clear. Only domestic customers, and only 25, 12 or 6 percent VAT, are supported. EU and export invoices, credit notes and matching payments to invoices are not built yet. If you sell abroad, or need to credit a mistake inside the system, this is not ready for you. For the rules your invoices must meet, go to [Skatteverket](https://www.skatteverket.se/), the Swedish Tax Agency, and not to this post.

## What happens in the ledger?

Issuing an invoice creates a draft voucher for the sale. It is a draft on purpose. The architecture's rule is that agents propose and humans approve: an agent user can read and create drafts, but `oas voucher approve <id>` is for humans only. Posted entries cannot be edited or deleted, and a correction is a new linked entry. `oas ledger verify` checks the chain.

This is [double-entry bookkeeping](https://en.wikipedia.org/wiki/Double-entry_bookkeeping) on the Swedish [BAS chart of accounts](https://www.bas.se/), with [SIE 4](https://sie.se/) export so an accountant's software can read the books. The VAT report reads the VAT codes on ledger lines, and every box mapping starts marked UNVERIFIED until the owner has checked it. Nothing is filed for you.

Tracked hours and billable hours are not the same thing. This third-party video explains the difference in general terms.

[Billable vs Non Billable Hours: What Is the Difference?, by Livetecs](https://www.youtube-nocookie.com/embed/Qq26CvBEKuU)

*Billable vs non-billable hours, by Livetecs. A third-party video from a time-tracking vendor, not about this project.*

## How do I try it safely?

Start a local server with two generated tokens, as the README shows:

```bash
OAS_TOKEN=$(openssl rand -hex 32) OAS_AGENT_TOKEN=$(openssl rand -hex 32) cargo run -p oas-server
cargo run -p oas-cli -- auth login http://127.0.0.1:8080
```

The server listens on `127.0.0.1` unless you change it. The bootstrap admin token is meant for creating your own account once, after which you sign in with a username and a password of 12 or more characters. For a look without your own data, `scripts/demo.sh` starts a throwaway server with a month of demo bookkeeping. The web panel needs the SpaceCorps [component library](https://spacecorps.tech/blog/spacecorps-design-system-react-component-library.html) checked out next to the repository, or use the [Docker](https://www.docker.com/) image build. Storage is [SQLite](https://www.sqlite.org/) on one volume, so back it up.

Keep your existing books while you test. A pre-alpha tool is a place to try a workflow, not the only copy of your accounts.

## Questions people ask

### Can it invoice customers outside Sweden?

No. The README limits invoicing to domestic customers and lists EU and export invoices as not built.

### Can an AI agent send an invoice for me?

The documented agent role can propose and read but never approve, and the README describes a printable HTML invoice, not sending. Plan on a person reviewing it and delivering it.

### Does it support Peppol or e-invoicing?

The README does not mention [Peppol](https://peppol.org/) or e-invoice delivery, so do not assume it.

## Try it

Read the [README](https://github.com/SpaceCorps/open-accounting-sweden/blob/main/README.md), the [architecture draft](https://github.com/SpaceCorps/open-accounting-sweden/blob/main/docs/architecture.md) and the [legal requirements report](https://github.com/SpaceCorps/open-accounting-sweden/blob/main/docs/reports/legal-requirements.md), then clone the [repository](https://github.com/SpaceCorps/open-accounting-sweden). Related reading: [obop](https://spacecorps.tech/blog/obop-open-source-business-platform-rust.html), a broader business platform, and [Tic-Cli](https://github.com/SpaceCorps/Tic-Cli) for Swedish company data. More from SpaceCorps on the [engine blog](https://space3d.dev/blog/) and the [game blog](https://play.spacecorps.tech/blog/).

## More from the blog

-   [Windows 11 build machine setup with PowerShell](https://spacecorps.tech/blog/windows-11-build-machine-setup-powershell.html)
-   [CLI tools for AI agents: exit codes and JSON errors](https://spacecorps.tech/blog/cli-tools-for-ai-agents-exit-codes-json-errors.html)
-   [Web Research from the Shell with exa and firecrawl](https://spacecorps.tech/blog/web-research-cli-exa-search-firecrawl-scrape-ai-agents.html)
-   [Deploy from the Terminal: Spaceship, Cloudflare, Sliplane](https://spacecorps.tech/blog/deploy-workflow-cloudflare-sliplane-spaceship.html)

- [In-game news from a GitHub folder: SpaceCorps 2027](https://spacecorps.tech/blog/in-game-news-from-a-github-folder-game-announcements.html)
- [Headless game testing in Rust with Space3d](https://spacecorps.tech/blog/headless-game-testing-rust-space3d.html)
