import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { QRCodeSVG } from 'qrcode.react';
import { Printer, Shield } from 'lucide-react';
import type { ComputedMember, GymSettings } from '../../types';
import { formatDisplayDate } from '../../utils/dateUtils';
import { MuscleSlayerLogo } from '../icons/EquipmentSvgs';

interface MemberPassCardProps {
  member: ComputedMember;
  settings: GymSettings;
}

export const MemberPassCard: React.FC<MemberPassCardProps> = ({ member, settings }) => {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 50 });

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    setTilt({
      rx: (0.5 - y) * 14,
      ry: (x - 0.5) * 14,
      gx: x * 100,
      gy: y * 100,
    });
  };

  const resetTilt = () => setTilt({ rx: 0, ry: 0, gx: 50, gy: 50 });

  const statusMeta = {
    active: { label: 'ACTIVE PASS', cls: 'bg-[#C6FF00]/18 text-[#C6FF00] border-[#C6FF00]/45' },
    expiring: {
      label: member.daysRemaining === 0 ? 'EXPIRES TODAY' : `EXPIRES IN ${member.daysRemaining}D`,
      cls: 'bg-[#F59E0B]/20 text-[#F59E0B] border-[#F59E0B]/55',
    },
    expired: { label: 'OVERDUE / EXPIRED', cls: 'bg-[#EF4444]/20 text-[#EF4444] border-[#EF4444]/55' },
  }[member.status];

  const qrPayload = JSON.stringify({
    gym: settings.gymName,
    id: member.uniqueId,
    name: member.fullName,
    scheme: member.schemeName,
    exp: member.expiryDate,
  });

  return (
    <div className="space-y-2.5">
      <div className="perspective-[1000px]">
        <motion.div
          id="printable-member-pass"
          onMouseMove={handleMove}
          onMouseLeave={resetTilt}
          animate={{ rotateX: tilt.rx, rotateY: tilt.ry }}
          transition={{ type: 'spring', stiffness: 280, damping: 24 }}
          style={{ transformStyle: 'preserve-3d' }}
          className="pass-metallic relative overflow-hidden rounded-2xl border border-white/15 p-5 shadow-2xl"
        >
          {/* Specular sheen following pointer */}
          <div
            className="pointer-events-none absolute inset-0 opacity-40 transition-opacity duration-200"
            style={{
              background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(198,255,0,0.22), transparent 52%)`,
            }}
          />

          <div className="relative z-10 flex items-start justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <MuscleSlayerLogo size={36} customLogoUrl={settings.logoDataUrl} />
              <div>
                <p className="font-display-athletic text-lg font-extrabold leading-none text-[#F5F7FA] tracking-wider">
                  {settings.gymName}
                </p>
                <p className="mt-0.5 text-[9px] font-mono tracking-[0.16em] text-[#C6FF00] uppercase">
                  Official Member Pass • {settings.city}
                </p>
              </div>
            </div>
            <span className={`shrink-0 rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-bold ${statusMeta.cls}`}>
              {statusMeta.label}
            </span>
          </div>

          <div className="relative z-10 mt-5 flex items-end justify-between gap-4">
            <div className="min-w-0 space-y-2.5">
              <div>
                <p className="text-[10px] uppercase tracking-widest text-[#94A3B8]">Member</p>
                <p className="font-display-athletic text-2xl font-bold leading-tight text-[#F5F7FA] truncate">
                  {member.fullName}
                </p>
              </div>
              <div className="flex flex-wrap gap-x-5 gap-y-2">
                <div>
                  <p className="text-[9px] uppercase tracking-widest text-[#64748B]">Unique ID</p>
                  <p className="font-mono text-xs font-bold text-[#C6FF00]">{member.uniqueId}</p>
                </div>
                <div>
                  <p className="text-[9px] uppercase tracking-widest text-[#64748B]">Scheme</p>
                  <p className="text-xs font-bold text-[#F5F7FA]">{member.schemeName}</p>
                </div>
                <div>
                  <p className="text-[9px] uppercase tracking-widest text-[#64748B]">Valid Thru</p>
                  <p className="font-mono text-xs font-bold text-[#F5F7FA]">
                    {formatDisplayDate(member.expiryDate)}
                  </p>
                </div>
              </div>
            </div>

            <div className="shrink-0 rounded-xl bg-white p-2 shadow-lg ring-2 ring-[#C6FF00]/45">
              <QRCodeSVG
                value={qrPayload}
                size={76}
                bgColor="#FFFFFF"
                fgColor="#090B0E"
                level="M"
              />
            </div>
          </div>

          <div className="relative z-10 mt-4 flex items-center justify-between border-t border-white/10 pt-2.5 text-[10px] font-mono text-[#64748B]">
            <span className="flex items-center gap-1">
              <Shield className="h-3 w-3 text-[#C6FF00]" /> VERIFIED DIGITAL ID
            </span>
            <span>Hover card to tilt • Scan at front desk</span>
          </div>
        </motion.div>
      </div>

      <button
        type="button"
        onClick={() => window.print()}
        className="w-full flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-[#191E26] py-2 text-xs font-semibold text-[#F5F7FA] hover:border-[#C6FF00]/40 hover:text-[#C6FF00] transition-colors"
      >
        <Printer className="h-3.5 w-3.5" />
        Print Digital Member Pass
      </button>
    </div>
  );
};
