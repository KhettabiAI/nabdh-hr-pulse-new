import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import {
  Users,
  Banknote,
  Sparkles,
  HeartPulse,
  UserCircle2,
  BarChart3,
  Check,
  Play,
  ArrowLeft,
  Facebook,
  Linkedin,
  Twitter,
  Instagram,
  CheckCircle2,
  Bell,
  TrendingUp,
  Shield,
} from "lucide-react";
import { useRole } from "@/lib/role-context";
import { toast } from "sonner";
import { supabase } from "@/utils/supabase";
import iconPng from "../icon.png";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "NUMID-HR — منصة ذكية لإدارة الموارد البشرية في الجزائر" },
      {
        name: "description",
        content:
          "NUMID-HR: منصة جزائرية متكاملة لإدارة الموظفين، الرواتب، والأداء بقوة الذكاء الاصطناعي.",
      },
      { property: "og:title", content: "NUMID-HR — أدر موارد مؤسستك بذكاء" },
      {
        property: "og:description",
        content:
          "أتمتة الموارد البشرية + تحليلات ذكية للشركات الجزائرية. ابدأ تجربتك المجانية اليوم.",
      },
    ],
  }),
  component: LandingPage,
});

/* ──────────────────────────────────────────────────────────────────── */
/* Helpers                                                              */
/* ──────────────────────────────────────────────────────────────────── */

function useInView<T extends HTMLElement>(threshold = 0.3) {
  const ref = useRef<T | null>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          obs.disconnect();
        }
      },
      { threshold },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [threshold]);
  return { ref, inView };
}

function useCountUp(target: number, start: boolean, duration = 1600) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (!start) return;
    let raf = 0;
    const t0 = performance.now();
    const tick = (t: number) => {
      const p = Math.min((t - t0) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      setValue(Math.round(target * eased));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, start, duration]);
  return value;
}

/* ──────────────────────────────────────────────────────────────────── */
/* Sections                                                             */
/* ──────────────────────────────────────────────────────────────────── */

function Nav() {
  return (
    <nav className="absolute top-0 inset-x-0 z-30">
      <div className="max-w-7xl mx-auto flex items-center justify-between px-6 lg:px-10 py-6">
        <div className="flex items-center gap-3">
          <img src={iconPng} alt="NUMID-HR Logo" className="h-11 w-11 object-contain" />
          <span className="text-2xl font-extrabold text-white tracking-tight">
            NUMID-HR
          </span>
        </div>

        <div className="hidden md:flex items-center gap-8 text-white/80 text-sm font-medium">
          <a href="#features" className="hover:text-[#00C2BA] transition-colors">المميزات</a>
          <a href="#pricing" className="hover:text-[#00C2BA] transition-colors">الأسعار</a>
          <a href="#contact" className="hover:text-[#00C2BA] transition-colors">التواصل</a>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <Link
            to="/login"
            className="px-4 py-2 text-sm rounded-lg border border-white/30 text-white hover:bg-white/10 transition-colors hidden sm:inline-block"
          >
            تسجيل الدخول
          </Link>
          <Link
            to="/dashboard"
            className="px-4 py-2 text-sm font-semibold rounded-lg bg-[#00C2BA] text-[#0F1E38] hover:bg-[#00d9d0] transition-colors shadow-lg shadow-[#00C2BA]/20"
          >
            جربها مجاناً
          </Link>
        </div>
      </div>
    </nav>
  );
}

function Hero() {
  const { setRole } = useRole();
  const navigate = useNavigate();
  const [loadingRole, setLoadingRole] = useState<string | null>(null);

  const handleDemoLogin = async (r: "ceo" | "hr" | "employee" | "admin") => {
    if (loadingRole) return;
    setLoadingRole(r);
    const toastId = toast.loading("جاري تسجيل الدخول التجريبي...");
    try {
      const email = `${r}@numid-hr.dz`;
      const password = `Demo@123`;
      
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      
      if (error) throw error;
      
      setRole(r);
      toast.success(`تم تسجيل الدخول تجريبياً كـ ${r === 'ceo' ? 'مدير تنفيذي' : r === 'hr' ? 'مسؤول موارد بشرية' : r === 'admin' ? 'مدير النظام' : 'موظف'}`, { id: toastId });
      navigate({ to: "/dashboard" });
    } catch (error: any) {
      console.error(error);
      toast.error(`فشل تسجيل الدخول: ${error?.message || 'تأكد من إعداد الحسابات التجريبية'}`, { id: toastId });
    } finally {
      setLoadingRole(null);
    }
  };

  return (
    <section
      className="relative min-h-screen flex items-center overflow-hidden"
      style={{
        background:
          "linear-gradient(135deg, #0F1E38 0%, #1A2D50 60%, #0F1E38 100%)",
      }}
    >
      {/* Geometric grid overlay */}
      <div
        aria-hidden
        className="absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(0,194,186,0.6) 1px, transparent 1px), linear-gradient(90deg, rgba(0,194,186,0.6) 1px, transparent 1px)",
          backgroundSize: "60px 60px",
        }}
      />
      {/* Glowing orbs */}
      <div className="absolute -top-32 -left-32 w-96 h-96 rounded-full bg-[#00C2BA]/20 blur-3xl" />
      <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] rounded-full bg-[#1A2D50] blur-3xl" />

      <Nav />

      <div className="relative z-10 max-w-7xl mx-auto w-full px-6 lg:px-10 pt-32 pb-20 grid lg:grid-cols-2 gap-12 items-center">
        {/* Text */}
        <div className="text-right">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#00C2BA]/10 border border-[#00C2BA]/30 text-[#00C2BA] text-xs font-semibold mb-6">
            <Sparkles className="h-3.5 w-3.5" />
            <span>منصة جزائرية مدعومة بالذكاء الاصطناعي</span>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-white leading-tight mb-6">
            أدر <span className="text-[#00C2BA]">موارد مؤسستك</span> بذكاء
          </h1>

          <p className="text-lg text-white/70 leading-relaxed mb-8 max-w-xl">
            منصة ذكية لإدارة الموارد البشرية تحلّل بيانات موظفيك وتنبّهك قبل وقوع المشاكل،
            مع أتمتة كاملة للرواتب والحضور والأداء. جربها الآن بضغطة زر.
          </p>

          <div className="space-y-3">
            <div className="text-sm font-semibold text-white/50 mb-3">تسجيل دخول سريع (نسخة تجريبية):</div>
            <div className="flex flex-wrap gap-3">
              <button
                onClick={() => handleDemoLogin("ceo")}
                disabled={loadingRole !== null}
                className="group inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#F7B731] text-[#0F1E38] font-bold hover:bg-[#e5a92a] transition-all shadow-xl shadow-[#F7B731]/30 hover:shadow-2xl hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0"
              >
                <Users className="h-4 w-4" />
                {loadingRole === "ceo" ? "جاري الدخول..." : "دخول كمدير تنفيذي"}
              </button>
              <button
                onClick={() => handleDemoLogin("hr")}
                disabled={loadingRole !== null}
                className="group inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#00C2BA] text-[#0F1E38] font-bold hover:bg-[#00d9d0] transition-all shadow-xl shadow-[#00C2BA]/30 hover:shadow-2xl hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0"
              >
                <Users className="h-4 w-4" />
                {loadingRole === "hr" ? "جاري الدخول..." : "دخول كمسؤول HR"}
              </button>
              <button
                onClick={() => handleDemoLogin("employee")}
                disabled={loadingRole !== null}
                className="group inline-flex items-center gap-2 px-5 py-3 rounded-xl border border-white/20 text-white hover:bg-white/5 transition-all hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0"
              >
                <UserCircle2 className="h-4 w-4" />
                {loadingRole === "employee" ? "جاري الدخول..." : "دخول كموظف"}
              </button>

            </div>
          </div>

          <div className="flex items-center gap-6 mt-10 text-white/50 text-xs">
            <div className="flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-[#00C2BA]" />
              <span>14 يوم مجاناً</span>
            </div>
            <div className="flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-[#00C2BA]" />
              <span>بدون بطاقة بنكية</span>
            </div>
            <div className="flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4 text-[#00C2BA]" />
              <span>دعم عربي 24/7</span>
            </div>
          </div>
        </div>

        {/* Mockup */}
        <HeroMockup />
      </div>
    </section>
  );
}

function HeroMockup() {
  return (
    <div className="relative">
      <div className="absolute inset-0 bg-[#00C2BA]/30 blur-3xl rounded-full" />
      <div className="relative rounded-2xl bg-white shadow-2xl shadow-black/50 overflow-hidden border border-white/10 transform lg:rotate-1 hover:rotate-0 transition-transform duration-500">
        {/* Browser bar */}
        <div className="flex items-center gap-1.5 px-4 py-3 bg-slate-100 border-b border-slate-200">
          <span className="h-2.5 w-2.5 rounded-full bg-red-400" />
          <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
          <span className="h-2.5 w-2.5 rounded-full bg-green-400" />
          <div className="mx-auto px-3 py-0.5 text-[10px] text-slate-500 bg-white rounded">
            app.numid-hr.dz/dashboard
          </div>
        </div>

        {/* Dashboard preview */}
        <div className="p-5 bg-gradient-to-br from-slate-50 to-slate-100">
          <div className="flex items-center justify-between mb-4">
            <div>
              <div className="text-sm font-bold text-slate-900">لوحة القيادة</div>
              <div className="text-[10px] text-slate-500">S.A.R.L SOTRAS</div>
            </div>
            <Bell className="h-4 w-4 text-slate-400" />
          </div>

          {/* KPI cards */}
          <div className="grid grid-cols-3 gap-2 mb-4">
            {[
              { v: "248", l: "موظف", c: "text-[#0F1E38]" },
              { v: "231", l: "حاضر اليوم", c: "text-emerald-600" },
              { v: "12", l: "طلب", c: "text-amber-600" },
            ].map((k) => (
              <div key={k.l} className="rounded-lg bg-white p-2.5 shadow-sm">
                <div className={`text-lg font-extrabold ${k.c}`}>{k.v}</div>
                <div className="text-[9px] text-slate-500">{k.l}</div>
              </div>
            ))}
          </div>

          {/* Mini chart */}
          <div className="rounded-lg bg-white p-3 shadow-sm mb-3">
            <div className="flex items-center justify-between mb-2">
              <div className="text-[10px] font-semibold text-slate-700">الحضور الأسبوعي</div>
              <TrendingUp className="h-3 w-3 text-emerald-500" />
            </div>
            <div className="flex items-end gap-1.5 h-16">
              {[60, 75, 45, 85, 95, 70, 90].map((h, i) => (
                <div
                  key={i}
                  className="flex-1 rounded-t bg-gradient-to-t from-[#00C2BA] to-[#00C2BA]/40"
                  style={{ height: `${h}%` }}
                />
              ))}
            </div>
          </div>

          {/* Health score chip */}
          <div className="flex items-center gap-2.5 rounded-lg bg-gradient-to-l from-[#0F1E38] to-[#1A2D50] p-2.5 text-white">
            <div className="h-9 w-9 rounded-full border-2 border-amber-400 flex items-center justify-center text-xs font-extrabold">
              78
            </div>
            <div className="flex-1">
              <div className="text-[10px] font-semibold">الصحة التنظيمية</div>
              <div className="text-[9px] text-amber-300">خطر متوسط — يتطلب المتابعة</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatsBand() {
  const stats = [
    { v: "+500", l: "شركة جزائرية" },
    { v: "+50,000", l: "موظف مُدار" },
    { v: "99.8%", l: "وقت التشغيل" },
    { v: "4.9/5", l: "رضا العملاء" },
  ];
  return (
    <section className="bg-[#080F1E] border-y border-white/5 py-12 lg:py-16">
      <div className="max-w-7xl mx-auto px-6 lg:px-10 grid grid-cols-2 md:grid-cols-4 gap-8">
        {stats.map((s) => (
          <div key={s.l} className="text-center">
            <div className="text-3xl lg:text-4xl font-extrabold text-[#00C2BA] mb-1">
              {s.v}
            </div>
            <div className="text-white/70 text-sm">{s.l}</div>
          </div>
        ))}
      </div>
    </section>
  );
}

function Features() {
  const items = [
    { icon: Users, title: "إدارة الموظفين الرقمية", desc: "ملفات شاملة، عقود، إجازات، وكل ما يخص دورة حياة الموظف في مكان واحد." },
    { icon: Banknote, title: "الرواتب الآلية", desc: "حساب الرواتب متوافق مع قانون العمل الجزائري والضرائب الاجتماعية تلقائياً." },
    { icon: Sparkles, title: "التنبؤ بالاستقالات", desc: "ذكاء اصطناعي يحلّل الأنماط ويتنبّأ بالموظفين المعرّضين لخطر الاستقالة." },
    { icon: HeartPulse, title: "الصحة التنظيمية", desc: "مؤشر شامل من 0 إلى 100 يعكس استقرار وأداء فريقك في الوقت الفعلي." },
    { icon: UserCircle2, title: "بوابة الخدمة الذاتية", desc: "يدير الموظف طلباته، إجازاته، وقسائم راتبه بنفسه عبر بوابته الخاصة." },
    { icon: BarChart3, title: "تقارير وتحليلات متقدمة", desc: "لوحات بيانية تفاعلية وتقارير قابلة للتصدير لاتخاذ قرارات مبنية على البيانات." },
  ];

  return (
    <section id="features" className="py-20 lg:py-28 bg-[#EEF2F8]">
      <div className="max-w-7xl mx-auto px-6 lg:px-10">
        <div className="text-center mb-14">
          <div className="inline-block px-3 py-1 rounded-full bg-[#00C2BA]/10 text-[#00C2BA] text-xs font-semibold mb-4">
            المميزات
          </div>
          <h2 className="text-3xl lg:text-4xl font-extrabold text-[#0F1E38] mb-3">
            كل ما تحتاجه في منصة واحدة
          </h2>
          <p className="text-slate-600 max-w-2xl mx-auto">
            مجموعة متكاملة من الأدوات المصمّمة خصيصاً للشركات الجزائرية لإدارة الموارد البشرية بكفاءة.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map((it) => {
            const Icon = it.icon;
            return (
              <div
                key={it.title}
                className="group p-7 rounded-2xl bg-white shadow-md border-2 border-transparent hover:border-[#00C2BA] hover:scale-[1.02] hover:shadow-xl transition-all duration-300"
              >
                <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-[#00C2BA]/20 to-[#00C2BA]/5 flex items-center justify-center mb-5 group-hover:from-[#00C2BA] group-hover:to-[#00C2BA] transition-all">
                  <Icon className="h-6 w-6 text-[#00C2BA] group-hover:text-white transition-colors" />
                </div>
                <h3 className="text-lg font-bold text-[#0F1E38] mb-2">{it.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{it.desc}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function HealthGauge() {
  const { ref, inView } = useInView<HTMLDivElement>(0.4);
  const score = useCountUp(78, inView, 1800);

  // Color zones
  const colorFor = (s: number) => {
    if (s < 40) return "#F43F5E";
    if (s < 60) return "#FB923C";
    if (s < 85) return "#F7B731";
    return "#22C55E";
  };
  const color = colorFor(score);

  const R = 90;
  const C = 2 * Math.PI * R;
  const offset = C - (score / 100) * C;

  return (
    <section className="py-20 lg:py-28 bg-gradient-to-br from-[#0F1E38] to-[#1A2D50] relative overflow-hidden">
      <div
        aria-hidden
        className="absolute inset-0 opacity-[0.05]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(0,194,186,0.6) 1px, transparent 1px), linear-gradient(90deg, rgba(0,194,186,0.6) 1px, transparent 1px)",
          backgroundSize: "80px 80px",
        }}
      />
      <div className="relative max-w-7xl mx-auto px-6 lg:px-10 grid lg:grid-cols-2 gap-12 items-center">
        <div className="text-right">
          <div className="inline-block px-3 py-1 rounded-full bg-[#00C2BA]/10 text-[#00C2BA] text-xs font-semibold mb-4 border border-[#00C2BA]/30">
            مؤشر الصحة التنظيمية
          </div>
          <h2 className="text-3xl lg:text-4xl font-extrabold text-white mb-5">
            اعرف حالة مؤسستك في لمحة
          </h2>
          <p className="text-white/70 leading-relaxed mb-6">
            مؤشر ذكي يجمع بين معدلات الحضور، الرضا الوظيفي، الأداء، ومعدّل الدوران
            ليمنحك رقماً واحداً يلخّص صحة فريقك. يتحدّث آنياً وينبّهك قبل تفاقم المشاكل.
          </p>
          <ul className="space-y-3">
            {[
              "تحليل يومي لـ 12 مؤشر داخلي",
              "تنبيهات فورية عند هبوط المؤشر",
              "توصيات عملية مدعومة بالذكاء الاصطناعي",
            ].map((t) => (
              <li key={t} className="flex items-center gap-3 text-white/80">
                <span className="h-6 w-6 rounded-full bg-[#00C2BA]/20 flex items-center justify-center shrink-0">
                  <Check className="h-3.5 w-3.5 text-[#00C2BA]" />
                </span>
                {t}
              </li>
            ))}
          </ul>
        </div>

        <div ref={ref} className="flex flex-col items-center">
          <div className="relative">
            <svg width="240" height="240" viewBox="0 0 240 240" className="-rotate-90">
              <circle
                cx="120" cy="120" r={R}
                fill="none"
                stroke="rgba(255,255,255,0.08)"
                strokeWidth="16"
              />
              <circle
                cx="120" cy="120" r={R}
                fill="none"
                stroke={color}
                strokeWidth="16"
                strokeLinecap="round"
                strokeDasharray={C}
                strokeDashoffset={offset}
                style={{
                  transition: "stroke-dashoffset 1.8s ease-out, stroke 0.6s ease-out",
                  filter: `drop-shadow(0 0 12px ${color}80)`,
                }}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <div className="text-6xl font-extrabold text-white tabular-nums">{score}</div>
              <div className="text-xs text-white/50 mt-1">من 100</div>
            </div>
          </div>
          <div
            className="mt-6 px-5 py-2.5 rounded-full text-sm font-semibold"
            style={{
              backgroundColor: `${color}1A`,
              color,
              border: `1px solid ${color}40`,
            }}
          >
            مستوى خطر متوسط — يتطلب المتابعة
          </div>
        </div>
      </div>
    </section>
  );
}

function Pricing() {
  const plans = [
    {
      name: "أساسي",
      price: "1,500",
      tag: "للشركات الصغيرة",
      features: ["حتى 50 موظف", "إدارة الحضور والإجازات", "كشوف الرواتب الأساسية", "دعم عبر البريد"],
      cta: "ابدأ الآن",
      popular: false,
    },
    {
      name: "احترافي",
      price: "2,500",
      tag: "الأكثر شيوعاً للشركات النامية",
      features: [
        "حتى 500 موظف",
        "كل مميزات الباقة الأساسية",
        "مؤشر الصحة التنظيمية + AI",
        "بوابة الخدمة الذاتية",
        "تقارير متقدمة",
        "دعم هاتفي عربي",
      ],
      cta: "جرّب 14 يوم مجاناً",
      popular: true,
    },
    {
      name: "المؤسسات",
      price: null,
      tag: "للمؤسسات الكبرى",
      features: [
        "موظفون غير محدودين",
        "تكاملات مخصصة",
        "مدير حساب مخصص",
        "تدريب على الموقع",
        "SLA مضمون",
      ],
      cta: "تواصل معنا",
      popular: false,
    },
  ];

  return (
    <section id="pricing" className="py-20 lg:py-28 bg-[#EEF2F8]">
      <div className="max-w-7xl mx-auto px-6 lg:px-10">
        <div className="text-center mb-14">
          <div className="inline-block px-3 py-1 rounded-full bg-[#00C2BA]/10 text-[#00C2BA] text-xs font-semibold mb-4">
            الأسعار
          </div>
          <h2 className="text-3xl lg:text-4xl font-extrabold text-[#0F1E38] mb-3">
            باقات تناسب حجم مؤسستك
          </h2>
          <p className="text-slate-600">ادفع شهرياً لكل موظف — بدون رسوم خفية، بدون التزام طويل.</p>
        </div>

        <div className="grid md:grid-cols-3 gap-6 items-stretch">
          {plans.map((p) => (
            <div
              key={p.name}
              className={`relative rounded-2xl p-8 transition-all duration-300 ${
                p.popular
                  ? "bg-white border-2 border-[#00C2BA] shadow-2xl shadow-[#00C2BA]/20 lg:-translate-y-4"
                  : "bg-white border-2 border-transparent shadow-md hover:shadow-xl"
              }`}
            >
              {p.popular && (
                <div className="absolute -top-3 right-1/2 translate-x-1/2 px-4 py-1 rounded-full bg-[#F7B731] text-[#0F1E38] text-xs font-bold shadow-lg">
                  الأكثر شيوعاً
                </div>
              )}

              <div className="text-sm text-slate-500 mb-1">{p.name}</div>
              <div className="flex items-baseline gap-1 mb-2 min-h-[3.5rem]">
                {p.price ? (
                  <>
                    <span className="text-4xl font-extrabold text-[#0F1E38]">{p.price}</span>
                    <span className="text-sm text-slate-500">دج / موظف / شهر</span>
                  </>
                ) : (
                  <span className="text-3xl font-extrabold text-[#0F1E38]">تواصل معنا</span>
                )}
              </div>
              <div className="text-xs text-slate-500 mb-6">{p.tag}</div>

              <ul className="space-y-3 mb-8">
                {p.features.map((f) => (
                  <li key={f} className="flex items-start gap-2 text-sm text-slate-700">
                    <Check className="h-4 w-4 text-[#00C2BA] mt-0.5 shrink-0" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>

              <button
                className={`w-full py-3 rounded-xl font-bold transition-all ${
                  p.popular
                    ? "bg-[#00C2BA] text-[#0F1E38] hover:bg-[#00d9d0] shadow-lg shadow-[#00C2BA]/30"
                    : "bg-[#0F1E38] text-white hover:bg-[#1A2D50]"
                }`}
              >
                {p.cta}
              </button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function CTABand() {
  return (
    <section className="py-16 bg-gradient-to-l from-[#00C2BA] to-[#009E97] relative overflow-hidden">
      <div className="absolute -top-20 -right-20 w-72 h-72 rounded-full bg-white/10 blur-3xl" />
      <div className="relative max-w-5xl mx-auto px-6 lg:px-10 flex flex-col md:flex-row items-center justify-between gap-6 text-center md:text-right">
        <div className="text-white">
          <h3 className="text-2xl lg:text-3xl font-extrabold mb-2">
            جاهز لإطلاق العنان لقوة فريقك؟
          </h3>
          <p className="text-white/80">انضم لـ +500 شركة جزائرية تثق في NUMID-HR.</p>
        </div>
        <Link
          to="/dashboard"
          className="px-7 py-3.5 rounded-xl bg-[#0F1E38] text-white font-bold hover:bg-[#080F1E] transition-colors shadow-xl"
        >
          ابدأ مجاناً الآن
        </Link>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer id="contact" className="bg-[#080F1E] text-white/70 pt-16 pb-8">
      <div className="max-w-7xl mx-auto px-6 lg:px-10">
        <div className="grid md:grid-cols-4 gap-10 mb-12">
          <div className="md:col-span-2">
            <div className="flex items-center gap-3 mb-4">
              <img src={iconPng} alt="NUMID-HR Logo" className="h-10 w-10 object-contain" />
              <span className="text-xl font-extrabold text-white">NUMID-HR</span>
            </div>
            <p className="text-sm leading-relaxed max-w-sm mb-5">
              منصة جزائرية لإدارة الموارد البشرية مدعومة بالذكاء الاصطناعي. مقرنا عنابة، نخدم كل الجزائر.
            </p>
            <div className="flex items-center gap-3">
              {[Facebook, Linkedin, Twitter, Instagram].map((Icon, i) => (
                <a
                  key={i}
                  href="#"
                  className="h-9 w-9 rounded-lg bg-white/5 hover:bg-[#00C2BA] hover:text-[#0F1E38] flex items-center justify-center transition-colors"
                >
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          <div>
            <div className="text-white font-bold mb-4 text-sm">المنتج</div>
            <ul className="space-y-2 text-sm">
              <li><a href="#features" className="hover:text-[#00C2BA] transition-colors">المميزات</a></li>
              <li><a href="#pricing" className="hover:text-[#00C2BA] transition-colors">الأسعار</a></li>
              <li><a href="#" className="hover:text-[#00C2BA] transition-colors">المساعد الذكي</a></li>
              <li><a href="#" className="hover:text-[#00C2BA] transition-colors">التكاملات</a></li>
            </ul>
          </div>

          <div>
            <div className="text-white font-bold mb-4 text-sm">تواصل معنا</div>
            <ul className="space-y-2 text-sm">
              <li>غرداية، الجزائر</li>
              <li dir="ltr" className="text-right">+213 38 00 00 00</li>
              <li dir="ltr" className="text-right">hello@numid-hr.dz</li>
            </ul>
          </div>
        </div>

        <div className="border-t border-white/10 pt-6 flex flex-col md:flex-row items-center justify-between gap-3 text-xs text-white/50">
          <div>© 2025 NUMID-HR — جميع الحقوق محفوظة</div>
          <div className="flex gap-5">
            <a href="#" className="hover:text-[#00C2BA] transition-colors">سياسة الخصوصية</a>
            <a href="#" className="hover:text-[#00C2BA] transition-colors">شروط الاستخدام</a>
          </div>
        </div>
      </div>
    </footer>
  );
}

/* ──────────────────────────────────────────────────────────────────── */

function LandingPage() {
  // Smooth scroll for anchor links
  useEffect(() => {
    const root = document.documentElement;
    const prev = root.style.scrollBehavior;
    root.style.scrollBehavior = "smooth";
    return () => {
      root.style.scrollBehavior = prev;
    };
  }, []);

  return (
    <div className="bg-[#EEF2F8] text-[#0F1E38]" dir="rtl">
      <Hero />
      <StatsBand />
      <Features />
      <HealthGauge />
      <Pricing />
      <CTABand />
      <Footer />
    </div>
  );
}
