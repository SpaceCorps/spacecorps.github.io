# SpaceCorps blog: one post a day

One product or open-source project of the company a day, with a long search-friendly post on https://spacecorps.tech/blog/.

```
python3 scripts/daily.py prepare [--topic ID]   pick the least recently used topic, write a DRAFT in daily/drafts/ with a card image
(someone writes the post: status: published)
python3 scripts/daily.py publish                                     move published drafts to content/daily + public/blog/media, run gen.mjs
```

The image is a generated card (name, description, language, licence, repository) made from the repository's real metadata. It is a card, not a
screenshot, and its alt text says so. Do not describe it as a screenshot.

## Writing the post

- Read the repository's README and docs first: `gh api repos/SpaceCorps/<repo>/readme -H 'Accept: application/vnd.github.raw'`, the tree, the latest release. **Every claim, command and number must be in them.**
  Say plainly what is early, pre-code or planned. Never invent users, benchmarks, prices or dates.
- **900 to 1,400 words**, `##` sections only (the title is the H1), 5 to 8 sections, each answering one question a searcher has; open with 2 to 3 sentences
  with the main keyword; include a real command or snippet from the README; a `## Questions people ask` section with 3 `###` questions; a closing `## Try it`
  with the repository and project links.
- Front matter: `title` (<60 chars, keyword first), `description` (120 to 165 chars, the script refuses more than 170), `keywords` (6 to 10),
  `alt` (one sentence: what the card shows), `status: published`. No emoji, no hype, no filler.
- Link inside the company's sites: the game (https://play.spacecorps.tech/blog/), the engine (https://space3d.dev/blog/), other posts in /blog/.
