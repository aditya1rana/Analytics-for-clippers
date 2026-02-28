// ─── API Route: GET + PATCH /api/campaigns/[id]/enrollments ──

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { auth } from "@/lib/auth";

// ── GET: List enrollments for a campaign ─────────────────────
export async function GET(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    const { id: campaignId } = await params;

    const enrollments = await prisma.campaignEnrollment.findMany({
        where: { campaignId },
        include: {
            user: { select: { displayName: true, email: true, avatarUrl: true, image: true } },
        },
        orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ success: true, data: enrollments });
}

// ── PATCH: Approve/reject an enrollment (admin only) ─────────
export async function PATCH(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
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
        const { enrollmentId, status } = body;

        if (!enrollmentId || !["approved", "rejected"].includes(status)) {
            return NextResponse.json(
                { error: "enrollmentId and status (approved/rejected) required" },
                { status: 400 }
            );
        }

        const enrollment = await prisma.campaignEnrollment.update({
            where: { id: enrollmentId },
            data: { status },
        });

        return NextResponse.json({ success: true, data: enrollment });
    } catch (error) {
        console.error("[PATCH /api/campaigns/[id]/enrollments] Error:", error);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}
