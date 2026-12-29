import type { Scheme } from '../types';
import { readStorage, STORAGE_KEYS, writeStorage } from './storage';

export function getSeedSchemes(): Scheme[] {
  return [
    {
      id: 'scheme-1m',
      name: '1 Month',
      durationDays: 30,
      fee: 1500,
      badgeColor: 'sky',
      description: 'Flexible monthly iron access for kickstarting consistency or visiting athletes.',
      perks: ['Full Gym Floor Access', 'Cardio Zone & Locker', 'Basic Induction Plan'],
      isDefault: true,
    },
    {
      id: 'scheme-3m',
      name: '3 Months',
      durationDays: 90,
      fee: 4000,
      badgeColor: 'volt',
      description: 'Quarterly transformation block with measurable strength and hypertrophy tracking.',
      perks: ['Full Gym Floor & Cardio', 'Body Composition Check', '1 Workout Split Review', 'Save ₹500 vs Monthly'],
      isDefault: true,
      isPopular: true,
    },
    {
      id: 'scheme-6m',
      name: '6 Months',
      durationDays: 180,
      fee: 7500,
      badgeColor: 'amber',
      description: 'Serious half-year commitment built for disciplined lifters and physique goals.',
      perks: ['All-Zone Unlimited Access', 'Bi-Monthly InBody Scan', 'Nutrition Macro Blueprint', 'Save ₹1,500 vs Monthly'],
      isDefault: true,
    },
    {
      id: 'scheme-1y',
      name: '1 Year',
      durationDays: 365,
      fee: 13500,
      badgeColor: 'purple',
      description: 'Flagship annual Muscle Slayer pass with maximum savings and priority trainer hours.',
      perks: ['VIP Locker & Towel Credit', 'Monthly Progress Assessment', '2 Guest Passes / Month', 'Save ₹4,500 vs Monthly'],
      isDefault: true,
    },
  ];
}

export const schemeService = {
  getAll(): Scheme[] {
    const existing = readStorage<Scheme[] | null>(STORAGE_KEYS.schemes, null);
    if (!existing || existing.length === 0) {
      const seed = getSeedSchemes();
      writeStorage(STORAGE_KEYS.schemes, seed);
      return seed;
    }
    return existing;
  },

  saveAll(schemes: Scheme[]): void {
    writeStorage(STORAGE_KEYS.schemes, schemes);
  },

  create(input: Omit<Scheme, 'id'>): Scheme {
    const all = this.getAll();
    const created: Scheme = {
      ...input,
      id: `scheme-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    };
    this.saveAll([...all, created]);
    return created;
  },

  update(id: string, patch: Partial<Omit<Scheme, 'id'>>): Scheme | null {
    const all = this.getAll();
    let updated: Scheme | null = null;
    const next = all.map((s) => {
      if (s.id === id) {
        updated = { ...s, ...patch };
        return updated;
      }
      return s;
    });
    if (updated) this.saveAll(next);
    return updated;
  },

  delete(id: string): void {
    const all = this.getAll();
    this.saveAll(all.filter((s) => s.id !== id));
  },

  reset(): Scheme[] {
    const seed = getSeedSchemes();
    this.saveAll(seed);
    return seed;
  },
};
