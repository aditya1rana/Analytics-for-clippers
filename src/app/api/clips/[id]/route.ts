// ─── API Route: PATCH /api/clips/[id] ───────────────────────

import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";

const ReviewSchema = z.object({
    status: z.enum(["accepted", "rejected"]),
    rejectionReason: z.string().optional(),
});

export async function PATCH(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;

        const body = await req.json();
        const parsed = ReviewSchema.safeParse(body);
        if (!parsed.success) {
            return NextResponse.json(
                { success: false, error: "Invalid review payload", details: parsed.error.flatten() },
                { status: 400 }
            );
        }

        const { status, rejectionReason } = parsed.data;

        // Check clip exists
        const clip = await prisma.clip.findUnique({ where: { id } });
        if (!clip) {
            return NextResponse.json(
                { success: false, error: "Clip not found" },
                { status: 404 }
            );
        }

        // Update clip status
        const updated = await prisma.clip.update({
            where: { id },
            data: {
                status,
                reviewedAt: new Date(),
                // In production: reviewedById from auth session
                rejectionReason: status === "rejected" ? rejectionReason : null,
            },
        });

        return NextResponse.json({
            success: true,
            data: { ...updated, currentViews: Number(updated.currentViews) },
        });
    } catch (error) {
        console.error("[PATCH /api/clips/:id] Error:", error);
        return NextResponse.json(
            { success: false, error: "Internal server error" },
            { status: 500 }
        );
    }
}

// ── GET single clip ─────────────────────────────────────────
export async function GET(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    const { id } = await params;

    const clip = await prisma.clip.findUnique({
        where: { id },
        include: {
            submitter: { select: { displayName: true, avatarUrl: true } },
            snapshots: { orderBy: { capturedAt: "desc" }, take: 30 },
        },
    });

    if (!clip) {
        return NextResponse.json(
            { success: false, error: "Clip not found" },
            { status: 404 }
        );
    }

    return NextResponse.json({
        success: true,
        data: {
            ...clip,
            currentViews: Number(clip.currentViews),
            snapshots: clip.snapshots.map((s) => ({
                ...s,
                viewCount: Number(s.viewCount),
                delta: Number(s.delta),
            })),
        },
    });
}

// ── DELETE: Remove a clip completely (admin only) ────────────
export async function DELETE(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    try {
        const { id } = await params;

        // Import auth dynamically to avoid circular deps
        const { auth } = await import("@/lib/auth");
        const session = await auth();

        if (!session?.user?.email) {
            return NextResponse.json(
                { success: false, error: "Unauthorized" },
                { status: 401 }
            );
        }

        const dbUser = await prisma.user.findUnique({
            where: { email: session.user.email },
            select: { role: true },
        });

        if (dbUser?.role !== "admin") {
            return NextResponse.json(
                { success: false, error: "Forbidden — admin only" },
                { status: 403 }
            );
        }

        // Check clip exists
        const clip = await prisma.clip.findUnique({ where: { id } });
        if (!clip) {
            return NextResponse.json(
                { success: false, error: "Clip not found" },
                { status: 404 }
            );
        }

        // Delete clip (snapshots cascade automatically)
        await prisma.clip.delete({ where: { id } });

        return NextResponse.json({
            success: true,
            message: "Clip deleted permanently",
        });
    } catch (error) {
        console.error("[DELETE /api/clips/:id] Error:", error);
        return NextResponse.json(
            { success: false, error: "Internal server error" },
            { status: 500 }
        );
    }
}
