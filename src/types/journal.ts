export type ThemeId =
  | 'frosted_pink'
  | 'classic_98'
  | 'bliss_xp'
  | 'angel_cyber'
  | 'crt_night';

export type WallpaperId =
  | 'pastel_clouds'
  | 'classic_teal_grid'
  | 'bliss_hills'
  | 'purple_wireframe'
  | 'midnight_led_stars'
  | 'aqua_gel_bubbles'
  | 'lilac_checkerboard'
  | 'pixel_hearts'
  | 'terminal_matrix'
  | 'vapor_sunset';

export type AnimationStyleId =
  | 'pop_up_bubbles'
  | 'error_cascade'
  | 'xp_progress'
  | 'bios_scan'
  | 'binary_rain'
  | 'instant';

export type ReaderTransitionId = 'flip3d' | 'slide';
export type AutoLockTimeoutId = 'immediate' | '1m' | '5m' | 'never';
export type SyncStatus = 'local_only' | 'pending' | 'synced';
export type TerminalInkId = 'phosphor_green' | 'warm_amber' | 'crimson_glow';

export type WindowId =
  | 'entry'
  | 'explorer'
  | 'reader'
  | 'profile'
  | 'emoticons'
  | 'settings'
  | 'recycle_bin';

export type TextFontOption = 'pixel' | 'mono' | 'serif' | 'sans';
export type TextSizeOption = 'small' | 'normal' | 'big' | 'huge';

export type BorderFrameStyleId =
  | 'none'
  | 'single'
  | 'double'
  | 'dotted'
  | 'bevel'
  | 'corner_stars'
  | 'hearts'
  | 'sparkle_chain';

export type LineStyleId = 'solid' | 'dashed' | 'dotted' | 'double' | 'sparkle' | 'hearts';
export type ShapeKindId = 'rect' | 'rounded' | 'circle' | 'star' | 'heart';

export interface RichStyleSpec {
  bold: boolean;
  italic: boolean;
  underline: boolean;
  strike: boolean;
  font: TextFontOption;
  size: TextSizeOption;
  color: string | null; // null = theme default ink
  highlight: string | null; // pastel or neon highlight hex
}

export interface RichBlock {
  id: string;
  text: string;
  style: RichStyleSpec;
}

export interface JournalTable {
  id: string;
  rows: number;
  cols: number;
  cells: string[][];
  borderStyle: BorderFrameStyleId;
  altRowColor: string | null; // pastel/neon alternating fill
}

export interface AppSettings {
  id: number;
  active_theme: ThemeId;
  wallpaper_id: WallpaperId;
  scanlines_enabled: boolean;
  terminal_ink: TerminalInkId;
  boot_anim_override: AnimationStyleId | null;
  transition_style: AnimationStyleId | null;
  reader_transition: ReaderTransitionId;
  start_label: string;
  pin_enabled: boolean;
  auto_lock_timeout: AutoLockTimeoutId;
  biometric_enabled: boolean;
  updated_at: string;
}

export interface UserProfile {
  id: string;
  user_id: string | null;
  display_name: string;
  handle: string;
  bio: string;
  current_status: string;
  interests_json: string;
  avatar_icon: string;
  favorite_theme: ThemeId;
  created_at: string;
  updated_at: string;
}

export interface JournalEntry {
  id: string;
  user_id: string | null;
  title: string | null;
  body_plain: string;
  body_rich_json: string; // JSON array of RichBlock
  tables_json: string; // JSON array of JournalTable
  page_frame_style: BorderFrameStyleId;
  mood: string;
  entry_date: string; // Local YYYY-MM-DD (timezone-safe)
  window_theme_override: ThemeId | null;
  is_pinned: boolean;
  is_public: boolean;
  deleted_at: string | null;
  sync_status: SyncStatus;
  created_at: string; // UTC ISO
  updated_at: string; // UTC ISO
}

export interface EntryOverlay {
  id: string;
  entry_id: string;
  user_id: string | null;
  item_type: 'emoticon' | 'shape' | 'line';
  payload: string; // emoticon glyph, ShapeKindId, or LineStyleId
  border_style: BorderFrameStyleId;
  fill_color: string;
  stroke_color: string;
  pos_x: number;
  pos_y: number;
  width: number;
  height: number;
  scale: number;
  rotation_deg: number;
  flip_x: boolean;
  flip_y: boolean;
  z_index: number;
}

export interface CustomEmoticon {
  id: string;
  glyph_text: string;
  category: string;
  usage_count: number;
  last_used_at: string | null;
  created_at: string;
}

export interface AuthSession {
  access_token: string;
  refresh_token: string;
  user_id: string;
  email: string;
  display_name?: string;
}

export interface MoodOption {
  id: string;
  glyph: string;
  label: string;
}

export interface WallpaperMeta {
  id: WallpaperId;
  name: string;
  previewBg: string;
  accent: string;
  defaultForTheme?: ThemeId;
}

export type EmoticonCategoryId =
  | 'happy'
  | 'love'
  | 'chaotic'
  | 'sad'
  | 'animals'
  | 'sparkles'
  | 'borders'
  | 'retro'
  | 'unicode_aesthetic';

export interface EmoticonCategory {
  id: EmoticonCategoryId;
  label: string;
  icon: string;
  items: string[];
}

export interface FullBackupPayload {
  app: 'Dear Journal.exe';
  schema_version: number;
  exported_at: string;
  settings: AppSettings;
  profile: UserProfile;
  entries: JournalEntry[];
  overlays: EntryOverlay[];
  custom_emoticons: CustomEmoticon[];
}
