"use client";

// ─── Admin: Campaign Detail ─────────────────────────────────

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";

interface Enrollment {
    id: string;
    accountLink: string;
    status: "pending" | "approved" | "rejected";
    createdAt: string;
    user: { displayName: string; email: string; avatarUrl: string | null; image: string | null };
}

interface ClipData {
    id: string;
    url: string;
    platform: string;
    currentViews: number;
    status: string;
    submittedAt: string;
    submitter: { displayName: string; avatarUrl: string | null };
}

interface CampaignDetail {
    id: string;
    title: string;
    description: string;
    videoFileUrl: string | null;
    status: "active" | "ended";
    totalViews: number;
    _count: { clips: number; enrollments: number };
    enrollments: Enrollment[];
}

export default function CampaignDetailPage() {
    const { id } = useParams<{ id: string }>();
    const [campaign, setCampaign] = useState<CampaignDetail | null>(null);
    const [clips, setClips] = useState<ClipData[]>([]);
    const [clipStats, setClipStats] = useState({ totalViews: 0, totalClips: 0 });
    const [tab, setTab] = useState<"enrollments" | "clips">("enrollments");
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState<string | null>(null);

    useEffect(() => { loadData(); }, [id]);

    async function loadData() {
        setLoading(true);
        const [campRes, clipsRes] = await Promise.all([
            fetch(`/api/campaigns/${id}`),
            fetch(`/api/campaigns/${id}/clips`),
        ]);
        const campData = await campRes.json();
        const clipsData = await clipsRes.json();
        setCampaign(campData.data);
        setClips(clipsData.data?.clips ?? []);
        setClipStats({ totalViews: clipsData.data?.totalViews ?? 0, totalClips: clipsData.data?.totalClips ?? 0 });
        setLoading(false);
    }

    async function handleEnrollmentAction(enrollmentId: string, status: "approved" | "rejected") {
        setActionLoading(enrollmentId);
        await fetch(`/api/campaigns/${id}/enrollments`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ enrollmentId, status }),
        });
        await loadData();
        setActionLoading(null);
    }

    async function toggleCampaignStatus() {
        if (!campaign) return;
        const newStatus = campaign.status === "active" ? "ended" : "active";
        await fetch(`/api/campaigns/${id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ status: newStatus }),
        });
        await loadData();
    }

    async function handleDeleteClip(clipId: string, clipUrl: string) {
        if (!confirm(`Delete this clip permanently?\n${clipUrl}`)) return;
        setActionLoading(clipId);
        await fetch(`/api/clips/${clipId}`, { method: "DELETE" });
        await loadData();
        setActionLoading(null);
    }

    if (loading || !campaign) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="animate-spin w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full" />
            </div>
        );
    }

    return (
        <div>
            {/* Header */}
            <div className="flex items-start justify-between mb-8">
                <div>
                    <div className="flex items-center gap-3 mb-2">
                        <h1 className="text-2xl font-bold text-white">{campaign.title}</h1>
                        <span className={`px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider ${campaign.status === "active"
                            ? "bg-emerald-500/15 border border-emerald-500/20 text-emerald-400"
                            : "bg-zinc-500/15 border border-zinc-500/20 text-zinc-400"
                            }`}>
                            {campaign.status}
                        </span>
                    </div>
                    <p className="text-sm text-zinc-500 max-w-2xl">{campaign.description}</p>
                    {campaign.videoFileUrl && (
                        <a
                            href={campaign.videoFileUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 mt-3 text-sm text-indigo-400 hover:text-indigo-300 transition-colors"
                        >
                            📁 Video Assets Link →
                        </a>
                    )}
                </div>
                <button
                    onClick={toggleCampaignStatus}
                    className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all active:scale-[0.97] ${campaign.status === "active"
                        ? "bg-red-500/15 border border-red-500/20 text-red-400 hover:bg-red-500/25"
                        : "bg-emerald-500/15 border border-emerald-500/20 text-emerald-400 hover:bg-emerald-500/25"
                        }`}
                >
                    {campaign.status === "active" ? "End Campaign" : "Reactivate"}
                </button>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-3 gap-4 mb-8">
                <div className="bg-zinc-900/80 border border-indigo-500/20 rounded-2xl p-5">
                    <p className="text-3xl font-bold text-indigo-400">{clipStats.totalViews.toLocaleString()}</p>
                    <p className="text-sm text-zinc-500">Total Views</p>
                </div>
                <div className="bg-zinc-900/80 border border-purple-500/20 rounded-2xl p-5">
                    <p className="text-3xl font-bold text-purple-400">{clipStats.totalClips}</p>
                    <p className="text-sm text-zinc-500">Total Clips</p>
                </div>
                <div className="bg-zinc-900/80 border border-cyan-500/20 rounded-2xl p-5">
                    <p className="text-3xl font-bold text-cyan-400">{campaign._count.enrollments}</p>
                    <p className="text-sm text-zinc-500">Enrolled Clippers</p>
                </div>
            </div>

            {/* Tabs */}
            <div className="flex gap-2 mb-6">
                {(["enrollments", "clips"] as const).map((t) => (
                    <button
                        key={t}
                        onClick={() => setTab(t)}
                        className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${tab === t
                            ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/20"
                            : "bg-white/5 text-zinc-500 hover:bg-white/10 border border-zinc-800"
                            }`}
                    >
                        {t === "enrollments" ? `Enrollments (${campaign.enrollments.length})` : `Clips (${clipStats.totalClips})`}
                    </button>
                ))}
            </div>

            {/* Enrollments Tab */}
            {tab === "enrollments" && (
                <div className="space-y-3">
                    {campaign.enrollments.length === 0 ? (
                        <div className="text-center py-12 text-zinc-600">
                            <span className="text-3xl block mb-3">👥</span>
                            No enrollments yet.
                        </div>
                    ) : (
                        campaign.enrollments.map((e) => (
                            <div key={e.id} className="bg-zinc-900/80 border border-zinc-800/60 rounded-xl p-5 flex items-center justify-between">
                                <div className="flex items-center gap-4">
                                    <div className="w-10 h-10 rounded-full bg-zinc-800 flex items-center justify-center text-white font-bold text-sm overflow-hidden">
                                        {(e.user.image || e.user.avatarUrl) ? (
                                            <img src={e.user.image || e.user.avatarUrl!} alt="" className="w-full h-full object-cover" />
                                        ) : (
                                            e.user.displayName.charAt(0).toUpperCase()
                                        )}
                                    </div>
                                    <div>
                                        <p className="text-sm font-semibold text-white">{e.user.displayName}</p>
                                        <p className="text-xs text-zinc-500">{e.user.email}</p>
                                        <a href={e.accountLink} target="_blank" rel="noopener noreferrer" className="text-xs text-indigo-400 hover:text-indigo-300">
                                            {e.accountLink}
                                        </a>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3">
                                    {e.status === "pending" ? (
                                        <>
                                            <button
                                                onClick={() => handleEnrollmentAction(e.id, "approved")}
                                                disabled={actionLoading === e.id}
                                                className="px-4 py-2 rounded-lg bg-emerald-500/15 border border-emerald-500/20 text-emerald-400 text-xs font-semibold hover:bg-emerald-500/25 transition-all disabled:opacity-50"
                                            >
                                                Approve
                                            </button>
                                            <button
                                                onClick={() => handleEnrollmentAction(e.id, "rejected")}
                                                disabled={actionLoading === e.id}
                                                className="px-4 py-2 rounded-lg bg-red-500/15 border border-red-500/20 text-red-400 text-xs font-semibold hover:bg-red-500/25 transition-all disabled:opacity-50"
                                            >
                                                Reject
                                            </button>
                                        </>
                                    ) : (
                                        <span className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase ${e.status === "approved"
                                            ? "bg-emerald-500/15 text-emerald-400"
                                            : "bg-red-500/15 text-red-400"
                                            }`}>
                                            {e.status}
                                        </span>
                                    )}
                                </div>
                            </div>
                        ))
                    )}
                </div>
            )}

            {/* Clips Tab */}
            {tab === "clips" && (
                <div className="space-y-3">
                    {clips.length === 0 ? (
                        <div className="text-center py-12 text-zinc-600">
                            <span className="text-3xl block mb-3">🎬</span>
                            No clips submitted yet.
                        </div>
                    ) : (
                        <div className="bg-zinc-900/80 border border-zinc-800/60 rounded-2xl overflow-hidden">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="border-b border-zinc-800/60">
                                        <th className="text-left p-4 text-zinc-500 font-medium">Clipper</th>
                                        <th className="text-left p-4 text-zinc-500 font-medium">URL</th>
                                        <th className="text-left p-4 text-zinc-500 font-medium">Platform</th>
                                        <th className="text-right p-4 text-zinc-500 font-medium">Views</th>
                                        <th className="text-right p-4 text-zinc-500 font-medium">Date</th>
                                        <th className="text-center p-4 text-zinc-500 font-medium w-16"></th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {clips.map((clip) => (
                                        <tr key={clip.id} className="border-b border-zinc-800/30 hover:bg-white/[0.02]">
                                            <td className="p-4 text-white">{clip.submitter.displayName}</td>
                                            <td className="p-4">
                                                <a href={clip.url} target="_blank" rel="noopener noreferrer" className="text-indigo-400 hover:text-indigo-300 truncate block max-w-[200px]">
                                                    {clip.url}
                                                </a>
                                            </td>
                                            <td className="p-4 text-zinc-400 capitalize">{clip.platform}</td>
                                            <td className="p-4 text-right text-white font-medium">{clip.currentViews.toLocaleString()}</td>
                                            <td className="p-4 text-right text-zinc-500">
                                                {new Date(clip.submittedAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                                            </td>
                                            <td className="p-4 text-center">
                                                <button
                                                    onClick={() => handleDeleteClip(clip.id, clip.url)}
                                                    disabled={actionLoading === clip.id}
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
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
