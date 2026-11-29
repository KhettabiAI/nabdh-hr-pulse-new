import { supabase } from '@/utils/supabase';
import type { EmployeeRequest, RequestComment } from '@/types/database';

/** Get current employee's requests */
export async function getMyRequests(employeeId: string): Promise<EmployeeRequest[]> {
  const { data, error } = await supabase
    .from('employee_requests')
    .select('*')
    .eq('employee_id', employeeId)
    .order('submitted_at', { ascending: false });
  if (error) throw error;
  return data ?? [];
}

/** Get team/all requests (HR/manager view) */
export async function getTeamRequests(): Promise<EmployeeRequest[]> {
  const { data, error } = await supabase
    .from('employee_requests')
    .select(`*, employees(full_name, title, emp_no)`)
    .order('submitted_at', { ascending: false });
  if (error) throw error;
  return data ?? [];
}

/** Submit a new request */
export async function submitRequest(
  employeeId: string,
  payload: {
    type: EmployeeRequest['type'];
    details: string;
    leave_start?: string;
    leave_end?: string;
    leave_days?: number;
    advance_amount?: number;
    advance_installments?: number;
  }
): Promise<EmployeeRequest> {
  const { data, error } = await supabase
    .from('employee_requests')
    .insert({ employee_id: employeeId, ...payload })
    .select()
    .single();
  if (error) throw error;
  return data;
}

/** Update request status */
export async function updateRequestStatus(
  requestId: string,
  status: EmployeeRequest['status'],
  stage?: string
): Promise<void> {
  const { error } = await supabase
    .from('employee_requests')
    .update({ status, current_stage: stage ?? undefined })
    .eq('id', requestId);
  if (error) throw error;
}

/** Add a comment to a request */
export async function addRequestComment(
  requestId: string,
  authorId: string,
  authorName: string,
  text: string
): Promise<RequestComment> {
  const { data, error } = await supabase
    .from('request_comments')
    .insert({ request_id: requestId, author_id: authorId, author_name: authorName, text })
    .select()
    .single();
  if (error) throw error;
  return data;
}

/** Get comments for a request */
export async function getRequestComments(requestId: string): Promise<RequestComment[]> {
  const { data, error } = await supabase
    .from('request_comments')
    .select('*')
    .eq('request_id', requestId)
    .order('created_at');
  if (error) throw error;
  return data ?? [];
}
