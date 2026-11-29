import { createFileRoute } from "@tanstack/react-router";
import { useState, useRef, useEffect } from "react";
import { Bot, Send, Sparkles, FileText, Calendar, User2, Paperclip } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";

export const Route = createFileRoute("/_authenticated/ai-assistant")({
  head: () => ({ meta: [{ title: "المساعد الذكي — NUMID-HR" }] }),
  component: AiAssistantPage,
});

type Msg = {
  role: "user" | "bot";
  text: string;
  cta?: { label: string };
  suggestions?: string[];
};

const QUICK_PROMPTS = [
  "ما رصيد إجازاتي؟",
  "متى موعد صرف راتبي؟",
  "كيف أقدم طلب سلفة؟",
  "ما شروط الإجازة الاستثنائية؟",
  "كم يوم غياب سُجّل عليّ هذا الشهر؟",
];

const INITIAL: Msg[] = [
  {
    role: "bot",
    text:
      "مرحباً! أنا NUMID-HR الذكي، مساعدك في الموارد البشرية.\nيمكنني مساعدتك في الإجابة عن استفساراتك المتعلقة بالإجازات، العقود، الرواتب، والسياسات الداخلية. كيف يمكنني مساعدتك اليوم؟",
  },
  { role: "user", text: "ما رصيد إجازاتي المتبقي؟" },
  {
    role: "bot",
    text:
      "رصيد إجازاتك السنوية المتبقي حتى اليوم هو 22 يوماً من أصل 30 يوماً.\nاستخدمت 8 أيام إجازة سنوية و2 يوم إجازة مرضية.\nيمكنك تقديم طلب إجازة جديد مباشرة من هنا 👉",
    cta: { label: "تقديم طلب إجازة" },
    suggestions: ["كيف أقدم طلب إجازة مرضية؟", "ما الحد الأقصى للإجازة السنوية؟"],
  },
  { role: "user", text: "متى موعد صرف راتبي؟" },
  {
    role: "bot",
    text:
      "يتم صرف الرواتب في 28 من كل شهر. راتب يونيو 2025 سيُصرف يوم السبت 28/06/2025 بإذن الله.\nصافي راتبك المتوقع: 78,400 دج.",
    suggestions: ["كيف أحصل على كشف الراتب؟", "ما تفاصيل الاقتطاعات؟"],
  },
  { role: "user", text: "كيف أقدم طلب سلفة؟" },
  {
    role: "bot",
    text:
      "يمكنك تقديم طلب سلفة من قسم الطلبات. الحد الأقصى للسلفة هو 50% من راتبك الشهري، وتُسترد على 3 أشهر بدون فوائد.",
    cta: { label: "تقديم طلب سلفة" },
    suggestions: ["ما شروط السلفة الاستثنائية؟"],
  },
];

function AiAssistantPage() {
  const [messages, setMessages] = useState<Msg[]>(INITIAL);
  const [input, setInput] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages]);

  const send = (text: string) => {
    const q = text.trim();
    if (!q) return;
    setMessages((m) => [
      ...m,
      { role: "user", text: q },
      {
        role: "bot",
        text:
          "شكراً لاستفساركم. بناءً على بياناتك في النظام، إليك المعلومات المتاحة. هل تحتاج إلى تفاصيل إضافية أو تنفيذ إجراء معين؟",
        suggestions: ["نعم، أريد التفاصيل", "إنشاء طلب جديد"],
      },
    ]);
    setInput("");
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-5 gap-4 h-[calc(100vh-7rem)]">
      {/* Chat */}
      <Card className="lg:col-span-3 flex flex-col overflow-hidden">
        <CardHeader className="border-b py-3 px-4 flex-row items-center justify-between space-y-0">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="absolute inset-0 rounded-full bg-teal-400/40 animate-ping" />
              <div className="relative h-9 w-9 rounded-full bg-teal-500 flex items-center justify-center text-white">
                <Bot className="h-5 w-5" />
              </div>
            </div>
            <div>
              <CardTitle className="text-base">NUMID-HR الذكي</CardTitle>
              <p className="text-xs text-muted-foreground">المساعد الذكي للموارد البشرية</p>
            </div>
          </div>
          <Badge className="bg-teal-500 hover:bg-teal-500 text-white gap-1">
            <Sparkles className="h-3 w-3" /> مدعوم بالذكاء الاصطناعي
          </Badge>
        </CardHeader>

        <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/50">
          {/* Quick prompts */}
          <div className="flex flex-wrap gap-2 pb-2 border-b">
            {QUICK_PROMPTS.map((p) => (
              <button
                key={p}
                onClick={() => send(p)}
                className="text-xs px-3 py-1.5 rounded-full bg-white border border-teal-200 text-teal-700 hover:bg-teal-50 transition"
              >
                {p}
              </button>
            ))}
          </div>

          {messages.map((m, i) => (
            <div key={i} className={`flex gap-2 ${m.role === "user" ? "justify-start flex-row-reverse" : ""}`}>
              {m.role === "bot" && (
                <div className="h-8 w-8 rounded-full bg-teal-500 flex items-center justify-center text-white shrink-0">
                  <Bot className="h-4 w-4" />
                </div>
              )}
              <div className={`max-w-[80%] ${m.role === "user" ? "text-right" : ""}`}>
                <div
                  className={`rounded-2xl px-4 py-2.5 text-sm whitespace-pre-wrap ${
                    m.role === "user"
                      ? "bg-[#0F1E38] text-white rounded-tr-sm"
                      : "bg-white border rounded-tl-sm shadow-sm"
                  }`}
                >
                  {m.text}
                </div>
                {m.cta && (
                  <Button size="sm" className="mt-2 bg-teal-500 hover:bg-teal-600 text-white">
                    {m.cta.label}
                  </Button>
                )}
                {m.suggestions && (
                  <div className="flex flex-wrap gap-1.5 mt-2">
                    {m.suggestions.map((s) => (
                      <button
                        key={s}
                        onClick={() => send(s)}
                        className="text-xs px-2.5 py-1 rounded-full bg-teal-50 border border-teal-200 text-teal-700 hover:bg-teal-100"
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="border-t p-3 bg-white">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              send(input);
            }}
            className="flex gap-2 items-center"
          >
            <Button type="button" variant="ghost" size="icon">
              <Paperclip className="h-4 w-4" />
            </Button>
            <Input
              dir="rtl"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="اكتب استفساركم هنا..."
              className="flex-1"
            />
            <Button type="submit" className="bg-teal-500 hover:bg-teal-600 text-white gap-1">
              <Send className="h-4 w-4" /> إرسال
            </Button>
          </form>
        </div>
      </Card>

      {/* Context */}
      <div className="lg:col-span-2 space-y-4 overflow-y-auto">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">السياق الحالي</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50">
              <div className="h-10 w-10 rounded-full bg-teal-500/10 text-teal-700 flex items-center justify-center font-bold">
                أ.ب
              </div>
              <div className="flex-1">
                <p className="text-sm font-semibold">أحمد بن علي</p>
                <p className="text-xs text-muted-foreground">مدير الموارد البشرية · EMP-0001</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="p-3 rounded-lg border bg-white">
                <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Calendar className="h-3 w-3" /> اليوم
                </div>
                <p className="text-sm font-semibold mt-1">الخميس، 5 يونيو 2025</p>
              </div>
              <div className="p-3 rounded-lg border bg-white">
                <div className="text-xs text-muted-foreground">رصيد الإجازات</div>
                <p className="text-sm font-semibold mt-1 text-teal-700">22 يوم</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">الطلبات الأخيرة</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {[
              { t: "طلب إجازة سنوية", d: "3 أيام · 15-17 يونيو", s: "معتمد", c: "bg-emerald-50 text-emerald-700" },
              { t: "شهادة عمل", d: "بالعربية · 02 يونيو", s: "قيد المعالجة", c: "bg-amber-50 text-amber-700" },
            ].map((r) => (
              <div key={r.t} className="flex items-center justify-between p-2.5 rounded-lg border">
                <div>
                  <p className="text-sm font-medium">{r.t}</p>
                  <p className="text-xs text-muted-foreground">{r.d}</p>
                </div>
                <span className={`text-xs px-2 py-1 rounded-md ${r.c}`}>{r.s}</span>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm">المستندات المرتبطة</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {[
              "دليل الموظف 2025",
              "سياسة الإجازات والعطل",
              "نظام التعويضات والرواتب",
              "قانون العمل الجزائري — الفصل 5",
            ].map((doc) => (
              <div key={doc} className="flex items-center gap-2 p-2.5 rounded-lg border hover:bg-slate-50 cursor-pointer">
                <div className="h-8 w-8 rounded-md bg-blue-50 text-blue-600 flex items-center justify-center">
                  <FileText className="h-4 w-4" />
                </div>
                <div className="flex-1 text-sm">{doc}</div>
                <User2 className="h-3 w-3 text-muted-foreground" />
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
