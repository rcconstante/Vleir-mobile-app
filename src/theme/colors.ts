import { Color } from 'expo-router';

export const colors = {
  label: Color.ios.label,
  secondaryLabel: Color.ios.secondaryLabel,
  tertiaryLabel: Color.ios.tertiaryLabel,
  background: Color.ios.systemBackground,
  groupedBackground: Color.ios.systemGroupedBackground,
  card: Color.ios.secondarySystemGroupedBackground,
  separator: Color.ios.separator,
  primary: '#8B4DFF',
  primaryDark: '#6D2EE8',
  primarySoft: '#F2E9FF',
  blue: '#6E8BFF',
  success: '#34C759',
  warning: '#FF9500',
  danger: '#FF3B30',
  white: '#FFFFFF',
  navy: '#171B36',
  border: 'rgba(103, 83, 148, 0.14)',
  cardPressed: 'rgba(139, 77, 255, 0.08)',
} as const;
