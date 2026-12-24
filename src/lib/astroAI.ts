import { HOUSE_SIGNIFICATIONS, NAKSHATRAS, PLANETS, RASIS } from '@/data/vedicConstants';
import type { BirthChart, ChatMessage, Language, TransitSnapshot } from '@/types/astrology';
import { formatDateShort, formatDegShort } from './utils';

/**
 * Serializes the user's ACTUAL calculated Vedic birth chart into structured JSON
 * to ground both live LLM endpoints and the local chart-grounded reasoning engine.
 */
export function buildChartContext(chart: BirthChart, transits: TransitSnapshot) {
  return {
    name: chart.details.fullName,
    birth: {
      date: chart.details.date,
      time: chart.details.time,
      city: chart.details.city,
      country: chart.details.country,
      timezone: chart.details.timezone,
      lat: chart.details.latitude,
      lon: chart.details.longitude,
    },
    ayanamsa: 'Lahiri (Chitrapaksha)',
    lagna: `${RASIS[chart.lagnaIndex].en} (${RASIS[chart.lagnaIndex].ta}) ${formatDegShort(chart.lagnaDegree)}`,
    rasi: `${RASIS[chart.rasiIndex].en} (${RASIS[chart.rasiIndex].ta})`,
    nakshatra: `${NAKSHATRAS[chart.nakshatraIndex].en} (${NAKSHATRAS[chart.nakshatraIndex].ta}) Pada ${chart.nakshatraPada}`,
    planets: chart.planets.map((p) => ({
      planet: p.id,
      rasi: RASIS[p.rasiIndex].en,
      navamsa: RASIS[p.navamsaIndex].en,
      degree: formatDegShort(p.degreeInSign),
      house: p.house,
      nakshatra: `${NAKSHATRAS[p.nakshatraIndex].en} P${p.pada}`,
      dignity: p.dignity,
      retrograde: p.isRetrograde,
      strength: p.strengthScore,
    })),
    currentDasha: {
      mahadasha: `${chart.currentMahadasha.lord} (${formatDateShort(chart.currentMahadasha.start, 'en')} to ${formatDateShort(chart.currentMahadasha.end, 'en')})`,
      antardasha: `${chart.currentAntardasha.lord} (${formatDateShort(chart.currentAntardasha.start, 'en')} to ${formatDateShort(chart.currentAntardasha.end, 'en')})`,
      pratyantardasha: `${chart.currentPratyantardasha.lord}`,
    },
    chevvaiDosham: chart.dosham.isPresent ? `Present (${chart.dosham.severity})` : chart.dosham.isCancelled ? 'Cancelled' : 'Absent',
    transits: {
      sadeSati: transits.sadeSati.active ? `Active (${transits.sadeSati.phase})` : transits.sadeSati.phase,
      jupiterFromMoon: `${transits.jupiterTransit.houseFromMoon}th house (${RASIS[transits.jupiterTransit.rasiIndex].en})`,
      saturnFromMoon: `${transits.sadeSati.saturnHouseFromMoon}th house (${RASIS[transits.sadeSati.saturnRasiIndex].en})`,
      rahuFromMoon: `${transits.rahuKetuTransit.rahuHouseFromMoon}th house`,
    },
  };
}

/**
 * Generates a genuinely chart-grounded answer in Tamil or English using the user's real calculated data.
 * Used as fallback when VITE_ASTRO_AI_ENDPOINT is not configured (or unreachable).
 */
function generateChartGroundedReply(
  question: string,
  chart: BirthChart,
  transits: TransitSnapshot,
  lang: Language
): string {
  const q = question.toLowerCase();
  const isTaPrompt = /[\u0B80-\u0BFF]/.test(question) || lang === 'ta';

  const lagna = RASIS[chart.lagnaIndex];
  const rasi = RASIS[chart.rasiIndex];
  const nak = NAKSHATRAS[chart.nakshatraIndex];
  const maha = chart.currentMahadasha;
  const antar = chart.currentAntardasha;
  const praty = chart.currentPratyantardasha;

  const h7 = chart.houses[6];
  const h10 = chart.houses[9];
  const h7LordPos = chart.planets.find((p) => p.id === h7.lord)!;
  const h10LordPos = chart.planets.find((p) => p.id === h10.lord)!;
  const venus = chart.planets.find((p) => p.id === 'Venus')!;
  const jupiter = chart.planets.find((p) => p.id === 'Jupiter')!;
  const saturn = chart.planets.find((p) => p.id === 'Saturn')!;

  const disclaimer = isTaPrompt
    ? '\n\n*குறிப்பு: இது உங்கள் கணக்கிடப்பட்ட லாகிரி (Lahiri) ஜாதகத்தின் அடிப்படையிலான பாரம்பரிய வேத ஜோதிட விளக்கம் மட்டுமே; உறுதியான எதிர்கால கணிப்பு அல்ல.*'
    : '\n\n*Note: This is a traditional Vedic astrological interpretation grounded in your calculated Lahiri sidereal chart — not a guaranteed factual prediction.*';

  // Topic 1: Marriage / Spouse / Relationship
  if (/(marriag|wed|spouse|partner|love|relationship|திருமணம்|காதல்|வாழ்க்கைத் துணை|கல்யாணம்)/.test(q)) {
    if (isTaPrompt) {
      return `**உங்கள் ஜாதகத்தில் திருமண அமைப்பு (${chart.details.fullName})**\n\n• **7-ஆம் வீடு (களத்திர ஸ்தானம்):** ${RASIS[h7.rasiIndex].ta} ராசி, இதன் அதிபதி **${PLANETS[h7.lord].ta}** தற்போது **${h7LordPos.house}-ஆம் வீட்டில்** (${RASIS[h7LordPos.rasiIndex].ta} ராசி, வலிமை ${h7LordPos.strengthScore}/100) உள்ளார்.\n• **சுக்கிரன் (களத்திர காரகன்):** ${venus.house}-ஆம் வீட்டில் (${RASIS[venus.rasiIndex].ta}, ${venus.dignity}) உள்ளார்.\n• **செவ்வாய் தோஷ நிலை:** ${chart.dosham.isPresent ? `செவ்வாய் தோஷம் காணப்படுகிறது (${chart.dosham.severity}). 7-ஆம் வீட்டு நவாம்சத்தையும் குரு பார்வையையும் இணைத்துப் பொருத்தம் பார்ப்பது சிறந்தது.` : chart.dosham.isCancelled ? 'செவ்வாய் தோஷம் நிவர்த்தியாகியுள்ளது — சாதகமான அமைப்பு.' : 'செவ்வாய் தோஷம் இல்லை — திருமணப் பொருத்தத்திற்கு எளிதான அமைப்பு.'}\n• **நடப்பு திசை & குரு பெயர்ச்சி:** தற்போது **${PLANETS[maha.lord].ta} மகாதிசை / ${PLANETS[antar.lord].ta} புத்தி** (${formatDateShort(antar.end, 'ta')} வரை) நடக்கிறது. குரு பகவான் உங்கள் ராசிக்கு **${transits.jupiterTransit.houseFromMoon}-ஆம் வீட்டில்** உள்ளார் — ${transits.jupiterTransit.favorable ? 'இது திருமணப் பேச்சுவார்த்தைகளுக்கும் நல்ல உறவுகளுக்கும் சாதகமான குரு பலமாகும்.' : 'பொறுமையுடன் நல்ல ஜாதகப் பொருத்தம் பார்த்து முடிவெடுப்பது சிறந்தது.'}` + disclaimer;
    }
    return `**Marriage & Partnership Insights for ${chart.details.fullName}**\n\n• **7th House (Kalathra Bhava):** ${RASIS[h7.rasiIndex].en}, ruled by **${h7.lord}**, placed in your **${h7LordPos.house}th house** (${RASIS[h7LordPos.rasiIndex].en}, strength ${h7LordPos.strengthScore}/100, dignity: *${h7LordPos.dignity}*).\n• **Venus (relationship significator):** Placed in your **${venus.house}th house** (${RASIS[venus.rasiIndex].en}, D9 Navamsa: ${RASIS[venus.navamsaIndex].en}).\n• **Chevvai / Manglik Dosham:** ${chart.dosham.isPresent ? `Active (${chart.dosham.severity}) — pairing with a balanced partner chart is classically recommended.` : chart.dosham.isCancelled ? 'Present originally but classically **cancelled/neutralized**.' : 'No active Manglik / Chevvai Dosham detected.'}\n• **Timing Window (Dasha + Guru Gochara):** You are currently in **${maha.lord} Mahadasha / ${antar.lord} Antardasha** (until ${formatDateShort(antar.end, 'en')}). Jupiter transits your **${transits.jupiterTransit.houseFromMoon}th house from Moon** — ${transits.jupiterTransit.favorable ? 'traditionally considered a supportive window for meaningful alliances and commitments.' : 'a thoughtful period suited to building clarity and patience before finalizing big commitments.'}` + disclaimer;
  }

  // Topic 2: Career / Job / Business
  if (/(career|job|work|promo|business|money|finance|salary|தொழில்|வேலை|பதவி|பணம்|வருமானம்)/.test(q)) {
    if (isTaPrompt) {
      return `**உங்கள் தொழில் & பணி வளர்ச்சி (${chart.details.fullName})**\n\n• **10-ஆம் வீடு (கர்ம ஸ்தானம்):** ${RASIS[h10.rasiIndex].ta} ராசி, இதன் அதிபதி **${PLANETS[h10.lord].ta}** உங்கள் ஜாதகத்தில் **${h10LordPos.house}-ஆம் வீட்டில்** (${RASIS[h10LordPos.rasiIndex].ta}, வலிமை ${h10LordPos.strengthScore}/100) அமர்ந்துள்ளார்.\n• **சனி பகவான் (தொழில் காரகன்):** ஜென்ம ஜாதகத்தில் ${saturn.house}-ஆம் வீட்டிலும், கோசாரத்தில் உங்கள் ராசிக்கு **${transits.sadeSati.saturnHouseFromMoon}-ஆம் வீட்டிலும்** சஞ்சரிக்கிறார்.\n• **நடப்பு திசை:** **${PLANETS[maha.lord].ta} மகாதிசை / ${PLANETS[antar.lord].ta} புத்தி** (${formatDateShort(antar.end, 'ta')} வரை) நடக்கிறது. ${h10.planets.length > 0 ? `10-ஆம் வீட்டில் ${h10.planets.map((p) => PLANETS[p].ta).join(', ')} இருப்பதால் திறமையும் தலைமைப் பண்பும் வெளிப்படும்.` : 'தொடர் முயற்சி மற்றும் புதிய திறன்களை வளர்ப்பதன் மூலம் உயர்வு பெறலாம்.'}\n• **வழிகாட்டல்:** ${transits.jupiterTransit.favorable ? 'குரு பலம் சாதகமாக உள்ளதால் புதிய வேலை முயற்சிகள் அல்லது பொறுப்பு மாற்றங்களுக்கு இது நல்ல நேரம்.' : 'தற்போதுள்ள வேலையில் திறனை வலுப்படுத்தி, நல்ல வாய்ப்புகள் வந்தபின் மாற்றத்தைத் தேர்ந்தெடுக்கவும்.'}` + disclaimer;
    }
    return `**Career & Job Outlook for ${chart.details.fullName}**\n\n• **10th House (Karma Bhava):** ${RASIS[h10.rasiIndex].en}, ruled by **${h10.lord}**, placed in your **${h10LordPos.house}th house** (${RASIS[h10LordPos.rasiIndex].en}, ${h10LordPos.dignity}, strength ${h10LordPos.strengthScore}/100).\n• **Saturn (karma & discipline):** Natal Saturn sits in house **${saturn.house}** (${RASIS[saturn.rasiIndex].en}); transit Saturn moves through your **${transits.sadeSati.saturnHouseFromMoon}th house from Moon**.\n• **Active Dasha:** **${maha.lord} Mahadasha / ${antar.lord} Antardasha** (ending ${formatDateShort(antar.end, 'en')}), Pratyantardasha: **${praty.lord}**.\n• **Key Insight:** ${h10.planets.length > 0 ? `With ${h10.planets.join(', ')} occupying your 10th house, professional identity is strongly shaped by these planetary qualities.` : `With an open 10th house, ${h10.lord}'s placement in house ${h10LordPos.house} (${HOUSE_SIGNIFICATIONS[h10LordPos.house - 1].shortEn}) strongly guides your career path.`} ${transits.jupiterTransit.favorable ? 'Favorable Jupiter transit supports growth, interviews, and leadership roles.' : 'Use this period for upskilling, documenting wins, and choosing transitions strategically.'}` + disclaimer;
  }

  // Topic 3: Dasha / Sade Sati / Transits
  if (/(dasha|mahadasha|antar|sade|sani|saturn|transit|திசை|புத்தி|சனி|பெயர்ச்சி|ஏழரை)/.test(q)) {
    if (isTaPrompt) {
      return `**நடப்பு திசை–புத்தி & சனிப் பெயர்ச்சி விளக்கம்**\n\n• **மகாதிசை:** **${PLANETS[maha.lord].ta}** (${formatDateShort(maha.start, 'ta')} – ${formatDateShort(maha.end, 'ta')})\n• **அந்தர திசை (புத்தி):** **${PLANETS[antar.lord].ta}** (${formatDateShort(antar.start, 'ta')} – ${formatDateShort(antar.end, 'ta')})\n• **பிரத்தியந்தர திசை:** **${PLANETS[praty.lord].ta}**\n• **சனி நிலை (ஏழரை சனி):** ${transits.sadeSati.description.ta}\n• **குரு பெயர்ச்சி:** ${transits.jupiterTransit.summary.ta}\n• **பரிந்துரை:** ${transits.sadeSati.remedies.ta}` + disclaimer;
    }
    return `**Current Vimshottari Dasha & Major Transits**\n\n• **Mahadasha:** **${maha.lord}** (${formatDateShort(maha.start, 'en')} – ${formatDateShort(maha.end, 'en')})\n• **Antardasha:** **${antar.lord}** (${formatDateShort(antar.start, 'en')} – ${formatDateShort(antar.end, 'en')})\n• **Pratyantardasha:** **${praty.lord}**\n• **Saturn / Sade Sati Status:** ${transits.sadeSati.description.en}\n• **Jupiter Transit:** ${transits.jupiterTransit.summary.en}\n• **Practical Guidance:** ${transits.sadeSati.remedies.en}` + disclaimer;
  }

  // Default: Comprehensive Birth Chart Overview
  const strongest = [...chart.planets].sort((a, b) => b.strengthScore - a.strengthScore).slice(0, 2);
  if (isTaPrompt) {
    return `**உங்கள் ஜாதக சுருக்கம் (${chart.details.fullName})**\n\n• **லக்னம்:** ${lagna.ta} (${formatDegShort(chart.lagnaDegree)})\n• **ராசி (சந்திரன்):** ${rasi.ta} | **நட்சத்திரம்:** ${nak.ta} (பாதம் ${chart.nakshatraPada})\n• **வலிமையான கிரகங்கள்:** ${strongest.map((p) => `${PLANETS[p.id].ta} (${p.house}-ஆம் வீடு, ${p.strengthScore}/100)`).join(', ')}\n• **குரு நிலை:** ஜென்ம ஜாதகத்தில் ${jupiter.house}-ஆம் வீடு (${RASIS[jupiter.rasiIndex].ta}); கோசாரத்தில் ராசிக்கு ${transits.jupiterTransit.houseFromMoon}-ஆம் வீடு.\n• **நடப்பு திசை:** ${PLANETS[maha.lord].ta} மகாதிசை / ${PLANETS[antar.lord].ta} புத்தி.\n\nதிருமணம், தொழில், நடப்பு திசை, அல்லது சனிப் பெயர்ச்சி குறித்துக் கேள்வி கேட்டால் மேலும் விரிவாகப் பதில் அளிக்கிறேன்!` + disclaimer;
  }
  return `**Birth Chart Summary for ${chart.details.fullName}**\n\n• **Lagna (Ascendant):** ${lagna.en} (${formatDegShort(chart.lagnaDegree)}) · D9 Navamsa Lagna: ${RASIS[chart.lagnaNavamsaIndex].en}\n• **Moon Sign (Rasi):** ${rasi.en} · **Birth Star:** ${nak.en} (Pada ${chart.nakshatraPada})\n• **Strongest Planets:** ${strongest.map((p) => `**${p.id}** (House ${p.house}, ${p.strengthScore}/100, ${p.dignity})`).join(' and ')}\n• **Jupiter Placement:** Natal House ${jupiter.house} (${RASIS[jupiter.rasiIndex].en}); currently transiting ${transits.jupiterTransit.houseFromMoon}th from Moon.\n• **Active Period:** **${maha.lord} Mahadasha / ${antar.lord} Antardasha** (Pratyantardasha: ${praty.lord}).\n\nFeel free to ask a follow-up about your **marriage prospects, career growth, job timing, current Dasha, or Sade Sati**!` + disclaimer;
}

/**
 * Send question to server-side AI endpoint (if configured) or fall back cleanly
 * to the deterministic calculation-grounded Vedic chart engine.
 */
export async function askAstroAI(
  question: string,
  chart: BirthChart,
  transits: TransitSnapshot,
  history: ChatMessage[],
  language: Language
): Promise<{ reply: string; mode: 'live-ai' | 'chart-engine' }> {
  const endpoint = import.meta.env.VITE_ASTRO_AI_ENDPOINT as string | undefined;

  if (endpoint) {
    try {
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question,
          language,
          history: history.slice(-8).map((m) => ({ role: m.role, content: m.content })),
          chartContext: buildChartContext(chart, transits),
        }),
      });
      if (res.ok) {
        const data = await res.json();
        if (typeof data.reply === 'string' && data.reply.trim()) {
          return { reply: data.reply.trim(), mode: 'live-ai' };
        }
      }
    } catch {
      // Fall through cleanly to local chart-grounded engine
    }
  }

  // Slight natural delay so the conversation feels responsive
  await new Promise((r) => setTimeout(r, 420));
  return {
    reply: generateChartGroundedReply(question, chart, transits, language),
    mode: 'chart-engine',
  };
}
