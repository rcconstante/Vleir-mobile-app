import * as LocalAuthentication from 'expo-local-authentication';
import type { ReactNode } from 'react';
import { AppState, Pressable, StyleSheet, Text, View } from 'react-native';
import { useEffect, useRef, useState } from 'react';

import { SymbolIcon } from '@/components/ui/symbol-icon';
import { useApp } from '@/context/app-provider';
import { colors } from '@/theme/colors';

export function PrivacyGuard({ children }: { children: ReactNode }) {
  const { settings } = useApp();
  const [covered, setCovered] = useState(false);
  const [locked, setLocked] = useState(settings.faceIdLock);
  const backgroundedAt = useRef<number | undefined>(undefined);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (next) => {
      if (next !== 'active') {
        backgroundedAt.current = Date.now();
        if (settings.protectAppSwitcher) setCovered(true);
        return;
      }
      setCovered(false);
      if (!settings.faceIdLock || backgroundedAt.current == null) return;
      const elapsed = Date.now() - backgroundedAt.current;
      const delay = {
        immediately: 0,
        'one-minute': 60_000,
        'five-minutes': 300_000,
        'fifteen-minutes': 900_000,
      }[settings.lockTimeout];
      if (elapsed >= delay) setLocked(true);
    });
    return () => subscription.remove();
  }, [settings.faceIdLock, settings.lockTimeout, settings.protectAppSwitcher]);

  const unlock = async () => {
    const result = await LocalAuthentication.authenticateAsync({
      promptMessage: 'Unlock Veilr',
      fallbackLabel: 'Use Passcode',
    });
    if (result.success) setLocked(false);
  };

  return (
    <View style={styles.root}>
      {children}
      {covered || (settings.faceIdLock && locked) ? (
        <View accessibilityViewIsModal style={styles.cover}>
          <SymbolIcon name="lock.shield.fill" size={52} tintColor={colors.primary} />
          <Text style={styles.title}>Veilr is protected</Text>
          <Text style={styles.message}>Private previews are hidden while the app is locked.</Text>
          {locked ? (
            <Pressable accessibilityRole="button" onPress={() => void unlock()} style={styles.unlock}>
              <SymbolIcon name="faceid" size={20} tintColor={colors.white} />
              <Text style={styles.unlockText}>Unlock with Face ID</Text>
            </Pressable>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  cover: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    zIndex: 100,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    padding: 28,
    backgroundColor: '#F8F4FF',
  },
  title: { color: colors.label, fontSize: 22, fontWeight: '800' },
  message: { color: colors.secondaryLabel, fontSize: 13, lineHeight: 19, textAlign: 'center' },
  unlock: {
    marginTop: 12,
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 18,
    borderRadius: 16,
    backgroundColor: colors.primaryDark,
  },
  unlockText: { color: colors.white, fontSize: 14, fontWeight: '800' },
});
