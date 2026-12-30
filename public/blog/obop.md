---
title: "obop: one business, one platform | SpaceCorps Blog"
description: "obop is SpaceCorps' open-source business platform in the making: CRM, sales and invoicing on one data model, with REST, OpenAPI and MCP for people and AI agents."
canonical: "https://spacecorps.tech/blog/obop.html"
date: "2026-10-16"
updated: "2026-12-30"
---

# obop: one business, one platform

SpaceCorps · 16 October 2026 · Product

obop is a business platform we are building to be open source: CRM, sales, invoicing, contacts and more on one data model, with the permissions and privacy to trust both people and AI agents. It is early code. Since [v0.2.5](https://github.com/SpaceCorps/obop/releases/tag/v0.2.5) the source is public under AGPL-3.0-only at [github.com/SpaceCorps/obop](https://github.com/SpaceCorps/obop), and the project site is [obop.dev](https://obop.dev). A hosted service is planned, not offered yet.

[Video](https://spacecorps.tech/blog/media/obop-teaser.mp4)

*25-second teaser. UI shots are the real backoffice running locally with demo data.*

## What it is

Sales, purchasing, stock, invoicing, accounting and more as modules on one shared data model, so there is one record of every customer, product and euro. Odoo is our functional reference; obop re-implements its concepts clean-room, and changes the parts its users complain about most: one open edition, a free generated API, and upgrades that are a product feature.

## Built for people and agents

-   **One command layer:** REST, MCP and the CLI all go through the same dispatcher, so permissions, masking and approvals apply identically everywhere.
-   **Generated API:** REST with OpenAPI and an MCP server for every model, on every plan.
-   **Scoped agent tokens:** a token can only narrow what its owner may do; personal data is masked (or hidden) by default when an agent reads it.
-   **Agents draft, humans post:** actions that matter can require approval.

## Simple to run

The backend is Rust and the frontend is built with Vite+. Locally it runs on SQLite; for deployment it is one binary plus PostgreSQL. Business logic ships as installable declarative packages, and the backoffice renders itself from the model metadata, including a Customize app for themes, apps and modules.

**Where it stands.** obop is early code, not a finished Odoo replacement. It starts with a fraction of Odoo's breadth (contacts, products, CRM, sales and invoicing today), and we make no speed claims until we have a benchmark to show.

## Try it

Read more at [obop.dev](https://obop.dev) or browse the [source](https://github.com/SpaceCorps/obop).

## Read next on our other sites

-   [obop, the AI-first business platform](https://obop.dev/)
-   [obop blog](https://obop.dev/blog/)
-   [obop documentation](https://obop.dev/docs/)

## More from the blog

-   [obop: An Open-Source Business Platform in Rust](https://spacecorps.tech/blog/obop-open-source-business-platform-rust.html)
-   [What we shipped in December 2026](https://spacecorps.tech/blog/spacecorps-monthly-december-2026.html)
-   [Windows 11 build machine setup with PowerShell](https://spacecorps.tech/blog/windows-11-build-machine-setup-powershell.html)
-   [Search visibility tracker: a Rust CLI for SEO checks](https://spacecorps.tech/blog/search-visibility-tracker-cli-rust-seo-audit.html)

- [47,000× faster electron emission: spaceemit vs GETELEC](https://spacecorps.tech/blog/getelec-spaceemit.html)
- [Space3d: a Rust 3D engine built for AI agents](https://spacecorps.tech/blog/space3d-engine.html)
