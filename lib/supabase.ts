// Typed Supabase client for the 67coaching app.
//
// Follows the official Expo + Supabase setup:
//   https://docs.expo.dev/guides/using-supabase/
// - url-polyfill is required for supabase-js to work in React Native.
// - AsyncStorage persists the auth session (works on web via localStorage too).
// - AppState drives token auto-refresh on native (skipped on web).
import 'react-native-url-polyfill/auto';

import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';
import { AppState, Platform } from 'react-native';

import type { Database } from '@/constants/database.types';

const rawUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

if (!rawUrl || !supabaseAnonKey) {
  throw new Error(
    'Missing Supabase env vars. Copy .env.example to .env and set ' +
      'EXPO_PUBLIC_SUPABASE_URL and EXPO_PUBLIC_SUPABASE_ANON_KEY, then restart the dev server.',
  );
}

// supabase-js needs the *base* project URL (it appends /auth/v1, /rest/v1, …).
// Normalize to the origin so a pasted endpoint path or trailing slash — e.g.
// ".../rest/v1/" — can't produce "invalid path" request URLs.
function baseUrl(u: string): string {
  try {
    return new URL(u).origin;
  } catch {
    return u.replace(/\/+$/, '');
  }
}
const supabaseUrl = baseUrl(rawUrl);

export const supabase = createClient<Database>(supabaseUrl, supabaseAnonKey, {
  auth: {
    storage: AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    // No URL-based session detection: we use email/password, not magic links.
    detectSessionInUrl: false,
  },
});

// Keep the access token fresh while the app is foregrounded (native only).
if (Platform.OS !== 'web') {
  AppState.addEventListener('change', (state) => {
    if (state === 'active') {
      supabase.auth.startAutoRefresh();
    } else {
      supabase.auth.stopAutoRefresh();
    }
  });
}
