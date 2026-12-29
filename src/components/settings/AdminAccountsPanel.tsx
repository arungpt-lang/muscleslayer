import React, { useEffect, useState } from 'react';
import {
  Check,
  ExternalLink,
  KeyRound,
  LogOut,
  Pencil,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import type { AdminProfile, AdminRole } from '../../types';
import { authService } from '../../services/authService';
import { formatDisplayDate } from '../../utils/dateUtils';

interface AdminAccountsPanelProps {
  currentAdmin: AdminProfile | null;
  onAdminUpdated: (updated: AdminProfile) => void;
  onSignOut: () => void;
  onNotify: (title: string, desc?: string, variant?: 'volt' | 'amber' | 'crimson' | 'info') => void;
}

const ROLE_STYLES: Record<AdminRole, string> = {
  owner: 'bg-[#C6FF00]/16 text-[#C6FF00] border-[#C6FF00]/45',
  admin: 'bg-[#F59E0B]/16 text-[#F59E0B] border-[#F59E0B]/45',
  staff: 'bg-sky-500/16 text-sky-300 border-sky-400/40',
};

export const AdminAccountsPanel: React.FC<AdminAccountsPanelProps> = ({
  currentAdmin,
  onAdminUpdated,
  onSignOut,
  onNotify,
}) => {
  const [admins, setAdmins] = useState<AdminProfile[]>([]);
  const [loadingList, setLoadingList] = useState(false);
  const [listError, setListError] = useState<string | null>(null);

  // Edit profile state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editPhone, setEditPhone] = useState('');
  const [editRole, setEditRole] = useState<AdminRole>('admin');

  // Password change state
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [savingPw, setSavingPw] = useState(false);

  const isLiveSupabase = authService.isConfigured() && !currentAdmin?.isPreview;

  useEffect(() => {
    let active = true;
    setLoadingList(true);
    authService.listAdmins().then(({ admins: rows, error }) => {
      if (!active) return;
      setLoadingList(false);
      if (error) {
        setListError(error);
      } else {
        setListError(null);
        setAdmins(rows);
      }
    });
    return () => {
      active = false;
    };
  }, [currentAdmin?.id]);

  const startEdit = (a: AdminProfile) => {
    setEditingId(a.id);
    setEditName(a.fullName);
    setEditPhone(a.phone ?? '');
    setEditRole(a.role);
  };

  const saveEdit = async (id: string) => {
    if (!isLiveSupabase) {
      onNotify('Connect Supabase first', 'Add your .env keys to edit cloud admin profiles.', 'amber');
      setEditingId(null);
      return;
    }
    const { admin, error } = await authService.updateAdminProfile(id, {
      fullName: editName,
      phone: editPhone,
      role: currentAdmin?.role === 'owner' ? editRole : undefined,
    });
    if (error || !admin) {
      onNotify('Update failed', error ?? 'Could not save admin profile.', 'crimson');
      return;
    }
    setAdmins((prev) => prev.map((r) => (r.id === admin.id ? admin : r)));
    if (currentAdmin?.id === admin.id) onAdminUpdated(admin);
    setEditingId(null);
    onNotify('Admin Profile Updated', `${admin.fullName} saved in Supabase.`, 'volt');
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isLiveSupabase) {
      onNotify('Preview mode', 'Connect Supabase Auth to update your real password.', 'amber');
      return;
    }
    if (newPassword.length < 8) {
      onNotify('Password too short', 'Use at least 8 characters.', 'crimson');
      return;
    }
    if (newPassword !== confirmPassword) {
      onNotify('Passwords do not match', 'Confirm password must match the new password.', 'crimson');
      return;
    }
    setSavingPw(true);
    const { ok, error } = await authService.updateOwnPassword(newPassword);
    setSavingPw(false);
    if (!ok) {
      onNotify('Password update failed', error ?? 'Try signing in again first.', 'crimson');
      return;
    }
    setNewPassword('');
    setConfirmPassword('');
    onNotify('Password Updated', 'Your Supabase admin password has been changed.', 'volt');
  };

  return (
    <div className="space-y-4">
      {/* Current Signed-in Admin + Sign Out */}
      <div className="card-elevated rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#C6FF00]/15 text-[#C6FF00] border border-[#C6FF00]/35">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="font-display-athletic text-2xl font-bold leading-none text-[#F5F7FA]">
                  Admin Accounts &amp; Security
                </h2>
                {currentAdmin && (
                  <span className={`rounded-full border px-2 py-0.5 font-mono text-[10px] font-bold uppercase ${ROLE_STYLES[currentAdmin.role]}`}>
                    {currentAdmin.isPreview ? 'Local Preview' : currentAdmin.role}
                  </span>
                )}
              </div>
              <p className="mt-1 text-xs text-[#94A3B8]">
                Signed in as{' '}
                <span className="font-mono text-[#F5F7FA]">{currentAdmin?.email ?? 'Unknown'}</span>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onSignOut}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#EF4444]/35 bg-[#EF4444]/10 px-3.5 py-2 text-xs font-bold text-[#EF4444] hover:bg-[#EF4444]/20 transition-colors"
          >
            <LogOut className="h-3.5 w-3.5" /> Sign Out
          </button>
        </div>

        {/* How to add new Admin users securely */}
        <div className="rounded-xl border border-[#C6FF00]/25 bg-[#C6FF00]/6 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="text-xs text-[#CBD5E1] space-y-1">
            <p className="font-bold text-[#C6FF00]">Adding or Removing Admin Credentials</p>
            <p className="text-[11px] leading-relaxed text-[#94A3B8]">
              For security, create new admin emails/passwords or reset staff accounts inside{' '}
              <span className="text-[#F5F7FA] font-semibold">Supabase Dashboard → Authentication → Users → Add user</span>.
              Their profile row appears here automatically via the SQL trigger.
            </p>
          </div>
          <a
            href="https://supabase.com/dashboard/projects"
            target="_blank"
            rel="noreferrer"
            className="shrink-0 inline-flex items-center gap-1.5 rounded-xl border border-[#C6FF00]/45 bg-[#C6FF00]/12 px-3 py-2 text-xs font-bold text-[#C6FF00] hover:bg-[#C6FF00]/20"
          >
            Open Supabase <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>

        {/* Admin Directory from public.admin_profiles */}
        <div className="space-y-2.5">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
            <Users className="h-3.5 w-3.5 text-[#C6FF00]" />
            Registered Admin Profiles ({admins.length})
          </div>

          {loadingList ? (
            <p className="text-xs text-[#94A3B8] py-3">Loading admin profiles from Supabase...</p>
          ) : listError ? (
            <div className="rounded-xl border border-[#F59E0B]/35 bg-[#F59E0B]/10 p-3 text-xs text-[#FDE68A]">
              Could not load <code className="font-mono">admin_profiles</code>: {listError}. Run{' '}
              <code className="font-mono">supabase/schema.sql</code> in Supabase SQL Editor first.
            </div>
          ) : (
            <div className="divide-y divide-white/6 rounded-xl border border-white/8 bg-[#0D1016] overflow-hidden">
              {admins.map((a) => {
                const isEditing = editingId === a.id;
                const canEdit =
                  isLiveSupabase &&
                  (currentAdmin?.role === 'owner' || currentAdmin?.id === a.id);

                return (
                  <div key={a.id} className="p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    {isEditing ? (
                      <div className="flex-1 grid grid-cols-1 sm:grid-cols-3 gap-2">
                        <input
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          placeholder="Full name"
                          className="rounded-lg border border-white/15 bg-[#141922] px-2.5 py-1.5 text-xs text-[#F5F7FA]"
                        />
                        <input
                          value={editPhone}
                          onChange={(e) => setEditPhone(e.target.value)}
                          placeholder="Phone (optional)"
                          className="rounded-lg border border-white/15 bg-[#141922] px-2.5 py-1.5 font-mono text-xs text-[#F5F7FA]"
                        />
                        {currentAdmin?.role === 'owner' ? (
                          <select
                            value={editRole}
                            onChange={(e) => setEditRole(e.target.value as AdminRole)}
                            className="rounded-lg border border-white/15 bg-[#141922] px-2.5 py-1.5 text-xs text-[#F5F7FA]"
                          >
                            <option value="owner">owner</option>
                            <option value="admin">admin</option>
                            <option value="staff">staff</option>
                          </select>
                        ) : (
                          <span className="text-[11px] text-[#64748B] self-center">Role: {a.role}</span>
                        )}
                      </div>
                    ) : (
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <p className="text-sm font-bold text-[#F5F7FA]">{a.fullName}</p>
                          <span className={`rounded-full border px-2 py-0.5 font-mono text-[10px] font-bold uppercase ${ROLE_STYLES[a.role]}`}>
                            {a.role}
                          </span>
                          {currentAdmin?.id === a.id && (
                            <span className="text-[10px] font-mono text-[#64748B]">(You)</span>
                          )}
                        </div>
                        <p className="mt-0.5 font-mono text-[11px] text-[#94A3B8]">
                          {a.email}
                          {a.phone ? ` • ${a.phone}` : ''} • Added {formatDisplayDate(a.createdAt)}
                        </p>
                      </div>
                    )}

                    <div className="flex items-center gap-1.5 shrink-0">
                      {isEditing ? (
                        <>
                          <button
                            type="button"
                            onClick={() => saveEdit(a.id)}
                            className="inline-flex items-center gap-1 rounded-lg bg-[#C6FF00] px-2.5 py-1.5 text-[11px] font-bold text-[#090B0E]"
                          >
                            <Check className="h-3.5 w-3.5" /> Save
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingId(null)}
                            className="rounded-lg border border-white/12 bg-[#191E26] p-1.5 text-[#94A3B8] hover:text-white"
                          >
                            <X className="h-3.5 w-3.5" />
                          </button>
                        </>
                      ) : canEdit ? (
                        <button
                          type="button"
                          onClick={() => startEdit(a)}
                          className="inline-flex items-center gap-1 rounded-lg border border-white/12 bg-[#191E26] px-2.5 py-1.5 text-[11px] font-semibold text-[#F5F7FA] hover:border-[#C6FF00]/45 hover:text-[#C6FF00]"
                        >
                          <Pencil className="h-3 w-3" /> Edit
                        </button>
                      ) : null}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Change Own Password */}
        <form onSubmit={handlePasswordChange} className="border-t border-white/8 pt-4 space-y-3">
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
            <KeyRound className="h-3.5 w-3.5 text-[#F59E0B]" />
            Change Your Password
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="New password (min 8 chars)"
              className="rounded-xl border border-white/12 bg-[#0D1016] px-3 py-2 text-xs text-[#F5F7FA] placeholder-[#64748B] focus:border-[#C6FF00] focus:outline-none"
            />
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Confirm new password"
              className="rounded-xl border border-white/12 bg-[#0D1016] px-3 py-2 text-xs text-[#F5F7FA] placeholder-[#64748B] focus:border-[#C6FF00] focus:outline-none"
            />
            <button
              type="submit"
              disabled={savingPw || !isLiveSupabase}
              className="rounded-xl border border-[#F59E0B]/45 bg-[#F59E0B]/14 hover:bg-[#F59E0B]/22 disabled:opacity-45 px-4 py-2 text-xs font-bold text-[#F59E0B] transition-colors"
            >
              {savingPw ? 'Updating...' : 'Update Password'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
