import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import {
  Plus, MapPin, Briefcase, Users, Eye, ChevronLeft, ChevronRight, Check, X,
  Linkedin, FileDown, Edit, Mail, Phone, GraduationCap, Sparkles, Calendar, Clock,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import { STAGE_META, STATUS_META, type CandidateStage, type JobStatus } from "@/lib/recruitment-mock";
import { getJobs, getAllCandidates, updateJobStatus as apiUpdateJobStatus, updateCandidateStage } from "@/lib/api/recruitment";
import type { Job, Candidate } from "@/types/database";
import { useEffect } from "react";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/recruitment")({
  head: () => ({ meta: [{ title: "التوظيف — NUMID-HR" }] }),
  component: RecruitmentPage,
});

const STAGES: CandidateStage[] = ["new", "review", "interview", "offer"];
const SLOTS = ["الأحد 09:00", "الأحد 11:00", "الاثنين 10:00", "الاثنين 14:00", "الثلاثاء 09:30", "الأربعاء 13:00"];

function scoreColor(s: number) {
  if (s >= 75) return "text-emerald-600";
  if (s >= 50) return "text-amber-600";
  return "text-rose-600";
}
function scoreBg(s: number) {
  if (s >= 75) return "bg-emerald-500";
  if (s >= 50) return "bg-amber-500";
  return "bg-rose-500";
}
function scoreBadge(s: number) {
  if (s >= 75) return "bg-emerald-100 text-emerald-700 border-emerald-200";
  if (s >= 50) return "bg-amber-100 text-amber-700 border-amber-200";
  return "bg-rose-100 text-rose-700 border-rose-200";
}

function RecruitmentPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [selectedJobId, setSelectedJobId] = useState<string | null>(null);
  const [openCandidate, setOpenCandidate] = useState<Candidate | null>(null);
  const [openNewJob, setOpenNewJob] = useState(false);

  useEffect(() => {
    Promise.all([getJobs(), getAllCandidates()]).then(([j, c]) => {
      setJobs(j);
      setCandidates(c);
      if (j.length > 0 && !selectedJobId) setSelectedJobId(j[0].id);
    }).catch(console.error);
  }, []);

  const selectedJob = jobs.find((j) => j.id === selectedJobId) ?? null;
  const jobCandidates = useMemo(() => candidates.filter((c) => c.job_id === selectedJobId), [candidates, selectedJobId]);

  const stageCounts = useMemo(() => {
    const m: Record<CandidateStage, number> = { new: 0, review: 0, interview: 0, offer: 0, hired: 0, rejected: 0 };
    jobCandidates.forEach((c) => m[c.stage]++);
    return m;
  }, [jobCandidates]);

  async function updateJobStatus(status: JobStatus) {
    if (!selectedJobId) return;
    try {
      await apiUpdateJobStatus(selectedJobId, status);
      setJobs((prev) => prev.map((j) => (j.id === selectedJobId ? { ...j, status } : j)));
      toast.success("تم تحديث حالة الوظيفة");
    } catch {
      toast.error("حدث خطأ أثناء التحديث");
    }
  }

  async function advanceCandidate(id: string) {
    const c = candidates.find((x) => x.id === id);
    if (!c) return;
    const idx = STAGES.indexOf(c.stage as CandidateStage);
    if (idx >= STAGES.length - 1) return;
    const nextStage = STAGES[idx + 1];
    try {
      await updateCandidateStage(id, nextStage);
      setCandidates((prev) => prev.map((x) => (x.id === id ? { ...x, stage: nextStage } : x)));
      toast.success("تم نقل المرشح للمرحلة التالية");
    } catch {
      toast.error("حدث خطأ أثناء النقل");
    }
  }

  async function rejectCandidate(id: string) {
    try {
      await updateCandidateStage(id, 'rejected');
      setCandidates((prev) => prev.map((x) => (x.id === id ? { ...x, stage: 'rejected' } : x)));
      toast.success("تم رفض المرشح");
      setOpenCandidate(null);
    } catch {
      toast.error("حدث خطأ أثناء الرفض");
    }
  }

  return (
    <div dir="rtl" className="flex flex-col lg:flex-row h-[calc(100vh-4rem)] bg-[#EEF2F8]">
      {/* Sidebar — Job list */}
      <aside className="w-full lg:w-80 shrink-0 bg-white border-l border-slate-200 flex flex-col">
        <div className="p-4 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900">المناصب الشاغرة</h2>
            <p className="text-xs text-slate-500 mt-0.5">{jobs.length} منصب</p>
          </div>
          <Button size="sm" className="bg-[#00C2BA] hover:bg-[#009E97] text-white gap-1" onClick={() => setOpenNewJob(true)}>
            <Plus className="size-4" /> إضافة
          </Button>
        </div>
        <div className="flex-1 overflow-y-auto p-2 space-y-1.5">
          {jobs.map((job) => {
            const active = job.id === selectedJobId;
            return (
              <button
                key={job.id}
                onClick={() => setSelectedJobId(job.id)}
                className={cn(
                  "w-full text-right p-3 rounded-xl border transition-all relative overflow-hidden",
                  active
                    ? "bg-teal-50 border-teal-200 shadow-sm"
                    : "bg-white border-slate-100 hover:border-slate-200 hover:bg-slate-50",
                )}
              >
                {active && <span className="absolute right-0 top-0 bottom-0 w-1 bg-[#00C2BA]" />}
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <div className="font-semibold text-sm text-slate-900 truncate">{job.title}</div>
                    <div className="text-xs text-slate-500 mt-1 flex items-center gap-1">
                      <Briefcase className="size-3" /> {job.departments?.name ?? 'بدون قسم'}
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5 flex items-center gap-1">
                      <MapPin className="size-3" /> {job.location}
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-1.5 shrink-0">
                    <span className={cn("size-2 rounded-full", STATUS_META[job.status as JobStatus]?.color)} />
                    <Badge variant="secondary" className="text-[10px] h-5">
                      {job.applications_count}
                    </Badge>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </aside>

      {/* Main panel */}
      <main className="flex-1 overflow-y-auto p-6 space-y-6">
        {/* Job header card */}
        {selectedJob && (
          <Card className="p-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-2xl font-bold text-slate-900">{selectedJob.title}</h2>
                  <Badge className="bg-[#0F1E38]">{selectedJob.departments?.name ?? 'بدون قسم'}</Badge>
                  <span className="text-sm text-slate-500 flex items-center gap-1">
                    <MapPin className="size-4" /> {selectedJob.location}
                  </span>
                </div>
                <div className="flex items-center gap-2 text-sm">
                  <span className="text-slate-500">الحالة:</span>
                  {(["active", "paused", "closed"] as JobStatus[]).map((s) => (
                    <button
                      key={s}
                      onClick={() => updateJobStatus(s)}
                      className={cn(
                        "px-3 py-1 rounded-md text-xs font-medium border transition-colors",
                        selectedJob.status === s
                          ? "bg-[#0F1E38] text-white border-[#0F1E38]"
                          : "bg-white text-slate-600 border-slate-200 hover:border-slate-300",
                      )}
                    >
                      {STATUS_META[s].label}
                    </button>
                  ))}
                </div>
              </div>
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" size="sm" className="gap-1" onClick={() => toast.info("فتح نموذج التعديل")}>
                <Edit className="size-4" /> تعديل الوظيفة
              </Button>
              <Button variant="outline" size="sm" className="gap-1" onClick={() => toast.success("تم النشر على LinkedIn")}>
                <Linkedin className="size-4" /> نشر على LinkedIn
              </Button>
              <Button variant="outline" size="sm" className="gap-1" onClick={() => toast.success("جاري تصدير التقارير")}>
                <FileDown className="size-4" /> تصدير التقارير
              </Button>
            </div>
          </div>

          <Separator className="my-5" />
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: "متقدم", value: jobCandidates.length, icon: Users, color: "text-blue-600 bg-blue-50" },
              { label: "في المراجعة", value: stageCounts.review, icon: Eye, color: "text-amber-600 bg-amber-50" },
              { label: "في المقابلة", value: stageCounts.interview, icon: Calendar, color: "text-purple-600 bg-purple-50" },
              { label: "عرض قائم", value: stageCounts.offer, icon: Check, color: "text-emerald-600 bg-emerald-50" },
            ].map((s) => (
              <div key={s.label} className="flex items-center gap-3 p-3 rounded-xl bg-slate-50">
                <div className={cn("size-10 rounded-lg flex items-center justify-center", s.color)}>
                  <s.icon className="size-5" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-slate-900 leading-none">{s.value}</div>
                  <div className="text-xs text-slate-500 mt-1">{s.label}</div>
                </div>
              </div>
            ))}
          </div>
        </Card>
        )}

        {/* Kanban */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {STAGES.map((stage) => {
            const stageMeta = STAGE_META[stage];
            const list = jobCandidates.filter((c) => c.stage === stage);
            return (
              <div key={stage} className={cn("rounded-2xl border-2 border-dashed p-3 min-h-[300px]", stageMeta.color)}>
                <div className="flex items-center justify-between mb-3 px-1">
                  <div className="flex items-center gap-2">
                    <span className="text-lg">{stageMeta.icon}</span>
                    <span className="font-semibold text-sm text-slate-800">{stageMeta.label}</span>
                  </div>
                  <Badge variant="secondary" className="bg-white">{list.length}</Badge>
                </div>
                <div className="space-y-2">
                  {list.map((c) => (
                    <button
                      key={c.id}
                      onClick={() => setOpenCandidate(c)}
                      className="w-full text-right bg-white rounded-xl p-3 shadow-sm border border-slate-100 hover:shadow-md hover:border-teal-200 transition-all"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2 min-w-0">
                          <Avatar className="size-9 bg-teal-100">
                            <AvatarFallback className="bg-teal-100 text-teal-700 text-xs font-bold">{c.full_name.charAt(0)}</AvatarFallback>
                          </Avatar>
                          <div className="min-w-0">
                            <div className="font-semibold text-sm text-slate-900 truncate">{c.full_name}</div>
                            <div className="text-[11px] text-slate-500">{c.experience_years} سنوات خبرة</div>
                          </div>
                        </div>
                        <Badge className={cn("text-[10px] border", scoreBadge(c.match_score ?? 0))} variant="outline">
                          {c.match_score ?? 0}%
                        </Badge>
                      </div>
                      <div className="flex flex-wrap gap-1 mt-2">
                        {(c.top_skills ?? []).map((s) => (
                          <span key={s} className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 text-slate-600">{s}</span>
                        ))}
                      </div>
                      <div className="text-[10px] text-slate-400 mt-2">{new Date(c.applied_at).toLocaleDateString('ar-DZ')}</div>
                      <div className="flex gap-1 mt-2 pt-2 border-t border-slate-100">
                        <button
                          onClick={(e) => { e.stopPropagation(); setOpenCandidate(c); }}
                          className="flex-1 text-[11px] py-1 rounded hover:bg-slate-100 text-slate-600 flex items-center justify-center gap-1"
                        >
                          <Eye className="size-3" /> عرض
                        </button>
                        {stage !== "offer" && (
                          <button
                            onClick={(e) => { e.stopPropagation(); advanceCandidate(c.id); }}
                            className="flex-1 text-[11px] py-1 rounded hover:bg-emerald-50 text-emerald-600 flex items-center justify-center gap-1"
                          >
                            <ChevronLeft className="size-3" /> ترقية
                          </button>
                        )}
                        <button
                          onClick={(e) => { e.stopPropagation(); rejectCandidate(c.id); }}
                          className="flex-1 text-[11px] py-1 rounded hover:bg-rose-50 text-rose-600 flex items-center justify-center gap-1"
                        >
                          <X className="size-3" /> رفض
                        </button>
                      </div>
                    </button>
                  ))}
                  {list.length === 0 && (
                    <div className="text-center text-xs text-slate-400 py-8">لا يوجد مرشحون</div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </main>

      {/* Candidate Sheet */}
      <CandidateSheet
        candidate={openCandidate}
        onClose={() => setOpenCandidate(null)}
        onAdvance={(id) => { advanceCandidate(id); setOpenCandidate(null); }}
        onReject={rejectCandidate}
      />

      {/* New Job Sheet */}
      <NewJobSheet open={openNewJob} onOpenChange={setOpenNewJob} />
    </div>
  );
}

function CandidateSheet({
  candidate, onClose, onAdvance, onReject,
}: {
  candidate: Candidate | null;
  onClose: () => void;
  onAdvance: (id: string) => void;
  onReject: (id: string) => void;
}) {
  const [note, setNote] = useState("");
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);

  if (!candidate) return null;
  const c = candidate;

  return (
    <Sheet open={!!candidate} onOpenChange={(o) => !o && onClose()}>
      <SheetContent side="left" dir="rtl" className="w-full sm:max-w-2xl overflow-y-auto">
        <SheetHeader>
          <div className="flex items-center gap-3">
            <Avatar className="size-14">
              <AvatarFallback className="bg-teal-100 text-teal-700 font-bold">{c.full_name.charAt(0)}</AvatarFallback>
            </Avatar>
            <div className="text-right">
              <SheetTitle className="text-xl">{c.full_name}</SheetTitle>
              <SheetDescription className="flex flex-wrap gap-3 text-xs mt-1">
                <span className="flex items-center gap-1"><Mail className="size-3" />{c.email}</span>
                {c.phone && <span className="flex items-center gap-1"><Phone className="size-3" />{c.phone}</span>}
                {c.city && <span className="flex items-center gap-1"><MapPin className="size-3" />{c.city}</span>}
              </SheetDescription>
            </div>
          </div>
        </SheetHeader>

        <div className="mt-6 space-y-5">
          {/* AI Match Score */}
          <Card className="p-5 bg-gradient-to-l from-teal-50 to-white border-r-4 border-r-[#00C2BA]">
            <div className="flex items-center gap-2 mb-4">
              <Sparkles className="size-5 text-[#00C2BA]" />
              <h3 className="font-bold text-slate-900">درجة التوافق الذكي</h3>
            </div>
            <div className="flex items-center gap-5">
              <div className="relative size-24 shrink-0">
                <svg viewBox="0 0 36 36" className="size-24 -rotate-90">
                  <circle cx="18" cy="18" r="15.9" fill="none" stroke="#e2e8f0" strokeWidth="3" />
                  <circle
                    cx="18" cy="18" r="15.9" fill="none"
                    stroke={(c.match_score ?? 0) >= 75 ? "#10b981" : (c.match_score ?? 0) >= 50 ? "#f59e0b" : "#f43f5e"}
                    strokeWidth="3" strokeDasharray={`${c.match_score ?? 0}, 100`} strokeLinecap="round"
                  />
                </svg>
                <div className={cn("absolute inset-0 flex items-center justify-center text-2xl font-bold", scoreColor(c.match_score ?? 0))}>
                  {c.match_score ?? 0}%
                </div>
              </div>
              <div className="flex-1 space-y-2">
                {[
                  { label: "المهارات التقنية", v: c.score_skills ?? 0 },
                  { label: "الخبرة", v: c.score_experience ?? 0 },
                  { label: "التعليم", v: c.score_education ?? 0 },
                  { label: "الكفاءات الشخصية", v: c.score_soft ?? 0 },
                ].map((b) => (
                  <div key={b.label}>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-slate-600">{b.label}</span>
                      <span className="font-semibold text-slate-900">{b.v}%</span>
                    </div>
                    <div className="h-1.5 bg-slate-200 rounded-full overflow-hidden">
                      <div className={cn("h-full rounded-full", scoreBg(b.v))} style={{ width: `${b.v}%` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-3 mt-5">
              <div className="bg-emerald-50 rounded-lg p-3">
                <div className="text-xs font-bold text-emerald-700 mb-2">نقاط القوة</div>
                <ul className="space-y-1">
                  {(c.strengths ?? []).map((s) => (
                    <li key={s} className="flex items-center gap-2 text-xs text-slate-700">
                      <Check className="size-3 text-emerald-600" /> {s}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="bg-rose-50 rounded-lg p-3">
                <div className="text-xs font-bold text-rose-700 mb-2">الفجوات المهارية</div>
                <ul className="space-y-1">
                  {(c.gaps ?? []).map((s) => (
                    <li key={s} className="flex items-center gap-2 text-xs text-slate-700">
                      <X className="size-3 text-rose-600" /> {s}
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="mt-4 bg-white rounded-lg p-3 border border-teal-100">
              <div className="text-xs font-bold text-[#00C2BA] mb-1">توصية المساعد الذكي</div>
              <p className="text-xs text-slate-700 leading-relaxed">{c.ai_recommendation}</p>
            </div>
          </Card>

          {/* CV Summary */}
          <Card className="p-4">
            <h3 className="font-bold text-sm text-slate-900 mb-2">ملخص السيرة الذاتية</h3>
            <p className="text-xs text-slate-600 leading-relaxed">{c.summary}</p>
          </Card>

          <Card className="p-4">
            <h3 className="font-bold text-sm text-slate-900 mb-3">المهارات</h3>
            <div className="flex flex-wrap gap-1.5">
              {(c.top_skills ?? []).map((s, i) => (
                <span key={s} className={cn(
                  "text-xs px-2 py-1 rounded-md font-medium",
                  ["bg-teal-100 text-teal-700", "bg-blue-100 text-blue-700", "bg-purple-100 text-purple-700", "bg-amber-100 text-amber-700"][i % 4],
                )}>{s}</span>
              ))}
            </div>
          </Card>

          {/* Interview Scheduler */}
          <Card className="p-4">
            <h3 className="font-bold text-sm text-slate-900 mb-3 flex items-center gap-2">
              <Clock className="size-4" /> جدولة المقابلة
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {SLOTS.map((s) => (
                <button
                  key={s}
                  onClick={() => setSelectedSlot(s)}
                  className={cn(
                    "text-xs py-2 px-3 rounded-lg border transition-colors",
                    selectedSlot === s
                      ? "bg-[#00C2BA] text-white border-[#00C2BA]"
                      : "bg-white text-slate-700 border-slate-200 hover:border-teal-300",
                  )}
                >{s}</button>
              ))}
            </div>
            {selectedSlot && (
              <Button
                size="sm"
                className="mt-3 bg-[#00C2BA] hover:bg-[#009E97]"
                onClick={() => toast.success(`تم جدولة المقابلة: ${selectedSlot}`)}
              >تأكيد الموعد</Button>
            )}
          </Card>

          {/* Notes */}
          <Card className="p-4">
            <h3 className="font-bold text-sm text-slate-900 mb-2">ملاحظات الموارد البشرية</h3>
            <Textarea
              value={note} onChange={(e) => setNote(e.target.value)}
              placeholder="أضف ملاحظة..." className="text-sm" rows={3}
            />
            <Button
              size="sm" variant="outline" className="mt-2"
              onClick={() => { if (note.trim()) { toast.success("تمت إضافة الملاحظة"); setNote(""); } }}
            >إضافة ملاحظة</Button>
          </Card>

          {/* Actions */}
          <div className="flex gap-2 sticky bottom-0 bg-background pt-3 pb-1 border-t">
            <Button
              className="flex-1 bg-[#00C2BA] hover:bg-[#009E97] gap-1"
              onClick={() => onAdvance(c.id)}
              disabled={c.stage === "offer"}
            >
              <ChevronRight className="size-4" /> نقل للمرحلة التالية
            </Button>
            <Button variant="outline" className="flex-1 text-rose-600 border-rose-200 hover:bg-rose-50 gap-1" onClick={() => onReject(c.id)}>
              <X className="size-4" /> رفض المرشح
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}

function NewJobSheet({ open, onOpenChange }: { open: boolean; onOpenChange: (b: boolean) => void }) {
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({
    title: "", department: "", location: "غرداية، الجزائر", salaryMin: "", salaryMax: "",
    description: "", skills: "", experience: "", education: "",
    platforms: [] as string[], deadline: "",
  });

  function reset() { setStep(1); setForm({ title: "", department: "", location: "غرداية، الجزائر", salaryMin: "", salaryMax: "", description: "", skills: "", experience: "", education: "", platforms: [], deadline: "" }); }
  function submit() { toast.success("تم نشر الوظيفة بنجاح"); onOpenChange(false); reset(); }

  return (
    <Sheet open={open} onOpenChange={(o) => { onOpenChange(o); if (!o) reset(); }}>
      <SheetContent side="left" dir="rtl" className="w-full sm:max-w-xl overflow-y-auto">
        <SheetHeader>
          <SheetTitle>إضافة منصب جديد</SheetTitle>
          <SheetDescription>الخطوة {step} من 3</SheetDescription>
        </SheetHeader>

        <div className="flex gap-2 mt-4">
          {[1, 2, 3].map((s) => (
            <div key={s} className={cn("flex-1 h-1.5 rounded-full", s <= step ? "bg-[#00C2BA]" : "bg-slate-200")} />
          ))}
        </div>

        <div className="mt-6 space-y-4">
          {step === 1 && (
            <>
              <div className="space-y-2"><Label>المسمى الوظيفي</Label><Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="مثال: مهندس إنتاج" /></div>
              <div className="space-y-2">
                <Label>القسم</Label>
                <Select value={form.department} onValueChange={(v) => setForm({ ...form, department: v })}>
                  <SelectTrigger><SelectValue placeholder="اختر القسم" /></SelectTrigger>
                  <SelectContent>
                    {["الإنتاج", "المحاسبة", "الموارد البشرية", "التسويق", "اللوجستيك", "الجودة"].map((d) => (
                      <SelectItem key={d} value={d}>{d}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2"><Label>الموقع</Label><Input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} /></div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2"><Label>الحد الأدنى (دج)</Label><Input type="number" value={form.salaryMin} onChange={(e) => setForm({ ...form, salaryMin: e.target.value })} /></div>
                <div className="space-y-2"><Label>الحد الأقصى (دج)</Label><Input type="number" value={form.salaryMax} onChange={(e) => setForm({ ...form, salaryMax: e.target.value })} /></div>
              </div>
            </>
          )}
          {step === 2 && (
            <>
              <div className="space-y-2"><Label>وصف الوظيفة</Label><Textarea rows={4} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
              <div className="space-y-2"><Label>المهارات المطلوبة (مفصولة بفواصل)</Label><Input value={form.skills} onChange={(e) => setForm({ ...form, skills: e.target.value })} placeholder="SAP, Excel, ISO 9001" /></div>
              <div className="space-y-2"><Label>سنوات الخبرة</Label><Input type="number" value={form.experience} onChange={(e) => setForm({ ...form, experience: e.target.value })} /></div>
              <div className="space-y-2"><Label>المؤهل العلمي</Label><Input value={form.education} onChange={(e) => setForm({ ...form, education: e.target.value })} placeholder="ليسانس / ماجستير..." /></div>
            </>
          )}
          {step === 3 && (
            <>
              <div className="space-y-2">
                <Label>منصات النشر</Label>
                <div className="space-y-2">
                  {["LinkedIn", "Emploitic", "Facebook", "الموقع الإلكتروني"].map((p) => {
                    const checked = form.platforms.includes(p);
                    return (
                      <label key={p} className="flex items-center gap-2 p-2 rounded-lg border border-slate-200 cursor-pointer hover:bg-slate-50">
                        <input
                          type="checkbox" checked={checked}
                          onChange={() => setForm({ ...form, platforms: checked ? form.platforms.filter((x) => x !== p) : [...form.platforms, p] })}
                        />
                        <span className="text-sm">{p}</span>
                      </label>
                    );
                  })}
                </div>
              </div>
              <div className="space-y-2"><Label>الموعد النهائي للتقديم</Label><Input type="date" value={form.deadline} onChange={(e) => setForm({ ...form, deadline: e.target.value })} /></div>
            </>
          )}
        </div>

        <div className="flex justify-between mt-8 pt-4 border-t">
          <Button variant="outline" onClick={() => setStep(Math.max(1, step - 1))} disabled={step === 1}>السابق</Button>
          {step < 3 ? (
            <Button className="bg-[#00C2BA] hover:bg-[#009E97]" onClick={() => setStep(step + 1)}>التالي</Button>
          ) : (
            <Button className="bg-[#00C2BA] hover:bg-[#009E97]" onClick={submit}>نشر الوظيفة</Button>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}

// Unused import guard — Progress kept for potential extension
void Progress;
