import { useState } from 'react';
import { confessionsApi } from '../api/confessions';
import { useAuth } from '../context/AuthContext';
import type { ConfessionResponse } from '../types';
import FeedbackSection from './FeedbackSection';
import ReactionButtons from './ReactionButtons';
import ReportModal from './ReportModal';

interface Props {
  confession: ConfessionResponse;
  isOwned?: boolean;
  onUpdate: (updated: ConfessionResponse) => void;
  onDelete: (id: string) => void;
}

function hashColor(id: string): string {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (Math.imul(31, h) + id.charCodeAt(i)) | 0;
  const palette = [
    'from-indigo-500 to-violet-500',
    'from-violet-500 to-fuchsia-500',
    'from-fuchsia-500 to-pink-500',
    'from-sky-500 to-indigo-500',
    'from-purple-500 to-rose-500',
    'from-teal-500 to-indigo-500',
  ];
  return palette[Math.abs(h) % palette.length];
}

export default function ConfessionCard({ confession, isOwned, onUpdate, onDelete }: Props) {
  const { user } = useAuth();
  const [expanded, setExpanded] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editText, setEditText] = useState(confession.content);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [showReport, setShowReport] = useState(false);

  const accentGradient = hashColor(confession.id);
  const responseCount = confession.feedbacks.length;

  async function handleUpdate() {
    if (!editText.trim()) return;
    setSubmitting(true);
    setError('');
    try {
      const updated = await confessionsApi.update(confession.id, { content: editText.trim() });
      onUpdate(updated);
      setEditing(false);
    } catch (e: unknown) {
      const err = e as { response?: { data?: { msg?: string; message?: string } } };
      setError(err?.response?.data?.message ?? err?.response?.data?.msg ?? 'Failed to update');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete() {
    if (!confirm('Delete this confession?')) return;
    setSubmitting(true);
    try {
      await confessionsApi.delete(confession.id);
      onDelete(confession.id);
    } catch (e: unknown) {
      const err = e as { response?: { data?: { msg?: string } } };
      setError(err?.response?.data?.msg ?? 'Failed to delete');
      setSubmitting(false);
    }
  }

  return (
    <article className="vw-card-interactive group relative overflow-hidden">
      {/* Top gradient accent hairline */}
      <div className={`h-1 w-full bg-gradient-to-r ${accentGradient} opacity-70 transition-opacity duration-300 group-hover:opacity-100`} />

      {/* Subtle ambient corner tint for owned */}
      {isOwned && (
        <div className="pointer-events-none absolute -top-20 -right-20 h-44 w-44 rounded-full bg-violet-500/10 blur-2xl" />
      )}

      <div className="relative p-5 sm:p-6">
        {/* Header */}
        <div className="mb-4 flex items-center gap-3">
          <div className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${accentGradient} text-xs font-extrabold text-white shadow-sm transition-transform duration-300 group-hover:scale-105`}>
            {isOwned ? 'You' : '?'}
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-bold text-vw-text">
                {isOwned ? 'Your Confession' : 'Anonymous Soul'}
              </span>
              {isOwned && (
                <span className="rounded-full border border-violet-500/30 bg-violet-500/10 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-violet-600 dark:text-violet-400">
                  Yours
                </span>
              )}
              <span className="rounded-full bg-vw-muted px-2 py-0.5 text-[9px] font-semibold text-vw-textMuted">
                12h Ephemeral
              </span>
            </div>
            <p className="mt-0.5 text-[11px] text-vw-textMuted">Encrypted & Untraceable</p>
          </div>

          {responseCount > 0 && (
            <button
              type="button"
              onClick={() => setExpanded(!expanded)}
              className="flex items-center gap-1.5 rounded-full border border-vw-border bg-vw-surface px-2.5 py-1 text-[11px] font-semibold text-vw-textMuted transition hover:border-violet-400/50 hover:text-violet-600 dark:hover:text-violet-400"
            >
              <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-3 3-3-3z" />
              </svg>
              <span className="tabular-nums">{responseCount}</span>
            </button>
          )}
        </div>

        {/* Content */}
        {editing ? (
          <div className="space-y-3 animate-fade-in">
            <textarea
              value={editText}
              onChange={(e) => setEditText(e.target.value)}
              className="vw-input resize-none leading-relaxed"
              rows={4}
              autoFocus
            />
            {error && <p className="text-xs font-medium text-rose-500">{error}</p>}
            <div className="flex gap-2">
              <button
                onClick={handleUpdate}
                disabled={submitting}
                className="vw-btn-primary px-4 py-1.5 text-xs rounded-xl"
              >
                {submitting ? 'Saving…' : 'Save Changes'}
              </button>
              <button
                onClick={() => { setEditing(false); setEditText(confession.content); }}
                className="vw-btn-secondary px-4 py-1.5 text-xs rounded-xl"
              >
                Cancel
              </button>
            </div>
          </div>
        ) : (
          <div className="relative py-1">
            <svg
              className="absolute -left-1 -top-1.5 h-7 w-7 text-violet-500/15 dark:text-violet-400/15 select-none"
              fill="currentColor"
              viewBox="0 0 32 32"
            >
              <path d="M10 8C6.686 8 4 10.686 4 14v10h10V14H7c0-1.654 1.346-3 3-3V8zm18 0c-3.314 0-6 2.686-6 6v10h10V14h-7c0-1.654 1.346-3 3-3V8z" />
            </svg>
            <p className="pl-6 text-[15px] leading-[1.75] text-vw-text tracking-[-0.01em] whitespace-pre-line">
              {confession.content}
            </p>
          </div>
        )}

        {/* Anonymous Reactions */}
        {!editing && <ReactionButtons confessionId={confession.id} />}

        {/* Action Bar */}
        {!editing && (
          <div className="mt-4 flex items-center gap-2 border-t border-vw-border/60 pt-3.5">
            <button
              onClick={() => setExpanded(!expanded)}
              className={`flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all duration-200 active:scale-95 ${
                expanded
                  ? 'bg-violet-600 text-white shadow-sm shadow-violet-500/25'
                  : 'bg-vw-muted/60 text-vw-textMuted hover:bg-violet-500/10 hover:text-violet-600 dark:hover:text-violet-400'
              }`}
            >
              <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                  d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-3 3-3-3z" />
              </svg>
              <span>
                {responseCount === 0
                  ? 'Reply & Support'
                  : expanded
                  ? 'Hide Responses'
                  : `${responseCount} ${responseCount === 1 ? 'Response' : 'Responses'}`}
              </span>
            </button>

            <div className="ml-auto flex items-center gap-1">
              {user && !isOwned && (
                <button
                  onClick={() => setShowReport(true)}
                  className="rounded-full px-3 py-1.5 text-xs font-medium text-vw-textMuted transition hover:bg-amber-500/10 hover:text-amber-600 dark:hover:text-amber-400"
                >
                  Report
                </button>
              )}
              {isOwned && (
                <>
                  <button
                    onClick={() => setEditing(true)}
                    className="rounded-full px-3 py-1.5 text-xs font-medium text-vw-textMuted transition hover:bg-violet-500/10 hover:text-violet-600 dark:hover:text-violet-400"
                  >
                    Edit
                  </button>
                  <button
                    onClick={handleDelete}
                    disabled={submitting}
                    className="rounded-full px-3 py-1.5 text-xs font-medium text-vw-textMuted transition hover:bg-rose-500/10 hover:text-rose-600 dark:hover:text-rose-400 disabled:opacity-40"
                  >
                    Delete
                  </button>
                </>
              )}
            </div>
          </div>
        )}

        {/* Expandable Comment & Reply Section */}
        {expanded && (
          <div className="mt-4 border-t border-vw-border/80 bg-vw-muted/25 p-4 sm:p-5 -mx-5 sm:-mx-6 -mb-5 sm:-mb-6 rounded-b-3xl animate-spring-in">
            <FeedbackSection confession={confession} onUpdate={onUpdate} />
          </div>
        )}
      </div>

      {showReport && (
        <ReportModal
          context={`Confession ID: ${confession.id}\nContent: ${confession.content}`}
          onClose={() => setShowReport(false)}
        />
      )}
    </article>
  );
}
