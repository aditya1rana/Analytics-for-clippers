// ─── API Route: GET + POST /api/campaigns ───────────────────

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { auth } from "@/lib/auth";

// ── GET: List campaigns ─────────────────────────────────────
export async function GET(req: NextRequest) {
    const session = await auth();
    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status");

    const where = status ? { status: status as "active" | "ended" } : {};

    const campaigns = await prisma.campaign.findMany({
        where,
        include: {
            _count: { select: { clips: true, enrollments: true } },
            clips: { select: { currentViews: true } },
        },
        orderBy: { createdAt: "desc" },
    });

    const serialized = campaigns.map((c) => ({
        id: c.id,
        title: c.title,
        description: c.description,
        videoFileUrl: c.videoFileUrl,
        status: c.status,
        createdAt: c.createdAt,
        totalClips: c._count.clips,
        totalClippers: c._count.enrollments,
        totalViews: c.clips.reduce((sum, clip) => sum + Number(clip.currentViews), 0),
    }));

    return NextResponse.json({ success: true, data: serialized });
}

// ── POST: Create a new campaign (admin only) ─────────────────
export async function POST(req: NextRequest) {
    try {
        const session = await auth();
        console.log("[POST /api/campaigns] Session:", JSON.stringify(session?.user));

        if (!session?.user?.email) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const dbUser = await prisma.user.findUnique({
            where: { email: session.user.email },
            select: { id: true, role: true },
        });
        console.log("[POST /api/campaigns] DB User:", JSON.stringify(dbUser));

        if (!dbUser || dbUser.role !== "admin") {
            return NextResponse.json({ error: "Forbidden" }, { status: 403 });
        }

        const body = await req.json();
        console.log("[POST /api/campaigns] Body:", JSON.stringify(body));
        const { title, description, videoFileUrl } = body;

        if (!title || !description) {
            return NextResponse.json(
                { error: "Title and description are required" },
                { status: 400 }
            );
        }

        const campaign = await prisma.campaign.create({
            data: {
                title,
                description,
                videoFileUrl: videoFileUrl || null,
                createdById: dbUser.id,
            },
        });

        return NextResponse.json(
            { success: true, data: campaign },
            { status: 201 }
        );
    } catch (error: unknown) {
        const errMsg = error instanceof Error ? error.message : String(error);
        const errStack = error instanceof Error ? error.stack : "";
        console.error("[POST /api/campaigns] Error:", errMsg);
        console.error("[POST /api/campaigns] Stack:", errStack);
        return NextResponse.json(
            { error: "Internal server error", detail: errMsg },
            { status: 500 }
        );
    }
}
