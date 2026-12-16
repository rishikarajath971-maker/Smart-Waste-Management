import { supabase } from './supabaseClient';
import type { UserAccount } from '../types';

type UserRow = {
  id: string;
  account_number: string;
  role: string;
  email: string;
  name: string;
  calling_name: string | null;
  phone: string | null;
  address: string | null;
  ward_number: string | null;
  assigned_driver_name: string | null;
  assigned_driver_email: string | null;
  assigned_ward: string | null;
  gps_active: boolean | null;
  gps_lat: number | null;
  gps_lng: number | null;
  gps_accuracy: number | null;
  gps_updated_at: string | null;
  vehicle_number: string | null;
  resident_lat: number | null;
  resident_lng: number | null;
  resident_location_updated_at: string | null;
  approved: boolean | null;
  civic_grade: number | null;
  grade_count: number | null;
  community_name: string | null;
  service_areas: string | null;
  activities: string | null;
  service_type: string | null;
  partner_category: string | null;
  partner_upi_id: string | null;
};

// The password is deliberately NOT sent to the database.
function toRow(u: UserAccount): UserRow {
  return {
    id: u.id,
    account_number: u.accountNumber,
    role: u.role,
    email: u.email,
    name: u.name,
    calling_name: u.callingName ?? null,
    phone: u.phone ?? null,
    address: u.address ?? null,
    ward_number: u.wardNumber ?? null,
    assigned_driver_name: u.assignedDriverName ?? null,
    assigned_driver_email: u.assignedDriverEmail ?? null,
    assigned_ward: u.assignedWard ?? null,
    gps_active: u.gpsActive ?? null,
    gps_lat: u.gpsLat ?? null,
    gps_lng: u.gpsLng ?? null,
    gps_accuracy: u.gpsAccuracy ?? null,
    gps_updated_at: u.gpsUpdatedAt ?? null,
    vehicle_number: u.vehicleNumber ?? null,
    resident_lat: u.residentLat ?? null,
    resident_lng: u.residentLng ?? null,
    resident_location_updated_at: u.residentLocationUpdatedAt ?? null,
    approved: u.approved,
    civic_grade: u.civicGrade ?? null,
    grade_count: u.gradeCount ?? null,
    community_name: u.communityName ?? null,
    service_areas: u.serviceAreas ?? null,
    activities: u.activities ?? null,
    service_type: u.serviceType ?? null,
    partner_category: u.partnerCategory ?? null,
    partner_upi_id: u.partnerUpiId ?? null,
  };
}

function fromRow(r: UserRow): UserAccount {
  return {
    id: r.id,
    accountNumber: r.account_number,
    role: r.role as UserAccount['role'],
    email: r.email,
    password: '',
    name: r.name,
    callingName: r.calling_name ?? undefined,
    phone: r.phone ?? '',
    address: r.address ?? '',
    wardNumber: r.ward_number ?? undefined,
    assignedDriverName: r.assigned_driver_name ?? undefined,
    assignedDriverEmail: r.assigned_driver_email ?? undefined,
    assignedWard: r.assigned_ward ?? undefined,
    gpsActive: r.gps_active ?? undefined,
    gpsLat: r.gps_lat ?? undefined,
    gpsLng: r.gps_lng ?? undefined,
    gpsAccuracy: r.gps_accuracy ?? undefined,
    gpsUpdatedAt: r.gps_updated_at ?? undefined,
    vehicleNumber: r.vehicle_number ?? undefined,
    residentLat: r.resident_lat ?? undefined,
    residentLng: r.resident_lng ?? undefined,
    residentLocationUpdatedAt: r.resident_location_updated_at ?? undefined,
    approved: r.approved ?? false,
    civicGrade: r.civic_grade ?? undefined,
    gradeCount: r.grade_count ?? undefined,
    communityName: r.community_name ?? undefined,
    serviceAreas: r.service_areas ?? undefined,
    activities: r.activities ?? undefined,
    serviceType: r.service_type as UserAccount['serviceType'],
    partnerCategory: r.partner_category as UserAccount['partnerCategory'],
    partnerUpiId: r.partner_upi_id ?? undefined,
  };
}

export async function insertUserProfile(u: UserAccount): Promise<boolean> {
  const { error } = await supabase.from('users').insert(toRow(u));
  if (error) {
    console.error('Supabase user insert failed:', error.message);
    return false;
  }
  return true;
}

export async function updateUserProfile(u: UserAccount): Promise<boolean> {
  const { error } = await supabase.from('users').update(toRow(u)).eq('id', u.id);
  if (error) {
    console.error('Supabase user update failed:', error.message);
    return false;
  }
  return true;
}

export async function fetchUserProfiles(): Promise<UserAccount[]> {
  const { data, error } = await supabase.from('users').select('*').limit(1000);
  if (error) {
    console.error('Supabase user fetch failed:', error.message);
    return [];
  }
  return (data as UserRow[]).map(fromRow);
}

export async function fetchProfileByEmail(email: string): Promise<UserAccount | null> {
  const { data, error } = await supabase
    .from('users')
    .select('*')
    .eq('email', email.trim().toLowerCase())
    .maybeSingle();
  if (error) {
    console.error('Supabase profile fetch failed:', error.message);
    return null;
  }
  if (!data) return null;
  return fromRow(data as UserRow);
}