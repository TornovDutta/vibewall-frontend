import { useEffect, useState } from 'react';
import { vibesApi, type DailyVibe } from '../api/vibes';

export default function DailyVibeCard() {
  const [vibe, setVibe] = useState<DailyVibe | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    vibesApi
      .getDaily()
      .then(setVibe)
      .catch(() => {
        setVibe({
          quote: 'Be gentle with yourself. You are doing the best you can with what you have today.',
          author: 'VibeWall Sanctuary',
          category: 'Self-Love',
          emoji: '🌱',
        });
      });
  }, []);

  async function handleRefresh() {
    setLoading(true);
    try {
      const next = await vibesApi.getRandom();
      setVibe(next);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }

  if (!vibe) return null;

  return (
    <div className="vw-card-clean relative overflow-hidden p-5">
      {/* Subtle decorative glow */}
      <div className="pointer-events-none absolute -top-12 -right-12 h-32 w-32 rounded-full bg-gradient-to-br from-violet-500/15 to-fuchsia-500/15 blur-2xl" />

      <div className="relative flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-violet-500/10 text-lg animate-float">
            {vibe.emoji}
          </span>
          <span className="rounded-full border border-violet-500/20 bg-violet-500/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-violet-600 dark:text-violet-400">
            {vibe.category}
          </span>
        </div>

        <button
          type="button"
          onClick={handleRefresh}
          disabled={loading}
          title="Get another vibe"
          className="flex items-center gap-1 rounded-full border border-vw-border/80 bg-vw-surface px-2.5 py-1 text-[11px] font-semibold text-vw-textMuted transition hover:border-violet-400/50 hover:text-violet-600 dark:hover:text-violet-400 disabled:opacity-50 active:scale-95"
        >
          <svg className={`h-3 w-3 ${loading ? 'animate-spin' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          <span>Next</span>
        </button>
      </div>

      <p
        key={vibe.quote}
        className="relative mt-3.5 text-sm font-medium italic leading-relaxed text-vw-text animate-fade-in"
      >
        &ldquo;{vibe.quote}&rdquo;
      </p>

      <span className="relative mt-2.5 block text-right text-[11px] font-semibold text-vw-textMuted">
        — {vibe.author}
      </span>
    </div>
  );
}
