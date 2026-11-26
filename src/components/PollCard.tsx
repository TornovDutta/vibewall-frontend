import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { pollsApi } from '../api/polls';
import { useAuth } from '../context/AuthContext';
import { triggerNotificationRefresh } from '../utils/events';
import type { PollResponse } from '../types';

interface Props {
  poll: PollResponse;
  onUpdate?: (updated: PollResponse) => void;
  onDelete?: (id: string) => void;
}

export default function PollCard({ poll, onUpdate, onDelete }: Props) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [voting, setVoting] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');

  const hasVoted = poll.userVotedOptionId !== undefined && poll.userVotedOptionId !== null;
  const isOwner = Boolean(
    (user?.id && poll.userId && user.id === poll.userId) ||
    poll.isOwner ||
    user?.role === 'ADMIN'
  );

  const maxVotes = Math.max(...poll.options.map((o) => o.voteCount), 0);

  const handleVote = async (optionId: number) => {
    if (!user) {
      navigate('/login');
      return;
    }
    if (!poll.active) {
      setError('This poll has ended and is no longer accepting votes.');
      return;
    }
    if (voting) return;

    setVoting(true);
    setError('');
    try {
      const updated = await pollsApi.vote(poll.id, optionId);
      if (onUpdate) onUpdate(updated);
      triggerNotificationRefresh();
    } catch (err: unknown) {
      const e = err as { response?: { data?: { message?: string; msg?: string; details?: string } } };
      const msg =
        e?.response?.data?.message ||
        e?.response?.data?.msg ||
        e?.response?.data?.details ||
        'Could not cast vote. Please try again.';
      setError(msg);
    } finally {
      setVoting(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this poll?')) return;
    try {
      await pollsApi.deletePoll(poll.id);
      if (onDelete) onDelete(poll.id);
    } catch {
      alert('Failed to delete poll.');
    }
  };

  const handleShare = () => {
    const url = `${window.location.origin}/polls`;
    navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getCategoryClass = (cat: string) => {
    switch (cat?.toLowerCase()) {
      case 'relationships':
        return 'bg-pink-500/10 text-pink-600 dark:text-pink-400 border-pink-500/20';
      case 'hot takes':
      case 'hot take':
        return 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20';
      case 'career':
      case 'work':
        return 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20';
      case 'deep thoughts':
      case 'life':
        return 'bg-violet-500/10 text-violet-600 dark:text-violet-400 border-violet-500/20';
      default:
        return 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20';
    }
  };

  return (
    <article className="vw-card-interactive relative overflow-hidden p-5 sm:p-6">
      {/* Top Meta Bar */}
      <div className="flex items-center justify-between gap-2 mb-3.5">
        <div className="flex items-center gap-2">
          {poll.category && (
            <span
              className={`rounded-full border px-2.5 py-0.5 text-[10px] font-bold tracking-wider uppercase ${getCategoryClass(
                poll.category
              )}`}
            >
              {poll.category}
            </span>
          )}
          {poll.active ? (
            <span className="flex items-center gap-1.5 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-500" />
              </span>
              Live Vote
            </span>
          ) : (
            <span className="rounded-full bg-vw-muted border border-vw-border px-2.5 py-0.5 text-[10px] font-semibold text-vw-textMuted">
              Ended
            </span>
          )}
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={handleShare}
            title="Share poll"
            className="flex h-8 w-8 items-center justify-center rounded-full text-vw-textMuted hover:bg-vw-muted hover:text-vw-text transition active:scale-90"
          >
            {copied ? (
              <span className="text-xs font-bold text-emerald-500 animate-pop">✓</span>
            ) : (
              <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z"
                />
              </svg>
            )}
          </button>

          {isOwner && (
            <button
              type="button"
              onClick={handleDelete}
              title="Delete poll"
              className="flex h-8 w-8 items-center justify-center rounded-full text-vw-textMuted hover:bg-rose-500/10 hover:text-rose-500 transition active:scale-90"
            >
              <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                />
              </svg>
            </button>
          )}
        </div>
      </div>

      {/* Poll Question */}
      <h3 className="font-display text-base sm:text-lg font-bold text-vw-text leading-snug mb-4">
        {poll.question}
      </h3>

      {error && (
        <div className="mb-3 rounded-2xl border border-rose-500/30 bg-rose-500/10 p-3 text-xs font-medium text-rose-600 dark:text-rose-400">
          {error}
        </div>
      )}

      {/* Options */}
      <div className="space-y-2.5">
        {poll.options.map((opt) => {
          const isUserPick = poll.userVotedOptionId === opt.id;
          const isWinning = maxVotes > 0 && opt.voteCount === maxVotes;
          const showMetrics = hasVoted || !poll.active;

          return (
            <button
              key={opt.id}
              type="button"
              disabled={voting || !poll.active}
              onClick={() => handleVote(opt.id)}
              className={`group relative w-full overflow-hidden rounded-2xl border text-left transition-all duration-300 active:scale-[0.99] ${
                isUserPick
                  ? 'border-violet-500/70 bg-violet-500/[0.06] ring-2 ring-violet-500/15'
                  : 'border-vw-border/90 bg-vw-surface/70 hover:border-violet-400/60 hover:bg-vw-muted/40'
              } ${voting ? 'opacity-70 cursor-wait' : !poll.active ? 'cursor-default opacity-85' : 'cursor-pointer'}`}
            >
              {showMetrics && (
                <div
                  className={`absolute inset-y-0 left-0 transition-all duration-700 ease-out ${
                    isUserPick
                      ? 'bg-gradient-to-r from-indigo-500/20 via-violet-500/20 to-fuchsia-500/20'
                      : isWinning
                      ? 'bg-violet-500/10'
                      : 'bg-vw-muted/80'
                  }`}
                  style={{ width: `${opt.percentage}%` }}
                />
              )}

              <div className="relative z-10 flex items-center justify-between gap-3 px-4 py-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className={`flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full border text-[10px] font-bold transition-all duration-200 ${
                      isUserPick
                        ? 'border-violet-600 bg-violet-600 text-white scale-110'
                        : 'border-vw-border group-hover:border-violet-400'
                    }`}
                  >
                    {isUserPick ? '✓' : ''}
                  </span>

                  <span
                    className={`truncate text-xs sm:text-sm font-semibold transition ${
                      isUserPick ? 'text-violet-700 dark:text-violet-300' : 'text-vw-text'
                    }`}
                  >
                    {opt.text}
                  </span>

                  {isUserPick && (
                    <span className="shrink-0 rounded-full bg-violet-600/15 px-2 py-0.5 text-[10px] font-bold text-violet-600 dark:text-violet-300">
                      Your pick
                    </span>
                  )}
                </div>

                {showMetrics && (
                  <div className="flex items-center gap-2 shrink-0 tabular-nums">
                    <span className="text-xs font-extrabold text-vw-text">
                      {opt.percentage.toFixed(1)}%
                    </span>
                    <span className="text-[11px] font-medium text-vw-textMuted">
                      ({opt.voteCount})
                    </span>
                  </div>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* Footer */}
      <div className="mt-4 flex items-center justify-between border-t border-vw-border/60 pt-3 text-xs text-vw-textMuted">
        <div className="flex items-center gap-1.5 tabular-nums">
          <span className="font-bold text-vw-text">{poll.totalVotes}</span>
          <span>{poll.totalVotes === 1 ? 'vote cast' : 'total votes'}</span>
        </div>

        <div>
          {!poll.active ? (
            <span className="text-[11px] font-medium">Voting ended</span>
          ) : !hasVoted ? (
            <span className="text-[11px] font-semibold text-violet-600 dark:text-violet-400">
              Tap an option to vote
            </span>
          ) : (
            <span className="text-[11px]">Tap another option to switch</span>
          )}
        </div>
      </div>
    </article>
  );
}
