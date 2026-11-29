import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Plus, Check, X, Paperclip, MessageSquare } from "lucide-react";
import { toast } from "sonner";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Checkbox } from "@/components/ui/checkbox";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { cn } from "@/lib/utils";
import { reqTypeMeta, statusMeta, APPROVAL_STAGES, type ReqType } from "@/lib/requests-mock";
import { useRole } from "@/lib/role-context";
import { getTeamRequests, updateRequestStatus } from "@/lib/api/requests";
import type { EmployeeRequest } from "@/types/database";
import { useEffect } from "react";

export const Route = createFileRoute("/_authenticated/requests")({
  head: () => ({ meta: [{ title: "الطلبات — NUMID-HR" }] }),
  component: RequestsPage,
});

function RequestsPage() {
  const { role } = useRole();
  const [formType, setFormType] = useState<ReqType | null>(null);
  const [active, setActive] = useState<EmployeeRequest | null>(null);
  const [decision, setDecision] = useState<{ ids: string[]; action: "approve" | "reject" } | null>(null);
  const [selected, setSelected] = useState<string[]>([]);
  const [teamRequests, setTeamRequests] = useState<EmployeeRequest[]>([]);
  const [myRequests, setMyRequests] = useState<EmployeeRequest[]>([]);

  useEffect(() => {
    getTeamRequests().then((reqs) => {
      setTeamRequests(reqs);
      setMyRequests(reqs.slice(0, 3)); // Placeholder for actual user's requests
    }).catch(console.error);
  }, []);

  const toggle = (id: string) =>
    setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      <div>
        <h1 className="text-2xl font-bold text-foreground">الطلبات</h1>
        <p className="text-sm text-muted-foreground mt-1">
          {role === "employee" ? "قدّم طلباتك وتابع حالتها بسهولة." : "قدّم طلباتك وتابع حالتها، واعتمد طلبات فريقك."}
        </p>
      </div>

      <Tabs defaultValue="mine" className="w-full">
        {role !== "employee" && (
          <TabsList>
            <TabsTrigger value="mine">طلباتي</TabsTrigger>
            <TabsTrigger value="team">طلبات الفريق</TabsTrigger>
          </TabsList>
        )}

        <TabsContent value="mine" className="space-y-6 mt-6">
          <div className="flex gap-4 overflow-x-auto pb-2 -mx-1 px-1">
            {(Object.keys(reqTypeMeta) as ReqType[]).map((t) => {
              const m = reqTypeMeta[t];
              return (
                <Card key={t} className={cn("min-w-[220px] flex-1 p-5 border-0 shadow-sm", m.bg)}>
                  <div className="text-3xl mb-2">{m.icon}</div>
                  <div className="font-bold text-foreground">{m.label}</div>
                  <p className="text-xs text-muted-foreground mt-1 mb-3">قدّم طلباً جديداً عبر النموذج المخصّص.</p>
                  <Button size="sm" onClick={() => setFormType(t)} style={{ background: m.color }} className="text-white hover:opacity-90">
                    <Plus className="w-4 h-4 ml-1" /> تقديم طلب
                  </Button>
                </Card>
              );
            })}
          </div>

          <Card className="p-0 overflow-hidden">
            <div className="px-5 py-4 border-b">
              <h3 className="font-bold">طلباتي النشطة</h3>
            </div>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="text-right">النوع</TableHead>
                  <TableHead className="text-right">تاريخ التقديم</TableHead>
                  <TableHead className="text-right">التفاصيل</TableHead>
                  <TableHead className="text-right">الحالة</TableHead>
                  <TableHead className="text-right">المرحلة الحالية</TableHead>
                  <TableHead className="text-right">الإجراءات</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {myRequests.map((r) => (
                  <TableRow key={r.id} className="cursor-pointer" onClick={() => setActive(r)}>
                    <TableCell>
                      <span className="ml-2">{reqTypeMeta[r.type].icon}</span>
                      {reqTypeMeta[r.type].label}
                    </TableCell>
                    <TableCell className="text-muted-foreground">{new Date(r.submitted_at).toLocaleDateString("ar-DZ")}</TableCell>
                    <TableCell>{r.details}</TableCell>
                    <TableCell>
                      <Badge variant="outline" className={statusMeta[r.status].cls}>{statusMeta[r.status].label}</Badge>
                    </TableCell>
                    <TableCell className="text-muted-foreground">{r.current_stage}</TableCell>
                    <TableCell>
                      <Button variant="ghost" size="sm" onClick={(e) => { e.stopPropagation(); setActive(r); }}>التفاصيل</Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Card>
        </TabsContent>

        {role !== "employee" && (
          <TabsContent value="team" className="space-y-4 mt-6">
            {selected.length > 0 && (
              <Card className="p-3 flex items-center justify-between bg-accent/5 border-accent/20">
                <div className="text-sm font-medium">{selected.length} طلب محدد</div>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" className="text-emerald-700 border-emerald-200" onClick={() => setDecision({ ids: selected, action: "approve" })}>
                    <Check className="w-4 h-4 ml-1" /> اعتماد الكل
                  </Button>
                  <Button size="sm" variant="outline" className="text-rose-700 border-rose-200" onClick={() => setDecision({ ids: selected, action: "reject" })}>
                    <X className="w-4 h-4 ml-1" /> رفض الكل
                  </Button>
                </div>
              </Card>
            )}
            <Card className="p-0 overflow-hidden">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="w-10"></TableHead>
                    <TableHead className="text-right">الموظف</TableHead>
                    <TableHead className="text-right">النوع</TableHead>
                    <TableHead className="text-right">تاريخ الطلب</TableHead>
                    <TableHead className="text-right">التفاصيل</TableHead>
                    <TableHead className="text-right">الإجراء</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {teamRequests.map((r) => (
                    <TableRow key={r.id}>
                      <TableCell>
                        <Checkbox checked={selected.includes(r.id)} onCheckedChange={() => toggle(r.id)} />
                      </TableCell>
                      <TableCell>
                        <div className="font-medium">{r.employees?.full_name ?? 'مجهول'}</div>
                        <div className="text-xs text-muted-foreground">{r.employees?.title ?? ''}</div>
                      </TableCell>
                      <TableCell>
                        <span className="ml-2">{reqTypeMeta[r.type].icon}</span>
                        {reqTypeMeta[r.type].label}
                      </TableCell>
                      <TableCell className="text-muted-foreground">{new Date(r.submitted_at).toLocaleDateString("ar-DZ")}</TableCell>
                      <TableCell>{r.details}</TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Button size="sm" variant="outline" className="text-emerald-700 border-emerald-200 hover:bg-emerald-50" onClick={() => setDecision({ ids: [r.id], action: "approve" })}>
                            <Check className="w-4 h-4" />
                          </Button>
                          <Button size="sm" variant="outline" className="text-rose-700 border-rose-200 hover:bg-rose-50" onClick={() => setDecision({ ids: [r.id], action: "reject" })}>
                            <X className="w-4 h-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Card>
          </TabsContent>
        )}
      </Tabs>

      <RequestFormSheet type={formType} onClose={() => setFormType(null)} />
      <RequestDetailSheet request={active} onClose={() => setActive(null)} />
      <DecisionDialog
        decision={decision}
        onClose={() => setDecision(null)}
        onConfirm={(action, ids) => {
          toast.success(action === "approve" ? `تم اعتماد ${ids.length} طلب` : `تم رفض ${ids.length} طلب`);
          setSelected([]);
          setDecision(null);
        }}
      />
    </div>
  );
}

function RequestDetailSheet({ request, onClose }: { request: EmployeeRequest | null; onClose: () => void }) {
  if (!request) return null;
  const m = reqTypeMeta[request.type];
  const stageIndex = request.status === "approved" ? 4 : request.status === "rejected" ? 1 : request.current_stage?.includes("القسم") ? 1 : 2;

  return (
    <Sheet open={!!request} onOpenChange={(o) => !o && onClose()}>
      <SheetContent side="right" className="w-full sm:max-w-lg overflow-y-auto">
        <SheetHeader>
          <SheetTitle>تفاصيل الطلب — {request.id}</SheetTitle>
          <SheetDescription>تتبع مراحل الاعتماد والتعليقات.</SheetDescription>
        </SheetHeader>

        <Card className={cn("p-4 mt-6 border-0", m.bg)}>
          <div className="flex items-center gap-3">
            <div className="text-3xl">{m.icon}</div>
            <div className="flex-1">
              <div className="font-bold">{m.label}</div>
              <div className="text-sm text-muted-foreground">{request.details}</div>
            </div>
            <Badge variant="outline" className={statusMeta[request.status].cls}>{statusMeta[request.status].label}</Badge>
          </div>
          <div className="text-xs text-muted-foreground mt-3">قُدّم في {new Date(request.submitted_at).toLocaleDateString("ar-DZ")}</div>
        </Card>

        <div className="mt-6">
          <h4 className="font-bold mb-4">مسار الاعتماد</h4>
          <div className="space-y-0">
            {APPROVAL_STAGES.map((s, i) => {
              const done = i < stageIndex;
              const current = i === stageIndex && request.status !== "approved" && request.status !== "rejected";
              const rejected = request.status === "rejected" && i === stageIndex;
              return (
                <div key={s.key} className="flex gap-3 relative">
                  <div className="flex flex-col items-center">
                    <div className={cn(
                      "w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold border-2",
                      done && "bg-emerald-500 border-emerald-500 text-white",
                      current && "bg-amber-100 border-amber-400 text-amber-700 animate-pulse",
                      rejected && "bg-rose-500 border-rose-500 text-white",
                      !done && !current && !rejected && "bg-muted border-border text-muted-foreground",
                    )}>
                      {done ? "✓" : rejected ? "✗" : current ? "⏳" : i + 1}
                    </div>
                    {i < APPROVAL_STAGES.length - 1 && <div className={cn("w-0.5 flex-1 min-h-[32px]", done ? "bg-emerald-500" : "bg-border")} />}
                  </div>
                  <div className="pb-6 flex-1">
                    <div className="font-medium text-sm">{s.label}</div>
                    <div className="text-xs text-muted-foreground">{s.who}</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="mt-6">
          <h4 className="font-bold mb-3 flex items-center gap-2"><MessageSquare className="w-4 h-4" /> التعليقات</h4>
          <p className="text-sm text-muted-foreground">لا توجد تعليقات بعد.</p>
          <Textarea placeholder="أضف تعليقاً..." className="mt-3" />
        </div>

        {request.status === "pending" || request.status === "review" ? (
          <Button variant="outline" className="w-full mt-6 text-rose-700 border-rose-200 hover:bg-rose-50" onClick={() => { toast.success("تم إلغاء الطلب"); onClose(); }}>
            إلغاء الطلب
          </Button>
        ) : null}
      </SheetContent>
    </Sheet>
  );
}

function RequestFormSheet({ type, onClose }: { type: ReqType | null; onClose: () => void }) {
  if (!type) return null;
  return (
    <Sheet open={!!type} onOpenChange={(o) => !o && onClose()}>
      <SheetContent side="right" className="w-full sm:max-w-lg overflow-y-auto">
        <SheetHeader>
          <SheetTitle>{reqTypeMeta[type].label}</SheetTitle>
          <SheetDescription>املأ النموذج التالي لإرسال طلبك.</SheetDescription>
        </SheetHeader>
        <div className="mt-6">
          {type === "leave" || type === "sick" ? <LeaveForm sick={type === "sick"} onDone={onClose} /> : null}
          {type === "advance" ? <AdvanceForm onDone={onClose} /> : null}
          {type === "certificate" ? <CertificateForm onDone={onClose} /> : null}
          {type === "data" ? <DataUpdateForm onDone={onClose} /> : null}
        </div>
      </SheetContent>
    </Sheet>
  );
}

function LeaveForm({ sick, onDone }: { sick: boolean; onDone: () => void }) {
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const days = useMemo(() => {
    if (!start || !end) return 0;
    const d = (new Date(end).getTime() - new Date(start).getTime()) / 86400000 + 1;
    return Math.max(0, Math.round(d));
  }, [start, end]);

  return (
    <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); toast.success("تم تقديم طلب الإجازة بنجاح"); onDone(); }}>
      <div>
        <Label>نوع الإجازة</Label>
        <Select defaultValue={sick ? "sick" : "annual"}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="annual">سنوية</SelectItem>
            <SelectItem value="sick">مرضية</SelectItem>
            <SelectItem value="exceptional">استثنائية</SelectItem>
            <SelectItem value="parental">أمومة / أبوة</SelectItem>
            <SelectItem value="casual">عارضة</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <Label>تاريخ البداية</Label>
          <Input type="date" value={start} onChange={(e) => setStart(e.target.value)} />
        </div>
        <div>
          <Label>تاريخ النهاية</Label>
          <Input type="date" value={end} onChange={(e) => setEnd(e.target.value)} />
        </div>
      </div>
      <Card className="p-3 bg-teal-50 border-teal-200">
        <div className="flex justify-between text-sm">
          <span>عدد الأيام المطلوبة:</span>
          <span className="font-bold text-teal-700">{days} يوم</span>
        </div>
        <div className="flex justify-between text-sm mt-1">
          <span>الرصيد المتبقي:</span>
          <span className="font-bold">22 يوم متاح</span>
        </div>
      </Card>
      <div>
        <Label>سبب الطلب</Label>
        <Textarea placeholder="اشرح سبب الإجازة..." rows={3} />
      </div>
      <div>
        <Label>مرفق (اختياري)</Label>
        <Button type="button" variant="outline" className="w-full mt-1"><Paperclip className="w-4 h-4 ml-2" /> إرفاق ملف</Button>
      </div>
      <Button type="submit" className="w-full bg-[#00C2BA] hover:bg-[#009E97] text-white">تقديم الطلب</Button>
    </form>
  );
}

function AdvanceForm({ onDone }: { onDone: () => void }) {
  const [amount, setAmount] = useState(20000);
  const [months, setMonths] = useState(3);
  return (
    <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); toast.success("تم تقديم طلب السلفة"); onDone(); }}>
      <div>
        <Label>المبلغ المطلوب</Label>
        <div className="relative">
          <Input type="number" value={amount} onChange={(e) => setAmount(+e.target.value)} max={42500} />
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">دج</span>
        </div>
        <p className="text-xs text-muted-foreground mt-1">الحد الأقصى: 42,500 دج (50% من الراتب الأساسي)</p>
      </div>
      <div>
        <Label>عدد أقساط السداد</Label>
        <Select value={String(months)} onValueChange={(v) => setMonths(+v)}>
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            {[1, 2, 3, 4, 5, 6].map((n) => <SelectItem key={n} value={String(n)}>{n} {n === 1 ? "شهر" : "أشهر"}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>
      <div>
        <Label>سبب الطلب</Label>
        <Textarea rows={3} />
      </div>
      <Card className="p-3 bg-amber-50 border-amber-200">
        <div className="flex justify-between text-sm">
          <span>القسط الشهري:</span>
          <span className="font-bold text-amber-700">{new Intl.NumberFormat("fr-DZ").format(Math.round(amount / months))} دج</span>
        </div>
      </Card>
      <Button type="submit" className="w-full bg-[#F7B731] hover:bg-amber-500 text-white">تقديم الطلب</Button>
    </form>
  );
}

function CertificateForm({ onDone }: { onDone: () => void }) {
  return (
    <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); toast.success("تم تقديم طلب الشهادة"); onDone(); }}>
      <div>
        <Label>نوع الشهادة</Label>
        <Select defaultValue="work">
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="work">شهادة عمل</SelectItem>
            <SelectItem value="salary">شهادة راتب</SelectItem>
            <SelectItem value="experience">شهادة خبرة</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div>
        <Label>الجهة المطلوبة</Label>
        <Input placeholder="مثال: البنك الوطني الجزائري" />
      </div>
      <div>
        <Label>اللغة</Label>
        <Select defaultValue="ar">
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="ar">العربية</SelectItem>
            <SelectItem value="fr">الفرنسية</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <p className="text-xs text-muted-foreground bg-blue-50 border border-blue-200 rounded-lg p-3">
        ℹ️ يتم إصدار الشهادة خلال 24-48 ساعة عمل.
      </p>
      <Button type="submit" className="w-full bg-blue-500 hover:bg-blue-600 text-white">طلب الشهادة</Button>
    </form>
  );
}

function DataUpdateForm({ onDone }: { onDone: () => void }) {
  return (
    <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); toast.success("تم تقديم طلب التحديث"); onDone(); }}>
      <div>
        <Label>الحقل المطلوب تحديثه</Label>
        <Select defaultValue="phone">
          <SelectTrigger><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="phone">رقم الهاتف</SelectItem>
            <SelectItem value="address">العنوان</SelectItem>
            <SelectItem value="email">البريد الإلكتروني</SelectItem>
            <SelectItem value="marital">الحالة الاجتماعية</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <div>
        <Label>القيمة الجديدة</Label>
        <Input />
      </div>
      <div>
        <Label>وثيقة الإثبات</Label>
        <Button type="button" variant="outline" className="w-full mt-1"><Paperclip className="w-4 h-4 ml-2" /> إرفاق ملف</Button>
      </div>
      <Button type="submit" className="w-full bg-purple-500 hover:bg-purple-600 text-white">تقديم الطلب</Button>
    </form>
  );
}

function DecisionDialog({ decision, onClose, onConfirm }: {
  decision: { ids: string[]; action: "approve" | "reject" } | null;
  onClose: () => void;
  onConfirm: (action: "approve" | "reject", ids: string[]) => void;
}) {
  const [comment, setComment] = useState("");
  if (!decision) return null;
  const approve = decision.action === "approve";
  return (
    <AlertDialog open={!!decision} onOpenChange={(o) => !o && onClose()}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{approve ? "تأكيد الاعتماد" : "تأكيد الرفض"}</AlertDialogTitle>
          <AlertDialogDescription>
            {approve ? `سيتم اعتماد ${decision.ids.length} طلب.` : `سيتم رفض ${decision.ids.length} طلب.`}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <Textarea placeholder={approve ? "تعليق (اختياري)" : "سبب الرفض"} value={comment} onChange={(e) => setComment(e.target.value)} />
        <AlertDialogFooter>
          <AlertDialogCancel>إلغاء</AlertDialogCancel>
          <AlertDialogAction
            className={approve ? "bg-emerald-600 hover:bg-emerald-700" : "bg-rose-600 hover:bg-rose-700"}
            onClick={() => { onConfirm(decision.action, decision.ids); setComment(""); }}
          >
            {approve ? "اعتماد" : "رفض"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
