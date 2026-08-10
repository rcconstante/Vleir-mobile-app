import * as DocumentPicker from 'expo-document-picker';
import * as ImagePicker from 'expo-image-picker';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';

import VeilrNative from '@veilr-native';
import { ScreenScroll } from '@/components/layout/screen-scroll';
import { PrimaryButton } from '@/components/ui/primary-button';
import { SymbolIcon } from '@/components/ui/symbol-icon';
import { useApp } from '@/context/app-provider';
import { PRIVACY_TOOLS } from '@/features/tools/privacy-tools';
import { colors } from '@/theme/colors';
import type { ImportedAsset, PrivacyToolId } from '@/types/privacy';

type ImportSource = 'photos' | 'camera' | 'files' | 'scanner';

export function ImportScreen({ tool }: { tool: PrivacyToolId }) {
  const { canUseTool, pro, smartScansUsed, startSession, startManualSession } = useApp();
  const meta = PRIVACY_TOOLS.find((item) => item.id === tool)!;
  const proLocked = !pro.active && (tool === 'id' || tool === 'document');
  const manualOnly = !pro.active && !proLocked && !canUseTool(tool);

  const proceed = async (asset: ImportedAsset) => {
    const prepared = await VeilrNative.prepareSession(asset.uri);
    const privateAsset = { ...asset, uri: prepared.uri, fileSize: prepared.fileSize || asset.fileSize };
    if (manualOnly) {
      startManualSession(tool, privateAsset);
      router.replace('/manual-edit');
    } else {
      startSession(tool, privateAsset);
      router.replace('/analyzing');
    }
  };

  const choose = async (source: ImportSource) => {
    if (proLocked) return;
    try {
      if (source === 'photos' || source === 'camera') {
        if (source === 'camera') {
          const permission = await ImagePicker.requestCameraPermissionsAsync();
          if (!permission.granted) {
            Alert.alert('Camera Access Needed', 'Allow camera access in Settings to capture a file.');
            return;
          }
        }
        const result = source === 'photos'
          ? await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 1, allowsEditing: false })
          : await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], quality: 1, allowsEditing: false });
        const asset = result.assets?.[0];
        if (result.canceled || asset == null) return;
        await proceed({
          uri: asset.uri,
          fileName: asset.fileName ?? 'Veilr Image.jpg',
          mimeType: asset.mimeType ?? 'image/jpeg',
          fileSize: asset.fileSize ?? 0,
          assetId: asset.assetId ?? undefined,
        });
        return;
      }
      if (source === 'scanner') {
        await proceed(await VeilrNative.scanDocument());
        return;
      }
      const result = await DocumentPicker.getDocumentAsync({
        type: tool === 'document' ? ['application/pdf', 'image/*'] : 'image/*',
        copyToCacheDirectory: true,
        multiple: false,
      });
      const asset = result.assets?.[0];
      if (result.canceled || asset == null) return;
      await proceed({
        uri: asset.uri,
        fileName: asset.name,
        mimeType: asset.mimeType ?? (tool === 'document' ? 'application/pdf' : 'image/jpeg'),
        fileSize: asset.size ?? 0,
      });
    } catch (error) {
      Alert.alert('Unable to Import', error instanceof Error ? error.message : 'This file could not be opened.');
    }
  };

  if (proLocked) {
    return (
      <ScreenScroll>
        <View style={styles.lockedCard}>
          <SymbolIcon name="lock.shield.fill" size={42} tintColor={colors.primary} />
          <Text style={styles.title}>{tool === 'id' || tool === 'document' ? 'Veilr Pro feature' : 'Weekly smart scans used'}</Text>
          <Text style={styles.center}>
            {`${meta.title} is included with the lifetime Veilr Pro unlock.`}
          </Text>
          <PrimaryButton label="View Veilr Pro" icon="infinity" onPress={() => router.replace('/settings')} />
        </View>
      </ScreenScroll>
    );
  }

  const sources: { id: ImportSource; title: string; description: string; icon: string }[] = [
    { id: 'photos', title: 'Photo Library', description: 'Choose with Apple Photos Picker', icon: 'photo.on.rectangle' },
    { id: 'camera', title: 'Camera', description: 'Capture a new image', icon: 'camera.fill' },
    { id: 'files', title: 'Files', description: 'Import from the Files app', icon: 'folder.fill' },
    ...(tool === 'document' ? [{ id: 'scanner' as const, title: 'Scan Document', description: 'Use Apple document scanning', icon: 'doc.viewfinder' }] : []),
  ];

  return (
    <ScreenScroll>
      <View style={styles.hero}>
        <Image source={meta.image} style={styles.heroImage} contentFit="contain" />
        <View style={styles.heroCopy}>
          <Text accessibilityRole="header" style={styles.title}>{meta.title}</Text>
          <Text style={styles.description}>{meta.description}</Text>
        </View>
      </View>
      <View style={styles.privacyBadge}>
        <SymbolIcon name={manualOnly ? 'hand.draw.fill' : 'lock.fill'} size={14} tintColor={colors.primaryDark} />
        <Text style={styles.privacyText}>{manualOnly ? 'Weekly smart scans used. Manual redaction and metadata removal remain available.' : 'Your selected file is processed entirely on this iPhone.'}</Text>
      </View>
      <View style={styles.sourceList}>
        {sources.map((source) => (
          <Pressable key={source.id} onPress={() => void choose(source.id)} style={({ pressed }) => [styles.sourceRow, pressed && styles.pressed]}>
            <View style={styles.iconBox}><SymbolIcon name={source.icon} size={21} tintColor={colors.primaryDark} /></View>
            <View style={styles.flex}>
              <Text style={styles.sourceTitle}>{source.title}</Text>
              <Text style={styles.sourceDescription}>{source.description}</Text>
            </View>
            <SymbolIcon name="chevron.right" size={15} tintColor="#9894A7" />
          </Pressable>
        ))}
      </View>
      {!pro.active ? <Text style={styles.counter}>{Math.max(0, 5 - smartScansUsed)} free smart scans remaining this week</Text> : null}
    </ScreenScroll>
  );
}

const styles = StyleSheet.create({
  hero: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  heroImage: { width: 64, height: 64 },
  heroCopy: { flex: 1, gap: 4 },
  title: { color: colors.label, fontSize: 21, lineHeight: 26, fontWeight: '800' },
  description: { color: colors.secondaryLabel, fontSize: 13, lineHeight: 18 },
  privacyBadge: { minHeight: 46, flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 13, borderRadius: 15, backgroundColor: colors.primarySoft },
  privacyText: { flex: 1, color: colors.primaryDark, fontSize: 11, lineHeight: 15, fontWeight: '700' },
  sourceList: { gap: 9 },
  sourceRow: { minHeight: 68, flexDirection: 'row', alignItems: 'center', gap: 11, padding: 12, borderWidth: 1, borderColor: colors.border, borderRadius: 18, backgroundColor: colors.card },
  iconBox: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center', borderRadius: 12, backgroundColor: colors.primarySoft },
  sourceTitle: { color: colors.label, fontSize: 14, fontWeight: '800' },
  sourceDescription: { color: colors.secondaryLabel, fontSize: 11, lineHeight: 15 },
  flex: { flex: 1, gap: 2 },
  pressed: { opacity: 0.72 },
  counter: { color: colors.secondaryLabel, fontSize: 10, textAlign: 'center' },
  lockedCard: { gap: 13, alignItems: 'center', padding: 24, borderWidth: 1, borderColor: colors.border, borderRadius: 22, backgroundColor: colors.card },
  center: { color: colors.secondaryLabel, fontSize: 13, lineHeight: 19, textAlign: 'center' },
});
