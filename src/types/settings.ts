import type { ExportFormat, ImageQuality, RedactionStyle } from './privacy';

export type DetectorSettings = {
  phone: boolean;
  email: boolean;
  address: boolean;
  name: boolean;
  date: boolean;
  face: boolean;
  qr: boolean;
  barcode: boolean;
  financial: boolean;
  idNumber: boolean;
};

export type AppSettings = {
  autoRemoveMetadata: boolean;
  deleteTemporaryFiles: 'immediately' | 'one-hour' | 'twenty-four-hours' | 'never';
  keepHistory: boolean;
  storeThumbnails: boolean;
  showPrivacyWarnings: boolean;
  redactionStyle: RedactionStyle;
  brushSize: number;
  imageQuality: ImageQuality;
  askBeforeCleaning: boolean;
  autoSelectHighRisk: boolean;
  detectors: DetectorSettings;
  exportFormat: Exclude<ExportFormat, 'pdf'>;
  keepResolution: boolean;
  saveCleanCopy: boolean;
  replaceOriginal: boolean;
  stripAllMetadata: boolean;
  faceIdLock: boolean;
  lockTimeout: 'immediately' | 'one-minute' | 'five-minutes' | 'fifteen-minutes';
  protectAppSwitcher: boolean;
  haptics: boolean;
};

export const defaultSettings: AppSettings = {
  autoRemoveMetadata: true,
  deleteTemporaryFiles: 'immediately',
  keepHistory: true,
  storeThumbnails: false,
  showPrivacyWarnings: true,
  redactionStyle: 'blur',
  brushSize: 40,
  imageQuality: 'high',
  askBeforeCleaning: true,
  autoSelectHighRisk: true,
  detectors: {
    phone: true,
    email: true,
    address: true,
    name: true,
    date: true,
    face: true,
    qr: true,
    barcode: true,
    financial: true,
    idNumber: true,
  },
  exportFormat: 'jpeg',
  keepResolution: true,
  saveCleanCopy: true,
  replaceOriginal: false,
  stripAllMetadata: true,
  faceIdLock: false,
  lockTimeout: 'immediately',
  protectAppSwitcher: true,
  haptics: true,
};

export type ProEntitlement = {
  active: boolean;
  productId: 'com.veilr.pro.lifetime';
  displayPrice?: string;
};

