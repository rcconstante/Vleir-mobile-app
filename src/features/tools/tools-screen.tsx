import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { ScreenScroll } from '@/components/layout/screen-scroll';
import { SymbolIcon } from '@/components/ui/symbol-icon';
import { colors } from '@/theme/colors';
import { PRIVACY_TOOLS } from './privacy-tools';

export function ToolsScreen() {
  return (
    <ScreenScroll tab>
      <View style={styles.heading}>
        <Text accessibilityRole="header" style={styles.title}>Privacy Tools</Text>
        <Text style={styles.subtitle}>Choose what you want to protect before sharing.</Text>
      </View>
      <View style={styles.list}>
        {PRIVACY_TOOLS.map((tool) => (
          <Pressable
            key={tool.id}
            accessibilityRole="button"
            onPress={() => router.push({ pathname: '/clean/[tool]', params: { tool: tool.id } })}
            style={({ pressed }) => [styles.row, pressed && styles.pressed]}
          >
            <Image source={tool.image} style={styles.image} contentFit="contain" />
            <View style={styles.copy}>
              <Text style={styles.rowTitle}>{tool.title}</Text>
              <Text style={styles.description}>{tool.description}</Text>
            </View>
            <SymbolIcon name="chevron.right" size={15} tintColor="#9894A7" />
          </Pressable>
        ))}
      </View>
    </ScreenScroll>
  );
}

const styles = StyleSheet.create({
  heading: { gap: 3 },
  title: { color: colors.label, fontSize: 25, lineHeight: 30, fontWeight: '800', letterSpacing: -0.8 },
  subtitle: { color: colors.secondaryLabel, fontSize: 13, lineHeight: 18 },
  list: { gap: 10 },
  row: {
    minHeight: 76, flexDirection: 'row', alignItems: 'center', gap: 12, padding: 12,
    borderWidth: 1, borderColor: colors.border, borderRadius: 19, backgroundColor: colors.card,
  },
  image: { width: 42, height: 42 },
  copy: { flex: 1, gap: 2 },
  rowTitle: { color: colors.label, fontSize: 14, fontWeight: '800' },
  description: { color: colors.secondaryLabel, fontSize: 11, lineHeight: 15 },
  pressed: { opacity: 0.74 },
});
