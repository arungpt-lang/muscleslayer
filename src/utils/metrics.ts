import type { ComputedMember } from '../types';
import { addDaysLocal, formatShortDayMonth, getMonthKey, getTodayISO } from './dateUtils';

export interface MonthlyRevenuePoint {
  label: string;
  amount: number;
}

export function getMonthlyCollections(members: ComputedMember[]): number {
  const currentMonth = getMonthKey(getTodayISO());
  let total = 0;
  for (const m of members) {
    for (const p of m.paymentHistory) {
      if (getMonthKey(p.dateOfPayment) === currentMonth) {
        total += p.feePaid;
      }
    }
  }
  return total;
}

/**
 * Generates a smooth 8-bucket sparkline curve of recent payment activity over the last 30 days.
 */
export function getCollectionsSparkline(members: ComputedMember[]): MonthlyRevenuePoint[] {
  const today = getTodayISO();
  const buckets: MonthlyRevenuePoint[] = [];

  for (let i = 7; i >= 0; i--) {
    const startOffset = -(i * 4 + 3);
    const endOffset = -(i * 4);
    const start = addDaysLocal(today, startOffset);
    const end = addDaysLocal(today, endOffset);

    let sum = 0;
    for (const m of members) {
      for (const p of m.paymentHistory) {
        if (p.dateOfPayment >= start && p.dateOfPayment <= end) {
          sum += p.feePaid;
        }
      }
    }
    buckets.push({
      label: formatShortDayMonth(end),
      amount: sum,
    });
  }

  return buckets;
}

export function getSchemeDistribution(members: ComputedMember[]) {
  const map = new Map<string, { name: string; count: number; revenue: number; activeCount: number }>();
  for (const m of members) {
    const key = m.schemeName;
    const prev = map.get(key) ?? { name: key, count: 0, revenue: 0, activeCount: 0 };
    prev.count += 1;
    prev.revenue += m.feePaid;
    if (m.status !== 'expired') prev.activeCount += 1;
    map.set(key, prev);
  }
  return Array.from(map.values()).sort((a, b) => b.revenue - a.revenue);
}
