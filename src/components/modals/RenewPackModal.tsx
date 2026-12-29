import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Calendar, CheckCircle2, CreditCard, RefreshCw, X } from 'lucide-react';
import type { ComputedMember, PaymentMode, RenewInput, Scheme } from '../../types';
import {
  addDaysLocal,
  formatCurrencyINR,
  formatDisplayDate,
  getTodayISO,
} from '../../utils/dateUtils';
import { AvatarBadge } from '../ui/AvatarBadge';

interface RenewPackModalProps {
  member: ComputedMember | null;
  schemes: Scheme[];
  onClose: () => void;
  onConfirm: (memberId: string, input: RenewInput) => void;
}

const PAYMENT_MODES: PaymentMode[] = ['UPI', 'Cash', 'Card', 'Bank Transfer'];

export const RenewPackModal: React.FC<RenewPackModalProps> = ({
  member,
  schemes,
  onClose,
  onConfirm,
}) => {
  const [schemeId, setSchemeId] = useState('');
  const [dateOfPayment, setDateOfPayment] = useState(getTodayISO());
  const [feePaid, setFeePaid] = useState(1500);
  const [durationDays, setDurationDays] = useState(30);
  const [schemeName, setSchemeName] = useState('1 Month');
  const [paymentMode, setPaymentMode] = useState<PaymentMode>('UPI');
  const [note, setNote] = useState('');
  const [customMode, setCustomMode] = useState(false);

  useEffect(() => {
    if (!member) return;
    const matched = schemes.find((s) => s.id === member.schemeId) ?? schemes[0];
    if (matched) {
      setSchemeId(matched.id);
      setSchemeName(matched.name);
      setDurationDays(matched.durationDays);
      setFeePaid(matched.fee);
      setCustomMode(false);
    } else {
      setSchemeId('custom');
      setSchemeName(member.schemeName);
      setDurationDays(member.durationDays);
      setFeePaid(member.feePaid);
      setCustomMode(true);
    }
    setDateOfPayment(getTodayISO());
    setPaymentMode(member.paymentMode || 'UPI');
    setNote('');
  }, [member, schemes]);

  useEffect(() => {
    if (!member) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [member, onClose]);

  const handleSchemeChange = (id: string) => {
    setSchemeId(id);
    if (id === 'custom') {
      setCustomMode(true);
      setSchemeName('Custom Pack');
      return;
    }
    setCustomMode(false);
    const found = schemes.find((s) => s.id === id);
    if (found) {
      setSchemeName(found.name);
      setDurationDays(found.durationDays);
      setFeePaid(found.fee);
    }
  };

  const newExpiryDate = addDaysLocal(dateOfPayment || getTodayISO(), Math.max(1, durationDays));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!member) return;
    onConfirm(member.id, {
      dateOfPayment,
      schemeId,
      schemeName: schemeName.trim() || 'Custom Pack',
      durationDays: Math.max(1, Number(durationDays) || 30),
      feePaid: Math.max(0, Number(feePaid) || 0),
      paymentMode,
      note: note.trim() || 'Pack Renewal',
    });
  };

  return (
    <AnimatePresence>
      {member && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[75] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.93, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 14 }}
            transition={{ type: 'spring', stiffness: 400, damping: 30 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg overflow-hidden rounded-2xl border border-[#C6FF00]/30 bg-[#12151B] shadow-2xl max-h-[92vh] flex flex-col"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-3 border-b border-white/8 bg-[#161B23] px-5 py-4">
              <div className="flex items-center gap-3 min-w-0">
                <AvatarBadge name={member.fullName} photoDataUrl={member.photoDataUrl} status={member.status} />
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <RefreshCw className="h-4 w-4 text-[#C6FF00] shrink-0" />
                    <h2 className="font-display-athletic text-2xl font-bold leading-none text-[#F5F7FA]">
                      Renew Pack
                    </h2>
                  </div>
                  <p className="mt-1 text-xs text-[#94A3B8] truncate">
                    {member.fullName} • <span className="font-mono text-[#F5F7FA]">{member.uniqueId}</span>
                  </p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="rounded-lg p-1.5 text-[#94A3B8] hover:bg-white/5 hover:text-white"
                aria-label="Close renew modal"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="overflow-y-auto p-5 space-y-4">
              {/* Scheme selector */}
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
                  Membership Scheme
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {schemes.map((s) => {
                    const active = schemeId === s.id;
                    return (
                      <button
                        type="button"
                        key={s.id}
                        onClick={() => handleSchemeChange(s.id)}
                        className={`rounded-xl border p-2.5 text-left transition-all ${
                          active
                            ? 'border-[#C6FF00] bg-[#C6FF00]/12 shadow-[0_0_16px_-6px_rgba(198,255,0,0.45)]'
                            : 'border-white/10 bg-[#191E26] hover:border-white/25'
                        }`}
                      >
                        <p className={`text-xs font-bold ${active ? 'text-[#C6FF00]' : 'text-[#F5F7FA]'}`}>
                          {s.name}
                        </p>
                        <p className="mt-0.5 font-mono text-[11px] text-[#94A3B8]">
                          {s.durationDays}d • {formatCurrencyINR(s.fee)}
                        </p>
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    onClick={() => handleSchemeChange('custom')}
                    className={`rounded-xl border p-2.5 text-left transition-all ${
                      schemeId === 'custom'
                        ? 'border-[#C6FF00] bg-[#C6FF00]/12'
                        : 'border-white/10 bg-[#191E26] hover:border-white/25'
                    }`}
                  >
                    <p className={`text-xs font-bold ${schemeId === 'custom' ? 'text-[#C6FF00]' : 'text-[#F5F7FA]'}`}>
                      Custom
                    </p>
                    <p className="mt-0.5 font-mono text-[11px] text-[#94A3B8]">Days & Fee</p>
                  </button>
                </div>
              </div>

              {customMode && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 rounded-xl border border-white/8 bg-[#0D1016] p-3">
                  <div>
                    <label className="text-[11px] text-[#94A3B8] block mb-1">Plan Name</label>
                    <input
                      type="text"
                      value={schemeName}
                      onChange={(e) => setSchemeName(e.target.value)}
                      className="w-full rounded-lg border border-white/10 bg-[#191E26] px-2.5 py-1.5 text-xs text-white focus:border-[#C6FF00] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-[#94A3B8] block mb-1">Duration (Days)</label>
                    <input
                      type="number"
                      min={1}
                      max={1095}
                      value={durationDays}
                      onChange={(e) => setDurationDays(Number(e.target.value))}
                      className="w-full rounded-lg border border-white/10 bg-[#191E26] px-2.5 py-1.5 font-mono text-xs text-white focus:border-[#C6FF00] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-[#94A3B8] block mb-1">Fee (₹)</label>
                    <input
                      type="number"
                      min={0}
                      value={feePaid}
                      onChange={(e) => setFeePaid(Number(e.target.value))}
                      className="w-full rounded-lg border border-white/10 bg-[#191E26] px-2.5 py-1.5 font-mono text-xs text-white focus:border-[#C6FF00] focus:outline-none"
                    />
                  </div>
                </div>
              )}

              {/* Payment date with quick anchors */}
              <div>
                <div className="mb-1.5 flex items-center justify-between gap-2 flex-wrap">
                  <label className="text-xs font-semibold uppercase tracking-wider text-[#94A3B8] flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5 text-[#C6FF00]" />
                    Payment / Renewal Start Date
                  </label>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setDateOfPayment(getTodayISO())}
                      className={`rounded-md px-2 py-0.5 text-[10px] font-semibold transition-colors ${
                        dateOfPayment === getTodayISO()
                          ? 'bg-[#C6FF00]/20 text-[#C6FF00] border border-[#C6FF00]/40'
                          : 'bg-white/5 text-[#94A3B8] hover:text-white'
                      }`}
                    >
                      Today
                    </button>
                    <button
                      type="button"
                      onClick={() => setDateOfPayment(member.expiryDate)}
                      className={`rounded-md px-2 py-0.5 text-[10px] font-semibold transition-colors ${
                        dateOfPayment === member.expiryDate
                          ? 'bg-[#F59E0B]/20 text-[#F59E0B] border border-[#F59E0B]/40'
                          : 'bg-white/5 text-[#94A3B8] hover:text-white'
                      }`}
                    >
                      Prev Expiry ({formatDisplayDate(member.expiryDate)})
                    </button>
                  </div>
                </div>
                <input
                  type="date"
                  required
                  value={dateOfPayment}
                  onChange={(e) => setDateOfPayment(e.target.value)}
                  className="w-full rounded-xl border border-white/12 bg-[#0D1016] px-3 py-2.5 font-mono text-sm text-[#F5F7FA] focus:border-[#C6FF00] focus:outline-none"
                />
              </div>

              {/* Fee & Payment Mode */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
                    Amount Paid (₹)
                  </label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={feePaid}
                    onChange={(e) => setFeePaid(Number(e.target.value))}
                    className="w-full rounded-xl border border-white/12 bg-[#0D1016] px-3 py-2.5 font-mono text-sm font-bold text-[#C6FF00] focus:border-[#C6FF00] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#94A3B8] flex items-center gap-1.5">
                    <CreditCard className="h-3.5 w-3.5" /> Payment Mode
                  </label>
                  <select
                    value={paymentMode}
                    onChange={(e) => setPaymentMode(e.target.value as PaymentMode)}
                    className="w-full rounded-xl border border-white/12 bg-[#0D1016] px-3 py-2.5 text-sm text-[#F5F7FA] focus:border-[#C6FF00] focus:outline-none"
                  >
                    {PAYMENT_MODES.map((mode) => (
                      <option key={mode} value={mode}>
                        {mode}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
                  Renewal Note (Optional)
                </label>
                <input
                  type="text"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="e.g. GPay ref #4821, front desk cash receipt..."
                  className="w-full rounded-xl border border-white/12 bg-[#0D1016] px-3 py-2 text-sm text-[#F5F7FA] placeholder-[#64748B] focus:border-[#C6FF00] focus:outline-none"
                />
              </div>

              {/* Live Calculated Expiry Preview */}
              <div className="rounded-xl border border-[#C6FF00]/30 bg-[#C6FF00]/8 p-3.5 flex items-center justify-between gap-3">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#C6FF00]">
                    New Calculated Expiry Date
                  </p>
                  <p className="mt-0.5 text-xs text-[#94A3B8]">
                    Appends to payment history • Prior records preserved
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p className="font-mono text-base font-bold text-[#F5F7FA]">
                    {formatDisplayDate(newExpiryDate)}
                  </p>
                  <p className="font-mono text-[10px] text-[#C6FF00]">+{durationDays} days</p>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-xl border border-white/10 bg-[#191E26] px-4 py-2.5 text-sm font-semibold text-[#F5F7FA] hover:bg-[#232A35] transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex items-center gap-2 rounded-xl bg-[#C6FF00] hover:bg-[#b5eb00] px-5 py-2.5 text-sm font-extrabold text-[#090B0E] transition-all active:scale-95 volt-button-glow"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  Confirm Renewal ({formatCurrencyINR(feePaid)})
                </button>
              </div>
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
