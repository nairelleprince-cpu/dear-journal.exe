import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { AnimationStyleId } from '../types/journal';
import { PIXEL_FONT_NAME, ThemeTokens } from '../theme/tokens';

interface BootOverlayProps {
  visible: boolean;
  styleId: AnimationStyleId;
  theme: ThemeTokens;
  fontLoaded: boolean;
  onFinish: () => void;
}

export const BootOverlay: React.FC<BootOverlayProps> = ({
  visible,
  styleId,
  theme,
  fontLoaded,
  onFinish,
}) => {
  const progress = useRef(new Animated.Value(0)).current;
  const fadeOut = useRef(new Animated.Value(1)).current;
  const [stepCount, setStepCount] = useState(1);

  const fontStyle = {
    fontFamily: fontLoaded ? PIXEL_FONT_NAME : 'monospace',
  };

  useEffect(() => {
    if (!visible) return;
    if (styleId === 'instant') {
      onFinish();
      return;
    }

    progress.setValue(0);
    fadeOut.setValue(1);
    setStepCount(1);

    const stepInterval = setInterval(() => {
      setStepCount((c) => Math.min(c + 1, 6));
    }, 145);

    const mainAnim = Animated.timing(progress, {
      toValue: 1,
      duration: 980,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    });

    const exitAnim = Animated.timing(fadeOut, {
      toValue: 0,
      duration: 200,
      useNativeDriver: true,
    });

    const seq = Animated.sequence([mainAnim, exitAnim]);
    seq.start(({ finished }) => {
      clearInterval(stepInterval);
      if (finished) onFinish();
    });

    return () => {
      clearInterval(stepInterval);
      seq.stop();
    };
  }, [visible, styleId]);

  if (!visible || styleId === 'instant') return null;

  const renderContent = () => {
    switch (styleId) {
      // Theme 4 Default: Pop-Up Gel Bubbles
      case 'pop_up_bubbles': {
        const popups = [
          { title: 'diary.exe', msg: 'Loading feelings... ♡', top: 150, left: 26, bg: '#FFD6EB' },
          { title: 'sparkles.dll', msg: 'Applying pastel gloss ✦', top: 235, right: 24, bg: '#E9D5FF' },
          { title: 'Dear Journal.exe', msg: 'Opening C:\\Journal ^_^', top: 325, left: 42, bg: '#BAE6FD' },
        ];
        return (
          <View style={[StyleSheet.absoluteFill, { backgroundColor: '#FCE7F3' }]}>
            <Text style={[styles.cornerSparkle, { top: 80, left: 32, color: '#F472B6' }]}>
              ✦ ⋆｡°✩
            </Text>
            <Text style={[styles.cornerSparkle, { bottom: 110, right: 32, color: '#A855F7' }]}>
              ♡ ✧ ☆彡
            </Text>
            {popups.slice(0, Math.min(stepCount, 3)).map((p, idx) => (
              <Animated.View
                key={p.title}
                style={[
                  styles.gelBubbleDialog,
                  {
                    top: p.top,
                    left: p.left,
                    right: p.right,
                    backgroundColor: p.bg,
                    borderColor: '#9D174D',
                    transform: [
                      {
                        scale: progress.interpolate({
                          inputRange: [0, 0.4 + idx * 0.2, 1],
                          outputRange: [0.85, 1.03, 1],
                          extrapolate: 'clamp',
                        }),
                      },
                    ],
                  },
                ]}
              >
                <View style={styles.gelTitleBar}>
                  <Text style={[fontStyle, { color: '#FFFFFF', fontSize: 16 }]}>
                    ♡ {p.title}
                  </Text>
                  <Text style={[fontStyle, { color: '#FFFFFF', fontSize: 15 }]}>
                    _ □ ×
                  </Text>
                </View>
                <Text style={[fontStyle, { color: '#500724', fontSize: 19, padding: 12 }]}>
                  {p.msg}
                </Text>
              </Animated.View>
            ))}
          </View>
        );
      }

      // Theme 1 Default: Error-Cascade Trail
      case 'error_cascade': {
        const count = Math.min(stepCount + 1, 6);
        return (
          <View style={[StyleSheet.absoluteFill, { backgroundColor: '#008080' }]}>
            {Array.from({ length: count }).map((_, i) => (
              <View
                key={i}
                style={[
                  styles.cascadeBox,
                  {
                    top: 130 + i * 28,
                    left: 24 + i * 22,
                  },
                ]}
              >
                <View style={styles.cascadeTitleBar}>
                  <Text style={[fontStyle, { color: '#FFFFFF', fontSize: 16 }]}>
                    {i === count - 1 ? 'Dear Journal.exe' : 'Loading...'}
                  </Text>
                  <View style={styles.cascadeX}>
                    <Text style={[fontStyle, { color: '#000', fontSize: 14 }]}>×</Text>
                  </View>
                </View>
                <View style={{ padding: 14 }}>
                  <Text style={[fontStyle, { color: '#000000', fontSize: 18 }]}>
                    {i === count - 1
                      ? 'Please Wait... C:\\Journal Ready!'
                      : 'Initializing memories.dll...'}
                  </Text>
                </View>
              </View>
            ))}
          </View>
        );
      }

      // Theme 2 Default: XP Scrolling Progress Bar
      case 'xp_progress': {
        const slideX = progress.interpolate({
          inputRange: [0, 1],
          outputRange: [-60, 210],
        });
        return (
          <View
            style={[
              StyleSheet.absoluteFill,
              {
                backgroundColor: '#08183A',
                alignItems: 'center',
                justifyContent: 'center',
                padding: 24,
              },
            ]}
          >
            <Text style={[fontStyle, { color: '#93C5FD', fontSize: 18, marginBottom: 4 }]}>
              Dreamy OS 2001
            </Text>
            <Text style={[fontStyle, { color: '#FFFFFF', fontSize: 34, marginBottom: 24 }]}>
              Dear Journal.exe
            </Text>
            <View style={styles.xpTrack}>
              <Animated.View
                style={[styles.xpBlocks, { transform: [{ translateX: slideX }] }]}
              >
                <View style={styles.xpCell} />
                <View style={styles.xpCell} />
                <View style={styles.xpCell} />
              </Animated.View>
            </View>
            <Text style={[fontStyle, { color: '#BFDBFE', fontSize: 16, marginTop: 18 }]}>
              Welcome back to your desktop ✦
            </Text>
          </View>
        );
      }

      // Theme 3 Default: BIOS / Wireframe Scan
      case 'bios_scan': {
        const scanY = progress.interpolate({
          inputRange: [0, 1],
          outputRange: [0, 620],
        });
        return (
          <View
            style={[
              StyleSheet.absoluteFill,
              { backgroundColor: '#120C1E', padding: 24, justifyContent: 'center' },
            ]}
          >
            <Animated.View
              style={[
                styles.laserLine,
                { transform: [{ translateY: scanY }] },
              ]}
            />
            <View style={styles.biosBox}>
              <View style={{ backgroundColor: '#7E22CE', padding: 6 }}>
                <Text style={[fontStyle, { color: '#FFFFFF', fontSize: 17 }]}>
                  CONNECTION ESTABLISHED :)
                </Text>
              </View>
              <View style={{ padding: 14, gap: 6 }}>
                <Text style={[fontStyle, { color: '#E9D5FF', fontSize: 17 }]}>
                  BIOS CHECK · MEM: 64MB OK
                </Text>
                <Text style={[fontStyle, { color: '#F0ABFC', fontSize: 17 }]}>
                  LOADING DEAR_JOURNAL.EXE... {Math.min(stepCount * 17, 99)}%
                </Text>
                <Text style={[fontStyle, { color: '#C084FC', fontSize: 16 }]}>
                  WELCOME 2 DA YEAR 2000! ☆彡
                </Text>
              </View>
            </View>
          </View>
        );
      }

      // Theme 5 Default: Hacker Binary Rain
      case 'binary_rain': {
        const ink = theme.isTerminalStyle ? theme.paperInk : '#7CFF6B';
        return (
          <View
            style={[
              StyleSheet.absoluteFill,
              { backgroundColor: '#0A0812', padding: 20, justifyContent: 'center' },
            ]}
          >
            {Array.from({ length: 8 }).map((_, idx) => (
              <Text
                key={idx}
                numberOfLines={1}
                style={[
                  fontStyle,
                  {
                    color: ink,
                    opacity: idx < stepCount + 2 ? 0.35 : 0.08,
                    fontSize: 16,
                    letterSpacing: 3,
                  },
                ]}
              >
                01001101 10110010 01101001 11010100 00101110
              </Text>
            ))}
            <View
              style={{
                borderWidth: 2,
                borderColor: '#B8A4E3',
                backgroundColor: '#120E21',
                padding: 16,
                marginVertical: 16,
              }}
            >
              <Text style={[fontStyle, { color: '#B8A4E3', fontSize: 16 }]}>
                NIGHT_RITUALS.SYS · OK
              </Text>
              <Text style={[fontStyle, { color: ink, fontSize: 22, marginTop: 6 }]}>
                {'>'} ACCESS GRANTED
              </Text>
              <Text style={[fontStyle, { color: ink, fontSize: 20, marginTop: 2 }]}>
                {'>'} C:\JOURNAL\DEAR_JOURNAL.EXE _
              </Text>
            </View>
          </View>
        );
      }

      default:
        return null;
    }
  };

  return (
    <Animated.View style={[styles.overlay, { opacity: fadeOut }]}>
      <Pressable style={StyleSheet.absoluteFill} onPress={onFinish}>
        {renderContent()}
        <View style={styles.skipBadge}>
          <Text style={[fontStyle, { color: '#FFFFFF', fontSize: 15 }]}>
            [ Tap anywhere to skip ]
          </Text>
        </View>
      </Pressable>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 999,
  },
  skipBadge: {
    position: 'absolute',
    bottom: 28,
    alignSelf: 'center',
    backgroundColor: 'rgba(0,0,0,0.55)',
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.45)',
  },
  cornerSparkle: {
    position: 'absolute',
    fontSize: 24,
    fontWeight: '700',
  },
  gelBubbleDialog: {
    position: 'absolute',
    width: 265,
    borderWidth: 2,
    borderRadius: 10,
    overflow: 'hidden',
  },
  gelTitleBar: {
    backgroundColor: '#F472B6',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  cascadeBox: {
    position: 'absolute',
    width: 250,
    backgroundColor: '#C0C0C0',
    borderTopWidth: 2,
    borderLeftWidth: 2,
    borderBottomWidth: 2,
    borderRightWidth: 2,
    borderTopColor: '#FFFFFF',
    borderLeftColor: '#FFFFFF',
    borderBottomColor: '#404040',
    borderRightColor: '#404040',
  },
  cascadeTitleBar: {
    backgroundColor: '#000080',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  cascadeX: {
    width: 18,
    height: 18,
    backgroundColor: '#C0C0C0',
    alignItems: 'center',
    justifyContent: 'center',
  },
  xpTrack: {
    width: 220,
    height: 22,
    borderWidth: 2,
    borderColor: '#60A5FA',
    borderRadius: 6,
    backgroundColor: '#0F172A',
    overflow: 'hidden',
    justifyContent: 'center',
  },
  xpBlocks: {
    flexDirection: 'row',
    gap: 4,
  },
  xpCell: {
    width: 16,
    height: 14,
    borderRadius: 3,
    backgroundColor: '#3B82F6',
  },
  laserLine: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 3,
    backgroundColor: '#E879F9',
    opacity: 0.85,
  },
  biosBox: {
    borderWidth: 2,
    borderColor: '#A855F7',
    backgroundColor: '#1E1433',
  },
});
