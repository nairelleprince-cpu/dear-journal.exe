import React, { useEffect, useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleProp,
  StyleSheet,
  Text,
  TextStyle,
  View,
  ViewStyle,
} from 'react-native';
import {
  BORDER_FRAME_OPTIONS,
  PIXEL_FONT_NAME,
  resolveFontFamily,
  resolveFontSize,
  resolveTheme,
  ThemeTokens,
} from '../theme/tokens';
import {
  computeEntryHeading,
  countWords,
  formatDateCaption,
  formatDateLong,
  parseRichBlocks,
} from '../db/database';
import {
  BorderFrameStyleId,
  JournalEntry,
  TerminalInkId,
} from '../types/journal';

export function pixelFont(loaded: boolean, size: number): TextStyle {
  return {
    fontFamily: loaded ? PIXEL_FONT_NAME : 'monospace',
    fontSize: loaded ? size + 3 : size,
  };
}

// ============================================================================
// 3D PIXEL BEVEL BOX & BUTTON
// ============================================================================

interface BevelBoxProps {
  theme: ThemeTokens;
  sunken?: boolean;
  style?: StyleProp<ViewStyle>;
  children: React.ReactNode;
}

export const BevelBox: React.FC<BevelBoxProps> = ({
  theme,
  sunken = false,
  style,
  children,
}) => {
  const topLeft = sunken ? theme.chromeBorderDark : theme.chromeBorderLight;
  const bottomRight = sunken ? theme.chromeBorderLight : theme.chromeBorderDark;

  return (
    <View
      style={[
        {
          backgroundColor: sunken ? theme.paperBg : theme.chromeBg,
          borderTopWidth: 2,
          borderLeftWidth: 2,
          borderBottomWidth: 2,
          borderRightWidth: 2,
          borderTopColor: topLeft,
          borderLeftColor: topLeft,
          borderBottomColor: bottomRight,
          borderRightColor: bottomRight,
          borderRadius: theme.buttonRadius,
        },
        style,
      ]}
    >
      {children}
    </View>
  );
};

interface BevelButtonProps {
  theme: ThemeTokens;
  label: string;
  onPress: () => void;
  fontLoaded: boolean;
  active?: boolean;
  disabled?: boolean;
  bgColor?: string;
  textColor?: string;
  fontSize?: number;
  style?: StyleProp<ViewStyle>;
}

export const BevelButton: React.FC<BevelButtonProps> = ({
  theme,
  label,
  onPress,
  fontLoaded,
  active = false,
  disabled = false,
  bgColor,
  textColor,
  fontSize = 14,
  style,
}) => {
  const [pressed, setPressed] = useState(false);
  const isSunk = pressed || active;

  const topLeft = isSunk ? theme.chromeBorderDark : theme.chromeBorderLight;
  const bottomRight = isSunk ? theme.chromeBorderLight : theme.chromeBorderDark;

  const defaultTextColor = theme.isTerminalStyle
    ? theme.paperInk
    : theme.taskbarText;

  return (
    <Pressable
      disabled={disabled}
      onPress={onPress}
      onPressIn={() => setPressed(true)}
      onPressOut={() => setPressed(false)}
      style={[
        {
          backgroundColor: bgColor ?? theme.chromeBg,
          borderTopWidth: 2,
          borderLeftWidth: 2,
          borderBottomWidth: 2,
          borderRightWidth: 2,
          borderTopColor: topLeft,
          borderLeftColor: topLeft,
          borderBottomColor: bottomRight,
          borderRightColor: bottomRight,
          borderRadius: theme.buttonRadius,
          paddingHorizontal: 10,
          paddingVertical: 5,
          alignItems: 'center',
          justifyContent: 'center',
          opacity: disabled ? 0.5 : 1,
        },
        style,
      ]}
    >
      <Text
        numberOfLines={1}
        style={[
          pixelFont(fontLoaded, fontSize),
          {
            color: textColor ?? defaultTextColor,
            transform: isSunk ? [{ translateY: 1 }] : undefined,
          },
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
};

// ============================================================================
// RETRO OS WINDOW SHELL (Working [ - ] [ □ ] [ × ])
// ============================================================================

interface RetroWindowProps {
  theme: ThemeTokens;
  title: string;
  iconGlyph: string;
  fontLoaded: boolean;
  isMaximized: boolean;
  onMinimize: () => void;
  onToggleMaximize: () => void;
  onClose: () => void;
  children: React.ReactNode;
}

export const RetroWindow: React.FC<RetroWindowProps> = ({
  theme,
  title,
  iconGlyph,
  fontLoaded,
  isMaximized,
  onMinimize,
  onToggleMaximize,
  onClose,
  children,
}) => {
  return (
    <View
      style={[
        styles.windowOuter,
        {
          backgroundColor: theme.chromeBg,
          borderColor: theme.chromeOutline,
          borderRadius: isMaximized ? 0 : theme.windowRadius,
          marginHorizontal: isMaximized ? 0 : 8,
          marginTop: isMaximized ? 0 : 8,
          marginBottom: isMaximized ? 0 : 8,
        },
      ]}
    >
      <View
        style={{
          flex: 1,
          borderTopWidth: 2,
          borderLeftWidth: 2,
          borderBottomWidth: 2,
          borderRightWidth: 2,
          borderTopColor: theme.chromeBorderLight,
          borderLeftColor: theme.chromeBorderLight,
          borderBottomColor: theme.chromeBorderDark,
          borderRightColor: theme.chromeBorderDark,
          borderRadius: isMaximized ? 0 : Math.max(0, theme.windowRadius - 2),
          overflow: 'hidden',
        }}
      >
        {/* Title Bar */}
        <View
          style={[
            styles.titleBar,
            {
              backgroundColor: theme.titleBarBg,
              borderBottomWidth: 1,
              borderBottomColor: theme.chromeBorderDark,
            },
          ]}
        >
          {theme.useGlossSheen && (
            <View
              pointerEvents="none"
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                height: '48%',
                backgroundColor: 'rgba(255, 255, 255, 0.26)',
              }}
            />
          )}
          <View style={styles.titleLeft}>
            <Text
              style={[
                pixelFont(fontLoaded, 14),
                { color: theme.titleBarText, marginRight: 6 },
              ]}
            >
              {iconGlyph}
            </Text>
            <Text
              numberOfLines={1}
              style={[
                pixelFont(fontLoaded, 16),
                { color: theme.titleBarText, flexShrink: 1 },
              ]}
            >
              {title}
            </Text>
          </View>

          <View style={styles.windowControls}>
            <BevelButton
              theme={theme}
              label="_"
              onPress={onMinimize}
              fontLoaded={fontLoaded}
              bgColor={theme.controlBtnBg}
              textColor={theme.controlBtnText}
              fontSize={12}
              style={styles.ctrlBtn}
            />
            <BevelButton
              theme={theme}
              label="□"
              onPress={onToggleMaximize}
              fontLoaded={fontLoaded}
              bgColor={theme.controlBtnBg}
              textColor={theme.controlBtnText}
              fontSize={12}
              style={styles.ctrlBtn}
            />
            <BevelButton
              theme={theme}
              label="×"
              onPress={onClose}
              fontLoaded={fontLoaded}
              bgColor={theme.closeBtnBg}
              textColor={theme.closeBtnText}
              fontSize={13}
              style={styles.ctrlBtn}
            />
          </View>
        </View>

        {/* Window Content */}
        <View style={{ flex: 1 }}>{children}</View>
      </View>
    </View>
  );
};

// ============================================================================
// UNIFIED SPARKLE & BORDER FRAME WRAPPER (Pages, Tables, Shapes)
// ============================================================================

interface FramedSurfaceProps {
  frameStyle: BorderFrameStyleId;
  theme: ThemeTokens;
  accentColor?: string;
  style?: StyleProp<ViewStyle>;
  children: React.ReactNode;
}

export const FramedSurface: React.FC<FramedSurfaceProps> = ({
  frameStyle,
  theme,
  accentColor,
  style,
  children,
}) => {
  const color = accentColor ?? theme.accent;

  const getFrameStyles = (): ViewStyle => {
    switch (frameStyle) {
      case 'single':
        return { borderWidth: 1.5, borderColor: color };
      case 'double':
        return {
          borderWidth: 3,
          borderColor: color,
          padding: 2,
        };
      case 'dotted':
        return {
          borderWidth: 2,
          borderStyle: 'dotted',
          borderColor: color,
        };
      case 'bevel':
        return {
          borderTopWidth: 2,
          borderLeftWidth: 2,
          borderBottomWidth: 2,
          borderRightWidth: 2,
          borderTopColor: theme.chromeBorderLight,
          borderLeftColor: theme.chromeBorderLight,
          borderBottomColor: theme.chromeBorderDark,
          borderRightColor: theme.chromeBorderDark,
        };
      case 'corner_stars':
      case 'hearts':
      case 'sparkle_chain':
        return {
          borderWidth: 1.5,
          borderColor: color,
          borderStyle: frameStyle === 'sparkle_chain' ? 'dashed' : 'solid',
        };
      case 'none':
      default:
        return {};
    }
  };

  const ornament =
    frameStyle === 'corner_stars'
      ? '╔══✦══✦══╗'
      : frameStyle === 'hearts'
      ? '♡─♡─♡─♡─♡'
      : frameStyle === 'sparkle_chain'
      ? '⋆⋅☆⋅⋆⋅☆⋅⋆'
      : null;

  const bottomOrnament =
    frameStyle === 'corner_stars'
      ? '╚══✦══✦══╝'
      : ornament;

  return (
    <View style={[getFrameStyles(), style]}>
      {ornament && (
        <Text
          numberOfLines={1}
          style={{
            textAlign: 'center',
            color,
            fontSize: 12,
            letterSpacing: 2,
            paddingTop: 3,
          }}
        >
          {ornament}
        </Text>
      )}
      {frameStyle === 'double' ? (
        <View style={{ flex: 1, borderWidth: 1, borderColor: color }}>
          {children}
        </View>
      ) : (
        children
      )}
      {bottomOrnament && (
        <Text
          numberOfLines={1}
          style={{
            textAlign: 'center',
            color,
            fontSize: 12,
            letterSpacing: 2,
            paddingBottom: 3,
          }}
        >
          {bottomOrnament}
        </Text>
      )}
    </View>
  );
};

// ============================================================================
// UNIFIED BORDER & FRAME PICKER MODAL
// ============================================================================

interface BorderFramePickerModalProps {
  visible: boolean;
  title: string;
  current: BorderFrameStyleId;
  theme: ThemeTokens;
  fontLoaded: boolean;
  onSelect: (style: BorderFrameStyleId) => void;
  onClose: () => void;
}

export const BorderFramePickerModal: React.FC<BorderFramePickerModalProps> = ({
  visible,
  title,
  current,
  theme,
  fontLoaded,
  onSelect,
  onClose,
}) => {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.modalBackdrop} onPress={onClose}>
        <Pressable
          onPress={() => {}}
          style={[
            styles.dialogBox,
            {
              backgroundColor: theme.chromeBg,
              borderColor: theme.chromeOutline,
              borderRadius: theme.windowRadius,
            },
          ]}
        >
          <View style={[styles.titleBar, { backgroundColor: theme.titleBarBg }]}>
            <Text style={[pixelFont(fontLoaded, 15), { color: theme.titleBarText }]}>
              ✦ {title}
            </Text>
            <BevelButton
              theme={theme}
              label="×"
              onPress={onClose}
              fontLoaded={fontLoaded}
              bgColor={theme.closeBtnBg}
              textColor={theme.closeBtnText}
              fontSize={12}
              style={styles.ctrlBtn}
            />
          </View>

          <View style={{ padding: 12, gap: 8 }}>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
              {BORDER_FRAME_OPTIONS.map((opt) => {
                const selected = current === opt.id;
                return (
                  <Pressable
                    key={opt.id}
                    onPress={() => {
                      onSelect(opt.id);
                      onClose();
                    }}
                    style={{
                      width: '47%',
                      padding: 10,
                      borderWidth: selected ? 2.5 : 1.5,
                      borderColor: selected ? theme.accent : theme.paperBorder,
                      backgroundColor: selected ? theme.accentSoft : theme.paperBg,
                      borderRadius: theme.buttonRadius,
                      alignItems: 'center',
                    }}
                  >
                    <Text
                      style={{
                        color: theme.accent,
                        fontSize: 13,
                        fontFamily: 'monospace',
                        marginBottom: 4,
                      }}
                    >
                      {opt.preview}
                    </Text>
                    <Text
                      style={[
                        pixelFont(fontLoaded, 13),
                        { color: theme.paperInk },
                      ]}
                    >
                      {opt.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
};

// ============================================================================
// RETRO Y2K DATE PICKER MODAL (On-Page Date Selection & Backdating)
// ============================================================================

const MONTHS = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

function daysInMonth(year: number, monthIndex0: number): number {
  return new Date(year, monthIndex0 + 1, 0).getDate();
}

interface RetroDatePickerModalProps {
  visible: boolean;
  value: string;
  theme: ThemeTokens;
  fontLoaded: boolean;
  onSelect: (newDate: string) => void;
  onClose: () => void;
}

export const RetroDatePickerModal: React.FC<RetroDatePickerModalProps> = ({
  visible,
  value,
  theme,
  fontLoaded,
  onSelect,
  onClose,
}) => {
  const parsed = value.split('-').map(Number);
  const [year, setYear] = useState(parsed[0] || new Date().getFullYear());
  const [month, setMonth] = useState((parsed[1] || new Date().getMonth() + 1) - 1);
  const [day, setDay] = useState(parsed[2] || new Date().getDate());

  useEffect(() => {
    if (visible) {
      const p = value.split('-').map(Number);
      setYear(p[0] || new Date().getFullYear());
      setMonth((p[1] || new Date().getMonth() + 1) - 1);
      setDay(p[2] || new Date().getDate());
    }
  }, [visible, value]);

  const maxDays = daysInMonth(year, month);
  const safeDay = Math.min(day, maxDays);
  const firstWeekday = new Date(year, month, 1).getDay();

  const handleConfirm = (pickedDay: number) => {
    const formatted = `${year}-${String(month + 1).padStart(2, '0')}-${String(
      pickedDay
    ).padStart(2, '0')}`;
    onSelect(formatted);
    onClose();
  };

  const handleToday = () => {
    const now = new Date();
    const formatted = `${now.getFullYear()}-${String(
      now.getMonth() + 1
    ).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    onSelect(formatted);
    onClose();
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.modalBackdrop} onPress={onClose}>
        <Pressable
          onPress={() => {}}
          style={[
            styles.dialogBox,
            {
              backgroundColor: theme.chromeBg,
              borderColor: theme.chromeOutline,
              borderRadius: theme.windowRadius,
            },
          ]}
        >
          <View style={[styles.titleBar, { backgroundColor: theme.titleBarBg }]}>
            <Text style={[pixelFont(fontLoaded, 15), { color: theme.titleBarText }]}>
              📅 Select_Date.cpl
            </Text>
            <BevelButton
              theme={theme}
              label="×"
              onPress={onClose}
              fontLoaded={fontLoaded}
              bgColor={theme.closeBtnBg}
              textColor={theme.closeBtnText}
              fontSize={12}
              style={styles.ctrlBtn}
            />
          </View>

          <View style={{ padding: 12 }}>
            <View style={styles.dateNavRow}>
              <BevelButton
                theme={theme}
                label="<"
                onPress={() => {
                  if (month === 0) {
                    setMonth(11);
                    setYear((y) => y - 1);
                  } else {
                    setMonth((m) => m - 1);
                  }
                }}
                fontLoaded={fontLoaded}
                style={{ width: 34 }}
              />
              <Text
                style={[
                  pixelFont(fontLoaded, 18),
                  { color: theme.isTerminalStyle ? theme.paperInk : theme.taskbarText },
                ]}
              >
                {MONTHS[month]} {year}
              </Text>
              <BevelButton
                theme={theme}
                label=">"
                onPress={() => {
                  if (month === 11) {
                    setMonth(0);
                    setYear((y) => y + 1);
                  } else {
                    setMonth((m) => m + 1);
                  }
                }}
                fontLoaded={fontLoaded}
                style={{ width: 34 }}
              />
            </View>

            <View style={[styles.dateNavRow, { marginTop: 6, marginBottom: 8 }]}>
              <BevelButton
                theme={theme}
                label="« Year"
                onPress={() => setYear((y) => y - 1)}
                fontLoaded={fontLoaded}
                fontSize={12}
              />
              <BevelButton
                theme={theme}
                label="Today"
                onPress={handleToday}
                fontLoaded={fontLoaded}
                bgColor={theme.accent}
                textColor={theme.isTerminalStyle ? '#0A0812' : '#FFFFFF'}
                fontSize={12}
              />
              <BevelButton
                theme={theme}
                label="Year »"
                onPress={() => setYear((y) => y + 1)}
                fontLoaded={fontLoaded}
                fontSize={12}
              />
            </View>

            <BevelBox theme={theme} sunken style={{ padding: 8 }}>
              <View style={styles.weekHeader}>
                {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((w) => (
                  <Text
                    key={w}
                    style={[
                      pixelFont(fontLoaded, 12),
                      styles.dayCellText,
                      { color: theme.paperMutedInk },
                    ]}
                  >
                    {w}
                  </Text>
                ))}
              </View>

              <View style={styles.daysGrid}>
                {Array.from({ length: firstWeekday }).map((_, i) => (
                  <View key={`empty-${i}`} style={styles.dayCell} />
                ))}
                {Array.from({ length: maxDays }).map((_, i) => {
                  const dNum = i + 1;
                  const isSelected = dNum === safeDay;
                  return (
                    <Pressable
                      key={dNum}
                      onPress={() => {
                        setDay(dNum);
                        handleConfirm(dNum);
                      }}
                      style={[
                     
