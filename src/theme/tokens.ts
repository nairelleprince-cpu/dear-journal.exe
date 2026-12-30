import { Platform } from 'react-native';
import {
  AnimationStyleId,
  BorderFrameStyleId,
  MoodOption,
  RichStyleSpec,
  TerminalInkId,
  TextFontOption,
  TextSizeOption,
  ThemeId,
  WallpaperMeta,
} from '../types/journal';

export interface ThemeTokens {
  id: ThemeId;
  name: string;
  shortName: string;
  defaultWallpaper: WallpaperMeta['id'];
  defaultBootAnim: AnimationStyleId;
  chromeBg: string;
  chromeAltBg: string;
  chromeBorderLight: string;
  chromeBorderDark: string;
  chromeOutline: string;
  windowRadius: number;
  buttonRadius: number;
  titleBarBg: string;
  titleBarAccent: string;
  titleBarText: string;
  titleBarInactiveBg: string;
  titleBarInactiveText: string;
  controlBtnBg: string;
  controlBtnText: string;
  closeBtnBg: string;
  closeBtnText: string;
  taskbarBg: string;
  taskbarText: string;
  startBtnBg: string;
  startBtnText: string;
  desktopIconLabelBg: string;
  desktopIconLabelText: string;
  paperBg: string;
  paperInk: string;
  paperMutedInk: string;
  paperBorder: string;
  paperRuleColor: string | null;
  paperSelectionBg: string;
  statusBarBg: string;
  statusBarText: string;
  accent: string;
  accentSoft: string;
  cardBg: string;
  cardHeaderBg: string;
  cardHeaderText: string;
  useGlossSheen: boolean;
  isTerminalStyle: boolean;
  defaultScanlines: boolean;
  bodyFontFamily: string;
}

export const MONO_FONT = Platform.select({
  ios: 'Courier New',
  android: 'monospace',
  default: 'monospace',
}) as string;

export const SERIF_FONT = Platform.select({
  ios: 'Georgia',
  android: 'serif',
  default: 'Georgia',
}) as string;

export const SANS_FONT = Platform.select({
  ios: 'System',
  android: 'sans-serif',
  default: 'sans-serif',
}) as string;

export const PIXEL_FONT_NAME = 'VT323_400Regular';

export const THEME_ORDER: ThemeId[] = [
  'frosted_pink',
  'classic_98',
  'bliss_xp',
  'angel_cyber',
  'crt_night',
];

export const TERMINAL_INKS: Record<
  TerminalInkId,
  { label: string; hex: string; softBg: string }
> = {
  phosphor_green: {
    label: 'Phosphor Green',
    hex: '#7CFF6B',
    softBg: '#192A1C',
  },
  warm_amber: {
    label: 'Warm Amber CRT',
    hex: '#FFB84D',
    softBg: '#2B2014',
  },
  crimson_glow: {
    label: 'Crimson Glow',
    hex: '#FF4D6D',
    softBg: '#2C131C',
  },
};

export const THEMES: Record<ThemeId, ThemeTokens> = {
  frosted_pink: {
    id: 'frosted_pink',
    name: 'Frosted Pink / Aqua Y2K',
    shortName: 'Frosted Pink',
    defaultWallpaper: 'pastel_clouds',
    defaultBootAnim: 'pop_up_bubbles',
    chromeBg: '#FFD6EB',
    chromeAltBg: '#FFEAF5',
    chromeBorderLight: '#FFFFFF',
    chromeBorderDark: '#B36690',
    chromeOutline: '#8F3F6B',
    windowRadius: 10,
    buttonRadius: 8,
    titleBarBg: '#F472B6',
    titleBarAccent: '#C084FC',
    titleBarText: '#FFFFFF',
    titleBarInactiveBg: '#E6A8CC',
    titleBarInactiveText: '#6B284C',
    controlBtnBg: '#FFEBF5',
    controlBtnText: '#831843',
    closeBtnBg: '#FB7185',
    closeBtnText: '#FFFFFF',
    taskbarBg: '#F9B8DB',
    taskbarText: '#5B1A3C',
    startBtnBg: '#EC4899',
    startBtnText: '#FFFFFF',
    desktopIconLabelBg: 'rgba(131, 24, 67, 0.78)',
    desktopIconLabelText: '#FFF0F7',
    paperBg: '#FFF4FA',
    paperInk: '#4A1230',
    paperMutedInk: '#9D5B7F',
    paperBorder: '#E89DC7',
    paperRuleColor: '#FAD4E8',
    paperSelectionBg: '#FBCFE8',
    statusBarBg: '#FCD5EA',
    statusBarText: '#6D224A',
    accent: '#EC4899',
    accentSoft: '#FDE4F2',
    cardBg: '#FFF7FB',
    cardHeaderBg: '#F472B6',
    cardHeaderText: '#FFFFFF',
    useGlossSheen: true,
    isTerminalStyle: false,
    defaultScanlines: false,
    bodyFontFamily: SANS_FONT,
  },

  classic_98: {
    id: 'classic_98',
    name: 'Classic 98 / Chaos',
    shortName: 'Classic 98',
    defaultWallpaper: 'classic_teal_grid',
    defaultBootAnim: 'error_cascade',
    chromeBg: '#C0C0C0',
    chromeAltBg: '#D4D0C8',
    chromeBorderLight: '#FFFFFF',
    chromeBorderDark: '#404040',
    chromeOutline: '#000000',
    windowRadius: 0,
    buttonRadius: 0,
    titleBarBg: '#000080',
    titleBarAccent: '#1084D0',
    titleBarText: '#FFFFFF',
    titleBarInactiveBg: '#808080',
    titleBarInactiveText: '#D4D0C8',
    controlBtnBg: '#C0C0C0',
    controlBtnText: '#000000',
    closeBtnBg: '#C0C0C0',
    closeBtnText: '#000000',
    taskbarBg: '#C0C0C0',
    taskbarText: '#000000',
    startBtnBg: '#C0C0C0',
    startBtnText: '#000000',
    desktopIconLabelBg: 'rgba(0, 0, 128, 0.85)',
    desktopIconLabelText: '#FFFFFF',
    paperBg: '#FFFDF5',
    paperInk: '#111827',
    paperMutedInk: '#555555',
    paperBorder: '#808080',
    paperRuleColor: '#D6E4F0',
    paperSelectionBg: '#000080',
    statusBarBg: '#C0C0C0',
    statusBarText: '#000000',
    accent: '#000080',
    accentSoft: '#DFDFDF',
    cardBg: '#FFFDF5',
    cardHeaderBg: '#000080',
    cardHeaderText: '#FFFFFF',
    useGlossSheen: false,
    isTerminalStyle: false,
    defaultScanlines: false,
    bodyFontFamily: MONO_FONT,
  },

  bliss_xp: {
    id: 'bliss_xp',
    name: 'Bliss / Dreamy XP',
    shortName: 'Bliss XP',
    defaultWallpaper: 'bliss_hills',
    defaultBootAnim: 'xp_progress',
    chromeBg: '#ECE9D8',
    chromeAltBg: '#F4F3EE',
    chromeBorderLight: '#FFFFFF',
    chromeBorderDark: '#7A96DF',
    chromeOutline: '#003C74',
    windowRadius: 10,
    buttonRadius: 5,
    titleBarBg: '#245EDC',
    titleBarAccent: '#3F8CF3',
    titleBarText: '#FFFFFF',
    titleBarInactiveBg: '#7A96DF',
    titleBarInactiveText: '#E2ECFF',
    controlBtnBg: '#3D7AF5',
    controlBtnText: '#FFFFFF',
    closeBtnBg: '#E04332',
    closeBtnText: '#FFFFFF',
    taskbarBg: '#245EDC',
    taskbarText: '#FFFFFF',
    startBtnBg: '#3E9B3B',
    startBtnText: '#FFFFFF',
    desktopIconLabelBg: 'rgba(12, 50, 125, 0.78)',
    desktopIconLabelText: '#FFFFFF',
    paperBg: '#F4FAFF',
    paperInk: '#0F2544',
    paperMutedInk: '#4A6FA5',
    paperBorder: '#6BA0EB',
    paperRuleColor: '#D9ECFF',
    paperSelectionBg: '#BFDBFE',
    statusBarBg: '#DCE8FA',
    statusBarText: '#163A70',
    accent: '#245EDC',
    accentSoft: '#E3F0FF',
    cardBg: '#F7FBFF',
    cardHeaderBg: '#245EDC',
    cardHeaderText: '#FFFFFF',
    useGlossSheen: true,
    isTerminalStyle: false,
    defaultScanlines: false,
    bodyFontFamily: SANS_FONT,
  },

  angel_cyber: {
    id: 'angel_cyber',
    name: 'Angel Cyber / Purple Grid',
    shortName: 'Angel Cyber',
    defaultWallpaper: 'purple_wireframe',
    defaultBootAnim: 'bios_scan',
    chromeBg: '#D4D2DC',
    chromeAltBg: '#E5E1EE',
    chromeBorderLight: '#F8F5FF',
    chromeBorderDark: '#4C1D95',
    chromeOutline: '#2E1065',
    windowRadius: 0,
    buttonRadius: 0,
    titleBarBg: '#7E22CE',
    titleBarAccent: '#A855F7',
    titleBarText: '#FAF5FF',
    titleBarInactiveBg: '#5B4B75',
    titleBarInactiveText: '#DDD6FE',
    controlBtnBg: '#DDD6FE',
    controlBtnText: '#3B0764',
    closeBtnBg: '#9333EA',
    closeBtnText: '#FFFFFF',
    taskbarBg: '#241B35',
    taskbarText: '#EDE9FE',
    startBtnBg: '#9333EA',
    startBtnText: '#FFFFFF',
    desktopIconLabelBg: 'rgba(107, 33, 168, 0.88)',
    desktopIconLabelText: '#F5D0FE',
    paperBg: '#F1ECF9',
    paperInk: '#25103B',
    paperMutedInk: '#6D4B94',
    paperBorder: '#9333EA',
    paperRuleColor: '#DFD2F5',
    paperSelectionBg: '#D8B4FE',
    statusBarBg: '#2E1065',
    statusBarText: '#E9D5FF',
    accent: '#9333EA',
    accentSoft: '#E9D5FF',
    cardBg: '#F3EEFC',
    cardHeaderBg: '#6B21A8',
    cardHeaderText: '#FAF5FF',
    useGlossSheen: false,
    isTerminalStyle: false,
    defaultScanlines: false,
    bodyFontFamily: SERIF_FONT,
  },

  crt_night: {
    id: 'crt_night',
    name: 'CRT Night / Witchy Terminal',
    shortName: 'CRT Night',
    defaultWallpaper: 'midnight_led_stars',
    defaultBootAnim: 'binary_rain',
    chromeBg: '#161126',
    chromeAltBg: '#1E1733',
    chromeBorderLight: '#B8A4E3',
    chromeBorderDark: '#05040A',
    chromeOutline: '#000000',
    windowRadius: 0,
    buttonRadius: 0,
    titleBarBg: '#B8A4E3',
    titleBarAccent: '#9F86D8',
    titleBarText: '#0A0812',
    titleBarInactiveBg: '#473D63',
    titleBarInactiveText: '#C8BBE8',
    controlBtnBg: '#231C38',
    controlBtnText: '#7CFF6B',
    closeBtnBg: '#231C38',
    closeBtnText: '#FF79C6',
    taskbarBg: '#0E0B1A',
    taskbarText: '#B8A4E3',
    startBtnBg: '#B8A4E3',
    startBtnText: '#0A0812',
    desktopIconLabelBg: 'rgba(10, 8, 18, 0.90)',
    desktopIconLabelText: '#7CFF6B',
    paperBg: '#0A0812',
    paperInk: '#7CFF6B',
    paperMutedInk: '#8C7FB5',
    paperBorder: '#B8A4E3',
    paperRuleColor: null,
    paperSelectionBg: '#2E234D',
    statusBarBg: '#120E21',
    statusBarText: '#7CFF6B',
    accent: '#7CFF6B',
    accentSoft: '#221B3A',
    cardBg: '#120E21',
    cardHeaderBg: '#B8A4E3',
    cardHeaderText: '#0A0812',
    useGlossSheen: false,
    isTerminalStyle: true,
    defaultScanlines: true,
    bodyFontFamily: MONO_FONT,
  },
};

export function resolveTheme(
  themeId: ThemeId,
  terminalInk: TerminalInkId = 'phosphor_green'
): ThemeTokens {
  const base = THEMES[themeId] ?? THEMES.frosted_pink;
  if (themeId !== 'crt_night') return base;
  const ink = TERMINAL_INKS[terminalInk] ?? TERMINAL_INKS.phosphor_green;
  return {
    ...base,
    paperInk: ink.hex,
    statusBarText: ink.hex,
    accent: ink.hex,
    controlBtnText: ink.hex,
    desktopIconLabelText: ink.hex,
    accentSoft: ink.softBg,
  };
}

export const WALLPAPERS: WallpaperMeta[] = [
  {
    id: 'pastel_clouds',
    name: 'Pastel Clouds',
    previewBg: '#FFD8EE',
    accent: '#F472B6',
    defaultForTheme: 'frosted_pink',
  },
  {
    id: 'classic_teal_grid',
    name: 'Classic Teal Grid',
    previewBg: '#008080',
    accent: '#00A3A3',
    defaultForTheme: 'classic_98',
  },
  {
    id: 'bliss_hills',
    name: 'Bliss Hills',
    previewBg: '#60B6F7',
    accent: '#52B748',
    defaultForTheme: 'bliss_xp',
  },
  {
    id: 'purple_wireframe',
    name: 'Purple Wireframe',
    previewBg: '#171224',
    accent: '#9333EA',
    defaultForTheme: 'angel_cyber',
  },
  {
    id: 'midnight_led_stars',
    name: 'Midnight LED Stars',
    previewBg: '#0A0812',
    accent: '#B8A4E3',
    defaultForTheme: 'crt_night',
  },
  {
    id: 'aqua_gel_bubbles',
    name: 'Aqua Gel Bubbles',
    previewBg: '#BAE6FD',
    accent: '#F472B6',
  },
  {
    id: 'lilac_checkerboard',
    name: 'Lilac Checkerboard',
    previewBg: '#E9D5FF',
    accent: '#C084FC',
  },
  {
    id: 'pixel_hearts',
    name: 'Pixel Hearts',
    previewBg: '#FFE4F1',
    accent: '#EC4899',
  },
  {
    id: 'terminal_matrix',
    name: 'Terminal Matrix',
    previewBg: '#07120A',
    accent: '#4ADE80',
  },
  {
    id: 'vapor_sunset',
    name: 'Vapor Sunset',
    previewBg: '#FF9EBB',
    accent: '#7C3AED',
  },
];

export const ANIMATION_STYLES: { id: AnimationStyleId; label: string; tag: string }[] = [
  { id: 'pop_up_bubbles', label: 'Pop-Up Gel Bubbles', tag: 'Frosted Pink' },
  { id: 'error_cascade', label: 'Error-Cascade Trail', tag: 'Classic 98' },
  { id: 'xp_progress', label: 'Scrolling Progress Bar', tag: 'Bliss XP' },
  { id: 'bios_scan', label: 'BIOS / Wireframe Scan', tag: 'Angel Cyber' },
  { id: 'binary_rain', label: 'Hacker Binary Rain', tag: 'CRT Night' },
  { id: 'instant', label: 'Instant (No Animation)', tag: 'Speed' },
];

export const MOOD_OPTIONS: MoodOption[] = [
  { id: 'happy', glyph: '^_^', label: 'Happy' },
  { id: 'soft', glyph: '♡', label: 'Soft' },
  { id: 'inspired', glyph: '★', label: 'Inspired' },
  { id: 'chaotic', glyph: '>_<', label: 'Chaotic' },
  { id: 'tired', glyph: '(-_-;)', label: 'Tired' },
  { id: 'sad', glyph: '(｡•́︿•̀｡)', label: 'Sad' },
];

// Row 1: Pastel Highlighters (6)
export const PASTEL_HIGHLIGHTERS: { name: string; hex: string }[] = [
  { name: 'Baby Pink', hex: '#FBCFE8' },
  { name: 'Butter Yellow', hex: '#FEF08A' },
  { name: 'Mint Green', hex: '#BBF7D0' },
  { name: 'Sky Blue', hex: '#BAE6FD' },
  { name: 'Soft Lavender', hex: '#E9D5FF' },
  { name: 'Peach', hex: '#FED7AA' },
];

// Row 2: Neon Highlighters (6)
export const NEON_HIGHLIGHTERS: { name: string; hex: string }[] = [
  { name: 'Electric Yellow', hex: '#FACC15' },
  { name: 'Hot Pink', hex: '#FF4DCA' },
  { name: 'Cyber Cyan', hex: '#22D3EE' },
  { name: 'Acid Lime', hex: '#A3E635' },
  { name: 'Neon Orange', hex: '#FB923C' },
  { name: 'Bright Violet', hex: '#C084FC' },
];

// Retro 16-Color MS Paint Swatch Box
export const MS_PAINT_16_COLORS: string[] = [
  '#000000', '#808080', '#800000', '#808000',
  '#008000', '#008080', '#000080', '#800080',
  '#FFFFFF', '#C0C0C0', '#FF004D', '#FACC15',
  '#22C55E', '#06B6D4', '#3B82F6', '#EC4899',
];

export const BORDER_FRAME_OPTIONS: {
  id: BorderFrameStyleId;
  label: string;
  preview: string;
}[] = [
  { id: 'none', label: 'None', preview: 'Plain' },
  { id: 'single', label: 'Classic Line', preview: '┌──┐' },
  { id: 'double', label: 'Double Line', preview: '╔══╗' },
  { id: 'dotted', label: 'Pixel Dotted', preview: '····' },
  { id: 'bevel', label: '3D Bevel', preview: '[▣]' },
  { id: 'corner_stars', label: 'Corner Stars', preview: '╔══✦══╗' },
  { id: 'hearts', label: 'Heart Frame', preview: '♡─♡─♡' },
  { id: 'sparkle_chain', label: 'Sparkle Chain', preview: '⋆⋅☆⋅⋆' },
];

export const ONE_TAP_DIVIDERS: string[] = [
  '⋆⋅☆⋅⋆',
  '•─────⋅☾ ☽⋅─────•',
  '═══[ * ]═══',
  '♡─♡─♡─♡─♡─♡',
  '╔══✦══✦══╗',
  '✧･ﾟ: *✧･ﾟ:* *:･ﾟ✧*:･ﾟ✧',
];

export const PIXEL_AVATAR_ICONS: string[] = [
  '♡', '★', '☾', '✿', '🦋', '💿', '🐱', '🎀', '⚡', '👾', '🍓', '🔮',
];

export const DEFAULT_RICH_STYLE: RichStyleSpec = {
  bold: false,
  italic: false,
  underline: false,
  strike: false,
  font: 'sans',
  size: 'normal',
  color: null,
  highlight: null,
};

export function resolveFontFamily(
  font: TextFontOption,
  fontLoaded: boolean,
  fallback: string
): string {
  switch (font) {
    case 'pixel':
      return fontLoaded ? PIXEL_FONT_NAME : MONO_FONT;
    case 'mono':
      return MONO_FONT;
    case 'serif':
      return SERIF_FONT;
    case 'sans':
      return SANS_FONT;
    default:
      return fallback;
  }
}

export function resolveFontSize(size: TextSizeOption, font: TextFontOption): number {
  const boost = font === 'pixel' ? 4 : 0;
  switch (size) {
    case 'small':
      return 13 + boost;
    case 'normal':
      return 15 + boost;
    case 'big':
      return 20 + boost;
    case 'huge':
      return 26 + boost;
  }
}

export const Y2K_AFFIRMATIONS: { title: string; body: string; btn: string }[] = [
  {
    title: 'Reminder',
    body: 'You are doing magic. Keep going. ♡',
    btn: 'OK',
  },
  {
    title: 'note to self',
    body: 'be kind to yourself today ⋆｡°✩',
    btn: 'Got it',
  },
  {
    title: 'Spell Check',
    body: "No errors found. You're awesome.",
    btn: 'Cool',
  },
  {
    title: 'reminder',
    body: 'focus on yourself. drink water. protect your peace.',
    btn: 'ok',
  },
];
