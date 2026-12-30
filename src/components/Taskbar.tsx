import React, { useEffect, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { MOOD_OPTIONS, ThemeTokens } from '../theme/tokens';
import { AuthSession, WindowId } from '../types/journal';
import { BevelButton, pixelFont } from './RetroPrimitives';

export interface OpenTabItem {
  id: WindowId;
  label: string;
  minimized: boolean;
}

interface TaskbarProps {
  theme: ThemeTokens;
  fontLoaded: boolean;
  startLabel: string;
  startMenuOpen: boolean;
  onToggleStartMenu: () => void;
  openTabs: OpenTabItem[];
  activeWindow: WindowId | null;
  onSelectTab: (id: WindowId) => void;
  cloudSession: AuthSession | null;
  onNewEntry: () => void;
  onOpenWindow: (id: WindowId) => void;
  onFilterMoodFromStart: (moodGlyph: string) => void;
  onOpenMemberLogin: () => void;
  onTriggerBackupExport: () => void;
  onShowAffirmation: () => void;
}

export const Taskbar: React.FC<TaskbarProps> = ({
  theme,
  fontLoaded,
  startLabel,
  startMenuOpen,
  onToggleStartMenu,
  openTabs,
  activeWindow,
  onSelectTab,
  cloudSession,
  onNewEntry,
  onOpenWindow,
  onFilterMoodFromStart,
  onOpenMemberLogin,
  onTriggerBackupExport,
  onShowAffirmation,
}) => {
  const [clock, setClock] = useState('');

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      const h = now.getHours();
      const m = String(now.getMinutes()).padStart(2, '0');
      const ampm = h >= 12 ? 'PM' : 'AM';
      const h12 = h % 12 === 0 ? 12 : h % 12;
      setClock(`${h12}:${m} ${ampm}`);
    };
    updateClock();
    const timer = setInterval(updateClock, 15000);
    return () => clearInterval(timer);
  }, []);

  const menuTextColor = theme.isTerminalStyle ? theme.paperInk : theme.paperInk;

  return (
    <View style={{ zIndex: 50 }}>
      {/* Start Popup Menu */}
      {startMenuOpen && (
        <View
          style={[
            styles.startMenu,
            {
              backgroundColor: theme.chromeBg,
              borderColor: theme.chromeOutline,
              borderRadius: theme.windowRadius > 0 ? 8 : 0,
            },
          ]}
        >
          <View style={[styles.startMenuBanner, { backgroundColor: theme.titleBarBg }]}>
            <Text style={[pixelFont(fontLoaded, 16), { color: theme.titleBarText }]}>
              ♡ Dear Journal.exe
            </Text>
            <Text style={[pixelFont(fontLoaded, 11), { color: theme.titleBarText }]}>
              {cloudSession ? `CLOUD: ${cloudSession.email}` : 'MODE: 100% LOCAL'}
            </Text>
          </View>

          <ScrollView style={{ maxHeight: 360 }}>
            {[
              { icon: '📝', label: 'New Journal Entry', action: onNewEntry },
              {
                icon: '📁',
                label: 'All Journals & Search (Explorer.exe)',
                action: () => onOpenWindow('explorer'),
              },
              {
                icon: '📖',
                label: 'Reader Mode (Flip Pages)',
                action: () => onOpenWindow('reader'),
              },
              {
                icon: '🪪',
                label: 'My Profile (Profile.exe)',
                action: () => onOpenWindow('profile'),
              },
              {
                icon: '☺',
                label: 'Emoticons & Unicode Vault',
                action: () => onOpenWindow('emoticons'),
              },
              {
                icon: '⚙️',
                label: 'Control Panel (Settings.cpl)',
                action: () => onOpenWindow('settings'),
              },
              {
                icon: '🗑️',
                label: 'Recycle_Bin',
                action: () => onOpenWindow('recycle_bin'),
              },
              {
                icon: '💾',
                label: 'Quick Backup Export (.json)',
                action: onTriggerBackupExport,
              },
              {
                icon: '🔑',
                label: cloudSession ? 'Member Account / Sync' : 'Member Login (Google)',
                action: onOpenMemberLogin,
              },
              {
                icon: '✨',
                label: 'Note to Self Reminder',
                action: onShowAffirmation,
              },
            ].map((item) => (
              <Pressable
                key={item.label}
                onPress={() => {
                  onToggleStartMenu();
                  item.action();
                }}
                style={({ pressed }) => [
                  styles.startMenuItem,
                  { backgroundColor: pressed ? theme.accent : 'transparent' },
                ]}
              >
                {({ pressed }) => (
                  <Text
                    style={[
                      pixelFont(fontLoaded, 15),
                      {
                        color: pressed
                          ? theme.isTerminalStyle
                            ? '#0A0812'
                            : '#FFFFFF'
                          : menuTextColor,
                      },
                    ]}
                  >
                    {item.icon}  {item.label}
                  </Text>
                )}
              </Pressable>
            ))}

            {/* Quick Mood Filter Strip inside Start Menu */}
            <View
              style={{
                borderTopWidth: 1,
                borderTopColor: theme.chromeBorderDark,
                padding: 8,
              }}
            >
              <Text
                style={[
                  pixelFont(fontLoaded, 12),
                  { color: theme.paperMutedInk, marginBottom: 6 },
                ]}
              >
                Quick Filter by Mood:
              </Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 5 }}>
                {MOOD_OPTIONS.map((m) => (
                  <Pressable
                    key={m.id}
                    onPress={() => {
                      onToggleStartMenu();
                      onFilterMoodFromStart(m.glyph);
                    }}
                    style={{
                      paddingHorizontal: 7,
                      paddingVertical: 3,
                      borderWidth: 1,
                      borderColor: theme.paperBorder,
                      backgroundColor: theme.paperBg,
                      borderRadius: theme.buttonRadius,
                    }}
                  >
                    <Text style={{ fontSize: 12, color: theme.paperInk }}>
                      {m.glyph}
                    </Text>
                  </Pressable>
                ))}
              </View>
            </View>
          </ScrollView>
        </View>
      )}

      {/* Persistent Bottom Taskbar */}
      <View
        style={[
          styles.bar,
          {
            backgroundColor: theme.taskbarBg,
            borderTopColor: theme.chromeBorderLight,
          },
        ]}
      >
        <BevelButton
          theme={theme}
          label={`❖ ${startLabel}`}
          onPress={onToggleStartMenu}
          fontLoaded={fontLoaded}
          active={startMenuOpen}
          bgColor={theme.startBtnBg}
          textColor={theme.startBtnText}
          fontSize={14}
          style={styles.startBtn}
        />

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.tabsScroll}
          contentContainerStyle={styles.tabsContent}
        >
          {openTabs.map((tab) => {
            const isActive = activeWindow === tab.id && !tab.minimized;
            return (
              <BevelButton
                key={tab.id}
                theme={theme}
                label={tab.label}
                onPress={() => onSelectTab(tab.id)}
                fontLoaded={fontLoaded}
                active={isActive}
                bgColor={isActive ? theme.chromeAltBg : theme.chromeBg}
                textColor={theme.isTerminalStyle ? theme.paperInk : '#111111'}
                fontSize={12}
                style={styles.tabBtn}
              />
            );
          })}
        </ScrollView>

        {/* System Tray: Dual-Monitor LOCAL/CLOUD badge + Pixel Clock */}
        <Pressable
          onPress={onOpenMemberLogin}
          style={[
            styles.tray,
            {
              borderTopColor: theme.chromeBorderDark,
              borderLeftColor: theme.chromeBorderDark,
              borderBottomColor: theme.chromeBorderLight,
              borderRightColor: theme.chromeBorderLight,
              backgroundColor: theme.chromeAltBg,
            },
          ]}
        >
          <Text
            style={[
              pixelFont(fontLoaded, 10),
              { color: theme.accent, marginRight: 5 },
            ]}
          >
            ▣ {cloudSession ? 'SYNC' : 'LOCAL'}
          </Text>
          <Text
            style={[
              pixelFont(fontLoaded, 12),
              { color: theme.isTerminalStyle ? theme.paperInk : '#111111' },
            ]}
          >
            {clock}
          </Text>
        </Pressable>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  bar: {
    height: 46,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 6,
    borderTopWidth: 2,
    gap: 6,
  },
  startBtn: {
    height: 34,
    paddingHorizontal: 10,
  },
  tabsScroll: {
    flex: 1,
  },
  tabsContent: {
    alignItems: 'center',
    gap: 4,
  },
  tabBtn: {
    height: 32,
    maxWidth: 130,
    paddingHorizontal: 8,
  },
  tray: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    paddingHorizontal: 6,
    height: 32,
  },
  startMenu: {
    position: 'absolute',
    bottom: 48,
    left: 6,
    width: 268,
    borderWidth: 2,
    overflow: 'hidden',
  },
  startMenuBanner: {
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  startMenuItem: {
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
});
