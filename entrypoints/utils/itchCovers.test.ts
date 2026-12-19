import {describe, expect, it} from "vitest";
import {fillItchCovers, isCoverFresh} from "@/entrypoints/utils/itchCovers.ts";
import {parseItchCover} from "@/entrypoints/utils/itchSales.ts";
import type {ItchGame} from "@/entrypoints/utils/itchSales.ts";

const COVER = "https://img.itch.zone/aW1n/315x250/cover.png";

describe("parseItchCover", () => {
    it("reads og:image in either attribute order", () => {
        expect(parseItchCover(`<meta property="og:image" content="${COVER}">`)).toBe(COVER);
        expect(parseItchCover(`<meta content="${COVER}" property='og:image' />`)).toBe(COVER);
    });
    it("ignores images that aren't itch.io's", () => {
        expect(parseItchCover(`<meta property="og:image" content="https://evil.example/x.png">`)).toBe("");
    });
    it("is empty when the page has no cover", () => {
        expect(parseItchCover("<html><head></head></html>")).toBe("");
    });
});

describe("isCoverFresh", () => {
    const now = 10_000_000_000;
    it("keeps a found cover for a week and a miss for a day", () => {
        expect(isCoverFresh({img: COVER, at: now - 6 * 24 * 3600 * 1000}, now)).toBe(true);
        expect(isCoverFresh({img: "", at: now - 2 * 24 * 3600 * 1000}, now)).toBe(false);
        expect(isCoverFresh(undefined, now)).toBe(false);
    });
});

describe("fillItchCovers", () => {
    const game = (link: string, img = ""): ItchGame => ({title: link, link, endsAt: 0, img});

    it("fills missing covers from the pages and caches them", async () => {
        const pages: Record<string, string> = {
            "https://a.itch.io/g": `<meta property="og:image" content="${COVER}">`,
            "https://b.itch.io/h": "<html></html>",
        };
        const {games, cache} = await fillItchCovers(
            [game("https://a.itch.io/g"), game("https://b.itch.io/h")],
            {},
            async (link) => pages[link],
            1000,
        );
        expect(games[0].img).toBe(COVER);
        expect(games[1].img).toBe("");
        expect(cache["https://a.itch.io/g"].img).toBe(COVER);
    });

    it("doesn't read a page again while its cache entry is fresh", async () => {
        let reads = 0;
        const cache = {"https://a.itch.io/g": {img: COVER, at: 1000}};
        const {games} = await fillItchCovers(
            [game("https://a.itch.io/g")],
            cache,
            async () => { reads++; return ""; },
            2000,
        );
        expect(reads).toBe(0);
        expect(games[0].img).toBe(COVER);
    });

    it("keeps a game when its page fails", async () => {
        const {games} = await fillItchCovers(
            [game("https://a.itch.io/g")],
            {},
            async () => { throw new Error("offline"); },
            1000,
        );
        expect(games[0].img).toBe("");
    });

    it("drops cache entries for games no longer on the list", async () => {
        const cache = {"https://gone.itch.io/x": {img: COVER, at: 1000}};
        const {cache: kept} = await fillItchCovers(
            [game("https://a.itch.io/g")],
            cache,
            async () => "",
            2000,
        );
        expect(kept["https://gone.itch.io/x"]).toBeUndefined();
        expect(Object.keys(kept)).toEqual(["https://a.itch.io/g"]);
    });
});
