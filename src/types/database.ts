// Row types matching the DB schema exactly
export type Tenant = { id: string; name: string; owner_name: string; owner_email: string; plan: 'Basic' | 'Pro' | 'Enterprise'; status: 'active' | 'pending_payment' | 'suspended' | 'cancelled'; employee_limit: number; logo_url: string | null; city: string | null; address: string | null; phone: string | null; website: string | null; tax_id: string | null; created_at: string; updated_at: string; }

export type UserProfile = { id: string; tenant_id: string | null; full_name: string; email: string; role: 'admin' | 'ceo' | 'hr' | 'employee' | 'manager'; avatar_url: string | null; is_active: boolean; last_login: string | null; created_at: string; updated_at: string; }

export type Department = { id: string; tenant_id: string; name: string; color: string; manager_id: string | null; parent_id: string | null; created_at: string; }

export type Employee = { id: string; tenant_id: string; user_id: string | null; emp_no: string; full_name: string; title: string; department_id: string | null; manager_id: string | null; contract_type: 'دائم' | 'مؤقت' | 'متدرب'; status: 'active' | 'leave' | 'suspended' | 'terminated'; hire_date: string; termination_date: string | null; termination_reason: string | null; gender: 'ذكر' | 'أنثى' | null; dob: string | null; national_id: string | null; marital_status: string | null; address: string | null; city: string | null; phone: string | null; email: string | null; personal_email: string | null; emergency_name: string | null; emergency_phone: string | null; emergency_relation: string | null; base_salary: number; created_at: string; updated_at: string; departments?: Department; }

export type EmployeeDocument = { id: string; employee_id: string; tenant_id: string; doc_type: string; file_name: string; file_url: string; uploaded_by: string | null; uploaded_at: string; }

export type PayrollRun = { id: string; tenant_id: string; month: number; year: number; status: 'calculating' | 'calculated' | 'reviewed' | 'approved' | 'paid'; total_gross: number | null; total_net: number | null; employee_count: number | null; approved_by: string | null; approved_at: string | null; paid_at: string | null; created_at: string; }

export type PayrollItem = { id: string; payroll_run_id: string; employee_id: string; tenant_id: string; base_salary: number; housing_allowance: number; transport_allowance: number; responsibility_bonus: number; productivity_bonus: number; overtime_hours: number; overtime_pay: number; other_earnings: number; total_gross: number; irg_tax: number; social_security: number; cacobath: number; salary_advance: number; other_deductions: number; total_deductions: number; net_salary: number; status: 'calculated' | 'reviewed' | 'approved' | 'error'; notes: string | null; created_at: string; employees?: Employee; }

export type AttendanceRecord = { id: string; employee_id: string; tenant_id: string; record_date: string; status: 'P' | 'A' | 'L' | 'T' | 'H'; check_in: string | null; check_out: string | null; late_minutes: number; note: string | null; recorded_by: string | null; created_at: string; employees?: Employee; }

export type LeavePolicy = { id: string; tenant_id: string; name: string; leave_type: string; days_per_year: number; carry_over: boolean; requires_doc: boolean; created_at: string; }

export type LeaveBalance = { id: string; employee_id: string; tenant_id: string; leave_type: string; year: number; total_days: number; used_days: number; remaining_days: number; }

export type EmployeeRequest = { id: string; tenant_id: string; employee_id: string; type: 'leave' | 'advance' | 'certificate' | 'data' | 'sick'; details: string; status: 'pending' | 'review' | 'approved' | 'rejected'; current_stage: string; submitted_at: string; resolved_at: string | null; resolved_by: string | null; leave_start: string | null; leave_end: string | null; leave_days: number | null; advance_amount: number | null; advance_installments: number | null; created_at: string; employees?: Employee; }

export type RequestComment = { id: string; request_id: string; author_id: string; author_name: string; text: string; created_at: string; }

export type PerformanceCycle = { id: string; tenant_id: string; title: string; period: string; status: 'upcoming' | 'active' | 'completed'; starts_at: string; ends_at: string; completion: number; created_at: string; }

export type PerformanceReview = { id: string; tenant_id: string; cycle_id: string; employee_id: string; reviewer_id: string | null; status: 'draft' | 'in_review' | 'completed'; overall_score: number | null; productivity: number | null; quality: number | null; commitment: number | null; satisfaction: number | null; strengths: string | null; improvements: string | null; reviewer_notes: string | null; submitted_at: string | null; created_at: string; employees?: Employee; }

export type PerformanceGoal = { id: string; tenant_id: string; employee_id: string; cycle_id: string | null; title: string; description: string | null; target_value: string | null; unit: string | null; current_value: string | null; progress: number; status: 'active' | 'completed' | 'cancelled'; due_date: string | null; created_at: string; }

export type Job = { id: string; tenant_id: string; department_id: string | null; title: string; location: string; status: 'active' | 'paused' | 'closed'; description: string | null; salary_min: number | null; salary_max: number | null; experience_years: number; education: string | null; skills: string[] | null; posted_at: string; deadline: string | null; applications_count: number; created_by: string | null; created_at: string; departments?: Department; }

export type Candidate = { id: string; job_id: string; tenant_id: string; full_name: string; email: string; phone: string | null; city: string | null; applied_at: string; experience_years: number; stage: 'new' | 'review' | 'interview' | 'offer' | 'hired' | 'rejected'; match_score: number | null; score_skills: number | null; score_experience: number | null; score_education: number | null; score_soft: number | null; ai_recommendation: string | null; top_skills: string[] | null; strengths: string[] | null; gaps: string[] | null; summary: string | null; resume_url: string | null; notes: string[] | null; created_at: string; updated_at: string; }

export type Complaint = { id: string; tenant_id: string; subject: string; submitter_id: string | null; is_anonymous: boolean; department_id: string | null; type: 'تحرش' | 'خلاف مع مدير' | 'ظروف عمل' | 'رواتب' | 'أخرى'; priority: 'حرجة' | 'عالية' | 'متوسطة' | 'منخفضة'; status: 'جديدة' | 'قيد التحقيق' | 'بانتظار المعلومات' | 'مغلقة' | 'مرفوضة'; description: string; investigator_id: string | null; resolution: string | null; submitted_at: string; closed_at: string | null; created_at: string; employees?: Employee; departments?: Department; }

export type OrgHealthScore = { id: string; tenant_id: string; recorded_date: string; overall_score: number; attendance_score: number | null; performance_score: number | null; satisfaction_score: number | null; turnover_risk: number | null; burnout_risk: number | null; risk_level: 'low' | 'medium' | 'high' | 'critical' | null; ai_summary: string | null; created_at: string; }

export type TurnoverRiskAlert = { id: string; tenant_id: string; employee_id: string; risk_score: number; risk_level: 'low' | 'medium' | 'high' | 'critical'; factors: string[] | null; ai_advice: string | null; is_resolved: boolean; recorded_at: string; employees?: Employee; }

export type Notification = { id: string; tenant_id: string; user_id: string; type: string; title: string; body: string; is_read: boolean; link: string | null; created_at: string; }

// Helper Types
export type AttendanceStatus = 'P' | 'A' | 'L' | 'T' | 'H';
export type EmployeeStatus = 'active' | 'leave' | 'suspended' | 'terminated';
export type ContractType = 'دائم' | 'مؤقت' | 'متدرب';
export type UserRole = 'admin' | 'ceo' | 'hr' | 'employee' | 'manager';
export type RequestType = 'leave' | 'advance' | 'certificate' | 'data' | 'sick';
export type RequestStatus = 'pending' | 'review' | 'approved' | 'rejected';
export type CandidateStage = 'new' | 'review' | 'interview' | 'offer' | 'hired' | 'rejected';
export type JobStatus = 'active' | 'paused' | 'closed';
export type PayrollStatus = 'calculating' | 'calculated' | 'reviewed' | 'approved' | 'paid';
export type ComplaintType = 'تحرش' | 'خلاف مع مدير' | 'ظروف عمل' | 'رواتب' | 'أخرى';
export type ComplaintPriority = 'حرجة' | 'عالية' | 'متوسطة' | 'منخفضة';
export type ComplaintStatus = 'جديدة' | 'قيد التحقيق' | 'بانتظار المعلومات' | 'مغلقة' | 'مرفوضة';
