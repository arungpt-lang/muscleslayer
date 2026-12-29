import { useCallback, useEffect, useMemo, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { AlertTriangle, Database, Plus, RefreshCw, Sparkles } from 'lucide-react';
import type {
  AdminProfile,
  AppView,
  Equipment,
  EquipmentCategory,
  EquipmentStatus,
  GymSettings,
  Member,
  MemberFormInput,
  PaymentRecord,
  RenewInput,
  Scheme,
  ToastMessage,
} from './types';
import { computeMembers } from './utils/computeMember';
import { exportMembersToCsv } from './utils/csvExport';
import { addDaysLocal, formatDisplayDate, getTodayISO } from './utils/dateUtils';
import { generateNextUniqueId, getSeedMembers, memberService } from './services/memberService';
import { getSeedSchemes, schemeService } from './services/schemeService';
import { equipmentService, getSeedEquipment } from './services/equipmentService';
import { getDefaultSettings, settingsService, type BackupPayload } from './services/settingsService';
import { authService, PREVIEW_ADMIN_PROFILE } from './services/authService';
import { cloudSyncService } from './services/cloudSyncService';
import { MuscleSlayerLogo } from './components/icons/EquipmentSvgs';
import { AdminLoginView } from './components/views/AdminLoginView';
import { AppShell } from './components/layout/AppShell';
import { AlertStationView } from './components/views/AlertStationView';
import { DashboardView } from './components/views/DashboardView';
import { GymmersView } from './components/views/GymmersView';
import { SchemesView } from './components/views/SchemesView';
import { EquipmentView } from './components/views/EquipmentView';
import { SettingsView } from './components/views/SettingsView';
import { RenewPackModal } from './components/modals/RenewPackModal';
import { MemberFormDrawer } from './components/modals/MemberFormDrawer';
import { MemberProfileDrawer } from './components/modals/MemberProfileDrawer';
import { ConfirmDialog } from './components/ui/ConfirmDialog';
import { ToastContainer } from './components/ui/ToastContainer';

export default function App() {
  const [authChecking, setAuthChecking] = useState<boolean>(() => authService.isConfigured());
  const [currentAdmin, setCurrentAdmin] = useState<AdminProfile | null>(null);
  const [activeView, setActiveView] = useState<AppView>('alerts');

  const [members, setMembers] = useState<Member[]>(() => memberService.getAll());
  const [schemes, setSchemes] = useState<Scheme[]>(() => schemeService.getAll());
  const [equipment, setEquipment] = useState<Equipment[]>(() => equipmentService.getAll());
  const [settings, setSettings] = useState<GymSettings>(() => settingsService.get());

  // Cloud DB state
  const [cloudLoading, setCloudLoading] = useState(false);
  const [cloudSyncing, setCloudSyncing] = useState(false);
  const [cloudSchemaMissing, setCloudSchemaMissing] = useState(false);
  const [cloudLoadedOnce, setCloudLoadedOnce] = useState(false);

  // Cross-view filters & drawers
  const [equipmentFilterCategory, setEquipmentFilterCategory] = useState<EquipmentCategory | 'all'>('all');
  const [formOpen, setFormOpen] = useState(false);
  const [editingMemberId, setEditingMemberId] = useState<string | null>(null);
  const [profileMemberId, setProfileMemberId] = useState<string | null>(null);
  const [renewMemberId, setRenewMemberId] = useState<string | null>(null);
  const [deleteMemberId, setDeleteMemberId] = useState<string | null>(null);
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const isCloudLive = Boolean(currentAdmin && !currentAdmin.isPreview && authService.isConfigured());

  const pushToast = useCallback(
    (title: string, description?: string, variant: ToastMessage['variant'] = 'volt') => {
      const id = `t-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-3), { id, title, description, variant }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3800);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Auth listener on mount
  useEffect(() => {
    if (!authService.isConfigured()) {
      setAuthChecking(false);
      return;
    }
    let mounted = true;
    authService
      .getCurrentAdmin()
      .then((admin) => {
        if (mounted) {
          setCurrentAdmin(admin);
          setAuthChecking(false);
        }
      })
      .catch(() => {
        if (mounted) setAuthChecking(false);
      });

    const unsubscribe = authService.onAuthStateChange((admin) => {
      if (mounted) setCurrentAdmin(admin);
    });

    return () => {
      mounted = false;
      unsubscribe();
    };
  }, []);

  // Load gym database from Supabase whenever a live admin signs in
  const loadFromCloud = useCallback(
    async (showInitialLoader = false) => {
      if (!authService.isConfigured()) return;
      if (showInitialLoader) setCloudLoading(true);
      setCloudSyncing(true);

      const res = await cloudSyncService.loadAll();
      setCloudSyncing(false);
      setCloudLoading(false);

      if (res.error) {
        setCloudSchemaMissing(res.schemaMissing);
        pushToast(
          res.schemaMissing ? 'Run SQL Schema in Supabase' : 'Cloud Load Failed',
          res.schemaMissing
            ? 'Paste the updated supabase/schema.sql into SQL Editor and click Run.'
            : res.error,
          'amber'
        );
        return;
      }

      setCloudSchemaMissing(false);
      setCloudLoadedOnce(true);

      setMembers(res.members);
      memberService.saveAll(res.members);

      if (res.schemes.length > 0) {
        setSchemes(res.schemes);
        schemeService.saveAll(res.schemes);
      } else {
        const defaults = getSeedSchemes();
        setSchemes(defaults);
        schemeService.saveAll(defaults);
        await Promise.all(defaults.map((s, i) => cloudSyncService.upsertScheme(s, i)));
      }

      setEquipment(res.equipment);
      equipmentService.saveAll(res.equipment);

      if (res.settings) {
        setSettings(res.settings);
        settingsService.save(res.settings);
      } else {
        const defSettings = getDefaultSettings();
        setSettings(defSettings);
        settingsService.save(defSettings);
        await cloudSyncService.saveSettings(defSettings);
      }
    },
    [pushToast]
  );

  useEffect(() => {
    if (isCloudLive) {
      void loadFromCloud(true);
    } else {
      setCloudSchemaMissing(false);
      setCloudLoadedOnce(false);
    }
  }, [isCloudLive, loadFromCloud]);

  // Helper to run cloud writes cleanly with error toast feedback
  const syncWrite = useCallback(
    async (fn: () => Promise<string | null>) => {
      if (!isCloudLive || cloudSchemaMissing) return;
      setCloudSyncing(true);
      const err = await fn();
      setCloudSyncing(false);
      if (err) {
        pushToast('Cloud Save Error', err, 'crimson');
      }
    },
    [isCloudLive, cloudSchemaMissing, pushToast]
  );

  const computedMembers = useMemo(
    () => computeMembers(members, settings.alertThresholdDays),
    [members, settings.alertThresholdDays]
  );

  const alertCount = useMemo(
    () => computedMembers.filter((m) => m.status === 'expiring').length,
    [computedMembers]
  );
  const expiredCount = useMemo(
    () => computedMembers.filter((m) => m.status === 'expired').length,
    [computedMembers]
  );

  const nextUniqueId = useMemo(() => generateNextUniqueId(members), [members]);

  const editingMember = useMemo(
    () => (editingMemberId ? members.find((m) => m.id === editingMemberId) ?? null : null),
    [editingMemberId, members]
  );
  const profileMember = useMemo(
    () => (profileMemberId ? computedMembers.find((m) => m.id === profileMemberId) ?? null : null),
    [profileMemberId, computedMembers]
  );
  const renewMember = useMemo(
    () => (renewMemberId ? computedMembers.find((m) => m.id === renewMemberId) ?? null : null),
    [renewMemberId, computedMembers]
  );
  const deletingMember = useMemo(
    () => (deleteMemberId ? members.find((m) => m.id === deleteMemberId) ?? null : null),
    [deleteMemberId, members]
  );

  // Seed starter data into empty Supabase cloud DB on one click
  const handleSeedCloudDemo = async () => {
    setCloudSyncing(true);
    const seedMembers = getSeedMembers();
    const seedSchemes = getSeedSchemes();
    const seedEquipment = getSeedEquipment();
    const seedSettings = settings || getDefaultSettings();

    const err = await cloudSyncService.upsertAllData({
      members: seedMembers,
      schemes: seedSchemes,
      equipment: seedEquipment,
      settings: seedSettings,
    });
    setCloudSyncing(false);

    if (err) {
      pushToast('Seed Failed', err, 'crimson');
      return;
    }

    setMembers(seedMembers);
    setSchemes(seedSchemes);
    setEquipment(seedEquipment);
    setSettings(seedSettings);
    memberService.saveAll(seedMembers);
    schemeService.saveAll(seedSchemes);
    equipmentService.saveAll(seedEquipment);
    settingsService.save(seedSettings);
    pushToast('Demo Data Loaded to Supabase', '14 Chennai gymmers & 10 equipment saved to cloud DB.', 'volt');
  };

  // === Member Handlers ===
  const handleOpenAddMember = () => {
    setEditingMemberId(null);
    setFormOpen(true);
  };

  const handleOpenEditMember = (id: string) => {
    setProfileMemberId(null);
    setEditingMemberId(id);
    setFormOpen(true);
  };

  const handleSaveMember = (input: MemberFormInput, editId?: string) => {
    if (editId) {
      const existing = members.find((m) => m.id === editId);
      if (existing) {
        const saved: Member = {
          ...existing,
          fullName: input.fullName.trim(),
          dob: input.dob,
          address: input.address.trim(),
          phone: input.phone,
          dateOfPayment: input.dateOfPayment,
          schemeId: input.schemeId,
          schemeName: input.schemeName,
          durationDays: input.durationDays,
          feePaid: input.feePaid,
          paymentMode: input.paymentMode,
          expiryDate: addDaysLocal(input.dateOfPayment, input.durationDays),
          goalTag: input.goalTag,
          photoDataUrl: input.photoDataUrl,
          notes: input.notes?.trim() || undefined,
        };
        const next = members.map((m) => (m.id === editId ? saved : m));
        setMembers(next);
        memberService.saveAll(next);
        void syncWrite(() => cloudSyncService.upsertMember(saved));
        pushToast('Gymmer Updated', `${saved.fullName} (${saved.uniqueId}) saved.`, 'volt');
      }
    } else {
      const uniqueId = generateNextUniqueId(members);
      const expiryDate = addDaysLocal(input.dateOfPayment, input.durationDays);
      const id = `mem-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const payment: PaymentRecord = {
        id: `pay-${Date.now()}`,
        dateOfPayment: input.dateOfPayment,
        schemeId: input.schemeId,
        schemeName: input.schemeName,
        durationDays: input.durationDays,
        feePaid: input.feePaid,
        paymentMode: input.paymentMode,
        expiryDate,
        note: 'Initial Registration',
      };
      const created: Member = {
        id,
        uniqueId,
        fullName: input.fullName.trim(),
        dob: input.dob,
        address: input.address.trim(),
        phone: input.phone,
        dateOfPayment: input.dateOfPayment,
        schemeId: input.schemeId,
        schemeName: input.schemeName,
        durationDays: input.durationDays,
        feePaid: input.feePaid,
        paymentMode: input.paymentMode,
        expiryDate,
        paymentHistory: [payment],
        goalTag: input.goalTag,
        photoDataUrl: input.photoDataUrl,
        notes: input.notes?.trim() || undefined,
        createdAt: new Date().toISOString(),
      };
      const next = [created, ...members];
      setMembers(next);
      memberService.saveAll(next);
      void syncWrite(() => cloudSyncService.upsertMember(created));
      pushToast(
        'Gymmer Registered',
        `${created.fullName} • ${created.uniqueId} (Exp ${formatDisplayDate(created.expiryDate)})`,
        'volt'
      );
    }
    setFormOpen(false);
    setEditingMemberId(null);
  };

  const handleConfirmRenew = (memberId: string, renewInput: RenewInput) => {
    const existing = members.find((m) => m.id === memberId);
    if (!existing) return;
    const expiryDate = addDaysLocal(renewInput.dateOfPayment, renewInput.durationDays);
    const record: PaymentRecord = {
      id: `pay-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      dateOfPayment: renewInput.dateOfPayment,
      schemeId: renewInput.schemeId,
      schemeName: renewInput.schemeName,
      durationDays: renewInput.durationDays,
      feePaid: renewInput.feePaid,
      paymentMode: renewInput.paymentMode,
      expiryDate,
      note: renewInput.note?.trim() || 'Pack Renewal',
    };
    const saved: Member = {
      ...existing,
      dateOfPayment: renewInput.dateOfPayment,
      schemeId: renewInput.schemeId,
      schemeName: renewInput.schemeName,
      durationDays: renewInput.durationDays,
      feePaid: renewInput.feePaid,
      paymentMode: renewInput.paymentMode,
      expiryDate,
      paymentHistory: [...existing.paymentHistory, record],
      alertContactedAt: undefined,
    };
    const next = members.map((m) => (m.id === memberId ? saved : m));
    setMembers(next);
    memberService.saveAll(next);
    void syncWrite(() => cloudSyncService.upsertMember(saved));
    setRenewMemberId(null);
    pushToast(
      'Pack Renewed',
      `${saved.fullName} extended through ${formatDisplayDate(saved.expiryDate)}`,
      'volt'
    );
  };

  const handleToggleReminded = (memberId: string) => {
    const existing = members.find((m) => m.id === memberId);
    if (!existing) return;
    const saved: Member = {
      ...existing,
      alertContactedAt: existing.alertContactedAt ? undefined : new Date().toISOString(),
    };
    const next = members.map((m) => (m.id === memberId ? saved : m));
    setMembers(next);
    memberService.saveAll(next);
    void syncWrite(() => cloudSyncService.upsertMember(saved));
    pushToast(
      saved.alertContactedAt ? 'Marked as Reminded' : 'Reminder Cleared',
      `${saved.fullName} (${saved.uniqueId})`,
      saved.alertContactedAt ? 'info' : 'amber'
    );
  };

  const handleWhatsAppClick = (memberId: string) => {
    const existing = members.find((m) => m.id === memberId);
    if (!existing) return;
    const saved: Member = { ...existing, alertContactedAt: new Date().toISOString() };
    const next = members.map((m) => (m.id === memberId ? saved : m));
    setMembers(next);
    memberService.saveAll(next);
    void syncWrite(() => cloudSyncService.upsertMember(saved));
    pushToast(
      'WhatsApp Reminder Opened',
      `${saved.fullName} logged under Contacted / Followed Up.`,
      'volt'
    );
  };

  const handleCopyId = (uniqueId: string) => {
    navigator.clipboard?.writeText(uniqueId).catch(() => {});
    pushToast('Unique ID Copied', uniqueId, 'info');
  };

  const handleConfirmDeleteMember = () => {
    if (!deleteMemberId) return;
    const idToDelete = deleteMemberId;
    const name = deletingMember?.fullName ?? 'Member';
    const next = members.filter((m) => m.id !== idToDelete);
    setMembers(next);
    memberService.saveAll(next);
    void syncWrite(() => cloudSyncService.deleteMember(idToDelete));
    setDeleteMemberId(null);
    setProfileMemberId(null);
    pushToast('Gymmer Removed', `${name} deleted from directory.`, 'crimson');
  };

  const handleExportAllCsv = () => {
    exportMembersToCsv(computedMembers, 'muscle-slayer-gymmers');
    pushToast('CSV Exported', `${computedMembers.length} member records downloaded.`, 'volt');
  };

  const handleSelectEquipmentCategory = (cat: EquipmentCategory) => {
    setEquipmentFilterCategory(cat);
    setActiveView('equipment');
  };

  // === Scheme Handlers ===
  const handleCreateScheme = (input: Omit<Scheme, 'id'>) => {
    const created: Scheme = {
      ...input,
      id: `scheme-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    };
    const next = [...schemes, created];
    setSchemes(next);
    schemeService.saveAll(next);
    void syncWrite(() => cloudSyncService.upsertScheme(created, next.length - 1));
    pushToast('Scheme Created', `${created.name} added to plans.`, 'volt');
  };

  const handleUpdateScheme = (id: string, patch: Partial<Omit<Scheme, 'id'>>) => {
    const sortIdx = schemes.findIndex((s) => s.id === id);
    if (sortIdx === -1) return;
    const saved: Scheme = { ...schemes[sortIdx], ...patch };
    const next = schemes.map((s) => (s.id === id ? saved : s));
    setSchemes(next);
    schemeService.saveAll(next);
    void syncWrite(() => cloudSyncService.upsertScheme(saved, sortIdx));
    pushToast('Scheme Updated', `${saved.name} saved.`, 'volt');
  };

  const handleDeleteScheme = (id: string) => {
    const next = schemes.filter((s) => s.id !== id);
    setSchemes(next);
    schemeService.saveAll(next);
    void syncWrite(() => cloudSyncService.deleteScheme(id));
    pushToast('Scheme Deleted', 'Custom plan removed.', 'amber');
  };

  // === Equipment Handlers ===
  const handleCreateEquipment = (input: Omit<Equipment, 'id' | 'maintenanceLogs'>) => {
    const created: Equipment = {
      ...input,
      id: `eq-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      maintenanceLogs: [],
    };
    const next = [created, ...equipment];
    setEquipment(next);
    equipmentService.saveAll(next);
    void syncWrite(() => cloudSyncService.upsertEquipment(created));
    pushToast('Equipment Added', `${created.name} synced with status rail.`, 'volt');
  };

  const handleLogMaintenance = (
    id: string,
    note: string,
    status: EquipmentStatus,
    health: number
  ) => {
    const existing = equipment.find((item) => item.id === id);
    if (!existing) return;
    const today = getTodayISO();
    const log = {
      id: `log-${Date.now()}`,
      date: today,
      note: note.trim(),
      statusAfter: status,
      healthAfter: health,
    };
    const saved: Equipment = {
      ...existing,
      status,
      healthPercent: health,
      lastServiced: today,
      maintenanceLogs: [log, ...existing.maintenanceLogs],
    };
    const next = equipment.map((item) => (item.id === id ? saved : item));
    setEquipment(next);
    equipmentService.saveAll(next);
    void syncWrite(() => cloudSyncService.upsertEquipment(saved));
    pushToast(
      'Maintenance Logged',
      `${saved.name} updated to ${health}% (${status}). Rail synced.`,
      'volt'
    );
  };

  const handleDeleteEquipment = (id: string) => {
    const next = equipment.filter((item) => item.id !== id);
    setEquipment(next);
    equipmentService.saveAll(next);
    void syncWrite(() => cloudSyncService.deleteEquipment(id));
    pushToast('Equipment Removed', 'Status rail recalculated.', 'amber');
  };

  // === Settings & Backup ===
  const handleSaveSettings = (next: GymSettings) => {
    setSettings(next);
    settingsService.save(next);
    void syncWrite(() => cloudSyncService.saveSettings(next));
    pushToast('Settings Saved', `Updated configuration for ${next.gymName}.`, 'volt');
  };

  const handleImportBackup = (payload: BackupPayload) => {
    const nextMembers = Array.isArray(payload.members) ? payload.members : members;
    const nextSchemes = Array.isArray(payload.schemes) ? payload.schemes : schemes;
    const nextEquipment = Array.isArray(payload.equipment) ? payload.equipment : equipment;
    const nextSettings = payload.settings ? { ...getDefaultSettings(), ...payload.settings } : settings;

    setMembers(nextMembers);
    setSchemes(nextSchemes);
    setEquipment(nextEquipment);
    setSettings(nextSettings);
    memberService.saveAll(nextMembers);
    schemeService.saveAll(nextSchemes);
    equipmentService.saveAll(nextEquipment);
    settingsService.save(nextSettings);

    void syncWrite(() =>
      cloudSyncService.replaceAllData({
        members: nextMembers,
        schemes: nextSchemes,
        equipment: nextEquipment,
        settings: nextSettings,
      })
    );
    pushToast('Backup Restored', 'All members, schemes, equipment & settings loaded.', 'volt');
  };

  const handleConfirmResetDemo = () => {
    const nextSchemes = getSeedSchemes();
    const nextMembers = getSeedMembers();
    const nextEquipment = getSeedEquipment();
    const nextSettings = getDefaultSettings();

    setMembers(nextMembers);
    setSchemes(nextSchemes);
    setEquipment(nextEquipment);
    setSettings(nextSettings);
    memberService.saveAll(nextMembers);
    schemeService.saveAll(nextSchemes);
    equipmentService.saveAll(nextEquipment);
    settingsService.save(nextSettings);
    setResetConfirmOpen(false);
    setEquipmentFilterCategory('all');

    void syncWrite(() =>
      cloudSyncService.replaceAllData({
        members: nextMembers,
        schemes: nextSchemes,
        equipment: nextEquipment,
        settings: nextSettings,
      })
    );
    pushToast(
      'Demo Data Reset',
      isCloudLive
        ? 'Restored 14 dynamic Chennai gymmers & 10 equipment in Supabase DB.'
        : 'Restored 14 dynamic Chennai gymmers (4 expiring) & 10 equipment.',
      'info'
    );
  };

  const handleSignOut = async () => {
    if (authService.isConfigured() && !currentAdmin?.isPreview) {
      await authService.signOut();
    }
    setCurrentAdmin(null);
    pushToast('Signed Out', 'You have exited the Admin Station.', 'info');
  };

  // === Auth / Loading Gates ===
  if (authChecking || (isCloudLive && cloudLoading)) {
    return (
      <div className="gym-canvas min-h-screen flex flex-col items-center justify-center gap-4">
        <MuscleSlayerLogo size={64} customLogoUrl={settings.logoDataUrl} />
        <div className="flex items-center gap-2 text-xs font-mono text-[#C6FF00]">
          <span className="h-3.5 w-3.5 rounded-full border-2 border-[#C6FF00]/30 border-t-[#C6FF00] animate-spin" />
          {authChecking ? 'VERIFYING ADMIN SESSION...' : 'LOADING GYM DATABASE FROM SUPABASE...'}
        </div>
      </div>
    );
  }

  if (!currentAdmin) {
    return (
      <MotionConfig reducedMotion="user">
        <AdminLoginView
          settings={settings}
          isConfigured={authService.isConfigured()}
          onAuthenticated={(admin) => {
            setCurrentAdmin(admin);
            pushToast('Welcome back!', `Signed in as ${admin.fullName}.`, 'volt');
          }}
          onContinuePreview={() => {
            setCurrentAdmin(PREVIEW_ADMIN_PROFILE);
            pushToast('Local Preview Active', 'Connect Supabase keys in .env to enable real login.', 'amber');
          }}
        />
        <ToastContainer toasts={toasts} onDismiss={dismissToast} />
      </MotionConfig>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <AppShell
        activeView={activeView}
        onNavigate={setActiveView}
        currentAdmin={currentAdmin}
        onSignOut={handleSignOut}
        cloudConnected={isCloudLive && !cloudSchemaMissing}
        cloudSyncing={cloudSyncing}
        onRefreshCloud={() => void loadFromCloud(false)}
        members={computedMembers}
        equipment={equipment}
        settings={settings}
        alertCount={alertCount}
        expiredCount={expiredCount}
        equipmentFilterCategory={equipmentFilterCategory}
        onSelectEquipmentCategory={handleSelectEquipmentCategory}
        onQuickAddMember={handleOpenAddMember}
        onExportCsv={handleExportAllCsv}
        onOpenMember={(id) => setProfileMemberId(id)}
        onRenewMember={(id) => setRenewMemberId(id)}
      >
        {/* Amber setup banner if gym data tables haven't been created in Supabase yet */}
        {isCloudLive && cloudSchemaMissing && (
          <div className="mb-5 rounded-2xl border border-[#F59E0B]/45 bg-[#F59E0B]/10 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <AlertTriangle className="h-5 w-5 text-[#F59E0B] shrink-0 mt-0.5" />
              <div className="text-xs text-[#FDE68A] space-y-0.5">
                <p className="font-bold text-[#F59E0B]">Supabase Data Tables Missing</p>
                <p className="text-[#FDE68A]/85">
                  Run the updated <code className="rounded bg-black/40 px-1 py-0.5 font-mono text-[#C6FF00]">supabase/schema.sql</code> in Supabase SQL Editor to create <code className="font-mono">members</code>, <code className="font-mono">schemes</code>, <code className="font-mono">equipment</code>, and <code className="font-mono">gym_settings</code>.
                </p>
              </div>
            </div>
            <button
              onClick={() => void loadFromCloud(true)}
              className="shrink-0 inline-flex items-center gap-1.5 rounded-xl bg-[#F59E0B] px-3.5 py-2 text-xs font-extrabold text-[#090B0E] hover:bg-[#D97706]"
            >
              <RefreshCw className="h-3.5 w-3.5" /> Retry Sync
            </button>
          </div>
        )}

        {/* Helpful empty-database banner on brand new Supabase DB */}
        {isCloudLive && !cloudSchemaMissing && cloudLoadedOnce && members.length === 0 && (
          <div className="mb-5 rounded-2xl border border-[#C6FF00]/35 bg-[#C6FF00]/8 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <Database className="h-5 w-5 text-[#C6FF00] shrink-0 mt-0.5" />
              <div className="text-xs space-y-0.5">
                <p className="font-bold text-[#C6FF00]">Your Supabase Database Is Connected &amp; Ready!</p>
                <p className="text-[#CBD5E1]">
                  No gymmers are saved yet. Add your first real member, or load 14 dynamic Chennai demo records into the cloud database to test everything.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0 flex-wrap">
              <button
                onClick={() => void handleSeedCloudDemo()}
                disabled={cloudSyncing}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#C6FF00]/45 bg-[#C6FF00]/15 px-3.5 py-2 text-xs font-bold text-[#C6FF00] hover:bg-[#C6FF00]/25 disabled:opacity-50"
              >
                <Sparkles className="h-3.5 w-3.5" /> Load Demo Data to DB
              </button>
              <button
                onClick={handleOpenAddMember}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#C6FF00] px-3.5 py-2 text-xs font-extrabold text-[#090B0E] volt-button-glow"
              >
                <Plus className="h-3.5 w-3.5" /> Add First Gymmer
              </button>
            </div>
          </div>
        )}

        {activeView === 'dashboard' && (
          <DashboardView
            members={computedMembers}
            equipment={equipment}
            settings={settings}
            onNavigate={setActiveView}
            onAddMember={handleOpenAddMember}
            onOpenMember={(id) => setProfileMemberId(id)}
            onRenewMember={(id) => setRenewMemberId(id)}
          />
        )}

        {activeView === 'alerts' && (
          <AlertStationView
            members={computedMembers}
            settings={settings}
            onRenew={(id) => setRenewMemberId(id)}
            onToggleReminded={handleToggleReminded}
            onWhatsAppClick={handleWhatsAppClick}
            onOpenMember={(id) => setProfileMemberId(id)}
            onCopyId={handleCopyId}
            onAddMember={handleOpenAddMember}
          />
        )}

        {activeView === 'members' && (
          <GymmersView
            members={computedMembers}
            schemes={schemes}
            settings={settings}
            onAddMember={handleOpenAddMember}
            onEditMember={handleOpenEditMember}
            onOpenMember={(id) => setProfileMemberId(id)}
            onRenewMember={(id) => setRenewMemberId(id)}
            onDeleteMember={(id) => setDeleteMemberId(id)}
            onCopyId={handleCopyId}
            onNotifyExport={(n) =>
              pushToast('CSV Exported', `${n} filtered records downloaded.`, 'volt')
            }
          />
        )}

        {activeView === 'schemes' && (
          <SchemesView
            schemes={schemes}
            members={computedMembers}
            onCreateScheme={handleCreateScheme}
            onUpdateScheme={handleUpdateScheme}
            onDeleteScheme={handleDeleteScheme}
          />
        )}

        {activeView === 'equipment' && (
          <EquipmentView
            equipment={equipment}
            categoryFilter={equipmentFilterCategory}
            onClearCategoryFilter={() => setEquipmentFilterCategory('all')}
            onCreate={handleCreateEquipment}
            onLogMaintenance={handleLogMaintenance}
            onDelete={handleDeleteEquipment}
          />
        )}

        {activeView === 'settings' && (
          <SettingsView
            settings={settings}
            currentAdmin={currentAdmin}
            onAdminUpdated={(updated) => setCurrentAdmin(updated)}
            onSignOut={handleSignOut}
            onSaveSettings={handleSaveSettings}
            onImportBackup={handleImportBackup}
            onRequestResetDemo={() => setResetConfirmOpen(true)}
            onNotify={pushToast}
          />
        )}
      </AppShell>

      {/* Modals & Drawers */}
      <RenewPackModal
        member={renewMember}
        schemes={schemes}
        onClose={() => setRenewMemberId(null)}
        onConfirm={handleConfirmRenew}
      />

      <MemberFormDrawer
        open={formOpen}
        editingMember={editingMember}
        nextUniqueId={nextUniqueId}
        schemes={schemes}
        onClose={() => {
          setFormOpen(false);
          setEditingMemberId(null);
        }}
        onSave={handleSaveMember}
      />

      <MemberProfileDrawer
        member={profileMember}
        settings={settings}
        onClose={() => setProfileMemberId(null)}
        onRenew={(id) => {
          setProfileMemberId(null);
          setRenewMemberId(id);
        }}
        onEdit={handleOpenEditMember}
        onDelete={(id) => setDeleteMemberId(id)}
        onCopyId={handleCopyId}
        onWhatsAppClick={handleWhatsAppClick}
      />

      <ConfirmDialog
        open={Boolean(deleteMemberId)}
        title="Delete Gymmer?"
        description={`Are you sure you want to permanently remove ${deletingMember?.fullName ?? 'this member'} (${deletingMember?.uniqueId ?? ''}) and their payment history?`}
        confirmLabel="Delete Permanently"
        variant="danger"
        onConfirm={handleConfirmDeleteMember}
        onCancel={() => setDeleteMemberId(null)}
      />

      <ConfirmDialog
        open={resetConfirmOpen}
        title="Reset Demo Data?"
        description="This will replace all current members, schemes, equipment logs, and settings with the fresh dynamically calculated Muscle Slayer Chennai demo dataset (14 gymmers, 4 expiring soon)."
        confirmLabel="Reset Demo Data"
        variant="amber"
        onConfirm={handleConfirmResetDemo}
        onCancel={() => setResetConfirmOpen(false)}
      />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </MotionConfig>
  );
}
