import { Link } from 'react-router-dom';
import ConfessionCard from '../components/ConfessionCard';
import PollCard from '../components/PollCard';
import FadeIn from '../components/FadeIn';
import type { ConfessionResponse, PollResponse } from '../types';

interface Props {
  confessions: ConfessionResponse[];
  polls?: PollResponse[];
}

export default function LandingPage({ confessions, polls }: Props) {
  const previewConfessions = confessions.slice(0, 3);

  return (
    <div className="relative text-vw-text overflow-hidden">
      {/* ── 1. Hero Section ── */}
      <section className="relative pt-14 pb-20 sm:pt-24 sm:pb-28 lg:pt-28 lg:pb-32">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="mx-auto max-w-4xl text-center">
            <FadeIn delay={0}>
              <div className="inline-flex items-center gap-2 rounded-full border border-violet-500/25 bg-violet-500/10 px-4 py-1.5 text-xs font-bold tracking-wide text-violet-600 dark:text-violet-300 mb-8 shadow-xs">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                </span>
                <span>AI-Protected Anonymous Sanctuary · 12h Auto-Purge</span>
              </div>
            </FadeIn>

            <FadeIn delay={100}>
              <h1 className="font-display text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-vw-text leading-[1.08]">
                Speak your mind.{' '}
                <span className="block sm:inline bg-gradient-to-r from-indigo-600 via-violet-600 to-pink-500 bg-clip-text text-transparent bg-[length:200%_auto] animate-gradient-x">
                  Keep your peace.
                </span>
              </h1>
            </FadeIn>

            <FadeIn delay={200}>
              <p className="mx-auto mt-6 max-w-2xl text-base sm:text-lg text-vw-textMuted leading-relaxed">
                VibeWall is a modern sanctuary to vent anonymously, vote in live polls, and ask
                unfiltered Q&amp;A. Real-time AI shields against toxicity, and everything vanishes
                automatically after 12 hours.
              </p>
            </FadeIn>

            <FadeIn delay={300}>
              <div className="mt-9 flex flex-col sm:flex-row items-center justify-center gap-3.5">
                <Link
                  to="/register"
                  className="vw-btn-primary w-full sm:w-auto px-8 py-3.5 text-sm sm:text-base rounded-full"
                >
                  <span>Start Anonymously</span>
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                  </svg>
                </Link>
                <Link
                  to="/login"
                  className="vw-btn-secondary w-full sm:w-auto px-8 py-3.5 text-sm sm:text-base rounded-full"
                >
                  Sign In to Wall
                </Link>
              </div>
            </FadeIn>

            {/* Trust Micro-pills */}
            <FadeIn delay={400}>
              <div className="mt-10 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-medium text-vw-textMuted">
                <span className="flex items-center gap-1.5">
                  <span className="text-emerald-500">✓</span> AES-256 Encrypted
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="text-violet-500">✓</span> Zero Personal Tracking
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="text-fuchsia-500">✓</span> Free AI Polish &amp; Vibe Check
                </span>
              </div>
            </FadeIn>
          </div>

          {/* Floating Hero Glass Showcase Cards */}
          <FadeIn delay={450}>
            <div className="mt-14 grid grid-cols-1 md:grid-cols-3 gap-4 max-w-5xl mx-auto">
              <div className="vw-card-clean p-5 animate-float">
                <div className="flex items-center justify-between mb-3">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-violet-500/10 px-2.5 py-0.5 text-[10px] font-bold text-violet-600 dark:text-violet-400">
                    🎭 Masked Identity
                  </span>
                  <span className="text-[10px] font-mono text-vw-textMuted">11h 42m left</span>
                </div>
                <p className="text-xs sm:text-sm text-vw-text leading-relaxed font-medium">
                  &ldquo;Finally passed my hardest exam after failing twice. Don&apos;t give up on yourself.&rdquo;
                </p>
                <div className="mt-3 flex gap-1.5 text-[11px]">
                  <span className="rounded-full bg-vw-muted px-2.5 py-0.5 font-medium">🫂 42</span>
                  <span className="rounded-full bg-vw-muted px-2.5 py-0.5 font-medium">💜 28</span>
                </div>
              </div>

              <div className="vw-card-clean p-5 animate-float-delayed border-violet-400/40 dark:border-violet-500/30">
                <div className="flex items-center justify-between mb-3">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-2.5 py-0.5 text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                    🛡️ AI Safeguard Active
                  </span>
                  <span className="text-[10px] font-semibold text-emerald-500">99.9% Clean</span>
                </div>
                <p className="text-xs sm:text-sm text-vw-text leading-relaxed font-medium">
                  &ldquo;AI Polish gently transforms harsh drafts into respectful expression — protecting everyone.&rdquo;
                </p>
                <div className="mt-3 h-1.5 w-full rounded-full bg-vw-muted overflow-hidden">
                  <div className="h-full w-4/5 rounded-full bg-gradient-to-r from-emerald-500 to-teal-400" />
                </div>
              </div>

              <div className="vw-card-clean p-5 animate-float">
                <div className="flex items-center justify-between mb-3">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-fuchsia-500/10 px-2.5 py-0.5 text-[10px] font-bold text-fuchsia-600 dark:text-fuchsia-400">
                    🗳️ Live Poll
                  </span>
                  <span className="text-[10px] text-vw-textMuted">184 votes</span>
                </div>
                <p className="text-xs font-bold text-vw-text mb-2.5">
                  Midnight walks or quiet coffee mornings?
                </p>
                <div className="space-y-1.5">
                  <div className="relative overflow-hidden rounded-lg bg-vw-muted px-2.5 py-1 text-[11px] font-semibold">
                    <div className="absolute inset-y-0 left-0 w-[64%] bg-violet-500/20" />
                    <span className="relative flex justify-between">
                      <span>🌙 Midnight walks</span><span>64%</span>
                    </span>
                  </div>
                  <div className="relative overflow-hidden rounded-lg bg-vw-muted px-2.5 py-1 text-[11px] font-medium">
                    <div className="absolute inset-y-0 left-0 w-[36%] bg-fuchsia-500/15" />
                    <span className="relative flex justify-between">
                      <span>☕ Quiet mornings</span><span>36%</span>
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </FadeIn>
        </div>
      </section>

      {/* ── 2. Bento Feature Architecture ── */}
      <section className="border-y border-vw-border/80 bg-vw-surface/50 py-20 sm:py-24 backdrop-blur-sm">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <FadeIn>
            <div className="mx-auto max-w-2xl text-center mb-14">
              <span className="text-xs font-bold uppercase tracking-widest text-violet-600 dark:text-violet-400">
                Built Differently
              </span>
              <h2 className="mt-2 font-display text-3xl sm:text-4xl font-extrabold text-vw-text tracking-tight">
                Everything you need to feel heard
              </h2>
              <p className="mt-3 text-sm sm:text-base text-vw-textMuted">
                Zero followers, zero curated pressure, and layered cryptographic + AI protection.
              </p>
            </div>
          </FadeIn>

          <div className="grid grid-cols-1 md:grid-cols-6 gap-5">
            <FadeIn delay={0} className="md:col-span-3">
              <div className="vw-card-interactive h-full p-7">
                <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-500/15 to-violet-500/15 text-2xl border border-violet-500/20">
                  🕵️
                </div>
                <h3 className="font-display text-xl font-bold text-vw-text mb-2">
                  True Anonymity by Design
                </h3>
                <p className="text-sm text-vw-textMuted leading-relaxed">
                  Your real username and credentials are strictly decoupled from public walls. A
                  deterministic alias shields your identity everywhere on confessions, polls, and Q&amp;A.
                </p>
              </div>
            </FadeIn>

            <FadeIn delay={100} className="md:col-span-3">
              <div className="vw-card-interactive h-full p-7">
                <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500/15 to-teal-500/15 text-2xl border border-emerald-500/20">
                  🛡️
                </div>
                <h3 className="font-display text-xl font-bold text-vw-text mb-2">
                  Empathetic AI Shield &amp; Polish
                </h3>
                <p className="text-sm text-vw-textMuted leading-relaxed">
                  Real-time AI analyzes emotional intent—welcoming honest vulnerability while
                  blocking targeted abuse. AI Polish can even help rephrase heated drafts into safe words.
                </p>
              </div>
            </FadeIn>

            <FadeIn delay={150} className="md:col-span-2">
              <div className="vw-card-interactive h-full p-6">
                <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-fuchsia-500/10 text-xl border border-fuchsia-500/20">
                  ⏳
                </div>
                <h3 className="font-display text-lg font-bold text-vw-text mb-1.5">
                  12-Hour TTL Purge
                </h3>
                <p className="text-xs sm:text-sm text-vw-textMuted leading-relaxed">
                  Nothing lingers forever. Confessions vanish automatically after 12 hours with zero archives.
                </p>
              </div>
            </FadeIn>

            <FadeIn delay={200} className="md:col-span-2">
              <div className="vw-card-interactive h-full p-6">
                <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-500/10 text-xl border border-blue-500/20">
                  🗳️
                </div>
                <h3 className="font-display text-lg font-bold text-vw-text mb-1.5">
                  Instant Live Polls
                </h3>
                <p className="text-xs sm:text-sm text-vw-textMuted leading-relaxed">
                  Launch community debates or personal dilemmas and watch real-time percentages shift.
                </p>
              </div>
            </FadeIn>

            <FadeIn delay={250} className="md:col-span-2">
              <div className="vw-card-interactive h-full p-6">
                <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-500/10 text-xl border border-amber-500/20">
                  🤖
                </div>
                <h3 className="font-display text-lg font-bold text-vw-text mb-1.5">
                  24/7 VibeBot Companion
                </h3>
                <p className="text-xs sm:text-sm text-vw-textMuted leading-relaxed">
                  Need someone to talk to at 3 AM? VibeBot listens empathetically anytime in private.
                </p>
              </div>
            </FadeIn>
          </div>
        </div>
      </section>

      {/* ── 3. Live Feed Preview ── */}
      <section className="py-20 sm:py-24">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <FadeIn>
            <div className="text-center mb-12">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-vw-muted px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-vw-textMuted mb-3">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                Live Feed Snapshot
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-vw-text">
                Happening right now
              </h2>
              <p className="mt-2 text-sm sm:text-base text-vw-textMuted">
                Real thoughts shared safely in the last 12 hours.
              </p>
            </div>
          </FadeIn>

          <div className="space-y-6">
            {previewConfessions.length > 0 ? (
              previewConfessions.map((c, i) => (
                <FadeIn key={c.id} delay={i * 100}>
                  <ConfessionCard confession={c} onUpdate={() => {}} onDelete={() => {}} />
                </FadeIn>
              ))
            ) : (
              <FadeIn>
                <div className="vw-card-clean p-12 text-center">
                  <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-vw-muted text-2xl animate-float">
                    🤫
                  </div>
                  <p className="font-display text-base font-bold text-vw-text">
                    The wall is calm right now.
                  </p>
                  <p className="mt-1 text-xs text-vw-textMuted">
                    Be the first to break the silence anonymously.
                  </p>
                </div>
              </FadeIn>
            )}

            {polls && polls.length > 0 && (
              <FadeIn delay={200}>
                <div className="pt-4 space-y-2.5">
                  <div className="flex items-center gap-2 px-1 text-xs font-bold uppercase tracking-wider text-violet-600 dark:text-violet-400">
                    <span>🗳️</span>
                    <span>Featured Live Poll</span>
                  </div>
                  <PollCard poll={polls[0]} />
                </div>
              </FadeIn>
            )}

            <FadeIn delay={300}>
              <div className="pt-8 text-center">
                <Link
                  to="/register"
                  className="vw-btn-secondary px-7 py-3 text-sm rounded-full group"
                >
                  <span>Join to Unlock Full Feed &amp; Reply</span>
                  <svg className="h-4 w-4 transition-transform group-hover:translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                  </svg>
                </Link>
              </div>
            </FadeIn>
          </div>
        </div>
      </section>

      {/* ── 4. Clean Bottom CTA Banner ── */}
      <section className="mx-auto max-w-5xl px-4 pb-20 sm:px-6">
        <FadeIn>
          <div className="relative overflow-hidden rounded-[2rem] border border-violet-500/20 bg-gradient-to-br from-indigo-600 via-violet-600 to-fuchsia-600 px-6 py-14 sm:px-12 sm:py-16 text-center text-white shadow-2xl shadow-violet-500/20">
            <div className="pointer-events-none absolute -top-24 -left-24 h-64 w-64 rounded-full bg-white/10 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-24 -right-24 h-64 w-64 rounded-full bg-pink-400/20 blur-3xl" />

            <div className="relative z-10 mx-auto max-w-2xl">
              <h2 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight">
                Ready to clear your mind?
              </h2>
              <p className="mt-4 text-sm sm:text-base text-violet-100 leading-relaxed">
                Generate your encrypted anonymous identity in seconds. No personal profiles, just real support.
              </p>
              <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
                <Link
                  to="/register"
                  className="w-full sm:w-auto rounded-full bg-white px-8 py-3.5 text-sm font-bold text-violet-700 shadow-lg transition hover:scale-[1.03] active:scale-[0.98]"
                >
                  Create Anonymous Alias
                </Link>
                <Link
                  to="/privacy"
                  className="w-full sm:w-auto rounded-full border border-white/30 bg-white/10 px-7 py-3.5 text-sm font-semibold text-white backdrop-blur-md transition hover:bg-white/20"
                >
                  How Privacy Works
                </Link>
              </div>

              <div className="mt-8 flex flex-wrap items-center justify-center gap-5 text-xs text-violet-200/90">
                <Link to="/rules" className="hover:text-white underline underline-offset-4">
                  Community Rules
                </Link>
                <span>·</span>
                <Link to="/privacy" className="hover:text-white underline underline-offset-4">
                  Security Architecture
                </Link>
                <span>·</span>
                <Link to="/login" className="hover:text-white underline underline-offset-4">
                  Sign In
                </Link>
              </div>
            </div>
          </div>
        </FadeIn>
      </section>
    </div>
  );
}
