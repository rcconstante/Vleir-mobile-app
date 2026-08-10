import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { ScreenScroll } from '@/components/layout/screen-scroll';
import { SymbolIcon } from '@/components/ui/symbol-icon';
import { useApp } from '@/context/app-provider';
import { colors } from '@/theme/colors';
import { tokens } from '@/theme/tokens';
import { PRIVACY_TOOLS } from '@/features/tools/privacy-tools';

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

export function HomeScreen() {
  const [greeting, setGreeting] = useState(getGreeting);
  const { width } = useWindowDimensions();
  const { jobs, haptic, pro, smartScansUsed } = useApp();
  const cardWidth = (Math.min(width - 36, 680) - 10) / 2;

  useEffect(() => {
    const timer = setInterval(() => setGreeting(getGreeting()), 60_000);
    return () => clearInterval(timer);
  }, []);

  return (
    <ScreenScroll tab gap={18}>
      <View style={styles.header}>
        <View accessibilityLabel="Veilr" style={styles.brand}>
          <Image source={require('../../../assets/icon.png')} style={styles.logo} contentFit="contain" />
          <Text style={styles.brandName}>Veilr</Text>
        </View>
        <View style={styles.deviceBadge}>
          <SymbolIcon name="lock.fill" size={12} />
          <View style={styles.dot} />
          <Text style={styles.badgeText}>100% On-Device</Text>
        </View>
      </View>

      <View style={styles.greetingBlock}>
        <Text accessibilityRole="header" style={styles.greeting}>{greeting}</Text>
        <Text style={styles.subtitle}>{"You're in control of what you share."}</Text>
      </View>

      <View style={styles.grid}>
        {PRIVACY_TOOLS.map((tool) => (
          <Pressable
            key={tool.id}
            accessibilityHint={`Choose a file for ${tool.title}`}
            accessibilityRole="button"
            onPress={() => {
              void haptic();
              router.push({ pathname: '/clean/[tool]', params: { tool: tool.id } });
            }}
            style={({ pressed }) => [styles.actionCard, { width: cardWidth }, pressed && styles.pressed]}
          >
            <Image source={tool.image} style={styles.actionImage} contentFit="contain" />
            <Text numberOfLines={1} adjustsFontSizeToFit style={styles.actionTitle}>{tool.title}</Text>
            <Text style={styles.actionDescription}>{tool.description}</Text>
            <View style={styles.arrow}><SymbolIcon name="arrow.right" size={16} /></View>
          </Pressable>
        ))}
      </View>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Recent Items</Text>
        <Pressable onPress={() => router.navigate('/recents')} hitSlop={10}>
          <Text style={styles.link}>View All</Text>
        </Pressable>
      </View>
      <View style={styles.recentCard}>
        {jobs.length === 0 ? (
          <>
            <Text style={styles.emptyTitle}>Nothing here yet.</Text>
            <Text style={styles.small}>Files you clean with Veilr can appear here.</Text>
          </>
        ) : jobs.slice(0, 3).map((job, index) => (
          <View key={job.id} style={[styles.recentRow, index > 0 && styles.rowBorder]}>
            <SymbolIcon name="checkmark.shield.fill" size={18} tintColor={colors.success} />
            <View style={styles.flex}>
              <Text numberOfLines={1} style={styles.recentTitle}>{job.fileName}</Text>
              <Text style={styles.small}>{PRIVACY_TOOLS.find((tool) => tool.id === job.tool)?.title}</Text>
            </View>
          </View>
        ))}
      </View>

      <Pressable onPress={() => router.navigate('/settings')} style={({ pressed }) => [styles.privacyCard, pressed && styles.pressed]}>
        <Image source={require('../../../assets/everyting-stays.png')} style={styles.privacyImage} contentFit="contain" />
        <View style={styles.flex}>
          <Text style={styles.privacyTitle}>Everything stays on this iPhone</Text>
          <Text style={styles.small}>Veilr never uploads or shares your files.</Text>
          <Text style={styles.link}>Learn more about Privacy ›</Text>
        </View>
      </Pressable>

      {!pro.active ? (
        <Text style={styles.scanCounter}>{Math.max(0, 5 - smartScansUsed)} free smart scans remaining this week</Text>
      ) : null}
    </ScreenScroll>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  logo: { width: 34, height: 34 },
  brandName: { color: colors.label, fontSize: 22, fontWeight: '800', letterSpacing: -0.7 },
  deviceBadge: {
    minHeight: 34, flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 10,
    borderWidth: 1, borderColor: colors.border, borderRadius: 17, backgroundColor: colors.card,
  },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.primary },
  badgeText: { color: colors.label, fontSize: 11, fontWeight: '700' },
  greetingBlock: { gap: 3 },
  greeting: { color: colors.label, fontSize: 27, lineHeight: 32, fontWeight: '800', letterSpacing: -1 },
  subtitle: { color: colors.secondaryLabel, fontSize: 13, lineHeight: 18 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  actionCard: {
    minHeight: 154, gap: 7, padding: 13, borderWidth: 1, borderColor: colors.border,
    borderRadius: tokens.radiusLarge, borderCurve: 'continuous', backgroundColor: colors.card,
    boxShadow: '0 8px 22px rgba(65,46,115,0.07)',
  },
  actionImage: { width: tokens.actionIcon, height: tokens.actionIcon },
  actionTitle: { color: colors.label, fontSize: 15, lineHeight: 18, fontWeight: '800' },
  actionDescription: { maxWidth: '86%', color: colors.secondaryLabel, fontSize: 12, lineHeight: 16 },
  arrow: {
    position: 'absolute', right: 11, bottom: 11, width: 29, height: 29, alignItems: 'center',
    justifyContent: 'center', borderWidth: 1, borderColor: colors.border, borderRadius: 15,
  },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  sectionTitle: { color: colors.label, fontSize: 15, fontWeight: '800' },
  link: { color: colors.primaryDark, fontSize: 12, lineHeight: 18, fontWeight: '700' },
  recentCard: { paddingHorizontal: 14, borderWidth: 1, borderColor: colors.border, borderRadius: 18, backgroundColor: colors.card },
  emptyTitle: { paddingTop: 14, color: colors.label, fontSize: 13, fontWeight: '700' },
  small: { color: colors.secondaryLabel, fontSize: 11, lineHeight: 16, paddingBottom: 13 },
  recentRow: { minHeight: 58, flexDirection: 'row', alignItems: 'center', gap: 10 },
  recentTitle: { color: colors.label, fontSize: 13, fontWeight: '700' },
  rowBorder: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.separator },
  privacyCard: {
    flexDirection: 'row', alignItems: 'center', gap: 12, padding: 13, borderWidth: 1,
    borderColor: colors.border, borderRadius: 20, backgroundColor: colors.card,
  },
  privacyImage: { width: 58, height: 54 },
  privacyTitle: { color: colors.label, fontSize: 13, lineHeight: 17, fontWeight: '800' },
  flex: { flex: 1 },
  pressed: { opacity: 0.76, transform: [{ scale: 0.99 }] },
  scanCounter: { color: colors.secondaryLabel, fontSize: 10, textAlign: 'center' },
});
