import { useEffect, useState } from 'react';
import { Image } from 'expo-image';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import ArrowRight from 'lucide-react-native/icons/arrow-right';
import LockKeyhole from 'lucide-react-native/icons/lock-keyhole';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors } from '../../theme/colors';
import { PRIVACY_TOOLS, type PrivacyToolId } from '../tools/privacy-tools';

function getGreeting(date: Date) {
  const hour = date.getHours();

  if (hour < 12) {
    return 'Good morning';
  }

  if (hour < 18) {
    return 'Good afternoon';
  }

  return 'Good evening';
}

function useGreeting() {
  const [greeting, setGreeting] = useState(() => getGreeting(new Date()));

  useEffect(() => {
    const timer = setInterval(() => setGreeting(getGreeting(new Date())), 60_000);

    return () => clearInterval(timer);
  }, []);

  return greeting;
}

type HomeScreenProps = {
  onLearnMorePrivacy: () => void;
  onOpenTool: (toolId: PrivacyToolId) => void;
  onViewRecents: () => void;
};

export function HomeScreen({
  onLearnMorePrivacy,
  onOpenTool,
  onViewRecents,
}: HomeScreenProps) {
  const greeting = useGreeting();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const contentWidth = Math.min(width - 36, 680);
  const cardGap = 10;
  const cardWidth = (contentWidth - cardGap) / 2;

  const openTool = (toolId: PrivacyToolId) => {
    if (process.env.EXPO_OS === 'ios') {
      void Haptics.selectionAsync();
    }

    onOpenTool(toolId);
  };

  const openPrivacySettings = () => {
    if (process.env.EXPO_OS === 'ios') {
      void Haptics.selectionAsync();
    }

    onLearnMorePrivacy();
  };

  return (
    <LinearGradient
      colors={[colors.background, '#FCFAFF', colors.backgroundEnd]}
      locations={[0, 0.58, 1]}
      style={styles.background}
    >
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={[
          styles.scrollContent,
          {
            paddingTop: Math.max(insets.top, 16) + 8,
            paddingBottom: Math.max(insets.bottom, 18) + 98,
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.content, { width: contentWidth }]}>
          <View style={styles.headerRow}>
            <View accessibilityLabel="Veilr" style={styles.brand}>
              <Image
                source={require('../../../assets/icon.png')}
                style={{ width: 36, height: 36 }}
                contentFit="contain"
              />
              <Text maxFontSizeMultiplier={1.2} style={styles.brandName}>Veilr</Text>
            </View>

            <View accessibilityLabel="100 percent on-device" style={styles.deviceBadge}>
              <LockKeyhole color={colors.label} size={14} strokeWidth={2} />
              <View style={styles.statusDot} />
              <Text maxFontSizeMultiplier={1.15} style={styles.deviceBadgeText}>
                100% On-Device
              </Text>
            </View>
          </View>

          <View style={styles.greetingBlock}>
            <Text accessibilityRole="header" maxFontSizeMultiplier={1.2} style={styles.greeting}>
              {greeting}
            </Text>
            <Text maxFontSizeMultiplier={1.2} style={styles.greetingSubtitle}>
              You're in control of what you share.
            </Text>
          </View>

          <View accessibilityLabel="Privacy cleaning actions" style={styles.actionGrid}>
            {PRIVACY_TOOLS.map((tool) => (
              <Pressable
                key={tool.id}
                accessibilityHint={`Opens ${tool.title}`}
                accessibilityRole="button"
                onPress={() => openTool(tool.id)}
                style={({ pressed }) => [
                  styles.actionCard,
                  { width: cardWidth },
                  pressed && styles.actionCardPressed,
                ]}
              >
                <Image
                  source={tool.image}
                  style={{ width: 38, height: 38 }}
                  contentFit="contain"
                  accessibilityLabel={`${tool.title} illustration`}
                />
                <View style={styles.actionCopy}>
                  <Text
                    adjustsFontSizeToFit
                    minimumFontScale={0.82}
                    maxFontSizeMultiplier={1.12}
                    numberOfLines={1}
                    style={styles.actionTitle}
                  >
                    {tool.title}
                  </Text>
                  <Text maxFontSizeMultiplier={1.15} style={styles.actionDescription}>
                    {tool.description}
                  </Text>
                </View>
                <View style={styles.actionArrow}>
                  <ArrowRight color={colors.label} size={19} strokeWidth={1.8} />
                </View>
              </Pressable>
            ))}
          </View>

          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text accessibilityRole="header" maxFontSizeMultiplier={1.2} style={styles.sectionTitle}>
                Recent Items
              </Text>
              <Pressable
                accessibilityRole="button"
                onPress={onViewRecents}
                hitSlop={10}
              >
                <Text maxFontSizeMultiplier={1.2} style={styles.sectionAction}>View All</Text>
              </Pressable>
            </View>

            <View style={styles.emptyRecents}>
              <Text maxFontSizeMultiplier={1.2} style={styles.emptyTitle}>Nothing here yet.</Text>
              <Text maxFontSizeMultiplier={1.2} style={styles.emptyDescription}>
                Files you clean with Veilr can appear here.
              </Text>
            </View>
          </View>

          <View accessibilityLabel="Everything stays on this device" style={styles.privacyCard}>
            <Image
              source={require('../../../assets/everyting-stays.png')}
              style={{ width: 66, height: 58 }}
              contentFit="contain"
              accessibilityLabel="Protected on-device processing"
            />
            <View style={styles.privacyCopy}>
              <Text maxFontSizeMultiplier={1.2} style={styles.privacyTitle}>
                Everything stays on this device
              </Text>
              <Text maxFontSizeMultiplier={1.2} style={styles.privacyDescription}>
                Veilr never uploads or shares your data.
              </Text>
              <Pressable
                accessibilityRole="button"
                hitSlop={8}
                onPress={openPrivacySettings}
                style={({ pressed }) => [styles.privacyLink, pressed && styles.privacyLinkPressed]}
              >
                <Text maxFontSizeMultiplier={1.15} style={styles.privacyLinkText}>
                  Learn more about Privacy
                </Text>
                <ArrowRight color={colors.primaryDark} size={14} strokeWidth={2} />
              </Pressable>
            </View>
          </View>
        </View>
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  background: { flex: 1 },
  scrollContent: { alignItems: 'center', paddingHorizontal: 18 },
  content: { gap: 20 },
  headerRow: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  brandName: {
    color: colors.label,
    fontSize: 23,
    fontWeight: '700',
    letterSpacing: -0.8,
  },
  deviceBadge: {
    minHeight: 36,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 11,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 18,
    backgroundColor: colors.card,
    boxShadow: '0 6px 18px rgba(80, 55, 145, 0.09)',
  },
  statusDot: { width: 7, height: 7, borderRadius: 3.5, backgroundColor: colors.primary },
  deviceBadgeText: { color: colors.label, fontSize: 12, fontWeight: '600' },
  greetingBlock: { gap: 4 },
  greeting: {
    color: colors.label,
    fontSize: 28,
    fontWeight: '700',
    letterSpacing: -1.1,
    lineHeight: 34,
  },
  greetingSubtitle: { color: colors.secondaryLabel, fontSize: 14, lineHeight: 20 },
  actionGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  actionCard: {
    minHeight: 168,
    gap: 9,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 23,
    borderCurve: 'continuous',
    backgroundColor: colors.card,
    boxShadow: '0 10px 28px rgba(65, 46, 115, 0.07)',
  },
  actionCardPressed: { backgroundColor: colors.cardPressed, transform: [{ scale: 0.985 }] },
  actionCopy: { gap: 4 },
  actionTitle: {
    color: colors.label,
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: -0.35,
  },
  actionDescription: { color: colors.secondaryLabel, fontSize: 13, lineHeight: 18 },
  actionArrow: {
    position: 'absolute',
    right: 12,
    bottom: 12,
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.separator,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.78)',
  },
  section: { gap: 10 },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTitle: { color: colors.label, fontSize: 16, fontWeight: '700' },
  sectionAction: { color: colors.primaryDark, fontSize: 14, fontWeight: '600' },
  emptyRecents: {
    gap: 5,
    padding: 16,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 21,
    borderCurve: 'continuous',
    backgroundColor: colors.card,
  },
  emptyTitle: { color: colors.label, fontSize: 14, fontWeight: '600' },
  emptyDescription: { color: colors.secondaryLabel, fontSize: 13, lineHeight: 18 },
  privacyCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 22,
    borderCurve: 'continuous',
    backgroundColor: colors.card,
  },
  privacyCopy: { flex: 1, gap: 3 },
  privacyTitle: { color: colors.label, fontSize: 14, fontWeight: '700' },
  privacyDescription: { color: colors.secondaryLabel, fontSize: 13, lineHeight: 18 },
  privacyLink: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    minHeight: 24,
  },
  privacyLinkPressed: { opacity: 0.65 },
  privacyLinkText: { color: colors.primaryDark, fontSize: 12, fontWeight: '600' },
});
