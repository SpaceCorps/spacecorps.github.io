---
title: "obop: one business, one platform | SpaceCorps Blog"
description: "obop is SpaceCorps' open-source business platform in the making: CRM, sales and invoicing on one data model, with REST, OpenAPI and MCP for people and AI agents."
canonical: "https://spacecorps.tech/blog/obop.html"
date: "2026-10-16"
updated: "2027-01-01"
---

# obop: one business, one platform

SpaceCorps · 16 October 2026 · Product

obop is our open-source business platform. CRM, sales, invoicing and contacts share one data model, with permissions for people and AI agents. It is early code. Since [v0.2.5](https://github.com/SpaceCorps/obop/releases/tag/v0.2.5) the source is public under AGPL-3.0-only at [github.com/SpaceCorps/obop](https://github.com/SpaceCorps/obop), and the project site is [obop.dev](https://obop.dev). You can try obop free for 14 days with sample data. Paid hosting is planned.

[Video](https://spacecorps.tech/blog/media/obop-teaser.mp4)

*Our original 25-second preview, recorded before the redesign with sample data.*

**1 January 2027.** How would a bookshop fill an order for twelve copies of a novel by Friday? In [obop has a new look: what we changed in two days](https://obop.dev/blog/obop-new-look/), follow the order from the stockroom to the till and see how choosing an industry sets up your trial. The article includes a 35-second video comparing the old and new screens.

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

-   [Space Browser: a web browser written in Rust](https://spacecorps.tech/blog/space-browser-rust-web-browser-developer-preview.html)
-   [obop: An Open-Source Business Platform in Rust](https://spacecorps.tech/blog/obop-open-source-business-platform-rust.html)
-   [Osmos Simulator: a cat game built on Space3d](https://spacecorps.tech/blog/osmos-simulator-cat-game-space3d.html)
-   [Rust dedicated game server with Space3d](https://spacecorps.tech/blog/rust-dedicated-game-server-space3d.html)

- [47,000× faster electron emission: spaceemit vs GETELEC](https://spacecorps.tech/blog/getelec-spaceemit.html)
- [Space3d: a Rust 3D engine built for AI agents](https://spacecorps.tech/blog/space3d-engine.html)
