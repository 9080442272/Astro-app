import React, { useEffect, useMemo, useState } from 'react';
import {
  CalendarDays,
  Compass,
  HeartHandshake,
  LayoutDashboard,
  Menu,
  Moon,
  Orbit,
  Search,
  Sparkles,
  Sun,
  UserCircle2,
  X,
} from 'lucide-react';
import {
  CommandMenu,
  Kbd,
  useToast,
  type CommandItem,
} from '@your-username/nila-ui';
import { StarfieldBackground } from '@/components/StarfieldBackground';
import { LandingPage } from '@/components/LandingPage';
import { AuthModal } from '@/components/AuthModal';
import { OnboardingWizard } from '@/components/OnboardingWizard';
import { DashboardView } from '@/views/DashboardView';
import { KundliView } from '@/views/KundliView';
import { HoroscopeView } from '@/views/HoroscopeView';
import { MarriageMatchView } from '@/views/MarriageMatchView';
import { DashaTransitView } from '@/views/DashaTransitView';
import { PanchangamView } from '@/views/PanchangamView';
import { AstroAIView } from '@/views/AstroAIView';
import { ProfileView } from '@/views/ProfileView';
import { calculateBirthChart, calculateTransits } from '@/lib/ephemeris';
import { generateHoroscopeReport } from '@/lib/horoscope';
import { NAV_ITEMS, t } from '@/lib/i18n';
import {
  DEMO_BIRTH_DETAILS,
  createDemoProfile,
  loadChatHistory,
  loadSavedReports,
  loadStoredProfile,
  saveChatHistory,
  saveSavedReports,
  saveStoredProfile,
  signOutUser,
} from '@/services/supabase';
import type {
  BirthDetails,
  ChatMessage,
  Language,
  NavSection,
  SavedReport,
  UserProfile,
} from '@/types/astrology';

const ICONS = {
  LayoutDashboard,
  Compass,
  Sun,
  HeartHandshake,
  Orbit,
  CalendarDays,
  Sparkles,
  UserCircle2,
};

export function App() {
  const [profile, setProfile] = useState<UserProfile | null>(() => loadStoredProfile());
  const [language, setLanguage] = useState<Language>(() => loadStoredProfile()?.preferredLanguage ?? 'en');
  const [activeNav, setActiveNav] = useState<NavSection>('home');
  const [authModal, setAuthModal] = useState<'login' | 'signup' | null>(null);
  const [editingBirth, setEditingBirth] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [reports, setReports] = useState<SavedReport[]>(() => loadSavedReports());
  const [messages, setMessages] = useState<ChatMessage[]>(() => loadChatHistory());
  const [commandOpen, setCommandOpen] = useState(false);
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const { toast } = useToast();

  useEffect(() => {
    const html = document.documentElement;
    html.classList.remove('dark', 'light');
    html.classList.add(theme);
    html.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    saveStoredProfile(profile);
  }, [profile]);

  useEffect(() => {
    saveSavedReports(reports);
  }, [reports]);

  useEffect(() => {
    saveChatHistory(messages);
  }, [messages]);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const birthChart = useMemo(() => {
    if (!profile?.primaryChart) return null;
    try {
      return calculateBirthChart(profile.primaryChart);
    } catch {
      return null;
    }
  }, [profile?.primaryChart]);

  const transits = useMemo(() => {
    if (!birthChart) return null;
    return calculateTransits(birthChart);
  }, [birthChart]);

  const dailyHoroscope = useMemo(() => {
    if (!birthChart || !transits) return null;
    return generateHoroscopeReport(birthChart, transits, 'daily');
  }, [birthChart, transits]);

  const handleToggleLanguage = () => {
    const next: Language = language === 'ta' ? 'en' : 'ta';
    setLanguage(next);
    if (profile) {
      setProfile({ ...profile, preferredLanguage: next });
    }
    toast({
      title: next === 'ta' ? 'மொழி: தமிழ்' : 'Language: English',
      variant: 'success',
      duration: 1800,
    });
  };

  const handleToggleTheme = () => {
    setTheme((prev) => {
      const next = prev === 'dark' ? 'light' : 'dark';
      toast({
        title: next === 'dark' ? 'Obsidian Dark Mode' : 'Daylight Emerald Mode',
        variant: 'info',
        duration: 1800,
      });
      return next;
    });
  };

  const commandItems: CommandItem[] = useMemo(
    () => [
      ...NAV_ITEMS.map((item) => {
        const Icon = ICONS[item.icon as keyof typeof ICONS];
        return {
          id: `nav-${item.id}`,
          label: language === 'ta' ? item.ta : item.en,
          group: t(language, 'பக்கங்கள்', 'Navigate'),
          icon: <Icon className="h-4 w-4" />,
          onSelect: () => {
            setActiveNav(item.id);
            setMobileMenuOpen(false);
          },
        };
      }),
      {
        id: 'act-lang',
        label: language === 'ta' ? 'Switch to English' : 'Switch to Tamil (தமிழ்)',
        group: t(language, 'செயல்கள்', 'Actions'),
        icon: <Sparkles className="h-4 w-4" />,
        onSelect: handleToggleLanguage,
      },
      {
        id: 'act-theme',
        label: theme === 'dark' ? 'Switch to Light Mode (Nila Daylight)' : 'Switch to Dark Mode (Nila Obsidian)',
        group: t(language, 'செயல்கள்', 'Actions'),
        icon: theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />,
        onSelect: handleToggleTheme,
      },
      ...(profile
        ? [
            {
              id: 'act-chart-style',
              label:
                profile.chartStyle === 'south'
                  ? 'Switch Kundli to North Indian Chart'
                  : 'Switch Kundli to South Indian Chart',
              group: t(language, 'செயல்கள்', 'Actions'),
              icon: <Compass className="h-4 w-4" />,
              onSelect: () => {
                const next = profile.chartStyle === 'south' ? 'north' : 'south';
                setProfile({ ...profile, chartStyle: next });
                setActiveNav('kundli');
                toast({
                  title: next === 'south' ? 'South Indian Chart' : 'North Indian Chart',
                  variant: 'success',
                  duration: 1800,
                });
              },
            },
          ]
        : []),
    ],
    [language, theme, profile]
  );

  const handleStartDemo = () => {
    const demo = createDemoProfile();
    demo.preferredLanguage = language;
    setProfile(demo);
    setAuthModal(null);
    setEditingBirth(false);
    setActiveNav('home');
  };

  const handleAuthSuccess = (nextProfile: UserProfile) => {
    nextProfile.preferredLanguage = language;
    setProfile(nextProfile);
    setAuthModal(null);
    setEditingBirth(!nextProfile.primaryChart);
  };

  const handleCompleteOnboarding = (details: BirthDetails) => {
    if (!profile) return;
    setProfile({
      ...profile,
      fullName: details.fullName.replace(' (Demo)', ''),
      primaryChart: details,
    });
    setEditingBirth(false);
    setActiveNav('home');
  };

  const handleUpdateProfile = (patch: Partial<UserProfile>) => {
    if (!profile) return;
    if (patch.preferredLanguage) setLanguage(patch.preferredLanguage);
    setProfile({ ...profile, ...patch });
  };

  const handleSaveReport = (
    type: SavedReport['type'],
    title: string,
    summary: string
  ) => {
    const next: SavedReport = {
      id: `rep-${Date.now()}`,
      type,
      title,
      summary,
      createdAt: new Date().toISOString(),
    };
    setReports((prev) => [next, ...prev]);
    toast({
      title: t(language, 'அறிக்கை சேமிக்கப்பட்டது', 'Report Saved'),
      description: title,
      variant: 'success',
      duration: 2400,
    });
  };

  const handleSignOut = async () => {
    await signOutUser();
    setProfile(null);
    setEditingBirth(false);
    setActiveNav('home');
  };

  // 1. Unauthenticated -> Landing Page
  if (!profile) {
    return (
      <>
        <StarfieldBackground />
        <LandingPage
          language={language}
          onToggleLanguage={handleToggleLanguage}
          onOpenAuth={(tab) => setAuthModal(tab)}
          onStartDemo={handleStartDemo}
        />
        {authModal && (
          <AuthModal
            initialTab={authModal}
            language={language}
            onClose={() => setAuthModal(null)}
            onSuccess={handleAuthSuccess}
            onStartDemo={handleStartDemo}
          />
        )}
      </>
    );
  }

  // 2. Onboarding or Editing Birth Details
  if (!profile.primaryChart || editingBirth || !birthChart || !transits || !dailyHoroscope) {
    return (
      <>
        <StarfieldBackground />
        <OnboardingWizard
          initialName={profile.fullName}
          initialDetails={profile.primaryChart}
          language={language}
          onComplete={handleCompleteOnboarding}
          onUseDemo={() => handleCompleteOnboarding(DEMO_BIRTH_DETAILS)}
        />
      </>
    );
  }

  // 3. Authenticated Application Shell
  return (
    <div className="relative min-h-screen flex">
      <StarfieldBackground />

      {/* Desktop Sidebar */}
      <aside className="no-print hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 z-20 border-r border-white/8 bg-[#0c0d10]/80 backdrop-blur-xl">
        <div className="px-5 py-5 flex items-center gap-2.5 border-b border-white/8">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#34d399] to-[#10b981] text-[#03140e] shadow-md">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <div className="font-display text-2xl font-bold leading-none gold-gradient-text">
              AstroGlow
            </div>
            <div className="text-[10px] uppercase tracking-[0.16em] text-[#9da3ae]/75">
              {t(language, 'தமிழ் ஜோதிடம்', 'Vedic AI')}
            </div>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = ICONS[item.icon as keyof typeof ICONS];
            const active = activeNav === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveNav(item.id)}
                className={`w-full flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition cursor-pointer ${
                  active
                    ? 'bg-gradient-to-r from-[#34d399]/22 to-[#34d399]/5 text-[#6ee7b7] border border-[#34d399]/35 shadow-sm'
                    : 'text-[#9da3ae] hover:bg-white/[0.05] hover:text-[#f7f8f8] border border-transparent'
                }`}
              >
                <Icon className={`h-4 w-4 shrink-0 ${active ? 'text-[#34d399]' : 'text-[#9da3ae]/75'}`} />
                <span className="truncate">{language === 'ta' ? item.ta : item.en}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/8 space-y-2.5">
          <button
            type="button"
            onClick={() => setCommandOpen(true)}
            className="w-full flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#101114]/80 px-3 py-2 text-xs text-[#9da3ae] hover:border-[#34d399]/40 hover:text-[#f7f8f8] transition cursor-pointer"
          >
            <span className="inline-flex items-center gap-2">
              <Search className="h-3.5 w-3.5 text-[#34d399]" />
              <span>{t(language, 'விரைவுத் தேடல்', 'Command Menu')}</span>
            </span>
            <Kbd keys={['⌘', 'K']} size="sm" />
          </button>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={handleToggleLanguage}
              className="rounded-xl border border-[#9da3ae]/20 bg-white/5 px-2.5 py-2 text-[11px] font-medium text-[#c8ccd4] hover:border-[#34d399]/45 transition cursor-pointer"
            >
              {language === 'ta' ? 'English' : 'தமிழ்'}
            </button>
            <button
              type="button"
              onClick={handleToggleTheme}
              className="inline-flex items-center justify-center gap-1 rounded-xl border border-[#9da3ae]/20 bg-white/5 px-2.5 py-2 text-[11px] font-medium text-[#c8ccd4] hover:border-[#34d399]/45 transition cursor-pointer"
              title="Toggle Nila UI Dark / Light Mode"
            >
              {theme === 'dark' ? <Sun className="h-3.5 w-3.5 text-[#34d399]" /> : <Moon className="h-3.5 w-3.5 text-[#34d399]" />}
              <span>{theme === 'dark' ? 'Light' : 'Dark'}</span>
            </button>
          </div>
          {profile.provider === 'demo' && (
            <div className="rounded-xl bg-[#34d399]/10 border border-[#34d399]/25 px-3 py-1.5 text-[10px] text-[#6ee7b7] text-center">
              {t(language, 'டெமோ முறை · மாதிரி பிறப்பு விவரம்', 'Demo Mode · Sample Birth Data')}
            </div>
          )}
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="relative z-10 flex-1 flex flex-col min-w-0 lg:pl-64">
        {/* Mobile Header */}
        <header className="no-print sticky top-0 z-30 flex items-center justify-between border-b border-white/8 bg-[#08090a]/80 backdrop-blur-xl px-4 py-3 lg:hidden">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-[#34d399] to-[#10b981] text-[#03140e]">
              <Sparkles className="h-4 w-4" />
            </div>
            <span className="font-display text-xl font-bold gold-gradient-text">AstroGlow</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleToggleLanguage}
              className="rounded-full border border-white/15 bg-white/5 px-2.5 py-1 text-[11px] text-[#c8ccd4]"
            >
              {language === 'ta' ? 'EN' : 'தமிழ்'}
            </button>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="rounded-lg border border-white/15 bg-white/5 p-1.5 text-[#f7f8f8]"
              aria-label="Toggle Menu"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </header>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="no-print fixed inset-0 top-[57px] z-40 bg-[#08090a]/95 backdrop-blur-xl p-4 lg:hidden overflow-y-auto">
            <div className="space-y-1.5">
              {NAV_ITEMS.map((item) => {
                const Icon = ICONS[item.icon as keyof typeof ICONS];
                const active = activeNav === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveNav(item.id);
                      setMobileMenuOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium ${
                      active
                        ? 'bg-[#34d399]/20 text-[#6ee7b7] border border-[#34d399]/35'
                        : 'text-[#c8ccd4] border border-transparent hover:bg-white/5'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{language === 'ta' ? item.ta : item.en}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <main className="flex-1 w-full max-w-6xl mx-auto px-4 py-6 sm:px-6 lg:px-8 pb-24 lg:pb-10">
          {activeNav === 'home' && (
            <DashboardView
              chart={birthChart}
              transits={transits}
              dailyHoroscope={dailyHoroscope}
              language={language}
              isDemo={profile.provider === 'demo'}
              onNavigate={setActiveNav}
            />
          )}
          {activeNav === 'kundli' && (
            <KundliView
              chart={birthChart}
              chartStyle={profile.chartStyle}
              language={language}
              onChangeStyle={(style) => handleUpdateProfile({ chartStyle: style })}
              onEditBirthDetails={() => setEditingBirth(true)}
              onSaveReport={(title, summary) => handleSaveReport('kundli', title, summary)}
            />
          )}
          {activeNav === 'horoscope' && (
            <HoroscopeView chart={birthChart} transits={transits} language={language} />
          )}
          {activeNav === 'match' && (
            <MarriageMatchView
              primaryBirthDetails={profile.primaryChart}
              language={language}
              onSaveReport={(title, summary) => handleSaveReport('compatibility', title, summary)}
            />
          )}
          {activeNav === 'dasha' && (
            <DashaTransitView chart={birthChart} transits={transits} language={language} />
          )}
          {activeNav === 'panchangam' && (
            <PanchangamView defaultLocation={profile.primaryChart} language={language} />
          )}
          {activeNav === 'ai' && (
            <AstroAIView
              chart={birthChart}
              transits={transits}
              messages={messages}
              language={language}
              onUpdateMessages={setMessages}
            />
          )}
          {activeNav === 'profile' && (
            <ProfileView
              profile={profile}
              reports={reports}
              language={language}
              onUpdateProfile={handleUpdateProfile}
              onEditBirthDetails={() => setEditingBirth(true)}
              onDeleteReport={(id) => setReports((prev) => prev.filter((r) => r.id !== id))}
              onSignOut={handleSignOut}
            />
          )}
        </main>

        {/* Mobile Bottom Tab Bar */}
        <nav className="no-print fixed bottom-0 inset-x-0 z-30 flex items-center justify-around border-t border-white/10 bg-[#08090a]/90 backdrop-blur-xl py-2 px-1 lg:hidden">
          {NAV_ITEMS.filter((i) => ['home', 'kundli', 'match', 'panchangam', 'ai'].includes(i.id)).map((item) => {
            const Icon = ICONS[item.icon as keyof typeof ICONS];
            const active = activeNav === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveNav(item.id)}
                className={`flex flex-col items-center gap-0.5 px-2 py-1 rounded-lg text-[10px] ${
                  active ? 'text-[#6ee7b7]' : 'text-[#9da3ae]/75'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span className="truncate max-w-[60px]">
                  {item.id === 'match'
                    ? language === 'ta' ? 'பொருத்தம்' : 'Match'
                    : item.id === 'kundli'
                    ? language === 'ta' ? 'ஜாதகம்' : 'Kundli'
                    : language === 'ta' ? item.ta : item.en}
                </span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Nila UI Cmd+K Command Palette */}
      <CommandMenu
        open={commandOpen}
        onOpenChange={setCommandOpen}
        items={commandItems}
        placeholder={t(language, 'பக்கம் அல்லது செயலைத் தேடவும்...', 'Search pages, chart styles, language, theme...')}
      />
    </div>
  );
}

export default App;
