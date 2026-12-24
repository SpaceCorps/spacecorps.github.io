---
title: "open-certify: Verifiable Certificates for LinkedIn"
description: "A self-hosted Rust service that issues signed Open Badges 3.0 certificates with a public verification page and a one-click Add to LinkedIn button."
canonical: "https://spacecorps.tech/blog/open-certify-open-badges-linkedin-certificates-rust.html"
date: "2026-12-07"
updated: "2026-12-07"
---

# open-certify: Verifiable Certificates for LinkedIn

SpaceCorps · 7 December 2026 · Open source

![A card for open-certify: a self-hostable certificate issuer in Rust with signed Open Badges 3.0 credentials and Add to LinkedIn, MIT licensed](https://spacecorps.tech/blog/media/2026-12-07-open-certify.webp)

*A card for open-certify: a self-hostable certificate issuer in Rust with signed Open Badges 3.0 credentials and Add to LinkedIn, MIT licensed*

open-certify is a small, self-hostable certificate issuer written in Rust. You define certification programs, issue certificates to people, and each certificate gets a public verification page and an **Add to LinkedIn profile** button. Every certificate is a signed [Open Badges 3.0](https://www.imsglobal.org/spec/ob/v3p0/) credential, so anyone can check it without trusting the page that shows it. The source is [SpaceCorps/open-certify](https://github.com/SpaceCorps/open-certify), MIT licensed, and SpaceCorps runs its own certifications on it at [open-certify.sliplane.app](https://open-certify.sliplane.app/).

![A real certificate page served by open-certify, with its status, credential ID, evidence link and the Add to LinkedIn button](https://spacecorps.tech/blog/media/open-certify-open-badges-linkedin-certificates-rust-2.webp)

This is a screenshot of a live certificate page, [SC-BHZY-D3ZR](https://open-certify.sliplane.app/c/SC-BHZY-D3ZR), not a mock-up.

## How does a certificate get onto a LinkedIn profile?

LinkedIn has no API that lets a third party write a certification into someone's profile. What it does offer is the [Add to Profile](https://addtoprofile.linkedin.com/) link: a URL that opens the member's own profile with the *Licenses & certifications* form already filled in. open-certify builds that link for every valid certificate, with the certification name, the issuing organization, the issue and expiry month, the credential ID and the credential URL. The member opens it while signed in and clicks **Save**. Nobody else can add it for them, and that is the point: the person decides what goes on their profile.

The credential URL is the certificate's own page, so whoever clicks it from the profile sees the live status, not a copy. You need no LinkedIn developer app and no review. If you set `LINKEDIN_ORG_ID` to your company page's numeric id, the certification is linked to the page and shows its logo; without it LinkedIn shows the organization name as text.

## What makes the certificate verifiable?

Each certificate is an Open Badges 3.0 credential, which follows the W3C [Verifiable Credentials Data Model 2.0](https://www.w3.org/TR/vc-data-model-2.0/). open-certify signs it as a compact JWS ("VC-JWT", as in [VC-JOSE-COSE](https://www.w3.org/TR/vc-jose-cose/)) with an Ed25519 key, the [EdDSA](https://www.rfc-editor.org/rfc/rfc8032) scheme. The public key is published as a JWKS at [/.well-known/jwks.json](https://open-certify.sliplane.app/.well-known/jwks.json), so any JOSE library can check a credential offline. `POST /api/verify` does the same on the server and, if the credential was issued there, also reports revocation and expiry.

The recipient's email is never shown publicly. Inside the credential it appears only as a salted SHA-256 hash, which lets the holder prove the badge is theirs without publishing the address. The [README](https://github.com/SpaceCorps/open-certify/blob/main/README.md) lists the public endpoints: the program pages, the certificate page, the credential as JSON and as a JWT, the issuer profile and the key.

## How do I issue a certificate?

The simplest way is the admin page at `/admin`: paste the admin token, pick the certification, type the recipient's name, and it returns the certificate link, the LinkedIn link and a message ready to send. It also lists issued certificates and revokes them. Scripts can use the API, as the README shows:

```sh
curl -X POST http://localhost:8080/api/certificates \
  -H "Authorization: Bearer $ADMIN_TOKEN" -H "Content-Type: application/json" \
  -d '{"program":"obop-package-developer","recipient_name":"Ada Lovelace","recipient_email":"ada@example.com"}'
```

The response carries `url` and `linkedin_add_url`. Programs are plain JSON with a title, description, skills, the criteria for earning it and an optional validity in months; [programs.example.json](https://github.com/SpaceCorps/open-certify/blob/main/programs.example.json) holds the two SpaceCorps programs, and `PROGRAMS_FILE` loads such a file at startup so the definitions can live in git. Revoking is one call or one button, and the page and the LinkedIn button follow at once.

## How do I host it?

open-certify is one binary with SQLite storage and no other services. Configuration is environment variables: `PUBLIC_URL`, `ADMIN_TOKEN`, `SIGNING_KEY`, `ISSUER_NAME` and a few optional ones. Two of them deserve care. `PUBLIC_URL` is signed into every credential, so set the final domain before you issue anything. `SIGNING_KEY` is the Ed25519 seed; back it up, because without it no certificate you issued can be verified again.

The repository has a [Dockerfile](https://github.com/SpaceCorps/open-certify/blob/main/Dockerfile) and the README has a [Sliplane](https://sliplane.io) recipe: a volume at `/data`, port 8080 and the health check at `/healthz`. That is how the SpaceCorps instance runs, deployed with the [Sliplane CLI](https://spacecorps.tech/blog/sliplane-cli-deploy-services-postgres-rust.html). Releases are cut by a [release workflow](https://github.com/SpaceCorps/open-certify/blob/main/.github/workflows/release.yml) that builds binaries for Linux, macOS and Windows with checksums and provenance attestations, and a container image at `ghcr.io/spacecorps/open-certify`.

## Who is it for, and what are the limits?

It suits a company, a course or a community that wants to hand out certificates people can show on LinkedIn and that others can check, without a hosted badge platform. SpaceCorps uses it for the [obop Certified Package Developer](https://spacecorps.tech/blog/obop-certified-package-developer.html) certification, which is tied to [obop](https://spacecorps.tech/blog/obop-open-source-business-platform-rust.html), our open-source business platform.

Be clear about what it is not. It is version 0.1, with one signing key at a time: rotating the key means older credentials no longer verify against the published key. It has one admin token, not user accounts. LinkedIn itself does not check the signature; it stores the fields and the link, and the verification happens on the certificate page. The issuer decides who earns a certificate; open-certify records and signs that decision.

## Questions people ask

### Do recipients need an account?

No. They open the certificate page or the LinkedIn link. Only the issuer uses a token.

### Can I verify a certificate without your server?

Yes. Fetch the public key from `/.well-known/jwks.json` and check the VC-JWT with any EdDSA-capable JOSE library. The server adds the revocation and expiry status.

### Can I run it for my own organization?

Yes. It is MIT licensed. Set `ISSUER_NAME`, your own programs and your own domain in `PUBLIC_URL`.

## Try it

Read the [repository](https://github.com/SpaceCorps/open-certify) and its [README](https://github.com/SpaceCorps/open-certify/blob/main/README.md), look at the [SpaceCorps certifications](https://open-certify.sliplane.app/), and see the [obop certification](https://spacecorps.tech/blog/obop-certified-package-developer.html) it issues. More from SpaceCorps: the [game blog](https://play.spacecorps.tech/blog/) and the [engine blog](https://space3d.dev/blog/).

## More from the blog

-   [Most Active GitHub Developers by Country, Without a Cap](https://spacecorps.tech/blog/most-active-github-developers-by-country-real-commits.html)
-   [Rutsa: A Mileage Log With Trips Kept on Your Phone](https://spacecorps.tech/blog/rutsa-mileage-log-app-encrypted-trips-on-phone.html)
-   [Gilect: React WebGL Glass UI, Mirror Pattern](https://spacecorps.tech/blog/gilect-react-webgl-glass-ui-mirror-pattern-three-fiber.html)
-   [Web Demo Generator: Patchnote Demo Videos (Archived)](https://spacecorps.tech/blog/web-demo-generator-playwright-patchnote-demo-videos.html)

- [obop Certified Package Developer: How to Earn It](https://spacecorps.tech/blog/obop-certified-package-developer.html)
- [Reddit CLI: Search and Scrape Reddit from Rust](https://spacecorps.tech/blog/reddit-cli-search-scrape-reddit-from-terminal.html)
