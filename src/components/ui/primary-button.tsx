import { LinearGradient } from 'expo-linear-gradient';
import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';

import { colors } from '@/theme/colors';
import { SymbolIcon } from './symbol-icon';

type PrimaryButtonProps = {
  label: string;
  onPress: () => void;
  icon?: string;
  loading?: boolean;
  disabled?: boolean;
  accessibilityHint?: string;
};

export function PrimaryButton({
  label,
  onPress,
  icon,
  loading = false,
  disabled = false,
  accessibilityHint,
}: PrimaryButtonProps) {
  return (
    <Pressable
      accessibilityHint={accessibilityHint}
      accessibilityRole="button"
      accessibilityState={{ disabled: disabled || loading, busy: loading }}
      disabled={disabled || loading}
      onPress={onPress}
      style={({ pressed }) => [styles.pressable, pressed && styles.pressed, disabled && styles.disabled]}
    >
      <LinearGradient colors={['#994CFF', '#6635E8']} style={styles.gradient}>
        {loading ? <ActivityIndicator color={colors.white} /> : null}
        {!loading && icon != null ? <SymbolIcon name={icon} size={19} tintColor={colors.white} /> : null}
        <Text maxFontSizeMultiplier={1.2} style={styles.label}>{label}</Text>
      </LinearGradient>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pressable: { minHeight: 54, borderRadius: 18, borderCurve: 'continuous', overflow: 'hidden' },
  gradient: {
    minHeight: 54,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
    paddingHorizontal: 18,
    borderRadius: 18,
    borderCurve: 'continuous',
  },
  label: { color: colors.white, fontSize: 16, fontWeight: '800' },
  pressed: { opacity: 0.84, transform: [{ scale: 0.99 }] },
  disabled: { opacity: 0.48 },
});

