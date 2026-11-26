import { useEffect, useState } from 'react';
import { reactionsApi, type ReactionsMap } from '../api/reactions';
import { triggerNotificationRefresh } from '../utils/events';

interface Props {
  confessionId: string;
}

const REACTION_CONFIG = [
  { key: 'hug', label: 'Virtual Hug', emoji: '🫂' },
  { key: 'heart', label: 'Not Alone', emoji: '💜' },
  { key: 'relate', label: 'Relatable', emoji: '🤝' },
  { key: 'strength', label: 'Strength', emoji: '🕯️' },
] as const;

export default function ReactionButtons({ confessionId }: Props) {
  const [reactions, setReactions] = useState<ReactionsMap>({
    hug: 0,
    heart: 0,
    relate: 0,
    strength: 0,
  });
  const [poppedKey, setPoppedKey] = useState<string | null>(null);
  const [reactedList, setReactedList] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(`vw_reacted_${confessionId}`);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    let isMounted = true;
    reactionsApi
      .get(confessionId)
      .then((data) => {
        if (isMounted && data) setReactions(data);
      })
      .catch(() => {
        // ignore
      });
    return () => {
      isMounted = false;
    };
  }, [confessionId]);

  async function handleReact(type: 'hug' | 'heart' | 'relate' | 'strength') {
    setPoppedKey(type);
    setTimeout(() => setPoppedKey(null), 400);

    setReactions((prev) => ({
      ...prev,
      [type]: (prev[type] || 0) + 1,
    }));

    if (!reactedList.includes(type)) {
      const next = [...reactedList, type];
      setReactedList(next);
      try {
        localStorage.setItem(`vw_reacted_${confessionId}`, JSON.stringify(next));
      } catch {
        // ignore
      }
    }

    try {
      const updated = await reactionsApi.add(confessionId, type);
      if (updated) setReactions(updated);
      triggerNotificationRefresh();
    } catch {
      // ignore
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-1.5 pt-3">
      {REACTION_CONFIG.map(({ key, label, emoji }) => {
        const count = reactions[key] || 0;
        const hasReacted = reactedList.includes(key);
        const isPopping = poppedKey === key;

        return (
          <button
            key={key}
            type="button"
            onClick={() => handleReact(key)}
            title={`Send a ${label}`}
            className={`group inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-all duration-200 active:scale-95 ${
              hasReacted
                ? 'border-violet-500/40 bg-violet-500/10 text-violet-700 shadow-2xs dark:border-violet-500/40 dark:bg-violet-500/15 dark:text-violet-300'
                : 'border-vw-border/80 bg-vw-surface/70 text-vw-textMuted hover:border-violet-400/50 hover:bg-violet-500/5 hover:text-vw-text'
            }`}
          >
            <span className={`transition-transform duration-200 group-hover:scale-125 ${isPopping ? 'animate-pop' : ''}`}>
              {emoji}
            </span>
            <span className="text-[11px] font-medium">{label}</span>
            {count > 0 && (
              <span
                className={`ml-0.5 rounded-full px-1.5 py-0.2 text-[10px] font-bold tabular-nums ${
                  hasReacted
                    ? 'bg-violet-600 text-white dark:bg-violet-500'
                    : 'bg-vw-muted text-vw-textMuted'
                }`}
              >
                {count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
