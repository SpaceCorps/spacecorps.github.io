import { readFileSync, writeFileSync } from "node:fs";
import { fetchGameRelease } from "../src/game-release.js";

const path = "data/stats.json";
const stats = JSON.parse(readFileSync(path, "utf8"));
stats.game = await fetchGameRelease(stats.game.latest);
writeFileSync(path, JSON.stringify(stats, null, 2) + "\n");
console.log("Game release", stats.game.latest);
