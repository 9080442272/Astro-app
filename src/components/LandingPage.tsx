import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  CalendarDays,
  Check,
  Compass,
  HeartHandshake,
  Orbit,
  ShieldCheck,
  Sparkles,
  Sun,
} from 'lucide-react';
import { Badge, SpotlightCard } from '@your-username/nila-ui';
import { NAKSHATRAS, PLANETS, RASIS } from '@/data/vedicConstants';
import { calculatePanchangam } from '@/lib/panchangam';
import { computePlanets, getLahiriAyanamsa } from '@/lib/ephemeris';
import { t } from '@/lib/i18n';
import type { Language } from '@/types/astrology';

interface LandingPageProps {
  language: Language;
  onToggleLanguage: () => void;
  onOpenAuth: (tab: 'login' | 'signup') => void;
  onStartDemo: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  language,
  onToggleLanguage,
  onOpenAuth,
  onStartDemo,
}) => {
  const [billing, setBilling] = useState<'annual' | 'monthly'>('annual');
  const [region, setRegion] = useState<'IN' | 'GLOBAL'>('IN');

  const liveSky = useMemo(() => {
    const now = new Date();
    const panchang = calculatePanchangam(now);
    const ayanamsa = getLahiriAyanamsa(now);
    const planets = computePlanets(now, 0);
    return { panchang, ayanamsa, planets };
  }, []);

  const features = [
    {
      icon: Compass,
      taTitle: 'துல்லியமான ஜாதகம் (D1 & D9)',
      enTitle: 'Accurate Kundli (D1 & D9)',
      taDesc: 'தென்னிந்திய மற்றும் வடஇந்திய கட்டங்களில் லாகிரி அயனாம்சம் கொண்டு கணிக்கப்பட்ட ராசி & நவாம்சம்.',
      enDesc: 'Interactive South & North Indian charts computed via Lahiri sidereal ephemeris with full planetary degrees.',
    },
    {
      icon: Orbit,
      taTitle: 'விம்ஷோத்தரி திசை & சனிப் பெயர்ச்சி',
      enTitle: 'Vimshottari Dasha & Transits',
      taDesc: 'மகாதிசை, புத்தி, பிரத்தியந்தர காலக்கோடு மற்றும் ஏழரை சனி, குரு, ராகு-கேது பெயர்ச்சி ஆய்வு.',
      enDesc: 'Exact birth balance, expandable Mahadasha–Antardasha timelines, Sade Sati, Guru & Rahu–Ketu analysis.',
    },
    {
      icon: HeartHandshake,
      taTitle: '10 தமிழ் பொருத்தம் & குண மிலான்',
      enTitle: '10 Porutham & Guna Milan',
      taDesc: 'ரஜ்ஜு, வேதை, செவ்வாய் தோஷ நிவர்த்தி மற்றும் 36 புள்ளி அஷ்டகூட திருமணப் பொருத்த ஆய்வு.',
      enDesc: 'Authentic Tamil Dasaporutham, 36-point Ashtakoota, and Chevvai / Manglik Dosham with clear explanations.',
    },
    {
      icon: Sparkles,
      taTitle: 'Astro AI (தமிழ் & English)',
      enTitle: 'Chart-Grounded Astro AI',
      taDesc: 'உங்கள் உண்மையான ஜாதகக் கணிப்பைப் படித்து தனிப்பயன் வழிகாட்டலை தமிழ் & ஆங்கிலத்தில் வழங்கும் AI.',
      enDesc: 'Ask about marriage, career, or current Dasha — answers grounded strictly in your calculated chart data.',
    },
    {
      icon: Sun,
      taTitle: 'தனிப்பயன் ராசி பலன்',
      enTitle: 'Personalized Horoscopes',
      taDesc: 'தினசரி, வாராந்திர, மாதாந்திர, வருடாந்திர பலன்கள் — தொழில், நிதி, காதல், ஆரோக்கியம், கல்வி.',
      enDesc: 'Daily, weekly, monthly & yearly Gochara insights across all 7 life areas tailored to your Moon & Dasha.',
    },
    {
      icon: CalendarDays,
      taTitle: 'தமிழ் பஞ்சாங்கம் & முகூர்த்தம்',
      enTitle: 'Tamil Panchangam & Muhurtham',
      taDesc: 'திதி, நட்சத்திரம், யோகம், கரணம், ராகு காலம், எமகண்டம், ஹோரை மற்றும் சுப முகூர்த்த நாட்கள்.',
      enDesc: 'Live Tithi, Nakshatra, Yoga, Rahu Kalam, Yamagandam, Gulikai, 24 Horas & auspicious Muhurtham finder.',
    },
  ];

  const plans = [
    {
      name: t(language, 'இலவசம்', 'Free'),
      price: region === 'IN' ? '₹0' : '$0',
      period: t(language, 'எப்போதும்', 'forever'),
      desc: t(language, 'அடிப்படை ஜாதகமும் தினசரி பஞ்சாங்கமும்', 'Core Kundli & daily Panchangam'),
      items: [
        t(language, 'D1 ராசி & D9 நவாம்ச கட்டம்', 'D1 Rasi & D9 Navamsa charts'),
        t(language, 'தினசரி பஞ்சாங்கம், கௌரி நல்ல நேரம் & ராகு காலம்', 'Panchangam, Gowri Nalla Neram & Rahu Kalam'),
        t(language, 'மாதத்திற்கு 3 Astro AI கேள்விகள்', '3 Astro AI questions / month'),
      ],
      highlight: false,
    },
    {
      name: t(language, 'கோல்டு', 'Gold'),
      price:
        region === 'IN'
          ? billing === 'annual' ? '₹1,499' : '₹199'
          : billing === 'annual' ? '$59.99' : '$7.99',
      period: billing === 'annual' ? t(language, '/ ஆண்டு', '/ year') : t(language, '/ மாதம்', '/ month'),
      desc:
        billing === 'annual'
          ? t(language, 'ஆண்டுக்கு 37% சேமிப்பு · 7-நாள் இலவச சோதனை', 'Save 37% vs monthly · 7-day trial')
          : t(language, 'குடும்பம் மற்றும் தனிப்பட்ட வழிகாட்டலுக்கு', 'Personalized guidance & daily insights'),
      items: [
        t(language, 'முழுமையான Astro AI (குரல் & எழுத்து)', 'Unlimited Astro AI (Voice + Text)'),
        t(language, '10 தமிழ் பொருத்தம் & குண மிலான்', 'Unlimited 10 Porutham & Guna Milan'),
        t(language, 'பகிரக்கூடிய 9:16 அட்டை & PDF பதிவிறக்கம்', 'Shareable 9:16 cards & PDF Kundli'),
        t(language, 'ஏழரை சனி & குரு பெயர்ச்சி அலர்ட்', 'Sade Sati & Dasha shift alerts'),
      ],
      highlight: true,
    },
    {
      name: t(language, 'ப்ரோ', 'Pro'),
      price:
        region === 'IN'
          ? billing === 'annual' ? '₹3,999' : '₹499'
          : billing === 'annual' ? '$119.99' : '$14.99',
      period: billing === 'annual' ? t(language, '/ ஆண்டு', '/ year') : t(language, '/ மாதம்', '/ month'),
      desc: t(language, 'குடும்ப ஜாதகங்கள் மற்றும் முழுமையான ஆய்வுகளுக்கு', 'For families & deep astrology enthusiasts'),
      items: [
        t(language, '10 குடும்ப ஜாதகங்கள் வரை சேமிக்கலாம்', 'Save up to 10 family charts'),
        t(language, 'முகூர்த்தக் கண்டுபிடிப்பாளர் (60 நாட்கள்)', '60-day Muhurtham scanner'),
        t(language, 'அனைத்து ஒருமுறை PDF அறிக்கைகளுக்கும் முன்னுரிமை', 'Priority Marriage & Transit PDFs'),
      ],
      highlight: false,
    },
  ];

  return (
    <div className="relative z-10 min-h-screen">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-white/8 bg-[#08090a]/75 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#34d399] to-[#10b981] text-[#03140e] shadow-lg shadow-[#34d399]/25">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <div className="font-display text-2xl font-bold leading-none gold-gradient-text tracking-wide">
                AstroGlow
              </div>
              <div className="text-[10px] tracking-[0.18em] uppercase text-[#9da3ae]/80">
                {t(language, 'தமிழ் வேத ஜோதிடம் · AI', 'Vedic Astrology · AI')}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <button
              type="button"
              onClick={onToggleLanguage}
              className="rounded-full border border-[#9da3ae]/25 bg-white/5 px-3 py-1.5 text-xs font-medium text-[#c8ccd4] hover:border-[#34d399]/50 transition cursor-pointer"
            >
              {language === 'ta' ? 'English' : 'தமிழ்'}
            </button>
            <button
              type="button"
              onClick={() => onOpenAuth('login')}
              className="hidden sm:inline-flex rounded-xl border border-white/15 px-3.5 py-2 text-xs font-medium text-[#f7f8f8] hover:bg-white/8 transition cursor-pointer"
            >
              {t(language, 'உள்நுழைக', 'Sign In')}
            </button>
            <button
              type="button"
              onClick={() => onOpenAuth('signup')}
              className="gold-button rounded-xl px-4 py-2 text-xs sm:text-sm cursor-pointer"
            >
              {t(language, 'தொடங்கவும்', 'Get Started')}
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="mx-auto max-w-7xl px-4 pt-12 pb-16 sm:px-6 lg:px-8 lg:pt-20">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7 space-y-6 animate-fade-in-up">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#34d399]/35 bg-[#34d399]/10 px-3.5 py-1.5 text-xs text-[#6ee7b7]">
              <ShieldCheck className="h-3.5 w-3.5" />
              {t(
                language,
                'உண்மையான லாகிரி வானியல் கணக்கீடு · தமிழ் முதல் அனுபவம்',
                'True Lahiri Sidereal Ephemeris · Tamil-First Vedic Platform'
              )}
            </div>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold leading-[1.1] text-[#f7f8f8]">
              {language === 'ta' ? (
                <>
                  பாரம்பரிய <span className="gold-gradient-text">தமிழ் ஜோதிடமும்</span> நவீன AI வழிகாட்டலும்
                </>
              ) : (
                <>
                  Ancient <span className="gold-gradient-text">Vedic Wisdom</span>, Guided by Modern AI
                </>
              )}
            </h1>

            <p className="max-w-2xl text-sm sm:text-base leading-relaxed text-[#9da3ae]">
              {t(
                language,
                'உங்கள் துல்லியமான பிறப்பு நேரத்தின் அடிப்படையில் D1 ராசி, D9 நவாம்சம், விம்ஷோத்தரி திசை, 10 தமிழ் பொருத்தம், பஞ்சாங்கம் மற்றும் தனிப்பயன் Astro AI வழிகாட்டலை ஒரே இடத்தில் பெறுங்கள்.',
                'AstroGlow pairs real astronomical calculations (Lahiri Ayanamsa) with a serene Tamil & English experience — covering Kundli (D1 & D9), Vimshottari Dasha, 10 Tamil Porutham, daily Panchangam, and chart-grounded AI insights.'
              )}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => onOpenAuth('signup')}
                className="gold-button inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm cursor-pointer"
              >
                {t(language, 'என் ஜாதகத்தைக் கணிக்க', 'Create My Birth Chart')}
                <ArrowRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={onStartDemo}
                className="inline-flex items-center gap-2 rounded-xl border border-[#9da3ae]/35 bg-[#101413]/55 px-5 py-3 text-sm font-medium text-[#f7f8f8] hover:border-[#34d399]/60 hover:bg-[#13241e]/70 transition cursor-pointer"
              >
                <Sparkles className="h-4 w-4 text-[#34d399]" />
                {t(language, 'டெமோ முறையில் பார்க்க', 'Explore Demo Chart')}
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-6 pt-4 text-xs text-[#9da3ae]/85">
              <span>✦ {t(language, 'ராகிரி / லாகிரி அயனாம்சம்', 'Lahiri Ayanamsa')}</span>
              <span>✦ {t(language, 'தமிழ் & English ஆதரவு', 'Tamil & English Bilingual')}</span>
              <span>✦ {t(language, 'AI கணிப்பில் உண்மையான ஜாதகத் தரவு', 'Zero Hallucinated Planets')}</span>
            </div>
          </div>

          {/* Right: Live Calculated Celestial Wheel Preview inside Nila UI SpotlightCard */}
          <div className="lg:col-span-5">
            <SpotlightCard variant="featured" size="lg" className="relative overflow-hidden rounded-3xl animate-float-slow">
              {/* Rotating Zodiac SVG Ring */}
              <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 opacity-20 animate-spin-very-slow">
                <svg viewBox="0 0 200 200" className="h-full w-full">
                  <circle cx="100" cy="100" r="92" fill="none" stroke="#34d399" strokeWidth="1" strokeDasharray="4 4" />
                  <circle cx="100" cy="100" r="68" fill="none" stroke="#34d399" strokeWidth="0.8" />
                  {RASIS.map((r, i) => {
                    const angle = (i * 30 - 90) * (Math.PI / 180);
                    return (
                      <text
                        key={r.index}
                        x={100 + Math.cos(angle) * 80}
                        y={100 + Math.sin(angle) * 80}
                        textAnchor="middle"
                        dominantBaseline="middle"
                        fill="#34d399"
                        fontSize="11"
                      >
                        {r.symbol}
                      </text>
                    );
                  })}
                </svg>
              </div>

              <div className="relative space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] uppercase tracking-[0.2em] text-[#34d399] font-semibold">
                    {t(language, 'இன்றைய வானியல் நிலை', 'Live Sidereal Sky')}
                  </span>
                  <Badge variant="success" dot size="sm">
                    {t(language, 'நேரடி கணிப்பு', 'Calculated Live')}
                  </Badge>
                </div>

                <div>
                  <div className="font-display text-2xl font-bold text-[#f7f8f8]">
                    {language === 'ta'
                      ? `${liveSky.panchang.tamilMonth.ta} ${liveSky.panchang.tamilMonth.day} · ${liveSky.panchang.tamilYear.ta}`
                      : `${liveSky.panchang.tamilMonth.en} ${liveSky.panchang.tamilMonth.day} · ${liveSky.panchang.tamilYear.en}`}
                  </div>
                  <div className="text-xs text-[#9da3ae]/85 mt-0.5">
                    {language === 'ta' ? liveSky.panchang.vara.ta : liveSky.panchang.vara.en} · {language === 'ta' ? liveSky.panchang.tithi.ta : liveSky.panchang.tithi.en} · {language === 'ta' ? liveSky.panchang.nakshatra.ta : liveSky.panchang.nakshatra.en}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5 pt-1">
                  {liveSky.planets.slice(0, 6).map((p) => (
                    <div
                      key={p.id}
                      className="flex items-center justify-between rounded-xl bg-[#0c0d10]/70 border border-white/10 px-3 py-2 text-xs"
                    >
                      <span className="font-medium flex items-center gap-1.5" style={{ color: PLANETS[p.id].color }}>
                        <span>{PLANETS[p.id].symbol}</span>
                        <span>{language === 'ta' ? PLANETS[p.id].ta : PLANETS[p.id].en}</span>
                      </span>
                      <span className="text-[11px] text-[#c8ccd4]/90">
                        {language === 'ta' ? RASIS[p.rasiIndex].ta.slice(0, 4) : RASIS[p.rasiIndex].en.slice(0, 3)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="rounded-xl bg-[#34d399]/10 border border-[#34d399]/25 px-3.5 py-2.5 flex items-center justify-between text-xs">
                  <span className="text-[#6ee7b7]">
                    {t(language, 'ராகு காலம் (சென்னை)', 'Rahu Kalam (Chennai)')}
                  </span>
                  <span className="font-mono text-[#f7f8f8]">
                    {liveSky.panchang.rahuKalam.start} – {liveSky.panchang.rahuKalam.end}
                  </span>
                </div>

                <div className="flex items-center justify-between text-[11px] text-[#9da3ae]/75">
                  <span>Lahiri Ayanamsa: {liveSky.ayanamsa.toFixed(2)}°</span>
                  <span>
                    {NAKSHATRAS[liveSky.panchang.nakshatra.index].en}
                  </span>
                </div>
              </div>
            </SpotlightCard>
          </div>
        </div>
      </section>

      {/* Feature Grid */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <div className="text-xs uppercase tracking-[0.22em] text-[#34d399] font-semibold">
            {t(language, 'சிறப்பம்சங்கள்', 'Complete Platform')}
          </div>
          <h2 className="mt-2 font-display text-3xl sm:text-4xl font-bold text-[#f7f8f8]">
            {t(language, 'ஒரே தளத்தில் முழுமையான வேத ஜோதிட சேவைகள்', 'Everything for Authentic Vedic Guidance')}
          </h2>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f) => {
            const Icon = f.icon;
            return (
              <div key={f.enTitle} className="glass-panel rounded-2xl p-6 hover:border-[#34d399]/35 transition group">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#34d399]/15 border border-[#34d399]/30 text-[#6ee7b7] group-hover:scale-105 transition">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 font-display text-xl font-semibold text-[#f7f8f8]">
                  {language === 'ta' ? f.taTitle : f.enTitle}
                </h3>
                <p className="mt-2 text-xs sm:text-sm leading-relaxed text-[#9da3ae]">
                  {language === 'ta' ? f.taDesc : f.enDesc}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Pricing Preview */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto mb-8 space-y-4">
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#f7f8f8]">
            {t(language, 'எளிமையான சந்தா திட்டங்கள்', 'Simple, Transparent Plans')}
          </h2>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <div className="inline-flex rounded-xl bg-[#0c0d10]/80 p-1 border border-white/10 text-xs">
              <button
                type="button"
                onClick={() => setBilling('annual')}
                className={`rounded-lg px-3.5 py-1.5 font-medium transition cursor-pointer ${
                  billing === 'annual' ? 'bg-[#34d399]/22 text-[#6ee7b7]' : 'text-[#9da3ae]'
                }`}
              >
                {t(language, 'ஆண்டு (37% சேமிப்பு)', 'Annual (Save 37%)')}
              </button>
              <button
                type="button"
                onClick={() => setBilling('monthly')}
                className={`rounded-lg px-3.5 py-1.5 font-medium transition cursor-pointer ${
                  billing === 'monthly' ? 'bg-[#34d399]/22 text-[#6ee7b7]' : 'text-[#9da3ae]'
                }`}
              >
                {t(language, 'மாதாந்திரம்', 'Monthly')}
              </button>
            </div>
            <div className="inline-flex rounded-xl bg-[#0c0d10]/80 p-1 border border-white/10 text-xs">
              <button
                type="button"
                onClick={() => setRegion('IN')}
                className={`rounded-lg px-3 py-1.5 font-medium transition cursor-pointer ${
                  region === 'IN' ? 'bg-white/15 text-[#f7f8f8]' : 'text-[#9da3ae]'
                }`}
              >
                🇮🇳 INR
              </button>
              <button
                type="button"
                onClick={() => setRegion('GLOBAL')}
                className={`rounded-lg px-3 py-1.5 font-medium transition cursor-pointer ${
                  region === 'GLOBAL' ? 'bg-white/15 text-[#f7f8f8]' : 'text-[#9da3ae]'
                }`}
              >
                🌎 USD
              </button>
            </div>
          </div>
        </div>
        <div className="grid gap-5 md:grid-cols-3">
          {plans.map((p) => (
            <div
              key={p.name}
              className={`rounded-2xl p-6 flex flex-col justify-between ${
                p.highlight ? 'glass-panel-gold' : 'glass-panel'
              }`}
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-display text-2xl font-bold text-[#f7f8f8]">{p.name}</span>
                  {p.highlight && (
                    <span className="rounded-full bg-[#34d399]/20 border border-[#34d399]/45 px-2.5 py-0.5 text-[10px] font-semibold text-[#6ee7b7]">
                      {t(language, 'பிரபலம்', 'Popular')}
                    </span>
                  )}
                </div>
                <div className="mt-3 flex items-baseline gap-1.5">
                  <span className="font-display text-4xl font-bold gold-gradient-text">{p.price}</span>
                  <span className="text-xs text-[#9da3ae]/75">{p.period}</span>
                </div>
                <p className="mt-1.5 text-xs text-[#9da3ae]">{p.desc}</p>
                <ul className="mt-5 space-y-2.5 text-xs text-[#e5e7eb]">
                  {p.items.map((item) => (
                    <li key={item} className="flex items-start gap-2">
                      <Check className="h-4 w-4 text-[#34d399] shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <button
                type="button"
                onClick={() => onOpenAuth('signup')}
                className={`mt-6 w-full rounded-xl py-2.5 text-xs font-semibold transition cursor-pointer ${
                  p.highlight
                    ? 'gold-button'
                    : 'border border-[#9da3ae]/30 bg-white/5 text-[#f7f8f8] hover:border-[#34d399]/50'
                }`}
              >
                {t(language, 'தொடங்கவும்', 'Choose Plan')}
              </button>
            </div>
          ))}
        </div>

        {/* One-Off Report Upsells (Hybrid Monetization Benchmark) */}
        <div className="mt-6 glass-subtle rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
          <div>
            <div className="font-semibold text-[#6ee7b7]">
              {t(language, 'ஒருமுறை PDF அறிக்கைகளும் கிடைக்கின்றன', 'Prefer a one-time report? No subscription needed.')}
            </div>
            <div className="text-[#9da3ae] mt-0.5">
              {region === 'IN'
                ? 'Detailed Marriage Compatibility PDF (₹99) · 12-Month Transit Outlook PDF (₹199)'
                : 'Detailed Marriage Compatibility PDF ($6.99) · 12-Month Transit Outlook PDF ($9.99)'}
            </div>
          </div>
          <button
            type="button"
            onClick={onStartDemo}
            className="shrink-0 rounded-xl border border-[#34d399]/35 bg-[#34d399]/12 px-4 py-2 text-xs font-medium text-[#6ee7b7] hover:bg-[#34d399]/20 cursor-pointer"
          >
            {t(language, 'மாதிரி அறிக்கையைப் பார்', 'Preview Sample Report')}
          </button>
        </div>
      </section>

      <footer className="border-t border-white/8 py-8 text-center text-xs text-[#7c828d]">
        <div className="mx-auto max-w-6xl px-4 space-y-1.5">
          <div className="font-display text-base gold-gradient-text">AstroGlow</div>
          <p>
            {t(
              language,
              'பாரம்பரிய வேத ஜோதிட விளக்கங்கள் வழிகாட்டலுக்காக மட்டுமே; உறுதியான எதிர்கால கணிப்புகள் அல்ல.',
              'Traditional Vedic astrological interpretations are for reflection and guidance — never guaranteed factual predictions.'
            )}
          </p>
        </div>
      </footer>
    </div>
  );
};
