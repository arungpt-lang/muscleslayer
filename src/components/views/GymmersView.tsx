import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Cake,
  Copy,
  Download,
  Edit3,
  LayoutGrid,
  List,
  Plus,
  QrCode,
  RefreshCw,
  Search,
  Trash2,
} from 'lucide-react';
import type { ComputedMember, GymSettings, MemberStatus, Scheme } from '../../types';
import {
  formatCurrencyINR,
  formatDisplayDate,
  formatPhoneIN,
  formatSlashDate,
  getCountdownLabel,
} from '../../utils/dateUtils';
import { exportMembersToCsv } from '../../utils/csvExport';
import { AvatarBadge } from '../ui/AvatarBadge';
import { BarbellMeter } from '../ui/BarbellMeter';

interface GymmersViewProps {
  members: ComputedMember[];
  schemes: Scheme[];
  settings: GymSettings;
  onAddMember: () => void;
  onEditMember: (memberId: string) => void;
  onOpenMember: (memberId: string) => void;
  onRenewMember: (memberId: string) => void;
  onDeleteMember: (memberId: string) => void;
  onCopyId: (uniqueId: string) => void;
  onNotifyExport: (count: number) => void;
}

type SortKey = 'expiry' | 'newest' | 'name' | 'id';

export const GymmersView: React.FC<GymmersViewProps> = ({
  members,
  schemes,
  settings,
  onAddMember,
  onEditMember,
  onOpenMember,
  onRenewMember,
  onDeleteMember,
  onCopyId,
  onNotifyExport,
}) => {
  const [statusFilter, setStatusFilter] = useState<'all' | MemberStatus>('all');
  const [schemeFilter, setSchemeFilter] = useState<string>('all');
  const [sortBy, setSortBy] = useState<SortKey>('expiry');
  const [viewMode, setViewMode] = useState<'table' | 'cards'>('table');
  const [localQuery, setLocalQuery] = useState('');

  const filtered = useMemo(() => {
    const q = localQuery.trim().toLowerCase();
    const list = members.filter((m) => {
      if (statusFilter !== 'all' && m.status !== statusFilter) return false;
      if (schemeFilter !== 'all' && m.schemeId !== schemeFilter && m.schemeName !== schemeFilter) return false;
      if (q) {
        const hit =
          m.fullName.toLowerCase().includes(q) ||
          m.uniqueId.toLowerCase().includes(q) ||
          m.phone.includes(q.replace(/\D/g, '') || q) ||
          m.address.toLowerCase().includes(q);
        if (!hit) return false;
      }
      return true;
    });

    return [...list].sort((a, b) => {
      switch (sortBy) {
        case 'expiry':
          return a.daysRemaining - b.daysRemaining;
        case 'newest':
          return b.dateOfPayment.localeCompare(a.dateOfPayment);
        case 'name':
          return a.fullName.localeCompare(b.fullName);
        case 'id':
          return a.uniqueId.localeCompare(b.uniqueId);
        default:
          return 0;
      }
    });
  }, [members, statusFilter, schemeFilter, sortBy, localQuery]);

  const counts = useMemo(
    () => ({
      all: members.length,
      active: members.filter((m) => m.status === 'active').length,
      expiring: members.filter((m) => m.status === 'expiring').length,
      expired: members.filter((m) => m.status === 'expired').length,
    }),
    [members]
  );

  const handleExport = () => {
    exportMembersToCsv(filtered, 'muscle-slayer-directory');
    onNotifyExport(filtered.length);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <p className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-[#C6FF00]">
            Member Directory
          </p>
          <h1 className="font-display-athletic text-3xl sm:text-4xl font-extrabold leading-none text-[#F5F7FA]">
            Gymmers <span className="text-[#94A3B8]">({members.length})</span>
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-[#94A3B8]">
            Filter, sort, inspect QR member passes, renew packs, or export directory CSV.
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={handleExport}
            className="flex items-center gap-1.5 rounded-xl border border-white/12 bg-[#12151B] px-3.5 py-2.5 text-xs font-bold text-[#F5F7FA] hover:border-[#C6FF00]/45 hover:text-[#C6FF00] transition-colors"
          >
            <Download className="h-4 w-4" /> Export CSV
          </button>
          <button
            onClick={onAddMember}
            className="flex items-center gap-1.5 rounded-xl bg-[#C6FF00] hover:bg-[#b5eb00] px-4 py-2.5 text-sm font-extrabold text-[#090B0E] transition-all active:scale-95 volt-button-glow"
          >
            <Plus className="h-4 w-4 stroke-[2.8]" /> Add Gymmer
          </button>
        </div>
      </div>

      {/* Controls Bar */}
      <div className="card-elevated rounded-2xl p-3.5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Status Filter Pills */}
          <div className="inline-flex flex-wrap gap-1.5 rounded-xl bg-[#0D1016] p-1 border border-white/6">
            {([
              { id: 'all', label: 'All', count: counts.all, color: 'text-[#F5F7FA]' },
              { id: 'active', label: 'Active', count: counts.active, color: 'text-[#C6FF00]' },
              { id: 'expiring', label: `Expiring ≤ ${settings.alertThresholdDays}d`, count: counts.expiring, color: 'text-[#F59E0B]' },
              { id: 'expired', label: 'Expired', count: counts.expired, color: 'text-[#EF4444]' },
            ] as const).map((pill) => {
              const active = statusFilter === pill.id;
              return (
                <button
                  key={pill.id}
                  onClick={() => setStatusFilter(pill.id)}
                  className={`relative rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                    active ? pill.color : 'text-[#94A3B8] hover:text-white'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="dirStatusPill"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 rounded-lg bg-[#1E242E] border border-white/14"
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-1.5">
                    {pill.label}
                    <span className="font-mono text-[10px] opacity-80">{pill.count}</span>
                  </span>
                </button>
              );
            })}
          </div>

          {/* View Mode Toggle */}
          <div className="inline-flex rounded-xl border border-white/10 bg-[#0D1016] p-1">
            <button
              onClick={() => setViewMode('table')}
              className={`rounded-lg p-1.5 transition-colors ${
                viewMode === 'table' ? 'bg-[#C6FF00] text-[#090B0E]' : 'text-[#94A3B8] hover:text-white'
              }`}
              aria-label="Table view"
              title="Table view"
            >
              <List className="h-4 w-4" />
            </button>
            <button
              onClick={() => setViewMode('cards')}
              className={`rounded-lg p-1.5 transition-colors ${
                viewMode === 'cards' ? 'bg-[#C6FF00] text-[#090B0E]' : 'text-[#94A3B8] hover:text-white'
              }`}
              aria-label="Card grid view"
              title="Card view"
            >
              <LayoutGrid className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
          <div className="sm:col-span-6 flex items-center gap-2 rounded-xl border border-white/10 bg-[#0D1016] px-3 py-2">
            <Search className="h-4 w-4 text-[#94A3B8] shrink-0" />
            <input
              type="text"
              value={localQuery}
              onChange={(e) => setLocalQuery(e.target.value)}
              placeholder="Filter directory by name, ID, phone or address..."
              className="w-full bg-transparent text-xs text-[#F5F7FA] placeholder-[#64748B] focus:outline-none"
            />
          </div>
          <select
            value={schemeFilter}
            onChange={(e) => setSchemeFilter(e.target.value)}
            className="sm:col-span-3 rounded-xl border border-white/10 bg-[#0D1016] px-3 py-2 text-xs text-[#F5F7FA] focus:border-[#C6FF00] focus:outline-none"
            aria-label="Filter by scheme"
          >
            <option value="all">All Schemes</option>
            {schemes.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} ({formatCurrencyINR(s.fee)})
              </option>
            ))}
          </select>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortKey)}
            className="sm:col-span-3 rounded-xl border border-white/10 bg-[#0D1016] px-3 py-2 text-xs text-[#F5F7FA] focus:border-[#C6FF00] focus:outline-none"
            aria-label="Sort members"
          >
            <option value="expiry">Sort: Expiry Soonest</option>
            <option value="newest">Sort: Newest Payment</option>
            <option value="name">Sort: Name A–Z</option>
            <option value="id">Sort: Unique ID</option>
          </select>
        </div>
      </div>

      {/* Directory Content */}
      {filtered.length === 0 ? (
        <div className="card-elevated rounded-2xl p-12 text-center">
          <p className="font-display-athletic text-2xl font-bold text-[#F5F7FA]">No Matching Gymmers</p>
          <p className="mt-1 text-xs text-[#94A3B8]">Adjust your status, scheme, or search filters.</p>
        </div>
      ) : viewMode === 'cards' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {filtered.map((m) => (
            <motion.div
              key={m.id}
              layout
              whileHover={{ y: -2 }}
              className="card-elevated rounded-2xl p-4 flex flex-col gap-3"
            >
              <div className="flex items-start justify-between gap-2">
                <button
                  onClick={() => onOpenMember(m.id)}
                  className="flex items-center gap-3 text-left min-w-0"
                >
                  <AvatarBadge name={m.fullName} photoDataUrl={m.photoDataUrl} status={m.status} />
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-[#F5F7FA] truncate flex items-center gap-1.5">
                      {m.fullName}
                      {m.isBirthdayToday && <Cake className="h-3.5 w-3.5 text-pink-400 shrink-0" />}
                    </p>
                    <p className="font-mono text-[11px] text-[#C6FF00]">{m.uniqueId}</p>
                    <p className="font-mono text-[10px] text-[#94A3B8]">
                      Age {m.age} • {m.goalTag ?? 'Fitness'}
                    </p>
                  </div>
                </button>
                <button
                  onClick={() => onOpenMember(m.id)}
                  className="rounded-lg border border-white/10 bg-[#0D1016] p-1.5 text-[#94A3B8] hover:text-[#C6FF00]"
                  title="Open QR Pass"
                >
                  <QrCode className="h-4 w-4" />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2 text-[11px] rounded-xl bg-[#0D1016] p-2.5 border border-white/5">
                <div>
                  <p className="text-[10px] text-[#64748B]">Pack</p>
                  <p className="font-bold text-[#F5F7FA]">{m.schemeName}</p>
                  <p className="font-mono text-[10px] text-[#C6FF00]">{formatCurrencyINR(m.feePaid)}</p>
                </div>
                <div>
                  <p className="text-[10px] text-[#64748B]">Expiry</p>
                  <p className="font-mono font-bold text-[#F5F7FA]">{formatDisplayDate(m.expiryDate)}</p>
                  <p className={`font-mono text-[10px] ${m.status === 'expired' ? 'text-[#EF4444]' : m.status === 'expiring' ? 'text-[#F59E0B]' : 'text-[#94A3B8]'}`}>
                    {getCountdownLabel(m.daysRemaining)}
                  </p>
                </div>
              </div>

              <BarbellMeter percent={m.percentRemaining} status={m.status} compact />

              <div className="mt-auto flex items-center gap-2 pt-1">
                <button
                  onClick={() => onRenewMember(m.id)}
                  className="flex-1 inline-flex items-center justify-center gap-1 rounded-xl bg-[#C6FF00] py-1.5 text-xs font-extrabold text-[#090B0E] hover:bg-[#b5eb00]"
                >
                  <RefreshCw className="h-3 w-3" /> Renew
                </button>
                <button
                  onClick={() => onEditMember(m.id)}
                  className="rounded-xl border border-white/10 bg-[#191E26] p-1.5 text-[#CBD5E1] hover:text-white"
                  title="Edit"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                </button>
                <button
                  onClick={() => onDeleteMember(m.id)}
                  className="rounded-xl border border-[#EF4444]/25 bg-[#EF4444]/10 p-1.5 text-[#EF4444] hover:bg-[#EF4444]/20"
                  title="Delete"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="card-elevated overflow-hidden rounded-2xl">
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/8 bg-[#0D1016]/85 text-[11px] font-bold uppercase tracking-[0.12em] text-[#94A3B8]">
                  <th className="px-4 py-3.5">Member</th>
                  <th className="px-4 py-3.5">Phone &amp; DOB</th>
                  <th className="px-4 py-3.5">Pack &amp; Payment</th>
                  <th className="px-4 py-3.5">Expiry &amp; Meter</th>
                  <th className="px-4 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/6">
                {filtered.map((m) => (
                  <tr key={m.id} className="hover:bg-[#191E26]/65 transition-colors">
                    <td className="px-4 py-3.5">
                      <div className="flex items-center gap-3">
                        <button onClick={() => onOpenMember(m.id)} className="shrink-0">
                          <AvatarBadge name={m.fullName} photoDataUrl={m.photoDataUrl} status={m.status} size="sm" />
                        </button>
                        <div className="min-w-0">
                          <button
                            onClick={() => onOpenMember(m.id)}
                            className="text-sm font-bold text-[#F5F7FA] hover:text-[#C6FF00] flex items-center gap-1.5"
                          >
                            {m.fullName}
                            {m.isBirthdayToday && <Cake className="h-3.5 w-3.5 text-pink-400" />}
                          </button>
                          <div className="flex items-center gap-1.5">
                            <span className="font-mono text-[11px] text-[#C6FF00]">{m.uniqueId}</span>
                            <button
                              onClick={() => onCopyId(m.uniqueId)}
                              className="text-[#64748B] hover:text-[#C6FF00]"
                              aria-label={`Copy ${m.uniqueId}`}
                            >
                              <Copy className="h-3 w-3" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3.5">
                      <p className="font-mono text-xs text-[#F5F7FA]">{formatPhoneIN(m.phone)}</p>
                      <p className="font-mono text-[11px] text-[#94A3B8]">
                        {formatSlashDate(m.dob)} (Age {m.age})
                      </p>
                    </td>
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <p className="text-xs font-bold text-[#F5F7FA]">
                        {m.schemeName} <span className="font-mono text-[#C6FF00]">({formatCurrencyINR(m.feePaid)})</span>
                      </p>
                      <p className="font-mono text-[10px] text-[#94A3B8]">
                        Paid {formatDisplayDate(m.dateOfPayment)} • {m.paymentMode}
                      </p>
                    </td>
                    <td className="px-4 py-3.5 min-w-[200px]">
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <span className="font-mono text-xs font-bold text-[#F5F7FA]">
                          {formatDisplayDate(m.expiryDate)}
                        </span>
                        <span
                          className={`rounded-full border px-2 py-0.5 font-mono text-[9.5px] font-bold ${
                            m.status === 'expired'
                              ? 'bg-[#EF4444]/15 text-[#EF4444] border-[#EF4444]/35'
                              : m.status === 'expiring'
                              ? 'bg-[#F59E0B]/15 text-[#F59E0B] border-[#F59E0B]/40'
                              : 'bg-[#C6FF00]/12 text-[#C6FF00] border-[#C6FF00]/25'
                          }`}
                        >
                          {m.status === 'expired'
                            ? `${Math.abs(m.daysRemaining)}d ago`
                            : m.daysRemaining === 0
                            ? 'Today'
                            : `${m.daysRemaining}d left`}
                        </span>
                      </div>
                      <BarbellMeter percent={m.percentRemaining} status={m.status} compact showLabel={false} />
                    </td>
                    <td className="px-4 py-3.5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          onClick={() => onRenewMember(m.id)}
                          className="rounded-lg bg-[#C6FF00] px-2.5 py-1.5 text-[11px] font-extrabold text-[#090B0E] hover:bg-[#b5eb00]"
                        >
                          Renew
                        </button>
                        <button
                          onClick={() => onOpenMember(m.id)}
                          className="rounded-lg border border-white/10 bg-[#191E26] p-1.5 text-[#CBD5E1] hover:text-[#C6FF00]"
                          title="View QR Pass & Profile"
                        >
                          <QrCode className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => onEditMember(m.id)}
                          className="rounded-lg border border-white/10 bg-[#191E26] p-1.5 text-[#CBD5E1] hover:text-white"
                          title="Edit"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          onClick={() => onDeleteMember(m.id)}
                          className="rounded-lg border border-[#EF4444]/25 bg-[#EF4444]/10 p-1.5 text-[#EF4444] hover:bg-[#EF4444]/20"
                          title="Delete"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile cards fallback when table view is active on narrow screens */}
          <div className="md:hidden divide-y divide-white/8">
            {filtered.map((m) => (
              <div key={m.id} className="p-4 space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <button onClick={() => onOpenMember(m.id)} className="flex items-center gap-2.5 text-left min-w-0">
                    <AvatarBadge name={m.fullName} photoDataUrl={m.photoDataUrl} status={m.status} size="sm" />
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#F5F7FA] truncate">{m.fullName}</p>
                      <p className="font-mono text-[10px] text-[#C6FF00]">{m.uniqueId}</p>
                    </div>
                  </button>
                  <span
                    className={`rounded-full border px-2 py-0.5 font-mono text-[9.5px] font-bold ${
                      m.status === 'expired'
                        ? 'bg-[#EF4444]/15 text-[#EF4444] border-[#EF4444]/35'
                        : m.status === 'expiring'
                        ? 'bg-[#F59E0B]/15 text-[#F59E0B] border-[#F59E0B]/40'
                        : 'bg-[#C6FF00]/12 text-[#C6FF00] border-[#C6FF00]/25'
                    }`}
                  >
                    {m.status === 'expired' ? `${Math.abs(m.daysRemaining)}d ago` : m.daysRemaining === 0 ? 'Today' : `${m.daysRemaining}d left`}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[11px] font-mono text-[#94A3B8]">
                  <span>{m.schemeName} ({formatCurrencyINR(m.feePaid)})</span>
                  <span>Exp {formatDisplayDate(m.expiryDate)}</span>
                </div>
                <BarbellMeter percent={m.percentRemaining} status={m.status} compact showLabel={false} />
                <div className="flex items-center gap-2 pt-1">
                  <button
                    onClick={() => onRenewMember(m.id)}
                    className="flex-1 rounded-xl bg-[#C6FF00] py-1.5 text-xs font-extrabold text-[#090B0E]"
                  >
                    Renew Pack
                  </button>
                  <button
                    onClick={() => onOpenMember(m.id)}
                    className="rounded-xl border border-white/12 bg-[#191E26] px-3 py-1.5 text-xs font-semibold text-[#F5F7FA]"
                  >
                    QR Pass
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
