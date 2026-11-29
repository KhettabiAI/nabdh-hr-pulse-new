import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  Users, Clock, FileText, Briefcase, Bot, TrendingUp, TrendingDown,
  AlertTriangle, Calendar, UserPlus, Banknote, BarChart3, Send,
  Wallet, CalendarCheck, FileSignature, Plus, Building2, Activity, Ticket, CreditCard, ServerCrash
} from "lucide-react";
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend, CartesianGrid,
} from "recharts";
// Tabs removed
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useRole } from "@/lib/role-context";
import { toast } from "sonner";
import { getEmployees, getDepartments } from "@/lib/api/employees";
import { getTeamRequests, getMyRequests } from "@/lib/api/requests";
import { getLatestHealthScore } from "@/lib/api/org-health";
import { getCurrentUserProfile } from "@/lib/api/auth";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({ meta: [{ title: "لوحة التحكم — NUMID-HR" }] }),
  component: DashboardPage,
});

// ============= Mock data =============
const weeklyAttendance = [
  { day: "أحد", حاضر: 228, متأخر: 12, غائب: 7 },
  { day: "إثنين", حاضر: 231, متأخر: 9, غائب: 7 },
  { day: "ثلاثاء", حاضر: 225, متأخر: 14, غائب: 8 },
  { day: "أربعاء", حاضر: 234, متأخر: 8, غائب: 5 },
  { day: "خميس", حاضر: 220, متأخر: 16, غائب: 11 },
  { day: "أحد", حاضر: 229, متأخر: 11, غائب: 7 },
  { day: "إثنين", حاضر: 231, متأخر: 10, غائب: 6 },
];

const healthComponents = [
  { label: "خطر الاستقالات", value: 68, tone: "amber" },
  { label: "مستوى الإرهاق الوظيفي", value: 42, tone: "green" },
  { label: "رضا الموظفين", value: 74, tone: "amber" },
  { label: "أداء الأقسام", value: 81, tone: "green" },
  { label: "معدل الحضور", value: 93, tone: "green" },
  { label: "الشكاوى المفتوحة", value: 30, tone: "amber", displayText: "3 حالات" },
];

const alerts = [
  { dot: "#F43F5E", text: "موظف في خطر استقالة مرتفع: رياض لعمري (قسم الإنتاج)" },
  { dot: "#F59E0B", text: "14 طلب إجازة بانتظار الموافقة" },
  { dot: "#F97316", text: "3 موظفين لديهم تقييم أداء متأخر" },
  { dot: "#3B82F6", text: "عقد 2 موظفين ينتهي خلال 30 يوماً" },
];

const events = [
  { day: "12", month: "يونيو", title: "اجتماع مجلس الإدارة الشهري", time: "10:00 صباحاً" },
  { day: "15", month: "يونيو", title: "تقييم أداء قسم الإنتاج", time: "اليوم الكامل" },
  { day: "18", month: "يونيو", title: "ورشة تدريبية: السلامة المهنية", time: "9:00 صباحاً" },
  { day: "22", month: "يونيو", title: "اعتماد رواتب شهر يونيو", time: "موعد نهائي" },
  { day: "28", month: "يونيو", title: "احتفال بتخرج المتدربين", time: "2:00 ظهراً" },
];

const recentTenants = [
  { name: "S.A.R.L SOTRAS", date: "اليوم", status: "نشط", plan: "Enterprise" },
  { name: "شركة الأفق للتجارة", date: "منذ يومين", status: "في انتظار الدفع", plan: "Pro" },
  { name: "مجموعة الشروق", date: "منذ أسبوع", status: "نشط", plan: "Basic" },
];

const systemAlerts = [
  { text: "تحديث النظام للإصدار v2.4 مقرر غداً الساعة 2 صباحاً", type: "info" },
  { text: "ارتفاع في استهلاك خوادم قواعد البيانات بنسبة 85%", type: "warning" },
  { text: "فشل مزامنة البريد الإلكتروني للشركة 'ألفا' (تذكرة #402)", type: "error" },
];

// ============= Helpers =============
const statusStyles: Record<string, string> = {
  معلق: "bg-amber-100 text-amber-700 border-amber-200",
  موافق: "bg-emerald-100 text-emerald-700 border-emerald-200",
  مرفوض: "bg-rose-100 text-rose-700 border-rose-200",
};

const toneColor = (tone: string) =>
  tone === "green" ? "#22C55E" : tone === "amber" ? "#F59E0B" : "#F43F5E";

// ============= KPI card =============
function KpiCard({
  label, value, icon: Icon, iconBg, iconColor, trend, trendUp = true, extra,
}: {
  label: string; value: string; icon: any; iconBg: string; iconColor: string;
  trend?: string; trendUp?: boolean; extra?: React.ReactNode;
}) {
  return (
    <Card className="p-6 rounded-2xl shadow-sm border border-slate-200 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1">
          <p className="text-sm text-slate-500 font-medium">{label}</p>
          <p className="mt-2 text-4xl font-extrabold text-slate-900 tracking-tight">{value}</p>
          {trend && (
            <div className={`mt-2 inline-flex items-center gap-1 text-xs font-semibold ${trendUp ? "text-emerald-600" : "text-rose-600"}`}>
              {trendUp ? <TrendingUp size={14} /> : <TrendingDown size={14} />}
              <span>{trend}</span>
              <span className="text-slate-400 font-normal">مقارنة بالشهر الماضي</span>
            </div>
          )}
        </div>
        <div className="flex flex-col items-end gap-2">
          <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ background: iconBg, color: iconColor }}>
            <Icon size={22} />
          </div>
          {extra}
        </div>
      </div>
    </Card>
  );
}

// Mini donut for attendance KPI
function MiniDonut({ percent }: { percent: number }) {
  const r = 16, c = 2 * Math.PI * r;
  return (
    <svg width="44" height="44" viewBox="0 0 44 44" className="-rotate-90">
      <circle cx="22" cy="22" r={r} fill="none" stroke="#E2E8F0" strokeWidth="5" />
      <circle cx="22" cy="22" r={r} fill="none" stroke="#00C2BA" strokeWidth="5"
        strokeDasharray={c} strokeDashoffset={c - (c * percent) / 100} strokeLinecap="round" />
    </svg>
  );
}

// ============= Health gauge =============
function HealthGauge({ score }: { score: number }) {
  const [displayed, setDisplayed] = useState(0);
  useEffect(() => {
    let raf: number; const start = performance.now();
    const step = (t: number) => {
      const p = Math.min(1, (t - start) / 1200);
      setDisplayed(Math.round(score * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [score]);

  const size = 260, stroke = 18, r = (size - stroke) / 2, c = 2 * Math.PI * r;
  const color = score >= 85 ? "#22C55E" : score >= 60 ? "#F59E0B" : score >= 40 ? "#F97316" : "#F43F5E";
  const zoneText = score >= 85 ? "مستقرة وصحية" : score >= 60 ? "خطر متوسط" : score >= 40 ? "خطر مرتفع" : "حالة حرجة";

  // tick marks at 40, 60, 85
  const ticks = [40, 60, 85];
  const tickR = r + stroke / 2 + 6;

  return (
    <div className="relative" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth={stroke} />
        <circle
          cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={stroke}
          strokeLinecap="round" strokeDasharray={c}
          strokeDashoffset={c - (c * displayed) / 100}
          style={{ transition: "stroke-dashoffset 0.1s linear" }}
        />
        {ticks.map((t) => {
          const angle = (t / 100) * 2 * Math.PI;
          const x1 = size / 2 + Math.cos(angle) * tickR;
          const y1 = size / 2 + Math.sin(angle) * tickR;
          const x2 = size / 2 + Math.cos(angle) * (tickR + 8);
          const y2 = size / 2 + Math.sin(angle) * (tickR + 8);
          return <line key={t} x1={x1} y1={y1} x2={x2} y2={y2} stroke="rgba(255,255,255,0.4)" strokeWidth="2" />;
        })}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <div className="text-6xl font-extrabold text-white leading-none">{displayed}</div>
        <div className="text-xs text-slate-300 mt-1">من 100</div>
        <div className="mt-3 px-3 py-1 rounded-full text-sm font-semibold" style={{ background: `${color}22`, color }}>
          {zoneText}
        </div>
      </div>
    </div>
  );
}

// ============= Org Health Card =============
function OrgHealthCard({ health }: { health: any }) {
  const score = health?.overall_score ?? 72;
  return (
    <Card className="rounded-2xl shadow-sm overflow-hidden border border-slate-200">
      <div className="grid lg:grid-cols-5">
        {/* LEFT DARK PANEL */}
        <div className="lg:col-span-2 bg-gradient-to-br from-[#0F1E38] to-[#1A2D50] p-8 flex flex-col items-center text-center">
          <h3 className="text-white text-lg font-bold">مؤشر الصحة التنظيمية</h3>
          <p className="text-slate-300 text-xs mt-1">تحليل آني لحالة فريق العمل</p>
          <div className="my-6">
            <HealthGauge score={score} />
          </div>
          <p className="text-xs text-slate-400">آخر تحديث: منذ ساعتين</p>
        </div>

        {/* RIGHT WHITE PANEL */}
        <div className="lg:col-span-3 p-8 bg-white">
          <h4 className="text-slate-900 font-bold text-base mb-5">مكونات المؤشر</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
            {healthComponents.map((c) => (
              <div key={c.label}>
                <div className="flex items-center justify-between text-sm mb-1.5">
                  <span className="text-slate-700 font-medium">{c.label}</span>
                  <span className="font-bold" style={{ color: toneColor(c.tone) }}>
                    {c.displayText ?? `${c.value}%`}
                  </span>
                </div>
                <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                  <div className="h-full rounded-full transition-all duration-700"
                    style={{ width: `${c.value}%`, background: toneColor(c.tone) }} />
                </div>
              </div>
            ))}
          </div>

          {/* AI recommendation */}
          <div className="mt-6 flex gap-3 p-4 rounded-xl bg-teal-50 border-r-4 border-teal-500">
            <div className="w-9 h-9 rounded-lg bg-teal-500 text-white flex items-center justify-center flex-shrink-0">
              <Bot size={18} />
            </div>
            <div>
              <p className="text-xs font-bold text-teal-700 mb-1">توصية ذكية</p>
              <p className="text-sm text-slate-700 leading-relaxed">
                لاحظ النظام ارتفاعاً في ساعات العمل الإضافي في قسم الإنتاج. يُنصح بمراجعة جدول الدوام هذا الأسبوع.
              </p>
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
}

// ============= Charts =============
function AttendanceChart() {
  return (
    <Card className="rounded-2xl p-6 shadow-sm border border-slate-200">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-bold text-slate-900">الحضور الأسبوعي</h3>
        <span className="text-xs text-slate-500">آخر 7 أيام عمل</span>
      </div>
      <div style={{ width: "100%", height: 260 }}>
        <ResponsiveContainer>
          <AreaChart data={weeklyAttendance} margin={{ top: 10, right: 0, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="gPresent" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#00C2BA" stopOpacity={0.6} />
                <stop offset="100%" stopColor="#00C2BA" stopOpacity={0.05} />
              </linearGradient>
              <linearGradient id="gLate" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#F59E0B" stopOpacity={0.5} />
                <stop offset="100%" stopColor="#F59E0B" stopOpacity={0.05} />
              </linearGradient>
              <linearGradient id="gAbsent" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#0F1E38" stopOpacity={0.4} />
                <stop offset="100%" stopColor="#0F1E38" stopOpacity={0.05} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
            <XAxis dataKey="day" reversed tick={{ fontSize: 12, fill: "#64748B", fontFamily: "Cairo" }} axisLine={false} tickLine={false} />
            <YAxis orientation="right" tick={{ fontSize: 12, fill: "#64748B" }} axisLine={false} tickLine={false} />
            <Tooltip
              contentStyle={{ borderRadius: 12, border: "1px solid #E2E8F0", fontFamily: "Cairo", direction: "rtl" }}
            />
            <Area type="monotone" dataKey="حاضر" stackId="1" stroke="#00C2BA" fill="url(#gPresent)" strokeWidth={2} />
            <Area type="monotone" dataKey="متأخر" stackId="1" stroke="#F59E0B" fill="url(#gLate)" strokeWidth={2} />
            <Area type="monotone" dataKey="غائب" stackId="1" stroke="#0F1E38" fill="url(#gAbsent)" strokeWidth={2} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
      <div className="flex gap-4 justify-center mt-2 text-xs">
        {[
          { c: "#00C2BA", l: "حاضر" }, { c: "#F59E0B", l: "متأخر" }, { c: "#0F1E38", l: "غائب" },
        ].map((x) => (
          <div key={x.l} className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-sm" style={{ background: x.c }} />
            <span className="text-slate-600">{x.l}</span>
          </div>
        ))}
      </div>
    </Card>
  );
}

function DepartmentsChart({ emps }: { emps: any[] }) {
  const deptsData = emps.reduce((acc, e) => {
    const n = e.departments?.name ?? 'بدون قسم';
    const c = e.departments?.color ?? '#94A3B8';
    const existing = acc.find((x: any) => x.name === n);
    if (existing) existing.value += 1;
    else acc.push({ name: n, value: 1, color: c });
    return acc;
  }, []);

  return (
    <Card className="rounded-2xl p-6 shadow-sm border border-slate-200">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-bold text-slate-900">توزيع الموظفين بالأقسام</h3>
        <span className="text-xs text-slate-500">المجموع: {emps.length}</span>
      </div>
      <div style={{ width: "100%", height: 260 }}>
        <ResponsiveContainer>
          <PieChart>
            <Pie data={deptsData} dataKey="value" nameKey="name" cx="40%" cy="50%"
              innerRadius={60} outerRadius={95} paddingAngle={2}>
              {deptsData.map((d: any) => <Cell key={d.name} fill={d.color} />)}
            </Pie>
            <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #E2E8F0", fontFamily: "Cairo", direction: "rtl" }} />
            <Legend
              layout="vertical" verticalAlign="middle" align="left"
              wrapperStyle={{ fontFamily: "Cairo", fontSize: 12, paddingRight: 12 }}
              formatter={(v, e: any) => `${v} (${e.payload.value})`}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}

// ============= Alerts & Events =============
function AlertsCard() {
  return (
    <Card className="rounded-2xl p-6 shadow-sm border border-slate-200">
      <div className="flex items-center gap-2 mb-4">
        <div className="w-9 h-9 rounded-lg bg-amber-100 text-amber-600 flex items-center justify-center">
          <AlertTriangle size={18} />
        </div>
        <h3 className="font-bold text-slate-900">تنبيهات تتطلب اهتماماً</h3>
      </div>
      <div className="space-y-3">
        {alerts.map((a, i) => (
          <div key={i} className="flex items-start gap-3 p-3 rounded-xl hover:bg-slate-50 transition-colors">
            <span className="w-2.5 h-2.5 rounded-full mt-1.5 flex-shrink-0" style={{ background: a.dot }} />
            <p className="text-sm text-slate-700 leading-relaxed flex-1">{a.text}</p>
          </div>
        ))}
      </div>
    </Card>
  );
}

function EventsCard() {
  return (
    <Card className="rounded-2xl p-6 shadow-sm border border-slate-200">
      <div className="flex items-center gap-2 mb-4">
        <div className="w-9 h-9 rounded-lg bg-teal-100 text-teal-600 flex items-center justify-center">
          <Calendar size={18} />
        </div>
        <h3 className="font-bold text-slate-900">الأحداث القادمة</h3>
      </div>
      <div className="space-y-2">
        {events.map((e, i) => (
          <div key={i} className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-slate-50 transition-colors">
            <div className="w-12 h-12 rounded-xl bg-[#0F1E38] text-white flex flex-col items-center justify-center flex-shrink-0">
              <span className="text-base font-extrabold leading-none">{e.day}</span>
              <span className="text-[10px] text-slate-300 mt-0.5">{e.month}</span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-slate-900 truncate">{e.title}</p>
              <p className="text-xs text-slate-500 mt-0.5">{e.time}</p>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}

// ============= KPI Row =============
function KpiRow({ emps, reqs }: { emps: any[]; reqs: any[] }) {
  const pendingCount = reqs.filter(r => r.status === 'pending').length;
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
      <KpiCard label="إجمالي الموظفين" value={emps.length.toString()} icon={Users}
        iconBg="rgba(15,30,56,0.08)" iconColor="#0F1E38" trend="+2.3%" trendUp />
      <KpiCard label="الحضور اليوم" value={Math.round(emps.length * 0.93).toString()}
        icon={Clock} iconBg="rgba(0,194,186,0.12)" iconColor="#00C2BA"
        trend="93.5% نسبة الحضور" trendUp extra={<MiniDonut percent={93.5} />} />
      <KpiCard label="الطلبات المعلقة" value={pendingCount.toString()} icon={FileText}
        iconBg="rgba(245,158,11,0.12)" iconColor="#F59E0B" trend="-3 منذ الأمس" trendUp={false} />
      <KpiCard label="الوظائف الشاغرة" value="7" icon={Briefcase}
        iconBg="rgba(99,102,241,0.12)" iconColor="#6366F1" trend="+1 هذا الأسبوع" trendUp />
    </div>
  );
}

// ============= Views =============
function ExecutiveView({ stats }: { stats: any }) {
  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <KpiRow emps={stats.emps} reqs={stats.reqs} />
      <OrgHealthCard health={stats.health} />
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <AttendanceChart />
        <DepartmentsChart emps={stats.emps} />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <AlertsCard />
        <EventsCard />
      </div>
    </div>
  );
}

function HrView({ stats }: { stats: any }) {
  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <KpiRow emps={stats.emps} reqs={stats.reqs} />

      {/* Quick actions */}
      <Card className="rounded-2xl p-6 shadow-sm border border-slate-200">
        <h3 className="font-bold text-slate-900 mb-4">إجراءات سريعة</h3>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            { icon: UserPlus, label: "إضافة موظف", bg: "bg-teal-500", hover: "hover:bg-teal-600" },
            { icon: Banknote, label: "اعتماد الرواتب", bg: "bg-[#0F1E38]", hover: "hover:bg-[#1A2D50]" },
            { icon: BarChart3, label: "إنشاء تقرير", bg: "bg-amber-500", hover: "hover:bg-amber-600" },
            { icon: Send, label: "إرسال استبيان", bg: "bg-indigo-500", hover: "hover:bg-indigo-600" },
          ].map((a) => (
            <button key={a.label}
              className={`group flex items-center gap-3 p-4 rounded-xl text-white text-right transition-all ${a.bg} ${a.hover} hover:-translate-y-0.5 hover:shadow-lg`}>
              <div className="w-10 h-10 rounded-lg bg-white/15 flex items-center justify-center">
                <a.icon size={20} />
              </div>
              <span className="font-semibold text-sm">{a.label}</span>
            </button>
          ))}
        </div>
      </Card>

      {/* Recent requests table */}
      <Card className="rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-6 flex items-center justify-between border-b border-slate-100">
          <h3 className="font-bold text-slate-900">آخر طلبات الموظفين</h3>
          <Button variant="ghost" size="sm" className="text-teal-600 hover:text-teal-700">عرض الكل</Button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-right">
            <thead className="bg-slate-50 text-xs text-slate-500 uppercase">
              <tr>
                <th className="px-6 py-3 font-semibold">الموظف</th>
                <th className="px-6 py-3 font-semibold">نوع الطلب</th>
                <th className="px-6 py-3 font-semibold">التاريخ</th>
                <th className="px-6 py-3 font-semibold">الحالة</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {stats.reqs.slice(0, 5).map((r: any, i: number) => {
                const mappedStatus = r.status === 'pending' ? 'معلق' : r.status === 'approved' ? 'موافق' : 'مرفوض';
                const name = r.employees?.full_name ?? 'مجهول';
                return (
                  <tr key={i} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-gradient-to-br from-teal-400 to-teal-600 text-white flex items-center justify-center font-bold text-sm">
                          {name.charAt(0)}
                        </div>
                        <span className="font-medium text-slate-900 text-sm">{name}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-600">{r.type}</td>
                    <td className="px-6 py-4 text-sm text-slate-500">{new Date(r.submitted_at).toLocaleDateString('ar-DZ')}</td>
                    <td className="px-6 py-4">
                      <Badge variant="outline" className={`${statusStyles[mappedStatus]} font-semibold`}>
                        {mappedStatus}
                      </Badge>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <AttendanceChart />
        <DepartmentsChart emps={stats.emps} />
      </div>
    </div>
  );
}

function MyPortalView({ stats, profile }: { stats: any; profile: any }) {
  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Welcome & Clock In */}
      <Card className="rounded-2xl p-6 shadow-sm border border-slate-200 bg-gradient-to-l from-teal-500/10 via-white to-white">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-teal-400 to-teal-600 text-white flex items-center justify-center text-2xl font-extrabold">
              أ
            </div>
            <div>
              <h2 className="text-xl font-extrabold text-slate-900">مرحباً، {profile?.full_name?.split(' ')[0] ?? 'أحمد'} 👋</h2>
              <p className="text-sm text-slate-500 mt-0.5">إليك ملخص يومك في مؤسستك</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-left hidden sm:block">
              <div className="text-sm font-bold text-slate-900">08:00 ص</div>
              <div className="text-xs text-emerald-600">ضمن النطاق الجغرافي للشركة</div>
            </div>
            <Button size="lg" className="bg-[#00C2BA] hover:bg-[#009E97] text-white shadow-md w-full sm:w-auto" onClick={() => toast.success("تم تسجيل الدخول بنجاح عبر البصمة الجغرافية")}>
              تسجيل الدخول الآن
            </Button>
          </div>
        </div>
      </Card>

      {/* Personal KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <KpiCard label="رصيد الإجازات" value="18 يوم" icon={CalendarCheck}
          iconBg="rgba(0,194,186,0.12)" iconColor="#00C2BA" trend="من 30 يوماً" trendUp />
        <KpiCard label="راتبي الشهري" value="85,000 دج" icon={Wallet}
          iconBg="rgba(247,183,49,0.15)" iconColor="#F7B731" trend="آخر تحديث: مايو" trendUp />
        <KpiCard label="حضوري هذا الشهر" value="96%" icon={Clock}
          iconBg="rgba(34,197,94,0.12)" iconColor="#22C55E" trend="+2% عن الشهر الماضي" trendUp />
        <KpiCard label="طلباتي المعلقة" value="1" icon={FileText}
          iconBg="rgba(245,158,11,0.12)" iconColor="#F59E0B" trend="إجازة سنوية" trendUp />
      </div>

      {/* Quick actions */}
      <Card className="rounded-2xl p-6 shadow-sm border border-slate-200">
        <h3 className="font-bold text-slate-900 mb-4">إجراءات سريعة</h3>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {[
            { icon: CalendarCheck, label: "تقديم طلب إجازة" },
            { icon: Wallet, label: "طلب سلفة" },
            { icon: FileSignature, label: "طلب شهادة عمل" },
          ].map((a) => (
            <button key={a.label}
              className="group flex items-center gap-3 p-4 rounded-xl border-2 border-dashed border-slate-200 hover:border-teal-500 hover:bg-teal-50/40 transition-all text-right">
              <div className="w-10 h-10 rounded-lg bg-teal-100 text-teal-600 group-hover:bg-teal-500 group-hover:text-white transition-colors flex items-center justify-center">
                <a.icon size={20} />
              </div>
              <span className="font-semibold text-sm text-slate-800">{a.label}</span>
              <Plus className="mr-auto text-slate-300 group-hover:text-teal-500 transition-colors" size={18} />
            </button>
          ))}
        </div>
      </Card>

      {/* My recent requests */}
      <Card className="rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="p-6 border-b border-slate-100">
          <h3 className="font-bold text-slate-900">آخر طلباتي</h3>
        </div>
        <div className="divide-y divide-slate-100">
          {stats.myReqs.map((r: any, i: number) => {
            const mappedStatus = r.status === 'pending' ? 'معلق' : r.status === 'approved' ? 'موافق' : 'مرفوض';
            return (
              <div key={i} className="px-6 py-4 flex items-center justify-between hover:bg-slate-50 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-600 flex items-center justify-center">
                    <FileText size={18} />
                  </div>
                  <div>
                    <p className="font-semibold text-slate-900 text-sm">{r.type}</p>
                    <p className="text-xs text-slate-500 mt-0.5">قُدّم في {new Date(r.submitted_at).toLocaleDateString('ar-DZ')}</p>
                  </div>
                </div>
                <Badge variant="outline" className={`${statusStyles[mappedStatus]} font-semibold`}>
                  {mappedStatus}
                </Badge>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}

function AdminView() {
  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <KpiCard label="إجمالي الشركات" value="42" icon={Building2}
          iconBg="rgba(99,102,241,0.12)" iconColor="#6366F1" trend="+3 هذا الشهر" trendUp />
        <KpiCard label="المستخدمين النشطين" value="3,248" icon={Activity}
          iconBg="rgba(34,197,94,0.12)" iconColor="#22C55E" trend="+12% عن الشهر الماضي" trendUp />
        <KpiCard label="الإيرادات الشهرية" value="$24,500" icon={CreditCard}
          iconBg="rgba(15,30,56,0.08)" iconColor="#0F1E38" trend="+5.4%" trendUp />
        <KpiCard label="تذاكر الدعم المفتوحة" value="12" icon={Ticket}
          iconBg="rgba(244,63,94,0.12)" iconColor="#F43F5E" trend="-4 منذ الأمس" trendUp={false} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Recent Tenants */}
        <Card className="rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-6 flex items-center justify-between border-b border-slate-100">
            <h3 className="font-bold text-slate-900">أحدث الشركات المنضمة</h3>
            <Button variant="ghost" size="sm" className="text-indigo-600 hover:text-indigo-700">عرض الكل</Button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-right">
              <thead className="bg-slate-50 text-xs text-slate-500 uppercase">
                <tr>
                  <th className="px-6 py-3 font-semibold">الشركة</th>
                  <th className="px-6 py-3 font-semibold">الباقة</th>
                  <th className="px-6 py-3 font-semibold">تاريخ الانضمام</th>
                  <th className="px-6 py-3 font-semibold">الحالة</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentTenants.map((t, i) => (
                  <tr key={i} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4 font-medium text-slate-900 text-sm">{t.name}</td>
                    <td className="px-6 py-4 text-sm text-slate-600">
                      <Badge variant="outline" className="bg-indigo-50 text-indigo-700 border-indigo-200">
                        {t.plan}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-500">{t.date}</td>
                    <td className="px-6 py-4">
                      <span className={`text-xs font-semibold px-2 py-1 rounded-full ${t.status === 'نشط' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}`}>
                        {t.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        {/* System Alerts */}
        <Card className="rounded-2xl p-6 shadow-sm border border-slate-200">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-9 h-9 rounded-lg bg-rose-100 text-rose-600 flex items-center justify-center">
              <ServerCrash size={18} />
            </div>
            <h3 className="font-bold text-slate-900">تنبيهات النظام</h3>
          </div>
          <div className="space-y-3">
            {systemAlerts.map((a, i) => (
              <div key={i} className="flex items-start gap-3 p-3 rounded-xl hover:bg-slate-50 transition-colors">
                <span className={`w-2.5 h-2.5 rounded-full mt-1.5 flex-shrink-0 ${a.type === 'error' ? 'bg-rose-500' : a.type === 'warning' ? 'bg-amber-500' : 'bg-blue-500'}`} />
                <p className="text-sm text-slate-700 leading-relaxed flex-1">{a.text}</p>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

// ============= Page =============
function DashboardPage() {
  const { role } = useRole();
  const [stats, setStats] = useState<any>(null);
  const [profile, setProfile] = useState<any>(null);

  useEffect(() => {
    async function load() {
      try {
        const prof = await getCurrentUserProfile();
        setProfile(prof);
        const [emps, depts, reqs, health] = await Promise.all([
          getEmployees(),
          getDepartments(),
          getTeamRequests(),
          getLatestHealthScore()
        ]);
        
        // Fetch personal requests if employee
        let myReqs: any[] = [];
        if (prof?.id && (role === 'employee' || role === 'manager')) {
           // We would ideally link user.id to employee.id. For now, empty or mock if needed.
           // Since we can't easily map user.id -> employee.id here without a query, we'll fetch all and filter or just use empty for now.
           myReqs = [];
        }

        setStats({ emps, depts, reqs, health, myReqs });
      } catch (err) {
        console.error(err);
      }
    }
    load();
  }, [role]);

  if (!stats) return <div className="flex items-center justify-center h-64"><div className="h-8 w-8 rounded-full border-4 border-[#00C2BA] border-t-transparent animate-spin" /></div>;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">لوحة التحكم</h1>
          <p className="text-sm text-slate-500 mt-1">
            مرحباً بك في NUMID-HR — تابع بيانات مؤسستك في لمحة واحدة
          </p>
        </div>
        <div className="text-xs text-slate-400">
          آخر تحديث: {new Date().toLocaleTimeString('ar-DZ')}
        </div>
      </div>

      <div className="mt-2">
        {role === "admin" && <AdminView />}
        {role === "ceo" && <ExecutiveView stats={stats} />}
        {role === "hr" && <HrView stats={stats} />}
        {role === "employee" && <MyPortalView stats={stats} profile={profile} />}
      </div>
    </div>
  );
}
