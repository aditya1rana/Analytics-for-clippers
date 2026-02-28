// ─── API Route: GET + POST /api/campaigns/[id]/clips ────────

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { auth } from "@/lib/auth";
import { parseClipUrl } from "@/lib/urlValidator";

// ── GET: List clips for a campaign with view totals ──────────
export async function GET(
    req: NextRequest,
    { params }: { params: Promise<{ id: string }> }
) {
    const { id: campaignId } = await params;
    const session = await auth();
    const userEmail = session?.user?.email;

    // Get user role to determine what to show
    let userId: string | null = null;
    let isAdmin = false;
    if (userEmail) {
        const dbUser = await prisma.user.findUnique({
            where: { email: userEmail },
            select: { id: true, role: true },
        });
        userId = dbUser?.id ?? null;
        isAdmin = dbUser?.role === "admin";
    }

    // Admins see all clips, clippers see only their own
    const where = isAdmin
        ? { campaignId }
        : { campaignId, submitterId: userId ?? "none" };

    const clips = await prisma.clip.findMany({
        where,
        include: {
            submitter: { select: { displayName: true, avatarUrl: true } },
        },
        orderBy: { submittedAt: "desc" },
    });

    const serialized = clips.map((clip) => ({
        ...clip,
        currentViews: Number(clip.currentViews),
    }));

    // Campaign total views
    const allCampaignClips = await prisma.clip.findMany({
        where: { campaignId },
        select: { currentViews: true },
    });
    const totalViews = allCampaignClips.reduce((s, c) => s + Number(c.currentViews), 0);

    return NextResponse.json({
        success: true,
        data: { clips: serialized, totalViews, totalClips: allCampaignClips.length },
    });
}

// ── POST: Bulk submit clips for a campaign (up to 200) ───────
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

        // Check enrollment is approved
        const enrollment = await prisma.campaignEnrollment.findUnique({
            where: {
                uq_campaign_user: {
                    campaignId,
                    userId: dbUser.id,
                },
            },
        });

        if (!enrollment || enrollment.status !== "approved") {
            return NextResponse.json(
                { error: "You must be approved for this campaign to submit clips" },
                { status: 403 }
            );
        }

        const body = await req.json();
        const { urls } = body;

        if (!Array.isArray(urls) || urls.length === 0) {
            return NextResponse.json(
                { error: "urls must be a non-empty array" },
                { status: 400 }
            );
        }

        if (urls.length > 200) {
            return NextResponse.json(
                { error: "Maximum 200 URLs per batch" },
                { status: 400 }
            );
        }

        const results: { url: string; status: "success" | "error" | "duplicate"; id?: string; error?: string }[] = [];

        // Process in batches of 10 to avoid overwhelming the DB
        for (let i = 0; i < urls.length; i += 10) {
            const batch = urls.slice(i, i + 10);
            const promises = batch.map(async (url: string) => {
                try {
                    const clipInfo = parseClipUrl(url);
                    if (!clipInfo) {
                        return { url, status: "error" as const, error: "Invalid URL" };
                    }

                    // Check duplicate
                    const existing = await prisma.clip.findUnique({
                        where: {
                            uq_platform_video: {
                                platform: clipInfo.platform,
                                platformVideoId: clipInfo.videoId,
                            },
                        },
                    });

                    if (existing) {
                        return { url, status: "duplicate" as const, id: existing.id };
                    }

                    const clip = await prisma.clip.create({
                        data: {
                            submitterId: dbUser.id,
                            campaignId,
                            url,
                            platform: clipInfo.platform,
                            platformVideoId: clipInfo.videoId,
                            status: "accepted", // Auto-accept campaign clips
                        },
                    });

                    return { url, status: "success" as const, id: clip.id };
                } catch (err) {
                    return { url, status: "error" as const, error: String(err) };
                }
            });

            const batchResults = await Promise.all(promises);
            results.push(...batchResults);
        }

        const summary = {
            total: results.length,
            success: results.filter((r) => r.status === "success").length,
            duplicate: results.filter((r) => r.status === "duplicate").length,
            error: results.filter((r) => r.status === "error").length,
        };

        return NextResponse.json(
            { success: true, summary, results },
            { status: 201 }
        );
    } catch (error) {
        console.error("[POST /api/campaigns/[id]/clips] Error:", error);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}
