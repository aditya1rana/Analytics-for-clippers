"use client";

// ─── Admin: Campaign List ───────────────────────────────────

import { useEffect, useState } from "react";
import Link from "next/link";

interface CampaignData {
    id: string;
    title: string;
    description: string;
    status: "active" | "ended";
    totalClips: number;
    totalClippers: number;
    totalViews: number;
    createdAt: string;
}

export default function CampaignsPage() {
    const [campaigns, setCampaigns] = useState<CampaignData[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetch("/api/campaigns")
            .then((r) => r.json())
            .then((d) => { setCampaigns(d.data ?? []); setLoading(false); })
            .catch(() => setLoading(false));
    }, []);

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="animate-spin w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full" />
            </div>
        );
    }

    return (
        <div>
            <div className="flex items-center justify-between mb-8">
                <h1 className="text-2xl font-bold text-white">Campaigns</h1>
                <Link
                    href="/dashboard/campaigns/new"
                    className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white text-sm font-semibold transition-all shadow-lg shadow-indigo-600/20 active:scale-[0.97]"
                >
                    + New Campaign
                </Link>
            </div>

            {campaigns.length === 0 ? (
                <div className="text-center py-16 text-zinc-600">
                    <span className="text-4xl mb-4 block">🏆</span>
                    <p>No campaigns yet. Create your first one!</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {campaigns.map((c) => (
                        <Link
                            key={c.id}
                            href={`/dashboard/campaigns/${c.id}`}
                            className="bg-zinc-900/80 border border-zinc-800/60 rounded-2xl p-6 hover:border-zinc-700/80 hover:scale-[1.01] transition-all group"
                        >
                            <div className="flex items-start justify-between mb-4">
                                <h3 className="text-lg font-bold text-white group-hover:text-indigo-400 transition-colors">
                                    {c.title}
                                </h3>
                                <span className={`px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider ${c.status === "active"
                                        ? "bg-emerald-500/15 border border-emerald-500/20 text-emerald-400"
                                        : "bg-zinc-500/15 border border-zinc-500/20 text-zinc-400"
                                    }`}>
                                    {c.status}
                                </span>
                            </div>
                            <p className="text-sm text-zinc-500 line-clamp-2 mb-5">
                                {c.description}
                            </p>
                            <div className="grid grid-cols-3 gap-4">
                                <div>
                                    <p className="text-xl font-bold text-indigo-400">{c.totalViews.toLocaleString()}</p>
                                    <p className="text-xs text-zinc-600">Views</p>
                                </div>
                                <div>
                                    <p className="text-xl font-bold text-purple-400">{c.totalClips}</p>
                                    <p className="text-xs text-zinc-600">Clips</p>
                                </div>
                                <div>
                                    <p className="text-xl font-bold text-cyan-400">{c.totalClippers}</p>
                                    <p className="text-xs text-zinc-600">Clippers</p>
                                </div>
                            </div>
                        </Link>
                    ))}
                </div>
            )}
        </div>
    );
}
