import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { WallpaperId } from '../types/journal';

interface WallpaperLayerProps {
  wallpaperId: WallpaperId;
  scanlinesEnabled: boolean;
}

export const WallpaperLayer: React.FC<WallpaperLayerProps> = ({
  wallpaperId,
  scanlinesEnabled,
}) => {
  const renderPattern = () => {
    switch (wallpaperId) {
      case 'pastel_clouds':
        return (
          <View style={[StyleSheet.absoluteFill, { backgroundColor: '#FFD6EC' }]}>
            <View style={{ flex: 1, backgroundColor: '#FBCFE8' }} />
            <View style={{ flex: 1, backgroundColor: '#F5D0FE' }} />
            <View style={{ flex: 1, backgroundColor: '#E0E7FF' }} />
            {/* Dreamy Y2K Planet Ring */}
            <View
              style={{
                position: 'absolute',
                top: 38,
                right: 28,
                width: 78,
                height: 78,
                borderRadius: 39,
                backgroundColor: 'rgba(216, 180, 254, 0.55)',
                borderWidth: 2,
                borderColor: 'rgba(255, 255, 255, 0.8)',
              }}
            />
            <View
              style={{
                position: 'absolute',
                top: 66,
                right: 10,
                width: 114,
                height: 22,
                borderRadius: 11,
                borderWidth: 2,
                borderColor: 'rgba(255, 255, 255, 0.85)',
                transform: [{ rotate: '-18deg' }],
              }}
            />
            {/* Soft Pixel Clouds */}
            <View style={[styles.cloud, { top: 74, left: 20, width: 116, height: 34 }]} />
            <View style={[styles.cloud, { top: 56, left: 44, width: 68, height: 34 }]} />
            <View style={[styles.cloud, { top: 185, right: 20, width: 138, height: 38 }]} />
            <View style={[styles.cloud, { top: 165, right: 54, width: 74, height: 36 }]} />
            <View style={[styles.cloud, { bottom: 135, left: 32, width: 150, height: 42 }]} />
            <View style={[styles.cloud, { bottom: 118, left: 72, width: 80, height: 34 }]} />
            <Text style={[styles.sparkle, { top: 122, right: 92, color: '#FFFFFF' }]}>✦</Text>
            <Text style={[styles.sparkle, { top: 252, left: 56, color: '#F472B6' }]}>⋆｡°✩</Text>
            <Text style={[styles.sparkle, { bottom: 200, right: 44, color: '#FFFFFF' }]}>✧</Text>
            <Text style={[styles.sparkle, { bottom: 92, right: 98, color: '#C084FC' }]}>♡</Text>
          </View>
        );

      case 'classic_teal_grid':
        return (
          <View style={[StyleSheet.absoluteFill, { backgroundColor: '#008080' }]}>
            {Array.from({ length: 28 }).map((_, i) => (
              <View
                key={`h-${i}`}
                style={{
                  position: 'absolute',
                  top: i * 32,
                  left: 0,
                  right: 0,
                  height: 1,
                  backgroundColor: 'rgba(255,255,255,0.13)',
                }}
              />
            ))}
            {Array.from({ length: 16 }).map((_, i) => (
              <View
                key={`v-${i}`}
                style={{
                  position: 'absolute',
                  left: i * 32,
                  top: 0,
                  bottom: 0,
                  width: 1,
                  backgroundColor: 'rgba(255,255,255,0.13)',
                }}
              />
            ))}
            <Text
              style={{
                position: 'absolute',
                bottom: 72,
                right: 18,
                color: 'rgba(255,255,255,0.22)',
                fontFamily: 'monospace',
                fontSize: 13,
              }}
            >
              Dear Journal OS 98
            </Text>
          </View>
        );

      case 'bliss_hills':
        return (
          <View style={[StyleSheet.absoluteFill, { backgroundColor: '#56B4F9' }]}>
            <View style={{ flex: 2, backgroundColor: '#2E8BE8' }} />
            <View style={{ flex: 2, backgroundColor: '#6DC1FA' }} />
            <View style={{ flex: 2, backgroundColor: '#B8E6FF' }} />
            {/* Soft Rainbow Arc */}
            <View
              style={{
                position: 'absolute',
                top: 110,
                left: 60,
                width: 260,
                height: 260,
                borderRadius: 130,
                borderWidth: 8,
                borderColor: 'rgba(255, 255, 255, 0.22)',
              }}
            />
            <View style={[styles.cloud, { top: 52, left: 32, width: 128, height: 34, opacity: 0.9 }]} />
            <View style={[styles.cloud, { top: 108, right: 28, width: 114, height: 30, opacity: 0.85 }]} />
            {/* Rolling Green Hills */}
            <View
              style={{
                position: 'absolute',
                bottom: -75,
                left: -95,
                width: 440,
                height: 300,
                borderRadius: 220,
                backgroundColor: '#63CA47',
              }}
            />
            <View
              style={{
                position: 'absolute',
                bottom: -105,
                right: -115,
                width: 440,
                height: 285,
                borderRadius: 220,
                backgroundColor: '#3B9E32',
              }}
            />
            <Text style={[styles.sparkle, { top: 78, right: 64, color: '#FFFBEB' }]}>✦ ✧</Text>
            <Text style={[styles.sparkle, { bottom: 112, left: 42, color: '#FEF08A', fontSize: 16 }]}>
              ✿   ✿
            </Text>
          </View>
        );

      case 'purple_wireframe':
        return (
          <View style={[StyleSheet.absoluteFill, { backgroundColor: '#120C1E' }]}>
            {Array.from({ length: 28 }).map((_, i) => (
              <View
                key={`ph-${i}`}
                style={{
                  position: 'absolute',
                  top: i * 30,
                  left: 0,
                  right: 0,
                  height: 1,
                  backgroundColor: 'rgba(168, 85, 247, 0.28)',
                }}
              />
            ))}
            {Array.from({ length: 16 }).map((_, i) => (
              <View
                key={`pv-${i}`}
                style={{
                  position: 'absolute',
                  left: i * 30,
                  top: 0,
                  bottom: 0,
                  width: 1,
                  backgroundColor: 'rgba(168, 85, 247, 0.28)',
                }}
              />
            ))}
            <Text style={[styles.sparkle, { top: 88, right: 42, color: '#E879F9' }]}>☆彡</Text>
            <Text style={[styles.sparkle, { top: 210, left: 26, color: '#C084FC' }]}>✦ ✧</Text>
            <Text style={[styles.sparkle, { bottom: 138, right: 58, color: '#F0ABFC' }]}>♡ ☾</Text>
          </View>
        );

      case 'midnight_led_stars':
        return (
          <View style={[StyleSheet.absoluteFill, { backgroundColor: '#0A0812' }]}>
            {/* Glowing Pixel Crescent Moon */}
            <Text
              style={{
                position: 'absolute',
                top: 46,
                right: 46,
                fontSize: 42,
                color: '#B8FF9E',
                opacity: 0.9,
              }}
            >
              ☾
            </Text>
            {[
              { top: 64, left: 48, char: '✦', color: '#B8A4E3' },
              { top: 112, right: 114, char: '·', color: '#7CFF6B' },
              { top: 184, left: 120, char: '✧', color: '#E9D5FF' },
              { top: 260, right: 86, char: '⋆', color: '#7CFF6B' },
              { top: 340, left: 38, char: '★', color: '#B8A4E3' },
              { bottom: 210, right: 48, char: '✦', color: '#FDE68A' },
              { bottom: 135, left: 95, char: '✧', color: '#7CFF6B' },
              { bottom: 280, left: 220, char: '⋆', color: '#FF79C6' },
            ].map((s, idx) => (
              <Text
                key={idx}
                style={{
                  position: 'absolute',
                  top: s.top,
                  bottom: s.bottom,
                  left: s.left,
                  right: s.right,
                  color: s.color,
                  fontSize: 18,
                  opacity: 0.85,
                }}
              >
                {s.char}
              </Text>
            ))}
          </View>
        );

      case 'aqua_gel_bubbles':
        return (
          <View style={[StyleSheet.absoluteFill, { backgroundColor: '#C4ECFF' }]}>
            <View style={{ flex: 1, backgroundColor: '#93C5FD' }} />
            <View style={{ flex: 1, backgroundColor: '#E0F2FE' }} />
            <View style={{ flex: 1, backgroundColor: '#FCE7F3' }} />
            {[
              { top: 64, left: 24, size: 88, color: 'rgba(244,114,182,0.28)' },
              { top: 146, right: 28, size: 118, color: 'rgba(56,189,248,0.28)' },
              { bottom: 168, left: 52, size: 96, color: 'rgba(192,132,252,0.28)' },
              { bottom: 92, right: 60, size: 70, color: 'rgba(255,255,255,0.58)' },
              { top: 280, left: 148, size: 54, color: 'rgba(255,255,255,0.45)' },
            ].map((b, i) => (
              <View
                key={i}
                style={{
                  position: 'absolute',
                  top: b.top,
                  bottom: b.bottom,
                  left: b.left,
                  right: b.right,
                  width: b.size,
                  height: b.size,
                  borderRadius: b.size / 2,
                  backgroundColor: b.color,
                  borderWidth: 2,
                  borderColor: 'rgba(255,255,255,0.82)',
                }}
              />
            ))}
          </View>
        );

      case 'lilac_checkerboard':
        return (
          <View
            style={[
              StyleSheet.absoluteFill,
              { backgroundColor: '#F3E8FF', flexDirection: 'row', flexWrap: 'wrap' },
            ]}
          >
            {Array.from({ length: 200 }).map((_, idx) => {
              const row = Math.floor(idx / 10);
              const col = idx % 10;
              const isAlt = (row + col) % 2 === 0;
              return (
                <View
                  key={idx}
                  style={{
                    width: '10%',
                    height: 44,
                    backgroundColor: isAlt ? '#E9D5FF' : '#FFF8FC',
                  }}
                />
              );
            })}
          </View>
        );

      case 'pixel_hearts':
        return (
          <View style={[StyleSheet.absoluteFill, { backgroundColor: '#FFE8F4' }]}>
            {Array.from({ length: 12 }).map((_, r) => (
              <View
                key={r}
                style={{
                  flexDirection: 'row',
                  justifyContent: 'space-around',
                  marginTop: 42,
                }}
              >
                {Array.from({ length: 6 }).map((__, c) => (
                  <Text
                    key={c}
                    style={{
                      color: (r + c) % 2 === 0 ? '#EC4899' : '#F9A8D4',
                      fontSize: 16,
                      opacity: 0.45,
                    }}
                  >
                    {(r + c) % 3 === 0 ? '♥' : '♡'}
                  </Text>
                ))}
              </View>
            ))}
          </View>
        );

      case 'terminal_matrix':
        return (
          <View style={[StyleSheet.absoluteFill, { backgroundColor: '#040D07' }]}>
            {Array.from({ length: 16 }).map((_, r) => (
              <Text
                key={r}
                numberOfLines={1}
                style={{
                  color: 'rgba(74, 222, 128, 0.18)',
                  fontFamily: 'monospace',
                  fontSize: 12,
                  letterSpacing: 5,
                  marginTop: 32,
                }}
              >
                010110 100101 001110 110010 010101 101100 011001
              </Text>
            ))}
          </View>
        );

      case 'vapor_sunset':
        return (
          <View style={[StyleSheet.absoluteFill, { backgroundColor: '#240B36' }]}>
            <View style={{ flex: 1, backgroundColor: '#FB923C' }} />
            <View style={{ flex: 1, backgroundColor: '#F472B6' }} />
            <View style={{ flex: 1, backgroundColor: '#A855F7' }} />
            <View style={{ flex: 1.6, backgroundColor: '#1E0B36' }} />
            {/* Retro Sun */}
            <View
              style={{
                position: 'absolute',
                top: 118,
                alignSelf: 'center',
                width: 152,
                height: 152,
                borderRadius: 76,
                backgroundColor: '#FDE047',
                opacity: 0.78,
              }}
            />
            {/* Pink Cyber Horizon Grid */}
            {Array.from({ length: 8 }).map((_, i) => (
              <View
                key={`vg-${i}`}
                style={{
                  position: 'absolute',
                  bottom: i * 28,
                  left: 0,
                  right: 0,
                  height: 1,
                  backgroundColor: 'rgba(244, 114, 182, 0.42)',
                }}
              />
            ))}
          </View>
        );
    }
  };

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {renderPattern()}
      {scanlinesEnabled && (
        <View style={StyleSheet.absoluteFill}>
          {Array.from({ length: 180 }).map((_, idx) => (
            <View
              key={idx}
              style={{
                height: 2,
                marginBottom: 3,
                backgroundColor: 'rgba(0, 0, 0, 0.14)',
              }}
            />
          ))}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  cloud: {
    position: 'absolute',
    backgroundColor: 'rgba(255, 255, 255, 0.78)',
    borderRadius: 20,
  },
  sparkle: {
    position: 'absolute',
    fontSize: 20,
    fontWeight: '700',
  },
});
