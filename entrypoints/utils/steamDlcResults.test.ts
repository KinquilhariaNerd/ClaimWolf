import {describe, expect, it} from "vitest";
import {parseSteamDlcResults, steamDiscoverResultsUrl} from "@/entrypoints/utils/steamGames.ts";

const row = (href: string, title: string, badge: string) =>
    `<a class="search_result_row" href="${href}">
       <img src="https://cdn.example/${title}.jpg">
       <div class="search_discount"><span>${badge}</span></div>
       <span class="title">${title}</span>
     </a>`;

describe("parseSteamDlcResults", () => {
    it("keeps the -100% rows and counts every row for the offset", () => {
        const html = [
            row("https://store.steampowered.com/app/1/A/?snr=1", "Free DLC", "-100%"),
            row("https://store.steampowered.com/app/2/B/?snr=2", "Paid DLC", "-50%"),
        ].join("");
        const result = parseSteamDlcResults(JSON.stringify({results_html: html}));
        expect(result?.rows).toBe(2);
        expect(result?.games.map((g) => g.title)).toEqual(["Free DLC"]);
        expect(result?.games[0].link).toBe("https://store.steampowered.com/app/1/A/");
    });

    it("is null when the answer has no rows", () => {
        expect(parseSteamDlcResults(JSON.stringify({results_html: ""}))).toBeNull();
        expect(parseSteamDlcResults("not json")).toBeNull();
    });
});

describe("steamDiscoverResultsUrl for DLC", () => {
    it("uses the store's Conteúdo adicional and Descontos filters, without maxprice", () => {
        const url = steamDiscoverResultsUrl("top", 0, 100, true);
        expect(url).toContain("category1=21");
        expect(url).toContain("specials=1");
        expect(url).not.toContain("maxprice");
    });
});

describe("parseSteamDlcResults end of the free rows", () => {
    it("is false while every row is -100%", () => {
        const html = row("https://store.steampowered.com/app/1/A/", "Free DLC", "-100%");
        expect(parseSteamDlcResults(JSON.stringify({results_html: html}))?.endOfFree).toBe(false);
    });
    it("is true once a row isn't free", () => {
        const html = [
            row("https://store.steampowered.com/app/1/A/", "Free DLC", "-100%"),
            row("https://store.steampowered.com/app/2/B/", "Paid DLC", "-20%"),
        ].join("");
        expect(parseSteamDlcResults(JSON.stringify({results_html: html}))?.endOfFree).toBe(true);
    });
});
