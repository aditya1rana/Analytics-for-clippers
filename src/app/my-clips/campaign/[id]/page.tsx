"use client";

// ─── Clipper — Campaign Bulk Upload ─────────────────────────

import { useEffect, useState } from "react";
import { useSession, signOut } from "next-auth/react";
import { useParams } from "next/navigation";
import Link from "next/link";

interface ClipData {
    id: string;
    url: string;
    platform: string;
    currentViews: number;
    status: string;
    submittedAt: string;
}

export default function CampaignUploadPage() {
    const { id } = useParams<{ id: string }>();
    const { data: session } = useSession();
    const [campaign, setCampaign] = useState<{ title: string; description: string; videoFileUrl: string | null } | null>(null);
    const [clips, setClips] = useState<ClipData[]>([]);
    const [totalViews, setTotalViews] = useState(0);
    const [totalClips, setTotalClips] = useState(0);
    const [urlsText, setUrlsText] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [submitResult, setSubmitResult] = useState<{ success: number; duplicate: number; error: number } | null>(null);
    const [loading, setLoading] = useState(true);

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
        setTotalViews(clipsData.data?.totalViews ?? 0);
        setTotalClips(clipsData.data?.totalClips ?? 0);
        setLoading(false);
    }

    async function handleBulkSubmit(e: React.FormEvent) {
        e.preventDefault();
        setSubmitting(true);
        setSubmitResult(null);

        const urls = urlsText
            .split("\n")
            .map((u) => u.trim())
            .filter((u) => u.length > 0);

        if (urls.length === 0) {
            setSubmitting(false);
            return;
        }

        try {
            const res = await fetch(`/api/campaigns/${id}/clips`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ urls }),
            });
            const data = await res.json();
            if (res.ok) {
                setSubmitResult(data.summary);
                setUrlsText("");
                await loadData();
            } else {
                setSubmitResult({ success: 0, duplicate: 0, error: urls.length });
            }
        } catch {
            setSubmitResult({ success: 0, duplicate: 0, error: urls.length });
        }
        setSubmitting(false);
    }

    const urlCount = urlsText.split("\n").filter((u) => u.trim().length > 0).length;
    const user = session?.user;

    if (loading) {
        return (
            <div className="min-h-screen bg-zinc-950 flex items-center justify-center">
                <div className="animate-spin w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full" />
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-zinc-950">
            {/* Header */}
            <header className="border-b border-zinc-800/60 backdrop-blur-xl bg-zinc-950/80 sticky top-0 z-50">
                <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Link href="/my-clips" className="text-zinc-500 hover:text-white transition-colors text-sm">
                            ← Back
                        </Link>
                        <div className="h-4 w-px bg-zinc-800" />
                        <Link href="/" className="flex items-center gap-2">
                            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold text-xs">
                                C
                            </div>
                            <span className="text-sm font-bold bg-gradient-to-r from-white to-zinc-400 bg-clip-text text-transparent">
                                Clipper
                            </span>
                        </Link>
                    </div>
                    <div className="flex items-center gap-3">
                        {user?.image && (
                            <img src={user.image} alt="" className="w-7 h-7 rounded-full ring-2 ring-zinc-700" />
                        )}
                        <button
                            onClick={() => signOut({ callbackUrl: "/" })}
                            className="px-3 py-1.5 rounded-lg bg-white/5 border border-zinc-800 text-xs text-zinc-500 hover:text-white transition-all"
                        >
                            Sign Out
                        </button>
                    </div>
                </div>
            </header>

            <div className="max-w-6xl mx-auto px-6 py-8">
                {/* Campaign Header */}
                <div className="mb-8">
                    <h1 className="text-2xl font-bold text-white mb-2">{campaign?.title}</h1>
                    <p className="text-sm text-zinc-500 mb-3">{campaign?.description}</p>
                    {campaign?.videoFileUrl && (
                        <a
                            href={campaign.videoFileUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-sm text-indigo-400 hover:text-indigo-300 transition-colors"
                        >
                            📁 Download Video Assets →
                        </a>
                    )}
                </div>

                {/* Stats */}
                <div className="grid grid-cols-2 gap-4 mb-8">
                    <div className="bg-zinc-900/80 border border-indigo-500/20 rounded-2xl p-5">
                        <p className="text-3xl font-bold text-indigo-400">{totalViews.toLocaleString()}</p>
                        <p className="text-sm text-zinc-500">Campaign Total Views</p>
                    </div>
                    <div className="bg-zinc-900/80 border border-purple-500/20 rounded-2xl p-5">
                        <p className="text-3xl font-bold text-purple-400">{clips.length}</p>
                        <p className="text-sm text-zinc-500">Your Clips</p>
                    </div>
                </div>

                {/* Bulk Upload Form */}
                <div className="bg-zinc-900/80 border border-zinc-800/60 rounded-2xl p-6 mb-8">
                    <h2 className="text-base font-semibold text-white mb-1">Bulk Upload Clips</h2>
                    <p className="text-xs text-zinc-500 mb-4">
                        Paste up to 200 URLs, one per line. Supported: YouTube Shorts, TikTok, Instagram Reels.
                    </p>
                    <form onSubmit={handleBulkSubmit}>
                        <textarea
                            value={urlsText}
                            onChange={(e) => { setUrlsText(e.target.value); setSubmitResult(null); }}
                            rows={8}
                            placeholder={"https://youtube.com/shorts/abc123\nhttps://tiktok.com/@user/video/456\nhttps://instagram.com/reel/xyz789"}
                            className="w-full px-4 py-3 rounded-xl bg-zinc-800 border border-zinc-700 text-white placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 text-sm font-mono resize-none mb-4"
                        />
                        <div className="flex items-center justify-between">
                            <span className="text-xs text-zinc-500">
                                {urlCount} URL{urlCount !== 1 ? "s" : ""} detected
                                {urlCount > 200 && <span className="text-red-400 ml-2">(max 200)</span>}
                            </span>
                            <button
                                type="submit"
                                disabled={submitting || urlCount === 0 || urlCount > 200}
                                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-semibold text-sm disabled:opacity-50 shadow-lg shadow-indigo-600/20 active:scale-[0.97] transition-all"
                            >
                                {submitting ? `Uploading ${urlCount} clips…` : `Upload ${urlCount} Clips`}
                            </button>
                        </div>
                    </form>

                    {/* Progress indicator during submission */}
                    {submitting && (
                        <div className="mt-4">
                            <div className="h-2 rounded-full bg-zinc-800 overflow-hidden">
                                <div className="h-full bg-gradient-to-r from-indigo-500 to-purple-500 rounded-full animate-pulse" style={{ width: "60%" }} />
                            </div>
                            <p className="text-xs text-zinc-500 mt-2">Processing {urlCount} URLs in batches…</p>
                        </div>
                    )}

                    {/* Results Summary */}
                    {submitResult && (
                        <div className="mt-4 p-4 rounded-xl bg-zinc-800/50 border border-zinc-700/50 animate-fade-in-up">
                            <h3 className="text-sm font-semibold text-white mb-3">Upload Results</h3>
                            <div className="grid grid-cols-3 gap-3">
                                <div className="text-center">
                                    <p className="text-xl font-bold text-emerald-400">{submitResult.success}</p>
                                    <p className="text-[10px] text-zinc-500 uppercase">Success</p>
                                </div>
                                <div className="text-center">
                                    <p className="text-xl font-bold text-amber-400">{submitResult.duplicate}</p>
                                    <p className="text-[10px] text-zinc-500 uppercase">Duplicate</p>
                                </div>
                                <div className="text-center">
                                    <p className="text-xl font-bold text-red-400">{submitResult.error}</p>
                                    <p className="text-[10px] text-zinc-500 uppercase">Failed</p>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Clips List */}
                <h2 className="text-lg font-bold text-white mb-4">Your Submitted Clips ({clips.length})</h2>
                {clips.length === 0 ? (
                    <div className="text-center py-12 text-zinc-600">
                        <span className="text-3xl block mb-3">📭</span>
                        No clips submitted yet. Use the form above to upload!
                    </div>
                ) : (
                    <div className="space-y-2">
                        {clips.map((clip) => (
                            <div key={clip.id} className="bg-zinc-900/80 border border-zinc-800/60 rounded-xl p-4 flex items-center justify-between hover:border-zinc-700/60 transition-all">
                                <div className="flex items-center gap-4 min-w-0">
                                    <span className="text-lg">
                                        {clip.platform === "youtube" ? "▶" : clip.platform === "tiktok" ? "♪" : "📷"}
                                    </span>
                                    <a href={clip.url} target="_blank" rel="noopener noreferrer" className="text-sm text-indigo-400 hover:text-indigo-300 truncate">
                                        {clip.url}
                                    </a>
                                </div>
                                <div className="flex items-center gap-4 flex-shrink-0">
                                    <span className="text-sm font-medium text-white">{clip.currentViews.toLocaleString()} views</span>
                                    <span className="text-xs text-zinc-600">
                                        {new Date(clip.submittedAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
