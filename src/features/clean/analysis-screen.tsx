import { router } from 'expo-router';
import { useEffect, useRef } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import VeilrNative from '@veilr-native';
import { ScreenScroll } from '@/components/layout/screen-scroll';
import { PrimaryButton } from '@/components/ui/primary-button';
import { SymbolIcon } from '@/components/ui/symbol-icon';
import { useApp } from '@/context/app-provider';
import { colors } from '@/theme/colors';

export function AnalysisScreen() {
  const { session, settings, patchSession, setAnalysis, clearSession, haptic } = useApp();
  const started = useRef(false);

  useEffect(() => {
    if (session == null || started.current) return;
    started.current = true;
    patchSession({ state: 'analyzing', progress: 0.06, progressLabel: 'Reading your file…', error: undefined });
    const subscription = VeilrNative.addProgressListener((event) => {
      patchSession({ progress: event.progress, progressLabel: event.label });
    });
    const isPdf = session.asset.mimeType === 'application/pdf';
    void (isPdf
      ? VeilrNative.analyzePdf({ uri: session.asset.uri, detectors: settings.detectors })
      : VeilrNative.analyzeImage({ uri: session.asset.uri, detectors: settings.detectors }))
      .then(async (analysis) => {
        await setAnalysis(analysis);
        await haptic('success');
        router.replace('/privacy-check');
      })
      .catch(async (error: unknown) => {
        await haptic('error');
        patchSession({ state: 'failed', error: error instanceof Error ? error.message : 'The file could not be analyzed.' });
      })
      .finally(() => subscription?.remove());
    return () => subscription?.remove();
  }, [haptic, patchSession, session, setAnalysis, settings.detectors]);

  if (session == null) {
    return <ScreenScroll><PrimaryButton label="Return Home" onPress={() => router.replace('/home')} /></ScreenScroll>;
  }

  if (session.state === 'failed') {
    return (
      <ScreenScroll>
        <View style={styles.card}>
          <SymbolIcon name="exclamationmark.triangle.fill" size={40} tintColor={colors.danger} />
          <Text style={styles.title}>Unable to Analyze</Text>
          <Text selectable style={styles.message}>{session.error}</Text>
          <PrimaryButton label="Choose Another File" onPress={() => void clearSession().then(() => router.replace('/home'))} />
        </View>
      </ScreenScroll>
    );
  }

  return (
    <ScreenScroll>
      <View style={styles.card}>
        <View style={styles.progressRing}>
          <ActivityIndicator color={colors.primary} size="large" />
          <Text style={styles.percent}>{Math.round(session.progress * 100)}%</Text>
        </View>
        <Text style={styles.title}>Checking your file…</Text>
        <Text style={styles.message}>{session.progressLabel}</Text>
        <View style={styles.track}><View style={[styles.fill, { width: `${Math.max(4, session.progress * 100)}%` }]} /></View>
        <View style={styles.steps}>
          {['Reading content', 'Checking private text', 'Checking faces and codes', 'Inspecting metadata'].map((step, index) => (
            <View key={step} style={styles.step}>
              <SymbolIcon name={session.progress > (index + 1) * 0.2 ? 'checkmark.circle.fill' : 'circle'} size={16} tintColor={session.progress > (index + 1) * 0.2 ? colors.success : '#AAA6B5'} />
              <Text style={styles.stepText}>{step}</Text>
            </View>
          ))}
        </View>
        <Pressable onPress={() => void clearSession().then(() => router.replace('/home'))}>
          <Text style={styles.cancel}>Cancel</Text>
        </Pressable>
      </View>
    </ScreenScroll>
  );
}

const styles = StyleSheet.create({
  card: { alignItems: 'center', gap: 14, padding: 24, borderWidth: 1, borderColor: colors.border, borderRadius: 22, backgroundColor: colors.card },
  progressRing: { width: 88, height: 88, alignItems: 'center', justifyContent: 'center', borderRadius: 44, backgroundColor: colors.primarySoft },
  percent: { position: 'absolute', color: colors.primaryDark, fontSize: 11, fontWeight: '900' },
  title: { color: colors.label, fontSize: 20, fontWeight: '800' },
  message: { color: colors.secondaryLabel, fontSize: 13, lineHeight: 18, textAlign: 'center' },
  track: { width: '100%', height: 7, overflow: 'hidden', borderRadius: 4, backgroundColor: '#EAE5F2' },
  fill: { height: 7, borderRadius: 4, backgroundColor: colors.primary },
  steps: { width: '100%', gap: 10, padding: 12, borderRadius: 16, backgroundColor: '#FAF8FD' },
  step: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  stepText: { color: colors.secondaryLabel, fontSize: 12 },
  cancel: { color: colors.primaryDark, fontSize: 12, fontWeight: '800' },
});

