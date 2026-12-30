import React, { useEffect, useRef, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import {
  blocksToPlainText,
  computeEntryHeading,
  countWords,
  deleteOverlay,
  formatDateCaption,
  generateId,
  listOverlaysForEntry,
  parseRichBlocks,
  parseTables,
  saveOverlay,
} from '../db/database';
import { exportEntryAsTextFile } from '../services/security';
import {
  BevelBox,
  BevelButton,
  FramedContainer,
  getChromeTextColor,
  pixelFont,
  RetroDatePickerModal,
  RetroWindow,
} from '../components/RetroPrimitives';
import { StampOverlayLayer } from '../components/StampOverlayLayer';
import { EmoticonsDrawer } from '../components/EmoticonsDrawer';
import {
  BORDER_FRAME_OPTIONS,
  DEFAULT_RICH_STYLE,
  MOOD_OPTIONS,
  MS_PAINT_16_COLORS,
  NEON_HIGHLIGHTERS,
  ONE_TAP_DIVIDERS,
  PASTEL_HIGHLIGHTERS,
  resolveFontFamily,
  resolveFontSize,
  resolveTheme,
  THEME_ORDER,
  THEMES,
  ThemeTokens,
} from '../theme/tokens';
import {
  BorderFrameStyleId,
  EntryOverlay,
  JournalEntry,
  JournalTable,
  LineStyleId,
  RichBlock,
  RichStyleSpec,
  ShapeKindId,
  TerminalInkId,
  TextFontOption,
  TextSizeOption,
  ThemeId,
} from '../types/journal';

type OpenMenuId = 'file' | 'edit' | 'insert' | 'mood' | 'theme' | 'frame' | null;

interface HistorySnapshot {
  blocks: RichBlock[];
  tables: JournalTable[];
  pageFrame: BorderFrameStyleId;
}

interface EntryWindowProps {
  entry: JournalEntry;
  globalTheme: ThemeTokens;
  terminalInk: TerminalInkId;
  fontLoaded: boolean;
  isMaximized: boolean;
  externalInsertSignal?: { id: number; mode: 'inline' | 'stamp'; glyph: string } | null;
  onSaveEntry: (updated: JournalEntry) => void;
  onCreateNewEntry: () => void;
  onSoftDeleteEntry: (entryId: string) => void;
  onOpenReaderForEntry: (entry: JournalEntry) => void;
  onMinimize: () => void;
  onToggleMaximize: () => void;
  onCloseAndShowGallery: (finalEntry: JournalEntry) => void;
  onShowAlert: (title: string, msg: string) => void;
}

export const EntryWindow: React.FC<EntryWindowProps> = ({
  entry,
  globalTheme,
  terminalInk,
  fontLoaded,
  isMaximized,
  externalInsertSignal,
  onSaveEntry,
  onCreateNewEntry,
  onSoftDeleteEntry,
  onOpenReaderForEntry,
  onMinimize,
  onToggleMaximize,
  onCloseAndShowGallery,
  onShowAlert,
}) => {
  const [title, setTitle] = useState<string>(entry.title ?? '');
  const [blocks, setBlocks] = useState<RichBlock[]>(() =>
    parseRichBlocks(entry.body_rich_json, entry.body_plain)
  );
  const [activeBlockId, setActiveBlockId] = useState<string>('');
  const [tables, setTables] = useState<JournalTable[]>(() =>
    parseTables(entry.tables_json)
  );
  const [overlays, setOverlays] = useState<EntryOverlay[]>(() =>
    listOverlaysForEntry(entry.id)
  );
  const [pageFrame, setPageFrame] = useState<BorderFrameStyleId>(
    entry.page_frame_style || 'none'
  );
  const [entryDate, setEntryDate] = useState<string>(entry.entry_date);
  const [mood, setMood] = useState<string>(entry.mood || '^_^');
  const [isPinned, setIsPinned] = useState<boolean>(entry.is_pinned);
  const [themeOverride, setThemeOverride] = useState<ThemeId | null>(
    entry.window_theme_override
  );

  // Modes & Toolbars
  const [mode, setMode] = useState<'write' | 'stamp'>('write');
  const [selectedOverlayId, setSelectedOverlayId] = useState<string | null>(null);
  const [showFormatBar, setShowFormatBar] = useState<boolean>(true);
  const [showEmoticonsDrawer, setShowEmoticonsDrawer] = useState<boolean>(false);
  const [openMenu, setOpenMenu] = useState<OpenMenuId>(null);
  const [dateModalOpen, setDateModalOpen] = useState(false);

  // Table Insert Config
  const [tableRows, setTableRows] = useState(2);
  const [tableCols, setTableCols] = useState(2);
  const [tableAltColor, setTableAltColor] = useState<string | null>('#FBCFE8');

  // Undo / Redo Stacks
  const [undoStack, setUndoStack] = useState<HistorySnapshot[]>([]);
  const [redoStack, setRedoStack] = useState<HistorySnapshot[]>([]);

  const [saveState, setSaveState] = useState<'SAVED LOCAL' | 'SAVING...'>('SAVED LOCAL');
  const [cursorInfo, setCursorInfo] = useState({ line: 1, col: 1 });
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastSignalIdRef = useRef<number>(0);

  // Re-sync when switching to another entry
  useEffect(() => {
    const parsedBlocks = parseRichBlocks(entry.body_rich_json, entry.body_plain);
    setTitle(entry.title ?? '');
    setBlocks(parsedBlocks);
    setActiveBlockId(parsedBlocks[0]?.id ?? '');
    setTables(parseTables(entry.tables_json));
    setOverlays(listOverlaysForEntry(entry.id));
    setPageFrame(entry.page_frame_style || 'none');
    setEntryDate(entry.entry_date);
    setMood(entry.mood || '^_^');
    setIsPinned(entry.is_pinned);
    setThemeOverride(entry.window_theme_override);
    setSelectedOverlayId(null);
    setOpenMenu(null);
    setUndoStack([]);
    setRedoStack([]);
    setSaveState('SAVED LOCAL');
  }, [entry.id]);

  // Handle emoticon sent from standalone Emoticons.exe window
  useEffect(() => {
    if (
      externalInsertSignal &&
      externalInsertSignal.id !== lastSignalIdRef.current
    ) {
      lastSignalIdRef.current = externalInsertSignal.id;
      if (externalInsertSignal.mode === 'stamp') {
        handleDropEmoticonStamp(externalInsertSignal.glyph);
      } else {
        handleInsertInlineText(externalInsertSignal.glyph);
      }
    }
  }, [externalInsertSignal]);

  const activeTheme: ThemeTokens = themeOverride
    ? resolveTheme(themeOverride, terminalInk)
    : globalTheme;
  const chromeText = getChromeTextColor(activeTheme);

  const activeBlock =
    blocks.find((b) => b.id === activeBlockId) ?? blocks[0] ?? null;

  const pushHistory = () => {
    setUndoStack((prev) => [
      ...prev.slice(-24),
      { blocks, tables, pageFrame },
    ]);
    setRedoStack([]);
  };

  const buildSnapshot = (overrides?: Partial<JournalEntry>): JournalEntry => {
    const nextBlocks = blocks;
    const plain = blocksToPlainText(nextBlocks);
    return {
      ...entry,
      title: title.trim().length > 0 ? title.trim() : null,
      body_plain: plain,
      body_rich_json: JSON.stringify(nextBlocks),
      tables_json: JSON.stringify(tables),
      page_frame_style: pageFrame,
      entry_date: entryDate,
      mood,
      is_pinned: isPinned,
      window_theme_override: themeOverride,
      ...overrides,
    };
  };

  const scheduleAutoSave = (nextSnapshot: JournalEntry) => {
    setSaveState('SAVING...');
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(() => {
      onSaveEntry(nextSnapshot);
      setSaveState('SAVED LOCAL');
    }, 400);
  };

  useEffect(() => {
    return () => {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    };
  }, []);

  const commitBlocks = (nextBlocks: RichBlock[], immediate = false) => {
    setBlocks(nextBlocks);
    const snap = buildSnapshot({
      body_plain: blocksToPlainText(nextBlocks),
      body_rich_json: JSON.stringify(nextBlocks),
    });
    if (immediate) {
      onSaveEntry(snap);
      setSaveState('SAVED LOCAL');
    } else {
      scheduleAutoSave(snap);
    }
  };

  const commitTables = (nextTables: JournalTable[]) => {
    setTables(nextTables);
    const snap = buildSnapshot({ tables_json: JSON.stringify(nextTables) });
    scheduleAutoSave(snap);
  };

  // ============================================================================
  // RICH TEXT FORMATTING ACTIONS
  // ============================================================================

  const updateActiveBlockStyle = (patch: Partial<RichStyleSpec>) => {
    if (!activeBlock) return;
    pushHistory();
    const next = blocks.map((b) =>
      b.id === activeBlock.id ? { ...b, style: { ...b.style, ...patch } } : b
    );
    commitBlocks(next, true);
  };

  const handleAddNewBlock = (initialText = '', inheritStyle = false) => {
    pushHistory();
    const newBlock: RichBlock = {
      id: generateId('blk'),
      text: initialText,
      style: inheritStyle && activeBlock ? { ...activeBlock.style } : { ...DEFAULT_RICH_STYLE },
    };
    const idx = blocks.findIndex((b) => b.id === activeBlockId);
    const next = [...blocks];
    if (idx >= 0) {
      next.splice(idx + 1, 0, newBlock);
    } else {
      next.push(newBlock);
    }
    setActiveBlockId(newBlock.id);
    commitBlocks(next, true);
  };

  const handleInsertInlineText = (snippet: string) => {
    if (!activeBlock) {
      handleAddNewBlock(snippet, false);
      return;
    }
    pushHistory();
    const next = blocks.map((b) =>
      b.id === activeBlock.id
        ? { ...b, text: b.text.length > 0 ? `${b.text} ${snippet}` : snippet }
        : b
    );
    commitBlocks(next, true);
  };

  const handleUndo = () => {
    if (undoStack.length === 0) return;
    const prev = undoStack[undoStack.length - 1];
    setRedoStack((r) => [...r, { blocks, tables, pageFrame }]);
    setUndoStack((u) => u.slice(0, -1));
    setBlocks(prev.blocks);
    setTables(prev.tables);
    setPageFrame(prev.pageFrame);
    scheduleAutoSave(
      buildSnapshot({
        body_plain: blocksToPlainText(prev.blocks),
        body_rich_json: JSON.stringify(prev.blocks),
        tables_json: JSON.stringify(prev.tables),
        page_frame_style: prev.pageFrame,
      })
    );
  };

  const handleRedo = () => {
    if (redoStack.length === 0) return;
    const nextSnap = redoStack[redoStack.length - 1];
    setUndoStack((u) => [...u, { blocks, tables, pageFrame }]);
    setRedoStack((r) => r.slice(0, -1));
    setBlocks(nextSnap.blocks);
    setTables(nextSnap.tables);
    setPageFrame(nextSnap.pageFrame);
    scheduleAutoSave(
      buildSnapshot({
        body_plain: blocksToPlainText(nextSnap.blocks),
        body_rich_json: JSON.stringify(nextSnap.blocks),
        tables_json: JSON.stringify(nextSnap.tables),
        page_frame_style: nextSnap.pageFrame,
      })
    );
  };

  // ============================================================================
  // STAMP, SHAPE, LINE & TABLE CREATION
  // ============================================================================

  const handleDropEmoticonStamp = (glyph: string) => {
    const ov: EntryOverlay = {
      id: generateId('ov'),
      entry_id: entry.id,
      user_id: entry.user_id,
      item_type: 'emoticon',
      payload: glyph,
      border_style: 'none',
      fill_color: 'transparent',
      stroke_color: activeTheme.accent,
      pos_x: 50 + (overlays.length % 4) * 35,
      pos_y: 65 + (overlays.length % 5) * 36,
      width: 90,
      height: 44,
      scale: 1,
      rotation_deg: 0,
      flip_x: false,
      flip_y: false,
      z_index: overlays.length + 1,
    };
    saveOverlay(ov);
    setOverlays((prev) => [...prev, ov]);
    setSelectedOverlayId(ov.id);
    setMode('stamp');
    setShowEmoticonsDrawer(false);
  };

  const handleInsertShape = (shapeKind: ShapeKindId) => {
    const ov: EntryOverlay = {
      id: generateId('ov'),
      entry_id: entry.id,
      user_id: entry.user_id,
      item_type: 'shape',
      payload: shapeKind,
      border_style: 'none',
      fill_color: 'transparent',
      stroke_color: activeTheme.accent,
      pos_x: 70 + (overlays.length % 3) * 32,
      pos_y: 80 + (overlays.length % 4) * 36,
      width: 78,
      height: 78,
      scale: 1,
      rotation_deg: 0,
      flip_x: false,
      flip_y: false,
      z_index: overlays.length + 1,
    };
    saveOverlay(ov);
    setOverlays((prev) => [...prev, ov]);
    setSelectedOverlayId(ov.id);
    setMode('stamp');
    setOpenMenu(null);
  };

  const handleInsertLine = (lineKind: LineStyleId) => {
    const ov: EntryOverlay = {
      id: generateId('ov'),
      entry_id: entry.id,
      user_id: entry.user_id,
      item_type: 'line',
      payload: lineKind,
      border_style: 'none',
      fill_color: 'transparent',
      stroke_color: activeTheme.accent,
      pos_x: 36,
      pos_y: 120 + (overlays.length % 5) * 32,
      width: 190,
      height: 24,
      scale: 1,
      rotation_deg: 0,
      flip_x: false,
      flip_y: false,
      z_index: overlays.length + 1,
    };
    saveOverlay(ov);
    setOverlays((prev) => [...prev, ov]);
    setSelectedOverlayId(ov.id);
    setMode('stamp');
    setOpenMenu(null);
  };

  const handleInsertTable = () => {
    pushHistory();
    const cells = Array.from({ length: tableRows }).map((_, r) =>
      Array.from({ length: tableCols }).map((__, c) =>
        r === 0 ? `Col ${c + 1}` : ''
      )
    );
    const newTable: JournalTable = {
      id: generateId('tbl'),
      rows: tableRows,
      cols: tableCols,
      cells,
      borderStyle: 'single',
      altRowColor: tableAltColor,
    };
    commitTables([...tables, newTable]);
    setOpenMenu(null);
  };

  const handleUpdateTableCell = (
    tableId: string,
    rIdx: number,
    cIdx: number,
    val: string
  ) => {
    const next = tables.map((t) => {
      if (t.id !== tableId) return t;
      const nextCells = t.cells.map((row, ri) =>
        ri === rIdx ? row.map((cell, ci) => (ci === cIdx ? val : cell)) : row
      );
      return { ...t, cells: nextCells };
    });
    commitTables(next);
  };

  const handleUpdateOverlay = (updated: EntryOverlay) => {
    saveOverlay(updated);
    setOverlays((prev) => prev.map((o) => (o.id === updated.id ? updated : o)));
  };

  const handleDeleteOverlay = (id: string) => {
    deleteOverlay(id);
    setOverlays((prev) => prev.filter((o) => o.id !== id));
  };

  // ============================================================================
  // LIVE COMPUTATIONS & CLOSE
  // ============================================================================

  const plainBody = blocksToPlainText(blocks);
  const liveHeading = computeEntryHeading(
    title.trim().length > 0 ? title : null,
    plainBody,
    entryDate,
    28
  );
  const words = countWords(plainBody);

  const handleClose = () => {
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    const snap = buildSnapshot();
    onSaveEntry(snap);
    onCloseAndShowGallery(snap);
  };

  const handleExportText = async () => {
    const snap = buildSnapshot();
    onSaveEntry(snap);
    const res = await exportEntryAsTextFile(snap);
    setOpenMenu(null);
    onShowAlert(res.ok ? 'Export Complete' : 'Export Error', res.message);
  };

  return (
    <RetroWindow
      theme={activeTheme}
      title={`${liveHeading} — Dear Journal.exe`}
      iconGlyph="📝"
      fontLoaded={fontLoaded}
      isMaximized={isMaximized}
      onMinimize={onMinimize}
      onToggleMaximize={onToggleMaximize}
      onClose={handleClose}
    >
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        {/* 1. RETRO MENU BAR STRIP */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={[
            styles.menuBar,
            {
              backgroundColor: activeTheme.chromeAltBg,
              borderBottomColor: activeTheme.chromeBorderDark,
            },
          ]}
          contentContainerStyle={{ alignItems: 'center', paddingHorizontal: 6, gap: 6 }}
        >
          {(
            [
              { id: 'file', label: 'File' },
              { id: 'edit', label: 'Edit' },
              { id: 'insert', label: 'Insert' },
              { id: 'frame', label: 'Frame' },
              { id: 'mood', label: 'Mood' },
              { id: 'theme', label: 'Theme' },
            ] as { id: OpenMenuId; label: string }[]
          ).map((m) => (
            <Pressable
              key={m.id}
              onPress={() => setOpenMenu((cur) => (cur === m.id ? null : m.id))}
              style={[
                styles.menuTab,
                {
                  backgroundColor:
                    openMenu === m.id ? activeTheme.accent : 'transparent',
                },
              ]}
            >
              <Text
                style={[
                  pixelFont(fontLoaded, 13),
                  {
                    color:
                      openMenu === m.id
                        ? activeTheme.isTerminalStyle
                          ? '#0A0812'
                          : '#FFFFFF'
                        : chromeText,
                  },
                ]}
              >
                {m.label}
              </Text>
            </Pressable>
          ))}

          <Pressable
            onPress={() => setShowFormatBar((v) => !v)}
            style={[
              styles.menuTab,
              { backgroundColor: showFormatBar ? activeTheme.accentSoft : 'transparent' },
            ]}
          >
            <Text style={[pixelFont(fontLoaded, 13), { color: activeTheme.accent }]}>
              Format
            </Text>
          </Pressable>

          <Pressable
            onPress={() => {
              setOpenMenu(null);
              setShowEmoticonsDrawer((v) => !v);
            }}
            style={[
              styles.menuTab,
              {
                backgroundColor: showEmoticonsDrawer
                  ? activeTheme.accent
                  : activeTheme.accentSoft,
              },
            ]}
          >
            <Text
              style={[
                pixelFont(fontLoaded, 13),
                {
                  color: showEmoticonsDrawer
                    ? activeTheme.isTerminalStyle
                      ? '#0A0812'
                      : '#FFFFFF'
                    : activeTheme.accent,
                },
              ]}
            >
              ☺ Emoticons
            </Text>
          </Pressable>
        </ScrollView>

        {/* DROPDOWN MENU PANELS */}
        {openMenu && (
          <View
            style={[
              styles.menuDropdown,
              {
                backgroundColor: activeTheme.chromeBg,
                borderBottomColor: activeTheme.chromeOutline,
              },
            ]}
          >
            {openMenu === 'file' && (
              <View style={styles.menuBtnGrid}>
                <BevelButton
                  theme={activeTheme}
                  label="+ New Page"
                  fontLoaded={fontLoaded}
                  fontSize={12}
                  onPress={() => {
                    onSaveEntry(buildSnapshot());
                    setOpenMenu(null);
                    onCreateNewEntry();
                  }}
                />
                <BevelButton
                  theme={activeTheme}
                  label="💾 Save Now"
                  fontLoaded={fontLoaded}
                  fontSize={12}
                  onPress={() => {
                    onSaveEntry(buildSnapshot());
                    setSaveState('SAVED LOCAL');
                    setOpenMenu(null);
                    onShowAlert(
                      'File Saved',
                      `File saved to C:\\Dreams\\${entryDate}.jrn ♡`
                    );
                  }}
                />
                <BevelButton
                  theme={activeTheme}
                  label="📖 Reader Mode"
                  fontLoaded={fontLoaded}
                  fontSize={12}
                  onPress={() => {
                    const snap = buildSnapshot();
                    onSaveEntry(snap);
                    setOpenMenu(null);
                    onOpenReaderForEntry(snap);
                  }}
                />
                <BevelButton
                  theme={activeTheme}
                  label="📄 Export .txt"
                  fontLoaded={fontLoaded}
                  fontSize={12}
                  onPress={handleExportText}
                />
                <BevelButton
                  theme={activeTheme}
                  label={isPinned ? '★ Unpin' : '☆ Pin Top'}
             
