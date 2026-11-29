export type ReqType = "leave" | "advance" | "certificate" | "data" | "sick";
export type ReqStatus = "pending" | "review" | "approved" | "rejected";

export const reqTypeMeta: Record<ReqType, { label: string; icon: string; color: string; bg: string }> = {
  leave: { label: "طلب إجازة", icon: "🌴", color: "#00C2BA", bg: "bg-teal-50" },
  advance: { label: "طلب سلفة", icon: "💰", color: "#F7B731", bg: "bg-amber-50" },
  certificate: { label: "شهادة عمل", icon: "📄", color: "#3B82F6", bg: "bg-blue-50" },
  data: { label: "تحديث بيانات", icon: "✏️", color: "#A855F7", bg: "bg-purple-50" },
  sick: { label: "إجازة مرضية", icon: "💊", color: "#F43F5E", bg: "bg-rose-50" },
};

export const statusMeta: Record<ReqStatus, { label: string; cls: string }> = {
  pending: { label: "معلق", cls: "bg-amber-100 text-amber-700 border-amber-200" },
  review: { label: "قيد المراجعة", cls: "bg-blue-100 text-blue-700 border-blue-200" },
  approved: { label: "مقبول", cls: "bg-emerald-100 text-emerald-700 border-emerald-200" },
  rejected: { label: "مرفوض", cls: "bg-rose-100 text-rose-700 border-rose-200" },
};

export type Request = {
  id: string;
  type: ReqType;
  submittedAt: string;
  details: string;
  status: ReqStatus;
  currentStage: string;
  employee: string;
  employeeTitle: string;
  comments: { author: string; text: string; at: string }[];
};

export const MY_REQUESTS: Request[] = [
  { id: "REQ-1042", type: "leave", submittedAt: "01/06/2026", details: "إجازة سنوية — 5 أيام", status: "review", currentStage: "مدير القسم", employee: "أحمد بن علي", employeeTitle: "مدير الموارد البشرية", comments: [{ author: "أحمد بن علي", text: "للسفر العائلي", at: "01/06" }] },
  { id: "REQ-1038", type: "advance", submittedAt: "28/05/2026", details: "30,000 دج — 3 أقساط", status: "approved", currentStage: "مكتملة", employee: "أحمد بن علي", employeeTitle: "مدير الموارد البشرية", comments: [] },
  { id: "REQ-1031", type: "certificate", submittedAt: "20/05/2026", details: "شهادة عمل — بالعربية", status: "approved", currentStage: "مكتملة", employee: "أحمد بن علي", employeeTitle: "مدير الموارد البشرية", comments: [] },
  { id: "REQ-1025", type: "sick", submittedAt: "12/05/2026", details: "إجازة مرضية — يومان", status: "approved", currentStage: "مكتملة", employee: "أحمد بن علي", employeeTitle: "مدير الموارد البشرية", comments: [] },
  { id: "REQ-1019", type: "data", submittedAt: "05/05/2026", details: "تحديث رقم الهاتف", status: "rejected", currentStage: "مرفوضة", employee: "أحمد بن علي", employeeTitle: "مدير الموارد البشرية", comments: [{ author: "مدير الموارد البشرية", text: "يرجى تقديم وثيقة إثبات", at: "06/05" }] },
];

export const TEAM_REQUESTS: Request[] = [
  { id: "REQ-1051", type: "leave", submittedAt: "02/06/2026", details: "إجازة سنوية — 7 أيام", status: "pending", currentStage: "مدير القسم", employee: "سارة معروف", employeeTitle: "محاسبة أولى", comments: [] },
  { id: "REQ-1050", type: "advance", submittedAt: "02/06/2026", details: "20,000 دج — قسطان", status: "pending", currentStage: "مدير القسم", employee: "كريم حداد", employeeTitle: "مشرف إنتاج", comments: [] },
  { id: "REQ-1049", type: "sick", submittedAt: "01/06/2026", details: "إجازة مرضية — 3 أيام", status: "pending", currentStage: "مدير القسم", employee: "رياض لعمري", employeeTitle: "عامل إنتاج", comments: [] },
  { id: "REQ-1047", type: "certificate", submittedAt: "30/05/2026", details: "شهادة راتب — بالفرنسية", status: "pending", currentStage: "مدير القسم", employee: "أمينة طاهر", employeeTitle: "مهندسة جودة", comments: [] },
];

export const APPROVAL_STAGES = [
  { key: "employee", label: "الموظف", who: "أحمد بن علي" },
  { key: "manager", label: "مدير القسم", who: "رياض مختاري" },
  { key: "hr", label: "مدير الموارد البشرية", who: "نوال بن صالح" },
  { key: "exec", label: "الإدارة العليا", who: "مدير عام" },
];
