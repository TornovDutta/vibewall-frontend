import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { pollsApi } from '../api/polls';
import { useAuth } from '../context/AuthContext';
import CreatePollModal from '../components/CreatePollModal';
import PollCard from '../components/PollCard';
import SkeletonCard from '../components/SkeletonCard';
import type { PollResponse } from '../types';

const CATEGORIES = ['All', 'General', 'Relationships', 'Hot Takes', 'Life', 'Career', 'Mental Health'];

export default function PollsPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [polls, setPolls] = useState<PollResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [showCreate, setShowCreate] = useState(false);

  const loadPolls = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await pollsApi.getPolls();
      setPolls(data ?? []);
    } catch {
      setError('Failed to load polls. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPolls();
  }, [loadPolls]);

  const handleUpdate = (updated: PollResponse) => {
    setPolls((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
  };

  const handleDelete = (id: string) => {
    setPolls((prev) => prev.filter((p) => p.id !== id));
  };

  const handleCreated = (newPoll: PollResponse) => {
    setPolls((prev) => [newPoll, ...prev]);
  };

  const filteredPolls = polls.filter((p) => {
    const matchesCategory =
      selectedCategory === 'All' ||
      (p.category && p.category.toLowerCase() === selectedCategory.toLowerCase());
    const matchesSearch =
      !searchQuery.trim() ||
      p.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.options.some((o) => o.text.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  const totalVotesAcrossAll = polls.reduce((acc, p) => acc + p.totalVotes, 0);

  return (
    <div className="min-h-screen pb-16">
      <div className="mx-auto max-w-6xl px-4 pt-6 sm:px-6 sm:pt-8 space-y-6">
        {/* Hero Bento Header */}
        <div className="vw-card-clean relative overflow-hidden p-6 sm:p-8 animate-spring-in">
          <div className="pointer-events-none absolute -top-20 -right-20 h-56 w-56 rounded-full bg-gradient-to-br from-indigo-500/15 via-violet-500/15 to-transparent blur-3xl" />

          <div className="relative z-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-indigo-500/25 bg-indigo-500/10 px-3 py-1 text-[11px] font-bold text-indigo-600 dark:text-indigo-300 mb-3">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-500" />
                </span>
                <span>Live Community Voting</span>
              </div>
              <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-vw-text tracking-tight">
                Public Polls &amp; Opinions
              </h1>
              <p className="mt-1.5 text-xs sm:text-sm text-vw-textMuted max-w-xl">
                Vote anonymously on questions that matter, watch live statistics shift, and launch your own polls.
              </p>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={loadPolls}
                disabled={loading}
                title="Refresh polls"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-vw-border bg-vw-surface text-vw-textMuted transition hover:border-violet-400/50 hover:text-violet-600 active:scale-90"
              >
                <svg className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
              </button>

              <button
                type="button"
                onClick={() => {
                  if (!user) {
                    navigate('/login');
                    return;
                  }
                  setShowCreate(true);
                }}
                className="vw-btn-primary rounded-full px-6 py-2.5 text-xs sm:text-sm"
              >
                <span>+</span>
                <span>Create Poll</span>
              </button>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-4 border-t border-vw-border/60 pt-4 text-xs text-vw-textMuted">
            <div className="flex items-center gap-1.5 tabular-nums">
              <span className="font-bold text-vw-text">{polls.length}</span>
              <span>Active Polls</span>
            </div>
            <span className="text-vw-border">•</span>
            <div className="flex items-center gap-1.5 tabular-nums">
              <span className="font-bold text-vw-text">{totalVotesAcrossAll}</span>
              <span>Total Votes Cast</span>
            </div>
          </div>
        </div>

        {/* Filters & Search */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 no-scrollbar">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all duration-200 ${
                  selectedCategory === cat
                    ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-sm'
                    : 'border border-vw-border bg-vw-surface text-vw-textMuted hover:border-violet-400/50 hover:text-vw-text'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="relative sm:w-64">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search polls..."
              className="vw-input rounded-full pl-9 pr-4 py-2 text-xs"
            />
            <svg
              className="absolute left-3.5 top-2.5 h-3.5 w-3.5 text-vw-textMuted"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
        </div>

        {/* Polls Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <SkeletonCard count={2} />
            <SkeletonCard count={2} />
          </div>
        ) : error ? (
          <div className="vw-card-clean border-rose-500/30 bg-rose-500/5 p-6 text-center text-sm text-rose-600 dark:text-rose-400">
            {error}
            <button onClick={loadPolls} className="ml-2 font-bold underline">
              Retry
            </button>
          </div>
        ) : filteredPolls.length === 0 ? (
          <div className="vw-card-clean p-12 text-center animate-spring-in">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-3xl bg-violet-500/10 text-3xl animate-float">
              🗳️
            </div>
            <h3 className="font-display text-base font-bold text-vw-text">No polls found</h3>
            <p className="mt-1 text-xs text-vw-textMuted max-w-sm mx-auto">
              {searchQuery || selectedCategory !== 'All'
                ? 'No polls match your current filters. Try selecting "All".'
                : 'Be the first to launch an anonymous opinion poll and see what the community thinks!'}
            </p>
            <button
              type="button"
              onClick={() => setShowCreate(true)}
              className="vw-btn-primary mt-5 rounded-full px-6 py-2.5 text-xs"
            >
              <span>+</span>
              <span>Launch First Poll</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {filteredPolls.map((poll, idx) => (
              <div
                key={poll.id}
                className="stagger-enter"
                style={{ '--stagger-delay': `${Math.min(idx * 55, 350)}ms` } as React.CSSProperties}
              >
                <PollCard
                  poll={poll}
                  onUpdate={handleUpdate}
                  onDelete={handleDelete}
                />
              </div>
            ))}
          </div>
        )}
      </div>

      <CreatePollModal
        isOpen={showCreate}
        onClose={() => setShowCreate(false)}
        onCreated={handleCreated}
      />
    </div>
  );
}
