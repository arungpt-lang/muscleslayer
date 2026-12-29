import type { Equipment, EquipmentCategory, EquipmentStatus } from '../types';
import { addDaysLocal, getTodayISO } from '../utils/dateUtils';
import { readStorage, STORAGE_KEYS, writeStorage } from './storage';

export function getSeedEquipment(): Equipment[] {
  const today = getTodayISO();
  return [
    {
      id: 'eq-barbell-01',
      name: 'Olympic Power Barbell 20kg',
      brandModel: 'Rogue Ohio Power Bar',
      quantity: 8,
      zone: 'Free Weights',
      summaryCategory: 'barbell',
      iconKey: 'barbell',
      healthPercent: 96,
      status: 'Operational',
      targetMuscles: ['Full Body', 'Posterior Chain', 'Chest'],
      specs: '29mm steel shaft, 205K PSI tensile strength, volcano knurling, bronze bushings.',
      lastServiced: addDaysLocal(today, -18),
      maintenanceLogs: [
        { id: 'log-1', date: addDaysLocal(today, -18), note: 'Wire-brushed knurling & lubricated sleeves.', statusAfter: 'Operational', healthAfter: 96 },
      ],
    },
    {
      id: 'eq-plates-01',
      name: 'Olympic Bumper Weight Plates',
      brandModel: 'Eleiko XF Competition Set',
      quantity: 48,
      zone: 'Free Weights',
      summaryCategory: 'barbell',
      iconKey: 'plates',
      healthPercent: 92,
      status: 'Operational',
      targetMuscles: ['Full Body', 'Strength Loading'],
      specs: '50mm calibrated stainless hub, color-coded 5kg–25kg rubber bumpers, 1,200kg total floor stock.',
      lastServiced: addDaysLocal(today, -25),
      maintenanceLogs: [],
    },
    {
      id: 'eq-dumbbells-01',
      name: 'Hex Rubber Dumbbell Rack',
      brandModel: 'Life Fitness Urethane Pro',
      quantity: 32,
      zone: 'Free Weights',
      summaryCategory: 'barbell',
      iconKey: 'dumbbell',
      healthPercent: 94,
      status: 'Operational',
      targetMuscles: ['Shoulders', 'Arms', 'Upper Chest'],
      specs: 'Full 2.5kg to 45kg pairs with contoured chrome knurled handles and dual-tier rack.',
      lastServiced: addDaysLocal(today, -12),
      maintenanceLogs: [],
    },
    {
      id: 'eq-squat-01',
      name: 'Power Squat Rack Cage',
      brandModel: 'Hammer Strength HD Athletic',
      quantity: 4,
      zone: 'Racks & Platforms',
      summaryCategory: 'squat-rack',
      iconKey: 'squat-rack',
      healthPercent: 97,
      status: 'Operational',
      targetMuscles: ['Quads', 'Glutes', 'Spinal Erectors'],
      specs: '11-gauge 3x3" steel uprights, safety strap spotters, multi-grip pull-up arch, band pegs.',
      lastServiced: addDaysLocal(today, -9),
      maintenanceLogs: [
        { id: 'log-2', date: addDaysLocal(today, -9), note: 'Torqued anchor bolts & inspected J-cup UHMW liners.', statusAfter: 'Operational', healthAfter: 97 },
      ],
    },
    {
      id: 'eq-cable-01',
      name: 'Dual Pulley Cable Crossover',
      brandModel: 'Technogym Dual Adjustable',
      quantity: 2,
      zone: 'Machines & Cables',
      summaryCategory: 'cable',
      iconKey: 'cable-crossover',
      healthPercent: 86,
      status: 'Service Due',
      targetMuscles: ['Chest', 'Shoulders', 'Core'],
      specs: 'Dual 95kg weight stacks, 2:1 ratio smooth aircraft cables, 24 vertical carriage positions.',
      lastServiced: addDaysLocal(today, -45),
      maintenanceLogs: [
        { id: 'log-3', date: addDaysLocal(today, -45), note: 'Replaced left D-handle carabiner. Right pulley cable fraying scheduled.', statusAfter: 'Service Due', healthAfter: 86 },
      ],
    },
    {
      id: 'eq-lat-01',
      name: 'Lat Pulldown Station',
      brandModel: 'Matrix Ultra G7-S33',
      quantity: 2,
      zone: 'Machines & Cables',
      summaryCategory: 'cable',
      iconKey: 'lat-pulldown',
      healthPercent: 91,
      status: 'Operational',
      targetMuscles: ['Lats', 'Rhomboids', 'Biceps'],
      specs: '110kg pin-loaded stack, diverging thigh pads, wide mag-grip & neutral attachments included.',
      lastServiced: addDaysLocal(today, -21),
      maintenanceLogs: [],
    },
    {
      id: 'eq-legpress-01',
      name: '45° Linear Leg Press',
      brandModel: 'Cybex Eagle NX Plate-Loaded',
      quantity: 2,
      zone: 'Racks & Platforms',
      summaryCategory: 'squat-rack',
      iconKey: 'leg-press',
      healthPercent: 89,
      status: 'Operational',
      targetMuscles: ['Quads', 'Hamstrings', 'Glutes'],
      specs: '600kg plate capacity, 4-bar linkage sled rails, dual safety lock-out handles, oversized footplate.',
      lastServiced: addDaysLocal(today, -30),
      maintenanceLogs: [],
    },
    {
      id: 'eq-smith-01',
      name: 'Incline Smith Machine',
      brandModel: 'Life Fitness Signature Series',
      quantity: 1,
      zone: 'Racks & Platforms',
      summaryCategory: 'squat-rack',
      iconKey: 'smith-machine',
      healthPercent: 84,
      status: 'Service Due',
      targetMuscles: ['Chest', 'Shoulders', 'Quads'],
      specs: '7° angled linear bearings, counter-balanced 11kg bar, 8 weight-plate storage horns.',
      lastServiced: addDaysLocal(today, -52),
      maintenanceLogs: [],
    },
    {
      id: 'eq-treadmill-01',
      name: 'Commercial Running Treadmill',
      brandModel: 'Woodway 4Front / Life Fitness 95T',
      quantity: 6,
      zone: 'Cardio',
      summaryCategory: 'treadmill',
      iconKey: 'treadmill',
      healthPercent: 78,
      status: 'Service Due',
      targetMuscles: ['Cardiovascular', 'Calves', 'Glutes'],
      specs: '5.0 HP AC motor, 0.5–22 km/h speed, 15% incline, shock-absorbing slat belt deck (1 unit belt calibration pending).',
      lastServiced: addDaysLocal(today, -38),
      maintenanceLogs: [
        { id: 'log-4', date: addDaysLocal(today, -38), note: 'Bay #4 belt drift noticed at high incline. Technician scheduled.', statusAfter: 'Service Due', healthAfter: 78 },
      ],
    },
    {
      id: 'eq-airbike-01',
      name: 'Assault Air Bike Pro',
      brandModel: 'Rogue Echo Bike v3.0',
      quantity: 3,
      zone: 'Functional',
      summaryCategory: 'treadmill',
      iconKey: 'air-bike',
      healthPercent: 95,
      status: 'Operational',
      targetMuscles: ['HIIT Cardio', 'Full Body Conditioning'],
      specs: 'Heavy-duty belt-drive fan resistance, backlit interval console, sealed cartridge bottom bracket.',
      lastServiced: addDaysLocal(today, -14),
      maintenanceLogs: [],
    },
  ];
}

export function computeCategoryHealth(items: Equipment[]): Record<EquipmentCategory, number> {
  const cats: EquipmentCategory[] = ['barbell', 'treadmill', 'cable', 'squat-rack'];
  const result: Record<EquipmentCategory, number> = {
    barbell: 0,
    treadmill: 0,
    cable: 0,
    'squat-rack': 0,
  };

  for (const cat of cats) {
    const group = items.filter((e) => e.summaryCategory === cat);
    if (group.length === 0) {
      result[cat] = 0;
    } else {
      const avg = group.reduce((sum, item) => sum + item.healthPercent, 0) / group.length;
      result[cat] = Math.round(avg);
    }
  }
  return result;
}

export const equipmentService = {
  getAll(): Equipment[] {
    const existing = readStorage<Equipment[] | null>(STORAGE_KEYS.equipment, null);
    if (!existing || existing.length === 0) {
      const seed = getSeedEquipment();
      writeStorage(STORAGE_KEYS.equipment, seed);
      return seed;
    }
    return existing;
  },

  saveAll(items: Equipment[]): void {
    writeStorage(STORAGE_KEYS.equipment, items);
  },

  create(input: Omit<Equipment, 'id' | 'maintenanceLogs'>): Equipment {
    const all = this.getAll();
    const created: Equipment = {
      ...input,
      id: `eq-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      maintenanceLogs: [],
    };
    this.saveAll([created, ...all]);
    return created;
  },

  update(id: string, patch: Partial<Omit<Equipment, 'id'>>): Equipment | null {
    const all = this.getAll();
    let updated: Equipment | null = null;
    const next = all.map((item) => {
      if (item.id !== id) return item;
      updated = { ...item, ...patch };
      return updated;
    });
    if (updated) this.saveAll(next);
    return updated;
  },

  logMaintenance(
    id: string,
    note: string,
    statusAfter: EquipmentStatus,
    healthAfter: number
  ): Equipment | null {
    const all = this.getAll();
    const today = getTodayISO();
    let updated: Equipment | null = null;
    const next = all.map((item) => {
      if (item.id !== id) return item;
      const log = {
        id: `log-${Date.now()}`,
        date: today,
        note: note.trim(),
        statusAfter,
        healthAfter,
      };
      updated = {
        ...item,
        status: statusAfter,
        healthPercent: healthAfter,
        lastServiced: today,
        maintenanceLogs: [log, ...item.maintenanceLogs],
      };
      return updated;
    });
    if (updated) this.saveAll(next);
    return updated;
  },

  delete(id: string): void {
    this.saveAll(this.getAll().filter((item) => item.id !== id));
  },

  reset(): Equipment[] {
    const seed = getSeedEquipment();
    this.saveAll(seed);
    return seed;
  },
};
