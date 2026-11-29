import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import {
  Users, Clock, Banknote, Target, Briefcase, FileText, FileSpreadsheet,
  Printer, RefreshCw, Bot, Plus, Calendar, Mail,
} from "lucide-react";
import {
  ResponsiveContainer, AreaChart, Area, BarChart, Bar, XAxis, YAxis,
  CartesianGrid, Tooltip, Legend,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/reports")({
  head: () => ({ meta: [{ title: "التقارير — NUMID-HR" }] }),
  component: ReportsPage,
});

type ReportItem = { id: string; name: string };
type ReportGroup = { id: string; label: string; icon: typeof Users; reports: ReportItem[] };

const GROUPS: ReportGroup[] = [
  {
    id: "emp", label: "تقارير الموظفين", icon: Users,
    reports: [
      { id: "emp-directory", name: "دليل الموظفين الكامل" },
      { id: "emp-turnover", name: "تقرير دوران العمالة" },
      { id: "emp-tenure", name: "تقرير الخدمة والأقدمية" },
      { id: "emp-dept", name: "توزيع الأقسام والمناصب" },
    ],
  },
  {
    id: "att", label: "تقارير الحضور", icon: Clock,
    reports: [
      { id: "att-monthly", name: "ملخص الحضور الشهري" },
      { id: "att-absence", name: "تقرير الغيابات التفصيلي" },
      { id: "att-overtime", name: "ساعات العمل الإضافي" },
      { id: "att-late", name: "تقرير التأخرات" },
    ],
  },
  {
    id: "pay", label: "تقارير الرواتب", icon: Banknote,
    reports: [
      { id: "pay-monthly", name: "تقرير مسير الرواتب الشهري" },
      { id: "pay-cost", name: "تحليل تكلفة العمالة" },
      { id: "pay-ded", name: "تقرير الاستقطاعات" },
      { id: "pay-dept", name: "الرواتب حسب الأقسام" },
    ],
  },
  {
    id: "perf", label: "تقارير الأداء", icon: Target,
    reports: [
      { id: "perf-q", name: "ملخص التقييمات الربعية" },
      { id: "perf-dist", name: "توزيع درجات الأداء" },
      { id: "perf-top", name: "الموظفون المتميزون" },
      { id: "perf-goals", name: "تقرير الأهداف" },
    ],
  },
  {
    id: "rec", label: "تقارير التوظيف", icon: Briefcase,
    reports: [
      { id: "rec-open", name: "حالة الوظائف الشاغرة" },
      { id: "rec-src", name: "مصادر التوظيف" },
      { id: "rec-time", name: "متوسط مدة التوظيف" },
      { id: "rec-ar", name: "تقرير القبول/الرفض" },
    ],
  },
];

const groupColors: Record<string, string> = {
  emp: "#00C2BA", att: "#3B82F6", pay: "#F7B731", perf: "#22C55E", rec: "#A855F7",
};

const dailyData = Array.from({ length: 30 }, (_, i) => {
  const day = i + 1;
  const isWeekend = day % 7 === 5 || day % 7 === 6;
  const base = isWeekend ? 0 : 247;
  const absent = isWeekend ? 0 : Math.floor(Math.random() * 12) + 4;
  const leave = isWeekend ? 0 : Math.floor(Math.random() * 8) + 2;
  return {
    day: `${day}`,
    حاضر: isWeekend ? 0 : base - absent - leave,
    غائب: absent,
    إجازة: leave,
  };
});

const deptData = [
  { dept: "الإنتاج", نسبة: 97.2 },
  { dept: "الجودة", نسبة: 95.4 },
  { dept: "المحاسبة", نسبة: 94.1 },
  { dept: "اللوجستيك", نسبة: 92.7 },
  { dept: "التسويق", نسبة: 90.3 },
  { dept: "الموارد البشرية", نسبة: 89.6 },
];

const employeeRows = [
  ["أحمد بن علي", "الموارد البشرية", 21, 1, 0, 0, 95.5],
  ["سارة معروف", "المحاسبة", 22, 0, 1, 0, 100],
  ["كريم حداد", "الإنتاج", 22, 0, 0, 0, 100],
  ["يسمينة بوزيان", "التسويق", 17, 2, 1, 3, 77.3],
  ["رياض لعمري", "الإنتاج", 20, 1, 1, 1, 90.9],
  ["أمينة طاهر", "الجودة", 22, 0, 0, 0, 100],
  ["محمد بوعلام", "اللوجستيك", 19, 2, 1, 1, 86.4],
  ["ليلى زرقاني", "الموارد البشرية", 21, 0, 2, 1, 95.5],
  ["نبيل سعيدي", "الإنتاج", 22, 0, 0, 0, 100],
  ["فاطمة عيساوي", "المحاسبة", 18, 3, 1, 1, 81.8],
  ["خالد مرابط", "اللوجستيك", 16, 4, 2, 2, 72.7],
  ["نوال بن صالح", "التسويق", 20, 1, 0, 1, 90.9],
] as const;

const scheduled = [
  { name: "تقرير الحضور الأسبوعي", freq: "أسبوعي", recipients: ["مدير الموارد البشرية", "الإدارة"], lastSent: "02/06/2026", enabled: true },
  { name: "مسير الرواتب الشهري", freq: "شهري", recipients: ["المحاسبة", "المدير المالي"], lastSent: "28/05/2026", enabled: true },
  { name: "ملخص الطلبات اليومي", freq: "يومي", recipients: ["مدير الموارد البشرية"], lastSent: "06/06/2026", enabled: false },
];

function ReportsPage() {
  const [active, setActive] = useState("att-monthly");
  const activeReport = GROUPS.flatMap(g => g.reports).find(r => r.id === active)!;

  return (
    <div dir="rtl" className="flex h-[calc(100vh-4rem)] gap-4 p-4">
      {/* Sidebar */}
      <aside className="w-[30%] min-w-[280px] max-w-[360px] overflow-y-auto rounded-2xl border bg-card p-4 shadow-sm">
        <div className="mb-3 px-2">
          <h2 className="text-lg font-bold">التقارير</h2>
          <p className="text-xs text-muted-foreground">اختر تقريراً لعرضه</p>
        </div>
        <Input placeholder="ابحث في التقارير..." className="mb-4" />
        <div className="space-y-5">
          {GROUPS.map((g) => {
            const Icon = g.icon;
            return (
              <div key={g.id}>
                <div className="mb-2 flex items-center gap-2 px-2">
                  <div className="flex h-7 w-7 items-center justify-center rounded-md" style={{ backgroundColor: `${groupColors[g.id]}20`, color: groupColors[g.id] }}>
                    <Icon className="h-4 w-4" />
                  </div>
                  <span className="text-sm font-semibold">{g.label}</span>
                </div>
                <div className="space-y-1">
                  {g.reports.map((r) => (
                    <button
                      key={r.id}
                      onClick={() => setActive(r.id)}
                      className={cn(
                        "w-full rounded-lg px-3 py-2 text-right text-sm transition-colors",
                        active === r.id
                          ? "bg-[#00C2BA]/10 font-semibold text-[#00C2BA]"
                          : "text-foreground/80 hover:bg-muted"
                      )}
                    >
                      {r.name}
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 overflow-y-auto rounded-2xl">
        <div className="space-y-4">
          {/* Header */}
          <Card>
            <CardHeader className="pb-3">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h2 className="text-2xl font-bold">{activeReport.name}</h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    تقرير تفصيلي عن حضور الموظفين خلال شهر يونيو 2026
                  </p>
                </div>
                <Badge className="bg-[#00C2BA]/10 text-[#00C2BA] hover:bg-[#00C2BA]/10">
                  يونيو 2026
                </Badge>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <Select defaultValue="all">
                  <SelectTrigger className="w-[180px]"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">كل الأقسام</SelectItem>
                    <SelectItem value="prod">الإنتاج</SelectItem>
                    <SelectItem value="acc">المحاسبة</SelectItem>
                    <SelectItem value="hr">الموارد البشرية</SelectItem>
                  </SelectContent>
                </Select>
                <Select defaultValue="month">
                  <SelectTrigger className="w-[160px]"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="week">الأسبوع الحالي</SelectItem>
                    <SelectItem value="month">الشهر الحالي</SelectItem>
                    <SelectItem value="quarter">الربع الحالي</SelectItem>
                  </SelectContent>
                </Select>
                <Select defaultValue="all">
                  <SelectTrigger className="w-[160px]"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">كل العقود</SelectItem>
                    <SelectItem value="perm">دائم</SelectItem>
                    <SelectItem value="temp">مؤقت</SelectItem>
                  </SelectContent>
                </Select>
                <Button className="bg-[#00C2BA] hover:bg-[#009E97] text-white">
                  <RefreshCw className="h-4 w-4" />
                  توليد التقرير
                </Button>
              </div>
              <Separator />
              <div className="flex flex-wrap gap-2">
                <Button variant="outline" size="sm"><FileText className="h-4 w-4" />PDF</Button>
                <Button variant="outline" size="sm"><FileSpreadsheet className="h-4 w-4" />Excel</Button>
                <Button variant="outline" size="sm"><FileText className="h-4 w-4" />CSV</Button>
                <Button variant="outline" size="sm"><Printer className="h-4 w-4" />طباعة</Button>
              </div>
            </CardContent>
          </Card>

          {/* KPI Row */}
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {[
              { label: "معدل الحضور", value: "93.5%", color: "#22C55E" },
              { label: "إجمالي أيام العمل", value: "22", color: "#3B82F6" },
              { label: "الغيابات", value: "47", color: "#F43F5E" },
              { label: "التأخرات", value: "23", color: "#F7B731" },
            ].map((k) => (
              <Card key={k.label}>
                <CardContent className="p-4">
                  <p className="text-xs text-muted-foreground">{k.label}</p>
                  <p className="mt-2 text-3xl font-extrabold" style={{ color: k.color }}>{k.value}</p>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Main Chart */}
          <Card>
            <CardHeader><CardTitle className="text-base">الحضور اليومي خلال الشهر</CardTitle></CardHeader>
            <CardContent>
              <div className="h-[300px] w-full">
                <ResponsiveContainer>
                  <AreaChart data={dailyData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                    <XAxis dataKey="day" tick={{ fontSize: 12 }} />
                    <YAxis tick={{ fontSize: 12 }} />
                    <Tooltip />
                    <Legend />
                    <Area type="monotone" dataKey="حاضر" stackId="1" stroke="#22C55E" fill="#22C55E" fillOpacity={0.7} />
                    <Area type="monotone" dataKey="غائب" stackId="1" stroke="#F43F5E" fill="#F43F5E" fillOpacity={0.7} />
                    <Area type="monotone" dataKey="إجازة" stackId="1" stroke="#3B82F6" fill="#3B82F6" fillOpacity={0.7} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Department breakdown */}
          <Card>
            <CardHeader><CardTitle className="text-base">معدل الحضور حسب القسم</CardTitle></CardHeader>
            <CardContent>
              <div className="h-[280px] w-full">
                <ResponsiveContainer>
                  <BarChart data={deptData} layout="vertical" margin={{ right: 30 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                    <XAxis type="number" domain={[80, 100]} tick={{ fontSize: 12 }} />
                    <YAxis type="category" dataKey="dept" tick={{ fontSize: 12 }} width={100} />
                    <Tooltip formatter={(v: number) => `${v}%`} />
                    <Bar dataKey="نسبة" fill="#00C2BA" radius={[0, 6, 6, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Detail Table */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-base">تفاصيل الحضور للموظفين</CardTitle>
              <Input placeholder="بحث..." className="w-[200px]" />
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="text-right">الموظف</TableHead>
                    <TableHead className="text-right">القسم</TableHead>
                    <TableHead className="text-right">أيام حضور</TableHead>
                    <TableHead className="text-right">غيابات</TableHead>
                    <TableHead className="text-right">تأخرات</TableHead>
                    <TableHead className="text-right">إجازات</TableHead>
                    <TableHead className="text-right">النسبة</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {employeeRows.map((r) => (
                    <TableRow key={r[0]}>
                      <TableCell className="font-medium">{r[0]}</TableCell>
                      <TableCell className="text-muted-foreground">{r[1]}</TableCell>
                      <TableCell>{r[2]}</TableCell>
                      <TableCell>{r[3]}</TableCell>
                      <TableCell>{r[4]}</TableCell>
                      <TableCell>{r[5]}</TableCell>
                      <TableCell>
                        <Badge
                          className={cn(
                            "font-mono",
                            r[6] >= 95 ? "bg-emerald-50 text-emerald-700" :
                            r[6] >= 85 ? "bg-amber-50 text-amber-700" :
                            "bg-rose-50 text-rose-700"
                          )}
                        >
                          {r[6]}%
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
                <span>عرض 1-12 من 247 موظف</span>
                <div className="flex gap-1">
                  <Button variant="outline" size="sm">السابق</Button>
                  <Button variant="outline" size="sm">التالي</Button>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* AI Insights */}
          <Card className="border-r-4 border-r-[#00C2BA]">
            <CardContent className="p-5">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#00C2BA] to-[#009E97] text-white">
                  <Bot className="h-5 w-5" />
                </div>
                <div className="flex-1">
                  <h3 className="font-bold">3 ملاحظات ذكية لهذا الشهر</h3>
                  <ul className="mt-3 space-y-2 text-sm">
                    <li className="flex gap-2"><span className="text-[#00C2BA]">●</span> قسم الإنتاج حقق أعلى معدل حضور (97.2%)</li>
                    <li className="flex gap-2"><span className="text-[#00C2BA]">●</span> الاثنين الأول من كل شهر يسجل أعلى نسبة غياب (8.3%)</li>
                    <li className="flex gap-2"><span className="text-[#00C2BA]">●</span> 5 موظفين لديهم نمط غياب متكرر أيام الأحد</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Scheduled Reports */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-base">التقارير المجدولة</CardTitle>
                <p className="mt-1 text-xs text-muted-foreground">تقارير يتم إرسالها تلقائياً</p>
              </div>
              <Button size="sm" className="bg-[#00C2BA] hover:bg-[#009E97] text-white">
                <Plus className="h-4 w-4" />إضافة جدولة
              </Button>
            </CardHeader>
            <CardContent className="space-y-3">
              {scheduled.map((s) => (
                <div key={s.name} className="flex flex-wrap items-center justify-between gap-3 rounded-xl border bg-muted/30 p-4">
                  <div className="flex-1 min-w-[200px]">
                    <p className="font-semibold">{s.name}</p>
                    <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1"><Calendar className="h-3 w-3" />{s.freq}</span>
                      <span className="flex items-center gap-1"><Mail className="h-3 w-3" />{s.recipients.join("، ")}</span>
                      <span>آخر إرسال: {s.lastSent}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={s.enabled ? "default" : "secondary"} className={s.enabled ? "bg-emerald-100 text-emerald-700 hover:bg-emerald-100" : ""}>
                      {s.enabled ? "نشط" : "متوقف"}
                    </Badge>
                    <Switch defaultChecked={s.enabled} />
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
