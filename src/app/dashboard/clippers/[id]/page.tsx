"use client";

// ─── Admin: Per-Clipper Detail Page ─────────────────────────

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { StatusBadge } from "@/components/StatusBadge";
import { VideoEmbed } from "@/components/VideoEmbed";

interface ClipperInfo {
    id: string;
    displayName: string;
    email: string;
    avatarUrl: string | null;
    image: string | null;
}

interface ClipData {
    id: string;
    url: string;
    platform: "youtube" | "tiktok" | "instagram";
    platformVideoId: string;
    status: "pending" | "accepted" | "rejected";
    currentViews: number;
    submittedAt: string;
}

export default function ClipperDetailPage() {
    const params = useParams();
    const clipperId = params.id as string;

    const [clipper, setClipper] = useState<ClipperInfo | null>(null);
    const [clips, setClips] = useState<ClipData[]>([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState<string>("all");

    useEffect(() => {
        fetch(`/api/clippers?id=${clipperId}`)
            .then((r) => r.json())
            .then((d) => {
                setClipper(d.data?.clipper ?? null);
                setClips(d.data?.clips ?? []);
                setLoading(false);
            })
            .catch(() => setLoading(false));
    }, [clipperId]);

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="animate-spin w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full" />
            </div>
        );
    }

    if (!clipper) {
        return <p className="text-zinc-500">Clipper not found.</p>;
    }

    const filtered =
        filter === "all" ? clips : clips.filter((c) => c.status === filter);

    const accepted = clips.filter((c) => c.status === "accepted").length;
    const pending = clips.filter((c) => c.status === "pending").length;
    const rejected = clips.filter((c) => c.status === "rejected").length;
    const totalViews = clips.reduce((s, c) => s + c.currentViews, 0);

    async function reviewClip(id: string, action: "accepted" | "rejected") {
        const res = await fetch(`/api/clips/${id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ status: action }),
        });
        if (res.ok) {
            setClips((prev) =>
                prev.map((c) => (c.id === id ? { ...c, status: action } : c))
            );
        }
    }

    return (
        <div>
            {/* Clipper Header */}
            <div className="flex items-center gap-4 mb-8">
                {clipper.image ?? clipper.avatarUrl ? (
                    <img
                        src={(clipper.image ?? clipper.avatarUrl)!}
                        alt=""
                        className="w-14 h-14 rounded-full ring-2 ring-zinc-700"
                    />
                ) : (
                    <div className="w-14 h-14 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold text-xl">
                        {clipper.displayName[0]?.toUpperCase()}
                    </div>
                )}
                <div>
                    <h1 className="text-2xl font-bold text-white">{clipper.displayName}</h1>
                    <p className="text-sm text-zinc-500">{clipper.email}</p>
                </div>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mb-8">
                <div className="bg-zinc-900/80 border border-zinc-800/60 rounded-xl p-4 text-center">
                    <p className="text-xl font-bold text-white">{clips.length}</p>
                    <p className="text-xs text-zinc-600">Total</p>
                </div>
                <div className="bg-zinc-900/80 border border-emerald-500/20 rounded-xl p-4 text-center">
                    <p className="text-xl font-bold text-emerald-400">{accepted}</p>
                    <p className="text-xs text-zinc-600">Accepted</p>
                </div>
                <div className="bg-zinc-900/80 border border-amber-500/20 rounded-xl p-4 text-center">
                    <p className="text-xl font-bold text-amber-400">{pending}</p>
                    <p className="text-xs text-zinc-600">Pending</p>
                </div>
                <div className="bg-zinc-900/80 border border-red-500/20 rounded-xl p-4 text-center">
                    <p className="text-xl font-bold text-red-400">{rejected}</p>
                    <p className="text-xs text-zinc-600">Rejected</p>
                </div>
                <div className="bg-zinc-900/80 border border-indigo-500/20 rounded-xl p-4 text-center">
                    <p className="text-xl font-bold text-indigo-400">{totalViews.toLocaleString()}</p>
                    <p className="text-xs text-zinc-600">Views</p>
                </div>
            </div>

            {/* Filter */}
            <div className="flex gap-2 mb-6">
                {["all", "pending", "accepted", "rejected"].map((s) => (
                    <button
                        key={s}
                        onClick={() => setFilter(s)}
                        className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${filter === s
                                ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/20"
                                : "bg-white/5 text-zinc-500 hover:bg-white/10 border border-zinc-800"
                            }`}
                    >
                        {s.charAt(0).toUpperCase() + s.slice(1)}
                    </button>
                ))}
            </div>

            {/* Clips Grid */}
            {filtered.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                    {filtered.map((clip) => (
                        <div
                            key={clip.id}
                            className="bg-zinc-900/80 border border-zinc-800/60 rounded-2xl overflow-hidden"
                        >
                            <VideoEmbed
                                platform={clip.platform}
                                videoId={clip.platformVideoId}
                                className="w-full aspect-[9/16]"
                            />
                            <div className="p-4 space-y-3">
                                <div className="flex items-center justify-between">
                                    <StatusBadge status={clip.status} />
                                    <span className="text-xs text-zinc-500">
                                        {clip.currentViews.toLocaleString()} views
                                    </span>
                                </div>
                                {clip.status === "pending" && (
                                    <div className="flex gap-2">
                                        <button
                                            onClick={() => reviewClip(clip.id, "accepted")}
                                            className="flex-1 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold transition-all active:scale-[0.97]"
                                        >
                                            ✓ Accept
                                        </button>
                                        <button
                                            onClick={() => reviewClip(clip.id, "rejected")}
                                            className="flex-1 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white text-sm font-semibold transition-all active:scale-[0.97]"
                                        >
                                            ✗ Reject
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="text-center py-16 text-zinc-600">
                    <p>No {filter !== "all" ? filter : ""} clips from this clipper.</p>
                </div>
            )}
        </div>
    );
}
