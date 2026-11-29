import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import {
  Building2,
  Search,
  Plus,
  MoreVertical,
  Edit2,
  Power,
  Trash2,
  CheckCircle2,
  XCircle,
  AlertCircle
} from "lucide-react";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/tenants")({
  head: () => ({ meta: [{ title: "إدارة الشركات — NUMID-HR" }] }),
  component: TenantsPage,
});

const mockTenants = [
  { id: "TEN-001", name: "S.A.R.L SOTRAS", owner: "عمر الكسار", employees: 248, plan: "Enterprise", status: "نشط", joinedAt: "12/01/2025" },
  { id: "TEN-002", name: "مجموعة الشروق القابضة", owner: "فريد بلقاسم", employees: 120, plan: "Pro", status: "نشط", joinedAt: "05/03/2025" },
  { id: "TEN-003", name: "شركة الأفق للتجارة", owner: "زينب طالب", employees: 45, plan: "Basic", status: "في انتظار الدفع", joinedAt: "28/05/2025" },
  { id: "TEN-004", name: "مصنع الرمال الذهبية", owner: "كمال حداد", employees: 310, plan: "Enterprise", status: "نشط", joinedAt: "14/02/2025" },
  { id: "TEN-005", name: "وكالة الإبداع الرقمي", owner: "سارة رمضاني", employees: 18, plan: "Basic", status: "متوقف", joinedAt: "22/04/2025" },
];

function TenantsPage() {
  const [searchTerm, setSearchTerm] = useState("");

  const filtered = mockTenants.filter((t) =>
    t.name.includes(searchTerm) || t.owner.includes(searchTerm) || t.id.includes(searchTerm)
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">إدارة الشركات (Tenants)</h1>
          <p className="text-sm text-slate-500 mt-1">عرض وإدارة جميع الشركات المشتركة في المنصة</p>
        </div>
        <Button className="bg-indigo-600 hover:bg-indigo-700 text-white shadow-md">
          <Plus className="h-4 w-4 ml-2" />
          إضافة شركة جديدة
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-5 flex items-center gap-4 border border-slate-200">
          <div className="h-12 w-12 rounded-xl bg-indigo-100 text-indigo-600 flex items-center justify-center shrink-0">
            <Building2 className="h-6 w-6" />
          </div>
          <div>
            <p className="text-sm text-slate-500 font-medium">إجمالي الشركات</p>
            <p className="text-2xl font-bold text-slate-900">42</p>
          </div>
        </Card>
        <Card className="p-5 flex items-center gap-4 border border-slate-200">
          <div className="h-12 w-12 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <div>
            <p className="text-sm text-slate-500 font-medium">شركات نشطة</p>
            <p className="text-2xl font-bold text-slate-900">38</p>
          </div>
        </Card>
        <Card className="p-5 flex items-center gap-4 border border-slate-200">
          <div className="h-12 w-12 rounded-xl bg-amber-100 text-amber-600 flex items-center justify-center shrink-0">
            <AlertCircle className="h-6 w-6" />
          </div>
          <div>
            <p className="text-sm text-slate-500 font-medium">في انتظار الدفع</p>
            <p className="text-2xl font-bold text-slate-900">3</p>
          </div>
        </Card>
        <Card className="p-5 flex items-center gap-4 border border-slate-200">
          <div className="h-12 w-12 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center shrink-0">
            <XCircle className="h-6 w-6" />
          </div>
          <div>
            <p className="text-sm text-slate-500 font-medium">شركات متوقفة</p>
            <p className="text-2xl font-bold text-slate-900">1</p>
          </div>
        </Card>
      </div>

      {/* Main Table Card */}
      <Card className="overflow-hidden border border-slate-200 shadow-sm">
        <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="relative max-w-sm w-full">
            <Search className="absolute right-3 top-2.5 h-4 w-4 text-slate-400" />
            <Input
              placeholder="بحث باسم الشركة، المعرف، أو المدير..."
              className="pr-9"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <Table>
            <TableHeader className="bg-slate-50">
              <TableRow>
                <TableHead className="font-semibold text-slate-600">المعرف</TableHead>
                <TableHead className="font-semibold text-slate-600">اسم الشركة</TableHead>
                <TableHead className="font-semibold text-slate-600">المدير الأساسي</TableHead>
                <TableHead className="font-semibold text-slate-600">الموظفين</TableHead>
                <TableHead className="font-semibold text-slate-600">الباقة</TableHead>
                <TableHead className="font-semibold text-slate-600">تاريخ الانضمام</TableHead>
                <TableHead className="font-semibold text-slate-600">الحالة</TableHead>
                <TableHead className="text-left font-semibold text-slate-600">إجراءات</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((tenant) => (
                <TableRow key={tenant.id} className="hover:bg-slate-50">
                  <TableCell className="font-mono text-xs text-slate-500">{tenant.id}</TableCell>
                  <TableCell className="font-bold text-slate-900">{tenant.name}</TableCell>
                  <TableCell className="text-sm text-slate-600">{tenant.owner}</TableCell>
                  <TableCell className="text-sm font-medium">{tenant.employees}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className="bg-indigo-50 text-indigo-700 border-indigo-200 font-semibold">
                      {tenant.plan}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-sm text-slate-500">{tenant.joinedAt}</TableCell>
                  <TableCell>
                    <span className={`inline-flex px-2 py-1 rounded-full text-xs font-bold ${
                      tenant.status === "نشط" ? "bg-emerald-100 text-emerald-700"
                        : tenant.status === "في انتظار الدفع" ? "bg-amber-100 text-amber-700"
                        : "bg-rose-100 text-rose-700"
                    }`}>
                      {tenant.status}
                    </span>
                  </TableCell>
                  <TableCell className="text-left">
                    <DropdownMenu dir="rtl">
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-400 hover:text-slate-900">
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-48">
                        <DropdownMenuItem onClick={() => toast.info("فتح نافذة التعديل")}>
                          <Edit2 className="h-4 w-4 ml-2" /> تعديل بيانات الشركة
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => toast.success("تم إرسال إشعار للمدير")}>
                          <AlertCircle className="h-4 w-4 ml-2" /> إرسال إشعار للمدير
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem 
                          onClick={() => toast.info("تغيير حالة الشركة")}
                          className={tenant.status === "نشط" ? "text-amber-600" : "text-emerald-600"}
                        >
                          <Power className="h-4 w-4 ml-2" /> 
                          {tenant.status === "نشط" ? "إيقاف مؤقت للشركة" : "تفعيل الشركة"}
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => toast.error("حذف الشركة")} className="text-rose-600">
                          <Trash2 className="h-4 w-4 ml-2" /> حذف الشركة نهائياً
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
              {filtered.length === 0 && (
                <TableRow>
                  <TableCell colSpan={8} className="text-center py-10 text-slate-500">
                    لا توجد شركات مطابقة لبحثك.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </Card>
    </div>
  );
}
