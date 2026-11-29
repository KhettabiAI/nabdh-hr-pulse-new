import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import {
  Bell, CalendarPlus, TrendingUp, TrendingDown, Star, Plus, GripVertical,
  Save, Send, CheckCircle2, Target, ChevronDown, ChevronRight, Trash2,
} from "lucide-react";
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend, CartesianGrid,
} from "recharts";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { useRole } from "@/lib/role-context";
import { getPerformanceCycles, getReviewsForCycle, submitReview } from "@/lib/api/performance";
import type { PerformanceCycle, PerformanceReview } from "@/types/database";
import { useEffect } from "react";

export const Route = createFileRoute("/_authenticated/performance")({
  head: () => ({ meta: [{ title: "الأداء — NUMID-HR" }] }),
  component: PerformancePage,
});

// ============ Mock data ============
const DEPARTMENTS = ["الإنتاج", "المحاسبة", "الموارد البشرية", "التسويق", "اللوجستيك", "الجودة"];
const DEPT_COLORS = ["#00C2BA", "#0F1E38", "#F7B731", "#8B5CF6", "#F43F5E", "#22C55E"];

const RADAR_DATA = [
  { axis: "الإنتاجية", "الإنتاج": 85, "المحاسبة": 78, "الموارد البشرية": 82, "التسويق": 88, "اللوجستيك": 75, "الجودة": 90 },
  { axis: "جودة العمل", "الإنتاج": 80, "المحاسبة": 92, "الموارد البشرية": 85, "التسويق": 78, "اللوجستيك": 82, "الجودة": 95 },
  { axis: "الالتزام", "الإنتاج": 88, "المحاسبة": 90, "الموارد البشرية": 92, "التسويق": 75, "اللوجستيك": 85, "الجودة": 88 },
  { axis: "الرضا الوظيفي", "الإنتاج": 72, "المحاسبة": 80, "الموارد البشرية": 88, "التسويق": 85, "اللوجستيك": 70, "الجودة": 78 },
];

const DISTRIBUTION = [
  { range: "0-20", count: 2, fill: "#F43F5E" },
  { range: "21-40", count: 8, fill: "#F59E0B" },
  { range: "41-60", count: 34, fill: "#F7B731" },
  { range: "61-80", count: 128, fill: "#00C2BA" },
  { range: "81-100", count: 75, fill: "#22C55E" },
];

const NAMES = [
  "أحمد بن علي", "سارة معروف", "كريم حداد", "يسمينة بوزيان", "رياض لعمري",
  "أمينة طاهر", "محمد الأمين", "ليلى بن صالح", "يوسف قاسمي", "نوال بوشامة",
  "بلال عمارة", "خديجة ساحلي", "هشام بلقاسم", "ريم زيدان", "وليد بن يحيى",
];

const TOP_PERFORMERS = [
  { name: "سارة معروف", dept: "المحاسبة", score: 96, trend: 4 },
  { name: "كريم حداد", dept: "الجودة", score: 94, trend: 6 },
  { name: "أحمد بن علي", dept: "الإنتاج", score: 92, trend: 3 },
  { name: "نوال بوشامة", dept: "الموارد البشرية", score: 91, trend: 2 },
  { name: "هشام بلقاسم", dept: "التسويق", score: 90, trend: 5 },
];
const BOTTOM_PERFORMERS = [
  { name: "وليد بن يحيى", dept: "اللوجستيك", score: 48, trend: -8 },
  { name: "ريم زيدان", dept: "الإنتاج", score: 52, trend: -5 },
  { name: "بلال عمارة", dept: "التسويق", score: 54, trend: -3 },
  { name: "خديجة ساحلي", dept: "الإنتاج", score: 56, trend: -2 },
  { name: "يوسف قاسمي", dept: "اللوجستيك", score: 58, trend: -4 },
];

type CycleStatus = "completed" | "active" | "upcoming";
const CYCLES: { id: string; title: string; period: string; status: CycleStatus; completion: number }[] = [
  { id: "C-2024-Q4", title: "تقييم الربع الرابع 2024", period: "أكتوبر - ديسمبر 2024", status: "completed", completion: 100 },
  { id: "C-2025-Q1", title: "تقييم الربع الأول 2025", period: "يناير - مارس 2025", status: "completed", completion: 100 },
  { id: "C-2025-Q2", title: "تقييم الربع الثاني 2025", period: "أبريل - يونيو 2025", status: "completed", completion: 98 },
  { id: "C-2025-Q3", title: "تقييم الربع الثالث 2025", period: "يوليو - سبتمبر 2025", status: "active", completion: 68 },
  { id: "C-2025-ANNUAL", title: "التقييم السنوي 2025", period: "ديسمبر 2025", status: "upcoming", completion: 0 },
];

type ReviewStatus = "draft" | "in_review" | "completed";
interface ReviewRow {
  id: string;
  emp: string;
  dept: string;
  reviewer: string;
  score: number | null;
  status: ReviewStatus;
}
const REVIEWS: ReviewRow[] = NAMES.map((n, i) => ({
  id: `REV-${String(i + 1).padStart(3, "0")}`,
  emp: n,
  dept: DEPARTMENTS[i % DEPARTMENTS.length],
  reviewer: ["رياض مختاري", "سعاد بن عيسى", "كمال حركاتي"][i % 3],
  score: i % 4 === 0 ? null : 3 + ((i * 7) % 20) / 10,
  status: i % 4 === 0 ? "draft" : i % 3 === 0 ? "in_review" : "completed",
}));

const STATUS_BADGE: Record<ReviewStatus, { label: string; className: string }> = {
  draft: { label: "مسودة", className: "bg-slate-100 text-slate-700" },
  in_review: { label: "قيد التقييم", className: "bg-amber-100 text-amber-700" },
  completed: { label: "مكتمل", className: "bg-emerald-100 text-emerald-700" },
};

// ============ Page ============
function PerformancePage() {
  const { role } = useRole();
  const [openReview, setOpenReview] = useState<PerformanceReview | null>(null);
  const [openNewCycle, setOpenNewCycle] = useState(false);
  const [cycles, setCycles] = useState<PerformanceCycle[]>([]);
  const [reviews, setReviews] = useState<PerformanceReview[]>([]);

  useEffect(() => {
    getPerformanceCycles().then(async (c) => {
      setCycles(c);
      if (c.length > 0) {
        const activeCycleId = c.find((x) => x.status === "active")?.id || c[0].id;
        const r = await getReviewsForCycle(activeCycleId);
        setReviews(r);
      }
    }).catch(console.error);
  }, []);

  if (role === "employee") {
    const myReviews = reviews.slice(0, 3); // In a real app, filter by actual current user ID
    return (
      <div dir="rtl" className="p-6 space-y-6 bg-[#EEF2F8] min-h-full">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">أدائي</h1>
          <p className="text-sm text-slate-500 mt-1">تابع تقييماتك وأهدافك وخطط تطويرك الشخصية.</p>
        </div>

        <Card className="p-0 overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50">
                <TableHead className="text-right">دورة التقييم</TableHead>
                <TableHead className="text-right">المقيِّم</TableHead>
                <TableHead className="text-right">النتيجة</TableHead>
                <TableHead className="text-right">الحالة</TableHead>
                <TableHead className="text-right">الإجراء</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {myReviews.map((r, i) => (
                <TableRow key={r.id} className="hover:bg-slate-50 cursor-pointer" onClick={() => setOpenReview(r)}>
                  <TableCell className="font-medium">{cycles.find(c => c.id === r.cycle_id)?.title || "تقييم دوري"}</TableCell>
                  <TableCell className="text-slate-600">{r.reviewer_id ?? "المدير المباشر"}</TableCell>
                  <TableCell>
                    {r.overall_score ? (
                      <span className={cn("font-bold", r.overall_score >= 4 ? "text-emerald-600" : r.overall_score >= 3 ? "text-amber-600" : "text-rose-600")}>{r.overall_score.toFixed(1)}/5</span>
                    ) : (
                      <span className="text-slate-400 text-xs">—</span>
                    )}
                  </TableCell>
                  <TableCell><Badge className={STATUS_BADGE[r.status].className}>{STATUS_BADGE[r.status].label}</Badge></TableCell>
                  <TableCell>
                    <Button size="sm" variant="ghost" onClick={(e) => { e.stopPropagation(); setOpenReview(r); }}>عرض التفاصيل</Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>

        <ReviewSheet review={openReview} onClose={() => setOpenReview(null)} />
      </div>
    );
  }

  return (
    <div dir="rtl" className="p-6 space-y-6 bg-[#EEF2F8] min-h-full">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">إدارة الأداء</h1>
          <p className="text-sm text-slate-500 mt-1">تقييمات دورية، أهداف ذكية، وخطط تطوير</p>
        </div>
      </div>

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="bg-white">
          <TabsTrigger value="overview">نظرة عامة</TabsTrigger>
          <TabsTrigger value="cycles">دورات التقييم</TabsTrigger>
          <TabsTrigger value="reviews">التقييمات الفردية</TabsTrigger>
        </TabsList>

        {/* OVERVIEW */}
        <TabsContent value="overview" className="space-y-6">
          {/* Current cycle banner */}
          <Card className="p-6 bg-gradient-to-l from-[#0F1E38] via-[#1A2D50] to-[#0F1E38] text-white border-none overflow-hidden relative">
            <div className="absolute inset-0 opacity-10" style={{ background: "radial-gradient(circle at top left, #00C2BA 0%, transparent 60%)" }} />
            <div className="relative">
              <div className="flex items-start justify-between flex-wrap gap-4">
                <div>
                  <Badge className="bg-[#00C2BA] text-white border-none mb-2">دورة نشطة</Badge>
                  <h2 className="text-2xl font-bold">دورة التقييم الربعي — الربع الثالث 2025</h2>
                  <p className="text-sm text-slate-300 mt-1">بدأت 01/07/2025 · تنتهي 31/07/2025</p>
                </div>
                <div className="flex gap-2">
                  <Button size="sm" className="bg-white/10 hover:bg-white/20 text-white border border-white/20 gap-1" onClick={() => toast.success("تم إرسال التذكير لـ 80 موظف")}>
                    <Bell className="size-4" /> إرسال تذكير
                  </Button>
                  <Button size="sm" className="bg-[#00C2BA] hover:bg-[#009E97] text-white gap-1" onClick={() => toast.success("تم تمديد المدة 7 أيام")}>
                    <CalendarPlus className="size-4" /> تمديد المدة
                  </Button>
                </div>
              </div>

              <div className="mt-5">
                <div className="flex justify-between text-sm mb-1.5">
                  <span className="text-slate-300">نسبة الإكتمال</span>
                  <span className="font-bold">68%</span>
                </div>
                <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                  <div className="h-full bg-gradient-to-l from-[#00C2BA] to-[#22C55E] rounded-full" style={{ width: "68%" }} />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3 mt-5">
                {[
                  { label: "مكتمل", value: 167, color: "text-emerald-400" },
                  { label: "في الانتظار", value: 80, color: "text-amber-400" },
                  { label: "لم يبدأ", value: 0, color: "text-rose-400" },
                ].map((s) => (
                  <div key={s.label} className="bg-white/5 rounded-xl p-3 border border-white/10">
                    <div className={cn("text-2xl font-bold", s.color)}>{s.value}</div>
                    <div className="text-xs text-slate-300 mt-1">{s.label}</div>
                  </div>
                ))}
              </div>
            </div>
          </Card>

          {/* Radar + Distribution */}
          <div className="grid lg:grid-cols-2 gap-6">
            <Card className="p-6">
              <h3 className="font-bold text-slate-900 mb-4">أداء الأقسام</h3>
              <ResponsiveContainer width="100%" height={320}>
                <RadarChart data={RADAR_DATA}>
                  <PolarGrid stroke="#e2e8f0" />
                  <PolarAngleAxis dataKey="axis" tick={{ fill: "#475569", fontSize: 12 }} />
                  <PolarRadiusAxis angle={90} domain={[0, 100]} tick={{ fill: "#94a3b8", fontSize: 10 }} />
                  {DEPARTMENTS.map((d, i) => (
                    <Radar key={d} name={d} dataKey={d} stroke={DEPT_COLORS[i]} fill={DEPT_COLORS[i]} fillOpacity={0.08} strokeWidth={2} />
                  ))}
                  <Legend wrapperStyle={{ fontSize: 11 }} />
                  <Tooltip />
                </RadarChart>
              </ResponsiveContainer>
            </Card>

            <Card className="p-6">
              <h3 className="font-bold text-slate-900 mb-4">توزيع درجات الأداء</h3>
              <ResponsiveContainer width="100%" height={320}>
                <BarChart data={DISTRIBUTION}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                  <XAxis dataKey="range" tick={{ fill: "#475569", fontSize: 12 }} />
                  <YAxis tick={{ fill: "#475569", fontSize: 12 }} />
                  <Tooltip cursor={{ fill: "#f1f5f9" }} />
                  <Bar dataKey="count" radius={[8, 8, 0, 0]} name="عدد الموظفين" />
                </BarChart>
              </ResponsiveContainer>
              <div className="flex justify-between text-xs text-slate-500 mt-2 px-2">
                <span>أداء ضعيف</span><span>أداء متوسط</span><span>أداء متميز</span>
              </div>
            </Card>
          </div>

          {/* Top & Bottom */}
          <div className="grid lg:grid-cols-2 gap-6">
            <PerformerList title="أعلى أداءً" performers={TOP_PERFORMERS} positive />
            <PerformerList title="يحتاجون دعم" performers={BOTTOM_PERFORMERS} positive={false} />
          </div>
        </TabsContent>

        {/* CYCLES */}
        <TabsContent value="cycles" className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="font-bold text-slate-900">دورات التقييم</h2>
            <Button className="bg-[#00C2BA] hover:bg-[#009E97] gap-1" onClick={() => setOpenNewCycle(true)}>
              <Plus className="size-4" /> دورة جديدة
            </Button>
          </div>

          <div className="relative border-r-2 border-slate-200 pr-6 space-y-4">
            {cycles.map((c) => (
              <div key={c.id} className="relative">
                <span className={cn(
                  "absolute -right-[31px] top-5 size-4 rounded-full border-4 border-[#EEF2F8]",
                  c.status === "completed" ? "bg-emerald-500" : c.status === "active" ? "bg-[#00C2BA] animate-pulse" : "bg-slate-400",
                )} />
                <Card className="p-5">
                  <div className="flex items-start justify-between flex-wrap gap-3">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-bold text-slate-900">{c.title}</h3>
                        <Badge className={cn(
                          c.status === "completed" && "bg-emerald-100 text-emerald-700",
                          c.status === "active" && "bg-[#00C2BA] text-white",
                          c.status === "upcoming" && "bg-slate-100 text-slate-700",
                        )}>
                          {c.status === "completed" ? "مكتملة" : c.status === "active" ? "نشطة" : "قادمة"}
                        </Badge>
                      </div>
                      <p className="text-sm text-slate-500 mt-1">{c.period}</p>
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm" variant="outline">عرض التقارير</Button>
                      {c.status === "active" && <Button size="sm" variant="outline">إدارة</Button>}
                    </div>
                  </div>
                  {c.status !== "upcoming" && (
                    <div className="mt-4">
                      <div className="flex justify-between text-xs mb-1.5">
                        <span className="text-slate-500">نسبة الإكتمال</span>
                        <span className="font-bold text-slate-700">{c.completion}%</span>
                      </div>
                      <Progress value={c.completion} className="h-2" />
                    </div>
                  )}
                </Card>
              </div>
            ))}
          </div>
        </TabsContent>

        {/* REVIEWS */}
        <TabsContent value="reviews" className="space-y-4">
          <Card className="p-0 overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="bg-slate-50">
                  <TableHead className="text-right">الموظف</TableHead>
                  <TableHead className="text-right">القسم</TableHead>
                  <TableHead className="text-right">المقيِّم</TableHead>
                  <TableHead className="text-right">النتيجة</TableHead>
                  <TableHead className="text-right">الحالة</TableHead>
                  <TableHead className="text-right">الإجراء</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {reviews.map((r) => (
                  <TableRow key={r.id} className="hover:bg-slate-50 cursor-pointer" onClick={() => setOpenReview(r)}>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Avatar className="size-8"><AvatarFallback className="bg-teal-100 text-teal-700 text-xs">{(r.employees?.full_name ?? "مجهول").split(" ").map((w) => w[0]).slice(0, 2).join("")}</AvatarFallback></Avatar>
                        <span className="font-medium">{r.employees?.full_name ?? "مجهول"}</span>
                      </div>
                    </TableCell>
                    <TableCell className="text-slate-600">{(r.employees?.departments as any)?.name ?? "بدون قسم"}</TableCell>
                    <TableCell className="text-slate-600">{r.reviewer_id ?? "المدير المباشر"}</TableCell>
                    <TableCell>
                      {r.overall_score ? (
                        <span className={cn(
                          "font-bold",
                          r.overall_score >= 4 ? "text-emerald-600" : r.overall_score >= 3 ? "text-amber-600" : "text-rose-600",
                        )}>{r.overall_score.toFixed(1)}/5</span>
                      ) : (
                        <span className="text-slate-400 text-xs">—</span>
                      )}
                    </TableCell>
                    <TableCell><Badge className={STATUS_BADGE[r.status].className}>{STATUS_BADGE[r.status].label}</Badge></TableCell>
                    <TableCell>
                      <Button size="sm" variant="ghost" onClick={(e) => { e.stopPropagation(); setOpenReview(r); }}>
                        {r.status === "draft" ? "تعبئة" : "عرض"}
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </TabsContent>
      </Tabs>

      <ReviewSheet review={openReview} onClose={() => setOpenReview(null)} />
      <NewCycleSheet open={openNewCycle} onOpenChange={setOpenNewCycle} />
    </div>
  );
}

// ============ Performer List ============
function PerformerList({ title, performers, positive }: { title: string; performers: typeof TOP_PERFORMERS; positive: boolean }) {
  return (
    <Card className="p-6">
      <h3 className="font-bold text-slate-900 mb-4">{title}</h3>
      <div className="space-y-2">
        {performers.map((p, i) => (
          <div key={p.name} className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 hover:bg-slate-100 transition-colors">
            <div className={cn(
              "size-8 rounded-lg flex items-center justify-center font-bold text-sm shrink-0",
              positive ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-700",
            )}>#{i + 1}</div>
            <Avatar className="size-9"><AvatarFallback className="bg-teal-100 text-teal-700 text-xs">{p.name.split(" ").map((w) => w[0]).slice(0, 2).join("")}</AvatarFallback></Avatar>
            <div className="flex-1 min-w-0">
              <div className="font-semibold text-sm text-slate-900 truncate">{p.name}</div>
              <div className="text-xs text-slate-500">{p.dept}</div>
            </div>
            {!positive && <Badge className="bg-amber-100 text-amber-700 text-[10px]">يحتاج دعم</Badge>}
            <div className="text-right">
              <div className={cn("font-bold text-lg leading-none", positive ? "text-emerald-600" : "text-rose-600")}>{p.score}</div>
              <div className={cn("text-xs mt-0.5 flex items-center justify-end gap-0.5", positive ? "text-emerald-600" : "text-rose-600")}>
                {positive ? <TrendingUp className="size-3" /> : <TrendingDown className="size-3" />}
                {Math.abs(p.trend)}
              </div>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}

// ============ Review Sheet ============
const CATEGORIES = [
  {
    key: "productivity", title: "الإنتاجية", weight: 30, defaultScore: 4.0,
    questions: ["هل حقق الموظف أهدافه الربعية؟", "ما هو مستوى كمية العمل المنجز؟"],
    defaults: [4, 4],
  },
  {
    key: "quality", title: "جودة العمل", weight: 30, defaultScore: 3.8,
    questions: ["هل كانت مخرجات العمل خالية من الأخطاء؟", "هل احترم معايير الجودة المطلوبة؟"],
    defaults: [4, 4],
  },
  {
    key: "commitment", title: "الالتزام والمبادرة", weight: 20, defaultScore: 4.5,
    questions: ["هل كان منضبطاً في الحضور والمواعيد؟", "هل يبادر بتقديم حلول دون انتظار توجيهات؟"],
    defaults: [5, 4],
  },
  {
    key: "teamwork", title: "العمل الجماعي والتواصل", weight: 20, defaultScore: 4.2,
    questions: ["هل يتعاون بشكل فعّال مع فريقه؟", "هل يتواصل بوضوح مع الزملاء والإدارة؟"],
    defaults: [4, 4],
  },
];

function StarRating({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((s) => (
        <button key={s} type="button" onClick={() => onChange(s)} className="transition-transform hover:scale-110">
          <Star className={cn("size-6", s <= value ? "fill-amber-400 text-amber-400" : "text-slate-300")} />
        </button>
      ))}
    </div>
  );
}

function ReviewSheet({ review, onClose }: { review: PerformanceReview | null; onClose: () => void }) {
  const [openCat, setOpenCat] = useState<string | null>("productivity");
  const [ratings, setRatings] = useState<Record<string, number[]>>(() =>
    Object.fromEntries(CATEGORIES.map((c) => [c.key, [...c.defaults]])),
  );
  const [comments, setComments] = useState({ manager: "", strengths: "", improvements: "" });
  const [goals, setGoals] = useState([
    { id: 1, text: "إكمال دورة تدريبية متقدمة في إدارة المشاريع", deadline: "30/09/2025", owner: "الموظف" },
    { id: 2, text: "تحسين جودة التقارير الشهرية بنسبة 20%", deadline: "31/12/2025", owner: "الموظف + المدير" },
    { id: 3, text: "قيادة مشروع داخلي واحد على الأقل", deadline: "31/03/2026", owner: "الموظف" },
  ]);

  const catScores = useMemo(
    () => CATEGORIES.map((c) => ({ ...c, score: ratings[c.key].reduce((a, b) => a + b, 0) / ratings[c.key].length })),
    [ratings],
  );
  const finalScore = useMemo(
    () => catScores.reduce((sum, c) => sum + (c.score * c.weight) / 100, 0),
    [catScores],
  );
  const pct = (finalScore / 5) * 100;
  const grade = pct >= 90 ? "ممتاز" : pct >= 75 ? "جيد جداً" : pct >= 60 ? "جيد" : pct >= 50 ? "مقبول" : "ضعيف";
  const gradeColor = pct >= 75 ? "text-emerald-600 bg-emerald-50 border-emerald-200" : pct >= 60 ? "text-amber-600 bg-amber-50 border-amber-200" : "text-rose-600 bg-rose-50 border-rose-200";

  if (!review) return null;

  return (
    <Sheet open={!!review} onOpenChange={(o) => !o && onClose()}>
      <SheetContent side="left" dir="rtl" className="w-full sm:max-w-3xl overflow-y-auto">
        <SheetHeader>
          <SheetTitle>تقييم ربع سنوي — {review.employees?.full_name ?? "مجهول"}</SheetTitle>
          <SheetDescription>
            المقيِّم: {review.reviewer_id ?? "المدير المباشر"} · الدورة: {review.cycle_id}
          </SheetDescription>
        </SheetHeader>

        <div className="mt-6 space-y-3">
          {CATEGORIES.map((cat) => {
            const open = openCat === cat.key;
            const score = catScores.find((c) => c.key === cat.key)!.score;
            return (
              <Card key={cat.key} className="overflow-hidden">
                <button onClick={() => setOpenCat(open ? null : cat.key)} className="w-full flex items-center justify-between p-4 hover:bg-slate-50 transition-colors">
                  <div className="flex items-center gap-3">
                    {open ? <ChevronDown className="size-4 text-slate-400" /> : <ChevronRight className="size-4 text-slate-400 rotate-180" />}
                    <div className="text-right">
                      <div className="font-bold text-slate-900">{cat.title}</div>
                      <div className="text-xs text-slate-500 mt-0.5">الوزن: {cat.weight}%</div>
                    </div>
                  </div>
                  <Badge className={cn("text-sm font-bold", score >= 4 ? "bg-emerald-100 text-emerald-700" : score >= 3 ? "bg-amber-100 text-amber-700" : "bg-rose-100 text-rose-700")}>
                    {score.toFixed(1)}/5
                  </Badge>
                </button>
                {open && (
                  <div className="p-4 border-t border-slate-100 space-y-4 bg-slate-50/50">
                    {cat.questions.map((q, qi) => (
                      <div key={qi} className="space-y-2">
                        <Label className="text-sm">{q}</Label>
                        <StarRating
                          value={ratings[cat.key][qi]}
                          onChange={(v) => setRatings({ ...ratings, [cat.key]: ratings[cat.key].map((r, i) => (i === qi ? v : r)) })}
                        />
                      </div>
                    ))}
                  </div>
                )}
              </Card>
            );
          })}

          {/* Final score */}
          <Card className={cn("p-6 border-2", gradeColor)}>
            <div className="text-center">
              <div className="text-xs uppercase tracking-wide opacity-70 mb-2">النتيجة النهائية</div>
              <div className="text-5xl font-extrabold">{finalScore.toFixed(1)}<span className="text-2xl opacity-60">/5</span></div>
              <div className="text-lg font-bold mt-2">{pct.toFixed(0)}% — {grade}</div>
            </div>
          </Card>

          {/* Comments */}
          <Card className="p-5 space-y-4">
            <h3 className="font-bold text-slate-900">الملاحظات والتعليقات</h3>
            <div className="space-y-2"><Label>ملاحظات المدير</Label><Textarea rows={3} value={comments.manager} onChange={(e) => setComments({ ...comments, manager: e.target.value })} placeholder="أضف ملاحظاتك العامة..." /></div>
            <div className="space-y-2"><Label>نقاط القوة</Label><Textarea rows={3} value={comments.strengths} onChange={(e) => setComments({ ...comments, strengths: e.target.value })} placeholder="ما الذي يميز هذا الموظف؟" /></div>
            <div className="space-y-2"><Label>مجالات التحسين</Label><Textarea rows={3} value={comments.improvements} onChange={(e) => setComments({ ...comments, improvements: e.target.value })} placeholder="ما الذي يحتاج لتطوير؟" /></div>
          </Card>

          {/* Development plan */}
          <Card className="p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-slate-900 flex items-center gap-2"><Target className="size-4 text-[#00C2BA]" /> خطة التطوير</h3>
              <Button size="sm" variant="outline" className="gap-1" onClick={() => setGoals([...goals, { id: Date.now(), text: "", deadline: "", owner: "الموظف" }])}>
                <Plus className="size-4" /> هدف جديد
              </Button>
            </div>
            <div className="space-y-3">
              {goals.map((g, i) => (
                <div key={g.id} className="p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-2">
                  <div className="flex items-start gap-2">
                    <Badge className="bg-[#00C2BA] text-white shrink-0">{i + 1}</Badge>
                    <Input className="flex-1 bg-white" value={g.text} onChange={(e) => setGoals(goals.map((x) => (x.id === g.id ? { ...x, text: e.target.value } : x)))} placeholder="نص الهدف" />
                    <Button size="icon" variant="ghost" className="text-rose-500 hover:bg-rose-50" onClick={() => setGoals(goals.filter((x) => x.id !== g.id))}>
                      <Trash2 className="size-4" />
                    </Button>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <Input className="bg-white" value={g.deadline} onChange={(e) => setGoals(goals.map((x) => (x.id === g.id ? { ...x, deadline: e.target.value } : x)))} placeholder="الموعد النهائي" />
                    <Input className="bg-white" value={g.owner} onChange={(e) => setGoals(goals.map((x) => (x.id === g.id ? { ...x, owner: e.target.value } : x)))} placeholder="المسؤول" />
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* Actions */}
          <div className="sticky bottom-0 bg-background border-t pt-3 flex flex-wrap gap-2">
            <Button variant="outline" className="gap-1 flex-1" onClick={() => { toast.success("تم حفظ المسودة"); }}>
              <Save className="size-4" /> حفظ كمسودة
            </Button>
            <Button variant="outline" className="gap-1 flex-1" onClick={() => { toast.success("تم إرسال التقييم للموظف"); }}>
              <Send className="size-4" /> إرسال للموظف
            </Button>
            <Button className="gap-1 flex-1 bg-emerald-600 hover:bg-emerald-700" onClick={() => { toast.success("تم اعتماد التقييم نهائياً"); onClose(); }}>
              <CheckCircle2 className="size-4" /> اعتماد نهائي
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}

// ============ New Cycle Sheet ============
function NewCycleSheet({ open, onOpenChange }: { open: boolean; onOpenChange: (b: boolean) => void }) {
  const [scope, setScope] = useState<"all" | "dept" | "custom">("all");
  const [reviewers, setReviewers] = useState({ manager: true, peers: true, self: true, exec: false });
  const [questions, setQuestions] = useState<{ id: number; text: string; category: string }[]>([
    { id: 1, text: "هل حقق الموظف أهدافه؟", category: "الإنتاجية" },
    { id: 2, text: "ما مستوى جودة العمل؟", category: "جودة العمل" },
    { id: 3, text: "هل ملتزم بالمواعيد؟", category: "الالتزام" },
    { id: 4, text: "هل يتعاون مع الفريق؟", category: "العمل الجماعي" },
  ]);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="left" dir="rtl" className="w-full sm:max-w-xl overflow-y-auto">
        <SheetHeader>
          <SheetTitle>إنشاء دورة تقييم جديدة</SheetTitle>
          <SheetDescription>قم بتكوين الدورة، المُقيِّمين، والأسئلة</SheetDescription>
        </SheetHeader>

        <div className="mt-6 space-y-5">
          <div className="space-y-2"><Label>اسم الدورة</Label><Input placeholder="مثال: تقييم الربع الرابع 2025" /></div>

          <div className="space-y-2">
            <Label>نوع التقييم</Label>
            <Select defaultValue="quarterly">
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="quarterly">ربع سنوي</SelectItem>
                <SelectItem value="biannual">نصف سنوي</SelectItem>
                <SelectItem value="annual">سنوي</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2"><Label>من</Label><Input type="date" /></div>
            <div className="space-y-2"><Label>إلى</Label><Input type="date" /></div>
          </div>

          <div className="space-y-2">
            <Label>الموظفون المشمولون</Label>
            <div className="grid grid-cols-3 gap-2">
              {(["all", "dept", "custom"] as const).map((s) => (
                <button key={s} onClick={() => setScope(s)} className={cn(
                  "p-3 rounded-lg border text-sm font-medium transition-colors",
                  scope === s ? "border-[#00C2BA] bg-teal-50 text-[#00C2BA]" : "border-slate-200 text-slate-600 hover:border-slate-300",
                )}>
                  {s === "all" ? "الجميع" : s === "dept" ? "حسب القسم" : "اختيار مخصص"}
                </button>
              ))}
            </div>
            {scope === "dept" && (
              <Select>
                <SelectTrigger className="mt-2"><SelectValue placeholder="اختر الأقسام" /></SelectTrigger>
                <SelectContent>{DEPARTMENTS.map((d) => <SelectItem key={d} value={d}>{d}</SelectItem>)}</SelectContent>
              </Select>
            )}
          </div>

          <div className="space-y-2">
            <Label>المُقيِّمون المطلوبون</Label>
            <div className="space-y-2">
              {[
                { key: "manager" as const, label: "المدير المباشر" },
                { key: "peers" as const, label: "الزملاء" },
                { key: "self" as const, label: "الموظف نفسه" },
                { key: "exec" as const, label: "الإدارة العليا" },
              ].map((r) => (
                <label key={r.key} className="flex items-center gap-2 p-2.5 rounded-lg border border-slate-200 cursor-pointer hover:bg-slate-50">
                  <Checkbox checked={reviewers[r.key]} onCheckedChange={(c) => setReviewers({ ...reviewers, [r.key]: !!c })} />
                  <span className="text-sm">{r.label}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label>الأسئلة</Label>
              <Button size="sm" variant="outline" className="gap-1" onClick={() => setQuestions([...questions, { id: Date.now(), text: "", category: "" }])}>
                <Plus className="size-4" /> سؤال
              </Button>
            </div>
            <div className="space-y-2">
              {questions.map((q) => (
                <div key={q.id} className="flex items-center gap-2 p-2 rounded-lg bg-slate-50 border border-slate-100">
                  <GripVertical className="size-4 text-slate-400 cursor-grab" />
                  <Input className="flex-1 bg-white" value={q.text} onChange={(e) => setQuestions(questions.map((x) => (x.id === q.id ? { ...x, text: e.target.value } : x)))} placeholder="نص السؤال" />
                  <Input className="w-32 bg-white" value={q.category} onChange={(e) => setQuestions(questions.map((x) => (x.id === q.id ? { ...x, category: e.target.value } : x)))} placeholder="الفئة" />
                  <Button size="icon" variant="ghost" className="text-rose-500" onClick={() => setQuestions(questions.filter((x) => x.id !== q.id))}>
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              ))}
            </div>
          </div>

          <div className="sticky bottom-0 bg-background pt-3 border-t flex gap-2">
            <Button variant="outline" className="flex-1" onClick={() => onOpenChange(false)}>إلغاء</Button>
            <Button className="flex-1 bg-[#00C2BA] hover:bg-[#009E97]" onClick={() => { toast.success("تم إنشاء دورة التقييم"); onOpenChange(false); }}>إنشاء الدورة</Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
