// ─── API: POST /api/cron/sync-views ──────────────────────────

import { NextResponse } from "next/server";
import { runViewCountSync } from "@/cron/viewCountFetcher";

export async function POST() {
    try {
        await runViewCountSync();
        return NextResponse.json({ success: true, message: "View counts synced successfully" });
    } catch (err) {
        console.error("Manual sync failed:", err);
        return NextResponse.json(
            { success: false, error: "Failed to sync views" },
            { status: 500 }
        );
    }
}
