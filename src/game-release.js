// Shared by the homepage and its scheduled static snapshot.
const feed = "https://play.spacecorps.tech/game-release.json";

function isDate(value) {
  return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    Number.isFinite(Date.parse(value)) && new Date(value).toISOString().startsWith(value);
}

export async function fetchGameRelease(current) {
  const response = await fetch(feed, { cache: "no-store", signal: AbortSignal.timeout(8000) });
  if (!response.ok) throw new Error("Release feed HTTP " + response.status);
  return validateRelease(await response.json(), current);
}

export function validateRelease({ latest, latestDate, first, releases }, current) {
  if (typeof latest !== "string" || !/^v\d+\.\d+\.\d+$/.test(latest) ||
      latest.localeCompare(current, "en", { numeric: true }) < 0 ||
      !isDate(latestDate) || !isDate(first) || first > latestDate ||
      !Number.isSafeInteger(releases) || releases < 1) {
    throw new Error("Invalid or outdated game release");
  }
  return { releases, latest, latestDate, first };
}

export function gameWeeks(game) {
  return Math.max(1, Math.round((Date.parse(game.latestDate) - Date.parse(game.first)) / (7 * 864e5)));
}

export function formatDate(iso) {
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "numeric", month: "short", year: "numeric", timeZone: "UTC",
  });
}
