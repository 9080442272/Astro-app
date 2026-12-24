import React, { useState } from 'react';
import { Loader2, Mail, Sparkles, X } from 'lucide-react';
import {
  isSupabaseConfigured,
  requestPasswordReset,
  signInWithEmail,
  signInWithGoogle,
  signUpWithEmail,
} from '@/services/supabase';
import type { Language, UserProfile } from '@/types/astrology';
import { t } from '@/lib/i18n';

interface AuthModalProps {
  initialTab: 'login' | 'signup' | 'forgot';
  language: Language;
  onClose: () => void;
  onSuccess: (profile: UserProfile) => void;
  onStartDemo: () => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  initialTab,
  language,
  onClose,
  onSuccess,
  onStartDemo,
}) => {
  const [tab, setTab] = useState<'login' | 'signup' | 'forgot'>(initialTab);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInfo('');

    if (!email.trim() || !email.includes('@')) {
      setError(t(language, 'சரியான மின்னஞ்சலை உள்ளிடவும்.', 'Please enter a valid email address.'));
      return;
    }

    if (tab === 'forgot') {
      setLoading(true);
      const res = await requestPasswordReset(email.trim());
      setLoading(false);
      if (!res.ok) setError(res.message);
      else setInfo(res.message);
      return;
    }

    if (password.length < 6) {
      setError(t(language, 'கடவுச்சொல் குறைந்தது 6 எழுத்துகள் இருக்க வேண்டும்.', 'Password must be at least 6 characters.'));
      return;
    }

    setLoading(true);
    try {
      if (tab === 'signup') {
        const res = await signUpWithEmail(email.trim(), password, fullName.trim());
        if (res.error) setError(res.error);
        else onSuccess(res.profile);
      } else {
        const res = await signInWithEmail(email.trim(), password);
        if (res.error || !res.profile) setError(res.error ?? 'Sign in failed.');
        else onSuccess(res.profile);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleGoogle = async () => {
    setError('');
    setLoading(true);
    const res = await signInWithGoogle();
    setLoading(false);
    if (res.error) setError(res.error);
    else if (res.profile) onSuccess(res.profile);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="glass-panel-gold relative w-full max-w-md rounded-3xl p-6 sm:p-7 animate-fade-in-up">
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 rounded-full p-1.5 text-[#b9a1e8] hover:bg-white/10 transition cursor-pointer"
          aria-label="Close"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex items-center gap-2.5 mb-5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#D8B45A] to-[#8f6620] text-[#160c28]">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <h2 className="font-display text-2xl font-bold text-[#f5f1fa]">
              {tab === 'signup'
                ? t(language, 'கணக்கு உருவாக்கவும்', 'Create Account')
                : tab === 'forgot'
                ? t(language, 'கடவுச்சொல் மீட்பு', 'Reset Password')
                : t(language, 'மீண்டும் வருக', 'Welcome Back')}
            </h2>
            <p className="text-[11px] text-[#b9a1e8]/80">
              {isSupabaseConfigured
                ? t(language, 'Supabase மூலம் பாதுகாக்கப்பட்ட உள்நுழைவு', 'Secured with Supabase Auth')
                : t(language, 'உள்ளூர் சேமிப்பு முறை (Supabase இணைக்கலாம்)', 'Local Mode — connect Supabase in .env for cloud sync')}
            </p>
          </div>
        </div>

        {tab !== 'forgot' && (
          <div className="grid grid-cols-2 rounded-xl bg-[#0e1026]/80 p-1 mb-5 border border-white/10">
            <button
              type="button"
              onClick={() => { setTab('login'); setError(''); setInfo(''); }}
              className={`rounded-lg py-2 text-xs font-medium transition cursor-pointer ${
                tab === 'login' ? 'bg-[#D8B45A]/20 text-[#f2d98d]' : 'text-[#b9a1e8]'
              }`}
            >
              {t(language, 'உள்நுழைக', 'Sign In')}
            </button>
            <button
              type="button"
              onClick={() => { setTab('signup'); setError(''); setInfo(''); }}
              className={`rounded-lg py-2 text-xs font-medium transition cursor-pointer ${
                tab === 'signup' ? 'bg-[#D8B45A]/20 text-[#f2d98d]' : 'text-[#b9a1e8]'
              }`}
            >
              {t(language, 'பதிவு செய்க', 'Sign Up')}
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          {tab === 'signup' && (
            <div>
              <label className="block text-xs text-[#cfc2ea] mb-1">
                {t(language, 'முழுப் பெயர்', 'Full Name')}
              </label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
                placeholder={t(language, 'எ.கா. அனன்யா கார்த்திகேயன்', 'e.g. Ananya Karthikeyan')}
                className="w-full rounded-xl bg-[#0e1026]/80 border border-[#b9a1e8]/20 px-3.5 py-2.5 text-sm text-[#f5f1fa] placeholder:text-[#9c8db8]/55 focus:outline-none focus:border-[#D8B45A]/70"
              />
            </div>
          )}

          <div>
            <label className="block text-xs text-[#cfc2ea] mb-1">
              {t(language, 'மின்னஞ்சல்', 'Email Address')}
            </label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#D8B45A]/70" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="you@example.com"
                className="w-full rounded-xl bg-[#0e1026]/80 border border-[#b9a1e8]/20 pl-10 pr-3.5 py-2.5 text-sm text-[#f5f1fa] placeholder:text-[#9c8db8]/55 focus:outline-none focus:border-[#D8B45A]/70"
              />
            </div>
          </div>

          {tab !== 'forgot' && (
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs text-[#cfc2ea]">
                  {t(language, 'கடவுச்சொல்', 'Password')}
                </label>
                {tab === 'login' && (
                  <button
                    type="button"
                    onClick={() => { setTab('forgot'); setError(''); setInfo(''); }}
                    className="text-[11px] text-[#D8B45A] hover:underline cursor-pointer"
                  >
                    {t(language, 'மறந்துவிட்டதா?', 'Forgot?')}
                  </button>
                )}
              </div>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                placeholder="••••••••"
                className="w-full rounded-xl bg-[#0e1026]/80 border border-[#b9a1e8]/20 px-3.5 py-2.5 text-sm text-[#f5f1fa] placeholder:text-[#9c8db8]/55 focus:outline-none focus:border-[#D8B45A]/70"
              />
            </div>
          )}

          {error && (
            <div className="rounded-xl bg-rose-500/15 border border-rose-400/30 px-3 py-2 text-xs text-rose-200">
              {error}
            </div>
          )}
          {info && (
            <div className="rounded-xl bg-emerald-500/15 border border-emerald-400/30 px-3 py-2 text-xs text-emerald-200">
              {info}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="gold-button w-full inline-flex items-center justify-center gap-2 rounded-xl py-2.5 text-sm cursor-pointer disabled:opacity-60"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            {tab === 'signup'
              ? t(language, 'கணக்கை உருவாக்கி தொடங்குக', 'Create Account')
              : tab === 'forgot'
              ? t(language, 'மீட்பு இணைப்பை அனுப்புக', 'Send Reset Link')
              : t(language, 'உள்நுழைக', 'Sign In')}
          </button>
        </form>

        {tab === 'forgot' ? (
          <button
            type="button"
            onClick={() => setTab('login')}
            className="mt-4 w-full text-center text-xs text-[#b9a1e8] hover:text-[#f2d98d] cursor-pointer"
          >
            {t(language, '← உள்நுழைவுப் பக்கத்திற்குத் திரும்புக', '← Back to Sign In')}
          </button>
        ) : (
          <>
            <div className="my-4 flex items-center gap-3 text-[11px] text-[#b9a1e8]/60">
              <div className="h-px flex-1 bg-white/10" />
              <span>{t(language, 'அல்லது', 'OR')}</span>
              <div className="h-px flex-1 bg-white/10" />
            </div>

            <div className="space-y-2.5">
              <button
                type="button"
                onClick={handleGoogle}
                disabled={loading}
                className="w-full rounded-xl border border-white/15 bg-white/5 hover:bg-white/10 py-2.5 text-xs font-medium text-[#f5f1fa] transition cursor-pointer"
              >
                {t(language, 'Google கணக்கு மூலம் தொடரவும்', 'Continue with Google')}
              </button>
              <button
                type="button"
                onClick={onStartDemo}
                className="w-full rounded-xl border border-[#D8B45A]/30 bg-[#D8B45A]/8 hover:bg-[#D8B45A]/15 py-2.5 text-xs font-medium text-[#f2d98d] transition cursor-pointer"
              >
                {t(language, 'டெமோ ஜாதகத்துடன் உடனே பார்க்க', 'Try Clearly Marked Demo Mode')}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
