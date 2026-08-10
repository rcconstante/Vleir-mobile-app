import * as Haptics from 'expo-haptics';
import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { SymbolIcon } from '@/components/ui/symbol-icon';
import { colors } from '@/theme/colors';
import { tokens } from '@/theme/tokens';

const TAB_META: Record<string, { label: string; icon: string; selectedIcon: string }> = {
  home: { label: 'Home', icon: 'house', selectedIcon: 'house.fill' },
  recents: { label: 'Recents', icon: 'clock', selectedIcon: 'clock.fill' },
  tools: { label: 'Tools', icon: 'wand.and.stars', selectedIcon: 'wand.and.stars.inverse' },
  settings: { label: 'Settings', icon: 'gearshape', selectedIcon: 'gearshape.fill' },
};

export function FloatingRouterTabBar({ state, descriptors, navigation, insets }: BottomTabBarProps) {
  return (
    <View style={[styles.container, { bottom: Math.max(insets.bottom, 8) + 3 }]}>
      {state.routes.map((route, index) => {
        const meta = TAB_META[route.name];
        if (meta == null || (descriptors[route.key]?.options as { href?: string | null } | undefined)?.href === null) return null;
        const focused = state.index === index;
        const color = focused ? colors.primaryDark : '#77748A';
        const press = () => {
          const event = navigation.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
          if (!focused && !event.defaultPrevented) {
            void Haptics.selectionAsync();
            navigation.navigate(route.name, route.params);
          }
        };
        return (
          <Pressable
            key={route.key}
            accessibilityLabel={`${meta.label} tab`}
            accessibilityRole="tab"
            accessibilityState={{ selected: focused }}
            onLongPress={() => navigation.emit({ type: 'tabLongPress', target: route.key })}
            onPress={press}
            style={({ pressed }) => [styles.item, focused && styles.itemActive, pressed && styles.pressed]}
          >
            <SymbolIcon name={focused ? meta.selectedIcon : meta.icon} size={21} tintColor={color} />
            <Text numberOfLines={1} style={[styles.label, { color }]}>{meta.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    left: 18,
    right: 18,
    height: tokens.tabHeight,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    padding: 6,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 25,
    borderCurve: 'continuous',
    backgroundColor: 'rgba(255,255,255,0.96)',
    boxShadow: '0 12px 34px rgba(54,37,104,0.16)',
  },
  item: { flex: 1, height: 56, alignItems: 'center', justifyContent: 'center', gap: 3, borderRadius: 17 },
  itemActive: { backgroundColor: colors.primarySoft },
  label: { fontSize: 9, lineHeight: 11, fontWeight: '800' },
  pressed: { opacity: 0.72 },
});
