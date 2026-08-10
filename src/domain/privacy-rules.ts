import type { BoundingBox, PrivacyToolId } from '../types/privacy.ts';
import { defaultSettings, type AppSettings } from '../types/settings.ts';

export const FREE_SMART_SCANS_PER_WEEK = 5;

export function startOfLocalWeek(date: Date) {
  const start = new Date(date);
  const day = start.getDay();
  start.setDate(start.getDate() - ((day + 6) % 7));
  start.setHours(0, 0, 0, 0);
  return start;
}

export function canUseSmartTool(tool: PrivacyToolId, proActive: boolean, scansUsed: number) {
  if (proActive) return true;
  if (tool === 'id' || tool === 'document') return false;
  return scansUsed < FREE_SMART_SCANS_PER_WEEK;
}

export function clampBoundingBox(box: BoundingBox): BoundingBox {
  const x = Math.max(0, Math.min(1, box.x));
  const y = Math.max(0, Math.min(1, box.y));
  return {
    x,
    y,
    width: Math.max(0, Math.min(1 - x, box.width)),
    height: Math.max(0, Math.min(1 - y, box.height)),
  };
}

type StoredSettings = Partial<Omit<AppSettings, 'detectors'>> & {
  detectors?: Partial<AppSettings['detectors']>;
};

export function normalizeSettings(value: StoredSettings): AppSettings {
  return {
    ...defaultSettings,
    ...value,
    detectors: { ...defaultSettings.detectors, ...value.detectors },
    replaceOriginal: value.replaceOriginal ?? false,
  };
}
