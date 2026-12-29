---
title: "In-game news from a GitHub folder: SpaceCorps 2027"
description: "In-game news without an admin panel: SpaceCorps 2027 reads Markdown-style posts from a GitHub folder. The file format, the limits and the failure reasons."
canonical: "https://spacecorps.tech/blog/in-game-news-from-a-github-folder-game-announcements.html"
date: "2026-12-27"
updated: "2026-12-27"
---

# In-game news from a GitHub folder: SpaceCorps 2027

SpaceCorps · 27 December 2026 · Game tools

![A card for news: In-game news for SpaceCorps 2027: a post is a text file in a GitHub folder, and the game server reads the folder every 15 minutes.](https://spacecorps.tech/blog/media/2026-12-27-game-news-github-folder.webp)

*A card for news: In-game news for SpaceCorps 2027: a post is a text file in a GitHub folder, and the game server reads the folder every 15 minutes.*

In-game news does not have to start with an admin panel. For the space MMO [SpaceCorps 2027](https://play.spacecorps.tech/), a news post is a text file in the `posts/` folder of a public [GitHub repository](https://github.com/SpaceCorps/news), and the game server reads that folder every 15 minutes. This post explains the format, the limits and what happens when a post does not appear.

Everything here comes from the repository's [README](https://github.com/SpaceCorps/news/blob/main/README.md). The repository holds the content and the rules for writing it. It does not hold the server code, so this is a description of how posting works, not of how the server is built.

## How does a post get into the game?

You add a file on the `main` branch, on github.com, with **Add file** and then **Create new file**. GitHub documents that flow in [creating new files](https://docs.github.com/en/repositories/working-with-files/managing-files/creating-new-files). You commit, and within 15 minutes the post is shown on the news card of the game's Dashboard, to every pilot.

![Diagram, not a screenshot: a file is written and committed in posts/, the server reads it every 15 minutes, and the Dashboard shows it](https://spacecorps.tech/blog/media/in-game-news-from-a-github-folder-game-announcements-2.webp)

The whole publishing tool is GitHub's web editor. History, diffs and reverting come with it, and nobody needs to install anything to fix a typo.

## What does a post file look like?

The file name starts with the date, then a few words, and ends in `.md`, for example `posts/2026-10-30-halloween-event.md`. This is the README's example:

```
---
title: Halloween event starts Friday
date: 2026-10-30
screenshot: 2026-10-30-spooky-sector.png, 2026-10-30-boss.jpg
---
Plain text with **bold** and *italic*.

- a list
- of two things

[Join the Discord](https://discord.gg/VjW67tkrTb)
```

The `title` is required. The `date` is required unless the file name already starts with one, and may include a time in UTC. The newest date is listed first. A post shows as soon as it is committed, whatever date it carries, so the date is not a scheduler. To write ahead, keep the text somewhere private until it should go out.

The body supports paragraphs, `##` headings, lists, bold, italic and `https` links, and the game shows the address next to the link text. HTML is removed, and tables, code blocks and pictures by web address are not supported. It looks like [GitHub's Markdown](https://docs.github.com/en/get-started/writing-on-github/getting-started-with-writing-and-formatting-on-github/basic-writing-and-formatting-syntax) but is a much smaller subset. Posts are written in English, the language of the game's notes.

## What are the limits for text and pictures?

![Diagram, not a screenshot: title, text, picture, feed and link limits for a news post](https://spacecorps.tech/blog/media/in-game-news-from-a-github-folder-game-announcements-3.webp)

A title is one line of at most 120 characters and the text is at most 4,000 characters. A post can show up to three screenshots, named in the `screenshot:` line and uploaded to the same folder with [Upload files](https://docs.github.com/en/repositories/working-with-files/managing-files/adding-a-file-to-a-repository). They must be PNG or JPEG, checked by the file's contents and not only its name, at most 2 MB and at most 1,600 pixels on the longer side. GIF, WebP and SVG are not accepted. The game keeps the newest 20 posts.

Because all pictures share one folder, the README asks you to start each name with the post's date and a few words.

## Is anything in the repository private?

No. This is the warning to read twice. Everything in the repository is public, including drafts. Adding `draft: true` hides a post from the game, but anyone can still open the file on GitHub, and it stays in the history. Never put anything secret there.

The other side of a simple pipeline is that write access is publishing access. Whatever is committed to `posts/` goes in front of every pilot, so the README says only a few people should have it. GitHub explains how to [manage who has access](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/managing-repository-settings/managing-teams-and-people-with-access-to-your-repository) to a repository.

## Why does my post not show?

First wait the 15 minutes. If it still is not there, ask an admin of the game: the server keeps a list of every file in `posts/` that it does not show, each with a one-sentence reason. The README lists those reasons with fixes. Common ones are:

-   The first line is not exactly `---`, or the front matter is not closed with another.
-   There is no `title:`, or there is no date in either the front matter or the file name.
-   The file name has spaces or accented letters. Only letters, digits, dots, hyphens and underscores are allowed.
-   A picture is too large, is not really a PNG or JPEG, or is named in the post but was never uploaded.

Text over 4,000 characters is shown cut off rather than hidden. `README.md` and any file starting with `_` or `.` are never read as posts, so `_notes.md` is a safe place for working notes, though still a public one.

## What can you take from it for your own game?

The pattern is content as files: a folder, a few front matter lines, hard limits, and a reason for every rejected file. It suits a small team that already uses Git. It would suit a game poorly if posts had to be scheduled, translated, targeted at some players or kept secret before release, since the README describes none of those.

The video below is GitHub's own introduction to Markdown. It covers more syntax than the game supports.

[Getting started with Markdown on GitHub, by GitHub](https://www.youtube-nocookie.com/embed/LxeclcePg-c)

*Getting started with Markdown on GitHub, by GitHub. Not a SpaceCorps video.*

## Questions people ask

### Can I edit or remove a news post after publishing?

Yes. Open the file on github.com, click the pencil, change it and commit. To hide it add `draft: true`, or delete the file and its pictures. Hiding and deleting do not erase the earlier text from the repository history.

### Can I schedule a post for later?

Not with the date field. The README says a post shows as soon as it is committed, whatever its date.

### Can players read the news outside the game?

Yes. The [posts folder](https://github.com/SpaceCorps/news/tree/main/posts) is public, so anyone can read the files on GitHub, for example the one about a [new server in Finland](https://github.com/SpaceCorps/news/blob/main/posts/2026-11-03-new-server-in-finland.md).

## Try it

Read the [posts](https://github.com/SpaceCorps/news/tree/main/posts) and the [README](https://github.com/SpaceCorps/news/blob/main/README.md), then [play the game](https://play.spacecorps.tech/) or join the [Discord](https://discord.gg/VjW67tkrTb). Related reading: the [SpaceCorps 2027 overview](https://spacecorps.tech/blog/spacecorps-2027.html), how [mods for the game](https://spacecorps.tech/blog/spacecorps-2027-mods-hud-scripting-python-cli.html) are made, how [promo videos and RSS posting feeds](https://spacecorps.tech/blog/game-promo-videos-reel-editor-rss-feeds.html) work, the [game blog](https://play.spacecorps.tech/blog/) and the [engine blog](https://space3d.dev/blog/).

## More from the blog

-   [Game Promo Videos in Code: Reels, Clocks, RSS](https://spacecorps.tech/blog/game-promo-videos-reel-editor-rss-feeds.html)
-   [Windows 11 build machine setup with PowerShell](https://spacecorps.tech/blog/windows-11-build-machine-setup-powershell.html)
-   [Search visibility tracker: a Rust CLI for SEO checks](https://spacecorps.tech/blog/search-visibility-tracker-cli-rust-seo-audit.html)
-   [Open Runner runs your local changes on a Linux build server](https://spacecorps.tech/blog/open-runner-self-hosted-build-server.html)

- [CLI tools for AI agents: exit codes and JSON errors](https://spacecorps.tech/blog/cli-tools-for-ai-agents-exit-codes-json-errors.html)
- [Time tracking to invoice: a self-hosted CLI](https://spacecorps.tech/blog/time-tracking-to-invoice-self-hosted-cli.html)
