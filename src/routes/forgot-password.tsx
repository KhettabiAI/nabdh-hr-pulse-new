import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { ArrowRight, CheckCircle2, KeyRound, Loader2 } from "lucide-react";
import { toast } from 'sonner';
import { supabase } from '@/utils/supabase';
import iconPng from "../icon.png";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";

const schema = z.object({
  email: z
    .string()
    .min(1, "هذا الحقل مطلوب")
    .email("البريد الإلكتروني غير صحيح"),
});

type FormValues = z.infer<typeof schema>;

export const Route = createFileRoute("/forgot-password")({
  head: () => ({ meta: [{ title: "استعادة كلمة المرور — NUMID-HR" }] }),
  component: ForgotPasswordPage,
});

function ForgotPasswordPage() {
  const [sent, setSent] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [sentEmail, setSentEmail] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { email: "" },
  });

  const onSubmit = async (v: FormValues) => {
    setSubmitting(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(v.email, {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      if (error) throw error;
      setSentEmail(v.email);
      setSent(true);
    } catch {
      toast.error('حدث خطأ أثناء إرسال بريد الاستعادة');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      dir="rtl"
      className="min-h-screen w-full flex items-center justify-center bg-gradient-to-br from-[#EEF2F8] via-white to-[#EEF2F8] p-4"
    >
      <div className="w-full max-w-md">
        <Link
          to="/"
          className="flex items-center justify-center gap-2.5 mb-6 group"
        >
          <img src={iconPng} alt="NUMID-HR Logo" className="h-10 w-10 object-contain" />
          <span className="text-xl font-extrabold text-[#0F1E38]">NUMID-HR</span>
        </Link>

        <Card className="p-8 shadow-xl border-[#E2E8F0]">
          {sent ? (
            <div className="text-center py-4">
              <div className="mx-auto mb-5 h-16 w-16 rounded-full bg-[#00C2BA]/15 flex items-center justify-center">
                <CheckCircle2 className="h-8 w-8 text-[#00C2BA]" />
              </div>
              <h2 className="text-2xl font-bold text-[#0F172A] mb-2">
                تم إرسال البريد الإلكتروني
              </h2>
              <p className="text-sm text-[#64748B] mb-1">
                إذا كان الحساب موجوداً، أرسلنا رابط استعادة كلمة المرور إلى:
              </p>
              <p
                className="text-sm font-semibold text-[#0F1E38] mb-6"
                dir="ltr"
              >
                {sentEmail}
              </p>
              <p className="text-xs text-[#94A3B8] mb-6">
                تحقّق من صندوق الوارد ومجلد الرسائل غير المرغوب فيها.
              </p>
              <Link
                to="/login"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#00C2BA] hover:text-[#009E97]"
              >
                العودة لتسجيل الدخول
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          ) : (
            <>
              <div className="mb-6 text-center">
                <div className="mx-auto mb-4 h-14 w-14 rounded-2xl bg-[#0F1E38] flex items-center justify-center">
                  <KeyRound className="h-7 w-7 text-[#00C2BA]" />
                </div>
                <h2 className="text-2xl font-bold text-[#0F172A] mb-2">
                  نسيت كلمة المرور؟
                </h2>
                <p className="text-sm text-[#64748B]">
                  أدخل بريدك الإلكتروني وسنرسل لك رابطاً لإعادة تعيين كلمة المرور.
                </p>
              </div>

              <form
                onSubmit={handleSubmit(onSubmit)}
                className="space-y-4"
                noValidate
              >
                <div className="space-y-1.5">
                  <Label htmlFor="email" className="text-sm font-medium">
                    البريد الإلكتروني
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    dir="ltr"
                    placeholder="name@company.dz"
                    className="text-right"
                    {...register("email")}
                  />
                  {errors.email && (
                    <p className="text-xs text-[#F43F5E]">{errors.email.message}</p>
                  )}
                </div>

                <Button
                  type="submit"
                  disabled={submitting}
                  className="w-full h-11 bg-[#00C2BA] hover:bg-[#009E97] text-[#0F1E38] font-bold shadow-lg shadow-[#00C2BA]/30"
                >
                  {submitting ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    "إرسال رابط استعادة كلمة المرور"
                  )}
                </Button>

                <Link
                  to="/login"
                  className="block text-center text-sm text-[#64748B] hover:text-[#0F1E38] pt-2"
                >
                  ← العودة لتسجيل الدخول
                </Link>
              </form>
            </>
          )}
        </Card>
      </div>
    </div>
  );
}
