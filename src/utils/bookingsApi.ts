import { supabase } from './supabaseClient';
import type { ServiceBooking } from '../types';

type BookingRow = {
  id: string;
  service_tile: string;
  resident_email: string;
  resident_name: string;
  phone: string;
  address: string;
  materials: string;
  slot1: string;
  slot2: string;
  confirmed_slot: string | null;
  recurring_schedule: string | null;
  status: string;
  payment_status: string;
  amount: number;
  prior_notice: string | null;
  created_at: string;
};

function toRow(b: ServiceBooking): BookingRow {
  return {
    id: b.id,
    service_tile: b.serviceTile,
    resident_email: b.residentEmail,
    resident_name: b.residentName,
    phone: b.phone,
    address: b.address,
    materials: b.materials,
    slot1: b.slot1,
    slot2: b.slot2,
    confirmed_slot: b.confirmedSlot ?? null,
    recurring_schedule: b.recurringSchedule ?? null,
    status: b.status,
    payment_status: b.paymentStatus,
    amount: b.amount,
    prior_notice: b.priorNotice ?? null,
    created_at: b.createdAt,
  };
}

function fromRow(r: BookingRow): ServiceBooking {
  return {
    id: r.id,
    serviceTile: r.service_tile as ServiceBooking['serviceTile'],
    residentEmail: r.resident_email,
    residentName: r.resident_name,
    phone: r.phone,
    address: r.address,
    materials: r.materials,
    slot1: r.slot1,
    slot2: r.slot2,
    confirmedSlot: r.confirmed_slot ?? undefined,
    recurringSchedule: r.recurring_schedule ?? undefined,
    status: r.status as ServiceBooking['status'],
    paymentStatus: r.payment_status as ServiceBooking['paymentStatus'],
    amount: Number(r.amount),
    priorNotice: r.prior_notice ?? undefined,
    createdAt: r.created_at,
  };
}

export async function insertBooking(b: ServiceBooking): Promise<boolean> {
  const { error } = await supabase.from('bookings').insert(toRow(b));
  if (error) {
    console.error('Supabase booking insert failed:', error.message);
    return false;
  }
  return true;
}

export async function fetchBookings(): Promise<ServiceBooking[]> {
  const { data, error } = await supabase.from('bookings').select('*').limit(500);
  if (error) {
    console.error('Supabase booking fetch failed:', error.message);
    return [];
  }
  return (data as BookingRow[]).map(fromRow);
}

export async function updateBooking(
  id: string,
  changes: Partial<
    Pick<ServiceBooking, 'status' | 'paymentStatus' | 'confirmedSlot' | 'priorNotice'>
  >
): Promise<boolean> {
  const row: Record<string, string> = {};
  if (changes.status !== undefined) row.status = changes.status;
  if (changes.paymentStatus !== undefined) row.payment_status = changes.paymentStatus;
  if (changes.confirmedSlot !== undefined) row.confirmed_slot = changes.confirmedSlot;
  if (changes.priorNotice !== undefined) row.prior_notice = changes.priorNotice;

  const { error } = await supabase.from('bookings').update(row).eq('id', id);
  if (error) {
    console.error('Supabase booking update failed:', error.message);
    return false;
  }
  return true;
}