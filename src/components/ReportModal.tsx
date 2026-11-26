import { useState } from 'react';
import { reportsApi } from '../api/reports';
import type { OwnedReport } from '../types';

const OWNED_REPORTS_KEY = 'vw_owned_reports';

function saveOwnedReport(item: OwnedReport) {
  try {
    const existing: OwnedReport[] = JSON.parse(localStorage.getItem(OWNED_REPORTS_KEY) ?? '[]');
    localStorage.setItem(OWNED_REPORTS_KEY, JSON.stringify([...existing, item]));
  } catch {
    // ignore
  }
}

interface Props {
  context?: string;
  onClose: () => void;
}

export default function ReportModal({ context = '', onClose }: Props) {
  const [text, setText] = useState(context ? `I'm reporting this content:\n\n${context}\n\nReason: ` : '');
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit() {
    if (!text.trim()) return;
    setSubmitting(true);
    setError('');
    try {
      const report = await reportsApi.submit({ content: text.trim() });
      saveOwnedReport({ id: report.id, content: text.trim(), createdAt: new Date().toISOString() });
      setSuccess(true);
    } catch (e: unknown) {
      const err = e as { response?: { data?: { msg?: string } } };
      setError(err?.response?.data?.msg ?? 'Failed to submit report');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-md animate-fade-in">
      <div className="w-full max-w-md animate-spring-in rounded-3xl border border-vw-border bg-vw-card p-6 shadow-2xl">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-vw-text">Submit Report</h2>
          <button
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-full text-vw-textMuted transition hover:bg-vw-muted hover:text-vw-text"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {success ? (
          <div className="text-center py-6">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/15">
              <svg className="h-6 w-6 text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <p className="text-sm font-medium text-vw-text">Report submitted. Our safety team will review it.</p>
            <button
              onClick={onClose}
              className="vw-btn-primary mt-5 px-6 py-2 text-xs rounded-full"
            >
              Done
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <p className="text-xs text-vw-textMuted">
              Describe what violates our community guidelines.
            </p>
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Describe the issue…"
              className="vw-input resize-none"
              rows={5}
            />
            {error && <p className="text-xs font-medium text-rose-500">{error}</p>}
            <div className="flex gap-2.5">
              <button
                onClick={handleSubmit}
                disabled={submitting || !text.trim()}
                className="vw-btn-primary flex-1 py-2.5 text-xs rounded-2xl"
              >
                {submitting ? 'Submitting…' : 'Submit Report'}
              </button>
              <button
                onClick={onClose}
                className="vw-btn-secondary px-5 py-2.5 text-xs rounded-2xl"
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
