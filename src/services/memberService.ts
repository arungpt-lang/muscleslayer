import type { Member, MemberFormInput, PaymentRecord, RenewInput } from '../types';
import { addDaysLocal, getTodayISO, getTodayLocal } from '../utils/dateUtils';
import { readStorage, STORAGE_KEYS, writeStorage } from './storage';

function makePayment(
  idSuffix: string,
  dateOfPayment: string,
  schemeId: string,
  schemeName: string,
  durationDays: number,
  feePaid: number,
  paymentMode: Member['paymentMode'],
  note?: string
): PaymentRecord {
  return {
    id: `pay-${idSuffix}`,
    dateOfPayment,
    schemeId,
    schemeName,
    durationDays,
    feePaid,
    paymentMode,
    expiryDate: addDaysLocal(dateOfPayment, durationDays),
    note,
  };
}

function birthdayTodayDob(age: number): string {
  const t = getTodayLocal();
  const y = t.getFullYear() - age;
  const m = String(t.getMonth() + 1).padStart(2, '0');
  const d = String(t.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getSeedMembers(): Member[] {
  const today = getTodayISO();

  const buildMember = (
    num: number,
    fullName: string,
    dob: string,
    address: string,
    phone: string,
    paymentOffsetDays: number, // negative days from today
    schemeId: string,
    schemeName: string,
    durationDays: number,
    feePaid: number,
    paymentMode: Member['paymentMode'],
    goalTag: Member['goalTag'],
    historyOffsets: { offset: number; schemeId: string; schemeName: string; durationDays: number; feePaid: number; mode: Member['paymentMode']; note: string }[] = [],
    notes?: string
  ): Member => {
    const seq = String(num).padStart(4, '0');
    const year = getTodayLocal().getFullYear();
    const dateOfPayment = addDaysLocal(today, paymentOffsetDays);
    const expiryDate = addDaysLocal(dateOfPayment, durationDays);

    const priorRecords = historyOffsets.map((h, i) =>
      makePayment(
        `${num}-h${i}`,
        addDaysLocal(today, h.offset),
        h.schemeId,
        h.schemeName,
        h.durationDays,
        h.feePaid,
        h.mode,
        h.note
      )
    );

    const latestRecord = makePayment(
      `${num}-curr`,
      dateOfPayment,
      schemeId,
      schemeName,
      durationDays,
      feePaid,
      paymentMode,
      priorRecords.length > 0 ? 'Pack Renewal' : 'Initial Registration'
    );

    return {
      id: `mem-${seq}`,
      uniqueId: `MS-${year}-${seq}`,
      fullName,
      dob,
      address,
      phone,
      dateOfPayment,
      schemeId,
      schemeName,
      durationDays,
      feePaid,
      paymentMode,
      expiryDate,
      paymentHistory: [...priorRecords, latestRecord],
      goalTag,
      createdAt: `${addDaysLocal(today, priorRecords[0] ? historyOffsets[0].offset : paymentOffsetDays)}T09:00:00.000Z`,
      notes,
    };
  };

  return [
    // === 4 EXPIRING SOON (0, 2, 4, 5 days remaining) ===
    buildMember(
      1,
      'Karthik Sundaram',
      '1996-05-14',
      '42 North Usman Rd, T. Nagar, Chennai 600017',
      '9840123456',
      -30, // 0 days remaining -> EXPIRES TODAY
      'scheme-1m',
      '1 Month',
      30,
      1500,
      'UPI',
      'Strength',
      [{ offset: -61, schemeId: 'scheme-1m', schemeName: '1 Month', durationDays: 30, feePaid: 1500, mode: 'Cash', note: 'Initial Registration' }],
      'Prefers morning 6:30 AM powerlifting slot.'
    ),
    buildMember(
      2,
      'Priya Dharshini',
      '1998-09-22',
      '18 2nd Main Rd, Adyar, Chennai 600020',
      '9444287610',
      -88, // 2 days remaining
      'scheme-3m',
      '3 Months',
      90,
      4000,
      'Card',
      'Fat Loss',
      [{ offset: -120, schemeId: 'scheme-1m', schemeName: '1 Month', durationDays: 30, feePaid: 1500, mode: 'UPI', note: 'Trial Month' }]
    ),
    buildMember(
      3,
      'Vigneshwaran R',
      '1993-11-08',
      '75 Velachery Bypass Rd, Velachery, Chennai 600042',
      '9884511209',
      -26, // 4 days remaining
      'scheme-1m',
      '1 Month',
      30,
      1500,
      'UPI',
      'General Fitness',
      []
    ),
    buildMember(
      4,
      'Ananya Krishnan',
      '2000-02-19',
      '11 Harrington Rd, Chetpet, Chennai 600031',
      '9940633845',
      -175, // 5 days remaining
      'scheme-6m',
      '6 Months',
      180,
      7500,
      'Bank Transfer',
      'Personal Training',
      [],
      'Interested in upgrading to 1 Year annual pass.'
    ),

    // === 2 EXPIRED / OVERDUE (-2 and -8 days remaining) ===
    buildMember(
      5,
      'Aravindhan M',
      '1994-07-03',
      '29 4th Avenue, Ashok Nagar, Chennai 600083',
      '9790456123',
      -32, // -2 days remaining
      'scheme-1m',
      '1 Month',
      30,
      1500,
      'Cash',
      'Strength',
      []
    ),
    buildMember(
      6,
      'Deepak Raj',
      '1991-03-27',
      '104 LB Road, Thiruvanmiyur, Chennai 600041',
      '9841078942',
      -98, // -8 days remaining
      'scheme-3m',
      '3 Months',
      90,
      4000,
      'UPI',
      'Fat Loss',
      [{ offset: -190, schemeId: 'scheme-3m', schemeName: '3 Months', durationDays: 90, feePaid: 4000, mode: 'UPI', note: 'Initial Registration' }],
      'Out of town last week — call to welcome back.'
    ),

    // === 8 ACTIVE MEMBERS (including 1 birthday today!) ===
    buildMember(
      7,
      'Surya Narayanan',
      birthdayTodayDob(27), // BIRTHDAY TODAY!
      '64 Anna Nagar 2nd Ave, Anna Nagar, Chennai 600040',
      '9840988712',
      -20, // 70 days remaining
      'scheme-3m',
      '3 Months',
      90,
      4000,
      'UPI',
      'Strength',
      [{ offset: -115, schemeId: 'scheme-3m', schemeName: '3 Months', durationDays: 90, feePaid: 4000, mode: 'Card', note: 'Initial Registration' }],
      'Birthday today — wish at front desk!'
    ),
    buildMember(
      8,
      'Meenakshi Iyer',
      '1997-08-11',
      '9 Luz Church Rd, Mylapore, Chennai 600004',
      '9566144230',
      -5, // 360 days remaining (paid this month!)
      'scheme-1y',
      '1 Year',
      365,
      13500,
      'Card',
      'Personal Training',
      []
    ),
    buildMember(
      9,
      'Rohit Venkataraman',
      '1995-01-30',
      '53 OMR Sholinganallur, Chennai 600119',
      '9789922114',
      -8, // 172 days remaining (paid this month!)
      'scheme-6m',
      '6 Months',
      180,
      7500,
      'UPI',
      'Strength',
      [{ offset: -195, schemeId: 'scheme-6m', schemeName: '6 Months', durationDays: 180, feePaid: 7500, mode: 'UPI', note: 'Initial Registration' }]
    ),
    buildMember(
      10,
      'Divya Bharathi S',
      '2001-06-05',
      '21 Poonamallee High Rd, Kilpauk, Chennai 600010',
      '9600377419',
      -12, // 18 days remaining (paid this month!)
      'scheme-1m',
      '1 Month',
      30,
      1500,
      'UPI',
      'Fat Loss',
      []
    ),
    buildMember(
      11,
      'Siddharth Balaji',
      '1992-10-16',
      '37 East Coast Rd, Neelankarai, Chennai 600115',
      '9445210987',
      -14, // 76 days remaining (paid this month!)
      'scheme-3m',
      '3 Months',
      90,
      4000,
      'Bank Transfer',
      'General Fitness',
      []
    ),
    buildMember(
      12,
      'Harini Subramanian',
      '1999-04-02',
      '15 Cathedral Rd, Gopalapuram, Chennai 600086',
      '9840566321',
      -42, // 138 days remaining
      'scheme-6m',
      '6 Months',
      180,
      7500,
      'Card',
      'General Fitness',
      []
    ),
    buildMember(
      13,
      'Praveen Kumar K',
      '1990-12-09',
      '88 Mount Poonamallee Rd, Porur, Chennai 600116',
      '9962145678',
      -10, // 80 days remaining (paid this month!)
      'scheme-3m',
      '3 Months',
      90,
      4000,
      'Cash',
      'Strength',
      [{ offset: -102, schemeId: 'scheme-3m', schemeName: '3 Months', durationDays: 90, feePaid: 4000, mode: 'Cash', note: 'Initial Registration' }]
    ),
    buildMember(
      14,
      'Aishwarya Menon',
      '1998-03-18',
      '6 Boat Club Rd, RA Puram, Chennai 600028',
      '9840311904',
      -3, // 362 days remaining (paid this month!)
      'scheme-1y',
      '1 Year',
      365,
      13500,
      'UPI',
      'Personal Training',
      []
    ),
  ];
}

export function generateNextUniqueId(members: Member[]): string {
  const year = getTodayLocal().getFullYear();
  let maxSeq = 0;
  for (const m of members) {
    const match = m.uniqueId.match(/(\d+)$/);
    if (match) {
      const n = parseInt(match[1], 10);
      if (n > maxSeq) maxSeq = n;
    }
  }
  return `MS-${year}-${String(maxSeq + 1).padStart(4, '0')}`;
}

export const memberService = {
  getAll(): Member[] {
    const existing = readStorage<Member[] | null>(STORAGE_KEYS.members, null);
    if (!existing) {
      const seed = getSeedMembers();
      writeStorage(STORAGE_KEYS.members, seed);
      return seed;
    }
    return existing;
  },

  saveAll(members: Member[]): void {
    writeStorage(STORAGE_KEYS.members, members);
  },

  getNextUniqueId(): string {
    return generateNextUniqueId(this.getAll());
  },

  create(input: MemberFormInput): Member {
    const all = this.getAll();
    const uniqueId = generateNextUniqueId(all);
    const expiryDate = addDaysLocal(input.dateOfPayment, input.durationDays);
    const nowIso = new Date().toISOString();
    const id = `mem-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

    const payment: PaymentRecord = {
      id: `pay-${Date.now()}`,
      dateOfPayment: input.dateOfPayment,
      schemeId: input.schemeId,
      schemeName: input.schemeName,
      durationDays: input.durationDays,
      feePaid: input.feePaid,
      paymentMode: input.paymentMode,
      expiryDate,
      note: 'Initial Registration',
    };

    const created: Member = {
      id,
      uniqueId,
      fullName: input.fullName.trim(),
      dob: input.dob,
      address: input.address.trim(),
      phone: input.phone,
      dateOfPayment: input.dateOfPayment,
      schemeId: input.schemeId,
      schemeName: input.schemeName,
      durationDays: input.durationDays,
      feePaid: input.feePaid,
      paymentMode: input.paymentMode,
      expiryDate,
      paymentHistory: [payment],
      goalTag: input.goalTag,
      photoDataUrl: input.photoDataUrl,
      notes: input.notes?.trim() || undefined,
      createdAt: nowIso,
    };

    this.saveAll([created, ...all]);
    return created;
  },

  update(id: string, input: MemberFormInput): Member | null {
    const all = this.getAll();
    let updated: Member | null = null;
    const next = all.map((m) => {
      if (m.id !== id) return m;
      const expiryDate = addDaysLocal(input.dateOfPayment, input.durationDays);
      updated = {
        ...m,
        fullName: input.fullName.trim(),
        dob: input.dob,
        address: input.address.trim(),
        phone: input.phone,
        dateOfPayment: input.dateOfPayment,
        schemeId: input.schemeId,
        schemeName: input.schemeName,
        durationDays: input.durationDays,
        feePaid: input.feePaid,
        paymentMode: input.paymentMode,
        expiryDate,
        goalTag: input.goalTag,
        photoDataUrl: input.photoDataUrl,
        notes: input.notes?.trim() || undefined,
      };
      return updated;
    });
    if (updated) this.saveAll(next);
    return updated;
  },

  renew(id: string, renewInput: RenewInput): Member | null {
    const all = this.getAll();
    let updated: Member | null = null;
    const next = all.map((m) => {
      if (m.id !== id) return m;
      const expiryDate = addDaysLocal(renewInput.dateOfPayment, renewInput.durationDays);
      const record: PaymentRecord = {
        id: `pay-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        dateOfPayment: renewInput.dateOfPayment,
        schemeId: renewInput.schemeId,
        schemeName: renewInput.schemeName,
        durationDays: renewInput.durationDays,
        feePaid: renewInput.feePaid,
        paymentMode: renewInput.paymentMode,
        expiryDate,
        note: renewInput.note?.trim() || 'Pack Renewal',
      };
      updated = {
        ...m,
        dateOfPayment: renewInput.dateOfPayment,
        schemeId: renewInput.schemeId,
        schemeName: renewInput.schemeName,
        durationDays: renewInput.durationDays,
        feePaid: renewInput.feePaid,
        paymentMode: renewInput.paymentMode,
        expiryDate,
        paymentHistory: [...m.paymentHistory, record], // Append-only!
        alertContactedAt: undefined, // Reset reminded state on renewal
      };
      return updated;
    });
    if (updated) this.saveAll(next);
    return updated;
  },

  toggleReminded(id: string): Member | null {
    const all = this.getAll();
    let updated: Member | null = null;
    const next = all.map((m) => {
      if (m.id !== id) return m;
      updated = {
        ...m,
        alertContactedAt: m.alertContactedAt ? undefined : new Date().toISOString(),
      };
      return updated;
    });
    if (updated) this.saveAll(next);
    return updated;
  },

  markReminded(id: string): Member | null {
    const all = this.getAll();
    let updated: Member | null = null;
    const next = all.map((m) => {
      if (m.id !== id) return m;
      updated = {
        ...m,
        alertContactedAt: new Date().toISOString(),
      };
      return updated;
    });
    if (updated) this.saveAll(next);
    return updated;
  },

  delete(id: string): void {
    const all = this.getAll();
    this.saveAll(all.filter((m) => m.id !== id));
  },

  reset(): Member[] {
    const seed = getSeedMembers();
    this.saveAll(seed);
    return seed;
  },
};
