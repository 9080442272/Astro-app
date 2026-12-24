import React, { useMemo, useState } from 'react';
import { CalendarDays, Clock, Sparkles, Sunrise, Sunset } from 'lucide-react';
import { PLANETS, TAMIL_FESTIVALS } from '@/data/vedicConstants';
import { calculatePanchangam, findMuhurthamDates } from '@/lib/panchangam';
import { CityAutocomplete } from '@/components/CityAutocomplete';
import type { BirthDetails, CityInfo, Language, PanchangamSystem } from '@/types/astrology';
import { formatDateShort } from '@/lib/utils';
import { t } from '@/lib/i18n';

interface PanchangamViewProps {
  defaultLocation: BirthDetails;
  language: Language;
}

export const PanchangamView: React.FC<PanchangamViewProps> = ({
  defaultLocation,
  language,
}) => {
  const [selectedDateStr, setSelectedDateStr] = useState(() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  });
  const [loc, setLoc] = useState({
    city: defaultLocation.city,
    country: defaultLocation.country,
    lat: defaultLocation.latitude,
    lon: defaultLocation.longitude,
    tz: defaultLocation.timezone,
  });
  const [activeTab, setActiveTab] = useState<'daily' | 'muhurtham' | 'festivals'>('daily');
  const [system, setSystem] = useState<PanchangamSystem>('thirukanitha');
  const [purpose, setPurpose] = useState<'marriage' | 'housewarming' | 'business' | 'vehicle' | 'naming'>('marriage');

  const selectedDate = useMemo(() => {
    const [y, m, d] = selectedDateStr.split('-').map(Number);
    return new Date(y, (m || 1) - 1, d || 1);
  }, [selectedDateStr]);

  const panchang = useMemo(() => calculatePanchangam(selectedDate, loc, system), [selectedDate, loc, system]);
  const muhurthams = useMemo(
    () => findMuhurthamDates(selectedDate, purpose, loc, 60),
    [selectedDate, purpose, loc]
  );

  const handleSelectCity = (c: CityInfo) => {
    setLoc({ city: c.name, country: c.country, lat: c.lat, lon: c.lon, tz: c.tz });
  };

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#f5f1fa]">
            {t(language, 'தமிழ் பஞ்சாங்கம் & முகூர்த்தம்', 'Tamil Panchangam & Muhurtham')}
          </h1>
          <p className="text-xs sm:text-sm text-[#b9a1e8]/85 mt-1">
            {t(
              language,
              'திதி, நட்சத்திரம், யோகம், கரணம், ராகு காலம், எமகண்டம், குளிகை & சுப முகூர்த்தங்கள்',
              'Tithi, Nakshatra, Yoga, Karana, Rahu Kalam, Yamagandam, Gulikai & planetary Horas'
            )}
          </p>
        </div>

        <div className="inline-flex rounded-xl bg-[#0e1026]/80 p-1 border border-white/10">
          {([
            { id: 'daily', ta: 'தினசரி', en: 'Daily' },
            { id: 'muhurtham', ta: 'முகூர்த்தம்', en: 'Muhurtham' },
            { id: 'festivals', ta: 'பண்டிகைகள்', en: 'Festivals' },
          ] as const).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id)}
              className={`rounded-lg px-3.5 py-2 text-xs font-medium transition cursor-pointer ${
                activeTab === item.id ? 'bg-[#D8B45A]/22 text-[#f2d98d]' : 'text-[#b9a1e8]'
              }`}
            >
              {language === 'ta' ? item.ta : item.en}
            </button>
          ))}
        </div>
      </div>

      {/* Date, Location & System Bar */}
      <div className="glass-panel rounded-2xl p-4 grid gap-4 md:grid-cols-12 items-start">
        <div className="md:col-span-4">
          <label className="block text-[11px] text-[#b9a1e8]/80 mb-1">
            {t(language, 'தேதி தேர்வு', 'Select Date')}
          </label>
          <div className="relative">
            <CalendarDays className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#D8B45A]/80 pointer-events-none" />
            <input
              type="date"
              value={selectedDateStr}
              onChange={(e) => setSelectedDateStr(e.target.value)}
              className="w-full rounded-xl bg-[#0e1026]/80 border border-[#b9a1e8]/20 pl-10 pr-3.5 py-2.5 text-sm text-[#f5f1fa] focus:outline-none focus:border-[#D8B45A]/70"
            />
          </div>
        </div>
        <div className="md:col-span-5">
          <label className="block text-[11px] text-[#b9a1e8]/80 mb-1">
            {t(language, 'இடம் (சூரிய உதய கணக்கிற்கு)', 'Location (exact Sunrise/Sunset)')}
          </label>
          <CityAutocomplete
            value={loc.city}
            country={loc.country}
            timezone={loc.tz}
            language={language}
            onSelect={handleSelectCity}
          />
        </div>
        <div className="md:col-span-3">
          <label className="block text-[11px] text-[#b9a1e8]/80 mb-1">
            {t(language, 'பஞ்சாங்க முறை', 'Calculation System')}
          </label>
          <div className="grid grid-cols-2 rounded-xl bg-[#0e1026]/80 p-1 border border-white/10">
            <button
              type="button"
              onClick={() => setSystem('thirukanitha')}
              className={`rounded-lg py-1.5 text-[11px] font-medium transition cursor-pointer ${
                system === 'thirukanitha' ? 'bg-[#D8B45A]/22 text-[#f2d98d]' : 'text-[#b9a1e8]'
              }`}
            >
              {t(language, 'திருக்கணிதம்', 'Thirukanitha')}
            </button>
            <button
              type="button"
              onClick={() => setSystem('wakya')}
              className={`rounded-lg py-1.5 text-[11px] font-medium transition cursor-pointer ${
                system === 'wakya' ? 'bg-[#D8B45A]/22 text-[#f2d98d]' : 'text-[#b9a1e8]'
              }`}
            >
              {t(language, 'வாக்கியம்', 'Wakya')}
            </button>
          </div>
          {system === 'wakya' && (
            <div className="mt-1 text-[10px] text-[#b9a1e8]/65">
              {t(language, 'பாரம்பரிய கோவில் கணக்கீடு (அயனாம்ச ஈடுபாடு)', 'Traditional temple offset approximation')}
            </div>
          )}
        </div>
      </div>

      {activeTab === 'daily' && (
        <div className="space-y-5">
          {/* Tamil Calendar Banner */}
          <div className="glass-panel-gold rounded-3xl p-6 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="space-y-1.5">
              <div className="text-[11px] uppercase tracking-[0.2em] text-[#D8B45A] font-semibold">
                {language === 'ta' ? `${panchang.tamilYear.ta} வருடம்` : `${panchang.tamilYear.en} Year`}
              </div>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#f8f4ff]">
                {language === 'ta'
                  ? `${panchang.tamilMonth.ta} ${panchang.tamilMonth.day} · ${panchang.vara.ta}`
                  : `${panchang.tamilMonth.en} ${panchang.tamilMonth.day} · ${panchang.vara.en}`}
              </h2>
              <p className="text-xs sm:text-sm text-[#d6c9ee] max-w-2xl">
                {language === 'ta' ? panchang.dayQualityNote.ta : panchang.dayQualityNote.en}
              </p>
            </div>
            <div className="flex flex-wrap gap-3 shrink-0">
              <div className="rounded-xl bg-[#0f1229]/80 border border-white/10 px-4 py-2.5 flex items-center gap-2 text-xs">
                <Sunrise className="h-4 w-4 text-amber-300" />
                <div>
                  <div className="text-[10px] text-[#b9a1e8]/75">{t(language, 'சூரிய உதயம்', 'Sunrise')}</div>
                  <div className="font-mono font-semibold text-[#f5f1fa]">{panchang.sunrise}</div>
                </div>
              </div>
              <div className="rounded-xl bg-[#0f1229]/80 border border-white/10 px-4 py-2.5 flex items-center gap-2 text-xs">
                <Sunset className="h-4 w-4 text-orange-300" />
                <div>
                  <div className="text-[10px] text-[#b9a1e8]/75">{t(language, 'சூரிய அஸ்தமனம்', 'Sunset')}</div>
                  <div className="font-mono font-semibold text-[#f5f1fa]">{panchang.sunset}</div>
                </div>
              </div>
            </div>
          </div>

          {/* 5 Angas of Panchangam */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                label: t(language, 'திதி (Tithi)', 'Tithi'),
                value: language === 'ta' ? panchang.tithi.ta : panchang.tithi.en,
                sub: `${panchang.tithi.paksha === 'shukla' ? t(language, 'வளர்பிறை', 'Shukla') : t(language, 'தேய்பிறை', 'Krishna')} · ${t(language, 'முடிவு', 'Ends')}: ${panchang.tithi.endTime}`,
              },
              {
                label: t(language, 'நட்சத்திரம் (Nakshatra)', 'Nakshatra'),
                value: language === 'ta' ? panchang.nakshatra.ta : panchang.nakshatra.en,
                sub: `${language === 'ta' ? PLANETS[panchang.nakshatra.lord].ta : panchang.nakshatra.lord} · ${t(language, 'முடிவு', 'Ends')}: ${panchang.nakshatra.endTime}`,
              },
              {
                label: t(language, 'யோகம் (Yoga)', 'Yoga'),
                value: language === 'ta' ? panchang.yoga.ta : panchang.yoga.en,
                sub: panchang.yoga.auspicious ? t(language, 'சுப யோகம்', 'Auspicious') : t(language, 'கவனம்', 'Caution'),
              },
              {
                label: t(language, 'கரணம் (Karana)', 'Karana'),
                value: language === 'ta' ? panchang.karana.ta : panchang.karana.en,
                sub: `${t(language, 'கிழமை', 'Vara')}: ${language === 'ta' ? panchang.vara.ta : panchang.vara.en}`,
              },
            ].map((item) => (
              <div key={item.label} className="glass-panel rounded-2xl p-4">
                <div className="text-[11px] uppercase tracking-wider text-[#b9a1e8]/75">{item.label}</div>
                <div className="mt-1.5 font-display text-2xl font-semibold text-[#f2d98d]">{item.value}</div>
                <div className="mt-1 text-xs text-[#cfc2ea]">{item.sub}</div>
              </div>
            ))}
          </div>

          {/* Auspicious & Inauspicious Timings */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {[
              { title: t(language, 'ராகு காலம்', 'Rahu Kalam'), window: panchang.rahuKalam, tone: 'border-rose-400/30 bg-rose-500/8 text-rose-200' },
              { title: t(language, 'எமகண்டம்', 'Yamagandam'), window: panchang.yamagandam, tone: 'border-orange-400/30 bg-orange-500/8 text-orange-200' },
              { title: t(language, 'குளிகை', 'Gulikai Kalam'), window: panchang.gulikai, tone: 'border-amber-400/30 bg-amber-500/8 text-amber-200' },
              { title: t(language, 'அபிஜித் முகூர்த்தம்', 'Abhijit Muhurtham'), window: panchang.abhijitMuhurtham, tone: 'border-emerald-400/30 bg-emerald-500/8 text-emerald-200' },
              { title: t(language, 'பிரம்ம முகூர்த்தம்', 'Brahma Muhurtham'), window: panchang.brahmaMuhurtham, tone: 'border-[#D8B45A]/35 bg-[#D8B45A]/10 text-[#f2d98d]' },
              { title: t(language, 'நல்ல நேரம் (காலை)', 'Nalla Neram (AM)'), window: panchang.nallaNeram[0], tone: 'border-emerald-400/30 bg-emerald-500/8 text-emerald-200' },
            ].map((slot) => (
              <div key={slot.title} className={`rounded-2xl border p-4 flex items-center justify-between ${slot.tone}`}>
                <div className="flex items-center gap-2 text-xs font-semibold">
                  <Clock className="h-4 w-4 shrink-0" />
                  <span>{slot.title}</span>
                </div>
                <span className="font-mono text-xs font-semibold text-[#f5f1fa]">
                  {slot.window.start} – {slot.window.end}
                </span>
              </div>
            ))}
          </div>

          {/* Gowri Nalla Neram (8 Daytime Slots) */}
          <div className="glass-panel rounded-2xl p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <h3 className="font-display text-2xl font-semibold text-[#f5f1fa]">
                {t(language, 'கௌரி நல்ல நேரம் (Gowri Panchangam)', 'Gowri Nalla Neram (Daytime)')}
              </h3>
              <span className="text-[11px] text-[#b9a1e8]/75">
                {t(language, 'தினசரி அட்டவணை', '8 traditional daylight segments')}
              </span>
            </div>
            <div className="grid gap-2.5 grid-cols-2 sm:grid-cols-4">
              {panchang.gowriNallaNeram.map((g) => (
                <div
                  key={g.slot}
                  className={`rounded-xl border p-3 text-xs ${
                    g.quality === 'auspicious'
                      ? 'bg-emerald-500/10 border-emerald-400/30'
                      : 'bg-rose-500/8 border-rose-400/25'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className={`font-semibold ${g.quality === 'auspicious' ? 'text-emerald-200' : 'text-rose-200'}`}>
                      {language === 'ta' ? g.name.ta : g.name.en}
                    </span>
                    <span className="text-[9px] uppercase tracking-wider text-[#b9a1e8]/75">
                      {g.quality === 'auspicious' ? t(language, 'சுபம்', 'Good') : t(language, 'தவிர்க', 'Avoid')}
                    </span>
                  </div>
                  <div className="mt-1 font-mono text-[10px] text-[#ece4f9]">
                    {g.start} – {g.end}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 24 Planetary Hora Timings */}
          <div className="glass-panel rounded-2xl p-5">
            <h3 className="font-display text-2xl font-semibold text-[#f5f1fa] mb-4">
              {t(language, 'தினசரி ஹோரை நேரங்கள் (24 Horas)', 'Daily Planetary Hora Timings')}
            </h3>
            <div className="grid gap-2 grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
              {panchang.horas.map((h) => (
                <div
                  key={h.hourNumber}
                  className={`rounded-xl border p-2.5 text-xs ${
                    h.quality === 'auspicious'
                      ? 'bg-emerald-500/8 border-emerald-400/25'
                      : h.quality === 'caution'
                      ? 'bg-rose-500/6 border-rose-400/20'
                      : 'bg-white/[0.03] border-white/10'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold" style={{ color: PLANETS[h.planet].color }}>
                      {PLANETS[h.planet].symbol} {language === 'ta' ? PLANETS[h.planet].shortTa : PLANETS[h.planet].shortEn}
                    </span>
                    <span className="text-[9px] text-[#b9a1e8]/70">{h.isDay ? 'DAY' : 'NGT'}</span>
                  </div>
                  <div className="mt-1 font-mono text-[10px] text-[#dcd0f6]">{h.start}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'muhurtham' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {([
              { id: 'marriage', ta: 'திருமணம்', en: 'Marriage' },
              { id: 'housewarming', ta: 'கிரகப்பிரவேசம்', en: 'Griha Pravesham' },
              { id: 'business', ta: 'தொழில் தொடக்கம்', en: 'Business Launch' },
              { id: 'vehicle', ta: 'வாகனம் வாங்க', en: 'Vehicle Purchase' },
              { id: 'naming', ta: 'பெயர் சூட்டுதல்', en: 'Naming Ceremony' },
            ] as const).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setPurpose(item.id)}
                className={`rounded-full px-4 py-1.5 text-xs font-medium border transition cursor-pointer ${
                  purpose === item.id
                    ? 'bg-[#D8B45A]/22 border-[#D8B45A] text-[#f2d98d]'
                    : 'bg-white/5 border-white/12 text-[#cfc2ea] hover:border-[#b9a1e8]/45'
                }`}
              >
                {language === 'ta' ? item.ta : item.en}
              </button>
            ))}
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {muhurthams.map((m) => (
              <div key={m.date.toISOString()} className="glass-panel rounded-2xl p-4 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <div className="font-display text-xl font-bold text-[#f5f1fa]">
                      {formatDateShort(m.date, language)}
                    </div>
                    <div className="text-[11px] text-[#D8B45A]">{m.tamilDateLabel}</div>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 border border-emerald-400/30 px-2.5 py-1 text-xs font-semibold text-emerald-300">
                    <Sparkles className="h-3 w-3" /> {m.score}%
                  </span>
                </div>
                <div className="text-xs text-[#d6c9ee]">
                  {language === 'ta' ? m.vara.ta : m.vara.en} · {language === 'ta' ? m.tithi.ta : m.tithi.en} · {language === 'ta' ? m.nakshatra.ta : m.nakshatra.en}
                </div>
                <div className="pt-2 border-t border-white/8 text-[11px] text-[#f2d98d] flex justify-between">
                  <span>{t(language, 'சுப முகூர்த்த நேரம்', 'Best Window')}</span>
                  <span className="font-mono">{m.bestWindow.start} – {m.bestWindow.end}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'festivals' && (
        <div className="grid gap-4 md:grid-cols-2">
          {TAMIL_FESTIVALS.map((fest) => (
            <div key={fest.date} className="glass-panel rounded-2xl p-4 flex items-start justify-between gap-3">
              <div>
                <div className="text-[11px] font-mono text-[#D8B45A]">{fest.date}</div>
                <h3 className="font-display text-xl font-semibold text-[#f5f1fa] mt-0.5">
                  {language === 'ta' ? fest.ta : fest.en}
                </h3>
                <p className="text-xs text-[#cfc2ea] mt-1">
                  {language === 'ta' ? fest.noteTa : fest.noteEn}
                </p>
              </div>
              <span className="rounded-full bg-[#B9A1E8]/15 border border-[#B9A1E8]/30 px-2.5 py-0.5 text-[10px] text-[#dcd0f6] capitalize shrink-0">
                {fest.category}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
