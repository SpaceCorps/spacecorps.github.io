# SpaceCorps blog: one post a day

One product or open-source project of the company a day, with a long search-friendly post on https://spacecorps.tech/blog/.

```
python3 scripts/daily.py prepare [--topic ID]   pick the least recently used topic, write a DRAFT in daily/drafts/ with a card image
(someone writes the post: status: published)
python3 scripts/daily.py publish                                     move published drafts to content/daily + public/blog/media, run gen.mjs
```

Commit everything `gen.mjs` writes, including the blog index pages in `blog/page/` and `public/blog/page/`.

The image is a generated card (name, description, language, licence, repository) made from the repository's real metadata. It is a card, not a
screenshot, and its alt text says so. Do not describe it as a screenshot.

## Writing the post

- Read the repository's README and docs first: `gh api repos/SpaceCorps/<repo>/readme -H 'Accept: application/vnd.github.raw'`, the tree, the latest release. **Every claim, command and number must be in them.**
  Say plainly what is early, pre-code or planned. Never invent users, benchmarks, prices or dates.
- **900 to 1,400 words**, `##` sections only (the title is the H1), 5 to 8 sections, each answering one question a searcher has; open with 2 to 3 sentences
  with the main keyword; include a real command or snippet from the README; a `## Questions people ask` section with 3 `###` questions; a closing `## Try it`
  with the repository and project links.
- **At least 10 links in the body** (`daily.py publish` refuses fewer): the repository and the exact docs/README files you used
  (`https://github.com/SpaceCorps/<repo>/blob/main/...`), the project site, related posts in /blog/ (links to `/blog/<slug>.html`; the page also gets a "More from the blog" list),
  the other SpaceCorps sites, and outside references the text depends on (standards, protocols, the API or service the tool talks to). Each URL must be one you know exists.
- **One topic, one post.** Never write a second post about a project that already has one; if two topics overlap, link to the earlier post instead of repeating it.
- Front matter: `title` (<60 chars, keyword first), `description` (120 to 165 chars, the script refuses more than 170), `keywords` (6 to 10),
  `alt` (one sentence: what the card shows), `status: published`. No emoji, no hype, no filler.
- Link inside the company's sites: the game (https://play.spacecorps.tech/blog/), the engine (https://space3d.dev/blog/), other posts in /blog/.

## Topic fields

`daily/topics.json` entries need `id`, `repo`, `tag`, `angle` and `card`; `daily.py` reads only those. Newer entries also carry hints for the writer, all
gathered from the repositories with `gh` and checked to resolve: `tags`, `repos` (extra repositories for how-to posts), `sources` (README, docs, release and
outside URLs, plus `/blog/` posts to link), `images` (the project's own raw image URLs), `video` and `video_title` (an explainer to embed), and `facts` (what the
README says, including what is pre-release or unverified). They are starting points: still read the README before writing.
