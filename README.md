# Sadhana Sanctum — Next.js App

Web-first Hindu *Naam Jap* devotional app built with **Next.js (App Router)**, **TypeScript**, and **Tailwind CSS**, featuring all 3 practice phases in a clean modular structure.

## Quick Start

```bash
npm install
npm run dev
```

Open `http://localhost:3000` in your browser.

## Deploy (Vercel)

This project is **Next.js only** (not Expo). In Vercel → **Settings → Build & Development**: **Framework Preset: Next.js**, **Build Command** `npm run build` (default), and **clear Output Directory** (leave blank—do not use Expo’s `dist`). `vercel.json` pins the framework; `next.config.mjs` uses `distDir: "dist"` only as a fallback if the dashboard still points at `dist`.

## Included Features
- **Phase 1 — Tactile Mala (`माला`)**: Procedural Panchamukhi Rudraksha beads (and Tulsi, Chandan, Rakta Chandan, Sphatik, Kamal Gatta) with woven white *Brahma Granthi* knots, rotating 108-step Sri Yantra mandala, and 108th Sumeru temple bell finale.
- **Phase 2 — Voice (`वाचिक`) & Breath (`प्राण`)**: Hands-free microphone cadence/amplitude detection (with offline Simulate button) and an 8-second expanding lotus breath guide.
- **Phase 3 — Write (`लिखित`)**: Glowing golden chandan ink canvas to trace mantras and offer them into rising embers.
- **8 Ishta Devata Themes**: Shiv, Krishna, Ram, Hanuman, Devi, Lakshmi, Saraswati, Ganesha.
- **Smart Sankalpa Input**: Live English-to-Hindi phonetic transliteration (`radhe` → `राधे`) + sacred syllable quick-chips.
- **Offline Sadhana Record**: `localStorage` persistence for lifetime *Akhand Jap*, today's count, and mantra-wise totals, plus Google One-Tap sync scaffold.
