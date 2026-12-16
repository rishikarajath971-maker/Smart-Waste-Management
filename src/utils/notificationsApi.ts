import { supabase } from './supabaseClient';
import type { NotificationItem } from '../types';

type NotificationRow = {
  id: string;
  user_email: string;
  type: string;
  message: string;
  created_at: string;
  read: boolean;
};

function toRow(n: NotificationItem): NotificationRow {
  return {
    id: n.id,
    user_email: n.userEmail,
    type: n.type,
    message: n.message,
    created_at: n.createdAt,
    read: n.read,
  };
}

function fromRow(r: NotificationRow): NotificationItem {
  return {
    id: r.id,
    userEmail: r.user_email,
    type: r.type as NotificationItem['type'],
    message: r.message,
    createdAt: r.created_at,
    read: r.read,
  };
}

export async function insertNotification(n: NotificationItem): Promise<boolean> {
  const { error } = await supabase.from('notifications').insert(toRow(n));
  if (error) {
    console.error('Supabase notification insert failed:', error.message);
    return false;
  }
  return true;
}

// The database only returns the logged-in user's own notifications.
export async function fetchNotifications(): Promise<NotificationItem[]> {
  const { data, error } = await supabase.from('notifications').select('*').limit(200);
  if (error) {
    console.error('Supabase notification fetch failed:', error.message);
    return [];
  }
  return (data as NotificationRow[]).map(fromRow);
}

export async function markNotificationRead(id: string): Promise<boolean> {
  const { data, error } = await supabase
    .from('notifications')
    .update({ read: true })
    .eq('id', id)
    .select();
  if (error) {
    console.error('Supabase notification update failed:', error.message);
    return false;
  }
  console.log('Notification rows updated:', data?.length ?? 0, 'id:', id);
  return (data?.length ?? 0) > 0;
}