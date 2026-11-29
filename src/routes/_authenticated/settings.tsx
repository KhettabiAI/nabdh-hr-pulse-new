import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import {
  Building2,
  Network,
  Users,
  GitBranch,
  CalendarDays,
  Wallet,
  Bell,
  Shield,
  ScrollText,
  Upload,
  Plus,
  Trash2,
  Pencil,
  Search,
  ArrowLeft,
  CheckCircle2,
  Mail,
  Filter,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/settings")({
  head: () => ({ meta: [{ title: "الإعدادات — NUMID-HR" }] }),
  component: SettingsPage,
});

type SectionId =
  | "company"
  | "org"
  | "users"
  | "workflows"
  | "leave"
  | "payroll"
  | "notifications"
  | "security"
  | "audit";

const SECTIONS: { id: SectionId; label: string; icon: typeof Building2 }[] = [
  { id: "company", label: "إعدادات الشركة", icon: Building2 },
  { id: "org", label: "الهيكل التنظيمي", icon: Network },
  { id: "users", label: "إدارة المستخدمين والصلاحيات", icon: Users },
  { id: "workflows", label: "مسارات الموافقة", icon: GitBranch },
  { id: "leave", label: "سياسات الإجازات", icon: CalendarDays },
  { id: "payroll", label: "إعدادات الرواتب", icon: Wallet },
  { id: "notifications", label: "إشعارات وتنبيهات", icon: Bell },
  { id: "security", label: "الأمان والمصادقة", icon: Shield },
  { id: "audit", label: "سجل التدقيق", icon: ScrollText },
];

function SectionHeader({ title, desc, action }: { title: string; desc: string; action?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-3 mb-6">
      <div>
        <h2 className="text-2xl font-bold">{title}</h2>
        <p className="text-sm text-muted-foreground mt-1">{desc}</p>
      </div>
      {action}
    </div>
  );
}

/* ----------------------------- Company Settings ----------------------------- */
function CompanySection() {
  return (
    <div>
      <SectionHeader
        title="إعدادات الشركة"
        desc="معلومات الشركة الأساسية، الهوية البصرية، وبيانات الاتصال"
        action={
          <Button onClick={() => toast.success("تم حفظ التغييرات")} className="bg-accent text-accent-foreground hover:bg-accent/90">
            حفظ التغييرات
          </Button>
        }
      />
      <Card className="p-6">
        <Tabs defaultValue="basic" dir="rtl">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="basic">المعلومات الأساسية</TabsTrigger>
            <TabsTrigger value="brand">الشعار والهوية</TabsTrigger>
            <TabsTrigger value="contact">معلومات الاتصال</TabsTrigger>
            <TabsTrigger value="address">العنوان</TabsTrigger>
          </TabsList>
          <TabsContent value="basic" className="mt-6 grid md:grid-cols-2 gap-5">
            <Field label="اسم الشركة" defaultValue="S.A.R.L SOTRAS" />
            <Field label="رقم السجل التجاري" defaultValue="23/00-A-0184523" />
            <SelectField label="القطاع" defaultValue="food" options={[
              { value: "food", label: "الصناعات الغذائية" },
              { value: "tech", label: "التكنولوجيا" },
              { value: "construction", label: "البناء" },
              { value: "services", label: "الخدمات" },
            ]} />
            <SelectField label="حجم الشركة" defaultValue="200-500" options={[
              { value: "1-50", label: "1–50 موظف" },
              { value: "50-200", label: "50–200 موظف" },
              { value: "200-500", label: "200–500 موظف" },
              { value: "500+", label: "أكثر من 500 موظف" },
            ]} />
            <Field label="السنة المالية تبدأ في" defaultValue="01/01" />
            <Field label="الرقم الضريبي" defaultValue="000023456789012" />
          </TabsContent>
          <TabsContent value="brand" className="mt-6">
            <Label className="mb-2 block">شعار الشركة</Label>
            <div className="border-2 border-dashed border-border rounded-xl p-10 flex flex-col items-center justify-center text-center bg-muted/40 hover:bg-muted transition cursor-pointer">
              <div className="h-16 w-16 rounded-full bg-accent/10 flex items-center justify-center mb-3">
                <Upload className="h-7 w-7 text-accent" />
              </div>
              <p className="font-semibold">اسحب وأفلت الشعار هنا</p>
              <p className="text-xs text-muted-foreground mt-1">PNG, JPG, SVG — حد أقصى 2MB</p>
              <Button variant="outline" size="sm" className="mt-4">اختر ملف</Button>
            </div>
            <div className="grid md:grid-cols-3 gap-4 mt-6">
              <ColorPickerField label="اللون الأساسي" color="#0F1E38" />
              <ColorPickerField label="لون التمييز" color="#00C2BA" />
              <ColorPickerField label="اللون الذهبي" color="#F7B731" />
            </div>
          </TabsContent>
          <TabsContent value="contact" className="mt-6 grid md:grid-cols-2 gap-5">
            <Field label="البريد الإلكتروني الرسمي" defaultValue="contact@nour-food.dz" />
            <Field label="رقم الهاتف" defaultValue="+213 38 86 14 22" />
            <Field label="الموقع الإلكتروني" defaultValue="www.nour-food.dz" />
            <Field label="فاكس" defaultValue="+213 38 86 14 23" />
          </TabsContent>
          <TabsContent value="address" className="mt-6 grid md:grid-cols-2 gap-5">
            <Field label="العنوان" defaultValue="منطقة النشاط البلدي، الطريق الوطني رقم 44" />
            <Field label="المدينة" defaultValue="عنابة" />
            <Field label="الولاية" defaultValue="عنابة (23)" />
            <Field label="الرمز البريدي" defaultValue="23000" />
          </TabsContent>
        </Tabs>
      </Card>
    </div>
  );
}

function Field({ label, defaultValue }: { label: string; defaultValue?: string }) {
  return (
    <div>
      <Label className="mb-1.5 block">{label}</Label>
      <Input defaultValue={defaultValue} />
    </div>
  );
}
function SelectField({
  label,
  defaultValue,
  options,
}: {
  label: string;
  defaultValue: string;
  options: { value: string; label: string }[];
}) {
  return (
    <div>
      <Label className="mb-1.5 block">{label}</Label>
      <Select defaultValue={defaultValue} dir="rtl">
        <SelectTrigger><SelectValue /></SelectTrigger>
        <SelectContent>
          {options.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
        </SelectContent>
      </Select>
    </div>
  );
}
function ColorPickerField({ label, color }: { label: string; color: string }) {
  return (
    <div>
      <Label className="mb-1.5 block">{label}</Label>
      <div className="flex items-center gap-2 border border-border rounded-md p-2">
        <div className="h-9 w-9 rounded-md ring-1 ring-border" style={{ background: color }} />
        <Input defaultValue={color} className="border-0 shadow-none h-9" />
      </div>
    </div>
  );
}

/* ----------------------------- Org Chart ----------------------------- */
type OrgNode = { name: string; role: string; color?: string; children?: OrgNode[] };
const ORG: OrgNode = {
  name: "أحمد بن علي",
  role: "الرئيس التنفيذي",
  color: "from-accent to-accent/60",
  children: [
    {
      name: "سارة معروف",
      role: "مدير العمليات",
      children: [
        { name: "كريم حداد", role: "رئيس الإنتاج", children: [{ name: "نسيم عبدلي", role: "مشرف وردية" }] },
        { name: "يسمينة بوزيان", role: "رئيس الجودة" },
      ],
    },
    {
      name: "رياض لعمري",
      role: "المدير المالي",
      children: [
        { name: "أمينة طاهر", role: "رئيس المحاسبة" },
        { name: "محمد بوقرة", role: "رئيس الخزينة" },
      ],
    },
    {
      name: "ليلى زيتوني",
      role: "مدير الموارد البشرية",
      children: [
        { name: "هشام بلال", role: "رئيس التوظيف" },
        { name: "سلمى راجي", role: "رئيس التطوير" },
      ],
    },
  ],
};

function OrgCard({ node }: { node: OrgNode }) {
  return (
    <div className={cn(
      "rounded-xl px-4 py-3 shadow-sm border bg-surface min-w-[160px] text-center",
      node.color && "text-white border-0 bg-gradient-to-br",
      node.color,
    )}>
      <Avatar className="h-9 w-9 mx-auto mb-1">
        <AvatarFallback className={cn("text-xs font-bold", node.color ? "bg-white/20 text-white" : "bg-primary text-primary-foreground")}>
          {node.name.slice(0, 2)}
        </AvatarFallback>
      </Avatar>
      <div className="text-sm font-bold">{node.name}</div>
      <div className={cn("text-[11px]", node.color ? "text-white/80" : "text-muted-foreground")}>{node.role}</div>
    </div>
  );
}

function OrgTree({ node, root }: { node: OrgNode; root?: boolean }) {
  return (
    <div className="flex flex-col items-center">
      <OrgCard node={root ? { ...node, color: "from-primary to-primary/70" } : node} />
      {node.children && node.children.length > 0 && (
        <>
          <div className="w-px h-6 bg-border" />
          <div className="flex gap-6 relative pt-6">
            <div className="absolute top-0 right-0 left-0 h-px bg-border" />
            {node.children.map((c, i) => (
              <div key={i} className="relative">
                <div className="absolute -top-6 left-1/2 w-px h-6 bg-border" />
                <OrgTree node={c} />
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function OrgSection() {
  return (
    <div>
      <SectionHeader
        title="الهيكل التنظيمي"
        desc="عرض وتعديل هيكل الشركة، الإدارات، والتسلسل الإداري"
        action={<Button variant="outline"><Pencil className="h-4 w-4 ml-2" /> تعديل الهيكل</Button>}
      />
      <Card className="p-8 overflow-auto">
        <div className="min-w-max mx-auto" dir="ltr">
          <OrgTree node={ORG} root />
        </div>
      </Card>
    </div>
  );
}

/* ----------------------------- Users & Roles ----------------------------- */
const USERS = [
  { name: "أحمد بن علي", email: "ahmed@nour-food.dz", role: "مدير عام", dept: "الإدارة", last: "12/06/2025 09:32", status: "نشط" },
  { name: "سارة معروف", email: "sara@nour-food.dz", role: "مدير الموارد البشرية", dept: "الموارد البشرية", last: "12/06/2025 08:15", status: "نشط" },
  { name: "كريم حداد", email: "karim@nour-food.dz", role: "مدير قسم", dept: "الإنتاج", last: "11/06/2025 17:50", status: "نشط" },
  { name: "يسمينة بوزيان", email: "yasmina@nour-food.dz", role: "موظف", dept: "الجودة", last: "11/06/2025 14:22", status: "نشط" },
  { name: "رياض لعمري", email: "riad@nour-food.dz", role: "مدير قسم", dept: "المحاسبة", last: "10/06/2025 11:05", status: "موقوف" },
  { name: "أمينة طاهر", email: "amina@nour-food.dz", role: "موظف", dept: "التسويق", last: "09/06/2025 13:48", status: "نشط" },
];

const ROLES = [
  { name: "مدير عام", desc: "صلاحيات كاملة على جميع الوحدات والإعدادات", perms: ["إدارة المستخدمين", "تعديل الإعدادات", "عرض كل البيانات", "اعتماد الميزانية"], badge: "bg-destructive/10 text-destructive" },
  { name: "مدير الموارد البشرية", desc: "إدارة الموظفين، الرواتب، الطلبات، والتوظيف", perms: ["إدارة الموظفين", "معالجة الرواتب", "اعتماد الطلبات", "إنشاء التقارير"], badge: "bg-accent/10 text-accent" },
  { name: "مدير قسم", desc: "إدارة فريق القسم فقط مع صلاحيات اعتماد محدودة", perms: ["عرض فريق القسم", "اعتماد طلبات الفريق", "تقييم الأداء"], badge: "bg-blue-100 text-blue-700" },
  { name: "موظف", desc: "الوصول للخدمة الذاتية وتقديم الطلبات الشخصية", perms: ["عرض الملف الشخصي", "تقديم الطلبات", "عرض الراتب الشخصي"], badge: "bg-muted text-muted-foreground" },
];

function UsersSection() {
  return (
    <div className="space-y-6">
      <SectionHeader title="إدارة المستخدمين والصلاحيات" desc="إدارة حسابات الموظفين والأدوار وصلاحيات الوصول" />

      <Card className="p-6">
        <div className="flex justify-between items-center mb-4">
          <h3 className="font-semibold">المستخدمون ({USERS.length})</h3>
          <div className="flex gap-2">
            <div className="relative">
              <Search className="absolute right-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input placeholder="بحث..." className="pr-8 w-48" />
            </div>
          </div>
        </div>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>الاسم</TableHead>
              <TableHead>البريد</TableHead>
              <TableHead>الدور</TableHead>
              <TableHead>القسم</TableHead>
              <TableHead>آخر دخول</TableHead>
              <TableHead>الحالة</TableHead>
              <TableHead className="text-left">الإجراءات</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {USERS.map((u) => (
              <TableRow key={u.email}>
                <TableCell className="font-medium flex items-center gap-2">
                  <Avatar className="h-7 w-7"><AvatarFallback className="bg-primary text-primary-foreground text-[10px]">{u.name.slice(0,2)}</AvatarFallback></Avatar>
                  {u.name}
                </TableCell>
                <TableCell className="text-xs text-muted-foreground">{u.email}</TableCell>
                <TableCell>{u.role}</TableCell>
                <TableCell>{u.dept}</TableCell>
                <TableCell className="text-xs text-muted-foreground">{u.last}</TableCell>
                <TableCell>
                  <Badge className={u.status === "نشط" ? "bg-green-100 text-green-700 hover:bg-green-100" : "bg-orange-100 text-orange-700 hover:bg-orange-100"}>
                    {u.status}
                  </Badge>
                </TableCell>
                <TableCell>
                  <div className="flex gap-1">
                    <Button variant="ghost" size="icon" className="h-7 w-7"><Pencil className="h-3.5 w-3.5" /></Button>
                    <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive"><Trash2 className="h-3.5 w-3.5" /></Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>

      <Card className="p-6">
        <div className="flex justify-between items-center mb-4">
          <h3 className="font-semibold">الأدوار والصلاحيات</h3>
          <Button variant="outline" size="sm"><Plus className="h-4 w-4 ml-1" /> إنشاء دور مخصص</Button>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
          {ROLES.map((r) => (
            <Card key={r.name} className="p-4 border-2 hover:border-accent/40 transition">
              <Badge className={cn("mb-2", r.badge)}>{r.name}</Badge>
              <p className="text-xs text-muted-foreground mb-3 min-h-[34px]">{r.desc}</p>
              <div className="space-y-1.5">
                {r.perms.map((p) => (
                  <div key={p} className="flex items-center gap-2 text-xs">
                    <CheckCircle2 className="h-3.5 w-3.5 text-accent shrink-0" />
                    <span>{p}</span>
                  </div>
                ))}
              </div>
            </Card>
          ))}
        </div>
      </Card>

      <Card className="p-6">
        <h3 className="font-semibold mb-4">دعوة مستخدم جديد</h3>
        <div className="grid md:grid-cols-4 gap-3">
          <div className="md:col-span-2">
            <Label className="mb-1.5 block text-xs">البريد الإلكتروني</Label>
            <Input placeholder="example@nour-food.dz" />
          </div>
          <div>
            <Label className="mb-1.5 block text-xs">الدور</Label>
            <Select dir="rtl"><SelectTrigger><SelectValue placeholder="اختر دور" /></SelectTrigger>
              <SelectContent>{ROLES.map((r) => <SelectItem key={r.name} value={r.name}>{r.name}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div>
            <Label className="mb-1.5 block text-xs">القسم</Label>
            <Select dir="rtl"><SelectTrigger><SelectValue placeholder="اختر قسم" /></SelectTrigger>
              <SelectContent>
                {["الإنتاج","المحاسبة","الموارد البشرية","التسويق","اللوجستيك","الجودة"].map((d) => <SelectItem key={d} value={d}>{d}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
        </div>
        <Button className="mt-4 bg-accent text-accent-foreground hover:bg-accent/90" onClick={() => toast.success("تم إرسال الدعوة بنجاح")}>
          <Mail className="h-4 w-4 ml-2" /> إرسال دعوة
        </Button>
      </Card>
    </div>
  );
}

/* ----------------------------- Workflows ----------------------------- */
const WORKFLOWS = [
  { name: "طلب إجازة", steps: ["الموظف", "مدير القسم", "الموارد البشرية", "تم الاعتماد"] },
  { name: "طلب سلفة", steps: ["الموظف", "مدير القسم", "المدير المالي", "تم الاعتماد"] },
  { name: "شهادة عمل", steps: ["الموظف", "الموارد البشرية", "تم الاعتماد"] },
  { name: "تقييم الأداء", steps: ["مدير القسم", "المراجعة", "الموارد البشرية", "تم الاعتماد"] },
  { name: "طلب توظيف", steps: ["مدير القسم", "الموارد البشرية", "المدير المالي", "تم الاعتماد"] },
];

function WorkflowsSection() {
  return (
    <div>
      <SectionHeader title="مسارات الموافقة" desc="تكوين سير عمل الاعتمادات لكل نوع من الطلبات" />
      <div className="space-y-4">
        {WORKFLOWS.map((w) => (
          <Card key={w.name} className="p-5">
            <div className="flex justify-between items-center mb-4">
              <h4 className="font-semibold">{w.name}</h4>
              <Button variant="ghost" size="sm"><Pencil className="h-3.5 w-3.5 ml-1" /> تعديل</Button>
            </div>
            <div className="flex items-center gap-2 overflow-x-auto pb-2" dir="ltr">
              {w.steps.map((s, i) => (
                <div key={i} className="flex items-center gap-2 shrink-0">
                  <div className={cn(
                    "px-4 py-2 rounded-lg text-sm font-medium border-2",
                    i === w.steps.length - 1
                      ? "bg-green-50 border-green-200 text-green-700"
                      : "bg-accent/5 border-accent/30 text-foreground",
                  )}>{s}</div>
                  {i < w.steps.length - 1 && <ArrowLeft className="h-4 w-4 text-muted-foreground rotate-180" />}
                </div>
              ))}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}

/* ----------------------------- Leave Policies ----------------------------- */
const LEAVE_POLICIES = [
  { type: "إجازة سنوية", days: 30, carry: true, accumulate: true, doc: false, max: 60 },
  { type: "إجازة مرضية", days: 15, carry: false, accumulate: false, doc: true, max: 90 },
  { type: "إجازة أمومة", days: 98, carry: false, accumulate: false, doc: true, max: 98 },
  { type: "إجازة أبوة", days: 3, carry: false, accumulate: false, doc: true, max: 3 },
  { type: "إجازة زواج", days: 5, carry: false, accumulate: false, doc: true, max: 5 },
  { type: "إجازة وفاة", days: 3, carry: false, accumulate: false, doc: true, max: 3 },
  { type: "إجازة حج", days: 30, carry: false, accumulate: false, doc: true, max: 30 },
];

function LeavePoliciesSection() {
  return (
    <div>
      <SectionHeader
        title="سياسات الإجازات"
        desc="تكوين أنواع الإجازات وقواعدها"
        action={<Button variant="outline"><Plus className="h-4 w-4 ml-1" /> إضافة نوع</Button>}
      />
      <Card className="p-0 overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>نوع الإجازة</TableHead>
              <TableHead>عدد الأيام</TableHead>
              <TableHead>قابلة للترحيل</TableHead>
              <TableHead>تراكمية</TableHead>
              <TableHead>تتطلب وثيقة</TableHead>
              <TableHead>الحد الأقصى</TableHead>
              <TableHead></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {LEAVE_POLICIES.map((p) => (
              <TableRow key={p.type}>
                <TableCell className="font-medium">{p.type}</TableCell>
                <TableCell><Input type="number" defaultValue={p.days} className="w-20 h-8" /></TableCell>
                <TableCell><Switch defaultChecked={p.carry} /></TableCell>
                <TableCell><Switch defaultChecked={p.accumulate} /></TableCell>
                <TableCell><Switch defaultChecked={p.doc} /></TableCell>
                <TableCell><Input type="number" defaultValue={p.max} className="w-20 h-8" /></TableCell>
                <TableCell>
                  <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive"><Trash2 className="h-3.5 w-3.5" /></Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}

/* ----------------------------- Payroll Settings ----------------------------- */
function PayrollSettingsSection() {
  return (
    <div>
      <SectionHeader title="إعدادات الرواتب" desc="تكوين دورة الرواتب، الضرائب، والاستقطاعات" />
      <div className="grid md:grid-cols-2 gap-6">
        <Card className="p-6 space-y-4">
          <h3 className="font-semibold">الدورة والتواريخ</h3>
          <SelectField label="دورة الراتب" defaultValue="monthly" options={[
            { value: "monthly", label: "شهرياً" }, { value: "biweekly", label: "كل أسبوعين" },
          ]} />
          <Field label="يوم صرف الراتب" defaultValue="28" />
          <Field label="حد ساعات العمل الأسبوعية" defaultValue="40" />
        </Card>
        <Card className="p-6 space-y-4">
          <h3 className="font-semibold">الضرائب والاستقطاعات</h3>
          <Field label="نسبة ضريبة الدخل (%)" defaultValue="10" />
          <Field label="نسبة الضمان الاجتماعي (%)" defaultValue="9" />
          <Field label="نسبة التقاعد (%)" defaultValue="6" />
        </Card>
        <Card className="p-6 space-y-3 md:col-span-2">
          <h3 className="font-semibold">التعويضات الافتراضية</h3>
          <div className="grid md:grid-cols-3 gap-4">
            <Field label="تعويض السكن (دج)" defaultValue="8,000" />
            <Field label="تعويض النقل (دج)" defaultValue="4,500" />
            <Field label="تعويض الوجبات (دج)" defaultValue="6,000" />
          </div>
        </Card>
      </div>
    </div>
  );
}

/* ----------------------------- Notifications ----------------------------- */
function NotificationsSection() {
  const items = [
    { label: "طلب إجازة جديد", desc: "عند تقديم موظف لطلب إجازة", email: true, app: true, sms: false },
    { label: "طلب سلفة", desc: "عند تقديم طلب سلفة مالية", email: true, app: true, sms: false },
    { label: "تذكير صرف الرواتب", desc: "قبل يومين من تاريخ الصرف", email: true, app: true, sms: true },
    { label: "تنبيه الغياب", desc: "عند تجاوز الموظف عدد ساعات الغياب", email: true, app: true, sms: false },
    { label: "انتهاء عقد", desc: "قبل 30 يوماً من انتهاء العقد", email: true, app: true, sms: true },
    { label: "ذكرى ميلاد موظف", desc: "في يوم ميلاد الموظف", email: false, app: true, sms: false },
  ];
  return (
    <div>
      <SectionHeader title="الإشعارات والتنبيهات" desc="تخصيص قنوات الإشعارات لكل نوع من الأحداث" />
      <Card className="p-0 overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow><TableHead>الحدث</TableHead><TableHead className="text-center">بريد</TableHead><TableHead className="text-center">داخل التطبيق</TableHead><TableHead className="text-center">SMS</TableHead></TableRow>
          </TableHeader>
          <TableBody>
            {items.map((i) => (
              <TableRow key={i.label}>
                <TableCell>
                  <div className="font-medium">{i.label}</div>
                  <div className="text-xs text-muted-foreground">{i.desc}</div>
                </TableCell>
                <TableCell className="text-center"><Switch defaultChecked={i.email} /></TableCell>
                <TableCell className="text-center"><Switch defaultChecked={i.app} /></TableCell>
                <TableCell className="text-center"><Switch defaultChecked={i.sms} /></TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}

/* ----------------------------- Security ----------------------------- */
function SecuritySection() {
  return (
    <div>
      <SectionHeader title="الأمان والمصادقة" desc="إعدادات الأمان، كلمات المرور، والمصادقة الثنائية" />
      <div className="space-y-4">
        <Card className="p-5 flex items-center justify-between">
          <div>
            <h4 className="font-semibold">المصادقة الثنائية (2FA)</h4>
            <p className="text-xs text-muted-foreground mt-1">طلب رمز إضافي عند تسجيل الدخول</p>
          </div>
          <Switch defaultChecked />
        </Card>
        <Card className="p-5 flex items-center justify-between">
          <div>
            <h4 className="font-semibold">قفل الجلسة التلقائي</h4>
            <p className="text-xs text-muted-foreground mt-1">إنهاء الجلسة بعد فترة عدم نشاط</p>
          </div>
          <Select defaultValue="30" dir="rtl"><SelectTrigger className="w-32"><SelectValue /></SelectTrigger>
            <SelectContent><SelectItem value="15">15 دقيقة</SelectItem><SelectItem value="30">30 دقيقة</SelectItem><SelectItem value="60">ساعة</SelectItem></SelectContent>
          </Select>
        </Card>
        <Card className="p-5">
          <h4 className="font-semibold mb-3">سياسة كلمة المرور</h4>
          <div className="space-y-2.5">
            {[
              "الحد الأدنى 8 أحرف",
              "حرف كبير واحد على الأقل",
              "رقم واحد على الأقل",
              "رمز خاص واحد على الأقل",
              "تغيير كل 90 يوم",
            ].map((r) => (
              <label key={r} className="flex items-center gap-2 text-sm cursor-pointer">
                <Checkbox defaultChecked /> <span>{r}</span>
              </label>
            ))}
          </div>
        </Card>
        <Card className="p-5">
          <h4 className="font-semibold mb-3">عناوين IP الموثوقة</h4>
          <div className="space-y-2">
            {["192.168.1.100 — مكتب عنابة", "192.168.2.50 — مكتب الجزائر العاصمة"].map((ip) => (
              <div key={ip} className="flex justify-between items-center p-2 rounded-md bg-muted/40">
                <span className="text-sm font-mono">{ip}</span>
                <Button size="icon" variant="ghost" className="h-7 w-7 text-destructive"><Trash2 className="h-3.5 w-3.5" /></Button>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

/* ----------------------------- Audit Log ----------------------------- */
const AUDIT = [
  { date: "12/06/2025 09:32", user: "أحمد بن علي", action: "Login", actionAr: "تسجيل دخول", resource: "النظام", ip: "192.168.1.100", type: "login" },
  { date: "12/06/2025 09:18", user: "سارة معروف", action: "Create", actionAr: "إنشاء موظف", resource: "ENC-0247 - نسيم عبدلي", ip: "192.168.1.105", type: "create" },
  { date: "11/06/2025 17:50", user: "كريم حداد", action: "Update", actionAr: "تعديل راتب", resource: "ENC-0182 - رياض لعمري", ip: "192.168.1.110", type: "update" },
  { date: "11/06/2025 16:22", user: "سارة معروف", action: "Update", actionAr: "اعتماد إجازة", resource: "REQ-2025-0834", ip: "192.168.1.105", type: "update" },
  { date: "11/06/2025 14:08", user: "أحمد بن علي", action: "Delete", actionAr: "حذف وثيقة", resource: "DOC-9921", ip: "192.168.1.100", type: "delete" },
  { date: "10/06/2025 11:05", user: "ليلى زيتوني", action: "Create", actionAr: "إضافة دور", resource: "Role: محاسب أول", ip: "192.168.1.112", type: "create" },
  { date: "10/06/2025 09:00", user: "محمد بوقرة", action: "Login", actionAr: "تسجيل دخول", resource: "النظام", ip: "192.168.2.50", type: "login" },
  { date: "09/06/2025 16:40", user: "سارة معروف", action: "Update", actionAr: "تعديل سياسة إجازة", resource: "Policy: إجازة سنوية", ip: "192.168.1.105", type: "update" },
];
const TYPE_BADGE: Record<string, string> = {
  create: "bg-green-100 text-green-700 hover:bg-green-100",
  update: "bg-blue-100 text-blue-700 hover:bg-blue-100",
  delete: "bg-red-100 text-red-700 hover:bg-red-100",
  login: "bg-muted text-muted-foreground hover:bg-muted",
};

function AuditSection() {
  return (
    <div>
      <SectionHeader title="سجل التدقيق" desc="عرض جميع الأنشطة التي تمت في النظام" />
      <Card className="p-6">
        <div className="flex flex-wrap gap-3 mb-4">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute right-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input placeholder="بحث بالمستخدم..." className="pr-8" />
          </div>
          <Select dir="rtl"><SelectTrigger className="w-44"><Filter className="h-3.5 w-3.5 ml-1" /><SelectValue placeholder="نوع النشاط" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">جميع الأنواع</SelectItem>
              <SelectItem value="create">إنشاء</SelectItem>
              <SelectItem value="update">تحديث</SelectItem>
              <SelectItem value="delete">حذف</SelectItem>
              <SelectItem value="login">تسجيل دخول</SelectItem>
            </SelectContent>
          </Select>
          <Input type="date" className="w-44" />
        </div>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>التاريخ والوقت</TableHead>
              <TableHead>المستخدم</TableHead>
              <TableHead>النشاط</TableHead>
              <TableHead>المورد</TableHead>
              <TableHead>عنوان IP</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {AUDIT.map((a, i) => (
              <TableRow key={i}>
                <TableCell className="text-xs text-muted-foreground whitespace-nowrap">{a.date}</TableCell>
                <TableCell className="font-medium">{a.user}</TableCell>
                <TableCell><Badge className={TYPE_BADGE[a.type]}>{a.actionAr}</Badge></TableCell>
                <TableCell className="text-xs">{a.resource}</TableCell>
                <TableCell className="font-mono text-xs text-muted-foreground">{a.ip}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
    </div>
  );
}

/* ----------------------------- Page ----------------------------- */
function SettingsPage() {
  const [active, setActive] = useState<SectionId>("company");

  const renderSection = () => {
    switch (active) {
      case "company": return <CompanySection />;
      case "org": return <OrgSection />;
      case "users": return <UsersSection />;
      case "workflows": return <WorkflowsSection />;
      case "leave": return <LeavePoliciesSection />;
      case "payroll": return <PayrollSettingsSection />;
      case "notifications": return <NotificationsSection />;
      case "security": return <SecuritySection />;
      case "audit": return <AuditSection />;
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">الإعدادات</h1>
        <p className="text-muted-foreground text-sm mt-1">إدارة جميع إعدادات النظام والشركة من مكان واحد</p>
      </div>

      <div className="grid lg:grid-cols-[260px_1fr] gap-6 items-start">
        <Card className="p-2 sticky top-20">
          <nav className="space-y-1">
            {SECTIONS.map((s) => {
              const Icon = s.icon;
              const isActive = active === s.id;
              return (
                <button
                  key={s.id}
                  onClick={() => setActive(s.id)}
                  className={cn(
                    "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors text-right",
                    isActive ? "bg-accent/10 text-accent font-semibold" : "text-foreground/70 hover:bg-muted",
                  )}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="flex-1 truncate">{s.label}</span>
                </button>
              );
            })}
          </nav>
        </Card>

        <div className="min-w-0">{renderSection()}</div>
      </div>
    </div>
  );
}
