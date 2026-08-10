import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Switch, Text, View } from 'react-native';

import { SymbolIcon } from '@/components/ui/symbol-icon';
import { colors } from '@/theme/colors';
import { tokens } from '@/theme/tokens';

export function SettingsSection({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <View style={styles.section}>
      {title != null ? <Text style={styles.sectionTitle}>{title}</Text> : null}
      <View style={styles.group}>{children}</View>
    </View>
  );
}

type SettingsRowProps = {
  title: string;
  description?: string;
  symbol: string;
  tint?: string;
  onPress?: () => void;
  value?: string;
  toggle?: boolean;
  onToggle?: (value: boolean) => void;
  last?: boolean;
};

export function SettingsRow({
  title,
  description,
  symbol,
  tint = colors.primary,
  onPress,
  value,
  toggle,
  onToggle,
  last = false,
}: SettingsRowProps) {
  return (
    <Pressable
      accessibilityRole={toggle != null ? 'switch' : onPress != null ? 'button' : 'text'}
      accessibilityState={toggle != null ? { checked: toggle } : undefined}
      disabled={onPress == null && onToggle == null}
      onPress={onToggle != null && toggle != null ? () => onToggle(!toggle) : onPress}
      style={({ pressed }) => [styles.row, !last && styles.rowBorder, pressed && styles.pressed]}
    >
      <View style={[styles.iconBox, { backgroundColor: `${tint}18` }]}>
        <SymbolIcon name={symbol} size={19} tintColor={tint} />
      </View>
      <View style={styles.copy}>
        <Text style={styles.rowTitle}>{title}</Text>
        {description != null ? <Text style={styles.description}>{description}</Text> : null}
      </View>
      {toggle != null && onToggle != null ? (
        <View pointerEvents="none">
          <Switch value={toggle} onValueChange={onToggle} trackColor={{ true: colors.primary }} />
        </View>
      ) : (
        <View style={styles.accessory}>
          {value != null ? <Text style={styles.value}>{value}</Text> : null}
          {onPress != null ? <SymbolIcon name="chevron.right" size={14} tintColor="#9894A7" /> : null}
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  section: { gap: 7 },
  sectionTitle: { color: colors.secondaryLabel, fontSize: 11, fontWeight: '800', textTransform: 'uppercase' },
  group: {
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: tokens.radiusMedium,
    borderCurve: 'continuous',
    backgroundColor: colors.card,
  },
  row: {
    minHeight: tokens.rowHeight,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    paddingHorizontal: 13,
    paddingVertical: 9,
  },
  rowBorder: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.separator },
  iconBox: {
    width: tokens.settingsIcon,
    height: tokens.settingsIcon,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
  },
  copy: { flex: 1, minWidth: 0, gap: 2 },
  rowTitle: { color: colors.label, fontSize: 13, lineHeight: 17, fontWeight: '800' },
  description: { color: colors.secondaryLabel, fontSize: 11, lineHeight: 15, fontWeight: '500' },
  accessory: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  value: { color: colors.primaryDark, fontSize: 11, fontWeight: '700' },
  pressed: { opacity: 0.76 },
});

