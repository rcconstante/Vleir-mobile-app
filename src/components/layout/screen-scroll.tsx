import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { tokens } from '@/theme/tokens';

type ScreenScrollProps = {
  children: ReactNode;
  tab?: boolean;
  gap?: number;
};

export function ScreenScroll({ children, tab = false, gap = 16 }: ScreenScrollProps) {
  const insets = useSafeAreaInsets();
  return (
    <LinearGradient colors={['#FCFBFF', '#F7F2FF']} style={styles.background}>
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={{
          gap,
          paddingHorizontal: tokens.screenPadding,
          paddingTop: Math.max(insets.top, 12) + (tab ? 8 : 4),
          paddingBottom: Math.max(insets.bottom, 16) + (tab ? 94 : 24),
        }}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.content}>{children}</View>
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  background: { flex: 1 },
  content: { width: '100%', maxWidth: 680, alignSelf: 'center', gap: 16 },
});

