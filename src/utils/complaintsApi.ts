import { supabase } from './supabaseClient';
import type { Complaint } from '../types';

type ComplaintRow = {
  id: string;
  author_email: string;
  author_role: string;
  name: string;
  phone: string;
  address: string;
  subject: string;
  description: string;
  photo_data_url: string | null;
  status: string;
  assigned_to_email: string | null;
  staff_reply: string | null;
  created_at: string;
};

function toRow(c: Complaint): ComplaintRow {
  return {
    id: c.id,
    author_email: c.authorEmail,
    author_role: c.authorRole,
    name: c.name,
    phone: c.phone,
    address: c.address,
    subject: c.subject,
    description: c.description,
    photo_data_url: c.photoDataUrl ?? null,
    status: c.status,
    assigned_to_email: c.assignedToEmail ?? null,
    staff_reply: c.staffReply ?? null,
    created_at: c.createdAt,
  };
}

function fromRow(r: ComplaintRow): Complaint {
  return {
    id: r.id,
    authorEmail: r.author_email,
    authorRole: r.author_role as Complaint['authorRole'],
    name: r.name,
    phone: r.phone,
    address: r.address,
    subject: r.subject,
    description: r.description,
    photoDataUrl: r.photo_data_url ?? undefined,
    status: r.status as Complaint['status'],
    assignedToEmail: r.assigned_to_email ?? undefined,
    staffReply: r.staff_reply ?? undefined,
    createdAt: r.created_at,
  };
}

export async function insertComplaint(c: Complaint): Promise<boolean> {
  const { error } = await supabase.from('complaints').insert(toRow(c));
  if (error) {
    console.error('Supabase insert failed:', error.message);
    return false;
  }
  return true;
}

export async function fetchComplaints(): Promise<Complaint[]> {
  const { data, error } = await supabase.from('complaints').select('*').limit(500);
  if (error) {
    console.error('Supabase fetch failed:', error.message);
    return [];
  }
  return (data as ComplaintRow[]).map(fromRow);
}

export async function updateComplaint(
  id: string,
  changes: Partial<Pick<Complaint, 'status' | 'assignedToEmail' | 'staffReply'>>
): Promise<boolean> {
  const row: Record<string, string | null> = {};
  if (changes.status !== undefined) row.status = changes.status;
  if (changes.assignedToEmail !== undefined) row.assigned_to_email = changes.assignedToEmail;
  if (changes.staffReply !== undefined) row.staff_reply = changes.staffReply;

  const { error } = await supabase.from('complaints').update(row).eq('id', id);
  if (error) {
    console.error('Supabase update failed:', error.message);
    return false;
  }
  return true;
}