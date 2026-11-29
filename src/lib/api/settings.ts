import { supabase } from '@/utils/supabase';
import type { Tenant, Department, UserProfile } from '@/types/database';

export async function getTenant(): Promise<Tenant | null> {
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;
  const { data: profile } = await supabase
    .from('users').select('tenant_id').eq('id', user.id).single();
  if (!profile?.tenant_id) return null;
  const { data, error } = await supabase
    .from('tenants').select('*').eq('id', profile.tenant_id).single();
  if (error) throw error;
  return data;
}

export async function updateTenant(tenantId: string, updates: Partial<Tenant>): Promise<void> {
  const { error } = await supabase.from('tenants').update(updates).eq('id', tenantId);
  if (error) throw error;
}

export async function getTenantUsers(): Promise<UserProfile[]> {
  const { data, error } = await supabase
    .from('users').select('*').order('full_name');
  if (error) throw error;
  return data ?? [];
}

export async function updateUserRole(userId: string, role: UserProfile['role']): Promise<void> {
  const { error } = await supabase.from('users').update({ role }).eq('id', userId);
  if (error) throw error;
}

export async function createDepartment(name: string, color: string): Promise<Department> {
  const { data: { user } } = await supabase.auth.getUser();
  const { data: profile } = await supabase.from('users').select('tenant_id').eq('id', user!.id).single();
  const { data, error } = await supabase
    .from('departments')
    .insert({ name, color, tenant_id: profile!.tenant_id })
    .select().single();
  if (error) throw error;
  return data;
}

export async function deleteDepartment(id: string): Promise<void> {
  const { error } = await supabase.from('departments').delete().eq('id', id);
  if (error) throw error;
}
