import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { adminApi } from '../api/admin';
import AmbientBackground from '../components/AmbientBackground';
import LoadingSpinner from '../components/LoadingSpinner';
import { LogoMark } from '../components/Logo';
import SkeletonCard from '../components/SkeletonCard';
import ThemeToggle from '../components/ThemeToggle';
import { useAuth } from '../context/AuthContext';
import type {
  AiStatusResponse,
  ReportResponse,
  SystemLogResponse,
  UsersRequested,
  UsersResponse,
} from '../types';
import { generateAnonName, getAvatarGradient } from '../utils/generateAnonName';

type Tab = 'overview' | 'pending' | 'reports' | 'logs' | 'ai' | 'users' | 'profile';

const STATUS_COLOR: Record<string, string> = {
  PENDING:   'text-amber-600 dark:text-amber-400 bg-amber-500/10 border-amber-500/30',
  RESOLVED:  'text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border-emerald-500/30',
  DISMISSED: 'text-vw-textMuted bg-vw-muted border-vw-border',
  REJECTED:  'text-rose-600 dark:text-rose-400 bg-rose-500/10 border-rose-500/30',
};

const LOG_LEVEL_COLOR: Record<string, string> = {
  ERROR:    'text-rose-600 dark:text-rose-400 bg-rose-500/10 border-rose-500/30',
  CRITICAL: 'text-rose-600 dark:text-rose-400 bg-rose-500/15 border-rose-500/50',
  WARN:     'text-amber-600 dark:text-amber-400 bg-amber-500/10 border-amber-500/30',
  INFO:     'text-blue-600 dark:text-blue-400 bg-blue-500/10 border-blue-500/30',
};

export default function AdminPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const anonName = user ? generateAnonName(user.id) : '';
  const avatarGradient = user ? getAvatarGradient(user.id) : 'from-indigo-600 to-violet-600';

  const [tab, setTab] = useState<Tab>('overview');

  // Data
  const [users, setUsers]                   = useState<UsersResponse[]>([]);
  const [reports, setReports]               = useState<ReportResponse[]>([]);
  const [pendingReports, setPendingReports] = useState<ReportResponse[]>([]);
  const [logs, setLogs]                     = useState<SystemLogResponse[]>([]);
  const [aiStatus, setAiStatus]             = useState<AiStatusResponse | null>(null);

  // Loading states
  const [usersLoading, setUsersLoading]     = useState(false);
  const [reportsLoading, setReportsLoading] = useState(false);
  const [logsLoading, setLogsLoading]       = useState(false);
  const [aiLoading, setAiLoading]           = useState(false);
  const [testingAi, setTestingAi]           = useState(false);
  const [testAiMsg, setTestAiMsg]           = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [resolving, setResolving]           = useState<string | null>(null);
  const [clearingLogs, setClearingLogs]     = useState(false);

  // Logs filters and expand
  const [logSearch, setLogSearch]           = useState('');
  const [logFilter, setLogFilter]           = useState<'ALL' | '5XX' | '422' | '503' | '4XX' | 'CLIENT'>('ALL');
  const [expandedLogId, setExpandedLogId]   = useState<string | null>(null);
  const [copiedTraceId, setCopiedTraceId]   = useState<string | null>(null);

  // Create admin form
  const [newAdmin, setNewAdmin]             = useState<UsersRequested>({ name: '', password: '' });
  const [adminMsg, setAdminMsg]             = useState('');

  // Profile form
  const [profileName, setProfileName]       = useState(user?.username ?? '');
  const [profilePassword, setProfilePassword] = useState('');
  const [profileSaving, setProfileSaving]   = useState(false);
  const [profileMsg, setProfileMsg]         = useState('');

  // User moderation
  const [userSearch, setUserSearch]           = useState('');
  const [userFilter, setUserFilter]           = useState<'ALL' | 'ACTIVE' | 'BANNED'>('ALL');
  const [userActionMsg, setUserActionMsg]     = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);

  // ── Loaders ────────────────────────────────────────────────────────────────
  const loadUsers = useCallback(async () => {
    setUsersLoading(true);
    try { setUsers(await adminApi.getAllUsers()); }
    catch { /* ignore */ }
    finally { setUsersLoading(false); }
  }, []);

  const loadReports = useCallback(async () => {
    setReportsLoading(true);
    try {
      const [all, pending] = await Promise.all([
        adminApi.getAllReports(),
        adminApi.getPendingReports(),
      ]);
      setReports(all);
      setPendingReports(pending);
    } catch { /* ignore */ }
    finally { setReportsLoading(false); }
  }, []);

  const loadLogs = useCallback(async () => {
    setLogsLoading(true);
    try {
      const res = await adminApi.getLogs();
      setLogs(res);
    } catch { /* ignore */ }
    finally { setLogsLoading(false); }
  }, []);

  const loadAiStatus = useCallback(async () => {
    setAiLoading(true);
    try {
      const res = await adminApi.getAiStatus();
      setAiStatus(res);
    } catch { /* ignore */ }
    finally { setAiLoading(false); }
  }, []);

  useEffect(() => {
    loadReports();
    loadUsers();
    loadLogs();
    loadAiStatus();
  }, [loadReports, loadUsers, loadLogs, loadAiStatus]);

  useEffect(() => {
    if (tab === 'users') loadUsers();
    if (tab === 'reports' || tab === 'pending' || tab === 'overview') loadReports();
    if (tab === 'logs' || tab === 'overview') loadLogs();
    if (tab === 'ai' || tab === 'overview') loadAiStatus();
  }, [tab, loadUsers, loadReports, loadLogs, loadAiStatus]);

  // ── Actions ────────────────────────────────────────────────────────────────
  async function handleCreateAdmin() {
    if (!newAdmin.name || !newAdmin.password) return;
    setAdminMsg('');
    try {
      await adminApi.createAdmin(newAdmin);
      setAdminMsg('Admin account created successfully.');
      setNewAdmin({ name: '', password: '' });
      loadUsers();
    } catch (e: unknown) {
      const err = e as { response?: { data?: { msg?: string } } };
      setAdminMsg(err?.response?.data?.msg ?? 'Failed to create admin');
    }
  }

  async function handleResolve(id: string, status: string) {
    setResolving(id);
    try {
      await adminApi.resolveReport(id, status);
      await loadReports();
    } catch { /* ignore */ }
    finally { setResolving(null); }
  }

  async function handleClearLogs() {
    if (!confirm('Are you sure you want to clear all error logs?')) return;
    setClearingLogs(true);
    try {
      await adminApi.clearLogs();
      setLogs([]);
    } catch { /* ignore */ }
    finally { setClearingLogs(false); }
  }

  async function handleTestAi() {
    setTestingAi(true);
    setTestAiMsg(null);
    try {
      const res = await adminApi.testAiConnection();
      setAiStatus(res);
      if (res.status === 'HEALTHY') {
        setTestAiMsg({
          type: 'ok',
          text: `AI Connection Healthy! Ping response: ${res.latencyMs ?? 0}ms (${res.provider} / ${res.model})`,
        });
      } else {
        setTestAiMsg({
          type: 'err',
          text: `AI Test Failed (${res.status}): ${res.lastError ?? res.message}`,
        });
      }
    } catch (e: unknown) {
      const err = e as { message?: string; response?: { data?: { message?: string } } };
      setTestAiMsg({
        type: 'err',
        text: err.response?.data?.message || err.message || 'AI connection ping failed',
      });
    } finally {
      setTestingAi(false);
    }
  }

  async function handleSaveProfile() {
    if (!profileName.trim()) return;
    setProfileSaving(true);
    setProfileMsg('');
    try {
      await adminApi.updateAdminProfile({ name: profileName.trim(), password: profilePassword });
      setProfileMsg('Profile updated.');
      setProfilePassword('');
    } catch (e: unknown) {
      const err = e as { response?: { data?: { msg?: string } } };
      setProfileMsg(err?.response?.data?.msg ?? 'Update failed.');
    } finally { setProfileSaving(false); }
  }

  async function handleDeleteAdminAccount() {
    if (!confirm('Permanently delete this admin account?')) return;
    try {
      await adminApi.deleteAdminAccount();
      await logout();
      navigate('/login');
    } catch { /* ignore */ }
  }

  async function handleUnbanUser(userId: string) {
    setActionLoadingId(userId);
    setUserActionMsg(null);
    try {
      const updated = await adminApi.unbanUser(userId, 100);
      setUsers((prev) => prev.map((u) => (u.id === userId ? updated : u)));
      setUserActionMsg({
        type: 'ok',
        text: `User @${updated.name} successfully unbanned! 100 points restored.`,
      });
    } catch (e: unknown) {
      const err = e as { response?: { data?: { msg?: string } } };
      setUserActionMsg({
        type: 'err',
        text: err?.response?.data?.msg ?? 'Failed to unban user.',
      });
    } finally {
      setActionLoadingId(null);
    }
  }

  async function handleBanUser(userId: string) {
    const reason = prompt('Reason for suspension:', 'Violation of community safety guidelines');
    if (!reason) return;
    setActionLoadingId(userId);
    setUserActionMsg(null);
    try {
      const updated = await adminApi.banUser(userId, reason);
      setUsers((prev) => prev.map((u) => (u.id === userId ? updated : u)));
      setUserActionMsg({
        type: 'ok',
        text: `User @${updated.name} has been suspended.`,
      });
    } catch (e: unknown) {
      const err = e as { response?: { data?: { msg?: string } } };
      setUserActionMsg({
        type: 'err',
        text: err?.response?.data?.msg ?? 'Failed to ban user.',
      });
    } finally {
      setActionLoadingId(null);
    }
  }

  async function handleAdjustPoints(userId: string, currentPoints: number) {
    const input = prompt('Enter new reputation points for this user:', String(currentPoints));
    if (input === null) return;
    const pts = parseInt(input, 10);
    if (isNaN(pts)) {
      alert('Please enter a valid numeric value.');
      return;
    }
    setActionLoadingId(userId);
    setUserActionMsg(null);
    try {
      const updated = await adminApi.adjustUserPoints(userId, pts);
      setUsers((prev) => prev.map((u) => (u.id === userId ? updated : u)));
      setUserActionMsg({
        type: 'ok',
        text: `User @${updated.name} points updated to ${pts} pts.`,
      });
    } catch (e: unknown) {
      const err = e as { response?: { data?: { msg?: string } } };
      setUserActionMsg({
        type: 'err',
        text: err?.response?.data?.msg ?? 'Failed to update user points.',
      });
    } finally {
      setActionLoadingId(null);
    }
  }

  // ── Filtered Data ──────────────────────────────────────────────────────────
  const filteredLogs = logs.filter((log) => {
    if (logSearch.trim()) {
      const q = logSearch.toLowerCase();
      const match =
        log.message.toLowerCase().includes(q) ||
        log.endpoint.toLowerCase().includes(q) ||
        (log.userAlias && log.userAlias.toLowerCase().includes(q)) ||
        (log.userId && log.userId.toLowerCase().includes(q)) ||
        (log.details && log.details.toLowerCase().includes(q));
      if (!match) return false;
    }

    if (logFilter === '5XX') return log.statusCode && log.statusCode >= 500 && log.statusCode !== 503;
    if (logFilter === '503') return log.statusCode === 503;
    if (logFilter === '422') return log.statusCode === 422;
    if (logFilter === '4XX') return log.statusCode && log.statusCode >= 400 && log.statusCode < 500 && log.statusCode !== 422;
    if (logFilter === 'CLIENT') return log.source === 'CLIENT';
    return true;
  });

  const errorCount = logs.filter((l) => l.level === 'ERROR' || (l.statusCode && l.statusCode >= 500)).length;
  const isAiDown = aiStatus && (aiStatus.status === 'OFFLINE' || aiStatus.status === 'DEGRADED');
  const bannedCount = users.filter((u) => u.banned).length;

  const filteredUsers = users.filter((u) => {
    if (userSearch.trim()) {
      const q = userSearch.toLowerCase();
      const match =
        u.name.toLowerCase().includes(q) ||
        u.id.toLowerCase().includes(q) ||
        (u.banReason && u.banReason.toLowerCase().includes(q));
      if (!match) return false;
    }
    if (userFilter === 'ACTIVE') return !u.banned;
    if (userFilter === 'BANNED') return !!u.banned;
    return true;
  });

  // ── Nav Config ─────────────────────────────────────────────────────────────
  const navItems: { key: Tab; label: string; subtitle: string; icon: React.ReactNode; badge?: number; alertDot?: boolean }[] = [
    {
      key: 'overview',
      label: 'Overview',
      subtitle: 'Real-time platform health, telemetry, and moderation snapshot',
      icon: (
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
            d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
        </svg>
      ),
    },
    {
      key: 'logs',
      label: 'Error Logs',
      subtitle: 'Live stream of API faults, moderation rejections, and client exceptions',
      badge: errorCount > 0 ? errorCount : undefined,
      icon: (
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
            d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
        </svg>
      ),
    },
    {
      key: 'ai',
      label: 'AI Diagnostics',
      subtitle: 'Groq LPU inference uptime, latency pings, and safeguard fallback status',
      alertDot: isAiDown ?? false,
      icon: (
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
            d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
        </svg>
      ),
    },
    {
      key: 'pending',
      label: 'Pending Reports',
      subtitle: 'Abuse flags awaiting moderator review and resolution',
      badge: pendingReports.length || undefined,
      icon: (
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
            d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
        </svg>
      ),
    },
    {
      key: 'reports',
      label: 'All Reports',
      subtitle: 'Complete audit history of community reports and moderation outcomes',
      icon: (
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
            d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
      ),
    },
    {
      key: 'users',
      label: 'Users & Bans',
      subtitle: 'Manage user reputation points, suspensions, unbans, and admin roles',
      badge: bannedCount > 0 ? bannedCount : undefined,
      icon: (
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
            d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
      ),
    },
    {
      key: 'profile',
      label: 'Admin Settings',
      subtitle: 'Update administrator credentials and security preferences',
      icon: (
        <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
            d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
      ),
    },
  ];

  const activeNav = navItems.find((n) => n.key === tab) ?? navItems[0];

  function refreshAll() {
    loadReports();
    loadUsers();
    loadLogs();
    loadAiStatus();
  }

  return (
    <div className="relative flex min-h-screen bg-vw-bg text-vw-text overflow-x-clip">
      <AmbientBackground />

      {/* ── Glass Sidebar (Desktop) ──────────────────────────────────────────── */}
      <aside className="sticky top-0 hidden h-screen w-68 w-[264px] shrink-0 flex-col border-r border-vw-border/80 bg-vw-surface/80 backdrop-blur-2xl lg:flex">
        {/* Brand Header */}
        <div className="flex items-center justify-between border-b border-vw-border/70 px-5 py-5">
          <Link to="/" className="group flex items-center gap-2.5 focus:outline-none">
            <LogoMark className="h-9 w-9" />
            <div>
              <span className="font-display block bg-gradient-to-r from-indigo-600 via-violet-600 to-pink-500 bg-clip-text text-base font-black tracking-tight text-transparent dark:from-indigo-400 dark:via-violet-400 dark:to-pink-400">
                VibeWall
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-rose-500/10 border border-rose-500/25 px-2 py-0.2 text-[9px] font-bold uppercase tracking-widest text-rose-500">
                Command Center
              </span>
            </div>
          </Link>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 space-y-1 overflow-y-auto px-3.5 py-4">
          {navItems.map((item) => {
            const isActive = tab === item.key;
            return (
              <button
                key={item.key}
                onClick={() => setTab(item.key)}
                className={`group flex w-full items-center gap-3 rounded-2xl px-3.5 py-2.5 text-xs font-semibold transition-all duration-200 active:scale-[0.98] ${
                  isActive
                    ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-md shadow-violet-500/20'
                    : 'text-vw-textMuted hover:bg-vw-muted/60 hover:text-vw-text'
                }`}
              >
                <span className={isActive ? 'text-white' : 'text-vw-textMuted group-hover:text-violet-500 transition-colors'}>
                  {item.icon}
                </span>
                <span className="flex-1 text-left">{item.label}</span>
                {item.alertDot && (
                  <span
                    className={`h-2 w-2 rounded-full animate-pulse ${isActive ? 'bg-white' : 'bg-rose-500'}`}
                    title="AI Service Degraded/Offline"
                  />
                )}
                {item.badge ? (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold tabular-nums ${
                      isActive ? 'bg-white/20 text-white' : 'bg-rose-500 text-white'
                    }`}
                  >
                    {item.badge}
                  </span>
                ) : null}
              </button>
            );
          })}
        </nav>

        {/* Sidebar Live AI Status Widget */}
        <div className="mx-3.5 mb-3 rounded-2xl border border-vw-border/80 bg-vw-card/80 p-3.5 shadow-2xs">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-wider text-vw-textMuted">
              AI Safeguard
            </span>
            <span className="relative flex h-2 w-2">
              {aiStatus?.status === 'HEALTHY' && (
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              )}
              <span
                className={`relative inline-flex h-2 w-2 rounded-full ${
                  aiStatus?.status === 'HEALTHY'
                    ? 'bg-emerald-500'
                    : aiStatus?.status === 'DEGRADED' || aiStatus?.status === 'OFFLINE'
                    ? 'bg-rose-500 animate-pulse'
                    : 'bg-slate-400'
                }`}
              />
            </span>
          </div>
          <p className="mt-1.5 font-display text-xs font-bold text-vw-text truncate">
            {aiStatus?.status ?? 'CHECKING…'}
          </p>
          <p className="text-[11px] text-vw-textMuted truncate">
            {aiStatus?.provider ?? 'Provider unavailable'}
            {aiStatus?.latencyMs != null ? ` · ${aiStatus.latencyMs}ms` : ''}
          </p>
        </div>

        {/* Admin Identity Footer */}
        <div className="border-t border-vw-border/70 p-4">
          <div className="flex items-center gap-3 rounded-2xl bg-vw-muted/40 p-2.5">
            <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${avatarGradient} text-xs font-extrabold text-white shadow-xs`}>
              {anonName[0] || 'A'}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-xs font-bold text-vw-text">{anonName}</p>
              <p className="text-[10px] font-semibold text-rose-500">Administrator</p>
            </div>
          </div>
          <button
            onClick={async () => { await logout(); navigate('/login'); }}
            className="mt-2.5 flex w-full items-center justify-center gap-1.5 rounded-xl border border-vw-border bg-vw-surface/80 py-2 text-xs font-semibold text-vw-textMuted transition hover:border-rose-500/40 hover:bg-rose-500/10 hover:text-rose-500 active:scale-[0.98]"
          >
            <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            <span>Sign out</span>
          </button>
        </div>
      </aside>

      {/* ── Main Content Area ────────────────────────────────────────────────── */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Sticky Frosted Header */}
        <header className="sticky top-0 z-30 border-b border-vw-border/80 bg-vw-surface/80 px-4 py-3.5 sm:px-6 backdrop-blur-2xl">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="lg:hidden">
                <LogoMark className="h-8 w-8" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="font-display text-lg sm:text-xl font-extrabold text-vw-text tracking-tight">
                    {activeNav.label}
                  </h1>
                  <span className="rounded-full border border-rose-500/30 bg-rose-500/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-rose-500">
                    Admin
                  </span>
                </div>
                <p className="hidden sm:block text-xs text-vw-textMuted">
                  {activeNav.subtitle}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={refreshAll}
                title="Refresh all admin telemetry"
                className="vw-btn-secondary rounded-full px-3.5 py-1.5 text-xs"
              >
                <svg
                  className={`h-3.5 w-3.5 ${reportsLoading || usersLoading || logsLoading || aiLoading ? 'animate-spin' : ''}`}
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                    d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
                <span className="hidden sm:inline">Sync</span>
              </button>

              <Link
                to="/"
                className="vw-btn-secondary rounded-full px-3.5 py-1.5 text-xs"
              >
                <span>Live Wall</span>
                <span>↗</span>
              </Link>

              <ThemeToggle />

              <button
                type="button"
                onClick={async () => { await logout(); navigate('/login'); }}
                className="lg:hidden rounded-full border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 text-xs font-semibold text-rose-500"
              >
                Sign out
              </button>
            </div>
          </div>

          {/* Mobile Tab Bar */}
          <div className="mt-3 flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5 lg:hidden">
            {navItems.map((item) => {
              const isActive = tab === item.key;
              return (
                <button
                  key={item.key}
                  onClick={() => setTab(item.key)}
                  className={`relative flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                    isActive
                      ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-sm'
                      : 'border border-vw-border bg-vw-card text-vw-textMuted'
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                  {item.badge ? (
                    <span className={`rounded-full px-1.5 py-0.2 text-[9px] font-bold ${isActive ? 'bg-white/25 text-white' : 'bg-rose-500 text-white'}`}>
                      {item.badge}
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto">

          {/* ── Overview Tab ─────────────────────────────────────────────────── */}
          {tab === 'overview' && (
            <div className="space-y-6 animate-spring-in">
              {/* AI Engine Hero Card */}
              <div
                className={`vw-card-clean relative overflow-hidden p-5 sm:p-6 ${
                  aiStatus?.status === 'HEALTHY'
                    ? 'border-emerald-500/25'
                    : aiStatus?.status === 'DEGRADED' || aiStatus?.status === 'OFFLINE'
                    ? 'border-rose-500/35 bg-rose-500/[0.04]'
                    : ''
                }`}
              >
                <div
                  className={`pointer-events-none absolute -top-20 -right-20 h-52 w-52 rounded-full blur-3xl ${
                    aiStatus?.status === 'HEALTHY'
                      ? 'bg-emerald-500/15'
                      : isAiDown
                      ? 'bg-rose-500/15'
                      : 'bg-violet-500/10'
                  }`}
                />

                <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-start gap-4">
                    <div
                      className={`mt-0.5 flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border ${
                        aiStatus?.status === 'HEALTHY'
                          ? 'border-emerald-500/30 bg-emerald-500/15 text-emerald-500'
                          : isAiDown
                          ? 'border-rose-500/30 bg-rose-500/15 text-rose-500'
                          : 'border-vw-border bg-vw-muted text-vw-textMuted'
                      }`}
                    >
                      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                          d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                      </svg>
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="font-display text-sm sm:text-base font-bold text-vw-text">
                          AI Engine Status:{' '}
                          <span
                            className={
                              aiStatus?.status === 'HEALTHY'
                                ? 'text-emerald-500'
                                : isAiDown
                                ? 'text-rose-500'
                                : 'text-vw-textMuted'
                            }
                          >
                            {aiStatus?.status ?? 'Connecting…'}
                          </span>
                        </h2>
                        {aiStatus?.activeFallback && (
                          <span className="rounded-full bg-amber-500/15 border border-amber-500/30 px-2.5 py-0.5 text-[10px] font-bold text-amber-500">
                            Fallback Active
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-xs text-vw-textMuted">
                        Provider: <strong className="text-vw-text">{aiStatus?.provider || 'Unknown'}</strong>
                        {aiStatus?.model && <span className="font-mono text-[11px]"> ({aiStatus.model})</span>}
                        {aiStatus?.latencyMs != null && (
                          <span className="ml-2 inline-flex items-center rounded-full bg-violet-500/10 px-2 py-0.5 font-mono text-[11px] font-semibold text-violet-600 dark:text-violet-400">
                            ⚡ {aiStatus.latencyMs}ms
                          </span>
                        )}
                      </p>
                      {aiStatus?.lastError && (
                        <p className="mt-1.5 text-xs text-rose-500 font-mono line-clamp-1">
                          ⚠️ {aiStatus.lastError}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-start sm:self-center">
                    <button
                      onClick={handleTestAi}
                      disabled={testingAi}
                      className="vw-btn-secondary rounded-full px-4 py-2 text-xs"
                    >
                      {testingAi ? 'Testing…' : '⚡ Ping Test'}
                    </button>
                    <button
                      onClick={() => setTab('ai')}
                      className="vw-btn-primary rounded-full px-4 py-2 text-xs"
                    >
                      Diagnostics →
                    </button>
                  </div>
                </div>

                {testAiMsg && (
                  <div
                    className={`mt-4 rounded-2xl px-4 py-2.5 text-xs font-mono border animate-fade-in ${
                      testAiMsg.type === 'ok'
                        ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/25'
                        : 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/25'
                    }`}
                  >
                    {testAiMsg.text}
                  </div>
                )}
              </div>

              {/* KPI Bento Row */}
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <StatCard
                  label="Total Registered Users"
                  value={usersLoading ? '…' : String(users.length)}
                  sub={`${bannedCount} banned`}
                  delay={0}
                  onClick={() => setTab('users')}
                  icon={
                    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                        d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                  }
                  color="violet"
                />
                <StatCard
                  label="Total Abuse Reports"
                  value={reportsLoading ? '…' : String(reports.length)}
                  sub="All logged flags"
                  delay={60}
                  onClick={() => setTab('reports')}
                  icon={
                    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                        d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  }
                  color="blue"
                />
                <StatCard
                  label="Pending Review"
                  value={reportsLoading ? '…' : String(pendingReports.length)}
                  sub={pendingReports.length > 0 ? 'Action needed' : 'Queue clear'}
                  delay={120}
                  onClick={() => setTab('pending')}
                  icon={
                    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                        d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                    </svg>
                  }
                  color="amber"
                  highlight={pendingReports.length > 0}
                />
                <StatCard
                  label="System Error Logs"
                  value={logsLoading ? '…' : String(logs.length)}
                  sub={`${errorCount} critical / 5xx`}
                  delay={180}
                  onClick={() => setTab('logs')}
                  icon={
                    <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                        d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  }
                  color="red"
                  highlight={errorCount > 0}
                />
              </div>

              {/* Live Error Feed Snapshot */}
              <div className="vw-card-clean p-5 sm:p-6">
                <div className="mb-4 flex items-center justify-between">
                  <div>
                    <h2 className="font-display text-sm font-bold text-vw-text">
                      Live Error Feed ({logs.length} logged)
                    </h2>
                    <p className="text-xs text-vw-textMuted">
                      Recent runtime exceptions encountered while browsing or posting
                    </p>
                  </div>
                  <button
                    onClick={() => setTab('logs')}
                    className="rounded-full bg-violet-500/10 px-3 py-1 text-xs font-semibold text-violet-600 dark:text-violet-400 transition hover:bg-violet-500/20"
                  >
                    View all logs →
                  </button>
                </div>

                {logsLoading ? (
                  <LoadingSpinner />
                ) : logs.length === 0 ? (
                  <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/5 px-6 py-8 text-center">
                    <p className="font-display text-sm font-bold text-emerald-500">Zero System Errors</p>
                    <p className="mt-1 text-xs text-vw-textMuted">No runtime errors or client exceptions reported.</p>
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {logs.slice(0, 4).map((log) => (
                      <div
                        key={log.id}
                        className="flex flex-col gap-2 rounded-2xl border border-vw-border/80 bg-vw-surface/70 p-3.5 sm:flex-row sm:items-center sm:justify-between transition hover:border-violet-400/40"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span
                              className={`shrink-0 rounded-lg border px-2 py-0.5 text-[11px] font-mono font-bold ${
                                log.statusCode && log.statusCode >= 500
                                  ? 'border-rose-500/30 bg-rose-500/10 text-rose-500'
                                  : 'border-amber-500/30 bg-amber-500/10 text-amber-500'
                              }`}
                            >
                              {log.statusCode ?? log.level}
                            </span>
                            <span className="truncate font-mono text-xs font-semibold text-vw-text">
                              {log.endpoint}
                            </span>
                            {log.userAlias && (
                              <span className="rounded-full bg-violet-500/10 px-2 py-0.5 text-[10px] font-semibold text-violet-600 dark:text-violet-400">
                                @{log.userAlias}
                              </span>
                            )}
                          </div>
                          <p className="mt-1 text-xs text-vw-textMuted line-clamp-1">{log.message}</p>
                        </div>
                        <span className="shrink-0 text-[11px] text-vw-textMuted font-mono">
                          {new Date(log.timestamp).toLocaleTimeString()}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Pending Attention Queue */}
              {pendingReports.length > 0 && (
                <div className="vw-card-clean border-amber-500/30 bg-amber-500/[0.04] p-5 sm:p-6">
                  <div className="mb-4 flex items-center justify-between">
                    <h2 className="font-display text-sm font-bold text-amber-600 dark:text-amber-400">
                      Needs Attention — {pendingReports.length} pending
                    </h2>
                    <button
                      onClick={() => setTab('pending')}
                      className="rounded-full bg-amber-500/15 px-3 py-1 text-xs font-semibold text-amber-600 dark:text-amber-400 transition hover:bg-amber-500/25"
                    >
                      Review queue →
                    </button>
                  </div>
                  <div className="space-y-3">
                    {pendingReports.slice(0, 3).map((r) => (
                      <ReportCard
                        key={r.id}
                        report={r}
                        resolving={resolving}
                        onResolve={handleResolve}
                        showActions
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ── Error Logs Tab ───────────────────────────────────────────────── */}
          {tab === 'logs' && (
            <div className="space-y-5 animate-spring-in">
              <div className="vw-card-clean p-5 sm:p-6 space-y-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h2 className="font-display text-base font-bold text-vw-text">System &amp; User Error Logs</h2>
                    <p className="text-xs text-vw-textMuted">
                      Live capture of backend exceptions, AI failures, and client-side runtime errors (7-day TTL)
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button onClick={loadLogs} className="vw-btn-secondary rounded-full px-4 py-2 text-xs">
                      <svg className={`h-3.5 w-3.5 ${logsLoading ? 'animate-spin' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                          d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                      </svg>
                      Refresh
                    </button>
                    <button
                      onClick={handleClearLogs}
                      disabled={clearingLogs || logs.length === 0}
                      className="rounded-full border border-rose-500/30 bg-rose-500/10 px-4 py-2 text-xs font-semibold text-rose-500 transition hover:bg-rose-500/20 disabled:opacity-40"
                    >
                      Clear Logs
                    </button>
                  </div>
                </div>

                {/* Search & Category Pills */}
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                  <div className="relative flex-1">
                    <input
                      type="text"
                      value={logSearch}
                      onChange={(e) => setLogSearch(e.target.value)}
                      placeholder="Search by endpoint, error message, user alias..."
                      className="vw-input rounded-full pl-9 pr-8 py-2 text-xs"
                    />
                    <svg className="absolute left-3.5 top-2.5 h-3.5 w-3.5 text-vw-textMuted" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                    {logSearch && (
                      <button
                        onClick={() => setLogSearch('')}
                        className="absolute right-3.5 top-2 text-xs text-vw-textMuted hover:text-vw-text"
                      >
                        ✕
                      </button>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {(
                      [
                        { key: 'ALL', label: `All (${logs.length})` },
                        { key: '5XX', label: '500 Server' },
                        { key: '503', label: '503 AI Outage' },
                        { key: '422', label: '422 Moderation' },
                        { key: '4XX', label: '400 Client' },
                        { key: 'CLIENT', label: 'Frontend Only' },
                      ] as const
                    ).map((f) => (
                      <button
                        key={f.key}
                        onClick={() => setLogFilter(f.key)}
                        className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                          logFilter === f.key
                            ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-xs'
                            : 'border border-vw-border bg-vw-surface text-vw-textMuted hover:text-vw-text'
                        }`}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {logsLoading ? (
                <SkeletonCard count={3} />
              ) : filteredLogs.length === 0 ? (
                <div className="vw-card-clean p-12 text-center">
                  <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-500">
                    <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75}
                        d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <p className="font-display text-sm font-bold text-vw-text">No error logs match your filter</p>
                  <p className="mt-1 text-xs text-vw-textMuted">All user requests are completing cleanly.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {filteredLogs.map((log, idx) => {
                    const isExpanded = expandedLogId === log.id;
                    const levelClass = LOG_LEVEL_COLOR[log.level] ?? 'text-vw-textMuted bg-vw-muted border-vw-border';
                    const is5xx = log.statusCode && log.statusCode >= 500;

                    return (
                      <div
                        key={log.id}
                        className={`vw-card-interactive p-4 sm:p-5 stagger-enter ${
                          is5xx ? 'border-rose-500/35' : ''
                        }`}
                        style={{ '--stagger-delay': `${Math.min(idx * 45, 300)}ms` } as React.CSSProperties}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className={`rounded-lg border px-2 py-0.5 text-xs font-mono font-bold ${levelClass}`}>
                              {log.statusCode ? `HTTP ${log.statusCode}` : log.level}
                            </span>
                            <span className="rounded-lg border border-vw-border bg-vw-surface px-2 py-0.5 font-mono text-xs font-semibold text-violet-600 dark:text-violet-400">
                              {log.source}
                            </span>
                            <span className="font-mono text-xs font-bold text-vw-text">
                              {log.endpoint}
                            </span>
                          </div>

                          <span className="text-[11px] text-vw-textMuted font-mono">
                            {new Date(log.timestamp).toLocaleString()}
                          </span>
                        </div>

                        <div className="mt-3 flex items-start justify-between gap-4">
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-medium text-vw-text break-words">
                              {log.message}
                            </p>
                            <div className="mt-1.5 flex flex-wrap items-center gap-3 text-xs text-vw-textMuted">
                              <span>
                                User:{' '}
                                <strong className="text-violet-600 dark:text-violet-400 font-mono">
                                  {log.userAlias ? `@${log.userAlias}` : 'Guest / System'}
                                </strong>
                              </span>
                              {log.userId && (
                                <span className="font-mono text-[11px] opacity-80">
                                  (ID: {log.userId.slice(0, 10)}…)
                                </span>
                              )}
                            </div>
                          </div>

                          {log.details && (
                            <button
                              onClick={() => setExpandedLogId(isExpanded ? null : log.id)}
                              className="vw-btn-secondary shrink-0 rounded-full px-3 py-1 text-xs"
                            >
                              {isExpanded ? 'Hide Trace' : 'View Trace'}
                            </button>
                          )}
                        </div>

                        {isExpanded && log.details && (
                          <div className="mt-4 rounded-2xl border border-vw-border bg-vw-surface p-3.5 font-mono text-xs text-vw-text animate-fade-in">
                            <div className="mb-2 flex items-center justify-between text-[11px] text-vw-textMuted border-b border-vw-border/60 pb-1.5">
                              <span>Diagnostics &amp; Stack Info</span>
                              <button
                                onClick={() => {
                                  navigator.clipboard.writeText(log.details ?? '');
                                  setCopiedTraceId(log.id);
                                  setTimeout(() => setCopiedTraceId(null), 2000);
                                }}
                                className="font-semibold text-violet-600 dark:text-violet-400 hover:underline"
                              >
                                {copiedTraceId === log.id ? '✓ Copied!' : 'Copy Trace'}
                              </button>
                            </div>
                            <pre className="max-h-60 overflow-auto whitespace-pre-wrap break-all text-[11px] leading-relaxed">
                              {log.details}
                            </pre>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* ── AI System Diagnostics Tab ────────────────────────────────────── */}
          {tab === 'ai' && (
            <div className="space-y-6 max-w-4xl animate-spring-in">
              <div className="vw-card-clean p-5 sm:p-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="font-display text-base font-bold text-vw-text">AI Health &amp; Diagnostics</h2>
                  <p className="text-xs text-vw-textMuted">
                    Live telemetry for Groq LPU moderation, AI Polish, Vibe Check, and VibeBot
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={loadAiStatus} className="vw-btn-secondary rounded-full px-4 py-2 text-xs">
                    <svg className={`h-3.5 w-3.5 ${aiLoading ? 'animate-spin' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                        d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                    </svg>
                    Refresh
                  </button>
                  <button
                    onClick={handleTestAi}
                    disabled={testingAi}
                    className="vw-btn-primary rounded-full px-5 py-2 text-xs"
                  >
                    {testingAi ? 'Pinging Provider…' : '⚡ Run Ping Test'}
                  </button>
                </div>
              </div>

              {testAiMsg && (
                <div
                  className={`rounded-2xl p-4 text-xs font-mono border animate-spring-in ${
                    testAiMsg.type === 'ok'
                      ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                      : 'border-rose-500/30 bg-rose-500/10 text-rose-600 dark:text-rose-400'
                  }`}
                >
                  <p className="font-bold">{testAiMsg.type === 'ok' ? '✓ Ping Test Passed' : '✗ Ping Test Failed'}</p>
                  <p className="mt-1">{testAiMsg.text}</p>
                </div>
              )}

              {/* Status Overview Card */}
              <div className="vw-card-clean p-6">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-vw-border/70 pb-5">
                  <div className="flex items-center gap-3.5">
                    <span className="relative flex h-4 w-4 items-center justify-center">
                      {aiStatus?.status === 'HEALTHY' && (
                        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                      )}
                      <span
                        className={`relative inline-flex h-3.5 w-3.5 rounded-full ${
                          aiStatus?.status === 'HEALTHY'
                            ? 'bg-emerald-500'
                            : isAiDown
                            ? 'bg-rose-500 animate-pulse'
                            : 'bg-slate-400'
                        }`}
                      />
                    </span>
                    <div>
                      <h3 className="font-display text-lg font-bold text-vw-text">
                        Status:{' '}
                        <span
                          className={
                            aiStatus?.status === 'HEALTHY'
                              ? 'text-emerald-500'
                              : isAiDown
                              ? 'text-rose-500'
                              : 'text-vw-textMuted'
                          }
                        >
                          {aiStatus?.status ?? 'UNKNOWN'}
                        </span>
                      </h3>
                      <p className="text-xs text-vw-textMuted">{aiStatus?.message}</p>
                    </div>
                  </div>

                  <span
                    className={`rounded-full border px-3 py-1 text-xs font-bold ${
                      aiStatus?.activeFallback
                        ? 'border-amber-500/30 bg-amber-500/10 text-amber-500'
                        : 'border-emerald-500/30 bg-emerald-500/10 text-emerald-500'
                    }`}
                  >
                    {aiStatus?.activeFallback ? '⚠️ Fallback Heuristics Engaged' : '✓ Full Model Active'}
                  </span>
                </div>

                {/* Telemetry Grid */}
                <div className="mt-5 grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
                  <div className="rounded-2xl border border-vw-border/80 bg-vw-surface/80 p-4">
                    <p className="text-[10px] font-bold text-vw-textMuted uppercase tracking-wider">Provider</p>
                    <p className="mt-1 font-display text-sm font-bold text-vw-text">{aiStatus?.provider || 'Not configured'}</p>
                  </div>
                  <div className="rounded-2xl border border-vw-border/80 bg-vw-surface/80 p-4">
                    <p className="text-[10px] font-bold text-vw-textMuted uppercase tracking-wider">Primary Model</p>
                    <p className="mt-1 font-mono text-xs font-bold text-vw-text truncate">{aiStatus?.model || 'None'}</p>
                  </div>
                  <div className="rounded-2xl border border-vw-border/80 bg-vw-surface/80 p-4">
                    <p className="text-[10px] font-bold text-vw-textMuted uppercase tracking-wider">Last Latency</p>
                    <p className="mt-1 text-sm font-mono font-bold text-violet-600 dark:text-violet-400">
                      {aiStatus?.latencyMs != null ? `${aiStatus.latencyMs} ms` : '—'}
                    </p>
                  </div>
                  <div className="rounded-2xl border border-vw-border/80 bg-vw-surface/80 p-4 sm:col-span-2">
                    <p className="text-[10px] font-bold text-vw-textMuted uppercase tracking-wider">Inference Endpoint</p>
                    <p className="mt-1 text-xs font-mono text-vw-textMuted truncate">{aiStatus?.endpoint || '—'}</p>
                  </div>
                  <div className="rounded-2xl border border-vw-border/80 bg-vw-surface/80 p-4">
                    <p className="text-[10px] font-bold text-vw-textMuted uppercase tracking-wider">Last Health Check</p>
                    <p className="mt-1 text-xs font-mono text-vw-textMuted">
                      {aiStatus?.lastChecked ? new Date(aiStatus.lastChecked).toLocaleTimeString() : 'Never'}
                    </p>
                  </div>
                </div>

                {aiStatus?.lastError && (
                  <div className="mt-5 rounded-2xl border border-rose-500/30 bg-rose-500/10 p-4">
                    <p className="text-xs font-bold text-rose-500 uppercase tracking-wider">Last Reported AI Error</p>
                    <p className="mt-1 font-mono text-xs text-rose-600 dark:text-rose-300 break-words">{aiStatus.lastError}</p>
                  </div>
                )}
              </div>

              {/* Capabilities Matrix */}
              <div className="vw-card-clean p-6">
                <h3 className="font-display text-sm font-bold text-vw-text">AI Service Capabilities</h3>
                <p className="text-xs text-vw-textMuted">Feature resilience matrix and ContentSafetyFilter fallback coverage</p>

                <div className="mt-4 divide-y divide-vw-border/60">
                  {[
                    {
                      title: 'Intent Content Moderation',
                      desc: 'Screens confessions, comments, polls, and Q&A using qwen/qwen3.8-27b + ContentSafetyFilter',
                    },
                    {
                      title: 'AI Polish & Safe Reframing',
                      desc: 'Refines clarity and converts harsh drafts into non-insulting safe alternatives',
                    },
                    {
                      title: 'Vibe Check Sentiment Engine',
                      desc: 'Analyzes emotional tone and warns on potential safety triggers pre-submission',
                    },
                    {
                      title: 'VibeBot Anonymous Companion',
                      desc: 'Empathetic conversational support with automatic multi-model fallback',
                    },
                  ].map((cap) => (
                    <div key={cap.title} className="flex flex-wrap items-center justify-between gap-2 py-3.5">
                      <div>
                        <p className="text-xs font-bold text-vw-text">{cap.title}</p>
                        <p className="text-[11px] text-vw-textMuted">{cap.desc}</p>
                      </div>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                          aiStatus?.status === 'HEALTHY'
                            ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                            : 'border-amber-500/30 bg-amber-500/10 text-amber-600 dark:text-amber-400'
                        }`}
                      >
                        {aiStatus?.status === 'HEALTHY' ? 'Live LLM Active' : 'Resilient Fallback'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ── Pending Reports Tab ──────────────────────────────────────────── */}
          {tab === 'pending' && (
            <div className="space-y-3 animate-spring-in">
              {reportsLoading ? (
                <SkeletonCard count={3} />
              ) : pendingReports.length === 0 ? (
                <div className="vw-card-clean p-12 text-center">
                  <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/10 text-2xl">
                    ✨
                  </div>
                  <p className="font-display text-base font-bold text-vw-text">All caught up</p>
                  <p className="mt-1 text-xs text-vw-textMuted">No pending abuse reports require review.</p>
                </div>
              ) : (
                pendingReports.map((r, idx) => (
                  <div key={r.id} className="stagger-enter" style={{ '--stagger-delay': `${Math.min(idx * 50, 300)}ms` } as React.CSSProperties}>
                    <ReportCard report={r} resolving={resolving} onResolve={handleResolve} showActions />
                  </div>
                ))
              )}
            </div>
          )}

          {/* ── All Reports Tab ──────────────────────────────────────────────── */}
          {tab === 'reports' && (
            <div className="space-y-3 animate-spring-in">
              {reportsLoading ? (
                <SkeletonCard count={3} />
              ) : reports.length === 0 ? (
                <div className="vw-card-clean p-12 text-center">
                  <p className="font-display text-base font-bold text-vw-text">No reports found</p>
                  <p className="mt-1 text-xs text-vw-textMuted">Submitted abuse flags will appear here.</p>
                </div>
              ) : (
                reports.map((r, idx) => (
                  <div key={r.id} className="stagger-enter" style={{ '--stagger-delay': `${Math.min(idx * 50, 300)}ms` } as React.CSSProperties}>
                    <ReportCard report={r} resolving={resolving} onResolve={handleResolve} />
                  </div>
                ))
              )}
            </div>
          )}

          {/* ── Users & Bans Tab ─────────────────────────────────────────────── */}
          {tab === 'users' && (
            <div className="space-y-6 animate-spring-in">
              {/* Create Admin Card */}
              <div className="vw-card-clean p-6">
                <h3 className="font-display text-sm font-bold text-vw-text mb-1">Create Admin Account</h3>
                <p className="mb-4 text-xs text-vw-textMuted">Provision a new administrator with full governance permissions.</p>
                <div className="grid gap-3.5 sm:grid-cols-2">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-vw-text">Username</label>
                    <input
                      type="text"
                      value={newAdmin.name}
                      onChange={(e) => setNewAdmin((p) => ({ ...p, name: e.target.value }))}
                      className="vw-input text-xs"
                      placeholder="admin_username"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-vw-text">Password</label>
                    <input
                      type="password"
                      value={newAdmin.password}
                      onChange={(e) => setNewAdmin((p) => ({ ...p, password: e.target.value }))}
                      className="vw-input text-xs"
                      placeholder="••••••••"
                    />
                  </div>
                </div>
                {adminMsg && (
                  <p className={`mt-3 text-xs font-semibold ${adminMsg.includes('success') ? 'text-emerald-500' : 'text-rose-500'}`}>
                    {adminMsg}
                  </p>
                )}
                <button
                  onClick={handleCreateAdmin}
                  className="vw-btn-primary mt-4 rounded-full px-6 py-2 text-xs"
                >
                  + Create Admin
                </button>
              </div>

              {/* Moderation Feedback Toast */}
              {userActionMsg && (
                <div
                  className={`rounded-2xl border p-4 text-xs font-semibold flex items-center justify-between animate-spring-in ${
                    userActionMsg.type === 'ok'
                      ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                      : 'border-rose-500/30 bg-rose-500/10 text-rose-600 dark:text-rose-400'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span>{userActionMsg.type === 'ok' ? '✓' : '⚠️'}</span>
                    <span>{userActionMsg.text}</span>
                  </div>
                  <button
                    onClick={() => setUserActionMsg(null)}
                    className="opacity-70 hover:opacity-100 text-xs ml-4"
                  >
                    ✕
                  </button>
                </div>
              )}

              {/* Users List */}
              <div className="vw-card-clean overflow-hidden">
                <div className="border-b border-vw-border/70 px-5 py-4 space-y-3.5">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div>
                      <h3 className="font-display text-sm font-bold text-vw-text">User Moderation &amp; Reputation</h3>
                      <p className="text-xs text-vw-textMuted">
                        {users.length} registered • {bannedCount} suspended (auto-banned when points &lt; 0)
                      </p>
                    </div>
                    <button onClick={loadUsers} className="vw-btn-secondary rounded-full px-3.5 py-1.5 text-xs self-start sm:self-auto">
                      <svg className={`h-3.5 w-3.5 ${usersLoading ? 'animate-spin' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                          d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                      </svg>
                      Refresh
                    </button>
                  </div>

                  {/* Search & Filter Row */}
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                    <div className="relative flex-1">
                      <input
                        type="text"
                        value={userSearch}
                        onChange={(e) => setUserSearch(e.target.value)}
                        placeholder="Search by name, ID, or ban reason…"
                        className="vw-input rounded-full pl-9 pr-4 py-1.5 text-xs"
                      />
                      <svg className="absolute left-3.5 top-2 h-3.5 w-3.5 text-vw-textMuted" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                      </svg>
                    </div>

                    <div className="flex items-center gap-1.5 self-start sm:self-auto">
                      <button
                        onClick={() => setUserFilter('ALL')}
                        className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                          userFilter === 'ALL'
                            ? 'bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-xs'
                            : 'border border-vw-border bg-vw-surface text-vw-textMuted hover:text-vw-text'
                        }`}
                      >
                        All ({users.length})
                      </button>
                      <button
                        onClick={() => setUserFilter('ACTIVE')}
                        className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                          userFilter === 'ACTIVE'
                            ? 'bg-emerald-600 text-white shadow-xs'
                            : 'border border-vw-border bg-vw-surface text-vw-textMuted hover:text-emerald-500'
                        }`}
                      >
                        Active ({users.filter((u) => !u.banned).length})
                      </button>
                      <button
                        onClick={() => setUserFilter('BANNED')}
                        className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                          userFilter === 'BANNED'
                            ? 'bg-rose-600 text-white shadow-xs'
                            : 'border border-vw-border bg-vw-surface text-vw-textMuted hover:text-rose-500'
                        }`}
                      >
                        Banned ({bannedCount})
                      </button>
                    </div>
                  </div>
                </div>

                {usersLoading ? (
                  <div className="p-5">
                    <SkeletonCard count={3} />
                  </div>
                ) : (
                  <div className="divide-y divide-vw-border/60">
                    {filteredUsers.map((u, idx) => {
                      const userPoints = u.points ?? 100;
                      const isBanned = !!u.banned;
                      const isPendingAction = actionLoadingId === u.id;
                      const rowGrad = getAvatarGradient(u.id);

                      return (
                        <div key={u.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-4 hover:bg-vw-muted/30 transition">
                          <div className="flex items-center gap-3.5 min-w-0 flex-1">
                            <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${rowGrad} text-xs font-extrabold text-white shadow-2xs`}>
                              {idx + 1}
                            </span>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-2 flex-wrap">
                                <p className="font-bold text-sm text-vw-text truncate">@{u.name}</p>
                                <span className="text-[11px] text-vw-textMuted font-mono">({generateAnonName(u.id)})</span>
                                {u.role === 'ADMIN' && (
                                  <span className="rounded-full border border-amber-500/30 bg-amber-500/10 px-2 py-0.2 text-[10px] font-bold text-amber-500">
                                    ADMIN
                                  </span>
                                )}
                              </div>
                              <p className="truncate text-[11px] text-vw-textMuted font-mono">{u.id}</p>
                              {isBanned && (
                                <p className="mt-1 text-xs text-rose-500 font-medium flex items-center gap-1">
                                  <span>🚫 Suspended:</span>
                                  <span>{u.banReason || 'Negative points threshold violation'}</span>
                                </p>
                              )}
                            </div>
                          </div>

                          <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap justify-between sm:justify-end">
                            <div
                              className={`rounded-full border px-3 py-1 text-xs font-bold tabular-nums ${
                                userPoints < 0
                                  ? 'border-rose-500/30 bg-rose-500/10 text-rose-500'
                                  : userPoints < 50
                                  ? 'border-amber-500/30 bg-amber-500/10 text-amber-500'
                                  : 'border-emerald-500/30 bg-emerald-500/10 text-emerald-500'
                              }`}
                              title={`Reputation score: ${userPoints} points`}
                            >
                              ✨ {userPoints} pts
                            </div>

                            {isBanned ? (
                              <span className="rounded-full border border-rose-500/30 bg-rose-500/10 px-2.5 py-1 text-[10px] font-extrabold text-rose-500">
                                BANNED
                              </span>
                            ) : (
                              <span className="rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-[10px] font-extrabold text-emerald-500">
                                ACTIVE
                              </span>
                            )}

                            <div className="flex items-center gap-1.5">
                              {isBanned ? (
                                <button
                                  onClick={() => handleUnbanUser(u.id)}
                                  disabled={isPendingAction}
                                  className="flex items-center gap-1 rounded-full bg-emerald-600 hover:bg-emerald-700 text-white px-3.5 py-1.5 text-xs font-bold shadow-xs transition disabled:opacity-50 active:scale-95"
                                  title="Unban user and restore 100 points"
                                >
                                  {isPendingAction ? 'Restoring…' : '🔓 Unban'}
                                </button>
                              ) : (
                                <button
                                  onClick={() => handleBanUser(u.id)}
                                  disabled={isPendingAction}
                                  className="rounded-full border border-rose-500/30 text-rose-500 hover:bg-rose-500/10 px-3 py-1 text-xs font-semibold transition disabled:opacity-50 active:scale-95"
                                >
                                  {isPendingAction ? '…' : 'Suspend'}
                                </button>
                              )}

                              <button
                                onClick={() => handleAdjustPoints(u.id, userPoints)}
                                disabled={isPendingAction}
                                className="vw-btn-secondary rounded-full px-3 py-1 text-xs"
                                title="Adjust points manually"
                              >
                                Points ✎
                              </button>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                    {filteredUsers.length === 0 && (
                      <p className="px-5 py-10 text-center text-sm text-vw-textMuted">No users match your criteria.</p>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ── Admin Settings Tab ───────────────────────────────────────────── */}
          {tab === 'profile' && (
            <div className="space-y-6 max-w-lg animate-spring-in">
              <div className="vw-card-clean p-6 sm:p-7">
                <div className="mb-6 flex items-center gap-4">
                  <div className={`flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${avatarGradient} text-lg font-black text-white shadow-md`}>
                    {anonName[0] || 'A'}
                  </div>
                  <div>
                    <p className="font-display text-base font-bold text-vw-text">{anonName}</p>
                    <p className="text-xs font-semibold text-rose-500">System Administrator</p>
                  </div>
                </div>

                <h3 className="mb-4 font-display text-sm font-bold text-vw-text">Update Credentials</h3>
                <div className="space-y-4">
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-vw-text">Username</label>
                    <input
                      type="text"
                      value={profileName}
                      onChange={(e) => setProfileName(e.target.value)}
                      className="vw-input text-xs"
                    />
                  </div>
                  <div>
                    <label className="mb-1.5 block text-xs font-semibold text-vw-text">New Password</label>
                    <input
                      type="password"
                      value={profilePassword}
                      onChange={(e) => setProfilePassword(e.target.value)}
                      placeholder="Leave blank to keep current"
                      className="vw-input text-xs"
                    />
                  </div>
                  {profileMsg && (
                    <p className={`text-xs font-semibold ${profileMsg.includes('updated') ? 'text-emerald-500' : 'text-rose-500'}`}>
                      {profileMsg}
                    </p>
                  )}
                  <button
                    onClick={handleSaveProfile}
                    disabled={profileSaving}
                    className="vw-btn-primary rounded-full px-6 py-2.5 text-xs"
                  >
                    {profileSaving ? 'Saving…' : 'Save Changes'}
                  </button>
                </div>
              </div>

              <div className="vw-card-clean border-rose-500/25 bg-rose-500/[0.04] p-6">
                <h3 className="mb-1 font-display text-sm font-bold text-rose-500">Danger Zone</h3>
                <p className="mb-4 text-xs text-vw-textMuted">Permanently delete this admin account. This cannot be undone.</p>
                <button
                  onClick={handleDeleteAdminAccount}
                  className="rounded-full border border-rose-500/40 bg-rose-500/10 px-5 py-2 text-xs font-bold text-rose-500 transition hover:bg-rose-500/20"
                >
                  Delete Admin Account
                </button>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

// ── Bento Stat Card ───────────────────────────────────────────────────────────
interface StatCardProps {
  label: string;
  value: string;
  sub?: string;
  delay?: number;
  icon: React.ReactNode;
  color: 'violet' | 'blue' | 'amber' | 'red';
  highlight?: boolean;
  onClick?: () => void;
}

function StatCard({ label, value, sub, delay = 0, icon, color, highlight, onClick }: StatCardProps) {
  const palette = {
    violet: 'text-violet-600 dark:text-violet-400 bg-violet-500/10 border-violet-500/25',
    blue:   'text-blue-600 dark:text-blue-400 bg-blue-500/10 border-blue-500/25',
    amber:  'text-amber-600 dark:text-amber-400 bg-amber-500/10 border-amber-500/25',
    red:    'text-rose-600 dark:text-rose-400 bg-rose-500/10 border-rose-500/25',
  };
  return (
    <button
      type="button"
      onClick={onClick}
      className={`vw-card-interactive p-5 text-left w-full stagger-enter ${
        highlight ? 'border-rose-500/40 ring-2 ring-rose-500/15' : ''
      }`}
      style={{ '--stagger-delay': `${delay}ms` } as React.CSSProperties}
    >
      <div className="flex items-center justify-between mb-3.5">
        <div className={`flex h-10 w-10 items-center justify-center rounded-2xl border ${palette[color]}`}>
          {icon}
        </div>
        {sub && (
          <span className="text-[10px] font-bold text-vw-textMuted">
            {sub}
          </span>
        )}
      </div>
      <p className="font-display text-2xl sm:text-3xl font-black text-vw-text tabular-nums">{value}</p>
      <p className="mt-1 text-xs font-medium text-vw-textMuted">{label}</p>
    </button>
  );
}

// ── Report Card ───────────────────────────────────────────────────────────────
interface ReportCardProps {
  report: ReportResponse;
  resolving: string | null;
  onResolve: (id: string, status: string) => void;
  showActions?: boolean;
}

function ReportCard({ report, resolving, onResolve, showActions = false }: ReportCardProps) {
  const [selectedStatus, setSelectedStatus] = useState('RESOLVED');
  const color = STATUS_COLOR[report.status] ?? 'text-vw-textMuted bg-vw-muted border-vw-border';

  return (
    <div className="vw-card-interactive p-5">
      <div className="mb-3 flex items-start justify-between gap-4">
        <p className="text-sm leading-relaxed text-vw-text whitespace-pre-line">{report.reportContent}</p>
        <span className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${color}`}>
          {report.status}
        </span>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-vw-border/60 pt-3">
        <div className="text-xs text-vw-textMuted">
          <span className="font-mono">{report.id.slice(0, 12)}…</span>
          {report.dateTime && (
            <span className="ml-3">{new Date(report.dateTime).toLocaleString()}</span>
          )}
        </div>
        {showActions && report.status === 'PENDING' && (
          <div className="flex items-center gap-2">
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="rounded-full border border-vw-border bg-vw-surface px-3 py-1.5 text-xs font-semibold text-vw-text focus:border-violet-500 focus:outline-none"
            >
              {['RESOLVED', 'DISMISSED', 'REJECTED'].map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
            <button
              onClick={() => onResolve(report.id, selectedStatus)}
              disabled={resolving === report.id}
              className="vw-btn-primary rounded-full px-4 py-1.5 text-xs"
            >
              {resolving === report.id ? '…' : 'Submit'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
