import { useState } from 'react';
import { Link } from 'react-router-dom';
import ConfessionCard from '../components/ConfessionCard';
import PollCard from '../components/PollCard';
import FadeIn from '../components/FadeIn';
import type { ConfessionResponse, PollResponse } from '../types';

interface Props {
  confessions: ConfessionResponse[];
  polls?: PollResponse[];
}

const LANDING_FAQS = [
  {
    q: 'Can anyone trace my confessions or questions back to me?',
    a: 'No. Your account credentials are decoupled from public posts. Confessions and feedback are stored with AES-256-GCM encryption, and Q&A questions use masked anonymous identities with zero public profile links.',
  },
  {
    q: 'What actually happens after 12 hours?',
    a: 'MongoDB Atlas native Time-To-Live (TTL) indexes automatically purge expired confession documents 12 hours after creation, while Redis feed caches invalidate simultaneously.',
  },
  {
    q: 'Will AI block me if I am venting about sadness, burnout, or stress?',
    a: 'Never. VibeWall’s intent-aware AI moderation welcomes emotional vulnerability, heartbreak, stress, and honest venting. It only blocks targeted hate speech, harassment, slurs, doxxing, and violent threats.',
  },
  {
    q: 'How do AI Polish and Vibe Check help before posting?',
    a: 'Vibe Check reads the emotional tone of your draft and spots potential rule triggers early. AI Polish fixes grammar and flow—or gently transforms heated drafts into safe, non-insulting sentences.',
  },
];

export default function LandingPage({ confessions, polls }: Props) {
  const previewConfessions = confessions.slice(0, 3);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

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
                  <span className="text-[10px] font-semibold text-emerald-500">100% Safe</span>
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

      {/* ── 2. Trust & Performance Highlights Strip ── */}
      <section className="mx-auto max-w-6xl px-4 pb-20 sm:px-6">
        <FadeIn>
          <div className="vw-card-clean grid grid-cols-2 md:grid-cols-4 divide-y md:divide-y-0 md:divide-x divide-vw-border/80 overflow-hidden">
            {[
              { value: '12 Hours', label: 'Automatic MongoDB TTL Wipe', accent: 'text-violet-600 dark:text-violet-400' },
              { value: 'AES-256', label: 'Authenticated GCM Encryption', accent: 'text-indigo-600 dark:text-indigo-400' },
              { value: '100% Pass', label: '4,647 Load Requests · 0 Errors', accent: 'text-emerald-600 dark:text-emerald-400' },
              { value: '24/7 AI', label: 'Groq Safety Shield & Companion', accent: 'text-fuchsia-600 dark:text-fuchsia-400' },
            ].map((stat) => (
              <div key={stat.label} className="p-6 text-center transition-colors hover:bg-vw-muted/30">
                <p className={`font-display text-2xl sm:text-3xl font-extrabold tracking-tight ${stat.accent}`}>
                  {stat.value}
                </p>
                <p className="mt-1 text-xs font-medium text-vw-textMuted">{stat.label}</p>
              </div>
            ))}
          </div>
        </FadeIn>
      </section>

      {/* ── 3. Why VibeWall ("The Anti-Social Media") ── */}
      <section className="border-t border-vw-border/80 bg-vw-surface/40 py-20 sm:py-24 backdrop-blur-sm">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6 space-y-5">
              <FadeIn direction="right">
                <span className="text-xs font-bold uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
                  Why VibeWall Exists
                </span>
                <h2 className="mt-2 font-display text-3xl sm:text-4xl font-extrabold text-vw-text leading-tight">
                  Traditional social media is{' '}
                  <span className="bg-gradient-to-r from-slate-500 to-slate-400 bg-clip-text text-transparent">
                    exhausting.
                  </span>
                </h2>
                <div className="mt-5 space-y-4 text-sm sm:text-base text-vw-textMuted leading-relaxed">
                  <p>
                    Curated highlight reels, follower counts, and permanent searchable histories
                    make it almost impossible to talk honestly when you are stressed, heartbroken,
                    or uncertain.
                  </p>
                  <p>
                    <strong className="text-vw-text font-semibold">VibeWall is built in reverse:</strong>{' '}
                    no public followers, no permanent digital footprints, and no pressure to perform.
                    Just empathetic peers listening without knowing your real name.
                  </p>
                </div>
              </FadeIn>
            </div>

            <div className="lg:col-span-6">
              <FadeIn direction="left" delay={150}>
                <div className="vw-card-clean relative overflow-hidden p-6 sm:p-8 space-y-5">
                  <div className="pointer-events-none absolute -top-16 -right-16 h-44 w-44 rounded-full bg-violet-500/10 blur-3xl" />
                  <h3 className="font-display text-lg font-bold text-vw-text">
                    A safe outlet for every emotion
                  </h3>

                  <div className="space-y-4">
                    {[
                      {
                        num: '01',
                        title: 'Vent without judgment',
                        desc: 'Let go of academic burnout, midnight overthinking, or unspoken weight safely.',
                        tint: 'bg-violet-500/15 text-violet-600 dark:text-violet-300',
                      },
                      {
                        num: '02',
                        title: 'Get unbiased peer perspective',
                        desc: 'Launch live polls or ask anonymous Q&A to receive honest advice from strangers.',
                        tint: 'bg-fuchsia-500/15 text-fuchsia-600 dark:text-fuchsia-300',
                      },
                      {
                        num: '03',
                        title: 'Zero leftover trace',
                        desc: 'Everything on the Confession Wall is wiped automatically after 12 hours.',
                        tint: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-300',
                      },
                    ].map((item) => (
                      <div key={item.num} className="flex items-start gap-4">
                        <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-xs font-extrabold font-mono ${item.tint}`}>
                          {item.num}
                        </span>
                        <div>
                          <h4 className="text-sm font-bold text-vw-text">{item.title}</h4>
                          <p className="mt-0.5 text-xs text-vw-textMuted leading-relaxed">{item.desc}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </FadeIn>
            </div>
          </div>
        </div>
      </section>

      {/* ── 4. Bento Feature Architecture ── */}
      <section className="border-y border-vw-border/80 bg-vw-surface/60 py-20 sm:py-24 backdrop-blur-sm">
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

      {/* ── 5. How It Works & Kindness Reputation ── */}
      <section className="py-20 sm:py-24">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 space-y-16">
          <FadeIn>
            <div className="mx-auto max-w-2xl text-center">
              <span className="text-xs font-bold uppercase tracking-widest text-fuchsia-600 dark:text-fuchsia-400">
                How VibeWall Works
              </span>
              <h2 className="mt-2 font-display text-3xl sm:text-4xl font-extrabold text-vw-text tracking-tight">
                From raw draft to safe connection in seconds
              </h2>
              <p className="mt-3 text-sm sm:text-base text-vw-textMuted">
                Every interaction is designed to keep you anonymous while keeping the community kind.
              </p>
            </div>
          </FadeIn>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                step: 'STEP 01',
                icon: '🎭',
                title: 'Get a Masked Alias',
                desc: 'Sign up in 10 seconds or use Google Sign-In. VibeWall automatically generates an anonymous persona and encrypted token without exposing your handle.',
              },
              {
                step: 'STEP 02',
                icon: '✨',
                title: 'Draft with AI Polish & Vibe Check',
                desc: 'Write your confession, poll, or Q&A. Check its emotional vibe or let AI Polish clarify your message and transform angry wording into safe expression.',
              },
              {
                step: 'STEP 03',
                icon: '💜',
                title: 'Receive Real Support & Points',
                desc: 'Peers send Virtual Hugs, Not Alone reactions, and threaded replies. Kind posts earn +5 Vibe Points; abusive posts are blocked and redirected to Rules.',
              },
            ].map((item, idx) => (
              <FadeIn key={item.step} delay={idx * 100}>
                <div className="vw-card-clean h-full p-6 sm:p-7 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-5">
                      <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-vw-muted text-2xl">
                        {item.icon}
                      </span>
                      <span className="text-[11px] font-mono font-bold text-violet-600 dark:text-violet-400">
                        {item.step}
                      </span>
                    </div>
                    <h3 className="font-display text-lg font-bold text-vw-text mb-2">{item.title}</h3>
                    <p className="text-xs sm:text-sm text-vw-textMuted leading-relaxed">{item.desc}</p>
                  </div>
                </div>
              </FadeIn>
            ))}
          </div>

          {/* Kindness & Safety Guardrail Showcase */}
          <FadeIn delay={150}>
            <div className="vw-card-clean p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
              <div className="space-y-3">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 px-3 py-1 text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                  ⚖️ Reputation &amp; Community Rules
                </span>
                <h3 className="font-display text-2xl font-extrabold text-vw-text">
                  Vulnerability is welcome. Hate is blocked at the gate.
                </h3>
                <p className="text-xs sm:text-sm text-vw-textMuted leading-relaxed">
                  Every member starts with <strong>100 Vibe Points</strong>. Supportive posts and replies earn{' '}
                  <strong className="text-emerald-600 dark:text-emerald-400">+5 points</strong> per like or reaction.
                  Attempts to bully or harass are stopped before saving, deduct{' '}
                  <strong className="text-rose-600 dark:text-rose-400">-25 points</strong>, and redirect to{' '}
                  <Link to="/rules" className="text-violet-600 dark:text-violet-400 font-semibold underline underline-offset-2">
                    Community Rules
                  </Link>.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div className="rounded-2xl border border-rose-500/25 bg-rose-500/[0.05] p-4 space-y-2">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-rose-600 dark:text-rose-400">
                    ✕ Blocked by AI Shield
                  </span>
                  <p className="text-xs italic text-vw-textMuted">
                    &ldquo;My classmate is such an idiot and deserves to fail.&rdquo;
                  </p>
                  <p className="text-[11px] font-semibold text-rose-500">Rejected · -25 pts</p>
                </div>

                <div className="rounded-2xl border border-emerald-500/25 bg-emerald-500/[0.05] p-4 space-y-2">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                    ✓ Reframed via AI Polish
                  </span>
                  <p className="text-xs italic text-vw-text">
                    &ldquo;Group projects are really stressing me out lately when effort feels uneven.&rdquo;
                  </p>
                  <p className="text-[11px] font-semibold text-emerald-500">Allowed · Safe Vent</p>
                </div>
              </div>
            </div>
          </FadeIn>
        </div>
      </section>

      {/* ── 6. Live Feed Preview ── */}
      <section className="border-t border-vw-border/80 bg-vw-surface/40 py-20 sm:py-24 backdrop-blur-sm">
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

      {/* ── 7. Quick FAQ Accordion ── */}
      <section className="py-20 sm:py-24">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <FadeIn>
            <div className="text-center mb-10">
              <span className="text-xs font-bold uppercase tracking-widest text-violet-600 dark:text-violet-400">
                Got Questions?
              </span>
              <h2 className="mt-2 font-display text-3xl sm:text-4xl font-extrabold text-vw-text">
                Frequently Asked Questions
              </h2>
            </div>
          </FadeIn>

          <div className="space-y-3">
            {LANDING_FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <FadeIn key={item.q} delay={idx * 60}>
                  <div className="vw-card-clean overflow-hidden">
                    <button
                      type="button"
                      onClick={() => setOpenFaq(isOpen ? null : idx)}
                      className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left transition-colors hover:bg-vw-muted/40"
                    >
                      <span className="font-display text-sm font-bold text-vw-text">{item.q}</span>
                      <svg
                        className={`h-4 w-4 shrink-0 text-vw-textMuted transition-transform duration-200 ${
                          isOpen ? 'rotate-180 text-violet-600 dark:text-violet-400' : ''
                        }`}
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
                      </svg>
                    </button>
                    {isOpen && (
                      <div className="border-t border-vw-border/60 px-5 py-4 text-xs sm:text-sm text-vw-textMuted leading-relaxed animate-fade-in">
                        {item.a}
                      </div>
                    )}
                  </div>
                </FadeIn>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── 8. Clean Bottom CTA Banner ── */}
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
