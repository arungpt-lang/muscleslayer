export type PaymentMode = 'UPI' | 'Cash' | 'Card' | 'Bank Transfer';

export type GoalTag = 'Strength' | 'Fat Loss' | 'General Fitness' | 'Personal Training';

export type MemberStatus = 'active' | 'expiring' | 'expired';

export type AppView =
  | 'dashboard'
  | 'alerts'
  | 'members'
  | 'schemes'
  | 'equipment'
  | 'settings';

export type AlertTab = 'expiring' | 'expired' | 'contacted';

export type EquipmentZone =
  | 'Free Weights'
  | 'Machines & Cables'
  | 'Racks & Platforms'
  | 'Cardio'
  | 'Functional';

export type EquipmentCategory = 'barbell' | 'treadmill' | 'cable' | 'squat-rack';

export type EquipmentIconKey =
  | 'barbell'
  | 'plates'
  | 'dumbbell'
  | 'squat-rack'
  | 'cable-crossover'
  | 'lat-pulldown'
  | 'leg-press'
  | 'smith-machine'
  | 'treadmill'
  | 'air-bike'
  | 'kettlebell';

export type EquipmentStatus = 'Operational' | 'Service Due' | 'Out of Order';

export interface PaymentRecord {
  id: string;
  dateOfPayment: string; // YYYY-MM-DD local
  schemeId: string;
  schemeName: string;
  durationDays: number;
  feePaid: number;
  paymentMode: PaymentMode;
  expiryDate: string; // YYYY-MM-DD local
  note?: string;
}

export interface Member {
  id: string;
  uniqueId: string; // MS-2026-0001
  fullName: string;
  dob: string; // YYYY-MM-DD local
  address: string;
  phone: string; // 10-digit Indian mobile
  dateOfPayment: string; // YYYY-MM-DD local (latest)
  schemeId: string;
  schemeName: string;
  durationDays: number;
  feePaid: number;
  paymentMode: PaymentMode;
  expiryDate: string; // YYYY-MM-DD local
  paymentHistory: PaymentRecord[];
  goalTag?: GoalTag;
  photoDataUrl?: string;
  alertContactedAt?: string; // ISO string when staff marked reminded
  createdAt: string;
  notes?: string;
}

export interface ComputedMember extends Member {
  daysRemaining: number;
  status: MemberStatus;
  age: number;
  isBirthdayToday: boolean;
  percentRemaining: number; // 0 to 100
}

export interface Scheme {
  id: string;
  name: string;
  durationDays: number;
  fee: number;
  badgeColor: 'volt' | 'amber' | 'sky' | 'purple' | 'emerald';
  perks: string[];
  description: string;
  isDefault?: boolean;
  isPopular?: boolean;
}

export interface MaintenanceLog {
  id: string;
  date: string; // YYYY-MM-DD
  note: string;
  statusAfter: EquipmentStatus;
  healthAfter: number;
}

export interface Equipment {
  id: string;
  name: string;
  brandModel: string;
  quantity: number;
  zone: EquipmentZone;
  summaryCategory: EquipmentCategory;
  iconKey: EquipmentIconKey;
  healthPercent: number; // 0..100
  status: EquipmentStatus;
  targetMuscles: string[];
  specs: string;
  lastServiced: string; // YYYY-MM-DD
  maintenanceLogs: MaintenanceLog[];
}

export interface GymSettings {
  gymName: string;
  tagline: string;
  city: string;
  phone: string;
  address: string;
  logoDataUrl?: string;
  alertThresholdDays: number; // default 5
  whatsappTemplate: string;
}

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  variant: 'volt' | 'amber' | 'crimson' | 'info';
}

export interface MemberFormInput {
  fullName: string;
  dob: string;
  address: string;
  phone: string;
  dateOfPayment: string;
  schemeId: string;
  schemeName: string;
  durationDays: number;
  feePaid: number;
  paymentMode: PaymentMode;
  goalTag?: GoalTag;
  photoDataUrl?: string;
  notes?: string;
}

export interface RenewInput {
  dateOfPayment: string;
  schemeId: string;
  schemeName: string;
  durationDays: number;
  feePaid: number;
  paymentMode: PaymentMode;
  note?: string;
}

export type AdminRole = 'owner' | 'admin' | 'staff';

export interface AdminProfile {
  id: string;
  email: string;
  fullName: string;
  role: AdminRole;
  phone?: string;
  createdAt: string;
  isPreview?: boolean;
}

