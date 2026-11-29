import { supabase } from '@/utils/supabase';
import type { Job, Candidate } from '@/types/database';

export async function getJobs(): Promise<Job[]> {
  const { data, error } = await supabase
    .from('jobs')
    .select(`*, departments(name, color)`)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function getCandidatesForJob(jobId: string): Promise<Candidate[]> {
  const { data, error } = await supabase
    .from('candidates')
    .select('*')
    .eq('job_id', jobId)
    .order('match_score', { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function getAllCandidates(): Promise<Candidate[]> {
  const { data, error } = await supabase
    .from('candidates')
    .select('*')
    .order('applied_at', { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function updateCandidateStage(
  candidateId: string,
  stage: Candidate['stage']
): Promise<void> {
  const { error } = await supabase
    .from('candidates')
    .update({ stage })
    .eq('id', candidateId);
  if (error) throw error;
}

export async function createJob(
  payload: Omit<Job, 'id' | 'tenant_id' | 'created_at' | 'applications_count'>
): Promise<Job> {
  const { data, error } = await supabase
    .from('jobs')
    .insert(payload)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function updateJobStatus(jobId: string, status: Job['status']): Promise<void> {
  const { error } = await supabase
    .from('jobs')
    .update({ status })
    .eq('id', jobId);
  if (error) throw error;
}
