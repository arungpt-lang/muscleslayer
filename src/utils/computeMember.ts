import type { ComputedMember, Member, MemberStatus } from '../types';
import { calculateAge, daysRemainingFromToday, isBirthdayToday } from './dateUtils';

export function computeMember(member: Member, alertThresholdDays = 5): ComputedMember {
  const daysRemaining = daysRemainingFromToday(member.expiryDate);
  let status: MemberStatus = 'active';
  if (daysRemaining < 0) {
    status = 'expired';
  } else if (daysRemaining <= alertThresholdDays) {
    status = 'expiring';
  }

  const duration = Math.max(1, member.durationDays || 30);
  const rawPct = daysRemaining <= 0 ? 0 : (daysRemaining / duration) * 100;
  const percentRemaining = Math.min(100, Math.max(0, Math.round(rawPct)));

  return {
    ...member,
    daysRemaining,
    status,
    age: calculateAge(member.dob),
    isBirthdayToday: isBirthdayToday(member.dob),
    percentRemaining,
  };
}

export function computeMembers(members: Member[], alertThresholdDays = 5): ComputedMember[] {
  return members.map((m) => computeMember(m, alertThresholdDays));
}
