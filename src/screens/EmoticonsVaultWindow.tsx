import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { EmoticonsDrawer } from '../components/EmoticonsDrawer';
import {
  getChromeTextColor,
  pixelFont,
  RetroWindow,
} from '../components/RetroPrimitives';
import { ThemeTokens } from '../theme/tokens';

interface EmoticonsVaultWindowProps {
  theme: ThemeTokens;
  fontLoaded: boolean;
  isMaximized: boolean;
  onSendInlineToJournal: (glyph: string) => void;
  onSendStampToJournal: (glyph: string) => void;
  onMinimize: () => void;
  onToggleMaximize: () => void;
  onClose: () => void;
}

export const EmoticonsVaultWindow: React.FC<EmoticonsVaultWindowProps> = ({
  theme,
  fontLoaded,
  isMaximized,
  onSendInlineToJournal,
  onSendStampToJournal,
  onMinimize,
  onToggleMaximize,
  onClose,
}) => {
  return (
    <RetroWindow
      theme={theme}
      title="Emoticon & Unicode Vault — Emoticons.exe"
      iconGlyph="☺"
      fontLoaded={fontLoaded}
      isMaximized={isMaximized}
      onMinimize={onMinimize}
      onToggleMaximize={onToggleMaximize}
      onClose={onClose}
    >
      <View
        style={[
          styles.infoStrip,
          {
            backgroundColor: theme.chromeAltBg,
            borderBottomColor: theme.chromeBorderDark,
          },
        ]}
      >
        <Text
          style={[
            pixelFont(fontLoaded, 12),
            { color: getChromeTextColor(theme) },
          ]}
        >
          Tap to send to your journal · Hold any glyph to add to Combo Builder (Hold saved custom item to delete)
        </Text>
      </View>

      <EmoticonsDrawer
        theme={theme}
        fontLoaded={fontLoaded}
        compact={false}
        onInsertInline={onSendInlineToJournal}
        onDropStamp={onSendStampToJournal}
      />
    </RetroWindow>
  );
};

const styles = StyleSheet.create({
  infoStrip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderBottomWidth: 1,
  },
});
