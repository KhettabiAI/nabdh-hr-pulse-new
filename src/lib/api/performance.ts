import { supabase } from '@/utils/supabase';
import type { PerformanceCycle, PerformanceReview, PerformanceGoal } from '@/types/database';

export async function getPerformanceCycles(): Promise<PerformanceCycle[]> {
  const { data, error } = await supabase
    .from('performance_cycles')
    .select('*')
    .order('starts_at', { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function getReviewsForCycle(cycleId: string): Promise<PerformanceReview[]> {
  const { data, error } = await supabase
    .from('performance_reviews')
    .select(`*, employees(full_name, emp_no, title, departments(name))`)
    .eq('cycle_id', cycleId)
    .order('created_at');
  if (error) throw error;
  return data ?? [];
}

export async function submitReview(
  reviewId: string,
  scores: Pick<PerformanceReview, 'overall_score' | 'productivity' | 'quality' | 'commitment' | 'satisfaction' | 'strengths' | 'improvements' | 'reviewer_notes'>
): Promise<void> {
  const { error } = await supabase
    .from('performance_reviews')
    .update({ ...scores, status: 'completed', submitted_at: new Date().toISOString() })
    .eq('id', reviewId);
  if (error) throw error;
}

export async function getGoalsForEmployee(employeeId: string): Promise<PerformanceGoal[]> {
  const { data, error } = await supabase
    .from('performance_goals')
    .select('*')
    .eq('employee_id', employeeId)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data ?? [];
}
