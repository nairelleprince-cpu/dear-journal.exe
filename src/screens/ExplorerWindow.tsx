import React, { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import {
  computeEntryHeading,
  countWords,
  formatDateCaption,
  getYearAndMonth,
} from '../db/database';
import {
  BevelBox,
  BevelButton,
  getChromeTextColor,
  pixelFont,
  RetroWindow,
} from '../components/RetroPrimitives';
import { MOOD_OPTIONS, resolveTheme, ThemeTokens } from '../theme/tokens';
import { JournalEntry, TerminalInkId } from '../types/journal';

interface ExplorerWindowProps {
  entries: JournalEntry[];
  activeTheme: ThemeTokens;
  terminalInk: TerminalInkId;
  fontLoaded: boolean;
  isMaximized: boolean;
  autoFocusSearch?: boolean;
  onOpenEntry: (entry: JournalEntry) => void;
  onLongPressEntry: (entry: JournalEntry) => void;
  onOpenReader: (entry: JournalEntry) => void;
  onTogglePin: (entry: JournalEntry) => void;
  onSoftDelete: (entryId: string) => void;
  onNewEntry: () => void;
  onMinimize: () => void;
  onToggleMaximize: () => void;
  onClose: () => void;
}

export const ExplorerWindow: React.FC<ExplorerWindowProps> = ({
  entries,
  activeTheme,
  terminalInk,
  fontLoaded,
  isMaximized,
  autoFocusSearch = false,
  onOpenEntry,
  onLongPressEntry,
  onOpenReader,
  onTogglePin,
  onSoftDelete,
  onNewEntry,
  onMinimize,
  onToggleMaximize,
  onClose,
}) => {
  const [viewMode, setViewMode] = useState<'cards' | 'tree'>('cards');
  const [searchQuery, setSearchQuery] = useState('');
  const [moodFilter, setMoodFilter] = useState<string | null>(null);
  const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>({});

  const chromeText = getChromeTextColor(activeTheme);

  const filteredEntries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return entries.filter((e) => {
      if (moodFilter && e.mood !== moodFilter) return false;
      if (!q) return true;
      const heading = computeEntryHeading(e.title, e.body_plain, e.entry_date, 100).toLowerCase();
      return (
        heading.includes(q) ||
        e.body_plain.toLowerCase().includes(q) ||
        e.entry_date.includes(q) ||
        formatDateCaption(e.entry_date).toLowerCase().includes(q)
      );
    });
  }, [entries, searchQuery, moodFilter]);

  // Group entries into Year -> Month -> JournalEntry[]
  const folderTree = useMemo(() => {
    const years: Record<string, Record<string, JournalEntry[]>> = {};
    for (const entry of filteredEntries) {
      const { year, month } = getYearAndMonth(entry.entry_date);
      if (!years[year]) years[year] = {};
      if (!years[year][month]) years[year][month] = [];
      years[year][month].push(entry);
    }
    return years;
  }, [filteredEntries]);

  const toggleGroup = (key: string) => {
    setCollapsedGroups((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <RetroWindow
      theme={activeTheme}
      title="All Journals — Explorer.exe"
      iconGlyph="📁"
      fontLoaded={fontLoaded}
      isMaximized={isMaximized}
      onMinimize={onMinimize}
      onToggleMaximize={onToggleMaximize}
      onClose={onClose}
    >
      {/* Top Address & Action Bar */}
      <View
        style={[
          styles.toolbar,
          {
            backgroundColor: activeTheme.chromeAltBg,
            borderBottomColor: activeTheme.chromeBorderDark,
          },
        ]}
      >
        <View style={{ flex: 1 }}>
          <Text numberOfLines={1} style={[pixelFont(fontLoaded, 13), { color: chromeText }]}>
            C:\Dear_Journal\Entries ({filteredEntries.length})
          </Text>
          <Text style={[pixelFont(fontLoaded, 11), { color: activeTheme.paperMutedInk }]}>
            Tap to open · Hold any journal to Quick Glance
          </Text>
        </View>
        <BevelButton
          theme={activeTheme}
          label="📖 Read"
          fontLoaded={fontLoaded}
          fontSize={12}
          disabled={filteredEntries.length === 0}
          onPress={() => {
            if (filteredEntries[0]) onOpenReader(filteredEntries[0]);
          }}
        />
        <BevelButton
          theme={activeTheme}
          label="+ New"
          onPress={onNewEntry}
          fontLoaded={fontLoaded}
          bgColor={activeTheme.accent}
          textColor={activeTheme.isTerminalStyle ? '#0A0812' : '#FFFFFF'}
          fontSize={12}
        />
      </View>

      {/* Search Bar + View Mode Switch */}
      <View
        style={[
          styles.searchBarRow,
          {
            backgroundColor: activeTheme.chromeBg,
            borderBottomColor: activeTheme.chromeBorderDark,
          },
        ]}
      >
        <TextInput
          value={searchQuery}
          onChangeText={setSearchQuery}
          autoFocus={autoFocusSearch}
          placeholder="Search headings, text, or dates..."
          placeholderTextColor={activeTheme.paperMutedInk}
          style={[
            pixelFont(fontLoaded, 14),
            styles.searchInput,
            {
              backgroundColor: activeTheme.paperBg,
              borderColor: activeTheme.paperBorder,
              color: activeTheme.paperInk,
              borderRadius: activeTheme.buttonRadius,
            },
          ]}
        />
        <BevelButton
          theme={activeTheme}
          label={viewMode === 'cards' ? '⊞ Cards' : '▤ Tree'}
          fontLoaded={fontLoaded}
          fontSize={12}
          onPress={() => setViewMode((m) => (m === 'cards' ? 'tree' : 'cards'))}
        />
      </View>

      {/* Mood Filter Chips */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={[
          styles.moodFilterBar,
          {
            backgroundColor: activeTheme.chromeAltBg,
            borderBottomColor: activeTheme.chromeBorderDark,
          },
        ]}
        contentContainerStyle={{ alignItems: 'center', paddingHorizontal: 8, gap: 5 }}
      >
        <BevelButton
          theme={activeTheme}
          label="All Moods"
          active={moodFilter === null}
          fontLoaded={fontLoaded}
          bgColor={moodFilter === null ? activeTheme.accent : activeTheme.chromeBg}
          textColor={
            moodFilter === null
              ? activeTheme.isTerminalStyle
                ? '#0A0812'
                : '#FFFFFF'
              : chromeText
          }
          fontSize={11}
          onPress={() => setMoodFilter(null)}
          style={styles.moodBtn}
        />
        {MOOD_OPTIONS.map((m) => {
          const active = moodFilter === m.glyph;
          return (
            <BevelButton
              key={m.id}
              theme={activeTheme}
              label={`${m.glyph} ${m.label}`}
              active={active}
              fontLoaded={fontLoaded}
              bgColor={active ? activeTheme.accent : activeTheme.chromeBg}
              textColor={
                active
                  ? activeTheme.isTerminalStyle
                    ? '#0A0812'
                    : '#FFFFFF'
                  : chromeText
              }
              fontSize={11}
              onPress={() => setMoodFilter(active ? null : m.glyph)}
              style={styles.moodBtn}
            />
          );
        })}
      </ScrollView>

      {/* Archive Body */}
      <BevelBox
        theme={activeTheme}
        sunken
        style={{ flex: 1, margin: 6, backgroundColor: activeTheme.paperBg }}
      >
        {filteredEntries.length === 0 ? (
          <View style={styles.emptyBox}>
            <Text style={[pixelFont(fontLoaded, 18), { color: activeTheme.paperMutedInk }]}>
              404: Entry not found
            </Text>
            <Text
              style={[
                pixelFont(fontLoaded, 13),
                { color: activeTheme.paperMutedInk, marginTop: 4 },
              ]}
            >
              {searchQuery || moodFilter
                ? 'Try clearing your search or mood filter.'
                : 'Start writing to save your first file to C:\\Journal ♡'}
            </Text>
            <BevelButton
              theme={activeTheme}
              label="+ New Journal.exe"
              onPress={onNewEntry}
              fontLoaded={fontLoaded}
              bgColor={activeTheme.accent}
              textColor={activeTheme.isTerminalStyle ? '#0A0812' : '#FFFFFF'}
              style={{ marginTop: 12 }}
            />
          </View>
        ) : viewMode === 'cards' ? (
          /* Y2K DATE-CAPTIONED JOURNAL CARDS GRID */
          <ScrollView contentContainerStyle={styles.grid}>
            {filteredEntries.map((entry) => {
              const cardTheme = entry.window_theme_override
                ? resolveTheme(entry.window_theme_override, terminalInk)
                : activeTheme;
              const heading = computeEntryHeading(
                entry.title,
                entry.body_plain,
                entry.entry_date,
                22
              );
              const words = countWords(entry.body_plain);

              return (
                <Pressable
                  key={entry.id}
                  onPress={() => onOpenEntry(entry)}
                  onLongPress={() => onLongPressEntry(entry)}
                  delayLongPress={250}
                  style={({ pressed }) => [
                    styles.cardWrap,
                    { transform: pressed ? [{ scale: 0.97 }] : undefined },
                  ]}
                >
                  <View
                    style={[
                      styles.miniWindow,
                      {
                        backgroundColor: cardTheme.cardBg,
                        borderColor: cardTheme.chromeOutline,
                        borderRadius: cardTheme.windowRadius > 0 ? 8 : 0,
                      },
                    ]}
                  >
                    {/* Mini Window Title Bar */}
                    <View
                      style={[
                        styles.miniTitleBar,
                        { backgroundColor: cardTheme.cardHeaderBg },
                      ]}
                    >
                      <Text
                        numberOfLines={1}
                        style={[
                          pixelFont(fontLoaded, 11),
                          { color: cardTheme.cardHeaderText, flex: 1 },
                        ]}
                      >
                        {entry.is_pinned ? '★ ' : '♡ '}
                        {entry.mood}
                      </Text>
                      <Text
                        style={[
                          pixelFont(fontLoaded, 10),
                          { color: cardTheme.cardHeaderText },
                        ]}
                      >
                        _ □ ×
                      </Text>
                    </View>

                    {/* Mini Page Content */}
                    <View style={styles.miniBody}>
                      <Text
                        numberOfLines={1}
                        style={[
                          pixelFont(fontLoaded, 13),
                          { color: cardTheme.paperInk, marginBottom: 4 },
                        ]}
                      >
                        {heading}
                      </Text>
                      <Text
                        numberOfLines={3}
                        style={{
                          fontSize: 11,
                          lineHeight: 15,
                          color: cardTheme.paperMutedInk,
                          fontFamily: cardTheme.bodyFontFamily,
                        }}
                      >
                        {entry.body_plain.trim() || '(blank page...)'}
                      </Text>
                      <View style={styles.miniFooter}>
                        <Text style={[pixelFont(fontLoaded, 10), { color: cardTheme.accent }]}>
                          {words}w · {entry.sync_status === 'synced' ? 'CLOUD' : 'LOCAL'}
                        </Text>
                        <View style={{ flexDirection: 'row', gap: 6 }}>
                          <Pressable onPress={() => onTogglePin(entry)} hitSlop={6}>
                            <Text style={{ fontSize: 12, color: cardTheme.accent }}>
                              {entry.is_pinned ? '★' : '☆'}
                            </Text>
                          </Pressable>
                          <Pressable onPress={() => onSoftDelete(entry.id)} hitSlop={6}>
                            <Text style={{ fontSize: 12, color: cardTheme.paperMutedInk }}>
                              🗑
                            </Text>
                          </Pressable>
                        </View>
                      </View>
                    </View>
                  </View>

                  {/* DATE CAPTION UNDER EVERY JOURNAL */}
                  <View
                    style={[
                      styles.dateCaptionBadge,
                      {
                        backgroundColor: activeTheme.accentSoft,
                        borderColor: activeTheme.paperBorder,
                        borderRadius: activeTheme.buttonRadius,
                      },
                    ]}
                  >
                    <Text
                      numberOfLines={1}
                      style={[
                        pixelFont(fontLoaded, 13),
                        { color: activeTheme.paperInk },
                      ]}
                    >
                      {formatDateCaption(entry.entry_date)}
                    </Text>
                  </View>
                </Pressable>
              );
            })}
          </ScrollView>
        ) : (
          /* CLASSIC WINDOWS YEAR > MONTH FOLDER TREE */
          <ScrollView contentContainerStyle={{ padding: 10 }}>
            {Object.keys(folderTree)
              .sort((a, b) => b.localeCompare(a))
              .map((year) => {
                const yearClosed = Boolean(collapsedGroups[`y-${year}`]);
                const monthsObj = folderTree[year];
                return (
                  <View key={year} style={{ marginBottom: 8 }}>
                    <Pressable
                      onPress={() => toggleGroup(`y-${year}`)}
                      style={styles.treeNodeRow}
                    >
                      <Text style={[pixelFont(fontLoaded, 16), { color: activeTheme.accent }]}>
                        {yearClosed ? '▸ 📁' : '▾ 📂'} {year}
                      </Text>
                    </Pressable>

                    {!yearClosed &&
                      Object.keys(monthsObj).map((month) => {
                        const mKey = `m-${year}-${month}`;
                        const monthClosed = Boolean(collapsedGroups[mKey]);
                        const items = monthsObj[month];
                        return (
                          <View key={mKey} style={{ marginLeft: 16, marginTop: 4 }}>
                            <Pressable
                              onPress={() => toggleGroup(mKey)}
                              style={styles.treeNodeRow}
                            >
                              <Text
                                style={[
                                  pixelFont(fontLoaded, 15),
                                  { color: activeTheme.paperInk },
                                ]}
                              >
                                {monthClosed ? '▸ 📁' : '▾ 📂'} {month} ({items.length})
                              </Text>
                            </Pressable>

                            {!monthClosed &&
                              items.map((entry) => {
                                const heading = computeEntryHeading(
                                  entry.title,
                                  entry.body_plain,
                                  entry.entry_date,
                                  28
                                );
                                return (
                                  <Pressable
                                    key={entry.id}
                                    onPress={() => onOpenEntry(entry)}
                                    onLongPress={() => onLongPressEntry(entry)}
                                    delayLongPress={250}
                                    style={[
                                      styles.treeFileRow,
                                      {
                                        backgroundColor: activeTheme.accentSoft,
                                        borderColor: activeTheme.paperBorder,
                                        borderRadius: activeTheme.buttonRadius,
                                      },
                                    ]}
                                  >
                                    <View style={{ flex: 1 }}>
                                      <Text
                                        numberOfLines={1}
                                        style={[
                                          pixelFont(fontLoaded, 14),
                                          { color: activeTheme.paperInk },
                                        ]}
                                      >
                                        {entry.is_pinned ? '★ ' : '📄 '}
                                        {formatDateCaption(entry.entry_date)} — {heading}
                                      </Text>
                                      <Text
                                        style={[
                                          pixelFont(fontLoaded, 11),
                                          { color: activeTheme.paperMutedInk },
                                        ]}
                                      >
                                        {entry.mood} · {countWords(entry.body_plain)} words ·{' '}
                                        {entry.sync_status === 'synced' ? 'CLOUD' : 'LOCAL'}
                                      </Text>
                                    </View>
                                    <Pressable
                                      onPress={() => onTogglePin(entry)}
                                      style={{ paddingHorizontal: 6 }}
                                    >
                                      <Text style={{ color: activeTheme.accent }}>
                                        {entry.is_pinned ? '★' : '☆'}
                                      </Text>
                                    </Pressable>
                                    <Pressable
                                      onPress={() => onSoftDelete(entry.id)}
                                      style={{ paddingHorizontal: 6 }}
                                    >
                                      <Text style={{ color: '#E11D48' }}>🗑</Text>
                                    </Pressable>
                                  </Pressable>
                                );
                              })}
                          </View>
                        );
                      })}
                  </View>
                );
              })}
          </ScrollView>
        )}
      </BevelBox>
    </RetroWindow>
  );
};

const styles = StyleSheet.create({
  toolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderBottomWidth: 1,
    gap: 6,
  },
  searchBarRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderBottomWidth: 1,
    gap: 6,
  },
  searchInput: {
    flex: 1,
    borderWidth: 1.5,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  moodFilterBar: {
    maxHeight: 38,
    borderBottomWidth: 1,
  },
  moodBtn: {
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  emptyBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddin
