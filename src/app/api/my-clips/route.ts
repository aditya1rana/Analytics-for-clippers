// ─── API: GET /api/my-clips ─────────────────────────────────

import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function GET() {
    const session = await auth();
    if (!session?.user?.id) {
        return NextResponse.json(
            { success: false, error: "Unauthorized" },
            { status: 401 }
        );
    }

    const userId = session.user.id;

    // Get user's clips
    const clips = await prisma.clip.findMany({
        where: { submitterId: userId },
        orderBy: { submittedAt: "desc" },
    });

    // Get user's campaign enrollments
    const enrollments = await prisma.campaignEnrollment.findMany({
        where: { userId },
        select: { campaignId: true, status: true },
    });

    // Get aggregate stats
    const stats = await prisma.clip.groupBy({
        by: ["status"],
        where: { submitterId: userId },
        _count: true,
        _sum: { currentViews: true },
    });

    const totalViews = clips.reduce(
        (sum, c) => sum + Number(c.currentViews),
        0
    );

    return NextResponse.json({
        success: true,
        data: {
            clips: clips.map((c) => ({
                ...c,
                currentViews: Number(c.currentViews),
            })),
            enrollments,
            stats: {
                total: clips.length,
                pending: stats.find((s) => s.status === "pending")?._count ?? 0,
                accepted: stats.find((s) => s.status === "accepted")?._count ?? 0,
                rejected: stats.find((s) => s.status === "rejected")?._count ?? 0,
                totalViews,
            },
        },
    });
}
