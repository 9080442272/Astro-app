import React, { useState } from 'react';
import { BookOpen, CheckCircle2, ChevronDown, ChevronRight, Orbit, Sparkles, AlertTriangle } from 'lucide-react';
import { DASHA_MEANINGS, getTransitHouseMeaning } from '@/data/dashaMeanings';
import { PLANETS, PLANET_ORDER, RASIS } from '@/data/vedicConstants';
import type { BirthChart, DashaPeriod, Language, TransitSnapshot } from '@/types/astrology';
import { formatDateShort } from '@/lib/utils';
import { t } from '@/lib/i18n';

interface DashaTransitViewProps {
  chart: BirthChart;
  transits: TransitSnapshot;
  language: Language;
}

export const DashaTransitView: React.FC<DashaTransitViewProps> = ({
  chart,
  transits,
  language,
}) => {
  const [expandedMaha, setExpandedMaha] = useState<string>(chart.currentMahadasha.lord);
  const [tab, setTab] = useState<'dasha' | 'transits' | 'guide'>('dasha');

  const totalYears = chart.dashas.reduce((acc, d) => acc + d.durationYears, 0);

  const renderLabel = (p: DashaPeriod) =>
    language === 'ta' ? PLANETS[p.lord].ta : PLANETS[p.lord].en;

  const activeMahaGuide = DASHA_MEANINGS[chart.currentMahadasha.lord];
  const activeAntarGuide = DASHA_MEANINGS[chart.currentAntardasha.lord];
  const activePratyGuide = DASHA_MEANINGS[chart.currentPratyantardasha.lord];

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#f5f1fa]">
            {t(language, 'விம்ஷோத்தரி திசை & பெயர்ச்சி', 'Vimshottari Dasha & Transits')}
          </h1>
          <p className="text-xs sm:text-sm text-[#b9a1e8]/85 mt-1">
            {t(
              language,
              'மகாதிசை, புத்தி, பிரத்தியந்தர விளக்கங்கள் மற்றும் ஏழரை சனி / குரு / ராகு–கேது பெயர்ச்சி',
              'Understand what every Dasha planet & live transit means and what each one activates in your life'
            )}
          </p>
        </div>

        <div className="inline-flex flex-wrap rounded-xl bg-[#0e1026]/80 p-1 border border-white/10">
          <button
            type="button"
            onClick={() => setTab('dasha')}
            className={`rounded-lg px-3.5 py-2 text-xs font-medium transition cursor-pointer ${
              tab === 'dasha' ? 'bg-[#D8B45A]/22 text-[#f2d98d]' : 'text-[#b9a1e8]'
            }`}
          >
            {t(language, 'திசை Timeline', 'Dasha Timeline')}
          </button>
          <button
            type="button"
            onClick={() => setTab('transits')}
            className={`rounded-lg px-3.5 py-2 text-xs font-medium transition cursor-pointer ${
              tab === 'transits' ? 'bg-[#D8B45A]/22 text-[#f2d98d]' : 'text-[#b9a1e8]'
            }`}
          >
            {t(language, 'பெயர்ச்சி & ஏழரை சனி', 'Transits & Sade Sati')}
          </button>
          <button
            type="button"
            onClick={() => setTab('guide')}
            className={`rounded-lg px-3.5 py-2 text-xs font-medium transition cursor-pointer ${
              tab === 'guide' ? 'bg-[#D8B45A]/22 text-[#f2d98d]' : 'text-[#b9a1e8]'
            }`}
          >
            {t(language, '9 கிரக விளக்கம்', 'All 9 Dashas Guide')}
          </button>
        </div>
      </div>

      {/* Active Dasha Trio Card */}
      <div className="glass-panel-gold rounded-3xl p-5 sm:p-6 space-y-5">
        <div className="flex items-center gap-2 text-[11px] uppercase tracking-[0.2em] text-[#D8B45A] font-semibold">
          <Orbit className="h-3.5 w-3.5" />
          {t(language, 'தற்போது நடக்கும் தசா–புத்தி–அந்தரம்', 'Currently Active Dasha Trio')}
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          {[
            {
              label: t(language, 'மகாதிசை (முக்கிய அத்தியாயம்)', 'Mahadasha (Major Chapter)'),
              period: chart.currentMahadasha,
              guide: activeMahaGuide,
            },
            {
              label: t(language, 'புத்தி (உப காலம்)', 'Antardasha (Sub-Chapter)'),
              period: chart.currentAntardasha,
              guide: activeAntarGuide,
            },
            {
              label: t(language, 'அந்தரம் (நுண் காலம்)', 'Pratyantardasha (Fine Trigger)'),
              period: chart.currentPratyantardasha,
              guide: activePratyGuide,
            },
          ].map((item) => (
            <div key={item.label} className="rounded-2xl bg-[#100d26]/80 border border-[#D8B45A]/30 p-4 space-y-1.5">
              <div className="text-[11px] text-[#b9a1e8]/80">{item.label}</div>
              <div
                className="font-display text-2xl font-bold flex items-center gap-2"
                style={{ color: PLANETS[item.period.lord].color }}
              >
                <span>{PLANETS[item.period.lord].symbol}</span>
                <span>{renderLabel(item.period)}</span>
              </div>
              <div className="text-[11px] text-[#f2d98d] font-medium">
                {language === 'ta' ? item.guide.title.ta : item.guide.title.en}
              </div>
              <div className="text-[10px] text-[#dcd0f6]/75">
                {formatDateShort(item.period.start, language)} – {formatDateShort(item.period.end, language)}
              </div>
            </div>
          ))}
        </div>

        {/* How Your Active Combination Works Together */}
        <div className="rounded-2xl bg-[#181236]/80 border border-[#b9a1e8]/22 p-4 space-y-2">
          <div className="text-xs font-semibold text-[#f2d98d] flex items-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5" />
            {t(
              language,
              `உங்கள் நடப்பு ${PLANETS[chart.currentMahadasha.lord].ta} – ${PLANETS[chart.currentAntardasha.lord].ta} காலம் என்ன செய்யும்?`,
              `What Your Active ${chart.currentMahadasha.lord} – ${chart.currentAntardasha.lord} Combination Does`
            )}
          </div>
          <p className="text-xs sm:text-sm leading-relaxed text-[#e3d9f5]">
            {language === 'ta'
              ? `முக்கிய அத்தியாயமாகிய ${PLANETS[chart.currentMahadasha.lord].ta} மகாதிசை: ${activeMahaGuide.coreTheme.ta} இதன் உள்ளே நடக்கும் ${PLANETS[chart.currentAntardasha.lord].ta} புத்தி: ${activeAntarGuide.whatItDoes.ta} உடனடித் தூண்டுதலாக ${PLANETS[chart.currentPratyantardasha.lord].ta} அந்தரம் ${activePratyGuide.lifeAreas.ta} ஆகிய பகுதிகளில் கவனம் செலுத்தும்.`
              : `Your major chapter (${chart.currentMahadasha.lord} Mahadasha) sets the background: ${activeMahaGuide.coreTheme.en} Inside it, ${chart.currentAntardasha.lord} Antardasha actively delivers results: ${activeAntarGuide.whatItDoes.en} Right now, ${chart.currentPratyantardasha.lord} Pratyantardasha fine-tunes daily focus around ${activePratyGuide.lifeAreas.en}.`}
          </p>
        </div>

        {/* Visual 120-Year Proportional Timeline */}
        <div>
          <div className="text-[11px] text-[#b9a1e8]/75 mb-2">
            {t(language, 'வாழ்நாள் மகாதிசை காலக்கோடு (அர்த்தம் பார்க்க கிளிக் செய்க)', 'Lifetime Mahadasha Timeline (click any planet to expand meaning & sub-periods)')}
          </div>
          <div className="flex h-8 w-full overflow-hidden rounded-xl border border-white/15 bg-[#0c0e22]">
            {chart.dashas.map((d) => {
              const pct = (d.durationYears / totalYears) * 100;
              return (
                <button
                  key={`${d.lord}-${d.start.toISOString()}`}
                  type="button"
                  onClick={() => {
                    setExpandedMaha(d.lord);
                    setTab('dasha');
                  }}
                  title={`${PLANETS[d.lord].en}: ${DASHA_MEANINGS[d.lord].title.en}`}
                  style={{
                    width: `${pct}%`,
                    backgroundColor: PLANETS[d.lord].color,
                    opacity: d.isCurrent ? 0.95 : 0.42,
                  }}
                  className={`relative h-full border-r border-[#0b0d1f] text-[9px] font-bold text-[#140c24] transition hover:opacity-100 cursor-pointer flex items-center justify-center overflow-hidden ${
                    d.isCurrent ? 'ring-2 ring-inset ring-white/80' : ''
                  }`}
                >
                  {pct > 7 ? (language === 'ta' ? PLANETS[d.lord].shortTa : PLANETS[d.lord].shortEn) : ''}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {tab === 'dasha' && (
        <div className="space-y-3">
          {chart.dashas.map((maha) => {
            const isOpen = expandedMaha === maha.lord;
            const guide = DASHA_MEANINGS[maha.lord];
            return (
              <div
                key={`${maha.lord}-${maha.start.toISOString()}`}
                className={`rounded-2xl overflow-hidden transition ${
                  maha.isCurrent ? 'glass-panel-gold' : 'glass-panel'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setExpandedMaha(isOpen ? '' : maha.lord)}
                  className="w-full flex flex-wrap items-center justify-between gap-3 px-5 py-4 text-left cursor-pointer hover:bg-white/[0.03]"
                >
                  <div className="flex items-center gap-3">
                    {isOpen ? (
                      <ChevronDown className="h-4 w-4 text-[#D8B45A]" />
                    ) : (
                      <ChevronRight className="h-4 w-4 text-[#b9a1e8]" />
                    )}
                    <span className="text-xl" style={{ color: PLANETS[maha.lord].color }}>
                      {PLANETS[maha.lord].symbol}
                    </span>
                    <div>
                      <div className="font-display text-xl font-semibold text-[#f5f1fa] flex flex-wrap items-center gap-2">
                        <span>{t(language, `${PLANETS[maha.lord].ta} மகாதிசை`, `${maha.lord} Mahadasha`)}</span>
                        <span className="text-xs font-sans font-normal text-[#f2d98d]/90">
                          — {language === 'ta' ? guide.title.ta : guide.title.en}
                        </span>
                        {maha.isCurrent && (
                          <span className="rounded-full bg-[#D8B45A]/25 border border-[#D8B45A]/50 px-2 py-0.5 text-[10px] font-sans font-semibold text-[#f2d98d]">
                            {t(language, 'நடப்பு', 'Active')}
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-[#b9a1e8]/80">
                        {formatDateShort(maha.start, language)} – {formatDateShort(maha.end, language)} ({maha.durationYears.toFixed(1)} {t(language, 'ஆண்டுகள்', 'yrs')})
                      </div>
                    </div>
                  </div>
                </button>

                {isOpen && (
                  <div className="border-t border-white/10 bg-[#0d1024]/55 p-4 sm:p-5 space-y-4">
                    {/* Detailed Meaning Card Inside Every Expanded Mahadasha */}
                    <div className="rounded-xl bg-[#191334]/80 border border-[#D8B45A]/25 p-4 space-y-3">
                      <p className="text-xs sm:text-sm leading-relaxed text-[#e5dbf7]">
                        {language === 'ta' ? guide.whatItDoes.ta : guide.whatItDoes.en}
                      </p>
                      <div className="grid gap-3 md:grid-cols-2 text-xs">
                        <div className="space-y-1.5">
                          <div className="text-[11px] font-semibold text-emerald-300 flex items-center gap-1">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            {t(language, 'நல்ல பலன்கள்', 'What It Brings')}
                          </div>
                          <ul className="space-y-1 text-[#d6c9ee]">
                            {guide.positiveSigns.map((s, i) => (
                              <li key={i}>• {language === 'ta' ? s.ta : s.en}</li>
                            ))}
                          </ul>
                        </div>
                        <div className="space-y-1.5">
                          <div className="text-[11px] font-semibold text-amber-300 flex items-center gap-1">
                            <AlertTriangle className="h-3.5 w-3.5" />
                            {t(language, 'கவனிக்க வேண்டியவை', 'Watch Out For')}
                          </div>
                          <ul className="space-y-1 text-[#d6c9ee]">
                            {guide.challenges.map((c, i) => (
                              <li key={i}>• {language === 'ta' ? c.ta : c.en}</li>
                            ))}
                          </ul>
                        </div>
                      </div>
                      <div className="pt-2 border-t border-white/8 text-[11px] text-[#f2d98d]">
                        ✦ {t(language, 'வழிகாட்டல்', 'Guidance')}: {language === 'ta' ? guide.guidance.ta : guide.guidance.en}
                      </div>
                    </div>

                    {/* Antardashas */}
                    {maha.subPeriods && (
                      <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                        {maha.subPeriods.map((antar) => (
                          <div
                            key={`${antar.lord}-${antar.start.toISOString()}`}
                            className={`rounded-xl border p-3 ${
                              antar.isCurrent
                                ? 'bg-[#D8B45A]/15 border-[#D8B45A]/50'
                                : 'bg-white/[0.03] border-white/10'
                            }`}
                          >
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-semibold" style={{ color: PLANETS[antar.lord].color }}>
                                {PLANETS[antar.lord].symbol}{' '}
                                {t(language, `${PLANETS[antar.lord].ta} புத்தி`, `${antar.lord} Antardasha`)}
                              </span>
                              {antar.isCurrent && (
                                <span className="text-[9px] font-bold uppercase text-[#f2d98d]">
                                  {t(language, 'இப்போது', 'Now')}
                                </span>
                              )}
                            </div>
                            <div className="mt-1 text-[10px] text-[#f2d98d]/80">
                              {language === 'ta' ? DASHA_MEANINGS[antar.lord].title.ta : DASHA_MEANINGS[antar.lord].title.en}
                            </div>
                            <div className="mt-0.5 text-[11px] text-[#cfc2ea]">
                              {formatDateShort(antar.start, language)} – {formatDateShort(antar.end, language)}
                            </div>

                            {antar.isCurrent && antar.subPeriods && (
                              <div className="mt-2.5 pt-2 border-t border-[#D8B45A]/25 space-y-1">
                                <div className="text-[10px] uppercase tracking-wider text-[#f2d98d]/80">
                                  {t(language, 'பிரத்தியந்தர திசைகள்', 'Pratyantardasha')}
                                </div>
                                <div className="grid grid-cols-1 gap-1">
                                  {antar.subPeriods.map((pr) => (
                                    <div
                                      key={`${pr.lord}-${pr.start.toISOString()}`}
                                      className={`flex items-center justify-between text-[10px] rounded px-1.5 py-0.5 ${
                                        pr.isCurrent ? 'bg-[#D8B45A]/25 text-[#f8e7b2] font-semibold' : 'text-[#b9a1e8]/80'
                                      }`}
                                    >
                                      <span>{language === 'ta' ? PLANETS[pr.lord].ta : pr.lord}</span>
                                      <span>{formatDateShort(pr.start, language)}</span>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {tab === 'transits' && (
        <div className="space-y-5">
          {/* Major Transits: Sade Sati, Jupiter, Rahu-Ketu */}
          <div className="grid gap-4 lg:grid-cols-3">
            <div className={`rounded-2xl p-5 space-y-2.5 ${transits.sadeSati.active ? 'glass-panel-gold' : 'glass-panel'}`}>
              <div className="flex items-center justify-between">
                <h3 className="font-display text-xl font-semibold text-[#f5f1fa]">
                  {t(language, 'ஏழரை சனி (Sade Sati)', 'Sade Sati Analysis')}
                </h3>
                <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold border ${
                  transits.sadeSati.active
                    ? 'bg-amber-500/20 border-amber-400/40 text-amber-200'
                    : 'bg-emerald-500/15 border-emerald-400/30 text-emerald-200'
                }`}>
                  {transits.sadeSati.phase.toUpperCase()}
                </span>
              </div>
              <p className="text-xs leading-relaxed text-[#d6c9ee]">
                {language === 'ta' ? transits.sadeSati.description.ta : transits.sadeSati.description.en}
              </p>
              <div className="pt-2 border-t border-white/10 text-[11px] text-[#f2d98d]">
                ✦ {language === 'ta' ? transits.sadeSati.remedies.ta : transits.sadeSati.remedies.en}
              </div>
            </div>

            <div className="glass-panel rounded-2xl p-5 space-y-2.5">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-xl font-semibold text-[#f5f1fa]">
                  {t(language, 'குரு பெயர்ச்சி (Jupiter)', 'Jupiter Transit')}
                </h3>
                <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold border ${
                  transits.jupiterTransit.favorable
                    ? 'bg-emerald-500/15 border-emerald-400/30 text-emerald-200'
                    : 'bg-[#B9A1E8]/15 border-[#B9A1E8]/30 text-[#dcd0f6]'
                }`}>
                  {transits.jupiterTransit.favorable ? t(language, 'சுபம்', 'Favorable') : t(language, 'சமம்', 'Moderate')}
                </span>
              </div>
              <p className="text-xs leading-relaxed text-[#d6c9ee]">
                {language === 'ta' ? transits.jupiterTransit.summary.ta : transits.jupiterTransit.summary.en}
              </p>
              <div className="pt-2 border-t border-white/10 text-[11px] text-[#b9a1e8]">
                {t(language, 'ராசிக்கு வீடு', 'From Moon')}: H{transits.jupiterTransit.houseFromMoon} · {t(language, 'லக்னத்திற்கு', 'From Lagna')}: H{transits.jupiterTransit.houseFromLagna}
              </div>
            </div>

            <div className="glass-panel rounded-2xl p-5 space-y-2.5">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-xl font-semibold text-[#f5f1fa]">
                  {t(language, 'ராகு – கேது பெயர்ச்சி', 'Rahu–Ketu Axis')}
                </h3>
                <Sparkles className="h-4 w-4 text-[#B9A1E8]" />
              </div>
              <p className="text-xs leading-relaxed text-[#d6c9ee]">
                {language === 'ta' ? transits.rahuKetuTransit.summary.ta : transits.rahuKetuTransit.summary.en}
              </p>
              <div className="pt-2 border-t border-white/10 text-[11px] text-[#b9a1e8]">
                Rahu: {language === 'ta' ? RASIS[transits.rahuKetuTransit.rahuRasiIndex].ta : RASIS[transits.rahuKetuTransit.rahuRasiIndex].en} · Ketu: {language === 'ta' ? RASIS[transits.rahuKetuTransit.ketuRasiIndex].ta : RASIS[transits.rahuKetuTransit.ketuRasiIndex].en}
              </div>
            </div>
          </div>

          {/* All Current Transits With Clear "What It Does" Meaning */}
          <div className="glass-panel rounded-2xl p-5 overflow-x-auto">
            <h3 className="font-display text-2xl font-semibold text-[#f5f1fa] mb-4">
              {t(language, 'கோசார கிரக நிலை & பலன் விளக்கம்', 'Live Planetary Transits & What Each Does')}
            </h3>
            <table className="w-full min-w-[740px] text-left text-xs">
              <thead>
                <tr className="border-b border-white/10 text-[11px] uppercase tracking-wider text-[#b9a1e8]/75">
                  <th className="py-2 pr-3">{t(language, 'கிரகம்', 'Planet')}</th>
                  <th className="py-2 pr-3">{t(language, 'ராசி & பாகை', 'Sign & Deg')}</th>
                  <th className="py-2 pr-3">{t(language, 'வீடு', 'From Moon')}</th>
                  <th className="py-2 pr-3">{t(language, 'நிலை', 'Tone')}</th>
                  <th className="py-2">{t(language, 'இந்த பெயர்ச்சி என்ன செய்யும்?', 'What This Transit Does for You')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/6">
                {transits.planets.map((p) => {
                  const meaning = getTransitHouseMeaning(p.id, p.moonHouse);
                  const toneClass =
                    meaning.tone === 'favorable'
                      ? 'bg-emerald-500/15 border-emerald-400/30 text-emerald-200'
                      : meaning.tone === 'challenging'
                      ? 'bg-amber-500/15 border-amber-400/30 text-amber-200'
                      : 'bg-white/5 border-white/15 text-[#dcd0f6]';
                  return (
                    <tr key={p.id} className="align-top hover:bg-white/[0.02]">
                      <td className="py-3 pr-3 font-semibold whitespace-nowrap" style={{ color: PLANETS[p.id].color }}>
                        {PLANETS[p.id].symbol} {language === 'ta' ? PLANETS[p.id].ta : PLANETS[p.id].en}
                        {p.isRetrograde && p.id !== 'Rahu' && p.id !== 'Ketu' && (
                          <span className="ml-1 text-[9px] text-purple-300">(R)</span>
                        )}
                      </td>
                      <td className="py-3 pr-3 text-[#f5f1fa] whitespace-nowrap">
                        {language === 'ta' ? RASIS[p.rasiIndex].ta : RASIS[p.rasiIndex].en}{' '}
                        <span className="font-mono text-[#b9a1e8]/80">{p.degreeInSign.toFixed(1)}°</span>
                      </td>
                      <td className="py-3 pr-3 font-mono text-[#f2d98d] whitespace-nowrap">H{p.moonHouse}</td>
                      <td className="py-3 pr-3 whitespace-nowrap">
                        <span className={`inline-block rounded-full border px-2 py-0.5 text-[10px] font-medium capitalize ${toneClass}`}>
                          {meaning.tone}
                        </span>
                      </td>
                      <td className="py-3 text-[#d6c9ee] leading-relaxed">
                        {language === 'ta' ? meaning.ta : meaning.en}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'guide' && (
        <div className="space-y-4">
          <div className="glass-subtle rounded-2xl p-4 flex items-start gap-3 text-xs text-[#d6c9ee]">
            <BookOpen className="h-5 w-5 text-[#D8B45A] shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              {t(
                language,
                'விம்ஷோத்தரி தசை என்பது மொத்தம் 120 ஆண்டு கால கிரகச் சுழற்சி. மகாதிசை (பெரிய அத்தியாயம்), புத்தி (உப காலம்), அந்தரம் (நுண் தூண்டுதல்) ஆகிய மூன்றும் இணைந்து பலன் தரும். கோசாரம் (பெயர்ச்சி) என்பது தற்சமயம் வானில் நகரும் கிரகங்கள் உங்கள் ஜென்ம ராசிக்கு எந்த துறையைத் தூண்டுகின்றன என்பதைக் காட்டும்.',
                'Vimshottari Dasha is a 120-year planetary clock: Mahadasha sets the major life chapter, Antardasha shapes the active sub-theme, and Pratyantardasha times finer events. Transits (Gochara) act like today’s weather activating specific houses of your birth chart.'
              )}
            </p>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {PLANET_ORDER.map((id) => {
              const g = DASHA_MEANINGS[id];
              const isCurrentMaha = chart.currentMahadasha.lord === id;
              return (
                <div
                  key={id}
                  className={`rounded-2xl p-5 space-y-3 ${isCurrentMaha ? 'glass-panel-gold' : 'glass-panel'}`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="text-2xl" style={{ color: PLANETS[id].color }}>
                        {PLANETS[id].symbol}
                      </span>
                      <div>
                        <h3 className="font-display text-2xl font-bold text-[#f5f1fa] leading-tight">
                          {language === 'ta' ? PLANETS[id].ta : PLANETS[id].en} ({g.years} {t(language, 'ஆண்டுகள்', 'yrs')})
                        </h3>
                        <div className="text-xs font-medium text-[#f2d98d]">
                          {language === 'ta' ? g.title.ta : g.title.en}
                        </div>
                      </div>
                    </div>
                    {isCurrentMaha && (
                      <span className="rounded-full bg-[#D8B45A]/25 border border-[#D8B45A]/45 px-2.5 py-0.5 text-[10px] font-semibold text-[#f2d98d]">
                        {t(language, 'நடப்பு', 'Active')}
                      </span>
                    )}
                  </div>

                  <p className="text-xs leading-relaxed text-[#e3d9f5]">
                    {language === 'ta' ? g.whatItDoes.ta : g.whatItDoes.en}
                  </p>

                  <div className="text-[11px] text-[#b9a1e8]">
                    <strong className="text-[#dcd0f6]">{t(language, 'முக்கிய துறைகள்:', 'Life Areas:')}</strong>{' '}
                    {language === 'ta' ? g.lifeAreas.ta : g.lifeAreas.en}
                  </div>

                  <div className="pt-2 border-t border-white/8 space-y-1.5 text-[11px]">
                    <div className="text-emerald-200/90">
                      <strong>{t(language, 'நல்லவை:', 'Positive:')}</strong>{' '}
                      {language === 'ta' ? g.positiveSigns[0].ta : g.positiveSigns[0].en}
                    </div>
                    <div className="text-amber-200/90">
                      <strong>{t(language, 'கவனம்:', 'Watch for:')}</strong>{' '}
                      {language === 'ta' ? g.challenges[0].ta : g.challenges[0].en}
                    </div>
                    <div className="text-[#f2d98d]/90">
                      ✦ {language === 'ta' ? g.guidance.ta : g.guidance.en}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
