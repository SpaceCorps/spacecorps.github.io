import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";

const root = process.env.SITE_DIR ?? ".";
const read = (file) => readFileSync(root + "/" + file, "utf8");
const asset = (path) => (root === "." ? "public" : "") + path;
const origin = "https://spacecorps.tech";
const sitemap = read(asset("/sitemap.xml"));
const paths = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(([, u]) => new URL(u).pathname);
const page = (path) => read(path.slice(1) + (path.endsWith("/") ? "index.html" : ""));
const blog = paths.filter((p) => p.startsWith("/blog/"));
const stories = blog.filter((p) => p.endsWith(".html"));
const archive = "/blog/monthly/";
const feed = (path) =>
  [...read(asset(path + "feed.xml")).matchAll(/<guid[^>]*>(.*?)<\/guid>/g)].map(
    ([, u]) => new URL(u).pathname,
  );
const monthly = feed(archive);
const links = (path) =>
  [...page(path).matchAll(/<h[23]><a href="(\/blog\/[^"]+\.html)"/g)].map(([, u]) => u);
const sameMembers = (a, b) => assert.deepEqual([...a].sort(), [...b].sort());

test("monthly issues are featured independently of daily articles", () => {
  assert.ok(monthly.length);
  assert.equal(links("/blog/")[0], monthly[0]);
  assert.ok(page("/").includes('href="' + monthly[0] + '"'));
  assert.ok(page("/").indexOf(monthly[0]) < page("/").indexOf("<h1"));
  assert.ok(page("/").indexOf('class="sec monthly-home"') < page("/").indexOf('id="latest"'));
  assert.deepEqual(links(archive), monthly);
  sameMembers(feed("/blog/"), stories);
  for (const story of stories) {
    assert.equal(
      monthly.includes(story),
      page(story).includes('"articleSection":"SpaceCorps Monthly"'),
      story,
    );
  }
});

test("topic pages and pagination each reach every guide exactly once", () => {
  const guides = stories.filter((p) => !monthly.includes(p));
  const paged = blog.filter((p) => p === "/blog/" || p.startsWith("/blog/page/"));
  const topics = blog.filter((p) => p.startsWith("/blog/topic/"));
  sameMembers(
    paged.flatMap(links).filter((p) => !monthly.includes(p)),
    guides,
  );
  sameMembers(topics.flatMap(links), guides);
  for (const path of [...topics, ...paged, archive]) {
    const html = page(path);
    assert.ok(links(path).length, path);
    for (const [, card] of html.matchAll(
      /<article class="card hud post-card">([\s\S]*?)<\/article>/g,
    )) {
      assert.match(card, /<img [^>]+width="\d+" height="\d+"/, path);
    }
  }
});

test("every blog URL has a unique title, metadata, assets and crawlable links", () => {
  const titles = new Set();
  const descriptions = new Set();
  for (const path of blog) {
    const html = page(path);
    const title = html.match(/<title>(.+?)<\/title>/)?.[1];
    const desc = html.match(/<meta name="description" content="(.+?)"/)?.[1];
    assert.ok(title && !titles.has(title), path);
    assert.ok(desc && !descriptions.has(desc), path);
    titles.add(title);
    descriptions.add(desc);
    assert.equal(html.match(/<h1[ >]/g)?.length, 1, path);
    assert.ok(html.includes('rel="canonical" href="' + origin + path + '"'), path);
    assert.ok(
      html.includes("max-image-preview:large") && !html.includes('content="noindex"'),
      path,
    );
    const graph = JSON.parse(
      html.match(/<script type="application\/ld\+json">(.+?)<\/script>/)?.[1],
    )["@graph"];
    const node = graph.find((item) => item.url === origin + path);
    assert.ok(node, path);
    if (path.endsWith(".html")) {
      assert.equal(node["@type"], "BlogPosting");
      assert.ok(html.includes('property="og:image" content="' + node.image + '"'), path);
      assert.ok(sitemap.includes("<image:loc>" + node.image + "</image:loc>"), path);
    }
    const md = path.endsWith("/") ? path + "index.md" : path.replace(/\.html$/, ".md");
    assert.ok(read(asset(md)).includes("# "), md);
    for (const [, ref] of html.matchAll(/(?:href|src|poster)="([^"]+)"/g)) {
      const url = new URL(ref, origin + path);
      if (
        url.origin !== origin ||
        (!url.pathname.startsWith("/blog/") && !url.pathname.startsWith("/img/"))
      )
        continue;
      assert.ok(
        paths.includes(url.pathname) || existsSync(root + "/" + asset(url.pathname)),
        path + " -> " + url.pathname,
      );
    }
  }
});

test("the Apple Models and Open Runner guides link the actual tagged releases and checksums", () => {
  const apple = "/blog/oam-tool-calling-apple-foundation-models-swift-cli-server";
  const appleAsset =
    "https://github.com/SpaceCorps/open-apple-models/releases/download/v0.1.0/open-apple-models-0.1.0-macos-arm64.tar.gz";
  for (const text of [page(apple + ".html"), read(asset(apple + ".md"))]) {
    assert.ok(text.includes(appleAsset));
    assert.ok(text.includes(appleAsset + ".sha256"));
    assert.ok(text.includes("Apple silicon Mac on macOS 27 or later"));
    assert.ok(text.includes("nothing has been measured on an iPhone, iPad or Vision Pro"));
    assert.doesNotMatch(text, /no tagged releases/);
  }
  const runner = "/blog/open-runner-self-hosted-build-server";
  for (const text of [page(runner + ".html"), read(asset(runner + ".md"))]) {
    assert.ok(text.includes("https://github.com/SpaceCorps/open-runner/releases/tag/v0.3.0"));
    assert.ok(text.includes("https://github.com/SpaceCorps/open-runner/releases/download/v0.3.0/SHA256SUMS"));
  }
  assert.ok(page("/").includes('href="https://github.com/SpaceCorps/open-runner/releases/latest">Download latest release'));
  for (const route of [apple, runner]) {
    assert.ok(sitemap.includes("<loc>" + origin + route + ".html</loc><lastmod>2027-01-02</lastmod>"));
  }
});

test("the Spaceship CLI guide offers the verified download before authentication", () => {
  const route = "/blog/spaceship-cli-domains-dns-hosting-rust";
  const download = "https://github.com/SpaceCorps/Spaceship-Cli/releases/tag/v1.0.0";
  for (const text of [page(route + ".html"), read(asset(route + ".md"))]) {
    assert.ok(text.includes(download));
    assert.ok(text.includes("Windows x64, macOS Apple silicon or Intel, or Linux x64 and Arm64 (musl)"));
    assert.ok(text.includes("not the domain registrar itself"));
    assert.ok(text.includes("cargo install --git https://github.com/SpaceCorps/Spaceship-Cli --locked"));
    assert.ok(text.indexOf(download) < text.indexOf("How do I authenticate?"));
  }
});
