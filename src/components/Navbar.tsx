"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";
import type { User } from "@supabase/supabase-js";

interface NavbarProps {
  onLoginClick:  () => void;
  onLogoutClick: () => void;
  user:          User | null;
}

export default function Navbar({ onLoginClick, onLogoutClick, user }: NavbarProps) {
  return (
    <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-surface-border">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 flex items-center justify-between h-16">
        {/* Logo */}
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-brand-600 flex items-center justify-center shadow-sm">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M3 5C3 3.34 4.34 2 6 2h4c1.66 0 3 1.34 3 3v6c0 1.66-1.34 3-3 3H6c-1.66 0-3-1.34-3-3V5z" fill="white" fillOpacity="0.9"/>
              <path d="M6 5.5h4M6 8h4M6 10.5h2" stroke="#2563EB" strokeWidth="1.2" strokeLinecap="round"/>
            </svg>
          </div>
          <span className="font-display text-xl font-bold text-ink tracking-tight">Voxura</span>
          <span className="badge bg-brand-50 text-brand-600 border border-brand-100 hidden sm:inline-flex">
            Text-to-Speech
          </span>
        </div>

        {/* Nav actions */}
        <nav className="flex items-center gap-2">
          {user ? (
            <div className="flex items-center gap-3">
              <div className="hidden sm:flex items-center gap-2 text-sm text-ink-muted">
                <div className="w-7 h-7 rounded-full bg-brand-600 flex items-center justify-center text-white text-xs font-semibold">
                  {user.email?.[0]?.toUpperCase() ?? "U"}
                </div>
                <span className="font-medium text-ink truncate max-w-[140px]">{user.email}</span>
              </div>
              <button onClick={onLogoutClick} className="btn-secondary text-xs px-3 py-2">
                Sign out
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <button onClick={onLoginClick} className="btn-ghost text-xs">
                Sign in
              </button>
              <button onClick={onLoginClick} className="btn-primary text-xs px-4 py-2">
                Get started
              </button>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}
