import { createFileRoute } from "@tanstack/react-router";
import { 
  CreditCard, 
  TrendingUp, 
  Users, 
  ArrowUpRight, 
  ArrowDownRight, 
  Plus, 
  CheckCircle2, 
  MoreVertical, 
  Pencil, 
  Download 
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { toast } from "sonner";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export const Route = createFileRoute("/_authenticated/system-subscriptions")({
  head: () => ({ meta: [{ title: "الاشتراكات العامة — NUMID-HR" }] }),
  component: SystemSubscriptionsPage,
});

const PLANS = [
  { id: "plan_basic", name: "الأساسي", price: "1,500 دج", interval: "شهرياً / موظف", activeTenants: 15, features: ["حتى 50 موظف", "الحضور والإجازات", "كشوف الرواتب الأساسية"] },
  { id: "plan_pro", name: "الاحترافي", price: "2,500 دج", interval: "شهرياً / موظف", activeTenants: 18, features: ["حتى 500 موظف", "مؤشر الصحة التنظيمية", "الخدمة الذاتية"] },
  { id: "plan_ent", name: "المؤسسات", price: "مخصص", interval: "سنوياً", activeTenants: 5, features: ["موظفون غير محدودين", "مدير حساب مخصص", "تكاملات خاصة"] },
];

const TRANSACTIONS = [
  { id: "TRX-9823", tenant: "S.A.R.L SOTRAS", amount: "620,000 دج", date: "10/06/2025", status: "ناجح", method: "تحويل بنكي" },
  { id: "TRX-9824", tenant: "مجموعة الشروق القابضة", amount: "300,000 دج", date: "09/06/2025", status: "ناجح", method: "بطاقة ائتمان" },
  { id: "TRX-9825", tenant: "شركة الأفق للتجارة", amount: "67,500 دج", date: "08/06/2025", status: "مرفوض", method: "بطاقة ائتمان" },
  { id: "TRX-9826", tenant: "مصنع الرمال الذهبية", amount: "775,000 دج", date: "05/06/2025", status: "ناجح", method: "تحويل بنكي" },
  { id: "TRX-9827", tenant: "وكالة الإبداع الرقمي", amount: "27,000 دج", date: "01/06/2025", status: "قيد المعالجة", method: "تحويل بنكي" },
];

function SystemSubscriptionsPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">الاشتراكات العامة (Subscriptions)</h1>
          <p className="text-sm text-slate-500 mt-1">متابعة الإيرادات والباقات وتاريخ الدفعيات للشركات</p>
        </div>
        <Button className="bg-emerald-600 hover:bg-emerald-700 text-white shadow-md">
          <Download className="h-4 w-4 ml-2" />
          تصدير تقرير الإيرادات
        </Button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-5 border border-slate-200">
          <div className="flex justify-between items-start mb-4">
            <div className="h-10 w-10 rounded-xl bg-[#0F1E38]/10 text-[#0F1E38] flex items-center justify-center">
              <TrendingUp className="h-5 w-5" />
            </div>
            <span className="flex items-center text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-md">
              <ArrowUpRight className="h-3 w-3 ml-1" /> +12.5%
            </span>
          </div>
          <p className="text-sm text-slate-500 font-medium">الإيرادات الشهرية (MRR)</p>
          <p className="text-2xl font-bold text-slate-900 mt-1">1,820,000 دج</p>
        </Card>

        <Card className="p-5 border border-slate-200">
          <div className="flex justify-between items-start mb-4">
            <div className="h-10 w-10 rounded-xl bg-indigo-100 text-indigo-600 flex items-center justify-center">
              <CreditCard className="h-5 w-5" />
            </div>
            <span className="flex items-center text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-md">
              <ArrowUpRight className="h-3 w-3 ml-1" /> +5.2%
            </span>
          </div>
          <p className="text-sm text-slate-500 font-medium">الإيرادات السنوية (ARR)</p>
          <p className="text-2xl font-bold text-slate-900 mt-1">21.8M دج</p>
        </Card>

        <Card className="p-5 border border-slate-200">
          <div className="flex justify-between items-start mb-4">
            <div className="h-10 w-10 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center">
              <Users className="h-5 w-5" />
            </div>
            <span className="flex items-center text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-md">
              <ArrowUpRight className="h-3 w-3 ml-1" /> +3
            </span>
          </div>
          <p className="text-sm text-slate-500 font-medium">اشتراكات نشطة</p>
          <p className="text-2xl font-bold text-slate-900 mt-1">38 شركة</p>
        </Card>

        <Card className="p-5 border border-slate-200">
          <div className="flex justify-between items-start mb-4">
            <div className="h-10 w-10 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center">
              <ArrowDownRight className="h-5 w-5" />
            </div>
            <span className="flex items-center text-xs font-bold text-rose-600 bg-rose-50 px-2 py-1 rounded-md">
              <ArrowUpRight className="h-3 w-3 ml-1" /> -1.2%
            </span>
          </div>
          <p className="text-sm text-slate-500 font-medium">معدل الإلغاء (Churn Rate)</p>
          <p className="text-2xl font-bold text-slate-900 mt-1">2.4%</p>
        </Card>
      </div>

      {/* Plans Management */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-slate-900">الباقات الحالية</h2>
          <Button variant="outline" size="sm">
            <Plus className="h-4 w-4 ml-1" /> إضافة باقة جديدة
          </Button>
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          {PLANS.map((p) => (
            <Card key={p.id} className="p-6 border-2 border-slate-100 hover:border-indigo-100 transition-colors">
              <div className="flex justify-between items-start mb-4">
                <Badge className={p.id === 'plan_pro' ? "bg-[#F7B731] text-[#0F1E38] hover:bg-[#F7B731]" : "bg-slate-100 text-slate-700 hover:bg-slate-100"}>
                  {p.name}
                </Badge>
                <DropdownMenu dir="rtl">
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-8 w-8 -mt-2 -mr-2">
                      <MoreVertical className="h-4 w-4 text-slate-400" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuItem onClick={() => toast.info("تعديل الباقة")}>
                      <Pencil className="h-4 w-4 ml-2" /> تعديل الباقة
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
              <div className="mb-4">
                <div className="text-3xl font-extrabold text-slate-900">{p.price}</div>
                <div className="text-sm text-slate-500 mt-1">{p.interval}</div>
              </div>
              <div className="text-sm font-semibold text-slate-700 mb-3 flex items-center gap-2">
                <Users className="h-4 w-4 text-indigo-500" />
                {p.activeTenants} شركة نشطة
              </div>
              <ul className="space-y-2 mt-4 border-t border-slate-100 pt-4">
                {p.features.map(f => (
                  <li key={f} className="flex items-center text-sm text-slate-600">
                    <CheckCircle2 className="h-4 w-4 ml-2 text-emerald-500 shrink-0" />
                    {f}
                  </li>
                ))}
              </ul>
            </Card>
          ))}
        </div>
      </div>

      {/* Transactions Table */}
      <Card className="overflow-hidden border border-slate-200 shadow-sm mt-8">
        <div className="p-5 border-b border-slate-100 flex items-center justify-between">
          <h3 className="font-bold text-slate-900">سجل المدفوعات الأخير</h3>
          <Button variant="link" className="text-indigo-600">عرض كل السجل</Button>
        </div>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-slate-50">
              <TableRow>
                <TableHead className="font-semibold text-slate-600">رقم المعاملة</TableHead>
                <TableHead className="font-semibold text-slate-600">الشركة</TableHead>
                <TableHead className="font-semibold text-slate-600">المبلغ</TableHead>
                <TableHead className="font-semibold text-slate-600">تاريخ الدفع</TableHead>
                <TableHead className="font-semibold text-slate-600">طريقة الدفع</TableHead>
                <TableHead className="font-semibold text-slate-600">الحالة</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {TRANSACTIONS.map((trx) => (
                <TableRow key={trx.id} className="hover:bg-slate-50">
                  <TableCell className="font-mono text-xs text-slate-500">{trx.id}</TableCell>
                  <TableCell className="font-semibold text-slate-900">{trx.tenant}</TableCell>
                  <TableCell className="font-bold">{trx.amount}</TableCell>
                  <TableCell className="text-sm text-slate-500">{trx.date}</TableCell>
                  <TableCell className="text-sm text-slate-600">{trx.method}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className={`font-semibold ${
                      trx.status === 'ناجح' ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : trx.status === 'مرفوض' ? 'bg-rose-50 text-rose-700 border-rose-200'
                      : 'bg-amber-50 text-amber-700 border-amber-200'
                    }`}>
                      {trx.status}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </Card>
    </div>
  );
}
