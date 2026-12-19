// Fork: itch.io games at 100% off, listed only (nothing is claimed). itch.io
// offers no list of them, so this reads the one the open-source ItchClaim
// project publishes: https://github.com/Smart123s/ItchClaim
export const ITCH_LIST_URL = "https://itchclaim.tmbpeter.com/api/active.json";
export const ITCH_LIMIT = 40;

export interface ItchGame {
    title: string;
    link: string;
    // Unix seconds.
    endsAt: number;
    // The game's cover, when the list carries one.
    img: string;
}

// The list is a third party's and its keys aren't fixed here, so the cover is
// looked for: a known key first, then any text in the entry that is an image
// address on itch.io's own image hosts. Anything else is ignored.
const COVER_KEYS = ["cover_image", "cover_url", "cover", "image", "image_url", "img", "thumbnail", "thumb", "banner"];

export function isItchImage(value: unknown): value is string {
    if (typeof value !== "string") return false;
    try {
        const url = new URL(value);
        return url.protocol === "https:" && (url.hostname.endsWith(".itch.zone") || url.hostname.endsWith(".itch.io"))
            && /\.(png|jpe?g|gif|webp)(\?|$)/i.test(url.pathname + url.search);
    } catch {
        return false;
    }
}

export function findItchCover(entry: Record<string, unknown>): string {
    for (const key of COVER_KEYS) {
        if (isItchImage(entry[key])) return entry[key] as string;
    }
    for (const value of Object.values(entry)) {
        if (isItchImage(value)) return value;
        if (value && typeof value === "object" && !Array.isArray(value)) {
            for (const inner of Object.values(value as Record<string, unknown>)) {
                if (isItchImage(inner)) return inner;
            }
        }
    }
    return "";
}

// Only real itch.io pages: the list comes from a third party.
function isItchLink(link: unknown): link is string {
    if (typeof link !== "string") return false;
    try {
        const url = new URL(link);
        return url.protocol === "https:" && url.hostname.endsWith(".itch.io");
    } catch {
        return false;
    }
}

// Claimable games with a sale running now, the most recently started first.
// Null when the answer isn't the expected list.
export function parseItchSales(data: unknown, now: number = Date.now()): ItchGame[] | null {
    if (!Array.isArray(data)) return null;
    const seconds = now / 1000;
    const found: (ItchGame & {startedAt: number})[] = [];
    for (const entry of data) {
        const record = (entry ?? {}) as Record<string, unknown>;
        const {name, url, claimable, sales} = record;
        if (claimable !== true || typeof name !== "string" || !isItchLink(url) || !Array.isArray(sales)) continue;
        const sale = (sales as {start?: unknown, end?: unknown}[]).find((s) =>
            typeof s?.start === "number" && typeof s.end === "number" && s.start <= seconds && seconds < s.end);
        if (!sale) continue;
        found.push({title: name, link: url, startedAt: sale.start as number, endsAt: sale.end as number, img: findItchCover(record)});
    }
    return found
        .sort((a, b) => b.startedAt - a.startedAt)
        .slice(0, ITCH_LIMIT)
        .map(({title, link, endsAt, img}) => ({title, link, endsAt, img}));
}

// The cover a game page advertises (its og:image), when it's an itch.io image.
// Reads the meta tag in either attribute order; anything else is ignored.
export function parseItchCover(html: string): string {
    const tags = html.match(/<meta\b[^>]*>/gi) ?? [];
    for (const tag of tags) {
        if (!/property\s*=\s*["']og:image["']/i.test(tag)) continue;
        const content = tag.match(/content\s*=\s*["']([^"']+)["']/i);
        if (content && isItchImage(content[1])) return content[1];
    }
    return "";
}
