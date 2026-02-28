// ─── API: GET /api/clippers ─────────────────────────────────

import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function GET(req: NextRequest) {
    const session = await auth();
    const role = (session?.user as Record<string, unknown>)?.role;
    if (role !== "admin") {
        return NextResponse.json(
            { success: false, error: "Admin only" },
            { status: 403 }
        );
    }

    const clipperId = req.nextUrl.searchParams.get("id");

    // If specific clipper requested, return their clips
    if (clipperId) {
        const clipper = await prisma.user.findUnique({
            where: { id: clipperId },
            select: { id: true, displayName: true, email: true, avatarUrl: true, image: true },
        });

        if (!clipper) {
            return NextResponse.json(
                { success: false, error: "Clipper not found" },
                { status: 404 }
            );
        }

        const clips = await prisma.clip.findMany({
            where: { submitterId: clipperId },
            orderBy: { submittedAt: "desc" },
        });

        return NextResponse.json({
            success: true,
            data: {
                clipper,
                clips: clips.map((c) => ({
                    ...c,
                    currentViews: Number(c.currentViews),
                })),
            },
        });
    }

    // List all clippers with their stats
    const clippers = await prisma.user.findMany({
        where: { role: "clipper" },
        select: {
            id: true,
            displayName: true,
            email: true,
            avatarUrl: true,
            image: true,
            _count: { select: { submittedClips: true } },
            submittedClips: {
                select: { status: true, currentViews: true },
            },
        },
        orderBy: { createdAt: "desc" },
    });

    const data = clippers.map((c) => {
        const accepted = c.submittedClips.filter((s) => s.status === "accepted").length;
        const pending = c.submittedClips.filter((s) => s.status === "pending").length;
        const rejected = c.submittedClips.filter((s) => s.status === "rejected").length;
        const totalViews = c.submittedClips.reduce(
            (sum, s) => sum + Number(s.currentViews),
            0
        );

        return {
            id: c.id,
            displayName: c.displayName,
            email: c.email,
            avatar: c.image ?? c.avatarUrl,
            totalClips: c._count.submittedClips,
            accepted,
            pending,
            rejected,
            totalViews,
        };
    });

    return NextResponse.json({ success: true, data });
}
