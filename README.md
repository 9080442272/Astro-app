# AstroGlow — Tamil-First AI-Powered Vedic Astrology Platform

AstroGlow combines **authentic Indian Vedic astrology** (real Lahiri sidereal ephemeris via `astronomy-engine`) with a modern, responsive **Tamil-first (`தமிழ்` / `English`) SaaS UI** and chart-grounded **Astro AI** guidance.

## Key Features Implemented

1. **Design System, Landing Page, Auth & Onboarding**
   - Deep purple (`#24113F`), midnight blue (`#11152E`), gold (`#D8B45A`), and lavender (`#B9A1E8`) cosmic theme with selective glassmorphism and animated starfield SVG.
   - Instant **Tamil / English** bilingual toggle across every screen.
   - Email Sign Up / Login / Forgot Password / Google OAuth (powered by Supabase Auth when configured, or clearly labeled Local/Demo Mode out-of-the-box).
   - Birth details onboarding with searchable **city autocomplete** (65+ Tamil Nadu, India, Sri Lanka, Singapore, Malaysia, UAE, UK, USA, Canada, Australia cities) with automatic latitude, longitude, and IANA timezone detection.

2. **Dashboard & Kundli / Birth Chart (`My Kundli`)**
   - **South Indian (`தென்னிந்திய`)** and **North Indian (`வடஇந்திய`)** interactive chart formats.
   - **Rasi (D1)** and **Navamsa (D9)** charts with clickable house/sign inspectors.
   - Complete Planetary Positions table (`DD°MM'SS"`, Nakshatra, Pada, House, D9 sign, Retrograde/Combust/Vargottama badges, Dignity, Shadbala-inspired Strength Score).
   - 12 Whole-Sign Bhavas grid, Chevvai / Manglik Dosham analysis with cancellation rules, and **Download / Print PDF** support preserving Tamil & English Unicode typography.

3. **Horoscope, Dasha & Transit Analysis**
   - **Daily, Weekly, Monthly & Yearly** predictions across 7 life areas (**Career, Finance, Love, Marriage, Family, Health, Education**) computed from actual **Gochara** transits relative to natal Moon sign and active Dasha lords.
   - **Vimshottari Dasha** 120-year calculation with expandable **Mahadasha → Antardasha → Pratyantardasha** timeline.
   - Live **Sade Sati (`ஏழரை சனி` / Ashtama / Kantaka)**, **Jupiter transit (`குரு பெயர்ச்சி`)**, and **Rahu–Ketu** axis analysis.

4. **Marriage Compatibility (`திருமணப் பொருத்தம்`)**
   - **10 Tamil Porutham (`தச பொருத்தம்`)**: Dinam, Ganam, Mahendram, Stree Deergam, Yoni, Rasi, Rasi Adhipathi, Vasya, Rajju, and Vedhai with simple Tamil & English explanations.
   - **36-Point Ashtakoota Guna Milan** visualized with Recharts.
   - **Chevvai / Manglik Dosham** comparison with clear ethical disclaimer.

5. **Tamil Panchangam (`பஞ்சாங்கம்`) & Muhurtham Finder**
   - Calculated **Tithi, Nakshatra, Yoga, Karana, Vara**, Tamil Month & 60-year Jovian Year, Sunrise & Sunset.
   - **Rahu Kalam, Yamagandam, Gulikai, Abhijit Muhurtham, Brahma Muhurtham, Nalla Neram**, and 24 **Planetary Hora** timings.
   - **Festival Calendar** (2026–2027) and 60-day **Muhurtham Finder** by purpose.

6. **Astro AI Chatbot (Tamil & English)**
   - Serializes the user's **actual calculated chart JSON** (Lagna, Rasi, Nakshatra, planets, degrees, Dasha, transits, Sade Sati) as context.
   - Calls server-side **Supabase Edge Function** (`supabase/functions/astro-ai/index.ts`) when `VITE_ASTRO_AI_ENDPOINT` is configured so OpenAI keys are **never exposed in the browser**.
   - Gracefully runs in clearly badged **Chart-Engine Mode** when no API key is attached.

## Quick Start

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
```

## Optional Backend Setup (Supabase + OpenAI)

1. Create a Supabase project and run [`supabase/schema.sql`](supabase/schema.sql) in the SQL Editor (creates `profiles`, `birth_charts`, `saved_reports`, `chat_messages`, and `reminders` with Row Level Security).
2. Deploy the server-side AI Edge Function:
   ```bash
   supabase functions deploy astro-ai
   supabase secrets set OPENAI_API_KEY=sk-...
   ```
3. Copy `.env.example` to `.env` and fill in `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, and `VITE_ASTRO_AI_ENDPOINT`.

> **Disclaimer:** Traditional Vedic astrological interpretations are for reflection and cultural guidance only — they cannot guarantee factual future outcomes (such as marriage, wealth, or health).
