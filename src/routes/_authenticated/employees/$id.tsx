import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight, Edit, MessageSquare, MoreHorizontal, Phone, Mail, MapPin, Calendar,
  FileText, Award, Briefcase, Clock, User as UserIcon, Upload, Eye,
  CheckCircle2, AlertTriangle, XCircle,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { statusMap, initials, formatDZD } from "@/lib/employees-mock";
import { getEmployee } from "@/lib/api/employees";
import type { Employee } from "@/types/database";
import { useEffect, useState } from "react";
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Area, AreaChart,
} from "recharts";

export const Route = createFileRoute("/_authenticated/employees/$id")({
  head: () => ({ meta: [{ title: "ملف الموظف — NUMID-HR" }] }),
  component: EmployeeProfile,
});

function EmployeeProfile() {
  const { id } = Route.useParams();
  const [emp, setEmp] = useState<Employee | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getEmployee(id).then(setEmp).catch(() => {}).finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="flex items-center justify-center h-64"><div className="h-8 w-8 rounded-full border-4 border-[#00C2BA] border-t-transparent animate-spin" /></div>;
  if (!emp) return <div>الموظف غير موجود</div>;

  const st = statusMap[emp.status as keyof typeof statusMap] ?? statusMap.active;
  const deptColor = emp.departments?.color ?? '#00C2BA';
  const deptName = emp.departments?.name ?? 'بدون قسم';

  return (
    <div className="space-y-6">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm">
        <Link to="/employees" className="text-slate-500 hover:text-teal-600 flex items-center gap-1">
          <ArrowRight size={14} /> العودة للموظفين
        </Link>
      </div>

      {/* Header card */}
      <Card className="rounded-2xl overflow-hidden border border-slate-200 shadow-sm">
        <div className="h-32 relative bg-gradient-to-br from-[#0F1E38] via-[#1A2D50] to-[#0F1E38]">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(0,194,186,0.25),transparent_50%)]" />
        </div>
        <div className="px-6 pb-6 -mt-14 relative">
          <div className="flex flex-col md:flex-row md:items-end gap-4">
            <div className="w-28 h-28 rounded-3xl flex items-center justify-center text-white text-4xl font-extrabold shadow-xl border-4 border-white"
              style={{ background: deptColor }}>
              {initials(emp.full_name)}
            </div>
            <div className="flex-1 md:pb-2">
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-extrabold text-slate-900">{emp.full_name}</h1>
                <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full ${st.bg}`}>
                  <span className="w-1.5 h-1.5 rounded-full" style={{ background: st.dot }} />
                  <span className={`text-xs font-semibold ${st.text}`}>{st.label}</span>
                </div>
              </div>
              <p className="text-slate-600 mt-1">{emp.title} — {deptName}</p>
              <div className="flex flex-wrap items-center gap-4 mt-2 text-xs text-slate-500">
                <span className="flex items-center gap-1"><Briefcase size={13} /> {emp.emp_no}</span>
                <span className="flex items-center gap-1"><Calendar size={13} /> انضم في {new Date(emp.hire_date).toLocaleDateString('ar-DZ')}</span>
                <span className="flex items-center gap-1"><Mail size={13} /> {emp.email}</span>
              </div>
            </div>
            <div className="flex gap-2 md:pb-2">
              <Button className="bg-[#0F1E38] hover:bg-[#1A2D50]"><Edit size={15} /> تعديل</Button>
              <Button variant="outline"><MessageSquare size={15} /> إرسال رسالة</Button>
              <Button variant="outline" size="icon"><MoreHorizontal size={16} /></Button>
            </div>
          </div>
        </div>
      </Card>

      {/* Tabs */}
      <Tabs defaultValue="personal" dir="rtl">
        <TabsList className="bg-white border border-slate-200 rounded-xl p-1 h-auto shadow-sm flex flex-wrap">
          {[
            { v: "personal", l: "المعلومات الشخصية", i: UserIcon },
            { v: "career", l: "المسار الوظيفي", i: Briefcase },
            { v: "docs", l: "الوثائق", i: FileText },
            { v: "salary", l: "الرواتب", i: Award },
            { v: "perf", l: "الأداء والتقييمات", i: Award },
            { v: "att", l: "الحضور والغياب", i: Clock },
          ].map((t) => (
            <TabsTrigger key={t.v} value={t.v}
              className="rounded-lg px-3 py-2 text-xs sm:text-sm font-semibold flex items-center gap-1.5 data-[state=active]:bg-[#0F1E38] data-[state=active]:text-white">
              <t.i size={14} /> {t.l}
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value="personal" className="mt-5"><PersonalTab emp={emp} /></TabsContent>
        <TabsContent value="career" className="mt-5"><CareerTab emp={emp} /></TabsContent>
        <TabsContent value="docs" className="mt-5"><DocsTab /></TabsContent>
        <TabsContent value="salary" className="mt-5"><SalaryTab emp={emp} /></TabsContent>
        <TabsContent value="perf" className="mt-5"><PerformanceTab /></TabsContent>
        <TabsContent value="att" className="mt-5"><AttendanceTab /></TabsContent>
      </Tabs>
    </div>
  );
}

// ============= PERSONAL =============
function PersonalTab({ emp }: { emp: Employee }) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
      <Card className="lg:col-span-2 rounded-2xl p-6 border border-slate-200">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-slate-900">المعلومات الشخصية</h3>
          <Button size="sm" variant="outline"><Edit size={14} /> تعديل</Button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-4">
          <Info label="الاسم الكامل" value={emp.full_name} />
          <Info label="رقم الموظف" value={emp.emp_no} />
          <Info label="تاريخ الميلاد" value={emp.dob ? new Date(emp.dob).toLocaleDateString('ar-DZ') : 'غير متوفر'} />
          <Info label="رقم التعريف الوطني" value={emp.national_id ?? 'غير متوفر'} />
          <Info label="الجنس" value={emp.gender ?? 'غير متوفر'} />
          <Info label="الحالة العائلية" value={emp.marital_status ?? 'غير متوفر'} />
          <Info label="الهاتف" value={emp.phone ?? 'غير متوفر'} icon={Phone} />
          <Info label="البريد الإلكتروني" value={emp.email ?? 'غير متوفر'} icon={Mail} />
          <Info label="العنوان" value={emp.address ?? 'غير متوفر'} icon={MapPin} full />
        </div>
      </Card>

      <Card className="rounded-2xl p-6 border border-slate-200 bg-gradient-to-br from-rose-50/50 to-white">
        <div className="flex items-center gap-2 mb-4">
          <div className="w-9 h-9 rounded-lg bg-rose-100 text-rose-600 flex items-center justify-center">
            <AlertTriangle size={18} />
          </div>
          <h3 className="font-bold text-slate-900">جهة اتصال للطوارئ</h3>
        </div>
        <div className="space-y-4">
          <Info label="الاسم" value={emp.emergency_name ?? 'غير متوفر'} />
          <Info label="الهاتف" value={emp.emergency_phone ?? 'غير متوفر'} icon={Phone} />
          <Info label="صلة القرابة" value={emp.emergency_relation ?? 'غير متوفر'} />
        </div>
      </Card>
    </div>
  );
}

function Info({ label, value, icon: Icon, full }: { label: string; value: string; icon?: any; full?: boolean }) {
  return (
    <div className={full ? "sm:col-span-2" : ""}>
      <p className="text-xs text-slate-500 font-semibold mb-1">{label}</p>
      <p className="text-sm text-slate-900 font-medium flex items-center gap-1.5">
        {Icon && <Icon size={14} className="text-slate-400" />}
        {value}
      </p>
    </div>
  );
}

// ============= CAREER =============
function CareerTab({ emp }: { emp: Employee }) {
  const deptName = emp.departments?.name ?? 'بدون قسم';
  const events = [
    { date: "يونيو 2026", type: "ترقية", color: "#22C55E", title: `ترقية إلى ${emp.title}`, desc: "زيادة في الراتب الأساسي بنسبة 12%", current: true },
    { date: "يناير 2025", type: "تجديد عقد", color: "#3B82F6", title: "تجديد العقد لمدة سنتين", desc: "عقد دائم مع مزايا إضافية" },
    { date: "مارس 2024", type: "نقل قسم", color: "#F59E0B", title: `نقل إلى قسم ${deptName}`, desc: "بناءً على طلب الموظف وموافقة الإدارة" },
    { date: "سبتمبر 2023", type: "تدريب", color: "#6366F1", title: "إنهاء دورة تدريبية", desc: "دورة القيادة والإدارة الفعّالة (40 ساعة)" },
    { date: new Date(emp.hire_date).toLocaleDateString('ar-DZ'), type: "تعيين", color: "#00C2BA", title: "التعيين في الشركة", desc: "بداية المسار المهني في S.A.R.L SOTRAS" },
  ];
  return (
    <Card className="rounded-2xl p-6 border border-slate-200">
      <h3 className="font-bold text-slate-900 mb-6">المسار الوظيفي</h3>
      <div className="relative">
        <div className="absolute right-5 top-0 bottom-0 w-0.5 bg-slate-200" />
        <div className="space-y-6">
          {events.map((e, i) => (
            <div key={i} className="relative pr-14">
              <div className="absolute right-2 w-7 h-7 rounded-full border-4 border-white flex items-center justify-center shadow-md"
                style={{ background: e.color }}>
                <CheckCircle2 size={14} className="text-white" />
              </div>
              <div className={`p-4 rounded-xl border ${e.current ? "border-teal-300 bg-teal-50/40" : "border-slate-200 bg-white"}`}>
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <Badge variant="outline" className="font-semibold border-0 text-white text-xs" style={{ background: e.color }}>{e.type}</Badge>
                  <span className="text-xs text-slate-500">{e.date}</span>
                </div>
                <h4 className="font-bold text-slate-900 mt-2">{e.title}</h4>
                <p className="text-sm text-slate-600 mt-1">{e.desc}</p>
                {e.current && <span className="inline-block mt-2 text-[11px] font-bold text-teal-700">المنصب الحالي</span>}
              </div>
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
}

// ============= DOCS =============
function DocsTab() {
  const docs = [
    { name: "عقد العمل", date: "15/01/2024", status: "valid", size: "1.2 MB" },
    { name: "بطاقة التعريف الوطنية", date: "10/01/2024", status: "expiring", size: "850 KB" },
    { name: "شهادة الميلاد", date: "10/01/2024", status: "valid", size: "420 KB" },
    { name: "شهادة جامعية", date: "12/01/2024", status: "valid", size: "2.1 MB" },
    { name: "شهادة عمل سابقة", date: "08/01/2024", status: "valid", size: "680 KB" },
    { name: "الفحص الطبي", date: "10/01/2023", status: "expired", size: "1.5 MB" },
  ];
  const statusInfo = {
    valid: { label: "ساري", color: "bg-emerald-100 text-emerald-700", icon: CheckCircle2 },
    expiring: { label: "ينتهي قريباً", color: "bg-amber-100 text-amber-700", icon: AlertTriangle },
    expired: { label: "منتهي", color: "bg-rose-100 text-rose-700", icon: XCircle },
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-bold text-slate-900">وثائق الموظف</h3>
        <Button className="bg-teal-500 hover:bg-teal-600"><Upload size={14} /> رفع وثيقة</Button>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {docs.map((d) => {
          const s = statusInfo[d.status as keyof typeof statusInfo];
          return (
            <Card key={d.name} className="rounded-2xl p-5 border border-slate-200 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between">
                <div className="w-11 h-11 rounded-xl bg-slate-100 text-slate-600 flex items-center justify-center">
                  <FileText size={20} />
                </div>
                <Badge className={`${s.color} border-0 font-semibold flex items-center gap-1`}>
                  <s.icon size={11} /> {s.label}
                </Badge>
              </div>
              <h4 className="font-bold text-slate-900 mt-4 text-sm">{d.name}</h4>
              <p className="text-xs text-slate-500 mt-1">تاريخ الرفع: {d.date}</p>
              <p className="text-xs text-slate-400">{d.size}</p>
              <div className="mt-3 pt-3 border-t border-slate-100 flex gap-2">
                <Button size="sm" variant="ghost" className="flex-1 text-xs"><Eye size={13} /> معاينة</Button>
                <Button size="sm" variant="ghost" className="flex-1 text-xs"><Upload size={13} /> استبدال</Button>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

// ============= SALARY =============
function SalaryTab({ emp }: { emp: Employee }) {
  const months = ["يونيو", "مايو", "أبريل", "مارس", "فبراير", "يناير", "ديسمبر", "نوفمبر", "أكتوبر", "سبتمبر", "أغسطس", "يوليو"];
  const data = months.map((m, i) => {
    const base = emp.base_salary - i * 800 + (i % 3 === 0 ? 3000 : 0);
    const deduct = Math.round(base * 0.12);
    return { month: m, gross: base, deductions: deduct, net: base - deduct };
  });
  const trend = [...data].reverse().map((d) => ({ month: d.month, net: d.net }));

  return (
    <div className="space-y-5">
      <Card className="rounded-2xl p-6 border border-slate-200">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-bold text-slate-900">تطور الراتب الصافي</h3>
            <p className="text-xs text-slate-500 mt-0.5">آخر 12 شهر</p>
          </div>
          <div className="text-left">
            <p className="text-2xl font-extrabold text-slate-900">{formatDZD(data[0].net)}</p>
            <p className="text-xs text-emerald-600 font-semibold">+8.2% عن السنة الماضية</p>
          </div>
        </div>
        <div style={{ height: 180 }}>
          <ResponsiveContainer>
            <AreaChart data={trend}>
              <defs>
                <linearGradient id="gNet" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#00C2BA" stopOpacity={0.4} />
                  <stop offset="100%" stopColor="#00C2BA" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
              <XAxis dataKey="month" reversed tick={{ fontSize: 11, fill: "#64748B", fontFamily: "Cairo" }} axisLine={false} tickLine={false} />
              <YAxis hide />
              <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #E2E8F0", fontFamily: "Cairo", direction: "rtl" }} />
              <Area type="monotone" dataKey="net" stroke="#00C2BA" strokeWidth={2.5} fill="url(#gNet)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <Card className="rounded-2xl border border-slate-200 overflow-hidden">
        <div className="p-6 border-b border-slate-100">
          <h3 className="font-bold text-slate-900">كشوف الرواتب — آخر 12 شهر</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-right text-sm">
            <thead className="bg-slate-50 text-xs text-slate-500 uppercase">
              <tr>
                <th className="px-6 py-3 font-semibold">الشهر</th>
                <th className="px-6 py-3 font-semibold">الراتب الإجمالي</th>
                <th className="px-6 py-3 font-semibold">الاستقطاعات</th>
                <th className="px-6 py-3 font-semibold">الصافي</th>
                <th className="px-6 py-3 font-semibold">كشف الراتب</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.map((d) => (
                <tr key={d.month} className="hover:bg-slate-50">
                  <td className="px-6 py-3 font-semibold text-slate-900">{d.month} 2026</td>
                  <td className="px-6 py-3 text-slate-600">{formatDZD(d.gross)}</td>
                  <td className="px-6 py-3 text-rose-600">-{formatDZD(d.deductions)}</td>
                  <td className="px-6 py-3 font-bold text-emerald-600">{formatDZD(d.net)}</td>
                  <td className="px-6 py-3"><button className="text-teal-600 hover:text-teal-700 text-xs font-semibold">تحميل PDF</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

// ============= PERFORMANCE =============
function PerformanceTab() {
  const trend = [
    { q: "Q3 2024", score: 72 }, { q: "Q4 2024", score: 78 },
    { q: "Q1 2025", score: 81 }, { q: "Q2 2025", score: 79 },
    { q: "Q3 2025", score: 85 }, { q: "Q4 2025", score: 88 }, { q: "Q1 2026", score: 91 },
  ];
  const reviews = [
    { period: "Q1 2026", overall: 91, comment: "أداء ممتاز هذا الفصل، ساهم في تحسين إنتاجية الفريق وقاد مبادرات جودة ناجحة.", scores: [{ l: "الإنتاجية", v: 94 }, { l: "جودة العمل", v: 92 }, { l: "الالتزام", v: 90 }, { l: "العمل الجماعي", v: 88 }] },
    { period: "Q4 2025", overall: 88, comment: "تحسّن ملحوظ في إدارة الوقت والتعامل مع الفريق. يُنصح بمواصلة التطوير في مجال القيادة.", scores: [{ l: "الإنتاجية", v: 90 }, { l: "جودة العمل", v: 88 }, { l: "الالتزام", v: 92 }, { l: "العمل الجماعي", v: 82 }] },
    { period: "Q3 2025", overall: 85, comment: "أداء جيد ومستقر مع التزام عالٍ بالمواعيد. هناك فرصة للتحسن في تنظيم المهام.", scores: [{ l: "الإنتاجية", v: 84 }, { l: "جودة العمل", v: 86 }, { l: "الالتزام", v: 90 }, { l: "العمل الجماعي", v: 80 }] },
  ];

  return (
    <div className="space-y-5">
      <Card className="rounded-2xl p-6 border border-slate-200">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-slate-900">تطور التقييم</h3>
          <div className="text-left">
            <p className="text-3xl font-extrabold text-teal-600">91/100</p>
            <p className="text-xs text-emerald-600 font-semibold">+3 نقاط</p>
          </div>
        </div>
        <div style={{ height: 200 }}>
          <ResponsiveContainer>
            <LineChart data={trend}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
              <XAxis dataKey="q" tick={{ fontSize: 11, fill: "#64748B", fontFamily: "Cairo" }} axisLine={false} tickLine={false} />
              <YAxis domain={[60, 100]} orientation="right" tick={{ fontSize: 11, fill: "#64748B" }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #E2E8F0", fontFamily: "Cairo", direction: "rtl" }} />
              <Line type="monotone" dataKey="score" stroke="#00C2BA" strokeWidth={3} dot={{ r: 5, fill: "#00C2BA" }} activeDot={{ r: 7 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {reviews.map((r) => (
          <Card key={r.period} className="rounded-2xl p-5 border border-slate-200">
            <div className="flex items-center justify-between mb-3">
              <Badge className="bg-[#0F1E38] text-white border-0 font-semibold">{r.period}</Badge>
              <span className="text-2xl font-extrabold text-slate-900">{r.overall}</span>
            </div>
            <div className="space-y-2.5">
              {r.scores.map((s) => (
                <div key={s.l}>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="text-slate-700 font-semibold">{s.l}</span>
                    <span className="text-slate-500 font-bold">{s.v}</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-slate-100 overflow-hidden">
                    <div className="h-full rounded-full bg-teal-500" style={{ width: `${s.v}%` }} />
                  </div>
                </div>
              ))}
            </div>
            <p className="mt-4 pt-3 border-t border-slate-100 text-xs text-slate-600 leading-relaxed">{r.comment}</p>
          </Card>
        ))}
      </div>
    </div>
  );
}

// ============= ATTENDANCE =============
function AttendanceTab() {
  // 30-day mock calendar
  const days = Array.from({ length: 30 }, (_, i) => {
    const day = i + 1;
    // الجمعة والسبت = weekend (skip)
    const dow = (day + 2) % 7; // arbitrary
    let type: "present" | "absent" | "leave" | "late" | "weekend" = "present";
    if (dow === 5 || dow === 6) type = "weekend";
    else if ([7, 14].includes(day)) type = "leave";
    else if (day === 19) type = "absent";
    else if ([4, 11, 23].includes(day)) type = "late";
    return { day, type };
  });

  const colors: Record<string, string> = {
    present: "bg-emerald-100 text-emerald-700 border-emerald-200",
    absent: "bg-rose-100 text-rose-700 border-rose-200",
    leave: "bg-blue-100 text-blue-700 border-blue-200",
    late: "bg-amber-100 text-amber-700 border-amber-200",
    weekend: "bg-slate-50 text-slate-300 border-slate-100",
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
      <Card className="lg:col-span-2 rounded-2xl p-6 border border-slate-200">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-slate-900">يونيو 2026</h3>
          <div className="flex gap-3 text-xs">
            <Legend color="bg-emerald-500" label="حاضر" />
            <Legend color="bg-amber-500" label="متأخر" />
            <Legend color="bg-blue-500" label="إجازة" />
            <Legend color="bg-rose-500" label="غائب" />
          </div>
        </div>
        <div className="grid grid-cols-7 gap-2">
          {["سبت", "أحد", "إثنين", "ثلاثاء", "أربعاء", "خميس", "جمعة"].map((d) => (
            <div key={d} className="text-center text-[11px] font-bold text-slate-400 py-1">{d}</div>
          ))}
          {days.map((d) => (
            <div key={d.day} className={`aspect-square rounded-lg border ${colors[d.type]} flex items-center justify-center text-sm font-bold transition-transform hover:scale-105`}>
              {d.day}
            </div>
          ))}
        </div>
      </Card>

      <div className="space-y-5">
        <Card className="rounded-2xl p-6 border border-slate-200">
          <h3 className="font-bold text-slate-900 mb-4 text-sm">ملخص الشهر</h3>
          <div className="space-y-4">
            <Stat label="الحضور" value="96%" color="text-emerald-600" />
            <Stat label="الغياب" value="4%" color="text-rose-600" />
            <Stat label="إجازات مستعملة" value="8 أيام" color="text-blue-600" />
            <Stat label="ساعات إضافية" value="12 ساعة" color="text-amber-600" />
          </div>
        </Card>

        <Card className="rounded-2xl p-6 border border-slate-200 bg-gradient-to-br from-teal-50/40 to-white">
          <h3 className="font-bold text-slate-900 mb-4 text-sm">رصيد الإجازات</h3>
          <div className="space-y-4">
            <Balance label="الإجازة السنوية" used={22} total={30} color="#00C2BA" />
            <Balance label="الإجازة المرضية" used={5} total={15} color="#F59E0B" />
            <Balance label="إجازة استثنائية" used={1} total={5} color="#6366F1" />
          </div>
        </Card>
      </div>
    </div>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  return <span className="flex items-center gap-1.5"><span className={`w-2.5 h-2.5 rounded-sm ${color}`} /><span className="text-slate-600">{label}</span></span>;
}

function Stat({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-sm text-slate-600">{label}</span>
      <span className={`text-lg font-extrabold ${color}`}>{value}</span>
    </div>
  );
}

function Balance({ label, used, total, color }: { label: string; used: number; total: number; color: string }) {
  const pct = (used / total) * 100;
  return (
    <div>
      <div className="flex items-center justify-between text-xs mb-1.5">
        <span className="text-slate-700 font-semibold">{label}</span>
        <span className="font-bold text-slate-900">{used}/{total} يوم</span>
      </div>
      <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
        <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, background: color }} />
      </div>
    </div>
  );
}
