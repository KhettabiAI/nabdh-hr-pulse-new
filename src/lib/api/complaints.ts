import { supabase } from '@/utils/supabase';
import type { Complaint } from '@/types/database';

export async function getComplaints(): Promise<Complaint[]> {
  const { data, error } = await supabase
    .from('complaints')
    .select(`*, departments(name), employees(full_name)`)
    .order('submitted_at', { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function submitComplaint(payload: {
  subject: string;
  type: Complaint['type'];
  priority: Complaint['priority'];
  description: string;
  department_id?: string;
  is_anonymous: boolean;
  submitter_id?: string;
}): Promise<Complaint> {
  const { data, error } = await supabase
    .from('complaints')
    .insert(payload)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function updateComplaintStatus(
  complaintId: string,
  status: Complaint['status'],
  resolution?: string
): Promise<void> {
  const { error } = await supabase
    .from('complaints')
    .update({ status, resolution: resolution ?? null, closed_at: status === 'مغلقة' ? new Date().toISOString() : null })
    .eq('id', complaintId);
  if (error) throw error;
}
