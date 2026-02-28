"use client";

// ─── Admin: Clippers List Page ──────────────────────────────

import { useEffect, useState } from "react";
import Link from "next/link";

interface ClipperData {
    id: string;
    displayName: string;
    email: string;
    avatar: string | null;
    totalClips: number;
    accepted: number;
    pending: number;
    rejected: number;
    totalViews: number;
}

export default function ClippersPage() {
    const [clippers, setClippers] = useState<ClipperData[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetch("/api/clippers")
            .then((r) => r.json())
            .then((d) => {
                setClippers(d.data ?? []);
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

    return (
        <div>
            <h1 className="text-2xl font-bold text-white mb-8">Clippers</h1>

            {clippers.length === 0 ? (
                <div className="text-center py-16 text-zinc-600">
                    <span className="text-4xl mb-4 block">👥</span>
                    <p>No clippers registered yet.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                    {clippers.map((clipper) => (
                        <Link
                            key={clipper.id}
                            href={`/dashboard/clippers/${clipper.id}`}
                            className="bg-zinc-900/80 border border-zinc-800/60 rounded-2xl p-6 hover:border-zinc-700/80 transition-all hover:shadow-lg hover:shadow-indigo-500/5 group"
                        >
                            {/* Avatar + Name */}
                            <div className="flex items-center gap-3 mb-4">
                                {clipper.avatar ? (
                                    <img
                                        src={clipper.avatar}
                                        alt=""
                                        className="w-10 h-10 rounded-full ring-2 ring-zinc-700"
                                    />
                                ) : (
                                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold">
                                        {clipper.displayName[0]?.toUpperCase()}
                                    </div>
                                )}
                                <div>
                                    <p className="text-white font-medium group-hover:text-indigo-400 transition-colors">
                                        {clipper.displayName}
                                    </p>
                                    <p className="text-xs text-zinc-600">{clipper.email}</p>
                                </div>
                            </div>

                            {/* Stats Grid */}
                            <div className="grid grid-cols-4 gap-2 text-center">
                                <div>
                                    <p className="text-lg font-bold text-white">{clipper.totalClips}</p>
                                    <p className="text-[10px] text-zinc-600 uppercase">Clips</p>
                                </div>
                                <div>
                                    <p className="text-lg font-bold text-emerald-400">{clipper.accepted}</p>
                                    <p className="text-[10px] text-zinc-600 uppercase">Accepted</p>
                                </div>
                                <div>
                                    <p className="text-lg font-bold text-amber-400">{clipper.pending}</p>
                                    <p className="text-[10px] text-zinc-600 uppercase">Pending</p>
                                </div>
                                <div>
                                    <p className="text-lg font-bold text-white">{clipper.totalViews.toLocaleString()}</p>
                                    <p className="text-[10px] text-zinc-600 uppercase">Views</p>
                                </div>
                            </div>
                        </Link>
                    ))}
                </div>
            )}
        </div>
    );
}
