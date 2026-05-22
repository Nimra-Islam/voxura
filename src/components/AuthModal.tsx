"use client";

import { useState, useEffect, useRef } from "react";
import { supabase } from "@/lib/supabaseClient";

interface AuthModalProps {
  onClose: () => void;
}

type Mode = "signin" | "signup";

export default function AuthModal({ onClose }: AuthModalProps) {
  const [mode, setMode]         = useState<Mode>("signin");
  const [email, setEmail]       = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState<string | null>(null);
  const [success, setSuccess]   = useState<string | null>(null);
  const backdropRef             = useRef<HTMLDivElement>(null);

  // Close on Escape
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [onClose]);

  const handleSubmit = async () => {
    setError(null);
    setSuccess(null);
    if (!email.trim() || !password.trim()) {
      setError("Please fill in both fields.");
      return;
    }
    setLoading(true);
    try {
      if (mode === "signup") {
        const { error: err } = await supabase.auth.signUp({ email, password });
        if (err) throw err;
        setSuccess("Account created! Check your email to confirm, then sign in.");
      } else {
        const { error: err } = await supabase.auth.signInWithPassword({ email, password });
        if (err) throw err;
        onClose();
      }
    } catch (err: any) {
      setError(err.message ?? "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      ref={backdropRef}
      onClick={(e) => { if (e.target === backdropRef.current) onClose(); }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 modal-backdrop bg-ink/20 animate-fade-in"
    >
      <div className="card w-full max-w-md p-8 animate-slide-down relative">
        {/* Close */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 btn-ghost p-2 rounded-lg text-ink-muted"
          aria-label="Close"
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
            <path d="M2.7 2.7a1 1 0 011.4 0L8 6.6l3.9-3.9a1 1 0 111.4 1.4L9.4 8l3.9 3.9a1 1 0 01-1.4 1.4L8 9.4l-3.9 3.9a1 1 0 01-1.4-1.4L6.6 8 2.7 4.1a1 1 0 010-1.4z"/>
          </svg>
        </button>

        {/* Header */}
        <div className="mb-7">
          <div className="w-10 h-10 rounded-xl bg-brand-50 flex items-center justify-center mb-4">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <circle cx="10" cy="7" r="3.5" stroke="#2563EB" strokeWidth="1.5"/>
              <path d="M3 17c0-3.3 3.1-6 7-6s7 2.7 7 6" stroke="#2563EB" strokeWidth="1.5" strokeLinecap="round"/>
            </svg>
          </div>
          <h2 className="font-display text-2xl font-bold text-ink">
            {mode === "signin" ? "Welcome back" : "Create account"}
          </h2>
          <p className="text-sm text-ink-muted mt-1">
            {mode === "signin"
              ? "Sign in to unlock your conversion history."
              : "Join free and save your conversion history forever."}
          </p>
        </div>

        {/* Tab switcher */}
        <div className="flex p-1 bg-surface-muted rounded-xl mb-6">
          {(["signin", "signup"] as Mode[]).map((m) => (
            <button
              key={m}
              onClick={() => { setMode(m); setError(null); setSuccess(null); }}
              className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all duration-200 ${
                mode === m
                  ? "bg-white text-ink shadow-card"
                  : "text-ink-muted hover:text-ink"
              }`}
            >
              {m === "signin" ? "Sign in" : "Sign up"}
            </button>
          ))}
        </div>

        {/* Form */}
        <div className="space-y-4">
          <div>
            <label className="label">Email address</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
              placeholder="you@example.com"
              className="input-field"
              autoFocus
            />
          </div>
          <div>
            <label className="label">Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSubmit()}
              placeholder={mode === "signup" ? "Min. 6 characters" : "Your password"}
              className="input-field"
            />
          </div>
        </div>

        {/* Feedback */}
        {error && (
          <div className="mt-4 flex items-start gap-2 bg-red-50 border border-red-100 text-red-700 text-sm p-3 rounded-xl">
            <svg className="w-4 h-4 mt-0.5 shrink-0" viewBox="0 0 16 16" fill="currentColor">
              <path d="M8 1a7 7 0 100 14A7 7 0 008 1zm0 10.5a.75.75 0 110-1.5.75.75 0 010 1.5zm.75-3.75a.75.75 0 01-1.5 0v-3a.75.75 0 011.5 0v3z"/>
            </svg>
            {error}
          </div>
        )}
        {success && (
          <div className="mt-4 flex items-start gap-2 bg-green-50 border border-green-100 text-green-700 text-sm p-3 rounded-xl">
            <svg className="w-4 h-4 mt-0.5 shrink-0" viewBox="0 0 16 16" fill="currentColor">
              <path d="M8 1a7 7 0 100 14A7 7 0 008 1zm3.28 5.28l-4 4a.75.75 0 01-1.06 0l-2-2a.75.75 0 011.06-1.06L6.75 8.69l3.47-3.47a.75.75 0 011.06 1.06z"/>
            </svg>
            {success}
          </div>
        )}

        <button
          onClick={handleSubmit}
          disabled={loading}
          className="btn-primary w-full mt-6"
        >
          {loading ? (
            <span className="flex items-center gap-2">
              <svg className="animate-spin w-4 h-4" viewBox="0 0 16 16" fill="none">
                <circle cx="8" cy="8" r="6" stroke="currentColor" strokeOpacity="0.3" strokeWidth="2"/>
                <path d="M14 8a6 6 0 00-6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
              </svg>
              {mode === "signin" ? "Signing in…" : "Creating account…"}
            </span>
          ) : (
            mode === "signin" ? "Sign in" : "Create free account"
          )}
        </button>
      </div>
    </div>
  );
}
