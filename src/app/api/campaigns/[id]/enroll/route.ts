// ─── API Route: POST /api/campaigns/[id]/enroll ─────────────

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { auth } from "@/lib/auth";

export async function POST(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id: campaignId } = await params;
        const session = await auth();
        if (!session?.user?.email) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const dbUser = await prisma.user.findUnique({
            where: { email: session.user.email },
            select: { id: true },
        });

        if (!dbUser) {
            return NextResponse.json({ error: "User not found" }, { status: 404 });
        }

        const body = await req.json();
        const { accountLink } = body;

        if (!accountLink) {
            return NextResponse.json(
                { error: "Account link is required" },
                { status: 400 }
            );
        }

        // Check if already enrolled
        const existing = await prisma.campaignEnrollment.findUnique({
            where: {
                uq_campaign_user: {
                    campaignId,
                    userId: dbUser.id,
                },
            },
        });

        if (existing) {
            return NextResponse.json(
                { error: "Already enrolled in this campaign", enrollment: existing },
                { status: 409 }
            );
        }

        const enrollment = await prisma.campaignEnrollment.create({
            data: {
                campaignId,
                userId: dbUser.id,
                accountLink,
            },
        });

        return NextResponse.json(
            { success: true, data: enrollment },
            { status: 201 }
        );
    } catch (error) {
        console.error("[POST /api/campaigns/[id]/enroll] Error:", error);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}
