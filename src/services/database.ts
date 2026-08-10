import * as SQLite from 'expo-sqlite';

import { normalizeSettings, startOfLocalWeek } from '@/domain/privacy-rules';
import type { CleaningJob } from '@/types/privacy';
import type { AppSettings } from '@/types/settings';

const DATABASE_NAME = 'veilr.db';
let databasePromise: ReturnType<typeof SQLite.openDatabaseAsync> | undefined;

function getDatabase() {
  databasePromise ??= SQLite.openDatabaseAsync(DATABASE_NAME);
  return databasePromise;
}

export async function initializeDatabase() {
  const database = await getDatabase();
  await database.execAsync(`
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS app_state (
      key TEXT PRIMARY KEY NOT NULL,
      value TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS cleaning_jobs (
      id TEXT PRIMARY KEY NOT NULL,
      created_at TEXT NOT NULL,
      file_name TEXT NOT NULL,
      tool TEXT NOT NULL,
      original_bytes INTEGER NOT NULL,
      cleaned_bytes INTEGER NOT NULL,
      findings_count INTEGER NOT NULL,
      output_uri TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS scan_usage (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      completed_at TEXT NOT NULL
    );
  `);
}

async function readState<T>(key: string, fallback: T): Promise<T> {
  const database = await getDatabase();
  const row = await database.getFirstAsync<{ value: string }>(
    'SELECT value FROM app_state WHERE key = ?',
    key,
  );
  if (row == null) return fallback;
  try {
    return JSON.parse(row.value) as T;
  } catch {
    return fallback;
  }
}

async function writeState<T>(key: string, value: T) {
  const database = await getDatabase();
  await database.runAsync(
    'INSERT OR REPLACE INTO app_state (key, value) VALUES (?, ?)',
    key,
    JSON.stringify(value),
  );
}

export const loadOnboardingComplete = () => readState('onboarding-complete', false);
export const saveOnboardingComplete = (complete: boolean) =>
  writeState('onboarding-complete', complete);

export async function loadSettings(): Promise<AppSettings> {
  const stored = await readState<Parameters<typeof normalizeSettings>[0]>('settings', {});
  return normalizeSettings(stored);
}

export const saveSettings = (settings: AppSettings) => writeState('settings', settings);

export async function listCleaningJobs(): Promise<CleaningJob[]> {
  const database = await getDatabase();
  const rows = await database.getAllAsync<{
    id: string;
    created_at: string;
    file_name: string;
    tool: CleaningJob['tool'];
    original_bytes: number;
    cleaned_bytes: number;
    findings_count: number;
    output_uri: string;
  }>('SELECT * FROM cleaning_jobs ORDER BY created_at DESC LIMIT 100');

  return rows.map((row) => ({
    id: row.id,
    createdAt: row.created_at,
    fileName: row.file_name,
    tool: row.tool,
    originalBytes: row.original_bytes,
    cleanedBytes: row.cleaned_bytes,
    findingsCount: row.findings_count,
    outputUri: row.output_uri,
  }));
}

export async function insertCleaningJob(job: CleaningJob) {
  const database = await getDatabase();
  await database.runAsync(
    `INSERT OR REPLACE INTO cleaning_jobs
      (id, created_at, file_name, tool, original_bytes, cleaned_bytes, findings_count, output_uri)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    job.id,
    job.createdAt,
    job.fileName,
    job.tool,
    job.originalBytes,
    job.cleanedBytes,
    job.findingsCount,
    job.outputUri,
  );
}

export async function deleteCleaningJob(id: string) {
  const database = await getDatabase();
  await database.runAsync('DELETE FROM cleaning_jobs WHERE id = ?', id);
}

export async function recordSmartScan() {
  const database = await getDatabase();
  await database.runAsync('INSERT INTO scan_usage (completed_at) VALUES (?)', new Date().toISOString());
}

export async function getWeeklySmartScanCount() {
  const database = await getDatabase();
  const start = startOfLocalWeek(new Date());
  const row = await database.getFirstAsync<{ count: number }>(
    'SELECT COUNT(*) AS count FROM scan_usage WHERE completed_at >= ?',
    start.toISOString(),
  );
  return row?.count ?? 0;
}
