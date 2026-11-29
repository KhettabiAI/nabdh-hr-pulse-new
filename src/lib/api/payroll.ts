import { supabase } from '@/utils/supabase';
import type { PayrollRun, PayrollItem } from '@/types/database';

/** Get payroll run for a specific month/year, or latest */
export async function getPayrollRun(
  year: number,
  month: number
): Promise<PayrollRun | null> {
  const { data, error } = await supabase
    .from('payroll_runs')
    .select('*')
    .eq('year', year)
    .eq('month', month)
    .maybeSingle();
  if (error) throw error;
  return data;
}

/** Get all payroll runs (history) */
export async function getPayrollHistory(): Promise<PayrollRun[]> {
  const { data, error } = await supabase
    .from('payroll_runs')
    .select('*')
    .order('year', { ascending: false })
    .order('month', { ascending: false })
    .limit(12);
  if (error) throw error;
  return data ?? [];
}

/** Get payroll items for a run */
export async function getPayrollItems(runId: string): Promise<PayrollItem[]> {
  const { data, error } = await supabase
    .from('payroll_items')
    .select(`*, employees(id, full_name, emp_no, department_id, departments(name, color))`)
    .eq('payroll_run_id', runId)
    .order('employees(emp_no)');
  if (error) throw error;
  return data ?? [];
}

/** Approve a payroll run */
export async function approvePayrollRun(runId: string): Promise<void> {
  const { error } = await supabase
    .from('payroll_runs')
    .update({ status: 'approved', approved_at: new Date().toISOString() })
    .eq('id', runId);
  if (error) throw error;
}

/** Get employee's payroll items (for employee self-service view) */
export async function getMyPayslips(employeeId: string): Promise<PayrollItem[]> {
  const { data, error } = await supabase
    .from('payroll_items')
    .select(`*, payroll_runs(month, year, status)`)
    .eq('employee_id', employeeId)
    .order('created_at', { ascending: false })
    .limit(12);
  if (error) throw error;
  return data ?? [];
}
