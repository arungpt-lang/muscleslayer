import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, Plus, Trash2, Wrench, X } from 'lucide-react';
import type {
  Equipment,
  EquipmentCategory,
  EquipmentIconKey,
  EquipmentStatus,
  EquipmentZone,
} from '../../types';
import { formatDisplayDate, getTodayISO } from '../../utils/dateUtils';
import { EquipmentIllustration } from '../icons/EquipmentSvgs';

interface EquipmentViewProps {
  equipment: Equipment[];
  categoryFilter: EquipmentCategory | 'all';
  onClearCategoryFilter: () => void;
  onCreate: (input: Omit<Equipment, 'id' | 'maintenanceLogs'>) => void;
  onLogMaintenance: (id: string, note: string, status: EquipmentStatus, health: number) => void;
  onDelete: (id: string) => void;
}

const ZONES: ('All Zones' | EquipmentZone)[] = [
  'All Zones',
  'Free Weights',
  'Machines & Cables',
  'Racks & Platforms',
  'Cardio',
  'Functional',
];

const CATEGORY_LABELS: Record<EquipmentCategory, string> = {
  barbell: 'Barbell',
  treadmill: 'Treadmill',
  cable: 'Cable',
  'squat-rack': 'Squat Rack',
};

const ICON_OPTIONS: EquipmentIconKey[] = [
  'barbell',
  'plates',
  'dumbbell',
  'squat-rack',
  'cable-crossover',
  'lat-pulldown',
  'leg-press',
  'smith-machine',
  'treadmill',
  'air-bike',
  'kettlebell',
];

export const EquipmentView: React.FC<EquipmentViewProps> = ({
  equipment,
  categoryFilter,
  onClearCategoryFilter,
  onCreate,
  onLogMaintenance,
  onDelete,
}) => {
  const [selectedZone, setSelectedZone] = useState<'All Zones' | EquipmentZone>('All Zones');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [maintTarget, setMaintTarget] = useState<Equipment | null>(null);

  // Add equipment form state
  const [eqName, setEqName] = useState('');
  const [brandModel, setBrandModel] = useState('');
  const [quantity, setQuantity] = useState(2);
  const [zone, setZone] = useState<EquipmentZone>('Free Weights');
  const [summaryCategory, setSummaryCategory] = useState<EquipmentCategory>('barbell');
  const [iconKey, setIconKey] = useState<EquipmentIconKey>('kettlebell');
  const [healthPercent, setHealthPercent] = useState(95);
  const [status, setStatus] = useState<EquipmentStatus>('Operational');
  const [targetMuscles, setTargetMuscles] = useState('Full Body, Core');
  const [specs, setSpecs] = useState('');

  // Maintenance log modal state
  const [maintNote, setMaintNote] = useState('');
  const [maintHealth, setMaintHealth] = useState(95);
  const [maintStatus, setMaintStatus] = useState<EquipmentStatus>('Operational');

  useEffect(() => {
    if (maintTarget) {
      setMaintHealth(maintTarget.healthPercent);
      setMaintStatus(maintTarget.status);
      setMaintNote('');
    }
  }, [maintTarget]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setAddModalOpen(false);
        setMaintTarget(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const filtered = useMemo(() => {
    return equipment.filter((e) => {
      if (categoryFilter !== 'all' && e.summaryCategory !== categoryFilter) return false;
      if (selectedZone !== 'All Zones' && e.zone !== selectedZone) return false;
      return true;
    });
  }, [equipment, selectedZone, categoryFilter]);

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!eqName.trim()) return;
    onCreate({
      name: eqName.trim(),
      brandModel: brandModel.trim() || 'Commercial Pro Series',
      quantity: Math.max(1, Number(quantity) || 1),
      zone,
      summaryCategory,
      iconKey,
      healthPercent: Math.min(100, Math.max(0, Number(healthPercent))),
      status,
      targetMuscles: targetMuscles.split(',').map((t) => t.trim()).filter(Boolean),
      specs: specs.trim() || 'Heavy-duty commercial gym equipment specification.',
      lastServiced: getTodayISO(),
    });
    setEqName('');
    setBrandModel('');
    setSpecs('');
    setAddModalOpen(false);
  };

  const handleMaintSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!maintTarget) return;
    onLogMaintenance(
      maintTarget.id,
      maintNote.trim() || 'Routine inspection & calibration completed.',
      maintStatus,
      Math.min(100, Math.max(0, Number(maintHealth)))
    );
    setMaintTarget(null);
  };

  const getStatusStyle = (s: EquipmentStatus) => {
    if (s === 'Operational') {
      return { pill: 'bg-[#C6FF00]/14 text-[#C6FF00] border-[#C6FF00]/35', bar: 'bg-[#C6FF00]', accent: '#C6FF00' };
    }
    if (s === 'Service Due') {
      return { pill: 'bg-[#F59E0B]/16 text-[#F59E0B] border-[#F59E0B]/45', bar: 'bg-[#F59E0B]', accent: '#F59E0B' };
    }
    return { pill: 'bg-[#EF4444]/16 text-[#EF4444] border-[#EF4444]/45', bar: 'bg-[#EF4444]', accent: '#EF4444' };
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <p className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-[#C6FF00]">
            Floor Inventory &amp; Health
          </p>
          <h1 className="font-display-athletic text-3xl sm:text-4xl font-extrabold leading-none text-[#F5F7FA]">
            Equipment &amp; Zones
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-[#94A3B8]">
            Updating condition logs immediately recalculates the live Equipment Status Summary rail.
          </p>
        </div>
        <button
          onClick={() => setAddModalOpen(true)}
          className="self-start sm:self-auto flex items-center gap-2 rounded-xl bg-[#C6FF00] hover:bg-[#b5eb00] px-4 py-2.5 text-sm font-extrabold text-[#090B0E] transition-all active:scale-95 volt-button-glow"
        >
          <Plus className="h-4 w-4 stroke-[2.8]" /> Add Equipment
        </button>
      </div>

      {/* Zone Tabs + Category Rail Chip */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex flex-wrap items-center gap-1.5 rounded-2xl border border-white/10 bg-[#0E1218] p-1.5">
          {ZONES.map((z) => {
            const active = selectedZone === z;
            return (
              <button
                key={z}
                onClick={() => {
                  setSelectedZone(z);
                  if (categoryFilter !== 'all') onClearCategoryFilter();
                }}
                className={`relative rounded-xl px-3 py-1.5 text-xs font-bold transition-colors ${
                  active ? 'text-[#C6FF00]' : 'text-[#94A3B8] hover:text-white'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="zoneTabPill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-xl bg-[#C6FF00]/14 border border-[#C6FF00]/45"
                  />
                )}
                <span className="relative z-10">{z}</span>
              </button>
            );
          })}
        </div>

        {categoryFilter !== 'all' && (
          <button
            onClick={onClearCategoryFilter}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#C6FF00]/45 bg-[#C6FF00]/12 px-3 py-1 text-xs font-bold text-[#C6FF00] hover:bg-[#C6FF00]/20"
          >
            Rail Filter: {CATEGORY_LABELS[categoryFilter]} <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {/* Equipment Cards */}
      {filtered.length === 0 ? (
        <div className="card-elevated rounded-2xl p-12 text-center">
          <p className="font-display-athletic text-2xl font-bold text-[#F5F7FA]">No Equipment In This Filter</p>
          <p className="mt-1 text-xs text-[#94A3B8]">Switch zones or clear the category rail filter.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((item) => {
            const st = getStatusStyle(item.status);
            const expanded = expandedId === item.id;
            return (
              <motion.div
                key={item.id}
                layout
                className="card-elevated rounded-2xl p-4 flex flex-col gap-3 hover:border-white/18 transition-colors"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className={`rounded-full border px-2 py-0.5 font-mono text-[10px] font-bold ${st.pill}`}>
                        {item.status}
                      </span>
                      <span className="rounded-full bg-white/6 px-2 py-0.5 text-[10px] font-semibold text-[#94A3B8]">
                        {item.zone}
                      </span>
                    </div>
                    <h3 className="mt-2 font-display-athletic text-2xl font-bold leading-tight text-[#F5F7FA]">
                      {item.name}
                    </h3>
                    <p className="text-xs text-[#94A3B8]">{item.brandModel}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-mono text-2xl font-extrabold" style={{ color: st.accent }}>
                      {item.healthPercent}%
                    </p>
                    <p className="font-mono text-[10px] text-[#64748B]">Qty: {item.quantity}</p>
                  </div>
                </div>

                <div className="flex items-center justify-center rounded-xl border border-white/6 bg-[#090B0E]/85 py-3">
                  <EquipmentIllustration iconKey={item.iconKey} className="h-14 w-32" accentColor={st.accent} />
                </div>

                {/* Health bar */}
                <div className="space-y-1">
                  <div className="h-2 w-full overflow-hidden rounded-full bg-[#090B0E] border border-white/6">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${item.healthPercent}%` }}
                      transition={{ duration: 0.6 }}
                      className={`h-full rounded-full ${st.bar}`}
                    />
                  </div>
                  <div className="flex items-center justify-between text-[10px] font-mono text-[#64748B]">
                    <span>Last serviced: {formatDisplayDate(item.lastServiced)}</span>
                    <span>Cat: {CATEGORY_LABELS[item.summaryCategory]}</span>
                  </div>
                </div>

                {/* Target muscles */}
                <div className="flex flex-wrap gap-1.5">
                  {item.targetMuscles.map((tm) => (
                    <span key={tm} className="rounded-md bg-white/5 border border-white/8 px-2 py-0.5 text-[10px] font-medium text-[#CBD5E1]">
                      {tm}
                    </span>
                  ))}
                </div>

                {/* Actions */}
                <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/6">
                  <button
                    onClick={() => setExpandedId(expanded ? null : item.id)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#94A3B8] hover:text-white"
                  >
                    Specs &amp; Logs
                    <ChevronDown className={`h-3.5 w-3.5 transition-transform ${expanded ? 'rotate-180' : ''}`} />
                  </button>
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => setMaintTarget(item)}
                      className="inline-flex items-center gap-1 rounded-lg bg-[#C6FF00]/15 border border-[#C6FF00]/40 px-2.5 py-1.5 text-[11px] font-bold text-[#C6FF00] hover:bg-[#C6FF00]/25"
                    >
                      <Wrench className="h-3.5 w-3.5" /> Log Service
                    </button>
                    <button
                      onClick={() => onDelete(item.id)}
                      className="rounded-lg border border-[#EF4444]/25 bg-[#EF4444]/10 p-1.5 text-[#EF4444] hover:bg-[#EF4444]/20"
                      aria-label={`Delete ${item.name}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <AnimatePresence>
                  {expanded && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="rounded-xl border border-white/6 bg-[#0D1016] p-3 space-y-2 text-xs">
                        <p className="text-[#CBD5E1] leading-relaxed">{item.specs}</p>
                        {item.maintenanceLogs.length > 0 && (
                          <div className="border-t border-white/6 pt-2 space-y-1.5">
                            <p className="font-mono text-[10px] font-bold uppercase text-[#94A3B8]">
                              Recent Maintenance Logs
                            </p>
                            {item.maintenanceLogs.slice(0, 3).map((log) => (
                              <div key={log.id} className="flex items-start justify-between gap-2 text-[11px]">
                                <span className="text-[#94A3B8]">{log.note}</span>
                                <span className="font-mono text-[10px] text-[#C6FF00] shrink-0">
                                  {formatDisplayDate(log.date)} ({log.healthAfter}%)
                                </span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Maintenance Log Modal */}
      <AnimatePresence>
        {maintTarget && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setMaintTarget(null)}
            className="fixed inset-0 z-[75] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          >
            <motion.form
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
              onClick={(e) => e.stopPropagation()}
              onSubmit={handleMaintSubmit}
              className="w-full max-w-md rounded-2xl border border-[#C6FF00]/30 bg-[#12151B] p-5 shadow-2xl space-y-4"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-display-athletic text-2xl font-bold text-[#F5F7FA]">
                    Log Maintenance Update
                  </h2>
                  <p className="text-xs text-[#94A3B8]">{maintTarget.name}</p>
                </div>
                <button type="button" onClick={() => setMaintTarget(null)} className="text-[#94A3B8] hover:text-white">
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div>
                <label className="text-xs font-semibold text-[#94A3B8] block mb-1">Status After Service</label>
                <select
                  value={maintStatus}
                  onChange={(e) => setMaintStatus(e.target.value as EquipmentStatus)}
                  className="w-full rounded-xl border border-white/12 bg-[#0D1016] px-3 py-2 text-sm text-[#F5F7FA]"
                >
                  <option value="Operational">Operational</option>
                  <option value="Service Due">Service Due</option>
                  <option value="Out of Order">Out of Order</option>
                </select>
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="font-semibold text-[#94A3B8]">Operational Health %</span>
                  <span className="font-mono font-bold text-[#C6FF00]">{maintHealth}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={maintHealth}
                  onChange={(e) => setMaintHealth(Number(e.target.value))}
                  className="w-full accent-[#C6FF00]"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-[#94A3B8] block mb-1">Technician Note</label>
                <textarea
                  rows={2}
                  value={maintNote}
                  onChange={(e) => setMaintNote(e.target.value)}
                  placeholder="Replaced belt / lubricated bearings / tightened rack bolts..."
                  className="w-full rounded-xl border border-white/12 bg-[#0D1016] px-3 py-2 text-xs text-[#F5F7FA] resize-none"
                />
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setMaintTarget(null)}
                  className="rounded-xl border border-white/10 bg-[#191E26] px-4 py-2 text-xs font-semibold text-[#F5F7FA]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-[#C6FF00] px-4 py-2 text-xs font-extrabold text-[#090B0E] volt-button-glow"
                >
                  Save &amp; Sync Rail
                </button>
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Add Equipment Modal */}
      <AnimatePresence>
        {addModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setAddModalOpen(false)}
            className="fixed inset-0 z-[75] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          >
            <motion.form
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.94 }}
              onClick={(e) => e.stopPropagation()}
              onSubmit={handleAddSubmit}
              className="w-full max-w-lg rounded-2xl border border-white/12 bg-[#12151B] p-5 shadow-2xl space-y-3 max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between">
                <h2 className="font-display-athletic text-2xl font-bold text-[#F5F7FA]">
                  Add Gym Equipment
                </h2>
                <button type="button" onClick={() => setAddModalOpen(false)} className="text-[#94A3B8] hover:text-white">
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-[#94A3B8] block mb-1">Equipment Name *</label>
                  <input
                    required
                    value={eqName}
                    onChange={(e) => setEqName(e.target.value)}
                    placeholder="e.g. Competition Kettlebell Set"
                    className="w-full rounded-xl border border-white/12 bg-[#0D1016] px-3 py-2 text-xs text-[#F5F7FA]"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#94A3B8] block mb-1">Brand / Model</label>
                  <input
                    value={brandModel}
                    onChange={(e) => setBrandModel(e.target.value)}
                    placeholder="e.g. Rogue Cast Iron"
                    className="w-full rounded-xl border border-white/12 bg-[#0D1016] px-3 py-2 text-xs text-[#F5F7FA]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                <div>
                  <label className="text-xs font-semibold text-[#94A3B8] block mb-1">Zone</label>
                  <select
                    value={zone}
                    onChange={(e) => setZone(e.target.value as EquipmentZone)}
                    className="w-full rounded-xl border border-white/12 bg-[#0D1016] px-2.5 py-2 text-xs text-[#F5F7FA]"
                  >
                    {ZONES.slice(1).map((z) => (
                      <option key={z} value={z}>{z}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#94A3B8] block mb-1">Rail Category</label>
                  <select
                    value={summaryCategory}
                    onChange={(e) => setSummaryCategory(e.target.value as EquipmentCategory)}
                    className="w-full rounded-xl border border-white/12 bg-[#0D1016] px-2.5 py-2 text-xs text-[#F5F7FA]"
                  >
                    <option value="barbell">Barbell</option>
                    <option value="treadmill">Treadmill</option>
                    <option value="cable">Cable</option>
                    <option value="squat-rack">Squat Rack</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#94A3B8] block mb-1">Quantity</label>
                  <input
                    type="number"
                    min={1}
                    value={quantity}
                    onChange={(e) => setQuantity(Number(e.target.value))}
                    className="w-full rounded-xl border border-white/12 bg-[#0D1016] px-2.5 py-2 font-mono text-xs text-[#F5F7FA]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                <div>
                  <label className="text-xs font-semibold text-[#94A3B8] block mb-1">Icon SVG</label>
                  <select
                    value={iconKey}
                    onChange={(e) => setIconKey(e.target.value as EquipmentIconKey)}
                    className="w-full rounded-xl border border-white/12 bg-[#0D1016] px-2.5 py-2 text-xs text-[#F5F7FA]"
                  >
                    {ICON_OPTIONS.map((k) => (
                      <option key={k} value={k}>{k}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#94A3B8] block mb-1">Health %</label>
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={healthPercent}
                    onChange={(e) => setHealthPercent(Number(e.target.value))}
                    className="w-full rounded-xl border border-white/12 bg-[#0D1016] px-2.5 py-2 font-mono text-xs text-[#C6FF00]"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-[#94A3B8] block mb-1">Status</label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as EquipmentStatus)}
                    className="w-full rounded-xl border border-white/12 bg-[#0D1016] px-2.5 py-2 text-xs text-[#F5F7FA]"
                  >
                    <option value="Operational">Operational</option>
                    <option value="Service Due">Service Due</option>
                    <option value="Out of Order">Out of Order</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-[#94A3B8] block mb-1">Target Muscles (comma-separated)</label>
                <input
                  value={targetMuscles}
                  onChange={(e) => setTargetMuscles(e.target.value)}
                  className="w-full rounded-xl border border-white/12 bg-[#0D1016] px-3 py-2 text-xs text-[#F5F7FA]"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-[#94A3B8] block mb-1">Specs</label>
                <textarea
                  rows={2}
                  value={specs}
                  onChange={(e) => setSpecs(e.target.value)}
                  className="w-full rounded-xl border border-white/12 bg-[#0D1016] px-3 py-2 text-xs text-[#F5F7FA] resize-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setAddModalOpen(false)}
                  className="rounded-xl border border-white/10 bg-[#191E26] px-4 py-2 text-xs font-semibold text-[#F5F7FA]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-[#C6FF00] px-4 py-2 text-xs font-extrabold text-[#090B0E] volt-button-glow"
                >
                  Add Equipment
                </button>
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
