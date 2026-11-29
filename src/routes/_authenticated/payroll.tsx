import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Eye, CheckCircle2, Download, Bot, AlertTriangle, ChevronDown, ChevronUp, QrCode, FileText } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Table, TableHead, TableHeader, TableBody, TableRow, TableCell } from "@/components/ui/table";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import { initials, formatDZD } from "@/lib/employees-mock";
import { getEmployees } from "@/lib/api/employees";
import type { Employee } from "@/types/database";
import { useEffect } from "react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/payroll")({
  head: () => ({ meta: [{ title: "الرواتب — NUMID-HR" }] }),
  component: PayrollPage,
});

type PayStatus = "calculated" | "reviewed" | "approved" | "error";
const payStatusMeta: Record<PayStatus, { label: string; cls: string }> = {
  calculated: { label: "محسوب", cls: "bg-slate-100 text-slate-700 border-slate-200" },
  reviewed: { label: "مراجع", cls: "bg-blue-100 text-blue-700 border-blue-200" },
  approved: { label: "معتمد", cls: "bg-emerald-100 text-emerald-700 border-emerald-200" },
  error: { label: "خطأ", cls: "bg-rose-100 text-rose-700 border-rose-200" },
};

const STAGES = [
  { label: "جمع البيانات", done: true },
  { label: "المراجعة التلقائية", done: true },
  { label: "مراجعة الموارد البشرية", done: false, active: true },
  { label: "الاعتماد النهائي", done: false },
  { label: "الصرف", done: false },
];

function calcPay(e: Employee, idx: number) {
  const base = e.base_salary;
  const housing = Math.round(base * 0.1);
  const transport = 8000;
  const bonus = idx % 4 === 0 ? 15000 : 0;
  const overtimeHrs = (idx * 3) % 18;
  const overtimePay = overtimeHrs * 850;
  const earnings = base + housing + transport + bonus + overtimePay;
  const tax = Math.round(earnings * 0.13);
  const social = Math.round(base * 0.09);
  const advance = idx % 5 === 0 ? 10000 : 0;
  const deductions = tax + social + advance;
  const net = earnings - deductions;
  const status: PayStatus = idx % 9 === 3 ? "error" : idx % 4 === 0 ? "approved" : idx % 3 === 0 ? "reviewed" : "calculated";
  return { base, housing, transport, bonus, overtimeHrs, overtimePay, earnings, tax, social, advance, deductions, net, status };
}

const AI_ISSUES = [
  { emp: "كريم حداد", issue: "ساعات إضافية تتجاوز الحد المسموح (24 ساعة)" },
  { emp: "فاطمة عيساوي", issue: "راتب أقل من الحد الأدنى المعلن للمتدربين" },
  { emp: "خالد مرابط", issue: "موظف موقوف — يحتاج تأكيد قبل الصرف" },
];

const HISTORY = [
  { m: "مايو 2025", total: 20_650_000, n: 245, s: "صُرف" },
  { m: "أبريل 2025", total: 20_410_000, n: 243, s: "صُرف" },
  { m: "مارس 2025", total: 20_280_000, n: 242, s: "صُرف" },
  { m: "فبراير 2025", total: 19_950_000, n: 240, s: "صُرف" },
  { m: "يناير 2025", total: 19_820_000, n: 238, s: "صُرف" },
  { m: "ديسمبر 2024", total: 22_140_000, n: 238, s: "صُرف" },
];

function PayrollPage() {
  const [active, setActive] = useState<number | null>(null);
  const [aiOpen, setAiOpen] = useState(true);
  const [employees, setEmployees] = useState<Employee[]>([]);

  useEffect(() => {
    getEmployees().then(setEmployees).catch(console.error);
  }, []);

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-foreground">مسير رواتب — يونيو 2025</h1>
            <Badge variant="outline" className="bg-amber-100 text-amber-700 border-amber-200">في الإعداد</Badge>
          </div>
          <p className="text-sm text-muted-foreground mt-1">S.A.R.L SOTRAS</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm"><Eye className="w-4 h-4 ml-1" /> معاينة</Button>
          <Button size="sm" className="bg-[#00C2BA] hover:bg-[#009E97] text-white"><CheckCircle2 className="w-4 h-4 ml-1" /> اعتماد نهائي</Button>
          <Button variant="outline" size="sm"><Download className="w-4 h-4 ml-1" /> تصدير PDF</Button>
        </div>
      </div>

      {/* Stepper */}
      <Card className="p-5">
        <div className="flex items-center justify-between gap-2 overflow-x-auto">
          {STAGES.map((s, i) => (
            <div key={s.label} className="flex items-center gap-2 flex-shrink-0">
              <div className={cn(
                "w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold border-2",
                s.done && "bg-emerald-500 border-emerald-500 text-white",
                s.active && "bg-amber-100 border-amber-400 text-amber-700 animate-pulse",
                !s.done && !s.active && "bg-muted border-border text-muted-foreground",
              )}>
                {s.done ? "✓" : s.active ? "⏳" : i + 1}
              </div>
              <div className={cn("text-sm font-medium whitespace-nowrap", !s.done && !s.active && "text-muted-foreground")}>{s.label}</div>
              {i < STAGES.length - 1 && <div className={cn("w-8 h-0.5", s.done ? "bg-emerald-500" : "bg-border")} />}
            </div>
          ))}
        </div>
      </Card>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <KPI label="إجمالي الرواتب" value={formatDZD(employees.reduce((acc, e, idx) => acc + calcPay(e, idx).net, 0))} color="text-[#0F1E38]" />
        <KPI label="عدد الموظفين" value={employees.length.toString()} color="text-[#00C2BA]" />
        <KPI label="التعويضات" value={formatDZD(employees.reduce((acc, e, idx) => { const p = calcPay(e, idx); return acc + p.housing + p.transport + p.bonus; }, 0))} color="text-emerald-600" />
        <KPI label="الاستقطاعات" value={formatDZD(employees.reduce((acc, e, idx) => acc + calcPay(e, idx).deductions, 0))} color="text-rose-600" />
      </div>

      {/* AI Alert */}
      <Card className="border-r-4 border-r-[#00C2BA] p-5">
        <button className="w-full flex items-center justify-between" onClick={() => setAiOpen((o) => !o)}>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-teal-100 flex items-center justify-center">
              <Bot className="w-5 h-5 text-[#00C2BA]" />
            </div>
            <div className="text-right">
              <div className="font-bold">تنبيه ذكي: رصد النظام 3 تناقضات تحتاج مراجعة</div>
              <div className="text-xs text-muted-foreground mt-0.5">قبل اعتماد المسير، يُنصح بمراجعة العناصر التالية.</div>
            </div>
          </div>
          {aiOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>
        {aiOpen && (
          <div className="mt-4 space-y-2">
            {AI_ISSUES.map((it, i) => (
              <div key={i} className="flex items-start justify-between gap-3 p-3 rounded-lg bg-amber-50 border border-amber-200">
                <div className="flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-amber-600 mt-0.5" />
                  <div>
                    <div className="font-medium text-sm">{it.emp}</div>
                    <div className="text-xs text-muted-foreground mt-0.5">{it.issue}</div>
                  </div>
                </div>
                <Button size="sm" variant="outline">مراجعة</Button>
              </div>
            ))}
          </div>
        )}
      </Card>

      <Tabs defaultValue="current">
        <TabsList>
          <TabsTrigger value="current">المسير الحالي</TabsTrigger>
          <TabsTrigger value="history">السجل التاريخي</TabsTrigger>
        </TabsList>

        <TabsContent value="current" className="mt-6">
          <Card className="p-0 overflow-hidden">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="text-right">الموظف</TableHead>
                    <TableHead className="text-right">الراتب الأساسي</TableHead>
                    <TableHead className="text-right">التعويضات</TableHead>
                    <TableHead className="text-right">ساعات إضافية</TableHead>
                    <TableHead className="text-right">الاستقطاعات</TableHead>
                    <TableHead className="text-right">صافي الراتب</TableHead>
                    <TableHead className="text-right">الحالة</TableHead>
                    <TableHead className="text-right">القسيمة</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {employees.map((e, idx) => {
                    const p = calcPay(e, idx);
                    return (
                      <TableRow key={e.id} className="cursor-pointer" onClick={() => setActive(idx)}>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Avatar className="w-7 h-7"><AvatarFallback className="text-xs bg-[#0F1E38] text-white">{initials(e.full_name)}</AvatarFallback></Avatar>
                            <div>
                              <div className="text-sm font-medium">{e.full_name}</div>
                              <div className="text-xs text-muted-foreground">{e.emp_no}</div>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>{formatDZD(p.base)}</TableCell>
                        <TableCell className="text-emerald-600">{formatDZD(p.housing + p.transport + p.bonus)}</TableCell>
                        <TableCell>{p.overtimeHrs > 0 ? `${p.overtimeHrs} ساعة` : "—"}</TableCell>
                        <TableCell className="text-rose-600">{formatDZD(p.deductions)}</TableCell>
                        <TableCell className="font-bold text-[#00C2BA]">{formatDZD(p.net)}</TableCell>
                        <TableCell>
                          <Badge variant="outline" className={payStatusMeta[p.status].cls}>{payStatusMeta[p.status].label}</Badge>
                        </TableCell>
                        <TableCell>
                          <Button variant="ghost" size="sm" onClick={(ev) => { ev.stopPropagation(); setActive(idx); }}>
                            <FileText className="w-4 h-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </div>
          </Card>
        </TabsContent>

        <TabsContent value="history" className="mt-6">
          <Card className="p-0 overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="text-right">الشهر</TableHead>
                  <TableHead className="text-right">الإجمالي</TableHead>
                  <TableHead className="text-right">عدد الموظفين</TableHead>
                  <TableHead className="text-right">الحالة</TableHead>
                  <TableHead className="text-right">الإجراءات</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {HISTORY.map((h) => (
                  <TableRow key={h.m}>
                    <TableCell className="font-medium">{h.m}</TableCell>
                    <TableCell>{formatDZD(h.total)}</TableCell>
                    <TableCell>{h.n}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className="bg-emerald-100 text-emerald-700 border-emerald-200">{h.s}</Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Button variant="ghost" size="sm"><Eye className="w-4 h-4" /></Button>
                        <Button variant="ghost" size="sm"><Download className="w-4 h-4" /></Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </TabsContent>
      </Tabs>

      <Sheet open={active !== null} onOpenChange={(o) => !o && setActive(null)}>
        <SheetContent side="right" className="w-full sm:max-w-xl overflow-y-auto">
          {active !== null && <Payslip idx={active} employees={employees} />}
        </SheetContent>
      </Sheet>
    </div>
  );
}

function KPI({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <Card className="p-5">
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className={cn("text-2xl font-extrabold mt-2", color)}>{value}</div>
    </Card>
  );
}


function Payslip({ idx, employees }: { idx: number; employees: Employee[] }) {
  const e = employees[idx];
  const p = calcPay(e, idx);
  return (
    <>
      <SheetHeader>
        <SheetTitle>قسيمة الراتب</SheetTitle>
        <SheetDescription>يونيو 2025</SheetDescription>
      </SheetHeader>

      <div className="mt-5 border rounded-xl overflow-hidden bg-white">
        <div className="bg-gradient-to-l from-[#0F1E38] to-[#1A2D50] text-white p-5">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-xs opacity-80">NUMID-HR</div>
              <div className="text-lg font-bold">S.A.R.L SOTRAS</div>
              <div className="text-xs opacity-80">غرداية، الجزائر</div>
            </div>
            <div className="text-left">
              <div className="text-xs opacity-80">قسيمة راتب</div>
              <div className="text-base font-bold">يونيو 2025</div>
            </div>
          </div>
        </div>

        <div className="p-5 space-y-5">
          <div className="grid grid-cols-2 gap-3 text-sm">
            <div><div className="text-muted-foreground text-xs">الاسم</div><div className="font-medium">{e.full_name}</div></div>
            <div><div className="text-muted-foreground text-xs">الرقم</div><div className="font-medium">{e.emp_no}</div></div>
            <div><div className="text-muted-foreground text-xs">القسم</div><div className="font-medium">{e.departments?.name ?? 'بدون قسم'}</div></div>
            <div><div className="text-muted-foreground text-xs">المنصب</div><div className="font-medium">{e.title}</div></div>
          </div>

          <div>
            <h4 className="text-sm font-bold text-emerald-700 mb-2">الاستحقاقات</h4>
            <div className="border rounded-lg overflow-hidden">
              <Row label="الراتب الأساسي" value={formatDZD(p.base)} />
              {p.housing > 0 && <Row label="تعويض السكن" value={formatDZD(p.housing)} />}
              {p.transport > 0 && <Row label="تعويض النقل" value={formatDZD(p.transport)} />}
              {p.bonus > 0 && <Row label="علاوة أداء" value={formatDZD(p.bonus)} />}
              {p.overtimePay > 0 && <Row label={`ساعات إضافية (${p.overtimeHrs}س)`} value={formatDZD(p.overtimePay)} />}
              <Row label="إجمالي الاستحقاقات" value={formatDZD(p.earnings)} bold />
            </div>
          </div>

          <div>
            <h4 className="text-sm font-bold text-rose-700 mb-2">الاستقطاعات</h4>
            <div className="border rounded-lg overflow-hidden">
              {p.tax > 0 && <Row label="ضريبة الدخل (IRG)" value={formatDZD(p.tax)} />}
              {p.social > 0 && <Row label="الضمان الاجتماعي (CNAS)" value={formatDZD(p.social)} />}
              {p.advance > 0 && <Row label="استرداد سلفة" value={formatDZD(p.advance)} />}
              <Row label="إجمالي الاستقطاعات" value={formatDZD(p.deductions)} bold />
            </div>
          </div>

          <div className="bg-teal-50 border-2 border-[#00C2BA] rounded-xl p-4 flex items-center justify-between">
            <div className="text-sm font-bold">صافي الراتب</div>
            <div className="text-2xl font-extrabold text-[#00C2BA]">{formatDZD(p.net)}</div>
          </div>

          <div className="flex items-center justify-between pt-2 border-t">
            <div className="w-16 h-16 bg-muted rounded-lg flex items-center justify-center text-muted-foreground">
              <QrCode className="w-10 h-10" />
            </div>
            <Button className="bg-[#0F1E38] hover:bg-[#1A2D50] text-white" onClick={() => toast.success("جاري تحميل القسيمة")}>
              <Download className="w-4 h-4 ml-2" /> تحميل PDF
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}

function Row({ label, value, bold }: { label: string; value: string; bold?: boolean }) {
  return (
    <div className={cn("flex items-center justify-between px-3 py-2 border-b last:border-b-0 text-sm", bold && "bg-muted/40 font-bold")}>
      <span>{label}</span>
      <span>{value}</span>
    </div>
  );
}
