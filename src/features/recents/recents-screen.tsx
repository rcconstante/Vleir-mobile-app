import * as Sharing from 'expo-sharing';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';

import { ScreenScroll } from '@/components/layout/screen-scroll';
import { SymbolIcon } from '@/components/ui/symbol-icon';
import { useApp } from '@/context/app-provider';
import { colors } from '@/theme/colors';
import { PRIVACY_TOOLS } from '@/features/tools/privacy-tools';

function formatBytes(value: number) {
  return value < 1_000_000 ? `${Math.max(1, Math.round(value / 1_000))} KB` : `${(value / 1_000_000).toFixed(1)} MB`;
}

export function RecentsScreen() {
  const { jobs, removeJob } = useApp();
  return (
    <ScreenScroll tab>
      <View style={styles.heading}>
        <Text accessibilityRole="header" style={styles.title}>Recents</Text>
        <Text style={styles.subtitle}>Only non-sensitive processing summaries are stored.</Text>
      </View>
      {jobs.length === 0 ? (
        <View style={styles.empty}>
          <SymbolIcon name="clock.badge.checkmark" size={34} tintColor={colors.primary} />
          <Text style={styles.emptyTitle}>Nothing here yet.</Text>
          <Text style={styles.center}>Files you clean with Veilr can appear here.</Text>
        </View>
      ) : (
        <View style={styles.card}>
          {jobs.map((job, index) => (
            <Pressable
              key={job.id}
              accessibilityHint="Opens the iOS share sheet for this clean copy"
              onPress={() => void Sharing.shareAsync(job.outputUri)}
              onLongPress={() => Alert.alert('Remove from Recents?', 'The exported file is not deleted.', [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Remove', style: 'destructive', onPress: () => void removeJob(job.id) },
              ])}
              style={[styles.row, index > 0 && styles.border]}
            >
              <SymbolIcon name="checkmark.shield.fill" size={23} tintColor={colors.success} />
              <View style={styles.copy}>
                <Text numberOfLines={1} style={styles.rowTitle}>{job.fileName}</Text>
                <Text style={styles.meta}>
                  {PRIVACY_TOOLS.find((tool) => tool.id === job.tool)?.title} · {job.findingsCount} items · {formatBytes(job.cleanedBytes)}
                </Text>
              </View>
              <SymbolIcon name="square.and.arrow.up" size={17} tintColor={colors.primaryDark} />
            </Pressable>
          ))}
        </View>
      )}
    </ScreenScroll>
  );
}

const styles = StyleSheet.create({
  heading: { gap: 3 },
  title: { color: colors.label, fontSize: 25, lineHeight: 30, fontWeight: '800' },
  subtitle: { color: colors.secondaryLabel, fontSize: 13, lineHeight: 18 },
  empty: { alignItems: 'center', gap: 8, padding: 34, borderWidth: 1, borderColor: colors.border, borderRadius: 22, backgroundColor: colors.card },
  emptyTitle: { color: colors.label, fontSize: 16, fontWeight: '800' },
  center: { color: colors.secondaryLabel, fontSize: 12, lineHeight: 17, textAlign: 'center' },
  card: { paddingHorizontal: 13, borderWidth: 1, borderColor: colors.border, borderRadius: 18, backgroundColor: colors.card },
  row: { minHeight: 68, flexDirection: 'row', alignItems: 'center', gap: 11 },
  border: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.separator },
  copy: { flex: 1, minWidth: 0, gap: 3 },
  rowTitle: { color: colors.label, fontSize: 13, fontWeight: '800' },
  meta: { color: colors.secondaryLabel, fontSize: 10, lineHeight: 14 },
});
