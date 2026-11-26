import { useCallback, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { qaApi } from '../api/qa';
import { useAuth } from '../context/AuthContext';
import { generateAnonName } from '../utils/generateAnonName';
import AskQuestionModal from '../components/AskQuestionModal';
import ReplyQuestionModal from '../components/ReplyQuestionModal';
import QuestionCard from '../components/QuestionCard';
import SkeletonCard from '../components/SkeletonCard';
import type { QuestionResponse } from '../types';

export default function QAPage() {
  const { user } = useAuth();
  const { userId: routeUserId } = useParams<{ userId?: string }>();

  const targetUserId = routeUserId || user?.id || '';
  const isOwner = user?.id === targetUserId;
  const isDirectWall = !!routeUserId;

  const [activeTab, setActiveTab] = useState<'community' | 'public' | 'inbox' | 'private' | 'my-asked'>(
    isDirectWall ? 'public' : 'community'
  );

  const [questions, setQuestions] = useState<QuestionResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [copiedLink, setCopiedLink] = useState(false);

  const [showAskModal, setShowAskModal] = useState(false);
  const [replyingQuestion, setReplyingQuestion] = useState<QuestionResponse | null>(null);

  const wallAlias = targetUserId ? generateAnonName(targetUserId) : 'Wall Owner';

  const loadQuestions = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      if (activeTab === 'community') {
        const data = await qaApi.getFeedQuestions();
        setQuestions(data);
      } else if (activeTab === 'public') {
        if (!targetUserId) {
          setQuestions([]);
        } else {
          const data = await qaApi.getPublicWall(targetUserId);
          setQuestions(data);
        }
      } else if (activeTab === 'inbox') {
        const data = await qaApi.getInbox('PENDING');
        setQuestions(data);
      } else if (activeTab === 'private') {
        const data = await qaApi.getInbox();
        setQuestions(data.filter((q) => q.status === 'ANSWERED' && !q.isPublic));
      } else if (activeTab === 'my-asked') {
        const data = await qaApi.getMyAsked();
        setQuestions(data);
      }
    } catch {
      setError('Failed to load questions. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [targetUserId, activeTab]);

  useEffect(() => {
    loadQuestions();
  }, [loadQuestions]);

  const handleCopyWallLink = () => {
    const url = `${window.location.origin}/wall/${targetUserId || user?.id}`;
    navigator.clipboard.writeText(url);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  const handleQuestionAsked = (newQ: QuestionResponse) => {
    setQuestions((prev) => [newQ, ...prev]);
  };

  const handleQuestionReplied = (updated: QuestionResponse) => {
    if (activeTab === 'inbox') {
      setQuestions((prev) => prev.filter((q) => q.id !== updated.id));
    } else {
      setQuestions((prev) => prev.map((q) => (q.id === updated.id ? updated : q)));
    }
  };

  const handleQuestionDeleted = (id: string) => {
    setQuestions((prev) => prev.filter((q) => q.id !== id));
  };

  return (
    <div className="min-h-screen py-6 px-4 sm:px-6 sm:py-8">
      <div className="mx-auto max-w-4xl space-y-6">

        {/* Wall Hero Header */}
        <div className="vw-card-clean relative overflow-hidden p-6 sm:p-8 animate-spring-in">
          <div className="pointer-events-none absolute -top-16 -right-16 h-52 w-52 rounded-full bg-gradient-to-br from-violet-500/15 via-fuchsia-500/15 to-transparent blur-3xl" />

          <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-tr from-indigo-600 via-violet-600 to-fuchsia-600 text-2xl font-black text-white shadow-lg shadow-violet-500/20">
                {isDirectWall ? wallAlias.charAt(0) : '❓'}
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="font-display text-xl sm:text-2xl font-extrabold text-vw-text">
                    {isDirectWall ? `${wallAlias}'s Q&A Wall` : 'Anonymous Q&A'}
                  </h1>
                  {isDirectWall && isOwner && (
                    <span className="rounded-full bg-violet-500/15 px-2.5 py-0.5 text-[10px] font-bold uppercase text-violet-600 dark:text-violet-300">
                      Your Wall
                    </span>
                  )}
                </div>
                <p className="mt-1 text-xs text-vw-textMuted flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                  100% Anonymous Questions · Public or Private Replies
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleCopyWallLink}
                className="vw-btn-secondary rounded-full px-4 py-2 text-xs"
              >
                <span className={copiedLink ? 'text-emerald-500 animate-pop' : ''}>{copiedLink ? '✓' : '🔗'}</span>
                <span>{copiedLink ? 'Link Copied!' : 'Share Wall Link'}</span>
              </button>

              <button
                type="button"
                onClick={() => setShowAskModal(true)}
                className="vw-btn-primary rounded-full px-5 py-2 text-xs"
              >
                <span>❓</span>
                <span>{isDirectWall ? `Ask ${wallAlias}` : 'Ask Community'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1 rounded-full border border-vw-border bg-vw-surface/80 p-1 backdrop-blur-md">
            <button
              type="button"
              onClick={() => setActiveTab('community')}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
                activeTab === 'community'
                  ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-sm'
                  : 'text-vw-textMuted hover:text-vw-text'
              }`}
            >
              🌐 Community Q&amp;A
            </button>

            {isDirectWall && (
              <button
                type="button"
                onClick={() => setActiveTab('public')}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
                  activeTab === 'public'
                    ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-sm'
                    : 'text-vw-textMuted hover:text-vw-text'
                }`}
              >
                👤 Wall Answers
              </button>
            )}

            {user && (
              <>
                <button
                  type="button"
                  onClick={() => setActiveTab('inbox')}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
                    activeTab === 'inbox'
                      ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-sm'
                      : 'text-vw-textMuted hover:text-vw-text'
                  }`}
                >
                  📥 Pending Inbox
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('private')}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
                    activeTab === 'private'
                      ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-sm'
                      : 'text-vw-textMuted hover:text-vw-text'
                  }`}
                >
                  🔒 Private Replies
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('my-asked')}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
                    activeTab === 'my-asked'
                      ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-sm'
                      : 'text-vw-textMuted hover:text-vw-text'
                  }`}
                >
                  📤 Asked by Me
                </button>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={loadQuestions}
            disabled={loading}
            className="flex items-center gap-1.5 rounded-full border border-vw-border bg-vw-surface/80 px-3.5 py-1.5 text-xs font-semibold text-vw-textMuted transition hover:border-violet-400/50 hover:text-violet-600 disabled:opacity-40 active:scale-95"
          >
            <svg className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            <span>Refresh</span>
          </button>
        </div>

        {/* Content Stream */}
        {loading ? (
          <SkeletonCard count={3} />
        ) : error ? (
          <div className="vw-card-clean border-rose-500/30 bg-rose-500/5 p-6 text-center text-xs text-rose-600 dark:text-rose-400">
            {error}
            <button onClick={loadQuestions} className="ml-2 font-bold underline">Retry</button>
          </div>
        ) : questions.length === 0 ? (
          <div className="vw-card-clean p-12 text-center animate-spring-in">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-3xl bg-violet-500/10 text-3xl animate-float">
              {activeTab === 'inbox' ? '📭' : activeTab === 'my-asked' ? '📤' : '❓'}
            </div>
            <p className="font-display text-base font-bold text-vw-text">
              {activeTab === 'inbox'
                ? 'Your inbox is empty'
                : activeTab === 'my-asked'
                ? "You haven't asked any questions yet"
                : activeTab === 'private'
                ? 'No private Q&As yet'
                : 'No questions here yet'}
            </p>
            <p className="mt-1 text-xs text-vw-textMuted max-w-sm mx-auto">
              {activeTab === 'inbox'
                ? 'Share your wall link to receive anonymous questions from anyone!'
                : activeTab === 'my-asked'
                ? 'Ask a question to any wall or post a question to the community.'
                : 'Be the first to ask a question anonymously.'}
            </p>
            <div className="mt-5 flex items-center justify-center">
              <button
                type="button"
                onClick={() => setShowAskModal(true)}
                className="vw-btn-primary rounded-full px-6 py-2.5 text-xs"
              >
                + Ask Question
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {questions.map((q, idx) => (
              <div
                key={q.id}
                className="stagger-enter"
                style={{ '--stagger-delay': `${Math.min(idx * 55, 350)}ms` } as React.CSSProperties}
              >
                <QuestionCard
                  question={q}
                  isOwner={isOwner || user?.id === q.targetUserId}
                  onReplyClick={(selected) => setReplyingQuestion(selected)}
                  onDelete={handleQuestionDeleted}
                />
              </div>
            ))}
          </div>
        )}
      </div>

      <AskQuestionModal
        isOpen={showAskModal}
        targetUserId={isDirectWall ? targetUserId : 'community'}
        targetAlias={isDirectWall ? wallAlias : 'the Community'}
        onClose={() => setShowAskModal(false)}
        onAsked={handleQuestionAsked}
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
