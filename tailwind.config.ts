import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50:  "#eff6ff",
          100: "#dbeafe",
          200: "#bfdbfe",
          500: "#3b82f6",
          600: "#2563EB",
          700: "#1d4ed8",
          800: "#1e40af",
        },
        surface: {
          DEFAULT: "#F9FAFB",
          card:    "#FFFFFF",
          border:  "#E5E7EB",
          muted:   "#F3F4F6",
        },
        ink: {
          DEFAULT: "#111827",
          muted:   "#6B7280",
          subtle:  "#9CA3AF",
        },
      },
      fontFamily: {
        display: ["'Playfair Display'", "Georgia", "serif"],
        body:    ["'DM Sans'", "sans-serif"],
        mono:    ["'JetBrains Mono'", "monospace"],
      },
      boxShadow: {
        card:    "0 1px 3px 0 rgb(0 0 0 / 0.07), 0 1px 2px -1px rgb(0 0 0 / 0.07)",
        "card-hover": "0 4px 16px 0 rgb(37 99 235 / 0.12), 0 1px 3px 0 rgb(0 0 0 / 0.08)",
        blue:    "0 0 0 3px rgb(37 99 235 / 0.15)",
      },
      animation: {
        "fade-up":    "fadeUp 0.4s ease both",
        "fade-in":    "fadeIn 0.3s ease both",
        "slide-down": "slideDown 0.35s cubic-bezier(0.16,1,0.3,1) both",
        "pulse-ring": "pulseRing 1.5s cubic-bezier(0.215,0.61,0.355,1) infinite",
      },
      keyframes: {
        fadeUp: {
          from: { opacity: "0", transform: "translateY(14px)" },
          to:   { opacity: "1", transform: "translateY(0)" },
        },
        fadeIn: {
          from: { opacity: "0" },
          to:   { opacity: "1" },
        },
        slideDown: {
          from: { opacity: "0", transform: "translateY(-8px) scaleY(0.97)" },
          to:   { opacity: "1", transform: "translateY(0) scaleY(1)" },
        },
        pulseRing: {
          "0%":   { boxShadow: "0 0 0 0 rgb(37 99 235 / 0.4)" },
          "70%":  { boxShadow: "0 0 0 10px rgb(37 99 235 / 0)" },
          "100%": { boxShadow: "0 0 0 0 rgb(37 99 235 / 0)" },
        },
      },
    },
  },
  plugins: [],
};
export default config;
