// ─── Dashboard Layout Gate (server-side role check) ─────────

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { redirect } from "next/navigation";
import DashboardShell from "./DashboardShell";

export default async function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const session = await auth();

    if (!session?.user?.email) {
        redirect("/login?mode=admin");
    }

    const dbUser = await prisma.user.findUnique({
        where: { email: session.user.email },
        select: { role: true }
    });

    if (dbUser?.role !== "admin") {
        redirect("/login?mode=admin&error=unauthorized");
    }

    return <DashboardShell>{children}</DashboardShell>;
}
