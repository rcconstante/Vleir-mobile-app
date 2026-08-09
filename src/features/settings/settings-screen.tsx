import ShieldCheck from 'lucide-react-native/icons/shield-check';
import Smartphone from 'lucide-react-native/icons/smartphone';
import UserRound from 'lucide-react-native/icons/user-round';
import { StyleSheet, Text, View } from 'react-native';

import { TabPage } from '../../components/layout/tab-page';
import { colors } from '../../theme/colors';

const PRIVACY_DEFAULTS = [
  {
    icon: Smartphone,
    title: 'On-device processing',
    description: 'Cleaning happens locally on this device.',
  },
  {
    icon: UserRound,
    title: 'No account required',
    description: 'Use Veilr without creating a profile.',
  },
  {
    icon: ShieldCheck,
    title: 'Private by default',
    description: 'Veilr never uploads the files you clean.',
  },
] as const;

export function SettingsScreen() {
  return (
    <TabPage subtitle="Veilr's privacy defaults are always visible." title="Settings">
      <View style={styles.card}>
        {PRIVACY_DEFAULTS.map((item, index) => (
          <View key={item.title} style={[styles.row, index > 0 && styles.rowBorder]}>
            <item.icon color={colors.primary} size={24} strokeWidth={1.8} />
            <View style={styles.copy}>
              <Text style={styles.title}>{item.title}</Text>
              <Text style={styles.description}>{item.description}</Text>
            </View>
          </View>
        ))}
      </View>
    </TabPage>
  );
}

const styles = StyleSheet.create({
  card: {
    paddingHorizontal: 18,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 26,
    borderCurve: 'continuous',
    backgroundColor: colors.card,
  },
  row: { minHeight: 86, flexDirection: 'row', alignItems: 'center', gap: 14 },
  rowBorder: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.separator },
  copy: { flex: 1, gap: 4 },
  title: { color: colors.label, fontSize: 16, fontWeight: '700' },
  description: { color: colors.secondaryLabel, fontSize: 14, lineHeight: 19 },
});
