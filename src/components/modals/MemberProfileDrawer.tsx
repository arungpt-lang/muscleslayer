import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Cake,
  CalendarClock,
  Check,
  Copy,
  Edit3,
  History,
  MapPin,
  MessageCircle,
  Phone,
  RefreshCw,
  Trash2,
  X,
} from 'lucide-react';
import type { ComputedMember, GymSettings } from '../../types';
import {
  buildTelUrl,
  buildWhatsAppUrl,
  formatCurrencyINR,
  formatDisplayDate,
  formatPhoneIN,
  formatSlashDate,
  getCountdownLabel,
  interpolateTemplate,
} from '../../utils/dateUtils';
import { AvatarBadge } from '../ui/AvatarBadge';
import { BarbellMeter } from '../ui/BarbellMeter';
import { MemberPassCard } from './MemberPassCard';

interface MemberProfileDrawerProps {
  member: ComputedMember | null;
  settings: GymSettings;
  onClose: () => void;
  onRenew: (memberId: string) => void;
  onEdit: (memberId: string) => void;
  onDelete: (memberId: string) => void;
  onCopyId: (uniqueId: string) => void;
  onWhatsAppClick: (memberId: string) => void;
}

export const MemberProfileDrawer: React.FC<MemberProfileDrawerProps> = ({
  member,
  settings,
  onClose,
  onRenew,
  onEdit,
  onDelete,
  onCopyId,
  onWhatsAppClick,
}) => {
  useEffect(() => {
    if (!member) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [member, onClose]);

  const totalLifetimeSpend = member
    ? member.paymentHistory.reduce((sum, p) => sum + p.feePaid, 0)
    : 0;

  return (
    <AnimatePresence>
      {member && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[72] bg-black/75 backdrop-blur-sm"
        >
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 360, damping: 34 }}
            onClick={(e) => e.stopPropagation()}
            className="absolute right-0 top-0 bottom-0 w-full max-w-lg bg-[#0D1016] border-l border-white/10 shadow-2xl flex flex-col"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-3 border-b border-white/8 bg-[#12161E] px-5 py-4">
              <div className="flex items-center gap-3 min-w-0">
                <AvatarBadge name={member.fullName} photoDataUrl={member.photoDataUrl} status={member.status} size="md" />
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="font-display-athletic text-2xl font-bold leading-none text-[#F5F7FA] truncate">
                      {member.fullName}
                    </h2>
                    {member.isBirthdayToday && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-pink-500/20 border border-pink-400/40 px-2 py-0.5 text-[10px] font-bold text-pink-300">
                        <Cake className="h-3 w-3" /> Birthday!
                      </span>
                    )}
                  </div>
                  <div className="mt-1 flex items-center gap-2">
                    <button
                      onClick={() => onCopyId(member.uniqueId)}
                      className="inline-flex items-center gap-1 font-mono text-xs text-[#C6FF00] hover:underline"
                    >
                      {member.uniqueId} <Copy className="h-3 w-3" />
                    </button>
                    {member.goalTag && (
                      <span className="rounded-md border border-white/10 bg-white/5 px-1.5 py-0.5 text-[10px] font-semibold text-[#94A3B8]">
                        {member.goalTag}
                      </span>
                    )}
                  </div>
                </div>
              </div>
              <button
                onClick={onClose}
                className="rounded-lg p-1.5 text-[#94A3B8] hover:bg-white/5 hover:text-white"
                aria-label="Close member profile"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Scrollable content */}
            <div className="flex-1 overflow-y-auto p-5 space-y-5">
              {/* Interactive 3D QR Pass */}
              <MemberPassCard member={member} settings={settings} />

              {/* Status & Countdown */}
              <div className="rounded-2xl border border-white/8 bg-[#12151B] p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
                    <CalendarClock className="h-4 w-4 text-[#C6FF00]" />
                    Membership Status
                  </span>
                  <span
                    className={`font-mono text-[11px] font-bold rounded-full px-2.5 py-0.5 border ${
                      member.status === 'expired'
                        ? 'bg-[#EF4444]/15 text-[#EF4444] border-[#EF4444]/35'
                        : member.status === 'expiring'
                        ? 'bg-[#F59E0B]/15 text-[#F59E0B] border-[#F59E0B]/40'
                        : 'bg-[#C6FF00]/12 text-[#C6FF00] border-[#C6FF00]/30'
                    }`}
                  >
                    {getCountdownLabel(member.daysRemaining)}
                  </span>
                </div>
                <BarbellMeter percent={member.percentRemaining} status={member.status} />
                <div className="grid grid-cols-3 gap-2 pt-1 text-center">
                  <div className="rounded-xl bg-[#090B0E] p-2 border border-white/5">
                    <p className="text-[10px] text-[#64748B]">Latest Paid</p>
                    <p className="font-mono text-xs font-bold text-[#F5F7FA]">{formatDisplayDate(member.dateOfPayment)}</p>
                  </div>
                  <div className="rounded-xl bg-[#090B0E] p-2 border border-white/5">
                    <p className="text-[10px] text-[#64748B]">Expiry Date</p>
                    <p className="font-mono text-xs font-bold text-[#F5F7FA]">{formatDisplayDate(member.expiryDate)}</p>
                  </div>
                  <div className="rounded-xl bg-[#090B0E] p-2 border border-white/5">
                    <p className="text-[10px] text-[#64748B]">Lifetime Spend</p>
                    <p className="font-mono text-xs font-bold text-[#C6FF00]">{formatCurrencyINR(totalLifetimeSpend)}</p>
                  </div>
                </div>
              </div>

              {/* Contact & Bio Details */}
              <div className="rounded-2xl border border-white/8 bg-[#12151B] p-4 space-y-3 text-xs">
                <div className="flex items-start gap-2.5">
                  <Phone className="h-4 w-4 text-[#C6FF00] shrink-0 mt-0.5" />
                  <div className="flex-1 flex items-center justify-between gap-2">
                    <div>
                      <p className="text-[#64748B] text-[10px] uppercase">Phone</p>
                      <a href={buildTelUrl(member.phone)} className="font-mono text-sm font-semibold text-[#F5F7FA] hover:text-[#C6FF00]">
                        {formatPhoneIN(member.phone)}
                      </a>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <a
                        href={buildWhatsAppUrl(
                          member.phone,
                          interpolateTemplate(settings.whatsappTemplate, {
                            name: member.fullName,
                            id: member.uniqueId,
                            scheme: member.schemeName,
                            expiryDate: formatDisplayDate(member.expiryDate),
                            gymName: settings.gymName,
                            daysRemaining: member.daysRemaining,
                          })
                        )}
                        target="_blank"
                        rel="noreferrer"
                        onClick={() => onWhatsAppClick(member.id)}
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/15 border border-emerald-400/35 px-2.5 py-1.5 text-[11px] font-semibold text-emerald-300 hover:bg-emerald-500/25"
                      >
                        <MessageCircle className="h-3.5 w-3.5" /> WhatsApp
                      </a>
                    </div>
                  </div>
                </div>
                <div className="flex items-start gap-2.5 border-t border-white/6 pt-2.5">
                  <MapPin className="h-4 w-4 text-[#94A3B8] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-[#64748B] text-[10px] uppercase">Address</p>
                    <p className="text-[#F5F7FA] leading-relaxed">{member.address}</p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3 border-t border-white/6 pt-2.5">
                  <div>
                    <p className="text-[#64748B] text-[10px] uppercase">Date of Birth</p>
                    <p className="font-mono text-[#F5F7FA]">
                      {formatSlashDate(member.dob)} (Age {member.age})
                    </p>
                  </div>
                  <div>
                    <p className="text-[#64748B] text-[10px] uppercase">Reminded Status</p>
                    <p className="text-[#F5F7FA] flex items-center gap-1">
                      {member.alertContactedAt ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-[#C6FF00]" />
                          Followed up
                        </>
                      ) : (
                        <span className="text-[#94A3B8]">Not contacted yet</span>
                      )}
                    </p>
                  </div>
                </div>
                {member.notes && (
                  <div className="border-t border-white/6 pt-2.5">
                    <p className="text-[#64748B] text-[10px] uppercase">Front-Desk Notes</p>
                    <p className="mt-0.5 text-[#CBD5E1]">{member.notes}</p>
                  </div>
                )}
              </div>

              {/* Append-only Payment & Renewal History Timeline */}
              <div className="rounded-2xl border border-white/8 bg-[#12151B] p-4">
                <div className="mb-3 flex items-center justify-between">
                  <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
                    <History className="h-4 w-4 text-[#C6FF00]" />
                    Payment & Renewal History ({member.paymentHistory.length})
                  </p>
                </div>
                <ol className="relative border-l border-white/12 pl-4 space-y-3">
                  {[...member.paymentHistory].reverse().map((rec, idx) => (
                    <li key={rec.id} className="relative">
                      <span
                        className={`absolute -left-[21px] top-1.5 h-2.5 w-2.5 rounded-full border-2 border-[#12151B] ${
                          idx === 0 ? 'bg-[#C6FF00] shadow-[0_0_8px_#C6FF00]' : 'bg-[#64748B]'
                        }`}
                      />
                      <div className="rounded-xl border border-white/6 bg-[#0D1016] p-3">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-xs font-bold text-[#F5F7FA]">
                            {rec.schemeName} ({rec.durationDays}d)
                          </p>
                          <span className="font-mono text-xs font-bold text-[#C6FF00]">
                            {formatCurrencyINR(rec.feePaid)}
                          </span>
                        </div>
                        <div className="mt-1 flex flex-wrap items-center justify-between gap-1 font-mono text-[10px] text-[#94A3B8]">
                          <span>Paid {formatDisplayDate(rec.dateOfPayment)}</span>
                          <span>→ Exp {formatDisplayDate(rec.expiryDate)}</span>
                        </div>
                        <div className="mt-1.5 flex items-center gap-2 text-[10px]">
                          <span className="rounded bg-white/5 px-1.5 py-0.5 text-[#CBD5E1]">{rec.paymentMode}</span>
                          {rec.note && <span className="text-[#64748B] truncate">{rec.note}</span>}
                        </div>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            </div>

            {/* Sticky Bottom Actions */}
            <div className="flex items-center gap-2 border-t border-white/8 bg-[#12161E] px-5 py-3.5">
              <button
                onClick={() => onRenew(member.id)}
                className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-[#C6FF00] hover:bg-[#b5eb00] py-2.5 text-sm font-extrabold text-[#090B0E] transition-all active:scale-95 volt-button-glow"
              >
                <RefreshCw className="h-4 w-4" /> Renew Pack
              </button>
              <button
                onClick={() => onEdit(member.id)}
                className="flex items-center justify-center gap-1.5 rounded-xl border border-white/12 bg-[#191E26] px-3.5 py-2.5 text-xs font-semibold text-[#F5F7FA] hover:bg-[#222A35]"
              >
                <Edit3 className="h-4 w-4" /> Edit
              </button>
              <button
                onClick={() => onDelete(member.id)}
                className="flex items-center justify-center rounded-xl border border-[#EF4444]/30 bg-[#EF4444]/10 p-2.5 text-[#EF4444] hover:bg-[#EF4444]/20"
                title="Delete gymmer"
                aria-label="Delete gymmer"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
