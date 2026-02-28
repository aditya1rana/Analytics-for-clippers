// ─── API: GET /api/debug-session ────────────────────────────

import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";

export async function GET() {
    const session = await auth();

    if (!session?.user?.email) {
        return NextResponse.json({ loggedIn: false });
    }

    const dbUser = await prisma.user.findUnique({
        where: { email: session.user.email },
        select: { id: true, email: true, role: true }
    });

    return NextResponse.json({
        loggedIn: true,
        sessionRole: (session.user as Record<string, unknown>).role,
        dbRole: dbUser?.role,
        email: session.user.email
    });
}
