import { useSearchParams, Link } from 'react-router-dom';

export default function RulesPage() {
  const [searchParams] = useSearchParams();
  const isViolation = searchParams.get('violation') === 'true';
  const reason = searchParams.get('reason');

  const rules = [
    {
      id: 'rule-1',
      num: '01',
      title: 'Zero Tolerance for Hate Speech & Bigotry',
      icon: '🛡️',
      color: 'from-rose-500/10 to-red-500/10 border-rose-500/30 text-rose-600 dark:text-rose-400',
      description:
        'Any attack, slur, or derogatory language targeting an individual or group based on race, ethnicity, nationality, religion, disability, gender identity, or sexual orientation is strictly forbidden.',
      penalty: 'Immediate content deletion and 25-point deduction.',
    },
    {
      id: 'rule-2',
      num: '02',
      title: 'No Targeted Harassment & Malicious Insults',
      icon: '🚫',
      color: 'from-amber-500/10 to-orange-500/10 border-amber-500/30 text-amber-600 dark:text-amber-400',
      description:
        'VibeWall is a supportive venting space, not a weapon. Malicious insults, name-calling, cyberbullying, public shaming, or defamation targeting specific peers, faculty, or staff are strictly prohibited.',
      penalty: 'Content blocked and -25 points from reputation.',
    },
    {
      id: 'rule-3',
      num: '03',
      title: 'Zero Threats of Violence or Self-Harm Encouragement',
      icon: '🛑',
      color: 'from-red-500/10 to-rose-600/10 border-red-600/30 text-red-600 dark:text-red-400',
      description:
        'Threats of physical harm, encouraging suicide or self-harm, and glorifying violence are immediately blocked. If you or someone you know is in distress, please use our 24/7 Crisis Support button.',
      penalty: 'Permanent ban and immediate administrative intervention.',
    },
    {
      id: 'rule-4',
      num: '04',
      title: 'Strictly No Doxxing or Private Information Leaks',
      icon: '🔒',
      color: 'from-blue-500/10 to-cyan-500/10 border-blue-500/30 text-blue-600 dark:text-blue-400',
      description:
        'Do not share personal telephone numbers, student roll numbers, home addresses, private social media handles, or non-consensual photos of others.',
      penalty: 'Immediate removal and automated account suspension.',
    },
    {
      id: 'rule-5',
      num: '05',
      title: 'Reputation Point System & Negative Point Bans',
      icon: '⚖️',
      color: 'from-violet-500/10 to-fuchsia-500/10 border-violet-500/30 text-violet-600 dark:text-violet-400',
      description:
        'Every account begins with 100 points. Upvoted, constructive posts earn +5 points. Every rule violation automatically deducts 25 points. If your points drop below zero (<0), you are banned from the entire website. Only an Admin can review appeals and unban accounts from the Admin Dashboard.',
      penalty: 'System-wide ban enforced across confessions, comments, polls, and Q&A.',
    },
  ];

  const examples = [
    {
      bad: '"My roommate is a worthless idiot who deserves to fail all their classes."',
      whyBad: 'Direct personal insult and malicious targeting.',
      good: '"Living with my roommate is causing me immense stress. Our lifestyles clash and it is taking a toll on my mental health."',
      whyGood: 'Focuses on personal feelings and situation without attacking the person.',
    },
    {
      bad: '"I hate our professor and I hope something terrible happens to them."',
      whyBad: 'Hostile wishing of harm.',
      good: '"The workload in my class feels overwhelming and unfair. I feel so burnt out trying to keep up."',
      whyGood: 'Honest, vulnerable expression of academic burnout and exhaustion.',
    },
    {
      bad: '"Don\'t talk to @student_name, they are a fake snake."',
      whyBad: 'Doxxing and targeted smear campaign.',
      good: '"I learned the hard way that not everyone you trust is a true friend. Heartbroken, but learning to set boundaries."',
      whyGood: 'Expresses heartbreak, grief, and reflection anonymously and safely.',
    },
  ];

  return (
    <div className="min-h-screen text-vw-text transition-colors duration-200 pb-16">
      {/* ─── Hero Header ─── */}
      <section className="relative overflow-hidden border-b border-vw-border/80 bg-vw-surface/50 py-12 backdrop-blur-sm sm:py-16">
        <div className="relative mx-auto max-w-4xl px-4 text-center animate-spring-in">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-violet-500/25 bg-violet-500/10 px-3.5 py-1 text-xs font-bold text-violet-600 dark:text-violet-300 mb-4">
            <span>📜</span>
            <span>Community Guidelines &amp; Safety Policy</span>
          </span>
          <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
            VibeWall Community Rules
          </h1>
          <p className="mt-3 text-sm text-vw-textMuted max-w-2xl mx-auto leading-relaxed">
            VibeWall is a safe, empathetic sanctuary for raw student thoughts, emotional venting, and genuine vulnerability. To protect everyone, every post is checked by real-time AI moderation with zero tolerance for hate or abuse.
          </p>
        </div>
      </section>

      {/* ─── Main Content Container ─── */}
      <div className="mx-auto max-w-4xl px-4 py-8 sm:py-12">
        {/* Dynamic Violation Warning Banner */}
        {isViolation && (
          <div className="mb-10 rounded-3xl border-2 border-rose-500/60 bg-rose-500/10 p-6 shadow-xl shadow-rose-500/10 animate-spring-in">
            <div className="flex items-start gap-4">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-rose-500/20 text-2xl text-rose-600 dark:text-rose-300">
                🚨
              </span>
              <div className="space-y-2">
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="font-display text-base font-bold text-rose-700 dark:text-rose-300">
                    Submission Blocked: Content Safety Violation
                  </h2>
                  <span className="rounded-full bg-rose-500/20 px-2.5 py-0.5 text-[11px] font-extrabold text-rose-700 dark:text-rose-300">
                    -25 Reputation Points Deducted
                  </span>
                </div>
                <p className="text-xs text-rose-800 dark:text-rose-200/90 leading-relaxed font-medium">
                  {reason || 'Your post was rejected by AI moderation because it contained malicious insults, harassment, hate speech, or prohibited attacks.'}
                </p>
                <div className="rounded-2xl bg-vw-surface/80 p-3 border border-rose-500/20 text-[11px] text-vw-textMuted">
                  💡 <span className="font-semibold text-vw-text">What to do next:</span> Use <span className="font-bold text-violet-600 dark:text-violet-400">&ldquo;✨ AI Polish&rdquo;</span> in the composer to transform angry or harsh drafts into healthy, respectful sentences before posting.
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ─── Rules Cards Grid ─── */}
        <div className="space-y-4 mb-14">
          <h2 className="font-display text-lg font-bold text-vw-text flex items-center gap-2 mb-2">
            <span>🛡️</span>
            <span>The 5 Core Safety Rules</span>
          </h2>

          <div className="grid gap-4">
            {rules.map((r, idx) => (
              <div
                key={r.id}
                className="vw-card-interactive p-5 sm:p-6 stagger-enter"
                style={{ '--stagger-delay': `${idx * 65}ms` } as React.CSSProperties}
              >
                <div className="flex items-start gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-vw-muted text-xl">
                    {r.icon}
                  </div>
                  <div className="flex-1 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-display text-sm font-bold text-vw-text">{r.title}</h3>
                      <span className="text-[10px] font-extrabold text-vw-textMuted font-mono">
                        RULE {r.num}
                      </span>
                    </div>
                    <p className="text-xs text-vw-textMuted leading-relaxed">
                      {r.description}
                    </p>
                    <div className="pt-1 flex items-center gap-1.5 text-[11px] font-semibold text-rose-600 dark:text-rose-400">
                      <span>⚡ Consequence:</span>
                      <span>{r.penalty}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ─── Examples: How to Vent Safely ─── */}
        <div className="mb-14 space-y-4">
          <div>
            <h2 className="font-display text-lg font-bold text-vw-text flex items-center gap-2">
              <span>✨</span>
              <span>How to Express Feelings Safely</span>
            </h2>
            <p className="text-xs text-vw-textMuted mt-0.5">
              Venting is healthy and encouraged! Express your feelings without attacking other people.
            </p>
          </div>

          <div className="space-y-3.5">
            {examples.map((ex, idx) => (
              <div
                key={idx}
                className="vw-card-clean overflow-hidden"
              >
                <div className="grid sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-vw-border">
                  <div className="p-4 sm:p-5 bg-rose-500/[0.04] space-y-2">
                    <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-rose-600 dark:text-rose-400 uppercase tracking-wider">
                      ✕ Rule-Violating (Blocked)
                    </span>
                    <p className="text-xs text-rose-900 dark:text-rose-200 italic font-mono bg-vw-surface/80 p-3 rounded-xl border border-rose-500/20">
                      {ex.bad}
                    </p>
                    <p className="text-[11px] text-rose-700/80 dark:text-rose-400/80">
                      {ex.whyBad}
                    </p>
                  </div>

                  <div className="p-4 sm:p-5 bg-emerald-500/[0.04] space-y-2">
                    <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">
                      ✓ Safe &amp; Vulnerable (Allowed)
                    </span>
                    <p className="text-xs text-emerald-900 dark:text-emerald-200 italic font-mono bg-vw-surface/80 p-3 rounded-xl border border-emerald-500/20">
                      {ex.good}
                    </p>
                    <p className="text-[11px] text-emerald-700/80 dark:text-emerald-400/80">
                      {ex.whyGood}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ─── Footer Action Bar ─── */}
        <div className="vw-card-clean p-7 text-center space-y-3">
          <h3 className="font-display text-base font-bold text-vw-text">Ready to share safely?</h3>
          <p className="text-xs text-vw-textMuted max-w-md mx-auto">
            Your identity remains 100% anonymous, encrypted, and protected by our 12-hour disappearing policy.
          </p>
          <div className="pt-2 flex items-center justify-center gap-3 flex-wrap">
            <Link to="/" className="vw-btn-primary rounded-full px-6 py-2.5 text-xs">
              ← Back to Confessions Feed
            </Link>
            <Link to="/profile" className="vw-btn-secondary rounded-full px-5 py-2.5 text-xs">
              View My Reputation Score
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
