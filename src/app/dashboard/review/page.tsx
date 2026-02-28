"use client";

// ─── Admin Review Queue Page ────────────────────────────────

import { useEffect, useState } from "react";
import { ClipCard } from "@/components/ClipCard";

interface ClipData {
    id: string;
    url: string;
    platform: "youtube" | "tiktok" | "instagram";
    platformVideoId: string;
    status: "pending" | "accepted" | "rejected";
    currentViews: number;
    submittedAt: string;
    submitter: { displayName: string; avatarUrl: string | null };
}

export default function ReviewQueuePage() {
    const [clips, setClips] = useState<ClipData[]>([]);
    const [filter, setFilter] = useState<string>("pending");
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        setLoading(true);
        fetch(`/api/clips?status=${filter}`)
            .then((r) => r.json())
            .then((d) => {
                setClips(d.data ?? []);
                setLoading(false);
            })
            .catch(() => setLoading(false));
    }, [filter]);

    async function reviewClip(id: string, action: "accepted" | "rejected") {
        const res = await fetch(`/api/clips/${id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ status: action }),
        });

        if (res.ok) {
            setClips((prev) => prev.filter((c) => c.id !== id));
        }
    }

    const filterTabs = [
        { key: "pending", label: "Pending", count: null },
        { key: "accepted", label: "Accepted", count: null },
        { key: "rejected", label: "Rejected", count: null },
    ];

    return (
        <div>
            <div className="flex items-center justify-between mb-8">
                <h1 className="text-2xl font-bold text-white">Review Queue</h1>
                <span className="text-sm text-zinc-500">
                    {clips.length} clip{clips.length !== 1 ? "s" : ""}
                </span>
            </div>

            {/* Filter Tabs */}
            <div className="flex gap-2 mb-8">
                {filterTabs.map((tab) => (
                    <button
                        key={tab.key}
                        onClick={() => setFilter(tab.key)}
                        className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 ${filter === tab.key
                                ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/20"
                                : "bg-white/5 text-zinc-500 hover:bg-white/10 hover:text-zinc-300 border border-zinc-800"
                            }`}
                    >
                        {tab.label}
                    </button>
                ))}
            </div>

            {/* Loading */}
            {loading && (
                <div className="flex items-center justify-center h-64">
                    <div className="animate-spin w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full" />
                </div>
            )}

            {/* Empty State */}
            {!loading && clips.length === 0 && (
                <div className="flex flex-col items-center justify-center h-64 text-zinc-600">
                    <span className="text-4xl mb-4">📭</span>
                    <p className="text-lg font-medium">No {filter} clips</p>
                    <p className="text-sm">
                        {filter === "pending"
                            ? "All caught up! No clips waiting for review."
                            : `No clips have been ${filter} yet.`}
                    </p>
                </div>
            )}

            {/* Clip Grid */}
            {!loading && clips.length > 0 && (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                    {clips.map((clip) => (
                        <ClipCard
                            key={clip.id}
                            clip={clip}
                            showActions={filter === "pending"}
                            onAccept={(id) => reviewClip(id, "accepted")}
                            onReject={(id) => reviewClip(id, "rejected")}
                        />
                    ))}
                </div>
            )}
        </div>
    );
}
