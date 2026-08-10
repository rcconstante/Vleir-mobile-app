import Slider from '@react-native-community/slider';
import SegmentedControl from '@react-native-segmented-control/segmented-control';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import { PanResponder, Pressable, StyleSheet, Text, View } from 'react-native';

import { ScreenScroll } from '@/components/layout/screen-scroll';
import { PrimaryButton } from '@/components/ui/primary-button';
import { SymbolIcon } from '@/components/ui/symbol-icon';
import { useApp } from '@/context/app-provider';
import { colors } from '@/theme/colors';
import type { BoundingBox, RedactionOperation, RedactionStyle, SelectionMode } from '@/types/privacy';

function id() {
  return `manual-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export function ManualEditorScreen() {
  const { session, settings, patchSession, setRedactions } = useApp();
  const [style, setStyle] = useState<RedactionStyle>(settings.redactionStyle);
  const [mode, setMode] = useState<SelectionMode>('brush');
  const [brushSize, setBrushSize] = useState(settings.brushSize);
  const [undone, setUndone] = useState<RedactionOperation>();
  const [draft, setDraft] = useState<BoundingBox>();
  const layout = useRef({ width: 1, height: 1 });
  const start = useRef({ x: 0, y: 0 });
  const styleRef = useRef(style);
  const modeRef = useRef(mode);
  const brushRef = useRef(brushSize);
  useEffect(() => {
    styleRef.current = style;
    modeRef.current = mode;
    brushRef.current = brushSize;
  }, [brushSize, mode, style]);

  // PanResponder owns these mutable gesture values outside React's render cycle.
  // eslint-disable-next-line react-hooks/refs
  const responder = useMemo(() => PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onMoveShouldSetPanResponder: () => true,
    onPanResponderGrant: (event) => {
      start.current = { x: event.nativeEvent.locationX, y: event.nativeEvent.locationY };
    },
    onPanResponderMove: (event) => {
      const { width, height } = layout.current;
      const current = { x: event.nativeEvent.locationX, y: event.nativeEvent.locationY };
      const size = modeRef.current === 'brush' ? brushRef.current : 0;
      const left = Math.max(0, Math.min(start.current.x, current.x) - size / 2);
      const top = Math.max(0, Math.min(start.current.y, current.y) - size / 2);
      const right = Math.min(width, Math.max(start.current.x, current.x) + size / 2);
      const bottom = Math.min(height, Math.max(start.current.y, current.y) + size / 2);
      setDraft({ x: left / width, y: top / height, width: Math.max(0.015, (right - left) / width), height: Math.max(0.015, (bottom - top) / height) });
    },
    onPanResponderRelease: () => {
      setDraft((box) => {
        if (box != null) {
          setRedactions([...(session?.redactions ?? []), { id: id(), style: styleRef.current, boundingBox: box }]);
          setUndone(undefined);
        }
        return undefined;
      });
    },
    onPanResponderTerminate: () => setDraft(undefined),
  }), [session?.redactions, setRedactions]);

  if (session == null || session.analysis == null) {
    return <ScreenScroll><PrimaryButton label="Return Home" onPress={() => router.replace('/home')} /></ScreenScroll>;
  }
  const preview = session.analysis.previewUris[0] ?? session.asset.uri;
  const undo = () => {
    const last = session.redactions.at(-1);
    if (last == null) return;
    setUndone(last);
    setRedactions(session.redactions.slice(0, -1));
  };
  const redo = () => {
    if (undone == null) return;
    setRedactions([...session.redactions, undone]);
    setUndone(undefined);
  };

  return (
    <ScreenScroll gap={12}>
      <View style={styles.tip}><SymbolIcon name="sparkles" size={15} tintColor={colors.primaryDark} /><Text style={styles.tipText}>Brush over anything you want to redact.</Text></View>
      <View
        {...responder.panHandlers}
        accessibilityLabel="Manual redaction canvas"
        onLayout={(event) => { layout.current = event.nativeEvent.layout; }}
        style={styles.canvas}
      >
        <Image source={{ uri: preview }} style={styles.image} contentFit="contain" />
        {session.redactions.map((operation) => <View key={operation.id} pointerEvents="none" style={[styles.redaction, operation.style === 'blackout' && styles.blackout, {
          left: `${operation.boundingBox.x * 100}%`, top: `${operation.boundingBox.y * 100}%`, width: `${operation.boundingBox.width * 100}%`, height: `${operation.boundingBox.height * 100}%`,
        }]} />)}
        {draft != null ? <View pointerEvents="none" style={[styles.draft, { left: `${draft.x * 100}%`, top: `${draft.y * 100}%`, width: `${draft.width * 100}%`, height: `${draft.height * 100}%` }]} /> : null}
        {session.crop != null ? <View pointerEvents="none" style={[styles.crop, { left: `${session.crop.x * 100}%`, top: `${session.crop.y * 100}%`, width: `${session.crop.width * 100}%`, height: `${session.crop.height * 100}%` }]} /> : null}
      </View>

      <View style={styles.toolbar}>
        {([
          ['blur','drop.fill','Blur'], ['pixelate','squareshape.split.3x3','Pixelate'], ['blackout','square.fill','Blackout'],
        ] as const).map(([value, icon, label]) => <Pressable key={value} onPress={() => setStyle(value)} style={[styles.tool, style === value && styles.toolActive]}><SymbolIcon name={icon} size={20} tintColor={style === value ? colors.primaryDark : colors.navy} /><Text style={[styles.toolText, style === value && styles.toolTextActive]}>{label}</Text></Pressable>)}
        <Pressable onPress={() => patchSession({ crop: session.crop == null ? { x: 0.05, y: 0.05, width: 0.9, height: 0.9 } : undefined })} style={[styles.tool, session.crop != null && styles.toolActive]}><SymbolIcon name="crop" size={20} tintColor={session.crop != null ? colors.primaryDark : colors.navy} /><Text style={styles.toolText}>Crop</Text></Pressable>
      </View>

      <View style={styles.controls}>
        <View style={styles.controlHeader}><Text style={styles.controlTitle}>Brush Size</Text><Text style={styles.value}>{Math.round(brushSize)} px</Text></View>
        <Slider minimumValue={12} maximumValue={96} step={1} value={brushSize} minimumTrackTintColor={colors.primary} onValueChange={setBrushSize} />
        <SegmentedControl values={['Brush','Rectangle']} selectedIndex={mode === 'brush' ? 0 : 1} onChange={({ nativeEvent }) => setMode(nativeEvent.selectedSegmentIndex === 0 ? 'brush' : 'rectangle')} />
        <View style={styles.historyRow}>
          <Pressable disabled={session.redactions.length === 0} onPress={undo} style={styles.history}><SymbolIcon name="arrow.uturn.backward" size={17} tintColor={colors.primaryDark} /><Text style={styles.historyText}>Undo</Text></Pressable>
          <Pressable disabled={undone == null} onPress={redo} style={styles.history}><SymbolIcon name="arrow.uturn.forward" size={17} tintColor={colors.primaryDark} /><Text style={styles.historyText}>Redo</Text></Pressable>
        </View>
      </View>
      <PrimaryButton
        label={session.state === 'editing' ? 'Continue to Export' : 'Done Editing'}
        icon="checkmark"
        onPress={() => session.state === 'editing' ? router.replace('/ready-to-share') : router.back()}
      />
    </ScreenScroll>
  );
}

const styles = StyleSheet.create({
  tip: { alignSelf: 'center', minHeight: 38, flexDirection: 'row', alignItems: 'center', gap: 7, paddingHorizontal: 12, borderRadius: 19, backgroundColor: colors.primarySoft },
  tipText: { color: colors.secondaryLabel, fontSize: 11, fontWeight: '700' },
  canvas: { height: 390, overflow: 'hidden', borderRadius: 18, backgroundColor: '#ECE8F1' },
  image: { width: '100%', height: '100%' },
  redaction: { position: 'absolute', borderRadius: 4, backgroundColor: 'rgba(139,77,255,0.62)' },
  blackout: { backgroundColor: '#171B36' },
  draft: { position: 'absolute', borderWidth: 2, borderColor: colors.primary, borderRadius: 4, backgroundColor: 'rgba(139,77,255,0.2)' },
  crop: { position: 'absolute', borderWidth: 2, borderColor: colors.white, borderStyle: 'dashed' },
  toolbar: { flexDirection: 'row', gap: 5, justifyContent: 'space-between' },
  tool: { flex: 1, minHeight: 58, alignItems: 'center', justifyContent: 'center', gap: 4, borderRadius: 14, backgroundColor: colors.card },
  toolActive: { backgroundColor: colors.primarySoft },
  toolText: { color: colors.secondaryLabel, fontSize: 9, fontWeight: '700' },
  toolTextActive: { color: colors.primaryDark },
  controls: { gap: 10, padding: 13, borderWidth: 1, borderColor: colors.border, borderRadius: 18, backgroundColor: colors.card },
  controlHeader: { flexDirection: 'row', justifyContent: 'space-between' },
  controlTitle: { color: colors.label, fontSize: 13, fontWeight: '800' },
  value: { color: colors.secondaryLabel, fontSize: 12, fontVariant: ['tabular-nums'] },
  historyRow: { flexDirection: 'row', gap: 8 },
  history: { flex: 1, minHeight: 38, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, borderRadius: 12, backgroundColor: '#F7F4FB' },
  historyText: { color: colors.primaryDark, fontSize: 11, fontWeight: '800' },
});
