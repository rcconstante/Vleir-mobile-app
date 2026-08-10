import SegmentedControl from '@react-native-segmented-control/segmented-control';
import { Image } from 'expo-image';
import * as MediaLibrary from 'expo-media-library';
import { router } from 'expo-router';
import * as Sharing from 'expo-sharing';
import { useCallback, useRef, useState } from 'react';
import { Alert, Pressable, StyleSheet, Switch, Text, View } from 'react-native';

import VeilrNative from '@veilr-native';
import { ScreenScroll } from '@/components/layout/screen-scroll';
import { PrimaryButton } from '@/components/ui/primary-button';
import { SymbolIcon } from '@/components/ui/symbol-icon';
import { useApp } from '@/context/app-provider';
import { colors } from '@/theme/colors';
import type { ExportOptions, ImageQuality } from '@/types/privacy';

function formatBytes(value: number) {
  if (value <= 0) return '—';
  return value < 1_000_000 ? `${Math.max(1, Math.round(value / 1_000))} KB` : `${(value / 1_000_000).toFixed(1)} MB`;
}

export function ReadyToShareScreen() {
  const { session, settings, patchSession, completeExport, clearSession, haptic } = useApp();
  const [options, setOptions] = useState<ExportOptions>({
    format: session?.asset.mimeType === 'application/pdf' ? 'pdf' : settings.exportFormat,
    quality: settings.imageQuality,
    removeMetadata: settings.stripAllMetadata,
    keepResolution: settings.keepResolution,
    saveCopy: settings.saveCleanCopy,
    replaceOriginal: false,
    crop: session?.crop,
    watermark: session?.tool === 'id' && session.watermarkText.trim() !== '' ? {
      text: session.watermarkText.trim(), placement: session.watermarkPlacement, opacity: 0.28,
    } : undefined,
  });
  const [busy, setBusy] = useState(false);
  const [dirty, setDirty] = useState(false);
  const completedOnce = useRef(false);

  const exportCleanCopy = useCallback(async () => {
    if (session?.analysis == null) return;
    setBusy(true);
    patchSession({ state: 'exporting', progressLabel: 'Flattening redactions into a clean copy…', error: undefined });
    try {
      const request = {
        uri: session.asset.uri,
        findings: session.analysis.findings.filter((finding) => finding.selected),
        redactions: session.redactions,
        options,
      };
      const result = session.asset.mimeType === 'application/pdf'
        ? await VeilrNative.exportPdf(request)
        : await VeilrNative.exportImage(request);
      if (!completedOnce.current) {
        completedOnce.current = true;
        await completeExport(result);
      } else {
        patchSession({ exportResult: result, state: 'completed' });
      }
      setDirty(false);
      await haptic('success');
    } catch (error) {
      await haptic('error');
      patchSession({ state: 'failed', error: error instanceof Error ? error.message : 'Unable to export this file.' });
    } finally {
      setBusy(false);
    }
  }, [completeExport, haptic, options, patchSession, session]);

  if (session == null || session.analysis == null) {
    return <ScreenScroll><PrimaryButton label="Return Home" onPress={() => router.replace('/home')} /></ScreenScroll>;
  }

  const result = session.exportResult;
  const update = (value: Partial<ExportOptions>) => {
    setOptions((current) => ({ ...current, ...value }));
    setDirty(true);
  };
  const share = async () => {
    if (result == null) return;
    if (!(await Sharing.isAvailableAsync())) {
      Alert.alert('Sharing Unavailable', 'The iOS share sheet is not available on this device.');
      return;
    }
    await Sharing.shareAsync(result.uri, { mimeType: result.mimeType, dialogTitle: 'Share Clean Copy' });
  };
  const save = async () => {
    if (result == null || result.mimeType === 'application/pdf') return share();
    const permission = await MediaLibrary.requestPermissionsAsync(true);
    if (!permission.granted) {
      Alert.alert('Photos Access Needed', 'Allow add-only Photos access to save the clean copy.');
      return;
    }
    await MediaLibrary.saveToLibraryAsync(result.uri);
    await haptic('success');
    Alert.alert('Saved', 'The clean copy was saved to Photos.');
  };

  return (
    <ScreenScroll gap={13}>
      <View style={styles.heading}>
        <Text accessibilityRole="header" style={styles.title}>{result == null ? 'Ready to Protect' : 'Ready to Share'}</Text>
        <Text style={styles.subtitle}>{session.error ?? (result == null ? 'Review the options, then create your flattened clean copy.' : 'Your file is clean and protected.')}</Text>
      </View>
      <View style={styles.preview}>
        <Image source={{ uri: result?.uri ?? session.analysis.previewUris[0] ?? session.asset.uri }} style={styles.image} contentFit="contain" />
        {result != null ? <View style={styles.protected}><SymbolIcon name="checkmark.shield.fill" size={16} tintColor={colors.primaryDark} /><Text style={styles.protectedText}>Protected</Text></View> : null}
      </View>

      <Text style={styles.sectionTitle}>Export Options</Text>
      <View style={styles.optionsCard}>
        <OptionRow title="Remove Metadata" description="Location, device, and capture data" icon="wand.and.stars" value={options.removeMetadata} onToggle={(value) => update({ removeMetadata: value })} />
        <View style={styles.optionBlock}>
          <View style={styles.optionHeading}><SymbolIcon name="square.3.layers.3d" size={18} tintColor={colors.primaryDark} /><Text style={styles.optionTitle}>File Quality</Text></View>
          <SegmentedControl values={['Best','High','Balanced','Small']} selectedIndex={['best','high','balanced','small'].indexOf(options.quality)} onChange={({ nativeEvent }) => update({ quality: ['best','high','balanced','small'][nativeEvent.selectedSegmentIndex] as ImageQuality })} />
        </View>
        <OptionRow title="Save Copy" description="Keep a separate cleaned file" icon="doc.badge.plus" value={options.saveCopy} onToggle={(value) => update({ saveCopy: value })} />
        <OptionRow title="Keep Resolution" description="Preserve original pixel dimensions" icon="arrow.up.left.and.arrow.down.right" value={options.keepResolution} onToggle={(value) => update({ keepResolution: value })} />
        <OptionRow title="Replace Original" description={session.asset.assetId == null ? 'Unavailable for this imported source' : 'Requires confirmation in Photos'} icon="arrow.triangle.2.circlepath" value={options.replaceOriginal} disabled={session.asset.assetId == null} onToggle={(value) => update({ replaceOriginal: value })} last />
      </View>

      {result != null ? (
        <View style={styles.storage}>
          <SymbolIcon name="internaldrive.fill" size={24} tintColor={colors.primaryDark} />
          <View><Text style={styles.storageLabel}>Original</Text><Text style={styles.storageValue}>{formatBytes(result.originalBytes)}</Text></View>
          <SymbolIcon name="arrow.right" size={17} tintColor="#9894A7" />
          <View><Text style={styles.storageLabel}>Cleaned</Text><Text style={[styles.storageValue, { color: colors.primaryDark }]}>{formatBytes(result.cleanedBytes)}</Text></View>
        </View>
      ) : null}

      {dirty || result == null ? <PrimaryButton loading={busy} label="Apply Export Options" icon="checkmark.shield.fill" onPress={() => void exportCleanCopy()} /> : (
        <PrimaryButton label="Share Clean Copy" icon="square.and.arrow.up" onPress={() => void share()} />
      )}
      {result != null && !dirty ? <Pressable onPress={() => void save()} style={styles.secondary}><SymbolIcon name={result.mimeType === 'application/pdf' ? 'folder' : 'photo.badge.arrow.down'} size={18} tintColor={colors.primaryDark} /><Text style={styles.secondaryText}>{result.mimeType === 'application/pdf' ? 'Save to Files' : 'Save to Photos'}</Text></Pressable> : null}
      <Pressable onPress={() => void clearSession().then(() => router.replace('/home'))} style={styles.done}><Text style={styles.doneText}>Done</Text></Pressable>
      <View style={styles.privacy}><SymbolIcon name="lock.fill" size={12} tintColor="#77748A" /><Text style={styles.privacyText}>{"Your data stays private. You're in control."}</Text></View>
    </ScreenScroll>
  );
}

function OptionRow({ title, description, icon, value, onToggle, disabled = false, last = false }: { title: string; description: string; icon: string; value: boolean; onToggle(value: boolean): void; disabled?: boolean; last?: boolean }) {
  return <Pressable disabled={disabled} accessibilityRole="switch" accessibilityState={{ checked: value, disabled }} onPress={() => onToggle(!value)} style={[styles.optionRow, !last && styles.border, disabled && styles.disabled]}>
    <View style={styles.iconBox}><SymbolIcon name={icon} size={18} tintColor={colors.primaryDark} /></View>
    <View style={styles.flex}><Text style={styles.optionTitle}>{title}</Text><Text style={styles.optionDescription}>{description}</Text></View>
    <View pointerEvents="none"><Switch value={value} disabled={disabled} trackColor={{ true: colors.primary }} /></View>
  </Pressable>;
}

const styles = StyleSheet.create({
  heading: { alignItems: 'center', gap: 3 },
  title: { color: colors.label, fontSize: 22, lineHeight: 27, fontWeight: '900' },
  subtitle: { color: colors.secondaryLabel, fontSize: 12, lineHeight: 17, textAlign: 'center' },
  preview: { height: 250, overflow: 'hidden', borderRadius: 19, backgroundColor: '#EAE6EF' },
  image: { width: '100%', height: '100%' },
  protected: { position: 'absolute', left: 12, bottom: 12, minHeight: 34, flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 11, borderRadius: 17, backgroundColor: 'rgba(255,255,255,0.92)' },
  protectedText: { color: colors.primaryDark, fontSize: 11, fontWeight: '900' },
  sectionTitle: { color: colors.label, fontSize: 14, fontWeight: '800' },
  optionsCard: { overflow: 'hidden', borderWidth: 1, borderColor: colors.border, borderRadius: 18, backgroundColor: colors.card },
  optionRow: { minHeight: 66, flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 11, paddingVertical: 8 },
  optionBlock: { gap: 8, padding: 11, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.separator },
  optionHeading: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  iconBox: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center', borderRadius: 11, backgroundColor: colors.primarySoft },
  flex: { flex: 1, gap: 2 },
  optionTitle: { color: colors.label, fontSize: 12, fontWeight: '800' },
  optionDescription: { color: colors.secondaryLabel, fontSize: 10, lineHeight: 14 },
  border: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.separator },
  disabled: { opacity: 0.45 },
  storage: { minHeight: 78, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around', gap: 10, padding: 13, borderWidth: 1, borderColor: colors.border, borderRadius: 18, backgroundColor: colors.card },
  storageLabel: { color: colors.secondaryLabel, fontSize: 10 },
  storageValue: { color: colors.label, fontSize: 16, fontWeight: '900', fontVariant: ['tabular-nums'] },
  secondary: { minHeight: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, borderWidth: 1, borderColor: colors.border, borderRadius: 17, backgroundColor: colors.card },
  secondaryText: { color: colors.primaryDark, fontSize: 13, fontWeight: '800' },
  done: { minHeight: 34, alignItems: 'center', justifyContent: 'center' },
  doneText: { color: colors.primaryDark, fontSize: 12, fontWeight: '800' },
  privacy: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  privacyText: { color: colors.secondaryLabel, fontSize: 10 },
});
