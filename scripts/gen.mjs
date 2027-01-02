// Generates the static HTML pages (index, about, contact, privacy, 404, blog/*) from data/ and content/.
// Run: pnpm run gen   (the build runs it first). The generated .html files are committed so Vite+ can use
// them as entry points and reviewers can read them. Edit this file, never the generated pages.
import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync, rmSync } from "node:fs";
import { gameWeeks, formatDate as fmtDate } from "../src/game-release.js";
import { marked } from "marked";
import { createHash } from "node:crypto";
import TurndownService from "turndown";
import { gfm } from "turndown-plugin-gfm";

const stats = JSON.parse(readFileSync("data/stats.json", "utf8"));
const clis = JSON.parse(readFileSync("data/clis.json", "utf8"));
const SITE = "https://spacecorps.tech";
const SITE_IMAGE = "/og-image.png?v=20261231";
const GH = "https://github.com/SpaceCorps";
const BROWSER = `${GH}/space-browser`;
const BROWSER_VERSION = "0.1.1";
const BROWSER_RELEASE = `${BROWSER}/releases/tag/v${BROWSER_VERSION}`;
const BROWSER_DOWNLOAD = `${BROWSER}/releases/download/v${BROWSER_VERSION}`;
const BROWSER_SETUP = `${BROWSER_DOWNLOAD}/space-browser-v${BROWSER_VERSION}-windows-x64-setup.exe`;
const BROWSER_PORTABLE = `${BROWSER_DOWNLOAD}/space-browser-v${BROWSER_VERSION}-windows-x64.zip`;
const RTM = `${GH}/rust-task-manager`;
const RTM_VERSION = "0.1.3";
const RTM_RELEASE = `${RTM}/releases/tag/v${RTM_VERSION}`;
const RTM_DOWNLOAD = `${RTM}/releases/download/v${RTM_VERSION}`;
const RTM_LATEST = `${RTM}/releases/latest`;
const rtmAsset = (name) => `${RTM_DOWNLOAD}/${name}`;
const RTM_PLATFORMS = [
  { title: "Windows", detail: "Intel, AMD and Arm64 computers", assets: [["x64 installer (.exe)", "RustTaskManager-windows-x64-setup.exe"], ["Arm64 installer (.exe)", "RustTaskManager-windows-arm64-setup.exe"]] },
  { title: "macOS", detail: "Universal packages for Apple silicon and Intel", assets: [["Disk image (.dmg)", "RustTaskManager-macos.dmg"], ["Installer (.pkg)", "RustTaskManager-macos.pkg"]] },
  { title: "Linux", detail: "x64 (AMD64) or Arm64 packages", assets: [["x64 Debian package (.deb)", "RustTaskManager-linux-amd64.deb"], ["Arm64 Debian package (.deb)", "RustTaskManager-linux-arm64.deb"], ["x64 archive (.tar.gz)", "RustTaskManager-linux-amd64.tar.gz"], ["Arm64 archive (.tar.gz)", "RustTaskManager-linux-arm64.tar.gz"]] },
];
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const version = `<span data-game-version>${stats.game.latest}</span>`;
const releaseDate = `<span data-game-date>${fmtDate(stats.game.latestDate)}</span>`;
const releases = `<span data-game-releases>${stats.game.releases}</span>`;
const weeks = `<span data-game-weeks>${gameWeeks(stats.game)}</span>`;
const arrow = `<svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12 12 4M5.5 4H12v6.5"/></svg>`;

const MARK = `<svg viewBox="18 18 204 204" aria-hidden="true"><defs><mask id="sc-mark" maskUnits="userSpaceOnUse" x="0" y="0" width="240" height="240"><rect width="240" height="240" fill="#fff"/><path transform="translate(134 106) rotate(45) scale(1.3)" d="M0,-31.75 A48 48 0 0 1 12,0 L12,4 L24,16 L24,28 L12,22 L-12,22 L-24,28 L-24,16 L-12,4 L-12,0 A48 48 0 0 1 0,-31.75 Z M-7,27 L7,27 L0,42 Z" fill="#000"/><circle transform="translate(134 106) rotate(45) scale(1.3)" cx="0" cy="-8" r="6.5" fill="#fff"/><circle cx="81.7" cy="158.3" r="5" fill="#000"/><circle cx="80" cy="96" r="10" fill="#000"/></mask></defs><circle cx="124" cy="116" r="82" fill="currentColor" mask="url(#sc-mark)"/><circle cx="62.0" cy="178.0" r="5" fill="currentColor"/><circle cx="49.3" cy="190.7" r="5" fill="currentColor"/></svg>`;

// The company's other sites. Footer, home, blog and posts link to them with descriptive anchor text.
const GAME = "https://play.spacecorps.tech";
const ENGINE = "https://space3d.dev";
const OBOP = "https://obop.dev";
const SITES = [
  { tag: "Business platform", head: "The business platform", name: "obop", text: "Manage leads, quotes and invoices together. AI agents can prepare drafts for your approval.", links: [[`${OBOP}/`, "obop: AI-first business platform"], [`${OBOP}/blog/`, "obop blog"], [`${OBOP}/docs/`, "obop documentation"]] },
  { tag: "Game", head: "The game", name: "SpaceCorps 2027", text: "A free-to-play space MMO: download it, read how features work and look up ships and aliens.", links: [[`${GAME}/`, "SpaceCorps 2027: free space MMO"], [`${GAME}/blog/`, "SpaceCorps 2027 game blog"], [`${GAME}/wiki.html`, "SpaceCorps 2027 wiki"]] },
  { tag: "Engine", head: "The engine", name: "Space3d", text: "Our open-source Rust game engine, with runnable examples and headless rendering.", links: [[`${ENGINE}/`, "Space3d: Rust game engine"], [`${ENGINE}/blog/`, "Space3d engine blog"]] },
];
const siteLinks = (s) => s.links.map(([h, t]) => `<li><a href="${h}">${t}</a></li>`).join("");

const NAV = [
  ["Products", "/#products"],
  ["Open source", "/#open-source"],
  ["Games", "/#games"],
  ["Blog", "/blog/"],
  ["About", "/about.html"],
  ["Contact", "/contact.html"],
];

// md: the page's Markdown twin (served at that path, and to Accept: text/markdown, see deploy/Caddyfile).
// ogType "article" adds the article:* tags (published must be YYYY-MM-DD). og: a 1200x630 image unless ogSize says otherwise.
function shell({ title, desc, path, body, cur, og = SITE_IMAGE, ogSize = [1200, 630], ogType = "website", ogAlt = "", published = "", md = "/index.md", jsonld = "", robots = '\n    <meta name="robots" content="max-image-preview:large" />', bodyClass = "" }) {
  const links = () => NAV.map(([t, h]) => `<a href="${h}"${cur === h ? ' aria-current="page"' : ""}>${t}</a>`).join("");
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${esc(title)}</title>
    <meta name="description" content="${esc(desc)}" />${robots}
    <link rel="canonical" href="${SITE}${path}" />
    <meta name="theme-color" content="#04070a" />
    <meta property="og:site_name" content="SpaceCorps" />
    <meta property="og:title" content="${esc(title)}" />
    <meta property="og:description" content="${esc(desc)}" />
    <meta property="og:type" content="${ogType}" />
    <meta property="og:url" content="${SITE}${path}" />
    <meta property="og:image" content="${SITE}${og}" />
    <meta property="og:image:width" content="${ogSize[0]}" />
    <meta property="og:image:height" content="${ogSize[1]}" />${ogAlt ? `
    <meta property="og:image:alt" content="${esc(ogAlt)}" />
    <meta name="twitter:image:alt" content="${esc(ogAlt)}" />` : ""}
    <meta property="og:locale" content="en_GB" />${ogType === "article" && published ? `
    <meta property="article:published_time" content="${published}" />
    <meta property="article:author" content="SpaceCorps" />` : ""}
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${esc(title)}" />
    <meta name="twitter:description" content="${esc(desc)}" />
    <meta name="twitter:image" content="${SITE}${og}" />
    <link rel="icon" href="/favicon.ico" sizes="32x32" />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
    <link rel="alternate" type="text/markdown" href="${md}" />
    <link rel="alternate" type="application/rss+xml" title="SpaceCorps Blog" href="/blog/feed.xml" />
    <link rel="alternate" type="application/rss+xml" title="SpaceCorps Monthly" href="/blog/monthly/feed.xml" />
    <link rel="preload" href="/fonts/albert-sans.woff2" as="font" type="font/woff2" crossorigin />
    <script>try{var t=localStorage.getItem("sc-theme");if(t?t==="dark":matchMedia("(prefers-color-scheme: dark)").matches)document.documentElement.classList.add("dark")}catch(e){}</script>
    <script type="module" src="/src/main.js"></script>${jsonld}
  </head>
  <body${bodyClass ? ` class="${bodyClass}"` : ""}>
    <a class="skip" href="#main">Skip to content</a>
    <header class="nav"><div class="wrap">
      <a class="brand" href="/" aria-label="SpaceCorps home">${MARK}<span>Space<b>Corps</b></span></a>
      <nav class="nav-links" aria-label="Main">${links()}</nav>
      <a class="btn sm cta-sm" href="${OBOP}/">Explore obop</a>
      <button class="icon-btn theme-btn" type="button" aria-label="Toggle dark mode"><svg class="sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg><svg class="moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg></button>
      <details class="menu"><summary class="icon-btn" aria-label="Menu"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg></summary><nav class="panel" aria-label="Main (mobile)">${links()}<a href="${OBOP}/">Explore obop</a></nav></details>
    </div></header>
    <main id="main">
${body}
    </main>
    <footer class="site"><div class="wrap">
      <nav class="foot-sites" aria-label="SpaceCorps sites">${SITES.map((s) => `<div><p class="fh">${s.head}</p><ul>${siteLinks(s)}</ul></div>`).join("")}</nav>
      <div class="foot">
        <div class="about"><a class="brand" href="/" aria-label="SpaceCorps home">${MARK}<span>Space<b>Corps</b></span></a><p>SpaceCorps Technology AB. A Swedish software company building obop, open-source tools, the Space3d engine and games.</p></div>
        <div><p class="fh">Build</p><ul><li><a href="/#open-source">Tools and apps</a></li><li><a href="https://storybook.spacecorps.tech">Design system</a></li><li><a href="/developers.html">Developers and API</a></li><li><a href="${GH}">GitHub</a></li><li><a href="/blog/">SpaceCorps company blog</a></li><li><a href="${GH}/swindle-releases/releases">Swindle releases</a></li></ul></div>
        <div><p class="fh">Company</p><ul><li><a href="/blog/monthly/">SpaceCorps Monthly</a></li><li><a href="/about.html">About</a></li><li><a href="/contact.html">Contact</a></li><li><a href="/privacy.html">Privacy</a></li></ul></div>
        <div><p class="fh">Reach us</p><ul><li><a href="mailto:hello@spacecorpstechnology.com">hello@spacecorpstechnology.com</a></li><li><a href="mailto:security@spacecorpstechnology.com">security@spacecorpstechnology.com</a></li><li><a href="https://discord.gg/VjW67tkrTb">Discord</a></li></ul></div>
      </div>
      <div class="legal"><span>&copy; 2027 SpaceCorps Technology AB, Sweden</span><span>No cookies. No trackers. No third-party requests.</span></div>
    </div></footer>
  </body>
</html>
`;
}

const out = (file, html) => { mkdirSync(file.includes("/") ? file.slice(0, file.lastIndexOf("/")) : ".", { recursive: true }); writeFileSync(file, html, { encoding: "utf8" }); };

/* ---------------- Home ---------------- */
const picture = (name, w, alt, sizes, extra = "") =>
  `<img src="/img/${name}-${w[0]}.webp?v=0525" srcset="${w.map((x) => `/img/${name}-${x}.webp?v=0525 ${x}w`).join(", ")}" sizes="${sizes}" alt="${alt}" ${extra} />`;

const projects = JSON.parse(readFileSync("data/projects.json", "utf8"));
const tools = [...projects, ...clis.map((c) => ({ ...c, license: stats.cli[c.repo]?.license ?? "Check repository", release: stats.cli[c.repo]?.release }))];
const openLicenses = new Set(["MIT", "MIT (README)", "Apache-2.0", "AGPL-3.0-only"]);
const openCount = tools.filter((t) => openLicenses.has(t.license)).length;
const catOrder = [...new Set(tools.map((c) => c.cat))];
const toolItems = tools.map((t) => {
  const searchable = [t.name, t.repo, t.cat, t.desc, t.license, t.example].join(" ").toLowerCase();
  const links = [
    ...(t.url ? [[t.url, t.action]] : []),
    ...(t.guide ? [[`/blog/${t.guide}.html`, "Guide"]] : []),
    [`${GH}/${t.repo}`, "GitHub"],
  ];
  return `<li data-cat="${esc(t.cat)}" data-open="${openLicenses.has(t.license)}" data-s="${esc(searchable)}">
            <h3>${esc(t.name)}</h3>
            <p class="ds">${esc(t.desc)}</p>
${t.example ? `            <pre class="term"><span class="p">$</span> ${esc(t.example)}</pre>\n` : ""}            <div class="mt">${esc(t.license)}${t.release ? " · " + esc(t.release) : ""}</div>
            <div class="tool-links">${links.map(([href, label]) => `<a href="${esc(href)}" aria-label="${esc(label)} · ${esc(t.name)}">${esc(label)}</a>`).join("")}</div>
          </li>`;
}).join("\n          ");
const filterBtns = [["all", `All ${tools.length}`], ...catOrder.map((c) => [c, `${c} ${tools.filter((x) => x.cat === c).length}`])]
  .map(([v, t], i) => `<button type="button" data-cat="${esc(v)}" aria-pressed="${i === 0}">${esc(t)}</button>`).join("");

const SECTION = (n, id, label, h, sub) => `<div class="sec-head"><p class="eyebrow"><span class="dot"></span>${n} / ${label}</p><h2 id="${id}-h">${h}</h2>${sub ? `<p class="sub">${sub}</p>` : ""}</div>`;

// "Latest from our products": data/daily.json is written by scripts/fetch-daily.mjs; without entries two fixed cards link the two sections.
const dailyItems = existsSync("data/daily.json") ? (JSON.parse(readFileSync("data/daily.json", "utf8")).items ?? []) : [];
const LATEST_FALLBACK = [
  { site: "Game", title: "SpaceCorps 2027: daily screenshots", link: "https://play.spacecorps.tech/blog/", description: "A real in-game frame every day, with how the feature works.", image: null },
  { site: "Engine", title: "Space3d: daily renders", link: "https://space3d.dev/blog/tag/daily/", description: "A frame from a runnable example every day, with the code behind it.", image: null },
];
const latestCards = ["Game", "Engine"].flatMap((site) => { const mine = dailyItems.filter((p) => p.site === site); return mine.length ? mine : LATEST_FALLBACK.filter((p) => p.site === site); })
  .map((p) => `<article class="card hud post-card">${p.image ? `<img class="shot" src="${esc(p.image)}" width="1200" height="630" loading="lazy" alt="">` : ""}<div class="card-body"><div class="card-top"><span class="tag">${esc(p.site)}</span>${p.date ? `<span class="meta"><time datetime="${p.date}">${fmtDate(p.date)}</time></span>` : ""}</div><h3><a href="${esc(p.link)}">${esc(p.title)}</a></h3><p>${esc(p.description)}</p></div></article>`)
  .join("");

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const postSrc = (slug) => readFileSync(`content/blog/${slug}.html`, "utf8");
const field = (src, k) => src.match(new RegExp(`<!--${k}:(.*?)-->`, "s"))?.[1];
// The date is the one in the post's <!--meta:...--> line ("16 October 2026"); <!--updated:YYYY-MM-DD--> marks a later edit.
const isoDate = (meta) => {
  const m = meta.match(new RegExp(`(\\d{1,2}) (${MONTHS.join("|")}) (\\d{4})`));
  if (!m) throw new Error(`no date in post meta: ${meta}`);
  return `${m[3]}-${String(MONTHS.indexOf(m[2]) + 1).padStart(2, "0")}-${m[1].padStart(2, "0")}`;
};
// Daily posts: content/daily/*.md (front matter: title, description, date YYYY-MM-DD, slug, tag, keywords, image, alt, image_width,
// image_height; the image is a file in public/blog/media). They are rendered into the same post pages as the hand-written ones.
const frontMatter = (text) => {
  const m = text.replace(/\r\n/g, "\n").match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!m) throw new Error("post without front matter");
  const data = {};
  for (const line of m[1].split("\n")) { const kv = line.match(/^([A-Za-z_][\w-]*):\s*(.*)$/); if (kv) data[kv[1]] = kv[2].trim().replace(/^["']|["']$/g, ""); }
  return { data, body: m[2] };
};
const readPosts = (dir, monthly = false) => readdirSync(dir).filter((f) => f.endsWith(".md")).sort().reverse().map((f) => {
  const { data: d, body } = frontMatter(readFileSync(`${dir}/${f}`, "utf8"));
  if ((monthly || d.status) && d.status !== "published") return null;
  if (monthly && d.tag !== "SpaceCorps Monthly") throw new Error(`${f}: use the SpaceCorps Monthly tag`);
  for (const k of ["title", "description", "date", "slug", "tag"]) if (!d[k]) throw new Error(`${f}: front matter needs ${k}`);
  if (d.description.length > 170) throw new Error(`${f}: description over 170 characters`);
  if (!/^[a-z0-9-]+$/.test(d.slug) || d.slug === "index") throw new Error(`${f}: invalid slug`);
  if (!d.image || !existsSync(`public/blog/media/${d.image}`) || !d.alt || !(d.image_width > 0 && d.image_height > 0))
    throw new Error(`${f}: provide a cover in public/blog/media, dimensions and alt text`);
  if (monthly && !/^\d{4}-(0[1-9]|1[012])\.md$/.test(f)) throw new Error("Use YYYY-MM.md for monthly issues");
  for (const value of [d.date, d.updated ?? d.date]) {
    const date = new Date(value);
    if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== value) throw new Error(`${f}: invalid date ${value}`);
  }
  const [y, mo, da] = d.date.split("-").map(Number);
  const hero = `<figure class="figure"><img src="media/${esc(d.image)}" width="${d.image_width}" height="${d.image_height}" alt="${esc(d.alt)}" fetchpriority="high" /><figcaption>${esc(d.alt)}</figcaption></figure>\n`;
  const src = `<!--title:${esc(d.title)}-->\n<!--meta:SpaceCorps · ${da} ${MONTHS[mo - 1]} ${y} · ${esc(d.tag)}-->\n<!--seo:${esc(d.title)} | SpaceCorps Blog-->\n<!--desc:${esc(d.description)}-->\n${hero}${marked.parse(body)}`;
  return { slug: d.slug, tag: d.tag, d: d.description, t: d.title, src, date: d.date, updated: d.updated ?? d.date, preview: d.preview, image: d.image, imageSize: [Number(d.image_width), Number(d.image_height)], alt: d.alt, keywords: d.keywords, issue: monthly ? f.slice(0, 7) : null };
}).filter(Boolean);
const issues = readPosts("content/monthly", true);
const articles = [
  ...readPosts("content/daily"),
  { slug: "spacecorps-2027", image: "spacecorps-2027-poster.jpg?v=0525", tag: "Game", d: "Three companies, 18 maps, clans, crafting and 30-day seasons. Free on macOS, Windows and Linux.", t: "SpaceCorps 2027 is out: a free space MMO built on our own engine" },
  { slug: "space3d-engine", tag: "Engine", d: "A million instances at ~1,780 fps, async that never blocks a frame, and a headless harness agents can drive.", t: "Space3d: a Rust 3D engine built for AI agents" },
  { slug: "obop", tag: "Product", d: "An open-source business platform built for people and AI agents.", t: "obop: one business, one platform" },
  { slug: "getelec-spaceemit", tag: "Case study", d: "Custom Rust physics software for a client: 17 µs per point instead of 650 ms, with matching results.", t: "47,000× faster electron emission: spaceemit vs GETELEC" },
].map((p) => {
  if (p.src) return p;
  const src = postSrc(p.slug);
  const date = isoDate(field(src, "meta"));
  return { ...p, src, date, updated: field(src, "updated") ?? date };
});

const posts = [...issues, ...articles].sort((a, b) => b.date.localeCompare(a.date));
if (new Set(posts.map((p) => p.slug)).size !== posts.length) throw new Error("duplicate blog slug");

const postImage = (p) => (p.image ? `/blog/media/${p.image}` : `/blog/media/${p.slug}-poster.jpg`);
const postImageSize = { "spacecorps-2027": [1920, 1080], "space3d-engine": [1920, 1080], obop: [1080, 1080], "getelec-spaceemit": [1080, 1080] };
const issueLabel = (p) => `${MONTHS[Number(p.issue.slice(5)) - 1]} ${p.issue.slice(0, 4)}`;
const feature = (p, homePage = false) => `<article class="feature card hud">
    <img src="${postImage(p)}" width="${p.imageSize[0]}" height="${p.imageSize[1]}" alt="${esc(p.alt)}" ${homePage ? 'loading="lazy"' : 'fetchpriority="high"'}>
    <div class="feature-copy">
      <div class="eyebrow"><span class="dot"></span>SpaceCorps Monthly &nbsp;/&nbsp; ${issueLabel(p)}</div>
      <h2><a href="/blog/${p.slug}.html">${esc(p.t)}</a></h2>
      <p>${esc(p.d)}</p>
      <span class="read-issue" aria-hidden="true">Read the issue ${arrow}</span>
    </div>
  </article>`;

// Full-size social cards contain text that is unreadable in a small grid.
// Authors can use a short illustrated label or a local screenshot in the grid.
function preview(p, lazy) {
  const loading = lazy ? ' loading="lazy"' : "";
  if (p.preview?.startsWith("/")) {
    if (!existsSync(`public${p.preview}`)) throw new Error(`Missing preview for ${p.slug}`);
    return `<img class="cover screenshot" src="${esc(p.preview)}" width="1200" height="630"${loading} decoding="async" alt="">`;
  }
  if (p.preview) {
    const [art, ...words] = p.preview.split(" ");
    if (!["processor", "plot", "search", "stack", "terminal"].includes(art) || !words.length)
      throw new Error(`Invalid preview for ${p.slug}`);
    const tone = [...p.slug].reduce((n, ch) => n + ch.charCodeAt(0), 0) % 6;
    return `<div class="tile tone-${tone}" aria-hidden="true"><span>${esc(words.join(" "))}</span><img src="/img/blog/${art}.svg" width="180" height="180"${loading} alt=""></div>`;
  }
  const [width, height] = p.imageSize ?? postImageSize[p.slug];
  return `<img class="cover" src="${postImage(p)}" width="${width}" height="${height}"${loading} decoding="async" alt="">`;
}
const card = (p, lazy = true) => {
  return `<article class="card hud post-card">
    ${preview(p, lazy)}
    <div class="card-body">
      <div class="card-top"><span class="tag">${esc(p.tag)}</span> <time class="meta" datetime="${p.date}">${fmtDate(p.date)}</time></div>
      <h3><a href="/blog/${p.slug}.html">${esc(p.t)}</a></h3><p>${esc(p.d)}</p>
    </div>
  </article>`;
};

const home = `
      ${issues.length ? `<a class="issue-notice" href="/blog/${issues[0].slug}.html"><span>SpaceCorps Monthly</span> ${esc(issues[0].t)} ${arrow}</a>` : ""}
      <section class="hero space" aria-labelledby="hero-h">
        <div class="hero-panel">
          <div class="hero-bg"></div><div class="hero-grid"></div><canvas id="stars" aria-hidden="true"></canvas>
          <div class="hero-copy">
            <p class="eyebrow"><span class="dot"></span>SpaceCorps Technology AB &middot; Sweden</p>
            <h1 id="hero-h">Business software, <span class="grad">developer tools</span> and games.</h1>
            <p class="lead">Our flagship product is <strong>obop</strong>, an open-source platform for CRM, sales and invoicing. We also build tools for developers, the Space3d engine and games of our own.</p>
            <div class="cta"><a class="btn" href="${OBOP}/">Explore obop ${arrow}</a><a class="btn o" href="#open-source">Browse ${tools.length} projects</a></div>
          </div>
          <div id="obop-demo" class="demo" role="group" aria-label="Sample sale in obop">
            <div class="demo-top"><img src="/img/obop.svg" height="32" width="32" alt="" /><strong>obop</strong><span>Interactive demo</span></div>
            <div class="demo-steps" role="group" aria-label="Stage of sale">
              ${["Lead", "Quote", "Invoice"].map((stage, i) => `<button type="button" aria-pressed="${i === 0}"><span>${i+1}</span> ${stage}</button>`).join("")}
            </div>
            <div class="demo-client"><span>SL</span><div><strong>Sjö Logistics</strong><small>Warehouse pilot</small></div><b>€17,250</b></div>
            <div aria-live="polite">
              <div class="demo-step"><strong>Qualified lead</strong><p>The customer needs 25 sensor kits. Use the details from the lead to prepare a quote.</p></div>
              <div class="demo-step" hidden><strong>Quote accepted</strong><p>25 sensor kits at €690 each. The customer accepted the quote. The order is ready to invoice.</p></div>
              <div class="demo-step" hidden><strong>Draft invoice</strong><p>obop copied the order details to the invoice. Review the customer and total before you post it.</p></div>
            </div>
            <div class="demo-footer"><small>Sample data</small><button type="button" data-next>View quote →</button></div>
          </div>
        </div>
      </section>

      <section class="sec" id="products" aria-labelledby="products-h"><div class="wrap">
        ${SECTION("01", "products", "Products", "For businesses and developers")}
        <div class="bento">
          <article class="card hud span-6" id="obop">
            <div class="card-body">
              <div class="card-top"><span class="tag live">Flagship</span><span class="meta">AGPL-3.0-only</span></div>
              <h3><a href="${OBOP}/">obop</a></h3>
              <p>Keep customer conversations, quotes and invoices on one record. AI agents can draft the paperwork for your approval. Run obop on your own server with no per-user fee.</p>
              <div class="chips"><span class="chip">CRM</span><span class="chip">Sales</span><span class="chip">Invoicing</span><span class="chip">Products</span><span class="chip">Contacts</span></div>
              <div class="links"><a class="primary" href="${OBOP}/">Explore obop</a><a href="${OBOP}/blog/">Blog</a><a href="${OBOP}/docs/">Docs</a><a href="${GH}/obop">Source</a></div>
            </div>
          </article>
          <article class="card hud span-6" id="open-runner">
            <div class="card-body">
              <div class="card-top"><span class="tag">Developer tools</span><span class="meta">Rust &middot; MIT</span></div>
              <h3><a href="/blog/open-runner-self-hosted-build-server.html">Open Runner</a></h3>
              <p>Run a build on your own Linux server before you commit. Send a folder over SSH, queue tests in Docker and bring back the logs and files. One dashboard shows the jobs across all your workers.</p>
              <pre class="term"><span class="p">$</span> open-runner --host builder@box check</pre>
              <div class="links"><a class="primary" href="${GH}/open-runner/releases/latest">Download latest release</a><a href="${GH}/open-runner">Source on GitHub</a><a href="/blog/open-runner-self-hosted-build-server.html">Run your first job</a><a href="/blog/open-runner-linux-worker-pool.html">Set up a worker pool</a></div>
            </div>
          </article>
          <article class="card hud span-12 browser-product-card" id="space-browser">
            <div class="card-body">
              <div class="card-top"><span class="tag live">Developer preview</span><span class="meta">Rust &middot; Windows x64</span></div>
              <h3><a href="/space-browser/">Space Browser</a></h3>
              <p>A Rust-native browser project designed for efficient browsing and explicit AI-agent control. Try v0.1.1, the signed Windows developer preview with bounded static public-page rendering and permission-based update offers.</p>
              <div class="chips"><span class="chip">Native desktop</span><span class="chip">Compact tabs</span><span class="chip">AI-first roadmap</span></div>
              <div class="links"><a class="primary" href="/space-browser/">Explore and download</a><a href="${BROWSER}">Source on GitHub</a></div>
            </div>
            <a class="browser-product-card-shot" href="/space-browser/" aria-label="Explore Space Browser"><img src="/img/space-browser-v011.webp" width="1180" height="760" alt="Actual Space Browser v0.1.1 desktop preview displaying its local fixture" loading="lazy" decoding="async" /></a>
          </article>
          <article class="card hud span-12 browser-product-card" id="rust-task-manager">
            <div class="card-body">
              <div class="card-top"><span class="tag live">Open source</span><span class="meta">Rust &middot; MIT &middot; Cross-platform</span></div>
              <h3><a href="/rust-task-manager/">RustTaskManager</a></h3>
              <p>Find what is using your CPU, memory, disks and ports. Review up to an hour of recorded activity, then inspect or manage processes directly in a native desktop app or a terminal.</p>
              <div class="chips"><span class="chip">Windows</span><span class="chip">macOS</span><span class="chip">Linux</span><span class="chip">CLI</span></div>
              <div class="links"><a class="primary" href="/rust-task-manager/">Explore and download</a><a href="${RTM}">Source on GitHub</a></div>
            </div>
            <a class="browser-product-card-shot" href="/rust-task-manager/" aria-label="Explore RustTaskManager"><img src="/img/rust-task-manager-processes.webp" width="1120" height="740" alt="Official RustTaskManager Processes view, with searchable process tree and CPU, memory and disk columns." loading="lazy" decoding="async" /></a>
          </article>
        </div>
        <h2 id="games">Games, engine and simulation</h2>
        <p>We build games in Sweden with our own open-source Rust engine, <a href="https://space3d.dev/">Space3d</a>. See it in action in our space MMO or watch the first footage of our zombie survival game.</p>
        <div class="bento">
          <article class="card hud span-7">
            <div class="trailer">
              <video controls muted playsinline preload="none" width="1280" height="720" aria-label="SpaceCorps 2027 trailer"
                poster="/img/2026-12-14-trailer.webp" src="https://play.spacecorps.tech/media/spacecorps-2027-trailer-20261214.mp4"></video>
              <a class="trailer-cta" href="https://www.youtube.com/watch?v=zd6QK1ZJAlk" target="_blank" rel="noopener noreferrer">
                <svg aria-hidden="true" width="24" height="18" viewBox="0 0 30 22"><rect y="1" width="30" height="20" rx="6" fill="#f03"/><path d="M12 6.5 20 11l-8 4.5Z" fill="#fff"/></svg>
                <span>Watch on YouTube ↗</span>
                <time datetime="PT1M42S">1:42</time>
              </a>
            </div>
            <div class="card-body">
              <div class="card-top"><span class="tag live"><span class="dot"></span>Live</span><span class="tag">Game</span><span class="meta">${version} &middot; ${releaseDate}</span></div>
              <h3><a href="https://play.spacecorps.tech/">SpaceCorps 2027</a></h3>
              <p>In this free space MMO, fly for a corporation, hunt aliens with your clan and climb the season ranking. Play on macOS, Windows, Linux, Android or in your browser.</p>
              <div class="links"><a class="primary" href="https://play.spacecorps.tech/">Download</a><a href="https://web.spacecorps.xyz/">Play in browser</a><a href="${GAME}/blog/2026-12-14-how-to-play/">Beginner’s guide to the space MMO</a><a href="${GAME}/blog/">SpaceCorps game blog</a><a href="${GAME}/wiki.html">SpaceCorps wiki</a><a href="https://play.spacecorps.tech/patchnotes.html">Patch notes</a><a href="/blog/spacecorps-2027.html">Read the launch post</a></div>
            </div>
          </article>
          <article class="card hud span-5">
            <div class="card-body">
              <div class="card-top"><span class="tag">Engine</span><span class="meta">Rust &middot; Apache-2.0</span></div>
              <h3><a href="https://space3d.dev/">Space3d</a></h3>
              <p>A cross-platform game engine in Rust for native, web and mobile. Deterministic simulation, headless rendering and golden-screenshot tests make it a loop an AI agent can verify. It runs SpaceCorps 2027.</p>
              <pre class="term"><span class="c"># build from source with Cargo</span>
<span class="p">$</span> cargo install --git ${GH}/Space3d space3d-cli
<span class="p">$</span> space3d new my_game
<span class="p">$</span> space3d run</pre>
              <div class="links"><a href="${ENGINE}/">Space3d Rust game engine</a><a href="${ENGINE}/blog/">Space3d engine blog</a><a href="${ENGINE}/downloads/">Download SDKs</a><a href="${GH}/Space3d">Source</a><a href="/blog/space3d-engine.html">How it works</a></div>
            </div>
            <div class="shot wide">${picture("station", [800, 1600], "Mission Control in SpaceCorps 2027, rendered by Space3d", "(max-width:980px) 100vw, 500px", 'width="1600" height="900" loading="lazy" decoding="async"')}</div>
          </article>
          <article class="card hud span-4">
            <div class="card-body">
              <div class="card-top"><span class="tag">Game</span><span class="meta">In development</span></div>
              <h3><a href="https://zombiesbysunday.com/">Zombies by Sunday</a></h3>
              <p>A zombie survival game set in Lomvik, a fictional Nordic town. Search buildings for supplies and build a shelter while the outbreak unfolds over a week.</p>
              <div class="links"><a href="https://zombiesbysunday.com/#trailer">Watch the gameplay trailer</a><a href="https://zombiesbysunday.com/news/first-look/">First week in Lomvik</a></div>
            </div>
          </article>
          <article class="card hud span-4">
            <div class="card-body">
              <div class="card-top"><span class="tag">Game</span><span class="tag">macOS</span></div>
              <h3><a href="${GH}/swindle-releases/releases">Swindle</a></h3>
              <p>Bargain with traders in a bazaar and hit your quota in 100 days. Each character uses an AI model running on your Mac.</p>
              <div class="chips"><span class="chip">On-device AI</span><span class="chip">Release 0.1.0</span><span class="chip off">iPhone &amp; iPad planned</span></div>
              <div class="links"><a href="${GH}/swindle-releases/releases">Releases</a><a href="${GH}/open-apple-models">open-apple-models</a></div>
            </div>
          </article>
          <article class="card hud span-4">
            <div class="shot">${picture("molecular", [640, 1200], "A copper crystal in molviewer, with live energy and temperature readings from spacemd", "(max-width:980px) 100vw, 400px", 'width="1200" height="675" loading="lazy" decoding="async"')}</div>
            <div class="card-body">
              <div class="card-top"><span class="tag">Simulation</span><span class="tag">Client work</span></div>
              <h3><a href="/blog/getelec-spaceemit.html">Space3d-Molecular</a></h3>
              <p>Molecular dynamics (<code>spacemd</code>) and thermal-field electron emission (<code>spaceemit</code>) on Space3d.</p>
              <div class="bigstat">47,000&times;<small>faster than GETELEC, 2,456 points, all cores</small></div>
              <div class="links"><a href="/blog/getelec-spaceemit.html">Case study</a><a href="/developers.html#spaceemit-api">API docs</a></div>
            </div>
          </article>
        </div>
      </div></section>

      <section class="sec" id="open-source" aria-labelledby="oss-h"><div class="wrap">
        ${SECTION("02", "oss", "Open source", `${openCount} open-source projects`, `Browse the full collection, including ${tools.length - openCount} other public tools. Try a demo, read a guide or run an example in your terminal after setup.`)}
        <div class="dir-tools">
          <div class="search"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><circle cx="7" cy="7" r="4.5"/><path d="m10.5 10.5 3 3"/></svg><label class="vh" for="q">Search tools and apps</label><input id="q" type="search" placeholder="Search by name, task or command" autocomplete="off" spellcheck="false" /><kbd aria-hidden="true">/</kbd></div>
          <label class="only-open"><input type="checkbox" id="only-open" /> Open source only</label>
          <div class="filters" role="group" aria-label="Filter by category">${filterBtns}</div>
        </div>
        <p class="count" id="count" role="status" aria-live="polite">${tools.length} projects</p>
        <ul class="dir" id="dir">
          ${toolItems}
        </ul>
        <p class="empty" id="empty" hidden>No tool matches that search. Try a different word, or <a href="${GH}">browse every repository on GitHub</a>.</p>
        <p class="proof-note">Open Agents and Open Browser use the Functional Source License. Open Search CRM has no declared licence. <a href="${GH}">All SpaceCorps repositories ${arrow}</a></p>
      </div></section>

      <section class="sec" aria-labelledby="proof-h"><div class="wrap">
        ${SECTION("03", "proof", "Track record", "SpaceCorps on GitHub")}
        <div class="proof">
          <div><div class="n">${stats.org.publicRepos}</div><div class="l">active public repositories under github.com/SpaceCorps</div></div>
          <div><div class="n">${stats.org.rustRepos}</div><div class="l">of them written in Rust</div></div>
          <div><div class="n">${stats.org.openLicensed}</div><div class="l">identified by GitHub as MIT or Apache-2.0</div></div>
          <div><div class="n">${releases}</div><div class="l">game releases in ${weeks} weeks, latest ${version}</div></div>
        </div>
        <p class="proof-note">Game releases come from the <a href="${GAME}/game-release.json">game release feed</a>. GitHub figures as of ${fmtDate(stats.generatedAt)} exclude forks and archived repositories.</p>
      </div></section>

      <section class="sec" id="design-system" aria-labelledby="ds-h"><div class="wrap">
        <div class="ds-grid">
          <div>
            ${SECTION("04", "ds", "Design system", "One system, every screen.", `Our sites and apps share <code>@spacecorps/components</code>: React components, renderers and widgets. The colours and type on this page come straight from its tokens: brand green, zinc neutrals, Geist. Browse every component in Storybook.`)}
            <div class="cta-row"><a class="btn" href="https://storybook.spacecorps.tech">Open Storybook ${arrow}</a><a class="btn o" href="${GH}/storybook">Source and install notes</a></div>
            ${stats.designSystem.latest ? `<p class="proof-note">Latest GitHub release ${stats.designSystem.latest}, MIT.</p>` : ""}
          </div>
          <div class="ds-stage" aria-label="Design token preview">
            <div class="swatches" role="img" aria-label="Colour tokens: brand green, foreground, muted foreground, muted, card, background">
              <span style="background:var(--sc-green);color:#000">sc-green</span><span style="background:var(--foreground);color:var(--background)">foreground</span><span style="background:var(--muted-foreground);color:var(--background)">muted-fg</span><span style="background:var(--muted)">muted</span><span style="background:var(--card);border-left:1px solid var(--line)">card</span><span style="background:var(--background);border-left:1px solid var(--line)">bg</span>
            </div>
            <div class="ds-demo"><a class="btn sm" href="https://storybook.spacecorps.tech">Button</a><a class="btn o sm" href="https://storybook.spacecorps.tech">Outline</a><span class="badge">Badge</span><span class="field">Input field</span></div>
            <div class="type-spec"><span class="aa">Aa</span><span>Geist Variable &middot; Geist Mono Variable<br />self-hosted, latin subset</span></div>
          </div>
        </div>
      </div></section>

      <section class="sec defer" aria-labelledby="how-h"><div class="wrap">
        ${SECTION("05", "how", "How we build", "Small team. Strong defaults.")}
        <div class="principles">
          <div><div class="k">01</div><h3>Rust first</h3><p>Services, the engine and the tools are Rust. The web is TypeScript on Vite+.</p></div>
          <div><div class="k">02</div><h3>Agent-friendly</h3><p>Our service CLIs support <code>--json</code> for agents. Space3d can run tests without a display.</p></div>
          <div><div class="k">03</div><h3>Everything in a container</h3><p>If it runs, it ships as a Docker image. This site is one: Caddy serving static files.</p></div>
          <div><div class="k">04</div><h3>Open by default</h3><p>Source, releases and decisions are public. No cookies or trackers on our sites.</p></div>
        </div>
      </div></section>

      ${issues.length ? `<section class="sec monthly-home" aria-label="SpaceCorps Monthly"><div class="wrap">
        ${feature(issues[0], true)}
        <a class="archive-link" href="/blog/monthly/">All monthly updates ${arrow}</a>
      </div></section>` : ""}

      <section class="sec" id="latest" aria-labelledby="latest-h"><div class="wrap">
        ${SECTION("•", "latest", "Daily", "Latest from our products.", "One real screenshot or render a day, with the story behind it: from the game and from the engine.")}
        <div class="posts latest" id="latest-grid">${latestCards}</div>
      </div></section>

      <section class="sec defer" aria-labelledby="blog-h"><div class="wrap">
        ${SECTION("06", "blog", "Blog", "Articles and guides.")}
        <div class="posts">${articles.slice(0, 4).map((p) => card(p)).join("")}</div>
        <div class="cta-row"><a class="btn o" href="/blog/">All ${posts.length} posts on the SpaceCorps blog</a></div>
      </div></section>

      <section class="band space wrap" aria-labelledby="contact-h">
        <div class="hero-panel">
          <div class="hero-bg"></div><div class="hero-grid"></div>
          <div><p class="eyebrow"><span class="dot"></span>Contact</p><h2 id="contact-h">Questions, bugs, partnerships?</h2><p>Bugs and feature requests are fastest in the product's issue tracker. For everything else, write to us.</p></div>
          <div class="addr"><a href="mailto:hello@spacecorpstechnology.com">hello@spacecorpstechnology.com<small>General</small></a><a href="mailto:security@spacecorpstechnology.com">security@spacecorpstechnology.com<small>Security</small></a><a href="/contact.html">All the ways to reach us<small>&rarr;</small></a></div>
        </div>
      </section>`;

/* ---------------- Structured data (schema.org JSON-LD) ---------------- */
// One Organization, referenced by @id from every other node. The address and numbers are the registered ones
// (Bolagsverket); keep them in step with the footer of SpaceCorps/web.
const ORG_ID = `${SITE}/#org`;
const ORG = {
  "@type": "Organization", "@id": ORG_ID,
  name: "SpaceCorps Technology AB", alternateName: "SpaceCorps", legalName: "SpaceCorps Technology AB",
  url: `${SITE}/`, logo: { "@type": "ImageObject", url: `${SITE}/apple-touch-icon.png`, width: 180, height: 180 },
  image: `${SITE}${SITE_IMAGE}`,
  description: "Swedish software company behind obop, an open-source business platform, developer tools, the Space3d engine and games.",
  email: "hello@spacecorpstechnology.com",
  address: { "@type": "PostalAddress", streetAddress: "Mandelgatan 6", postalCode: "194 37", addressLocality: "Upplands Väsby", addressCountry: "SE" },
  vatID: "SE559608617201",
  identifier: { "@type": "PropertyValue", propertyID: "Swedish organisation number", value: "559608-6172" },
  contactPoint: [
    { "@type": "ContactPoint", contactType: "customer support", email: "hello@spacecorpstechnology.com", url: `${SITE}/contact.html`, availableLanguage: ["English", "Swedish"] },
    { "@type": "ContactPoint", contactType: "security", email: "security@spacecorpstechnology.com", url: `${SITE}/.well-known/security.txt` },
  ],
  knowsAbout: ["Business software", "Developer tools", "Rust programming", "Game engines", "Games", "Electron emission simulation"],
  sameAs: [GH, "https://discord.gg/VjW67tkrTb", "https://play.spacecorps.tech/", "https://space3d.dev/", "https://obop.dev/"],
};
const WEBSITE = { "@type": "WebSite", "@id": `${SITE}/#website`, url: `${SITE}/`, name: "SpaceCorps", inLanguage: "en", publisher: { "@id": ORG_ID } };
const ld = (...nodes) => `
    <script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", "@graph": nodes }).replace(/</g, "\\u003c")}</script>`;
const crumbs = (...items) => ({
  "@type": "BreadcrumbList",
  itemListElement: [["Home", "/"], ...items].map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: `${SITE}${path}` })),
});
const postUrl = (p) => `${SITE}/blog/${p.slug}.html`;

// Self-hosted videos in a post get a VideoObject (seconds from ffprobe). Third-party YouTube embeds are not ours to describe.
const VIDEO_SECONDS = { "spacecorps-2027.mp4": 37, "space3d-engine.mp4": 38, "obop-teaser.mp4": 25, "getelec-spaceemit.mp4": 34, "rust-task-manager-v013.mp4": 32 };
// A video added to an older article has its own publication date.
const VIDEO_UPLOADS = { "rust-task-manager-v013.mp4": "2027-01-02" };
const videoObjects = (p, body) => [...body.matchAll(/<video[^>]*poster="media\/([^"]+)"[^>]*>\s*<source src="media\/([^"]+)"[^>]*>\s*<\/video>\s*(?:<figcaption>([\s\S]*?)<\/figcaption>)?/g)].map(([, poster, file, caption]) => ({
  "@type": "VideoObject", name: p.t, description: caption ? caption.replace(/<[^>]+>/g, "").trim() : p.d,
  thumbnailUrl: `${SITE}/blog/media/${poster}`, contentUrl: `${SITE}/blog/media/${file}`, uploadDate: VIDEO_UPLOADS[file] ?? `${p.date}T08:00:00+00:00`,
  ...(VIDEO_SECONDS[file] ? { duration: `PT${VIDEO_SECONDS[file]}S` } : {}), publisher: { "@id": ORG_ID },
}));
const blogPosting = (p, full = false) => ({
  "@type": "BlogPosting", "@id": `${postUrl(p)}#post`, url: postUrl(p), headline: p.t, description: p.d,
  datePublished: p.date, dateModified: p.updated, inLanguage: "en", ...(p.keywords ? { keywords: p.keywords } : {}),
  image: `${SITE}${postImage(p)}`, author: { "@id": ORG_ID }, publisher: { "@id": ORG_ID },
  ...(full ? { mainEntityOfPage: postUrl(p), isPartOf: { "@id": `${SITE}/blog/#blog` }, articleSection: p.tag } : {}),
});

const jsonld = ld(
  ORG, WEBSITE,
  { "@type": "WebPage", "@id": `${SITE}/#webpage`, url: `${SITE}/`, name: "SpaceCorps | obop, developer tools and games", mainEntity: { "@id": `${OBOP}/#source` }, isPartOf: { "@id": `${SITE}/#website` }, about: { "@id": ORG_ID } },
  {
    "@type": "VideoGame", "@id": "https://play.spacecorps.tech/#game", name: "SpaceCorps 2027", url: "https://play.spacecorps.tech/",
    description: "Free-to-play space MMO: three companies, 18 maps, clans, crafting and 30-day seasons.",
    genre: ["MMO", "Space"], gamePlatform: ["macOS", "Windows", "Linux", "Android", "Web browser"], playMode: "MultiPlayer",
    applicationCategory: "GameApplication", operatingSystem: "macOS, Windows, Linux, Android",
    softwareVersion: stats.game.latest, publisher: { "@id": ORG_ID }, author: { "@id": ORG_ID },
    offers: { "@type": "Offer", price: "0", priceCurrency: "EUR", availability: "https://schema.org/InStock", url: "https://play.spacecorps.tech/" },
  },
  {
    "@type": "SoftwareSourceCode", name: "Space3d", url: "https://space3d.dev/", codeRepository: `${GH}/Space3d`,
    programmingLanguage: "Rust", license: "https://www.apache.org/licenses/LICENSE-2.0", description: "Cross-platform game engine in Rust (native, web, mobile).", author: { "@id": ORG_ID },
  },
  {
    "@type": "SoftwareSourceCode", "@id": `${OBOP}/#source`, name: "obop", url: "https://obop.dev/", codeRepository: `${GH}/obop`,
    programmingLanguage: "Rust", license: "https://github.com/SpaceCorps/obop/blob/v0.2.5/LICENSE", description: "Open-source business software for CRM, sales and invoicing.", author: { "@id": ORG_ID },
  },
  {
    "@type": "ItemList", name: "SpaceCorps Blog", url: `${SITE}/blog/`, numberOfItems: posts.length,
    itemListElement: posts.map((p, i) => ({ "@type": "ListItem", position: i + 1, url: postUrl(p), name: p.t })),
  },
);

out("index.html", shell({
  title: "SpaceCorps | obop, developer tools and games",
  desc: "SpaceCorps Technology AB is a Swedish software company building obop, an open-source CRM and invoicing platform, developer tools and games.",
  path: "/", body: home, jsonld, ogAlt: "SpaceCorps business software, developer tools and games, with a sample sale in obop.",
}));
// The home page's Markdown twin is public/index.md, written by hand.

/* ---------------- Inner pages ---------------- */
// Every generated page is written here and remembered for its Markdown twin and the sitemap (see the end of this file).
// updated: the date of the last real content change (sitemap lastmod); bump it when you edit the page.
const pages = [];
const page = (file, o) => { pages.push({ file, ...o }); out(file, shell(o)); };
const head = (h, lead) => `      <div class="wrap"><header class="page-head"><p class="eyebrow"><span class="dot"></span>SpaceCorps</p><h1>${h}</h1>${lead ? `<p class="lead">${lead}</p>` : ""}</header>`;
const miniCard = (tag, name, text, href) => `<article class="card hud"><div class="card-body"><span class="tag">${tag}</span><h3><a href="${href}">${name}</a></h3><p>${text}</p></div></article>`;

page("space-browser/index.html", {
  md: "/space-browser/index.md", path: "/space-browser/", updated: "2027-01-01",
  title: "Space Browser | Rust-native desktop browser developer preview",
  desc: "Download Space Browser v0.1.1 for Windows x64: a signed Rust-native developer preview with bounded static website rendering, approved update offers and an AI-first roadmap.",
  og: "/img/space-browser-v011.png", ogSize: [1180, 760], ogAlt: "Actual released Space Browser v0.1.1 desktop preview displaying a local test fixture.",
  bodyClass: "browser-product", jsonld: ld(ORG, {
    "@type": "SoftwareApplication", "@id": `${SITE}/space-browser/#software`, name: "Space Browser", url: `${SITE}/space-browser/`, applicationCategory: "BrowserApplication", operatingSystem: "Windows x64", softwareVersion: BROWSER_VERSION, downloadUrl: BROWSER_SETUP, releaseNotes: BROWSER_RELEASE, screenshot: `${SITE}/img/space-browser-v011.png`, description: "Experimental Rust-native desktop browser developer preview with bounded static public HTTP(S) pages and signed update offers; not a general-purpose secure web browser.", publisher: { "@id": ORG_ID }, offers: { "@type": "Offer", price: 0, priceCurrency: "USD" },
  }, crumbs(["Space Browser", "/space-browser/"])),
  body: `      <section class="browser-hero wrap" aria-labelledby="browser-h">
        <div class="browser-hero-copy">
          <a class="back" href="/#products">&larr; SpaceCorps products</a>
          <p class="eyebrow"><span class="dot"></span>Windows x64 &middot; Developer preview</p>
          <h1 id="browser-h">Space Browser</h1>
          <p class="browser-headline">A browser built in Rust, with AI in mind.</p>
          <p class="lead">A native browser project focused on efficient rendering, compact controls and explicit, permission-scoped automation. The second signed Windows developer preview adds static public-page navigation, bounded resource loading and verified future update offers. It is not a feature-complete web browser.</p>
          <div class="browser-actions"><a class="btn" href="${BROWSER_SETUP}">Download for Windows <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M10 3v10m-4-4 4 4 4-4M3 14v3h14v-3"/></svg></a><a class="btn o" href="${BROWSER_PORTABLE}">Portable ZIP</a></div>
          <div class="browser-release"><span class="mono">v${BROWSER_VERSION} &middot; Windows x64</span><a href="${BROWSER}/releases">All releases ${arrow}</a><a href="${BROWSER}">GitHub ${arrow}</a></div>
        </div>
        <figure class="browser-shot"><img src="/img/space-browser-v011.webp" width="1180" height="760" alt="Actual Space Browser v0.1.1 local preview: compact tab strip and address bar above a rendered sample page." fetchpriority="high" decoding="async" /><figcaption>Actual v0.1.1 preview &middot; 1180 &times; 760 &middot; local fixture</figcaption></figure>
      </section>
      <section class="browser-notice wrap" aria-labelledby="preview-note"><div class="browser-notice-inner"><span class="tag">Pre-alpha</span><div><h2 id="preview-note">For developers, not daily browsing.</h2><p>The v0.1.1 developer preview can render trusted local fixtures and bounded static public HTTP(S) pages. It is not a secure general-purpose browser. Remote JavaScript, forms, cookies, logins, downloads, arbitrary cross-origin resources, general Chrome extension compatibility and an untrusted-site OS sandbox are not available. Do not use it for personal accounts, payments, passwords or hostile websites.</p></div></div></section>
      <section class="browser-section wrap" aria-labelledby="available-h"><div class="sec-head"><p class="eyebrow"><span class="dot"></span>01 / What’s new</p><h2 id="available-h">A bigger step forward in v0.1.1.</h2><p class="sub">Keep the compact native tabs, history, address editing, scroll and zoom of the first preview, now with these additional foundations.</p></div>
        <div class="browser-feature-grid">
          <article class="card hud"><div class="card-body"><span class="tag">01 / Updates</span><h3>Verified update offers</h3><p>Installed previews check official GitHub releases in the background. Press <code>Ctrl+Shift+U</code> to approve installation at a clean exit, postpone, skip or disable checks. Portable builds never install automatically.</p></div></article>
          <article class="card hud"><div class="card-body"><span class="tag">02 / Engine</span><h3>Static page rendering</h3><p>Explicitly opened public HTML and text pages can render with native Rust parsing, layout and painting. Approved same-origin stylesheets and PNG/JPEG/WebP images use bounded loading and CSS cache reuse; unsupported content stays inert.</p></div></article>
          <article class="card hud"><div class="card-body"><span class="tag">03 / Foundations</span><h3>AI and extension groundwork</h3><p>Bounded, approved local extension fixtures, isolated execution experiments and WebMCP/agent-control foundations are developing in the project. This is not yet a general Chrome extension engine or live arbitrary-page automation.</p></div></article>
        </div>
      </section>
      <section class="browser-section wrap" aria-labelledby="roadmap-h"><div class="sec-head"><p class="eyebrow"><span class="dot"></span>02 / Roadmap</p><h2 id="roadmap-h">The browser we are building.</h2><p class="sub">These are engineering goals, not features of v0.1.1. Follow the repository for implementation progress.</p></div>
        <div class="browser-roadmap"><article><span class="mono">01</span><div><h3>AI-first and permission-scoped</h3><p>Semantic page inspection, WebMCP and explicit agent authorization, with safe navigation boundaries and auditable actions.</p></div></article><article><span class="mono">02</span><div><h3>Efficient by design</h3><p>Profile real workloads, reduce memory duplication, reuse bounded caches and optimize measured hotspots for modern CPUs without unsupported speed claims.</p></div></article><article><span class="mono">03</span><div><h3>Web compatibility and isolation</h3><p>Work toward standards coverage, independent rendering and extension foundations. Untrusted content must remain isolated before general-purpose browsing is encouraged.</p></div></article></div>
      </section>
      <section class="browser-section wrap" id="download" aria-labelledby="download-h"><div class="browser-download-card"><div><p class="eyebrow"><span class="dot"></span>03 / Download</p><h2 id="download-h">Try the developer preview.</h2><p>Released 1 January 2027. Windows 10 version 2004 or later and Windows 11, x64 only. Both installer and portable executable are Authenticode-signed by SpaceCorps Technology AB. Verify the published SHA-256 checksums and signed provenance. If you have v0.1.0 installed, run the signed v0.1.1 Setup.exe once to upgrade in place; v0.1.0 has no updater. Future eligible previews can be offered by v0.1.1 after validating official checksums, signed product/version metadata, trusted publisher and timestamp. Never bypass signature failures.</p><div class="browser-actions"><a class="btn" href="${BROWSER_SETUP}">Windows installer</a><a class="btn o" href="${BROWSER_PORTABLE}">Portable ZIP</a></div></div><div class="browser-download-links"><a href="${BROWSER_RELEASE}">v0.1.1 release notes ${arrow}</a><a href="${BROWSER_DOWNLOAD}/SHA256SUMS">SHA-256 checksums ${arrow}</a><a href="${BROWSER_DOWNLOAD}/SHA256SUMS.sigstore.json">Signed checksum bundle ${arrow}</a><a href="${BROWSER_DOWNLOAD}/RELEASE-PROVENANCE.json">Release provenance ${arrow}</a><a href="${BROWSER_DOWNLOAD}/RELEASE-PROVENANCE.json.sigstore.json">Signed provenance bundle ${arrow}</a><a href="${BROWSER}/releases">All GitHub releases ${arrow}</a><a href="${BROWSER}">Browse public source ${arrow}</a></div></div></section>`,
});

page("rust-task-manager/index.html", {
  md: "/rust-task-manager/index.md", path: "/rust-task-manager/", updated: "2027-01-02",
  title: "RustTaskManager | Open-source task manager for Windows, macOS and Linux",
  desc: "Download RustTaskManager, a native Rust desktop task manager and CLI for Windows, macOS and Linux. Inspect processes, system performance, open ports and the last hour of activity.",
  og: "/img/rust-task-manager-performance.png", ogSize: [1120, 740], ogAlt: "Official RustTaskManager performance screenshot with per-CPU utilization graphs and resource counters.",
  bodyClass: "rtm-product", jsonld: ld(ORG, {
    "@type": "SoftwareApplication", "@id": `${SITE}/rust-task-manager/#software`, name: "RustTaskManager", url: `${SITE}/rust-task-manager/`, applicationCategory: "UtilitiesApplication", operatingSystem: "Windows, macOS, Linux", softwareVersion: RTM_VERSION, downloadUrl: RTM_RELEASE, releaseNotes: RTM_RELEASE, screenshot: `${SITE}/img/rust-task-manager-performance.png`, description: "Open-source native desktop task manager and terminal utility for inspecting local processes and system performance.", publisher: { "@id": ORG_ID }, offers: { "@type": "Offer", price: 0, priceCurrency: "USD" },
  }, crumbs(["RustTaskManager", "/rust-task-manager/"])),
  body: `      <section class="browser-hero wrap" aria-labelledby="rtm-h">
        <div class="browser-hero-copy">
          <a class="back" href="/#products">&larr; SpaceCorps products</a>
          <p class="eyebrow"><span class="dot"></span>Open source &middot; Native Rust</p>
          <h1 id="rtm-h">RustTaskManager</h1>
          <p class="browser-headline">Know what your computer is doing.</p>
          <p class="lead">See live resource use, find the process occupying a port and investigate activity recorded while the app was open. A native desktop task manager and terminal utility for Windows, macOS and Linux.</p>
          <div class="browser-actions"><a class="btn" href="#download">Download for your OS <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M10 3v10m-4-4 4 4 4-4M3 14v3h14v-3"/></svg></a><a class="btn o" href="${RTM}">Source on GitHub ${arrow}</a></div>
          <div class="browser-release"><span class="mono">v${RTM_VERSION} &middot; MIT</span> <a href="${RTM_LATEST}">Latest release ${arrow}</a><a href="${RTM}/releases">Release history ${arrow}</a></div>
        </div>
        <figure class="browser-shot"><img src="/img/rust-task-manager-performance.webp" width="1120" height="740" alt="Official RustTaskManager Performance view showing four CPU utilization charts and memory, disk and network adapter counters." fetchpriority="high" decoding="async" /><figcaption>Actual product screenshot from the v0.1.0 repository documentation</figcaption></figure>
      </section>
      <section class="browser-section wrap" aria-labelledby="rtm-features"><div class="sec-head"><p class="eyebrow"><span class="dot"></span>01 / Inspect</p><h2 id="rtm-features">Find the process behind the activity.</h2><p class="sub">A single native app to explore resource usage, identify bottlenecks and handle everyday process diagnostics.</p></div>
        <div class="browser-feature-grid">
          <article class="card hud"><div class="card-body"><span class="tag">Processes</span><h3>Live process tree</h3><p>Search apps or individual processes, inspect CPU, memory and disk activity, and view commands. Manage or reprioritize processes where operating-system permissions allow.</p></div></article>
          <article class="card hud"><div class="card-body"><span class="tag">Performance</span><h3>Resource graphs</h3><p>Inspect CPU utilization by logical processor, memory usage, disks and network adapters instead of judging a system by a single number.</p></div></article>
          <article class="card hud"><div class="card-body"><span class="tag">History &amp; ports</span><h3>See what changed</h3><p>Investigate up to an hour of activity captured while the app was running, find which process owns a port and jump to its details.</p></div></article>
        </div>
      </section>
      <section class="browser-section wrap rtm-detail-grid" aria-labelledby="rtm-native"><figure class="browser-shot"><img src="/img/rust-task-manager-processes.webp" width="1120" height="740" alt="Official Processes view with grouped shell processes and resource usage cells." loading="lazy" decoding="async" /><figcaption>Actual product screenshot from the v0.1.0 repository documentation</figcaption></figure><div><p class="eyebrow"><span class="dot"></span>02 / Native workflow</p><h2 id="rtm-native">At home in your terminal, too.</h2><p>Use the included <code>rtm</code> command for live tables, sorting, port lookup and structured JSON. The app samples in the background and uses CPU-specific code paths where supported. No WebView or telemetry is part of the task manager.</p><pre class="term"><span class="p">$</span> rtm list firefox -s memory
<span class="p">$</span> rtm ports 3000
<span class="p">$</span> rtm status --json</pre><p class="rtm-small">Some information about other users' processes needs additional operating-system permissions. Linux GPU monitoring is available with driver-dependent details. GPU monitoring on Windows and macOS, startup programs and service management are not available in v${RTM_VERSION}.</p></div></section>
      <section class="browser-section wrap" id="download" aria-labelledby="rtm-download"><div class="sec-head"><p class="eyebrow"><span class="dot"></span>03 / Download</p><h2 id="rtm-download">Choose your operating system.</h2><p class="sub">Verified downloadable assets from the public v${RTM_VERSION} GitHub release. For newer builds or release notes, check the latest release.</p></div>
        <div class="browser-feature-grid rtm-platforms">${RTM_PLATFORMS.map((p) => `<article class="card hud"><div class="card-body"><h3>${p.title}</h3><p>${p.detail}</p><div class="rtm-platform-links">${p.assets.map(([label, name]) => `<a class="btn o" href="${rtmAsset(name)}" aria-label="${p.title}: ${label}">${label}<svg viewBox="0 0 20 20" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M10 3v10m-4-4 4 4 4-4M3 14v3h14v-3"/></svg></a>`).join(" ")}</div></div></article>`).join("")}</div>
        <div class="rtm-release-note"><p><strong>Verify before installing.</strong> Compare your downloaded file against the release SHA-256 checksums. Check your operating system’s publisher and signature information before installing; a checksum alone does not establish publisher identity.</p><p><strong>Windows updates.</strong> If you are using v0.1.1 or earlier, close Rust Task Manager and manually run the matching v${RTM_VERSION} installer after verifying its checksum. Windows website installations check GitHub daily for stable releases. Use Settings &rarr; About to check now or disable daily checks. The daily check is not an automatic installation. Close the app before running a new installer.</p><div class="browser-actions"><a class="btn" href="${RTM_LATEST}">Latest GitHub release ${arrow}</a><a class="btn o" href="${rtmAsset("SHA256SUMS")}">SHA-256 checksums</a> <a class="btn o" href="${RTM_RELEASE}">v${RTM_VERSION} release notes</a></div></div>
      </section>
      <section class="browser-section wrap" aria-labelledby="rtm-source"><div class="browser-download-card"><div><p class="eyebrow"><span class="dot"></span>04 / Open source</p><h2 id="rtm-source">Built in Rust. Available to everyone.</h2><p>RustTaskManager is published under the MIT license. Inspect the source, report a reproducible issue or follow its development directly on GitHub.</p><div class="browser-actions"><a class="btn" href="${RTM}">Explore the repository ${arrow}</a></div></div><div class="browser-download-links"><a href="${RTM}/issues">Report an issue ${arrow}</a><a href="${RTM}/releases">Browse releases ${arrow}</a><a href="/blog/rust-task-manager-windows-macos-linux.html">Read the SpaceCorps article ${arrow}</a></div></div></section>`,
});
 page("about.html", {
  md: "/about.md", updated: "2027-01-01",
  jsonld: ld(ORG, { "@type": "AboutPage", url: `${SITE}/about.html`, name: "About SpaceCorps", about: { "@id": ORG_ID }, isPartOf: { "@id": `${SITE}/#website` } }, crumbs(["About", "/about.html"])),
  title: "SpaceCorps Technology AB | Swedish software company", cur: "/about.html", path: "/about.html",
  desc: "Meet the Swedish team behind obop, a self-hosted business platform, and see how we use Rust to build developer tools, games and simulations.",
  body: `${head("About SpaceCorps", "SpaceCorps Technology AB is a Swedish software company. Our main product is obop, an open-source business platform you can run on your own servers. We also build developer tools, games and simulation software for researchers.")}
      <div class="two">
        ${miniCard("Business software", "obop", "Track leads in the CRM, send a quote and turn an accepted quote into an invoice.", "https://obop.dev/")}
        ${miniCard("Developer tools", "Open source", "Explore apps, command-line tools, libraries and our design system.", "/#open-source")}
        ${miniCard("Engine", "Space3d", "Our Rust engine for games and molecular simulation.", "https://space3d.dev/")}
        ${miniCard("Games", "Our games", "SpaceCorps 2027, Swindle and Zombies by Sunday.", "/#games")}
      </div>
      <div class="prose">
        <h2>How we work</h2>
        <p>A small team plus AI agents. Rust for services and performance-critical code, TypeScript on Vite+ for the web, everything shipped as containers. Every product site uses the same <a href="https://storybook.spacecorps.tech">design system</a>.</p>
        <h2>Engineering projects you can try</h2>
        <ul>
          <li>Put a spare Linux machine to work as a <a href="/blog/open-runner-self-hosted-build-server.html">self-hosted Docker build server with Open Runner</a>.</li>
          <li>Investigate a CPU spike with <a href="/rust-task-manager/">RustTaskManager’s process history</a> on Windows, macOS or Linux.</li>
          <li>See how we <a href="/blog/headless-game-testing-rust-space3d.html">test Rust games without a display</a> using Space3d.</li>
        </ul>
        <h2>Custom physics software</h2>
        <p>Our <a href="https://github.com/SpaceCorps/Space3d-Molecular">molecular simulation documentation</a> covers molecular dynamics and electron emission. See the <a href="/blog/getelec-spaceemit.html">spaceemit case study</a>: electron-emission modelling 47,000&times; faster than the reference tool.</p>
        <h2>Elsewhere</h2>
        <ul>${SITES.flatMap((s) => s.links).map(([h, t]) => `<li><a href="${h}">${t}</a></li>`).join("")}<li><a href="https://web.spacecorps.xyz/">SpaceCorps 2027 in the browser</a></li><li><a href="https://storybook.spacecorps.tech">SpaceCorps design system (Storybook)</a></li><li><a href="${GH}">SpaceCorps on GitHub</a></li></ul>
      </div></div>`,
});

page("contact.html", {
  md: "/contact.md", updated: "2026-11-21",
  jsonld: ld(ORG, { "@type": "ContactPage", url: `${SITE}/contact.html`, name: "Contact SpaceCorps", about: { "@id": ORG_ID }, isPartOf: { "@id": `${SITE}/#website` } }, crumbs(["Contact", "/contact.html"])),
  title: "Contact | SpaceCorps", cur: "/contact.html", path: "/contact.html",
  desc: "How to reach SpaceCorps: email, issue trackers, Discord and private vulnerability reporting.",
  body: `${head("Get in touch.", "The fastest way to reach us is where the work happens. For anything else, email.")}
      <div class="two">
        <article class="card hud"><div class="card-body"><span class="tag">General</span><h3><a href="mailto:hello@spacecorpstechnology.com">hello@spacecorpstechnology.com</a></h3><p>Partnerships, press, custom software, anything that is not a bug report.</p></div></article>
        <article class="card hud"><div class="card-body"><span class="tag">Security</span><h3><a href="mailto:security@spacecorpstechnology.com">security@spacecorpstechnology.com</a></h3><p>Vulnerability reports. You can also use GitHub's private &ldquo;Report a vulnerability&rdquo; on the affected repository.</p></div></article>
      </div>
      <div class="prose">
        <h2>Questions, bugs and feature requests</h2>
        <ul>
          <li><strong>Game:</strong> <a href="${GH}/play/issues">SpaceCorps 2027 issues</a> or our <a href="https://discord.gg/VjW67tkrTb">Discord</a>.</li>
          <li><strong>Engine:</strong> <a href="${GH}/Space3d/issues">Space3d issues</a>.</li>
          <li><strong>obop:</strong> <a href="${GH}/obop/issues">obop issues</a>.</li>
          <li><strong>Any other tool:</strong> open an issue in its repository on <a href="${GH}">github.com/SpaceCorps</a>.</li>
        </ul>
        <h2>Security</h2>
        <p>Please report vulnerabilities privately, by email or with GitHub's &ldquo;Report a vulnerability&rdquo; (Security tab), not in a public issue.</p>
        <h2>Company</h2>
        <p>SpaceCorps Technology AB, Sweden.</p>
      </div></div>`,
});

page("privacy.html", {
  md: "/privacy.md", updated: "2026-11-21",
  jsonld: ld(ORG, { "@type": "WebPage", url: `${SITE}/privacy.html`, name: "Privacy", publisher: { "@id": ORG_ID }, isPartOf: { "@id": `${SITE}/#website` } }, crumbs(["Privacy", "/privacy.html"])),
  title: "Privacy | SpaceCorps", path: "/privacy.html",
  desc: "spacecorps.tech sets no cookies, runs no analytics and loads nothing from third parties.",
  body: `${head("This site collects nothing about you.")}
      <div class="prose">
        <h2>This website</h2>
        <p>spacecorps.tech sets no cookies, runs no analytics or trackers and loads no third-party scripts, fonts or images. The only thing we store is your light or dark theme choice, in your own browser, if you use the theme switch. Our web server keeps standard request logs (address, time, page) for security and operations, which we do not share.</p>
        <h2>The game</h2>
        <p>SpaceCorps 2027 has its own privacy policy, which covers the client, the game server and the download site: <a href="https://play.spacecorps.tech/privacy/">play.spacecorps.tech/privacy</a>. It is operated by SpaceCorps Technology AB.</p>
        <h2>Our command-line tools</h2>
        <p>They send no telemetry. API credentials you give a tool are stored in your operating system's keystore (macOS Keychain, Linux Secret Service or Windows DPAPI) and are sent only to the service the tool talks to. Each tool's repository documents what it contacts.</p>
        <h2>Contact</h2>
        <p>Questions about privacy: <a href="mailto:hello@spacecorpstechnology.com">hello@spacecorpstechnology.com</a> or see <a href="/contact.html">Contact</a>.</p>
      </div></div>`,
});

page("404.html", {
  md: "/404.md", noindex: true,
  mdText: `# Page not found (404)\n\nThis address does not exist on spacecorps.tech. Start from one of these instead:\n\n- [Home](${SITE}/index.md)\n- [llms.txt](${SITE}/llms.txt): what SpaceCorps is, for agents\n- [Sitemap](${SITE}/sitemap.xml)\n- [Blog](${SITE}/blog/index.md)\n- [Developers and API](${SITE}/developers.md)\n`,
  title: "Page not found | SpaceCorps", path: "/404.html", robots: '\n    <meta name="robots" content="noindex" />',
  desc: "This page does not exist. Head back to the SpaceCorps home page.",
  body: `      <div class="wrap notfound"><div class="code" aria-hidden="true">4<span>0</span>4</div><h1 style="font-size:clamp(1.6rem,3vw,2.4rem);letter-spacing:-.03em;margin:8px 0 12px">Lost in space.</h1><p class="lead" style="color:var(--muted-foreground);max-width:32em">That page is not here. It may have moved, or the link may be wrong.</p><div style="display:flex;flex-wrap:wrap;gap:12px;margin-top:28px"><a class="btn" href="/">Back to home</a><a class="btn o" href="/blog/">Read the blog</a><a class="btn o" href="/#open-source">Browse the tools</a></div></div>`,
});

/* ---------------- Developers ---------------- */
// The developer portal: the one public HTTP API (spaceemit, described by public/openapi.json), the CLIs, the engine docs
// and the machine-readable files. The endpoint table is read from openapi.json, so it cannot drift from the spec.
const api = JSON.parse(readFileSync("public/openapi.json", "utf8"));
const apiBase = api.servers[0].url;
const ops = Object.entries(api.paths).flatMap(([path, v]) => Object.entries(v).map(([m, o]) => ({ m: m.toUpperCase(), path, s: o.summary ?? "" })));
const exampleReq = `curl -sS ${apiBase}/v1/emission \\
  -H 'Content-Type: application/json' \\
  -d '{"field": 5, "workFunction": 4.5, "radius": 50, "temperature": 300}'`;
page("developers.html", {
  title: "Developers: spaceemit API, Rust CLIs and docs | SpaceCorps", cur: "/developers.html", path: "/developers.html", md: "/developers.md", updated: "2026-12-31",
  desc: "For developers: the spaceemit electron emission REST API (no key needed), open-source Rust CLIs, the Space3d engine docs and machine-readable files for agents.",
  jsonld: ld(
    ORG,
    { "@type": "WebAPI", "@id": `${SITE}/developers.html#spaceemit-api`, name: api.info.title, description: "Thermal-field electron emission from metal and semiconductor surfaces: current density, Nottingham heat, energy spectra, barrier, transmission and I–V fitting.", url: `${SITE}/developers.html#spaceemit-api`, documentation: `${SITE}/openapi.json`, provider: { "@id": ORG_ID }, offers: { "@type": "Offer", price: "0", priceCurrency: "EUR", description: "Hosted instance: free, rate-limited, no API key." } },
    crumbs(["Developers", "/developers.html"]),
  ),
  body: `${head("Developers: APIs, CLIs and docs.", "Everything SpaceCorps publishes for developers and AI agents, on one page.")}
      <div class="prose">
        <h2 id="spaceemit-api">spaceemit API</h2>
        <p>A REST API for thermal-field electron emission from metal and semiconductor surfaces: current density, Nottingham heat, energy spectra, barrier, transmission and I&ndash;V fitting. It is the engine behind the <a href="/blog/getelec-spaceemit.html">spaceemit case study</a>.</p>
        <ul>
          <li><strong>Base URL:</strong> <code>${apiBase}</code></li>
          <li><strong>Specification:</strong> <a href="/openapi.json">openapi.json</a> (OpenAPI ${api.openapi}, API version ${api.info.version})</li>
          <li><strong>Authentication:</strong> none. The hosted instance is free and rate-limited; it needs no API key and there is no sign-up.</li>
          <li><strong>Errors:</strong> <code>application/problem+json</code> (RFC 9457). <strong>Versioning:</strong> in the path (<code>/v1</code>), with Deprecation and Sunset headers 90 days before a version is retired.</li>
          <li><strong>Long runs:</strong> <code>POST /v1/jobs</code> answers 202 with a job to poll; <code>POST /v1/batch</code> runs several operations in one call; <code>POST /v1/emission</code> accepts an <code>Idempotency-Key</code> header.</li>
        </ul>
        <h3>Quickstart</h3>
        <pre><code>${esc(exampleReq)}</code></pre>
        <p>Fields: <code>field</code> in V/nm, <code>workFunction</code> in eV, <code>radius</code> in nm (omit for a planar surface), <code>temperature</code> in K. Any field can be an array to compute many points in one request. <code>GET /v1/info</code> lists the defaults, units and models.</p>
        <h3>Endpoints</h3>
        <table><thead><tr><th>Method</th><th>Path</th><th>What it does</th></tr></thead><tbody>
${ops.map((o) => `          <tr><td>${o.m}</td><td><code>${esc(o.path)}</code></td><td>${esc(o.s)}</td></tr>`).join("\n")}
        </tbody></table>
        <h2 id="open-runner">Open Runner</h2>
        <p>Run local changes on a Linux build server over SSH. The <a href="${GH}/open-runner">MIT-licensed Rust CLI</a> queues Docker jobs, streams logs and retrieves build artifacts. Start with <a href="/blog/open-runner-self-hosted-build-server.html">one remote job</a> or <a href="/blog/open-runner-linux-worker-pool.html">share a queue across multiple Linux workers</a>.</p>
        <h2 id="cli">Rust command-line tools</h2>
        <p>${clis.length} MIT-licensed CLIs for services such as Sliplane, Cloudflare, Gmail and LinkedIn. Each prints YAML by default and JSON with <code>--json</code>, so agents can call them directly. Browse them on the <a href="/#open-source">home page</a> or at <a href="${GH}">github.com/SpaceCorps</a>; each repository's README has install steps.</p>
        <h2 id="engine">Space3d engine</h2>
        <p>The Rust game engine behind SpaceCorps 2027, Apache-2.0. Docs at <a href="https://space3d.dev/">space3d.dev</a> (agent docs: <a href="https://space3d.dev/llms.txt">llms.txt</a>), source at <a href="${GH}/Space3d">github.com/SpaceCorps/Space3d</a>.</p>
        <h2 id="game-data">Game data</h2>
        <p>SpaceCorps 2027 publishes a machine-readable release feed at <a href="https://play.spacecorps.tech/release.json">play.spacecorps.tech/release.json</a> and agent docs at <a href="https://play.spacecorps.tech/llms.txt">play.spacecorps.tech/llms.txt</a>.</p>
        <h2 id="machine-readable">Machine-readable files on this site</h2>
        <ul>
          <li><a href="/llms.txt">llms.txt</a>: what SpaceCorps is and when to use it, for AI agents. <a href="/blog/llms.txt">blog/llms.txt</a> lists the posts.</li>
          <li>Markdown: every page has a twin at the same address ending in <code>.md</code> (for example <a href="/developers.md">/developers.md</a>), also served to requests with <code>Accept: text/markdown</code>.</li>
          <li><a href="/openapi.json">openapi.json</a> and the API catalog at <a href="/.well-known/api-catalog">/.well-known/api-catalog</a> (RFC 9727).</li>
          <li><a href="/.well-known/agent-skills/index.json">Agent Skills index</a> and the <a href="/.well-known/ard.json">ARD catalog</a>.</li>
          <li><a href="/sitemap.xml">sitemap.xml</a>, <a href="/blog/feed.xml">blog RSS feed</a>, <a href="/pricing.md">pricing.md</a>.</li>
        </ul>
        <p>Questions: <a href="mailto:hello@spacecorpstechnology.com">hello@spacecorpstechnology.com</a>.</p>
      </div></div>`,
});

/* ---------------- Blog ---------------- */
// Static, crawlable index: /blog/, then /blog/page/2/, ... (newest first, PAGE_SIZE posts each), every page linking to all others.
const PAGE_SIZE = 12;
const pageCount = Math.max(1, Math.ceil(articles.length / PAGE_SIZE));
const pageUrl = (n) => (n === 1 ? "/blog/" : `/blog/page/${n}/`);
const newestPost = posts.map((p) => p.updated).sort().at(-1);
const collectionUpdated = (list) => ["2026-12-30", ...list.map((p) => p.updated)].sort().at(-1);
const pager = (n) => pageCount < 2 ? "" : `
      <nav class="pager" aria-label="Blog pages">${n > 1 ? `<a href="${pageUrl(n - 1)}" rel="prev">&larr; Newer posts</a>` : ""}${Array.from({ length: pageCount }, (_, i) => i + 1).map((i) => `<a href="${pageUrl(i)}" aria-label="Blog page ${i}"${i === n ? ' aria-current="page"' : ""}>${i}</a>`).join("")}${n < pageCount ? `<a href="${pageUrl(n + 1)}" rel="next">Older posts &rarr;</a>` : ""}</nav>`;
const sitesStrip = `
      <section class="sites-strip" aria-labelledby="sites-h"><h2 id="sites-h">Blogs and docs of our products</h2><div>${SITES.map((s) => `<article class="card hud"><div class="card-body"><span class="tag">${s.tag}</span><h3>${s.name}</h3><p>${s.text}</p><ul>${siteLinks(s)}</ul></div></article>`).join("")}</div></section>`;
// Page numbers that no longer exist must not survive a rebuild.
rmSync("blog/page", { recursive: true, force: true });
rmSync("public/blog/page", { recursive: true, force: true });
// These are ordinary links so the whole archive works without JavaScript.
const topics = [
  ["games", "Games & engines", "SpaceCorps 2027, Space3d and Swindle. Explore game development, engine examples and the tools behind our games."],
  ["business", "Business software", "Guides to obop, certification, time tracking and open-source accounting software for Sweden."],
  ["cli", "CLI tools", "Rust command-line tools for hosting, research, publishing and automation, with practical examples for people and agents."],
  ["open-source", "Open source", "Explore open-source projects from SpaceCorps, from on-device AI to desktop apps and browser automation."],
  ["engineering", "Engineering", "How we build and test software, from remote Linux workers to accessible React components and computational physics."],
];
function topicOf({ tag, slug }) {
  if (["Game", "Game tools", "Engine"].includes(tag) || /space3d|spacecorps-2027|players-online/.test(slug)) return "games";
  if (/^(obop|open-source-bookkeeping|time-tracking|rutsa-)/.test(slug)) return "business";
  if (tag === "CLI" || tag === "Release notes") return "cli";
  return tag === "Open source" ? "open-source" : "engineering";
}
const topicPath = (id) => `/blog/topic/${id}/`;
const topicsNav = (current = "") => `<nav class="topics" aria-label="Article topics">
  ${[["", "All articles"], ...topics].map(([id, label]) => `<a href="${id ? topicPath(id) : "/blog/#articles"}"${id === current ? ' aria-current="true"' : ""}>${esc(label)}</a>`).join(" ")}
</nav>`;
const masthead = (heading, archive = false) => `<header class="journal-head"><h1>${esc(heading)}</h1>
  <div>${archive ? '<a href="/blog/">All posts</a>' : '<a href="/blog/monthly/">Monthly archive</a>'}
  <a href="/blog/${archive ? "monthly/" : ""}feed.xml" aria-label="${archive ? "SpaceCorps Monthly" : "SpaceCorps Blog"} RSS feed"><svg aria-hidden="true" viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="5" cy="19" r="1.2"/><path d="M4 11a9 9 0 0 1 9 9M4 4a16 16 0 0 1 16 16"/></svg>RSS</a></div>
</header>`;
const grid = (list, belowFold = false) => `<div class="article-grid">${list.map((p, i) => card(p, belowFold || i >= 3)).join("")}</div>`;
const archivePath = "/blog/monthly/";
const archiveTitle = "SpaceCorps Monthly";
const blogDesc = "Monthly releases from SpaceCorps Technology, plus practical guides to SpaceCorps 2027, the Space3d engine, obop and open-source Rust tools.";
function collection({ path, title, heading, desc, list, body }) {
  const first = path === "/blog/";
  const cover = list[0];
  page(`${path.slice(1)}index.html`, {
    md: `${path}index.md`, updated: path.startsWith("/blog/page/") ? newestPost : collectionUpdated(list), cur: "/blog/", path, title, desc,
    ...(cover ? { og: postImage(cover), ogAlt: cover.alt, ogSize: cover.imageSize ?? postImageSize[cover.slug] } : {}),
    jsonld: ld(ORG, {
      "@type": first ? "Blog" : "CollectionPage", "@id": `${SITE}${path}#blog`, url: `${SITE}${path}`,
      name: heading, description: desc, inLanguage: "en", publisher: { "@id": ORG_ID },
      ...(first ? {} : { isPartOf: { "@id": `${SITE}/blog/#blog` } }),
      [first ? "blogPost" : "hasPart"]: list.map((p) => blogPosting(p)),
    }, crumbs(["Blog", "/blog/"], ...(first ? [] : [[heading, path]]))),
    body: `<div class="wrap journal">${masthead(heading, path === archivePath)}${body}${sitesStrip}</div>`,
  });
}
for (let n = 1; n <= pageCount; n++) {
  const list = articles.slice((n - 1) * PAGE_SIZE, n * PAGE_SIZE);
  const featured = n === 1 ? issues.slice(0, 4) : [];
  const heading = n === 1 ? "SpaceCorps Blog" : `SpaceCorps Blog, page ${n}`;
  collection({
    path: pageUrl(n), heading, list: [...featured, ...list],
    title: n === 1 ? "SpaceCorps Blog | Monthly updates and technical guides" : `${heading} of ${pageCount}`,
    desc: n === 1 ? blogDesc : `Page ${n} of ${pageCount} of the SpaceCorps blog. Articles from ${fmtDate(list.at(-1).date)} to ${fmtDate(list[0].date)} on our games, engine and Rust tools.`,
    body: `${featured.length ? feature(featured[0]) : ""}${featured.length > 1 ? `<section class="library"><h2>Previous issues</h2>${grid(featured.slice(1), true)}</section>` : ""}
      <section id="articles" class="library"><h2>Articles and guides</h2>${topicsNav()}${grid(list, !!featured.length)}${pager(n)}</section>`,
  });
}

const monthlyDesc = "Monthly release reports from SpaceCorps Technology. See what changed in our games, Space3d, obop and developer tools, with screenshots and release notes.";
collection({
  path: archivePath, title: "SpaceCorps Monthly | Company updates and releases", heading: archiveTitle, desc: monthlyDesc, list: issues,
  body: `<p class="journal-intro">${monthlyDesc}</p>
    ${issues.map((p) => `<section class="edition"><h2><time datetime="${p.issue}">${issueLabel(p)}</time></h2>${card(p)}</section>`).join("")}`,
});
for (const [id, label, desc] of topics) {
  const list = articles.filter((p) => topicOf(p) === id);
  collection({
    path: topicPath(id), title: `${label} | SpaceCorps Blog`, heading: label, desc, list,
    body: `<p class="journal-intro">${desc}</p><section class="library"><h2 class="vh">Articles and guides</h2>${topicsNav(id)}${grid(list)}</section>`,
  });
}

// Links from a post to the other sites: by slug first, else by tag.
const ELSEWHERE = {
  games: [[`${GAME}/`, "SpaceCorps 2027: free space MMO"], [`${GAME}/blog/`, "SpaceCorps 2027 game blog"]],
  game: [[`${GAME}/blog/2026-12-14-how-to-play/`, "How to play SpaceCorps 2027: the beginner tutorial"], [`${GAME}/blog/2026-12-14-clan-dungeons/`, "SpaceCorps 2027 clan dungeons"], [`${GAME}/blog/`, "SpaceCorps 2027 game blog"], [`${GAME}/wiki.html`, "SpaceCorps 2027 wiki: ships, weapons and aliens"]],
  engine: [[`${ENGINE}/blog/procedural-jungle-shooter-rust-engine-overgrowth/`, "A procedural jungle shooter in Rust: the Space3d OVERGROWTH demo"], [`${ENGINE}/blog/`, "Space3d engine blog"], [`${ENGINE}/`, "Space3d, the Rust game engine"]],
  obop: [[`${OBOP}/`, "obop, the AI-first business platform"], [`${OBOP}/blog/`, "obop blog"], [`${OBOP}/docs/`, "obop documentation"]],
};
const ELSEWHERE_BY_SLUG = { "spacecorps-2027": "game", "getelec-spaceemit": "engine", "spacemd-molecular-dynamics-rust-nanotip-molviewer": "engine", "obop-certified-package-developer": "obop" };
const ELSEWHERE_BY_TAG = { Game: "games", Engine: "engine", Product: "obop" };
const elsewhere = (p) => {
  const links = ELSEWHERE[ELSEWHERE_BY_SLUG[p.slug] ?? ELSEWHERE_BY_TAG[p.tag]];
  return links ? `\n      <aside class="related"><h2>Read next on our other sites</h2><ul>${links.map(([h, t]) => `<li><a href="${h}">${t}</a></li>`).join("")}</ul></aside>` : "";
};
// "More from the blog" under every post: the posts that share its tag first, then the newest. The newer and older neighbour
// are linked as well, so no post depends on the index alone to be found.
const related = (p, skip) => {
  const others = posts.filter((q) => q !== p && !skip.includes(q)).sort((a, b) => (Number(b.tag === p.tag) - Number(a.tag === p.tag)) || b.date.localeCompare(a.date)).slice(0, 4);
  return others.length ? `\n      <aside class="related"><h2>More from the blog</h2><ul>${others.map((q) => `<li><a href="/blog/${q.slug}.html">${esc(q.t)}</a></li>`).join("")}</ul></aside>` : "";
};
const neighbours = (i) => {
  const newer = posts[i - 1], older = posts[i + 1];
  return `\n      <nav class="post-nav" aria-label="Newer and older posts">${older ? `<a href="/blog/${older.slug}.html" rel="prev"><small>Older</small>${esc(older.t)}</a>` : ""}${newer ? `<a href="/blog/${newer.slug}.html" rel="next"><small>Newer</small>${esc(newer.t)}</a>` : ""}</nav>`;
};
for (const [i, p] of posts.entries()) {
  const body = p.src.replace(/<!--[a-z]+:.*?-->\n?/gs, "");
  const title = field(p.src, "title"), meta = field(p.src, "meta"), desc = p.alt ? p.d : field(p.src, "desc");
  let seo = p.alt ? `${p.t} | SpaceCorps Blog` : (field(p.src, "seo") ?? `${title} | SpaceCorps`).replace(/&amp;/g, "&");
  // Search results cut titles at about 65 characters: drop the site suffix rather than the words.
  if (seo.length > 65) seo = seo.replace(/ \| SpaceCorps( Blog)?$/, "");
  if (p.issue) seo = `${p.t} | ${archiveTitle}`;
  const [id, label] = p.issue ? ["", archiveTitle] : topics.find(([key]) => key === topicOf(p));
  const sectionPath = p.issue ? archivePath : topicPath(id);
  page(`blog/${p.slug}.html`, {
    title: seo, desc, path: `/blog/${p.slug}.html`, cur: "/blog/", md: `/blog/${p.slug}.md`,
    og: postImage(p), ogAlt: p.alt, ogSize: p.imageSize ?? postImageSize[p.slug], ogType: "article", published: p.date, updated: p.updated,
    heading: title.replace(/&amp;/g, "&"), date: p.date,
    jsonld: ld(ORG, blogPosting(p, true), ...videoObjects(p, body), crumbs(["Blog", "/blog/"], [label, sectionPath], [title.replace(/&amp;/g, "&"), `/blog/${p.slug}.html`])),
    body: `      <article class="post"><div class="back"><a href="/blog/">Blog</a> / <a href="${sectionPath}">${esc(label)}</a></div><h1>${title}</h1><p class="meta">${meta.replace(/(\d{1,2} \w+ \d{4})/, `<time datetime="${p.date}">$1</time>`)}</p>
${body}${elsewhere(p)}${related(p, [posts[i - 1], posts[i + 1]])}${neighbours(i)}
      </article>`,
  });
}

/* ---------------- Markdown twins ---------------- */
// Each generated page gets a Markdown copy at its .md address (public/, served as is): the same text without the
// site chrome, for agents (llms.txt, Accept: text/markdown, ?mode=agent, see deploy/Caddyfile). Hand-written twins
// win: public/index.md (home) and any post listed in HANDWRITTEN_MD.
const HANDWRITTEN_MD = new Set(["/blog/getelec-spaceemit.md"]);
const td = new TurndownService({ headingStyle: "atx", codeBlockStyle: "fenced", bulletListMarker: "-", emDelimiter: "*" });
td.use(gfm);
td.addRule("decorative", { filter: (n) => n.getAttribute("aria-hidden") === "true" || (n.nodeName === "IMG" && n.getAttribute("alt") === ""), replacement: () => "" });
td.remove(["script", "style", "svg", "button", "canvas"]);
td.addRule("eyebrow", { filter: (n) => n.nodeName === "P" && /\beyebrow\b/.test(n.getAttribute("class") ?? ""), replacement: () => "" });
td.addRule("pager", { filter: (n) => n.nodeName === "NAV" && /\bpost-nav\b/.test(n.getAttribute("class") ?? ""), replacement: (_, n) => `\n\n${Array.from(n.querySelectorAll("a")).map((a) => `- [${a.lastChild.textContent}](${a.getAttribute("href")})`).join("\n")}\n\n` });
td.addRule("back", { filter: (n) => /\bback\b/.test(n.getAttribute("class") ?? ""), replacement: () => "" });
td.addRule("video", {
  filter: "video",
  replacement: (_, n) => { const src = n.querySelector("source")?.getAttribute("src") ?? n.getAttribute("src"); return src ? `\n\n[Video](${src})\n\n` : ""; },
});
td.addRule("iframe", { filter: "iframe", replacement: (_, n) => { const src = n.getAttribute("src"); return src ? `\n\n[${n.getAttribute("title") || "Video"}](${src})\n\n` : ""; } });
td.addRule("figcaption", { filter: "figcaption", replacement: (c) => `\n\n*${c.trim()}*\n\n` });
const absolutize = (html, path) => html.replace(/\b(href|src|poster)="([^"#][^"]*)"/g, (m, a, u) => /^[a-z]+:/i.test(u) ? m : `${a}="${new URL(u, SITE + path).href}"`);
const yaml = (o) => `---\n${Object.entries(o).filter(([, v]) => v).map(([k, v]) => `${k}: ${JSON.stringify(v)}`).join("\n")}\n---\n\n`;
const mdOf = (pg) => {
  let md = pg.mdText ?? td.turndown(absolutize(pg.body, pg.path)).replace(/\n{3,}/g, "\n\n").trim();
  if (!md.startsWith("# ")) md = `# ${pg.heading ?? pg.title.replace(/ \| SpaceCorps.*$/, "")}\n\n${md}`;
  const front = { title: pg.title, description: pg.desc, canonical: `${SITE}${pg.path}`, date: pg.date, updated: pg.updated };
  return `${yaml(front)}${md}\n`;
};
for (const pg of pages) {
  if (HANDWRITTEN_MD.has(pg.md)) continue;
  out(`public${pg.md}`, mdOf(pg));
}

/* ---------------- Sitemap, feed, blog llms.txt ---------------- */
// The home page changes with the newest post and the daily strip, not only when its own text does.
const HOME_UPDATED = "2027-01-01";
const homeUpdated = [HOME_UPDATED, newestPost, ...dailyItems.map((d) => d.date)].filter(Boolean).sort().at(-1);
const indexed = [{ path: "/", updated: homeUpdated }, ...pages.filter((pg) => !pg.noindex)];
out("public/sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${indexed.map((pg) => `  <url><loc>${SITE}${pg.path}</loc><lastmod>${pg.updated}</lastmod>${pg.og ? `<image:image><image:loc>${SITE}${pg.og.replace(/&/g, "&amp;")}</image:loc></image:image>` : ""}</url>`).join("\n")}
</urlset>
`);

const rfc822 = (iso) => new Date(`${iso}T08:00:00Z`).toUTCString();
const xml = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
function feed(path, name, description, list) {
  out(`public${path}feed.xml`, `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${name}</title>
    <link>${SITE}${path}</link>
    <description>${xml(description)}</description>
    <language>en</language>
    <atom:link href="${SITE}${path}feed.xml" rel="self" type="application/rss+xml" />
    <lastBuildDate>${rfc822(list.map((p) => p.updated).sort().at(-1) ?? HOME_UPDATED)}</lastBuildDate>
${list.map((p) => `    <item>
      <title>${xml(p.t)}</title>
      <link>${postUrl(p)}</link>
      <guid isPermaLink="true">${postUrl(p)}</guid>
      <pubDate>${rfc822(p.date)}</pubDate>
      <category>${xml(p.tag)}</category>
      <description>${xml(p.d)}</description>
    </item>`).join("\n")}
  </channel>
</rss>
`);

}
feed("/blog/", "SpaceCorps Blog", blogDesc, posts);
feed(archivePath, archiveTitle, monthlyDesc, issues);

out("public/blog/llms.txt", `# SpaceCorps Blog

> ${blogDesc} Each post has a Markdown version at the same address ending in .md.

- [SpaceCorps Monthly](${SITE}/blog/monthly/index.md) · [Monthly RSS](${SITE}/blog/monthly/feed.xml)
${topics.map(([id, label]) => `- [${label}](${SITE}${topicPath(id)}index.md)`).join("\n")}

## Posts

${posts.map((p) => `- [${p.t}](${SITE}/blog/${p.slug}.md): ${p.d} (${p.date})`).join("\n")}

## More

- [Company llms.txt](${SITE}/llms.txt)
- [RSS feed](${SITE}/blog/feed.xml)
`);

/* ---------------- Agent Skills index ---------------- */
// /.well-known/agent-skills/index.json lists the skill files with their sha256, so it is regenerated whenever a SKILL.md changes.
const skillsDir = "public/.well-known/agent-skills";
const skills = [
  { name: "spacecorps", description: "Find and use SpaceCorps resources: call the spaceemit electron emission REST API, pick and install a SpaceCorps Rust CLI, and look up the SpaceCorps 2027 game, the Space3d engine and obop.", file: "spacecorps/SKILL.md" },
];
out(`${skillsDir}/index.json`, `${JSON.stringify({
  $schema: "https://schemas.agentskills.io/discovery/0.2.0/schema.json",
  skills: skills.map((k) => ({
    name: k.name, type: "skill-md", description: k.description,
    url: `${SITE}/.well-known/agent-skills/${k.file}`,
    digest: `sha256:${createHash("sha256").update(readFileSync(`${skillsDir}/${k.file}`)).digest("hex")}`,
  })),
}, null, 2)}\n`);
console.log("pages generated");
