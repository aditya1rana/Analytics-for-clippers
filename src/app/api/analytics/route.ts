// ─── API Route: GET /api/analytics ──────────────────────────

import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";

export async function GET() {
    try {
        // Total accepted clips
        const totalAccepted = await prisma.clip.count({
            where: { status: "accepted" },
        });

        // Total pending clips
        const totalPending = await prisma.clip.count({
            where: { status: "pending" },
        });

        // Total rejected clips
        const totalRejected = await prisma.clip.count({
            where: { status: "rejected" },
        });

        // Aggregate view count across all accepted clips
        const viewsAgg = await prisma.clip.aggregate({
            where: { status: "accepted" },
            _sum: { currentViews: true },
        });

        // Recent snapshots for chart (last 30 days, aggregated)
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

        const snapshots = await prisma.dailyViewSnapshot.groupBy({
            by: ["capturedAt"],
            _sum: { viewCount: true, delta: true },
            where: { capturedAt: { gte: thirtyDaysAgo } },
            orderBy: { capturedAt: "asc" },
        });

        return NextResponse.json({
            success: true,
            data: {
                totalAccepted,
                totalPending,
                totalRejected,
                totalViews: Number(viewsAgg._sum.currentViews ?? 0),
                dailySnapshots: snapshots.map((s) => ({
                    date: s.capturedAt,
                    totalViews: Number(s._sum.viewCount ?? 0),
                    dailyGrowth: Number(s._sum.delta ?? 0),
                })),
            },
        });
    } catch (error) {
        console.error("[GET /api/analytics] Error:", error);
        return NextResponse.json(
            { success: false, error: "Internal server error" },
            { status: 500 }
        );
    }
}
