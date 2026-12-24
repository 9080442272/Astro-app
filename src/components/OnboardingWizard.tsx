import React, { useState } from 'react';
import { ArrowRight, Calendar, Clock, Sparkles, User } from 'lucide-react';
import { CityAutocomplete } from './CityAutocomplete';
import type { BirthDetails, CityInfo, Language } from '@/types/astrology';
import { t } from '@/lib/i18n';

interface OnboardingWizardProps {
  initialName?: string;
  initialDetails?: BirthDetails | null;
  language: Language;
  onComplete: (details: BirthDetails) => void;
  onUseDemo: () => void;
}

export const OnboardingWizard: React.FC<OnboardingWizardProps> = ({
  initialName = '',
  initialDetails,
  language,
  onComplete,
  onUseDemo,
}) => {
  const [fullName, setFullName] = useState(initialDetails?.fullName || initialName);
  const [date, setDate] = useState(initialDetails?.date || '1996-05-14');
  const [time, setTime] = useState(initialDetails?.time || '06:42');
  const [city, setCity] = useState(initialDetails?.city || 'Chennai');
  const [country, setCountry] = useState(initialDetails?.country || 'India');
  const [lat, setLat] = useState(initialDetails?.latitude ?? 13.0827);
  const [lon, setLon] = useState(initialDetails?.longitude ?? 80.2707);
  const [timezone, setTimezone] = useState(initialDetails?.timezone || 'Asia/Kolkata');
  const [gender, setGender] = useState<BirthDetails['gender']>(initialDetails?.gender || '');
  const [error, setError] = useState('');

  const handleSelectCity = (c: CityInfo) => {
    setCity(c.name);
    setCountry(c.country);
    setLat(c.lat);
    setLon(c.lon);
    setTimezone(c.tz);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!fullName.trim()) {
      setError(t(language, 'தயவுசெய்து உங்கள் முழுப் பெயரை உள்ளிடவும்.', 'Please enter your full name.'));
      return;
    }
    if (!date) {
      setError(t(language, 'பிறந்த தேதியைத் தேர்ந்தெடுக்கவும்.', 'Please select your date of birth.'));
      return;
    }
    if (!time) {
      setError(t(language, 'பிறந்த நேரத்தைத் துல்லியமாக உள்ளிடவும்.', 'Please enter your birth time.'));
      return;
    }
    if (!city.trim()) {
      setError(t(language, 'பிறந்த ஊரைத் தேர்ந்தெடுக்கவும்.', 'Please choose your birthplace.'));
      return;
    }

    onComplete({
      fullName: fullName.trim(),
      date,
      time,
      city,
      country,
      latitude: lat,
      longitude: lon,
      timezone,
      gender,
    });
  };

  return (
    <div className="relative z-10 min-h-screen flex items-center justify-center p-4 sm:p-6">
      <div className="glass-panel-gold w-full max-w-xl rounded-3xl p-6 sm:p-8 animate-fade-in-up">
        <div className="flex items-center justify-between gap-3 mb-6">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-[#D8B45A] to-[#8f6620] text-[#170c2b] shadow-lg">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#f5f1fa]">
                {t(language, 'பிறப்பு விவரங்கள்', 'Your Birth Details')}
              </h1>
              <p className="text-xs text-[#c4b4e0]">
                {t(
                  language,
                  'துல்லியமான லக்னம், ராசி & நட்சத்திரத்தை கணிக்க உதவும்',
                  'Used for accurate Lagna, Rasi, Nakshatra & Dasha calculations'
                )}
              </p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[#dcd0f6] mb-1.5">
              {t(language, 'முழுப் பெயர் *', 'Full Name *')}
            </label>
            <div className="relative">
              <User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#D8B45A]/80" />
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder={t(language, 'உங்கள் பெயர்', 'Enter your full name')}
                className="w-full rounded-xl bg-[#0e1026]/80 border border-[#b9a1e8]/20 pl-10 pr-4 py-2.5 text-sm text-[#f5f1fa] focus:outline-none focus:border-[#D8B45A]/70 focus:ring-2 focus:ring-[#D8B45A]/20"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-[#dcd0f6] mb-1.5">
                {t(language, 'பிறந்த தேதி *', 'Date of Birth *')}
              </label>
              <div className="relative">
                <Calendar className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#D8B45A]/80 pointer-events-none" />
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full rounded-xl bg-[#0e1026]/80 border border-[#b9a1e8]/20 pl-10 pr-3.5 py-2.5 text-sm text-[#f5f1fa] focus:outline-none focus:border-[#D8B45A]/70"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#dcd0f6] mb-1.5">
                {t(language, 'பிறந்த நேரம் (24 மணி) *', 'Exact Time of Birth *')}
              </label>
              <div className="relative">
                <Clock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#D8B45A]/80 pointer-events-none" />
                <input
                  type="time"
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  className="w-full rounded-xl bg-[#0e1026]/80 border border-[#b9a1e8]/20 pl-10 pr-3.5 py-2.5 text-sm text-[#f5f1fa] focus:outline-none focus:border-[#D8B45A]/70"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#dcd0f6] mb-1.5">
              {t(language, 'பிறந்த இடம் (நகரம் & நாடு) *', 'Birthplace (City & Country) *')}
            </label>
            <CityAutocomplete
              value={city}
              country={country}
              timezone={timezone}
              language={language}
              onSelect={handleSelectCity}
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-[#dcd0f6] mb-1.5">
              {t(language, 'பாலினம் (விருப்பத்திற்குரியது)', 'Gender (Optional)')}
            </label>
            <div className="grid grid-cols-3 gap-2">
              {([
                { v: 'female', ta: 'பெண்', en: 'Female' },
                { v: 'male', ta: 'ஆண்', en: 'Male' },
                { v: 'other', ta: 'மற்றவை', en: 'Other' },
              ] as const).map((g) => (
                <button
                  key={g.v}
                  type="button"
                  onClick={() => setGender(gender === g.v ? '' : g.v)}
                  className={`rounded-xl py-2 text-xs font-medium border transition cursor-pointer ${
                    gender === g.v
                      ? 'bg-[#D8B45A]/20 border-[#D8B45A] text-[#f2d98d]'
                      : 'bg-[#0e1026]/60 border-white/12 text-[#c6b7e2] hover:border-[#b9a1e8]/40'
                  }`}
                >
                  {language === 'ta' ? g.ta : g.en}
                </button>
              ))}
            </div>
          </div>

          {error && (
            <div className="rounded-xl bg-rose-500/15 border border-rose-400/30 px-3.5 py-2 text-xs text-rose-200">
              {error}
            </div>
          )}

          <div className="pt-2 flex flex-col sm:flex-row gap-3">
            <button
              type="submit"
              className="gold-button flex-1 inline-flex items-center justify-center gap-2 rounded-xl py-3 text-sm cursor-pointer"
            >
              {t(language, 'என் ஜாதகத்தை உருவாக்கு', 'Generate Vedic Profile')}
              <ArrowRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onUseDemo}
              className="rounded-xl border border-[#b9a1e8]/30 bg-white/5 px-4 py-3 text-xs font-medium text-[#dcd0f6] hover:border-[#D8B45A]/50 transition cursor-pointer"
            >
              {t(language, 'டெமோ விவரம்', 'Use Demo')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
