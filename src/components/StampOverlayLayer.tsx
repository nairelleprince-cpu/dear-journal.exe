import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  PanResponder,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import {
  BorderFrameStyleId,
  EntryOverlay,
  LineStyleId,
  ShapeKindId,
} from '../types/journal';
import {
  BORDER_FRAME_OPTIONS,
  MS_PAINT_16_COLORS,
  ThemeTokens,
} from '../theme/tokens';
import {
  BevelButton,
  FramedContainer,
  getChromeTextColor,
  pixelFont,
} from './RetroPrimitives';

interface DraggableOverlayItemProps {
  overlay: EntryOverlay;
  isStampMode: boolean;
  isSelected: boolean;
  theme: ThemeTokens;
  onSelect: (id: string) => void;
  onCommitPosition: (id: string, x: number, y: number) => void;
}

const DraggableOverlayItem: React.FC<DraggableOverlayItemProps> = ({
  overlay,
  isStampMode,
  isSelected,
  theme,
  onSelect,
  onCommitPosition,
}) => {
  const pan = useRef(new Animated.ValueXY({ x: overlay.pos_x, y: overlay.pos_y })).current;
  const posRef = useRef({ x: overlay.pos_x, y: overlay.pos_y });
  const startRef = useRef({ x: overlay.pos_x, y: overlay.pos_y });
  const onSelectRef = useRef(onSelect);
  const onCommitRef = useRef(onCommitPosition);

  onSelectRef.current = onSelect;
  onCommitRef.current = onCommitPosition;

  useEffect(() => {
    posRef.current = { x: overlay.pos_x, y: overlay.pos_y };
    pan.setValue({ x: overlay.pos_x, y: overlay.pos_y });
  }, [overlay.pos_x, overlay.pos_y, pan]);

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => isStampMode,
        onMoveShouldSetPanResponder: (_, g) =>
          isStampMode && (Math.abs(g.dx) > 2 || Math.abs(g.dy) > 2),
        onPanResponderGrant: () => {
          onSelectRef.current(overlay.id);
          startRef.current = { ...posRef.current };
        },
        onPanResponderMove: (_, g) => {
          const nextX = Math.max(-20, Math.min(310, startRef.current.x + g.dx));
          const nextY = Math.max(-10, Math.min(540, startRef.current.y + g.dy));
          pan.setValue({ x: nextX, y: nextY });
        },
        onPanResponderRelease: (_, g) => {
          const nextX = Math.round(
            Math.max(-20, Math.min(310, startRef.current.x + g.dx))
          );
          const nextY = Math.round(
            Math.max(-10, Math.min(540, startRef.current.y + g.dy))
          );
          posRef.current = { x: nextX, y: nextY };
          onCommitRef.current(overlay.id, nextX, nextY);
        },
      }),
    [isStampMode, overlay.id, pan]
  );

  const renderGlyphVisual = () => {
    if (overlay.item_type === 'emoticon') {
      return (
        <FramedContainer
          frameStyle={overlay.border_style}
          theme={theme}
          accentColor={overlay.stroke_color}
          style={{
            backgroundColor:
              overlay.fill_color === 'transparent' ? 'transparent' : overlay.fill_color,
            paddingHorizontal: 6,
            paddingVertical: 3,
          }}
        >
          <Text
            style={{
              color: overlay.stroke_color,
              fontSize: 22,
              fontWeight: '700',
              textAlign: 'center',
            }}
          >
            {overlay.payload}
          </Text>
        </FramedContainer>
      );
    }

    if (overlay.item_type === 'line') {
      const kind = overlay.payload as LineStyleId;
      const w = Math.max(120, overlay.width);

      if (kind === 'sparkle' || kind === 'hearts') {
        const pattern =
          kind === 'sparkle'
            ? '⋆⋅☆⋅⋆⋅☆⋅⋆⋅☆⋅⋆⋅☆⋅⋆'
            : '♡─♡─♡─♡─♡─♡─♡─♡';
        return (
          <View style={{ width: w, paddingVertical: 6, alignItems: 'center' }}>
            <Text
              numberOfLines={1}
              style={{
                color: overlay.stroke_color,
                fontSize: 15,
                fontWeight: '700',
                letterSpacing: 1,
              }}
            >
              {pattern}
            </Text>
          </View>
        );
      }

      if (kind === 'double') {
        return (
          <View style={{ width: w, paddingVertical: 8, gap: 3 }}>
            <View style={{ height: 2, backgroundColor: overlay.stroke_color }} />
            <View style={{ height: 2, backgroundColor: overlay.stroke_color }} />
          </View>
        );
      }

      return (
        <View style={{ width: w, paddingVertical: 10 }}>
          <View
            style={{
              borderBottomWidth: 3,
              borderBottomColor: overlay.stroke_color,
              borderStyle:
                kind === 'dashed' ? 'dashed' : kind === 'dotted' ? 'dotted' : 'solid',
            }}
          />
        </View>
      );
    }

    // Shape items
    const shape = overlay.payload as ShapeKindId;
    const fill =
      overlay.fill_color === 'transparent' ? 'rgba(244, 114, 182, 0.16)' : overlay.fill_color;

    if (shape === 'star' || shape === 'heart') {
      const glyph = shape === 'star' ? '★' : '♥';
      return (
        <FramedContainer
          frameStyle={overlay.border_style}
          theme={theme}
          accentColor={overlay.stroke_color}
          style={{
            minWidth: 58,
            minHeight: 58,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor:
              overlay.fill_color === 'transparent' ? 'transparent' : overlay.fill_color,
          }}
        >
          <Text style={{ fontSize: 40, color: overlay.stroke_color }}>{glyph}</Text>
        </FramedContainer>
      );
    }

    const radius =
      shape === 'circle' ? 999 : shape === 'rounded' ? 14 : 0;

    return (
      <FramedContainer
        frameStyle={overlay.border_style}
        theme={theme}
        accentColor={overlay.stroke_color}
        style={{
          width: overlay.width,
          height: overlay.height,
          borderRadius: radius,
          borderWidth: overlay.border_style === 'none' ? 2.5 : 0,
          borderColor: overlay.stroke_color,
          backgroundColor: fill,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <View />
      </FramedContainer>
    );
  };

  const scaleX = overlay.scale * (overlay.flip_x ? -1 : 1);
  const scaleY = overlay.scale * (overlay.flip_y ? -1 : 1);

  return (
    <Animated.View
      {...panResponder.panHandlers}
      pointerEvents={isStampMode ? 'auto' : 'none'}
      style={[
        styles.overlayWrap,
        {
          zIndex: overlay.z_index,
          transform: [
            { translateX: pan.x },
            { translateY: pan.y },
            { rotate: `${overlay.rotation_deg}deg` },
            { scaleX },
            { scaleY },
          ],
          opacity: isStampMode ? 1 : 0.88,
          borderWidth: isStampMode && isSelected ? 1.5 : 0,
          borderStyle: 'dashed',
          borderColor: theme.accent,
        },
      ]}
    >
      <Pressable
        disabled={!isStampMode}
        onPress={() => onSelect(overlay.id)}
        style={{ padding: 2 }}
      >
        {renderGlyphVisual()}
      </Pressable>
    </Animated.View>
  );
};

// ============================================================================
// MAIN STAMP OVERLAY LAYER + FLOATING INSPECTOR CONTROLS
// ============================================================================

interface StampOverlayLayerProps {
  overlays: EntryOverlay[];
  isStampMode: boolean;
  selectedId: string | null;
  theme: ThemeTokens;
  fontLoaded: boolean;
  onSelect: (id: string | null) => void;
  onUpdateOverlay: (next: EntryOverlay) => void;
  onDeleteOverlay: (id: string) => void;
}

export const StampOverlayLayer: React.FC<StampOverlayLayerProps> = ({
  overlays,
  isStampMode,
  selectedId,
  theme,
  fontLoaded,
  onSelect,
  onUpdateOverlay,
  onDeleteOverlay,
}) => {
  const [subPanel, setSubPanel] = useState<'transform' | 'color' | 'border'>('transform');

  const selected = overlays.find((o) => o.id === selectedId) ?? null;

  const handleCommitPosition = (id: string, x: number, y: number) => {
    const target = overlays.find((o) => o.id === id);
    if (!target) return;
    onUpdateOverlay({ ...target, pos_x: x, pos_y: y });
  };

  const patchSelected = (patch: Partial<EntryOverlay>) => {
    if (!selected) return;
    onUpdateOverlay({ ...selected, ...patch });
  };

  return (
    <View
      pointerEvents={isStampMode ? 'box-none' : 'none'}
      style={StyleSheet.absoluteFill}
    >
      {/* Tap background in Stamp Mode to deselect */}
      {isStampMode && (
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={() => onSelect(null)}
        />
      )}

      {/* Render all floating overlays */}
      {overlays.map((ov) => (
        <DraggableOverlayItem
          key={ov.id}
          overlay={ov}
          isStampMode={isStampMode}
          isSelected={ov.id === selectedId}
          theme={theme}
          onSelect={(id) => onSelect(id)}
          onCommitPosition={handleCommitPosition}
        />
      ))}

      {/* Stamp Mode Selected Item Inspector Dock */}
      {isStampMode && selected && (
        <View
          style={[
            styles.inspectorDock,
            {
              backgroundColor: theme.chromeBg,
              borderColor: theme.chromeOutline,
              borderRadius: theme.windowRadius > 0 ? 8 : 0,
            },
          ]}
        >
          {/* Inspector Tabs */}
          <View style={styles.inspectorHeader}>
            <View style={{ flexDirection: 'row', gap: 4 }}>
              <BevelButton
                theme={theme}
                label="Move/Rot"
                active={subPanel === 'transform'}
                fontLoaded={fontLoaded}
                fontSize={11}
                onPress={() => setSubPanel('transform')}
                style={styles.miniTab}
              />
              <BevelButton
                theme={theme}
                label="Color"
                active={subPanel === 'color'}
                fontLoaded={fontLoaded}
                fontSize={11}
                onPress={() => setSubPanel('color')}
                style={styles.miniTab}
              />
              <BevelButton
                theme={theme}
                label="Frame"
                active={subPanel === 'border'}
                fontLoaded={fontLoaded}
                fontSize={11}
                onPress={() => setSubPanel('border')}
                style={styles.miniTab}
              />
            </View>
            <BevelButton
              theme={theme}
              label="🗑 Del"
              fontLoaded={fontLoaded}
              bgColor={theme.closeBtnBg}
              textColor={theme.closeBtnText}
              fontSize={11}
              onPress={() => {
                onDeleteOverlay(selected.id);
                onSelect(null);
              }}
              style={styles.miniTab}
            />
          </View>

          {subPanel === 'transform' && (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.toolRow}
            >
              <BevelButton
                theme={theme}
                label="Size -"
                fontLoaded={fontLoaded}
                fontSize={11}
                onPress={() =>
                  patchSelected({
                    scale: Math.max(0.45, Number((selected.scale - 0.15).toFixed(2))),
                  })
                }
              />
              <BevelButton
                theme={theme}
                label={`Size + (${Math.round(selected.scale * 100)}%)`}
                fontLoaded={fontLoaded}
                fontSize={11}
                onPress={() =>
                  patchSelected({
                    scale: Math.min(2.8, Number((selected.scale + 0.15).toFixed(2))),
                  })
                }
              />
              <BevelButton
                theme={theme}
                label="↺ -15°"
                fontLoaded={fontLoaded}
                fontSize={11}
                onPress={() => {
                  let deg = selected.rotation_deg - 15;
                  if (deg < -180) deg += 360;
                  patchSelected({ rotation_deg: deg });
                }}
              />
              <BevelButton
                theme={theme}
                label={`↻ +15° (${selected.rotation_deg}°)`}
                fontLoaded={fontLoaded}
                fontSize={11}
                onPress={() => {
                  let deg = selected.rotation_deg + 15;
                  if (deg > 180) deg -= 360;
                  patchSelected({ rotation_deg: deg });
                }}
              />
              <BevelButton
                theme={theme}
                label="⇄ Flip X"
                active={selected.flip_x}
                fontLoaded={fontLoaded}
                fontSize={11}
                onPress={() => patchSelected({ flip_x: !selected.flip_x })}
              />
              <BevelButton
                theme={theme}
                label="⇅ Flip Y"
                active={selected.flip_y}
                fontLoaded={fontLoaded}
                fontSize={11}
                onPress={() => patchSelected({ flip_y: !selected.flip_y })}
              />
              <BevelButton
                theme={theme}
                label="Layer +"
                fontLoaded={fontLoaded}
                fontSize={11}
                onPress={() => patchSelected({ z_index: selected.z_index + 1 })}
              />
              <BevelButton
                theme={theme}
                label="Layer -"
                fontLoaded={fontLoaded}
                fontSize={11}
                onPress={() =>
                  patchSelected({ z_index: Math.max(1, selected.z_index - 1) })
                }
              />
            </ScrollView>
          )}

          {subPanel === 'color' && (
            <View style={{ gap: 6, marginTop: 6 }}>
              <Text style={[pixelFont(fontLoaded, 11), { color: getChromeTextColor(theme) }]}>
                Ink / Stroke Color:
              </Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ gap: 5 }}
              >
                {MS_PAINT_16_COLORS.map((hex) => (
                  <Pressable
                    key={`stroke-${hex}`}
                    onPress={() => patchSelected({ stroke_color: hex })}
                    style={[
                      styles.swatch,
                      {
                        backgroundColor: hex,
                        borderColor:
                          selected.stroke_color === hex ? theme.accent : '#000',
                        borderWidth: selected.stroke_color === hex ? 2.5 : 1,
                      },
                    ]}
                  />
                ))}
              </ScrollView>

              <Text style={[pixelFont(fontLoaded, 11), { color: getChromeTextColor(theme) }]}>
                Fill Background:
              </Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ gap: 5, alignItems: 'center' }}
              >
                <BevelButton
                  theme={theme}
                  label="Clear"
                  fontLoaded={fontLoaded}
                  fontSize={10}
                  onPress={() => patchSelected({ fill_color: 'transparent' })}
                  style={{ paddingHorizontal: 6, paddingVertical: 3 }}
                />
                {['#FBCFE8', '#FEF08A', '#BBF7D0', '#BAE6FD', '#E9D5FF', '#FED7AA', '#1E1733'].map(
                  (hex) => (
                    <Pressable
                      key={`fill-${hex}`}
                      onPress={() => patchSelected({ fill_color: hex })}
                      style={[
                        styles.swatch,
                        {
                          backgroundColor: hex,
                          borderColor:
                            selected.fill_color === hex ? theme.accent : '#000',
                          borderWidth: selected.fill_color === hex ? 2.5 : 1,
                        },
                      ]}
                    />
                  )
                )}
              </ScrollView>
            </View>
          )}

          {subPanel === 'border' && (
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.toolRow}
            >
              {BORDER_FRAME_OPTIONS.map((opt) => (
                <BevelButton
                  key={opt.id}
                  theme={theme}
                  label={`${opt.preview} ${opt.label}`}
                  active={selected.border_style === opt.id}
                  fontLoaded={fontLoaded}
                  fontSize={11}
                  onPress={() =>
                    patchSelected({ border_style: opt.id as BorderFrameStyleId })
                  }
                />
              ))}
            </ScrollView>
          )}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  overlayWrap: {
    position: 'absolute',
    top: 0,
    left: 0,
  },
  inspectorDock: {
    position: 'absolute',
    bottom: 8,
    left: 8,
    right: 8,
    borderWidth: 2,
    padding: 8,
    zIndex: 90,
  },
  inspectorHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  miniTab: {
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  toolRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 7,
  },
  swatch: {
    width: 22,
    height: 22,
  },
});
