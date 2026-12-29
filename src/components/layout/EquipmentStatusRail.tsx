import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Activity, ChevronRight, Wrench, X } from 'lucide-react';
import type { Equipment, EquipmentCategory, EquipmentIconKey } from '../../types';
import { computeCategoryHealth } from '../../services/equipmentService';
import { EquipmentIllustration } from '../icons/EquipmentSvgs';

interface EquipmentStatusRailProps {
  equipment: Equipment[];
  activeCategory: EquipmentCategory | 'all';
  onSelectCategory: (cat: EquipmentCategory) => void;
  drawerOpen: boolean;
  onCloseDrawer: () => void;
}

const RAIL_ITEMS: {
  category: EquipmentCategory;
  label: string;
  subtitle: string;
  iconKey: EquipmentIconKey;
}[] = [
  {
    category: 'barbell',
    label: 'Barbell',
    subtitle: 'Free Weights & Plates',
    iconKey: 'barbell',
  },
  {
    category: 'treadmill',
    label: 'Treadmill',
    subtitle: 'Cardio & Air Bikes',
    iconKey: 'treadmill',
  },
  {
    category: 'cable',
    label: 'Cable',
    subtitle: 'Crossovers & Pulldowns',
    iconKey: 'cable-crossover',
  },
  {
    category: 'squat-rack',
    label: 'Squat Rack',
    subtitle: 'Racks, Press & Smith',
    iconKey: 'squat-rack',
  },
];

function getHealthMeta(pct: number) {
  if (pct >= 92) {
    return { text: 'text-[#C6FF00]', bar: 'bg-[#C6FF00]', stroke: '#C6FF00', badge: 'Optimal', ring: 'border-[#C6FF00]/25' };
  }
  if (pct >= 84) {
    return { text: 'text-[#F59E0B]', bar: 'bg-[#F59E0B]', stroke: '#F59E0B', badge: 'Check Due', ring: 'border-[#F59E0B]/30' };
  }
  return { text: 'text-[#EF4444]', bar: 'bg-[#EF4444]', stroke: '#EF4444', badge: 'Service', ring: 'border-[#EF4444]/35' };
}

const RailContent: React.FC<{
  equipment: Equipment[];
  activeCategory: EquipmentCategory | 'all';
  onSelectCategory: (cat: EquipmentCategory) => void;
  onClose?: () => void;
}> = ({ equipment, activeCategory, onSelectCategory, onClose }) => {
  const healthMap = computeCategoryHealth(equipment);
  const serviceDueCount = equipment.filter((e) => e.status !== 'Operational').length;
  const overallAvg =
    equipment.length > 0
      ? Math.round(equipment.reduce((acc, e) => acc + e.healthPercent, 0) / equipment.length)
      : 0;

  return (
    <div className="flex h-full flex-col gap-3">
      <div className="flex items-center justify-between px-1">
        <div>
          <p className="font-display-athletic text-sm font-bold tracking-wider text-[#F5F7FA] flex items-center gap-1.5">
            <Activity className="h-3.5 w-3.5 text-[#C6FF00]" />
            Equipment Status
          </p>
          <p className="text-[11px] text-[#94A3B8]">
            Floor Readiness: <span className="font-mono font-semibold text-[#C6FF00]">{overallAvg}%</span>
          </p>
        </div>
        {onClose && (
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-[#94A3B8] hover:bg-white/5 hover:text-white"
            aria-label="Close equipment summary"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      <div className="flex flex-col gap-2.5">
        {RAIL_ITEMS.map((item) => {
          const pct = healthMap[item.category];
          const units = equipment
            .filter((e) => e.summaryCategory === item.category)
            .reduce((sum, e) => sum + e.quantity, 0);
          const meta = getHealthMeta(pct);
          const isSelected = activeCategory === item.category;

          return (
            <motion.button
              key={item.category}
              whileHover={{ y: -2, scale: 1.01 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => {
                onSelectCategory(item.category);
                onClose?.();
              }}
              className={`group relative overflow-hidden rounded-2xl border p-3.5 text-left transition-colors ${
                isSelected
                  ? 'border-[#C6FF00]/60 bg-[#191E26] shadow-[0_0_20px_-8px_rgba(198,255,0,0.35)]'
                  : `bg-[#12151B]/95 hover:bg-[#191E26] ${meta.ring}`
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-display-athletic text-lg font-bold leading-none text-[#F5F7FA] group-hover:text-[#C6FF00] transition-colors">
                    {item.label}
                  </p>
                  <p className="mt-0.5 text-[10px] text-[#94A3B8]">{item.subtitle}</p>
                </div>
                <span className={`font-mono text-sm font-bold tabular-nums ${meta.text}`}>
                  {pct}%
                </span>
              </div>

              <div className="my-2.5 flex items-center justify-center rounded-xl bg-[#090B0E]/80 py-2.5 border border-white/5">
                <EquipmentIllustration
                  iconKey={item.iconKey}
                  className="h-11 w-24 transition-transform duration-300 group-hover:scale-105"
                  accentColor={meta.stroke}
                />
              </div>

              <div className="flex items-center justify-between text-[10px] mb-1.5">
                <span className="font-mono text-[#94A3B8]">{units} units</span>
                <span className={`font-semibold ${meta.text}`}>{meta.badge}</span>
              </div>

              <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#090B0E] border border-white/5">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${pct}%` }}
                  transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
                  className={`h-full rounded-full ${meta.bar}`}
                />
              </div>

              <div className="mt-2 flex items-center justify-between text-[10px] text-[#94A3B8] group-hover:text-[#F5F7FA] transition-colors">
                <span>View zone details</span>
                <ChevronRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
              </div>
            </motion.button>
          );
        })}
      </div>

      {/* Maintenance status footer card */}
      <div className="mt-auto rounded-2xl border border-white/8 bg-[#12151B]/90 p-3">
        <div className="flex items-center gap-2 text-xs font-semibold text-[#F5F7FA]">
          <Wrench className="h-3.5 w-3.5 text-[#F59E0B]" />
          <span>Service Queue</span>
        </div>
        <p className="mt-1 text-[11px] text-[#94A3B8]">
          {serviceDueCount > 0 ? (
            <>
              <span className="font-mono font-bold text-[#F59E0B]">{serviceDueCount}</span> equipment{' '}
              {serviceDueCount === 1 ? 'record needs' : 'records need'} inspection.
            </>
          ) : (
            <span className="text-[#C6FF00]">All zones 100% operational.</span>
          )}
        </p>
      </div>
    </div>
  );
};

export const EquipmentStatusRail: React.FC<EquipmentStatusRailProps> = ({
  equipment,
  activeCategory,
  onSelectCategory,
  drawerOpen,
  onCloseDrawer,
}) => {
  return (
    <>
      {/* Persistent Desktop XL Rail */}
      <aside className="hidden xl:flex w-[228px] shrink-0 flex-col border-l border-white/8 bg-[#0C0F14]/70 p-3.5">
        <div className="sticky top-[76px]">
          <RailContent
            equipment={equipment}
            activeCategory={activeCategory}
            onSelectCategory={onSelectCategory}
          />
        </div>
      </aside>

      {/* Collapsible Drawer on Tablet & Mobile */}
      <AnimatePresence>
        {drawerOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onCloseDrawer}
            className="fixed inset-0 z-[70] bg-black/70 backdrop-blur-sm xl:hidden"
          >
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', stiffness: 360, damping: 32 }}
              onClick={(e) => e.stopPropagation()}
              className="absolute right-0 top-0 bottom-0 w-[280px] overflow-y-auto border-l border-white/10 bg-[#0D1016] p-4 shadow-2xl"
            >
              <RailContent
                equipment={equipment}
                activeCategory={activeCategory}
                onSelectCategory={onSelectCategory}
                onClose={onCloseDrawer}
              />
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
