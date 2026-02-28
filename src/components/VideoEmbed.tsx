"use client";

// ─── Universal Video Embed Component ────────────────────────

interface VideoEmbedProps {
    platform: "youtube" | "tiktok" | "instagram";
    videoId: string;
    className?: string;
}

const EMBED_URLS: Record<string, (id: string) => string> = {
    youtube: (id) => `https://www.youtube.com/embed/${id}`,
    tiktok: (id) => `https://www.tiktok.com/embed/v2/${id}`,
    instagram: (id) => `https://www.instagram.com/p/${id}/embed`,
};

export function VideoEmbed({ platform, videoId, className }: VideoEmbedProps) {
    const src = EMBED_URLS[platform]?.(videoId);
    if (!src) return <p className="text-red-400 text-sm">Unsupported platform</p>;

    return (
        <iframe
            src={src}
            className={className ?? "w-full aspect-[9/16] rounded-xl"}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope"
            allowFullScreen
            loading="lazy"
            title={`${platform} video embed`}
        />
    );
}
