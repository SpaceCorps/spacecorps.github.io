---
title: "obop: An Open-Source Business Platform in Rust | SpaceCorps Blog"
description: "obop is a free, Apache-2.0 business platform in Rust. What exists today (invoicing, CRM, sales), what is only planned, and how to run it yourself."
canonical: "https://spacecorps.tech/blog/obop-open-source-business-platform-rust.html"
date: "2026-12-05"
updated: "2026-12-05"
---

# obop: An Open-Source Business Platform in Rust

SpaceCorps · 5 December 2026 · Product

![A card for obop: an open-source business OS in Rust with accounting, invoicing, sales, CRM and stock on one shared data model, early code](https://spacecorps.tech/blog/media/2026-12-05-obop.webp)

*A card for obop: an open-source business OS in Rust with accounting, invoicing, sales, CRM and stock on one shared data model, early code*

If you are looking for an open-source business platform you can host yourself, obop is one we are building in the open at SpaceCorps. It is an operating system for a business: accounting, invoicing, sales, CRM, stock and, later, manufacturing, HR, projects, point of sale and e-commerce, as modules on one shared data model. It is written in Rust with a Vite+ frontend, and it is early code.

This post says what obop is, what exists in the repository today, what is only a specification so far, and how to try the part that runs.

[Video](https://spacecorps.tech/blog/media/obop-teaser.mp4)

*The 25-second obop teaser from our earlier post. UI shots are the real backoffice running locally with demo data.*

## What obop is

obop's own tagline is "one business, one platform". [Odoo](https://www.odoo.com) is the functional reference: obop is a clean-room re-implementation of its concepts, not a copy of its code. Everything is meant to sit on one data model, so there is one record of every customer, product and invoice instead of a pile of integrations.

Three design commitments set the direction:

-   **Completely free software.** [Apache-2.0](https://www.apache.org/licenses/LICENSE-2.0), self-hostable, with no paid tier, no enterprise layer and no per-user fee. The only paid thing planned is a hosting service run by SpaceCorps, and it restricts nothing in the software. It is planned, not offered or charged yet.
-   **Agentic first, a CLI for everything.** Every capability is a typed command in the `obop` CLI, the REST API and MCP. The web interface is a client of the same commands.
-   **One binary plus PostgreSQL.** A Rust backend and a React frontend on Vite+, with no Node on your server.

![The obop project site at obop.dev: One business, one platform, with a CRM board of leads and a draft invoice waiting for a human to approve](https://spacecorps.tech/blog/media/obop-open-source-business-platform-rust-2.webp)

The screenshot above is the front page of [obop.dev](https://obop.dev), with sample data as the site itself notes.

## What exists today

The honest answer is in the project's own status section: this is early code. The repository contains a first working core: the `obop` binary (server, generated CLI, REST and MCP on one command catalogue), a backoffice on Vite+ driven by a registry, storage on [SQLite](https://www.sqlite.org) for local use and [PostgreSQL](https://www.postgresql.org) for deployments, an installable package system, and a few modules: base, product, CRM, sales and invoicing.

Accounting with tax, German e-invoicing, stock and most of the Odoo-class suite exist only as specifications and as small declarative sample packages, not as finished modules. The diagram below sums up the split. Odoo Community has 642 addon directories, and obop starts with a fraction of that breadth. There is no speed claim until a benchmark exists.

![A status diagram for obop: what exists in the repository today and what is only specified, drawn from the README](https://spacecorps.tech/blog/media/obop-open-source-business-platform-rust-3.webp)

The diagram is drawn from the README's status section. It is not a screenshot.

## Why it is built for agents

Every capability being a typed command means a person, a script and an AI agent all use the same interface. The design says agents draft and humans post: an agent can prepare an entry, and a person approves it. You bring your own AI key, and everything also works without AI. For people who write scripts or agents, the CLI, AI and integration specifications live in the repository's [`docs/spec/` folder](https://github.com/SpaceCorps/obop/tree/main/docs/spec), and the open [Model Context Protocol](https://modelcontextprotocol.io/) is how agents reach the same commands.

## The books are protected by the database

One of the more unusual design decisions is where the accounting rules live. Balance, immutability, gapless numbers and a hash chain are meant to be enforced in PostgreSQL itself, not only in application code. That is a commitment in the design documents, and the status section above is the guide to how much of it is built.

## Upgrades, backups and leaving

obop treats upgrades as a feature. Migrations are planned and rehearsed before they run, with commands such as `obop migrate plan` and `obop migrate rehearse`. Before 1.0 the project promises an upgrade path from the previous version and a 12-month deprecation window. Backups are consistent, sealed with a key, and checked with restore drills. Leaving is meant to be easy as well: a full export on every install, and an Odoo importer.

## Run the part that exists

The operator guide, [`docs/DEPLOY.md`](https://github.com/SpaceCorps/obop/blob/main/docs/DEPLOY.md) in the repository, is written against the code that exists. To try everything on one machine, it gives these commands:

```bash
(cd web/apps/backoffice && vp build) && deploy/build-site.sh
cargo run -- platform serve --static web/site --instance-static web/apps/backoffice/dist
```

Then open `http://127.0.0.1:8090`, create an account, create an instance, follow its link and sign in with the same credentials. For a single business, `obop serve` runs one instance with REST, MCP and the backoffice, on SQLite locally or PostgreSQL when `OBOP_DATABASE_URL` is a `postgres://` address. A self-hosted instance that starts with no account prints a one-time set-up code in its log, and its sign-in page becomes a set-up page that creates the first administrator.

## The plan and the risks

The first delivery, wave W1 (see [`docs/ROADMAP.md`](https://github.com/SpaceCorps/obop/blob/main/docs/ROADMAP.md)), runs from 2027-01-01 to 2027-09-30 and aims at the smallest honest loop: the kernel, invoicing, accounting with tax, German e-invoicing, CRM and sales, and stock for one warehouse, with CLI, REST and MCP for all of it and a thin web interface. A public beta is proposed for 2027-07-06 and a first stable 1.0 for 2028-04-18. These are plans, not promises.

The project is self-funded and the team is the owner plus AI agents. The README names whether that is enough to deliver on schedule as a risk, not an assumption. The latest published release is v0.2.2.

## Questions people ask

### Is obop really free?

Yes. The whole project is Apache-2.0, with no copyleft layer, no paid tier in the software and nothing enterprise-only. SpaceCorps plans a hosted service, which is not offered yet and restricts nothing in the software.

### Can I use obop for my business today?

Not as a full replacement for an accounting system. Invoicing, CRM, sales and the base modules exist; accounting with tax, e-invoicing and stock are specifications so far. It is a project to follow, try and contribute to.

### Is obop a fork of Odoo?

No. Odoo is the functional reference, and obop is a clean-room re-implementation of its concepts, built from scratch in Rust.

## Try it

Read the source and the documents at [github.com/SpaceCorps/obop](https://github.com/SpaceCorps/obop), the [README](https://github.com/SpaceCorps/obop/blob/main/README.md), start with [`docs/PRODUCT.md`](https://github.com/SpaceCorps/obop/blob/main/docs/PRODUCT.md), and follow the project at [obop.dev](https://obop.dev). The other posts of this blog are listed on the [blog index](https://spacecorps.tech/blog/). Our earlier post, [obop: one business, one platform](https://spacecorps.tech/blog/obop.html), tells the story of the teaser and why we started. The business apps are drawn with the [SpaceCorps design system](https://spacecorps.tech/blog/spacecorps-design-system-react-component-library.html), and [open-accounting-sweden](https://spacecorps.tech/blog/open-source-bookkeeping-sweden-self-hosted-rust.html) is a narrower, Swedish take on bookkeeping. The same team also builds the [SpaceCorps 2027 game](https://play.spacecorps.tech/blog/) and the [Space3d engine](https://space3d.dev/blog/); the [Space3d engine post](https://spacecorps.tech/blog/space3d-engine.html) covers the engine in detail.

## Read next on our other sites

-   [obop, the AI-first business platform](https://obop.dev/)
-   [obop blog](https://obop.dev/blog/)
-   [obop documentation](https://obop.dev/docs/)

## More from the blog

-   [obop: one business, one platform](https://spacecorps.tech/blog/obop.html)
-   [namecheap-cli: Namecheap Domains and DNS in Rust](https://spacecorps.tech/blog/namecheap-cli-domain-availability-dns-records-api-sandbox-rust.html)
-   [Deploy from the Terminal: Spaceship, Cloudflare, Sliplane](https://spacecorps.tech/blog/deploy-workflow-cloudflare-sliplane-spaceship.html)
-   [gh-issue-import: Bulk-Import GitHub Issues Safely](https://spacecorps.tech/blog/github-issue-importer-bulk-import-issues-yaml-json-rust-cli.html)

- [Loopia CLI: Manage Domains and DNS Records in Rust](https://spacecorps.tech/blog/loopia-cli-dns-records-rust.html)
- [Open-Source Bookkeeping for Swedish Companies (AB)](https://spacecorps.tech/blog/open-source-bookkeeping-sweden-self-hosted-rust.html)
