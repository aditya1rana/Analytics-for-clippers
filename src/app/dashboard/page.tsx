"use client";

// ─── Dashboard Overview Page ────────────────────────────────

import { useEffect, useState } from "react";
import { ViewChart } from "@/components/ViewChart";

interface AnalyticsData {
    totalAccepted: number;
    totalPending: number;
    totalRejected: number;
    totalViews: number;
    dailySnapshots: { date: string; totalViews: number; dailyGrowth: number }[];
}

export default function DashboardOverviewPage() {
    const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetch("/api/analytics")
            .then((r) => r.json())
            .then((d) => {
                setAnalytics(d.data);
                setLoading(false);
            })
            .catch(() => setLoading(false));
    }, []);

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="animate-spin w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full" />
            </div>
        );
    }

    if (!analytics) {
        return <p className="text-zinc-500">Failed to load analytics.</p>;
    }

    const statCards = [
        {
            label: "Total Views",
            value: analytics.totalViews.toLocaleString(),
            icon: "👁",
            color: "from-indigo-600 to-indigo-800",
            borderColor: "border-indigo-500/20",
        },
        {
            label: "Accepted Clips",
            value: analytics.totalAccepted.toString(),
            icon: "✓",
            color: "from-emerald-600 to-emerald-800",
            borderColor: "border-emerald-500/20",
        },
        {
            label: "Pending Review",
            value: analytics.totalPending.toString(),
            icon: "⏳",
            color: "from-amber-600 to-amber-800",
            borderColor: "border-amber-500/20",
        },
        {
            label: "Rejected",
            value: analytics.totalRejected.toString(),
            icon: "✗",
            color: "from-red-600 to-red-800",
            borderColor: "border-red-500/20",
        },
    ];

    return (
        <div>
            <h1 className="text-2xl font-bold text-white mb-8">Overview</h1>

            {/* Stat Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                {statCards.map((card) => (
                    <div
                        key={card.label}
                        className={`bg-zinc-900/80 backdrop-blur-sm border ${card.borderColor} rounded-2xl p-5 flex items-center gap-4 hover:scale-[1.02] transition-transform duration-200`}
                    >
                        <div
                            className={`w-12 h-12 rounded-xl bg-gradient-to-br ${card.color} flex items-center justify-center text-white text-lg shadow-lg`}
                        >
                            {card.icon}
                        </div>
                        <div>
                            <p className="text-2xl font-bold text-white">{card.value}</p>
                            <p className="text-sm text-zinc-500">{card.label}</p>
                        </div>
                    </div>
                ))}
            </div>

            {/* View Growth Chart */}
            {analytics.dailySnapshots.length > 0 && (
                <ViewChart data={analytics.dailySnapshots} />
            )}
        </div>
    );
}
