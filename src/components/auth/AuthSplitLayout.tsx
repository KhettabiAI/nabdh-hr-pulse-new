import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { ShieldCheck, Activity, MessageSquareText } from "lucide-react";
import iconPng from "../../icon.png";

export function AuthSplitLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen w-full bg-white flex flex-col lg:flex-row" dir="rtl">
      {/* LEFT — branding panel */}
      <aside className="relative lg:w-1/2 bg-[#0F1E38] text-white overflow-hidden flex flex-col p-8 lg:p-12 min-h-[280px] lg:min-h-screen">
        {/* Decorative grid */}
        <div
          aria-hidden
          className="absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(0,194,186,0.6) 1px, transparent 1px), linear-gradient(90deg, rgba(0,194,186,0.6) 1px, transparent 1px)",
            backgroundSize: "60px 60px",
          }}
        />
        <div className="absolute -top-32 -right-32 w-96 h-96 rounded-full bg-[#00C2BA]/15 blur-3xl" />

        {/* Logo link back */}
        <Link
          to="/"
          className="relative inline-flex items-center gap-2.5 self-start group"
        >
          <img src={iconPng} alt="NUMID-HR Logo" className="h-9 w-9 object-contain" />
          <span className="text-lg font-extrabold tracking-tight group-hover:text-[#00C2BA] transition-colors">
            NUMID-HR
          </span>
        </Link>

        {/* Centerpiece */}
        <div className="relative flex-1 flex flex-col items-center justify-center text-center my-8">
          <div className="relative mb-7">
            {/* Animated pulse rings */}
            <span className="absolute inset-0 m-auto h-32 w-32 rounded-full bg-[#00C2BA]/30 animate-ping" />
            <span
              className="absolute inset-0 m-auto h-32 w-32 rounded-full bg-[#00C2BA]/20 animate-ping"
              style={{ animationDelay: "1s" }}
            />
            <div className="relative h-32 w-32 rounded-full bg-white flex items-center justify-center shadow-2xl shadow-[#00C2BA]/20 p-4">
              <img src={iconPng} alt="NUMID-HR Logo" className="h-24 w-24 object-contain" />
            </div>
          </div>

          <h1 className="text-3xl lg:text-4xl font-extrabold mb-3">
            أدر موارد مؤسستك بذكاء
          </h1>
          <p className="text-white/60 max-w-sm">
            منصة جزائرية ذكية لإدارة كل ما يخصّ الموارد البشرية في مكان واحد.
          </p>

          <ul className="mt-8 space-y-2.5 text-sm text-white/80">
            {[
              { icon: ShieldCheck, label: "آمن ومشفّر" },
              { icon: Activity, label: "99.8% وقت تشغيل" },
              { icon: MessageSquareText, label: "دعم باللغة العربية" },
            ].map(({ icon: Icon, label }) => (
              <li key={label} className="flex items-center justify-center gap-2">
                <Icon className="h-4 w-4 text-[#00C2BA]" />
                <span>{label}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Trust strip */}
        <div className="relative">
          <div className="text-center text-xs text-white/40 mb-3">
            يثق بنا أكثر من 500 شركة
          </div>
          <div className="flex items-center justify-center gap-3 opacity-60">
            {["SOTRAS", "TechAlger", "EnergieDZ"].map((n) => (
              <div
                key={n}
                className="px-3 py-1.5 rounded-md bg-white/5 border border-white/10 text-[10px] text-white/70"
              >
                {n}
              </div>
            ))}
          </div>
        </div>
      </aside>

      {/* RIGHT — form panel */}
      <main className="lg:w-1/2 flex items-center justify-center p-6 sm:p-10 lg:p-12 bg-white">
        <div className="w-full max-w-md">{children}</div>
      </main>
    </div>
  );
}
