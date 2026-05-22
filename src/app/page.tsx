"use client";

import { useEffect, useState, useCallback } from "react";
import { supabase } from "@/lib/supabaseClient";
import type { User } from "@supabase/supabase-js";

import Navbar       from "@/components/Navbar";
import TTSConsole   from "@/components/TTSConsole";
import HistoryTable from "@/components/HistoryTable";
import AuthModal    from "@/components/AuthModal";

// ── FAQ data ────────────────────────────────────────────────────────
const FAQ = [
  {
    q: "Which browsers support the text-to-speech feature?",
    a: "Voxura uses the browser's built-in Web Speech API. Chrome (desktop & Android), Edge, and Safari (macOS/iOS 14.5+) have excellent support. Firefox has limited voice support on some platforms.",
  },
  {
    q: "Can I download the generated audio?",
    a: "Yes! Click 'Download Audio' after entering your text. The audio is captured client-side. Note: some browsers (notably Firefox) may restrict media capture; Chrome gives the best download experience.",
  },
  {
    q: "Is there a character limit?",
    a: "The TTS console accepts up to 2,000 characters per conversion — roughly 250–300 words. For longer texts, split them into sections.",
  },
  {
    q: "Why do I see different voices on different devices?",
    a: "Available voices depend on the operating system and browser. macOS/iOS offer premium system voices; Windows provides its own set. Chrome downloads additional neural voices over time.",
  },
  {
    q: "Is my text stored anywhere?",
    a: "If you're signed in, your conversion history (text snippet, voice name, date) is saved to your private Supabase account. Guests' text is never persisted — it stays entirely in your browser session.",
  },
  {
    q: "Is Voxura free to use?",
    a: "Yes, completely free. The core TTS engine runs in your browser with no API costs. Creating an account is also free and simply enables history saving.",
  },
];

// ── Contact form ─────────────────────────────────────────────────────
function ContactCard() {
  const [name, setName]       = useState("");
  const [email, setEmail]     = useState("");
  const [message, setMessage] = useState("");
  const [sent, setSent]       = useState(false);

  const handleSubmit = () => {
    if (!name.trim() || !email.trim() || !message.trim()) return;
    // In production connect to your preferred email provider (Resend, SendGrid, etc.)
    console.log("Contact submission:", { name, email, message });
    setSent(true);
  };

  return (
    <div className="card p-6 sm:p-8">
      <h3 className="font-display text-xl font-bold text-ink mb-1">Get in Touch</h3>
      <p className="text-sm text-ink-muted mb-6">Questions, feedback, or partnership enquiries? We'd love to hear from you.</p>

      {sent ? (
        <div className="flex flex-col items-center justify-center py-8 text-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-green-50 flex items-center justify-center">
            <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
              <path d="M5 11l4 4L17 7" stroke="#16a34a" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <p className="font-medium text-ink">Message sent!</p>
          <p className="text-sm text-ink-muted">Thanks {name}. We'll get back to you soon.</p>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="label">Your name</label>
              <input type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="Jane Smith" className="input-field" />
            </div>
            <div>
              <label className="label">Email</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="jane@example.com" className="input-field" />
            </div>
          </div>
          <div>
            <label className="label">Message</label>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Tell us what's on your mind…"
              className="input-field resize-none min-h-[100px]"
            />
          </div>
          <button onClick={handleSubmit} disabled={!name || !email || !message} className="btn-primary">
            Send message
          </button>
        </div>
      )}
    </div>
  );
}

// ── FAQ Accordion ────────────────────────────────────────────────────
function FAQSection() {
  const [open, setOpen] = useState<number | null>(null);

  return (
    <div>
      <h3 className="font-display text-2xl font-bold text-ink mb-6">Frequently Asked Questions</h3>
      <div className="space-y-2">
        {FAQ.map((item, i) => (
          <div key={i} className="card overflow-hidden">
            <button
              onClick={() => setOpen(open === i ? null : i)}
              className="w-full flex items-start justify-between gap-4 px-5 py-4 text-left"
            >
              <span className="font-medium text-sm text-ink">{item.q}</span>
              <svg
                className={`w-4 h-4 text-ink-muted shrink-0 mt-0.5 transition-transform duration-200 ${open === i ? "rotate-180" : ""}`}
                viewBox="0 0 16 16" fill="currentColor"
              >
                <path d="M3.5 5.5l4.5 4.5 4.5-4.5"/>
              </svg>
            </button>
            {open === i && (
              <div className="px-5 pb-4 text-sm text-ink-muted animate-slide-down border-t border-surface-border pt-3">
                {item.a}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Guest Banner ────────────────────────────────────────────────────
function GuestBanner({ onLoginClick }: { onLoginClick: () => void }) {
  const [dismissed, setDismissed] = useState(false);
  if (dismissed) return null;

  return (
    <div className="animate-slide-down bg-brand-50 border border-brand-100 rounded-2xl px-5 py-3.5 flex items-center justify-between gap-4">
      <div className="flex items-center gap-2.5">
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
          <path d="M8 1a7 7 0 100 14A7 7 0 008 1zm0 11a.75.75 0 110-1.5.75.75 0 010 1.5zm.75-4.25a.75.75 0 01-1.5 0V5.5a.75.75 0 011.5 0v2.25z" fill="#2563EB"/>
        </svg>
        <p className="text-sm text-brand-700">
          To save your conversion history permanently,{" "}
          <button onClick={onLoginClick} className="font-semibold underline underline-offset-2">
            create a free account
          </button>.
        </p>
      </div>
      <button
        onClick={() => setDismissed(true)}
        className="text-brand-400 hover:text-brand-600 transition-colors shrink-0"
        aria-label="Dismiss"
      >
        <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor">
          <path d="M2.1 2.1a.75.75 0 011.05 0L7 5.94l3.85-3.84a.75.75 0 111.05 1.05L8.06 7l3.84 3.85a.75.75 0 01-1.05 1.05L7 8.06l-3.85 3.84a.75.75 0 01-1.05-1.05L5.94 7 2.1 3.15a.75.75 0 010-1.05z"/>
        </svg>
      </button>
    </div>
  );
}

// ── Main page ────────────────────────────────────────────────────────
export default function Home() {
  const [user, setUser]               = useState<User | null>(null);
  const [showAuth, setShowAuth]       = useState(false);
  const [refreshKey, setRefreshKey]   = useState(0);
  const [justConverted, setJustConverted] = useState(false);

  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data }) => setUser(data.session?.user ?? null));

    // Listen for auth changes
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      if (session?.user) setShowAuth(false);
    });

    return () => listener.subscription.unsubscribe();
  }, []);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setUser(null);
  };

  const handleConvert = useCallback(
    async (text: string, voiceName: string) => {
      if (!user) {
        setJustConverted(true);
        return;
      }
      // Save to Supabase
      await supabase.from("audio_history").insert({
        user_id:      user.id,
        text_content: text,
        voice_name:   voiceName,
      });
      setRefreshKey((k) => k + 1);
    },
    [user]
  );

  return (
    <>
      <Navbar
        user={user}
        onLoginClick={() => setShowAuth(true)}
        onLogoutClick={handleLogout}
      />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-6">
        {/* Hero */}
        <div className="text-center pt-4 pb-2 animate-fade-up">
          <div className="inline-flex items-center gap-2 badge bg-brand-50 text-brand-600 border border-brand-100 mb-4">
            <span className="w-1.5 h-1.5 rounded-full bg-brand-500 animate-pulse" />
            Powered by Web Speech API
          </div>
          <h1 className="font-display text-4xl sm:text-5xl font-bold text-ink leading-tight mb-3">
            Words That Speak
            <span className="text-brand-600"> for Themselves.</span>
          </h1>
          <p className="text-ink-muted text-lg max-w-xl mx-auto">
            Convert any text into crisp, natural-sounding speech instantly —
            no sign-up required.
          </p>
        </div>

        {/* Guest banner (shows after first conversion) */}
        {!user && justConverted && (
          <GuestBanner onLoginClick={() => setShowAuth(true)} />
        )}

        {/* TTS Console */}
        <TTSConsole onConvert={handleConvert} />

        {/* History */}
        <HistoryTable
          user={user}
          onLoginClick={() => setShowAuth(true)}
          refreshKey={refreshKey}
        />

        {/* Footer sections */}
        <div className="pt-4 grid grid-cols-1 lg:grid-cols-2 gap-8 animate-fade-up stagger-5">
          <FAQSection />
          <ContactCard />
        </div>

        {/* Footer bar */}
        <footer className="border-t border-surface-border pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-ink-subtle">
          <span>© {new Date().getFullYear()} Voxura. Built with Next.js & Supabase.</span>
          <div className="flex items-center gap-4">
            <a href="#" className="hover:text-ink transition-colors">Privacy</a>
            <a href="#" className="hover:text-ink transition-colors">Terms</a>
            <a href="#" className="hover:text-ink transition-colors">GitHub</a>
          </div>
        </footer>
      </main>

      {/* Auth modal */}
      {showAuth && <AuthModal onClose={() => setShowAuth(false)} />}
    </>
  );
}
