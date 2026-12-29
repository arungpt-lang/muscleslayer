import type { Equipment, GymSettings, Member, Scheme } from '../types';
import { readStorage, STORAGE_KEYS, writeStorage } from './storage';
import { memberService } from './memberService';
import { schemeService } from './schemeService';
import { equipmentService } from './equipmentService';

export function getDefaultSettings(): GymSettings {
  return {
    gymName: 'MUSCLE SLAYER',
    tagline: 'GYM MANAGEMENT SYSTEM • CHENNAI',
    city: 'Chennai',
    phone: '9840011223',
    address: '124 Anna Salai, T. Nagar, Chennai 600017',
    alertThresholdDays: 5,
    whatsappTemplate:
      'Hi {name}, this is a friendly reminder from {gymName} (ID: {id}). Your {scheme} membership expires on {expiryDate}. Renew now to keep your streak going strong! Reply to this message or visit our front desk.',
  };
}

export interface BackupPayload {
  version: number;
  exportedAt: string;
  members: Member[];
  schemes: Scheme[];
  equipment: Equipment[];
  settings: GymSettings;
}

export const settingsService = {
  get(): GymSettings {
    const existing = readStorage<GymSettings | null>(STORAGE_KEYS.settings, null);
    if (!existing) {
      const def = getDefaultSettings();
      writeStorage(STORAGE_KEYS.settings, def);
      return def;
    }
    return { ...getDefaultSettings(), ...existing };
  },

  save(settings: GymSettings): void {
    writeStorage(STORAGE_KEYS.settings, settings);
  },

  reset(): GymSettings {
    const def = getDefaultSettings();
    writeStorage(STORAGE_KEYS.settings, def);
    return def;
  },

  exportBackup(): BackupPayload {
    return {
      version: 1,
      exportedAt: new Date().toISOString(),
      members: memberService.getAll(),
      schemes: schemeService.getAll(),
      equipment: equipmentService.getAll(),
      settings: this.get(),
    };
  },

  importBackup(payload: BackupPayload): void {
    if (Array.isArray(payload.members)) memberService.saveAll(payload.members);
    if (Array.isArray(payload.schemes)) schemeService.saveAll(payload.schemes);
    if (Array.isArray(payload.equipment)) equipmentService.saveAll(payload.equipment);
    if (payload.settings) this.save({ ...getDefaultSettings(), ...payload.settings });
  },

  resetAllDemoData(): {
    members: Member[];
    schemes: Scheme[];
    equipment: Equipment[];
    settings: GymSettings;
  } {
    const schemes = schemeService.reset();
    const members = memberService.reset();
    const equipment = equipmentService.reset();
    const settings = this.reset();
    return { members, schemes, equipment, settings };
  },
};
