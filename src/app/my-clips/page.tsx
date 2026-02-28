"use client";

// ─── Clipper — Campaign Selection + My Clips ────────────────

import { useEffect, useState } from "react";
import { useSession, signOut } from "next-auth/react";
import Link from "next/link";

interface CampaignData {
    id: string;
    title: string;
    description: string;
    videoFileUrl: string | null;
    status: "active" | "ended";
    totalClips: number;
    totalClippers: number;
    totalViews: number;
}

interface EnrollmentInfo {
    campaignId: string;
    status: "pending" | "approved" | "rejected";
}

export default function MyClipsPage() {
    const { data: session } = useSession();
    const [campaigns, setCampaigns] = useState<CampaignData[]>([]);
    const [enrollments, setEnrollments] = useState<EnrollmentInfo[]>([]);
    const [loading, setLoading] = useState(true);
    const [enrollForm, setEnrollForm] = useState<{ campaignId: string; accountLink: string } | null>(null);
    const [enrollStatus, setEnrollStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
    const [enrollMsg, setEnrollMsg] = useState("");

    useEffect(() => {
        loadData();
    }, []);

    async function loadData() {
        setLoading(true);
        try {
            // Fetch active campaigns
            const campRes = await fetch("/api/campaigns?status=active");
            const campData = await campRes.json();
            setCampaigns(campData.data ?? []);

            // Fetch user's enrollments
            const myClipsRes = await fetch("/api/my-clips");
            const myClipsData = await myClipsRes.json();
            setEnrollments(myClipsData.data?.enrollments ?? []);
        } catch {
            // fallback
        }
        setLoading(false);
    }

    function getEnrollment(campaignId: string) {
        return enrollments.find((e) => e.campaignId === campaignId);
    }

    async function handleEnroll(e: React.FormEvent) {
        e.preventDefault();
        if (!enrollForm) return;
        setEnrollStatus("loading");

        try {
            const res = await fetch(`/api/campaigns/${enrollForm.campaignId}/enroll`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ accountLink: enrollForm.accountLink }),
            });
            const data = await res.json();
            if (res.ok) {
                setEnrollStatus("success");
                setEnrollMsg("Application submitted! Waiting for admin approval.");
                setEnrollForm(null);
                await loadData();
            } else {
                setEnrollStatus("error");
                setEnrollMsg(data.error || "Failed");
            }
        } catch {
            setEnrollStatus("error");
            setEnrollMsg("Network error");
        }
    }

    const user = session?.user;

    return (
        <div className="min-h-screen bg-zinc-950">
            {/* Header */}
            <header className="border-b border-zinc-800/60 backdrop-blur-xl bg-zinc-950/80 sticky top-0 z-50">
                <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
                    <Link href="/" className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold text-sm">
                            C
                        </div>
                        <span className="text-lg font-bold bg-gradient-to-r from-white to-zinc-400 bg-clip-text text-transparent">
                            Clipper
                        </span>
                    </Link>
                    <div className="flex items-center gap-4">
                        {user && (
                            <div className="flex items-center gap-3">
                                {user.image && (
                                    <img src={user.image} alt="" className="w-8 h-8 rounded-full ring-2 ring-zinc-700" />
                                )}
                                <span className="text-sm text-zinc-400 hidden sm:block">{user.name}</span>
                                <button
                                    onClick={() => signOut({ callbackUrl: "/" })}
                                    className="px-3 py-1.5 rounded-lg bg-white/5 border border-zinc-800 text-xs text-zinc-500 hover:text-white transition-all"
                                >
                                    Sign Out
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </header>

            <div className="max-w-6xl mx-auto px-6 py-8">
                <h1 className="text-2xl font-bold text-white mb-2">Active Campaigns</h1>
                <p className="text-sm text-zinc-500 mb-8">
                    Choose a campaign to join. Once approved by an admin, you can upload clips.
                </p>

                {/* Status Messages */}
                {enrollStatus === "success" && (
                    <div className="mb-6 p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm animate-fade-in-up">
                        ✓ {enrollMsg}
                    </div>
                )}
                {enrollStatus === "error" && (
                    <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm animate-fade-in-up">
                        ✗ {enrollMsg}
                    </div>
                )}

                {loading ? (
                    <div className="flex items-center justify-center h-48">
                        <div className="animate-spin w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full" />
                    </div>
                ) : campaigns.length === 0 ? (
                    <div className="text-center py-16 text-zinc-600">
                        <span className="text-4xl mb-4 block">🏆</span>
                        <p>No active campaigns right now.</p>
                        <p className="text-sm mt-2">Check back later!</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {campaigns.map((c) => {
                            const enrollment = getEnrollment(c.id);
                            return (
                                <div
                                    key={c.id}
                                    className="bg-zinc-900/80 border border-zinc-800/60 rounded-2xl p-6 hover:border-zinc-700/60 transition-all"
                                >
                                    <div className="flex items-start justify-between mb-3">
                                        <h3 className="text-lg font-bold text-white">{c.title}</h3>
                                        <span className="px-2.5 py-1 rounded-lg bg-emerald-500/15 border border-emerald-500/20 text-emerald-400 text-[10px] font-bold uppercase tracking-wider">
                                            Active
                                        </span>
                                    </div>
                                    <p className="text-sm text-zinc-500 mb-4 leading-relaxed">{c.description}</p>

                                    {c.videoFileUrl && (
                                        <a
                                            href={c.videoFileUrl}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center gap-1.5 mb-4 text-sm text-indigo-400 hover:text-indigo-300 transition-colors"
                                        >
                                            📁 Download Video Assets →
                                        </a>
                                    )}

                                    {/* Stats row */}
                                    <div className="grid grid-cols-3 gap-3 mb-5">
                                        <div className="bg-zinc-800/50 rounded-xl p-3 text-center">
                                            <p className="text-lg font-bold text-indigo-400">{c.totalViews.toLocaleString()}</p>
                                            <p className="text-[10px] text-zinc-600 uppercase">Views</p>
                                        </div>
                                        <div className="bg-zinc-800/50 rounded-xl p-3 text-center">
                                            <p className="text-lg font-bold text-purple-400">{c.totalClips}</p>
                                            <p className="text-[10px] text-zinc-600 uppercase">Clips</p>
                                        </div>
                                        <div className="bg-zinc-800/50 rounded-xl p-3 text-center">
                                            <p className="text-lg font-bold text-cyan-400">{c.totalClippers}</p>
                                            <p className="text-[10px] text-zinc-600 uppercase">Clippers</p>
                                        </div>
                                    </div>

                                    {/* Action Area */}
                                    {!enrollment ? (
                                        enrollForm?.campaignId === c.id ? (
                                            <form onSubmit={handleEnroll} className="space-y-3">
                                                <input
                                                    type="url"
                                                    value={enrollForm.accountLink}
                                                    onChange={(e) => setEnrollForm({ ...enrollForm, accountLink: e.target.value })}
                                                    placeholder="Your social media account URL..."
                                                    required
                                                    className="w-full px-4 py-3 rounded-xl bg-zinc-800 border border-zinc-700 text-white placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 text-sm"
                                                />
                                                <div className="flex gap-2">
                                                    <button
                                                        type="submit"
                                                        disabled={enrollStatus === "loading"}
                                                        className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-semibold text-sm disabled:opacity-50 transition-all active:scale-[0.97]"
                                                    >
                                                        {enrollStatus === "loading" ? "Submitting…" : "Submit Application"}
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => { setEnrollForm(null); setEnrollStatus("idle"); }}
                                                        className="px-4 py-2.5 rounded-xl bg-zinc-800 text-zinc-400 text-sm hover:bg-zinc-700 transition-all"
                                                    >
                                                        Cancel
                                                    </button>
                                                </div>
                                            </form>
                                        ) : (
                                            <button
                                                onClick={() => setEnrollForm({ campaignId: c.id, accountLink: "" })}
                                                className="w-full py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-semibold text-sm transition-all shadow-lg shadow-indigo-600/20 active:scale-[0.97]"
                                            >
                                                Join Campaign
                                            </button>
                                        )
                                    ) : enrollment.status === "pending" ? (
                                        <div className="py-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400 text-sm text-center font-medium">
                                            ⏳ Application Pending — Waiting for admin approval
                                        </div>
                                    ) : enrollment.status === "rejected" ? (
                                        <div className="py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm text-center font-medium">
                                            ✗ Application Rejected
                                        </div>
                                    ) : (
                                        <Link
                                            href={`/my-clips/campaign/${c.id}`}
                                            className="block w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-sm text-center transition-all shadow-lg shadow-emerald-600/20 active:scale-[0.97]"
                                        >
                                            📤 Upload Clips
                                        </Link>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
}
