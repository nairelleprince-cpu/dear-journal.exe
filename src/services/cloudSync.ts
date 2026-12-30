import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import * as AuthSession from 'expo-auth-session';
import * as WebBrowser from 'expo-web-browser';
import { AUTH_CONFIG, isCloudConfigured } from '../config/auth';
import {
  claimLocalRecordsForUser,
  listAllEntriesRaw,
  saveEntry,
} from '../db/database';
import { AuthSession as JournalAuthSession, JournalEntry } from '../types/journal';

WebBrowser.maybeCompleteAuthSession();

const SESSION_KEY = 'dear_journal_exe_cloud_session_v1';

// ============================================================================
// SESSION PERSISTENCE (Android Keystore via expo-secure-store)
// ============================================================================

export async function getStoredSession(): Promise<JournalAuthSession | null> {
  try {
    let raw: string | null = null;
    if (Platform.OS === 'web') {
      raw =
        typeof window !== 'undefined' ? window.localStorage?.getItem(SESSION_KEY) : null;
    } else {
      raw = await SecureStore.getItemAsync(SESSION_KEY);
    }
    return raw ? (JSON.parse(raw) as JournalAuthSession) : null;
  } catch {
    return null;
  }
}

async function storeSession(session: JournalAuthSession): Promise<void> {
  const serialized = JSON.stringify(session);
  if (Platform.OS === 'web') {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(SESSION_KEY, serialized);
    }
    return;
  }
  await SecureStore.setItemAsync(SESSION_KEY, serialized);
}

export async function signOutCloud(): Promise<void> {
  if (Platform.OS === 'web') {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.removeItem(SESSION_KEY);
    }
    return;
  }
  await SecureStore.deleteItemAsync(SESSION_KEY);
}

// ============================================================================
// GOOGLE OAUTH VIA SUPABASE AUTH (Zero heavy SDK polyfills)
// ============================================================================

function parseUrlParams(url: string): Record<string, string> {
  const out: Record<string, string> = {};
  const hashIdx = url.indexOf('#');
  const queryIdx = url.indexOf('?');
  const rawParts: string[] = [];
  if (hashIdx >= 0) rawParts.push(url.slice(hashIdx + 1));
  if (queryIdx >= 0) {
    const end = hashIdx > queryIdx ? hashIdx : url.length;
    rawParts.push(url.slice(queryIdx + 1, end));
  }
  for (const part of rawParts) {
    for (const pair of part.split('&')) {
      const [k, v] = pair.split('=');
      if (k && v) {
        out[decodeURIComponent(k)] = decodeURIComponent(v);
      }
    }
  }
  return out;
}

export async function signInWithGoogleCloud(): Promise<{
  ok: boolean;
  session?: JournalAuthSession;
  message: string;
}> {
  if (!isCloudConfigured()) {
    return {
      ok: false,
      message:
        'Cloud keys not added yet! Paste SUPABASE_URL and SUPABASE_ANON_KEY in src/config/auth.ts whenever you want Google Sync. Local offline mode works 100% right now.',
    };
  }

  try {
    const redirectUri = AuthSession.makeRedirectUri({
      scheme: AUTH_CONFIG.REDIRECT_SCHEME,
      path: AUTH_CONFIG.REDIRECT_PATH,
    });

    const authUrl =
      `${AUTH_CONFIG.SUPABASE_URL.replace(/\/$/, '')}/auth/v1/authorize` +
      `?provider=google&redirect_to=${encodeURIComponent(redirectUri)}`;

    const res = await WebBrowser.openAuthSessionAsync(authUrl, redirectUri);
    if (res.type !== 'success' || !res.url) {
      return { ok: false, message: 'Google Sign-In was canceled.' };
    }

    const params = parseUrlParams(res.url);
    const accessToken = params.access_token;
    const refreshToken = params.refresh_token || '';

    if (!accessToken) {
      return {
        ok: false,
        message: 'Could not read access token from Supabase callback.',
      };
    }

    // Fetch user info from Supabase GoTrue
    const userRes = await fetch(
      `${AUTH_CONFIG.SUPABASE_URL.replace(/\/$/, '')}/auth/v1/user`,
      {
        headers: {
          apikey: AUTH_CONFIG.SUPABASE_ANON_KEY,
          Authorization: `Bearer ${accessToken}`,
        },
      }
    );

    if (!userRes.ok) {
      return { ok: false, message: 'Failed to verify Supabase user account.' };
    }

    const userJson = await userRes.json();
    const session: JournalAuthSession = {
      access_token: accessToken,
      refresh_token: refreshToken,
      user_id: userJson.id,
      email: userJson.email || 'user@journal.exe',
      display_name:
        userJson.user_metadata?.full_name ||
        userJson.user_metadata?.name ||
        undefined,
    };

    await storeSession(session);
    // Claim all existing local entries under this user_id
    claimLocalRecordsForUser(session.user_id);

    return {
      ok: true,
      session,
      message: `Connected as ${session.email}! Local journals claimed.`,
    };
  } catch (err: any) {
    return {
      ok: false,
      message: err?.message || 'Google Sign-In failed.',
    };
  }
}

// ============================================================================
// OFFLINE-FIRST QUEUE SYNC (pending -> synced, last-write-wins)
// ============================================================================

export async function syncPendingEntriesWithCloud(
  session: JournalAuthSession
): Promise<{ ok: boolean; pushed: number; pulled: number; message: string }> {
  if (!isCloudConfigured()) {
    return {
      ok: false,
      pushed: 0,
      pulled: 0,
      message: 'Cloud keys not configured in src/config/auth.ts.',
    };
  }

  try {
    const baseUrl = AUTH_CONFIG.SUPABASE_URL.replace(/\/$/, '');
    const headers = {
      'Content-Type': 'application/json',
      apikey: AUTH_CONFIG.SUPABASE_ANON_KEY,
      Authorization: `Bearer ${session.access_token}`,
      Prefer: 'resolution=merge-duplicates',
    };

    // 1. Push pending local entries
    const allLocal = listAllEntriesRaw();
    const pending = allLocal.filter(
      (e) => e.sync_status === 'pending' || e.sync_status === 'local_only'
    );

    let pushed = 0;
    if (pending.length > 0) {
      const payload = pending.map((e) => ({
        ...e,
        user_id: session.user_id,
        sync_status: 'synced',
      }));

      const pushRes = await fetch(`${baseUrl}/rest/v1/entries`, {
        method: 'POST',
        headers,
        body: JSON.stringify(payload),
      });

      if (!pushRes.ok) {
        return {
          ok: false,
          pushed: 0,
          pulled: 0,
          message: `Cloud push error (${pushRes.status}). Local data is safe.`,
        };
      }

      for (const e of pending) {
        saveEntry({ ...e, user_id: session.user_id, sync_status: 'synced' });
        pushed += 1;
      }
    }

    // 2. Pull remote entries (last-write-wins by updated_at)
    const pullRes = await fetch(
      `${baseUrl}/rest/v1/entries?user_id=eq.${encodeURIComponent(session.user_id)}`,
      { headers }
    );

    let pulled = 0;
    if (pullRes.ok) {
      const remoteEntries = (await pullRes.json()) as JournalEntry[];
      const localMap = new Map(listAllEntriesRaw().map((e) => [e.id, e]));

      for (const rem of remoteEntries) {
        const local = localMap.get(rem.id);
        if (!local || rem.updated_at > local.updated_at) {
          saveEntry({ ...rem, sync_status: 'synced' });
          pulled += 1;
        }
      }
    }

    return {
      ok: true,
      pushed,
      pulled,
      message: `Synced! Pushed ${pushed}, pulled ${pulled}.`,
    };
  } catch (err: any) {
    return {
      ok: false,
      pushed: 0,
      pulled: 0,
      message: err?.message || 'Offline — local SQLite kept safe.',
    };
  }
}
