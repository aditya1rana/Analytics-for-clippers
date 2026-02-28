"use client";

// ─── Admin: Create New Campaign ─────────────────────────────

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function NewCampaignPage() {
    const router = useRouter();
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [videoFileUrl, setVideoFileUrl] = useState("");
    const [status, setStatus] = useState<"idle" | "loading" | "error">("idle");
    const [error, setError] = useState("");

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setStatus("loading");
        setError("");

        try {
            const res = await fetch("/api/campaigns", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ title, description, videoFileUrl: videoFileUrl || undefined }),
            });

            const data = await res.json();
            if (res.ok) {
                router.push("/dashboard/campaigns");
            } else {
                setStatus("error");
                setError(data.error || "Failed to create campaign");
            }
        } catch {
            setStatus("error");
            setError("Network error");
        }
    }

    return (
        <div className="max-w-2xl">
            <h1 className="text-2xl font-bold text-white mb-8">Create New Campaign</h1>

            <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                    <label className="block text-sm font-medium text-zinc-400 mb-2">
                        Campaign Title *
                    </label>
                    <input
                        type="text"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        required
                        placeholder="e.g. Summer Shorts Challenge"
                        className="w-full px-4 py-3 rounded-xl bg-zinc-900 border border-zinc-800 text-white placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 text-sm"
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-zinc-400 mb-2">
                        Description *
                    </label>
                    <textarea
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        required
                        rows={5}
                        placeholder="Describe the campaign goals, rules, and what clippers should know..."
                        className="w-full px-4 py-3 rounded-xl bg-zinc-900 border border-zinc-800 text-white placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 text-sm resize-none"
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-zinc-400 mb-2">
                        Video File / Assets Link
                    </label>
                    <input
                        type="url"
                        value={videoFileUrl}
                        onChange={(e) => setVideoFileUrl(e.target.value)}
                        placeholder="https://drive.google.com/... or Dropbox link"
                        className="w-full px-4 py-3 rounded-xl bg-zinc-900 border border-zinc-800 text-white placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 text-sm"
                    />
                    <p className="text-xs text-zinc-600 mt-1.5">
                        Link to video files clippers should use for this campaign.
                    </p>
                </div>

                {error && (
                    <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
                        ✗ {error}
                    </div>
                )}

                <div className="flex gap-3">
                    <button
                        type="submit"
                        disabled={status === "loading"}
                        className="px-6 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-semibold text-sm disabled:opacity-50 shadow-lg shadow-indigo-600/20 active:scale-[0.97] transition-all"
                    >
                        {status === "loading" ? "Creating…" : "Create Campaign"}
                    </button>
                    <button
                        type="button"
                        onClick={() => router.back()}
                        className="px-6 py-3 rounded-xl bg-zinc-800 text-zinc-400 text-sm hover:bg-zinc-700 transition-all"
                    >
                        Cancel
                    </button>
                </div>
            </form>
        </div>
    );
}
