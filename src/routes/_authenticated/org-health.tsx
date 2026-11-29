import { Fragment } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Bot, AlertTriangle, TrendingUp, TrendingDown, Heart, Flame, Smile, Calendar } from "lucide-react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, AreaChart, Area, CartesianGrid, Legend,
} from "recharts";
import { useEffect, useState } from "react";
import { getLatestHealthScore, getTurnoverRisks, resolveRiskAlert } from "@/lib/api/org-health";
import type { OrgHealthScore, TurnoverRiskAlert } from "@/types/database";

export const Route = createFileRoute("/_authenticated/org-health")({
  head: () => ({ meta: [{ title: "الصحة التنظيمية — NUMID-HR" }] }),
  component: OrgHealthPage,
});

const DEPTS = ["الإنتاج", "المحاسبة", "الموارد البشرية", "التسويق", "اللوجستيك", "الجودة"];

function OrgHealthPage() {
  return (
    <div className="space-y-6" dir="rtl">
      <div>
        <h1 className="text-2xl font-bold text-[#0F1E38]">الصحة التنظيمية</h1>
        <p className="text-sm text-muted-foreground">تحليلات تنبؤية مدعومة بالذكاء الاصطناعي لصحة بيئة العمل</p>
      </div>

      <Tabs defaultValue="turnover">
        <TabsList className="bg-white border h-auto p-1">
          <TabsTrigger value="health">مؤشر الصحة</TabsTrigger>
          <TabsTrigger value="turnover">خطر الاستقالات</TabsTrigger>
          <TabsTrigger value="burnout">رصد الإرهاق</TabsTrigger>
          <TabsTrigger value="satisfaction">رضا الموظفين</TabsTrigger>
        </TabsList>

        <TabsContent value="health" className="mt-4">
          <HealthOverview />
        </TabsContent>
        <TabsContent value="turnover" className="mt-4">
          <TurnoverTab />
        </TabsContent>
        <TabsContent value="burnout" className="mt-4">
          <BurnoutTab />
        </TabsContent>
        <TabsContent value="satisfaction" className="mt-4">
          <SatisfactionTab />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function HealthOverview() {
  const [healthData, setHealthData] = useState<OrgHealthScore | null>(null);
  useEffect(() => {
    getLatestHealthScore().then(setHealthData).catch(console.error);
  }, []);

  const score = healthData?.overall_score ?? 78;
  const components = healthData ? [
    { l: "الاستقرار الوظيفي", v: healthData.turnover_risk ? 100 - healthData.turnover_risk : 82 },
    { l: "الرضا الوظيفي", v: healthData.satisfaction_score ?? 71 },
    { l: "الإنتاجية", v: healthData.performance_score ?? 86 },
    { l: "الالتزام والحضور", v: healthData.attendance_score ?? 74 },
  ] : [
    { l: "الاستقرار الوظيفي", v: 82 },
    { l: "الرضا الوظيفي", v: 71 },
    { l: "الإنتاجية", v: 86 },
    { l: "الالتزام والحضور", v: 74 },
  ];

  return (
    <div className="grid md:grid-cols-3 gap-4">
      <Card className="md:col-span-1">
        <CardHeader>
          <CardTitle className="text-base">مؤشر الصحة العام</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col items-center">
          <div className="relative w-40 h-40">
            <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
              <circle cx="50" cy="50" r="44" fill="none" stroke="#E2E8F0" strokeWidth="8" />
              <circle
                cx="50" cy="50" r="44" fill="none" stroke="#F59E0B" strokeWidth="8"
                strokeDasharray={`${(score / 100) * 276} 276`} strokeLinecap="round"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-4xl font-bold text-[#0F1E38]">{score}</span>
              <span className="text-xs text-muted-foreground">من 100</span>
            </div>
          </div>
          <Badge className="mt-3 bg-amber-100 text-amber-700 hover:bg-amber-100">
            {healthData?.risk_level === 'high' || healthData?.risk_level === 'critical' ? 'خطر مرتفع' : 'مستقر'}
          </Badge>
        </CardContent>
      </Card>
      <Card className="md:col-span-2">
        <CardHeader><CardTitle className="text-base">المكونات الرئيسية</CardTitle></CardHeader>
        <CardContent className="space-y-3">
          {components.map((m) => (
            <div key={m.l}>
              <div className="flex justify-between text-sm mb-1"><span>{m.l}</span><span className="font-semibold">{m.v}%</span></div>
              <Progress value={m.v} />
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

const HIGH_RISK = [
  { name: "رياض لعمري", dept: "الإنتاج", risk: 87, level: "critical", flags: ["غياب متكرر", "تقييم منخفض", "عمل إضافي مفرط"], rec: "يُنصح بإجراء مقابلة استبقاء عاجلة" },
  { name: "فاطمة عيساوي", dept: "المحاسبة", risk: 79, level: "high", flags: ["شكاوى 3", "تقييم منخفض"], rec: "مراجعة الراتب وفرص التطور" },
  { name: "خالد مرابط", dept: "اللوجستيك", risk: 74, level: "high", flags: ["غياب متكرر", "عمل إضافي مفرط"], rec: "تخفيف عبء العمل ومنح إجازة" },
  { name: "نوال بن صالح", dept: "التسويق", risk: 71, level: "high", flags: ["شكاوى 2", "غياب متكرر"], rec: "جلسة استماع مع المدير المباشر" },
  { name: "محمد بوعلام", dept: "اللوجستيك", risk: 68, level: "high", flags: ["تقييم منخفض"], rec: "خطة تطوير مهني" },
];

const FACTORS = [
  { f: "ضعف فرص الترقية", v: 28 },
  { f: "الراتب أقل من السوق", v: 24 },
  { f: "ضغط العمل المفرط", v: 19 },
  { f: "علاقات سيئة مع الإدارة", v: 17 },
  { f: "ضعف التوازن مع الحياة", v: 12 },
];

function TurnoverTab() {
  const [risks, setRisks] = useState<TurnoverRiskAlert[]>([]);
  useEffect(() => {
    getTurnoverRisks().then((data) => {
      if (data.length > 0) setRisks(data);
      else {
        // Fallback to mock data if empty DB
        setRisks(HIGH_RISK.map(r => ({
          id: Math.random().toString(),
          tenant_id: 'mock',
          employee_id: 'mock',
          risk_score: r.risk,
          risk_level: r.level as any,
          factors: r.flags,
          ai_advice: r.rec,
          is_resolved: false,
          recorded_at: new Date().toISOString(),
          employees: { full_name: r.name, emp_no: '', title: '', departments: { name: r.dept } } as any,
        })));
      }
    }).catch(console.error);
  }, []);

  return (
    <div className="space-y-4">
      <Card className="bg-[#0F1E38] text-white border-teal-500/40 border-2">
        <CardContent className="p-5 flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="h-10 w-10 rounded-lg bg-teal-500 flex items-center justify-center">
              <Bot className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold">تحليل خطر الاستقالات — مدعوم بالذكاء الاصطناعي</h3>
              <p className="text-sm text-slate-300 mt-1">آخر تحديث: منذ 2 ساعة · النموذج يحلل 47 مؤشراً لكل موظف</p>
            </div>
          </div>
          <Badge className="bg-teal-500 hover:bg-teal-500">دقة 92%</Badge>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-base">توزيع مستويات الخطر</CardTitle></CardHeader>
        <CardContent>
          <div className="flex h-10 rounded-lg overflow-hidden">
            <div className="bg-emerald-500 flex items-center justify-center text-white text-xs font-semibold" style={{ width: "56%" }}>منخفض 56%</div>
            <div className="bg-amber-500 flex items-center justify-center text-white text-xs font-semibold" style={{ width: "31%" }}>متوسط 31%</div>
            <div className="bg-orange-500 flex items-center justify-center text-white text-xs font-semibold" style={{ width: "11%" }}>مرتفع 11%</div>
            <div className="bg-rose-600 flex items-center justify-center text-white text-xs font-semibold" style={{ width: "2%" }}>حرج 2%</div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-base">موظفون بمستوى خطر مرتفع</CardTitle></CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>الموظف</TableHead>
                <TableHead>القسم</TableHead>
                <TableHead>درجة الخطر</TableHead>
                <TableHead>أبرز المؤشرات</TableHead>
                <TableHead>التوصية</TableHead>
                <TableHead>الإجراء</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {risks.map((e) => (
                <TableRow key={e.id}>
                  <TableCell className="font-medium">{e.employees?.full_name ?? "مجهول"}</TableCell>
                  <TableCell>{(e.employees?.departments as any)?.name ?? "بدون قسم"}</TableCell>
                  <TableCell>
                    <Badge className={e.risk_level === "critical" ? "bg-rose-600" : "bg-orange-500"}>
                      {e.risk_score}%
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1">
                      {(e.factors ?? []).map((f) => (
                        <span key={f} className="text-[10px] px-2 py-0.5 rounded-md bg-rose-50 text-rose-700 border border-rose-200">{f}</span>
                      ))}
                    </div>
                  </TableCell>
                  <TableCell className="text-xs text-muted-foreground max-w-[200px]">{e.ai_advice}</TableCell>
                  <TableCell>
                    <Button size="sm" className="bg-teal-500 hover:bg-teal-600 text-white" onClick={async () => {
                      await resolveRiskAlert(e.id);
                      setRisks(risks.filter(r => r.id !== e.id));
                    }}>جدولة مقابلة</Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-base">العوامل المساهمة في الخطر</CardTitle></CardHeader>
        <CardContent style={{ height: 280 }}>
          <ResponsiveContainer>
            <BarChart layout="vertical" data={FACTORS} margin={{ left: 120 }}>
              <CartesianGrid strokeDasharray="3 3" horizontal={false} />
              <XAxis type="number" unit="%" />
              <YAxis dataKey="f" type="category" width={120} tick={{ fontSize: 12 }} />
              <Tooltip />
              <Bar dataKey="v" fill="#00C2BA" radius={[0, 6, 6, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}

function BurnoutTab() {
  const weeks = Array.from({ length: 8 }, (_, i) => `أ${i + 1}`);
  const heat = DEPTS.map((d, di) =>
    weeks.map((_, wi) => Math.min(100, 20 + ((di * 7 + wi * 11) % 80))),
  );
  const cellColor = (v: number) => {
    if (v < 35) return "bg-teal-100";
    if (v < 55) return "bg-amber-200";
    if (v < 75) return "bg-orange-400";
    return "bg-rose-600";
  };

  const atRisk = [
    { name: "رياض لعمري", score: 88, ot: 14, unused: 22, abs: 4, last: "منذ 5 أشهر", critical: true },
    { name: "كريم حداد", score: 76, ot: 11, unused: 18, abs: 2, last: "منذ 4 أشهر", critical: false },
    { name: "نبيل سعيدي", score: 71, ot: 9, unused: 15, abs: 1, last: "منذ 3 أشهر", critical: false },
    { name: "أمينة طاهر", score: 68, ot: 8, unused: 12, abs: 2, last: "منذ 3 أشهر", critical: false },
    { name: "خالد مرابط", score: 64, ot: 10, unused: 20, abs: 3, last: "منذ 6 أشهر", critical: false },
  ];

  const trend = Array.from({ length: 12 }, (_, i) => ({
    w: `الأسبوع ${i + 1}`,
    الإنتاج: 40 + ((i * 5) % 30) + 10,
    اللوجستيك: 35 + ((i * 7) % 25) + 10,
    المحاسبة: 25 + ((i * 3) % 20),
    التسويق: 30 + ((i * 4) % 22),
  }));

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2"><Flame className="h-4 w-4 text-rose-500" /> خريطة حرارية للإرهاق حسب القسم</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <div className="inline-block min-w-full">
              <div className="grid" style={{ gridTemplateColumns: `120px repeat(${weeks.length}, 1fr)` }}>
                <div />
                {weeks.map((w) => <div key={w} className="text-center text-xs text-muted-foreground py-1">{w}</div>)}
                {DEPTS.map((d, di) => (
                  <Fragment key={d}>
                    <div className="text-xs font-medium py-2 px-2">{d}</div>
                    {heat[di].map((v, wi) => (
                      <div key={`${di}-${wi}`} className={`m-0.5 h-8 rounded ${cellColor(v)} flex items-center justify-center text-[10px] ${v > 55 ? "text-white" : "text-slate-700"}`}>
                        {v}
                      </div>
                    ))}
                  </Fragment>
                ))}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2 mt-3 text-xs text-muted-foreground">
            <span>منخفض</span>
            <div className="flex gap-1">
              <span className="w-4 h-4 rounded bg-teal-100" />
              <span className="w-4 h-4 rounded bg-amber-200" />
              <span className="w-4 h-4 rounded bg-orange-400" />
              <span className="w-4 h-4 rounded bg-rose-600" />
            </div>
            <span>حرج</span>
          </div>
        </CardContent>
      </Card>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3">
        {atRisk.map((e) => (
          <Card key={e.name} className={e.critical ? "border-rose-300 border-2" : ""}>
            <CardContent className="p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-semibold">{e.name}</p>
                  <p className="text-xs text-muted-foreground">درجة الإرهاق</p>
                </div>
                <div className="relative h-14 w-14">
                  <svg viewBox="0 0 100 100" className="-rotate-90">
                    <circle cx="50" cy="50" r="42" fill="none" stroke="#E2E8F0" strokeWidth="10" />
                    <circle cx="50" cy="50" r="42" fill="none" stroke={e.critical ? "#E11D48" : "#F97316"} strokeWidth="10" strokeDasharray={`${(e.score / 100) * 264} 264`} strokeLinecap="round" />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center text-sm font-bold">{e.score}</div>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="p-2 rounded bg-slate-50">
                  <div className="text-muted-foreground">س. إضافية/أسبوع</div>
                  <div className={`font-semibold ${e.ot > 8 ? "text-rose-600" : ""}`}>{e.ot}h</div>
                </div>
                <div className="p-2 rounded bg-slate-50">
                  <div className="text-muted-foreground">إجازات غير مستعملة</div>
                  <div className="font-semibold">{e.unused} يوم</div>
                </div>
                <div className="p-2 rounded bg-slate-50">
                  <div className="text-muted-foreground">غيابات هذا الشهر</div>
                  <div className="font-semibold">{e.abs}</div>
                </div>
                <div className="p-2 rounded bg-slate-50">
                  <div className="text-muted-foreground">آخر إجازة</div>
                  <div className="font-semibold">{e.last}</div>
                </div>
              </div>
              {e.critical && (
                <div className="flex items-center gap-2 p-2 rounded-lg bg-rose-50 text-rose-700 text-xs">
                  <AlertTriangle className="h-4 w-4" /> مستوى حرج — يتطلب تدخلاً فورياً
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader><CardTitle className="text-base">اتجاه الإرهاق — آخر 3 أشهر</CardTitle></CardHeader>
        <CardContent style={{ height: 300 }}>
          <ResponsiveContainer>
            <AreaChart data={trend}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="w" tick={{ fontSize: 10 }} />
              <YAxis />
              <Tooltip />
              <Legend />
              <Area type="monotone" dataKey="الإنتاج" stackId="1" stroke="#E11D48" fill="#E11D48" fillOpacity={0.5} />
              <Area type="monotone" dataKey="اللوجستيك" stackId="1" stroke="#F97316" fill="#F97316" fillOpacity={0.5} />
              <Area type="monotone" dataKey="المحاسبة" stackId="1" stroke="#F59E0B" fill="#F59E0B" fillOpacity={0.4} />
              <Area type="monotone" dataKey="التسويق" stackId="1" stroke="#00C2BA" fill="#00C2BA" fillOpacity={0.4} />
            </AreaChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}

function SatisfactionTab() {
  const sub = [
    { l: "بيئة العمل", v: 74 },
    { l: "الراتب والتعويضات", v: 63 },
    { l: "التطور المهني", v: 68 },
    { l: "العلاقة مع الإدارة", v: 79 },
    { l: "التوازن بين العمل والحياة", v: 58 },
  ];
  const rank = [
    { d: "الموارد البشرية", v: 84, trend: 1 },
    { d: "التسويق", v: 78, trend: 1 },
    { d: "الجودة", v: 75, trend: 0 },
    { d: "المحاسبة", v: 70, trend: -1 },
    { d: "الإنتاج", v: 64, trend: -1 },
    { d: "اللوجستيك", v: 59, trend: -1 },
  ];
  const pos = ["تعاون ممتاز", "بيئة محترمة", "إدارة داعمة", "فرص تعلم", "مرونة", "زملاء رائعون"];
  const neg = ["رواتب منخفضة", "ضغط العمل", "غياب الترقيات", "ساعات إضافية", "تواصل ضعيف"];

  return (
    <div className="space-y-4">
      <Card className="border-teal-200 border-2">
        <CardContent className="p-4 flex items-center justify-between gap-3 flex-wrap">
          <div>
            <h3 className="font-semibold">استبيان الرضا الوظيفي — يونيو 2025</h3>
            <p className="text-sm text-muted-foreground mt-1">174 من 247 أجابوا (70%)</p>
            <Progress value={70} className="w-72 mt-2" />
          </div>
          <Button className="bg-teal-500 hover:bg-teal-600 text-white">إرسال تذكير للباقين</Button>
        </CardContent>
      </Card>

      <div className="grid md:grid-cols-3 gap-4">
        <Card className="md:col-span-1">
          <CardHeader><CardTitle className="text-base">الرضا العام</CardTitle></CardHeader>
          <CardContent className="flex flex-col items-center">
            <div className="relative w-40 h-40">
              <svg viewBox="0 0 100 100" className="-rotate-90">
                <circle cx="50" cy="50" r="44" fill="none" stroke="#E2E8F0" strokeWidth="8" />
                <circle cx="50" cy="50" r="44" fill="none" stroke="#00C2BA" strokeWidth="8" strokeDasharray={`${(71 / 100) * 276} 276`} strokeLinecap="round" />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-4xl font-bold text-[#0F1E38]">71%</span>
                <span className="text-xs text-muted-foreground">رضا عام</span>
              </div>
            </div>
            <Badge className="mt-3 bg-teal-100 text-teal-700 hover:bg-teal-100">جيد</Badge>
          </CardContent>
        </Card>

        <Card className="md:col-span-2">
          <CardHeader><CardTitle className="text-base">المؤشرات الفرعية</CardTitle></CardHeader>
          <CardContent className="space-y-3">
            {sub.map((s) => (
              <div key={s.l}>
                <div className="flex justify-between text-sm mb-1"><span>{s.l}</span><span className="font-semibold">{s.v}%</span></div>
                <Progress value={s.v} />
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader><CardTitle className="text-base">ترتيب الأقسام حسب الرضا</CardTitle></CardHeader>
        <CardContent className="space-y-2">
          {rank.map((r, i) => (
            <div key={r.d} className="flex items-center gap-3 p-2 rounded-lg hover:bg-slate-50 cursor-pointer">
              <span className="w-6 h-6 rounded-full bg-[#0F1E38] text-white text-xs flex items-center justify-center font-bold">{i + 1}</span>
              <span className="w-32 text-sm font-medium">{r.d}</span>
              <div className="flex-1 bg-slate-100 rounded-full h-2">
                <div className="bg-teal-500 h-2 rounded-full" style={{ width: `${r.v}%` }} />
              </div>
              <span className="text-sm font-semibold w-10">{r.v}%</span>
              {r.trend > 0 ? <TrendingUp className="h-4 w-4 text-emerald-600" /> :
               r.trend < 0 ? <TrendingDown className="h-4 w-4 text-rose-600" /> :
               <span className="h-4 w-4 inline-block" />}
            </div>
          ))}
        </CardContent>
      </Card>

      <Card className="border-r-4 border-r-teal-500">
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2"><Bot className="h-4 w-4 text-teal-500" /> تحليل المشاعر — الذكاء الاصطناعي</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <p className="text-sm font-medium mb-2">الموضوعات الإيجابية</p>
            <div className="flex flex-wrap gap-2">
              {pos.map((w, i) => (
                <span key={w} className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200" style={{ fontSize: `${0.75 + (i % 3) * 0.15}rem` }}>{w}</span>
              ))}
            </div>
          </div>
          <div>
            <p className="text-sm font-medium mb-2">الموضوعات السلبية</p>
            <div className="flex flex-wrap gap-2">
              {neg.map((w, i) => (
                <span key={w} className="px-3 py-1 rounded-full bg-rose-50 text-rose-700 border border-rose-200" style={{ fontSize: `${0.75 + (i % 3) * 0.2}rem` }}>{w}</span>
              ))}
            </div>
          </div>
          <div className="grid md:grid-cols-3 gap-3 pt-2">
            {[
              { t: "ارتفاع الشكاوى حول الرواتب", d: "23% من الإجابات تشير إلى عدم الرضا عن الراتب." },
              { t: "تحسن في علاقات الفرق", d: "ارتفاع 12% في تقدير العمل الجماعي مقارنة بالشهر الماضي." },
              { t: "حاجة لبرامج تطوير", d: "68% من الموظفين يطلبون فرص تدريب مهني إضافية." },
            ].map((i) => (
              <div key={i.t} className="p-3 rounded-lg border bg-teal-50/30">
                <p className="text-sm font-semibold">{i.t}</p>
                <p className="text-xs text-muted-foreground mt-1">{i.d}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
