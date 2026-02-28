"use client";

// ─── All Clips Table Page ───────────────────────────────────

import { useEffect, useState } from "react";
import { StatusBadge } from "@/components/StatusBadge";

interface ClipRow {
    id: string;
    url: string;
    platform: "youtube" | "tiktok" | "instagram";
    platformVideoId: string;
    status: "pending" | "accepted" | "rejected";
    currentViews: number;
    submittedAt: string;
    submitter: { displayName: string; avatarUrl: string | null };
}

export default function AllClipsPage() {
    const [clips, setClips] = useState<ClipRow[]>([]);
    const [loading, setLoading] = useState(true);
    const [deleting, setDeleting] = useState<string | null>(null);

    function loadClips() {
        fetch("/api/clips")
            .then((r) => r.json())
            .then((d) => {
                setClips(d.data ?? []);
                setLoading(false);
            })
            .catch(() => setLoading(false));
    }

    useEffect(() => { loadClips(); }, []);

    async function handleDeleteClip(clipId: string, url: string) {
        if (!confirm(`Delete this clip permanently?\n${url}`)) return;
        setDeleting(clipId);
        await fetch(`/api/clips/${clipId}`, { method: "DELETE" });
        loadClips();
        setDeleting(null);
    }

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="animate-spin w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full" />
            </div>
        );
    }

    return (
        <div>
            <h1 className="text-2xl font-bold text-white mb-8">All Clips</h1>

            <div className="bg-zinc-900/80 backdrop-blur-sm border border-zinc-800/60 rounded-2xl overflow-hidden">
                <table className="w-full text-sm">
                    <thead>
                        <tr className="border-b border-zinc-800/60">
                            <th className="text-left py-4 px-6 text-zinc-500 font-medium">Platform</th>
                            <th className="text-left py-4 px-6 text-zinc-500 font-medium">Video ID</th>
                            <th className="text-left py-4 px-6 text-zinc-500 font-medium">Submitted By</th>
                            <th className="text-left py-4 px-6 text-zinc-500 font-medium">Status</th>
                            <th className="text-right py-4 px-6 text-zinc-500 font-medium">Views</th>
                            <th className="text-right py-4 px-6 text-zinc-500 font-medium">Date</th>
                            <th className="text-center py-4 px-6 text-zinc-500 font-medium w-16"></th>
                        </tr>
                    </thead>
                    <tbody>
                        {clips.map((clip) => (
                            <tr
                                key={clip.id}
                                className="border-b border-zinc-800/40 hover:bg-white/[0.02] transition-colors"
                            >
                                <td className="py-3.5 px-6">
                                    <span className="px-2.5 py-1 rounded-lg bg-zinc-800 text-zinc-300 text-xs font-medium uppercase tracking-wide">
                                        {clip.platform}
                                    </span>
                                </td>
                                <td className="py-3.5 px-6 text-zinc-400 font-mono text-xs">
                                    {clip.platformVideoId.slice(0, 16)}…
                                </td>
                                <td className="py-3.5 px-6">
                                    <div className="flex items-center gap-2">
                                        <div className="w-6 h-6 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-[10px] font-bold text-white">
                                            {clip.submitter?.displayName?.[0]?.toUpperCase() ?? "?"}
                                        </div>
                                        <span className="text-zinc-300">
                                            {clip.submitter?.displayName ?? "Unknown"}
                                        </span>
                                    </div>
                                </td>
                                <td className="py-3.5 px-6">
                                    <StatusBadge status={clip.status} />
                                </td>
                                <td className="py-3.5 px-6 text-right text-zinc-300 font-medium">
                                    {clip.currentViews.toLocaleString()}
                                </td>
                                <td className="py-3.5 px-6 text-right text-zinc-500">
                                    {new Date(clip.submittedAt).toLocaleDateString("en-US", {
                                        month: "short",
                                        day: "numeric",
                                        year: "numeric",
                                    })}
                                </td>
                                <td className="py-3.5 px-6 text-center">
                                    <button
                                        onClick={() => handleDeleteClip(clip.id, clip.url)}
                                        disabled={deleting === clip.id}
                                        className="p-1.5 rounded-lg bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-all disabled:opacity-50 text-xs"
                                        title="Delete clip permanently"
                                    >
                                        🗑️
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>

                {clips.length === 0 && (
                    <div className="flex flex-col items-center justify-center py-16 text-zinc-600">
                        <span className="text-4xl mb-4">🎬</span>
                        <p>No clips submitted yet.</p>
                    </div>
                )}
            </div>
        </div>
    );
}
