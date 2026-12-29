import React, { useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowRight,
  Cake,
  Plus,
  RefreshCw,
  ShieldAlert,
  TrendingUp,
  Users,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { AppView, ComputedMember, Equipment, GymSettings } from '../../types';
import { formatCurrencyINR, formatDisplayDate, getCountdownLabel } from '../../utils/dateUtils';
import {
  getCollectionsSparkline,
  getMonthlyCollections,
  getSchemeDistribution,
} from '../../utils/metrics';
import { AvatarBadge } from '../ui/AvatarBadge';
import { BarbellMeter } from '../ui/BarbellMeter';
import { CountUpNumber } from '../ui/CountUpNumber';

interface DashboardViewProps {
  members: ComputedMember[];
  equipment: Equipment[];
  settings: GymSettings;
  onNavigate: (view: AppView) => void;
  onAddMember: () => void;
  onOpenMember: (memberId: string) => void;
  onRenewMember: (memberId: string) => void;
}

const CHART_COLORS = ['#C6FF00', '#F59E0B', '#38BDF8', '#A78BFA', '#34D399'];

export const DashboardView: React.FC<DashboardViewProps> = ({
  members,
  equipment,
  settings,
  onNavigate,
  onAddMember,
  onOpenMember,
  onRenewMember,
}) => {
  const activeMembers = useMemo(() => members.filter((m) => m.status === 'active'), [members]);
  const expiringMembers = useMemo(
    () =>
      members
        .filter((m) => m.status === 'expiring')
        .sort((a, b) => a.daysRemaining - b.daysRemaining),
    [members]
  );
  const expiredMembers = useMemo(() => members.filter((m) => m.status === 'expired'), [members]);
  const birthdayMembers = useMemo(() => members.filter((m) => m.isBirthdayToday), [members]);

  const monthlyCollections = useMemo(() => getMonthlyCollections(members), [members]);
  const sparklineData = useMemo(() => getCollectionsSparkline(members), [members]);
  const schemeData = useMemo(() => getSchemeDistribution(members), [members]);

  const operationalAvg = useMemo(() => {
    if (equipment.length === 0) return 0;
    return Math.round(equipment.reduce((acc, e) => acc + e.healthPercent, 0) / equipment.length);
  }, [equipment]);

  return (
    <div className="space-y-6">
      {/* Hero Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-[#C6FF00]">
            {settings.tagline}
          </p>
          <h1 className="mt-1 font-display-athletic text-4xl sm:text-5xl font-extrabold leading-none text-[#F5F7FA]">
            Command Overview
          </h1>
          <p className="mt-1.5 text-sm text-[#94A3B8]">
            Live membership pulse, expiring alerts, collections, and equipment readiness.
          </p>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            onClick={() => onNavigate('alerts')}
            className="flex items-center gap-2 rounded-xl border border-[#F59E0B]/55 bg-[#F59E0B]/12 px-4 py-2.5 text-sm font-bold text-[#F59E0B] hover:bg-[#F59E0B]/20 transition-colors"
          >
            <AlertTriangle className="h-4 w-4" />
            Alert Station ({expiringMembers.length})
          </button>
          <button
            onClick={onAddMember}
            className="flex items-center gap-2 rounded-xl bg-[#C6FF00] hover:bg-[#b5eb00] px-4 py-2.5 text-sm font-extrabold text-[#090B0E] transition-all active:scale-95 volt-button-glow"
          >
            <Plus className="h-4 w-4 stroke-[2.8]" />
            Add Gymmer
          </button>
        </div>
      </div>

      {/* 5 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-5 gap-3.5">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.03 }}
          onClick={() => onNavigate('members')}
          className="card-elevated cursor-pointer rounded-2xl p-4 hover:border-white/20 transition-all hover:-translate-y-0.5"
        >
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#94A3B8]">Active Gymmers</p>
            <Users className="h-4 w-4 text-[#C6FF00]" />
          </div>
          <CountUpNumber
            value={activeMembers.length + expiringMembers.length}
            className="mt-2 block font-display-athletic text-4xl font-extrabold text-[#F5F7FA]"
          />
          <p className="mt-1 text-[11px] text-[#94A3B8]">
            {members.length} total registered • {operationalAvg}% floor ready
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.07 }}
          onClick={() => onNavigate('alerts')}
          className="card-amber-glow cursor-pointer rounded-2xl p-4 transition-all hover:-translate-y-0.5"
        >
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#F59E0B] flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[#F59E0B] animate-ping" />
              Expiring ≤ {settings.alertThresholdDays}d
            </p>
            <AlertTriangle className="h-4 w-4 text-[#F59E0B]" />
          </div>
          <CountUpNumber
            value={expiringMembers.length}
            className="mt-2 block font-display-athletic text-4xl font-extrabold text-[#F59E0B]"
          />
          <p className="mt-1 text-[11px] text-[#FDE68A]/80 flex items-center gap-1">
            Open Alert Station <ArrowRight className="h-3 w-3" />
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.11 }}
          onClick={() => onNavigate('alerts')}
          className="card-crimson-glow cursor-pointer rounded-2xl p-4 transition-all hover:-translate-y-0.5"
        >
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#EF4444]">Expired / Overdue</p>
            <ShieldAlert className="h-4 w-4 text-[#EF4444]" />
          </div>
          <CountUpNumber
            value={expiredMembers.length}
            className="mt-2 block font-display-athletic text-4xl font-extrabold text-[#EF4444]"
          />
          <p className="mt-1 text-[11px] text-[#94A3B8]">Ready for win-back call</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="card-volt-glow rounded-2xl p-4"
        >
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#94A3B8]">Monthly Revenue</p>
            <TrendingUp className="h-4 w-4 text-[#C6FF00]" />
          </div>
          <CountUpNumber
            value={monthlyCollections}
            prefix="₹"
            formatINR
            className="mt-2 block font-display-athletic text-3xl font-extrabold text-[#C6FF00]"
          />
          <p className="mt-1 text-[11px] text-[#94A3B8]">Collected this calendar month</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.19 }}
          className="card-elevated rounded-2xl p-4 border-pink-400/20"
        >
          <div className="flex items-center justify-between">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-pink-300">Birthdays Today</p>
            <Cake className="h-4 w-4 text-pink-400" />
          </div>
          <CountUpNumber
            value={birthdayMembers.length}
            className="mt-2 block font-display-athletic text-4xl font-extrabold text-[#F5F7FA]"
          />
          <p className="mt-1 text-[11px] text-[#94A3B8] truncate">
            {birthdayMembers.length > 0
              ? birthdayMembers.map((b) => b.fullName.split(' ')[0]).join(', ')
              : 'No birthdays today'}
          </p>
        </motion.div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Collections Velocity Chart */}
        <div className="lg:col-span-7 card-elevated rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-display-athletic text-2xl font-bold text-[#F5F7FA]">
                Collections Momentum
              </h2>
              <p className="text-xs text-[#94A3B8]">Recent 30-day payment flow (4-day buckets)</p>
            </div>
            <span className="rounded-full border border-[#C6FF00]/30 bg-[#C6FF00]/10 px-2.5 py-1 font-mono text-[10px] font-bold text-[#C6FF00]">
              {formatCurrencyINR(monthlyCollections)} MTD
            </span>
          </div>
          <div className="h-[220px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={sparklineData} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                <defs>
                  <linearGradient id="dashAreaGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#C6FF00" stopOpacity={0.35} />
                    <stop offset="100%" stopColor="#C6FF00" stopOpacity={0.01} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" vertical={false} />
                <XAxis dataKey="label" tick={{ fill: '#94A3B8', fontSize: 11, fontFamily: 'JetBrains Mono' }} axisLine={false} tickLine={false} />
                <YAxis
                  tick={{ fill: '#94A3B8', fontSize: 11, fontFamily: 'JetBrains Mono' }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => `₹${v >= 1000 ? `${Math.round(v / 1000)}k` : v}`}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#12151B',
                    border: '1px solid rgba(198,255,0,0.35)',
                    borderRadius: '12px',
                    fontSize: '12px',
                    color: '#F5F7FA',
                  }}
                  formatter={(v: number) => [formatCurrencyINR(v), 'Collections']}
                />
                <Area
                  type="monotone"
                  dataKey="amount"
                  stroke="#C6FF00"
                  strokeWidth={2.5}
                  fill="url(#dashAreaGrad)"
                  activeDot={{ r: 5, fill: '#C6FF00', stroke: '#090B0E', strokeWidth: 2 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Scheme Distribution Chart */}
        <div className="lg:col-span-5 card-elevated rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-display-athletic text-2xl font-bold text-[#F5F7FA]">
                Scheme Revenue Mix
              </h2>
              <p className="text-xs text-[#94A3B8]">1M / 3M / 6M / 1Y breakdown</p>
            </div>
            <button
              onClick={() => onNavigate('schemes')}
              className="text-xs font-semibold text-[#C6FF00] hover:underline"
            >
              Manage
            </button>
          </div>
          <div className="h-[220px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={schemeData} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" vertical={false} />
                <XAxis dataKey="name" tick={{ fill: '#94A3B8', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis
                  tick={{ fill: '#94A3B8', fontSize: 11, fontFamily: 'JetBrains Mono' }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v) => `₹${v >= 1000 ? `${Math.round(v / 1000)}k` : v}`}
                />
                <Tooltip
                  cursor={{ fill: 'rgba(255,255,255,0.03)' }}
                  contentStyle={{
                    backgroundColor: '#12151B',
                    border: '1px solid rgba(255,255,255,0.12)',
                    borderRadius: '12px',
                    fontSize: '12px',
                  }}
                  formatter={(v: number, _name, item) => [
                    `${formatCurrencyINR(v)} (${item.payload.count} members)`,
                    item.payload.name,
                  ]}
                />
                <Bar dataKey="revenue" radius={[8, 8, 0, 0]} maxBarSize={44}>
                  {schemeData.map((_, i) => (
                    <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Urgent Renewals Strip + Birthdays */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-8 card-elevated rounded-2xl p-5">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-[#F59E0B] animate-pulse" />
              <h2 className="font-display-athletic text-2xl font-bold text-[#F5F7FA]">
                Urgent Renewals Preview
              </h2>
            </div>
            <button
              onClick={() => onNavigate('alerts')}
              className="inline-flex items-center gap-1 text-xs font-bold text-[#F59E0B] hover:underline"
            >
              View All Alerts <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {expiringMembers.length === 0 ? (
            <p className="py-6 text-center text-sm text-[#94A3B8]">
              Zero memberships expiring within {settings.alertThresholdDays} days.
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {expiringMembers.slice(0, 4).map((m) => (
                <div
                  key={m.id}
                  className="rounded-xl border border-[#F59E0B]/30 bg-[#0D1016]/90 p-3.5 space-y-2.5 hover:border-[#F59E0B]/60 transition-colors"
                >
                  <div className="flex items-start justify-between gap-2">
                    <button
                      onClick={() => onOpenMember(m.id)}
                      className="flex items-center gap-2.5 text-left min-w-0"
                    >
                      <AvatarBadge name={m.fullName} photoDataUrl={m.photoDataUrl} status="expiring" size="sm" />
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-[#F5F7FA] truncate">{m.fullName}</p>
                        <p className="font-mono text-[10px] text-[#94A3B8]">{m.uniqueId}</p>
                      </div>
                    </button>
                    <button
                      onClick={() => onRenewMember(m.id)}
                      className="shrink-0 inline-flex items-center gap-1 rounded-lg bg-[#C6FF00] px-2.5 py-1 text-[11px] font-extrabold text-[#090B0E] hover:bg-[#b5eb00]"
                    >
                      <RefreshCw className="h-3 w-3" /> Renew
                    </button>
                  </div>
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-mono text-[#F59E0B] font-bold">
                      {getCountdownLabel(m.daysRemaining)}
                    </span>
                    <span className="font-mono text-[#94A3B8]">{formatDisplayDate(m.expiryDate)}</span>
                  </div>
                  <BarbellMeter percent={m.percentRemaining} status="expiring" compact showLabel={false} />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Today's Birthdays & Quick Actions */}
        <div className="lg:col-span-4 card-elevated rounded-2xl p-5 flex flex-col justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <Cake className="h-4 w-4 text-pink-400" />
              <h2 className="font-display-athletic text-2xl font-bold text-[#F5F7FA]">
                Today&apos;s Birthdays
              </h2>
            </div>
            {birthdayMembers.length === 0 ? (
              <p className="text-xs text-[#94A3B8]">No member birthdays today.</p>
            ) : (
              <div className="space-y-2.5">
                {birthdayMembers.map((b) => (
                  <button
                    key={b.id}
                    onClick={() => onOpenMember(b.id)}
                    className="w-full flex items-center gap-3 rounded-xl border border-pink-400/25 bg-pink-500/8 p-3 text-left hover:bg-pink-500/14 transition-colors"
                  >
                    <AvatarBadge name={b.fullName} photoDataUrl={b.photoDataUrl} status={b.status} size="sm" />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-bold text-[#F5F7FA] truncate">{b.fullName}</p>
                      <p className="font-mono text-[11px] text-pink-300">
                        Turning {b.age} today! 🎉
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-xl border border-white/8 bg-[#0D1016] p-3.5 space-y-2">
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#94A3B8]">Quick Jump</p>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => onNavigate('members')}
                className="rounded-lg border border-white/10 bg-[#191E26] px-2.5 py-2 text-xs font-semibold text-[#F5F7FA] hover:border-[#C6FF00]/40 hover:text-[#C6FF00]"
              >
                Directory
              </button>
              <button
                onClick={() => onNavigate('equipment')}
                className="rounded-lg border border-white/10 bg-[#191E26] px-2.5 py-2 text-xs font-semibold text-[#F5F7FA] hover:border-[#C6FF00]/40 hover:text-[#C6FF00]"
              >
                Zones &amp; Gear
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
