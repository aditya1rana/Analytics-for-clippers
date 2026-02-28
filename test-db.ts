import "dotenv/config";
import { prisma } from "./src/lib/db";

async function checkViews() {
    try {
        const clips = await prisma.clip.findMany({
            select: { id: true, url: true, platformVideoId: true, currentViews: true, platform: true }
        });
        console.log("=== DB Clips and Views ===");
        for (const c of clips) {
            console.log(`[${c.platform}] ID: ${c.platformVideoId} => Views: ${c.currentViews}`);
        }
    } catch (err) {
        console.error("Error connecting to DB:", err);
    } finally {
        process.exit(0);
    }
}

checkViews();
