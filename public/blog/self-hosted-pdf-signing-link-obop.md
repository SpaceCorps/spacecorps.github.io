---
title: "Self-hosted PDF signing with a one-time link | SpaceCorps Blog"
description: "Get a PDF signed through a one-time link on your own obop instance: the steps, the evidence kept, the limits of a simple e-signature and what is untested."
canonical: "https://spacecorps.tech/blog/self-hosted-pdf-signing-link-obop.html"
date: "2026-12-30"
updated: "2026-12-30"
---

# Self-hosted PDF signing with a one-time link

SpaceCorps · 30 December 2026 · How-to

![A card for obop: Self-hosted PDF signing through a one-time link. Experimental: a simple electronic signature that does not prove who signed.](https://spacecorps.tech/blog/media/2026-12-30-obop-pdf-signing.webp)

*A card for obop: Self-hosted PDF signing through a one-time link. Experimental: a simple electronic signature that does not prove who signed.*

Self-hosted PDF signing keeps the file and the signature record on your own server. In [obop](https://github.com/SpaceCorps/obop), the open-source business platform from SpaceCorps, the Sign app sends a PDF to one person who has no account, through a link that works once. Before you plan around it, know its state: the design document marks it proposed and says it has not been run on a live instance.

## What does the signer see?

The signer opens a long random link, reads the PDF, types their full name, ticks "I have read and agree" and presses Sign. There is no account, no email, no cookie and no script on that page. [docs/SIGN.md](https://github.com/SpaceCorps/obop/blob/main/docs/SIGN.md) calls this a simple electronic signature.

The link is the only authentication. Anyone who holds it can sign with it, and the typed name is whatever they typed. So hand it over through a channel you trust, to the person you mean.

## How do you send a document?

The file starts in the Documents app, must be a PDF and can be at most 25 MiB.

1.  A person with the `sign.user` role creates a request with a title, the signer's name and the Document.
2.  They run `send_document`. obop takes the [SHA-256](https://www.rfc-editor.org/rfc/rfc6234) of the file and keeps an exact copy, so a later edit cannot change what was sent. If the file is replaced, signing stops and you start a new request.
3.  A person with `sign.manager` creates the signing link. It is shown once, only a hash of it is stored, and it lasts 14 days by default.
4.  You deliver the link yourself. obop sends no email.

![Diagram, not a screenshot: a draft request is sent with a SHA-256, a manager creates a one-time link, the signer signs and the evidence is logged](https://spacecorps.tech/blog/media/self-hosted-pdf-signing-link-obop-2.webp)

AI agents get less power here on purpose. An agent can only propose sending, a person approves, and an agent token cannot create or revoke a link.

## What evidence is kept, and what does it prove?

When the signer presses Sign, one atomic step marks the link used, marks the request signed and writes an entry to the security log. The record holds the typed name, the time by the server clock, the address reported by your proxy chain, the browser, the file hash and an id for the consent wording. The action `evidence_check` compares the request with the log entry.

![Diagram, not a screenshot, of what the signature record holds and what it cannot show, including who the signer really was](https://spacecorps.tech/blog/media/self-hosted-pdf-signing-link-obop-3.webp)

The limits matter more than the list:

-   It does not show who the person was.
-   It is not an advanced or qualified signature under [eIDAS](https://eur-lex.europa.eu/eli/reg/2014/910/oj), and it has no trusted timestamp.
-   It is not tamper-proof. An administrator, or anyone who can write the database, can change the record.
-   The consent wording is a draft for counsel, and the translations are machine-drafted and unreviewed.

The signed PDF is not modified. Once every request about a Document is signed, a manager can make a link to a signed copy: the exact file plus an added certificate page. That link works for 30 days and can be revoked.

Whether this is enough for your contract depends on the law that governs it. Ask a lawyer. The name, address and browser are personal data, so check how you would handle an erasure request under [GDPR Article 17](https://gdpr-info.eu/art-17-gdpr/).

## How do you set it up?

obop runs as one binary with PostgreSQL for deployments and SQLite locally. The [operator guide](https://github.com/SpaceCorps/obop/blob/main/docs/DEPLOY.md) covers running it, and [getting started](https://obop.dev/docs/getting-started/) covers installing apps. Sign depends on Documents:

```bash
obop modules install-from documents
obop modules install-from sign
```

Then check three things before a real person gets a link. Set `OBOP_PUBLIC_URL` to the external address, because the submit is accepted only from the page's own origin. Behind a proxy that appends the client address to [X-Forwarded-For](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/X-Forwarded-For), set `OBOP_TRUST_PROXY=1`, and never set it on an instance reachable without the proxy. Finally, send yourself a made-up PDF and read the recorded address.

Browser coverage is thin. The design document reports one manual test, in Chromium 152, and no test on a phone or behind a production proxy. Try your signers' browsers first.

## How does a hash tie the signature to the file?

A [secure hash](https://csrc.nist.gov/pubs/fips/180-4/upd1/final) is a short fingerprint that changes if the file changes. This explainer from Computerphile shows how it works. It is not an obop video.

[SHA: Secure Hashing Algorithm, by Computerphile](https://www.youtube-nocookie.com/embed/DMtFhACPnTY)

*SHA explained by Computerphile. It is a general explainer, not about obop.*

## Questions people ask

### Can it use DocuSeal instead?

There is a separate `sign_docuseal` package that sends a request to your own [DocuSeal](https://www.docuseal.com/) server. The [bridge document](https://github.com/SpaceCorps/obop/blob/main/docs/SIGN-DOCUSEAL.md) calls it experimental and tested against a local stand-in, not a live server. A DocuSeal event never marks a request signed by itself.

### Is it free to use?

The package is licensed [AGPL-3.0-only](https://www.gnu.org/licenses/agpl-3.0.html), and the [README](https://github.com/SpaceCorps/obop/blob/main/README.md) says there is no paid tier. You pay for your own server. If people use your modified version over a network, the licence requires you to offer them its source.

### What happens if a link leaks?

Revoke it and create another. The old link cannot be shown again, because it is not stored. A used link cannot be used a second time, and declining or expiring the request kills its links.

## Try it

Read the [obop repository](https://github.com/SpaceCorps/obop) and [SIGN.md](https://github.com/SpaceCorps/obop/blob/main/docs/SIGN.md), then look at the [Sign app page](https://obop.dev/apps/sign/) and obop's own [post on PDF signing](https://obop.dev/blog/sign-and-documents-pdf-signing/). For the wider platform, see our [introduction to obop](https://spacecorps.tech/blog/obop-open-source-business-platform-rust.html) and [time tracking to invoice](https://spacecorps.tech/blog/time-tracking-to-invoice-self-hosted-cli.html), another self-hosted bookkeeping job. The [package developer certificate](https://spacecorps.tech/blog/obop-certified-package-developer.html) is the next stop if you want to build apps for it. More from SpaceCorps is on [the blog](https://spacecorps.tech/blog/), and news about its game is on [play.spacecorps.tech](https://play.spacecorps.tech/blog/).

## More from the blog

-   [How to share one build queue across Linux workers](https://spacecorps.tech/blog/open-runner-linux-worker-pool.html)
-   [Headless game testing in Rust with Space3d](https://spacecorps.tech/blog/headless-game-testing-rust-space3d.html)
-   [Time tracking to invoice: a self-hosted CLI](https://spacecorps.tech/blog/time-tracking-to-invoice-self-hosted-cli.html)
-   [CLI tools for AI agents: exit codes and JSON errors](https://spacecorps.tech/blog/cli-tools-for-ai-agents-exit-codes-json-errors.html)

- [Windows 11 build machine setup with PowerShell](https://spacecorps.tech/blog/windows-11-build-machine-setup-powershell.html)
- [GPU particle system in Rust: Space3d and wgpu](https://spacecorps.tech/blog/gpu-particle-system-rust-wgpu-space3d.html)
