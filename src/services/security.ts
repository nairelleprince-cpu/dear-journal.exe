import { Platform } from 'react-native';
import * as Crypto from 'expo-crypto';
import * as SecureStore from 'expo-secure-store';
import * as LocalAuthentication from 'expo-local-authentication';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import * as DocumentPicker from 'expo-document-picker';
import {
  buildFullBackupPayload,
  computeEntryHeading,
  formatDateLong,
  restoreFromBackupPayload,
} from '../db/database';
import { FullBackupPayload, JournalEntry } from '../types/journal';

const PIN_HASH_KEY = 'dear_journal_exe_pin_hash_v1';
const PIN_SALT = 'C:\\Journal\\Y2K_SALT_2000';

// ============================================================================
// KEYSTORE PIN STORAGE (expo-secure-store + SHA-256)
// ============================================================================

async function hashPin(rawPin: string): Promise<string> {
  return Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    `${PIN_SALT}::${rawPin}`
  );
}

export async function savePinToKeystore(rawPin: string): Promise<void> {
  const hashed = await hashPin(rawPin);
  if (Platform.OS === 'web') {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(PIN_HASH_KEY, hashed);
    }
    return;
  }
  await SecureStore.setItemAsync(PIN_HASH_KEY, hashed);
}

export async function clearPinFromKeystore(): Promise<void> {
  if (Platform.OS === 'web') {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.removeItem(PIN_HASH_KEY);
    }
    return;
  }
  await SecureStore.deleteItemAsync(PIN_HASH_KEY);
}

export async function hasStoredPin(): Promise<boolean> {
  if (Platform.OS === 'web') {
    return Boolean(
      typeof window !== 'undefined' && window.localStorage?.getItem(PIN_HASH_KEY)
    );
  }
  const existing = await SecureStore.getItemAsync(PIN_HASH_KEY);
  return Boolean(existing);
}

export async function verifyPinAgainstKeystore(rawPin: string): Promise<boolean> {
  const incomingHash = await hashPin(rawPin);
  let stored: string | null = null;
  if (Platform.OS === 'web') {
    stored =
      typeof window !== 'undefined' ? window.localStorage?.getItem(PIN_HASH_KEY) : null;
  } else {
    stored = await SecureStore.getItemAsync(PIN_HASH_KEY);
  }
  if (!stored) return true;
  return stored === incomingHash;
}

// ============================================================================
// BIOMETRIC UNLOCK (Fingerprint / Face)
// ============================================================================

export async function isBiometricAvailable(): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  try {
    const hasHardware = await LocalAuthentication.hasHardwareAsync();
    const isEnrolled = await LocalAuthentication.isEnrolledAsync();
    return hasHardware && isEnrolled;
  } catch {
    return false;
  }
}

export async function promptBiometricUnlock(): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  try {
    const result = await LocalAuthentication.authenticateAsync({
      promptMessage: 'Unlock C:\\Journal',
      cancelLabel: 'Use PIN',
      disableDeviceFallback: true,
    });
    return result.success;
  } catch {
    return false;
  }
}

// ============================================================================
// SINGLE-FILE .JSON BACKUP EXPORT & IMPORT + PAGE TEXT EXPORT
// ============================================================================

export async function exportSingleFileBackup(): Promise<{
  ok: boolean;
  message: string;
}> {
  try {
    const payload = buildFullBackupPayload();
    const jsonString = JSON.stringify(payload, null, 2);
    const stamp = new Date().toISOString().slice(0, 10);
    const filename = `Dear_Journal_Backup_${stamp}.json`;

    if (Platform.OS === 'web') {
      return {
        ok: true,
        message: `Backup prepared (${payload.entries.length} entries). Use Android build to save .json file.`,
      };
    }

    const dir = FileSystem.cacheDirectory ?? FileSystem.documentDirectory;
    if (!dir) {
      return { ok: false, message: 'Device storage directory unavailable.' };
    }
    const fileUri = `${dir}${filename}`;
    await FileSystem.writeAsStringAsync(fileUri, jsonString, {
      encoding: FileSystem.EncodingType.UTF8,
    });

    const canShare = await Sharing.isAvailableAsync();
    if (canShare) {
      await Sharing.shareAsync(fileUri, {
        mimeType: 'application/json',
        dialogTitle: 'Export Dear Journal.exe Backup (.json)',
      });
    }

    return {
      ok: true,
      message: `Exported ${payload.entries.length} entries to ${filename}`,
    };
  } catch (err: any) {
    return {
      ok: false,
      message: err?.message || 'Backup export failed.',
    };
  }
}

export async function importSingleFileBackup(): Promise<{
  ok: boolean;
  message: string;
}> {
  try {
    const picked = await DocumentPicker.getDocumentAsync({
      type: ['application/json', 'text/plain', '*/*'],
      copyToCacheDirectory: true,
    });

    if (picked.canceled || !picked.assets || picked.assets.length === 0) {
      return { ok: false, message: 'Import canceled.' };
    }

    const uri = picked.assets[0].uri;
    const raw = await FileSystem.readAsStringAsync(uri, {
      encoding: FileSystem.EncodingType.UTF8,
    });
    const parsed = JSON.parse(raw) as FullBackupPayload;
    const stats = restoreFromBackupPayload(parsed);

    return {
      ok: true,
      message: `Restored ${stats.entriesCount} journal entries & ${stats.overlaysCount} stamps!`,
    };
  } catch (err: any) {
    return {
      ok: false,
      message: err?.message || 'Could not parse backup file.',
    };
  }
}

export async function exportEntryAsTextFile(entry: JournalEntry): Promise<{
  ok: boolean;
  message: string;
}> {
  try {
    const heading = computeEntryHeading(entry.title, entry.body_plain, entry.entry_date, 50);
    const content = [
      '╔══════════════════════════════════════╗',
      `  Dear Journal.exe — ${formatDateLong(entry.entry_date)}`,
      `  Heading: ${heading}`,
      `  Mood: ${entry.mood}`,
      '╚══════════════════════════════════════╝',
      '',
      entry.body_plain,
      '',
      `Saved from C:\\Journal\\${entry.entry_date}.jrn`,
    ].join('\n');

    const dir = FileSystem.cacheDirectory ?? FileSystem.documentDirectory;
    if (!dir) return { ok: false, message: 'Storage directory unavailable.' };
    const safeDate = entry.entry_date.replace(/[^0-9-]/g, '');
    const fileUri = `${dir}journal_${safeDate}.txt`;

    await FileSystem.writeAsStringAsync(fileUri, content, {
      encoding: FileSystem.EncodingType.UTF8,
    });

    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(fileUri, {
        mimeType: 'text/plain',
        dialogTitle: `Share ${heading}`,
      });
    }
    return { ok: true, message: `Exported journal_${safeDate}.txt` };
  } catch (err: any) {
    return { ok: false, message: err?.message || 'Text export failed.' };
  }
}
