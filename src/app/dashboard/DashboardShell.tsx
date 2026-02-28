"use client";

// ─── Admin Dashboard Shell (Sidebar + Content) ──────────────

import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV_ITEMS = [
    { href: "/dashboard", label: "Overview", icon: "📊" },
    { href: "/dashboard/campaigns", label: "Campaigns", icon: "🏆" },
    { href: "/dashboard/review", label: "Review Queue", icon: "📋" },
    { href: "/dashboard/clippers", label: "Clippers", icon: "👥" },
    { href: "/dashboard/clips", label: "All Clips", icon: "🎬" },
    { href: "/dashboard/analytics", label: "Analytics", icon: "📈" },
];

export default function DashboardShell({
    children,
}: {
    children: React.ReactNode;
}) {
    const pathname = usePathname();

    return (
        <div className="min-h-screen flex">
            {/* Sidebar */}
            <aside className="w-64 bg-zinc-950 border-r border-zinc-800/60 flex flex-col shrink-0">
                <div className="h-16 flex items-center gap-3 px-6 border-b border-zinc-800/60">
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold text-sm">
                        C
                    </div>
                    <span className="text-lg font-bold bg-gradient-to-r from-white to-zinc-400 bg-clip-text text-transparent">
                        Clipper
                    </span>
                    <span className="ml-auto px-2 py-0.5 rounded-md bg-red-500/15 text-red-400 text-[10px] font-bold uppercase">
                        Admin
                    </span>
                </div>

                <nav className="flex-1 py-4 px-3 space-y-1">
                    {NAV_ITEMS.map((item) => {
                        const isActive =
                            item.href === "/dashboard"
                                ? pathname === "/dashboard"
                                : pathname?.startsWith(item.href);

                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${isActive
                                    ? "bg-indigo-600/15 text-indigo-400 border border-indigo-500/20"
                                    : "text-zinc-500 hover:text-zinc-300 hover:bg-white/5"
                                    }`}
                            >
                                <span className="text-base">{item.icon}</span>
                                {item.label}
                            </Link>
                        );
                    })}
                </nav>

                <div className="p-4 border-t border-zinc-800/60">
                    <Link
                        href="/"
                        className="flex items-center gap-2 text-sm text-zinc-600 hover:text-zinc-400 transition-colors"
                    >
                        ← Back to Home
                    </Link>
                </div>
            </aside>

            <main className="flex-1 overflow-y-auto">
                <div className="h-16 border-b border-zinc-800/60 bg-zinc-950/80 backdrop-blur-xl flex items-center px-8 sticky top-0 z-40">
                    <h2 className="text-sm font-medium text-zinc-400">Admin Dashboard</h2>
                </div>
                <div className="p-8">{children}</div>
            </main>
        </div>
    );
}
