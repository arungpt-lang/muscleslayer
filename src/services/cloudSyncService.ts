import { supabase } from '../lib/supabase';
import type {
  Equipment,
  GoalTag,
  GymSettings,
  MaintenanceLog,
  Member,
  PaymentMode,
  PaymentRecord,
  Scheme,
} from '../types';
import { getDefaultSettings } from './settingsService';

// ===== DB Row Types =====

interface MemberRow {
  id: string;
  unique_id: string;
  full_name: string;
  dob: string;
  address: string;
  phone: string;
  date_of_payment: string;
  scheme_id: string;
  scheme_name: string;
  duration_days: number;
  fee_paid: number | string;
  payment_mode: PaymentMode;
  expiry_date: string;
  payment_history: PaymentRecord[] | null;
  goal_tag: GoalTag | null;
  photo_data_url: string | null;
  alert_contacted_at: string | null;
  notes: string | null;
  created_at: string;
}

interface SchemeRow {
  id: string;
  name: string;
  duration_days: number;
  fee: number | string;
  badge_color: Scheme['badgeColor'];
  perks: string[] | null;
  description: string;
  is_default: boolean;
  is_popular: boolean;
  sort_order?: number;
}

interface EquipmentRow {
  id: string;
  name: string;
  brand_model: string;
  quantity: number;
  zone: Equipment['zone'];
  summary_category: Equipment['summaryCategory'];
  icon_key: Equipment['iconKey'];
  health_percent: number;
  status: Equipment['status'];
  target_muscles: string[] | null;
  specs: string;
  last_serviced: string;
  maintenance_logs: MaintenanceLog[] | null;
}

interface SettingsRow {
  id: number;
  gym_name: string;
  tagline: string;
  city: string;
  phone: string;
  address: string;
  logo_data_url: string | null;
  alert_threshold_days: number;
  whatsapp_template: string;
}

// ===== Mappers =====

function fromMemberRow(r: MemberRow): Member {
  return {
    id: r.id,
    uniqueId: r.unique_id,
    fullName: r.full_name,
    dob: r.dob,
    address: r.address,
    phone: r.phone,
    dateOfPayment: r.date_of_payment,
    schemeId: r.scheme_id,
    schemeName: r.scheme_name,
    durationDays: Number(r.duration_days),
    feePaid: Number(r.fee_paid),
    paymentMode: r.payment_mode,
    expiryDate: r.expiry_date,
    paymentHistory: Array.isArray(r.payment_history) ? r.payment_history : [],
    goalTag: r.goal_tag ?? undefined,
    photoDataUrl: r.photo_data_url ?? undefined,
    alertContactedAt: r.alert_contacted_at ?? undefined,
    notes: r.notes ?? undefined,
    createdAt: r.created_at,
  };
}

function toMemberRow(m: Member): MemberRow {
  return {
    id: m.id,
    unique_id: m.uniqueId,
    full_name: m.fullName,
    dob: m.dob,
    address: m.address,
    phone: m.phone,
    date_of_payment: m.dateOfPayment,
    scheme_id: m.schemeId,
    scheme_name: m.schemeName,
    duration_days: m.durationDays,
    fee_paid: m.feePaid,
    payment_mode: m.paymentMode,
    expiry_date: m.expiryDate,
    payment_history: m.paymentHistory,
    goal_tag: m.goalTag ?? null,
    photo_data_url: m.photoDataUrl ?? null,
    alert_contacted_at: m.alertContactedAt ?? null,
    notes: m.notes ?? null,
    created_at: m.createdAt,
  };
}

function fromSchemeRow(r: SchemeRow): Scheme {
  return {
    id: r.id,
    name: r.name,
    durationDays: Number(r.duration_days),
    fee: Number(r.fee),
    badgeColor: r.badge_color,
    perks: Array.isArray(r.perks) ? r.perks : [],
    description: r.description,
    isDefault: r.is_default,
    isPopular: r.is_popular,
  };
}

function toSchemeRow(s: Scheme, sortOrder = 0): SchemeRow {
  return {
    id: s.id,
    name: s.name,
    duration_days: s.durationDays,
    fee: s.fee,
    badge_color: s.badgeColor,
    perks: s.perks,
    description: s.description,
    is_default: Boolean(s.isDefault),
    is_popular: Boolean(s.isPopular),
    sort_order: sortOrder,
  };
}

function fromEquipmentRow(r: EquipmentRow): Equipment {
  return {
    id: r.id,
    name: r.name,
    brandModel: r.brand_model,
    quantity: Number(r.quantity),
    zone: r.zone,
    summaryCategory: r.summary_category,
    iconKey: r.icon_key,
    healthPercent: Number(r.health_percent),
    status: r.status,
    targetMuscles: Array.isArray(r.target_muscles) ? r.target_muscles : [],
    specs: r.specs,
    lastServiced: r.last_serviced,
    maintenanceLogs: Array.isArray(r.maintenance_logs) ? r.maintenance_logs : [],
  };
}

function toEquipmentRow(e: Equipment): EquipmentRow {
  return {
    id: e.id,
    name: e.name,
    brand_model: e.brandModel,
    quantity: e.quantity,
    zone: e.zone,
    summary_category: e.summaryCategory,
    icon_key: e.iconKey,
    health_percent: e.healthPercent,
    status: e.status,
    target_muscles: e.targetMuscles,
    specs: e.specs,
    last_serviced: e.lastServiced,
    maintenance_logs: e.maintenanceLogs,
  };
}

function fromSettingsRow(r: SettingsRow): GymSettings {
  const def = getDefaultSettings();
  return {
    gymName: r.gym_name || def.gymName,
    tagline: r.tagline || def.tagline,
    city: r.city || def.city,
    phone: r.phone || def.phone,
    address: r.address || def.address,
    logoDataUrl: r.logo_data_url ?? undefined,
    alertThresholdDays: Number(r.alert_threshold_days) || def.alertThresholdDays,
    whatsappTemplate: r.whatsapp_template || def.whatsappTemplate,
  };
}

function toSettingsRow(s: GymSettings): SettingsRow {
  return {
    id: 1,
    gym_name: s.gymName,
    tagline: s.tagline,
    city: s.city,
    phone: s.phone,
    address: s.address,
    logo_data_url: s.logoDataUrl ?? null,
    alert_threshold_days: s.alertThresholdDays,
    whatsapp_template: s.whatsappTemplate,
  };
}

export interface CloudLoadResult {
  members: Member[];
  schemes: Scheme[];
  equipment: Equipment[];
  settings: GymSettings | null;
  error: string | null;
  schemaMissing: boolean;
}

export const cloudSyncService = {
  async loadAll(): Promise<CloudLoadResult> {
    if (!supabase) {
      return {
        members: [],
        schemes: [],
        equipment: [],
        settings: null,
        error: 'Supabase client is not configured.',
        schemaMissing: false,
      };
    }

    const [memRes, schRes, eqRes, setRes] = await Promise.all([
      supabase.from('members').select('*').order('unique_id', { ascending: true }),
      supabase.from('schemes').select('*').order('sort_order', { ascending: true }).order('duration_days', { ascending: true }),
      supabase.from('equipment').select('*').order('created_at', { ascending: true }),
      supabase.from('gym_settings').select('*').eq('id', 1).maybeSingle(),
    ]);

    const firstError = memRes.error || schRes.error || eqRes.error || setRes.error;
    if (firstError) {
      const msg = firstError.message || 'Failed to load gym database.';
      const schemaMissing =
        msg.includes('does not exist') ||
        msg.includes('schema cache') ||
        firstError.code === '42P01' ||
        firstError.code === 'PGRST205';
      return {
        members: [],
        schemes: [],
        equipment: [],
        settings: null,
        error: msg,
        schemaMissing,
      };
    }

    return {
      members: ((memRes.data ?? []) as MemberRow[]).map(fromMemberRow),
      schemes: ((schRes.data ?? []) as SchemeRow[]).map(fromSchemeRow),
      equipment: ((eqRes.data ?? []) as EquipmentRow[]).map(fromEquipmentRow),
      settings: setRes.data ? fromSettingsRow(setRes.data as SettingsRow) : null,
      error: null,
      schemaMissing: false,
    };
  },

  async upsertMember(member: Member): Promise<string | null> {
    if (!supabase) return null;
    const { error } = await supabase.from('members').upsert(toMemberRow(member), { onConflict: 'id' });
    return error?.message ?? null;
  },

  async deleteMember(id: string): Promise<string | null> {
    if (!supabase) return null;
    const { error } = await supabase.from('members').delete().eq('id', id);
    return error?.message ?? null;
  },

  async upsertScheme(scheme: Scheme, sortOrder = 0): Promise<string | null> {
    if (!supabase) return null;
    const { error } = await supabase.from('schemes').upsert(toSchemeRow(scheme, sortOrder), { onConflict: 'id' });
    return error?.message ?? null;
  },

  async deleteScheme(id: string): Promise<string | null> {
    if (!supabase) return null;
    const { error } = await supabase.from('schemes').delete().eq('id', id);
    return error?.message ?? null;
  },

  async upsertEquipment(item: Equipment): Promise<string | null> {
    if (!supabase) return null;
    const { error } = await supabase.from('equipment').upsert(toEquipmentRow(item), { onConflict: 'id' });
    return error?.message ?? null;
  },

  async deleteEquipment(id: string): Promise<string | null> {
    if (!supabase) return null;
    const { error } = await supabase.from('equipment').delete().eq('id', id);
    return error?.message ?? null;
  },

  async saveSettings(settings: GymSettings): Promise<string | null> {
    if (!supabase) return null;
    const { error } = await supabase.from('gym_settings').upsert(toSettingsRow(settings), { onConflict: 'id' });
    return error?.message ?? null;
  },

  async upsertAllData(data: {
    members: Member[];
    schemes: Scheme[];
    equipment: Equipment[];
    settings: GymSettings;
  }): Promise<string | null> {
    if (!supabase) return null;

    const ops = await Promise.all([
      data.schemes.length > 0
        ? supabase.from('schemes').upsert(data.schemes.map((s, i) => toSchemeRow(s, i)), { onConflict: 'id' })
        : Promise.resolve({ error: null }),
      data.members.length > 0
        ? supabase.from('members').upsert(data.members.map(toMemberRow), { onConflict: 'id' })
        : Promise.resolve({ error: null }),
      data.equipment.length > 0
        ? supabase.from('equipment').upsert(data.equipment.map(toEquipmentRow), { onConflict: 'id' })
        : Promise.resolve({ error: null }),
      supabase.from('gym_settings').upsert(toSettingsRow(data.settings), { onConflict: 'id' }),
    ]);

    const err = ops.find((r) => r.error)?.error;
    return err?.message ?? null;
  },

  async replaceAllData(data: {
    members: Member[];
    schemes: Scheme[];
    equipment: Equipment[];
    settings: GymSettings;
  }): Promise<string | null> {
    if (!supabase) return null;

    // Clear existing rows first for clean reset/restore
    await Promise.all([
      supabase.from('members').delete().neq('id', '__none__'),
      supabase.from('schemes').delete().neq('id', '__none__'),
      supabase.from('equipment').delete().neq('id', '__none__'),
    ]);

    return this.upsertAllData(data);
  },
};
