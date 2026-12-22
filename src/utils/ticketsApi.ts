import { supabase } from './supabaseClient';
import type { ScoreTicket } from '../types';

type TicketRow = {
  id: string;
  staff_email: string;
  staff_name: string;
  completed_count: number;
  auto_score: number;
  reason: string;
  status: string;
  final_score: number | null;
};

function toRow(t: ScoreTicket): TicketRow {
  return {
    id: t.id,
    staff_email: t.staffEmail,
    staff_name: t.staffName,
    completed_count: t.completedCount,
    auto_score: t.autoScore,
    reason: t.reason,
    status: t.status,
    final_score: t.finalScore ?? null,
  };
}

function fromRow(r: TicketRow): ScoreTicket {
  return {
    id: r.id,
    staffEmail: r.staff_email,
    staffName: r.staff_name,
    completedCount: r.completed_count,
    autoScore: r.auto_score,
    reason: r.reason,
    status: r.status as ScoreTicket['status'],
    finalScore: r.final_score ?? undefined,
  };
}

export async function insertTicket(t: ScoreTicket): Promise<boolean> {
  const { error } = await supabase.from('score_tickets').insert(toRow(t));
  if (error) {
    console.error('Supabase ticket insert failed:', error.message);
    return false;
  }
  return true;
}

export async function fetchTickets(): Promise<ScoreTicket[]> {
  const { data, error } = await supabase.from('score_tickets').select('*').limit(500);
  if (error) {
    console.error('Supabase ticket fetch failed:', error.message);
    return [];
  }
  return (data as TicketRow[]).map(fromRow);
}

export async function updateTicket(
  id: string,
  changes: Partial<Pick<ScoreTicket, 'status' | 'finalScore'>>
): Promise<boolean> {
  const row: Record<string, string | number> = {};
  if (changes.status !== undefined) row.status = changes.status;
  if (changes.finalScore !== undefined) row.final_score = changes.finalScore;

  const { error } = await supabase.from('score_tickets').update(row).eq('id', id);
  if (error) {
    console.error('Supabase ticket update failed:', error.message);
    return false;
  }
  return true;
}