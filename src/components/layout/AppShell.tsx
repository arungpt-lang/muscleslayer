import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Activity,
  AlertTriangle,
  Bell,
  ChevronDown,
  Download,
  Dumbbell,
  LayoutDashboard,
  Layers,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  RefreshCw,
  Search,
  Settings,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import type {
  AdminProfile,
  AppView,
  ComputedMember,
  Equipment,
  EquipmentCategory,
  GymSettings,
} from '../../types';
import { formatDisplayDate, formatPhoneIN, getCountdownLabel } from '../../utils/dateUtils';
import { MuscleSlayerLogo } from '../icons/EquipmentSvgs';
import { AvatarBadge } from '../ui/AvatarBadge';
import { EquipmentStatusRail } from './EquipmentStatusRail';

interface AppShellProps {
  activeView: AppView;
  onNavigate: (view: AppView) => void;
  currentAdmin: AdminProfile | null;
  onSignOut: () => void;
  cloudConnected: boolean;
  cloudSyncing: boolean;
  onRefreshCloud?: () => void;
  members: ComputedMember[];
  equipment: Equipment[];
  settings: GymSettings;
  alertCount: number;
  expiredCount: number;
  equipmentFilterCategory: EquipmentCategory | 'all';
  onSelectEquipmentCategory: (cat: EquipmentCategory) => void;
  onQuickAddMember: () => void;
  onExportCsv: () => void;
  onOpenMember: (memberId: string) => void;
  onRenewMember: (memberId: string) => void;
  children: React.ReactNode;
}

const NAV_ITEMS: {
  id: AppView;
  label: string;
  shortLabel: string;
  icon: React.FC<{ className?: string }>;
}[] = [
  { id: 'dashboard', label: 'Dashboard', shortLabel: 'Home', icon: LayoutDashboard },
  { id: 'alerts', label: 'Alerts', shortLabel: 'Alerts', icon: AlertTriangle },
  { id: 'members', label: 'Gymmers (Members)', shortLabel: 'Gymmers', icon: Users },
  { id: 'schemes', label: 'Schemes & Plans', shortLabel: 'Plans', icon: Layers },
  { id: 'equipment', label: 'Equipment & Zones', shortLabel: 'Gear', icon: Dumbbell },
  { id: 'settings', label: 'Settings', shortLabel: 'Settings', icon: Settings },
];

export const AppShell: React.FC<AppShellProps> = ({
  activeView,
  onNavigate,
  currentAdmin,
  onSignOut,
  cloudConnected,
  cloudSyncing,
  onRefreshCloud,
  members,
  equipment,
  settings,
  alertCount,
  expiredCount,
  equipmentFilterCategory,
  onSelectEquipmentCategory,
  onQuickAddMember,
  onExportCsv,
  onOpenMember,
  onRenewMember,
  children,
}) => {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [equipDrawerOpen, setEquipDrawerOpen] = useState(false);

  const searchRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const adminRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) setSearchFocused(false);
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) setNotifOpen(false);
      if (adminRef.current && !adminRef.current.contains(e.target as Node)) setAdminOpen(false);
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSearchFocused(false);
        setNotifOpen(false);
        setAdminOpen(false);
        setEquipDrawerOpen(false);
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        const input = searchRef.current?.querySelector('input');
        input?.focus();
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKey);
    };
  }, []);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return members
      .filter(
        (m) =>
          m.fullName.toLowerCase().includes(q) ||
          m.uniqueId.toLowerCase().includes(q) ||
          m.phone.includes(q.replace(/\D/g, '') || q) ||
          m.address.toLowerCase().includes(q)
      )
      .slice(0, 6);
  }, [members, searchQuery]);

  const urgentMembers = useMemo(
    () =>
      members
        .filter((m) => m.status === 'expiring')
        .sort((a, b) => a.daysRemaining - b.daysRemaining),
    [members]
  );

  return (
    <div className="gym-canvas min-h-screen flex flex-col lg:flex-row">
      {/* === LEFT SIDEBAR (Desktop) === */}
      <aside
        className={`hidden lg:flex shrink-0 flex-col border-r border-white/8 bg-[#0C0F14]/90 backdrop-blur-xl transition-all duration-300 sticky top-0 h-screen z-30 ${
          sidebarCollapsed ? 'w-[78px]' : 'w-[248px]'
        }`}
      >
        {/* Brand Header */}
        <div className="flex items-center justify-between gap-2 border-b border-white/8 px-4 py-4 h-[68px]">
          <button
            onClick={() => onNavigate('dashboard')}
            className="flex items-center gap-3 text-left overflow-hidden min-w-0"
          >
            <MuscleSlayerLogo size={38} customLogoUrl={settings.logoDataUrl} />
            {!sidebarCollapsed && (
              <div className="min-w-0">
                <p className="font-display-athletic text-xl font-extrabold leading-none text-[#F5F7FA] tracking-wider truncate">
                  {settings.gymName}
                </p>
                <p className="mt-0.5 text-[9.5px] font-semibold tracking-[0.14em] text-[#C6FF00] uppercase truncate">
                  {settings.city} • GMS
                </p>
              </div>
            )}
          </button>
          <button
            onClick={() => setSidebarCollapsed((c) => !c)}
            className="rounded-lg p-1.5 text-[#94A3B8] hover:bg-white/5 hover:text-white transition-colors shrink-0"
            title={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-label={sidebarCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {sidebarCollapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 flex flex-col gap-1.5 p-3 overflow-y-auto" aria-label="Main navigation">
          {!sidebarCollapsed && (
            <p className="px-3 pb-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#64748B]">
              Command Deck
            </p>
          )}
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            const isAlerts = item.id === 'alerts';

            return (
              <button
                key={item.id}
                onClick={() => onNavigate(item.id)}
                title={sidebarCollapsed ? item.label : undefined}
                className={`group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition-all ${
                  isAlerts && isActive
                    ? 'text-[#F59E0B]'
                    : isActive
                    ? 'text-[#C6FF00]'
                    : 'text-[#94A3B8] hover:text-[#F5F7FA]'
                } ${sidebarCollapsed ? 'justify-center px-2' : ''}`}
              >
                {/* Shared layoutId active pill */}
                {isActive && (
                  <motion.span
                    layoutId="sidebarActivePill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className={`absolute inset-0 rounded-xl border ${
                      isAlerts
                        ? 'bg-[#F59E0B]/12 border-[#F59E0B]/65 amber-pill-glow'
                        : 'bg-[#C6FF00]/10 border-[#C6FF00]/35'
                    }`}
                  />
                )}
                {!isActive && isAlerts && alertCount > 0 && (
                  <span className="absolute inset-0 rounded-xl border border-[#F59E0B]/30 bg-[#F59E0B]/6 group-hover:bg-[#F59E0B]/12 transition-colors" />
                )}

                <span className="relative z-10 flex items-center justify-center shrink-0">
                  <Icon className="h-[18px] w-[18px]" />
                  {isAlerts && alertCount > 0 && sidebarCollapsed && (
                    <span className="absolute -right-1.5 -top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#F59E0B] px-1 text-[9px] font-mono font-bold text-[#090B0E]">
                      {alertCount}
                    </span>
                  )}
                </span>

                {!sidebarCollapsed && (
                  <span className="relative z-10 flex-1 text-left truncate">{item.label}</span>
                )}

                {!sidebarCollapsed && isAlerts && (
                  <span
                    className={`relative z-10 flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-mono font-bold tabular-nums ${
                      alertCount > 0
                        ? 'bg-[#F59E0B] text-[#090B0E] shadow-[0_0_12px_rgba(245,158,11,0.55)]'
                        : 'bg-white/10 text-[#94A3B8]'
                    }`}
                  >
                    {alertCount > 0 && (
                      <span className="h-1.5 w-1.5 rounded-full bg-[#090B0E] animate-ping" />
                    )}
                    ({alertCount})
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Quick Add CTA & Footer */}
        <div className="border-t border-white/8 p-3 space-y-2.5">
          <button
            onClick={onQuickAddMember}
            className={`w-full flex items-center justify-center gap-2 rounded-xl bg-[#C6FF00] hover:bg-[#b5eb00] text-[#090B0E] font-bold text-sm py-2.5 px-3 transition-all active:scale-95 volt-button-glow ${
              sidebarCollapsed ? 'px-2' : ''
            }`}
          >
            <Plus className="h-4 w-4 stroke-[2.6]" />
            {!sidebarCollapsed && <span>Add Gymmer</span>}
          </button>

          {!sidebarCollapsed && (
            <div className="rounded-xl border border-white/8 bg-[#12151B]/90 px-3 py-2 flex items-center justify-between gap-2 text-[11px]">
              <div className="flex items-center gap-2 text-[#94A3B8] min-w-0">
                <span
                  className={`h-2 w-2 rounded-full shrink-0 ${
                    cloudConnected
                      ? cloudSyncing
                        ? 'bg-[#F59E0B] animate-pulse shadow-[0_0_8px_#F59E0B]'
                        : 'bg-[#C6FF00] shadow-[0_0_8px_#C6FF00]'
                      : 'bg-[#F59E0B]'
                  }`}
                />
                <span className="truncate">
                  {cloudConnected
                    ? cloudSyncing
                      ? 'Syncing DB...'
                      : 'Supabase DB Live'
                    : 'Local Preview'}
                </span>
              </div>
              {cloudConnected && onRefreshCloud ? (
                <button
                  type="button"
                  onClick={onRefreshCloud}
                  className="text-[#94A3B8] hover:text-[#C6FF00] transition-colors shrink-0"
                  title="Refresh data from Supabase DB"
                  aria-label="Refresh database"
                >
                  <RefreshCw className={`h-3 w-3 ${cloudSyncing ? 'animate-spin text-[#C6FF00]' : ''}`} />
                </button>
              ) : (
                <span className="font-mono text-[#64748B]">≤{settings.alertThresholdDays}d</span>
              )}
            </div>
          )}
        </div>
      </aside>

      {/* === CENTER + RIGHT COLUMN === */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* === TOP HEADER BAR === */}
        <header className="sticky top-0 z-40 h-[68px] glass-surface border-b border-white/8 px-3 sm:px-5 flex items-center justify-between gap-3">
          {/* Mobile Brand Mark */}
          <button
            onClick={() => onNavigate('dashboard')}
            className="flex lg:hidden items-center gap-2 shrink-0"
          >
            <MuscleSlayerLogo size={32} customLogoUrl={settings.logoDataUrl} />
            <div className="hidden sm:block text-left">
              <p className="font-display-athletic text-base font-extrabold leading-none text-[#F5F7FA]">
                {settings.gymName}
              </p>
              <p className="text-[9px] font-mono text-[#C6FF00] uppercase">{settings.city}</p>
            </div>
          </button>

          {/* Global Live Search */}
          <div ref={searchRef} className="relative flex-1 max-w-xl">
            <div
              className={`flex items-center gap-2 rounded-xl border bg-[#0E1218]/90 px-3 py-2 transition-all ${
                searchFocused
                  ? 'border-[#C6FF00]/55 shadow-[0_0_0_3px_rgba(198,255,0,0.08)]'
                  : 'border-white/10 hover:border-white/20'
              }`}
            >
              <Search className="h-4 w-4 text-[#94A3B8] shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onFocus={() => setSearchFocused(true)}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search MS-ID, name, phone, address..."
                className="w-full bg-transparent text-xs sm:text-sm text-[#F5F7FA] placeholder-[#64748B] focus:outline-none"
                aria-label="Global search gymmers"
              />
              {searchQuery ? (
                <button
                  onClick={() => setSearchQuery('')}
                  className="text-[#94A3B8] hover:text-white"
                  aria-label="Clear search"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              ) : (
                <kbd className="hidden sm:inline-block rounded border border-white/10 bg-white/5 px-1.5 py-0.5 font-mono text-[10px] text-[#94A3B8]">
                  ⌘K
                </kbd>
              )}
            </div>

            <AnimatePresence>
              {searchFocused && searchQuery.trim().length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 4 }}
                  className="absolute left-0 right-0 top-[calc(100%+8px)] z-50 overflow-hidden rounded-2xl border border-white/12 bg-[#12151B] shadow-2xl"
                >
                  {searchResults.length === 0 ? (
                    <div className="p-4 text-center text-xs text-[#94A3B8]">
                      No gymmers matched <span className="text-[#F5F7FA]">"{searchQuery}"</span>
                    </div>
                  ) : (
                    <ul className="divide-y divide-white/6 max-h-[340px] overflow-y-auto">
                      {searchResults.map((m) => (
                        <li key={m.id}>
                          <button
                            onClick={() => {
                              onOpenMember(m.id);
                              setSearchFocused(false);
                              setSearchQuery('');
                            }}
                            className="w-full flex items-center justify-between gap-3 px-4 py-2.5 text-left hover:bg-[#191E26] transition-colors"
                          >
                            <div className="flex items-center gap-3 min-w-0">
                              <AvatarBadge name={m.fullName} photoDataUrl={m.photoDataUrl} status={m.status} size="sm" />
                              <div className="min-w-0">
                                <p className="text-sm font-semibold text-[#F5F7FA] truncate">{m.fullName}</p>
                                <p className="font-mono text-[11px] text-[#94A3B8] truncate">
                                  {m.uniqueId} • {formatPhoneIN(m.phone)}
                                </p>
                              </div>
                            </div>
                            <span
                              className={`shrink-0 rounded-full px-2 py-0.5 font-mono text-[10px] font-bold ${
                                m.status === 'expired'
                                  ? 'bg-[#EF4444]/15 text-[#EF4444] border border-[#EF4444]/30'
                                  : m.status === 'expiring'
                                  ? 'bg-[#F59E0B]/15 text-[#F59E0B] border border-[#F59E0B]/35'
                                  : 'bg-[#C6FF00]/12 text-[#C6FF00] border border-[#C6FF00]/25'
                              }`}
                            >
                              {m.status === 'expired'
                                ? `${Math.abs(m.daysRemaining)}d ago`
                                : m.daysRemaining === 0
                                ? 'Today'
                                : `${m.daysRemaining}d left`}
                            </span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Right Header Controls */}
          <div className="flex items-center gap-2 shrink-0">
            {/* Equipment Rail Drawer Button (< xl) */}
            <button
              onClick={() => setEquipDrawerOpen(true)}
              className="xl:hidden flex items-center gap-1.5 rounded-xl border border-white/10 bg-[#12151B] px-2.5 py-2 text-xs font-semibold text-[#F5F7FA] hover:border-[#C6FF00]/40 hover:text-[#C6FF00] transition-colors"
              title="Equipment Status Summary"
              aria-label="Open Equipment Status Summary"
            >
              <Activity className="h-4 w-4 text-[#C6FF00]" />
              <span className="hidden sm:inline">Status</span>
            </button>

            {/* Notification Bell Popover */}
            <div ref={notifRef} className="relative">
              <button
                onClick={() => {
                  setNotifOpen((o) => !o);
                  setAdminOpen(false);
                }}
                className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-[#12151B] text-[#94A3B8] hover:border-[#F59E0B]/50 hover:text-[#F5F7FA] transition-colors"
                aria-label="Expiry notifications"
              >
                <Bell className="h-4 w-4" />
                {(alertCount > 0 || expiredCount > 0) && (
                  <span className="absolute right-1.5 top-1.5 flex h-2.5 w-2.5">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#EF4444] opacity-75" />
                    <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-[#EF4444]" />
                  </span>
                )}
              </button>

              <AnimatePresence>
                {notifOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.97 }}
                    className="absolute right-0 top-[calc(100%+8px)] z-50 w-[320px] max-w-[90vw] overflow-hidden rounded-2xl border border-white/12 bg-[#12151B] shadow-2xl"
                  >
                    <div className="flex items-center justify-between border-b border-white/8 px-4 py-3">
                      <div>
                        <p className="font-display-athletic text-base font-bold text-[#F5F7FA]">
                          Expiry Alerts
                        </p>
                        <p className="text-[11px] text-[#94A3B8]">
                          {alertCount} expiring ≤{settings.alertThresholdDays}d • {expiredCount} overdue
                        </p>
                      </div>
                      <button
                        onClick={() => {
                          onNavigate('alerts');
                          setNotifOpen(false);
                        }}
                        className="text-xs font-semibold text-[#F59E0B] hover:underline"
                      >
                        Open Station
                      </button>
                    </div>
                    <div className="max-h-[280px] overflow-y-auto divide-y divide-white/6">
                      {urgentMembers.length === 0 ? (
                        <div className="p-5 text-center text-xs text-[#94A3B8]">
                          All packs are safely active.
                        </div>
                      ) : (
                        urgentMembers.map((m) => (
                          <div key={m.id} className="flex items-center justify-between gap-2 px-4 py-2.5 hover:bg-[#191E26]">
                            <button
                              onClick={() => {
                                onOpenMember(m.id);
                                setNotifOpen(false);
                              }}
                              className="min-w-0 text-left flex-1"
                            >
                              <p className="text-xs font-semibold text-[#F5F7FA] truncate">{m.fullName}</p>
                              <p className="font-mono text-[10px] text-[#F59E0B]">
                                {getCountdownLabel(m.daysRemaining)}
                              </p>
                              <p className="text-[10px] text-[#64748B]">
                                {m.schemeName} • Exp {formatDisplayDate(m.expiryDate)}
                              </p>
                            </button>
                            <button
                              onClick={() => {
                                onRenewMember(m.id);
                                setNotifOpen(false);
                              }}
                              className="shrink-0 rounded-lg bg-[#C6FF00] px-2.5 py-1 text-[11px] font-bold text-[#090B0E] hover:bg-[#b5eb00]"
                            >
                              Renew
                            </button>
                          </div>
                        ))
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Admin Station Menu */}
            <div ref={adminRef} className="relative">
              <button
                onClick={() => {
                  setAdminOpen((o) => !o);
                  setNotifOpen(false);
                }}
                className="flex items-center gap-2 rounded-xl border border-white/10 bg-[#12151B] px-2.5 py-1.5 hover:border-[#C6FF00]/40 transition-colors"
              >
                <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-[#C6FF00]/15 text-[#C6FF00]">
                  <ShieldCheck className="h-3.5 w-3.5" />
                </div>
                <div className="hidden md:block text-left">
                  <p className="text-xs font-bold leading-none text-[#F5F7FA] max-w-[120px] truncate">
                    {currentAdmin?.fullName ?? 'Admin Station'}
                  </p>
                  <p className="text-[9.5px] text-[#94A3B8] uppercase">
                    {currentAdmin?.isPreview ? 'Local Preview' : currentAdmin?.role ?? 'Front Desk'}
                  </p>
                </div>
                <ChevronDown className="h-3.5 w-3.5 text-[#94A3B8]" />
              </button>

              <AnimatePresence>
                {adminOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.97 }}
                    className="absolute right-0 top-[calc(100%+8px)] z-50 w-56 overflow-hidden rounded-2xl border border-white/12 bg-[#12151B] p-1.5 shadow-2xl"
                  >
                    {currentAdmin && (
                      <div className="border-b border-white/8 px-3 py-2 mb-1">
                        <p className="text-xs font-bold text-[#F5F7FA] truncate">{currentAdmin.fullName}</p>
                        <p className="font-mono text-[10px] text-[#94A3B8] truncate">{currentAdmin.email}</p>
                      </div>
                    )}
                    <button
                      onClick={() => {
                        onQuickAddMember();
                        setAdminOpen(false);
                      }}
                      className="w-full flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-[#C6FF00] hover:bg-[#C6FF00]/10 transition-colors"
                    >
                      <Plus className="h-4 w-4" /> Quick Add Gymmer
                    </button>
                    <button
                      onClick={() => {
                        onExportCsv();
                        setAdminOpen(false);
                      }}
                      className="w-full flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-[#F5F7FA] hover:bg-white/5 transition-colors"
                    >
                      <Download className="h-4 w-4 text-[#94A3B8]" /> Export Members CSV
                    </button>
                    <div className="my-1 border-t border-white/8" />
                    <button
                      onClick={() => {
                        onNavigate('settings');
                        setAdminOpen(false);
                      }}
                      className="w-full flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-[#94A3B8] hover:bg-white/5 hover:text-[#F5F7FA] transition-colors"
                    >
                      <Settings className="h-4 w-4" /> Settings &amp; Admins
                    </button>
                    <button
                      onClick={() => {
                        setAdminOpen(false);
                        onSignOut();
                      }}
                      className="w-full flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-[#EF4444] hover:bg-[#EF4444]/10 transition-colors"
                    >
                      <LogOut className="h-4 w-4" /> {currentAdmin?.isPreview ? 'Back to Login' : 'Sign Out'}
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </header>

        {/* === MAIN WORKSPACE + RIGHT RAIL === */}
        <div className="flex-1 flex min-w-0">
          <main className="flex-1 min-w-0 px-3 sm:px-5 lg:px-6 py-5 pb-24 lg:pb-8">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeView}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              >
                {children}
              </motion.div>
            </AnimatePresence>
          </main>

          <EquipmentStatusRail
            equipment={equipment}
            activeCategory={equipmentFilterCategory}
            onSelectCategory={onSelectEquipmentCategory}
            drawerOpen={equipDrawerOpen}
            onCloseDrawer={() => setEquipDrawerOpen(false)}
          />
        </div>
      </div>

      {/* === MOBILE BOTTOM NAVIGATION === */}
      <nav
        className="lg:hidden fixed bottom-0 left-0 right-0 z-50 glass-surface border-t border-white/10 px-1 py-1.5"
        aria-label="Mobile navigation"
      >
        <div className="flex items-center justify-around">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            const isAlerts = item.id === 'alerts';

            return (
              <button
                key={item.id}
                onClick={() => onNavigate(item.id)}
                className={`relative flex flex-col items-center gap-0.5 rounded-xl px-2 py-1.5 text-[10px] font-semibold transition-colors min-w-[52px] ${
                  isAlerts && isActive
                    ? 'text-[#F59E0B]'
                    : isActive
                    ? 'text-[#C6FF00]'
                    : 'text-[#94A3B8]'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="mobileNavActivePill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className={`absolute inset-0 rounded-xl ${
                      isAlerts ? 'bg-[#F59E0B]/15 border border-[#F59E0B]/45' : 'bg-[#C6FF00]/12 border border-[#C6FF00]/30'
                    }`}
                  />
                )}
                <span className="relative z-10">
                  <Icon className="h-[18px] w-[18px]" />
                  {isAlerts && alertCount > 0 && (
                    <span className="absolute -right-2 -top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#F59E0B] px-1 font-mono text-[9px] font-bold text-[#090B0E]">
                      {alertCount}
                    </span>
                  )}
                </span>
                <span className="relative z-10 truncate">{item.shortLabel}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
};
