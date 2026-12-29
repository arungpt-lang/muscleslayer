import React from 'react';
import { getInitials } from '../../utils/dateUtils';
import type { MemberStatus } from '../../types';

interface AvatarBadgeProps {
  name: string;
  photoDataUrl?: string;
  status?: MemberStatus;
  size?: 'sm' | 'md' | 'lg';
}

export const AvatarBadge: React.FC<AvatarBadgeProps> = ({
  name,
  photoDataUrl,
  status = 'active',
  size = 'md',
}) => {
  const sizes = {
    sm: 'h-9 w-9 text-xs',
    md: 'h-11 w-11 text-sm',
    lg: 'h-16 w-16 text-lg',
  };

  const rings: Record<MemberStatus, string> = {
    active: 'ring-[#C6FF00]/45 bg-[#1B2314] text-[#C6FF00]',
    expiring: 'ring-[#F59E0B]/70 bg-[#271C0B] text-[#F59E0B]',
    expired: 'ring-[#EF4444]/65 bg-[#261113] text-[#EF4444]',
  };

  if (photoDataUrl) {
    return (
      <img
        src={photoDataUrl}
        alt={name}
        className={`${sizes[size]} shrink-0 rounded-xl object-cover ring-1 ${rings[status].split(' ')[0]}`}
      />
    );
  }

  return (
    <div
      className={`${sizes[size]} ${rings[status]} shrink-0 rounded-xl ring-1 flex items-center justify-center font-display-athletic font-bold tracking-wider select-none`}
    >
      {getInitials(name)}
    </div>
  );
};
