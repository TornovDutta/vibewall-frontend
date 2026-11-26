import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { feedApi } from '../api/feed';
import { pollsApi } from '../api/polls';
import { qaApi } from '../api/qa';
import { statsApi, type PlatformStats } from '../api/vibes';
import ConfessionCard from '../components/ConfessionCard';
import PollCard from '../components/PollCard';
import QuestionCard from '../components/QuestionCard';
import DailyVibeCard from '../components/DailyVibeCard';
import SkeletonCard from '../components/SkeletonCard';
import LandingPage from './LandingPage';
import CreateConfessionModal, { getOwnedConfessionIds } from '../components/CreateConfessionModal';
import CreatePollModal from '../components/CreatePollModal';
import AskQuestionModal from '../components/AskQuestionModal';
import ReplyQuestionModal from '../components/ReplyQuestionModal';
import LoadingSpinner from '../components/LoadingSpinner';
import { useAuth } from '../context/AuthContext';
import type { ConfessionResponse, PollResponse, QuestionResponse } from '../types';
import { generateAnonName, getAvatarGradient } from '../utils/generateAnonName';

export type FeedItem =
  | { kind: 'confession'; id: string; data: ConfessionResponse }
  | { kind: 'poll'; id: string; data: PollResponse }
  | { kind: 'qa'; id: string; data: QuestionResponse };

function shuffleArray<T>(array: T[]): T[] {
  const result = [...array];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

export default function FeedPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const anonName = user ? generateAnonName(user.id) : '';
  const avatarGradient = user ? getAvatarGradient(user.id) : 'from-indigo-500 to-violet-600';

  const [confessions, setConfessions] = useState<ConfessionResponse[]>([]);
  const [polls, setPolls] = useState<PollResponse[]>([]);
  const [questions, setQuestions] = useState<QuestionResponse[]>([]);
  const [randomizedFeed, setRandomizedFeed] = useState<FeedItem[]>([]);
  const [stats, setStats] = useState<PlatformStats | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [showCreate, setShowCreate] = useState(false);
  const [showCreatePoll, setShowCreatePoll] = useState(false);
  const [showAskModal, setShowAskModal] = useState(false);
  const [replyingQuestion, setReplyingQuestion] = useState<QuestionResponse | null>(null);

  const [feedFilter, setFeedFilter] = useState<'all' | 'confessions' | 'polls' | 'qa'>('all');
  const [ownedIds, setOwnedIds] = useState<string[]>([]);

  const load = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [feedData, statsData, pollsData, qaData] = await Promise.allSettled([
        feedApi.getFeed(),
        statsApi.getSummary(),
        pollsApi.getPolls(),
        qaApi.getFeedQuestions(),
      ]);

      const loadedConfessions = feedData.status === 'fulfilled' ? (feedData.value ?? []) : [];
      const loadedPolls = pollsData.status === 'fulfilled' ? (pollsData.value ?? []) : [];
      const loadedQuestions = qaData.status === 'fulfilled' ? (qaData.value ?? []) : [];

      if (statsData.status === 'fulfilled') {
        setStats(statsData.value);
      }

      setConfessions(loadedConfessions);
      setPolls(loadedPolls);
      setQuestions(loadedQuestions);
      setOwnedIds(getOwnedConfessionIds());

      const allItems: FeedItem[] = [
        ...loadedConfessions.map((c): FeedItem => ({ kind: 'confession', id: c.id, data: c })),
        ...loadedPolls.map((p): FeedItem => ({ kind: 'poll', id: p.id, data: p })),
        ...loadedQuestions.map((q): FeedItem => ({ kind: 'qa', id: q.id, data: q })),
      ];

      setRandomizedFeed(shuffleArray(allItems));
    } catch {
      setError('Failed to load feed. Please try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  function handleUpdate(updated: ConfessionResponse) {
    setConfessions((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
    setRandomizedFeed((prev) =>
      prev.map((item) => (item.kind === 'confession' && item.id === updated.id ? { ...item, data: updated } : item))
    );
  }

  function handleDelete(id: string) {
    setConfessions((prev) => prev.filter((c) => c.id !== id));
    setOwnedIds((prev) => prev.filter((i) => i !== id));
    setRandomizedFeed((prev) => prev.filter((item) => !(item.kind === 'confession' && item.id === id)));
  }

  function handleCreated(c: ConfessionResponse) {
    setConfessions((prev) => [c, ...prev]);
    setOwnedIds((prev) => [c.id, ...prev]);
    setRandomizedFeed((prev) => [{ kind: 'confession', id: c.id, data: c }, ...prev]);
  }

  function handlePollCreated(newPoll: PollResponse) {
    setPolls((prev) => [newPoll, ...prev]);
    setRandomizedFeed((prev) => [{ kind: 'poll', id: newPoll.id, data: newPoll }, ...prev]);
  }

  function handlePollUpdate(updated: PollResponse) {
    setPolls((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
    setRandomizedFeed((prev) =>
      prev.map((item) => (item.kind === 'poll' && item.id === updated.id ? { ...item, data: updated } : item))
    );
  }

  function handlePollDelete(id: string) {
    setPolls((prev) => prev.filter((p) => p.id !== id));
    setRandomizedFeed((prev) => prev.filter((item) => !(item.kind === 'poll' && item.id === id)));
  }

  function handleQuestionCreated(newQ: QuestionResponse) {
    setQuestions((prev) => [newQ, ...prev]);
    setRandomizedFeed((prev) => [{ kind: 'qa', id: newQ.id, data: newQ }, ...prev]);
  }

  function handleQuestionReplied(updated: QuestionResponse) {
    setQuestions((prev) => prev.map((q) => (q.id === updated.id ? updated : q)));
    setRandomizedFeed((prev) =>
      prev.map((item) => (item.kind === 'qa' && item.id === updated.id ? { ...item, data: updated } : item))
    );
  }

  function handleQuestionDelete(id: string) {
    setQuestions((prev) => prev.filter((q) => q.id !== id));
    setRandomizedFeed((prev) => prev.filter((item) => !(item.kind === 'qa' && item.id === id)));
  }

  const myConfessionCount = ownedIds.length;
  const myResponseCount = confessions
    .filter((c) => ownedIds.includes(c.id))
    .reduce((sum, c) => sum + c.feedbacks.length, 0);
  const totalResponses = confessions.reduce((sum, c) => sum + c.feedbacks.length, 0);

  const displayedFeedItems = useMemo(() => {
    if (feedFilter === 'confessions') {
      return confessions.map((c): FeedItem => ({ kind: 'confession', id: c.id, data: c }));
    }
    if (feedFilter === 'polls') {
      return polls.map((p): FeedItem => ({ kind: 'poll', id: p.id, data: p }));
    }
    if (feedFilter === 'qa') {
      return questions.map((q): FeedItem => ({ kind: 'qa', id: q.id, data: q }));
    }
    return randomizedFeed;
  }, [feedFilter, confessions, polls, questions, randomizedFeed]);

  if (!user) {
    if (loading) return <LoadingSpinner fullPage />;
    return <LandingPage confessions={confessions} polls={polls} />;
  }

  return (
    <div className="min-h-screen pb-16">
      <div className="mx-auto max-w-6xl px-4 pt-5 sm:px-6 sm:pt-8">
        <div className="grid grid-cols-1 gap-7 lg:grid-cols-12">

          {/* ── CENTER FEED STREAM (8 cols) ── */}
          <div className="lg:col-span-8 space-y-5">
            {/* Quick Compose Bar */}
            <div className="vw-card-clean p-4 sm:p-5 animate-spring-in">
              <div className="flex items-center gap-3.5">
                <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-tr ${avatarGradient} text-sm font-black text-white shadow-sm`}>
                  {anonName.charAt(0)}
                </div>

                <button
                  type="button"
                  onClick={() => setShowCreate(true)}
                  className="flex-1 rounded-2xl border border-vw-border/80 bg-vw-muted/40 px-4 py-3 text-left text-xs sm:text-sm text-vw-textMuted transition-all hover:border-violet-400/50 hover:bg-vw-muted/70"
                >
                  What&apos;s weighing on your mind, <span className="font-semibold text-vw-text">{anonName}</span>? Share safely…
                </button>
              </div>

              <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-vw-border/60 pt-3">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowCreate(true)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-violet-500/10 px-3.5 py-1.5 text-xs font-semibold text-violet-600 transition hover:bg-violet-500/20 dark:text-violet-300 active:scale-95"
                  >
                    <span>✍️</span>
                    <span>Confession</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      if (!user) {
                        navigate('/login');
                        return;
                      }
                      setShowCreatePoll(true);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/10 px-3.5 py-1.5 text-xs font-semibold text-indigo-600 transition hover:bg-indigo-500/20 dark:text-indigo-300 active:scale-95"
                  >
                    <span>🗳️</span>
                    <span>New Poll</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowAskModal(true)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-fuchsia-500/10 px-3.5 py-1.5 text-xs font-semibold text-fuchsia-600 transition hover:bg-fuchsia-500/20 dark:text-fuchsia-300 active:scale-95"
                  >
                    <span>❓</span>
                    <span>Ask Q&amp;A</span>
                  </button>
                </div>

                <span className="hidden sm:inline-flex items-center gap-1.5 text-[11px] font-medium text-emerald-600 dark:text-emerald-400">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  AI Shield Active
                </span>
              </div>
            </div>

            {/* Filter Pills & Refresh */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-1 overflow-x-auto no-scrollbar rounded-full border border-vw-border bg-vw-surface/80 p-1 backdrop-blur-md">
                {[
                  { id: 'all', label: '✨ All Vibes', count: confessions.length + polls.length + questions.length },
                  { id: 'confessions', label: '💬 Confessions', count: confessions.length },
                  { id: 'polls', label: '🗳️ Polls', count: polls.length },
                  { id: 'qa', label: '❓ Q&A', count: questions.length },
                ].map((tab) => {
                  const active = feedFilter === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setFeedFilter(tab.id as typeof feedFilter)}
                      className={`flex items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all duration-200 ${
                        active
                          ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-sm'
                          : 'text-vw-textMuted hover:text-vw-text'
                      }`}
                    >
                      <span>{tab.label}</span>
                      <span
                        className={`rounded-full px-1.5 py-0.2 text-[10px] font-bold tabular-nums ${
                          active ? 'bg-white/20 text-white' : 'bg-vw-muted text-vw-textMuted'
                        }`}
                      >
                        {tab.count}
                      </span>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={load}
                disabled={loading}
                className="flex items-center gap-1.5 rounded-full border border-vw-border bg-vw-surface/80 px-3.5 py-1.5 text-xs font-semibold text-vw-textMuted transition hover:border-violet-400/50 hover:text-violet-600 dark:hover:text-violet-400 disabled:opacity-40 active:scale-95"
              >
                <svg className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                <span>Reshuffle</span>
              </button>
            </div>

            {/* Stream Content */}
            {loading ? (
              <SkeletonCard count={3} />
            ) : error ? (
              <div className="vw-card-clean border-rose-500/30 bg-rose-500/5 p-6 text-center text-sm text-rose-600 dark:text-rose-400">
                {error}
                <button onClick={load} className="ml-2 font-bold underline">Retry</button>
              </div>
            ) : displayedFeedItems.length === 0 ? (
              <div className="vw-card-clean p-12 text-center animate-spring-in">
                <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-3xl bg-violet-500/10 text-3xl animate-float">
                  {feedFilter === 'polls' ? '🗳️' : feedFilter === 'qa' ? '❓' : '💬'}
                </div>
                <h3 className="font-display text-lg font-bold text-vw-text">
                  {feedFilter === 'polls'
                    ? 'No live polls right now'
                    : feedFilter === 'confessions'
                    ? 'No live confessions right now'
                    : feedFilter === 'qa'
                    ? 'No community Q&A questions right now'
                    : 'Nothing live on the wall yet'}
                </h3>
                <p className="mt-1.5 text-xs text-vw-textMuted max-w-sm mx-auto">
                  {feedFilter === 'polls'
                    ? 'Launch a community poll to gather anonymous votes and opinions.'
                    : feedFilter === 'qa'
                    ? 'Ask the community an anonymous question and get honest answers.'
                    : 'Be the first to share an anonymous thought, start a poll, or ask a question.'}
                </p>
                <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
                  <button onClick={() => setShowAskModal(true)} className="vw-btn-secondary px-4 py-2 text-xs rounded-full">
                    + Ask Question
                  </button>
                  <button onClick={() => setShowCreatePoll(true)} className="vw-btn-secondary px-4 py-2 text-xs rounded-full">
                    + Create Poll
                  </button>
                  <button onClick={() => setShowCreate(true)} className="vw-btn-primary px-5 py-2 text-xs rounded-full">
                    + Post Confession
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-5">
                {displayedFeedItems.map((item, idx) => {
                  const delayStyle = { '--stagger-delay': `${Math.min(idx * 55, 400)}ms` } as React.CSSProperties;

                  if (item.kind === 'confession') {
                    return (
                      <div key={`confession-${item.id}`} className="stagger-enter" style={delayStyle}>
                        <ConfessionCard
                          confession={item.data}
                          isOwned={ownedIds.includes(item.id)}
                          onUpdate={handleUpdate}
                          onDelete={handleDelete}
                        />
                      </div>
                    );
                  }

                  if (item.kind === 'poll') {
                    return (
                      <div key={`poll-${item.id}`} className="space-y-1.5 stagger-enter" style={delayStyle}>
                        {feedFilter === 'all' && (
                          <div className="flex items-center gap-1.5 px-2 text-[10px] font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
                            <span>🗳️</span>
                            <span>Community Poll</span>
                          </div>
                        )}
                        <PollCard
                          poll={item.data}
                          onUpdate={handlePollUpdate}
                          onDelete={handlePollDelete}
                        />
                      </div>
                    );
                  }

                  return (
                    <div key={`qa-${item.id}`} className="space-y-1.5 stagger-enter" style={delayStyle}>
                      {feedFilter === 'all' && (
                        <div className="flex items-center gap-1.5 px-2 text-[10px] font-bold uppercase tracking-wider text-fuchsia-600 dark:text-fuchsia-400">
                          <span>❓</span>
                          <span>Anonymous Q&amp;A</span>
                        </div>
                      )}
                      <QuestionCard
                        question={item.data}
                        isOwner={user?.id === item.data.targetUserId}
                        onReplyClick={(q) => setReplyingQuestion(q)}
                        onDelete={handleQuestionDelete}
                      />
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* ── RIGHT SIDEBAR BENTO (4 cols) ── */}
          <aside className="lg:col-span-4 space-y-5">
            <div className="lg:sticky lg:top-24 space-y-5">
              {/* Identity Bento Card */}
              <div className="vw-card-clean p-5 animate-spring-in">
                <div className="flex items-center gap-3.5">
                  <div className="relative">
                    <div className={`flex h-13 w-13 h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${avatarGradient} text-lg font-black text-white shadow-md`}>
                      {anonName.charAt(0)}
                    </div>
                    <span className="absolute -bottom-0.5 -right-0.5 flex h-3.5 w-3.5 items-center justify-center rounded-full border-2 border-vw-card bg-emerald-500" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-display text-sm font-bold text-vw-text">{anonName}</p>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-violet-500">
                      Active Masked Alias
                    </p>
                  </div>
                  <Link
                    to="/profile"
                    className="rounded-full border border-vw-border px-2.5 py-1 text-[11px] font-semibold text-vw-textMuted transition hover:border-violet-400 hover:text-violet-600 dark:hover:text-violet-400"
                  >
                    Profile →
                  </Link>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-2.5">
                  <div className="rounded-2xl border border-violet-500/15 bg-violet-500/5 p-3 text-center">
                    <p className="font-display text-xl font-black text-violet-600 dark:text-violet-400 tabular-nums">
                      {myConfessionCount}
                    </p>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-vw-textMuted">Your Posts</p>
                  </div>
                  <div className="rounded-2xl border border-fuchsia-500/15 bg-fuchsia-500/5 p-3 text-center">
                    <p className="font-display text-xl font-black text-fuchsia-600 dark:text-fuchsia-400 tabular-nums">
                      {myResponseCount}
                    </p>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-vw-textMuted">Replies</p>
                  </div>
                </div>
              </div>

              {/* Daily Vibe Card */}
              <DailyVibeCard />

              {/* Live Polls Promo Card */}
              <div className="vw-card-clean relative overflow-hidden p-5">
                <div className="pointer-events-none absolute -bottom-10 -right-10 h-28 w-28 rounded-full bg-indigo-500/10 blur-2xl" />
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">🗳️</span>
                    <h4 className="font-display text-xs font-bold uppercase tracking-wider text-vw-text">Live Polls</h4>
                  </div>
                  <span className="rounded-full bg-indigo-500/10 px-2.5 py-0.5 text-[10px] font-bold text-indigo-600 dark:text-indigo-400 tabular-nums">
                    {polls.length} Active
                  </span>
                </div>
                <p className="text-xs text-vw-textMuted mb-3.5 leading-relaxed">
                  Vote anonymously or launch a community debate in seconds.
                </p>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setShowCreatePoll(true)}
                    className="vw-btn-primary flex-1 py-2 text-xs rounded-xl"
                  >
                    + Create
                  </button>
                  <Link
                    to="/polls"
                    className="vw-btn-secondary flex-1 py-2 text-xs rounded-xl"
                  >
                    View All →
                  </Link>
                </div>
              </div>

              {/* Community Pulse */}
              <div className="vw-card-clean p-5">
                <div className="mb-3.5 flex items-center justify-between">
                  <p className="font-display text-xs font-bold uppercase tracking-wider text-vw-textMuted">
                    Community Pulse
                  </p>
                  <span className="flex items-center gap-1 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-500" />
                    {stats?.safetyScore ?? 'Safe'}
                  </span>
                </div>

                <div className="space-y-3">
                  {[
                    { icon: '💬', label: 'Confessions', value: stats?.activeConfessions ?? confessions.length, bg: 'bg-violet-500/10' },
                    { icon: '🗳️', label: 'Active Polls', value: polls.length, bg: 'bg-indigo-500/10' },
                    { icon: '❓', label: 'Q&A Questions', value: questions.length, bg: 'bg-fuchsia-500/10' },
                    { icon: '💜', label: 'Responses', value: stats?.totalFeedbacks ?? totalResponses, bg: 'bg-pink-500/10' },
                  ].map((stat) => (
                    <div key={stat.label} className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <div className={`flex h-7 w-7 items-center justify-center rounded-xl ${stat.bg} text-xs`}>
                          {stat.icon}
                        </div>
                        <span className="text-xs font-medium text-vw-text">{stat.label}</span>
                      </div>
                      <span className="text-xs font-bold text-vw-text tabular-nums">{stat.value}</span>
                    </div>
                  ))}
                </div>

                {stats?.communityVibe && (
                  <div className="mt-4 rounded-2xl border border-violet-500/20 bg-violet-500/5 p-2.5 text-center text-xs font-medium text-violet-700 dark:text-violet-300">
                    Mood: <span className="font-bold">{stats.communityVibe}</span>
                  </div>
                )}

                <div className="mt-3 pt-3 border-t border-vw-border/60 flex items-center justify-between text-[11px] text-vw-textMuted">
                  <Link to="/rules" className="hover:text-violet-600 dark:hover:text-violet-400 transition font-medium">
                    📜 Community Rules
                  </Link>
                  <Link to="/privacy" className="hover:text-violet-600 dark:hover:text-violet-400 transition font-medium">
                    🔒 Privacy Policy
                  </Link>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>

      {/* Modals */}
      {showCreate && (
        <CreateConfessionModal
          onClose={() => setShowCreate(false)}
          onCreated={handleCreated}
        />
      )}

      <CreatePollModal
        isOpen={showCreatePoll}
        onClose={() => setShowCreatePoll(false)}
        onCreated={handlePollCreated}
      />

      <AskQuestionModal
        isOpen={showAskModal}
        targetUserId="community"
        targetAlias="the Community"
        onClose={() => setShowAskModal(false)}
        onAsked={handleQuestionCreated}
      />

      <ReplyQuestionModal
        isOpen={!!replyingQuestion}
        question={replyingQuestion}
        onClose={() => setReplyingQuestion(null)}
        onReplied={handleQuestionReplied}
      />
    </div>
  );
}
