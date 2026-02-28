// ─── YouTube Data API v3 Client ─────────────────────────────

import axios from "axios";

const YT_API_KEY = process.env.YOUTUBE_API_KEY;
const YT_BASE = "https://www.googleapis.com/youtube/v3/videos";

/**
 * Fetch view counts for up to 50 YouTube video IDs in a single request.
 * Cost: 1 quota unit per call (videos.list with part=statistics).
 *
 * @returns A map of { videoId → viewCount }
 */
export async function fetchYouTubeViews(
    videoIds: string[]
): Promise<Record<string, number>> {
    const map: Record<string, number> = {};

    // 1. Try Official API if Key exists
    if (YT_API_KEY) {
        try {
            const res = await axios.get(YT_BASE, {
                params: {
                    part: "statistics",
                    id: videoIds.join(","),
                    key: YT_API_KEY,
                },
            });
            for (const item of res.data.items) {
                map[item.id] = parseInt(item.statistics.viewCount, 10);
            }
            return map;
        } catch (err) {
            console.warn("YouTube API failed, falling back to scraping...");
        }
    }

    // 2. Fallback: Scrape public pages sequentially
    for (const id of videoIds) {
        try {
            const res = await axios.get(`https://www.youtube.com/watch?v=${id}`, {
                headers: {
                    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
                    "Accept-Language": "en-US,en;q=0.9",
                }
            });

            // Look for "viewCount":"12345"
            const match = res.data.match(/"viewCount":"(\d+)"/);
            if (match && match[1]) {
                map[id] = parseInt(match[1], 10);
            } else {
                // Fallback: search for something like "12,345 views"
                const fallbackMatch = res.data.match(/(\d{1,3}(?:,\d{3})*) views/);
                if (fallbackMatch && fallbackMatch[1]) {
                    map[id] = parseInt(fallbackMatch[1].replace(/,/g, ""), 10);
                }
            }
        } catch (err) {
            console.warn(`Failed to scrape YouTube views for ${id}`);
            await new Promise(r => setTimeout(r, 1000)); // Be nice
        }
    }

    return map;
}
