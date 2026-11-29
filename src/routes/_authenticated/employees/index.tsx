import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import {
  Search, SlidersHorizontal, Plus, LayoutGrid, List, Phone, Mail,
  ArrowLeft, Eye, Edit, MessageSquare,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { statusMap, initials, formatDZD } from "@/lib/employees-mock";
import { getEmployees, getDepartments } from '@/lib/api/employees';
import type { Employee, Department } from '@/types/database';
import { useEffect } from "react";
import { AddEmployeeSheet } from "@/components/employees/AddEmployeeSheet";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";

export const Route = createFileRoute("/_authenticated/employees/")({
  head: () => ({ meta: [{ title: "الموظفون — NUMID-HR" }] }),
  component: EmployeesPage,
});

function EmployeesPage() {
  const [view, setView] = useState<"grid" | "table">("grid");
  const [query, setQuery] = useState("");
  const [addOpen, setAddOpen] = useState(false);
  const [filterOpen, setFilterOpen] = useState(false);

  const [employees, setEmployees] = useState<Employee[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getEmployees(), getDepartments()])
      .then(([emps, depts]) => {
        setEmployees(emps);
        setDepartments(depts);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim();
    if (!q) return employees;
    return employees.filter((e) =>
      e.full_name.includes(q) || e.emp_no.includes(q) || (e.departments?.name ?? '').includes(q) || e.title.includes(q)
    );
  }, [query, employees]);

  const deptStats = useMemo(() => {
    const map = new Map<string, { count: number; color: string }>();
    employees.forEach((e) => {
      const deptName = e.departments?.name ?? 'بدون قسم';
      const deptColor = e.departments?.color ?? '#94A3B8';
      const cur = map.get(deptName) ?? { count: 0, color: deptColor };
      map.set(deptName, { count: cur.count + 1, color: deptColor });
    });
    return Array.from(map, ([name, v]) => ({ name, value: v.count, color: v.color }));
  }, [employees]);

  const contractStats = useMemo(() => {
    const counts: Record<string, number> = {};
    employees.forEach((e) => { counts[e.contract_type] = (counts[e.contract_type] ?? 0) + 1; });
    const colors: Record<string, string> = { "دائم": "#00C2BA", "مؤقت": "#F59E0B", "متدرب": "#6366F1" };
    return Object.entries(counts).map(([name, value]) => ({ name, value, color: colors[name] ?? '#94A3B8' }));
  }, [employees]);

  if (loading) return <div className="flex items-center justify-center h-64"><div className="h-8 w-8 rounded-full border-4 border-[#00C2BA] border-t-transparent animate-spin" /></div>;

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="flex items-center gap-3">
          <h2 className="text-2xl font-extrabold text-slate-900">الموظفون</h2>
          <Badge className="bg-teal-100 text-teal-700 hover:bg-teal-100 border-0 font-bold">247 موظف</Badge>
        </div>
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
          <div className="relative flex-1 sm:w-80">
            <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
            <Input
              value={query} onChange={(e) => setQuery(e.target.value)}
              placeholder="ابحث بالاسم، الرقم، القسم..."
              className="pr-10 text-right bg-white"
            />
          </div>
          <Button variant="outline" onClick={() => setFilterOpen(true)}>
            <SlidersHorizontal size={16} /> تصفية
          </Button>
          <Button className="bg-teal-500 hover:bg-teal-600 text-white" onClick={() => setAddOpen(true)}>
            <Plus size={16} /> إضافة موظف
          </Button>
        </div>
      </div>

      {/* View toggle */}
      <div className="flex items-center justify-between">
        <div className="inline-flex bg-white border border-slate-200 rounded-xl p-1 shadow-sm">
          <button
            onClick={() => setView("grid")}
            className={`flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-sm font-semibold transition-all ${
              view === "grid" ? "bg-[#0F1E38] text-white" : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <LayoutGrid size={15} /> شبكة
          </button>
          <button
            onClick={() => setView("table")}
            className={`flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-sm font-semibold transition-all ${
              view === "table" ? "bg-[#0F1E38] text-white" : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <List size={15} /> جدول
          </button>
        </div>
        <p className="text-xs text-slate-500">{filtered.length} نتيجة</p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-4 gap-5">
        <div className="xl:col-span-3">
          {view === "grid" ? <GridView employees={filtered} /> : <TableView employees={filtered} />}
        </div>
        <StatsSidebar deptStats={deptStats} contractStats={contractStats} />
      </div>

      <AddEmployeeSheet open={addOpen} onOpenChange={setAddOpen} />
      <FilterSheet open={filterOpen} onOpenChange={setFilterOpen} departments={departments} />
    </div>
  );
}

// ============= GRID =============
function GridView({ employees }: { employees: Employee[] }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-4">
      {employees.map((e) => {
        const st = statusMap[e.status as keyof typeof statusMap] ?? statusMap.active;
        const deptColor = e.departments?.color ?? '#00C2BA';
        const deptName = e.departments?.name ?? 'بدون قسم';
        return (
          <Card key={e.id}
            className="group relative rounded-2xl overflow-hidden border border-slate-200 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200">
            <div className="h-20 relative" style={{ background: `linear-gradient(135deg, ${deptColor}dd, ${deptColor}88)` }}>
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.25),transparent_60%)]" />
            </div>
            <div className="px-5 pb-5 -mt-9 relative">
              <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-white text-xl font-extrabold shadow-lg border-4 border-white"
                style={{ background: deptColor }}>
                {initials(e.full_name)}
              </div>
              <div className="mt-3">
                <h3 className="font-bold text-slate-900 text-base leading-tight">{e.full_name}</h3>
                <p className="text-xs text-slate-500 mt-0.5">{e.title}</p>
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5">
                <Badge variant="outline" className="text-[11px] font-semibold border-slate-200 text-slate-600">{deptName}</Badge>
                <Badge variant="outline" className="text-[11px] font-semibold border-slate-200 text-slate-600">{e.contract_type}</Badge>
              </div>
              <div className="mt-3 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full" style={{ background: st.dot }} />
                <span className={`text-xs font-semibold ${st.text}`}>{st.label}</span>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                <div className="flex gap-1.5">
                  <button className="w-8 h-8 rounded-lg bg-slate-50 text-slate-500 hover:bg-teal-50 hover:text-teal-600 flex items-center justify-center transition-colors">
                    <Phone size={14} />
                  </button>
                  <button className="w-8 h-8 rounded-lg bg-slate-50 text-slate-500 hover:bg-teal-50 hover:text-teal-600 flex items-center justify-center transition-colors">
                    <Mail size={14} />
                  </button>
                </div>
                <Link to="/employees/$id" params={{ id: e.id }}
                  className="w-8 h-8 rounded-lg bg-[#0F1E38] text-white hover:bg-[#1A2D50] flex items-center justify-center transition-colors">
                  <ArrowLeft size={14} />
                </Link>
              </div>
            </div>

            {/* Hover overlay */}
            <div className="absolute inset-0 bg-[#0F1E38]/85 opacity-0 group-hover:opacity-100 transition-opacity duration-200 flex items-center justify-center gap-3 pointer-events-none">
              <div className="pointer-events-auto flex gap-3">
                <Link to="/employees/$id" params={{ id: e.id }}
                  className="w-11 h-11 rounded-full bg-white text-[#0F1E38] flex items-center justify-center hover:bg-teal-500 hover:text-white transition-colors">
                  <Eye size={18} />
                </Link>
                <button className="w-11 h-11 rounded-full bg-white text-[#0F1E38] flex items-center justify-center hover:bg-teal-500 hover:text-white transition-colors">
                  <Edit size={18} />
                </button>
                <button className="w-11 h-11 rounded-full bg-white text-[#0F1E38] flex items-center justify-center hover:bg-teal-500 hover:text-white transition-colors">
                  <MessageSquare size={18} />
                </button>
              </div>
            </div>
          </Card>
        );
      })}
    </div>
  );
}

// ============= TABLE =============
function TableView({ employees }: { employees: Employee[] }) {
  return (
    <Card className="rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-right text-sm">
          <thead className="bg-slate-50 text-xs text-slate-500 uppercase">
            <tr>
              {["الموظف", "القسم", "المنصب", "تاريخ التوظيف", "نوع العقد", "الراتب", "الحالة", "إجراءات"].map((h) => (
                <th key={h} className="px-4 py-3 font-semibold whitespace-nowrap">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {employees.map((e) => {
              const st = statusMap[e.status as keyof typeof statusMap] ?? statusMap.active;
              const deptColor = e.departments?.color ?? '#00C2BA';
              const deptName = e.departments?.name ?? 'بدون قسم';
              return (
                <tr key={e.id} className="hover:bg-slate-50/70 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold text-sm flex-shrink-0"
                        style={{ background: deptColor }}>{initials(e.full_name)}</div>
                      <div>
                        <p className="font-semibold text-slate-900">{e.full_name}</p>
                        <p className="text-xs text-slate-400">رقم {e.emp_no}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-slate-600">{deptName}</td>
                  <td className="px-4 py-3 text-slate-600">{e.title}</td>
                  <td className="px-4 py-3 text-slate-500">{new Date(e.hire_date).toLocaleDateString('ar-DZ')}</td>
                  <td className="px-4 py-3">
                    <Badge variant="outline" className="font-semibold border-slate-200 text-slate-600">{e.contract_type}</Badge>
                  </td>
                  <td className="px-4 py-3 font-bold text-slate-900">{formatDZD(e.base_salary)}</td>
                  <td className="px-4 py-3">
                    <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full ${st.bg}`}>
                      <span className="w-1.5 h-1.5 rounded-full" style={{ background: st.dot }} />
                      <span className={`text-xs font-semibold ${st.text}`}>{st.label}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <Link to="/employees/$id" params={{ id: e.id }}
                      className="text-teal-600 hover:text-teal-700 font-semibold text-xs">عرض الملف</Link>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="flex items-center justify-between p-4 border-t border-slate-100 bg-slate-50/50">
        <p className="text-xs text-slate-500">عرض 1-{employees.length} من {employees.length}</p>
        <div className="flex gap-1">
          <button className="w-8 h-8 rounded-lg bg-white border border-slate-200 text-slate-500 hover:bg-slate-50">‹</button>
          <button className="w-8 h-8 rounded-lg bg-[#0F1E38] text-white font-bold">1</button>
          <button className="w-8 h-8 rounded-lg bg-white border border-slate-200 text-slate-500 hover:bg-slate-50">›</button>
        </div>
      </div>
    </Card>
  );
}

// ============= SIDEBAR =============
function StatsSidebar({ deptStats, contractStats }: { deptStats: any[]; contractStats: any[] }) {
  return (
    <div className="space-y-4">
      <Card className="rounded-2xl p-5 shadow-sm border border-slate-200">
        <h3 className="font-bold text-slate-900 text-sm mb-3">توزيع الأقسام</h3>
        <div style={{ height: 180 }}>
          <ResponsiveContainer>
            <PieChart>
              <Pie data={deptStats} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={45} outerRadius={70} paddingAngle={2}>
                {deptStats.map((d) => <Cell key={d.name} fill={d.color} />)}
              </Pie>
              <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid #E2E8F0", fontFamily: "Cairo", direction: "rtl", fontSize: 12 }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
        <div className="mt-2 space-y-1.5">
          {deptStats.map((d) => (
            <div key={d.name} className="flex items-center justify-between text-xs">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-sm" style={{ background: d.color }} />
                <span className="text-slate-600">{d.name}</span>
              </div>
              <span className="font-bold text-slate-900">{d.value}</span>
            </div>
          ))}
        </div>
      </Card>

      <Card className="rounded-2xl p-5 shadow-sm border border-slate-200">
        <h3 className="font-bold text-slate-900 text-sm mb-3">أنواع العقود</h3>
        <div className="space-y-3">
          {contractStats.map((c) => {
            const total = contractStats.reduce((a, x) => a + x.value, 0);
            const pct = Math.round((c.value / total) * 100);
            return (
              <div key={c.name}>
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="text-slate-700 font-semibold">{c.name}</span>
                  <span className="text-slate-500">{c.value} ({pct}%)</span>
                </div>
                <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                  <div className="h-full rounded-full" style={{ width: `${pct}%`, background: c.color }} />
                </div>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
}

function FilterSheet({ open, onOpenChange, departments }: { open: boolean; onOpenChange: (o: boolean) => void; departments: Department[] }) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="left" className="w-full sm:max-w-md" dir="rtl">
        <SheetHeader className="text-right">
          <SheetTitle>تصفية الموظفين</SheetTitle>
        </SheetHeader>
        <div className="mt-6 space-y-5">
          <div>
            <p className="text-sm font-semibold text-slate-700 mb-2">القسم</p>
            <div className="flex flex-wrap gap-2">
              {departments.map((d) => (
                <button key={d.id} className="px-3 py-1.5 rounded-full border border-slate-200 text-xs font-semibold text-slate-600 hover:border-teal-500 hover:text-teal-600 hover:bg-teal-50">{d.name}</button>
              ))}
            </div>
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-700 mb-2">الحالة</p>
            <div className="flex flex-wrap gap-2">
              {["نشط", "في إجازة", "موقوف"].map((d) => (
                <button key={d} className="px-3 py-1.5 rounded-full border border-slate-200 text-xs font-semibold text-slate-600 hover:border-teal-500 hover:text-teal-600 hover:bg-teal-50">{d}</button>
              ))}
            </div>
          </div>
          <div>
            <p className="text-sm font-semibold text-slate-700 mb-2">نوع العقد</p>
            <div className="flex flex-wrap gap-2">
              {["دائم", "مؤقت", "متدرب"].map((d) => (
                <button key={d} className="px-3 py-1.5 rounded-full border border-slate-200 text-xs font-semibold text-slate-600 hover:border-teal-500 hover:text-teal-600 hover:bg-teal-50">{d}</button>
              ))}
            </div>
          </div>
          <Button className="w-full bg-[#0F1E38] hover:bg-[#1A2D50]">تطبيق التصفية</Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
