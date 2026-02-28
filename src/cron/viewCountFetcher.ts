// ─── View Count Cron Job Orchestrator ───────────────────────

import { prisma } from "../lib/db";
import { fetchYouTubeViews } from "./youtube";
import { fetchTikTokViews } from "./tiktok";
import { fetchInstagramViews } from "./instagram";

function today(): Date {
    const d = new Date();
    d.setUTCHours(0, 0, 0, 0);
    return d;
}

function sleep(ms: number) {
    return new Promise((r) => setTimeout(r, ms));
}

interface ClipRecord {
    id: string;
    platform: string;
    platformVideoId: string;
    currentViews: bigint;
}

// ── YouTube: batch 50 IDs per request ───────────────────────
async function processYouTubeBatches(clips: ClipRecord[]) {
    const BATCH_SIZE = 50;

    for (let i = 0; i < clips.length; i += BATCH_SIZE) {
        const batch = clips.slice(i, i + BATCH_SIZE);
        const ids = batch.map((c) => c.platformVideoId);

        try {
            const viewMap = await fetchYouTubeViews(ids);

            for (const clip of batch) {
                const newViews = viewMap[clip.platformVideoId] ?? Number(clip.currentViews);
                const delta = newViews - Number(clip.currentViews);

                await prisma.$transaction([
                    prisma.clip.update({
                        where: { id: clip.id },
                        data: { currentViews: BigInt(newViews) },
                    }),
                    prisma.dailyViewSnapshot.upsert({
                        where: { uq_clip_date: { clipId: clip.id, capturedAt: today() } },
                        create: {
                            clipId: clip.id,
                            viewCount: BigInt(newViews),
                            delta: BigInt(delta),
                            capturedAt: today(),
                        },
                        update: {
                            viewCount: BigInt(newViews),
                            delta: BigInt(delta),
                        },
                    }),
                ]);
            }
        } catch (err) {
            console.error("[CRON] YouTube batch failed:", err);
        }

        // Small delay between batches to respect quota
        await sleep(200);
    }
}

// ── TikTok: 1 req/sec pacing ───────────────────────────────
async function processTikTokSequential(clips: ClipRecord[]) {
    for (const clip of clips) {
        try {
            const newViews = await fetchTikTokViews(clip.platformVideoId);
            const delta = newViews - Number(clip.currentViews);

            await prisma.$transaction([
                prisma.clip.update({
                    where: { id: clip.id },
                    data: { currentViews: BigInt(newViews) },
                }),
                prisma.dailyViewSnapshot.upsert({
                    where: { uq_clip_date: { clipId: clip.id, capturedAt: today() } },
                    create: {
                        clipId: clip.id,
                        viewCount: BigInt(newViews),
                        delta: BigInt(delta),
                        capturedAt: today(),
                    },
                    update: {
                        viewCount: BigInt(newViews),
                        delta: BigInt(delta),
                    },
                }),
            ]);
        } catch (err) {
            console.warn(`[CRON] TikTok fetch failed for ${clip.platformVideoId}:`, err);
        }

        // 1 request per second to stay under rate limit
        await sleep(1000);
    }
}

// ── Instagram: 1 req/sec pacing ─────────────────────────────
async function processInstagramSequential(clips: ClipRecord[]) {
    for (const clip of clips) {
        try {
            const newViews = await fetchInstagramViews(clip.platformVideoId);
            const delta = newViews - Number(clip.currentViews);

            await prisma.$transaction([
                prisma.clip.update({
                    where: { id: clip.id },
                    data: { currentViews: BigInt(newViews) },
                }),
                prisma.dailyViewSnapshot.upsert({
                    where: { uq_clip_date: { clipId: clip.id, capturedAt: today() } },
                    create: {
                        clipId: clip.id,
                        viewCount: BigInt(newViews),
                        delta: BigInt(delta),
                        capturedAt: today(),
                    },
                    update: {
                        viewCount: BigInt(newViews),
                        delta: BigInt(delta),
                    },
                }),
            ]);
        } catch (err) {
            console.warn(`[CRON] Instagram fetch failed for ${clip.platformVideoId}:`, err);
        }

        // 1 request per second to avoid triggering Instagram blocks
        await sleep(1000);
    }
}

// ── Main Entry Point ────────────────────────────────────────
export async function runViewCountSync() {
    console.log("⏰ Starting daily view-count sync");

    try {
        const clips = await prisma.clip.findMany({
            where: { status: "accepted" },
            select: {
                id: true,
                platform: true,
                platformVideoId: true,
                currentViews: true,
            },
        });

        const youtube = clips.filter((c: any) => c.platform === "youtube");
        const tiktok = clips.filter((c: any) => c.platform === "tiktok");
        const instagram = clips.filter((c: any) => c.platform === "instagram");

        await processYouTubeBatches(youtube);
        await processTikTokSequential(tiktok);
        await processInstagramSequential(instagram);

        console.log("✅ View-count sync complete");
    } catch (err) {
        console.error("❌ View-count sync failed:", err);
    }
}
