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
