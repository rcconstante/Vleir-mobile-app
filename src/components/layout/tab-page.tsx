import type { ReactNode } from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors } from '../../theme/colors';

type TabPageProps = {
  children: ReactNode;
  subtitle: string;
  title: string;
};

export function TabPage({ children, subtitle, title }: TabPageProps) {
  const insets = useSafeAreaInsets();

  return (
    <LinearGradient colors={[colors.background, colors.backgroundEnd]} style={styles.background}>
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={[
          styles.content,
          {
            paddingTop: Math.max(insets.top, 18) + 18,
            paddingBottom: Math.max(insets.bottom, 20) + 112,
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.heading}>
          <Text accessibilityRole="header" style={styles.title}>
            {title}
          </Text>
          <Text style={styles.subtitle}>{subtitle}</Text>
        </View>
        {children}
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  background: { flex: 1 },
  content: { gap: 28, paddingHorizontal: 20 },
  heading: { gap: 6 },
  title: {
    color: colors.label,
    fontSize: 34,
    fontWeight: '700',
    letterSpacing: -1.2,
    lineHeight: 40,
  },
  subtitle: { color: colors.secondaryLabel, fontSize: 16, lineHeight: 22 },
});
