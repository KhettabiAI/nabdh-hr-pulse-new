import { supabase } from '@/utils/supabase';
import type { OrgHealthScore, TurnoverRiskAlert } from '@/types/database';

export async function getLatestHealthScore(): Promise<OrgHealthScore | null> {
  const { data, error } = await supabase
    .from('org_health_scores')
    .select('*')
    .order('recorded_date', { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function getHealthHistory(days = 30): Promise<OrgHealthScore[]> {
  const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
  const { data, error } = await supabase
    .from('org_health_scores')
    .select('*')
    .gte('recorded_date', since)
    .order('recorded_date');
  if (error) throw error;
  return data ?? [];
}

export async function getTurnoverRisks(): Promise<TurnoverRiskAlert[]> {
  const { data, error } = await supabase
    .from('turnover_risk_alerts')
    .select(`*, employees(full_name, emp_no, title, departments(name))`)
    .eq('is_resolved', false)
    .order('risk_score', { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function resolveRiskAlert(alertId: string): Promise<void> {
  const { error } = await supabase
    .from('turnover_risk_alerts')
    .update({ is_resolved: true })
    .eq('id', alertId);
  if (error) throw error;
}
