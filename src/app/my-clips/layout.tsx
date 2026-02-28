"use client";

// ─── My Clips Layout (Session Provider) ─────────────────────

import { SessionProvider } from "next-auth/react";

export default function MyClipsLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return <SessionProvider>{children}</SessionProvider>;
}
