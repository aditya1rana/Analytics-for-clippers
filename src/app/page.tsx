"use client";

// ─── Premium Landing Page ───────────────────────────────────

import { useState } from "react";
import Link from "next/link";

export default function HomePage() {
  const [url, setUrl] = useState("");
  const [showLoginPrompt, setShowLoginPrompt] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setShowLoginPrompt(true);
  }

  return (
    <div className="min-h-screen flex flex-col bg-zinc-950">
      {/* ─── Sticky Header ─────────────────────────────────── */}
      <header className="border-b border-zinc-800/40 backdrop-blur-xl bg-zinc-950/70 sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold text-sm shadow-lg shadow-indigo-600/20">
              C
            </div>
            <span className="text-lg font-bold bg-gradient-to-r from-white to-zinc-400 bg-clip-text text-transparent">
              Clipper
            </span>
          </div>

          <nav className="hidden md:flex items-center gap-8">
            <a href="#features" className="text-sm text-zinc-500 hover:text-white transition-colors">
              Features
            </a>
            <a href="#how-it-works" className="text-sm text-zinc-500 hover:text-white transition-colors">
              How It Works
            </a>
            <a href="#stats" className="text-sm text-zinc-500 hover:text-white transition-colors">
              Stats
            </a>
          </nav>

          <Link
            href="/login"
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white text-sm font-semibold transition-all shadow-lg shadow-indigo-600/25 active:scale-[0.97]"
          >
            Sign In
          </Link>
        </div>
      </header>

      {/* ─── Hero Section ──────────────────────────────────── */}
      <section className="relative flex-1 flex items-center justify-center px-6 pt-20 pb-32 overflow-hidden">
        {/* Animated background blobs */}
        <div className="absolute inset-0 -z-10 overflow-hidden pointer-events-none">
          {/* AI-generated background image */}
          <img src="/hero-bg.png" alt="" className="absolute inset-0 w-full h-full object-cover opacity-40" />
          <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[700px] h-[500px] bg-indigo-600/12 rounded-full blur-[150px] animate-float" />
          <div className="absolute top-1/3 left-1/4 w-[400px] h-[400px] bg-purple-600/8 rounded-full blur-[120px] animate-float-delayed" />
          <div className="absolute bottom-1/4 right-1/4 w-[300px] h-[300px] bg-cyan-500/6 rounded-full blur-[100px] animate-float" />
        </div>

        {/* Grid pattern overlay */}
        <div className="absolute inset-0 -z-10 opacity-[0.03]" style={{
          backgroundImage: "linear-gradient(to right, #fff 1px, transparent 1px), linear-gradient(to bottom, #fff 1px, transparent 1px)",
          backgroundSize: "60px 60px"
        }} />

        <div className="max-w-4xl w-full text-center animate-fade-in-up">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-xs font-semibold mb-8">
            <span className="w-2 h-2 rounded-full bg-indigo-400 animate-pulse" />
            Now tracking 3 platforms
          </div>

          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-white mb-6 leading-[1.1]">
            Turn Your Clips Into{" "}
            <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent animate-gradient-shift">
              Revenue
            </span>
          </h1>

          <p className="text-lg sm:text-xl text-zinc-400 mb-12 max-w-2xl mx-auto leading-relaxed">
            Submit your YouTube Shorts, TikTok, and Instagram Reels.
            We review, track performance, and help you earn from every view.
          </p>

          {/* Submit Form */}
          <form onSubmit={handleSubmit} className="relative max-w-xl mx-auto">
            <div className="flex gap-3">
              <input
                type="url"
                value={url}
                onChange={(e) => {
                  setUrl(e.target.value);
                  setShowLoginPrompt(false);
                }}
                placeholder="https://youtube.com/shorts/..."
                required
                className="flex-1 px-5 py-4 rounded-2xl bg-zinc-900/80 border border-zinc-700/50 text-white placeholder-zinc-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:border-indigo-500/50 transition-all text-sm backdrop-blur-sm"
              />
              <button
                type="submit"
                className="px-8 py-4 rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold text-sm transition-all duration-200 shadow-xl shadow-indigo-600/25 active:scale-[0.97] animate-pulse-glow whitespace-nowrap"
              >
                Submit Clip
              </button>
            </div>
          </form>

          {/* Login Prompt */}
          {showLoginPrompt && (
            <div className="mt-6 p-5 rounded-2xl bg-amber-500/10 border border-amber-500/20 max-w-xl mx-auto animate-fade-in-up">
              <p className="text-amber-400 text-sm font-medium mb-3">
                🔒 You need to sign in to submit clips
              </p>
              <Link
                href="/login"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white hover:bg-zinc-100 text-zinc-900 font-semibold text-sm transition-all shadow-lg active:scale-[0.97]"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" />
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                </svg>
                Sign In with Google
              </Link>
            </div>
          )}

          {/* Platform icons */}
          <div className="mt-16 flex items-center justify-center gap-10">
            {[
              { name: "YouTube", icon: "▶", color: "from-red-500 to-red-600" },
              { name: "TikTok", icon: "♪", color: "from-cyan-400 to-pink-500" },
              { name: "Instagram", icon: "📷", color: "from-purple-500 to-orange-400" },
            ].map((platform) => (
              <div key={platform.name} className="flex flex-col items-center gap-2 group">
                <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${platform.color} flex items-center justify-center text-white text-lg shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                  {platform.icon}
                </div>
                <span className="text-xs text-zinc-600 group-hover:text-zinc-400 transition-colors">
                  {platform.name}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Features Section ──────────────────────────────── */}
      <section id="features" className="px-6 py-32 relative">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <span className="text-indigo-400 text-sm font-semibold uppercase tracking-widest mb-3 block">
              Features
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white mb-4">
              Everything You Need to{" "}
              <span className="bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
                Grow
              </span>
            </h2>
            <p className="text-zinc-500 text-lg max-w-lg mx-auto">
              One platform to submit, track, and monetize your short-form content.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                icon: "🎬",
                title: "Submit Clips",
                desc: "Paste any YouTube Shorts, TikTok, or Instagram Reels link. We handle the rest.",
                gradient: "from-indigo-500/15 to-indigo-600/5",
                border: "border-indigo-500/15",
                iconBg: "from-indigo-500 to-indigo-600",
              },
              {
                icon: "📊",
                title: "Track Performance",
                desc: "Real-time view counts, daily growth charts, and multi-platform analytics in one place.",
                gradient: "from-purple-500/15 to-purple-600/5",
                border: "border-purple-500/15",
                iconBg: "from-purple-500 to-purple-600",
              },
              {
                icon: "💰",
                title: "Get Paid",
                desc: "Top-performing clips earn revenue. We track everything so you get credited for every view.",
                gradient: "from-emerald-500/15 to-emerald-600/5",
                border: "border-emerald-500/15",
                iconBg: "from-emerald-500 to-emerald-600",
              },
            ].map((feature) => (
              <div
                key={feature.title}
                className={`relative bg-gradient-to-br ${feature.gradient} backdrop-blur-sm border ${feature.border} rounded-3xl p-8 hover:scale-[1.03] transition-all duration-300 group overflow-hidden`}
              >
                {/* Shimmer effect */}
                <div className="absolute inset-0 -z-10 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent animate-shimmer" />
                </div>

                <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${feature.iconBg} flex items-center justify-center text-white text-2xl mb-6 shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                  {feature.icon}
                </div>
                <h3 className="text-xl font-bold text-white mb-3">{feature.title}</h3>
                <p className="text-zinc-400 leading-relaxed">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── How It Works ──────────────────────────────────── */}
      <section id="how-it-works" className="px-6 py-32 relative bg-zinc-950/50">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-20">
            <span className="text-purple-400 text-sm font-semibold uppercase tracking-widest mb-3 block">
              How It Works
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white">
              Three Simple Steps
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
            {/* Connecting line */}
            <div className="hidden md:block absolute top-12 left-[16.67%] right-[16.67%] h-[2px] bg-gradient-to-r from-indigo-500/30 via-purple-500/30 to-pink-500/30" />

            {[
              {
                step: "01",
                title: "Submit Your Link",
                desc: "Paste your short-form video URL from any supported platform.",
                color: "from-indigo-500 to-indigo-600",
                glow: "shadow-indigo-500/25",
              },
              {
                step: "02",
                title: "We Review & Accept",
                desc: "Our team reviews your clip for quality and approves it within 24 hours.",
                color: "from-purple-500 to-purple-600",
                glow: "shadow-purple-500/25",
              },
              {
                step: "03",
                title: "Watch It Grow",
                desc: "Track real-time views and daily growth across all your accepted clips.",
                color: "from-pink-500 to-pink-600",
                glow: "shadow-pink-500/25",
              },
            ].map((item) => (
              <div key={item.step} className="text-center relative">
                <div className={`w-24 h-24 rounded-3xl bg-gradient-to-br ${item.color} flex items-center justify-center text-white text-2xl font-extrabold mx-auto mb-6 shadow-xl ${item.glow} hover:scale-110 transition-transform duration-300`}>
                  {item.step}
                </div>
                <h3 className="text-lg font-bold text-white mb-2">{item.title}</h3>
                <p className="text-zinc-500 text-sm leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Stats Section ─────────────────────────────────── */}
      <section id="stats" className="px-6 py-32 relative">
        <div className="absolute inset-0 -z-10 overflow-hidden pointer-events-none">
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[400px] bg-indigo-600/5 rounded-full blur-[150px]" />
        </div>

        <div className="max-w-5xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {[
              { value: "10K+", label: "Clips Tracked", color: "text-indigo-400" },
              { value: "2M+", label: "Total Views", color: "text-purple-400" },
              { value: "500+", label: "Active Clippers", color: "text-cyan-400" },
              { value: "99.9%", label: "Uptime", color: "text-emerald-400" },
            ].map((stat) => (
              <div key={stat.label} className="text-center group">
                <p className={`text-4xl sm:text-5xl font-extrabold ${stat.color} mb-2 group-hover:scale-110 transition-transform duration-300`}>
                  {stat.value}
                </p>
                <p className="text-zinc-500 text-sm font-medium">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ─── Final CTA ─────────────────────────────────────── */}
      <section className="px-6 py-32">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white mb-6">
            Ready to Start{" "}
            <span className="bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
              Earning
            </span>
            ?
          </h2>
          <p className="text-zinc-400 text-lg mb-10 max-w-lg mx-auto">
            Join hundreds of creators who are already tracking and monetizing their short-form content.
          </p>
          <Link
            href="/login"
            className="inline-flex items-center gap-3 px-10 py-4 rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 text-white font-bold text-base transition-all duration-200 shadow-2xl shadow-indigo-600/30 active:scale-[0.97] animate-pulse-glow"
          >
            Get Started — It&apos;s Free
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
            </svg>
          </Link>
        </div>
      </section>

      {/* ─── Footer ────────────────────────────────────────── */}
      <footer className="border-t border-zinc-800/40 px-6 py-8">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-md bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold text-[10px]">
              C
            </div>
            <span className="text-sm text-zinc-600">
              © 2026 Clipper. All rights reserved.
            </span>
          </div>
          <div className="flex items-center gap-6 text-sm text-zinc-600">
            <a href="#" className="hover:text-zinc-400 transition-colors">Privacy</a>
            <a href="#" className="hover:text-zinc-400 transition-colors">Terms</a>
            <a href="#" className="hover:text-zinc-400 transition-colors">Contact</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
