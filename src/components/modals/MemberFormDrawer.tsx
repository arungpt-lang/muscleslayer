import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Calendar, Camera, IdCard, Sparkles, UserPlus, X } from 'lucide-react';
import type { GoalTag, Member, MemberFormInput, PaymentMode, Scheme } from '../../types';
import {
  addDaysLocal,
  calculateAge,
  formatCurrencyINR,
  formatDisplayDate,
  getTodayISO,
  sanitizePhone,
} from '../../utils/dateUtils';

interface MemberFormDrawerProps {
  open: boolean;
  editingMember: Member | null;
  nextUniqueId: string;
  schemes: Scheme[];
  onClose: () => void;
  onSave: (input: MemberFormInput, editingId?: string) => void;
}

const PAYMENT_MODES: PaymentMode[] = ['UPI', 'Cash', 'Card', 'Bank Transfer'];
const GOALS: GoalTag[] = ['Strength', 'Fat Loss', 'General Fitness', 'Personal Training'];

export const MemberFormDrawer: React.FC<MemberFormDrawerProps> = ({
  open,
  editingMember,
  nextUniqueId,
  schemes,
  onClose,
  onSave,
}) => {
  const [fullName, setFullName] = useState('');
  const [dob, setDob] = useState('1998-01-15');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [dateOfPayment, setDateOfPayment] = useState(getTodayISO());
  const [schemeId, setSchemeId] = useState(schemes[0]?.id ?? 'custom');
  const [schemeName, setSchemeName] = useState(schemes[0]?.name ?? '1 Month');
  const [durationDays, setDurationDays] = useState(schemes[0]?.durationDays ?? 30);
  const [feePaid, setFeePaid] = useState(schemes[0]?.fee ?? 1500);
  const [paymentMode, setPaymentMode] = useState<PaymentMode>('UPI');
  const [goalTag, setGoalTag] = useState<GoalTag>('Strength');
  const [photoDataUrl, setPhotoDataUrl] = useState<string | undefined>(undefined);
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (!open) return;
    setErrors({});
    if (editingMember) {
      setFullName(editingMember.fullName);
      setDob(editingMember.dob);
      setPhone(editingMember.phone);
      setAddress(editingMember.address);
      setDateOfPayment(editingMember.dateOfPayment);
      setSchemeId(editingMember.schemeId);
      setSchemeName(editingMember.schemeName);
      setDurationDays(editingMember.durationDays);
      setFeePaid(editingMember.feePaid);
      setPaymentMode(editingMember.paymentMode);
      setGoalTag(editingMember.goalTag ?? 'General Fitness');
      setPhotoDataUrl(editingMember.photoDataUrl);
      setNotes(editingMember.notes ?? '');
    } else {
      const def = schemes[0];
      setFullName('');
      setDob('1998-05-15');
      setPhone('');
      setAddress('');
      setDateOfPayment(getTodayISO());
      setSchemeId(def?.id ?? 'custom');
      setSchemeName(def?.name ?? '1 Month');
      setDurationDays(def?.durationDays ?? 30);
      setFeePaid(def?.fee ?? 1500);
      setPaymentMode('UPI');
      setGoalTag('Strength');
      setPhotoDataUrl(undefined);
      setNotes('');
    }
  }, [open, editingMember, schemes]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const handleSchemeSelect = (id: string) => {
    setSchemeId(id);
    if (id === 'custom') {
      setSchemeName('Custom Pack');
      return;
    }
    const found = schemes.find((s) => s.id === id);
    if (found) {
      setSchemeName(found.name);
      setDurationDays(found.durationDays);
      setFeePaid(found.fee);
    }
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 1.5 * 1024 * 1024) {
      setErrors((prev) => ({ ...prev, photo: 'Image must be under 1.5 MB' }));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPhotoDataUrl(reader.result);
        setErrors((prev) => {
          const copy = { ...prev };
          delete copy.photo;
          return copy;
        });
      }
    };
    reader.readAsDataURL(file);
  };

  const calculatedExpiry = addDaysLocal(dateOfPayment || getTodayISO(), Math.max(1, durationDays || 1));
  const liveAge = dob && dob <= getTodayISO() ? calculateAge(dob) : null;

  const validate = (): boolean => {
    const next: Record<string, string> = {};
    if (!fullName.trim() || fullName.trim().length < 2) {
      next.fullName = 'Enter the gymmer’s full name (min 2 characters).';
    }
    const cleanPhone = sanitizePhone(phone);
    if (cleanPhone.length !== 10) {
      next.phone = 'Enter a valid 10-digit Indian mobile number.';
    }
    if (!dob) {
      next.dob = 'Date of birth is required.';
    } else if (dob > getTodayISO()) {
      next.dob = 'Date of birth cannot be in the future.';
    }
    if (!address.trim() || address.trim().length < 5) {
      next.address = 'Enter a valid residential address.';
    }
    if (!dateOfPayment) {
      next.dateOfPayment = 'Select a payment date.';
    }
    if (durationDays < 1) {
      next.durationDays = 'Duration must be at least 1 day.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    onSave(
      {
        fullName: fullName.trim(),
        dob,
        phone: sanitizePhone(phone),
        address: address.trim(),
        dateOfPayment,
        schemeId,
        schemeName: schemeName.trim() || 'Custom Pack',
        durationDays: Math.max(1, Number(durationDays)),
        feePaid: Math.max(0, Number(feePaid)),
        paymentMode,
        goalTag,
        photoDataUrl,
        notes: notes.trim() || undefined,
      },
      editingMember?.id
    );
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-[75] bg-black/75 backdrop-blur-sm"
        >
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 360, damping: 34 }}
            onClick={(e) => e.stopPropagation()}
            className="absolute right-0 top-0 bottom-0 w-full max-w-xl bg-[#0F1319] border-l border-white/10 shadow-2xl flex flex-col"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-white/8 bg-[#12161E] px-5 py-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#C6FF00]/15 text-[#C6FF00] border border-[#C6FF00]/30">
                  <UserPlus className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="font-display-athletic text-2xl font-bold leading-none text-[#F5F7FA]">
                    {editingMember ? 'Edit Gymmer' : 'Add New Gymmer'}
                  </h2>
                  <p className="mt-1 flex items-center gap-1.5 text-xs text-[#94A3B8]">
                    <IdCard className="h-3.5 w-3.5 text-[#C6FF00]" />
                    <span>Unique ID:</span>
                    <span className="font-mono font-bold text-[#C6FF00]">
                      {editingMember ? editingMember.uniqueId : nextUniqueId}
                    </span>
                  </p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="rounded-lg p-1.5 text-[#94A3B8] hover:bg-white/5 hover:text-white"
                aria-label="Close member form"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Form body */}
            <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-5 space-y-4">
              {/* Auto-preview strip */}
              <div className="rounded-2xl border border-[#C6FF00]/28 bg-[#C6FF00]/7 p-3.5 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <Sparkles className="h-4 w-4 text-[#C6FF00] shrink-0" />
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#C6FF00]">
                      Live Auto-Expiry Calculation
                    </p>
                    <p className="text-xs text-[#94A3B8] truncate">
                      {schemeName} ({durationDays}d) • {formatCurrencyINR(feePaid)}
                    </p>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <p className="font-mono text-sm sm:text-base font-bold text-[#F5F7FA]">
                    {formatDisplayDate(calculatedExpiry)}
                  </p>
                  <p className="font-mono text-[10px] text-[#C6FF00]">Calculated Expiry</p>
                </div>
              </div>

              {/* Photo & Name */}
              <div className="flex items-center gap-4">
                <label className="group relative flex h-16 w-16 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-2xl border border-dashed border-white/20 bg-[#191E26] hover:border-[#C6FF00]/60 transition-colors">
                  {photoDataUrl ? (
                    <img src={photoDataUrl} alt="Preview" className="h-full w-full object-cover" />
                  ) : (
                    <Camera className="h-5 w-5 text-[#94A3B8] group-hover:text-[#C6FF00]" />
                  )}
                  <input type="file" accept="image/*" onChange={handlePhotoUpload} className="hidden" />
                </label>
                <div className="flex-1 min-w-0">
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Karthik Sundaram"
                    className={`w-full rounded-xl border bg-[#141922] px-3 py-2.5 text-sm text-[#F5F7FA] placeholder-[#64748B] focus:outline-none ${
                      errors.fullName ? 'border-[#EF4444]' : 'border-white/12 focus:border-[#C6FF00]'
                    }`}
                  />
                  {errors.fullName && <p className="mt-1 text-[11px] text-[#EF4444]">{errors.fullName}</p>}
                  {errors.photo && <p className="mt-1 text-[11px] text-[#EF4444]">{errors.photo}</p>}
                </div>
              </div>

              {/* Phone & DOB */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
                    Mobile Number (+91) *
                  </label>
                  <div
                    className={`flex items-center rounded-xl border bg-[#141922] overflow-hidden ${
                      errors.phone ? 'border-[#EF4444]' : 'border-white/12 focus-within:border-[#C6FF00]'
                    }`}
                  >
                    <span className="border-r border-white/10 bg-white/5 px-2.5 py-2.5 font-mono text-xs text-[#94A3B8]">
                      +91
                    </span>
                    <input
                      type="tel"
                      inputMode="numeric"
                      maxLength={10}
                      value={phone}
                      onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                      placeholder="9840123456"
                      className="w-full bg-transparent px-3 py-2.5 font-mono text-sm text-[#F5F7FA] placeholder-[#64748B] focus:outline-none"
                    />
                  </div>
                  {errors.phone && <p className="mt-1 text-[11px] text-[#EF4444]">{errors.phone}</p>}
                </div>

                <div>
                  <label className="mb-1 flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
                    <span>Date of Birth *</span>
                    {liveAge !== null && (
                      <span className="font-mono text-[10px] text-[#C6FF00]">Age {liveAge}</span>
                    )}
                  </label>
                  <input
                    type="date"
                    max={getTodayISO()}
                    value={dob}
                    onChange={(e) => setDob(e.target.value)}
                    className={`w-full rounded-xl border bg-[#141922] px-3 py-2.5 font-mono text-sm text-[#F5F7FA] focus:outline-none ${
                      errors.dob ? 'border-[#EF4444]' : 'border-white/12 focus:border-[#C6FF00]'
                    }`}
                  />
                  {errors.dob && <p className="mt-1 text-[11px] text-[#EF4444]">{errors.dob}</p>}
                </div>
              </div>

              {/* Address */}
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
                  Residential Address *
                </label>
                <textarea
                  rows={2}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Door No, Street, Area, Chennai 600XXX"
                  className={`w-full rounded-xl border bg-[#141922] px-3 py-2 text-sm text-[#F5F7FA] placeholder-[#64748B] focus:outline-none resize-none ${
                    errors.address ? 'border-[#EF4444]' : 'border-white/12 focus:border-[#C6FF00]'
                  }`}
                />
                {errors.address && <p className="mt-1 text-[11px] text-[#EF4444]">{errors.address}</p>}
              </div>

              {/* Scheme selection */}
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
                  Membership Scheme *
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {schemes.map((s) => {
                    const active = schemeId === s.id;
                    return (
                      <button
                        type="button"
                        key={s.id}
                        onClick={() => handleSchemeSelect(s.id)}
                        className={`rounded-xl border px-3 py-2 text-left transition-all ${
                          active
                            ? 'border-[#C6FF00] bg-[#C6FF00]/12 text-[#C6FF00]'
                            : 'border-white/10 bg-[#141922] text-[#F5F7FA] hover:border-white/25'
                        }`}
                      >
                        <p className="text-xs font-bold">{s.name}</p>
                        <p className="font-mono text-[10px] text-[#94A3B8]">
                          {s.durationDays}d • {formatCurrencyINR(s.fee)}
                        </p>
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    onClick={() => handleSchemeSelect('custom')}
                    className={`rounded-xl border px-3 py-2 text-left transition-all ${
                      schemeId === 'custom'
                        ? 'border-[#C6FF00] bg-[#C6FF00]/12 text-[#C6FF00]'
                        : 'border-white/10 bg-[#141922] text-[#F5F7FA] hover:border-white/25'
                    }`}
                  >
                    <p className="text-xs font-bold">Custom</p>
                    <p className="font-mono text-[10px] text-[#94A3B8]">Set days & ₹</p>
                  </button>
                </div>
              </div>

              {schemeId === 'custom' && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 rounded-xl border border-white/8 bg-[#141922] p-3">
                  <div>
                    <label className="text-[11px] text-[#94A3B8] block mb-1">Custom Name</label>
                    <input
                      type="text"
                      value={schemeName}
                      onChange={(e) => setSchemeName(e.target.value)}
                      className="w-full rounded-lg border border-white/10 bg-[#0D1016] px-2.5 py-1.5 text-xs text-white focus:border-[#C6FF00] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-[#94A3B8] block mb-1">Duration (Days)</label>
                    <input
                      type="number"
                      min={1}
                      value={durationDays}
                      onChange={(e) => setDurationDays(Number(e.target.value))}
                      className="w-full rounded-lg border border-white/10 bg-[#0D1016] px-2.5 py-1.5 font-mono text-xs text-white focus:border-[#C6FF00] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-[#94A3B8] block mb-1">Fee (₹)</label>
                    <input
                      type="number"
                      min={0}
                      value={feePaid}
                      onChange={(e) => setFeePaid(Number(e.target.value))}
                      className="w-full rounded-lg border border-white/10 bg-[#0D1016] px-2.5 py-1.5 font-mono text-xs text-white focus:border-[#C6FF00] focus:outline-none"
                    />
                  </div>
                </div>
              )}

              {/* Payment date + Fee + Mode */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="mb-1 flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
                    <Calendar className="h-3 w-3 text-[#C6FF00]" /> Paid On *
                  </label>
                  <input
                    type="date"
                    value={dateOfPayment}
                    onChange={(e) => setDateOfPayment(e.target.value)}
                    className="w-full rounded-xl border border-white/12 bg-[#141922] px-3 py-2.5 font-mono text-xs text-[#F5F7FA] focus:border-[#C6FF00] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
                    Fee Paid (₹)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={feePaid}
                    onChange={(e) => setFeePaid(Number(e.target.value))}
                    className="w-full rounded-xl border border-white/12 bg-[#141922] px-3 py-2.5 font-mono text-sm font-bold text-[#C6FF00] focus:border-[#C6FF00] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
                    Mode
                  </label>
                  <select
                    value={paymentMode}
                    onChange={(e) => setPaymentMode(e.target.value as PaymentMode)}
                    className="w-full rounded-xl border border-white/12 bg-[#141922] px-3 py-2.5 text-sm text-[#F5F7FA] focus:border-[#C6FF00] focus:outline-none"
                  >
                    {PAYMENT_MODES.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Fitness Goal Tag */}
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
                  Training Goal
                </label>
                <div className="flex flex-wrap gap-2">
                  {GOALS.map((g) => (
                    <button
                      type="button"
                      key={g}
                      onClick={() => setGoalTag(g)}
                      className={`rounded-full border px-3 py-1 text-xs font-semibold transition-all ${
                        goalTag === g
                          ? 'border-[#C6FF00]/60 bg-[#C6FF00]/15 text-[#C6FF00]'
                          : 'border-white/10 bg-[#141922] text-[#94A3B8] hover:text-white'
                      }`}
                    >
                      {g}
                    </button>
                  ))}
                </div>
              </div>

              {/* Notes */}
              <div>
                <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
                  Front-Desk Notes (Optional)
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Preferred batch, medical note, locker number..."
                  className="w-full rounded-xl border border-white/12 bg-[#141922] px-3 py-2 text-sm text-[#F5F7FA] placeholder-[#64748B] focus:border-[#C6FF00] focus:outline-none"
                />
              </div>

              <div className="h-2" />
            </form>

            {/* Footer actions */}
            <div className="flex items-center justify-end gap-3 border-t border-white/8 bg-[#12161E] px-5 py-3.5">
              <button
                type="button"
                onClick={onClose}
                className="rounded-xl border border-white/10 bg-[#191E26] px-4 py-2.5 text-sm font-semibold text-[#F5F7FA] hover:bg-[#232A35] transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSubmit}
                className="rounded-xl bg-[#C6FF00] hover:bg-[#b5eb00] px-5 py-2.5 text-sm font-extrabold text-[#090B0E] transition-all active:scale-95 volt-button-glow"
              >
                {editingMember ? 'Save Changes' : 'Register Gymmer'}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
