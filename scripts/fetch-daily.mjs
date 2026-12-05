// Reads the newest posts of the two daily feeds into data/daily.json: the game's (play.spacecorps.tech/blog) and the engine's
// (space3d.dev, posts tagged "daily"). `node scripts/gen.mjs` renders them into the home page's "Latest from our products" strip.
// A feed that cannot be read keeps its previous entries in data/daily.json; nothing is invented.
//   node scripts/fetch-daily.mjs
import { readFileSync, writeFileSync, existsSync } from "node:fs";

const FEEDS = [
  { site: "Game", origin: "https://play.spacecorps.tech", url: "https://play.spacecorps.tech/blog/feed.xml", onlyTag: null },
  { site: "Engine", origin: "https://space3d.dev", url: "https://space3d.dev/feed.xml", onlyTag: "daily" },
];
const PER_FEED = 2;
const un = (s) => s.replace(/<!\[CDATA\[(.*?)\]\]>/gs, "$1").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&amp;/g, "&").trim();
const tag = (block, name) => block.match(new RegExp(`<${name}[^>]*>(.*?)</${name}>`, "s"))?.[1];

const parse = (xml, feed) =>
  [...xml.matchAll(/<item>(.*?)<\/item>/gs)]
    .map(([, b]) => ({
      site: feed.site,
      title: un(tag(b, "title") ?? ""),
      link: un(tag(b, "link") ?? ""),
      description: un(tag(b, "description") ?? ""),
      date: new Date(un(tag(b, "pubDate") ?? "")),
      image: b.match(/<enclosure[^>]*url="([^"]+)"/)?.[1] ?? null,
      tags: [...b.matchAll(/<category>(.*?)<\/category>/g)].map((m) => un(m[1])),
    }))
    .filter((p) => p.title && p.link.startsWith(feed.origin + "/") && !Number.isNaN(p.date.getTime()))
    .filter((p) => !feed.onlyTag || p.tags.includes(feed.onlyTag))
    .sort((a, b) => b.date - a.date)
    .slice(0, PER_FEED)
    .map((p) => ({ site: p.site, title: p.title, link: p.link, description: p.description, date: p.date.toISOString().slice(0, 10), image: p.image && p.image.startsWith(feed.origin + "/") ? p.image : null }));

const previous = existsSync("data/daily.json") ? JSON.parse(readFileSync("data/daily.json", "utf8")).items ?? [] : [];
const items = [];
for (const feed of FEEDS) {
  try {
    const res = await fetch(feed.url, { signal: AbortSignal.timeout(15000), headers: { "user-agent": "spacecorps-site-build" } });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    items.push(...parse(await res.text(), feed));
  } catch (e) {
    console.warn(`${feed.url}: ${e.message}; keeping the previous ${feed.site} entries`);
    items.push(...previous.filter((p) => p.site === feed.site));
  }
}
writeFileSync("data/daily.json", JSON.stringify({ items }, null, 2) + "\n");
console.log(`data/daily.json: ${items.length} items`);
