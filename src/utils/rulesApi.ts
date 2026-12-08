import { supabase } from './supabaseClient';
import type { PlatformRules } from '../types';

type RulesRow = {
  id: number;
  prohibited_materials: string;
  civic_warnings: string;
  chatbot_allowed_note: string;
};

export async function fetchRules(): Promise<PlatformRules | null> {
  const { data, error } = await supabase
    .from('platform_rules')
    .select('*')
    .eq('id', 1)
    .maybeSingle();
  if (error) {
    console.error('Supabase rules fetch failed:', error.message);
    return null;
  }
  if (!data) return null;
  const r = data as RulesRow;
  return {
    prohibitedMaterials: r.prohibited_materials,
    civicWarnings: r.civic_warnings,
    chatbotAllowedNote: r.chatbot_allowed_note,
  };
}

export async function saveRules(rules: PlatformRules): Promise<boolean> {
  const { error } = await supabase.from('platform_rules').upsert({
    id: 1,
    prohibited_materials: rules.prohibitedMaterials,
    civic_warnings: rules.civicWarnings,
    chatbot_allowed_note: rules.chatbotAllowedNote,
  });
  if (error) {
    console.error('Supabase rules save failed:', error.message);
    return false;
  }
  return true;
}