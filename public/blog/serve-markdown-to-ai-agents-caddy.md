---
title: "Serve Markdown to AI Agents with Caddy | SpaceCorps Blog"
description: "How play.spacecorps.tech serves Markdown to AI agents from a static Caddy site: Accept header, ?mode=agent, .md addresses, a Markdown 404 and tests in CI."
canonical: "https://spacecorps.tech/blog/serve-markdown-to-ai-agents-caddy.html"
date: "2026-12-26"
updated: "2026-12-26"
---

# Serve Markdown to AI Agents with Caddy

SpaceCorps · 26 December 2026 · Web

![A card for the play repository: the SpaceCorps 2027 download site, a static site on Caddy that also answers AI agents with Markdown.](https://spacecorps.tech/blog/media/2026-12-26-markdown-for-agents-caddy.webp)

*A card for the play repository: the SpaceCorps 2027 download site, a static site on Caddy that also answers AI agents with Markdown.*

You can serve Markdown to AI agents from a static site with a few Caddy rules and a `.md` file beside each page. This is how [play.spacecorps.tech](https://play.spacecorps.tech), the download site of the space game SpaceCorps 2027, does it. The same address gives a browser HTML and gives an agent plain Markdown.

Everything here is read from the public [play repository](https://github.com/SpaceCorps/play): its [README](https://github.com/SpaceCorps/play/blob/main/README.md), [Caddyfile](https://github.com/SpaceCorps/play/blob/main/deploy/Caddyfile), [Dockerfile](https://github.com/SpaceCorps/play/blob/main/Dockerfile) and [CI workflow](https://github.com/SpaceCorps/play/blob/main/.github/workflows/site-image.yml).

## Why give an agent Markdown at all?

An HTML page carries navigation, styles and scripts around the text a reader wants. A Markdown copy carries the text. The README says the site moved to Caddy because GitHub Pages could not add what was needed: Markdown for agents, a Markdown 404 and `Link` headers. The site itself stays static, and the only build step runs in the Docker image.

This does not promise that any agent will use it. The repository publishes no traffic figures, and neither does this post.

## How does a request ask for Markdown?

Each page can have a twin: `/` has `/index.md`, `/about/` has `/about/index.md`, and `/patchnotes.html` has `/patchnotes.md`. There are three ways to get the twin:

```sh
curl -H 'Accept: text/markdown' https://play.spacecorps.tech/
curl "https://play.spacecorps.tech/?mode=agent"
curl https://play.spacecorps.tech/patchnotes.html.md
```

The first is ordinary HTTP [content negotiation](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Content_negotiation) on the [Accept header](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Accept), using the `text/markdown` media type registered in [RFC 7763](https://www.rfc-editor.org/rfc/rfc7763). The other two are for tools that cannot set headers.

![Diagram: the Accept header, the mode=agent query and the .md address all lead to the same Markdown file](https://spacecorps.tech/blog/media/serve-markdown-to-ai-agents-caddy-2.webp)

There is a fourth route. A request whose user agent is one of `Claude-User`, `ChatGPT-User`, `Perplexity-User`, `MistralAI-User` or `DuckAssistBot`, and whose `Accept` header does not include `text/html`, also receives Markdown.

## What does the Caddy rule look like?

This is the named [matcher](https://caddyserver.com/docs/caddyfile/matchers) from the Caddyfile:

```
@wants_md {
    not path /.well-known/*
    file {
        root /srv
        try_files {http.request.uri.path.dir}{http.request.uri.path.file.base}.md {path}index.md
    }
    expression `header({'Accept': '*text/markdown*'}) || query({'mode': 'agent'}) || (header_regexp('User-Agent', '(?i)(Claude-User|ChatGPT-User|Perplexity-User|MistralAI-User|DuckAssistBot)') && !header({'Accept': '*text/html*'}))`
}
handle @wants_md {
    rewrite * {file_match.relative}
    import markdown_response
}
```

The `file` condition matters: the rule matches only when a twin exists, so a page without one, such as the wiki, stays HTML. The [handle](https://caddyserver.com/docs/caddyfile/directives/handle) block then [rewrites](https://caddyserver.com/docs/caddyfile/directives/rewrite) to the file and serves it with [file\_server](https://caddyserver.com/docs/caddyfile/directives/file_server) and the content type `text/markdown; charset=utf-8`.

One case needs its own rule. A release page such as `/patchnotes-v0.5.14.html` keeps its Markdown in a different place, `/patchnotes/v0.5.14.md`, so a regular expression on the path picks out the version and rewrites to that file. It sits above the general rule. The Caddyfile notes that its `handle` blocks are mutually exclusive and checked in order, so the specific case has to come first.

The `/.well-known/` folder is excluded from negotiation. It has its own block, which sets the content type for JSON and Markdown files there and allows requests from any origin.

## What about caches, search engines and 404s?

One address now has two answers, so caches must be told. The responses add [Vary](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Vary) for `Accept` and `User-Agent`. Direct requests for a `.md` file, including the `.html.md` form, are sent with [X-Robots-Tag](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/X-Robots-Tag) `noindex`, with a comment that the HTML pages are what search engines should list.

A missing page keeps its 404 status. An agent that asked for Markdown gets `404.md`, and everyone else gets `404.html`, using Caddy's [handle\_errors](https://caddyserver.com/docs/caddyfile/directives/handle_errors).

![Diagram of the answers: a Markdown twin, HTML, or a 404 in Markdown or HTML depending on the request](https://spacecorps.tech/blog/media/serve-markdown-to-ai-agents-caddy-3.webp)

## How does an agent find these files?

Ordinary responses carry a [Link header](https://www.rfc-editor.org/rfc/rfc8288) that points to the sitemap, to [llms.txt](https://play.spacecorps.tech/llms.txt), to the release data and to two files under `/.well-known/`. The `llms.txt` file follows the idea described at [llmstxt.org](https://llmstxt.org/): a short Markdown index of what matters on a site. There is also a longer [llms-full.txt](https://play.spacecorps.tech/llms-full.txt) and the home page's [index.md](https://play.spacecorps.tech/index.md). According to the README, the release blocks in these files are written at release time and the text around them by hand.

If you copy the pattern, start small. Write the twin for your home page and one deeper page, add the header check, and confirm with `curl -I` that a browser request and an agent request get different content types from the same address. Add the query parameter and the `.md` address once that works. The harder part is keeping the two versions saying the same thing, which is why this site generates the release parts of its Markdown from the same release step that writes the page data.

The video below is a third-party overview of the same question, not about this site.

[Does Your Website Need llms.txt and Markdown for AI Agents?](https://www.youtube-nocookie.com/embed/KfnKeAh8kjI)

*Does Your Website Need llms.txt and Markdown for AI Agents? By TJ Robertson.*

## How is it tested?

The CI workflow builds the image, runs it and asks it real questions, so a change to the rules fails a pull request instead of the live site. Two of the checks:

```sh
curl -fsS -D - -o /dev/null -H 'Accept: text/markdown' $B/ | grep -qi '^content-type: text/markdown'
curl -fsS -D - -o /dev/null -H 'Accept: text/html' $B/ | grep -qi '^content-type: text/html'
```

The second line is the one to copy first. It checks that browsers still get HTML. The workflow also checks the user agent route and both kinds of 404. To run the site yourself, the Dockerfile gives `docker build -t spacecorps-play .` and `docker run --rm -p 8080:80 spacecorps-play`.

## Questions people ask

### Do you need a server framework for this?

No. It is Caddy serving files. The Markdown twins have to exist as files; the rules only choose between them.

### Does every page have a Markdown version?

No. The Caddyfile comment names the wiki and the release pages as staying HTML. The wiki's articles are published separately as Markdown files in the repository's `wiki/` folder.

### Can I copy the configuration?

Read it and learn from it, but note that the repository has no licence file, so reuse rights are not granted by it. The technique uses documented Caddy directives that you can write for your own site.

## Try it

Run the three `curl` commands above, then read the [Caddyfile](https://github.com/SpaceCorps/play/blob/main/deploy/Caddyfile) in [SpaceCorps/play](https://github.com/SpaceCorps/play). The game it serves is at [play.spacecorps.tech](https://play.spacecorps.tech). Related posts: [the players online status service](https://spacecorps.tech/blog/rust-sqlite-players-online-chart-status-service.html), which feeds the same site's status page, and [the GitHub developer ranking](https://spacecorps.tech/blog/most-active-github-developers-by-country-real-commits.html), which also offers Markdown to agents. More reading: the [company llms.txt](https://spacecorps.tech/llms.txt), the [game blog](https://play.spacecorps.tech/blog/) and the [engine blog](https://space3d.dev/blog/).

## More from the blog

-   [Rust and SQLite Players Online Chart Service](https://spacecorps.tech/blog/rust-sqlite-players-online-chart-status-service.html)
-   [SpaceCorps 2027 Mods: Code Your Own HUD and Screens](https://spacecorps.tech/blog/spacecorps-2027-mods-hud-scripting-python-cli.html)
-   [Most Active GitHub Developers by Country, Without a Cap](https://spacecorps.tech/blog/most-active-github-developers-by-country-real-commits.html)
-   [rux: Rust Toolchain Manager With a Shared Build Cache](https://spacecorps.tech/blog/rux-rust-toolchain-manager-shared-build-store-cli.html)

- [Game Promo Videos in Code: Reels, Clocks, RSS](https://spacecorps.tech/blog/game-promo-videos-reel-editor-rss-feeds.html)
- [Rust Task Manager for Windows, macOS and Linux](https://spacecorps.tech/blog/rust-task-manager-windows-macos-linux.html)
