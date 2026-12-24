import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { BirthDetails, ChatMessage, SavedReport, UserProfile } from '@/types/astrology';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl!, supabaseAnonKey!)
  : null;

const STORAGE_KEYS = {
  profile: 'astroglow_profile_v2',
  reports: 'astroglow_reports_v1',
  chat: 'astroglow_chat_v1',
  users: 'astroglow_local_users_v1',
};

export const DEMO_BIRTH_DETAILS: BirthDetails = {
  fullName: 'Ananya Karthikeyan (Demo)',
  date: '1996-05-14',
  time: '06:42',
  city: 'Chennai',
  country: 'India',
  latitude: 13.0827,
  longitude: 80.2707,
  timezone: 'Asia/Kolkata',
  gender: 'female',
};

export const DEMO_PARTNER_DETAILS: BirthDetails = {
  fullName: 'Vikram Sundaram',
  date: '1994-11-22',
  time: '09:15',
  city: 'Madurai',
  country: 'India',
  latitude: 9.9252,
  longitude: 78.1198,
  timezone: 'Asia/Kolkata',
  gender: 'male',
};

export function createDemoProfile(): UserProfile {
  return {
    id: 'demo-user',
    email: 'demo@astroglow.app',
    fullName: 'Ananya Karthikeyan',
    provider: 'demo',
    preferredLanguage: 'en',
    chartStyle: 'south',
    subscriptionTier: 'gold',
    notificationsEnabled: true,
    dailyReminderTime: '07:00',
    rahuKalamAlert: true,
    dashaShiftAlert: true,
    primaryChart: DEMO_BIRTH_DETAILS,
    secondaryCharts: [DEMO_PARTNER_DETAILS],
  };
}

export function loadStoredProfile(): UserProfile | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.profile);
    return raw ? (JSON.parse(raw) as UserProfile) : null;
  } catch {
    return null;
  }
}

export function saveStoredProfile(profile: UserProfile | null) {
  try {
    if (!profile) localStorage.removeItem(STORAGE_KEYS.profile);
    else localStorage.setItem(STORAGE_KEYS.profile, JSON.stringify(profile));
  } catch {
    // ignore quota errors
  }
}

export function loadSavedReports(): SavedReport[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.reports);
    return raw ? (JSON.parse(raw) as SavedReport[]) : [];
  } catch {
    return [];
  }
}

export function saveSavedReports(reports: SavedReport[]) {
  try {
    localStorage.setItem(STORAGE_KEYS.reports, JSON.stringify(reports));
  } catch {
    // ignore
  }
}

export function loadChatHistory(): ChatMessage[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.chat);
    return raw ? (JSON.parse(raw) as ChatMessage[]) : [];
  } catch {
    return [];
  }
}

export function saveChatHistory(messages: ChatMessage[]) {
  try {
    localStorage.setItem(STORAGE_KEYS.chat, JSON.stringify(messages.slice(-50)));
  } catch {
    // ignore
  }
}

/**
 * Auth wrappers: uses Supabase Auth when configured, otherwise clean local persistence.
 */
export async function signUpWithEmail(
  email: string,
  password: string,
  fullName: string
): Promise<{ profile: UserProfile; error?: string }> {
  if (supabase) {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { full_name: fullName } },
    });
    if (error || !data.user) {
      return {
        profile: createDemoProfile(),
        error: error?.message ?? 'Unable to sign up right now.',
      };
    }
    const profile: UserProfile = {
      id: data.user.id,
      email,
      fullName: fullName || email.split('@')[0],
      provider: 'email',
      preferredLanguage: 'en',
      chartStyle: 'south',
      subscriptionTier: 'free',
      notificationsEnabled: true,
      dailyReminderTime: '07:00',
      rahuKalamAlert: true,
      dashaShiftAlert: true,
      primaryChart: null,
      secondaryCharts: [],
    };
    saveStoredProfile(profile);
    return { profile };
  }

  // Local Account Mode (clearly marked in UI)
  const usersRaw = localStorage.getItem(STORAGE_KEYS.users);
  const users: Record<string, { fullName: string; password: string }> = usersRaw
    ? JSON.parse(usersRaw)
    : {};
  users[email.toLowerCase()] = { fullName, password };
  localStorage.setItem(STORAGE_KEYS.users, JSON.stringify(users));

  const profile: UserProfile = {
    id: `local-${Date.now()}`,
    email,
    fullName: fullName || email.split('@')[0],
    provider: 'email',
    preferredLanguage: 'en',
    chartStyle: 'south',
    subscriptionTier: 'free',
    notificationsEnabled: true,
    dailyReminderTime: '07:00',
    rahuKalamAlert: true,
    dashaShiftAlert: true,
    primaryChart: null,
    secondaryCharts: [],
  };
  saveStoredProfile(profile);
  return { profile };
}

export async function signInWithEmail(
  email: string,
  password: string
): Promise<{ profile: UserProfile | null; error?: string }> {
  if (supabase) {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error || !data.user) {
      return { profile: null, error: error?.message ?? 'Invalid login credentials.' };
    }
    const existing = loadStoredProfile();
    const profile: UserProfile = existing && existing.id === data.user.id
      ? existing
      : {
          id: data.user.id,
          email,
          fullName: (data.user.user_metadata?.full_name as string) || email.split('@')[0],
          provider: 'email',
          preferredLanguage: 'en',
          chartStyle: 'south',
          subscriptionTier: 'free',
          notificationsEnabled: true,
          dailyReminderTime: '07:00',
          rahuKalamAlert: true,
          dashaShiftAlert: true,
          primaryChart: null,
          secondaryCharts: [],
        };
    saveStoredProfile(profile);
    return { profile };
  }

  const usersRaw = localStorage.getItem(STORAGE_KEYS.users);
  const users: Record<string, { fullName: string; password: string }> = usersRaw
    ? JSON.parse(usersRaw)
    : {};
  const record = users[email.toLowerCase()];
  if (record && record.password !== password) {
    return { profile: null, error: 'Incorrect password. Please try again.' };
  }

  const existing = loadStoredProfile();
  if (existing && existing.email.toLowerCase() === email.toLowerCase()) {
    return { profile: existing };
  }

  const profile: UserProfile = {
    id: `local-${Date.now()}`,
    email,
    fullName: record?.fullName || email.split('@')[0],
    provider: 'email',
    preferredLanguage: 'en',
    chartStyle: 'south',
    subscriptionTier: 'free',
    notificationsEnabled: true,
    dailyReminderTime: '07:00',
    rahuKalamAlert: true,
    dashaShiftAlert: true,
    primaryChart: null,
    secondaryCharts: [],
  };
  saveStoredProfile(profile);
  return { profile };
}

export async function signInWithGoogle(): Promise<{ profile: UserProfile | null; error?: string }> {
  if (supabase) {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: window.location.origin },
    });
    if (error) return { profile: null, error: error.message };
    return { profile: null };
  }

  const profile: UserProfile = {
    id: `google-local-${Date.now()}`,
    email: 'member@gmail.com',
    fullName: 'Karthik Rajan',
    provider: 'google',
    preferredLanguage: 'en',
    chartStyle: 'south',
    subscriptionTier: 'free',
    notificationsEnabled: true,
    dailyReminderTime: '07:00',
    rahuKalamAlert: true,
    dashaShiftAlert: true,
    primaryChart: null,
    secondaryCharts: [],
  };
  saveStoredProfile(profile);
  return { profile };
}

export async function requestPasswordReset(email: string): Promise<{ ok: boolean; message: string }> {
  if (supabase) {
    const { error } = await supabase.auth.resetPasswordForEmail(email);
    if (error) return { ok: false, message: error.message };
    return { ok: true, message: 'Password reset link sent to your email.' };
  }
  return {
    ok: true,
    message: `Demo/Local Mode: Password reset instructions prepared for ${email}. Connect Supabase Auth for real email delivery.`,
  };
}

export async function signOutUser() {
  if (supabase) {
    await supabase.auth.signOut();
  }
  saveStoredProfile(null);
}
