import React, { useRef, useState } from 'react';
import {
  Camera,
  Check,
  Database,
  Download,
  MessageCircle,
  RotateCcw,
  Save,
  Shield,
  Upload,
} from 'lucide-react';
import type { AdminProfile, GymSettings } from '../../types';
import { formatDisplayDate, getTodayISO, interpolateTemplate } from '../../utils/dateUtils';
import { settingsService, type BackupPayload } from '../../services/settingsService';
import { MuscleSlayerLogo } from '../icons/EquipmentSvgs';
import { AdminAccountsPanel } from '../settings/AdminAccountsPanel';

interface SettingsViewProps {
  settings: GymSettings;
  currentAdmin: AdminProfile | null;
  onAdminUpdated: (admin: AdminProfile) => void;
  onSignOut: () => void;
  onSaveSettings: (next: GymSettings) => void;
  onImportBackup: (payload: BackupPayload) => void;
  onRequestResetDemo: () => void;
  onNotify: (title: string, desc?: string, variant?: 'volt' | 'amber' | 'crimson' | 'info') => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  settings,
  currentAdmin,
  onAdminUpdated,
  onSignOut,
  onSaveSettings,
  onImportBackup,
  onRequestResetDemo,
  onNotify,
}) => {
  const [draft, setDraft] = useState<GymSettings>(settings);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveSettings({
      ...draft,
      alertThresholdDays: Math.max(1, Math.min(30, Number(draft.alertThresholdDays) || 5)),
    });
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 1.5 * 1024 * 1024) {
      onNotify('Logo too large', 'Please select an image under 1.5 MB.', 'crimson');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setDraft((prev) => ({ ...prev, logoDataUrl: reader.result as string }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleExportJson = () => {
    const payload = settingsService.exportBackup();
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `muscle-slayer-backup-${getTodayISO()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    onNotify('Backup exported', 'Full JSON snapshot downloaded.', 'volt');
  };

  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as BackupPayload;
        if (!parsed.members || !parsed.schemes) {
          throw new Error('Invalid backup structure');
        }
        onImportBackup(parsed);
      } catch {
        onNotify('Import failed', 'The selected JSON file is not a valid Muscle Slayer backup.', 'crimson');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const previewMsg = interpolateTemplate(draft.whatsappTemplate, {
    name: 'Karthik Sundaram',
    id: 'MS-2026-0001',
    scheme: '1 Month',
    expiryDate: formatDisplayDate(getTodayISO()),
    gymName: draft.gymName || 'MUSCLE SLAYER',
    daysRemaining: 0,
  });

  return (
    <div className="space-y-5 max-w-4xl">
      <div>
        <p className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-[#C6FF00]">
          System Configuration
        </p>
        <h1 className="font-display-athletic text-3xl sm:text-4xl font-extrabold leading-none text-[#F5F7FA]">
          Settings
        </h1>
        <p className="mt-1 text-xs sm:text-sm text-[#94A3B8]">
          Brand identity, alert threshold window, WhatsApp reminder template, and local JSON backup.
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-4">
        {/* Brand Identity Card */}
        <div className="card-elevated rounded-2xl p-5 space-y-4">
          <div className="flex items-center gap-2">
            <Shield className="h-4 w-4 text-[#C6FF00]" />
            <h2 className="font-display-athletic text-2xl font-bold text-[#F5F7FA]">
              Gym Brand &amp; Identity
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <MuscleSlayerLogo size={64} customLogoUrl={draft.logoDataUrl} />
            <div className="flex flex-wrap items-center gap-2">
              <label className="cursor-pointer inline-flex items-center gap-1.5 rounded-xl border border-white/12 bg-[#191E26] px-3.5 py-2 text-xs font-semibold text-[#F5F7FA] hover:border-[#C6FF00]/50 hover:text-[#C6FF00] transition-colors">
                <Camera className="h-3.5 w-3.5" />
                Upload Custom Logo
                <input type="file" accept="image/*" onChange={handleLogoUpload} className="hidden" />
              </label>
              {draft.logoDataUrl && (
                <button
                  type="button"
                  onClick={() => setDraft((prev) => ({ ...prev, logoDataUrl: undefined }))}
                  className="rounded-xl border border-white/10 px-3 py-2 text-xs text-[#94A3B8] hover:text-white"
                >
                  Restore Default Shield
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-[#94A3B8] block mb-1">Gym Name</label>
              <input
                value={draft.gymName}
                onChange={(e) => setDraft({ ...draft, gymName: e.target.value })}
                className="w-full rounded-xl border border-white/12 bg-[#0D1016] px-3 py-2 text-sm text-[#F5F7FA] focus:border-[#C6FF00] focus:outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-[#94A3B8] block mb-1">City</label>
              <input
                value={draft.city}
                onChange={(e) => setDraft({ ...draft, city: e.target.value })}
                className="w-full rounded-xl border border-white/12 bg-[#0D1016] px-3 py-2 text-sm text-[#F5F7FA] focus:border-[#C6FF00] focus:outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-[#94A3B8] block mb-1">Tagline / Subtitle</label>
              <input
                value={draft.tagline}
                onChange={(e) => setDraft({ ...draft, tagline: e.target.value })}
                className="w-full rounded-xl border border-white/12 bg-[#0D1016] px-3 py-2 text-sm text-[#F5F7FA] focus:border-[#C6FF00] focus:outline-none"
              />
            </div>
            <div>
              <label className="text-xs font-semibold text-[#94A3B8] block mb-1">Front Desk Phone</label>
              <input
                value={draft.phone}
                onChange={(e) => setDraft({ ...draft, phone: e.target.value })}
                className="w-full rounded-xl border border-white/12 bg-[#0D1016] px-3 py-2 font-mono text-sm text-[#F5F7FA] focus:border-[#C6FF00] focus:outline-none"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="text-xs font-semibold text-[#94A3B8] block mb-1">Branch Address</label>
              <input
                value={draft.address}
                onChange={(e) => setDraft({ ...draft, address: e.target.value })}
                className="w-full rounded-xl border border-white/12 bg-[#0D1016] px-3 py-2 text-sm text-[#F5F7FA] focus:border-[#C6FF00] focus:outline-none"
              />
            </div>
          </div>
        </div>

        {/* Alert Threshold Card */}
        <div className="card-elevated rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display-athletic text-2xl font-bold text-[#F5F7FA]">
                Expiry Alert Threshold
              </h2>
              <p className="text-xs text-[#94A3B8]">
                Default is locked to <span className="font-mono text-[#F59E0B] font-bold">5 days</span> before expiration.
              </p>
            </div>
            <span className="rounded-xl border border-[#F59E0B]/45 bg-[#F59E0B]/15 px-3 py-1.5 font-mono text-sm font-bold text-[#F59E0B]">
              ≤ {draft.alertThresholdDays} Days
            </span>
          </div>
          <input
            type="range"
            min={1}
            max={15}
            value={draft.alertThresholdDays}
            onChange={(e) => setDraft({ ...draft, alertThresholdDays: Number(e.target.value) })}
            className="w-full accent-[#F59E0B]"
          />
        </div>

        {/* WhatsApp Template Card */}
        <div className="card-elevated rounded-2xl p-5 space-y-3">
          <div className="flex items-center gap-2">
            <MessageCircle className="h-4 w-4 text-emerald-400" />
            <h2 className="font-display-athletic text-2xl font-bold text-[#F5F7FA]">
              WhatsApp Reminder Template
            </h2>
          </div>
          <p className="text-[11px] text-[#94A3B8]">
            Variables:{' '}
            {['{name}', '{id}', '{scheme}', '{expiryDate}', '{gymName}'].map((v) => (
              <code key={v} className="mx-1 rounded bg-white/8 px-1.5 py-0.5 font-mono text-[10px] text-[#C6FF00]">
                {v}
              </code>
            ))}
          </p>
          <textarea
            rows={3}
            value={draft.whatsappTemplate}
            onChange={(e) => setDraft({ ...draft, whatsappTemplate: e.target.value })}
            className="w-full rounded-xl border border-white/12 bg-[#0D1016] px-3 py-2.5 text-xs leading-relaxed text-[#F5F7FA] focus:border-[#C6FF00] focus:outline-none"
          />
          <div className="rounded-xl border border-emerald-400/25 bg-emerald-500/8 p-3">
            <p className="text-[10px] font-mono font-bold uppercase text-emerald-300 mb-1 flex items-center gap-1">
              <Check className="h-3 w-3" /> Live Message Preview
            </p>
            <p className="text-xs leading-relaxed text-[#E2E8F0]">{previewMsg}</p>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            className="flex items-center gap-2 rounded-xl bg-[#C6FF00] hover:bg-[#b5eb00] px-5 py-2.5 text-sm font-extrabold text-[#090B0E] transition-all active:scale-95 volt-button-glow"
          >
            <Save className="h-4 w-4" /> Save Settings
          </button>
        </div>
      </form>

      {/* Supabase Admin Accounts & Security */}
      <AdminAccountsPanel
        currentAdmin={currentAdmin}
        onAdminUpdated={onAdminUpdated}
        onSignOut={onSignOut}
        onNotify={onNotify}
      />

      {/* Data Backup & Demo Reset */}
      <div className="card-elevated rounded-2xl p-5 space-y-4">
        <div className="flex items-center gap-2">
          <Database className="h-4 w-4 text-[#C6FF00]" />
          <h2 className="font-display-athletic text-2xl font-bold text-[#F5F7FA]">
            Backup, Restore &amp; Reset
          </h2>
        </div>
        <p className="text-xs text-[#94A3B8]">
          All gym data persists in localStorage via cleanly abstracted services — ready to swap to Supabase, PostgreSQL, or FastAPI at any time.
        </p>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/12 bg-[#191E26] px-4 py-2 text-xs font-bold text-[#F5F7FA] hover:border-[#C6FF00]/45 hover:text-[#C6FF00]"
          >
            <Download className="h-4 w-4" /> Export JSON Backup
          </button>
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/12 bg-[#191E26] px-4 py-2 text-xs font-bold text-[#F5F7FA] hover:border-sky-400/45 hover:text-sky-300"
          >
            <Upload className="h-4 w-4" /> Import JSON Backup
          </button>
          <input ref={fileRef} type="file" accept="application/json" onChange={handleImportJson} className="hidden" />
          <button
            type="button"
            onClick={onRequestResetDemo}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[#EF4444]/35 bg-[#EF4444]/10 px-4 py-2 text-xs font-bold text-[#EF4444] hover:bg-[#EF4444]/20 ml-auto"
          >
            <RotateCcw className="h-4 w-4" /> Reset Demo Data
          </button>
        </div>
      </div>
    </div>
  );
};
