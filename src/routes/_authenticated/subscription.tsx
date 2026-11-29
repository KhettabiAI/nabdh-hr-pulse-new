import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import {
  CreditCard,
  Crown,
  Users,
  Clock,
  Wallet,
  UserPlus,
  TrendingUp,
  Sparkles,
  PenTool,
  Plug,
  Download,
  CheckCircle2,
  AlertTriangle,
  Check,
} from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/subscription")({
  head: () => ({ meta: [{ title: "الاشتراك — NUMID-HR" }] }),
  component: SubscriptionPage,
});

const EMPLOYEES = 150;
const BASE_PRICE_PER_EMP = 200;

type Module = {
  id: string;
  name: string;
  desc: string;
  icon: typeof Users;
  price: number; // per employee per month; 0 means included
  defaultOn: boolean;
};

const MODULES: Module[] = [
  { id: "emp", name: "إدارة الموظفين", desc: "ملفات شاملة، عقود، ومستندات", icon: Users, price: 0, defaultOn: true },
  { id: "att", name: "الحضور والوقت", desc: "تتبع الحضور، الإجازات، والمناوبات", icon: Clock, price: 0, defaultOn: true },
  { id: "pay", name: "الرواتب", desc: "حساب الرواتب، الضرائب، والتعويضات", icon: Wallet, price: 0, defaultOn: true },
  { id: "rec", name: "التوظيف", desc: "إدارة المناصب الشاغرة والمرشحين", icon: UserPlus, price: 30, defaultOn: true },
  { id: "perf", name: "إدارة الأداء", desc: "تقييمات دورية وأهداف KPI", icon: TrendingUp, price: 20, defaultOn: true },
  { id: "ai", name: "المساعد الذكي", desc: "تحليلات تنبؤية ومساعد محادثة", icon: Sparkles, price: 40, defaultOn: true },
  { id: "sign", name: "التوقيع الإلكتروني", desc: "توقيع العقود والوثائق رقمياً", icon: PenTool, price: 15, defaultOn: false },
  { id: "int", name: "التكامل مع جهات خارجية", desc: "ربط مع البنوك والمحاسبة", icon: Plug, price: 25, defaultOn: false },
];

const BILLING_HISTORY = [
  { month: "مايو 2025", amount: 35000, status: "مدفوع", invoice: "INV-2025-05", paid: "28/05/2025" },
  { month: "أبريل 2025", amount: 33000, status: "مدفوع", invoice: "INV-2025-04", paid: "28/04/2025" },
  { month: "مارس 2025", amount: 32000, status: "مدفوع", invoice: "INV-2025-03", paid: "28/03/2025" },
  { month: "فبراير 2025", amount: 31000, status: "مدفوع", invoice: "INV-2025-02", paid: "28/02/2025" },
  { month: "يناير 2025", amount: 30500, status: "مدفوع", invoice: "INV-2025-01", paid: "28/01/2025" },
  { month: "ديسمبر 2024", amount: 30000, status: "مدفوع", invoice: "INV-2024-12", paid: "28/12/2024" },
];

const PLANS = [
  {
    name: "أساسي",
    pricePerEmp: 150,
    desc: "للشركات الناشئة",
    features: ["إدارة الموظفين", "الحضور والوقت", "الرواتب الأساسية", "دعم بالبريد", "حتى 50 موظف"],
    cta: "تخفيض",
    featured: false,
  },
  {
    name: "احترافي",
    pricePerEmp: 200,
    desc: "الأكثر شعبية للشركات المتوسطة",
    features: ["جميع وحدات الأساسي", "التوظيف وإدارة الأداء", "المساعد الذكي", "تقارير متقدمة", "دعم على مدار الساعة", "حتى 500 موظف"],
    cta: "خطتك الحالية",
    featured: true,
  },
  {
    name: "المؤسسات",
    pricePerEmp: 280,
    desc: "للمؤسسات الكبيرة",
    features: ["جميع وحدات الاحترافي", "تكاملات مخصصة", "مدير حساب مخصص", "SLA مضمون", "تخزين غير محدود", "موظفون غير محدودين"],
    cta: "ترقية",
    featured: false,
  },
];

function fmt(n: number) {
  return `${n.toLocaleString("en-US")} دج`;
}

function SubscriptionPage() {
  const [modules, setModules] = useState(() =>
    Object.fromEntries(MODULES.map((m) => [m.id, m.defaultOn])) as Record<string, boolean>,
  );

  const monthlyTotal = useMemo(() => {
    let total = EMPLOYEES * BASE_PRICE_PER_EMP;
    MODULES.forEach((m) => {
      if (modules[m.id] && m.price > 0) total += m.price * EMPLOYEES;
    });
    return total;
  }, [modules]);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold">الاشتراك والفوترة</h1>
        <p className="text-muted-foreground text-sm mt-1">إدارة خطتك، الوحدات المفعّلة، وسجل الفواتير</p>
      </div>

      {/* Trial banner */}
      <div className="rounded-xl border border-yellow-300 bg-yellow-50 px-5 py-3 flex items-center gap-3">
        <AlertTriangle className="h-5 w-5 text-yellow-600 shrink-0" />
        <div className="flex-1 text-sm text-yellow-900">
          <span className="font-semibold">باقي 7 أيام من فترتك التجريبية المجانية</span>
          <span className="text-yellow-800 mr-1"> — اشترك الآن للاستفادة من خصم 20% على الباقة السنوية</span>
        </div>
        <Button size="sm" className="bg-yellow-600 hover:bg-yellow-700 text-white">اشترك الآن</Button>
      </div>

      {/* Current plan card */}
      <Card className="relative overflow-hidden border-0 p-0">
        <div className="absolute inset-0 bg-gradient-to-br from-primary via-primary to-[#080F1E]" />
        <div className="absolute top-0 left-0 w-72 h-72 rounded-full bg-accent/20 blur-3xl -translate-x-1/3 -translate-y-1/3" />
        <div className="absolute bottom-0 right-0 w-72 h-72 rounded-full bg-[#F7B731]/15 blur-3xl translate-x-1/3 translate-y-1/3" />
        <div className="relative p-8 text-white">
          <div className="flex flex-wrap items-start justify-between gap-6">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <Badge className="bg-[#F7B731] text-[#0F1E38] hover:bg-[#F7B731] font-bold flex items-center gap-1.5">
                  <Crown className="h-3.5 w-3.5" /> احترافي
                </Badge>
                <Badge className="bg-green-500/20 text-green-200 hover:bg-green-500/20 border border-green-400/30">
                  ● نشط
                </Badge>
              </div>
              <p className="text-sm text-white/70 mb-2">الفوترة الشهرية الحالية</p>
              <div className="text-4xl md:text-5xl font-extrabold mb-1">
                {fmt(monthlyTotal)}
              </div>
              <p className="text-sm text-white/70">
                {EMPLOYEES.toLocaleString("en-US")} موظف × {BASE_PRICE_PER_EMP.toLocaleString("en-US")} دج + الوحدات الإضافية
              </p>
            </div>

            <div className="text-right">
              <p className="text-xs text-white/60 mb-1">الفوترة القادمة</p>
              <div className="text-xl font-bold">30/06/2025</div>
              <Badge className="mt-2 bg-white/10 text-white hover:bg-white/10 border border-white/20">
                باقي 14 يوم
              </Badge>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 mt-6">
            <Button className="bg-[#F7B731] text-[#0F1E38] hover:bg-[#F7B731]/90 font-bold">
              <Crown className="h-4 w-4 ml-2" /> ترقية الخطة
            </Button>
            <Button variant="outline" className="bg-white/10 text-white border-white/30 hover:bg-white/20 hover:text-white">
              <CreditCard className="h-4 w-4 ml-2" /> تغيير طريقة الدفع
            </Button>
          </div>
        </div>
      </Card>

      {/* Modules Grid */}
      <Card className="p-6">
        <div className="flex justify-between items-end mb-5">
          <div>
            <h2 className="text-xl font-bold">الوحدات المفعّلة</h2>
            <p className="text-sm text-muted-foreground mt-1">فعّل أو ألغِ الوحدات لتخصيص اشتراكك</p>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {MODULES.map((m) => {
            const Icon = m.icon;
            const on = modules[m.id];
            return (
              <Card
                key={m.id}
                className={cn(
                  "p-4 border-2 transition-all",
                  on ? "border-accent/40 bg-accent/[0.03]" : "border-border bg-muted/20",
                )}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className={cn(
                    "h-10 w-10 rounded-lg flex items-center justify-center",
                    on ? "bg-accent/15 text-accent" : "bg-muted text-muted-foreground",
                  )}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <Switch
                    checked={on}
                    onCheckedChange={(v) => setModules((s) => ({ ...s, [m.id]: v }))}
                  />
                </div>
                <h4 className="font-semibold text-sm mb-1">{m.name}</h4>
                <p className="text-xs text-muted-foreground min-h-[32px]">{m.desc}</p>
                <div className="mt-3 pt-3 border-t border-border">
                  {m.price === 0 ? (
                    <Badge className="bg-green-100 text-green-700 hover:bg-green-100">مشمول مجاناً</Badge>
                  ) : (
                    <div className="text-xs font-semibold text-foreground">
                      <span className="text-accent">+{m.price.toLocaleString("en-US")}</span> دج / موظف / شهر
                    </div>
                  )}
                </div>
              </Card>
            );
          })}
        </div>

        <div className="mt-6 p-5 rounded-xl bg-primary text-primary-foreground flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs opacity-70">الإجمالي الشهري المحسوب</p>
            <p className="text-3xl font-extrabold mt-1">{fmt(monthlyTotal)}</p>
          </div>
          <div className="text-xs opacity-75 text-left">
            <div>{EMPLOYEES.toLocaleString("en-US")} موظف نشط</div>
            <div className="mt-1">{Object.values(modules).filter(Boolean).length} وحدة مفعّلة</div>
          </div>
        </div>
      </Card>

      {/* Billing history */}
      <Card className="p-6">
        <div className="flex justify-between items-end mb-5">
          <div>
            <h2 className="text-xl font-bold">سجل الفواتير</h2>
            <p className="text-sm text-muted-foreground mt-1">آخر 6 أشهر من الفواتير المدفوعة</p>
          </div>
          <Button variant="outline" size="sm"><Download className="h-3.5 w-3.5 ml-1" /> تصدير الكل</Button>
        </div>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>الشهر</TableHead>
              <TableHead>المبلغ</TableHead>
              <TableHead>الحالة</TableHead>
              <TableHead>رقم الفاتورة</TableHead>
              <TableHead>تاريخ الدفع</TableHead>
              <TableHead className="text-left">إجراءات</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {BILLING_HISTORY.map((b) => (
              <TableRow key={b.invoice}>
                <TableCell className="font-medium">{b.month}</TableCell>
                <TableCell className="font-semibold">{fmt(b.amount)}</TableCell>
                <TableCell><Badge className="bg-green-100 text-green-700 hover:bg-green-100">{b.status}</Badge></TableCell>
                <TableCell className="font-mono text-xs text-muted-foreground">{b.invoice}</TableCell>
                <TableCell className="text-xs text-muted-foreground">{b.paid}</TableCell>
                <TableCell>
                  <Button variant="ghost" size="sm" className="text-accent hover:text-accent">
                    <Download className="h-3.5 w-3.5 ml-1" /> تحميل الفاتورة
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>

      {/* Plans Comparison */}
      <div>
        <div className="text-center mb-6">
          <h2 className="text-2xl font-bold">قارن الخطط</h2>
          <p className="text-sm text-muted-foreground mt-1">اختر الخطة الأنسب لحجم شركتك واحتياجاتك</p>
        </div>
        <div className="grid md:grid-cols-3 gap-5">
          {PLANS.map((p) => (
            <Card
              key={p.name}
              className={cn(
                "relative p-6 flex flex-col",
                p.featured && "border-2 border-accent shadow-xl scale-[1.02]",
              )}
            >
              {p.featured && (
                <Badge className="absolute -top-3 left-1/2 -translate-x-1/2 bg-accent text-accent-foreground hover:bg-accent">
                  ✦ الأكثر شعبية
                </Badge>
              )}
              <div className="text-center mb-5">
                <h3 className="text-xl font-bold mb-1">{p.name}</h3>
                <p className="text-xs text-muted-foreground">{p.desc}</p>
                <div className="mt-4">
                  <span className="text-4xl font-extrabold">{p.pricePerEmp.toLocaleString("en-US")}</span>
                  <span className="text-sm text-muted-foreground"> دج</span>
                  <div className="text-xs text-muted-foreground mt-1">/ موظف / شهر</div>
                </div>
              </div>
              <div className="space-y-2.5 flex-1 mb-5">
                {p.features.map((f) => (
                  <div key={f} className="flex items-start gap-2 text-sm">
                    <Check className="h-4 w-4 text-accent shrink-0 mt-0.5" />
                    <span>{f}</span>
                  </div>
                ))}
              </div>
              <Button
                disabled={p.featured}
                className={cn(
                  "w-full",
                  p.featured
                    ? "bg-muted text-muted-foreground"
                    : p.name === "المؤسسات"
                      ? "bg-primary text-primary-foreground hover:bg-primary/90"
                      : "",
                )}
                variant={p.featured ? "outline" : p.name === "أساسي" ? "outline" : "default"}
              >
                {p.featured && <CheckCircle2 className="h-4 w-4 ml-2" />}
                {p.cta}
              </Button>
            </Card>
          ))}
        </div>
      </div>

      {/* Payment Method */}
      <Card className="p-6">
        <h2 className="text-xl font-bold mb-1">طريقة الدفع</h2>
        <p className="text-sm text-muted-foreground mb-5">البطاقة المسجّلة لخصم اشتراكاتك</p>
        <div className="flex flex-wrap items-center justify-between gap-4 p-5 rounded-xl border-2 border-border bg-muted/20">
          <div className="flex items-center gap-4">
            <div className="h-12 w-16 rounded-md bg-gradient-to-br from-primary to-accent flex items-center justify-center text-white font-bold text-xs">
              VISA
            </div>
            <div>
              <div className="font-mono font-semibold">•••• •••• •••• 4521</div>
              <div className="text-xs text-muted-foreground mt-1">تنتهي 08/2027 — أحمد بن علي</div>
            </div>
          </div>
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="outline"><CreditCard className="h-4 w-4 ml-2" /> تغيير البطاقة</Button>
            </DialogTrigger>
            <DialogContent dir="rtl">
              <DialogHeader><DialogTitle>تحديث طريقة الدفع</DialogTitle></DialogHeader>
              <div className="space-y-4 mt-2">
                <div>
                  <Label className="mb-1.5 block">اسم حامل البطاقة</Label>
                  <Input placeholder="الاسم كما يظهر على البطاقة" />
                </div>
                <div>
                  <Label className="mb-1.5 block">رقم البطاقة</Label>
                  <Input placeholder="1234 5678 9012 3456" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label className="mb-1.5 block">تاريخ الانتهاء</Label>
                    <Input placeholder="MM/YY" />
                  </div>
                  <div>
                    <Label className="mb-1.5 block">CVC</Label>
                    <Input placeholder="123" />
                  </div>
                </div>
              </div>
              <DialogFooter className="mt-4">
                <Button className="bg-accent text-accent-foreground hover:bg-accent/90" onClick={() => toast.success("تم تحديث البطاقة بنجاح")}>
                  حفظ البطاقة
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </Card>
    </div>
  );
}
