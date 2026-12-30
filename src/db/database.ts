import { Platform } from 'react-native';
import {
  AppSettings,
  BorderFrameStyleId,
  CustomEmoticon,
  EntryOverlay,
  FullBackupPayload,
  JournalEntry,
  JournalTable,
  RichBlock,
  TerminalInkId,
  ThemeId,
  UserProfile,
  WallpaperId,
} from '../types/journal';
import { DEFAULT_RICH_STYLE } from '../theme/tokens';

// ============================================================================
// DATE, ID & TEXT UTILITIES
// ============================================================================

export function getTodayLocalDate(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function generateId(prefix = 'jrn'): string {
  const rand = Math.random().toString(36).slice(2, 10);
  const ts = Date.now().toString(36);
  return `${prefix}_${ts}_${rand}`;
}

const MONTH_SHORT = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

const MONTH_FULL = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

export function formatDateCaption(entryDate: string): string {
  const parts = entryDate.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return entryDate;
  const [y, m, d] = parts;
  const mName = MONTH_SHORT[(m - 1 + 12) % 12] || 'Jan';
  return `${mName} ${String(d).padStart(2, '0')}, ${y}`;
}

export function formatDateLong(entryDate: string): string {
  const parts = entryDate.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return entryDate;
  const [y, m, d] = parts;
  const mName = MONTH_FULL[(m - 1 + 12) % 12] || 'January';
  return `${mName} ${d}, ${y}`;
}

export function getYearAndMonth(entryDate: string): { year: string; month: string } {
  const parts = entryDate.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) {
    return { year: 'Unknown', month: 'Misc' };
  }
  const [y, m] = parts;
  return {
    year: String(y),
    month: MONTH_FULL[(m - 1 + 12) % 12] || 'January',
  };
}

export function computeEntryHeading(
  title: string | null,
  bodyPlain: string,
  entryDate: string,
  maxLen = 32
): string {
  const cleanTitle = (title ?? '').trim();
  if (cleanTitle.length > 0) {
    return cleanTitle.length > maxLen
      ? `${cleanTitle.slice(0, maxLen - 3)}...`
      : cleanTitle;
  }

  const lines = bodyPlain.split(/\r?\n/);
  const firstLine = lines.find((line) => line.trim().length > 0)?.trim() ?? '';
  if (firstLine.length > 0) {
    return firstLine.length > maxLen
      ? `${firstLine.slice(0, maxLen - 3)}...`
      : firstLine;
  }

  return `untitled_${entryDate}.jrn`;
}

export function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

export function parseRichBlocks(
  bodyRichJson: string,
  fallbackPlain: string
): RichBlock[] {
  try {
    const parsed = JSON.parse(bodyRichJson);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed.map((b: any) => ({
        id: typeof b.id === 'string' ? b.id : generateId('blk'),
        text: typeof b.text === 'string' ? b.text : '',
        style: { ...DEFAULT_RICH_STYLE, ...(b.style ?? {}) },
      }));
    }
  } catch {
    // fallback below
  }
  const lines = fallbackPlain ? fallbackPlain.split('\n') : [''];
  return lines.map((line) => ({
    id: generateId('blk'),
    text: line,
    style: { ...DEFAULT_RICH_STYLE },
  }));
}

export function blocksToPlainText(blocks: RichBlock[]): string {
  return blocks.map((b) => b.text).join('\n');
}

export function parseTables(tablesJson: string): JournalTable[] {
  try {
    const parsed = JSON.parse(tablesJson);
    if (Array.isArray(parsed)) return parsed as JournalTable[];
  } catch {
    // ignore
  }
  return [];
}

// ============================================================================
// SQLITE ADAPTER + WEB FALLBACK
// ============================================================================

interface SQLiteDB {
  execSync: (sql: string) => void;
  runSync: (sql: string, params?: any[]) => any;
  getAllSync: <T = any>(sql: string, params?: any[]) => T[];
  getFirstSync: <T = any>(sql: string, params?: any[]) => T | null;
}

let sqliteDb: SQLiteDB | null = null;
let useWebFallback = Platform.OS === 'web';

const WEB_KEYS = {
  settings: 'dj_exe_settings_v2',
  profile: 'dj_exe_profile_v2',
  entries: 'dj_exe_entries_v2',
  overlays: 'dj_exe_overlays_v2',
  emoticons: 'dj_exe_emoticons_v2',
};

let memSettings: AppSettings | null = null;
let memProfile: UserProfile | null = null;
let memEntries: JournalEntry[] = [];
let memOverlays: EntryOverlay[] = [];
let memEmoticons: CustomEmoticon[] = [];

function createDefaultSettings(): AppSettings {
  return {
    id: 1,
    active_theme: 'frosted_pink',
    wallpaper_id: 'pastel_clouds',
    scanlines_enabled: false,
    terminal_ink: 'phosphor_green',
    boot_anim_override: null,
    transition_style: null,
    reader_transition: 'flip3d',
    start_label: 'Start',
    pin_enabled: false,
    auto_lock_timeout: 'never',
    biometric_enabled: false,
    updated_at: new Date().toISOString(),
  };
}

function createDefaultProfile(): UserProfile {
  const now = new Date().toISOString();
  return {
    id: 'profile_default',
    user_id: null,
    display_name: 'Cyber Dreamer',
    handle: '@dear_journal',
    bio: 'part-time daydreamer · full-time internet kid · writing secrets to C:\\Journal ⋆｡°✩',
    current_status: 'feeling nostalgic ♡',
    interests_json: JSON.stringify([
      'Y2K aesthetics',
      'late night playlists',
      'kaomoji',
      'daydreaming',
    ]),
    avatar_icon: '♡',
    favorite_theme: 'frosted_pink',
    created_at: now,
    updated_at: now,
  };
}

function createStarterEntries(): JournalEntry[] {
  const today = getTodayLocalDate();
  const yDate = new Date();
  yDate.setDate(yDate.getDate() - 1);
  const yesterday = `${yDate.getFullYear()}-${String(
    yDate.getMonth() + 1
  ).padStart(2, '0')}-${String(yDate.getDate()).padStart(2, '0')}`;
  const now = new Date().toISOString();

  const welcomeBlocks: RichBlock[] = [
    {
      id: generateId('blk'),
      text: 'Welcome to Dear Journal.exe ♡',
      style: { ...DEFAULT_RICH_STYLE, bold: true, font: 'pixel', size: 'big', highlight: '#FBCFE8' },
    },
    {
      id: generateId('blk'),
      text: 'Tap the Date bar above to select or backdate any page. Leave the custom Heading empty and Line 1 becomes your window title automatically!',
      style: { ...DEFAULT_RICH_STYLE },
    },
    {
      id: generateId('blk'),
      text: 'Switch between Write Mode and Stamp Mode to drag, scale, rotate, and mirror emoticons, shapes, and sparkle lines anywhere on the page ⋆｡°✩',
      style: { ...DEFAULT_RICH_STYLE, highlight: '#E9D5FF' },
    },
    {
      id: generateId('blk'),
      text: 'Tap [ × ] to auto-save & jump to your Y2K Date-Captioned Archive — long-press any journal card to pop open a Quick Glance preview ^_^',
      style: { ...DEFAULT_RICH_STYLE },
    },
  ];

  const nightBlocks: RichBlock[] = [
    {
      id: generateId('blk'),
      text: '> focus > plan > manifest > repeat >',
      style: { ...DEFAULT_RICH_STYLE, bold: true, font: 'mono', size: 'big' },
    },
    {
      id: generateId('blk'),
      text: 'Midnight brain dump in CRT Night mode. Try switching between Phosphor Green, Warm Amber, and Crimson Glow inside Settings.cpl ★',
      style: { ...DEFAULT_RICH_STYLE, font: 'mono' },
    },
  ];

  return [
    {
      id: generateId('jrn'),
      user_id: null,
      title: null,
      body_plain: blocksToPlainText(welcomeBlocks),
      body_rich_json: JSON.stringify(welcomeBlocks),
      tables_json: '[]',
      page_frame_style: 'corner_stars',
      mood: '^_^',
      entry_date: today,
      window_theme_override: null,
      is_pinned: true,
      is_public: false,
      deleted_at: null,
      sync_status: 'local_only',
      created_at: now,
      updated_at: now,
    },
    {
      id: generateId('jrn'),
      user_id: null,
      title: 'Midnight_Rituals.jrn',
      body_plain: blocksToPlainText(nightBlocks),
      body_rich_json: JSON.stringify(nightBlocks),
      tables_json: '[]',
      page_frame_style: 'double',
      mood: '★',
      entry_date: yesterday,
      window_theme_override: 'crt_night',
      is_pinned: false,
      is_public: false,
      deleted_at: null,
      sync_status: 'local_only',
      created_at: now,
      updated_at: now,
    },
  ];
}

function readWeb<T>(key: string): T | null {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      const raw = window.localStorage.getItem(key);
      return raw ? (JSON.parse(raw) as T) : null;
    }
  } catch {
    // ignore
  }
  return null;
}

function writeWeb(key: string, val: unknown): void {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(key, JSON.stringify(val));
    }
  } catch {
    // ignore
  }
}

function safeAlter(db: SQLiteDB, sql: string): void {
  try {
    db.execSync(sql);
  } catch {
    // column already exists
  }
}

export function initDatabase(): void {
  if (Platform.OS !== 'web') {
    try {
      const SQLite = require('expo-sqlite');
      if (SQLite && typeof SQLite.openDatabaseSync === 'function') {
        sqliteDb = SQLite.openDatabaseSync('dear_journal_exe_v2.db');
        useWebFallback = false;
      } else {
        useWebFallback = true;
      }
    } catch {
      useWebFallback = true;
    }
  }

  if (!useWebFallback && sqliteDb) {
    sqliteDb.execSync(`
      CREATE TABLE IF NOT EXISTS app_settings (
        id INTEGER PRIMARY KEY CHECK (id = 1),
        active_theme TEXT NOT NULL DEFAULT 'frosted_pink',
        wallpaper_id TEXT NOT NULL DEFAULT 'pastel_clouds',
        scanlines_enabled INTEGER NOT NULL DEFAULT 0,
        terminal_ink TEXT NOT NULL DEFAULT 'phosphor_green',
        boot_anim_override TEXT,
        transition_style TEXT,
        reader_transition TEXT NOT NULL DEFAULT 'flip3d',
        start_label TEXT NOT NULL DEFAULT 'Start',
        pin_enabled INTEGER NOT NULL DEFAULT 0,
        auto_lock_timeout TEXT NOT NULL DEFAULT 'never',
        biometric_enabled INTEGER NOT NULL DEFAULT 0,
        updated_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS profiles (
        id TEXT PRIMARY KEY,
        user_id TEXT,
        display_name TEXT NOT NULL,
        handle TEXT NOT NULL,
        bio TEXT NOT NULL,
        current_status TEXT NOT NULL DEFAULT 'feeling nostalgic ♡',
        interests_json TEXT NOT NULL,
        avatar_icon TEXT NOT NULL,
        favorite_theme TEXT NOT NULL DEFAULT 'frosted_pink',
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS entries (
        id TEXT PRIMARY KEY,
        user_id TEXT,
        title TEXT,
        body_plain TEXT NOT NULL DEFAULT '',
        body_rich_json TEXT NOT NULL DEFAULT '[]',
        tables_json TEXT NOT NULL DEFAULT '[]',
        page_frame_style TEXT NOT NULL DEFAULT 'none',
        mood TEXT NOT NULL DEFAULT '^_^',
        entry_date TEXT NOT NULL,
        window_theme_override TEXT,
        is_pinned INTEGER NOT NULL DEFAULT 0,
        is_public INTEGER NOT NULL DEFAULT 0,
        deleted_at TEXT,
        sync_status TEXT NOT NULL DEFAULT 'local_only',
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      CREATE TABLE IF NOT EXISTS entry_overlays (
        id TEXT PRIMARY KEY,
        entry_id TEXT NOT NULL,
        user_id TEXT,
        item_type TEXT NOT NULL,
        payload TEXT NOT NULL,
        border_style TEXT NOT NULL DEFAULT 'none',
        fill_color TEXT NOT NULL DEFAULT 'transparent',
        stroke_color TEXT NOT NULL DEFAULT '#000000',
        pos_x REAL NOT NULL DEFAULT 40,
        pos_y REAL NOT NULL DEFAULT 40,
        width REAL NOT NULL DEFAULT 72,
        height REAL NOT NULL DEFAULT 72,
        scale REAL NOT NULL DEFAULT 1,
        rotation_deg REAL NOT NULL DEFAULT 0,
        flip_x INTEGER NOT NULL DEFAULT 0,
        flip_y INTEGER NOT NULL DEFAULT 0,
        z_index INTEGER NOT NULL DEFAULT 1
      );

      CREATE TABLE IF NOT EXISTS custom_emoticons (
        id TEXT PRIMARY KEY,
        glyph_text TEXT NOT NULL UNIQUE,
        category TEXT NOT NULL DEFAULT 'custom',
        usage_count INTEGER NOT NULL DEFAULT 0,
        last_used_at TEXT,
        created_at TEXT NOT NULL
      );
    `);

    // Safe forward migrations
    safeAlter(
      sqliteDb,
      "ALTER TABLE app_settings ADD COLUMN terminal_ink TEXT NOT NULL DEFAULT 'phosphor_green';"
    );
    safeAlter(
      sqliteDb,
      "ALTER TABLE profiles ADD COLUMN current_status TEXT NOT NULL DEFAULT 'feeling nostalgic ♡';"
    );

    const hasSettings = sqliteDb.getFirstSync<any>(
      'SELECT id FROM app_settings WHERE id = 1'
    );
    if (!hasSettings) {
      const def = createDefaultSettings();
      sqliteDb.runSync(
        `INSERT INTO app_settings (
          id, active_theme, wallpaper_id, scanlines_enabled, terminal_ink,
          boot_anim_override, transition_style, reader_transition,
          start_label, pin_enabled, auto_lock_timeout, biometric_enabled, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          1,
          def.active_theme,
          def.wallpaper_id,
          def.scanlines_enabled ? 1 : 0,
          def.terminal_ink,
          def.boot_anim_override,
          def.transition_style,
          def.reader_transition,
          def.start_label,
          def.pin_enabled ? 1 : 0,
          def.auto_lock_timeout,
          def.biometric_enabled ? 1 : 0,
          def.updated_at,
        ]
      );
    }

    const hasProfile = sqliteDb.getFirstSync<any>('SELECT id FROM profiles LIMIT 1');
    if (!hasProfile) {
      saveProfile(createDefaultProfile());
    }

    const countRow = sqliteDb.getFirstSync<{ cnt: number }>(
      'SELECT COUNT(*) as cnt FROM entries'
    );
    if (!countRow || countRow.cnt === 0) {
      for (const e of createStarterEntries()) {
        saveEntry(e);
      }
    }
    return;
  }

  // Web localStorage fallback
  memSettings = readWeb<AppSettings>(WEB_KEYS.settings) ?? createDefaultSettings();
  memProfile = readWeb<UserProfile>(WEB_KEYS.profile) ?? createDefaultProfile();
  memEntries = readWeb<JournalEntry[]>(WEB_KEYS.entries) ?? createStarterEntries();
  memOverlays = readWeb<EntryOverlay[]>(WEB_KEYS.overlays) ?? [];
  memEmoticons = readWeb<CustomEmoticon[]>(WEB_KEYS.emoticons) ?? [];

  writeWeb(WEB_KEYS.settings, memSettings);
  writeWeb(WEB_KEYS.profile, memProfile);
  writeWeb(WEB_KEYS.entries, memEntries);
}

// ============================================================================
// SETTINGS
// ============================================================================

export function getSettings(): AppSettings {
  if (!useWebFallback && sqliteDb) {
    const row = sqliteDb.getFirstSync<any>('SELECT * FROM app_settings WHERE id = 1');
    if (row) {
      return {
        id: 1,
        active_theme: row.active_theme as ThemeId,
        wallpaper_id: row.wallpaper_id as WallpaperId,
        scanlines_enabled: Boolean(row.scanlines_enabled),
        terminal_ink: (row.terminal_ink as TerminalInkId) || 'phosphor_green',
        boot_anim_override: row.boot_anim_override ?? null,
        transition_style: row.transition_style ?? null,
        reader_transition: row.reader_transition ?? 'flip3d',
        start_label: row.start_label || 'Start',
        pin_enabled: Boolean(row.pin_enabled),
        auto_lock_timeout: row.auto_lock_timeout ?? 'never',
        biometric_enabled: Boolean(row.biometric_enabled),
        updated_at: row.updated_at,
      };
    }
  }
  return memSettings ?? createDefaultSettings();
}

export function updateSettings(patch: Partial<AppSettings>): AppSettings {
  const next: AppSettings = {
    ...getSettings(),
    ...patch,
    id: 1,
    updated_at: new Date().toISOString(),
  };

  if (!useWebFallback && sqliteDb) {
    sqliteDb.runSync(
      `UPDATE app_settings SET
        active_theme = ?,
        wallpaper_id = ?,
        scanlines_enabled = ?,
        terminal_ink = ?,
        boot_anim_override = ?,
        transition_style = ?,
        reader_transition = ?,
        start_label = ?,
        pin_enabled = ?,
        auto_lock_timeout = ?,
        biometric_enabled = ?,
        updated_at = ?
      WHERE id = 1`,
      [
        next.active_theme,
        next.wallpaper_id,
        next.scanlines_enabled ? 1 : 0,
        next.terminal_ink,
        next.boot_anim_override,
        next.transition_style,
        next.reader_transition,
        next.start_label,
        next.pin_enabled ? 1 : 0,
        next.auto_lock_timeout,
        next.biometric_enabled ? 1 : 0,
        next.updated_at,
      ]
    );
  } else {
    memSettings = next;
    writeWeb(WEB_KEYS.settings, next);
  }
  return next;
}

// ============================================================================
// PROFILE
// ============================================================================

export function getProfile(): UserProfile {
  if (!useWebFallback && sqliteDb) {
    const row = sqliteDb.getFirstSync<any>('SELECT * FROM profiles LIMIT 1');
    if (row) {
      return {
        id: row.id,
        user_id: row.user_id ?? null,
        display_name: row.display_name,
        handle: row.handle,
        bio: row.bio,
        current_status: row.current_status || 'feeling nostalgic ♡',
        interests_json: row.interests_json || '[]',
        avatar_icon: row.avatar_icon || '♡',
        favorite_theme: (row.favorite_theme as ThemeId) || 'frosted_pink',
        created_at: row.created_at,
        updated_at: row.updated_at,
      };
    }
  }
  return memProfile ?? createDefaultProfile();
}

export function saveProfile(profile: UserProfile): UserProfile {
  const next: UserProfile = {
    ...profile,
    updated_at: new Date().toISOString(),
  };

  if (!useWebFallback && sqliteDb) {
    sqliteDb.runSync(
      `INSERT INTO profiles (
        id, user_id, display_name, handle, bio, current_status,
        interests_json, avatar_icon, favorite_theme, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(id) DO UPDATE SET
        user_id = excluded.user_id,
        display_name = excluded.display_name,
        handle = excluded.handle,
        bio = excluded.bio,
        current_status = excluded.current_status,
        interests_json = excluded.interests_json,
        avatar_icon = excluded.avatar_icon,
        favorite_theme = excluded.favorite_theme,
        updated_at = excluded.updated_at`,
      [
        next.id,
        next.user_id,
        next.display_name,
        next.handle,
        next.bio,
        next.current_status,
        next.interests_json,
        next.avatar_icon,
        next.favorite_theme,
        next.created_at,
        next.updated_at,
      ]
    );
  } else {
    memProfile = next;
    writeWeb(WEB_KEYS.profile, next);
  }
  return next;
}

// ============================================================================
// ENTRIES (CRUD, SEARCH, PIN, SOFT DELETE, RESTORE, PURGE)
// ============================================================================

function mapEntryRow(row: any): JournalEntry {
  return {
    id: row.id,
    user_id: row.user_id ?? null,
    title: row.title ?? null,
    body_plain: row.body_plain ?? '',
    body_rich_json: row.body_rich_json ?? '[]',
    tables_json: row.tables_json ?? '[]',
    page_frame_style: (row.page_frame_style as BorderFrameStyleId) || 'none',
    mood: row.mood ?? '^_^',
    entry_date: row.entry_date,
    window_theme_override: (row.window_theme_override as ThemeId) || null,
 
