export const STORAGE_KEYS = {
  members: 'muscle_slayer_members_v1',
  schemes: 'muscle_slayer_schemes_v1',
  equipment: 'muscle_slayer_equipment_v1',
  settings: 'muscle_slayer_settings_v1',
  seededVersion: 'muscle_slayer_seed_version',
} as const;

export function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function writeStorage<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.warn('Failed to persist to localStorage:', err);
  }
}

export function removeStorage(key: string): void {
  try {
    window.localStorage.removeItem(key);
  } catch {
    // ignore
  }
}
