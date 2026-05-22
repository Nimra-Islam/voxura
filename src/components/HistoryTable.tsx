"use client";

import { useEffect, useState } from "react";
import { supabase, type AudioHistoryRow } from "@/lib/supabaseClient";
import type { User } from "@supabase/supabase-js";

interface HistoryTableProps {
  user:          User | null;
  onLoginClick:  () => void;
  refreshKey:    number;
}

export default function HistoryTable({ user, onLoginClick, refreshKey }: HistoryTableProps) {
  const [rows, setRows]       = useState<AudioHistoryRow[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState<string | null>(null);

  useEffect(() => {
    if (!user) return;

    const fetchHistory = async () => {
      setLoading(true);
      setError(null);
      const { data, error: err } = await supabase
        .from("audio_history")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(50);

      if (err) {
        setError("Could not load history. Please try again.");
      } else {
        setRows(data as AudioHistoryRow[]);
      }
      setLoading(false);
    };

    fetchHistory();
  }, [user, refreshKey]);

  const handleDelete = async (id: string) => {
    const { error: err } = await supabase
      .from("audio_history")
      .delete()
      .eq("id", id);
    if (!err) setRows((prev) => prev.filter((r) => r.id !== id));
  };

  const formatDate = (iso: string) =>
    new Intl.DateTimeFormat("en-US", {
      month: "short",
      day:   "numeric",
      year:  "numeric",
      hour:  "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));

  // ── Guest state ──────────────────────────────────────────────────
  if (!user) {
    return (
      <div className="card p-6 sm:p-8 animate-fade-up stagger-4">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-8 h-8 rounded-xl bg-surface-muted flex items-center justify-center">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M2 12V4a1 1 0 011-1h10a1 1 0 011 1v8" stroke="#9CA3AF" strokeWidth="1.3" strokeLinecap="round"/>
              <path d="M1 12h14" stroke="#9CA3AF" strokeWidth="1.3" strokeLinecap="round"/>
              <rect x="6" y="8" width="4" height="4" rx="0.5" stroke="#9CA3AF" strokeWidth="1.3"/>
            </svg>
          </div>
          <h2 className="font-display text-xl font-bold text-ink">Conversion History</h2>
        </div>

        {/* Blurred placeholder rows */}
        <div className="relative overflow-hidden rounded-xl border border-surface-border">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="flex items-center gap-4 px-4 py-3 border-b border-surface-border last:border-0 blur-[3px] select-none"
            >
              <div className="flex-1 min-w-0">
                <div className="h-3.5 bg-surface-muted rounded w-3/4 mb-1.5" />
                <div className="h-3 bg-surface-muted rounded w-1/3" />
              </div>
              <div className="h-3 bg-surface-muted rounded w-24" />
              <div className="h-3 bg-surface-muted rounded w-20" />
            </div>
          ))}
          {/* Overlay CTA */}
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-white/70 backdrop-blur-sm">
            <div className="text-center px-6">
              <div className="w-12 h-12 rounded-2xl bg-brand-50 border border-brand-100 flex items-center justify-center mx-auto mb-3">
                <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
                  <path d="M11 3a8 8 0 100 16A8 8 0 0011 3z" stroke="#2563EB" strokeWidth="1.4"/>
                  <path d="M11 7v4l3 2" stroke="#2563EB" strokeWidth="1.4" strokeLinecap="round"/>
                </svg>
              </div>
              <p className="font-medium text-ink text-sm mb-1">Save your history forever</p>
              <p className="text-xs text-ink-muted mb-4 max-w-[220px]">
                Create a free account to track and revisit every conversion you make.
              </p>
              <button onClick={onLoginClick} className="btn-primary text-sm px-5 py-2.5">
                Create free account →
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ── Logged-in state ───────────────────────────────────────────────
  return (
    <div className="card p-6 sm:p-8 animate-fade-up stagger-4">
      <div className="flex items-center justify-between mb-6 gap-4">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-brand-50 flex items-center justify-center">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M2 12V4a1 1 0 011-1h10a1 1 0 011 1v8" stroke="#2563EB" strokeWidth="1.3" strokeLinecap="round"/>
              <path d="M1 12h14" stroke="#2563EB" strokeWidth="1.3" strokeLinecap="round"/>
              <rect x="6" y="8" width="4" height="4" rx="0.5" stroke="#2563EB" strokeWidth="1.3"/>
            </svg>
          </div>
          <h2 className="font-display text-xl font-bold text-ink">Conversion History</h2>
        </div>
        {rows.length > 0 && (
          <span className="badge bg-brand-50 text-brand-600 border border-brand-100">
            {rows.length} saved
          </span>
        )}
      </div>

      {loading && (
        <div className="flex items-center justify-center py-12 text-ink-muted gap-2">
          <svg className="animate-spin w-5 h-5" viewBox="0 0 16 16" fill="none">
            <circle cx="8" cy="8" r="6" stroke="currentColor" strokeOpacity="0.3" strokeWidth="2"/>
            <path d="M14 8a6 6 0 00-6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
          </svg>
          Loading history…
        </div>
      )}

      {error && (
        <div className="flex items-center gap-2 text-red-600 text-sm bg-red-50 border border-red-100 p-3 rounded-xl">
          <svg className="w-4 h-4 shrink-0" viewBox="0 0 16 16" fill="currentColor">
            <path d="M8 1a7 7 0 100 14A7 7 0 008 1zm0 10.5a.75.75 0 110-1.5.75.75 0 010 1.5zm.75-3.75a.75.75 0 01-1.5 0v-3a.75.75 0 011.5 0v3z"/>
          </svg>
          {error}
        </div>
      )}

      {!loading && !error && rows.length === 0 && (
        <div className="text-center py-12 text-ink-muted">
          <div className="w-12 h-12 rounded-2xl bg-surface-muted flex items-center justify-center mx-auto mb-3">
            <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
              <path d="M11 4v14M4 11h14" stroke="#D1D5DB" strokeWidth="1.5" strokeLinecap="round"/>
            </svg>
          </div>
          <p className="font-medium text-sm text-ink mb-1">No conversions yet</p>
          <p className="text-xs text-ink-muted">Your history will appear here after your first conversion.</p>
        </div>
      )}

      {!loading && rows.length > 0 && (
        <div className="overflow-hidden rounded-xl border border-surface-border">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-surface-muted border-b border-surface-border">
                <th className="text-left px-4 py-3 text-xs font-medium text-ink-muted uppercase tracking-wide">Text snippet</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-ink-muted uppercase tracking-wide hidden sm:table-cell">Voice</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-ink-muted uppercase tracking-wide hidden md:table-cell">Date</th>
                <th className="px-4 py-3 w-10"/>
              </tr>
            </thead>
            <tbody>
              {rows.map((row, idx) => (
                <tr
                  key={row.id}
                  className="border-b border-surface-border last:border-0 hover:bg-surface-muted/50 transition-colors group"
                >
                  <td className="px-4 py-3">
                    <p className="text-ink font-medium truncate max-w-[180px] sm:max-w-[260px]">
                      {row.text_content.length > 80
                        ? row.text_content.slice(0, 80) + "…"
                        : row.text_content}
                    </p>
                  </td>
                  <td className="px-4 py-3 text-ink-muted hidden sm:table-cell">
                    <span className="badge bg-surface-muted text-ink-muted border border-surface-border truncate max-w-[140px]">
                      {row.voice_name}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-ink-muted text-xs hidden md:table-cell font-mono">
                    {formatDate(row.created_at)}
                  </td>
                  <td className="px-4 py-3">
                    <button
                      onClick={() => handleDelete(row.id)}
                      className="opacity-0 group-hover:opacity-100 btn-ghost p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50 transition-all rounded-lg"
                      title="Delete"
                    >
                      <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor">
                        <path d="M5.5 1.5h3a.5.5 0 010 1h-3a.5.5 0 010-1zM2 3h10M4 3l.5 8h5l.5-8"/>
                      </svg>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
