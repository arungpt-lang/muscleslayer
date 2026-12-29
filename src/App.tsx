import { useCallback, useMemo, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import type {
  AppView,
  Equipment,
  EquipmentCategory,
  EquipmentStatus,
  GymSettings,
  Member,
  MemberFormInput,
  RenewInput,
  Scheme,
  ToastMessage,
} from './types';
import { computeMembers } from './utils/computeMember';
import { exportMembersToCsv } from './utils/csvExport';
import { formatDisplayDate } from './utils/dateUtils';
import { memberService } from './services/memberService';
import { schemeService } from './services/schemeService';
import { equipmentService } from './services/equipmentService';
import { settingsService, type BackupPayload } from './services/settingsService';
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
  const [activeView, setActiveView] = useState<AppView>('alerts');
  const [members, setMembers] = useState<Member[]>(() => memberService.getAll());
  const [schemes, setSchemes] = useState<Scheme[]>(() => schemeService.getAll());
  const [equipment, setEquipment] = useState<Equipment[]>(() => equipmentService.getAll());
  const [settings, setSettings] = useState<GymSettings>(() => settingsService.get());

  // Cross-view filters & drawers
  const [equipmentFilterCategory, setEquipmentFilterCategory] = useState<EquipmentCategory | 'all'>('all');
  const [formOpen, setFormOpen] = useState(false);
  const [editingMemberId, setEditingMemberId] = useState<string | null>(null);
  const [profileMemberId, setProfileMemberId] = useState<string | null>(null);
  const [renewMemberId, setRenewMemberId] = useState<string | null>(null);
  const [deleteMemberId, setDeleteMemberId] = useState<string | null>(null);
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const pushToast = useCallback(
    (title: string, description?: string, variant: ToastMessage['variant'] = 'volt') => {
      const id = `t-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-3), { id, title, description, variant }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3600);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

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

  const nextUniqueId = useMemo(() => memberService.getNextUniqueId(), [members]);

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

  // Handlers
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
      const updated = memberService.update(editId, input);
      if (updated) {
        setMembers(memberService.getAll());
        pushToast('Gymmer Updated', `${updated.fullName} (${updated.uniqueId}) saved.`, 'volt');
      }
    } else {
      const created = memberService.create(input);
      setMembers(memberService.getAll());
      pushToast(
        'Gymmer Registered',
        `${created.fullName} • ${created.uniqueId} (Exp ${formatDisplayDate(created.expiryDate)})`,
        'volt'
      );
    }
    setFormOpen(false);
    setEditingMemberId(null);
  };

  const handleConfirmRenew = (memberId: string, input: RenewInput) => {
    const updated = memberService.renew(memberId, input);
    if (updated) {
      setMembers(memberService.getAll());
      setRenewMemberId(null);
      pushToast(
        'Pack Renewed',
        `${updated.fullName} extended through ${formatDisplayDate(updated.expiryDate)}`,
        'volt'
      );
    }
  };

  const handleToggleReminded = (memberId: string) => {
    const updated = memberService.toggleReminded(memberId);
    if (updated) {
      setMembers(memberService.getAll());
      pushToast(
        updated.alertContactedAt ? 'Marked as Reminded' : 'Reminder Cleared',
        `${updated.fullName} (${updated.uniqueId})`,
        updated.alertContactedAt ? 'info' : 'amber'
      );
    }
  };

  const handleWhatsAppClick = (memberId: string) => {
    const updated = memberService.markReminded(memberId);
    if (updated) {
      setMembers(memberService.getAll());
      pushToast(
        'WhatsApp Reminder Opened',
        `${updated.fullName} logged under Contacted / Followed Up.`,
        'volt'
      );
    }
  };

  const handleCopyId = (uniqueId: string) => {
    navigator.clipboard?.writeText(uniqueId).catch(() => {});
    pushToast('Unique ID Copied', uniqueId, 'info');
  };

  const handleConfirmDeleteMember = () => {
    if (!deleteMemberId) return;
    const name = deletingMember?.fullName ?? 'Member';
    memberService.delete(deleteMemberId);
    setMembers(memberService.getAll());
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

  // Scheme CRUD
  const handleCreateScheme = (input: Omit<Scheme, 'id'>) => {
    const created = schemeService.create(input);
    setSchemes(schemeService.getAll());
    pushToast('Scheme Created', `${created.name} added to plans.`, 'volt');
  };

  const handleUpdateScheme = (id: string, patch: Partial<Omit<Scheme, 'id'>>) => {
    const updated = schemeService.update(id, patch);
    if (updated) {
      setSchemes(schemeService.getAll());
      pushToast('Scheme Updated', `${updated.name} saved.`, 'volt');
    }
  };

  const handleDeleteScheme = (id: string) => {
    schemeService.delete(id);
    setSchemes(schemeService.getAll());
    pushToast('Scheme Deleted', 'Custom plan removed.', 'amber');
  };

  // Equipment CRUD
  const handleCreateEquipment = (input: Omit<Equipment, 'id' | 'maintenanceLogs'>) => {
    const created = equipmentService.create(input);
    setEquipment(equipmentService.getAll());
    pushToast('Equipment Added', `${created.name} synced with status rail.`, 'volt');
  };

  const handleLogMaintenance = (
    id: string,
    note: string,
    status: EquipmentStatus,
    health: number
  ) => {
    const updated = equipmentService.logMaintenance(id, note, status, health);
    if (updated) {
      setEquipment(equipmentService.getAll());
      pushToast(
        'Maintenance Logged',
        `${updated.name} updated to ${health}% (${status}). Rail synced.`,
        'volt'
      );
    }
  };

  const handleDeleteEquipment = (id: string) => {
    equipmentService.delete(id);
    setEquipment(equipmentService.getAll());
    pushToast('Equipment Removed', 'Status rail recalculated.', 'amber');
  };

  // Settings
  const handleSaveSettings = (next: GymSettings) => {
    settingsService.save(next);
    setSettings(next);
    pushToast('Settings Saved', `Updated configuration for ${next.gymName}.`, 'volt');
  };

  const handleImportBackup = (payload: BackupPayload) => {
    settingsService.importBackup(payload);
    setMembers(memberService.getAll());
    setSchemes(schemeService.getAll());
    setEquipment(equipmentService.getAll());
    setSettings(settingsService.get());
    pushToast('Backup Restored', 'All members, schemes, equipment & settings loaded.', 'volt');
  };

  const handleConfirmResetDemo = () => {
    const restored = settingsService.resetAllDemoData();
    setMembers(restored.members);
    setSchemes(restored.schemes);
    setEquipment(restored.equipment);
    setSettings(restored.settings);
    setResetConfirmOpen(false);
    setEquipmentFilterCategory('all');
    pushToast('Demo Data Reset', 'Restored 14 dynamic Chennai gymmers (4 expiring) & 10 equipment.', 'info');
  };

  return (
    <MotionConfig reducedMotion="user">
      <AppShell
        activeView={activeView}
        onNavigate={setActiveView}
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
