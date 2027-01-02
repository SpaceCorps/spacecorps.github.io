import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import test from "node:test";

const root = process.env.SITE_DIR ?? ".";
const home = readFileSync(root + "/index.html", "utf8");
const directory = home.match(/<ul class="dir" id="dir">([\s\S]*?)<\/ul>/)[1];
const tools = ["projects", "clis"].flatMap((file) =>
  JSON.parse(readFileSync("data/" + file + ".json", "utf8")),
);

test("obop leads the homepage and games remain accessible", () => {
  const hero = home.match(/<section class="hero space"[\s\S]*?<\/section>/)[0];
  assert.match(hero, /href="https:\/\/obop.dev\/"/);
  assert.equal((hero.match(/class="demo-step"/g) ?? []).length, 3);
  assert.ok(
    home.indexOf('id="obop"') > 0 && home.indexOf('id="obop"') < home.indexOf('id="games"'),
  );
  for (const name of ["SpaceCorps 2027", "Swindle", "Zombies by Sunday"]) {
    assert.ok(home.includes(">" + name + "</a>"));
  }
});

test("each project has a unique repository and an example, demo or guide", () => {
  const repos = new Set(tools.map((tool) => tool.repo));
  assert.equal(repos.size, tools.length);
  const links = [...directory.matchAll(/href="https:\/\/github.com\/SpaceCorps\/([^"#]+)"/g)];
  assert.equal(links.length, tools.length);
  assert.deepEqual(new Set(links.map((match) => match[1])), repos);
  for (const tool of tools) {
    assert.ok(tool.example || tool.guide || tool.url, tool.repo);
    if (tool.guide) {
      assert.ok(existsSync(root + "/blog/" + tool.guide + ".html"), tool.guide);
    }
  }
  for (const [, target] of directory.matchAll(/href="(#[^"]+)"/g)) {
    assert.ok(home.includes('id="' + target.slice(1) + '"'), target);
  }
});

test("the open-source count excludes restricted and undeclared licences", () => {
  const items = directory.match(/<li [\s\S]*?<\/li>/g);
  assert.equal(items.length, tools.length);
  const open = items.filter((item) => item.includes('data-open="true"'));
  assert.ok(home.includes(open.length + " open-source projects"));
  assert.ok(home.includes("Browse " + items.length + " projects"));
  for (const item of open) {
    assert.doesNotMatch(item, /FSL-|No licence declared|Check repository/);
  }
});


test("Space Browser product is discoverable, honest, downloadable and indexed", () => {
  const page = readFileSync(root + "/space-browser/index.html", "utf8");
  const sitemap = readFileSync(root + "/public/sitemap.xml", "utf8");
  const markdown = readFileSync(root + "/public/space-browser/index.md", "utf8");
  assert.match(home, /href="\/space-browser\/">Space Browser<\/a>/);
  assert.match(page, /<link rel="canonical" href="https:\/\/spacecorps\.tech\/space-browser\/"/);
  for (const asset of ["space-browser-v0.1.1-windows-x64-setup.exe", "space-browser-v0.1.1-windows-x64.zip", "SHA256SUMS", "SHA256SUMS.sigstore.json", "RELEASE-PROVENANCE.json", "RELEASE-PROVENANCE.json.sigstore.json"]) {
    const url = "https://github.com/SpaceCorps/space-browser/releases/download/v0.1.1/" + asset;
    assert.ok(page.includes(url), url);
    assert.ok(markdown.includes(url), url);
  }
  assert.match(page, /<h1 id="browser-h">Space Browser<\/h1>/);
  assert.match(page, /not a secure general-purpose browser/);
  assert.match(page, /not features of v0.1.1/);
  assert.match(page, /v0.1.0 has no updater/);
  assert.match(page, /Ctrl\+Shift\+U/);
  assert.match(page, /Portable builds never install automatically/);
  assert.match(page, /Remote JavaScript, forms, cookies, logins, downloads/);
  assert.match(sitemap, /<loc>https:\/\/spacecorps\.tech\/space-browser\/<\/loc>/);
  assert.ok(existsSync(root + "/public/img/space-browser-v011.webp"));
  assert.ok(existsSync(root + "/public/img/space-browser-v011.png"));
});

test("RustTaskManager is discoverable, indexed and links only to verified platform assets", () => {
  const page = readFileSync(root + "/rust-task-manager/index.html", "utf8");
  const sitemap = readFileSync(root + "/public/sitemap.xml", "utf8");
  const markdown = readFileSync(root + "/public/rust-task-manager/index.md", "utf8");
  const llms = readFileSync(root + "/public/llms.txt", "utf8");
  const official = "https://github.com/SpaceCorps/rust-task-manager";
  const assets = [
    "RustTaskManager-windows-x64-setup.exe", "RustTaskManager-windows-arm64-setup.exe",
    "RustTaskManager-macos.dmg", "RustTaskManager-macos.pkg",
    "RustTaskManager-linux-amd64.deb", "RustTaskManager-linux-arm64.deb",
    "RustTaskManager-linux-amd64.tar.gz", "RustTaskManager-linux-arm64.tar.gz", "SHA256SUMS",
  ];
  assert.ok(home.includes('href="/rust-task-manager/">RustTaskManager</a>'));
  assert.ok(directory.includes('href="/rust-task-manager/"'));
  assert.ok(directory.includes('href="' + official + '"'));
  assert.ok(page.includes('<link rel="canonical" href="https://spacecorps.tech/rust-task-manager/"'));
  assert.ok(page.includes('<h1 id="rtm-h">RustTaskManager</h1>'));
  assert.ok(page.includes('href="' + official + '/releases/latest"'));
  for (const asset of assets) {
    const url = official + "/releases/download/v0.1.3/" + asset;
    assert.ok(page.includes('href="' + url + '"'), url);
    assert.ok(markdown.includes(url), url);
  }
  for (const text of [page, markdown]) {
    assert.ok(text.includes("SHA-256 checksums"));
    assert.ok(text.includes("checksum alone does not establish publisher identity"));
    assert.ok(text.includes("Linux GPU monitoring is available with driver-dependent details"));
    assert.doesNotMatch(text, /setup-signed\.exe|SHA256SUMS-website|Signed catalog/);
    assert.ok(!text.includes(official + "/releases/download/v0.1.1/"));
  }
  assert.ok(page.includes("Settings &rarr; About"));
  assert.ok(page.includes("check GitHub daily for stable releases"));
  assert.ok(page.includes("not an automatic installation"));
  assert.ok(page.includes('"softwareVersion":"0.1.3"'));
  assert.ok(!page.includes(official + "/releases/download/v0.1.0/"));
  assert.ok(!markdown.includes(official + "/releases/download/v0.1.0/"));
  assert.ok(page.includes("while the app was running"));
  assert.ok(page.includes("v0.1.0 repository documentation"));
  assert.ok(sitemap.includes("<loc>https://spacecorps.tech/rust-task-manager/</loc>"));
  assert.ok(llms.includes("https://spacecorps.tech/rust-task-manager/"));
  for (const name of ["processes", "performance"]) {
    assert.ok(existsSync(root + "/public/img/rust-task-manager-" + name + ".webp"));
    assert.ok(existsSync(root + "/public/img/rust-task-manager-" + name + ".png"));
  }
});

test("the company links to both games and keeps one Markdown product table", () => {
  const markdown = readFileSync(root + "/public/index.md", "utf8");
  const products = markdown.split("## Products")[1].split("## Our other sites")[0].trim();
  for (const row of products.split("\n")) assert.equal(row.split("|").length, 6, row);
  for (const url of [
    "https://play.spacecorps.tech/blog/2026-12-14-how-to-play/",
    "https://zombiesbysunday.com/#trailer",
    "https://zombiesbysunday.com/news/first-look/",
  ]) {
    assert.ok(home.includes('href="' + url + '"'), url);
    assert.ok(products.includes("(" + url + ")"), url);
  }
});
