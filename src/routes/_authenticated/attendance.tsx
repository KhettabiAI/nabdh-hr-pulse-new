import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Calendar as CalendarIcon, Download, Plus, FileSpreadsheet, FileText, ChevronRight, ChevronLeft } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Table, TableHead, TableHeader, TableBody, TableRow, TableCell } from "@/components/ui/table";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import { initials } from "@/lib/employees-mock";
import { getEmployees } from "@/lib/api/employees";
import type { Employee } from "@/types/database";
import { useEffect } from "react";
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, BarChart, Bar } from "recharts";
import { useRole } from "@/lib/role-context";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/attendance")({
  head: () => ({ meta: [{ title: "الحضور — NUMID-HR" }] }),
  component: AttendancePage,
});

type Status = "P" | "A" | "L" | "T" | "H";
const statusMeta: Record<Status, { label: string; color: string; bg: string; dot: string }> = {
  P: { label: "حضور", color: "text-emerald-700", bg: "bg-emerald-100", dot: "bg-emerald-500" },
  A: { label: "غياب", color: "text-rose-700", bg: "bg-rose-100", dot: "bg-rose-500" },
  L: { label: "إجازة", color: "text-blue-700", bg: "bg-blue-100", dot: "bg-blue-500" },
  T: { label: "متأخر", color: "text-amber-700", bg: "bg-amber-100", dot: "bg-amber-500" },
  H: { label: "نصف يوم", color: "text-slate-700", bg: "bg-slate-200", dot: "bg-slate-400" },
};

const DAYS_IN_MONTH = 30;
const WEEKDAYS = ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];

// Deterministic mock attendance: per employee, per day
function genStatus(empIdx: number, day: number): Status {
  const dow = (day + empIdx) % 7;
  if (dow === 5 || dow === 6) return "P"; // weekend treated normal
  const seed = (empIdx * 31 + day * 17) % 100;
  if (empIdx === 3 && day > 5 && day < 12) return "L";
  if (seed < 5) return "A";
  if (seed < 12) return "T";
  if (seed < 15) return "H";
  return "P";
}

function calcRate(empIdx: number) {
  let p = 0;
  for (let d = 1; d <= DAYS_IN_MONTH; d++) {
    const s = genStatus(empIdx, d);
    if (s === "P" || s === "T") p++;
    else if (s === "H") p += 0.5;
  }
  return Math.round((p / DAYS_IN_MONTH) * 100);
}

function AttendancePage() {
  const { role } = useRole();
  const [view, setView] = useState<"calendar" | "table" | "summary">("calendar");
  const [activeEmp, setActiveEmp] = useState<number | null>(null);
  const [activeDay, setActiveDay] = useState<number | null>(null);
  const [employees, setEmployees] = useState<Employee[]>([]);

  useEffect(() => {
    getEmployees().then(setEmployees).catch(console.error);
  }, []);

  if (role === "employee") {
    // Show only the employee's own attendance, we can assume idx 0 for demo if available.
    return (
      <div className="space-y-6 animate-in fade-in duration-200">
        <div>
          <h1 className="text-2xl font-bold text-foreground">حضوري</h1>
          <p className="text-sm text-muted-foreground mt-1">تابع سجل حضورك ومواعيد الدخول والخروج الخاصة بك.</p>
        </div>
        {employees.length > 0 && <EmpAttendance idx={0} employees={employees} showHeader={false} />}
      </div>
    );
  }

  const trendData = useMemo(
    () =>
      Array.from({ length: DAYS_IN_MONTH }, (_, i) => {
        const day = i + 1;
        let present = 0, absent = 0, late = 0;
        employees.forEach((_, idx) => {
          const s = genStatus(idx, day);
          if (s === "P") present++;
          else if (s === "T") { present++; late++; }
          else if (s === "A") absent++;
        });
        const total = employees.length || 1;
        return { day: String(day), rate: Math.round((present / total) * 100), absent, late };
      }),
    [employees]
  );

  const deptData = useMemo(() => {
    const map = new Map<string, { p: number; t: number }>();
    employees.forEach((e, idx) => {
      const deptName = e.departments?.name ?? 'بدون قسم';
      const cur = map.get(deptName) ?? { p: 0, t: 0 };
      cur.t += DAYS_IN_MONTH;
      for (let d = 1; d <= DAYS_IN_MONTH; d++) {
        const s = genStatus(idx, d);
        if (s === "P" || s === "T") cur.p++;
        else if (s === "H") cur.p += 0.5;
      }
      map.set(deptName, cur);
    });
    return Array.from(map.entries()).map(([name, v]) => ({ name, rate: Math.round((v.p / v.t) * 100) }));
  }, [employees]);

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-foreground">الحضور والانصراف</h1>
          <p className="text-sm text-muted-foreground mt-1">يونيو 2025</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="outline" size="sm"><ChevronRight className="w-4 h-4" /></Button>
          <Button variant="outline" size="sm" className="font-medium"><CalendarIcon className="w-4 h-4 ml-1" /> يونيو 2025</Button>
          <Button variant="outline" size="sm"><ChevronLeft className="w-4 h-4" /></Button>
          <Button variant="outline" size="sm"><FileSpreadsheet className="w-4 h-4 ml-1" /> CSV</Button>
          <Button variant="outline" size="sm"><FileText className="w-4 h-4 ml-1" /> Excel</Button>
          <Button size="sm" className="bg-[#00C2BA] hover:bg-[#009E97] text-white"><Plus className="w-4 h-4 ml-1" /> تسجيل حضور يدوي</Button>
        </div>
      </div>

      <Tabs value={view} onValueChange={(v) => setView(v as typeof view)}>
        <TabsList>
          <TabsTrigger value="calendar">التقويم</TabsTrigger>
          <TabsTrigger value="table">الجدول</TabsTrigger>
          <TabsTrigger value="summary">الملخص</TabsTrigger>
        </TabsList>

        {/* CALENDAR */}
        <TabsContent value="calendar" className="mt-6">
          <Card className="p-5">
            <div className="grid grid-cols-7 gap-2 mb-2 text-center text-xs font-medium text-muted-foreground">
              {WEEKDAYS.map((d) => <div key={d}>{d}</div>)}
            </div>
            <div className="grid grid-cols-7 gap-2">
              {Array.from({ length: DAYS_IN_MONTH }, (_, i) => {
                const day = i + 1;
                const isToday = day === 12;
                let p = 0, a = 0, l = 0, t = 0;
                employees.forEach((_, idx) => {
                  const s = genStatus(idx, day);
                  if (s === "P") p++; else if (s === "A") a++; else if (s === "L") l++; else if (s === "T") t++;
                });
                return (
                  <button
                    key={day}
                    onClick={() => setActiveDay(day)}
                    className={cn(
                      "aspect-square rounded-xl border p-2 text-right transition hover:shadow-md hover:border-[#00C2BA] flex flex-col",
                      isToday ? "border-[#00C2BA] border-2 bg-teal-50" : "border-border bg-white"
                    )}
                  >
                    <div className="text-sm font-bold">{day}</div>
                    <div className="flex flex-wrap gap-0.5 mt-auto justify-end">
                      {p > 0 && <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />}
                      {t > 0 && <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />}
                      {a > 0 && <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />}
                      {l > 0 && <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />}
                    </div>
                    <div className="text-[10px] text-muted-foreground mt-1">{p}/{employees.length}</div>
                  </button>
                );
              })}
            </div>
            <div className="flex flex-wrap gap-3 mt-4 text-xs">
              {(Object.keys(statusMeta) as Status[]).map((k) => (
                <div key={k} className="flex items-center gap-1.5">
                  <span className={cn("w-2.5 h-2.5 rounded-full", statusMeta[k].dot)} />
                  {statusMeta[k].label}
                </div>
              ))}
            </div>
          </Card>
        </TabsContent>

        {/* TABLE */}
        <TabsContent value="table" className="mt-6">
          <Card className="p-0 overflow-hidden">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="text-right sticky right-0 bg-white min-w-[180px] z-10">الموظف</TableHead>
                    {Array.from({ length: DAYS_IN_MONTH }, (_, i) => (
                      <TableHead key={i} className="text-center px-1 text-xs">{i + 1}</TableHead>
                    ))}
                    <TableHead className="text-center sticky left-0 bg-white min-w-[80px] z-10">%</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {employees.map((e, idx) => {
                    const rate = calcRate(idx);
                    return (
                      <TableRow key={e.id} className="cursor-pointer" onClick={() => setActiveEmp(idx)}>
                        <TableCell className="sticky right-0 bg-white z-10">
                          <div className="flex items-center gap-2">
                            <Avatar className="w-7 h-7"><AvatarFallback className="text-xs bg-[#0F1E38] text-white">{initials(e.full_name)}</AvatarFallback></Avatar>
                            <div className="text-sm font-medium">{e.full_name}</div>
                          </div>
                        </TableCell>
                        {Array.from({ length: DAYS_IN_MONTH }, (_, i) => {
                          const s = genStatus(idx, i + 1);
                          const m = statusMeta[s];
                          return (
                            <TableCell key={i} className="p-1 text-center">
                              <span className={cn("inline-flex w-6 h-6 items-center justify-center rounded-full text-[10px] font-bold", m.bg, m.color)}>
                                {s === "T" ? "⚠" : s === "H" ? "½" : s}
                              </span>
                            </TableCell>
                          );
                        })}
                        <TableCell className="sticky left-0 bg-white z-10 text-center">
                          <span className={cn("font-bold", rate >= 90 ? "text-emerald-600" : rate >= 75 ? "text-amber-600" : "text-rose-600")}>{rate}%</span>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          </Card>
        </TabsContent>

        {/* SUMMARY */}
        <TabsContent value="summary" className="mt-6 space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <KPI label="معدل الحضور" value="93.5%" color="text-emerald-600" />
            <KPI label="إجمالي الغيابات" value="47" color="text-rose-600" />
            <KPI label="التأخرات" value="23" color="text-amber-600" />
            <KPI label="ساعات إضافية" value="342" suffix="ساعة" color="text-[#00C2BA]" />
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <Card className="p-5">
              <h3 className="font-bold mb-4">اتجاه الحضور الشهري</h3>
              <ResponsiveContainer width="100%" height={260}>
                <LineChart data={trendData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="day" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} domain={[60, 100]} />
                  <Tooltip />
                  <Line type="monotone" dataKey="rate" stroke="#00C2BA" strokeWidth={2.5} dot={{ r: 3 }} />
                </LineChart>
              </ResponsiveContainer>
            </Card>
            <Card className="p-5">
              <h3 className="font-bold mb-4">معدل الحضور حسب القسم</h3>
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={deptData} layout="vertical">
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis type="number" tick={{ fontSize: 11 }} domain={[0, 100]} />
                  <YAxis type="category" dataKey="name" tick={{ fontSize: 11 }} width={90} />
                  <Tooltip />
                  <Bar dataKey="rate" fill="#0F1E38" radius={[0, 6, 6, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      {/* Employee day-detail sheet */}
      <Sheet open={activeEmp !== null} onOpenChange={(o) => !o && setActiveEmp(null)}>
        <SheetContent side="right" className="w-full sm:max-w-lg overflow-y-auto">
          {activeEmp !== null && <EmpAttendance idx={activeEmp} employees={employees} />}
        </SheetContent>
      </Sheet>

      {/* Day summary sheet */}
      <Sheet open={activeDay !== null} onOpenChange={(o) => !o && setActiveDay(null)}>
        <SheetContent side="right" className="w-full sm:max-w-md overflow-y-auto">
          {activeDay !== null && <DaySummary day={activeDay} employees={employees} />}
        </SheetContent>
      </Sheet>
    </div>
  );
}

function KPI({ label, value, suffix, color }: { label: string; value: string; suffix?: string; color: string }) {
  return (
    <Card className="p-5">
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className={cn("text-3xl font-extrabold mt-2", color)}>
        {value} {suffix && <span className="text-sm font-medium text-muted-foreground">{suffix}</span>}
      </div>
    </Card>
  );
}

function EmpAttendance({ idx, employees, showHeader = true }: { idx: number; employees: Employee[]; showHeader?: boolean }) {
  const e = employees[idx];
  if (!e) return null;
  const counts = { P: 0, A: 0, L: 0, T: 0, H: 0 } as Record<Status, number>;
  for (let d = 1; d <= DAYS_IN_MONTH; d++) counts[genStatus(idx, d)]++;
  return (
    <div className={cn(!showHeader && "space-y-6")}>
      {showHeader && (
        <SheetHeader>
          <SheetTitle>سجل حضور الموظف</SheetTitle>
          <SheetDescription>تفاصيل شهر يونيو 2025</SheetDescription>
        </SheetHeader>
      )}
      <Card className="p-4 mt-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Avatar className="w-12 h-12"><AvatarFallback className="bg-[#0F1E38] text-white">{initials(e.full_name)}</AvatarFallback></Avatar>
          <div>
            <div className="font-bold">{e.full_name}</div>
            <div className="text-xs text-muted-foreground">{e.title} — {e.departments?.name ?? 'بدون قسم'}</div>
          </div>
        </div>
        {!showHeader && (
          <Button className="bg-[#00C2BA] hover:bg-[#009E97] text-white" onClick={() => toast.success("تم تسجيل الحضور/الانصراف بنجاح")}>
            تسجيل الحضور الآن
          </Button>
        )}
      </Card>

      <div className="grid grid-cols-5 gap-2 mt-4">
        {(Object.keys(counts) as Status[]).map((k) => (
          <Card key={k} className="p-3 text-center">
            <div className={cn("text-2xl font-bold", statusMeta[k].color)}>{counts[k]}</div>
            <div className="text-[10px] text-muted-foreground mt-1">{statusMeta[k].label}</div>
          </Card>
        ))}
      </div>

      <div className="mt-5">
        <h4 className="font-bold text-sm mb-2">تقويم الشهر</h4>
        <div className="grid grid-cols-7 gap-1">
          {Array.from({ length: DAYS_IN_MONTH }, (_, i) => {
            const s = genStatus(idx, i + 1);
            return (
              <div key={i} className={cn("aspect-square rounded text-xs flex items-center justify-center font-semibold", statusMeta[s].bg, statusMeta[s].color)}>
                {i + 1}
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-5">
        <h4 className="font-bold text-sm mb-2">أوقات الدخول والخروج</h4>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="text-right">اليوم</TableHead>
              <TableHead className="text-right">دخول</TableHead>
              <TableHead className="text-right">خروج</TableHead>
              <TableHead className="text-right">إضافي</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {Array.from({ length: 5 }, (_, i) => (
              <TableRow key={i}>
                <TableCell>{i + 8}/06</TableCell>
                <TableCell>{i % 2 === 0 ? "08:02" : "07:58"}</TableCell>
                <TableCell>{i % 3 === 0 ? "17:45" : "17:01"}</TableCell>
                <TableCell className="text-[#00C2BA] font-medium">{i % 3 === 0 ? "0:45" : "—"}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

function DaySummary({ day, employees }: { day: number; employees: Employee[] }) {
  const counts = { P: 0, A: 0, L: 0, T: 0, H: 0 } as Record<Status, number>;
  employees.forEach((_, idx) => counts[genStatus(idx, day)]++);
  return (
    <>
      <SheetHeader>
        <SheetTitle>ملخص يوم {day} يونيو</SheetTitle>
        <SheetDescription>إحصائيات الحضور لهذا اليوم.</SheetDescription>
      </SheetHeader>
      <div className="grid grid-cols-5 gap-2 mt-5">
        {(Object.keys(counts) as Status[]).map((k) => (
          <Card key={k} className="p-3 text-center">
            <div className={cn("text-2xl font-bold", statusMeta[k].color)}>{counts[k]}</div>
            <div className="text-[10px] text-muted-foreground mt-1">{statusMeta[k].label}</div>
          </Card>
        ))}
      </div>
      <div className="mt-5 space-y-1.5">
        {employees.map((e, idx) => {
          const s = genStatus(idx, day);
          return (
            <div key={e.id} className="flex items-center justify-between p-2 rounded-lg hover:bg-muted/40">
              <div className="flex items-center gap-2">
                <Avatar className="w-7 h-7"><AvatarFallback className="text-xs bg-[#0F1E38] text-white">{initials(e.full_name)}</AvatarFallback></Avatar>
                <span className="text-sm">{e.full_name}</span>
              </div>
              <Badge variant="outline" className={cn(statusMeta[s].bg, statusMeta[s].color, "border-0")}>{statusMeta[s].label}</Badge>
            </div>
          );
        })}
      </div>
    </>
  );
}
