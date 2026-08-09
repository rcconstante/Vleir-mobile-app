import Clock3 from 'lucide-react-native/icons/clock-3';
import { StyleSheet, Text, View } from 'react-native';

import { TabPage } from '../../components/layout/tab-page';
import { colors } from '../../theme/colors';

export function RecentsScreen() {
  return (
    <TabPage subtitle="Your cleaned files stay under your control." title="Recents">
      <View style={styles.emptyState}>
        <Clock3 color={colors.primary} size={36} strokeWidth={1.7} />
        <Text style={styles.title}>Nothing here yet.</Text>
        <Text style={styles.description}>Files you clean with Veilr can appear here.</Text>
      </View>
    </TabPage>
  );
}

const styles = StyleSheet.create({
  emptyState: {
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 24,
    paddingVertical: 42,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 26,
    borderCurve: 'continuous',
    backgroundColor: colors.card,
  },
  title: { color: colors.label, fontSize: 19, fontWeight: '700' },
  description: { color: colors.secondaryLabel, fontSize: 15, lineHeight: 21, textAlign: 'center' },
});
