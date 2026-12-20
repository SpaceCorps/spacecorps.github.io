---
title: "obop Certified Package Developer: How to Earn It"
description: "What the obop Certified Package Developer certificate proves, the five things your obop package must do to earn it, and how anyone can verify it."
canonical: "https://spacecorps.tech/blog/obop-certified-package-developer.html"
date: "2026-12-07"
updated: "2026-12-07"
---

# obop Certified Package Developer: How to Earn It

SpaceCorps · 7 December 2026 · Certification

![A card for the obop Certified Package Developer certification: one model, the same commands over CLI, REST and MCP, a rehearsed migration and agent approvals](https://spacecorps.tech/blog/media/2026-12-07-obop-certification.webp)

*A card for the obop Certified Package Developer certification: one model, the same commands over CLI, REST and MCP, a rehearsed migration and agent approvals*

The obop Certified Package Developer certification is SpaceCorps' first certificate for developers. It says one concrete thing: the holder built and published a working package for [obop](https://obop.dev/), our open-source business platform in Rust, and a SpaceCorps reviewer ran it. It is issued with [open-certify](https://spacecorps.tech/blog/open-certify-open-badges-linkedin-certificates-rust.html), so every certificate has a public page, a signed credential and an Add to LinkedIn button.

![The program page of the obop Certified Package Developer certification, with its skills and the five criteria](https://spacecorps.tech/blog/media/obop-certified-package-developer-2.webp)

This is a screenshot of the live [program page](https://open-certify.sliplane.app/programs/obop-package-developer).

## Why certify obop package developers?

obop is meant to grow through packages. Its [README](https://github.com/SpaceCorps/obop/blob/main/README.md) describes an installable package system, a free plugin registry that lists only plugins under an OSI-approved licence, and one command catalogue that the `obop` CLI, the REST API and MCP all share. A package is where a developer's work meets all of that at once: a data model, its commands, a migration, and the rules for what an AI agent may do on its own.

A certificate that only asks for course hours would say little. This one asks for a package that runs, so the person reading a LinkedIn profile knows the holder has shipped something on obop that a reviewer could install and use.

## What does the package have to do?

The criteria are on the [program page](https://open-certify.sliplane.app/programs/obop-package-developer) and in [programs.example.json](https://github.com/SpaceCorps/open-certify/blob/main/programs.example.json). Build and publish one obop package that:

1.  Installs with the obop package system and adds at least one model with its own commands, callable the same way from `obop call`, from REST at `/api/<model>/<command>`, and over MCP.
2.  Ships a schema migration that passes `obop migrate plan` and `obop migrate rehearse`.
3.  Marks at least one consequential action as approval-required, and shows an agent drafting it over MCP with a scoped agent token while a person approves it in the back office.
4.  Has tests that pass in CI with the obop test kit.
5.  Is published under an OSI-approved licence, in the obop plugin registry or merged into SpaceCorps/obop.

A SpaceCorps reviewer checks the package and runs it before the certificate is issued. The certificate is valid for 12 months, then renewable, because obop is below version 1.0 and moves quickly.

## Where do I learn each part?

Each criterion maps to obop documentation that exists today. The command model and the CLI, REST and MCP parity are in the [CLI specification](https://github.com/SpaceCorps/obop/blob/main/docs/spec/cli.md). Approvals are described in the [agent approvals guide](https://obop.dev/docs/agents/approvals.md): deletes and the actions a module marks return HTTP 202 `approval_required` with a plan id and change nothing until a person approves. Agents connect over MCP as the [MCP set-up guide](https://obop.dev/docs/agents/mcp.md) shows, with a token that can only narrow its owner's permissions. Building and testing a package of your own, including the test kit and its fixture, is covered in [CUSTOMER-BUILDS.md](https://github.com/SpaceCorps/obop/blob/main/docs/CUSTOMER-BUILDS.md), and running an instance in [DEPLOY.md](https://github.com/SpaceCorps/obop/blob/main/docs/DEPLOY.md).

Be aware of where obop stands. Its README calls it early code: the kernel, the package system and a few modules exist, while accounting with tax, German e-invoicing and stock are mostly specifications. Pick a package that fits what is built, and read our [obop overview](https://spacecorps.tech/blog/obop-open-source-business-platform-rust.html) first.

## What skills does it show?

The certificate lists six skills, and they are what LinkedIn and the certificate page display: obop packages, Rust, CLI, REST and MCP command design, database migrations, agent approvals and data masking, and testing and CI. The data-masking part comes from obop's agent rules: personal data reaches an agent as placeholders, and financial and HR fields are withheld. A package that respects those rules is one a business can let an agent near.

## How is a certificate checked?

Every certificate has a page such as [SC-BHZY-D3ZR](https://open-certify.sliplane.app/c/SC-BHZY-D3ZR) that shows the holder, the dates, the evidence link and whether it is valid, expired or revoked. The same page links the signed Open Badges 3.0 credential, and the issuer's public key is at [/.well-known/jwks.json](https://open-certify.sliplane.app/.well-known/jwks.json), so the signature can be checked against the [W3C Verifiable Credentials](https://www.w3.org/TR/vc-data-model-2.0/) model without trusting our page. When a holder adds the certification to LinkedIn, the credential URL on their profile points back to that page.

## What happens after 12 months?

The certificate carries its expiry date in three places: on its page, in the signed credential as `validUntil`, and on LinkedIn, because the Add to LinkedIn link fills in the expiration month and year. When the date passes, the page switches from valid to expired and the Add to LinkedIn button disappears, while the record and the signature stay intact, so the history remains checkable. The program page calls the certificate renewable, and renewing means a reviewer looks at current work on the obop version of that time and a new certificate is issued with a new ID.

The short validity is deliberate. obop's README promises an upgrade path and a deprecation window before 1.0, but commands, packages and migrations will still change on the way there. A certificate from a year ago says what someone could do then; a renewed one says they kept up. If a certificate was issued by mistake, it can be revoked, and its page then says so publicly with the reason.

## Questions people ask

### Does it cost anything?

The program page lists no fee, and obop and open-certify are both free software. The certificate is awarded after review.

### What counts as evidence?

A link to the published package: its entry in the obop plugin registry or the merged pull request in [SpaceCorps/obop](https://github.com/SpaceCorps/obop). It appears on the certificate page.

### Is there a certification for AI work?

There is a second program, SpaceCorps Certified Forward-Deployed AI Engineer, listed on the [certifications page](https://open-certify.sliplane.app/). Its criteria are on its own program page.

## Try it

Start with [obop.dev](https://obop.dev/) and the [obop repository](https://github.com/SpaceCorps/obop), build your package, and send the link through the [contact page](https://spacecorps.tech/contact.html) for review. The certificates are issued with [open-certify](https://github.com/SpaceCorps/open-certify). More from SpaceCorps: the [game blog](https://play.spacecorps.tech/blog/) and the [engine blog](https://space3d.dev/blog/).

## Read next on our other sites

-   [obop, the AI-first business platform](https://obop.dev/)
-   [obop blog](https://obop.dev/blog/)
-   [obop documentation](https://obop.dev/docs/)

## More from the blog

-   [Tic CLI: Swedish Company Lookup from the Terminal](https://spacecorps.tech/blog/tic-cli-swedish-company-lookup-beneficial-owners-rust-ai-agents.html)
-   [Gilect: React WebGL Glass UI, Mirror Pattern](https://spacecorps.tech/blog/gilect-react-webgl-glass-ui-mirror-pattern-three-fiber.html)
-   [Accessible React Forms: Field, Password, Time Input](https://spacecorps.tech/blog/react-accessible-forms-field-password-time-input-spacecorps.html)
-   [React Chart Components: SpaceCorps Design System](https://spacecorps.tech/blog/react-charts-area-bar-sankey-gauge-spacecorps-components.html)

- [Sliplane CLI: Deploy Services and Postgres in Rust](https://spacecorps.tech/blog/sliplane-cli-deploy-services-postgres-rust.html)
- [open-certify: Verifiable Certificates for LinkedIn](https://spacecorps.tech/blog/open-certify-open-badges-linkedin-certificates-rust.html)
