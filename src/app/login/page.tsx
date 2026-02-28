"use client";

// ─── Unified Login Page ─────────────────────────────────────

import { signIn } from "next-auth/react";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import Link from "next/link";

function LoginContent() {
    const searchParams = useSearchParams();
    const mode = searchParams.get("mode"); // "admin" or null
    const error = searchParams.get("error");

    return (
        <div className="min-h-screen flex items-center justify-center bg-zinc-950 px-6">
            {/* Background glows */}
            <div className="absolute inset-0 -z-10 overflow-hidden pointer-events-none">
                <div className="absolute top-1/4 left-1/3 w-[500px] h-[400px] bg-indigo-600/8 rounded-full blur-[140px] animate-float" />
                <div className="absolute bottom-1/4 right-1/3 w-[400px] h-[400px] bg-purple-600/6 rounded-full blur-[120px] animate-float-delayed" />
            </div>

            <div className="max-w-2xl w-full">
                {/* Logo */}
                <div className="flex items-center justify-center gap-3 mb-10">
                    <Link href="/" className="flex items-center gap-3 group">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold text-lg shadow-lg shadow-indigo-600/20 group-hover:scale-110 transition-transform">
                            C
                        </div>
                        <span className="text-2xl font-bold bg-gradient-to-r from-white to-zinc-400 bg-clip-text text-transparent">
                            Clipper
                        </span>
                    </Link>
                </div>

                {/* Unauthorized Error */}
                {error === "unauthorized" && (
                    <div className="mb-8 p-4 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm text-center animate-fade-in-up max-w-md mx-auto">
                        <span className="font-semibold">Access Denied</span> — Your account does not have admin privileges.
                    </div>
                )}

                {/* Two Login Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* ─── Clipper Login Card ──────────────── */}
                    <div className={`bg-zinc-900/80 backdrop-blur-sm border rounded-3xl p-8 transition-all duration-300 hover:scale-[1.02] group ${mode !== "admin"
                            ? "border-indigo-500/30 ring-2 ring-indigo-500/10"
                            : "border-zinc-800/60 hover:border-indigo-500/20"
                        }`}>
                        {/* Icon */}
                        <div className="flex justify-center mb-5">
                            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-500/20 to-purple-600/10 border border-indigo-500/20 flex items-center justify-center text-2xl group-hover:scale-110 transition-transform duration-300">
                                🎬
                            </div>
                        </div>

                        <h2 className="text-xl font-bold text-white text-center mb-2">
                            I&apos;m a Clipper
                        </h2>
                        <p className="text-sm text-zinc-500 text-center mb-6 leading-relaxed">
                            Submit clips, track views, and manage your content.
                        </p>

                        <button
                            onClick={() => signIn("google", { callbackUrl: "/my-clips" })}
                            className="w-full flex items-center justify-center gap-3 px-5 py-3.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-semibold text-sm transition-all duration-200 shadow-lg shadow-indigo-600/20 active:scale-[0.97]"
                        >
                            <svg className="w-5 h-5" viewBox="0 0 24 24">
                                <path fill="#fff" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" />
                                <path fill="#fff" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fillOpacity="0.8" />
                                <path fill="#fff" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fillOpacity="0.6" />
                                <path fill="#fff" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fillOpacity="0.6" />
                            </svg>
                            Sign In as Clipper
                        </button>
                    </div>

                    {/* ─── Admin Login Card ────────────────── */}
                    <div className={`bg-zinc-900/80 backdrop-blur-sm border rounded-3xl p-8 transition-all duration-300 hover:scale-[1.02] group relative overflow-hidden ${mode === "admin"
                            ? "border-red-500/30 ring-2 ring-red-500/10"
                            : "border-zinc-800/60 hover:border-red-500/20"
                        }`}>
                        {/* Admin Badge */}
                        <div className="absolute top-4 right-4">
                            <span className="px-2.5 py-1 rounded-lg bg-red-500/15 border border-red-500/20 text-red-400 text-[10px] font-bold uppercase tracking-wider">
                                Admin
                            </span>
                        </div>

                        {/* Icon */}
                        <div className="flex justify-center mb-5">
                            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-red-500/20 to-red-600/10 border border-red-500/20 flex items-center justify-center text-2xl group-hover:scale-110 transition-transform duration-300">
                                🛡️
                            </div>
                        </div>

                        <h2 className="text-xl font-bold text-white text-center mb-2">
                            I&apos;m an Admin
                        </h2>
                        <p className="text-sm text-zinc-500 text-center mb-6 leading-relaxed">
                            Review clips, manage clippers, and access analytics.
                        </p>

                        <button
                            onClick={() => signIn("google", { callbackUrl: "/dashboard" })}
                            className="w-full flex items-center justify-center gap-3 px-5 py-3.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 border border-zinc-700/50 text-white font-semibold text-sm transition-all duration-200 active:scale-[0.97]"
                        >
                            <svg className="w-5 h-5" viewBox="0 0 24 24">
                                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" />
                                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                            </svg>
                            Sign In as Admin
                        </button>
                    </div>
                </div>

                <p className="text-xs text-zinc-600 text-center mt-8">
                    By signing in, you agree to submit original content only.
                    Admin access is restricted to authorized accounts.
                </p>
            </div>
        </div>
    );
}

export default function LoginPage() {
    return (
        <Suspense
            fallback={
                <div className="min-h-screen flex items-center justify-center bg-zinc-950">
                    <div className="animate-spin w-8 h-8 border-2 border-indigo-500 border-t-transparent rounded-full" />
                </div>
            }
        >
            <LoginContent />
        </Suspense>
    );
}
