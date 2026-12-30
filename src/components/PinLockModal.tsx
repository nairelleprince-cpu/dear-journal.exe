import React, { useEffect, useState } from 'react';
import { Modal, StyleSheet, Text, TextInput, View } from 'react-native';
import {
  isBiometricAvailable,
  promptBiometricUnlock,
  verifyPinAgainstKeystore,
} from '../services/security';
import { ThemeTokens } from '../theme/tokens';
import { BevelBox, BevelButton, pixelFont } from './RetroPrimitives';

interface PinLockModalProps {
  visible: boolean;
  biometricEnabled: boolean;
  theme: ThemeTokens;
  fontLoaded: boolean;
  onUnlock: () => void;
}

export const PinLockModal: React.FC<PinLockModalProps> = ({
  visible,
  biometricEnabled,
  theme,
  fontLoaded,
  onUnlock,
}) => {
  const [pin, setPin] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [bioSupported, setBioSupported] = useState(false);

  useEffect(() => {
    if (!visible) {
      setPin('');
      setErrorMsg('');
      return;
    }

    let mounted = true;
    (async () => {
      const avail = await isBiometricAvailable();
      if (!mounted) return;
      setBioSupported(avail && biometricEnabled);
      if (avail && biometricEnabled) {
        const ok = await promptBiometricUnlock();
        if (ok && mounted) onUnlock();
      }
    })();

    return () => {
      mounted = false;
    };
  }, [visible, biometricEnabled]);

  const handleSubmit = async () => {
    const valid = await verifyPinAgainstKeystore(pin);
    if (valid) {
      setPin('');
      setErrorMsg('');
      onUnlock();
    } else {
      setErrorMsg('ERR 403: Wrong password. Brain not found.');
      setPin('');
    }
  };

  const handleBioTap = async () => {
    const ok = await promptBiometricUnlock();
    if (ok) {
      onUnlock();
    } else {
      setErrorMsg('Biometric check canceled — enter your PIN.');
    }
  };

  return (
    <Modal visible={visible} transparent={false} animationType="fade">
      <View
        style={[
          styles.backdrop,
          { backgroundColor: theme.isTerminalStyle ? '#0A0812' : '#1E152A' },
        ]}
      >
        <View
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
              🔒 Unlock C:\Journal
            </Text>
          </View>

          <View style={{ padding: 16, gap: 12 }}>
            <Text style={[pixelFont(fontLoaded, 16), { color: theme.paperInk }]}>
              Enter password to unlock C:\Journal
            </Text>

            <BevelBox theme={theme} sunken style={{ paddingHorizontal: 10, paddingVertical: 6 }}>
              <TextInput
                value={pin}
                onChangeText={(t) => {
                  setPin(t);
                  if (errorMsg) setErrorMsg('');
                }}
                secureTextEntry
                keyboardType="number-pad"
                maxLength={12}
                placeholder="••••"
                placeholderTextColor={theme.paperMutedInk}
                onSubmitEditing={handleSubmit}
                style={[
                  pixelFont(fontLoaded, 22),
                  { color: theme.paperInk, letterSpacing: 6, textAlign: 'center' },
                ]}
              />
            </BevelBox>

            {Boolean(errorMsg) && (
              <Text style={[pixelFont(fontLoaded, 13), { color: '#EF4444' }]}>
                ⚠ {errorMsg}
              </Text>
            )}

            <View style={{ flexDirection: 'row', gap: 8 }}>
              {bioSupported && (
                <BevelButton
                  theme={theme}
                  label="☝ Biometric"
                  onPress={handleBioTap}
                  fontLoaded={fontLoaded}
                  style={{ flex: 1 }}
                />
              )}
              <BevelButton
                theme={theme}
                label="Unlock →"
                onPress={handleSubmit}
                fontLoaded={fontLoaded}
                bgColor={theme.accent}
                textColor={theme.isTerminalStyle ? '#0A0812' : '#FFFFFF'}
                style={{ flex: 1.4 }}
              />
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  dialog: {
    width: '100%',
    maxWidth: 330,
    borderWidth: 2,
    overflow: 'hidden',
  },
  titleBar: {
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
});
