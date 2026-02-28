"use client";

// ─── Status Badge Component ─────────────────────────────────

interface StatusBadgeProps {
    status: "pending" | "accepted" | "rejected";
}

const BADGE_STYLES: Record<string, string> = {
    pending:
        "bg-amber-500/15 text-amber-400 border border-amber-500/30",
    accepted:
        "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30",
    rejected:
        "bg-red-500/15 text-red-400 border border-red-500/30",
};

const BADGE_ICONS: Record<string, string> = {
    pending: "⏳",
    accepted: "✓",
    rejected: "✗",
};

export function StatusBadge({ status }: StatusBadgeProps) {
    return (
        <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold tracking-wide uppercase ${BADGE_STYLES[status]}`}
        >
            <span>{BADGE_ICONS[status]}</span>
            {status}
        </span>
    );
}
