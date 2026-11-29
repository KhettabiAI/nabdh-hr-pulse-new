import { supabase } from '@/utils/supabase';
import type { Employee, Department } from '@/types/database';

/** Fetch all employees with their department info */
export async function getEmployees(): Promise<Employee[]> {
  const { data, error } = await supabase
    .from('employees')
    .select(`*, departments(id, name, color)`)
    .neq('status', 'terminated')
    .order('emp_no');
  if (error) throw error;
  return data ?? [];
}

/** Fetch a single employee by id */
export async function getEmployee(id: string): Promise<Employee | null> {
  const { data, error } = await supabase
    .from('employees')
    .select(`*, departments(id, name, color)`)
    .eq('id', id)
    .single();
  if (error) throw error;
  return data;
}

/** Fetch all departments for this tenant */
export async function getDepartments(): Promise<Department[]> {
  const { data, error } = await supabase
    .from('departments')
    .select('*')
    .order('name');
  if (error) throw error;
  return data ?? [];
}

/** Create a new employee */
export async function createEmployee(
  payload: Omit<Employee, 'id' | 'tenant_id' | 'created_at' | 'updated_at'>
): Promise<Employee> {
  // get tenant_id from current user's profile
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error('غير مصرح');

  const { data: profile } = await supabase
    .from('users')
    .select('tenant_id')
    .eq('id', user.id)
    .single();

  const { data, error } = await supabase
    .from('employees')
    .insert({ ...payload, tenant_id: profile?.tenant_id })
    .select()
    .single();
  if (error) throw error;
  return data;
}

/** Update employee status */
export async function updateEmployeeStatus(
  id: string,
  status: Employee['status']
): Promise<void> {
  const { error } = await supabase
    .from('employees')
    .update({ status })
    .eq('id', id);
  if (error) throw error;
}

/** Get employee documents */
export async function getEmployeeDocuments(employeeId: string) {
  const { data, error } = await supabase
    .from('employee_documents')
    .select('*')
    .eq('employee_id', employeeId)
    .order('uploaded_at', { ascending: false });
  if (error) throw error;
  return data ?? [];
}
