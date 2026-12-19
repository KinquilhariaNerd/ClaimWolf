// Fork: covers for itch.io's 100% off games. The list has none, so each game
// page is read for its og:image. Results are cached in storage so the popup
// doesn't read every page again on each open.
import {parseItchCover} from "@/entrypoints/utils/itchSales.ts";
import type {ItchGame} from "@/entrypoints/utils/itchSales.ts";

export const ITCH_COVER_CACHE_KEY = "itchCoverCache";
// A found cover is kept for a week; a page with none is retried after a day.
const HIT_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const MISS_TTL_MS = 24 * 60 * 60 * 1000;
const CONCURRENCY = 4;
const PAGE_TIMEOUT_MS = 15_000;

export type CoverCache = Record<string, {img: string; at: number}>;

export function isCoverFresh(entry: {img: string; at: number} | undefined, now: number): boolean {
    if (!entry) return false;
    const ttl = entry.img ? HIT_TTL_MS : MISS_TTL_MS;
    return now - entry.at < ttl;
}

// Fills in the covers that are missing. Games that can't be read keep none.
export async function fillItchCovers(
    games: ItchGame[],
    cache: CoverCache,
    fetchPage: (link: string) => Promise<string>,
    now: number = Date.now(),
): Promise<{games: ItchGame[]; cache: CoverCache}> {
    const next: CoverCache = {...cache};
    const queue = games.filter((game) => !game.img && !isCoverFresh(cache[game.link], now));
    const fetchOne = async (link: string) => {
        try {
            next[link] = {img: parseItchCover(await fetchPage(link)), at: now};
        } catch (e) {
            console.warn("An itch.io cover failed:", e);
        }
    };
    const workers = Array.from({length: Math.min(CONCURRENCY, queue.length)}, async () => {
        while (queue.length > 0) {
            const game = queue.shift();
            if (game) await fetchOne(game.link);
        }
    });
    await Promise.all(workers);

    const filled = games.map((game) => {
        if (game.img) return game;
        const entry = next[game.link];
        return entry?.img ? {...game, img: entry.img} : game;
    });
    // Only the games on the list now are kept: a game that has left the list
    // would otherwise sit in storage for good.
    const listed = new Set(games.map((game) => game.link));
    const kept: CoverCache = Object.fromEntries(Object.entries(next).filter(([link]) => listed.has(link)));
    return {games: filled, cache: kept};
}

export function fetchItchPage(link: string): Promise<string> {
    return fetch(link, {credentials: "omit", signal: AbortSignal.timeout(PAGE_TIMEOUT_MS)})
        .then((response) => {
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            return response.text();
        });
}
