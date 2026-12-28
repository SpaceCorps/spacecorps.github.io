---
title: "CLI tools for AI agents: exit codes and JSON errors"
description: "How SpaceCorps CLI tools are built for AI agents: shared exit codes 0 to 7, error envelopes, JSON output, explicit accounts and a built-in manual."
canonical: "https://spacecorps.tech/blog/cli-tools-for-ai-agents-exit-codes-json-errors.html"
date: "2026-12-27"
updated: "2026-12-27"
---

# CLI tools for AI agents: exit codes and JSON errors

SpaceCorps · 27 December 2026 · How-to

![A card for Gmail-Cli: Ten SpaceCorps command line tools publish the same exit codes, 0 to 7, plus structured error envelopes and JSON output.](https://spacecorps.tech/blog/media/2026-12-27-cli-agent-conventions.webp)

*A card for Gmail-Cli: Ten SpaceCorps command line tools publish the same exit codes, 0 to 7, plus structured error envelopes and JSON output.*

CLI tools for AI agents need to say what happened in a form a program can act on. Ten SpaceCorps command line tools publish the same answer in their READMEs: exit codes from 0 to 7, a structured error envelope, a `--json` flag and a manual the agent can print. This post sets out that shared contract, and where the tools differ.

The ten are the [Gmail](https://github.com/SpaceCorps/Gmail-Cli), [Cloudflare](https://github.com/SpaceCorps/Cloudflare-Cli), [Sliplane](https://github.com/SpaceCorps/Sliplane-Cli), [Bugsink](https://github.com/SpaceCorps/Bugsink-Cli), [Spaceship](https://github.com/SpaceCorps/Spaceship-Cli), [Loopia](https://github.com/SpaceCorps/Loopia-Cli), [TIC](https://github.com/SpaceCorps/Tic-Cli), [Exa](https://github.com/SpaceCorps/Exa-Cli), [Firecrawl](https://github.com/SpaceCorps/Firecrawl-Cli) and [HeyReach](https://github.com/SpaceCorps/Heyreach-Cli) CLIs.

## What should an agent learn from an exit code?

A shell already gives every command an [exit status](https://www.gnu.org/software/bash/manual/html_node/Exit-Status.html). The problem is that many tools use 0 for success and 1 for everything else, so an agent has to guess from prose whether to retry, ask for help or give up. The shared table removes most of that guess.

| Exit code | Name | What it tells the agent |
| --- | --- | --- |
| 0 | ok | The command worked |
| 1 | error | Unclassified failure |
| 2 | network | Connection or timeout trouble |
| 3 | auth\_required | The credential is missing or rejected |
| 4 | not\_found | The thing does not exist |
| 5 | rate\_limited | Slow down |
| 6 | invalid\_input | Fix the arguments |
| 7 | no\_account | No usable account was chosen |

![Diagram, not a screenshot: the eight shared exit codes from 0 to 7, each with the action an agent takes next](https://spacecorps.tech/blog/media/cli-tools-for-ai-agents-exit-codes-json-errors-2.webp)

The handling advice is not word for word the same. The [Cloudflare](https://github.com/SpaceCorps/Cloudflare-Cli/blob/main/README.md), TIC, Sliplane, Exa and Spaceship READMEs say to retry a network error once. The [Gmail](https://github.com/SpaceCorps/Gmail-Cli/blob/main/README.md) and Loopia READMEs say to retry with backoff. Check the README of the tool you are calling before you write a retry rule.

## What does an error look like?

Failures come back as a small structured record. This is the example from the Cloudflare README, which writes it to `stderr`:

```json
{
  "code": "auth_required",
  "error": "Cloudflare API error: [10000] Authentication error",
  "detail": "HTTP 403: [10000] Authentication error",
  "remediation": "Check your API token and permissions: https://dash.cloudflare.com/profile/api-tokens"
}
```

The `code` field matches the exit code, so a script can branch on either one. The `remediation` field, where a tool sends it, is the useful part for an agent: it can show that sentence to a person instead of inventing a fix. The [Spaceship README](https://github.com/SpaceCorps/Spaceship-Cli/blob/main/README.md) shows its envelope as YAML with `error`, `code` and `detail`, so do not assume every field is present.

## How does the output stay parseable?

The [Sliplane](https://github.com/SpaceCorps/Sliplane-Cli/blob/main/README.md), Gmail, Bugsink and Exa CLIs print YAML by default, which is easy to read in a terminal, and switch to raw JSON with `--json`. The others offer the same flag. An agent or a script should pass it every time:

```bash
bugsink issues list --project my-project --status open --json | jq -r '.[].friendly_id'
```

That line is from the [Bugsink README](https://github.com/SpaceCorps/Bugsink-Cli/blob/main/README.md). The filter after the pipe is [jq](https://jqlang.org/). Because errors go to `stderr` in the tools that document it, a failed call does not put an error message into the data stream.

## How do the tools avoid acting on the wrong account?

A person with a work mailbox and a private one notices which is open. An agent may not. The [Gmail CLI](https://spacecorps.tech/blog/gmail-cli-rust-search-drafts-ai-agents.html) requires `--account` on every mailbox command and has no default account. The [Sliplane CLI](https://spacecorps.tech/blog/sliplane-cli-deploy-services-postgres-rust.html) does the same for commands that talk to the API, so that no default can send a delete to the wrong team.

Not every tool is that strict. The Loopia CLI lets you store a default account, and several READMEs let you pass a key by flag or environment variable. If strictness matters to you, name the account in every call your agent makes.

Credentials go into the operating system's vault: macOS Keychain, Windows DPAPI or Linux Secret Service. A sensible habit, and the one the Sliplane README asks of agents, is that a person runs `login` in their own terminal and the key never passes through the chat.

## How does an agent learn the tool?

Each of the ten has an `agent-readme` command that prints an operating manual from inside the binary, so the instructions match the version installed. The Cloudflare and TIC projects also publish an [llms.txt guide](https://spacecorps.github.io/Cloudflare-Cli/llms.txt) on their documentation sites, following the [llms.txt](https://llmstxt.org/) idea.

![Diagram, not a screenshot: read the agent-readme, call with an account and --json, check the exit code, then act on the error](https://spacecorps.tech/blog/media/cli-tools-for-ai-agents-exit-codes-json-errors-3.webp)

The video below is a third-party lesson on exit codes in Bash. It is not about these tools.

[How To Write Bash Scripts In Linux, Part 6, Exit Codes, by Learn Linux TV](https://www.youtube-nocookie.com/embed/6N4RNPRx0xs)

*Part 6, Exit Codes, by Learn Linux TV. A third-party video, not a SpaceCorps video.*

## Where does the contract not apply?

This is a shared habit, not a company-wide standard. [open-apply](https://github.com/SpaceCorps/open-apply), the job search CLI [covered earlier](https://spacecorps.tech/blog/ai-agent-job-search-cli-open-apply.html), numbers its codes differently: 2 is a usage error, 3 is not found, 5 is network and 6 is a guardrail such as the daily application cap. A rule written for the table above would read those wrongly.

Other SpaceCorps CLIs mention stable codes without printing the table, and some print none. An exit code also says nothing about whether an action was wise. A draft that was created correctly can still be the wrong draft, so keep a person in front of anything that sends, deletes or spends.

## Questions people ask

### Which exit codes should a CLI for AI agents use?

There is no single standard. The useful part is that each code maps to one next action, is documented, and stays stable. The table above is one working choice, and open-apply shows another.

### Why both exit codes and a JSON error?

The exit code is cheap to check in a shell or a tool loop. The envelope adds the message and, in most of these tools, a remediation hint. An agent can branch on the number and quote the text.

### Do I need an MCP server to let an agent use these?

Not for these tools. An agent that can run shell commands can call them directly and read the `agent-readme` first. Deciding which commands it may run is still up to the program that runs the agent.

## Try it

Pick the tool for a service you already use, install it from its README, log in yourself, then have your agent run `agent-readme`. Start with read-only commands. The [Cloudflare](https://spacecorps.tech/blog/cloudflare-cli-dns-zones-cache-purge-rust.html), [Bugsink](https://spacecorps.tech/blog/bugsink-cli-self-hosted-error-tracking-rust.html) and [research workflow](https://spacecorps.tech/blog/web-research-cli-exa-search-firecrawl-scrape-ai-agents.html) posts walk through real commands. More from SpaceCorps: the [engine blog](https://space3d.dev/blog/) and the [game blog](https://play.spacecorps.tech/blog/).

## More from the blog

-   [Headless game testing in Rust with Space3d](https://spacecorps.tech/blog/headless-game-testing-rust-space3d.html)
-   [Time tracking to invoice: a self-hosted CLI](https://spacecorps.tech/blog/time-tracking-to-invoice-self-hosted-cli.html)
-   [Web Research from the Shell with exa and firecrawl](https://spacecorps.tech/blog/web-research-cli-exa-search-firecrawl-scrape-ai-agents.html)
-   [Deploy from the Terminal: Spaceship, Cloudflare, Sliplane](https://spacecorps.tech/blog/deploy-workflow-cloudflare-sliplane-spaceship.html)

- [Rust Task Manager for Windows, macOS and Linux](https://spacecorps.tech/blog/rust-task-manager-windows-macos-linux.html)
- [In-game news from a GitHub folder: SpaceCorps 2027](https://spacecorps.tech/blog/in-game-news-from-a-github-folder-game-announcements.html)
