import { Image } from 'expo-image';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import LockKeyhole from 'lucide-react-native/icons/lock-keyhole';
import ShieldCheck from 'lucide-react-native/icons/shield-check';
import UserRound from 'lucide-react-native/icons/user-round';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const palette = {
  background: '#FBFAFF',
  navy: '#151D3B',
  secondary: '#69708E',
  purple: '#844BFF',
  white: '#FFFFFF',
} as const;

const FEATURES = [
  { icon: LockKeyhole, title: '100%\nOn-Device' },
  { icon: UserRound, title: 'No Account\nNeeded' },
  { icon: ShieldCheck, title: 'Private by\nDefault' },
] as const;

type OnboardingScreenProps = {
  onGetStarted: () => void;
};

export function OnboardingScreen({ onGetStarted }: OnboardingScreenProps) {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();

  const contentWidth = Math.min(width - 40, 560);
  const compact = height < 760;
  const artworkHeight = Math.min(contentWidth * 0.61, compact ? 245 : 300);
  const topPadding = Math.max(insets.top, 20) + (compact ? 10 : 22);
  const bottomPadding = Math.max(insets.bottom, 18) + 12;
  const contentMinHeight = height - topPadding - bottomPadding;

  const handleGetStarted = () => {
    if (process.env.EXPO_OS === 'ios') {
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }

    onGetStarted();
  };

  return (
    <LinearGradient
      colors={['#F8F6FF', palette.background, '#F6F1FF']}
      locations={[0, 0.55, 1]}
      style={styles.background}
    >
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={[
          styles.scrollContent,
          {
            minHeight: height,
            paddingTop: topPadding,
            paddingBottom: bottomPadding,
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <View
          style={[
            styles.content,
            { minHeight: contentMinHeight, width: contentWidth },
          ]}
        >
          <View style={[styles.hero, compact && styles.compactHero]}>
            <Image
              source={require('../../../assets/header-dark.png')}
              style={{ width: Math.min(contentWidth * 0.48, 220), aspectRatio: 2.81 }}
              contentFit="contain"
              accessibilityLabel="Veilr, clean before you share"
            />

            <View style={styles.intro}>
              <Text
                accessibilityRole="header"
                maxFontSizeMultiplier={1.35}
                style={[styles.title, compact && styles.compactTitle]}
              >
                Clean before{`\n`}you <Text style={styles.titleAccent}>share.</Text>
              </Text>
              <Text maxFontSizeMultiplier={1.5} style={styles.subtitle}>
                Remove metadata and hide sensitive details with one tap.
              </Text>
            </View>

            <Image
              source={require('../../../assets/oboarding-asset.png')}
              style={{ width: '100%', height: artworkHeight }}
              contentFit="contain"
              accessibilityLabel="A protected photo with location, device, and other sensitive details removed"
            />
          </View>

          <View style={[styles.bottomContent, compact && styles.compactBottomContent]}>
            <View accessibilityLabel="Veilr privacy benefits" style={styles.features}>
              {FEATURES.map((feature, index) => (
                <View key={feature.title} style={styles.featureItem}>
                  {index > 0 ? <View style={styles.featureDivider} /> : null}
                  <feature.icon
                    accessibilityElementsHidden
                    color={palette.purple}
                    importantForAccessibility="no"
                    size={30}
                    strokeWidth={1.8}
                  />
                  <Text maxFontSizeMultiplier={1.3} style={styles.featureTitle}>
                    {feature.title}
                  </Text>
                </View>
              ))}
            </View>

            <View style={styles.actions}>
              <Pressable
                accessibilityRole="button"
                onPress={handleGetStarted}
                style={({ pressed }) => [styles.primaryButton, pressed && styles.buttonPressed]}
              >
                <LinearGradient
                  colors={['#8B45F5', '#665CFF', '#7789FF']}
                  end={{ x: 1, y: 0.5 }}
                  start={{ x: 0, y: 0.5 }}
                  style={styles.primaryButtonGradient}
                >
                  <Text maxFontSizeMultiplier={1.25} style={styles.primaryButtonText}>
                    Get Started
                  </Text>
                  <Text
                    accessibilityElementsHidden
                    importantForAccessibility="no"
                    style={styles.arrow}
                  >
                    ›
                  </Text>
                </LinearGradient>
              </Pressable>
            </View>
          </View>
        </View>
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  background: {
    flex: 1,
  },
  scrollContent: {
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  content: {
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 24,
  },
  hero: {
    width: '100%',
    alignItems: 'center',
    gap: 20,
  },
  compactHero: {
    gap: 14,
  },
  intro: {
    alignItems: 'center',
    gap: 12,
  },
  title: {
    color: palette.navy,
    fontSize: 48,
    fontWeight: '800',
    letterSpacing: -1.9,
    lineHeight: 52,
    textAlign: 'center',
  },
  compactTitle: {
    fontSize: 42,
    lineHeight: 46,
  },
  titleAccent: {
    color: palette.purple,
  },
  subtitle: {
    maxWidth: 390,
    color: palette.secondary,
    fontSize: 18,
    fontWeight: '500',
    lineHeight: 26,
    textAlign: 'center',
  },
  features: {
    width: '100%',
    flexDirection: 'row',
  },
  featureItem: {
    flex: 1,
    alignItems: 'center',
    gap: 9,
    position: 'relative',
  },
  featureDivider: {
    position: 'absolute',
    left: 0,
    top: 16,
    bottom: 4,
    width: StyleSheet.hairlineWidth,
    backgroundColor: 'rgba(90, 84, 128, 0.22)',
  },
  featureTitle: {
    color: palette.navy,
    fontSize: 14,
    fontWeight: '600',
    lineHeight: 18,
    textAlign: 'center',
  },
  bottomContent: {
    width: '100%',
    gap: 24,
  },
  compactBottomContent: {
    gap: 18,
  },
  actions: {
    width: '100%',
    gap: 8,
  },
  primaryButton: {
    width: '100%',
    borderRadius: 30,
    borderCurve: 'continuous',
    overflow: 'hidden',
    boxShadow: '0 14px 28px rgba(113, 75, 236, 0.28)',
  },
  primaryButtonGradient: {
    minHeight: 60,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  primaryButtonText: {
    color: palette.white,
    fontSize: 19,
    fontWeight: '700',
  },
  arrow: {
    position: 'absolute',
    right: 24,
    color: 'rgba(255, 255, 255, 0.85)',
    fontSize: 34,
    fontWeight: '300',
    lineHeight: 36,
  },
  buttonPressed: {
    opacity: 0.82,
    transform: [{ scale: 0.99 }],
  },
});
