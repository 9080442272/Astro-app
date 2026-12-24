import type { PlanetId } from '@/types/astrology';

export interface DashaPlanetGuide {
  id: PlanetId;
  years: number;
  title: { en: string; ta: string };
  coreTheme: { en: string; ta: string };
  whatItDoes: { en: string; ta: string };
  positiveSigns: Array<{ en: string; ta: string }>;
  challenges: Array<{ en: string; ta: string }>;
  lifeAreas: { en: string; ta: string };
  guidance: { en: string; ta: string };
}

export const DASHA_MEANINGS: Record<PlanetId, DashaPlanetGuide> = {
  Sun: {
    id: 'Sun',
    years: 6,
    title: { en: 'Soul, Leadership & Authority', ta: 'ஆன்மா, தலைமை & அதிகாரம்' },
    coreTheme: {
      en: 'A bold 6-year cycle of visibility, self-confidence, responsibility, and stepping into leadership.',
      ta: 'தன்னம்பிக்கை, தலைமைப் பொறுப்பு, புகழ் மற்றும் சமூக அந்தஸ்து உயரும் 6 ஆண்டு காலம்.',
    },
    whatItDoes: {
      en: 'Illuminates your true purpose and pushes you to take ownership of your identity, career reputation, and father/mentor relationships. Often brings promotions, recognition, government/institutional dealings, or a drive to live more authentically.',
      ta: 'உங்கள் வாழ்க்கை நோக்கத்தைத் தெளிவுபடுத்தும். தொழில் உயர்வு, அரசு/நிர்வாக ஆதரவு, தந்தை அல்லது வழிகாட்டிகள் தொடர்பான மாற்றங்கள் மற்றும் சுய கௌரவம் அதிகரிக்கும்.',
    },
    positiveSigns: [
      { en: 'Career recognition, leadership roles & stronger willpower', ta: 'தொழில் அங்கீகாரம், தலைமைப் பதவி & மன உறுதி' },
      { en: 'Clearer sense of identity, vitality & purpose', ta: 'தெளிவான இலக்கு & ஆற்றல்' },
      { en: 'Support from authority figures, mentors, or government', ta: 'மேலதிகாரிகள் மற்றும் வழிகாட்டிகளின் ஆதரவு' },
    ],
    challenges: [
      { en: 'Ego clashes with bosses, elders, or family heads', ta: 'மேலதிகாரிகள் அல்லது பெரியோருடன் ஈகோ மோதல்' },
      { en: 'Burnout, heat-related fatigue, or eye/heart strain', ta: 'அதிக உழைப்பால் சோர்வு மற்றும் உடல் சூடு' },
      { en: 'Over-controlling tendencies or stubbornness', ta: 'பிடிவாதம் மற்றும் அனைத்தையும் தானே கட்டுப்படுத்தும் எண்ணம்' },
    ],
    lifeAreas: { en: 'Career, authority, father, vitality, reputation', ta: 'தொழில், அதிகாரம், தந்தை, ஆரோக்கியம், புகழ்' },
    guidance: {
      en: 'Lead with humility, respect elders, keep morning sunlight routines, and honor integrity over ego.',
      ta: 'பணிவுடன் தலைமை தாங்குங்கள், பெரியோரை மதியுங்கள், காலை சூரிய வழிபாடு நன்மை தரும்.',
    },
  },
  Moon: {
    id: 'Moon',
    years: 10,
    title: { en: 'Mind, Emotions & Home', ta: 'மனம், உணர்வு & குடும்பம்' },
    coreTheme: {
      en: 'A 10-year chapter centered on emotional growth, family life, inner peace, intuition, and public connection.',
      ta: 'மன அமைதி, குடும்பப் பாசம், உணர்வுப்பூர்வ வளர்ச்சி மற்றும் மக்கள் தொடர்பு அதிகரிக்கும் 10 ஆண்டு காலம்.',
    },
    whatItDoes: {
      en: 'Heightens sensitivity, imagination, empathy, and attachment to home, mother, and close relationships. Shifts focus from pure ambition toward emotional fulfillment, caregiving, creative expression, travel near water, and comfort.',
      ta: 'உணர்வுகளும் கற்பனைத் திறனும் மிகுந்து காணப்படும். தாய், வீடு, குடும்பம், சுகம், நீர் சார்ந்த பயணங்கள் மற்றும் மனத் திருப்திக்கு முக்கியத்துவம் கொடுக்கும் காலம்.',
    },
    positiveSigns: [
      { en: 'Warm family bonds, joyful home life & hospitality', ta: 'மகிழ்ச்சியான குடும்பச் சூழல் & நல்ல உறவுகள்' },
      { en: 'Heightened intuition, creativity & popularity with people', ta: 'உள்ளுணர்வு, படைப்பாற்றல் & மக்கள் செல்வாக்கு' },
      { en: 'Mental renewal and emotional healing', ta: 'மனப் புத்துணர்ச்சியும் அமைதியும்' },
    ],
    challenges: [
      { en: 'Mood swings, overthinking, or emotional sensitivity', ta: 'மனநிலை மாற்றங்கள் & அதிக சிந்தனை' },
      { en: 'Restless sleep or fluctuating energy/finances', ta: 'தூக்கமின்மை மற்றும் நிலையற்ற மன அழுத்தம்' },
      { en: 'Difficulty setting boundaries with loved ones', ta: 'உறவுகளில் அதிக உணர்ச்சிவசப்படுதல்' },
    ],
    lifeAreas: { en: 'Emotions, mother, home, real estate, creativity, public life', ta: 'மனம், தாய், வீடு, சொத்து, கலை, பொது வாழ்க்கை' },
    guidance: {
      en: 'Anchor your day with hydration, calm breathwork, steady sleep, and gratitude toward your mother or caregivers.',
      ta: 'தியானம், முறையான தூக்கம், நீர் அருந்துதல் மற்றும் தாய்/குடும்ப அன்பு மன அமைதியைக் காக்கும்.',
    },
  },
  Mars: {
    id: 'Mars',
    years: 7,
    title: { en: 'Action, Courage & Drive', ta: 'செயல், தைரியம் & ஆற்றல்' },
    coreTheme: {
      en: 'An energetic 7-year phase of ambition, decisive action, competition, property, and physical stamina.',
      ta: 'வேகம், துணிச்சல், போட்டி, சொத்து மற்றும் புதிய முயற்சிகள் தீவிரமடையும் 7 ஆண்டு காலம்.',
    },
    whatItDoes: {
      en: 'Pushes you out of comfort zones into bold execution. Activates land/property purchases, technical/engineering skills, athletics, sibling matters, and competitive achievements. Demands disciplined energy channeling so passion doesn’t turn into friction.',
      ta: 'தாமதமான காரியங்களை வேகமாக முடிக்கத் தூண்டும். நிலம்/வீடு வாங்குதல், பொறியியல்/தொழில்நுட்பத் திறன், சகோதரர்கள் தொடர்பு மற்றும் போட்டிகளில் வெற்றியைத் தரும்.',
    },
    positiveSigns: [
      { en: 'Breakthrough courage, decisiveness & competitive wins', ta: 'தைரியமான முடிவுகள் & போட்டிகளில் வெற்றி' },
      { en: 'Property acquisition, construction, or technical mastery', ta: 'சொத்து/வீடு சேர்க்கை & தொழில்நுட்ப வளர்ச்சி' },
      { en: 'High physical vitality and entrepreneurial drive', ta: 'உடல் வலிமையும் சுய தொழில் ஆர்வமும்' },
    ],
    challenges: [
      { en: 'Impatience, anger outbursts, or heated arguments', ta: 'கோபம், அவசரம் & கருத்து மோதல்கள்' },
      { en: 'Impulsive risks, minor cuts, burns, or inflammation', ta: 'அவசர முடிவுகள் மற்றும் சிறு விபத்து/உடல் உபாதைகள்' },
      { en: 'Friction with siblings, partners, or teammates', ta: 'சகோதரர் அல்லது கூட்டாளிகளுடன் மனஸ்தாபம்' },
    ],
    lifeAreas: { en: 'Property, courage, siblings, sports, engineering, conflicts', ta: 'சொத்து, தைரியம், சகோதரர்கள், விளையாட்டு, தொழில்நுட்பம்' },
    guidance: {
      en: 'Channel extra fire into exercise, clear goals, and constructive building; pause before reacting in anger.',
      ta: 'உடற்பயிற்சி, பொறுமை மற்றும் திட்டமிட்ட செயல்பாடுகள் ஆற்றலை நல்வழிப்படுத்தும்.',
    },
  },
  Mercury: {
    id: 'Mercury',
    years: 17,
    title: { en: 'Intellect, Speech & Commerce', ta: 'அறிவு, பேச்சு & வணிகம்' },
    coreTheme: {
      en: 'A vibrant 17-year period of learning, communication, business acumen, networking, and analytical mastery.',
      ta: 'கல்வி, பேச்சுத் திறன், வியாபாரம், தகவல் தொடர்பு மற்றும் அறிவு வளர்ச்சி நிறைந்த 17 ஆண்டு காலம்.',
    },
    whatItDoes: {
      en: 'Sharpens logic, adaptability, writing, coding, trading, and relationship communication. Often brings major educational milestones, career pivots into analytical or media fields, profitable deals, and expanding professional networks.',
      ta: 'புத்திசாலித்தனம், கணக்கீடு, எழுத்து, தொழில்நுட்பம், வியாபாரம் மற்றும் நட்பு வட்டத்தை விரிவாக்கும். கல்வி மற்றும் தொழில் தொடர்பான சிறந்த வாய்ப்புகளை உருவாக்கும்.',
    },
    positiveSigns: [
      { en: 'Academic breakthroughs, certifications & sharp memory', ta: 'கல்வி சாதனை, புதிய திறன் & நினைவாற்றல்' },
      { en: 'Business growth, smart deals, writing & public speaking', ta: 'வணிக வளர்ச்சி, ஒப்பந்தங்கள் & பேச்சுத் திறன்' },
      { en: 'Youthful curiosity, humor & versatile social network', ta: 'புதிய நட்புகள் & தகவமைப்புத் திறன்' },
    ],
    challenges: [
      { en: 'Over-analyzing, indecision, or scattered focus', ta: 'அதிக யோசனை, குழப்பம் & கவனச்சிதறல்' },
      { en: 'Nervous restlessness or communication misunderstandings', ta: 'பதற்றம் மற்றும் பேச்சில் தவறான புரிதல்' },
      { en: 'Juggling too many projects without finishing', ta: 'பல வேலைகளை ஒரே நேரத்தில் தொடங்கி முடிப்பதில் தாமதம்' },
    ],
    lifeAreas: { en: 'Education, business, IT, media, finance, friends, communication', ta: 'கல்வி, வணிகம், தகவல் தொழில்நுட்பம், நிதி, நட்பு' },
    guidance: {
      en: 'Finish one priority at a time, document agreements clearly, and keep lifelong learning central.',
      ta: 'கவனத்தைச் சிதறவிடாமல் ஒரு செயலில் நிலைத்து, ஒப்பந்தங்களைத் தெளிவாக எழுதி வைக்கவும்.',
    },
  },
  Jupiter: {
    id: 'Jupiter',
    years: 16,
    title: { en: 'Wisdom, Abundance & Blessings', ta: 'ஞானம், வளம் & குரு அருள்' },
    coreTheme: {
      en: 'A classically auspicious 16-year cycle of expansion, higher wisdom, marriage/children, ethics, and grace.',
      ta: 'வளர்ச்சி, உயர்கல்வி, திருமணம்/குழந்தை பாக்கியம், தர்மம் மற்றும் செல்வம் பெருகும் 16 ஆண்டு காலம்.',
    },
    whatItDoes: {
      en: 'Opens doors through mentors, dharma, long-term education, and ethical choices. Frequently coincides with marriage, birth of children, teaching/advisory roles, home stability, spiritual deepening, and financial expansion.',
      ta: 'நல்ல வழிகாட்டிகள், ஆன்மீகம், திருமண யோகம், குழந்தை பாக்கியம், ஆசிரியர்/ஆலோசகர் பொறுப்பு மற்றும் நீண்ட கால நிதி வளர்ச்சியைத் தரும் மங்களகரமான காலம்.',
    },
    positiveSigns: [
      { en: 'Expansion in wealth, career stature & teaching roles', ta: 'செல்வ வளம், மதிப்பு & வழிகாட்டும் நிலை' },
      { en: 'Auspicious family events — marriage, children, celebrations', ta: 'திருமணம், குழந்தை பேறு போன்ற சுப காரியங்கள்' },
      { en: 'Spiritual clarity, optimism & trustworthy mentors', ta: 'ஆன்மீகத் தெளிவு, நம்பிக்கை & நல்ல குரு' },
    ],
    challenges: [
      { en: 'Complacency, overspending, or over-promising', ta: 'அதிக நம்பிக்கை, ஆடம்பர செலவு & சோம்பல்' },
      { en: 'Weight gain, sugar/liver sluggishness without movement', ta: 'உடல் எடை அதிகரிப்பு & உணவு கட்டுப்பாடு இன்மை' },
      { en: 'Trusting the wrong advice without checking details', ta: 'விசாரிக்காமல் பிறரை நம்புதல்' },
    ],
    lifeAreas: { en: 'Wisdom, wealth, marriage, children, higher education, spirituality', ta: 'ஞானம், செல்வம், திருமணம், குழந்தைகள், உயர்கல்வி' },
    guidance: {
      en: 'Stay humble and generous, honor mentors, pair optimism with practical budgeting, and care for health.',
      ta: 'தானம், பெரியோர் மரியாதை, சிக்கனமான திட்டமிடல் மற்றும் உடற்பயிற்சி நன்மை அளிக்கும்.',
    },
  },
  Venus: {
    id: 'Venus',
    years: 20,
    title: { en: 'Love, Comfort & Creativity', ta: 'அன்பு, சுகம் & கலைத்திறன்' },
    coreTheme: {
      en: 'The longest Mahadasha (20 years) — highlighting romance, marriage, beauty, luxury, arts, and harmony.',
      ta: 'மிக நீண்ட 20 ஆண்டு தசை — காதல், திருமணம், வசதிகள், கலை, ஆடம்பரம் மற்றும் அழகு நிறைந்த காலம்.',
    },
    whatItDoes: {
      en: 'Awakens desire for beauty, affection, financial comfort, vehicles, fine living, and creative expression. Strongly activates romantic partnerships, marriage prospects, design/media/hospitality careers, and appreciating life’s pleasures.',
      ta: 'காதல், திருமண வாழ்க்கை, வாகனம், வீட்டு வசதிகள், ஆடை ஆபரணம் மற்றும் கலை/வடிவமைப்புத் துறைகளில் சிறப்பான வளர்ச்சியையும் இன்பமான சூழலையும் தரும்.',
    },
    positiveSigns: [
      { en: 'Deepened love, harmonious marriage & magnetic charm', ta: 'அன்பான இல்லறம், காதல் & வசீகரம்' },
      { en: 'Artistic success, comfort upgrades, travel & vehicles', ta: 'கலை வெற்றி, வாகன யோகம் & வாழ்வியல் வசதி' },
      { en: 'Strong diplomatic skills and enjoyable social life', ta: 'சமூக இணக்கம் & நல்லுறவுகள்' },
    ],
    challenges: [
      { en: 'Indulgence, impulse spending, or chasing comfort', ta: 'ஆடம்பர செலவு மற்றும் சுகபோக ஈர்ப்பு' },
      { en: 'Relationship idealism or attachment drama', ta: 'உறவுகளில் அதிக எதிர்பார்ப்பு மற்றும் மனம் வருந்துதல்' },
      { en: 'Comfort-zone complacency delaying hard discipline', ta: 'கடின உழைப்பில் தயக்கம்' },
    ],
    lifeAreas: { en: 'Love, marriage, luxury, arts, design, vehicles, finance', ta: 'காதல், திருமணம், கலை, வாகனம், ஆடம்பரம், நிதி' },
    guidance: {
      en: 'Enjoy beauty mindfully, build savings alongside comfort, and nurture loyalty and honesty in love.',
      ta: 'வரவுக்குள் செலவு செய்து, உறவுகளில் உண்மையும் மரியாதையும் காத்தால் நீடித்த மகிழ்ச்சி கிடைக்கும்.',
    },
  },
  Saturn: {
    id: 'Saturn',
    years: 19,
    title: { en: 'Discipline, Karma & Mastery', ta: 'ஒழுக்கம், கர்மா & நிலைத்தன்மை' },
    coreTheme: {
      en: 'A transformative 19-year school of patience, hard work, structure, humility, and lasting legacy.',
      ta: 'பொறுமை, கடின உழைப்பு, ஒழுக்கம், நேர்மை மற்றும் நீடித்த வெற்றியை உருவாக்கும் 19 ஆண்டு காலம்.',
    },
    whatItDoes: {
      en: 'Tests weak foundations and rewards persistent, ethical effort. Often slows instant gratification early on, only to deliver rock-solid career authority, financial security, maturity, and mastery in the second half. Saturn never denies — it delays until you are ready.',
      ta: 'அவசர வெற்றிகளைத் தடுத்து, நிலையான அடித்தளத்தை அமைக்கும். ஆரம்பத்தில் சோதனைகளைத் தந்தாலும், நேர்மையான உழைப்பிற்கு நீண்ட காலப் பதவி, செல்வம் மற்றும் பக்குவத்தைத் தரும்.',
    },
    positiveSigns: [
      { en: 'Lasting career authority, mastery & solid wealth', ta: 'நிலையான தொழில் உயர்வு & உறுதியான செல்வம்' },
      { en: 'Emotional maturity, resilience & strong discipline', ta: 'மனப் பக்குவம், உறுதி & ஒழுக்கம்' },
      { en: 'Rewarding long-term investments, property & service', ta: 'நீண்ட கால முதலீடுகள் மற்றும் சேவையால் உயர்வு' },
    ],
    challenges: [
      { en: 'Delays, heavier workload, or feeling temporarily isolated', ta: 'காரியத் தாமதம், வேலைப்பளு & தனிமை உணர்வு' },
      { en: 'Fatigue, joint/back stiffness, or pessimistic thoughts', ta: 'உடல் சோர்வு, மூட்டு வலி & மனச் சோர்வு' },
      { en: 'Strict tests around accountability and honesty', ta: 'பொறுப்பிலும் நேர்மையிலும் கடுமையான சோதனை' },
    ],
    lifeAreas: { en: 'Career karma, endurance, discipline, property, elders, service', ta: 'தொழில், ஒழுக்கம், உழைப்பு, சொத்து, பெரியோர், சேவை' },
    guidance: {
      en: 'Show up consistently, respect workers and elders, avoid shortcuts, and cultivate patience and Saturday service.',
      ta: 'குறுக்கு வழிகளைத் தவிர்த்து, உழைப்பாளிகளுக்கும் முதியோருக்கும் உதவுங்கள்; சனிக்கிழமை வழிபாடு துணை நிற்கும்.',
    },
  },
  Rahu: {
    id: 'Rahu',
    years: 18,
    title: { en: 'Ambition, Breakthroughs & Global Reach', ta: 'ஆசை, புதுமை & வெளிநாட்டு வாய்ப்பு' },
    coreTheme: {
      en: 'An intense 18-year cycle of bold ambition, unconventional paths, foreign links, tech, and rapid reinvention.',
      ta: 'பெரிய லட்சியம், புதுமையான பாதை, தொழில்நுட்பம் மற்றும் வெளிநாட்டுத் தொடர்புகள் வளரும் 18 ஆண்டு காலம்.',
    },
    whatItDoes: {
      en: 'Amplifies hunger for growth, fame, innovation, and stepping far beyond tradition. Frequently sparks foreign travel/relocation, career jumps, viral visibility, tech/AI breakthroughs, and intense karmic desires that teach discernment.',
      ta: 'மரபான பாதையிலிருந்து மாறி புதுமையான வெற்றிகளைத் தேடத் தூண்டும். வெளிநாட்டுப் பயணம், நவீன தொழில்நுட்பம், எதிர்பாராத வளர்ச்சி மற்றும் திடீர் மாற்றங்களைக் கொண்டு வரும்.',
    },
    positiveSigns: [
      { en: 'Rapid career leaps, foreign opportunities & innovation', ta: 'விரைவான தொழில் உயர்வு & வெளிநாட்டு வாய்ப்புகள்' },
      { en: 'Success in tech, media, research & unconventional ventures', ta: 'தொழில்நுட்பம், ஊடகம் & ஆராய்ச்சி வெற்றி' },
      { en: 'Fearless reinvention and breaking limiting cycles', ta: 'தன்னம்பிக்கையுடன் புதிய தொடக்கம்' },
    ],
    challenges: [
      { en: 'Restlessness, anxiety, or chasing illusions/shortcuts', ta: 'மன அமைதியின்மை, குழப்பம் & அவசர ஆசை' },
      { en: 'Sudden ups and downs or misleading people/deals', ta: 'திடீர் ஏற்ற இறக்கம் & தவறான வாக்குறுதிகள்' },
      { en: 'Overstimulation, poor sleep, or obsessive worry', ta: 'அதிக கவலை மற்றும் தூக்கமின்மை' },
    ],
    lifeAreas: { en: 'Foreign travel, tech, fame, ambition, unconventional growth', ta: 'வெளிநாடு, தொழில்நுட்பம், புகழ், புதுமையான வளர்ச்சி' },
    guidance: {
      en: 'Ground big dreams with verified facts, trusted mentors, clean habits, and daily meditation.',
      ta: 'நம்பகமான ஆலோசகர்களின் வழிகாட்டல், உண்மைச் சரிபார்ப்பு மற்றும் தினசரி தியானம் சிறந்த பாதுகாப்பு.',
    },
  },
  Ketu: {
    id: 'Ketu',
    years: 7,
    title: { en: 'Spirituality, Intuition & Letting Go', ta: 'ஆன்மீகம், ஞானம் & பற்றின்மை' },
    coreTheme: {
      en: 'A reflective 7-year journey of inner awakening, detachment from clutter, research, healing, and deep clarity.',
      ta: 'ஆழ்ந்த சிந்தனை, ஆன்மீக விழிப்புணர்வு, ஆராய்ச்சி மற்றும் தேவையற்ற சுமைகளை விடுவிக்கும் 7 ஆண்டு காலம்.',
    },
    whatItDoes: {
      en: 'Peels away what no longer serves your soul — outdated attachments, hollow ambitions, or unhealthy ties. Rewards meditation, healing, coding/research, psychology, astrology, and quiet mastery while reducing obsession with outer validation.',
      ta: 'தேவையற்ற பற்றுகளை நீக்கி ஆன்மத் தெளிவைத் தரும். தியானம், ஆராய்ச்சி, ஜோதிடம், மருத்துவம் மற்றும் ஆழ்ந்த அறிவுத் துறைகளில் சிறப்பான ஞானத்தையும் அமைதியையும் வழங்கும்.',
    },
    positiveSigns: [
      { en: 'Profound intuition, spiritual breakthroughs & inner peace', ta: 'ஆழ்ந்த உள்ளுணர்வு, ஆன்மீக வளர்ச்சி & அமைதி' },
      { en: 'Mastery in deep research, healing, analytics, or occult', ta: 'ஆராய்ச்சி, மருத்துவம் & ஆழ்ந்த ஞானம்' },
      { en: 'Freedom from toxic attachments and social pressure', ta: 'தேவையற்ற பற்றுகள் மற்றும் அழுத்தங்களில் இருந்து விடுதலை' },
    ],
    challenges: [
      { en: 'Feeling detached, misunderstood, or low on material drive', ta: 'தனிமை உணர்வு மற்றும் உலகப் பற்றில் குறைவு' },
      { en: 'Unexpected endings, relocations, or unclear diagnostics', ta: 'திடீர் மாற்றங்கள் மற்றும் குழப்பமான சூழல்கள்' },
      { en: 'Avoiding practical responsibilities when retreating inward', ta: 'நடைமுறைப் பொறுப்புகளில் இருந்து விலகும் எண்ணம்' },
    ],
    lifeAreas: { en: 'Spirituality, liberation, research, healing, hidden wisdom', ta: 'ஆன்மீகம், ஆராய்ச்சி, மருத்துவம், ஆழ்ந்த சிந்தனை' },
    guidance: {
      en: 'Honor quiet reflection, serve others selflessly, keep routine health checkups, and stay gently grounded.',
      ta: 'தியானம், எளிமையான வாழ்க்கை, சேவை மற்றும் முறையான மருத்துவப் பரிசோதனை நன்மை தரும்.',
    },
  },
};

/**
 * Dynamic explanation of what each planet's transit (Gocharam) does
 * in a specific house (1..12) from the user's natal Moon sign.
 */
export function getTransitHouseMeaning(
  planet: PlanetId,
  moonHouse: number
): { en: string; ta: string; tone: 'favorable' | 'mixed' | 'challenging' } {
  const houseThemesEn = [
    'self, mind, mood & personal energy',
    'finances, family, savings & speech',
    'courage, siblings, short trips & initiative',
    'home, mother, property & emotional comfort',
    'creativity, romance, children & learning',
    'daily work, health, competition & debts',
    'relationships, marriage & partnerships',
    'transformation, shared finances & sudden shifts',
    'fortune, mentors, travel & higher wisdom',
    'career, status, leadership & achievements',
    'gains, income, networks & fulfilled goals',
    'expenses, rest, foreign links & spirituality',
  ];
  const houseThemesTa = [
    'மனம், ஆரோக்கியம் மற்றும் தனிப்பட்ட ஆற்றல்',
    'நிதி, குடும்பம், சேமிப்பு மற்றும் பேச்சு',
    'தைரியம், சகோதரர்கள், குறுகிய பயணம் மற்றும் முயற்சி',
    'வீடு, தாய், சொத்து மற்றும் மன அமைதி',
    'படைப்பாற்றல், காதல், குழந்தைகள் மற்றும் கல்வி',
    'அன்றாடப் பணி, ஆரோக்கியம், போட்டி மற்றும் கடன்',
    'திருமணம், உறவுகள் மற்றும் கூட்டாண்மை',
    'மாற்றம், எதிர்பாராத நிகழ்வுகள் மற்றும் ஆழ்ந்த ஆய்வு',
    'பாக்கியம், குரு அருள், பயணம் மற்றும் உயர்கல்வி',
    'தொழில், புகழ், தலைமை மற்றும் சாதனைகள்',
    'லாபம், வருமானம், நட்பு வட்டம் மற்றும் இலக்குகள்',
    'செலவுகள், ஓய்வு, வெளிநாடு மற்றும் ஆன்மீகம்',
  ];

  const favorableMap: Record<PlanetId, number[]> = {
    Sun: [3, 6, 10, 11],
    Moon: [1, 3, 6, 7, 10, 11],
    Mars: [3, 6, 11],
    Mercury: [2, 4, 6, 8, 10, 11],
    Jupiter: [2, 5, 7, 9, 11],
    Venus: [1, 2, 3, 4, 5, 8, 9, 11, 12],
    Saturn: [3, 6, 11],
    Rahu: [3, 6, 11],
    Ketu: [3, 6, 11],
  };

  const challengingMap: Record<PlanetId, number[]> = {
    Sun: [1, 4, 8, 12],
    Moon: [4, 8, 12],
    Mars: [1, 4, 7, 8, 12],
    Mercury: [1, 3, 5, 7, 9, 12],
    Jupiter: [3, 6, 8, 12],
    Venus: [6, 7, 10],
    Saturn: [1, 2, 4, 8, 12],
    Rahu: [1, 2, 4, 7, 8, 12],
    Ketu: [1, 2, 4, 7, 8, 12],
  };

  const idx = ((moonHouse - 1) % 12 + 12) % 12;
  const isFav = favorableMap[planet].includes(moonHouse);
  const isChal = challengingMap[planet].includes(moonHouse);
  const tone: 'favorable' | 'mixed' | 'challenging' = isFav
    ? 'favorable'
    : isChal
    ? 'challenging'
    : 'mixed';

  const verbEn = isFav
    ? 'boosts, supports, and opens doors in'
    : isChal
    ? 'tests patience and calls for mindfulness in'
    : 'brings mixed lessons and adjustments to';

  const verbTa = isFav
    ? 'ஆதரவையும் வளர்ச்சியையும் தருகிறது:'
    : isChal
    ? 'பொறுமையும் கவனமும் தேவைப்படும் துறை:'
    : 'சமநிலையான மாற்றங்களைக் கொண்டு வரும் துறை:';

  return {
    tone,
    en: `${planet} in your ${moonHouse}th house ${verbEn} ${houseThemesEn[idx]}.`,
    ta: `${moonHouse}-ஆம் வீட்டில் சஞ்சரிப்பதால் ${verbTa} ${houseThemesTa[idx]}.`,
  };
}
