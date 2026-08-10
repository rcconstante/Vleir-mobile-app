export type PrivacyToolId = 'photo' | 'screenshot' | 'id' | 'document';

export type FindingCategory =
  | 'personal'
  | 'identification'
  | 'financial'
  | 'authentication'
  | 'visual'
  | 'metadata';

export type FindingType =
  | 'name'
  | 'email'
  | 'phone'
  | 'address'
  | 'date'
  | 'id-number'
  | 'financial'
  | 'face'
  | 'qr-code'
  | 'barcode'
  | 'gps'
  | 'device'
  | 'capture-time'
  | 'signature'
  | 'comment'
  | 'annotation';

export type FindingConfidence = 'high' | 'medium' | 'low';

export type BoundingBox = {
  x: number;
  y: number;
  width: number;
  height: number;
};

export type PrivacyFinding = {
  id: string;
  type: FindingType;
  category: FindingCategory;
  confidence: FindingConfidence;
  label: string;
  displayValue?: string;
  boundingBox?: BoundingBox;
  pageIndex?: number;
  selected: boolean;
};

export type PrivacyAnalysis = {
  sourceUri: string;
  mediaType: 'image' | 'pdf';
  findings: PrivacyFinding[];
  previewUris: string[];
  pageCount: number;
  originalBytes: number;
};

export type ProcessingState =
  | 'idle'
  | 'importing'
  | 'analyzing'
  | 'reviewing'
  | 'editing'
  | 'exporting'
  | 'completed'
  | 'failed';

export type RedactionStyle = 'blur' | 'pixelate' | 'blackout';
export type SelectionMode = 'brush' | 'rectangle';

export type RedactionOperation = {
  id: string;
  style: RedactionStyle;
  boundingBox: BoundingBox;
  pageIndex?: number;
};

export type ImageQuality = 'best' | 'high' | 'balanced' | 'small';
export type ExportFormat = 'jpeg' | 'heic' | 'png' | 'pdf';

export type ExportOptions = {
  format: ExportFormat;
  quality: ImageQuality;
  removeMetadata: boolean;
  keepResolution: boolean;
  saveCopy: boolean;
  replaceOriginal: boolean;
  crop?: BoundingBox;
  watermark?: {
    text: string;
    placement: 'center' | 'diagonal' | 'footer';
    opacity: number;
  };
};

export type ExportResult = {
  uri: string;
  mimeType: string;
  originalBytes: number;
  cleanedBytes: number;
  protectionsApplied: number;
};

export type CleaningJob = {
  id: string;
  createdAt: string;
  fileName: string;
  tool: PrivacyToolId;
  originalBytes: number;
  cleanedBytes: number;
  findingsCount: number;
  outputUri: string;
};

export type ImportedAsset = {
  uri: string;
  fileName: string;
  mimeType: string;
  fileSize: number;
  assetId?: string;
};

export type CleaningSession = {
  id: string;
  tool: PrivacyToolId;
  asset: ImportedAsset;
  state: ProcessingState;
  progress: number;
  progressLabel: string;
  analysis?: PrivacyAnalysis;
  redactions: RedactionOperation[];
  crop?: BoundingBox;
  watermarkText: string;
  watermarkPlacement: 'center' | 'diagonal' | 'footer';
  exportResult?: ExportResult;
  error?: string;
};
