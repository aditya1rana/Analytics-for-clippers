"use client";

// ─── Clip Card Component ────────────────────────────────────

import { VideoEmbed } from "./VideoEmbed";
import { StatusBadge } from "./StatusBadge";

interface ClipCardProps {
    clip: {
        id: string;
        platform: "youtube" | "tiktok" | "instagram";
        platformVideoId: string;
        status: "pending" | "accepted" | "rejected";
        currentViews: number;
        submittedAt: string;
        submitter?: { displayName: string; avatarUrl: string | null };
    };
    showActions?: boolean;
    onAccept?: (id: string) => void;
    onReject?: (id: string) => void;
}

export function ClipCard({ clip, showActions, onAccept, onReject }: ClipCardProps) {
    return (
        <div className="group bg-zinc-900/80 backdrop-blur-sm border border-zinc-800/60 rounded-2xl overflow-hidden flex flex-col hover:border-zinc-700/80 transition-all duration-300 hover:shadow-lg hover:shadow-indigo-500/5">
            {/* Video Embed */}
            <div className="relative">
                <VideoEmbed
                    platform={clip.platform}
                    videoId={clip.platformVideoId}
                    className="w-full aspect-[9/16]"
                />
                {/* Platform pill */}
                <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest bg-black/60 backdrop-blur-md text-white border border-white/10">
                    {clip.platform}
                </span>
            </div>

            {/* Card Body */}
            <div className="p-4 flex flex-col gap-3 flex-1">
                {/* Submitter + Status */}
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        {clip.submitter?.avatarUrl ? (
                            <img
                                src={clip.submitter.avatarUrl}
                                alt=""
                                className="w-6 h-6 rounded-full ring-2 ring-zinc-700"
                            />
                        ) : (
                            <div className="w-6 h-6 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-[10px] font-bold text-white">
                                {clip.submitter?.displayName?.[0]?.toUpperCase() ?? "?"}
                            </div>
                        )}
                        <span className="text-sm text-zinc-400 truncate max-w-[120px]">
                            {clip.submitter?.displayName ?? "Unknown"}
                        </span>
                    </div>
                    <StatusBadge status={clip.status} />
                </div>

                {/* Stats Row */}
                <div className="flex items-center justify-between text-xs text-zinc-500">
                    <span className="flex items-center gap-1">
                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                        </svg>
                        {clip.currentViews.toLocaleString()} views
                    </span>
                    <span>
                        {new Date(clip.submittedAt).toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                        })}
                    </span>
                </div>

                {/* Action Buttons */}
                {showActions && clip.status === "pending" && (
                    <div className="flex gap-2 mt-auto pt-2">
                        <button
                            onClick={() => onAccept?.(clip.id)}
                            className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold transition-all duration-200 active:scale-[0.97] shadow-lg shadow-emerald-600/20"
                        >
                            ✓ Accept
                        </button>
                        <button
                            onClick={() => onReject?.(clip.id)}
                            className="flex-1 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white text-sm font-semibold transition-all duration-200 active:scale-[0.97] shadow-lg shadow-red-600/20"
                        >
                            ✗ Reject
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}
