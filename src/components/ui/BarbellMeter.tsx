import React from 'react';
import { motion } from 'framer-motion';
import type { MemberStatus } from '../../types';

interface BarbellMeterProps {
  percent: number; // 0..100
  status: MemberStatus;
  compact?: boolean;
  showLabel?: boolean;
}

/**
 * Equipment-driven horizontal progress meter styled like a loaded gym barbell bar
 * showing % of membership duration remaining.
 */
export const BarbellMeter: React.FC<BarbellMeterProps> = ({
  percent,
  status,
  compact = false,
  showLabel = true,
}) => {
  const clamped = Math.min(100, Math.max(0, Math.round(percent)));

  const colorMap: Record<MemberStatus, { bar: string; glow: string; text: string; cap: string }> = {
    active: {
      bar: 'from-[#9ECC00] to-[#C6FF00]',
      glow: 'shadow-[0_0_10px_rgba(198,255,0,0.45)]',
      text: 'text-[#C6FF00]',
      cap: 'bg-[#C6FF00]',
    },
    expiring: {
      bar: 'from-[#D97706] to-[#F59E0B]',
      glow: 'shadow-[0_0_10px_rgba(245,158,11,0.5)]',
      text: 'text-[#F59E0B]',
      cap: 'bg-[#F59E0B]',
    },
    expired: {
      bar: 'from-[#991B1B] to-[#EF4444]',
      glow: 'shadow-[0_0_10px_rgba(239,68,68,0.45)]',
      text: 'text-[#EF4444]',
      cap: 'bg-[#EF4444]',
    },
  };

  const styles = colorMap[status];

  return (
    <div className="w-full min-w-[100px]">
      <div className="flex items-center gap-1.5">
        {/* Left barbell collar */}
        <span className={`h-3 w-1 shrink-0 rounded-[1px] opacity-80 ${styles.cap}`} />
        <div
          className={`relative flex-1 overflow-hidden rounded-full bg-[#090B0E] border border-white/10 ${
            compact ? 'h-2' : 'h-2.5'
          }`}
        >
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${Math.max(clamped, status === 'expiring' ? 4 : 0)}%` }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
            className={`relative h-full rounded-full bg-gradient-to-r ${styles.bar} ${styles.glow}`}
          >
            {/* Loaded plate notch marks */}
            <div className="absolute inset-0 bg-[repeating-linear-gradient(90deg,transparent_0px,transparent_10px,rgba(0,0,0,0.28)_10px,rgba(0,0,0,0.28)_11.5px)]" />
          </motion.div>
        </div>
        {/* Right barbell collar */}
        <span className="h-3 w-1 shrink-0 rounded-[1px] bg-white/15" />
      </div>
      {showLabel && (
        <div className="mt-1 flex items-center justify-between text-[10px] font-mono">
          <span className={styles.text}>{clamped}% left</span>
          <span className="text-[#94A3B8]">
            {status === 'expired' ? '0% active' : status === 'expiring' ? 'renew now' : 'on track'}
          </span>
        </div>
      )}
    </div>
  );
};
