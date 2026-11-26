import type { AxiosError } from 'axios';
import { useCallback, useEffect, useState } from 'react';
import { feedApi } from '../api/feed';
import { qaApi } from '../api/qa';
import { reportsApi } from '../api/reports';
import { usersApi } from '../api/users';
import ConfessionCard from '../components/ConfessionCard';
import QuestionCard from '../components/QuestionCard';
import ReplyQuestionModal from '../components/ReplyQuestionModal';
import CreateConfessionModal, {
  getOwnedConfessionIds,
  removeOwnedConfession,
} from '../components/CreateConfessionModal';
import LoadingSpinner from '../components/LoadingSpinner';
import ReportModal from '../components/ReportModal';
import SkeletonCard from '../components/SkeletonCard';
import { useAuth } from '../context/AuthContext';
import type { ConfessionResponse, OwnedReport, QuestionResponse } from '../types';
import { useNavigate } from 'react-router-dom';
import { generateAnonName } from '../utils/generateAnonName';

const OWNED_REPORTS_KEY = 'vw_owned_reports';

function getOwnedReports(): OwnedReport[] {
  try {
    return JSON.parse(localStorage.getItem(OWNED_REPORTS_KEY) ?? '[]');
  } catch { return []; }
}

function removeOwnedReport(id: string) {
  const existing = getOwnedReports().filter((r) => r.id !== id);
  localStorage.setItem(OWNED_REPORTS_KEY, JSON.stringify(existing));
}

type Tab = 'my' | 'feed' | 'qa' | 'reports' | 'profile';
type QASubTab = 'inbox' | 'asked' | 'community';

export default function DashboardPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const anonName = user ? generateAnonName(user.id) : '';
  const [tab, setTab] = useState<Tab>('my');
  const [confessions, setConfessions] = useState<ConfessionResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [showReport, setShowReport] = useState(false);
  const [ownedIds, setOwnedIds] = useState<string[]>([]);
  const [ownedReports, setOwnedReports] = useState<OwnedReport[]>([]);
  const [reportsLoading, setReportsLoading] = useState(false);
  const [feedError, setFeedError] = useState('');
  const [reportActionError, setReportActionError] = useState('');
  const [accountError, setAccountError] = useState('');

  // Q&A state
  const [qaSubTab, setQaSubTab] = useState<QASubTab>('inbox');
  const [inboxQuestions, setInboxQuestions] = useState<QuestionResponse[]>([]);
  const [myAskedQuestions, setMyAskedQuestions] = useState<QuestionResponse[]>([]);
  const [communityQuestions, setCommunityQuestions] = useState<QuestionResponse[]>([]);
  const [qaLoading, setQaLoading] = useState(false);
  const [replyingQuestion, setReplyingQuestion] = useState<QuestionResponse | null>(null);

  // Profile edit state
  const [profileName, setProfileName] = useState(user?.username ?? '');
  const [profilePassword, setProfilePassword] = useState('');
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileMsg, setProfileMsg] = useState('');

  const loadFeed = useCallback(async () => {
    setLoading(true);
    setFeedError('');
    try {
      const data = await feedApi.getFeed();
      setConfessions(data ?? []);
      setOwnedIds(getOwnedConfessionIds());
    } catch {
      setFeedError('Failed to load feed. Please refresh the page.');
    } finally {
      setLoading(false);
    }
  }, []);

  const loadQuestions = useCallback(async () => {
    setQaLoading(true);
    try {
      const [inboxData, askedData, commData] = await Promise.allSettled([
        qaApi.getInbox(),
        qaApi.getMyAsked(),
        qaApi.getFeedQuestions(),
      ]);

      if (inboxData.status === 'fulfilled') {
        setInboxQuestions(inboxData.value ?? []);
      }
      if (askedData.status === 'fulfilled') {
        setMyAskedQuestions(askedData.value ?? []);
      }
      if (commData.status === 'fulfilled') {
        setCommunityQuestions(commData.value ?? []);
      }
    } catch {
      // ignore
    } finally {
      setQaLoading(false);
    }
  }, []);

  const loadReports = useCallback(async () => {
    setReportsLoading(true);
    try {
      const data = await reportsApi.list();
      const mapped: OwnedReport[] = data.map((r) => ({
        id: r.id,
        content: r.reportContent,
        createdAt: r.dateTime ?? new Date().toISOString(),
      }));
      setOwnedReports(mapped);
    } catch {
      setOwnedReports(getOwnedReports());
    } finally {
      setReportsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadFeed();
    loadQuestions();
  }, [loadFeed, loadQuestions]);

  useEffect(() => {
    if (tab === 'reports') loadReports();
    if (tab === 'qa') loadQuestions();
  }, [tab, loadReports, loadQuestions]);

  function handleUpdate(updated: ConfessionResponse) {
    setConfessions((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
  }

  function handleDelete(id: string) {
    setConfessions((prev) => prev.filter((c) => c.id !== id));
    removeOwnedConfession(id);
    setOwnedIds((prev) => prev.filter((i) => i !== id));
  }

  function handleCreated(c: ConfessionResponse) {
    setConfessions((prev) => [c, ...prev]);
    setOwnedIds((prev) => [c.id, ...prev]);
  }

  function handleQuestionReplied(updated: QuestionResponse) {
    setInboxQuestions((prev) => prev.map((q) => (q.id === updated.id ? updated : q)));
    setCommunityQuestions((prev) => prev.map((q) => (q.id === updated.id ? updated : q)));
    setMyAskedQuestions((prev) => prev.map((q) => (q.id === updated.id ? updated : q)));
  }

  function handleQuestionDeleted(id: string) {
    setInboxQuestions((prev) => prev.filter((q) => q.id !== id));
    setCommunityQuestions((prev) => prev.filter((q) => q.id !== id));
    setMyAskedQuestions((prev) => prev.filter((q) => q.id !== id));
  }

  async function handleDeleteReport(id: string) {
    setReportActionError('');
    try {
      await reportsApi.delete(id);
      removeOwnedReport(id);
      await loadReports();
    } catch (e: unknown) {
      const err = e as AxiosError<{ message?: string }>;
      setReportActionError(err?.response?.data?.message ?? 'Failed to withdraw report.');
    }
  }

  async function handleSaveProfile() {
    if (!profileName.trim()) return;
    setProfileSaving(true);
    setProfileMsg('');
    try {
      await usersApi.updateProfile({ name: profileName.trim(), password: profilePassword });
      setProfileMsg('Profile updated successfully.');
      setProfilePassword('');
    } catch (e: unknown) {
      const err = e as AxiosError<{ msg?: string }>;
      setProfileMsg(err?.response?.data?.msg ?? 'Update failed.');
    } finally {
      setProfileSaving(false);
    }
  }

  async function handleDeleteAccount() {
    if (!confirm('Permanently delete your account? This cannot be undone.')) return;
    setAccountError('');
    try {
      await usersApi.deleteAccount();
      await logout();
      navigate('/login');
    } catch {
      setAccountError('Failed to delete account. Please try again.');
    }
  }

  const myConfessions = confessions.filter((c) => ownedIds.includes(c.id));
  const allFeed = confessions;
  const pendingInboxCount = inboxQuestions.filter((q) => q.status === 'PENDING').length;

  const tabs: { key: Tab; label: string; badge?: number }[] = [
    { key: 'my', label: 'My Confessions' },
    { key: 'qa', label: 'My Q&A', badge: pendingInboxCount > 0 ? pendingInboxCount : undefined },
    { key: 'feed', label: 'All Feed' },
    { key: 'reports', label: 'My Reports' },
    { key: 'profile', label: 'Profile' },
  ];

  return (
    <div className="min-h-screen pb-16">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        {/* Header */}
        <div className="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 animate-spring-in">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-vw-text">Dashboard</h1>
            <p className="mt-1 text-sm text-vw-textMuted">Welcome back, <span className="text-violet-600 dark:text-violet-400 font-semibold">{anonName}</span></p>
          </div>
          <button
            onClick={() => setShowCreate(true)}
            className="vw-btn-primary rounded-full px-6 py-2.5 text-sm self-start sm:self-auto"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
            </svg>
            New Confession
          </button>
        </div>

        <div className="flex flex-col md:flex-row gap-7">
          {/* Sidebar Tabs */}
          <div className="w-full md:w-64 flex-shrink-0">
            <div className="vw-card-clean flex flex-col gap-1 p-2">
              {tabs.map((t) => (
                <button
                  key={t.key}
                  onClick={() => setTab(t.key)}
                  className={`flex items-center justify-between w-full rounded-2xl px-4 py-3 text-xs sm:text-sm font-semibold transition-all duration-200 ${
                    tab === t.key
                      ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-sm'
                      : 'text-vw-textMuted hover:bg-vw-muted/60 hover:text-vw-text'
                  }`}
                >
                  <span>{t.label}</span>
                  {t.badge !== undefined && (
                    <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      tab === t.key ? 'bg-white/20 text-white' : 'bg-violet-600 text-white'
                    }`}>
                      {t.badge}
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Tab Content */}
          <div className="flex-1 min-w-0">
            {feedError && (
              <div className="mb-6 rounded-2xl border border-rose-500/30 bg-rose-500/10 p-4 text-sm text-rose-500">
                {feedError}
              </div>
            )}
            
            {loading ? (
              <SkeletonCard count={3} />
            ) : (
              <div className="animate-spring-in">
                {tab === 'my' && (
                  <div className="space-y-4">
                    {myConfessions.length === 0 ? (
                      <div className="vw-card-clean p-12 text-center">
                        <div className="mb-4 flex justify-center">
                          <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-violet-500/10 animate-float">
                            <svg className="h-8 w-8 text-violet-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                            </svg>
                          </div>
                        </div>
                        <p className="mb-2 font-display text-lg font-bold text-vw-text">No confessions yet</p>
                        <p className="mb-6 text-xs text-vw-textMuted">You haven&apos;t posted anything to the wall.</p>
                        <button
                          onClick={() => setShowCreate(true)}
                          className="vw-btn-primary rounded-full px-6 py-2.5 text-xs"
                        >
                          Post your first confession
                        </button>
                      </div>
                    ) : (
                      myConfessions.map((c, idx) => (
                        <div key={c.id} className="stagger-enter" style={{ '--stagger-delay': `${Math.min(idx * 55, 300)}ms` } as React.CSSProperties}>
                          <ConfessionCard
                            confession={c}
                            isOwned
                            onUpdate={handleUpdate}
                            onDelete={handleDelete}
                          />
                        </div>
                      ))
                    )}
                  </div>
                )}

                {/* ── Q&A Tab ── */}
                {tab === 'qa' && (
                  <div className="space-y-5">
                    {/* Sub-tabs */}
                    <div className="flex items-center gap-2 border-b border-vw-border pb-3">
                      <button
                        type="button"
                        onClick={() => setQaSubTab('inbox')}
                        className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                          qaSubTab === 'inbox'
                            ? 'bg-violet-600 text-white'
                            : 'bg-vw-surface text-vw-textMuted hover:text-vw-text border border-vw-border'
                        }`}
                      >
                        📥 Inbox ({inboxQuestions.length})
                      </button>
                      <button
                        type="button"
                        onClick={() => setQaSubTab('asked')}
                        className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                          qaSubTab === 'asked'
                            ? 'bg-violet-600 text-white'
                            : 'bg-vw-surface text-vw-textMuted hover:text-vw-text border border-vw-border'
                        }`}
                      >
                        📤 Asked by Me ({myAskedQuestions.length})
                      </button>
                      <button
                        type="button"
                        onClick={() => setQaSubTab('community')}
                        className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                          qaSubTab === 'community'
                            ? 'bg-violet-600 text-white'
                            : 'bg-vw-surface text-vw-textMuted hover:text-vw-text border border-vw-border'
                        }`}
                      >
                        🌐 Community Q&A ({communityQuestions.length})
                      </button>
                    </div>

                    {qaLoading ? (
                      <LoadingSpinner />
                    ) : (
                      <div className="space-y-4">
                        {qaSubTab === 'inbox' && (
                          inboxQuestions.length === 0 ? (
                            <div className="rounded-2xl border border-vw-border bg-vw-card p-10 text-center text-vw-textMuted shadow-sm">
                              No questions in your inbox yet. Share your Q&A wall link to get questions!
                            </div>
                          ) : (
                            inboxQuestions.map((q) => (
                              <QuestionCard
                                key={q.id}
                                question={q}
                                isOwner={true}
                                onReplyClick={(selected) => setReplyingQuestion(selected)}
                                onDelete={handleQuestionDeleted}
                              />
                            ))
                          )
                        )}

                        {qaSubTab === 'asked' && (
                          myAskedQuestions.length === 0 ? (
                            <div className="rounded-2xl border border-vw-border bg-vw-card p-10 text-center text-vw-textMuted shadow-sm">
                              You haven't asked any questions to other walls yet.
                            </div>
                          ) : (
                            myAskedQuestions.map((q) => (
                              <QuestionCard
                                key={q.id}
                                question={q}
                                isOwner={false}
                                onDelete={handleQuestionDeleted}
                              />
                            ))
                          )
                        )}

                        {qaSubTab === 'community' && (
                          communityQuestions.length === 0 ? (
                            <div className="rounded-2xl border border-vw-border bg-vw-card p-10 text-center text-vw-textMuted shadow-sm">
                              No community questions yet. Be the first to ask on the Live Wall!
                            </div>
                          ) : (
                            communityQuestions.map((q) => (
                              <QuestionCard
                                key={q.id}
                                question={q}
                                isOwner={user?.id === q.targetUserId}
                                onReplyClick={(selected) => setReplyingQuestion(selected)}
                                onDelete={handleQuestionDeleted}
                              />
                            ))
                          )
                        )}
                      </div>
                    )}
                  </div>
                )}

                {tab === 'feed' && (
                  <div className="space-y-4">
                    {allFeed.length === 0 ? (
                      <div className="rounded-2xl border border-vw-border bg-vw-card p-12 text-center text-gray-500 shadow-sm">
                        No confessions in the feed yet.
                      </div>
                    ) : (
                      allFeed.map((c) => (
                        <ConfessionCard
                          key={c.id}
                          confession={c}
                          isOwned={ownedIds.includes(c.id)}
                          onUpdate={handleUpdate}
                          onDelete={handleDelete}
                        />
                      ))
                    )}
                  </div>
                )}

                {tab === 'reports' && (
                  <div className="space-y-4">
                    <div className="flex justify-end mb-6">
                      <button
                        onClick={() => setShowReport(true)}
                        className="flex items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-5 py-2.5 text-sm font-medium text-amber-700 transition hover:border-amber-300"
                      >
                        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                            d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                        </svg>
                        New Report
                      </button>
                    </div>

                    {reportActionError && (
                      <div className="mb-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-600">
                        {reportActionError}
                      </div>
                    )}
                    {reportsLoading ? (
                      <LoadingSpinner />
                    ) : ownedReports.length === 0 ? (
                      <div className="rounded-2xl border border-vw-border bg-vw-card p-12 text-center shadow-sm">
                        <div className="mb-4 flex justify-center">
                          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-amber-50">
                            <svg className="h-8 w-8 text-amber-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                          </div>
                        </div>
                        <p className="text-lg font-medium text-gray-900">No reports submitted</p>
                        <p className="mt-2 text-sm text-gray-500">You haven't submitted any reports yet.</p>
                      </div>
                    ) : (
                      ownedReports.map((r) => (
                        <div key={r.id} className="rounded-2xl border border-vw-border bg-vw-card p-5 shadow-sm">
                          <div className="flex items-start justify-between gap-4">
                            <div className="flex-1">
                              <p className="text-sm text-gray-900 leading-relaxed line-clamp-3">{r.content}</p>
                              <p className="mt-3 text-xs font-medium text-gray-500">
                                {new Date(r.createdAt).toLocaleDateString()}
                              </p>
                            </div>
                            <button
                              onClick={() => handleDeleteReport(r.id)}
                              className="rounded-lg px-3 py-1.5 text-xs font-medium text-red-600 transition hover:bg-red-50"
                            >
                              Withdraw
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                )}

                {tab === 'profile' && (
                  <div className="space-y-6">
                    <div className="rounded-2xl border border-vw-border bg-vw-card p-8 shadow-sm">
                      <h3 className="mb-6 text-lg font-bold text-gray-900">Update Profile</h3>
                      <div className="max-w-md space-y-5">
                        <div>
                          <label className="mb-2 block text-sm font-medium text-gray-700">Username</label>
                          <input
                            type="text"
                            value={profileName}
                            onChange={(e) => setProfileName(e.target.value)}
                            className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm text-gray-900 focus:border-violet-500 focus:outline-none focus:ring-1 focus:ring-violet-500"
                          />
                        </div>
                        <div>
                          <label className="mb-2 block text-sm font-medium text-gray-700">New Password</label>
                          <input
                            type="password"
                            value={profilePassword}
                            onChange={(e) => setProfilePassword(e.target.value)}
                            placeholder="Leave blank to keep current"
                            className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-sm text-gray-900 placeholder-gray-400 focus:border-violet-500 focus:outline-none focus:ring-1 focus:ring-violet-500"
                          />
                        </div>
                        {profileMsg && (
                          <div className={`rounded-xl p-3 text-sm font-medium ${profileMsg.includes('success') ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
                            {profileMsg}
                          </div>
                        )}
                        <button
                          onClick={handleSaveProfile}
                          disabled={profileSaving}
                          className="w-full md:w-auto rounded-xl bg-violet-600 px-6 py-3 text-sm font-medium text-white shadow-md transition hover:bg-violet-700 disabled:opacity-50"
                        >
                          {profileSaving ? 'Saving…' : 'Save Changes'}
                        </button>
                      </div>
                    </div>

                    <div className="rounded-2xl border border-red-200 bg-white p-8 shadow-sm">
                      <h3 className="mb-2 text-lg font-bold text-red-600">Danger Zone</h3>
                      <p className="mb-6 text-sm text-gray-600">
                        Permanently delete your account. All confessions will be removed. This cannot be undone.
                      </p>
                      {accountError && (
                        <p className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-600">{accountError}</p>
                      )}
                      <button
                        onClick={handleDeleteAccount}
                        className="rounded-xl border-2 border-red-100 bg-red-50 px-6 py-2.5 text-sm font-bold text-red-600 transition hover:border-red-200 hover:bg-red-100"
                      >
                        Delete Account
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {showCreate && (
        <CreateConfessionModal
          onClose={() => setShowCreate(false)}
          onCreated={handleCreated}
        />
      )}

      {showReport && (
        <ReportModal onClose={() => {
          setShowReport(false);
          loadReports();
        }} />
      )}

      {/* Reply Question Modal */}
      <ReplyQuestionModal
        isOpen={!!replyingQuestion}
        question={replyingQuestion}
        onClose={() => setReplyingQuestion(null)}
        onReplied={handleQuestionReplied}
      />
    </div>
  );
}
