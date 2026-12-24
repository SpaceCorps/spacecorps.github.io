---
title: "Open-Source Bookkeeping for Swedish Companies (AB)"
description: "open-accounting-sweden is a pre-alpha, MIT-licensed, self-hosted bookkeeping system in Rust for Swedish small companies: what works, what is unbuilt."
canonical: "https://spacecorps.tech/blog/open-source-bookkeeping-sweden-self-hosted-rust.html"
date: "2026-12-05"
updated: "2026-12-05"
---

# Open-Source Bookkeeping for Swedish Companies (AB)

SpaceCorps · 5 December 2026 · Open source

![A card for open-accounting-sweden: self-hostable, agentic-first bookkeeping and Swedish statutory reporting prep, a Rust CLI and server with a web UI](https://spacecorps.tech/blog/media/2026-12-05-open-accounting-sweden.webp)

*A card for open-accounting-sweden: self-hostable, agentic-first bookkeeping and Swedish statutory reporting prep, a Rust CLI and server with a web UI*

If you run a small Swedish aktiebolag and want open-source bookkeeping you can host yourself, open-accounting-sweden is a project in that direction from SpaceCorps. It keeps the books and the receipts and prepares the numbers and documents for the statutory reports, so a person or an AI agent can review them and submit on time. It is pre-alpha, it is MIT licensed, and its own README says nothing in it is tax or legal advice: the company owner stays legally responsible for the books and filings.

![A status diagram for open-accounting-sweden: what works today (time, ledger, receipts, invoices, VAT, payroll, access) and what is not built yet](https://spacecorps.tech/blog/media/open-source-bookkeeping-sweden-self-hosted-rust-2.webp)

The diagram above is drawn from the README's status lists. It is not a screenshot of the application.

## What is open-accounting-sweden?

The [README](https://github.com/SpaceCorps/open-accounting-sweden/blob/main/README.md) calls it "self-hostable, agentic-first bookkeeping for Swedish small companies". The primary interface is a Rust command-line tool, `oas`, with a server, `oas-server`, behind it and a web panel on top. Every command has `--json`, stable exit codes and an `agent-readme` command, like the other SpaceCorps CLIs, for example the [Gmail CLI](https://spacecorps.tech/blog/gmail-cli-rust-search-drafts-ai-agents.html). The goals are agent-first, self-hosted (one server binary plus a database), compliant by construction, and preparation of reports rather than silent filing.

## What works today?

The README's "What works today" list is specific:

-   **Time tracking:** projects, activity types with message templates, a timer and CSV export.
-   **Ledger:** append-only double-entry books, propose-and-approve postings, a hash-chained integrity check, SIE 4 export, trial balance and an audit log.
-   **Receipts and bank:** an immutable receipts archive, bank CSV import, explainable receipt matching and bank lines booked as draft vouchers.
-   **Invoices:** invoices built from tracked hours or a fixed fee, a gap-free number series assigned at issue, a draft ledger voucher for the sale and a printable HTML invoice. Domestic customers and 25, 12 or 6 percent VAT only.
-   **VAT:** VAT codes on ledger lines and a quarterly report with readiness checks.
-   **Payroll:** employees, monthly pay runs, employer contributions by age class and an AGI XML file that validates against the published schema.
-   **Access:** password login, expiring sessions, permanent access tokens and agent users that can propose but never approve.

## What is not built yet?

The README lists it plainly: EU and export invoices, credit notes, invoice payment matching, the tax tables from [Skatteverket](https://www.skatteverket.se/) (the Swedish Tax Agency), taxable benefits, absence and holiday pay, the annual report and INK2, and live bank feeds. Two warnings matter more than the list. Every VAT box mapping and every payroll rate starts marked UNVERIFIED until the owner checks it against the agency's own material, and nothing is filed automatically. The [architecture document](https://github.com/SpaceCorps/open-accounting-sweden/blob/main/docs/architecture.md) states the principle: prepare, check, explain, and never file unattended, because every filing route ends in a human signature.

## How does it keep the books honest?

The design leans on the idea of the ledger as the product. Posted entries cannot be updated or deleted, corrections are new linked entries, voucher series are gap-free, and each voucher stores a hash chained to the previous one. If double entry is new to you, this short video on double-entry accounting covers the idea in a couple of minutes.

[Double-entry accounting explained, by Accounting Stuff](https://www.youtube-nocookie.com/embed/cjO8qHM5Wjg)

*Double-entry accounting explained in about two minutes, by Accounting Stuff. A third-party video on the bookkeeping idea the ledger is built on.*

The project also separates what the law requires from what the software chooses to add. Its [legal requirements report](https://github.com/SpaceCorps/open-accounting-sweden/blob/main/docs/reports/legal-requirements.md) grades each claim as primary, secondary or unverified, and a second note, [agi-xml-and-rates.md](https://github.com/SpaceCorps/open-accounting-sweden/blob/main/docs/research/agi-xml-and-rates.md), covers the payroll file and rates. Both are research for software design, not legal advice.

## How do I run it?

The README's try-it section starts a server and logs the CLI in with two generated tokens:

```bash
OAS_TOKEN=$(openssl rand -hex 32) OAS_AGENT_TOKEN=$(openssl rand -hex 32) cargo run -p oas-server
cargo run -p oas-cli -- auth login http://127.0.0.1:8080
```

The server listens on `127.0.0.1:8080`. `OAS_TOKEN` is a bootstrap admin token: you use it once, create your own user with `oas user add yourname --role admin`, and sign in with that username and a password of 12 or more characters. Passwords are hashed with [Argon2id](https://en.wikipedia.org/wiki/Argon2), sessions expire and failed logins are rate limited. `scripts/demo.sh` starts a throwaway server with a month of demo bookkeeping so you can look at the web panel, and `scripts/check.sh` runs the formatting, lint, test and smoke checks.

![The architecture of open-accounting-sweden as a table: server and CLI in Rust, web UI in Vite+ and React, SQLite storage and token-based access](https://spacecorps.tech/blog/media/open-source-bookkeeping-sweden-self-hosted-rust-3.webp)

The architecture table above is also drawn from the README. Storage is [SQLite](https://www.sqlite.org/) in WAL mode on one volume for the MVP, with PostgreSQL named as the planned option later. The web panel is built on the SpaceCorps design system described in our [post on @spacecorps/components](https://spacecorps.tech/blog/spacecorps-design-system-react-component-library.html), and the project can be deployed on [Sliplane](https://sliplane.io/) or any container host.

## What is still an open question?

The README lists four. Whether one company can get production API access from Skatteverket for its own filings is unanswered, so filings are prepared here and entered in the agency's e-service. Bolagsverket's requirements for digital annual reports, the licensing of the [BAS chart of accounts](https://www.bas.se/) for bundling, and the SIE 4C record syntax are the others. The [SIE standard](https://sie.se/) is the Swedish bookkeeping file format used for export.

## Questions people ask

### Can I use it to run my company's books today?

The README says pre-alpha and is explicit that the owner stays responsible. It covers a lot of the daily loop, but the annual report, INK2 and tax tables are not built, and the VAT and payroll figures are unverified by default.

### Does it file with Skatteverket for me?

No. It prepares numbers and files such as the AGI XML; the README says nothing is filed automatically, and a human signs.

### How is this related to obop?

They are separate projects. [obop](https://spacecorps.tech/blog/obop-open-source-business-platform-rust.html) is a general business platform with an Odoo-style scope; open-accounting-sweden is narrower and specific to Swedish statutory reporting.

## Try it

Read the [README](https://github.com/SpaceCorps/open-accounting-sweden/blob/main/README.md), the [architecture draft](https://github.com/SpaceCorps/open-accounting-sweden/blob/main/docs/architecture.md) and the [repository](https://github.com/SpaceCorps/open-accounting-sweden) itself. For the rest of what we build, see the [SpaceCorps 2027 blog](https://play.spacecorps.tech/blog/) and the [Space3d blog](https://space3d.dev/blog/).

## More from the blog

-   [Most Active GitHub Developers by Country, Without a Cap](https://spacecorps.tech/blog/most-active-github-developers-by-country-real-commits.html)
-   [Rutsa: A Mileage Log With Trips Kept on Your Phone](https://spacecorps.tech/blog/rutsa-mileage-log-app-encrypted-trips-on-phone.html)
-   [Gilect: React WebGL Glass UI, Mirror Pattern](https://spacecorps.tech/blog/gilect-react-webgl-glass-ui-mirror-pattern-three-fiber.html)
-   [Web Demo Generator: Patchnote Demo Videos (Archived)](https://spacecorps.tech/blog/web-demo-generator-playwright-patchnote-demo-videos.html)

- [obop: An Open-Source Business Platform in Rust](https://spacecorps.tech/blog/obop-open-source-business-platform-rust.html)
- [AI Agent Job Search CLI: open-apply for Claude Code](https://spacecorps.tech/blog/ai-agent-job-search-cli-open-apply.html)
