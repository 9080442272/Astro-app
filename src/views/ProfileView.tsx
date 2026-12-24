import React from 'react';
import {
  Bell,
  Bookmark,
  Check,
  Crown,
  Edit3,
  Globe2,
  LogOut,
  Trash2,
} from 'lucide-react';
import { isSupabaseConfigured } from '@/services/supabase';
import type { Language, SavedReport, UserProfile } from '@/types/astrology';
import { formatDateShort } from '@/lib/utils';
import { t } from '@/lib/i18n';

interface ProfileViewProps {
  profile: UserProfile;
  reports: SavedReport[];
  language: Language;
  onUpdateProfile: (patch: Partial<UserProfile>) => void;
  onEditBirthDetails: () => void;
  onDeleteReport: (id: string) => void;
  onSignOut: () => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  profile,
  reports,
  language,
  onUpdateProfile,
  onEditBirthDetails,
  onDeleteReport,
  onSignOut,
}) => {
  return (
    <div className="space-y-6 animate-fade-in-up">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#f7f8f8]">
            {t(language, 'என் கணக்கு & அமைப்புகள்', 'My Profile & Settings')}
          </h1>
          <p className="text-xs text-[#9da3ae]/80 mt-1">
            {isSupabaseConfigured
              ? t(language, 'Supabase கிளவுட் சேமிப்பு செயலில் உள்ளது', 'Connected to Supabase Auth & PostgreSQL')
              : t(language, 'உள்ளூர் சேமிப்பு முறை (டெமோ / உலாவியில் சேமிப்பு)', 'Local browser storage mode (connect Supabase env vars for cloud sync)')}
          </p>
        </div>

        <button
          type="button"
          onClick={onSignOut}
          className="inline-flex items-center gap-2 rounded-xl border border-rose-400/30 bg-rose-500/10 px-4 py-2 text-xs font-medium text-rose-200 hover:bg-rose-500/20 transition cursor-pointer"
        >
          <LogOut className="h-3.5 w-3.5" />
          {t(language, 'வெளியேறு', 'Sign Out')}
        </button>
      </div>

      {/* Account & Birth Details Card */}
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="glass-panel rounded-2xl p-5 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="font-display text-2xl font-bold text-[#f7f8f8]">{profile.fullName}</div>
              <div className="text-xs text-[#9da3ae]/80">{profile.email}</div>
              <span className="mt-2 inline-flex items-center gap-1 rounded-full bg-[#34d399]/15 border border-[#34d399]/30 px-2.5 py-0.5 text-[10px] font-semibold uppercase text-[#6ee7b7]">
                <Crown className="h-3 w-3" /> {profile.subscriptionTier} Plan
              </span>
            </div>
            <button
              type="button"
              onClick={() => onUpdateProfile({ preferredLanguage: language === 'ta' ? 'en' : 'ta' })}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-1.5 text-xs text-[#f7f8f8] hover:border-[#34d399]/45 cursor-pointer"
            >
              <Globe2 className="h-3.5 w-3.5 text-[#34d399]" />
              {language === 'ta' ? 'Switch to English' : 'தமிழுக்கு மாற'}
            </button>
          </div>

          {profile.primaryChart && (
            <div className="rounded-xl bg-[#0c0d10]/70 border border-white/10 p-4 flex items-center justify-between gap-3 text-xs">
              <div className="space-y-0.5">
                <div className="font-semibold text-[#6ee7b7]">{profile.primaryChart.fullName}</div>
                <div className="text-[#c8ccd4]">
                  {profile.primaryChart.date} · {profile.primaryChart.time}
                </div>
                <div className="text-[#9da3ae]/80">
                  {profile.primaryChart.city}, {profile.primaryChart.country} ({profile.primaryChart.timezone})
                </div>
              </div>
              <button
                type="button"
                onClick={onEditBirthDetails}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#34d399]/35 bg-[#34d399]/10 px-3 py-2 text-xs text-[#6ee7b7] hover:bg-[#34d399]/20 cursor-pointer shrink-0"
              >
                <Edit3 className="h-3.5 w-3.5" />
                {t(language, 'திருத்து', 'Edit')}
              </button>
            </div>
          )}
        </div>

        {/* Notifications & Reminders */}
        <div className="glass-panel rounded-2xl p-5 space-y-4">
          <div className="flex items-center gap-2 font-display text-2xl font-semibold text-[#f7f8f8]">
            <Bell className="h-5 w-5 text-[#34d399]" />
            <span>{t(language, 'அறிவிப்புகள் & நினைவூட்டல்கள்', 'Notifications & Reminders')}</span>
          </div>

          <div className="space-y-3 text-xs">
            {[
              {
                key: 'notificationsEnabled' as const,
                ta: 'தினசரி ராசி பலன் நினைவூட்டல்',
                en: 'Daily Horoscope Reminder',
                checked: profile.notificationsEnabled,
              },
              {
                key: 'rahuKalamAlert' as const,
                ta: 'ராகு காலம் & சுப நேர எச்சரிக்கை',
                en: 'Rahu Kalam & Abhijit Window Alerts',
                checked: profile.rahuKalamAlert,
              },
              {
                key: 'dashaShiftAlert' as const,
                ta: 'திசை–புத்தி மற்றும் சனிப் பெயர்ச்சி மாற்றம்',
                en: 'Dasha Shift & Transit Updates',
                checked: profile.dashaShiftAlert,
              },
            ].map((item) => (
              <label
                key={item.key}
                className="flex items-center justify-between gap-3 rounded-xl bg-[#0c0d10]/55 border border-white/10 px-3.5 py-2.5 cursor-pointer"
              >
                <span className="text-[#e5e7eb]">{language === 'ta' ? item.ta : item.en}</span>
                <input
                  type="checkbox"
                  checked={item.checked}
                  onChange={(e) => onUpdateProfile({ [item.key]: e.target.checked })}
                  className="h-4 w-4 accent-[#34d399] cursor-pointer"
                />
              </label>
            ))}
          </div>
        </div>
      </div>

      {/* Saved Reports */}
      <div className="glass-panel rounded-2xl p-5 space-y-4">
        <div className="flex items-center gap-2 font-display text-2xl font-semibold text-[#f7f8f8]">
          <Bookmark className="h-5 w-5 text-[#34d399]" />
          <span>{t(language, 'சேமிக்கப்பட்ட அறிக்கைகள்', 'Saved Astrology Reports')}</span>
        </div>

        {reports.length === 0 ? (
          <div className="rounded-xl border border-dashed border-white/15 py-8 text-center text-xs text-[#9da3ae]/70">
            {t(
              language,
              'இன்னும் அறிக்கைகள் சேமிக்கப்படவில்லை. என் ஜாதகம் அல்லது திருமணப் பொருத்தம் பக்கத்தில் சேமிக்கவும்.',
              'No saved reports yet. Save a Kundli or Marriage Compatibility report to see it here.'
            )}
          </div>
        ) : (
          <div className="grid gap-3 md:grid-cols-2">
            {reports.map((r) => (
              <div key={r.id} className="glass-subtle rounded-xl p-4 flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <span className="text-[10px] uppercase tracking-wider text-[#34d399] font-semibold">
                    {r.type} · {formatDateShort(new Date(r.createdAt), language)}
                  </span>
                  <div className="text-sm font-semibold text-[#f7f8f8] mt-0.5 truncate">{r.title}</div>
                  <p className="text-xs text-[#9da3ae] mt-1">{r.summary}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onDeleteReport(r.id)}
                  className="rounded-lg p-1.5 text-[#9da3ae]/70 hover:text-rose-300 hover:bg-rose-500/10 cursor-pointer"
                  aria-label="Delete report"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Subscription Plan Switcher (Demo UI) */}
      <div className="glass-panel rounded-2xl p-5 space-y-4">
        <h2 className="font-display text-2xl font-semibold text-[#f7f8f8]">
          {t(language, 'சந்தா திட்டங்கள்', 'Subscription Plans')}
        </h2>
        <div className="grid gap-4 md:grid-cols-3">
          {([
            { id: 'free', name: t(language, 'இலவசம்', 'Free'), price: '₹0 / $0' },
            { id: 'gold', name: t(language, 'கோல்டு', 'Gold'), price: '₹1,499/yr · $59.99/yr' },
            { id: 'pro', name: t(language, 'ப்ரோ', 'Pro'), price: '₹3,999/yr · $119.99/yr' },
          ] as const).map((tier) => {
            const active = profile.subscriptionTier === tier.id;
            return (
              <div
                key={tier.id}
                className={`rounded-2xl border p-4 flex items-center justify-between ${
                  active
                    ? 'bg-[#34d399]/15 border-[#34d399]/55'
                    : 'bg-white/[0.03] border-white/10'
                }`}
              >
                <div>
                  <div className="font-display text-xl font-bold text-[#f7f8f8]">{tier.name}</div>
                  <div className="text-xs text-[#6ee7b7]">{tier.price}</div>
                </div>
                <button
                  type="button"
                  onClick={() => onUpdateProfile({ subscriptionTier: tier.id })}
                  className={`rounded-xl px-3 py-1.5 text-xs font-medium cursor-pointer ${
                    active
                      ? 'bg-[#34d399]/25 text-[#6ee7b7] inline-flex items-center gap-1'
                      : 'border border-white/15 bg-white/5 text-[#f7f8f8] hover:border-[#34d399]/50'
                  }`}
                >
                  {active && <Check className="h-3.5 w-3.5" />}
                  {active ? t(language, 'நடப்பு', 'Active') : t(language, 'தேர்வு', 'Select')}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
