import type {
  ExportOptions,
  ExportResult,
  PrivacyAnalysis,
  RedactionOperation,
} from '@/types/privacy';
import type { DetectorSettings, ProEntitlement } from '@/types/settings';

export type AnalysisProgressEvent = {
  progress: number;
  label: string;
};

export type VeilrNativeModuleEvents = {
  onAnalysisProgress: (event: AnalysisProgressEvent) => void;
  onEntitlementChange: (event: ProEntitlement) => void;
};

export type NativeAnalyzeRequest = {
  uri: string;
  detectors: DetectorSettings;
};

export type NativeExportRequest = {
  uri: string;
  findings: PrivacyAnalysis['findings'];
  redactions: RedactionOperation[];
  options: ExportOptions;
};

export type NativeModuleContract = {
  prepareSession(uri: string): Promise<{ uri: string; fileSize: number }>;
  analyzeImage(request: NativeAnalyzeRequest): Promise<PrivacyAnalysis>;
  analyzePdf(request: NativeAnalyzeRequest): Promise<PrivacyAnalysis>;
  scanDocument(): Promise<{ uri: string; fileName: string; mimeType: 'application/pdf'; fileSize: number }>;
  exportImage(request: NativeExportRequest): Promise<ExportResult>;
  exportPdf(request: NativeExportRequest): Promise<ExportResult>;
  getProEntitlement(): Promise<ProEntitlement>;
  purchaseLifetime(): Promise<ProEntitlement>;
  restorePurchases(): Promise<ProEntitlement>;
  cleanupSession(uris: string[], delaySeconds?: number): Promise<void>;
};
