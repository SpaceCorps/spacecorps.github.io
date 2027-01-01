---
title: "Space Browser | Rust-native desktop browser developer preview"
description: "Download Space Browser v0.1.1 for Windows x64: a signed Rust-native developer preview with bounded static website rendering, approved update offers and an AI-first roadmap."
canonical: "https://spacecorps.tech/space-browser/"
updated: "2027-01-01"
---

# Space Browser

A browser built in Rust, with AI in mind.

A native browser project focused on efficient rendering, compact controls and explicit, permission-scoped automation. The second signed Windows developer preview adds static public-page navigation, bounded resource loading and verified future update offers. It is not a feature-complete web browser.

[Download for Windows](https://github.com/SpaceCorps/space-browser/releases/download/v0.1.1/space-browser-v0.1.1-windows-x64-setup.exe) [Portable ZIP](https://github.com/SpaceCorps/space-browser/releases/download/v0.1.1/space-browser-v0.1.1-windows-x64.zip)

v0.1.1 · Windows x64[All releases](https://github.com/SpaceCorps/space-browser/releases) [GitHub](https://github.com/SpaceCorps/space-browser)

![Actual Space Browser v0.1.1 local preview: compact tab strip and address bar above a rendered sample page.](https://spacecorps.tech/img/space-browser-v011.webp)

*Actual v0.1.1 preview · 1180 × 760 · local fixture*

Pre-alpha

## For developers, not daily browsing.

The v0.1.1 developer preview can render trusted local fixtures and bounded static public HTTP(S) pages. It is not a secure general-purpose browser. Remote JavaScript, forms, cookies, logins, downloads, arbitrary cross-origin resources, general Chrome extension compatibility and an untrusted-site OS sandbox are not available. Do not use it for personal accounts, payments, passwords or hostile websites.

## A bigger step forward in v0.1.1.

Keep the compact native tabs, history, address editing, scroll and zoom of the first preview, now with these additional foundations.

01 / Updates

### Verified update offers

Installed previews check official GitHub releases in the background. Press `Ctrl+Shift+U` to approve installation at a clean exit, postpone, skip or disable checks. Portable builds never install automatically.

02 / Engine

### Static page rendering

Explicitly opened public HTML and text pages can render with native Rust parsing, layout and painting. Approved same-origin stylesheets and PNG/JPEG/WebP images use bounded loading and CSS cache reuse; unsupported content stays inert.

03 / Foundations

### AI and extension groundwork

Bounded, approved local extension fixtures, isolated execution experiments and WebMCP/agent-control foundations are developing in the project. This is not yet a general Chrome extension engine or live arbitrary-page automation.

## The browser we are building.

These are engineering goals, not features of v0.1.1. Follow the repository for implementation progress.

01

### AI-first and permission-scoped

Semantic page inspection, WebMCP and explicit agent authorization, with safe navigation boundaries and auditable actions.

02

### Efficient by design

Profile real workloads, reduce memory duplication, reuse bounded caches and optimize measured hotspots for modern CPUs without unsupported speed claims.

03

### Web compatibility and isolation

Work toward standards coverage, independent rendering and extension foundations. Untrusted content must remain isolated before general-purpose browsing is encouraged.

## Try the developer preview.

Released 1 January 2027. Windows 10 version 2004 or later and Windows 11, x64 only. Both installer and portable executable are Authenticode-signed by SpaceCorps Technology AB. Verify the published SHA-256 checksums and signed provenance. If you have v0.1.0 installed, run the signed v0.1.1 Setup.exe once to upgrade in place; v0.1.0 has no updater. Future eligible previews can be offered by v0.1.1 after validating official checksums, signed product/version metadata, trusted publisher and timestamp. Never bypass signature failures.

[Windows installer](https://github.com/SpaceCorps/space-browser/releases/download/v0.1.1/space-browser-v0.1.1-windows-x64-setup.exe)[Portable ZIP](https://github.com/SpaceCorps/space-browser/releases/download/v0.1.1/space-browser-v0.1.1-windows-x64.zip)

[v0.1.1 release notes](https://github.com/SpaceCorps/space-browser/releases/tag/v0.1.1) [SHA-256 checksums](https://github.com/SpaceCorps/space-browser/releases/download/v0.1.1/SHA256SUMS) [Signed checksum bundle](https://github.com/SpaceCorps/space-browser/releases/download/v0.1.1/SHA256SUMS.sigstore.json) [Release provenance](https://github.com/SpaceCorps/space-browser/releases/download/v0.1.1/RELEASE-PROVENANCE.json) [Signed provenance bundle](https://github.com/SpaceCorps/space-browser/releases/download/v0.1.1/RELEASE-PROVENANCE.json.sigstore.json) [All GitHub releases](https://github.com/SpaceCorps/space-browser/releases) [Browse public source](https://github.com/SpaceCorps/space-browser)
