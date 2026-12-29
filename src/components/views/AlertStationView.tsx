import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  Check,
  CheckCheck,
  Copy,
  IndianRupee,
  MessageCircle,
  Phone,
  Plus,
  RefreshCw,
  ShieldAlert,
  TrendingUp,
  Users,
} from 'lucide-react';
import { Area, AreaChart, ResponsiveContainer, Tooltip } from 'recharts';
import type { AlertTab, ComputedMember, GymSettings } from '../../types';
import {
  buildTelUrl,
  buildWhatsAppUrl,
  formatCurrencyINR,
  formatDisplayDate,
  formatPhoneIN,
  formatRelativeTime,
  formatSlashDate,
  getCountdownLabel,
  interpolateTemplate,
} from '../../utils/dateUtils';
import { getCollectionsSparkline, getMonthlyCollections } from '../../utils/metrics';
import { AvatarBadge } from '../ui/AvatarBadge';
import { BarbellMeter } from '../ui/BarbellMeter';
import { CountUpNumber } from '../ui/CountUpNumber';

interface AlertStationViewProps {
  members: ComputedMember[];
  settings: GymSettings;
  onRenew: (memberId: string) => void;
  onToggleReminded: (memberId: string) => void;
  onWhatsAppClick: (memberId: string) => void;
  onOpenMember: (memberId: string) => void;
  onCopyId: (uniqueId: string) => void;
  onAddMember: () => void;
}

export const AlertStationView: React.FC<AlertStationViewProps> = ({
  members,
  settings,
  onRenew,
  onToggleReminded,
  onWhatsAppClick,
  onOpenMember,
  onCopyId,
  onAddMember,
}) => {
  const [activeTab, setActiveTab] = useState<AlertTab>('expiring');

  const expiringList = useMemo(
    () =>
      members
        .filter((m) => m.status === 'expiring')
        .sort((a, b) => a.daysRemaining - b.daysRemaining),
    [members]
  );

  const expiredList = useMemo(
    () =>
      members
        .filter((m) => m.status === 'expired')
        .sort((a, b) => b.daysRemaining - a.daysRemaining), // most recently expired first
    [members]
  );

  const contactedList = useMemo(
    () =>
      members
        .filter((m) => Boolean(m.alertContactedAt))
        .sort((a, b) => (b.alertContactedAt ?? '').localeCompare(a.alertContactedAt ?? '')),
    [members]
  );

  const activeCount = useMemo(
    () => members.filter((m) => m.status === 'active').length,
    [members]
  );

  const monthlyCollections = useMemo(() => getMonthlyCollections(members), [members]);
  const sparklineData = useMemo(() => getCollectionsSparkline(members), [members]);

  const rows =
    activeTab === 'expiring'
      ? expiringList
      : activeTab === 'expired'
      ? expiredList
      : contactedList;

  const tabs: { id: AlertTab; label: string; count: number; accent: string }[] = [
    {
      id: 'expiring',
      label: `Expiring in ≤ ${settings.alertThresholdDays} Days`,
      count: expiringList.length,
      accent: 'amber',
    },
    {
      id: 'expired',
      label: 'Expired / Overdue',
      count: expiredList.length,
      accent: 'crimson',
    },
    {
      id: 'contacted',
      label: 'Contacted / Followed Up',
      count: contactedList.length,
      accent: 'volt',
    },
  ];

  const getMessageUrl = (m: ComputedMember) =>
    buildWhatsAppUrl(
      m.phone,
      interpolateTemplate(settings.whatsappTemplate, {
        name: m.fullName,
        id: m.uniqueId,
        scheme: m.schemeName,
        expiryDate: formatDisplayDate(m.expiryDate),
        gymName: settings.gymName,
        daysRemaining: m.daysRemaining,
      })
    );

  return (
    <div className="space-y-5">
      {/* Page Title Bar */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-[#F59E0B]/40 bg-[#F59E0B]/10 px-3 py-1 mb-2">
            <span className="h-2 w-2 rounded-full bg-[#F59E0B] animate-pulse shadow-[0_0_8px_#F59E0B]" />
            <span className="font-mono text-[10px] font-bold uppercase tracking-[0.16em] text-[#F59E0B]">
              Live Expiry Radar • Local Date Sync
            </span>
          </div>
          <h1 className="font-display-athletic text-3xl sm:text-4xl font-extrabold leading-none text-[#F5F7FA]">
            Alert Station: <span className="text-[#F59E0B]">Pack Expiration (≤ {settings.alertThresholdDays} Days)</span>
          </h1>
          <p className="mt-1.5 text-xs sm:text-sm text-[#94A3B8]">
            Sorted by urgency so your front desk can renew expiring gymmers before their streak breaks.
          </p>
        </div>

        <button
          onClick={onAddMember}
          className="self-start sm:self-auto flex items-center gap-2 rounded-xl bg-[#C6FF00] hover:bg-[#b5eb00] px-4 py-2.5 text-sm font-extrabold text-[#090B0E] transition-all active:scale-95 volt-button-glow shrink-0"
        >
          <Plus className="h-4 w-4 stroke-[2.8]" />
          Add Gymmer
        </button>
      </div>

      {/* Compact KPI Summary Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {/* Total Active Gymmers */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.03 }}
          className="card-elevated rounded-2xl p-4"
        >
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
              Total Active Gymmers
            </p>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#C6FF00]/12 text-[#C6FF00]">
              <Users className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <CountUpNumber
              value={activeCount + expiringList.length}
              className="font-display-athletic text-4xl font-extrabold text-[#F5F7FA]"
            />
            <span className="font-mono text-xs text-[#C6FF00]">/ {members.length} total</span>
          </div>
          <p className="mt-1 text-[11px] text-[#64748B]">{activeCount} safely active (&gt;{settings.alertThresholdDays}d)</p>
        </motion.div>

        {/* Highlighted Amber Expiring ≤ 5 Days */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.07 }}
          onClick={() => setActiveTab('expiring')}
          className="card-amber-glow cursor-pointer rounded-2xl p-4 transition-transform hover:-translate-y-0.5"
        >
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold uppercase tracking-wider text-[#F59E0B] flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[#F59E0B] animate-ping" />
              Expiring ≤ {settings.alertThresholdDays} Days
            </p>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#F59E0B]/20 text-[#F59E0B]">
              <AlertTriangle className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <CountUpNumber
              value={expiringList.length}
              className="font-display-athletic text-4xl font-extrabold text-[#F59E0B]"
            />
            <span className="font-mono text-xs text-[#FCD34D]">action required</span>
          </div>
          <p className="mt-1 text-[11px] text-[#FDE68A]/75">
            {expiringList.filter((m) => m.daysRemaining === 0).length} expiring today
          </p>
        </motion.div>

        {/* Expired / Overdue */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.11 }}
          onClick={() => setActiveTab('expired')}
          className="card-crimson-glow cursor-pointer rounded-2xl p-4 transition-transform hover:-translate-y-0.5"
        >
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#EF4444]">
              Expired / Overdue
            </p>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#EF4444]/15 text-[#EF4444]">
              <ShieldAlert className="h-4 w-4" />
            </span>
          </div>
          <div className="mt-2 flex items-baseline gap-2">
            <CountUpNumber
              value={expiredList.length}
              className="font-display-athletic text-4xl font-extrabold text-[#EF4444]"
            />
            <span className="font-mono text-xs text-[#FCA5A5]">follow up</span>
          </div>
          <p className="mt-1 text-[11px] text-[#94A3B8]">Win-back candidates</p>
        </motion.div>

        {/* Monthly Collections with Mini Sparkline */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="card-volt-glow rounded-2xl p-4 flex flex-col justify-between"
        >
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
              Monthly Collections
            </p>
            <span className="flex items-center gap-0.5 rounded-full bg-[#C6FF00]/15 px-2 py-0.5 font-mono text-[10px] font-bold text-[#C6FF00]">
              <TrendingUp className="h-3 w-3" /> LIVE
            </span>
          </div>
          <div className="mt-1 flex items-end justify-between gap-2">
            <div>
              <CountUpNumber
                value={monthlyCollections}
                prefix="₹"
                formatINR
                className="font-display-athletic text-3xl sm:text-4xl font-extrabold text-[#F5F7FA]"
              />
              <p className="mt-0.5 text-[11px] text-[#94A3B8] flex items-center gap-1">
                <IndianRupee className="h-3 w-3 text-[#C6FF00]" /> This month
              </p>
            </div>
            <div className="h-12 w-24 shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={sparklineData}>
                  <defs>
                    <linearGradient id="alertSparkGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#C6FF00" stopOpacity={0.45} />
                      <stop offset="100%" stopColor="#C6FF00" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#12151B',
                      border: '1px solid rgba(198,255,0,0.3)',
                      borderRadius: '8px',
                      fontSize: '10px',
                      padding: '4px 8px',
                    }}
                    formatter={(val: number) => [formatCurrencyINR(val), 'Collected']}
                  />
                  <Area
                    type="monotone"
                    dataKey="amount"
                    stroke="#C6FF00"
                    strokeWidth={2}
                    fill="url(#alertSparkGrad)"
                    dot={false}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Sliding Sub-Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex flex-wrap items-center gap-1.5 rounded-2xl border border-white/10 bg-[#0E1218] p-1.5">
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            const activeBg =
              tab.accent === 'amber'
                ? 'bg-[#F59E0B]/18 border-[#F59E0B]/60'
                : tab.accent === 'crimson'
                ? 'bg-[#EF4444]/18 border-[#EF4444]/60'
                : 'bg-[#C6FF00]/16 border-[#C6FF00]/55';
            const textColor =
              tab.accent === 'amber'
                ? 'text-[#F59E0B]'
                : tab.accent === 'crimson'
                ? 'text-[#EF4444]'
                : 'text-[#C6FF00]';

            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`relative flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs sm:text-sm font-bold transition-colors ${
                  active ? textColor : 'text-[#94A3B8] hover:text-[#F5F7FA]'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="alertSubTabPill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className={`absolute inset-0 rounded-xl border ${activeBg}`}
                  />
                )}
                <span className="relative z-10">{tab.label}</span>
                <span
                  className={`relative z-10 rounded-full px-1.5 py-0.5 font-mono text-[10px] font-bold tabular-nums ${
                    active ? 'bg-black/35 text-current' : 'bg-white/8 text-[#CBD5E1]'
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        <p className="text-[11px] font-mono text-[#64748B]">
          Showing <span className="text-[#F5F7FA] font-bold">{rows.length}</span>{' '}
          {rows.length === 1 ? 'gymmer' : 'gymmers'}
        </p>
      </div>

      {/* Main Alerts Table (Desktop) + Stacked Cards (Mobile) */}
      <div className="card-elevated overflow-hidden rounded-2xl">
        {/* Desktop Table */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/8 bg-[#0D1016]/85 text-[11px] font-bold uppercase tracking-[0.12em] text-[#94A3B8]">
                <th className="px-4 py-3.5">Member Details</th>
                <th className="px-4 py-3.5">Contact &amp; Address</th>
                <th className="px-4 py-3.5">Payment &amp; Pack</th>
                <th className="px-4 py-3.5">Expiry &amp; Countdown</th>
                <th className="px-4 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/6">
              <AnimatePresence initial={false}>
                {rows.length === 0 ? (
                  <motion.tr
                    key="empty"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                  >
                    <td colSpan={5} className="px-6 py-14 text-center">
                      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#C6FF00]/12 text-[#C6FF00] mb-3">
                        <CheckCheck className="h-6 w-6" />
                      </div>
                      <p className="font-display-athletic text-2xl font-bold text-[#F5F7FA]">
                        {activeTab === 'expiring'
                          ? 'All Clear — Zero Packs Expiring Soon!'
                          : activeTab === 'expired'
                          ? 'Zero Overdue Memberships'
                          : 'No Contacted Follow-Ups Yet'}
                      </p>
                      <p className="mt-1 text-xs text-[#94A3B8]">
                        {activeTab === 'contacted'
                          ? 'Click WhatsApp or “Mark Reminded” on an alert row to log outreach.'
                          : 'Every gymmer in this queue has been handled.'}
                      </p>
                    </td>
                  </motion.tr>
                ) : (
                  rows.map((m) => {
                    const isToday = m.daysRemaining === 0;
                    const isExpired = m.daysRemaining < 0;
                    const badgeClasses = isExpired
                      ? 'bg-[#EF4444]/16 text-[#EF4444] border-[#EF4444]/45'
                      : isToday
                      ? 'bg-[#F59E0B] text-[#090B0E] border-[#F59E0B] shadow-[0_0_16px_rgba(245,158,11,0.55)]'
                      : m.status === 'expiring'
                      ? 'bg-[#F59E0B]/16 text-[#F59E0B] border-[#F59E0B]/45'
                      : 'bg-[#C6FF00]/12 text-[#C6FF00] border-[#C6FF00]/30';

                    return (
                      <motion.tr
                        key={m.id}
                        layout
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, x: -32, height: 0 }}
                        transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                        className="group hover:bg-[#191E26]/65 transition-colors"
                      >
                        {/* 1. Member Details */}
                        <td className="px-4 py-4 align-top">
                          <div className="flex items-start gap-3">
                            <button
                              onClick={() => onOpenMember(m.id)}
                              className="shrink-0 focus:outline-none"
                              title="Open digital ID & profile"
                            >
                              <AvatarBadge name={m.fullName} photoDataUrl={m.photoDataUrl} status={m.status} />
                            </button>
                            <div className="min-w-0">
                              <button
                                onClick={() => onOpenMember(m.id)}
                                className="text-sm font-bold text-[#F5F7FA] hover:text-[#C6FF00] transition-colors text-left"
                              >
                                {m.fullName}
                              </button>
                              <div className="mt-1 flex items-center gap-1.5">
                                <span className="font-mono text-[11px] font-medium text-[#C6FF00]">
                                  Unique ID: {m.uniqueId}
                                </span>
                                <button
                                  onClick={() => onCopyId(m.uniqueId)}
                                  className="text-[#64748B] hover:text-[#C6FF00] transition-colors"
                                  title="Copy ID"
                                  aria-label={`Copy ${m.uniqueId}`}
                                >
                                  <Copy className="h-3 w-3" />
                                </button>
                              </div>
                              <p className="mt-0.5 font-mono text-[11px] text-[#94A3B8]">
                                DOB: {formatSlashDate(m.dob)} (Age {m.age})
                              </p>
                            </div>
                          </div>
                        </td>

                        {/* 2. Contact & Address */}
                        <td className="px-4 py-4 align-top max-w-[230px]">
                          <a
                            href={buildTelUrl(m.phone)}
                            className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-[#F5F7FA] hover:text-[#C6FF00] transition-colors"
                          >
                            <Phone className="h-3.5 w-3.5 text-[#C6FF00] shrink-0" />
                            {formatPhoneIN(m.phone)}
                          </a>
                          <p className="mt-1 text-xs leading-relaxed text-[#94A3B8] line-clamp-2">
                            {m.address}
                          </p>
                        </td>

                        {/* 3. Payment & Pack */}
                        <td className="px-4 py-4 align-top whitespace-nowrap">
                          <p className="font-mono text-xs text-[#CBD5E1]">
                            Date: <span className="text-[#F5F7FA] font-semibold">{formatDisplayDate(m.dateOfPayment)}</span>
                          </p>
                          <div className="mt-1.5 inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-[#0D1016] px-2.5 py-1">
                            <span className="text-xs font-bold text-[#F5F7FA]">{m.schemeName}</span>
                            <span className="font-mono text-xs font-bold text-[#C6FF00]">
                              ({formatCurrencyINR(m.feePaid)})
                            </span>
                          </div>
                          <p className="mt-1 text-[10px] font-mono text-[#64748B]">
                            Mode: {m.paymentMode} • {m.durationDays}d
                          </p>
                        </td>

                        {/* 4. Expiry & Countdown */}
                        <td className="px-4 py-4 align-top min-w-[210px]">
                          <p className="font-mono text-xs text-[#CBD5E1]">
                            Expires: <span className="text-[#F5F7FA] font-bold">{formatDisplayDate(m.expiryDate)}</span>
                          </p>
                          <div className="mt-1.5 flex items-center gap-1.5 flex-wrap">
                            <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-extrabold ${badgeClasses}`}>
                              {isToday && <span className="h-1.5 w-1.5 rounded-full bg-[#090B0E] animate-ping" />}
                              {getCountdownLabel(m.daysRemaining)}
                            </span>
                          </div>
                          <div className="mt-2.5 max-w-[190px]">
                            <BarbellMeter percent={m.percentRemaining} status={m.status} compact />
                          </div>
                        </td>

                        {/* 5. Actions */}
                        <td className="px-4 py-4 align-top text-right">
                          <div className="flex flex-col items-end gap-2">
                            <button
                              onClick={() => onRenew(m.id)}
                              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#C6FF00] hover:bg-[#b5eb00] px-3.5 py-2 text-xs font-extrabold text-[#090B0E] transition-all active:scale-95 volt-button-glow whitespace-nowrap"
                            >
                              <RefreshCw className="h-3.5 w-3.5" />
                              Renew Pack
                            </button>
                            <div className="flex items-center gap-1.5">
                              <a
                                href={getMessageUrl(m)}
                                target="_blank"
                                rel="noreferrer"
                                onClick={() => onWhatsAppClick(m.id)}
                                className="inline-flex items-center gap-1 rounded-lg border border-emerald-400/35 bg-emerald-500/12 px-2.5 py-1.5 text-[11px] font-semibold text-emerald-300 hover:bg-emerald-500/25 transition-colors"
                                title="Send WhatsApp renewal reminder"
                              >
                                <MessageCircle className="h-3.5 w-3.5" />
                                <span className="hidden xl:inline">WhatsApp</span>
                              </a>
                              <a
                                href={buildTelUrl(m.phone)}
                                className="inline-flex items-center justify-center rounded-lg border border-white/12 bg-[#191E26] p-1.5 text-[#CBD5E1] hover:border-[#C6FF00]/45 hover:text-[#C6FF00] transition-colors"
                                title="Call member"
                                aria-label={`Call ${m.fullName}`}
                              >
                                <Phone className="h-3.5 w-3.5" />
                              </a>
                              <button
                                onClick={() => onToggleReminded(m.id)}
                                className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1.5 text-[11px] font-semibold transition-colors ${
                                  m.alertContactedAt
                                    ? 'border-[#C6FF00]/45 bg-[#C6FF00]/15 text-[#C6FF00]'
                                    : 'border-white/12 bg-[#191E26] text-[#94A3B8] hover:text-white'
                                }`}
                                title={m.alertContactedAt ? `Reminded ${formatRelativeTime(m.alertContactedAt)}` : 'Mark Reminded'}
                              >
                                <Check className="h-3.5 w-3.5" />
                                <span className="hidden xl:inline">
                                  {m.alertContactedAt ? 'Reminded' : 'Mark'}
                                </span>
                              </button>
                            </div>
                            {m.alertContactedAt && (
                              <span className="font-mono text-[10px] text-[#C6FF00]/80">
                                Reminded {formatRelativeTime(m.alertContactedAt)}
                              </span>
                            )}
                          </div>
                        </td>
                      </motion.tr>
                    );
                  })
                )}
              </AnimatePresence>
            </tbody>
          </table>
        </div>

        {/* Mobile Stacked Cards */}
        <div className="md:hidden divide-y divide-white/8">
          <AnimatePresence initial={false}>
            {rows.length === 0 ? (
              <div className="p-10 text-center">
                <CheckCheck className="mx-auto h-8 w-8 text-[#C6FF00] mb-2" />
                <p className="font-display-athletic text-xl font-bold text-[#F5F7FA]">
                  Queue Clear
                </p>
                <p className="mt-1 text-xs text-[#94A3B8]">No gymmers in this tab right now.</p>
              </div>
            ) : (
              rows.map((m) => {
                const isToday = m.daysRemaining === 0;
                const isExpired = m.daysRemaining < 0;
                return (
                  <motion.div
                    key={m.id}
                    layout
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: -30 }}
                    className="p-4 space-y-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <button
                        onClick={() => onOpenMember(m.id)}
                        className="flex items-start gap-3 text-left min-w-0"
                      >
                        <AvatarBadge name={m.fullName} photoDataUrl={m.photoDataUrl} status={m.status} size="sm" />
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-[#F5F7FA] truncate">{m.fullName}</p>
                          <p className="font-mono text-[11px] text-[#C6FF00]">{m.uniqueId}</p>
                          <p className="font-mono text-[10px] text-[#94A3B8]">
                            DOB: {formatSlashDate(m.dob)} (Age {m.age})
                          </p>
                        </div>
                      </button>
                      <span
                        className={`shrink-0 rounded-full border px-2 py-0.5 font-mono text-[9.5px] font-extrabold ${
                          isExpired
                            ? 'bg-[#EF4444]/18 text-[#EF4444] border-[#EF4444]/45'
                            : isToday
                            ? 'bg-[#F59E0B] text-[#090B0E] border-[#F59E0B]'
                            : 'bg-[#F59E0B]/18 text-[#F59E0B] border-[#F59E0B]/45'
                        }`}
                      >
                        {isExpired ? `${Math.abs(m.daysRemaining)}d ago` : isToday ? 'TODAY' : `${m.daysRemaining}d left`}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-[11px] rounded-xl bg-[#0D1016] p-2.5 border border-white/6">
                      <div>
                        <p className="text-[#64748B] text-[10px]">Pack &amp; Fee</p>
                        <p className="font-bold text-[#F5F7FA]">
                          {m.schemeName} ({formatCurrencyINR(m.feePaid)})
                        </p>
                        <p className="font-mono text-[10px] text-[#94A3B8]">Paid {formatDisplayDate(m.dateOfPayment)}</p>
                      </div>
                      <div>
                        <p className="text-[#64748B] text-[10px]">Expires On</p>
                        <p className="font-mono font-bold text-[#F5F7FA]">{formatDisplayDate(m.expiryDate)}</p>
                        <p className="font-mono text-[10px] text-[#94A3B8] truncate">{formatPhoneIN(m.phone)}</p>
                      </div>
                    </div>

                    <BarbellMeter percent={m.percentRemaining} status={m.status} compact />

                    <p className="text-[11px] text-[#94A3B8]">{m.address}</p>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => onRenew(m.id)}
                        className="flex-1 flex items-center justify-center gap-1.5 rounded-xl bg-[#C6FF00] py-2 text-xs font-extrabold text-[#090B0E]"
                      >
                        <RefreshCw className="h-3.5 w-3.5" /> Renew Pack
                      </button>
                      <a
                        href={getMessageUrl(m)}
                        target="_blank"
                        rel="noreferrer"
                        onClick={() => onWhatsAppClick(m.id)}
                        className="flex items-center justify-center gap-1 rounded-xl border border-emerald-400/35 bg-emerald-500/15 px-3 py-2 text-xs font-semibold text-emerald-300"
                      >
                        <MessageCircle className="h-3.5 w-3.5" /> WA
                      </a>
                      <a
                        href={buildTelUrl(m.phone)}
                        className="flex items-center justify-center rounded-xl border border-white/12 bg-[#191E26] p-2 text-[#F5F7FA]"
                        aria-label={`Call ${m.fullName}`}
                      >
                        <Phone className="h-3.5 w-3.5" />
                      </a>
                      <button
                        onClick={() => onToggleReminded(m.id)}
                        className={`flex items-center justify-center rounded-xl border p-2 ${
                          m.alertContactedAt
                            ? 'border-[#C6FF00]/45 bg-[#C6FF00]/15 text-[#C6FF00]'
                            : 'border-white/12 bg-[#191E26] text-[#94A3B8]'
                        }`}
                        aria-label="Toggle reminded"
                      >
                        <Check className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </motion.div>
                );
              })
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};
