import React, { useEffect, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import {
  COMBO_PREFIXES,
  COMBO_SUFFIXES,
  EMOTICON_LIBRARY,
  searchEmoticons,
} from '../data/emoticonLibrary';
import {
  deleteCustomEmoticon,
  listCustomEmoticons,
  listRecentEmoticons,
  recordEmoticonUse,
  saveCustomEmoticon,
} from '../db/database';
import { ThemeTokens } from '../theme/tokens';
import { CustomEmoticon, EmoticonCategoryId } from '../types/journal';
import {
  BevelBox,
  BevelButton,
  getChromeTextColor,
  pixelFont,
} from './RetroPrimitives';

type VaultTabId = 'recent' | 'custom' | 'all' | EmoticonCategoryId;

interface EmoticonsDrawerProps {
  theme: ThemeTokens;
  fontLoaded: boolean;
  compact?: boolean;
  onInsertInline: (glyph: string) => void;
  onDropStamp: (glyph: string) => void;
  onCloseDrawer?: () => void;
}

export const EmoticonsDrawer: React.FC<EmoticonsDrawerProps> = ({
  theme,
  fontLoaded,
  compact = false,
  onInsertInline,
  onDropStamp,
  onCloseDrawer,
}) => {
  const [activeTab, setActiveTab] = useState<VaultTabId>('happy');
  const [query, setQuery] = useState('');
  const [insertMode, setInsertMode] = useState<'inline' | 'stamp'>('inline');
  const [recentList, setRecentList] = useState<CustomEmoticon[]>([]);
  const [customList, setCustomList] = useState<CustomEmoticon[]>([]);
  const [comboInput, setComboInput] = useState('');
  const [toast, setToast] = useState<string | null>(null);

  const reloadLocalVault = () => {
    setRecentList(listRecentEmoticons(36));
    setCustomList(listCustomEmoticons());
  };

  useEffect(() => {
    reloadLocalVault();
  }, []);

  const flashToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 1600);
  };

  const handlePickGlyph = (glyph: string) => {
    recordEmoticonUse(glyph);
    reloadLocalVault();
    if (insertMode === 'stamp') {
      onDropStamp(glyph);
      flashToast(`Dropped stamp: ${glyph}`);
    } else {
      onInsertInline(glyph);
      flashToast(`Inserted: ${glyph}`);
    }
  };

  const handleSaveCombo = () => {
    const clean = comboInput.trim();
    if (!clean) return;
    saveCustomEmoticon(clean);
    setComboInput('');
    reloadLocalVault();
    setActiveTab('custom');
    flashToast(`Saved "${clean}" to Custom Vault ♡`);
  };

  const displayedItems: { id: string; glyph: string; removable?: boolean }[] = (() => {
    const q = query.trim().toLowerCase();
    if (q.length > 0) {
      const fromLib = searchEmoticons(q, 'all').map((g, i) => ({
        id: `search-${i}-${g}`,
        glyph: g,
      }));
      const fromCustom = customList
        .filter((c) => c.glyph_text.toLowerCase().includes(q))
        .map((c) => ({ id: c.id, glyph: c.glyph_text, removable: true }));
      return [...fromCustom, ...fromLib];
    }

    if (activeTab === 'recent') {
      return recentList.map((r) => ({ id: r.id, glyph: r.glyph_text }));
    }
    if (activeTab === 'custom') {
      return customList.map((c) => ({
        id: c.id,
        glyph: c.glyph_text,
        removable: true,
      }));
    }
    if (activeTab === 'all') {
      return searchEmoticons('', 'all').map((g, i) => ({
        id: `all-${i}-${g}`,
        glyph: g,
      }));
    }
    const cat = EMOTICON_LIBRARY.find((c) => c.id === activeTab);
    return (cat?.items ?? []).map((g, i) => ({
      id: `${activeTab}-${i}-${g}`,
      glyph: g,
    }));
  })();

  const chromeText = getChromeTextColor(theme);

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: theme.chromeBg,
          borderTopColor: theme.chromeOutline,
          maxHeight: compact ? 330 : undefined,
          flex: compact ? undefined : 1,
        },
      ]}
    >
      {/* Top Action Bar: Inline vs Stamp + Search */}
      <View style={styles.topRow}>
        <View style={{ flexDirection: 'row', gap: 4 }}>
          <BevelButton
            theme={theme}
            label="Inline Text"
            active={insertMode === 'inline'}
            fontLoaded={fontLoaded}
            bgColor={insertMode === 'inline' ? theme.accent : theme.chromeAltBg}
            textColor={
              insertMode === 'inline'
                ? theme.isTerminalStyle
                  ? '#0A0812'
                  : '#FFFFFF'
                : chromeText
            }
            fontSize={12}
            onPress={() => setInsertMode('inline')}
            style={styles.modeBtn}
          />
          <BevelButton
            theme={theme}
            label="✦ Free Stamp"
            active={insertMode === 'stamp'}
            fontLoaded={fontLoaded}
            bgColor={insertMode === 'stamp' ? theme.accent : theme.chromeAltBg}
            textColor={
              insertMode === 'stamp'
                ? theme.isTerminalStyle
                  ? '#0A0812'
                  : '#FFFFFF'
                : chromeText
            }
            fontSize={12}
            onPress={() => setInsertMode('stamp')}
            style={styles.modeBtn}
          />
        </View>

        {onCloseDrawer && (
          <BevelButton
            theme={theme}
            label="×"
            fontLoaded={fontLoaded}
            bgColor={theme.closeBtnBg}
            textColor={theme.closeBtnText}
            fontSize={12}
            onPress={onCloseDrawer}
            style={{ width: 28, height: 26, paddingHorizontal: 0, paddingVertical: 0 }}
          />
        )}
      </View>

      {/* Search Box */}
      <View style={styles.searchRow}>
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search kaomoji, stars, animals, borders..."
          placeholderTextColor={theme.paperMutedInk}
          style={[
            pixelFont(fontLoaded, 14),
            styles.searchInput,
            {
              backgroundColor: theme.paperBg,
              borderColor: theme.paperBorder,
              color: theme.paperInk,
              borderRadius: theme.buttonRadius,
            },
          ]}
        />
        {query.length > 0 && (
          <BevelButton
            theme={theme}
            label="Clear"
            fontLoaded={fontLoaded}
            fontSize={11}
            onPress={() => setQuery('')}
          />
        )}
      </View>

      {/* Classic Folder Tabs */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={{ maxHeight: 36 }}
        contentContainerStyle={styles.tabsRow}
      >
        {[
          { id: 'recent' as VaultTabId, label: `⏱ Recent (${recentList.length})` },
          { id: 'custom' as VaultTabId, label: `★ Custom (${customList.length})` },
          { id: 'all' as VaultTabId, label: 'All' },
          ...EMOTICON_LIBRARY.map((c) => ({
            id: c.id as VaultTabId,
            label: `${c.icon} ${c.label}`,
          })),
        ].map((tab) => {
          const active = activeTab === tab.id && query.trim().length === 0;
          return (
            <BevelButton
              key={tab.id}
              theme={theme}
              label={tab.label}
              active={active}
              fontLoaded={fontLoaded}
              bgColor={active ? theme.paperBg : theme.chromeAltBg}
              textColor={active ? theme.accent : chromeText}
              fontSize={12}
              onPress={() => {
                setQuery('');
                setActiveTab(tab.id);
              }}
              style={{ paddingHorizontal: 9, paddingVertical: 4 }}
            />
          );
        })}
      </ScrollView>

      {/* Custom Combo Builder (visible on Custom tab or full vault mode) */}
      {(activeTab === 'custom' || !compact) && (
        <View style={styles.comboBox}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ gap: 4, marginBottom: 4 }}
          >
            {COMBO_PREFIXES.map((p) => (
              <Pressable
                key={`pre-${p}`}
                onPress={() => setComboInput((prev) => `${p}${prev}`)}
                style={[
                  styles.miniPill,
                  { backgroundColor: theme.accentSoft, borderColor: theme.paperBorder },
                ]}
              >
                <Text style={{ color: theme.paperInk, fontSize: 12 }}>+{p.trim()}</Text>
              </Pressable>
            ))}
            {COMBO_SUFFIXES.map((s) => (
              <Pressable
                key={`suf-${s}`}
                onPress={() => setComboInput((prev) => `${prev}${s}`)}
                style={[
                  styles.miniPill,
                  { backgroundColor: theme.accentSoft, borderColor: theme.paperBorder },
                ]}
              >
                <Text style={{ color: theme.paperInk, fontSize: 12 }}>{s.trim()}+</Text>
              </Pressable>
            ))}
          </ScrollView>

          <View style={{ flexDirection: 'row', gap: 6 }}>
            <TextInput
              value={comboInput}
              onChangeText={setComboInput}
              placeholder="Build custom combo (e.g. ⋆｡°✩ (^_^) ✩°｡⋆)"
              placeholderTextColor={theme.paperMutedInk}
              style={[
                styles.searchInput,
                {
                  flex: 1,
                  backgroundColor: theme.paperBg,
                  borderColor: theme.paperBorder,
                  color: theme.paperInk,
                  fontSize: 13,
                },
              ]}
            />
            <BevelButton
              theme={theme}
              label="+ Save"
              fontLoaded={fontLoaded}
              bgColor={theme.accent}
              textColor={theme.isTerminalStyle ? '#0A0812' : '#FFFFFF'}
              fontSize={12}
              onPress={handleSaveCombo}
            />
          </View>
        </View>
      )}

      {toast && (
        <Text
          style={[
            pixelFont(fontLoaded, 12),
            { color: theme.accent, paddingHorizontal: 8, paddingBottom: 3 },
          ]}
        >
          ✓ {toast}
        </Text>
      )}

      {/* Emoticon Grid */}
      <BevelBox
        theme={theme}
        sunken
        style={{ flex: 1, minHeight: 130, marginHorizontal: 6, marginBottom: 6 }}
      >
        <ScrollView contentContainerStyle={styles.grid}>
          {displayedItems.length === 0 ? (
            <Text
              style={[
                pixelFont(fontLoaded, 15),
                { color: theme.paperMutedInk, padding: 16 },
              ]}
            >
              {activeTab === 'recent'
                ? 'Tap any emoticon to build your Recent shelf ^_^'
                : activeTab === 'custom'
                ? 'Save your own kaomoji combos above ★'
                : '404: No matching emoticons found'}
            </Text>
          ) : (
            displayedItems.map((item) => (
              <Pressable
                key={item.id}
                onPress={() => handlePickGlyph(item.glyph)}
                onLongPress={() => {
                  if (item.removable) {
                    deleteCustomEmoticon(item.id);
                    reloadLocalVault();
                    flashToast('Deleted custom combo.');
                  } else {
                    setComboInput((prev) => `${prev}${item.glyph}`);
                    flashToast('Added to Combo Builder!');
                  }
                }}
                style={({ pressed }) => [
                  styles.glyphChip,
                  {
                    backgroundColor: pressed ? theme.accent : theme.chromeAltBg,
                    borderColor: theme.paperBorder,
                    borderRadius: theme.buttonRadius,
                  },
                ]}
              >
                {({ pressed }) => (
                  <Text
                    style={{
                      color: pressed
                        ? theme.isTerminalStyle
                          ? '#0A0812'
                          : '#FFFFFF'
                        : theme.paperInk,
                      fontSize: 14,
                    }}
                  >
                    {item.glyph}
                  </Text>
                )}
              </Pressable>
            ))
          )}
        </ScrollView>
      </BevelBox>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderTopWidth: 2,
    paddingTop: 6,
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 8,
    marginBottom: 6,
  },
  modeBtn: {
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  searchRow: {
    flexDirection: 'row',
    paddingHorizontal: 8,
    marginBottom: 6,
    gap: 6,
    alignItems: 'center',
  },
  searchInput: {
    flex: 1,
    borderWidth: 1.5,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  tabsRow: {
    paddingHorizontal: 8,
    gap: 5,
    alignItems: 'center',
    marginBottom: 6,
  },
  comboBox: {
    paddingHorizontal: 8,
    paddingBottom: 6,
  },
  miniPill: {
    borderWidth: 1,
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 8,
    gap: 6,
  },
  glyphChip: {
    borderWidth: 1,
    paddingHorizontal: 9,
    paddingVertical: 6,
  },
});
