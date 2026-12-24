import type { PlanetId } from '@/types/astrology';

export interface RasiMeta {
  index: number;
  en: string;
  sanskrit: string;
  ta: string;
  symbol: string;
  lord: PlanetId;
  element: 'fire' | 'earth' | 'air' | 'water';
  quality: 'movable' | 'fixed' | 'dual';
  colorHex: string;
  luckyColor: { en: string; ta: string; hex: string };
  luckyNumber: number;
  direction: { en: string; ta: string };
}

export const RASIS: RasiMeta[] = [
  { index: 0, en: 'Aries', sanskrit: 'Mesha', ta: 'மேஷம்', symbol: '♈', lord: 'Mars', element: 'fire', quality: 'movable', colorHex: '#e06c65', luckyColor: { en: 'Coral Red', ta: 'பவள சிவப்பு', hex: '#d9534f' }, luckyNumber: 9, direction: { en: 'East', ta: 'கிழக்கு' } },
  { index: 1, en: 'Taurus', sanskrit: 'Vrishabha', ta: 'ரிஷபம்', symbol: '♉', lord: 'Venus', element: 'earth', quality: 'fixed', colorHex: '#7cc495', luckyColor: { en: 'Pearl White', ta: 'முத்து வெள்ளை', hex: '#f1eef6' }, luckyNumber: 6, direction: { en: 'South', ta: 'தெற்கு' } },
  { index: 2, en: 'Gemini', sanskrit: 'Mithuna', ta: 'மிதுனம்', symbol: '♊', lord: 'Mercury', element: 'air', quality: 'dual', colorHex: '#71c3a5', luckyColor: { en: 'Emerald Green', ta: 'மரகத பச்சை', hex: '#3da87e' }, luckyNumber: 5, direction: { en: 'West', ta: 'மேற்கு' } },
  { index: 3, en: 'Cancer', sanskrit: 'Karka', ta: 'கடகம்', symbol: '♋', lord: 'Moon', element: 'water', quality: 'movable', colorHex: '#c8d7f5', luckyColor: { en: 'Silver White', ta: 'வெள்ளி நிறம்', hex: '#d8e0ef' }, luckyNumber: 2, direction: { en: 'North', ta: 'வடக்கு' } },
  { index: 4, en: 'Leo', sanskrit: 'Simha', ta: 'சிம்மம்', symbol: '♌', lord: 'Sun', element: 'fire', quality: 'fixed', colorHex: '#e6b85c', luckyColor: { en: 'Royal Gold', ta: 'அரச தங்கம்', hex: '#d8b45a' }, luckyNumber: 1, direction: { en: 'East', ta: 'கிழக்கு' } },
  { index: 5, en: 'Virgo', sanskrit: 'Kanya', ta: 'கன்னி', symbol: '♍', lord: 'Mercury', element: 'earth', quality: 'dual', colorHex: '#68b99a', luckyColor: { en: 'Mint Green', ta: 'புதினா பச்சை', hex: '#4db38b' }, luckyNumber: 5, direction: { en: 'South', ta: 'தெற்கு' } },
  { index: 6, en: 'Libra', sanskrit: 'Tula', ta: 'துலாம்', symbol: '♎', lord: 'Venus', element: 'air', quality: 'movable', colorHex: '#b9a1e8', luckyColor: { en: 'Ivory Cream', ta: 'தந்த வெள்ளை', hex: '#efe7d8' }, luckyNumber: 6, direction: { en: 'West', ta: 'மேற்கு' } },
  { index: 7, en: 'Scorpio', sanskrit: 'Vrishchika', ta: 'விருச்சிகம்', symbol: '♏', lord: 'Mars', element: 'water', quality: 'fixed', colorHex: '#d96b7e', luckyColor: { en: 'Deep Maroon', ta: 'அடர் மெரூன்', hex: '#9e384b' }, luckyNumber: 9, direction: { en: 'North', ta: 'வடக்கு' } },
  { index: 8, en: 'Sagittarius', sanskrit: 'Dhanu', ta: 'தனுசு', symbol: '♐', lord: 'Jupiter', element: 'fire', quality: 'dual', colorHex: '#e3c06c', luckyColor: { en: 'Saffron Yellow', ta: 'மஞ்சள் குங்குமம்', hex: '#e0b341' }, luckyNumber: 3, direction: { en: 'East', ta: 'கிழக்கு' } },
  { index: 9, en: 'Capricorn', sanskrit: 'Makara', ta: 'மகரம்', symbol: '♑', lord: 'Saturn', element: 'earth', quality: 'movable', colorHex: '#8496c9', luckyColor: { en: 'Indigo Blue', ta: 'நீல நிறம்', hex: '#3e548a' }, luckyNumber: 8, direction: { en: 'South', ta: 'தெற்கு' } },
  { index: 10, en: 'Aquarius', sanskrit: 'Kumbha', ta: 'கும்பம்', symbol: '♒', lord: 'Saturn', element: 'air', quality: 'fixed', colorHex: '#739cd8', luckyColor: { en: 'Electric Blue', ta: 'வான் நீலம்', hex: '#4978bd' }, luckyNumber: 8, direction: { en: 'West', ta: 'மேற்கு' } },
  { index: 11, en: 'Pisces', sanskrit: 'Meena', ta: 'மீனம்', symbol: '♓', lord: 'Jupiter', element: 'water', quality: 'dual', colorHex: '#d9be6f', luckyColor: { en: 'Turmeric Gold', ta: 'மஞ்சள் பொன்', hex: '#d8b45a' }, luckyNumber: 3, direction: { en: 'North', ta: 'வடக்கு' } },
];

export interface PlanetMeta {
  id: PlanetId;
  en: string;
  sanskrit: string;
  ta: string;
  shortEn: string;
  shortTa: string;
  symbol: string;
  color: string;
  vimshottariYears: number;
  exaltedRasi: number; // -1 for Rahu/Ketu convention flexible
  debilitatedRasi: number;
  ownRasis: number[];
  moolatrikonaRasi: number;
  combustOrb: number;
  friends: PlanetId[];
  neutrals: PlanetId[];
  enemies: PlanetId[];
}

export const PLANETS: Record<PlanetId, PlanetMeta> = {
  Sun: {
    id: 'Sun', en: 'Sun', sanskrit: 'Surya', ta: 'சூரியன்', shortEn: 'Su', shortTa: 'சூரி', symbol: '☉',
    color: '#f5b951', vimshottariYears: 6, exaltedRasi: 0, debilitatedRasi: 6, ownRasis: [4], moolatrikonaRasi: 4,
    combustOrb: 0, friends: ['Moon', 'Mars', 'Jupiter'], neutrals: ['Mercury'], enemies: ['Venus', 'Saturn', 'Rahu', 'Ketu'],
  },
  Moon: {
    id: 'Moon', en: 'Moon', sanskrit: 'Chandra', ta: 'சந்திரன்', shortEn: 'Mo', shortTa: 'சந்', symbol: '☽',
    color: '#dce4f7', vimshottariYears: 10, exaltedRasi: 1, debilitatedRasi: 7, ownRasis: [3], moolatrikonaRasi: 1,
    combustOrb: 12, friends: ['Sun', 'Mercury'], neutrals: ['Mars', 'Jupiter', 'Venus', 'Saturn'], enemies: ['Rahu', 'Ketu'],
  },
  Mars: {
    id: 'Mars', en: 'Mars', sanskrit: 'Mangala / Chevvai', ta: 'செவ்வாய்', shortEn: 'Ma', shortTa: 'செவ்', symbol: '♂',
    color: '#e56f6f', vimshottariYears: 7, exaltedRasi: 9, debilitatedRasi: 3, ownRasis: [0, 7], moolatrikonaRasi: 0,
    combustOrb: 17, friends: ['Sun', 'Moon', 'Jupiter'], neutrals: ['Venus', 'Saturn'], enemies: ['Mercury', 'Rahu', 'Ketu'],
  },
  Mercury: {
    id: 'Mercury', en: 'Mercury', sanskrit: 'Budha', ta: 'புதன்', shortEn: 'Me', shortTa: 'புத', symbol: '☿',
    color: '#63c59e', vimshottariYears: 17, exaltedRasi: 5, debilitatedRasi: 11, ownRasis: [2, 5], moolatrikonaRasi: 5,
    combustOrb: 14, friends: ['Sun', 'Venus'], neutrals: ['Mars', 'Jupiter', 'Saturn'], enemies: ['Moon'],
  },
  Jupiter: {
    id: 'Jupiter', en: 'Jupiter', sanskrit: 'Guru / Brihaspati', ta: 'குரு', shortEn: 'Ju', shortTa: 'குரு', symbol: '♃',
    color: '#ecc761', vimshottariYears: 16, exaltedRasi: 3, debilitatedRasi: 9, ownRasis: [8, 11], moolatrikonaRasi: 8,
    combustOrb: 11, friends: ['Sun', 'Moon', 'Mars'], neutrals: ['Saturn'], enemies: ['Mercury', 'Venus'],
  },
  Venus: {
    id: 'Venus', en: 'Venus', sanskrit: 'Shukra', ta: 'சுக்கிரன்', shortEn: 'Ve', shortTa: 'சுக்', symbol: '♀',
    color: '#d4b4f2', vimshottariYears: 20, exaltedRasi: 11, debilitatedRasi: 5, ownRasis: [1, 6], moolatrikonaRasi: 6,
    combustOrb: 10, friends: ['Mercury', 'Saturn', 'Rahu'], neutrals: ['Mars', 'Jupiter'], enemies: ['Sun', 'Moon'],
  },
  Saturn: {
    id: 'Saturn', en: 'Saturn', sanskrit: 'Shani', ta: 'சனி', shortEn: 'Sa', shortTa: 'சனி', symbol: '♄',
    color: '#889ed6', vimshottariYears: 19, exaltedRasi: 6, debilitatedRasi: 0, ownRasis: [9, 10], moolatrikonaRasi: 10,
    combustOrb: 15, friends: ['Mercury', 'Venus', 'Rahu'], neutrals: ['Jupiter'], enemies: ['Sun', 'Moon', 'Mars'],
  },
  Rahu: {
    id: 'Rahu', en: 'Rahu', sanskrit: 'Rahu', ta: 'ராகு', shortEn: 'Ra', shortTa: 'ராகு', symbol: '☊',
    color: '#9c83cf', vimshottariYears: 18, exaltedRasi: 1, debilitatedRasi: 7, ownRasis: [10], moolatrikonaRasi: 10,
    combustOrb: 0, friends: ['Venus', 'Saturn', 'Mercury'], neutrals: ['Jupiter'], enemies: ['Sun', 'Moon', 'Mars'],
  },
  Ketu: {
    id: 'Ketu', en: 'Ketu', sanskrit: 'Ketu', ta: 'கேது', shortEn: 'Ke', shortTa: 'கேது', symbol: '☋',
    color: '#b48f82', vimshottariYears: 7, exaltedRasi: 7, debilitatedRasi: 1, ownRasis: [7], moolatrikonaRasi: 7,
    combustOrb: 0, friends: ['Mars', 'Jupiter', 'Venus'], neutrals: ['Mercury', 'Saturn'], enemies: ['Sun', 'Moon'],
  },
};

export const PLANET_ORDER: PlanetId[] = ['Sun', 'Moon', 'Mars', 'Mercury', 'Jupiter', 'Venus', 'Saturn', 'Rahu', 'Ketu'];

export const VIMSHOTTARI_ORDER: PlanetId[] = ['Ketu', 'Venus', 'Sun', 'Moon', 'Mars', 'Rahu', 'Jupiter', 'Saturn', 'Mercury'];

export type Gana = 'deva' | 'manushya' | 'rakshasa';
export type Rajju = 'padam' | 'thodai' | 'udaram' | 'kantam' | 'siras';
export type Nadi = 'adi' | 'madhya' | 'antya';

export interface NakshatraMeta {
  index: number;
  en: string;
  ta: string;
  lord: PlanetId;
  gana: Gana;
  yoni: string; // animal id for compatibility
  yoniTa: string;
  rajju: Rajju;
  nadi: Nadi;
  deity: string;
  symbol: string;
}

export const NAKSHATRAS: NakshatraMeta[] = [
  { index: 0, en: 'Ashwini', ta: 'அஸ்வினி', lord: 'Ketu', gana: 'deva', yoni: 'Horse', yoniTa: 'குதிரை', rajju: 'padam', nadi: 'adi', deity: 'Ashwini Kumaras', symbol: 'Horse head' },
  { index: 1, en: 'Bharani', ta: 'பரணி', lord: 'Venus', gana: 'manushya', yoni: 'Elephant', yoniTa: 'யானை', rajju: 'thodai', nadi: 'madhya', deity: 'Yama', symbol: 'Yoni' },
  { index: 2, en: 'Krittika', ta: 'கார்த்திகை', lord: 'Sun', gana: 'rakshasa', yoni: 'Goat', yoniTa: 'ஆடு', rajju: 'udaram', nadi: 'antya', deity: 'Agni', symbol: 'Flame / Razor' },
  { index: 3, en: 'Rohini', ta: 'ரோகிணி', lord: 'Moon', gana: 'manushya', yoni: 'Serpent', yoniTa: 'பாம்பு', rajju: 'kantam', nadi: 'antya', deity: 'Brahma', symbol: 'Chariot' },
  { index: 4, en: 'Mrigashira', ta: 'மிருகசீரிடம்', lord: 'Mars', gana: 'deva', yoni: 'Serpent', yoniTa: 'பாம்பு', rajju: 'siras', nadi: 'madhya', deity: 'Soma', symbol: 'Deer head' },
  { index: 5, en: 'Ardra', ta: 'திருவாதிரை', lord: 'Rahu', gana: 'manushya', yoni: 'Dog', yoniTa: 'நாய்', rajju: 'kantam', nadi: 'adi', deity: 'Rudra', symbol: 'Teardrop' },
  { index: 6, en: 'Punarvasu', ta: 'புனர்பூசம்', lord: 'Jupiter', gana: 'deva', yoni: 'Cat', yoniTa: 'பூனை', rajju: 'udaram', nadi: 'adi', deity: 'Aditi', symbol: 'Bow & Quiver' },
  { index: 7, en: 'Pushya', ta: 'பூசம்', lord: 'Saturn', gana: 'deva', yoni: 'Goat', yoniTa: 'ஆடு', rajju: 'thodai', nadi: 'madhya', deity: 'Brihaspati', symbol: 'Lotus' },
  { index: 8, en: 'Ashlesha', ta: 'ஆயில்யம்', lord: 'Mercury', gana: 'rakshasa', yoni: 'Cat', yoniTa: 'பூனை', rajju: 'padam', nadi: 'antya', deity: 'Nagas', symbol: 'Coiled serpent' },
  { index: 9, en: 'Magha', ta: 'மகம்', lord: 'Ketu', gana: 'rakshasa', yoni: 'Rat', yoniTa: 'எலி', rajju: 'padam', nadi: 'antya', deity: 'Pitris', symbol: 'Throne' },
  { index: 10, en: 'Purva Phalguni', ta: 'பூரம்', lord: 'Venus', gana: 'manushya', yoni: 'Rat', yoniTa: 'எலி', rajju: 'thodai', nadi: 'madhya', deity: 'Bhaga', symbol: 'Hammock' },
  { index: 11, en: 'Uttara Phalguni', ta: 'உத்திரம்', lord: 'Sun', gana: 'manushya', yoni: 'Cow', yoniTa: 'பசு', rajju: 'udaram', nadi: 'adi', deity: 'Aryaman', symbol: 'Bed' },
  { index: 12, en: 'Hasta', ta: 'அஸ்தம்', lord: 'Moon', gana: 'deva', yoni: 'Buffalo', yoniTa: 'எருமை', rajju: 'kantam', nadi: 'adi', deity: 'Savitar', symbol: 'Palm' },
  { index: 13, en: 'Chitra', ta: 'சித்திரை', lord: 'Mars', gana: 'rakshasa', yoni: 'Tiger', yoniTa: 'புலி', rajju: 'siras', nadi: 'madhya', deity: 'Vishvakarma', symbol: 'Pearl / Gem' },
  { index: 14, en: 'Swati', ta: 'சுவாதி', lord: 'Rahu', gana: 'deva', yoni: 'Buffalo', yoniTa: 'எருமை', rajju: 'kantam', nadi: 'antya', deity: 'Vayu', symbol: 'Coral shoot' },
  { index: 15, en: 'Vishakha', ta: 'விசாகம்', lord: 'Jupiter', gana: 'rakshasa', yoni: 'Tiger', yoniTa: 'புலி', rajju: 'udaram', nadi: 'antya', deity: 'Indragni', symbol: 'Triumphal arch' },
  { index: 16, en: 'Anuradha', ta: 'அனுஷம்', lord: 'Saturn', gana: 'deva', yoni: 'Deer', yoniTa: 'மான்', rajju: 'thodai', nadi: 'madhya', deity: 'Mitra', symbol: 'Lotus' },
  { index: 17, en: 'Jyeshtha', ta: 'கேட்டை', lord: 'Mercury', gana: 'rakshasa', yoni: 'Deer', yoniTa: 'மான்', rajju: 'padam', nadi: 'adi', deity: 'Indra', symbol: 'Earring' },
  { index: 18, en: 'Mula', ta: 'மூலம்', lord: 'Ketu', gana: 'rakshasa', yoni: 'Dog', yoniTa: 'நாய்', rajju: 'padam', nadi: 'adi', deity: 'Nirriti', symbol: 'Roots' },
  { index: 19, en: 'Purva Ashadha', ta: 'பூராடம்', lord: 'Venus', gana: 'manushya', yoni: 'Monkey', yoniTa: 'குரங்கு', rajju: 'thodai', nadi: 'madhya', deity: 'Apas', symbol: 'Fan' },
  { index: 20, en: 'Uttara Ashadha', ta: 'உத்திராடம்', lord: 'Sun', gana: 'manushya', yoni: 'Mongoose', yoniTa: 'கீரி', rajju: 'udaram', nadi: 'antya', deity: 'Vishvedevas', symbol: 'Tusk' },
  { index: 21, en: 'Shravana', ta: 'திருவோணம்', lord: 'Moon', gana: 'deva', yoni: 'Monkey', yoniTa: 'குரங்கு', rajju: 'kantam', nadi: 'antya', deity: 'Vishnu', symbol: 'Ear / Three footprints' },
  { index: 22, en: 'Dhanishta', ta: 'அவிட்டம்', lord: 'Mars', gana: 'rakshasa', yoni: 'Lion', yoniTa: 'சிங்கம்', rajju: 'siras', nadi: 'madhya', deity: 'Vasus', symbol: 'Drum' },
  { index: 23, en: 'Shatabhisha', ta: 'சதயம்', lord: 'Rahu', gana: 'rakshasa', yoni: 'Horse', yoniTa: 'குதிரை', rajju: 'kantam', nadi: 'adi', deity: 'Varuna', symbol: 'Circle' },
  { index: 24, en: 'Purva Bhadrapada', ta: 'பூரட்டாதி', lord: 'Jupiter', gana: 'manushya', yoni: 'Lion', yoniTa: 'சிங்கம்', rajju: 'udaram', nadi: 'adi', deity: 'Aja Ekapada', symbol: 'Sword' },
  { index: 25, en: 'Uttara Bhadrapada', ta: 'உத்திரட்டாதி', lord: 'Saturn', gana: 'manushya', yoni: 'Cow', yoniTa: 'பசு', rajju: 'thodai', nadi: 'madhya', deity: 'Ahirbudhnya', symbol: 'Twins' },
  { index: 26, en: 'Revati', ta: 'ரேவதி', lord: 'Mercury', gana: 'deva', yoni: 'Elephant', yoniTa: 'யானை', rajju: 'padam', nadi: 'antya', deity: 'Pushan', symbol: 'Fish / Drum' },
];

export const HOUSE_SIGNIFICATIONS: Array<{ en: string; ta: string; shortEn: string; shortTa: string }> = [
  { shortEn: 'Self', shortTa: 'லக்னம்', en: 'Self, vitality, personality & life path', ta: 'தன்னலம், ஆளுமை, உடல் நலம், வாழ்க்கைப் பாதை' },
  { shortEn: 'Wealth', shortTa: 'தனம்', en: 'Wealth, family, speech & values', ta: 'செல்வம், குடும்பம், வாக்கு, சேமிப்பு' },
  { shortEn: 'Courage', shortTa: 'தைரியம்', en: 'Siblings, courage, communication & skills', ta: 'சகோதரர்கள், தைரியம், தகவல் தொடர்பு, திறமை' },
  { shortEn: 'Home', shortTa: 'சுகம்', en: 'Mother, home, property & inner peace', ta: 'தாய், வீடு, சொத்து, மன அமைதி, கல்வி' },
  { shortEn: 'Creative', shortTa: 'பூர்வ புண்ணியம்', en: 'Intelligence, creativity, romance & children', ta: 'புத்தி, படைப்பாற்றல், காதல், குழந்தைகள், அதிர்ஷ்டம்' },
  { shortEn: 'Service', shortTa: 'ரோகம் / ருணம்', en: 'Health, daily work, debts & competition', ta: 'ஆரோக்கியம், சேவை, கடன், எதிர்ப்புகளை வெல்லுதல்' },
  { shortEn: 'Partner', shortTa: 'களத்திரம்', en: 'Marriage, spouse, partnerships & agreements', ta: 'திருமணம், வாழ்க்கைத் துணை, கூட்டாண்மை' },
  { shortEn: 'Transform', shortTa: 'ஆயுள் / மாற்றம்', en: 'Longevity, transformation, research & hidden strengths', ta: 'ஆயுள், திடீர் மாற்றம், ஆராய்ச்சி, ஆழ்ந்த ஞானம்' },
  { shortEn: 'Fortune', shortTa: 'பாக்கியம்', en: 'Dharma, fortune, higher learning & travel', ta: 'தர்மம், அதிர்ஷ்டம், உயர்கல்வி, குரு அருள், பயணம்' },
  { shortEn: 'Career', shortTa: 'கர்மம் / தொழில்', en: 'Career, reputation, leadership & achievements', ta: 'தொழில், புகழ், தலைமை, சாதனைகள்' },
  { shortEn: 'Gains', shortTa: 'லாபம்', en: 'Gains, income, networks & aspirations', ta: 'வருமானம், லாபம், நண்பர்கள், ஆசை நிறைவேற்றம்' },
  { shortEn: 'Moksha', shortTa: 'விரயம் / மோட்சம்', en: 'Spirituality, foreign travel, rest & liberation', ta: 'ஆன்மீகம், வெளிநாடு, செலவு, மோட்சம்' },
];

export const TAMIL_MONTHS: Array<{ en: string; ta: string; rasiIndex: number }> = [
  { rasiIndex: 0, en: 'Chithirai', ta: 'சித்திரை' },
  { rasiIndex: 1, en: 'Vaikasi', ta: 'வைகாசி' },
  { rasiIndex: 2, en: 'Aani', ta: 'ஆனி' },
  { rasiIndex: 3, en: 'Aadi', ta: 'ஆடி' },
  { rasiIndex: 4, en: 'Avani', ta: 'ஆவணி' },
  { rasiIndex: 5, en: 'Purattasi', ta: 'புரட்டாசி' },
  { rasiIndex: 6, en: 'Aippasi', ta: 'ஐப்பசி' },
  { rasiIndex: 7, en: 'Karthigai', ta: 'கார்த்திகை' },
  { rasiIndex: 8, en: 'Margazhi', ta: 'மார்கழி' },
  { rasiIndex: 9, en: 'Thai', ta: 'தை' },
  { rasiIndex: 10, en: 'Maasi', ta: 'மாசி' },
  { rasiIndex: 11, en: 'Panguni', ta: 'பங்குனி' },
];

export const TAMIL_YEARS_60: Array<{ en: string; ta: string }> = [
  { en: 'Prabhava', ta: 'பிரபவ' }, { en: 'Vibhava', ta: 'விபவ' }, { en: 'Shukla', ta: 'சுக்ல' },
  { en: 'Pramodoota', ta: 'பிரமோதூத' }, { en: 'Prajothpatti', ta: 'பிரஜோத்பத்தி' }, { en: 'Angirasa', ta: 'ஆங்கீரச' },
  { en: 'Srimukha', ta: 'ஸ்ரீமுக' }, { en: 'Bhava', ta: 'பவ' }, { en: 'Yuva', ta: 'யுவ' },
  { en: 'Dhathu', ta: 'தாது' }, { en: 'Eswara', ta: 'ஈஸ்வர' }, { en: 'Bahudhanya', ta: 'வெகுதான்ய' },
  { en: 'Pramathi', ta: 'பிரமாதி' }, { en: 'Vikrama', ta: 'விக்ரம' }, { en: 'Vishu', ta: 'விஷு' },
  { en: 'Chitrabhanu', ta: 'சித்திரபானு' }, { en: 'Subhanu', ta: 'சுபானு' }, { en: 'Tharana', ta: 'தாரண' },
  { en: 'Parthiba', ta: 'பார்த்திப' }, { en: 'Viya', ta: 'விய' }, { en: 'Sarvajith', ta: 'சர்வஜித்' },
  { en: 'Sarvadhari', ta: 'சர்வதாரி' }, { en: 'Virodhi', ta: 'விரோதி' }, { en: 'Vikruthi', ta: 'விக்ருதி' },
  { en: 'Khara', ta: 'கர' }, { en: 'Nandhana', ta: 'நந்தன' }, { en: 'Vijaya', ta: 'விஜய' },
  { en: 'Jaya', ta: 'ஜய' }, { en: 'Manmatha', ta: 'மன்மத' }, { en: 'Durmukhi', ta: 'துர்முகி' },
  { en: 'Hevilambi', ta: 'ஹேவிளம்பி' }, { en: 'Vilambi', ta: 'விளம்பி' }, { en: 'Vikari', ta: 'விகாரி' },
  { en: 'Sharvari', ta: 'சார்வரி' }, { en: 'Plava', ta: 'பிலவ' }, { en: 'Subhakrith', ta: 'சுபகிருது' },
  { en: 'Sobhakrith', ta: 'சோபகிருது' }, { en: 'Krodhi', ta: 'குரோதி' }, { en: 'Viswavasu', ta: 'விஸ்வாவசு' },
  { en: 'Parabhava', ta: 'பராபவ' }, { en: 'Plavanga', ta: 'பிலவங்க' }, { en: 'Kilaka', ta: 'கீலக' },
  { en: 'Saumya', ta: 'சௌமிய' }, { en: 'Sadharana', ta: 'சாதாரண' }, { en: 'Virodhikrith', ta: 'விரோதிகிருது' },
  { en: 'Parithapi', ta: 'பரிதாபி' }, { en: 'Pramadicha', ta: 'பிரமாதீச' }, { en: 'Ananda', ta: 'ஆனந்த' },
  { en: 'Rakshasa', ta: 'ராக்ஷஸ' }, { en: 'Nala', ta: 'நள' }, { en: 'Pingala', ta: 'பிங்கள' },
  { en: 'Kalayukthi', ta: 'காளயுக்தி' }, { en: 'Siddharthi', ta: 'சித்தார்த்தி' }, { en: 'Raudri', ta: 'ரௌத்ரி' },
  { en: 'Durmathi', ta: 'துர்மதி' }, { en: 'Dundubhi', ta: 'துந்துபி' }, { en: 'Rudhirodgari', ta: 'ருத்ரோத்காரி' },
  { en: 'Raktakshi', ta: 'ரக்தாக்ஷி' }, { en: 'Krodhana', ta: 'குரோதன' }, { en: 'Akshaya', ta: 'அக்ஷய' },
];

export const TITHIS: Array<{ en: string; ta: string }> = [
  { en: 'Prathamai', ta: 'பிரதமை' }, { en: 'Dwitiyai', ta: 'துவிதியை' }, { en: 'Tritiyai', ta: 'திருதியை' },
  { en: 'Chaturthi', ta: 'சதுர்த்தி' }, { en: 'Panchami', ta: 'பஞ்சமி' }, { en: 'Shashti', ta: 'சஷ்டி' },
  { en: 'Saptami', ta: 'சப்தமி' }, { en: 'Ashtami', ta: 'அஷ்டமி' }, { en: 'Navami', ta: 'நவமி' },
  { en: 'Dashami', ta: 'தசமி' }, { en: 'Ekadashi', ta: 'ஏகாதசி' }, { en: 'Dwadashi', ta: 'துவாதசி' },
  { en: 'Trayodashi', ta: 'திரயோதசி' }, { en: 'Chaturdashi', ta: 'சதுர்தசி' }, { en: 'Pournami', ta: 'பௌர்ணமி' },
  { en: 'Prathamai', ta: 'பிரதமை' }, { en: 'Dwitiyai', ta: 'துவிதியை' }, { en: 'Tritiyai', ta: 'திருதியை' },
  { en: 'Chaturthi', ta: 'சதுர்த்தி' }, { en: 'Panchami', ta: 'பஞ்சமி' }, { en: 'Shashti', ta: 'சஷ்டி' },
  { en: 'Saptami', ta: 'சப்தமி' }, { en: 'Ashtami', ta: 'அஷ்டமி' }, { en: 'Navami', ta: 'நவமி' },
  { en: 'Dashami', ta: 'தசமி' }, { en: 'Ekadashi', ta: 'ஏகாதசி' }, { en: 'Dwadashi', ta: 'துவாதசி' },
  { en: 'Trayodashi', ta: 'திரயோதசி' }, { en: 'Chaturdashi', ta: 'சதுர்தசி' }, { en: 'Amavasai', ta: 'அமாவாசை' },
];

export const YOGAS: Array<{ en: string; ta: string; auspicious: boolean }> = [
  { en: 'Vishkambha', ta: 'விஷ்கம்பம்', auspicious: false }, { en: 'Preeti', ta: 'பிரீதி', auspicious: true },
  { en: 'Ayushman', ta: 'ஆயுஷ்மான்', auspicious: true }, { en: 'Saubhagya', ta: 'சௌபாக்கியம்', auspicious: true },
  { en: 'Shobhana', ta: 'சோபனம்', auspicious: true }, { en: 'Atiganda', ta: 'அதிகண்டம்', auspicious: false },
  { en: 'Sukarma', ta: 'சுகர்மம்', auspicious: true }, { en: 'Dhriti', ta: 'திருதி', auspicious: true },
  { en: 'Shula', ta: 'சூலம்', auspicious: false }, { en: 'Ganda', ta: 'கண்டம்', auspicious: false },
  { en: 'Vriddhi', ta: 'விருத்தி', auspicious: true }, { en: 'Dhruva', ta: 'துருவம்', auspicious: true },
  { en: 'Vyaghata', ta: 'வியாகாதம்', auspicious: false }, { en: 'Harshana', ta: 'ஹர்ஷணம்', auspicious: true },
  { en: 'Vajra', ta: 'வஜ்ரம்', auspicious: false }, { en: 'Siddhi', ta: 'சித்தி', auspicious: true },
  { en: 'Vyatipata', ta: 'வியதிபாதம்', auspicious: false }, { en: 'Variyan', ta: 'வரியான்', auspicious: true },
  { en: 'Parigha', ta: 'பரிகம்', auspicious: false }, { en: 'Shiva', ta: 'சிவம்', auspicious: true },
  { en: 'Siddha', ta: 'சித்தம்', auspicious: true }, { en: 'Sadhya', ta: 'சாத்தியம்', auspicious: true },
  { en: 'Shubha', ta: 'சுபம்', auspicious: true }, { en: 'Shukla', ta: 'சுக்லம்', auspicious: true },
  { en: 'Brahma', ta: 'பிரம்மம்', auspicious: true }, { en: 'Indra', ta: 'இந்திரம்', auspicious: true },
  { en: 'Vaidhriti', ta: 'வைதிருதி', auspicious: false },
];

export const KARANAS: Array<{ en: string; ta: string }> = [
  { en: 'Bava', ta: 'பவம்' }, { en: 'Balava', ta: 'பாலவம்' }, { en: 'Kaulava', ta: 'கௌலவம்' },
  { en: 'Taitila', ta: 'தைதுலம்' }, { en: 'Garija', ta: 'கரசை' }, { en: 'Vanija', ta: 'வணிசை' },
  { en: 'Vishti (Bhadra)', ta: 'பத்திரை' }, { en: 'Shakuni', ta: 'சகுனி' }, { en: 'Chatushpada', ta: 'சதுஷ்பாதம்' },
  { en: 'Naga', ta: 'நாகவம்' }, { en: 'Kimstughna', ta: 'கிம்ஸ்துக்னம்' },
];

export const VARAS: Array<{ en: string; ta: string; ruler: PlanetId }> = [
  { en: 'Sunday', ta: 'ஞாயிறு', ruler: 'Sun' },
  { en: 'Monday', ta: 'திங்கள்', ruler: 'Moon' },
  { en: 'Tuesday', ta: 'செவ்வாய்', ruler: 'Mars' },
  { en: 'Wednesday', ta: 'புதன்', ruler: 'Mercury' },
  { en: 'Thursday', ta: 'வியாழன்', ruler: 'Jupiter' },
  { en: 'Friday', ta: 'வெள்ளி', ruler: 'Venus' },
  { en: 'Saturday', ta: 'சனி', ruler: 'Saturn' },
];

export const TAMIL_FESTIVALS: Array<{
  date: string;
  en: string;
  ta: string;
  category: 'major' | 'vratam' | 'cultural';
  noteEn: string;
  noteTa: string;
}> = [
  { date: '2026-12-25', en: 'Vaikuntha Ekadashi (Margazhi)', ta: 'வைகுண்ட ஏகாதசி (மார்கழி)', category: 'vratam', noteEn: 'Auspicious Vishnu fasting & temple darshan.', noteTa: 'பெருமாள் தரிசனமும் சொர்க்க வாசல் திறப்பும்.' },
  { date: '2027-01-14', en: 'Bhogi Pandigai', ta: 'போகிப் பண்டிகை', category: 'cultural', noteEn: 'Welcoming renewal and harvest season.', noteTa: 'பழையன கழிதலும் புதியன புகுதலும்.' },
  { date: '2027-01-15', en: 'Thai Pongal', ta: 'தைப் பொங்கல்', category: 'major', noteEn: 'Tamil harvest festival honoring Surya Dev.', noteTa: 'உழவர் திருநாள் மற்றும் சூரிய வழிபாடு.' },
  { date: '2027-01-16', en: 'Mattu Pongal', ta: 'மாட்டுப் பொங்கல்', category: 'major', noteEn: 'Gratitude for cattle and agricultural prosperity.', noteTa: 'கால்நடைகளுக்கு நன்றி செலுத்தும் திருநாள்.' },
  { date: '2027-01-23', en: 'Thai Poosam', ta: 'தைப்பூசம்', category: 'major', noteEn: 'Sacred day of Lord Murugan & divine wisdom.', noteTa: 'முருகப்பெருமானுக்கு உகந்த புனித நன்னாள்.' },
  { date: '2027-02-22', en: 'Masi Magam', ta: 'மாசி மகம்', category: 'major', noteEn: 'Sacred coastal & temple bathing festival.', noteTa: 'புனித நீராடலும் முன்னோர் ஆசியும் பெறும் நாள்.' },
  { date: '2027-03-06', en: 'Maha Shivaratri', ta: 'மகா சிவராத்திரி', category: 'major', noteEn: 'All-night vigil & prayer to Lord Shiva.', noteTa: 'சிவபெருமானை இரவு முழுவதும் வழிபடும் திருநாள்.' },
  { date: '2027-03-22', en: 'Panguni Uthiram', ta: 'பங்குனி உத்திரம்', category: 'major', noteEn: 'Auspicious day of divine celestial weddings.', noteTa: 'தெய்வத் திருமணங்களுக்கு உகந்த புனித நாள்.' },
  { date: '2027-04-14', en: 'Tamil New Year (Puthandu)', ta: 'தமிழ் புத்தாண்டு (சித்திரை 1)', category: 'major', noteEn: 'New solar year begins as Sun enters Mesha.', noteTa: 'சூரியன் மேஷ ராசியில் பிரவேசிக்கும் புத்தாண்டு.' },
  { date: '2027-05-11', en: 'Akshaya Tritiya', ta: 'அட்சய திருதியை', category: 'vratam', noteEn: 'Day of enduring prosperity and new beginnings.', noteTa: 'வளமும் செல்வமும் பெருகும் சுப நன்னாள்.' },
  { date: '2027-05-20', en: 'Vaikasi Visakam', ta: 'வைகாசி விசாகம்', category: 'major', noteEn: 'Sacred birth star celebration of Lord Murugan.', noteTa: 'முருகப்பெருமானின் அவதாரத் திருநட்சத்திரம்.' },
  { date: '2027-08-18', en: 'Aadi Perukku', ta: 'ஆடிப் பெருக்கு', category: 'cultural', noteEn: 'Celebrating sacred rivers, fertility & abundance.', noteTa: 'காவிரி அன்னையைப் போற்றும் ஆடி 18 திருநாள்.' },
  { date: '2027-09-04', en: 'Vinayagar Chaturthi', ta: 'விநாயகர் சதுர்த்தி', category: 'major', noteEn: 'Auspicious festival of Lord Ganesha.', noteTa: 'தடைகளை நீக்கும் விநாயகப் பெருமான் வழிபாடு.' },
  { date: '2027-10-29', en: 'Deepavali', ta: 'தீபாவளி', category: 'major', noteEn: 'Festival of lights celebrating dharma over darkness.', noteTa: 'இருளை நீக்கி ஒளி ஏற்றும் தீபத் திருநாள்.' },
];
