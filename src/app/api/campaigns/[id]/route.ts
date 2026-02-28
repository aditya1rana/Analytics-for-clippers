// ─── API Route: PATCH /api/campaigns/[id] ───────────────────

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { auth } from "@/lib/auth";

export async function PATCH(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;
        const session = await auth();
        if (!session?.user?.email) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const dbUser = await prisma.user.findUnique({
            where: { email: session.user.email },
            select: { role: true },
        });

        if (dbUser?.role !== "admin") {
            return NextResponse.json({ error: "Forbidden" }, { status: 403 });
        }

        const body = await req.json();
        const { title, description, videoFileUrl, status } = body;

        const updateData: Record<string, unknown> = {};
        if (title !== undefined) updateData.title = title;
        if (description !== undefined) updateData.description = description;
        if (videoFileUrl !== undefined) updateData.videoFileUrl = videoFileUrl;
        if (status !== undefined) updateData.status = status;

        const campaign = await prisma.campaign.update({
            where: { id },
            data: updateData,
        });

        return NextResponse.json({ success: true, data: campaign });
    } catch (error) {
        console.error("[PATCH /api/campaigns/[id]] Error:", error);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}

export async function GET(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    const { id } = await params;

    const campaign = await prisma.campaign.findUnique({
        where: { id },
        include: {
            _count: { select: { clips: true, enrollments: true } },
            clips: { select: { currentViews: true } },
            enrollments: {
                include: {
                    user: { select: { displayName: true, email: true, avatarUrl: true } },
                },
                orderBy: { createdAt: "desc" },
            },
        },
    });

    if (!campaign) {
        return NextResponse.json({ error: "Campaign not found" }, { status: 404 });
    }

    return NextResponse.json({
        success: true,
        data: {
            ...campaign,
            totalViews: campaign.clips.reduce((sum, c) => sum + Number(c.currentViews), 0),
            clips: undefined,
        },
    });
}
