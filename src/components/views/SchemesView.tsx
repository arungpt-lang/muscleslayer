import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Edit3, Layers, Plus, Sparkles, Trash2, Users, X } from 'lucide-react';
import type { ComputedMember, Scheme } from '../../types';
import { formatCurrencyINR } from '../../utils/dateUtils';

interface SchemesViewProps {
  schemes: Scheme[];
  members: ComputedMember[];
  onCreateScheme: (input: Omit<Scheme, 'id'>) => void;
  onUpdateScheme: (id: string, patch: Partial<Omit<Scheme, 'id'>>) => void;
  onDeleteScheme: (id: string) => void;
}

const BADGE_STYLES: Record<Scheme['badgeColor'], { border: string; badge: string; accent: string }> = {
  volt: {
    border: 'border-[#C6FF00]/45 shadow-[0_0_28px_-12px_rgba(198,255,0,0.3)]',
    badge: 'bg-[#C6FF00] text-[#090B0E]',
    accent: 'text-[#C6FF00]',
  },
  amber: {
    border: 'border-[#F59E0B]/40',
    badge: 'bg-[#F59E0B]/20 text-[#F59E0B] border border-[#F59E0B]/40',
    accent: 'text-[#F59E0B]',
  },
  sky: {
    border: 'border-sky-400/35',
    badge: 'bg-sky-500/20 text-sky-300 border border-sky-400/35',
    accent: 'text-sky-300',
  },
  purple: {
    border: 'border-purple-400/35',
    badge: 'bg-purple-500/20 text-purple-300 border border-purple-400/35',
    accent: 'text-purple-300',
  },
  emerald: {
    border: 'border-emerald-400/35',
    badge: 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/35',
    accent: 'text-emerald-300',
  },
};

export const SchemesView: React.FC<SchemesViewProps> = ({
  schemes,
  members,
  onCreateScheme,
  onUpdateScheme,
  onDeleteScheme,
}) => {
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Scheme | null>(null);

  const [name, setName] = useState('');
  const [durationDays, setDurationDays] = useState(30);
  const [fee, setFee] = useState(1500);
  const [description, setDescription] = useState('');
  const [perksText, setPerksText] = useState('');
  const [badgeColor, setBadgeColor] = useState<Scheme['badgeColor']>('volt');
  const [isPopular, setIsPopular] = useState(false);

  useEffect(() => {
    if (!modalOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setModalOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [modalOpen]);

  const openCreate = () => {
    setEditing(null);
    setName('');
    setDurationDays(60);
    setFee(2800);
    setDescription('Flexible custom plan tailored for students, couples, or PT blocks.');
    setPerksText('Full Floor Access\nLocker Included\nProgress Tracking');
    setBadgeColor('emerald');
    setIsPopular(false);
    setModalOpen(true);
  };

  const openEdit = (s: Scheme) => {
    setEditing(s);
    setName(s.name);
    setDurationDays(s.durationDays);
    setFee(s.fee);
    setDescription(s.description);
    setPerksText(s.perks.join('\n'));
    setBadgeColor(s.badgeColor);
    setIsPopular(Boolean(s.isPopular));
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    const perks = perksText
      .split('\n')
      .map((p) => p.trim())
      .filter(Boolean);
    const payload = {
      name: name.trim(),
      durationDays: Math.max(1, Number(durationDays) || 30),
      fee: Math.max(0, Number(fee) || 0),
      description: description.trim() || 'Custom Muscle Slayer membership plan.',
      perks: perks.length > 0 ? perks : ['Full Gym Access'],
      badgeColor,
      isPopular,
    };
    if (editing) {
      onUpdateScheme(editing.id, payload);
    } else {
      onCreateScheme(payload);
    }
    setModalOpen(false);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <p className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-[#C6FF00]">
            Membership Pricing
          </p>
          <h1 className="font-display-athletic text-3xl sm:text-4xl font-extrabold leading-none text-[#F5F7FA]">
            Schemes &amp; Plans
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-[#94A3B8]">
            Manage standard packs (1M / 3M / 6M / 1Y) or create custom Couple, Student, and PT packages.
          </p>
        </div>
        <button
          onClick={openCreate}
          className="self-start sm:self-auto flex items-center gap-2 rounded-xl bg-[#C6FF00] hover:bg-[#b5eb00] px-4 py-2.5 text-sm font-extrabold text-[#090B0E] transition-all active:scale-95 volt-button-glow"
        >
          <Plus className="h-4 w-4 stroke-[2.8]" /> Create Custom Plan
        </button>
      </div>

      {/* Athletic Pricing Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {schemes.map((scheme, idx) => {
          const style = BADGE_STYLES[scheme.badgeColor];
          const assigned = members.filter((m) => m.schemeId === scheme.id || m.schemeName === scheme.name);
          const activeOnPlan = assigned.filter((m) => m.status !== 'expired').length;
          const revenue = assigned.reduce((s, m) => s + m.feePaid, 0);
          const monthlyEquivalent = Math.round((scheme.fee / Math.max(1, scheme.durationDays)) * 30);

          return (
            <motion.div
              key={scheme.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              whileHover={{ y: -3 }}
              className={`card-elevated relative overflow-hidden rounded-2xl border p-5 flex flex-col gap-4 ${style.border}`}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase ${style.badge}`}>
                      {scheme.durationDays} Days
                    </span>
                    {scheme.isPopular && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#C6FF00]/15 border border-[#C6FF00]/45 px-2 py-0.5 font-mono text-[10px] font-bold text-[#C6FF00]">
                        <Sparkles className="h-3 w-3" /> Popular
                      </span>
                    )}
                  </div>
                  <h2 className="mt-2 font-display-athletic text-3xl font-extrabold leading-none text-[#F5F7FA]">
                    {scheme.name}
                  </h2>
                </div>
                <div className="text-right shrink-0">
                  <p className={`font-display-athletic text-4xl font-extrabold leading-none tabular-nums ${style.accent}`}>
                    {formatCurrencyINR(scheme.fee)}
                  </p>
                  <p className="mt-1 font-mono text-[10px] text-[#94A3B8]">
                    ~{formatCurrencyINR(monthlyEquivalent)} / mo
                  </p>
                </div>
              </div>

              <p className="text-xs leading-relaxed text-[#94A3B8]">{scheme.description}</p>

              {/* Stats strip */}
              <div className="grid grid-cols-2 gap-2.5 rounded-xl border border-white/6 bg-[#0D1016] p-3">
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-[#C6FF00]" />
                  <div>
                    <p className="text-[10px] text-[#64748B]">Active Gymmers</p>
                    <p className="font-mono text-sm font-bold text-[#F5F7FA]">{activeOnPlan}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Layers className="h-4 w-4 text-[#F59E0B]" />
                  <div>
                    <p className="text-[10px] text-[#64748B]">Plan Value</p>
                    <p className="font-mono text-sm font-bold text-[#C6FF00]">{formatCurrencyINR(revenue)}</p>
                  </div>
                </div>
              </div>

              {/* Perks */}
              <ul className="space-y-1.5 text-xs text-[#CBD5E1]">
                {scheme.perks.map((perk, i) => (
                  <li key={i} className="flex items-center gap-2">
                    <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[#C6FF00]/15 text-[#C6FF00]">
                      <Check className="h-2.5 w-2.5 stroke-[3]" />
                    </span>
                    {perk}
                  </li>
                ))}
              </ul>

              <div className="mt-auto flex items-center justify-end gap-2 pt-2 border-t border-white/6">
                <button
                  onClick={() => openEdit(scheme)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-[#191E26] px-3 py-1.5 text-xs font-semibold text-[#F5F7FA] hover:border-[#C6FF00]/45 hover:text-[#C6FF00] transition-colors"
                >
                  <Edit3 className="h-3.5 w-3.5" /> Edit Plan
                </button>
                {!scheme.isDefault && (
                  <button
                    onClick={() => onDeleteScheme(scheme.id)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-[#EF4444]/30 bg-[#EF4444]/10 px-3 py-1.5 text-xs font-semibold text-[#EF4444] hover:bg-[#EF4444]/20"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Delete
                  </button>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Create / Edit Plan Modal */}
      <AnimatePresence>
        {modalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setModalOpen(false)}
            className="fixed inset-0 z-[75] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          >
            <motion.form
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              onClick={(e) => e.stopPropagation()}
              onSubmit={handleSubmit}
              className="w-full max-w-md rounded-2xl border border-white/12 bg-[#12151B] p-5 shadow-2xl space-y-3.5"
            >
              <div className="flex items-center justify-between">
                <h2 className="font-display-athletic text-2xl font-bold text-[#F5F7FA]">
                  {editing ? 'Edit Scheme' : 'Create Custom Scheme'}
                </h2>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-lg p-1 text-[#94A3B8] hover:text-white"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div>
                <label className="text-xs font-semibold text-[#94A3B8] block mb-1">Plan Name *</label>
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Student Pass / Couple Pack"
                  className="w-full rounded-xl border border-white/12 bg-[#0D1016] px-3 py-2 text-sm text-[#F5F7FA] focus:border-[#C6FF00] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-[#94A3B8] block mb-1">Duration (Days)</label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={durationDays}
                    onChange={(e) => setDurationDays(Number(e.target.value))}
                    className="w-full rounded-xl border border-white/12 bg-[#0D1016] px-3 py-2 font-mono text-sm text-[#F5F7FA] focus:border-[#C6FF00] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#94A3B8] block mb-1">Fee (₹)</label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={fee}
                    onChange={(e) => setFee(Number(e.target.value))}
                    className="w-full rounded-xl border border-white/12 bg-[#0D1016] px-3 py-2 font-mono text-sm font-bold text-[#C6FF00] focus:border-[#C6FF00] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-[#94A3B8] block mb-1">Description</label>
                <input
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full rounded-xl border border-white/12 bg-[#0D1016] px-3 py-2 text-xs text-[#F5F7FA] focus:border-[#C6FF00] focus:outline-none"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-[#94A3B8] block mb-1">Perks (one per line)</label>
                <textarea
                  rows={3}
                  value={perksText}
                  onChange={(e) => setPerksText(e.target.value)}
                  className="w-full rounded-xl border border-white/12 bg-[#0D1016] px-3 py-2 text-xs text-[#F5F7FA] focus:border-[#C6FF00] focus:outline-none resize-none"
                />
              </div>

              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-1.5">
                  {(['volt', 'amber', 'sky', 'purple', 'emerald'] as Scheme['badgeColor'][]).map((c) => (
                    <button
                      type="button"
                      key={c}
                      onClick={() => setBadgeColor(c)}
                      className={`h-6 w-6 rounded-full border-2 transition-transform ${
                        badgeColor === c ? 'scale-110 border-white' : 'border-transparent opacity-60'
                      } ${
                        c === 'volt'
                          ? 'bg-[#C6FF00]'
                          : c === 'amber'
                          ? 'bg-[#F59E0B]'
                          : c === 'sky'
                          ? 'bg-sky-400'
                          : c === 'purple'
                          ? 'bg-purple-400'
                          : 'bg-emerald-400'
                      }`}
                      aria-label={`Color ${c}`}
                    />
                  ))}
                </div>
                <label className="flex items-center gap-2 text-xs text-[#CBD5E1] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isPopular}
                    onChange={(e) => setIsPopular(e.target.checked)}
                    className="accent-[#C6FF00]"
                  />
                  Mark Popular
                </label>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-white/10 bg-[#191E26] px-4 py-2 text-xs font-semibold text-[#F5F7FA]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-[#C6FF00] px-4 py-2 text-xs font-extrabold text-[#090B0E] volt-button-glow"
                >
                  {editing ? 'Save Plan' : 'Add Plan'}
                </button>
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
