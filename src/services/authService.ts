import type { User } from '@supabase/supabase-js';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import type { AdminProfile, AdminRole } from '../types';

interface RawAdminRow {
  id: string;
  email: string;
  full_name: string;
  role: AdminRole;
  phone: string | null;
  created_at: string;
}

function mapRow(row: RawAdminRow): AdminProfile {
  return {
    id: row.id,
    email: row.email,
    fullName: row.full_name,
    role: row.role,
    phone: row.phone ?? undefined,
    createdAt: row.created_at,
  };
}

function fallbackProfileFromUser(user: User): AdminProfile {
  const metaName =
    typeof user.user_metadata?.full_name === 'string' && user.user_metadata.full_name.trim()
      ? user.user_metadata.full_name.trim()
      : user.email?.split('@')[0] ?? 'Admin';
  const rawRole = user.user_metadata?.role;
  const role: AdminRole =
    rawRole === 'owner' || rawRole === 'admin' || rawRole === 'staff' ? rawRole : 'admin';

  return {
    id: user.id,
    email: user.email ?? '',
    fullName: metaName,
    role,
    createdAt: user.created_at,
  };
}

export const PREVIEW_ADMIN_PROFILE: AdminProfile = {
  id: 'preview-local-admin',
  email: 'local-preview@muscleslayer.local',
  fullName: 'Local Preview Admin',
  role: 'owner',
  createdAt: new Date().toISOString(),
  isPreview: true,
};

export const authService = {
  isConfigured(): boolean {
    return isSupabaseConfigured && supabase !== null;
  },

  async fetchProfile(user: User): Promise<AdminProfile> {
    if (!supabase) return fallbackProfileFromUser(user);
    const { data, error } = await supabase
      .from('admin_profiles')
      .select('id, email, full_name, role, phone, created_at')
      .eq('id', user.id)
      .maybeSingle();

    if (error || !data) {
      return fallbackProfileFromUser(user);
    }
    return mapRow(data as RawAdminRow);
  },

  async getCurrentAdmin(): Promise<AdminProfile | null> {
    if (!supabase) return null;
    const { data, error } = await supabase.auth.getSession();
    if (error || !data.session?.user) return null;
    return this.fetchProfile(data.session.user);
  },

  onAuthStateChange(callback: (admin: AdminProfile | null) => void): () => void {
    if (!supabase) return () => {};
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session?.user) {
        callback(null);
      } else {
        this.fetchProfile(session.user)
          .then(callback)
          .catch(() => callback(fallbackProfileFromUser(session.user)));
      }
    });
    return () => {
      data.subscription.unsubscribe();
    };
  },

  async signIn(email: string, password: string): Promise<{ admin: AdminProfile | null; error: string | null }> {
    if (!supabase) {
      return {
        admin: null,
        error: 'Supabase is not configured yet. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your .env file.',
      };
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (error || !data.user) {
      return {
        admin: null,
        error: error?.message ?? 'Invalid email or password.',
      };
    }

    const admin = await this.fetchProfile(data.user);
    return { admin, error: null };
  },

  async signOut(): Promise<void> {
    if (!supabase) return;
    await supabase.auth.signOut();
  },

  async sendPasswordReset(email: string): Promise<{ ok: boolean; error: string | null }> {
    if (!supabase) {
      return { ok: false, error: 'Supabase is not configured yet.' };
    }
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: window.location.origin,
    });
    if (error) {
      return { ok: false, error: error.message };
    }
    return { ok: true, error: null };
  },

  async updateOwnPassword(newPassword: string): Promise<{ ok: boolean; error: string | null }> {
    if (!supabase) {
      return { ok: false, error: 'Supabase is not configured yet.' };
    }
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) {
      return { ok: false, error: error.message };
    }
    return { ok: true, error: null };
  },

  async listAdmins(): Promise<{ admins: AdminProfile[]; error: string | null }> {
    if (!supabase) {
      return { admins: [PREVIEW_ADMIN_PROFILE], error: null };
    }
    const { data, error } = await supabase
      .from('admin_profiles')
      .select('id, email, full_name, role, phone, created_at')
      .order('created_at', { ascending: true });

    if (error) {
      return { admins: [], error: error.message };
    }
    return { admins: ((data ?? []) as RawAdminRow[]).map(mapRow), error: null };
  },

  async updateAdminProfile(
    id: string,
    patch: { fullName?: string; phone?: string; role?: AdminRole }
  ): Promise<{ admin: AdminProfile | null; error: string | null }> {
    if (!supabase) {
      return { admin: null, error: 'Supabase is not configured yet.' };
    }
    const payload: Record<string, string | null> = {};
    if (patch.fullName !== undefined) payload.full_name = patch.fullName.trim();
    if (patch.phone !== undefined) payload.phone = patch.phone.trim() || null;
    if (patch.role !== undefined) payload.role = patch.role;

    const { data, error } = await supabase
      .from('admin_profiles')
      .update(payload)
      .eq('id', id)
      .select('id, email, full_name, role, phone, created_at')
      .single();

    if (error || !data) {
      return { admin: null, error: error?.message ?? 'Failed to update admin profile.' };
    }
    return { admin: mapRow(data as RawAdminRow), error: null };
  },
};
