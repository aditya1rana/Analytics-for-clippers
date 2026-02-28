// ─── API Route: GET + POST /api/clips ───────────────────────

import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { parseClipUrl } from "@/lib/urlValidator";
import { auth } from "@/lib/auth";

// ── GET: List clips with optional status filter ─────────────
export async function GET(req: NextRequest) {
    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status") as
        | "pending"
        | "accepted"
        | "rejected"
        | null;

    const where = status ? { status } : {};

    const clips = await prisma.clip.findMany({
        where,
        include: {
            submitter: {
                select: { displayName: true, avatarUrl: true },
            },
        },
        orderBy: { submittedAt: "desc" },
    });

    // Serialize BigInt to Number for JSON
    const serialized = clips.map((clip) => ({
        ...clip,
        currentViews: Number(clip.currentViews),
    }));

    return NextResponse.json({ success: true, data: serialized });
}

// ── POST: Submit a new clip ─────────────────────────────────

const SubmitClipSchema = z.object({
    url: z.string().url("Must be a valid URL"),
});

export async function POST(req: NextRequest) {
    try {
        // Step 1: Schema validation
        const body = await req.json();
        const parsed = SubmitClipSchema.safeParse(body);
        if (!parsed.success) {
            return NextResponse.json(
                { success: false, error: "Validation failed", details: parsed.error.flatten() },
                { status: 400 }
            );
        }

        const { url } = parsed.data;

        // Step 2: Platform-specific URL parsing
        const clipInfo = parseClipUrl(url);
        if (!clipInfo) {
            return NextResponse.json(
                {
                    success: false,
                    error: "Unsupported or invalid clip URL",
                    supported: ["YouTube Shorts", "TikTok", "Instagram Reels"],
                },
                { status: 400 }
            );
        }

        // Step 3: Duplicate check
        const existing = await prisma.clip.findUnique({
            where: {
                uq_platform_video: {
                    platform: clipInfo.platform,
                    platformVideoId: clipInfo.videoId,
                },
            },
        });

        if (existing) {
            return NextResponse.json(
                {
                    success: false,
                    error: "This clip has already been submitted",
                    existingClipId: existing.id,
                },
                { status: 409 }
            );
        }

        // Step 4: Get authenticated user
        const session = await auth();
        const submitterId = session?.user?.id ?? "demo-user";

        const newClip = await prisma.clip.create({
            data: {
                submitterId,
                url,
                platform: clipInfo.platform,
                platformVideoId: clipInfo.videoId,
                status: "pending",
            },
        });

        return NextResponse.json(
            {
                success: true,
                message: "Clip submitted successfully",
                data: { ...newClip, currentViews: Number(newClip.currentViews) },
            },
            { status: 201 }
        );
    } catch (error) {
        console.error("[POST /api/clips] Error:", error);
        return NextResponse.json(
            { success: false, error: "Internal server error" },
            { status: 500 }
        );
    }
}
