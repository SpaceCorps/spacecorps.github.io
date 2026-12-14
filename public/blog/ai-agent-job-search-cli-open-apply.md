---
title: "AI Agent Job Search CLI: open-apply for Claude Code"
description: "open-apply is a Rust CLI that lets an AI agent run a job search: find postings, prepare materials, record applications, triage replies. Pre-1.0, MIT licensed."
canonical: "https://spacecorps.tech/blog/ai-agent-job-search-cli-open-apply.html"
date: "2026-12-05"
updated: "2026-12-05"
---

# AI Agent Job Search CLI: open-apply for Claude Code

SpaceCorps · 5 December 2026 · CLI

![A card for open-apply: a CLI for running a job search with an AI agent, find postings, prepare materials, record applications, track replies, Rust, MIT](https://spacecorps.tech/blog/media/2026-12-05-open-apply.webp)

*A card for open-apply: a CLI for running a job search with an AI agent, find postings, prepare materials, record applications, track replies, Rust, MIT*

An AI agent can run most of a job search if it has somewhere reliable to keep the records. open-apply is that: a Rust command-line tool and agent interface from SpaceCorps that finds postings in public feeds, prepares materials per job, records every application and tracks whether and when employers answer. It is built so an agent such as Claude Code can drive it end to end, and so a person can read what it did. It is a pre-1.0 release, MIT licensed, and deliberately not an autopilot.

![The open-apply documentation site: the system of record for an agent-assisted job search, with the install command and three guarantees](https://spacecorps.tech/blog/media/ai-agent-job-search-cli-open-apply-2.webp)

The screenshot shows the project's [documentation site](https://spacecorps.github.io/open-apply/).

## What does open-apply actually do?

According to the [README](https://github.com/SpaceCorps/open-apply/blob/main/README.md), open-apply is the system of record for the search. Jobs, materials, applications and employer replies live in one local [SQLite](https://www.sqlite.org/) database (in WAL mode), with an append-only history of every status change. It does not apply for you: you or your agent apply in a browser, on LinkedIn, in a company applicant-tracking system or by email, and open-apply supplies the data for the form and records the result. Its [agent guide](https://github.com/SpaceCorps/open-apply/blob/main/docs/agent-guide.md) lays out who does what: the tool searches, queues, records and measures, while the human or agent chooses, fills in forms and sends.

## Where does it find jobs?

Only public sources, through their documented unauthenticated endpoints, with an honest `User-Agent`, time-outs and a per-host politeness delay: [Greenhouse](https://www.greenhouse.com/), [Lever](https://www.lever.co/) and [Ashby](https://www.ashbyhq.com/) boards, [RemoteOK](https://remoteok.com/), We Work Remotely and [Arbeitnow](https://www.arbeitnow.com/). You can also add one posting by URL: Greenhouse, Lever and Ashby links are read through their public JSON, and other pages through [schema.org JobPosting](https://schema.org/JobPosting) data when the page has it. LinkedIn, Indeed and similar links are tracked but never fetched, and the tool has no login, no form submission and no CAPTCHA handling.

## What does a session look like?

The README's quickstart is a real transcript from the release binary, with made-up companies. After `open-apply init` and a few `profile set` calls, you watch a feed, search it and save the results as leads:

```bash
open-apply source add arbeitnow
open-apply search --query python --limit 1 --save
open-apply prepare oa_ac9b7206
open-apply applied oa_ac9b7206 --via ats --note "cover letter v1"
```

`prepare` creates a workspace folder per job with `job.md`, `profile.json`, `answers.json` and an empty `cover-letter.md`. `open-apply next` returns the work queue together with the profile fields, saved screening answers and materials paths a form needs. The image below renders a few commands and error messages shown in the README.

![A terminal rendering of open-apply commands and outputs copied from the README: adding a source, preparing a job, and the conflict and daily-cap errors](https://spacecorps.tech/blog/media/ai-agent-job-search-cli-open-apply-3.webp)

## What stops it from mass-applying?

The guardrails are part of the product. A daily cap (25 by default), a per-company cooldown (90 days by default) and an optional requirement that materials exist are enforced at the point where an application is recorded. Recording the same application twice is refused with a `conflict` error, and applying past the cap fails with a `guardrail` error, as in the image above. `--force` overrides a guardrail and leaves a mark in the history. The README's own hint is the point: do not mass-apply; pick a better-fitting role.

## How does it handle replies and follow-ups?

You pipe an employer email into `open-apply triage`. A rule-based classifier labels it (acknowledgement, screening, interview, assessment, offer, rejection or noise), matches it to an application, and with `--apply` records the event and advances the status. Without `--apply` it is a dry run. Then `followups` lists applications due a polite nudge, `stale --mark` marks unanswered ones as ghosted, and `stats` reports the funnel, the response rate, the median days to a first response, and breakdowns by source and channel. Job descriptions and emails are always echoed between explicit delimiters, and nothing in them is ever executed, which matters when the text comes from strangers.

## How do I use it with Claude Code?

Install the binary with `cargo install --git https://github.com/SpaceCorps/open-apply --locked`, or download a release archive for macOS, Linux or Windows. The latest build is [v0.1.0](https://github.com/SpaceCorps/open-apply/releases/tag/v0.1.0), a pre-release, and the README says the interface may still change before 1.0. Then run `open-apply skill install`, which writes a skill file to `~/.claude/skills/open-apply/SKILL.md`; `open-apply agent-readme` prints the same manual. If skills are new to you, this Anthropic video explains them, and the [Claude Code skills documentation](https://docs.claude.com/en/docs/claude-code/skills) covers the file format.

[Claude Agent Skills Explained, by Anthropic](https://www.youtube-nocookie.com/embed/fOxC44g8vig)

*Claude Agent Skills Explained, by Anthropic. Background on the skill mechanism open-apply installs into.*

## Questions people ask

### Does open-apply apply to jobs for me?

No. The README states that it does not. Your agent or you apply in a browser, and open-apply records the result and enforces the limits.

### Is my data sent anywhere?

The database, profile and workspaces live locally in `$OPEN_APPLY_HOME` or `~/.open-apply`. The only network calls are to the public job feeds you ask it to query. The data model is documented in [docs/schema.md](https://github.com/SpaceCorps/open-apply/blob/main/docs/schema.md).

### Is it ready to rely on?

It is a 0.1.0 pre-release. Output uses stable exit codes (1 internal, 2 usage, 3 not found, 4 validation, 5 network, 6 guardrail, 7 conflict) per the agent guide, but the interface can still change before 1.0.

## Try it

Read the [repository](https://github.com/SpaceCorps/open-apply) and the [project site](https://spacecorps.github.io/open-apply/). The same command-line conventions run through our [Gmail CLI](https://spacecorps.tech/blog/gmail-cli-rust-search-drafts-ai-agents.html), which a reply-reading agent could use alongside this one, and the [Claude Sessions CLI](https://spacecorps.tech/blog/transfer-claude-code-sessions-between-accounts.html). For the rest of SpaceCorps, see the [game blog](https://play.spacecorps.tech/blog/), the [engine blog](https://space3d.dev/blog/) and our [2027 post](https://spacecorps.tech/blog/spacecorps-2027.html).

## More from the blog

-   [namecheap-cli: Namecheap Domains and DNS in Rust](https://spacecorps.tech/blog/namecheap-cli-domain-availability-dns-records-api-sandbox-rust.html)
-   [gh-issue-import: Bulk-Import GitHub Issues Safely](https://spacecorps.tech/blog/github-issue-importer-bulk-import-issues-yaml-json-rust-cli.html)
-   [brainwares: Agent Memory That Flags Stale Code](https://spacecorps.tech/blog/brainwares-markdown-memory-vault-outdated-code-rust-cli.html)
-   [open-browser: Give AI Agents a Real Logged-in Chrome](https://spacecorps.tech/blog/open-browser-agentic-browser-automation-chrome-rust-cli.html)

- [Open-Source Bookkeeping for Swedish Companies (AB)](https://spacecorps.tech/blog/open-source-bookkeeping-sweden-self-hosted-rust.html)
- [open-glass: Apple Glass UI for the Web in React and Rust](https://spacecorps.tech/blog/open-glass-apple-glass-ui-react-rust-webgl2.html)
