import React from 'react';
import type { EquipmentIconKey } from '../../types';

interface LogoProps {
  className?: string;
  size?: number;
  customLogoUrl?: string;
}

export const MuscleSlayerLogo: React.FC<LogoProps> = ({ className = '', size = 40, customLogoUrl }) => {
  if (customLogoUrl) {
    return (
      <div
        className={`relative flex items-center justify-center overflow-hidden rounded-xl border border-[#C6FF00]/40 bg-[#090B0E] ${className}`}
        style={{ width: size, height: size }}
      >
        <img src={customLogoUrl} alt="Gym Logo" className="h-full w-full object-cover" />
      </div>
    );
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 drop-shadow-[0_0_12px_rgba(198,255,0,0.45)] ${className}`}
      aria-label="Muscle Slayer Shield Emblem"
    >
      <defs>
        <linearGradient id="msShieldBg" x1="24" y1="4" x2="24" y2="44" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1E252F" />
          <stop offset="100%" stopColor="#0D1015" />
        </linearGradient>
        <linearGradient id="msVoltStroke" x1="8" y1="6" x2="40" y2="42" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#C6FF00" />
          <stop offset="60%" stopColor="#9ECC00" />
          <stop offset="100%" stopColor="#C6FF00" />
        </linearGradient>
      </defs>
      {/* Shield Outer */}
      <path
        d="M24 3.5L40.5 9.5V22.8C40.5 32.9 33.4 40.5 24 44.5C14.6 40.5 7.5 32.9 7.5 22.8V9.5L24 3.5Z"
        fill="url(#msShieldBg)"
        stroke="url(#msVoltStroke)"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      {/* Inner Chamfer */}
      <path
        d="M24 7.5L36.8 12.1V22.5C36.8 30.6 31.2 36.8 24 40.1C16.8 36.8 11.2 30.6 11.2 22.5V12.1L24 7.5Z"
        stroke="rgba(255,255,255,0.12)"
        strokeWidth="1"
        strokeLinejoin="round"
      />
      {/* Lightning Chevron Accent */}
      <path
        d="M24 11.5L27.5 16H20.5L24 11.5Z"
        fill="#C6FF00"
      />
      {/* Barbell Shaft */}
      <rect x="13" y="21.6" width="22" height="2.8" rx="1.4" fill="#F5F7FA" />
      {/* Left Plates */}
      <rect x="14.5" y="16.5" width="3.2" height="13" rx="1.2" fill="#C6FF00" />
      <rect x="11.4" y="18.6" width="2.4" height="8.8" rx="1" fill="#F5F7FA" />
      {/* Right Plates */}
      <rect x="30.3" y="16.5" width="3.2" height="13" rx="1.2" fill="#C6FF00" />
      <rect x="34.2" y="18.6" width="2.4" height="8.8" rx="1" fill="#F5F7FA" />
      {/* Lower MS Mark */}
      <path
        d="M17.5 31.5L24 35L30.5 31.5"
        stroke="#C6FF00"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
};

interface EquipmentSvgProps {
  iconKey: EquipmentIconKey;
  className?: string;
  accentColor?: string;
}

export const EquipmentIllustration: React.FC<EquipmentSvgProps> = ({
  iconKey,
  className = 'w-12 h-12',
  accentColor = '#C6FF00',
}) => {
  switch (iconKey) {
    case 'barbell':
      return (
        <svg viewBox="0 0 80 48" fill="none" className={className} aria-hidden="true">
          <rect x="10" y="22" width="60" height="4" rx="2" fill="#CBD5E1" />
          <rect x="17" y="10" width="6" height="28" rx="2" fill="#1E2530" stroke={accentColor} strokeWidth="2" />
          <rect x="11" y="14" width="4.5" height="20" rx="1.5" fill="#334155" stroke="#94A3B8" strokeWidth="1.5" />
          <rect x="57" y="10" width="6" height="28" rx="2" fill="#1E2530" stroke={accentColor} strokeWidth="2" />
          <rect x="64.5" y="14" width="4.5" height="20" rx="1.5" fill="#334155" stroke="#94A3B8" strokeWidth="1.5" />
          <line x1="28" y1="22" x2="28" y2="26" stroke="#475569" strokeWidth="1.5" />
          <line x1="52" y1="22" x2="52" y2="26" stroke="#475569" strokeWidth="1.5" />
          <rect x="6" y="20.5" width="3" height="7" rx="1" fill={accentColor} />
          <rect x="71" y="20.5" width="3" height="7" rx="1" fill={accentColor} />
        </svg>
      );
    case 'plates':
      return (
        <svg viewBox="0 0 80 48" fill="none" className={className} aria-hidden="true">
          <circle cx="32" cy="24" r="18" fill="#181D25" stroke={accentColor} strokeWidth="2.5" />
          <circle cx="32" cy="24" r="12.5" stroke="#334155" strokeWidth="1.5" strokeDasharray="4 3" />
          <circle cx="32" cy="24" r="5" fill="#090B0E" stroke="#94A3B8" strokeWidth="2" />
          <circle cx="52" cy="26" r="13" fill="#12161E" stroke="#94A3B8" strokeWidth="2" />
          <circle cx="52" cy="26" r="4" fill="#090B0E" stroke={accentColor} strokeWidth="1.5" />
          <text x="32" y="16" textAnchor="middle" fill={accentColor} fontSize="5.5" fontFamily="monospace" fontWeight="bold">25KG</text>
        </svg>
      );
    case 'dumbbell':
      return (
        <svg viewBox="0 0 80 48" fill="none" className={className} aria-hidden="true">
          <rect x="26" y="21" width="28" height="6" rx="2" fill="#94A3B8" />
          <polygon points="14,13 24,13 27,18 27,30 24,35 14,35 11,30 11,18" fill="#1E2530" stroke={accentColor} strokeWidth="2" />
          <polygon points="56,13 66,13 69,18 69,30 66,35 56,35 53,30 53,18" fill="#1E2530" stroke={accentColor} strokeWidth="2" />
          <line x1="32" y1="21" x2="32" y2="27" stroke="#475569" strokeWidth="1.5" />
          <line x1="40" y1="21" x2="40" y2="27" stroke="#475569" strokeWidth="1.5" />
          <line x1="48" y1="21" x2="48" y2="27" stroke="#475569" strokeWidth="1.5" />
        </svg>
      );
    case 'squat-rack':
      return (
        <svg viewBox="0 0 80 56" fill="none" className={className} aria-hidden="true">
          {/* Base frame */}
          <path d="M12 49H68" stroke="#475569" strokeWidth="3" strokeLinecap="round" />
          {/* Uprights */}
          <rect x="18" y="8" width="5" height="41" rx="1" fill="#1E2530" stroke="#94A3B8" strokeWidth="1.8" />
          <rect x="57" y="8" width="5" height="41" rx="1" fill="#1E2530" stroke="#94A3B8" strokeWidth="1.8" />
          {/* Pull-up arch */}
          <path d="M20.5 9H59.5" stroke={accentColor} strokeWidth="3" strokeLinecap="round" />
          {/* Cross braces */}
          <path d="M23 36H57" stroke="#475569" strokeWidth="2" strokeDasharray="4 3" />
          {/* Racked barbell */}
          <line x1="8" y1="21" x2="72" y2="21" stroke="#E2E8F0" strokeWidth="2.5" strokeLinecap="round" />
          <rect x="10" y="13" width="4" height="16" rx="1" fill={accentColor} />
          <rect x="66" y="13" width="4" height="16" rx="1" fill={accentColor} />
          {/* J-hooks */}
          <path d="M16 21V24H23" stroke={accentColor} strokeWidth="2" />
          <path d="M64 21V24H57" stroke={accentColor} strokeWidth="2" />
          {/* Hole markers */}
          <circle cx="20.5" cy="15" r="1" fill="#64748B" />
          <circle cx="20.5" cy="29" r="1" fill="#64748B" />
          <circle cx="59.5" cy="15" r="1" fill="#64748B" />
          <circle cx="59.5" cy="29" r="1" fill="#64748B" />
        </svg>
      );
    case 'cable-crossover':
      return (
        <svg viewBox="0 0 80 56" fill="none" className={className} aria-hidden="true">
          {/* Top beam */}
          <path d="M12 10H68" stroke="#94A3B8" strokeWidth="3" strokeLinecap="round" />
          {/* Left & Right Towers */}
          <rect x="12" y="10" width="9" height="40" rx="1.5" fill="#181E27" stroke="#64748B" strokeWidth="1.5" />
          <rect x="59" y="10" width="9" height="40" rx="1.5" fill="#181E27" stroke="#64748B" strokeWidth="1.5" />
          {/* Weight stack lines */}
          <path d="M14 26H19M14 30H19M14 34H19M14 38H19M14 42H19" stroke={accentColor} strokeWidth="1.8" strokeLinecap="round" />
          <path d="M61 26H66M61 30H66M61 34H66M61 38H66M61 42H66" stroke={accentColor} strokeWidth="1.8" strokeLinecap="round" />
          {/* Angled cables */}
          <path d="M21 16L36 33" stroke="#E2E8F0" strokeWidth="1.6" strokeDasharray="2 1" />
          <path d="M59 16L44 33" stroke="#E2E8F0" strokeWidth="1.6" strokeDasharray="2 1" />
          {/* Handles */}
          <circle cx="36" cy="34" r="3" fill={accentColor} />
          <circle cx="44" cy="34" r="3" fill={accentColor} />
          {/* Pull-up center */}
          <path d="M32 10V13H48V10" stroke={accentColor} strokeWidth="2" />
        </svg>
      );
    case 'lat-pulldown':
      return (
        <svg viewBox="0 0 80 56" fill="none" className={className} aria-hidden="true">
          <path d="M22 49H58" stroke="#475569" strokeWidth="3" strokeLinecap="round" />
          <rect x="24" y="10" width="12" height="39" rx="1.5" fill="#181E27" stroke="#64748B" strokeWidth="1.5" />
          <path d="M26.5 22H33.5M26.5 26H33.5M26.5 30H33.5M26.5 34H33.5" stroke={accentColor} strokeWidth="2" strokeLinecap="round" />
          <path d="M30 10H54V16" stroke="#94A3B8" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          <line x1="54" y1="16" x2="54" y2="23" stroke="#E2E8F0" strokeWidth="1.6" />
          <path d="M40 26L46 23H62L68 26" stroke={accentColor} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
          {/* Seat */}
          <rect x="46" y="38" width="16" height="4" rx="1.5" fill="#334155" stroke="#94A3B8" strokeWidth="1.2" />
          <path d="M54 42V49" stroke="#64748B" strokeWidth="2.5" />
        </svg>
      );
    case 'leg-press':
      return (
        <svg viewBox="0 0 80 56" fill="none" className={className} aria-hidden="true">
          <path d="M10 47H70" stroke="#475569" strokeWidth="3" strokeLinecap="round" />
          {/* Angled rail */}
          <path d="M26 42L60 14" stroke="#94A3B8" strokeWidth="3" strokeLinecap="round" />
          {/* Footplate sled */}
          <rect x="46" y="14" width="6" height="20" rx="1.5" transform="rotate(-38 46 14)" fill="#1E2530" stroke={accentColor} strokeWidth="2" />
          {/* Seat & backrest */}
          <path d="M16 28L23 41H34" stroke="#E2E8F0" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          {/* Plate horn */}
          <circle cx="56" cy="28" r="6" fill="#181E27" stroke={accentColor} strokeWidth="2" />
          <circle cx="56" cy="28" r="2" fill="#090B0E" />
        </svg>
      );
    case 'smith-machine':
      return (
        <svg viewBox="0 0 80 56" fill="none" className={className} aria-hidden="true">
          <path d="M12 49H68" stroke="#475569" strokeWidth="3" strokeLinecap="round" />
          <path d="M22 49L28 9" stroke="#94A3B8" strokeWidth="3" strokeLinecap="round" />
          <path d="M58 49L52 9" stroke="#94A3B8" strokeWidth="3" strokeLinecap="round" />
          <path d="M26 9H54" stroke={accentColor} strokeWidth="2.5" strokeLinecap="round" />
          {/* Guided bar */}
          <line x1="10" y1="27" x2="70" y2="27" stroke="#E2E8F0" strokeWidth="2.8" strokeLinecap="round" />
          <rect x="12" y="20" width="4" height="14" rx="1" fill={accentColor} />
          <rect x="64" y="20" width="4" height="14" rx="1" fill={accentColor} />
          {/* Linear bearings */}
          <rect x="22.5" y="24" width="5" height="6" rx="1" fill="#334155" stroke={accentColor} strokeWidth="1.5" />
          <rect x="52.5" y="24" width="5" height="6" rx="1" fill="#334155" stroke={accentColor} strokeWidth="1.5" />
        </svg>
      );
    case 'treadmill':
      return (
        <svg viewBox="0 0 80 56" fill="none" className={className} aria-hidden="true">
          {/* Running deck */}
          <path d="M12 45L60 39L64 44L14 49Z" fill="#1E2530" stroke="#94A3B8" strokeWidth="1.8" strokeLinejoin="round" />
          {/* Belt highlight */}
          <line x1="17" y1="45" x2="57" y2="40" stroke={accentColor} strokeWidth="2.2" strokeLinecap="round" />
          {/* Console mast */}
          <path d="M56 39L49 15" stroke="#94A3B8" strokeWidth="4" strokeLinecap="round" />
          {/* Handrails */}
          <path d="M40 24L53 20" stroke="#CBD5E1" strokeWidth="2.4" strokeLinecap="round" />
          {/* Display head */}
          <path d="M43 12L57 9L58 17L44 19Z" fill="#12161E" stroke={accentColor} strokeWidth="2" strokeLinejoin="round" />
          {/* Front roller */}
          <circle cx="62" cy="42" r="3" fill="#334155" stroke={accentColor} strokeWidth="1.5" />
        </svg>
      );
    case 'air-bike':
      return (
        <svg viewBox="0 0 80 56" fill="none" className={className} aria-hidden="true">
          {/* Base stabilizers */}
          <path d="M18 48H64" stroke="#475569" strokeWidth="3" strokeLinecap="round" />
          {/* Fan wheel */}
          <circle cx="52" cy="34" r="12" fill="#181E27" stroke={accentColor} strokeWidth="2.2" />
          <circle cx="52" cy="34" r="4" fill="#334155" stroke="#E2E8F0" strokeWidth="1.2" />
          <path d="M52 22V46M40 34H64M43.5 25.5L60.5 42.5M60.5 25.5L43.5 42.5" stroke="#475569" strokeWidth="1" />
          {/* Seat post */}
          <path d="M32 48L26 28" stroke="#94A3B8" strokeWidth="3" strokeLinecap="round" />
          <rect x="19" y="25" width="12" height="4" rx="2" fill={accentColor} />
          {/* Moving arms */}
          <path d="M52 34L44 16" stroke="#CBD5E1" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M38 14H46" stroke={accentColor} strokeWidth="2.5" strokeLinecap="round" />
          {/* Frame */}
          <path d="M32 44L52 34" stroke="#94A3B8" strokeWidth="2.5" />
        </svg>
      );
    case 'kettlebell':
    default:
      return (
        <svg viewBox="0 0 80 56" fill="none" className={className} aria-hidden="true">
          <path d="M29 22C29 14 33.5 10 40 10C46.5 10 51 14 51 22" stroke={accentColor} strokeWidth="5" strokeLinecap="round" />
          <circle cx="40" cy="34" r="14" fill="#1E2530" stroke="#94A3B8" strokeWidth="2" />
          <path d="M30 46H50" stroke="#475569" strokeWidth="3" strokeLinecap="round" />
          <text x="40" y="37" textAnchor="middle" fill={accentColor} fontSize="9" fontFamily="monospace" fontWeight="bold">24</text>
        </svg>
      );
  }
};
