import Slider from '@react-native-community/slider';
import SegmentedControl from '@react-native-segmented-control/segmented-control';
import { Stack, useLocalSearchParams } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { ScreenScroll } from '@/components/layout/screen-scroll';
import { SettingsRow, SettingsSection } from '@/components/settings/settings-components';
import { useApp } from '@/context/app-provider';
import { colors } from '@/theme/colors';
import type { AppSettings } from '@/types/settings';

const TITLES = {
  privacy: 'Privacy & Storage', cleaning: 'Cleaning Defaults', detection: 'Detection',
  export: 'Export Defaults', security: 'Security', about: 'About Privacy',
} as const;

type Section = keyof typeof TITLES;

export default function SettingsDetailRoute() {
  const { section: rawSection } = useLocalSearchParams<{ section: string }>();
  const section: Section = rawSection in TITLES ? rawSection as Section : 'privacy';
  return (
    <>
      <Stack.Title>{TITLES[section]}</Stack.Title>
      <SettingsDetail section={section} />
    </>
  );
}

function Choice({ values, selected, onChange }: { values: string[]; selected: number; onChange(index: number): void }) {
  return (
    <View style={styles.choice}>
      <SegmentedControl values={values} selectedIndex={selected} onChange={({ nativeEvent }) => onChange(nativeEvent.selectedSegmentIndex)} />
    </View>
  );
}

function SettingsDetail({ section }: { section: Section }) {
  const { settings, updateSettings, updateDetectors } = useApp();
  if (section === 'privacy') {
    return <ScreenScroll>
      <SettingsSection title="Privacy">
        <SettingsRow title="Automatically Remove Metadata" description="Recommended for every export" symbol="wand.and.stars" toggle={settings.autoRemoveMetadata} onToggle={(value) => void updateSettings({ autoRemoveMetadata: value })} />
        <SettingsRow title="Keep Recent History" description="Store only non-sensitive summaries" symbol="clock" toggle={settings.keepHistory} onToggle={(value) => void updateSettings({ keepHistory: value })} />
        <SettingsRow title="Store Thumbnails" description="Off by default for privacy" symbol="photo" toggle={settings.storeThumbnails} onToggle={(value) => void updateSettings({ storeThumbnails: value })} />
        <SettingsRow last title="Show Privacy Warnings" symbol="exclamationmark.shield" toggle={settings.showPrivacyWarnings} onToggle={(value) => void updateSettings({ showPrivacyWarnings: value })} />
      </SettingsSection>
      <SettingsSection title="Temporary Files">
        <Choice values={['Now', '1 hour', '24 hours', 'Never']} selected={['immediately','one-hour','twenty-four-hours','never'].indexOf(settings.deleteTemporaryFiles)} onChange={(index) => void updateSettings({ deleteTemporaryFiles: ['immediately','one-hour','twenty-four-hours','never'][index] as AppSettings['deleteTemporaryFiles'] })} />
      </SettingsSection>
    </ScreenScroll>;
  }
  if (section === 'cleaning') {
    return <ScreenScroll>
      <SettingsSection title="Redaction Style">
        <Choice values={['Blur', 'Pixelate', 'Blackout']} selected={['blur','pixelate','blackout'].indexOf(settings.redactionStyle)} onChange={(index) => void updateSettings({ redactionStyle: ['blur','pixelate','blackout'][index] as AppSettings['redactionStyle'] })} />
      </SettingsSection>
      <SettingsSection title={`Brush Size · ${Math.round(settings.brushSize)} px`}>
        <View style={styles.slider}><Slider minimumValue={12} maximumValue={96} step={1} value={settings.brushSize} minimumTrackTintColor={colors.primary} onSlidingComplete={(value) => void updateSettings({ brushSize: value })} /></View>
      </SettingsSection>
      <SettingsSection>
        <SettingsRow title="Ask Before Cleaning" symbol="questionmark.circle" toggle={settings.askBeforeCleaning} onToggle={(value) => void updateSettings({ askBeforeCleaning: value })} />
        <SettingsRow last title="Auto-select High Risk" symbol="exclamationmark.triangle.fill" toggle={settings.autoSelectHighRisk} onToggle={(value) => void updateSettings({ autoSelectHighRisk: value })} />
      </SettingsSection>
    </ScreenScroll>;
  }
  if (section === 'detection') {
    const detectors: [keyof AppSettings['detectors'], string, string][] = [
      ['phone','Phone Numbers','phone.fill'], ['email','Email Addresses','envelope.fill'], ['address','Addresses','house.fill'],
      ['name','Names','person.fill'], ['date','Dates','calendar'], ['face','Faces','face.smiling'], ['qr','QR Codes','qrcode'],
      ['barcode','Barcodes','barcode'], ['financial','Financial Information','creditcard.fill'], ['idNumber','ID Numbers','person.text.rectangle'],
    ];
    return <ScreenScroll><SettingsSection title="On-device Detectors">
      {detectors.map(([key, label, icon], index) => <SettingsRow key={key} last={index === detectors.length - 1} title={label} symbol={icon} toggle={settings.detectors[key]} onToggle={(value) => void updateDetectors({ [key]: value })} />)}
    </SettingsSection></ScreenScroll>;
  }
  if (section === 'export') {
    return <ScreenScroll>
      <SettingsSection title="Default Format"><Choice values={['JPEG','HEIC','PNG']} selected={['jpeg','heic','png'].indexOf(settings.exportFormat)} onChange={(index) => void updateSettings({ exportFormat: ['jpeg','heic','png'][index] as AppSettings['exportFormat'] })} /></SettingsSection>
      <SettingsSection title="Default Quality"><Choice values={['Best','High','Balanced','Small']} selected={['best','high','balanced','small'].indexOf(settings.imageQuality)} onChange={(index) => void updateSettings({ imageQuality: ['best','high','balanced','small'][index] as AppSettings['imageQuality'] })} /></SettingsSection>
      <SettingsSection>
        <SettingsRow title="Keep Resolution" symbol="arrow.up.left.and.arrow.down.right" toggle={settings.keepResolution} onToggle={(value) => void updateSettings({ keepResolution: value })} />
        <SettingsRow title="Save Clean Copy" symbol="doc.badge.plus" toggle={settings.saveCleanCopy} onToggle={(value) => void updateSettings({ saveCleanCopy: value })} />
        <SettingsRow title="Replace Original" description="Always asks for confirmation" symbol="arrow.triangle.2.circlepath" toggle={settings.replaceOriginal} onToggle={(value) => void updateSettings({ replaceOriginal: value })} />
        <SettingsRow last title="Strip All Metadata" symbol="shield.lefthalf.filled" toggle={settings.stripAllMetadata} onToggle={(value) => void updateSettings({ stripAllMetadata: value })} />
      </SettingsSection>
    </ScreenScroll>;
  }
  if (section === 'security') {
    return <ScreenScroll>
      <SettingsSection>
        <SettingsRow title="Face ID Lock" symbol="faceid" toggle={settings.faceIdLock} onToggle={(value) => void updateSettings({ faceIdLock: value })} />
        <SettingsRow last title="Hide App Switcher Preview" symbol="rectangle.slash" toggle={settings.protectAppSwitcher} onToggle={(value) => void updateSettings({ protectAppSwitcher: value })} />
      </SettingsSection>
      <SettingsSection title="Lock After"><Choice values={['Now','1 min','5 min','15 min']} selected={['immediately','one-minute','five-minutes','fifteen-minutes'].indexOf(settings.lockTimeout)} onChange={(index) => void updateSettings({ lockTimeout: ['immediately','one-minute','five-minutes','fifteen-minutes'][index] as AppSettings['lockTimeout'] })} /></SettingsSection>
    </ScreenScroll>;
  }
  return <ScreenScroll>
    <View style={styles.about}>
      <Text style={styles.aboutTitle}>Private by architecture.</Text>
      <Text selectable style={styles.aboutText}>Veilr analyzes and cleans files on this iPhone. It has no account system, cloud processing, advertising, or analytics SDK. OCR results, document text, GPS coordinates, IDs, and barcode contents are never written to the history database or technical logs.</Text>
      <Text style={styles.aboutTitle}>Your originals stay untouched.</Text>
      <Text selectable style={styles.aboutText}>Veilr creates a flattened clean copy by default. Temporary working files are removed according to your privacy setting.</Text>
    </View>
  </ScreenScroll>;
}

const styles = StyleSheet.create({
  choice: { padding: 12 },
  slider: { paddingHorizontal: 10, paddingVertical: 14 },
  about: { gap: 10, padding: 16, borderWidth: 1, borderColor: colors.border, borderRadius: 18, backgroundColor: colors.card },
  aboutTitle: { color: colors.label, fontSize: 16, fontWeight: '800' },
  aboutText: { color: colors.secondaryLabel, fontSize: 13, lineHeight: 19 },
});
