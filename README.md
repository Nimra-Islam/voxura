# Voxura — Text-to-Speech Web Platform

A clean, conversion-focused TTS app built with **Next.js 14 (App Router)**, **Tailwind CSS**, and **Supabase**.  
Live demo structure: text-input → voice/speed/pitch controls → play/pause/stop/download → optional history for signed-in users.

---

## Feature Overview

| Feature | Guest | Signed-in |
|---|---|---|
| Text-to-Speech playback | ✅ | ✅ |
| Voice, speed & pitch controls | ✅ | ✅ |
| Download audio (.webm) | ✅ | ✅ |
| Conversion history (saved) | ❌ | ✅ |
| Delete history entries | ❌ | ✅ |

---

## Step-by-Step Implementation & Deployment Guide

---

### PART 1 — Initialize the Next.js Project

**1.1 — Prerequisites**

Make sure you have these installed on your machine:
- **Node.js** v18 or newer — https://nodejs.org (download the LTS version)
- **Git** — https://git-scm.com
- **VS Code** — https://code.visualstudio.com (recommended)

Check your versions in a terminal:
```bash
node -v     # should print v18.x or higher
npm -v      # should print 9.x or higher
git --version
```

---

**1.2 — Get the project code**

If you are starting from this repository, clone it:
```bash
git clone https://github.com/YOUR_USERNAME/voxura.git
cd voxura
```

Or if you are setting it up from scratch, create a new Next.js project:
```bash
npx create-next-app@latest voxura \
  --typescript \
  --tailwind \
  --eslint \
  --app \
  --src-dir \
  --import-alias "@/*"
cd voxura
```

Then copy the `src/`, `tailwind.config.ts`, and other files from this repo into the new folder.

---

**1.3 — Install dependencies**

Open the integrated terminal in VS Code (`Ctrl+\`` or `View → Terminal`) and run:

```bash
npm install
```

This installs all packages listed in `package.json`, including:
- `@supabase/supabase-js` — Supabase database & auth client
- `@supabase/auth-helpers-nextjs` — Next.js-specific auth helpers

---

**1.4 — Verify the dev server runs**

```bash
npm run dev
```

Open `http://localhost:3000` in your browser. You should see the Voxura homepage. The TTS console will work immediately (no Supabase keys needed yet for the playback feature — only for saving history).

---

### PART 2 — Set Up Supabase

**2.1 — Create a Supabase project**

1. Go to **https://supabase.com** and sign up / log in.
2. Click **"New project"**.
3. Choose your organization, give the project a name (e.g. `voxura`), set a strong database password, and choose a region close to you.
4. Click **"Create new project"** and wait ~2 minutes for provisioning.

---

**2.2 — Create the database table**

Once your project is ready:

1. In the left sidebar, click **"Table Editor"**, then **"SQL Editor"**.
2. Paste the following SQL and click **"Run"**:

```sql
-- Create the audio history table
CREATE TABLE public.audio_history (
    id           UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id      UUID REFERENCES auth.users(id) ON DELETE CASCADE NULL,
    text_content TEXT NOT NULL,
    voice_name   VARCHAR(255) NOT NULL,
    created_at   TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Enable Row Level Security
ALTER TABLE public.audio_history ENABLE ROW LEVEL SECURITY;

-- Policy: users can only read their own rows
CREATE POLICY "Users can read own history"
  ON public.audio_history
  FOR SELECT
  USING (auth.uid() = user_id);

-- Policy: users can only insert their own rows
CREATE POLICY "Users can insert own history"
  ON public.audio_history
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Policy: users can only delete their own rows
CREATE POLICY "Users can delete own history"
  ON public.audio_history
  FOR DELETE
  USING (auth.uid() = user_id);
```

You should see "Success. No rows returned."

---

**2.3 — Configure Supabase Auth**

1. In the left sidebar go to **Authentication → Settings → Auth Providers**.
2. Confirm **Email** provider is enabled (it is by default).
3. Under **"Email Auth"**, you can:
   - Enable **"Confirm email"** for production (users verify their email before logging in).
   - Disable it for faster local testing (set **"Enable email confirmations"** to OFF).
4. In **Authentication → URL Configuration**, make sure:
   - **Site URL** = `http://localhost:3000` for local dev (change to your Vercel URL after deploy).
   - **Redirect URLs** = add `http://localhost:3000/**` and `https://your-app.vercel.app/**`.

---

**2.4 — Get your API keys**

1. In the left sidebar, click **Settings → API**.
2. Copy these two values — keep them safe:
   - **Project URL** — looks like `https://abcdefghijkl.supabase.co`
   - **Project API Keys → anon public** — a long JWT string

---

### PART 3 — Manage Environment Variables

**3.1 — Create `.env.local` locally**

In the root of your project, create a file called `.env.local`:

```bash
touch .env.local
```

Open it and add your Supabase credentials:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-public-key-here
```

Replace the placeholder values with the real ones from Step 2.4.

> ⚠️ **Important:** `.env.local` is listed in `.gitignore` and will **never** be committed to GitHub. This keeps your keys private.

**3.2 — Restart the dev server**

After creating `.env.local`, restart Next.js to pick up the new variables:

```bash
# Stop the server (Ctrl+C), then restart:
npm run dev
```

Now sign-up and history saving should work fully.

---

### PART 4 — Link the Project to GitHub

**4.1 — Create a GitHub repository**

1. Go to **https://github.com** and log in.
2. Click **"New repository"** (the `+` button → "New repository").
3. Name it `voxura`, set it to **Private** (or Public), and do **not** initialize with a README (you already have one).
4. Click **"Create repository"**.

**4.2 — Push your code**

In your VS Code terminal, inside the `voxura/` folder:

```bash
# Initialize git (skip if already initialized)
git init

# Stage all files
git add .

# Create the first commit
git commit -m "feat: initial Voxura TTS platform"

# Add the remote origin (replace YOUR_USERNAME)
git remote add origin https://github.com/YOUR_USERNAME/voxura.git

# Push to main branch
git branch -M main
git push -u origin main
```

Your code is now on GitHub. Every future `git push` will update the repository.

---

### PART 5 — Deploy to Vercel

**5.1 — Import the repo into Vercel**

1. Go to **https://vercel.com** and sign up / log in (use your GitHub account for easy linking).
2. Click **"Add New → Project"**.
3. Under **"Import Git Repository"**, find and select your `voxura` repo. Click **"Import"**.

**5.2 — Configure the project**

Vercel automatically detects Next.js. On the configuration screen:
- **Framework Preset** — Next.js (auto-detected ✅)
- **Root Directory** — `./` (leave as-is)
- **Build Command** — `npm run build` (default ✅)
- **Output Directory** — leave empty (default ✅)

**5.3 — Add production environment variables**

This is the critical step — your app needs the Supabase keys in production too.

1. Expand the **"Environment Variables"** section on the Vercel import screen.
2. Add the following two variables:

| Name | Value |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | `https://your-project-ref.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | `your-anon-public-key-here` |

3. Make sure both are set for **Production**, **Preview**, and **Development** environments.

**5.4 — Deploy**

Click **"Deploy"**. Vercel will:
1. Pull the code from GitHub
2. Install dependencies (`npm install`)
3. Build the project (`npm run build`)
4. Deploy to a live `.vercel.app` URL in ~60 seconds

You will receive a URL like `https://voxura-abc123.vercel.app` 🎉

**5.5 — Update Supabase auth redirect URLs**

After deployment, go back to Supabase:

1. **Authentication → Settings → URL Configuration**
2. Update **Site URL** to `https://your-app.vercel.app`
3. Under **"Redirect URLs"**, add `https://your-app.vercel.app/**`

This ensures email confirmation links redirect to your live site.

---

### PART 6 — Ongoing Development Workflow

After the initial setup, your workflow is:

```bash
# Make changes locally
npm run dev          # test at localhost:3000

# When ready to deploy:
git add .
git commit -m "feat: your change description"
git push             # Vercel auto-deploys on every push to main
```

Vercel automatically creates **Preview Deployments** for every branch and PR.

---

## Project Structure Reference

```
voxura/
├── src/
│   ├── app/
│   │   ├── globals.css        # Tailwind + custom CSS variables & animations
│   │   ├── layout.tsx         # Root layout, Google Fonts, metadata
│   │   └── page.tsx           # Main page — orchestrates all components
│   │
│   ├── components/
│   │   ├── Navbar.tsx         # Sticky header, dynamic auth buttons
│   │   ├── TTSConsole.tsx     # Text area, voice picker, sliders, playback deck
│   │   ├── HistoryTable.tsx   # Saved history (users) or locked CTA (guests)
│   │   └── AuthModal.tsx      # Sign-in / sign-up modal
│   │
│   └── lib/
│       └── supabaseClient.ts  # Supabase client singleton + TypeScript types
│
├── .env.local                 # Local secrets — NEVER commit this file
├── .env.local.example         # Safe template to share with collaborators
├── .gitignore
├── next.config.mjs
├── package.json
├── postcss.config.js
├── tailwind.config.ts
└── README.md
```

---

## Browser Compatibility

| Browser | TTS Playback | Audio Download |
|---|---|---|
| Chrome 80+ (desktop) | ✅ Excellent | ✅ Good |
| Edge 80+ | ✅ Excellent | ✅ Good |
| Safari 14.5+ (macOS) | ✅ Good | ⚠️ Limited |
| Firefox | ⚠️ Limited voices | ❌ Restricted |
| Chrome (Android) | ✅ Good | ⚠️ Varies |
| Safari (iOS) | ✅ Good | ⚠️ Limited |

> The download feature uses `MediaRecorder` to capture browser speech output. Chrome/Edge provide the best experience. For production-grade audio files (MP3/WAV), integrate a server-side TTS API such as ElevenLabs, Google Cloud TTS, or AWS Polly.

---

## Customization Hints

- **Increase character limit** — change `MAX_CHARS` in `TTSConsole.tsx`
- **Add more auth providers** (Google, GitHub OAuth) — enable them in Supabase Auth → Providers, then call `supabase.auth.signInWithOAuth({ provider: 'google' })`
- **Server-side TTS API** — replace the `handleDownload` function in `TTSConsole.tsx` with a `fetch()` call to a Next.js Route Handler that calls ElevenLabs or Google TTS and streams back an MP3
- **Theming** — all colors are in `tailwind.config.ts` under `colors`; swap `brand-600` to any accent color

---

## License

MIT — free to use, modify, and deploy commercially.
