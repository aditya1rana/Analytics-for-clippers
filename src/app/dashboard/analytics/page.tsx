"use client";

// ─── Analytics Page ─────────────────────────────────────────

import { useEffect, useState } from "react";
import { ViewChart } from "@/components/ViewChart";

interface AnalyticsData {
    totalAccepted: number;
    totalPending: number;
    totalRejected: number;
    totalViews: number;
    dailySnapshots: { date: string; totalViews: number; dailyGrowth: number }[];
}

export default function AnalyticsPage() {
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

    return (
        <div>
            <h1 className="text-2xl font-bold text-white mb-8">Analytics</h1>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
                <div className="bg-zinc-900/80 border border-zinc-800/60 rounded-2xl p-6">
                    <p className="text-sm text-zinc-500 mb-1">Total Aggregate Views</p>
                    <p className="text-3xl font-bold text-white">
                        {analytics.totalViews.toLocaleString()}
                    </p>
                </div>
                <div className="bg-zinc-900/80 border border-zinc-800/60 rounded-2xl p-6">
                    <p className="text-sm text-zinc-500 mb-1">Active Clips (Accepted)</p>
                    <p className="text-3xl font-bold text-emerald-400">
                        {analytics.totalAccepted}
                    </p>
                </div>
                <div className="bg-zinc-900/80 border border-zinc-800/60 rounded-2xl p-6">
                    <p className="text-sm text-zinc-500 mb-1">Avg Views / Clip</p>
                    <p className="text-3xl font-bold text-indigo-400">
                        {analytics.totalAccepted > 0
                            ? Math.round(analytics.totalViews / analytics.totalAccepted).toLocaleString()
                            : "0"}
                    </p>
                </div>
            </div>

            {/* Chart */}
            {analytics.dailySnapshots.length > 0 ? (
                <ViewChart data={analytics.dailySnapshots} />
            ) : (
                <div className="bg-zinc-900/80 border border-zinc-800/60 rounded-2xl p-12 text-center text-zinc-600">
                    <span className="text-4xl mb-4 block">📊</span>
                    <p>No view data yet. Snapshots will appear once the cron job runs.</p>
                </div>
            )}
        </div>
    );
}
