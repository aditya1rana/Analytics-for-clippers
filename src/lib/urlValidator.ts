// ─── URL Validator & Parser ─────────────────────────────────

export type Platform = "youtube" | "tiktok" | "instagram";

export interface ParsedClipURL {
    platform: Platform;
    videoId: string;
}

/**
 * Platform-specific regex patterns.
 * Each array entry captures the video/reel ID in group 1.
 * We try multiple patterns per platform for flexibility.
 */
const YOUTUBE_PATTERNS: RegExp[] = [
    // YouTube Shorts
    /^https?:\/\/(?:www\.)?youtube\.com\/shorts\/([a-zA-Z0-9_-]{11})/,
    // youtu.be short links
    /^https?:\/\/youtu\.be\/([a-zA-Z0-9_-]{11})/,
    // Regular YouTube watch URLs: youtube.com/watch?v=VIDEO_ID
    /^https?:\/\/(?:www\.)?youtube\.com\/watch\?.*v=([a-zA-Z0-9_-]{11})/,
    // YouTube embed
    /^https?:\/\/(?:www\.)?youtube\.com\/embed\/([a-zA-Z0-9_-]{11})/,
    // YouTube Music
    /^https?:\/\/music\.youtube\.com\/watch\?.*v=([a-zA-Z0-9_-]{11})/,
];

const TIKTOK_PATTERNS: RegExp[] = [
    // Standard: tiktok.com/@user/video/VIDEO_ID
    /^https?:\/\/(?:www\.)?tiktok\.com\/@[\w.-]+\/video\/(\d+)/,
    // Short link: vm.tiktok.com/XXXX
    /^https?:\/\/vm\.tiktok\.com\/([\w-]+)/,
    // Mobile share: m.tiktok.com
    /^https?:\/\/m\.tiktok\.com\/v\/(\d+)/,
    // tiktok.com/t/XXXX (newer share format)
    /^https?:\/\/(?:www\.)?tiktok\.com\/t\/([\w-]+)/,
];

const INSTAGRAM_PATTERNS: RegExp[] = [
    // Reels: instagram.com/reel/CODE or /reels/CODE
    /^https?:\/\/(?:www\.)?instagram\.com\/(?:reels?|p)\/([a-zA-Z0-9_-]+)/,
];

/**
 * Attempt to parse a clip URL into its platform and video ID.
 * Returns `null` if the URL doesn't match any supported platform.
 */
export function parseClipUrl(url: string): ParsedClipURL | null {
    const trimmed = url.trim();

    const platformPatterns: [Platform, RegExp[]][] = [
        ["youtube", YOUTUBE_PATTERNS],
        ["tiktok", TIKTOK_PATTERNS],
        ["instagram", INSTAGRAM_PATTERNS],
    ];

    for (const [platform, patterns] of platformPatterns) {
        for (const regex of patterns) {
            const match = trimmed.match(regex);
            if (match?.[1]) {
                return { platform, videoId: match[1] };
            }
        }
    }
    return null;
}

/**
 * Build an embed URL for a given platform and video ID.
 */
export function getEmbedUrl(platform: Platform, videoId: string): string {
    const embedBuilders: Record<Platform, (id: string) => string> = {
        youtube: (id) => `https://www.youtube.com/embed/${id}`,
        tiktok: (id) => `https://www.tiktok.com/embed/v2/${id}`,
        instagram: (id) => `https://www.instagram.com/reel/${id}/embed`,
    };
    return embedBuilders[platform](videoId);
}
