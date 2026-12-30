import React, { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { isCloudConfigured } from '../config/auth';
import {
  signInWithGoogleCloud,
  signOutCloud,
  syncPendingEntriesWithCloud,
} from '../services/cloudSync';
import { ThemeTokens } from '../theme/tokens';
import { AuthSession } from '../types/journal';
import {
  BevelBox,
  BevelButton,
  getChromeTextColor,
  pixelFont,
} from './RetroPrimitives';

interface MemberLoginModalProps {
  visible: boolean;
  theme: ThemeTokens;
  fontLoaded: boolean;
  session: AuthSession | null;
  onSessionChange: (next: AuthSession | null) => void;
  onAfterSync: () => void;
  onClose: () => void;
}

export const MemberLoginModal: React.FC<MemberLoginModalProps> = ({
  visible,
  theme,
  fontLoaded,
  session,
  onSessionChange,
  onAfterSync,
  onClose,
}) => {
  const [busy, setBusy] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const configured = isCloudConfigured();
  const textCol = getChromeTextColor(theme);

  const handleGoogleSignIn = async () => {
    setBusy(true);
    setStatusMsg('Connecting to Supabase OAuth...');
    const res = await signInWithGoogleCloud();
    setBusy(false);
    setStatusMsg(res.message);
    if (res.ok && res.session) {
      onSessionChange(res.session);
      onAfterSync();
    }
  };

  const handleSyncNow = async () => {
    if (!session) return;
    setBusy(true);
    setStatusMsg('Syncing pending entries with Supabase...');
    const res = await syncPendingEntriesWithCloud(session);
    setBusy(false);
    setStatusMsg(res.message);
    if (res.ok) onAfterSync();
  };

  const handleSignOut = async () => {
    await signOutCloud();
    onSessionChange(null);
    setStatusMsg('Signed out. Your local SQLite journals stay untouched on device.');
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable
          onPress={() => {}}
          style={[
            styles.dialog,
            {
              backgroundColor: theme.chromeBg,
              borderColor: theme.chromeOutline,
              borderRadius: theme.windowRadius,
            },
          ]}
        >
          <View style={[styles.titleBar, { backgroundColor: theme.titleBarBg }]}>
            <Text style={[pixelFont(fontLoaded, 16), { color: theme.titleBarText }]}>
              🌐 MEMBER LOGIN — Dear Journal.exe
            </Text>
            <BevelButton
              theme={theme}
              label="×"
              onPress={onClose}
              fontLoaded={fontLoaded}
              bgColor={theme.closeBtnBg}
              textColor={theme.closeBtnText}
              fontSize={12}
              style={{ minWidth: 24, height: 24, paddingHorizontal: 4, paddingVertical: 0 }}
            />
          </View>

          <View style={{ padding: 14, gap: 10 }}>
            <BevelBox theme={theme} sunken style={{ padding: 10 }}>
              <Text style={[pixelFont(fontLoaded, 14), { color: theme.accent }]}>
                STATUS: {session ? 'ONLINE · CLOUD SYNC READY' : '100% LOCAL OFFLINE'}
              </Text>
              <Text style={[pixelFont(fontLoaded, 13), { color: theme.paperInk, marginTop: 4 }]}>
                {session
                  ? `Signed in as ${session.email}`
                  : 'All your entries are saved safely in on-device SQLite with zero internet required.'}
              </Text>
              {!configured && !session && (
                <Text
                  style={[
                    pixelFont(fontLoaded, 12),
                    { color: theme.paperMutedInk, marginTop: 6 },
                  ]}
                >
                  Tip: Paste your free Supabase URL & Anon Key into src/config/auth.ts to activate Google Sign-In.
                </Text>
              )}
            </BevelBox>

            {statusMsg && (
              <Text style={[pixelFont(fontLoaded, 13), { color: textCol }]}>
                {'>'} {statusMsg}
              </Text>
            )}

            {session ? (
              <View style={{ gap: 8 }}>
                <BevelButton
                  theme={theme}
                  label={busy ? 'Syncing...' : '⇅ Sync Now (Push & Pull)'}
                  disabled={busy}
                  fontLoaded={fontLoaded}
                  bgColor={theme.accent}
                  textColor={theme.isTerminalStyle ? '#0A0812' : '#FFFFFF'}
                  onPress={handleSyncNow}
                  style={{ paddingVertical: 8 }}
                />
                <BevelButton
                  theme={theme}
                  label="Sign Out (Keep Local Data)"
                  disabled={busy}
                  fontLoaded={fontLoaded}
                  onPress={handleSignOut}
                  style={{ paddingVertical: 7 }}
                />
              </View>
            ) : (
              <View style={{ gap: 8 }}>
                <BevelButton
                  theme={theme}
                  label={busy ? 'Opening Google...' : 'G  Sign in with Google (Supabase)'}
                  disabled={busy}
                  fontLoaded={fontLoaded}
                  bgColor={theme.accent}
                  textColor={theme.isTerminalStyle ? '#0A0812' : '#FFFFFF'}
                  onPress={handleGoogleSignIn}
                  style={{ paddingVertical: 9 }}
                />
                <BevelButton
                  theme={theme}
                  label="Continue Offline (Local SQLite) ♡"
                  disabled={busy}
                  fontLoaded={fontLoaded}
                  onPress={onClose}
                  style={{ paddingVertical: 8 }}
                />
              </View>
            )}
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(10, 6, 18, 0.62)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 16,
  },
  dialog: {
    width: '100%',
    maxWidth: 350,
    borderWidth: 2,
    overflow: 'hidden',
  },
  titleBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
});
