"use client";

import { useState, useEffect, useRef, useCallback } from "react";

type PlayState = "idle" | "playing" | "paused";

interface TTSConsoleProps {
  onConvert: (text: string, voiceName: string) => void;
}

export default function TTSConsole({ onConvert }: TTSConsoleProps) {
  const [text, setText]             = useState("");
  const [voices, setVoices]         = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoice, setSelectedVoice] = useState<string>("");
  const [rate, setRate]             = useState(1.0);
  const [pitch, setPitch]           = useState(1.0);
  const [playState, setPlayState]   = useState<PlayState>("idle");
  const [isClient, setIsClient]     = useState(false);
  const utteranceRef                = useRef<SpeechSynthesisUtterance | null>(null);

  const MAX_CHARS = 2000;

  useEffect(() => {
    setIsClient(true);

    const loadVoices = () => {
      const available = window.speechSynthesis.getVoices();
      if (available.length > 0) {
        setVoices(available);
        // Prefer an English voice
        const englishVoice = available.find((v) => v.lang.startsWith("en"));
        setSelectedVoice(englishVoice?.name ?? available[0]?.name ?? "");
      }
    };

    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;

    return () => {
      window.speechSynthesis.cancel();
    };
  }, []);

  const handlePlay = useCallback(() => {
    if (!isClient || !text.trim()) return;

    if (playState === "paused") {
      window.speechSynthesis.resume();
      setPlayState("playing");
      return;
    }

    window.speechSynthesis.cancel();
    const utterance   = new SpeechSynthesisUtterance(text);
    const voice       = voices.find((v) => v.name === selectedVoice);
    if (voice) utterance.voice = voice;
    utterance.rate    = rate;
    utterance.pitch   = pitch;
    utterance.onstart = () => setPlayState("playing");
    utterance.onend   = () => setPlayState("idle");
    utterance.onerror = () => setPlayState("idle");
    utterance.onpause = () => setPlayState("paused");
    utteranceRef.current = utterance;
    window.speechSynthesis.speak(utterance);
    onConvert(text, selectedVoice);
  }, [isClient, text, voices, selectedVoice, rate, pitch, playState, onConvert]);

  const handlePause = () => {
    if (!isClient) return;
    window.speechSynthesis.pause();
    setPlayState("paused");
  };

  const handleStop = () => {
    if (!isClient) return;
    window.speechSynthesis.cancel();
    setPlayState("idle");
  };

  const handleDownload = async () => {
    if (!isClient || !text.trim()) return;

    // Use the Web Speech API to speak into a MediaStream, captured via MediaRecorder
    try {
      const audioContext = new AudioContext();
      const destination  = audioContext.createMediaStreamDestination();
      const mediaRecorder = new MediaRecorder(destination.stream);
      const chunks: BlobPart[] = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunks, { type: "audio/webm" });
        const url  = URL.createObjectURL(blob);
        const a    = document.createElement("a");
        a.href     = url;
        a.download = `voxura-${Date.now()}.webm`;
        a.click();
        URL.revokeObjectURL(url);
      };

      // Fallback: some browsers can't capture SpeechSynthesis via MediaRecorder.
      // We provide a graceful notice in that case.
      mediaRecorder.start();

      const utterance   = new SpeechSynthesisUtterance(text);
      const voice       = voices.find((v) => v.name === selectedVoice);
      if (voice) utterance.voice = voice;
      utterance.rate    = rate;
      utterance.pitch   = pitch;
      utterance.onend   = () => {
        setTimeout(() => mediaRecorder.stop(), 300);
        audioContext.close();
      };

      window.speechSynthesis.cancel();
      window.speechSynthesis.speak(utterance);
    } catch {
      // Fallback for browsers that restrict MediaStream on speechSynthesis
      alert(
        "Your browser restricts direct audio capture of the speech synthesizer.\n\n" +
        "Tip: On Chrome/Edge, you can use the system's screen-record or audio loopback tool.\n" +
        "Alternatively, deploy to a server environment with a TTS API for full download support."
      );
    }
  };

  const charPct    = Math.min((text.length / MAX_CHARS) * 100, 100);
  const isOverflow = text.length > MAX_CHARS;

  // Group voices by language for the dropdown
  const voiceGroups = voices.reduce<Record<string, SpeechSynthesisVoice[]>>((acc, v) => {
    const lang = v.lang || "Other";
    if (!acc[lang]) acc[lang] = [];
    acc[lang].push(v);
    return acc;
  }, {});

  return (
    <div className="card p-6 sm:p-8 animate-fade-up stagger-2">
      {/* Header row */}
      <div className="flex items-start justify-between mb-5 gap-4">
        <div>
          <h2 className="font-display text-xl font-bold text-ink">Convert Text to Speech</h2>
          <p className="text-sm text-ink-muted mt-0.5">Paste or type any text below.</p>
        </div>
        {playState === "playing" && (
          <div className="flex items-center gap-1.5 animate-pulse-ring bg-brand-50 border border-brand-100 text-brand-600 text-xs font-medium px-3 py-1.5 rounded-full">
            <span className="w-1.5 h-1.5 rounded-full bg-brand-600 animate-pulse" />
            Speaking
          </div>
        )}
        {playState === "paused" && (
          <div className="flex items-center gap-1.5 bg-amber-50 border border-amber-100 text-amber-700 text-xs font-medium px-3 py-1.5 rounded-full">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
            Paused
          </div>
        )}
      </div>

      {/* Text area */}
      <div className="relative mb-5">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value.slice(0, MAX_CHARS + 50))}
          placeholder="Start typing or paste your text here…"
          className={`input-field resize-none min-h-[180px] leading-relaxed font-body text-sm ${
            isOverflow ? "border-red-400 focus:ring-red-300/40 focus:border-red-400" : ""
          }`}
          spellCheck
        />
        <div className="absolute bottom-3 right-3 flex items-center gap-2">
          {/* Character count bar */}
          <div className="hidden sm:flex items-center gap-2">
            <div className="w-20 h-1 bg-surface-border rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  isOverflow ? "bg-red-500" : charPct > 75 ? "bg-amber-400" : "bg-brand-500"
                }`}
                style={{ width: `${charPct}%` }}
              />
            </div>
          </div>
          <span className={`text-xs font-mono ${isOverflow ? "text-red-500" : "text-ink-subtle"}`}>
            {text.length}/{MAX_CHARS}
          </span>
        </div>
      </div>

      {/* Controls row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        {/* Voice selector */}
        <div className="sm:col-span-1">
          <label className="label">Voice</label>
          {isClient && voices.length > 0 ? (
            <select
              value={selectedVoice}
              onChange={(e) => setSelectedVoice(e.target.value)}
              className="input-field text-sm"
            >
              {Object.entries(voiceGroups)
                .sort(([a], [b]) => {
                  // English voices first
                  const aEn = a.startsWith("en");
                  const bEn = b.startsWith("en");
                  if (aEn && !bEn) return -1;
                  if (!aEn && bEn) return 1;
                  return a.localeCompare(b);
                })
                .map(([lang, langVoices]) => (
                  <optgroup key={lang} label={lang}>
                    {langVoices.map((v) => (
                      <option key={v.name} value={v.name}>
                        {v.name}
                      </option>
                    ))}
                  </optgroup>
                ))}
            </select>
          ) : (
            <div className="input-field text-ink-subtle text-sm">
              {isClient ? "Loading voices…" : "Available in browser"}
            </div>
          )}
        </div>

        {/* Rate slider */}
        <div>
          <label className="label flex justify-between">
            Speed / Rate
            <span className="font-mono text-brand-600 normal-case">{rate.toFixed(1)}×</span>
          </label>
          <div className="flex items-center gap-2 mt-3">
            <span className="text-xs text-ink-subtle">0.5×</span>
            <input
              type="range"
              min="0.5"
              max="2"
              step="0.1"
              value={rate}
              onChange={(e) => setRate(parseFloat(e.target.value))}
              className="flex-1"
            />
            <span className="text-xs text-ink-subtle">2×</span>
          </div>
        </div>

        {/* Pitch slider */}
        <div>
          <label className="label flex justify-between">
            Pitch
            <span className="font-mono text-brand-600 normal-case">{pitch.toFixed(1)}</span>
          </label>
          <div className="flex items-center gap-2 mt-3">
            <span className="text-xs text-ink-subtle">Low</span>
            <input
              type="range"
              min="0"
              max="2"
              step="0.1"
              value={pitch}
              onChange={(e) => setPitch(parseFloat(e.target.value))}
              className="flex-1"
            />
            <span className="text-xs text-ink-subtle">High</span>
          </div>
        </div>
      </div>

      {/* Action buttons */}
      <div className="flex flex-wrap gap-3">
        {playState === "idle" || playState === "paused" ? (
          <button
            onClick={handlePlay}
            disabled={!text.trim() || isOverflow}
            className="btn-primary gap-2 min-w-[110px]"
          >
            <svg width="15" height="15" viewBox="0 0 15 15" fill="currentColor">
              <path d="M3.5 2.5l9 5-9 5V2.5z"/>
            </svg>
            {playState === "paused" ? "Resume" : "Play"}
          </button>
        ) : (
          <button onClick={handlePause} className="btn-primary gap-2 min-w-[110px]">
            <svg width="15" height="15" viewBox="0 0 15 15" fill="currentColor">
              <rect x="3" y="2" width="3" height="11" rx="1"/>
              <rect x="9" y="2" width="3" height="11" rx="1"/>
            </svg>
            Pause
          </button>
        )}

        <button
          onClick={handleStop}
          disabled={playState === "idle"}
          className="btn-secondary"
        >
          <svg width="14" height="14" viewBox="0 0 14 14" fill="currentColor">
            <rect x="2" y="2" width="10" height="10" rx="1.5"/>
          </svg>
          Stop
        </button>

        <button
          onClick={handleDownload}
          disabled={!text.trim() || isOverflow}
          className="btn-secondary"
        >
          <svg width="15" height="15" viewBox="0 0 15 15" fill="currentColor">
            <path d="M7.5 1.5v8m0 0l-3-3m3 3l3-3M2 11.5v1a1 1 0 001 1h9a1 1 0 001-1v-1"/>
          </svg>
          Download Audio
        </button>

        <button
          onClick={() => {
            setText("");
            handleStop();
          }}
          disabled={!text}
          className="btn-ghost ml-auto text-ink-muted"
        >
          Clear
        </button>
      </div>

      {isOverflow && (
        <p className="mt-3 text-xs text-red-500">
          Text exceeds the {MAX_CHARS}-character limit. Please shorten your content.
        </p>
      )}
    </div>
  );
}
