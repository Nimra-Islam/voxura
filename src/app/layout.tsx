import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title:       "Voxura — Text to Speech",
  description: "Convert any text to lifelike speech instantly. Download audio, adjust voice, speed & pitch.",
  openGraph: {
    title:       "Voxura — Text to Speech",
    description: "Convert any text to lifelike speech instantly.",
    type:        "website",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@600;700&family=DM+Sans:wght@300;400;500;600&family=JetBrains+Mono:wght@400;500&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-body bg-surface text-ink antialiased">
        {children}
      </body>
    </html>
  );
}
