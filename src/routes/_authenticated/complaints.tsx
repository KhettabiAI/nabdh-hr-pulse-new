import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Plus, AlertCircle, FileText, CheckCircle2, Clock, User2, Upload } from "lucide-react";
import { priorityColor, statusColor, typeColor } from "@/lib/complaints-mock";
import { getComplaints, updateComplaintStatus } from "@/lib/api/complaints";
import type { Complaint } from "@/types/database";
import { useEffect } from "react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/complaints")({
  head: () => ({ meta: [{ title: "الشكاوى — NUMID-HR" }] }),
  component: ComplaintsPage,
});

function ComplaintsPage() {
  const [selected, setSelected] = useState<Complaint | null>(null);
  const [newOpen, setNewOpen] = useState(false);
  const [anon, setAnon] = useState(false);

  const [complaints, setComplaints] = useState<Complaint[]>([]);

  useEffect(() => {
    getComplaints().then(setComplaints).catch(console.error);
  }, []);

  const stats = {
    total: complaints.length,
    open: complaints.filter((c) => !["مغلقة", "مرفوضة"].includes(c.status)).length,
    critical: complaints.filter((c) => c.priority === "حرجة").length,
    closed: complaints.filter((c) => c.status === "مغلقة").length,
  };

  return (
    <div className="space-y-6" dir="rtl">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#0F1E38]">الشكاوى والاقتراحات</h1>
          <p className="text-sm text-muted-foreground">استقبال ومتابعة شكاوى الموظفين بشكل سري وآمن</p>
        </div>
        <Button className="bg-teal-500 hover:bg-teal-600 text-white" onClick={() => setNewOpen(true)}>
          <Plus className="h-4 w-4" /> تقديم شكوى جديدة
        </Button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <StatCard label="إجمالي الشكاوى" value={stats.total} icon={FileText} color="text-blue-600 bg-blue-50" />
        <StatCard label="مفتوحة" value={stats.open} icon={Clock} color="text-amber-600 bg-amber-50" />
        <StatCard label="حرجة" value={stats.critical} icon={AlertCircle} color="text-rose-600 bg-rose-50" />
        <StatCard label="مغلقة" value={stats.closed} icon={CheckCircle2} color="text-emerald-600 bg-emerald-50" />
      </div>

      <Card>
        <CardHeader className="flex-row items-center justify-between space-y-0">
          <CardTitle className="text-base">قائمة الشكاوى</CardTitle>
          <Input placeholder="بحث..." className="w-64" dir="rtl" />
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>الرقم</TableHead>
                <TableHead>الموضوع</TableHead>
                <TableHead>المُقدِّم</TableHead>
                <TableHead>القسم</TableHead>
                <TableHead>النوع</TableHead>
                <TableHead>الأولوية</TableHead>
                <TableHead>الحالة</TableHead>
                <TableHead>تاريخ الإيداع</TableHead>
                <TableHead>الإجراء</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {complaints.map((c) => (
                <TableRow key={c.id} className="cursor-pointer" onClick={() => setSelected(c)}>
                  <TableCell className="font-mono text-xs">{c.id.split('-')[0]}</TableCell>
                  <TableCell className="font-medium max-w-[240px] truncate">{c.subject}</TableCell>
                  <TableCell>
                    <span className="flex items-center gap-1.5 text-sm">
                      <User2 className="h-3 w-3 text-muted-foreground" />
                      {c.is_anonymous ? <em className="text-muted-foreground">مجهول</em> : (c.employees?.full_name ?? "مجهول")}
                    </span>
                  </TableCell>
                  <TableCell className="text-sm">{(c.departments as any)?.name ?? "بدون قسم"}</TableCell>
                  <TableCell>
                    <span className={`text-xs px-2 py-0.5 rounded-md border ${typeColor[c.type as keyof typeof typeColor]}`}>{c.type}</span>
                  </TableCell>
                  <TableCell>
                    <Badge className={(priorityColor[c.priority as keyof typeof priorityColor] ?? "") + " hover:opacity-90"}>{c.priority}</Badge>
                  </TableCell>
                  <TableCell>
                    <span className={`text-xs px-2 py-1 rounded-md ${statusColor[c.status as keyof typeof statusColor]}`}>{c.status}</span>
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">{new Date(c.submitted_at).toLocaleDateString("ar-DZ")}</TableCell>
                  <TableCell>
                    <Button size="sm" variant="outline" onClick={(e) => { e.stopPropagation(); setSelected(c); }}>عرض</Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Detail sheet */}
      <Sheet open={!!selected} onOpenChange={(o) => !o && setSelected(null)}>
        <SheetContent side="left" className="sm:max-w-2xl overflow-y-auto" dir="rtl">
          {selected && (
            <>
              <SheetHeader>
                <SheetTitle>{selected.subject}</SheetTitle>
                <p className="text-xs text-muted-foreground font-mono">{selected.id}</p>
              </SheetHeader>
              <div className="space-y-5 mt-5">
                <div className="grid grid-cols-2 gap-3">
                  <Info label="المُقدِّم" value={selected.is_anonymous ? "مجهول" : (selected.employees?.full_name ?? "مجهول")} />
                  <Info label="القسم" value={(selected.departments as any)?.name ?? "بدون قسم"} />
                  <Info label="النوع" value={selected.type} />
                  <Info label="تاريخ الإيداع" value={new Date(selected.submitted_at).toLocaleDateString("ar-DZ")} />
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-muted-foreground">الأولوية:</span>
                    <Badge className={priorityColor[selected.priority as keyof typeof priorityColor]}>{selected.priority}</Badge>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-muted-foreground">الحالة:</span>
                    <span className={`text-xs px-2 py-1 rounded-md ${statusColor[selected.status as keyof typeof statusColor]}`}>{selected.status}</span>
                  </div>
                </div>

                <Card>
                  <CardHeader className="pb-2"><CardTitle className="text-sm">وصف الشكوى</CardTitle></CardHeader>
                  <CardContent className="text-sm text-muted-foreground">{selected.description}</CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-2"><CardTitle className="text-sm">مسار التحقيق</CardTitle></CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {[
                        { t: "استلام الشكوى", d: new Date(selected.submitted_at).toLocaleDateString("ar-DZ"), done: true },
                        { t: "تعيين محقق", d: "اليوم التالي", done: true, who: "ليلى زرقاني" },
                        { t: "جمع المعلومات والأدلة", d: "جاري", done: selected.status !== "جديدة" },
                        { t: "اتخاذ القرار النهائي", d: selected.closed_at ? new Date(selected.closed_at).toLocaleDateString("ar-DZ") : "—", done: ["مغلقة", "مرفوضة"].includes(selected.status) },
                      ].map((s, i) => (
                        <div key={i} className="flex gap-3">
                          <div className="flex flex-col items-center">
                            <div className={`h-6 w-6 rounded-full flex items-center justify-center ${s.done ? "bg-teal-500 text-white" : "bg-slate-200 text-slate-500"}`}>
                              {s.done ? <CheckCircle2 className="h-4 w-4" /> : <span className="text-xs">{i + 1}</span>}
                            </div>
                            {i < 3 && <div className="w-0.5 flex-1 bg-slate-200 my-1" />}
                          </div>
                          <div className="pb-3">
                            <p className="text-sm font-medium">{s.t}</p>
                            <p className="text-xs text-muted-foreground">{s.d} {s.who && `· ${s.who}`}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-2"><CardTitle className="text-sm">الأدلة والمستندات</CardTitle></CardHeader>
                  <CardContent className="space-y-2">
                    {["شهادة_شاهد.pdf", "صورة_موقع_الحادثة.jpg"].map((f) => (
                      <div key={f} className="flex items-center gap-2 p-2 border rounded-lg">
                        <FileText className="h-4 w-4 text-blue-600" />
                        <span className="text-sm flex-1">{f}</span>
                        <Button size="sm" variant="ghost">تحميل</Button>
                      </div>
                    ))}
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-2"><CardTitle className="text-sm">ملاحظات داخلية (HR فقط)</CardTitle></CardHeader>
                  <CardContent>
                    <Textarea placeholder="أضف ملاحظات سرية..." rows={3} dir="rtl" />
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader className="pb-2"><CardTitle className="text-sm">القرار والإجراءات التصحيحية</CardTitle></CardHeader>
                  <CardContent className="space-y-2">
                    <Textarea placeholder="القرار النهائي والإجراءات المتخذة..." rows={3} dir="rtl" />
                  </CardContent>
                </Card>

                <div className="flex gap-2">
                  <Select value={selected.status} onValueChange={(v) => {
                    updateComplaintStatus(selected.id, v as Complaint['status']).then(() => {
                      setComplaints(complaints.map(c => c.id === selected.id ? { ...c, status: v as Complaint['status'] } : c));
                      setSelected({ ...selected, status: v as Complaint['status'] });
                      toast.success("تم تحديث الحالة");
                    }).catch(() => toast.error("فشل التحديث"));
                  }}>
                    <SelectTrigger className="flex-1"><SelectValue placeholder="تحديث الحالة" /></SelectTrigger>
                    <SelectContent>
                      {["جديدة", "قيد التحقيق", "بانتظار المعلومات", "مغلقة", "مرفوضة"].map((s) => (
                        <SelectItem key={s} value={s}>{s}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Button className="bg-teal-500 hover:bg-teal-600 text-white" onClick={() => setSelected(null)}>حفظ الملاحظات</Button>
                </div>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>

      {/* New complaint sheet */}
      <Sheet open={newOpen} onOpenChange={setNewOpen}>
        <SheetContent side="left" className="sm:max-w-xl overflow-y-auto" dir="rtl">
          <SheetHeader>
            <SheetTitle>تقديم شكوى جديدة</SheetTitle>
          </SheetHeader>
          <div className="space-y-4 mt-5">
            <div className="flex items-center justify-between p-3 rounded-lg border bg-slate-50">
              <div>
                <Label htmlFor="anon" className="text-sm font-medium">تقديم مجهول الهوية</Label>
                <p className="text-xs text-muted-foreground mt-1">لن يتم الكشف عن هويتك أبداً</p>
              </div>
              <Switch id="anon" checked={anon} onCheckedChange={setAnon} />
            </div>

            <div className="space-y-2">
              <Label>نوع الشكوى</Label>
              <Select>
                <SelectTrigger><SelectValue placeholder="اختر النوع" /></SelectTrigger>
                <SelectContent>
                  {["تحرش", "خلاف مع مدير", "ظروف عمل", "رواتب", "أخرى"].map((t) => (
                    <SelectItem key={t} value={t}>{t}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>الموضوع</Label>
              <Input placeholder="عنوان مختصر للشكوى" />
            </div>

            <div className="space-y-2">
              <Label>القسم المعني</Label>
              <Select>
                <SelectTrigger><SelectValue placeholder="اختر القسم" /></SelectTrigger>
                <SelectContent>
                  {["الإنتاج", "المحاسبة", "الموارد البشرية", "التسويق", "اللوجستيك", "الجودة"].map((d) => (
                    <SelectItem key={d} value={d}>{d}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>الوصف التفصيلي</Label>
              <Textarea rows={5} placeholder="اشرح ما حدث بتفاصيل واضحة..." />
            </div>

            <div className="space-y-2">
              <Label>تاريخ الحادثة</Label>
              <Input type="date" />
            </div>

            <div className="space-y-2">
              <Label>مستوى الحساسية</Label>
              <Select>
                <SelectTrigger><SelectValue placeholder="اختر المستوى" /></SelectTrigger>
                <SelectContent>
                  {["منخفضة", "متوسطة", "عالية", "حرجة"].map((p) => (
                    <SelectItem key={p} value={p}>{p}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>رفع أدلة (اختياري)</Label>
              <div className="border-2 border-dashed rounded-lg p-6 text-center cursor-pointer hover:bg-slate-50">
                <Upload className="h-6 w-6 mx-auto text-muted-foreground" />
                <p className="text-xs text-muted-foreground mt-2">اسحب الملفات هنا أو انقر للاختيار</p>
              </div>
            </div>

            <Button className="w-full bg-teal-500 hover:bg-teal-600 text-white" onClick={() => { toast.success("تم استلام الشكوى بسرية تامة"); setNewOpen(false); }}>
              إرسال الشكوى
            </Button>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}

function StatCard({ label, value, icon: Icon, color }: { label: string; value: number; icon: any; color: string }) {
  return (
    <Card>
      <CardContent className="p-4 flex items-center gap-3">
        <div className={`h-10 w-10 rounded-lg flex items-center justify-center ${color}`}>
          <Icon className="h-5 w-5" />
        </div>
        <div>
          <p className="text-xs text-muted-foreground">{label}</p>
          <p className="text-xl font-bold">{value}</p>
        </div>
      </CardContent>
    </Card>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="text-sm font-medium">{value}</p>
    </div>
  );
}
