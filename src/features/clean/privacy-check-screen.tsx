import SegmentedControl from '@react-native-segmented-control/segmented-control';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { ScreenScroll } from '@/components/layout/screen-scroll';
import { PrimaryButton } from '@/components/ui/primary-button';
import { SymbolIcon } from '@/components/ui/symbol-icon';
import { useApp } from '@/context/app-provider';
import { colors } from '@/theme/colors';
import type { FindingCategory, FindingConfidence, PrivacyFinding } from '@/types/privacy';

const CATEGORY_LABELS: Record<FindingCategory, string> = {
  personal: 'Personal Info', identification: 'Identification', financial: 'Financial',
  authentication: 'Authentication', visual: 'Visual Elements', metadata: 'Metadata',
};

const CATEGORY_ICONS: Record<FindingCategory, string> = {
  personal: 'person.fill', identification: 'person.text.rectangle', financial: 'creditcard.fill',
  authentication: 'key.fill', visual: 'eye.fill', metadata: 'info.circle.fill',
};

const CONFIDENCE_COLOR: Record<FindingConfidence, string> = {
  high: colors.danger, medium: colors.warning, low: colors.success,
};

export function PrivacyCheckScreen() {
  const { session, patchSession } = useApp();
  const analysis = session?.analysis;
  if (session == null || analysis == null) {
    return <ScreenScroll><PrimaryButton label="Return Home" onPress={() => router.replace('/home')} /></ScreenScroll>;
  }

  const selectedCount = analysis.findings.filter((finding) => finding.selected).length;
  const categories = Array.from(new Set(analysis.findings.map((finding) => finding.category)));
  const setFindings = (findings: PrivacyFinding[]) => patchSession({ analysis: { ...analysis, findings } });
  const toggle = (id: string) => setFindings(analysis.findings.map((finding) => finding.id === id ? { ...finding, selected: !finding.selected } : finding));
  const selectAll = (selected: boolean) => setFindings(analysis.findings.map((finding) => ({ ...finding, selected })));

  return (
    <ScreenScroll gap={13}>
      <View style={styles.statusRow}>
        <View style={styles.statusBadge}><SymbolIcon name="checkmark.shield.fill" size={15} tintColor={colors.primaryDark} /><Text style={styles.statusText}>{analysis.findings.length} items found</Text></View>
        <View style={styles.statusBadge}><SymbolIcon name="lock.fill" size={13} /><Text style={styles.deviceText}>100% On-Device</Text></View>
      </View>

      {analysis.previewUris.length > 1 ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.pages}>
          {analysis.previewUris.map((uri, index) => <View key={uri} style={styles.pageThumb}><Image source={{ uri }} style={styles.thumbImage} contentFit="contain" /><Text style={styles.pageNumber}>{index + 1}</Text></View>)}
        </ScrollView>
      ) : null}
      <View style={styles.preview}>
        {analysis.previewUris[0] != null ? <Image source={{ uri: analysis.previewUris[0] }} style={styles.previewImage} contentFit="contain" /> : <SymbolIcon name="doc.richtext" size={62} tintColor={colors.primary} />}
        {analysis.findings.filter((finding) => finding.selected && finding.boundingBox != null && (finding.pageIndex ?? 0) === 0).map((finding) => (
          <View key={finding.id} pointerEvents="none" style={[styles.overlay, {
            left: `${finding.boundingBox!.x * 100}%`, top: `${finding.boundingBox!.y * 100}%`,
            width: `${finding.boundingBox!.width * 100}%`, height: `${finding.boundingBox!.height * 100}%`,
          }]} />
        ))}
      </View>

      {session.tool === 'id' ? (
        <View style={styles.watermarkCard}>
          <Text style={styles.sectionTitle}>Purpose Watermark</Text>
          <TextInput
            accessibilityLabel="Watermark text"
            autoCapitalize="characters"
            maxLength={80}
            onChangeText={(watermarkText) => patchSession({ watermarkText })}
            style={styles.input}
            value={session.watermarkText}
          />
          <SegmentedControl
            values={['Center', 'Diagonal', 'Footer']}
            selectedIndex={['center','diagonal','footer'].indexOf(session.watermarkPlacement)}
            onChange={({ nativeEvent }) => patchSession({ watermarkPlacement: ['center','diagonal','footer'][nativeEvent.selectedSegmentIndex] as typeof session.watermarkPlacement })}
          />
        </View>
      ) : null}

      <View style={styles.selectRow}>
        <Text style={styles.sectionTitle}>Sensitive Data Detected</Text>
        <Pressable onPress={() => selectAll(selectedCount !== analysis.findings.length)}><Text style={styles.selectAll}>{selectedCount === analysis.findings.length ? 'Deselect All' : 'Select All'}</Text></Pressable>
      </View>

      {analysis.findings.length === 0 ? (
        <View style={styles.cleanCard}><SymbolIcon name="checkmark.seal.fill" size={29} tintColor={colors.success} /><Text style={styles.findingTitle}>No privacy risks detected</Text><Text style={styles.findingValue}>You can still use Manual Edit before exporting.</Text></View>
      ) : categories.map((category) => {
        const findings = analysis.findings.filter((finding) => finding.category === category);
        return (
          <View key={category} style={styles.group}>
            <View style={styles.groupHeader}>
              <SymbolIcon name={CATEGORY_ICONS[category]} size={17} tintColor={colors.primaryDark} />
              <Text style={styles.groupTitle}>{CATEGORY_LABELS[category]}</Text>
              <View style={styles.count}><Text style={styles.countText}>{findings.length}</Text></View>
            </View>
            {findings.map((finding, index) => (
              <Pressable key={finding.id} accessibilityRole="switch" accessibilityState={{ checked: finding.selected }} onPress={() => toggle(finding.id)} style={[styles.finding, index > 0 && styles.border]}>
                <View style={[styles.findingIcon, { backgroundColor: `${CONFIDENCE_COLOR[finding.confidence]}14` }]}><SymbolIcon name={finding.type === 'face' ? 'face.smiling' : finding.type.includes('code') || finding.type === 'barcode' ? 'qrcode' : 'text.viewfinder'} size={17} tintColor={CONFIDENCE_COLOR[finding.confidence]} /></View>
                <View style={styles.findingCopy}>
                  <Text style={styles.findingTitle}>{finding.label}</Text>
                  {finding.displayValue != null ? <Text selectable numberOfLines={1} style={styles.findingValue}>{finding.displayValue}</Text> : null}
                </View>
                <Text style={[styles.confidence, { color: CONFIDENCE_COLOR[finding.confidence] }]}>{finding.confidence}</Text>
                <SymbolIcon name={finding.selected ? 'checkmark.circle.fill' : 'circle'} size={21} tintColor={finding.selected ? colors.primaryDark : '#AAA6B5'} />
              </Pressable>
            ))}
          </View>
        );
      })}

      <PrimaryButton
        icon="wand.and.stars"
        label={selectedCount === 0 ? 'Continue to Export' : `Clean ${selectedCount} Selected Item${selectedCount === 1 ? '' : 's'}`}
        onPress={() => router.push('/ready-to-share')}
      />
      <Pressable accessibilityRole="button" onPress={() => router.push('/manual-edit')} style={styles.secondaryButton}>
        <SymbolIcon name="pencil.tip.crop.circle" size={18} tintColor={colors.primaryDark} />
        <Text style={styles.secondaryText}>Manual Edit</Text>
      </Pressable>
    </ScreenScroll>
  );
}

const styles = StyleSheet.create({
  statusRow: { flexDirection: 'row', justifyContent: 'space-between', gap: 8 },
  statusBadge: { minHeight: 34, flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 10, borderWidth: 1, borderColor: colors.border, borderRadius: 17, backgroundColor: colors.card },
  statusText: { color: colors.primaryDark, fontSize: 11, fontWeight: '800' },
  deviceText: { color: colors.label, fontSize: 10, fontWeight: '700' },
  preview: { height: 280, overflow: 'hidden', alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: colors.border, borderRadius: 19, backgroundColor: colors.card },
  previewImage: { width: '100%', height: '100%' },
  overlay: { position: 'absolute', borderWidth: 1.5, borderColor: colors.primary, borderRadius: 4, backgroundColor: 'rgba(139,77,255,0.24)' },
  pages: { gap: 8 },
  pageThumb: { width: 70, height: 86, overflow: 'hidden', borderWidth: 1, borderColor: colors.border, borderRadius: 11, backgroundColor: colors.card },
  thumbImage: { width: '100%', height: '100%' },
  pageNumber: { position: 'absolute', right: 4, bottom: 4, minWidth: 19, padding: 2, color: colors.white, fontSize: 9, fontWeight: '800', textAlign: 'center', borderRadius: 10, backgroundColor: colors.primaryDark },
  watermarkCard: { gap: 9, padding: 12, borderWidth: 1, borderColor: colors.border, borderRadius: 17, backgroundColor: colors.card },
  input: { minHeight: 42, paddingHorizontal: 11, color: colors.label, fontSize: 12, borderWidth: 1, borderColor: colors.border, borderRadius: 11, backgroundColor: '#FBFAFD' },
  selectRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  sectionTitle: { color: colors.label, fontSize: 14, fontWeight: '800' },
  selectAll: { color: colors.primaryDark, fontSize: 11, fontWeight: '800' },
  group: { overflow: 'hidden', borderWidth: 1, borderColor: colors.border, borderRadius: 18, backgroundColor: colors.card },
  groupHeader: { minHeight: 48, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 12, backgroundColor: '#FBF9FE' },
  groupTitle: { flex: 1, color: colors.label, fontSize: 13, fontWeight: '800' },
  count: { minWidth: 25, paddingHorizontal: 7, paddingVertical: 4, borderRadius: 12, backgroundColor: colors.primarySoft },
  countText: { color: colors.primaryDark, fontSize: 10, fontWeight: '900', textAlign: 'center' },
  finding: { minHeight: 61, flexDirection: 'row', alignItems: 'center', gap: 9, paddingHorizontal: 11, paddingVertical: 8 },
  findingIcon: { width: 34, height: 34, alignItems: 'center', justifyContent: 'center', borderRadius: 10 },
  findingCopy: { flex: 1, minWidth: 0, gap: 2 },
  findingTitle: { color: colors.label, fontSize: 12, lineHeight: 16, fontWeight: '800' },
  findingValue: { color: colors.secondaryLabel, fontSize: 10, lineHeight: 14 },
  confidence: { fontSize: 9, fontWeight: '900', textTransform: 'uppercase' },
  border: { borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: colors.separator },
  cleanCard: { alignItems: 'center', gap: 7, padding: 18, borderWidth: 1, borderColor: colors.border, borderRadius: 18, backgroundColor: colors.card },
  secondaryButton: { minHeight: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, borderWidth: 1, borderColor: colors.border, borderRadius: 17, backgroundColor: colors.card },
  secondaryText: { color: colors.primaryDark, fontSize: 13, fontWeight: '800' },
});

