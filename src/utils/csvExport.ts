import type { ComputedMember } from '../types';
import { formatDisplayDate, formatPhoneIN, formatSlashDate, getTodayISO } from './dateUtils';

function escapeCsvCell(value: string | number | undefined): string {
  const str = String(value ?? '');
  if (str.includes(',') || str.includes('"') || str.includes('\n')) {
    return `"${str.replaceAll('"', '""')}"`;
  }
  return str;
}

export function exportMembersToCsv(members: ComputedMember[], fileNamePrefix = 'muscle-slayer-gymmers'): void {
  const headers = [
    'Unique ID',
    'Full Name',
    'DOB',
    'Age',
    'Phone',
    'Address',
    'Goal',
    'Latest Payment Date',
    'Scheme',
    'Duration (Days)',
    'Fee Paid (INR)',
    'Payment Mode',
    'Expiry Date',
    'Days Remaining',
    'Status',
    'Reminded At',
  ];

  const rows = members.map((m) => [
    m.uniqueId,
    m.fullName,
    formatSlashDate(m.dob),
    m.age,
    formatPhoneIN(m.phone),
    m.address,
    m.goalTag ?? '',
    formatDisplayDate(m.dateOfPayment),
    m.schemeName,
    m.durationDays,
    m.feePaid,
    m.paymentMode,
    formatDisplayDate(m.expiryDate),
    m.daysRemaining,
    m.status === 'expiring' ? 'Expiring Soon' : m.status === 'expired' ? 'Expired' : 'Active',
    m.alertContactedAt ? formatDisplayDate(m.alertContactedAt) : '',
  ]);

  const csvLines = [headers, ...rows].map((row) => row.map(escapeCsvCell).join(',')).join('\r\n');
  const blob = new Blob(['\uFEFF' + csvLines], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${fileNamePrefix}-${getTodayISO()}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
