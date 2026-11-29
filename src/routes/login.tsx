import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Eye, EyeOff, Loader2, Users, UserCircle2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from '@/utils/supabase';
import { useRole } from "@/lib/role-context";

import { AuthSplitLayout } from "@/components/auth/AuthSplitLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";

const schema = z.object({
  email: z
    .string()
    .min(1, "هذا الحقل مطلوب")
    .email("البريد الإلكتروني غير صحيح"),
  password: z
    .string()
    .min(1, "هذا الحقل مطلوب")
    .min(8, "يجب أن تكون كلمة المرور 8 أحرف على الأقل"),
  remember: z.boolean().optional(),
});

type FormValues = z.infer<typeof schema>;

export const Route = createFileRoute("/login")({
  head: () => ({ meta: [{ title: "تسجيل الدخول — NUMID-HR" }] }),
  component: LoginPage,
});

function LoginPage() {
  const navigate = useNavigate();
  const [showPw, setShowPw] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const { setRole } = useRole();
  const [loadingRole, setLoadingRole] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: "", password: "", remember: true },
  });

  const onSubmit = async (values: FormValues) => {
    setSubmitting(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: values.email,
        password: values.password,
      });
      if (error) throw error;
      toast.success("تم تسجيل الدخول بنجاح");
      navigate({ to: "/dashboard" });
    } catch (err: any) {
      const msg = err?.message ?? '';
      if (msg.includes('Invalid login credentials')) {
        toast.error('البريد الإلكتروني أو كلمة المرور غير صحيحة');
      } else if (msg.includes('Email not confirmed')) {
        toast.error('يرجى تأكيد بريدك الإلكتروني أولاً');
      } else {
        toast.error('حدث خطأ أثناء تسجيل الدخول');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoLogin = async (r: "ceo" | "hr" | "employee" | "admin") => {
    if (loadingRole || submitting) return;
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
      toast.success(
        `تم تسجيل الدخول تجريبياً كـ ${
          r === "ceo"
            ? "مدير تنفيذي"
            : r === "hr"
              ? "مسؤول موارد بشرية"
              : r === "admin"
                ? "مدير النظام"
                : "موظف"
        }`,
        { id: toastId }
      );
      navigate({ to: "/dashboard" });
    } catch (error: any) {
      console.error(error);
      toast.error(
        `فشل تسجيل الدخول: ${
          error?.message || "تأكد من إعداد الحسابات التجريبية"
        }`,
        { id: toastId }
      );
    } finally {
      setLoadingRole(null);
    }
  };

  return (
    <AuthSplitLayout>
      <div>
        <h2 className="text-2xl lg:text-3xl font-bold text-[#0F172A] mb-2">
          مرحباً بعودتك
        </h2>
        <p className="text-sm text-[#64748B] mb-8">
          سجّل دخولك إلى حسابك للمتابعة
        </p>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-5" noValidate>
          <div className="space-y-1.5">
            <Label htmlFor="email" className="text-sm font-medium">
              البريد الإلكتروني
            </Label>
            <Input
              id="email"
              type="email"
              dir="ltr"
              placeholder="name@company.dz"
              aria-invalid={!!errors.email}
              {...register("email")}
              className="text-right"
            />
            {errors.email && (
              <p className="text-xs text-[#F43F5E]">{errors.email.message}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="password" className="text-sm font-medium">
              كلمة المرور
            </Label>
            <div className="relative">
              <Input
                id="password"
                type={showPw ? "text" : "password"}
                placeholder="••••••••"
                aria-invalid={!!errors.password}
                {...register("password")}
                className="pl-10"
              />
              <button
                type="button"
                onClick={() => setShowPw((s) => !s)}
                className="absolute inset-y-0 left-0 px-3 flex items-center text-[#94A3B8] hover:text-[#0F1E38]"
                aria-label={showPw ? "إخفاء كلمة المرور" : "إظهار كلمة المرور"}
              >
                {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {errors.password && (
              <p className="text-xs text-[#F43F5E]">{errors.password.message}</p>
            )}
          </div>

          <div className="flex items-center justify-between">
            <label className="flex items-center gap-2 text-sm text-[#64748B] cursor-pointer">
              <Checkbox
                defaultChecked
                onCheckedChange={(c) => setValue("remember", !!c)}
              />
              <span>تذكرني</span>
            </label>
            <Link
              to="/forgot-password"
              className="text-sm font-medium text-[#00C2BA] hover:text-[#009E97]"
            >
              نسيت كلمة المرور؟
            </Link>
          </div>

          <Button
            type="submit"
            disabled={submitting}
            className="w-full h-11 bg-[#00C2BA] hover:bg-[#009E97] text-[#0F1E38] font-bold shadow-lg shadow-[#00C2BA]/30"
          >
            {submitting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              "تسجيل الدخول"
            )}
          </Button>

          <div className="space-y-2.5 pt-2">
            <div className="text-center text-xs text-[#94A3B8]">دخول سريع (حساب تجريبي):</div>
            <div className="flex flex-wrap justify-center gap-2">
              <Button
                type="button"
                size="sm"
                disabled={loadingRole !== null || submitting}
                onClick={() => handleDemoLogin("ceo")}
                className="h-9 text-xs bg-[#F7B731] hover:bg-[#e5a92a] text-[#0F1E38] font-bold border-none transition-all shadow-md shadow-[#F7B731]/10 flex items-center gap-1"
              >
                <Users className="h-3.5 w-3.5" />
                {loadingRole === "ceo" ? "جاري..." : "مدير تنفيذي"}
              </Button>
              <Button
                type="button"
                size="sm"
                disabled={loadingRole !== null || submitting}
                onClick={() => handleDemoLogin("hr")}
                className="h-9 text-xs bg-[#00C2BA] hover:bg-[#00d9d0] text-[#0F1E38] font-bold border-none transition-all shadow-md shadow-[#00C2BA]/10 flex items-center gap-1"
              >
                <Users className="h-3.5 w-3.5" />
                {loadingRole === "hr" ? "جاري..." : "مسؤول HR"}
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={loadingRole !== null || submitting}
                onClick={() => handleDemoLogin("employee")}
                className="h-9 text-xs border-[#E2E8F0] hover:bg-[#EEF2F8] text-[#0F1E38] transition-all flex items-center gap-1"
              >
                <UserCircle2 className="h-3.5 w-3.5" />
                {loadingRole === "employee" ? "جاري..." : "موظف"}
              </Button>
            </div>
          </div>

          <div className="relative my-2">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-[#E2E8F0]" />
            </div>
            <div className="relative flex justify-center text-xs">
              <span className="bg-white px-3 text-[#94A3B8]">أو</span>
            </div>
          </div>

          <Button
            type="button"
            variant="outline"
            className="w-full h-11 border-[#E2E8F0] hover:bg-[#EEF2F8]"
          >
            <GoogleIcon className="h-4 w-4 ml-2" />
            متابعة باستخدام Google
          </Button>
        </form>

        <p className="mt-8 text-center text-sm text-[#64748B]">
          ليس لديك حساب؟{" "}
          <Link to="/register" className="font-semibold text-[#0F1E38] hover:text-[#00C2BA]">
            ابدأ تجربتك المجانية
          </Link>
        </p>
      </div>
    </AuthSplitLayout>
  );
}

function GoogleIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden>
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.75h3.57c2.08-1.92 3.28-4.74 3.28-8.07z"/>
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.75c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
      <path fill="#FBBC05" d="M5.84 14.12c-.22-.66-.35-1.36-.35-2.12s.13-1.46.35-2.12V7.04H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.96l3.66-2.84z"/>
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.04l3.66 2.84C6.71 7.31 9.14 5.38 12 5.38z"/>
    </svg>
  );
}
