---
title: "gh-issue-import: Bulk-Import GitHub Issues Safely"
description: "gh-issue-import bulk-imports GitHub issues from YAML or JSON with validation, dry runs and an import log so re-running never duplicates. Rust CLI, MIT, v1.0.0."
canonical: "https://spacecorps.tech/blog/github-issue-importer-bulk-import-issues-yaml-json-rust-cli.html"
date: "2026-12-13"
updated: "2026-12-13"
---

# gh-issue-import: Bulk-Import GitHub Issues Safely

SpaceCorps · 13 December 2026 · CLI

![A card for Github-Issue-Importer: import issues from YAML or JSON into GitHub repositories idempotently, validate first, dry-run, then re-run safely. Native Rust CLI, MIT, v1.0.0](https://spacecorps.tech/blog/media/2026-12-13-github-issue-importer.webp)

*A card for Github-Issue-Importer: import issues from YAML or JSON into GitHub repositories idempotently, validate first, dry-run, then re-run safely. Native Rust CLI, MIT, v1.0.0*

gh-issue-import is a Rust command-line tool that imports GitHub issues in bulk from a YAML or JSON file, and it is built so that running the same import twice does not create duplicates. If you plan a backlog in a file, review it in a pull request and then want it in a repository, this is the workflow it targets. This post follows the [repository README](https://github.com/SpaceCorps/Github-Issue-Importer/blob/main/README.md) through validation, dry runs, the import log, accounts and the agent-facing error contract. It is at version 1.0.0, with prebuilt binaries.

## What does gh-issue-import do?

The README calls it a native command-line tool and agent interface for importing and synchronizing issues from YAML or JSON files into GitHub repositories, with idempotency tracking. It supports titles, markdown bodies, labels, milestones (resolved by name or number) and assignees. It was ported to Rust Edition 2024 under SpaceCorps from a prototype by Niels Bosma, [nielsbosma/GithubIssueImporter](https://github.com/nielsbosma/GithubIssueImporter). The project has a [documentation site](https://spacecorps.github.io/Github-Issue-Importer/) and the [v1.0.0 release](https://github.com/SpaceCorps/Github-Issue-Importer/releases/tag/v1.0.0), published on 24 September 2026.

Install with Cargo, or download a binary for macOS (Apple Silicon or Intel), Linux (x86\_64 or aarch64, musl static) or Windows x64 from the releases page:

```bash
cargo install --git https://github.com/SpaceCorps/Github-Issue-Importer --locked
```

![The project's own social card for gh-issue-import, showing its commands and version 1.0.0](https://spacecorps.tech/blog/media/github-issue-importer-bulk-import-issues-yaml-json-rust-cli-2.webp)

The image above is the project's own `og-image.png` from its docs folder, a promotional card and not a live screenshot.

## What does an issues file look like?

Either an object with an `issues` list or a top-level list. The README's example:

```yaml
issues:
  - title: "Support dark mode in web UI"
    body: "Provide user-configurable dark theme toggle in navigation bar."
    labels:
      - "enhancement"
      - "ui"
    milestone: "v1.0"
    assignees:
      - "octocat"
  - title: "Fix API rate limit backoff jitter"
    body: "Implement exponential backoff with full jitter on HTTP 429."
    labels:
      - "bug"
```

The fields map to what GitHub's [issues API](https://docs.github.com/en/rest/issues/issues) accepts. The repository also ships an [example issues file](https://github.com/SpaceCorps/Github-Issue-Importer/blob/main/example.issues.yaml). If you want background on the milestones and labels these fields refer to, GitHub's guide to [labels and milestones](https://docs.github.com/en/issues/using-labels-and-milestones-to-track-work) covers them, and here is a third-party video on creating milestones, not about this tool:

[How to Create Milestones in Github (Full Guide 2026), by JOSHUA](https://www.youtube-nocookie.com/embed/FTJJdsQdV8U)

*How to Create Milestones in Github (Full Guide 2026), by JOSHUA. A third-party video, not about gh-issue-import.*

## How do you validate and preview an import?

Validation checks syntax, required fields and that milestones exist, without creating anything. Then `--dry-run` previews the import:

```bash
gh-issue-import validate -f issues.yaml
gh-issue-import validate -f issues.yaml --repo owner/repo -a work

gh-issue-import import issues.yaml --repo owner/repo -a work --dry-run
gh-issue-import import issues.yaml --repo owner/repo -a work
```

![A diagram of the safe import order, validate then dry run then import, with the import log making a re-run skip finished issues, drawn for this article](https://spacecorps.tech/blog/media/github-issue-importer-bulk-import-issues-yaml-json-rust-cli-3.webp)

The diagram is drawn for this article from the README and is not a screenshot.

## Why is re-running safe?

State is tracked in `import-log.json`. The README says this prevents duplicate issue creation even if an import is interrupted or run again, and that re-running the same command skips issues already imported. That matters for large files: if the network drops halfway through, you run the identical command and it continues instead of starting over. The README does not describe how matching works beyond the log, so keep the log file with the issues file and do not delete it between runs.

## How do accounts and tokens work?

Mutating commands require `--account <name>` (short `-a`). The README presents this as protection against creating issues in an organisation you did not intend, and the exit code `7` (`no_account`) is what you get if you leave it out. Tokens are GitHub personal access tokens, as the [authentication guide](https://spacecorps.github.io/Github-Issue-Importer/auth.md) explains: classic tokens with `repo` scope or fine-grained repository tokens, stored in the OS keystore (macOS Keychain, Linux Secret Service, Windows DPAPI) rather than a config file.

```bash
gh-issue-import login            # interactive, account "default"
gh-issue-import login work       # named account
echo "$GITHUB_TOKEN" | gh-issue-import login ci --api-key-stdin
```

Other commands are `me` (who the token belongs to), `accounts list --check`, `accounts test <name>` (connectivity and identity drift) and `accounts remove <name> --yes`.

## How does it work with AI agents and CI?

Pass `--json` for structured output and start with `gh-issue-import agent-readme --json`, the built-in manual. Failures print a JSON envelope on stderr with `error`, `code`, `detail` and `remediation`, and exit codes are stable: `0` ok, `1` error, `2` network, `3` auth\_required, `4` not\_found, `5` rate\_limited, `6` invalid\_input, `7` no\_account. The project publishes an [llms.txt](https://spacecorps.github.io/Github-Issue-Importer/llms.txt) and an [AGENTS.md](https://github.com/SpaceCorps/Github-Issue-Importer/blob/main/AGENTS.md) architecture guide. For other SpaceCorps CLIs built the same way, see the [Sliplane CLI post](https://spacecorps.tech/blog/sliplane-cli-deploy-services-postgres-rust.html), the [Gmail-Cli post](https://spacecorps.tech/blog/gmail-cli-rust-search-drafts-ai-agents.html) and [open-apply](https://spacecorps.tech/blog/ai-agent-job-search-cli-open-apply.html).

## Questions people ask

### Will importing twice create duplicate issues?

The README says no: `import-log.json` tracks what was imported and a re-run skips those issues.

### Does it need the GitHub CLI?

The README does not say it does. It talks to the GitHub REST API with a personal access token that you store with `gh-issue-import login`.

### What is the licence and is there a cost?

It is released under the [MIT License](https://github.com/SpaceCorps/Github-Issue-Importer/blob/main/LICENSE). A pricing and licensing page exists in the docs.

## Try it

Install the binary, run `gh-issue-import login`, write a small `issues.yaml`, then `validate`, `--dry-run` and import. The code is in the [Github-Issue-Importer repository](https://github.com/SpaceCorps/Github-Issue-Importer). More SpaceCorps writing is on the [game blog](https://play.spacecorps.tech/blog/) and the [engine blog](https://space3d.dev/blog/).

## More from the blog

-   [namecheap-cli: Namecheap Domains and DNS in Rust](https://spacecorps.tech/blog/namecheap-cli-domain-availability-dns-records-api-sandbox-rust.html)
-   [open-browser: Give AI Agents a Real Logged-in Chrome](https://spacecorps.tech/blog/open-browser-agentic-browser-automation-chrome-rust-cli.html)
-   [open-agents: One CLI for Claude, Codex and Gemini](https://spacecorps.tech/blog/open-agents-cli-promptware-memory-claude-codex-gemini.html)
-   [TikTok CLI: Scrape TikTok Profiles and Hashtags in Rust](https://spacecorps.tech/blog/tiktok-cli-scrape-tiktok-profiles-hashtags-rust.html)

- [brainwares: Agent Memory That Flags Stale Code](https://spacecorps.tech/blog/brainwares-markdown-memory-vault-outdated-code-rust-cli.html)
- [Deploy from the Terminal: Spaceship, Cloudflare, Sliplane](https://spacecorps.tech/blog/deploy-workflow-cloudflare-sliplane-spaceship.html)
