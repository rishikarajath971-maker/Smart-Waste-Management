import { supabase } from './supabaseClient';

export async function signUpWithSupabase(
  email: string,
  password: string
): Promise<{ id: string | null; error: string | null }> {
  const { data, error } = await supabase.auth.signUp({ email, password });
  if (error) return { id: null, error: error.message };
  if (!data.user) return { id: null, error: 'Sign-up did not return a user.' };
  if (!data.session) {
    return {
      id: null,
      error:
        'Email confirmation is still ON in Supabase. Turn it off under Authentication > Sign In / Providers > Email.',
    };
  }
  return { id: data.user.id, error: null };
}

export async function signInWithSupabase(
  email: string,
  password: string
): Promise<{ ok: boolean; error: string | null }> {
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { ok: false, error: error.message };
  return { ok: true, error: null };
}

export async function signOutSupabase(): Promise<void> {
  await supabase.auth.signOut();
}