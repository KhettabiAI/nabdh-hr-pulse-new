import { useState } from "react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Check, ChevronRight, ChevronLeft, Upload, User, Briefcase, Shield } from "lucide-react";
import { toast } from "sonner";
import { useEffect } from "react";
import { createEmployee, getDepartments } from "@/lib/api/employees";
import type { Department, ContractType } from "@/types/database";

const STEPS = [
  { id: 1, label: "البيانات الأساسية", icon: User },
  { id: 2, label: "العقد والمنصب", icon: Briefcase },
  { id: 3, label: "الوصول والوثائق", icon: Shield },
];

export function AddEmployeeSheet({ open, onOpenChange, onSuccess }: { open: boolean; onOpenChange: (o: boolean) => void; onSuccess?: () => void }) {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [formData, setFormData] = useState({
    full_name: "", emp_no: "", national_id: "", gender: "ذكر", dob: "",
    department_id: "", title: "", hire_date: "", contract_type: "دائم" as ContractType, base_salary: "",
    email: "", phone: ""
  });

  useEffect(() => {
    if (open) {
      getDepartments().then(setDepartments).catch(console.error);
    }
  }, [open]);

  const reset = () => { setStep(1); onOpenChange(false); };
  const submit = async () => {
    setLoading(true);
    try {
      await createEmployee({
        full_name: formData.full_name,
        emp_no: formData.emp_no,
        national_id: formData.national_id || null,
        gender: formData.gender as any,
        dob: formData.dob || null,
        department_id: formData.department_id || null,
        title: formData.title,
        hire_date: formData.hire_date || new Date().toISOString().slice(0, 10),
        contract_type: formData.contract_type,
        base_salary: Number(formData.base_salary) || 0,
        email: formData.email || null,
        phone: formData.phone || null,
        status: 'active',
        termination_date: null,
        termination_reason: null,
        marital_status: null,
        address: null,
        city: null,
        personal_email: null,
        emergency_name: null,
        emergency_phone: null,
        emergency_relation: null,
        manager_id: null,
      });
      toast.success("تم حفظ الموظف بنجاح");
      reset();
      onSuccess?.();
    } catch (e: any) {
      toast.error("حدث خطأ: " + e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="left" className="w-full sm:max-w-xl overflow-y-auto" dir="rtl">
        <SheetHeader className="text-right">
          <SheetTitle className="text-xl font-extrabold">إضافة موظف جديد</SheetTitle>
          <SheetDescription>أدخل بيانات الموظف عبر 3 خطوات بسيطة.</SheetDescription>
        </SheetHeader>

        {/* Stepper */}
        <div className="mt-6 flex items-center justify-between">
          {STEPS.map((s, i) => {
            const active = step === s.id, done = step > s.id;
            return (
              <div key={s.id} className="flex items-center flex-1">
                <div className="flex flex-col items-center">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold transition-all
                    ${done ? "bg-teal-500 text-white" : active ? "bg-[#0F1E38] text-white scale-110" : "bg-slate-100 text-slate-400"}`}>
                    {done ? <Check size={18} /> : <s.icon size={16} />}
                  </div>
                  <span className={`text-[11px] mt-1 font-semibold ${active || done ? "text-slate-900" : "text-slate-400"}`}>{s.label}</span>
                </div>
                {i < STEPS.length - 1 && (
                  <div className={`flex-1 h-0.5 mx-2 mb-5 ${done ? "bg-teal-500" : "bg-slate-200"}`} />
                )}
              </div>
            );
          })}
        </div>

        {/* Step content */}
        <div className="mt-8 space-y-4">
          {step === 1 && (
            <>
              <Field label="الاسم الكامل" value={formData.full_name} onChange={(e) => setFormData({ ...formData, full_name: e.target.value })} placeholder="أحمد بن علي" />
              <div className="grid grid-cols-2 gap-3">
                <Field label="رقم الموظف" value={formData.emp_no} onChange={(e) => setFormData({ ...formData, emp_no: e.target.value })} placeholder="EMP-0047" />
                <Field label="رقم التعريف الوطني" value={formData.national_id} onChange={(e) => setFormData({ ...formData, national_id: e.target.value })} placeholder="1988XXXXXXX" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <SelectField label="الجنس" options={[{ value: "ذكر", label: "ذكر" }, { value: "أنثى", label: "أنثى" }]} value={formData.gender} onValueChange={(v) => setFormData({ ...formData, gender: v })} />
                <Field label="تاريخ الميلاد" type="date" value={formData.dob} onChange={(e) => setFormData({ ...formData, dob: e.target.value })} />
              </div>
            </>
          )}
          {step === 2 && (
            <>
              <div className="grid grid-cols-2 gap-3">
                <SelectField label="القسم" options={departments.map(d => ({ value: d.id, label: d.name }))} value={formData.department_id} onValueChange={(v) => setFormData({ ...formData, department_id: v })} />
                <Field label="المنصب" value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} placeholder="مشرف إنتاج" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Field label="تاريخ بدء العمل" type="date" value={formData.hire_date} onChange={(e) => setFormData({ ...formData, hire_date: e.target.value })} />
                <SelectField label="نوع العقد" options={[{ value: "دائم", label: "دائم" }, { value: "مؤقت", label: "مؤقت" }, { value: "متدرب", label: "متدرب" }]} value={formData.contract_type} onValueChange={(v) => setFormData({ ...formData, contract_type: v as ContractType })} />
              </div>
              <Field label="الراتب الأساسي (دج)" type="number" value={formData.base_salary} onChange={(e) => setFormData({ ...formData, base_salary: e.target.value })} placeholder="85000" />
            </>
          )}
          {step === 3 && (
            <>
              <Field label="البريد الإلكتروني المهني" type="email" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} placeholder="ahmed@sotras.dz" />
              <Field label="رقم الهاتف" value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} placeholder="+213 55 12 34 56 78" />
              <div className="flex items-center justify-between p-4 rounded-xl border border-slate-200">
                <div>
                  <p className="font-semibold text-sm">منح حساب البوابة</p>
                  <p className="text-xs text-slate-500 mt-0.5">سيتلقى الموظف رابط تفعيل الحساب</p>
                </div>
                <input type="checkbox" defaultChecked className="w-5 h-5 accent-teal-500" />
              </div>
              <button className="w-full border-2 border-dashed border-slate-200 hover:border-teal-500 hover:bg-teal-50/40 rounded-xl p-6 transition-colors flex flex-col items-center gap-2">
                <Upload className="text-slate-400" size={24} />
                <span className="text-sm font-semibold text-slate-700">رفع نسخة من بطاقة التعريف</span>
                <span className="text-xs text-slate-500">PDF أو JPG حتى 5MB</span>
              </button>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="mt-8 flex items-center justify-between gap-3">
          <Button variant="outline" disabled={step === 1} onClick={() => setStep(step - 1)}>
            <ChevronRight size={16} /> السابق
          </Button>
          {step < 3 ? (
            <Button className="bg-[#0F1E38] hover:bg-[#1A2D50]" onClick={() => setStep(step + 1)}>
              التالي <ChevronLeft size={16} />
            </Button>
          ) : (
            <Button className="bg-teal-500 hover:bg-teal-600" onClick={submit} disabled={loading}>
              <Check size={16} /> {loading ? "جاري الحفظ..." : "حفظ الموظف"}
            </Button>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}

function Field({ label, ...props }: { label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div className="space-y-1.5">
      <Label className="text-sm font-semibold text-slate-700">{label}</Label>
      <Input {...props} className="text-right" />
    </div>
  );
}

function SelectField({ label, options, value, onValueChange }: { label: string; options: { value: string, label: string }[]; value?: string; onValueChange?: (v: string) => void }) {
  return (
    <div className="space-y-1.5">
      <Label className="text-sm font-semibold text-slate-700">{label}</Label>
      <Select dir="rtl" value={value} onValueChange={onValueChange}>
        <SelectTrigger><SelectValue placeholder="اختر..." /></SelectTrigger>
        <SelectContent>
          {options.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
        </SelectContent>
      </Select>
    </div>
  );
}
