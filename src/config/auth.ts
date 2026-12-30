export const AUTH_CONFIG = {
  // Paste your Supabase Project URL (e.g. "https://xxxxx.supabase.co")
  SUPABASE_URL: '',
  // Paste your Supabase anon/public key from Project Settings > API
  SUPABASE_ANON_KEY: '',
  // Custom redirect scheme configured in app.json
  REDIRECT_SCHEME: 'dearjournalexe',
  REDIRECT_PATH: 'auth/callback',
};

export function isCloudConfigured(): boolean {
  return (
    AUTH_CONFIG.SUPABASE_URL.trim().startsWith('https://') &&
    AUTH_CONFIG.SUPABASE_ANON_KEY.trim().length > 20
  );
}
