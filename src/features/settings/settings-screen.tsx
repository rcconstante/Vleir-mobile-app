import Constants from 'expo-constants';
import { Image } from 'expo-image';
import * as LocalAuthentication from 'expo-local-authentication';
import { router } from 'expo-router';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { ScreenScroll } from '@/components/layout/screen-scroll';
import { SettingsRow, SettingsSection } from '@/components/settings/settings-components';
import { PrimaryButton } from '@/components/ui/primary-button';
import { SymbolIcon } from '@/components/ui/symbol-icon';
import { useApp } from '@/context/app-provider';
import { colors } from '@/theme/colors';

type SettingsSectionId = 'privacy' | 'cleaning' | 'detection' | 'export' | 'security' | 'about';

function open(section: SettingsSectionId) {
  router.push({ pathname: '/settings/[section]', params: { section } });
}

export function SettingsScreen() {
  const {
    settings,
    updateSettings,
    pro,
    proBusy,
    proError,
    purchasePro,
    restorePurchases,
  } = useApp();

  const setFaceId = async (enabled: boolean) => {
    if (!enabled) return updateSettings({ faceIdLock: false });
    const [hardware, enrolled] = await Promise.all([
      LocalAuthentication.hasHardwareAsync(),
      LocalAuthentication.isEnrolledAsync(),
    ]);
    if (!hardware || !enrolled) return;
    const result = await LocalAuthentication.authenticateAsync({ promptMessage: 'Enable Face ID Lock' });
    if (result.success) await updateSettings({ faceIdLock: true });
  };

  return (
    <ScreenScroll tab gap={14}>
      <View style={styles.brandRow}>
        <View style={styles.brand}>
          <Image source={require('../../../assets/icon.png')} style={styles.logo} contentFit="contain" />
          <Text style={styles.brandName}>Veilr</Text>
        </View>
        <View style={styles.badge}>
          <SymbolIcon name="lock.fill" size={12} />
          <View style={styles.dot} />
          <Text style={styles.badgeText}>100% On-Device</Text>
        </View>
      </View>
      <View style={styles.heading}>
        <Text accessibilityRole="header" style={styles.title}>Settings & Veilr Pro</Text>
        <Text style={styles.subtitle}>Customize your private cleaning defaults.</Text>
      </View>

      <SettingsSection>
        <SettingsRow
          title="Default Redaction Style"
          description="Choose blur, pixelate, or blackout"
          symbol="viewfinder"
          value={settings.redactionStyle}
          onPress={() => open('cleaning')}
        />
        <SettingsRow
          title="Auto Remove Metadata"
          description="Strip metadata from exported files"
          symbol="wand.and.stars"
          toggle={settings.autoRemoveMetadata}
          onToggle={(value) => void updateSettings({ autoRemoveMetadata: value })}
        />
        <SettingsRow
          title="Face ID Lock"
          description="Require Face ID to open Veilr"
          symbol="faceid"
          toggle={settings.faceIdLock}
          onToggle={(value) => void setFaceId(value)}
        />
        <SettingsRow
          title="Haptic Feedback"
          description="Use subtle feedback for actions"
          symbol="iphone.radiowaves.left.and.right"
          toggle={settings.haptics}
          onToggle={(value) => void updateSettings({ haptics: value })}
        />
        <SettingsRow
          title="Privacy & Storage"
          description="History, thumbnails, and temporary files"
          symbol="hand.raised.fill"
          onPress={() => open('privacy')}
        />
        <SettingsRow
          title="Detection & Export"
          description="Choose detectors and output defaults"
          symbol="checkmark.shield.fill"
          onPress={() => open('detection')}
        />
        <SettingsRow
          last
          title="About Privacy"
          description="How Veilr keeps files on this iPhone"
          symbol="info.circle.fill"
          onPress={() => open('about')}
        />
      </SettingsSection>

      <View style={styles.proCard}>
        <View style={styles.recommended}><Text style={styles.recommendedText}>✦ RECOMMENDED</Text></View>
        <View style={styles.proHeader}>
          <Image source={require('../../../assets/header-white.png')} style={styles.proImage} contentFit="contain" />
          <View style={styles.proCopy}>
            <Text style={styles.proTitle}>Veilr Pro</Text>
            <Text style={styles.lifetime}>∞ Lifetime Access</Text>
            <Text style={styles.proDescription}>Unlimited scans, Protect ID, PDFs, and premium watermarks.</Text>
          </View>
        </View>
        {pro.active ? (
          <View style={styles.activeEntitlement}>
            <SymbolIcon name="checkmark.seal.fill" size={19} tintColor={colors.success} />
            <Text style={styles.activeText}>Veilr Pro is active on this Apple ID</Text>
          </View>
        ) : (
          <PrimaryButton
            icon="lock.open.fill"
            label={pro.displayPrice == null ? 'Unlock Lifetime' : `Unlock Lifetime · ${pro.displayPrice}`}
            loading={proBusy}
            onPress={() => void purchasePro()}
          />
        )}
        <Pressable disabled={proBusy} onPress={() => void restorePurchases()} style={styles.restore}>
          {proBusy ? <ActivityIndicator size="small" color={colors.primaryDark} /> : null}
          <Text style={styles.restoreText}>Restore Purchases</Text>
        </Pressable>
        {proError != null ? <Text selectable style={styles.error}>{proError}</Text> : null}
      </View>

      <SettingsSection title="More">
        <SettingsRow title="Export Defaults" description="Format, quality, and metadata" symbol="square.and.arrow.up" onPress={() => open('export')} />
        <SettingsRow title="Security" description="Face ID, timeout, and app switcher" symbol="lock.shield" onPress={() => open('security')} />
        <SettingsRow last title="Version" description={`Veilr ${Constants.expoConfig?.version ?? '1.0.0'}`} symbol="app.badge" />
      </SettingsSection>
    </ScreenScroll>
  );
}

const styles = StyleSheet.create({
  brandRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  brand: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  logo: { width: 33, height: 33 },
  brandName: { color: colors.label, fontSize: 21, fontWeight: '800' },
  badge: { minHeight: 33, flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 10, borderWidth: 1, borderColor: colors.border, borderRadius: 17, backgroundColor: colors.card },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.primary },
  badgeText: { color: colors.label, fontSize: 10, fontWeight: '700' },
  heading: { gap: 3 },
  title: { color: colors.label, fontSize: 25, lineHeight: 30, fontWeight: '800', letterSpacing: -0.7 },
  subtitle: { color: colors.secondaryLabel, fontSize: 12, lineHeight: 17 },
  proCard: { gap: 12, padding: 14, borderWidth: 1, borderColor: '#DFCFFF', borderRadius: 20, backgroundColor: '#FBF8FF' },
  recommended: { alignSelf: 'flex-start', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 10, backgroundColor: colors.primarySoft },
  recommendedText: { color: colors.primaryDark, fontSize: 9, fontWeight: '900' },
  proHeader: { minHeight: 92, flexDirection: 'row', alignItems: 'center', gap: 10 },
  proImage: { width: 90, height: 84 },
  proCopy: { flex: 1, gap: 3 },
  proTitle: { color: colors.label, fontSize: 23, fontWeight: '900' },
  lifetime: { color: colors.primaryDark, fontSize: 11, fontWeight: '800' },
  proDescription: { color: colors.secondaryLabel, fontSize: 10, lineHeight: 14 },
  activeEntitlement: { minHeight: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, borderRadius: 16, backgroundColor: '#EDFAF0' },
  activeText: { color: '#247A36', fontSize: 12, fontWeight: '800' },
  restore: { minHeight: 30, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  restoreText: { color: colors.primaryDark, fontSize: 11, fontWeight: '800' },
  error: { color: colors.danger, fontSize: 11, lineHeight: 15, textAlign: 'center' },
});
