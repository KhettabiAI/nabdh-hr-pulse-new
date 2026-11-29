import { supabase } from '@/utils/supabase';
import type { AttendanceRecord } from '@/types/database';

/** Get attendance records for a specific month/year */
export async function getMonthlyAttendance(
  year: number,
  month: number
): Promise<AttendanceRecord[]> {
  const startDate = `${year}-${String(month).padStart(2,'0')}-01`;
  const endDate = new Date(year, month, 0).toISOString().slice(0, 10);

  const { data, error } = await supabase
    .from('attendance_records')
    .select(`*, employees(id, full_name, emp_no, department_id, departments(name, color))`)
    .gte('record_date', startDate)
    .lte('record_date', endDate)
    .order('record_date');
  if (error) throw error;
  return data ?? [];
}

/** Get attendance for a single employee */
export async function getEmployeeAttendance(
  employeeId: string,
  year: number,
  month: number
): Promise<AttendanceRecord[]> {
  const startDate = `${year}-${String(month).padStart(2,'0')}-01`;
  const endDate = new Date(year, month, 0).toISOString().slice(0, 10);

  const { data, error } = await supabase
    .from('attendance_records')
    .select('*')
    .eq('employee_id', employeeId)
    .gte('record_date', startDate)
    .lte('record_date', endDate)
    .order('record_date');
  if (error) throw error;
  return data ?? [];
}

/** Record manual attendance */
export async function recordAttendance(
  employeeId: string,
  date: string,
  status: AttendanceRecord['status'],
  checkIn?: string,
  checkOut?: string,
  note?: string
): Promise<void> {
  const { error } = await supabase
    .from('attendance_records')
    .upsert({
      employee_id: employeeId,
      record_date: date,
      status,
      check_in: checkIn ?? null,
      check_out: checkOut ?? null,
      note: note ?? null,
    }, { onConflict: 'employee_id,record_date' });
  if (error) throw error;
}

/** Get daily summary stats for dashboard */
export async function getDailyAttendanceSummary(date: string) {
  const { data, error } = await supabase
    .from('attendance_records')
    .select('status')
    .eq('record_date', date);
  if (error) throw error;

  const records = data ?? [];
  return {
    present: records.filter(r => r.status === 'P').length,
    absent: records.filter(r => r.status === 'A').length,
    late: records.filter(r => r.status === 'T').length,
    leave: records.filter(r => r.status === 'L').length,
    half: records.filter(r => r.status === 'H').length,
  };
}
