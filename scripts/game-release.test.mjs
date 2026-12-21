import assert from "node:assert/strict";
import test from "node:test";
import { gameWeeks, validateRelease } from "../src/game-release.js";

const game = { latest: "v0.5.10", latestDate: "2026-12-17", first: "2026-09-25", releases: 56 };

test("release versions sort numerically and only expected fields reach the snapshot", () => {
  assert.deepEqual(validateRelease({ ...game, extra: true }, "v0.5.9"), game);
  assert.deepEqual(validateRelease(game, game.latest), game);
  assert.equal(gameWeeks(game), 12);
});

test("reject stale or malformed feed data before changing the homepage", () => {
  for (const change of [
    { latest: "v0.5.9" }, { latest: "v0.5.11-beta" }, { latestDate: "2026-02-29" },
    { first: "2026-12-18" }, { releases: 0 }, { releases: "56" },
  ]) {
    assert.throws(() => validateRelease({ ...game, ...change }, game.latest), /Invalid or outdated/);
  }
});
