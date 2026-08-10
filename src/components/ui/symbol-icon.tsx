import { Image } from 'expo-image';
import type { ImageStyle, StyleProp } from 'react-native';

type SymbolIconProps = {
  name: string;
  size?: number;
  tintColor?: string;
  style?: StyleProp<ImageStyle>;
};

export function SymbolIcon({ name, size = 20, tintColor = '#171B36', style }: SymbolIconProps) {
  return (
    <Image
      accessibilityIgnoresInvertColors={false}
      contentFit="contain"
      source={`sf:${name}`}
      style={[{ width: size, height: size, tintColor }, style]}
    />
  );
}

