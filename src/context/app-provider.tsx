import * as Haptics from 'expo-haptics';
import { createContext, type ReactNode, use, useCallback, useEffect, useMemo, useState } from 'react';

import VeilrNative from '@veilr-native';
import { canUseSmartTool } from '@/domain/privacy-rules';
import {
  deleteCleaningJob,
  getWeeklySmartScanCount,
  initializeDatabase,
  insertCleaningJob,
  listCleaningJobs,
  loadOnboardingComplete,
  loadSettings,
  recordSmartScan,
  saveOnboardingComplete,
  saveSettings,
} from '@/services/database';
import type {
  CleaningJob,
  CleaningSession,
  ExportResult,
  ImportedAsset,
  PrivacyAnalysis,
  PrivacyToolId,
  RedactionOperation,
} from '@/types/privacy';
import { defaultSettings, type AppSettings, type ProEntitlement } from '@/types/settings';

type AppContextValue = {
  ready: boolean;
  onboardingComplete: boolean;
  completeOnboarding(): Promise<void>;
  settings: AppSettings;
  updateSettings(update: Partial<AppSettings>): Promise<void>;
  updateDetectors(update: Partial<AppSettings['detectors']>): Promise<void>;
  jobs: CleaningJob[];
  removeJob(id: string): Promise<void>;
  session?: CleaningSession;
  startSession(tool: PrivacyToolId, asset: ImportedAsset): void;
  startManualSession(tool: PrivacyToolId, asset: ImportedAsset): void;
  patchSession(update: Partial<CleaningSession>): void;
  setAnalysis(analysis: PrivacyAnalysis): Promise<void>;
  setRedactions(redactions: RedactionOperation[]): void;
  completeExport(result: ExportResult): Promise<void>;
  clearSession(): Promise<void>;
  pro: ProEntitlement;
  purchasePro(): Promise<void>;
  restorePurchases(): Promise<void>;
  proBusy: boolean;
  proError?: string;
  smartScansUsed: number;
  canUseTool(tool: PrivacyToolId): boolean;
  haptic(kind?: 'selection' | 'success' | 'error'): Promise<void>;
};

const AppContext = createContext<AppContextValue | null>(null);
const PRODUCT_ID = 'com.veilr.pro.lifetime' as const;

function createId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [onboardingComplete, setOnboardingComplete] = useState(false);
  const [settings, setSettings] = useState<AppSettings>(defaultSettings);
  const [jobs, setJobs] = useState<CleaningJob[]>([]);
  const [session, setSession] = useState<CleaningSession>();
  const [smartScansUsed, setSmartScansUsed] = useState(0);
  const [pro, setPro] = useState<ProEntitlement>({ active: false, productId: PRODUCT_ID });
  const [proBusy, setProBusy] = useState(false);
  const [proError, setProError] = useState<string>();

  useEffect(() => {
    let active = true;
    void (async () => {
      await initializeDatabase();
      const [savedOnboarding, savedSettings, savedJobs, scans] = await Promise.all([
        loadOnboardingComplete(),
        loadSettings(),
        listCleaningJobs(),
        getWeeklySmartScanCount(),
      ]);
      let entitlement: ProEntitlement = { active: false, productId: PRODUCT_ID };
      if (VeilrNative.available) {
        try {
          entitlement = await VeilrNative.getProEntitlement();
        } catch {
          // StoreKit can be temporarily unavailable; free functionality remains usable.
        }
      }
      if (!active) return;
      setOnboardingComplete(savedOnboarding);
      setSettings(savedSettings);
      setJobs(savedJobs);
      setSmartScansUsed(scans);
      setPro(entitlement);
      setReady(true);
    })();
    return () => {
      active = false;
    };
  }, []);

  const completeOnboarding = useCallback(async () => {
    await saveOnboardingComplete(true);
    setOnboardingComplete(true);
  }, []);

  const updateSettings = useCallback(async (update: Partial<AppSettings>) => {
    setSettings((current) => {
      const next = { ...current, ...update };
      void saveSettings(next);
      return next;
    });
  }, []);

  const updateDetectors = useCallback(async (update: Partial<AppSettings['detectors']>) => {
    setSettings((current) => {
      const next = { ...current, detectors: { ...current.detectors, ...update } };
      void saveSettings(next);
      return next;
    });
  }, []);

  const startSession = useCallback((tool: PrivacyToolId, asset: ImportedAsset) => {
    setSession({
      id: createId('session'),
      tool,
      asset,
      state: 'importing',
      progress: 0,
      progressLabel: 'Preparing your file…',
      redactions: [],
      watermarkText: 'FOR ACCOUNT VERIFICATION ONLY',
      watermarkPlacement: 'center',
    });
  }, []);

  const startManualSession = useCallback((tool: PrivacyToolId, asset: ImportedAsset) => {
    setSession({
      id: createId('session'),
      tool,
      asset,
      state: 'editing',
      progress: 1,
      progressLabel: 'Manual cleaning',
      analysis: {
        sourceUri: asset.uri,
        mediaType: asset.mimeType === 'application/pdf' ? 'pdf' : 'image',
        findings: [],
        previewUris: [asset.uri],
        pageCount: 1,
        originalBytes: asset.fileSize,
      },
      redactions: [],
      watermarkText: '',
      watermarkPlacement: 'center',
    });
  }, []);

  const patchSession = useCallback((update: Partial<CleaningSession>) => {
    setSession((current) => (current == null ? current : { ...current, ...update }));
  }, []);

  const setAnalysis = useCallback(async (analysis: PrivacyAnalysis) => {
    setSession((current) =>
      current == null ? current : { ...current, analysis, state: 'reviewing', progress: 1 },
    );
    await recordSmartScan();
    setSmartScansUsed((count) => count + 1);
  }, []);

  const setRedactions = useCallback((redactions: RedactionOperation[]) => {
    setSession((current) => (current == null ? current : { ...current, redactions }));
  }, []);

  const completeExport = useCallback(async (result: ExportResult) => {
    if (session == null) return;
    const job: CleaningJob = {
      id: createId('job'),
      createdAt: new Date().toISOString(),
      fileName: session.asset.fileName,
      tool: session.tool,
      originalBytes: result.originalBytes,
      cleanedBytes: result.cleanedBytes,
      findingsCount: session.analysis?.findings.length ?? 0,
      outputUri: result.uri,
    };
    setSession((current) => current == null ? current : { ...current, state: 'completed', exportResult: result });
    if (settings.keepHistory) {
      await insertCleaningJob(job);
      setJobs((current) => [job, ...current].slice(0, 100));
    }
  }, [session, settings.keepHistory]);

  const clearSession = useCallback(async () => {
    const uris = session == null
      ? []
      : [session.asset.uri, ...(session.analysis?.previewUris ?? [])].filter(
          (uri) => uri !== session.exportResult?.uri,
        );
    if (VeilrNative.available && uris.length > 0) {
      try {
        const delaySeconds = {
          immediately: 0,
          'one-hour': 3_600,
          'twenty-four-hours': 86_400,
          never: -1,
        }[settings.deleteTemporaryFiles];
        await VeilrNative.cleanupSession(uris, delaySeconds);
      } catch {
        // Cleanup is retried by the native module on the next launch.
      }
    }
    setSession(undefined);
  }, [session, settings.deleteTemporaryFiles]);

  const removeJob = useCallback(async (id: string) => {
    const job = jobs.find((candidate) => candidate.id === id);
    if (job != null && VeilrNative.available) {
      try {
        await VeilrNative.cleanupSession([job.outputUri], 0);
      } catch {
        // The history entry can still be removed if iOS already purged the file.
      }
    }
    await deleteCleaningJob(id);
    setJobs((current) => current.filter((job) => job.id !== id));
  }, [jobs]);

  const runPurchase = useCallback(async (restore: boolean) => {
    setProBusy(true);
    setProError(undefined);
    try {
      const entitlement = restore
        ? await VeilrNative.restorePurchases()
        : await VeilrNative.purchaseLifetime();
      setPro(entitlement);
    } catch (error) {
      setProError(error instanceof Error ? error.message : 'The purchase could not be completed.');
    } finally {
      setProBusy(false);
    }
  }, []);

  const haptic = useCallback(async (kind: 'selection' | 'success' | 'error' = 'selection') => {
    if (!settings.haptics || process.env.EXPO_OS !== 'ios') return;
    if (kind === 'selection') return Haptics.selectionAsync();
    return Haptics.notificationAsync(
      kind === 'success'
        ? Haptics.NotificationFeedbackType.Success
        : Haptics.NotificationFeedbackType.Error,
    );
  }, [settings.haptics]);

  const value = useMemo<AppContextValue>(() => ({
    ready,
    onboardingComplete,
    completeOnboarding,
    settings,
    updateSettings,
    updateDetectors,
    jobs,
    removeJob,
    session,
    startSession,
    startManualSession,
    patchSession,
    setAnalysis,
    setRedactions,
    completeExport,
    clearSession,
    pro,
    purchasePro: () => runPurchase(false),
    restorePurchases: () => runPurchase(true),
    proBusy,
    proError,
    smartScansUsed,
    canUseTool: (tool) => canUseSmartTool(tool, pro.active, smartScansUsed),
    haptic,
  }), [
    ready, onboardingComplete, completeOnboarding, settings, updateSettings, updateDetectors,
    jobs, removeJob, session, startSession, startManualSession, patchSession, setAnalysis, setRedactions,
    completeExport, clearSession, pro, runPurchase, proBusy, proError, smartScansUsed, haptic,
  ]);

  return <AppContext value={value}>{children}</AppContext>;
}

export function useApp() {
  const value = use(AppContext);
  if (value == null) throw new Error('useApp must be used inside AppProvider.');
  return value;
}
