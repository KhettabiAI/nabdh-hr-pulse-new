export type ComplaintType = "تحرش" | "خلاف مع مدير" | "ظروف عمل" | "رواتب" | "أخرى";
export type ComplaintPriority = "حرجة" | "عالية" | "متوسطة" | "منخفضة";
export type ComplaintStatus = "جديدة" | "قيد التحقيق" | "بانتظار المعلومات" | "مغلقة" | "مرفوضة";

export type Complaint = {
  id: string;
  subject: string;
  submitter: string;
  anonymous: boolean;
  department: string;
  type: ComplaintType;
  priority: ComplaintPriority;
  status: ComplaintStatus;
  date: string;
  description: string;
  investigator?: string;
};

export const COMPLAINTS: Complaint[] = [
  { id: "CMP-0015", subject: "تأخر في صرف الرواتب لشهرين متتاليين", submitter: "كريم حداد", anonymous: false, department: "الإنتاج", type: "رواتب", priority: "عالية", status: "قيد التحقيق", date: "04/06/2025", description: "تأخر صرف الراتب أثر على التزاماتي الشهرية." },
  { id: "CMP-0014", subject: "تصرفات غير لائقة من زميل في العمل", submitter: "مجهول", anonymous: true, department: "اللوجستيك", type: "تحرش", priority: "حرجة", status: "قيد التحقيق", date: "03/06/2025", description: "تكرار سلوكيات مزعجة تتطلب تدخلاً فورياً." },
  { id: "CMP-0013", subject: "ضغط عمل مفرط بدون تعويض ساعات إضافية", submitter: "نبيل سعيدي", anonymous: false, department: "الإنتاج", type: "ظروف عمل", priority: "عالية", status: "بانتظار المعلومات", date: "02/06/2025", description: "العمل لساعات إضافية أسبوعياً دون احتسابها." },
  { id: "CMP-0012", subject: "خلاف مع المدير المباشر حول التقييم", submitter: "فاطمة عيساوي", anonymous: false, department: "المحاسبة", type: "خلاف مع مدير", priority: "متوسطة", status: "قيد التحقيق", date: "01/06/2025", description: "التقييم غير عادل ولا يعكس أدائي الفعلي." },
  { id: "CMP-0011", subject: "نقص في معدات السلامة بالمستودع", submitter: "خالد مرابط", anonymous: false, department: "اللوجستيك", type: "ظروف عمل", priority: "حرجة", status: "قيد التحقيق", date: "31/05/2025", description: "غياب معدات الحماية الأساسية يعرض السلامة للخطر." },
  { id: "CMP-0010", subject: "تمييز في فرص الترقية", submitter: "مجهول", anonymous: true, department: "التسويق", type: "أخرى", priority: "عالية", status: "جديدة", date: "30/05/2025", description: "ملاحظة محاباة في قرارات الترقية الأخيرة." },
  { id: "CMP-0009", subject: "خصومات غير مبررة من الراتب", submitter: "رياض لعمري", anonymous: false, department: "الإنتاج", type: "رواتب", priority: "متوسطة", status: "مغلقة", date: "28/05/2025", description: "تم توضيح الخصومات وإرجاع المبلغ." },
  { id: "CMP-0008", subject: "تكييف معطل في مكتب المحاسبة", submitter: "سارة معروف", anonymous: false, department: "المحاسبة", type: "ظروف عمل", priority: "منخفضة", status: "مغلقة", date: "25/05/2025", description: "تم استبدال جهاز التكييف." },
  { id: "CMP-0007", subject: "تعامل سيء من رئيس القسم", submitter: "أمينة طاهر", anonymous: false, department: "الجودة", type: "خلاف مع مدير", priority: "عالية", status: "قيد التحقيق", date: "22/05/2025", description: "أسلوب تواصل عدائي وغير محترم." },
  { id: "CMP-0006", subject: "مضايقات لفظية متكررة", submitter: "مجهول", anonymous: true, department: "الإنتاج", type: "تحرش", priority: "حرجة", status: "بانتظار المعلومات", date: "20/05/2025", description: "تكرار تعليقات غير لائقة في بيئة العمل." },
  { id: "CMP-0005", subject: "اقتراح لتحسين نظام الإجازات", submitter: "ليلى زرقاني", anonymous: false, department: "الموارد البشرية", type: "أخرى", priority: "منخفضة", status: "مغلقة", date: "18/05/2025", description: "تم اعتماد الاقتراح جزئياً." },
  { id: "CMP-0004", subject: "ادعاء كاذب لا أساس له", submitter: "مجهول", anonymous: true, department: "التسويق", type: "أخرى", priority: "منخفضة", status: "مرفوضة", date: "15/05/2025", description: "بعد التحقيق تبين عدم صحة الادعاء." },
  { id: "CMP-0003", subject: "حرمان من التدريب رغم استحقاقه", submitter: "محمد بوعلام", anonymous: false, department: "اللوجستيك", type: "أخرى", priority: "متوسطة", status: "جديدة", date: "12/05/2025", description: "لم يتم ضمي في الدورة التدريبية." },
  { id: "CMP-0002", subject: "إنارة ضعيفة في خط الإنتاج", submitter: "يسمينة بوزيان", anonymous: false, department: "الإنتاج", type: "ظروف عمل", priority: "متوسطة", status: "مغلقة", date: "10/05/2025", description: "تم تركيب إنارة إضافية." },
  { id: "CMP-0001", subject: "تأخير صرف منحة الإنتاجية", submitter: "نوال بن صالح", anonymous: false, department: "التسويق", type: "رواتب", priority: "عالية", status: "مغلقة", date: "05/05/2025", description: "تم الصرف بعد المتابعة." },
];

export const priorityColor: Record<ComplaintPriority, string> = {
  "حرجة": "bg-rose-600 text-white",
  "عالية": "bg-orange-500 text-white",
  "متوسطة": "bg-amber-500 text-white",
  "منخفضة": "bg-slate-400 text-white",
};

export const statusColor: Record<ComplaintStatus, string> = {
  "جديدة": "bg-blue-100 text-blue-700",
  "قيد التحقيق": "bg-amber-100 text-amber-700",
  "بانتظار المعلومات": "bg-purple-100 text-purple-700",
  "مغلقة": "bg-emerald-100 text-emerald-700",
  "مرفوضة": "bg-slate-100 text-slate-600",
};

export const typeColor: Record<ComplaintType, string> = {
  "تحرش": "bg-rose-50 text-rose-700 border-rose-200",
  "خلاف مع مدير": "bg-orange-50 text-orange-700 border-orange-200",
  "ظروف عمل": "bg-blue-50 text-blue-700 border-blue-200",
  "رواتب": "bg-amber-50 text-amber-700 border-amber-200",
  "أخرى": "bg-slate-50 text-slate-700 border-slate-200",
};
