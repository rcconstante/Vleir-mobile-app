import * as Haptics from 'expo-haptics';
import Clock3 from 'lucide-react-native/icons/clock-3';
import House from 'lucide-react-native/icons/house';
import Settings from 'lucide-react-native/icons/settings';
import WandSparkles from 'lucide-react-native/icons/wand-sparkles';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors } from '../../theme/colors';

export type MainTab = 'home' | 'recents' | 'tools' | 'settings';

const TABS = [
  { id: 'home', label: 'Home', accessibilityLabel: 'Veilr home', icon: House },
  { id: 'recents', label: 'Recents', accessibilityLabel: 'Recent cleaned files', icon: Clock3 },
  { id: 'tools', label: 'Tools', accessibilityLabel: 'Privacy cleaning tools', icon: WandSparkles },
  { id: 'settings', label: 'Settings', accessibilityLabel: 'Veilr settings', icon: Settings },
] as const;

type FloatingTabBarProps = {
  activeTab: MainTab;
  onTabPress: (tab: MainTab) => void;
};

export function FloatingTabBar({ activeTab, onTabPress }: FloatingTabBarProps) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { bottom: Math.max(insets.bottom, 8) + 3 }]}>
      {TABS.map((tab) => {
        const focused = activeTab === tab.id;
        const color = focused ? colors.primaryDark : colors.secondaryLabel;

        const handlePress = () => {
          if (focused) {
            return;
          }

          if (process.env.EXPO_OS === 'ios') {
            void Haptics.selectionAsync();
          }

          onTabPress(tab.id);
        };

        return (
          <Pressable
            key={tab.id}
            accessibilityLabel={tab.accessibilityLabel}
            accessibilityRole="button"
            accessibilityState={{ selected: focused }}
            onPress={handlePress}
            style={({ pressed }) => [
              styles.item,
              focused && styles.itemActive,
              pressed && styles.itemPressed,
            ]}
          >
            <View style={styles.iconSlot}>
              <tab.icon
                color={color}
                fill="none"
                size={focused ? 22 : 21}
                strokeWidth={focused ? 2.3 : 1.8}
              />
            </View>
            <Text
              adjustsFontSizeToFit
              minimumFontScale={0.82}
              maxFontSizeMultiplier={1.12}
              numberOfLines={1}
              style={[styles.label, { color }]}
            >
              {tab.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    right: 18,
    left: 18,
    height: 70,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 2,
    padding: 6,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 26,
    borderCurve: 'continuous',
    backgroundColor: 'rgba(255, 255, 255, 0.96)',
    boxShadow: '0 12px 34px rgba(54, 37, 104, 0.16)',
  },
  item: {
    height: 56,
    minWidth: 0,
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
    borderRadius: 17,
    borderCurve: 'continuous',
  },
  itemActive: { backgroundColor: colors.primarySoft },
  itemPressed: { opacity: 0.78 },
  iconSlot: {
    width: '100%',
    height: 23,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    maxWidth: '100%',
    fontSize: 9,
    fontWeight: '700',
    lineHeight: 11,
    textAlign: 'center',
  },
});
