import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from '@/utils/supabase';

import { AuthSplitLayout } from "@/components/auth/AuthSplitLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const schema = z.object({
  companyName: z.string().trim().min(1, "هذا الحقل مطلوب").max(120),
  sector: z.string().min(1, "هذا الحقل مطلوب"),
  size: z.string().min(1, "هذا الحقل مطلوب"),
  fullName: z.string().trim().min(1, "هذا الحقل مطلوب").max(80),
  email: z.string().min(1, "هذا الحقل مطلوب").email("البريد الإلكتروني غير صحيح"),
  phone: z
    .string()
    .min(1, "هذا الحقل مطلوب")
    .regex(/^\+?[0-9 ]{8,20}$/, "رقم الهاتف غير صحيح"),
  password: z
    .string()
    .min(1, "هذا الحقل مطلوب")
    .min(8, "يجب أن تكون كلمة المرور 8 أحرف على الأقل"),
  terms: z.literal(true, {
    errorMap: () => ({ message: "يجب الموافقة على الشروط" }),
  }),
});

type FormValues = z.infer<typeof schema>;

const SECTORS = [
  "الصناعة الغذائية",
  "البناء والأشغال العمومية",
  "الطاقة والمحروقات",
  "التكنولوجيا والاتصالات",
  "الصحة والصيدلة",
  "النقل واللوجستيك",
  "التعليم والتكوين",
  "الخدمات المالية",
  "أخرى",
];

const SIZES = ["1-50", "51-200", "201-500", "500+"];

export const Route = createFileRoute("/register")({
  head: () => ({ meta: [{ title: "ابدأ التجربة المجانية — NUMID-HR" }] }),
  component: RegisterPage,
});

function RegisterPage() {
  const navigate = useNavigate();
  const [showPw, setShowPw] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      companyName: "",
      sector: "",
      size: "",
      fullName: "",
      email: "",
      phone: "",
      password: "",
    },
  });

  const onSubmit = async (v: FormValues) => {
    setSubmitting(true);
    try {
      // 1. Create auth user
      const { data: authData, error: signUpError } = await supabase.auth.signUp({
        email: v.email,
        password: v.password,
        options: {
          data: {
            full_name: v.fullName,
            company_name: v.companyName,
          },
        },
      });
      if (signUpError) throw signUpError;

      // ملاحظة: الشركة (tenant) وملف المستخدم (users) تُنشآن تلقائياً
      // عبر trigger في قاعدة البيانات (private.handle_new_user) من بيانات signUp أعلاه.
      void authData;

      toast.success("تمّ إنشاء الحساب — مرحباً بك في NUMID-HR!");
      navigate({ to: "/dashboard" });
    } catch (err: any) {
      if (err?.message?.includes('already registered')) {
        toast.error('هذا البريد الإلكتروني مسجّل مسبقاً');
      } else {
        toast.error('حدث خطأ أثناء إنشاء الحساب، حاول مجدداً');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const errMsg = (m?: string) =>
    m ? <p className="text-xs text-[#F43F5E] mt-1">{m}</p> : null;

  return (
    <AuthSplitLayout>
      <div>
        <h2 className="text-2xl lg:text-3xl font-bold text-[#0F172A] mb-2">
          ابدأ تجربتك المجانية
        </h2>
        <p className="text-sm text-[#64748B] mb-8">
          14 يوماً مجاناً — بدون بطاقة بنكية
        </p>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="companyName" className="text-sm">اسم الشركة</Label>
              <Input
                id="companyName"
                placeholder="مثال: S.A.R.L SOTRAS"
                className="mt-1.5"
                {...register("companyName")}
              />
              {errMsg(errors.companyName?.message)}
            </div>
            <div>
              <Label className="text-sm">القطاع</Label>
              <Select onValueChange={(v) => setValue("sector", v, { shouldValidate: true })}>
                <SelectTrigger className="mt-1.5">
                  <SelectValue placeholder="اختر القطاع" />
                </SelectTrigger>
                <SelectContent>
                  {SECTORS.map((s) => (
                    <SelectItem key={s} value={s}>{s}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errMsg(errors.sector?.message)}
            </div>
          </div>

          <div>
            <Label className="text-sm">عدد الموظفين</Label>
            <Select onValueChange={(v) => setValue("size", v, { shouldValidate: true })}>
              <SelectTrigger className="mt-1.5">
                <SelectValue placeholder="اختر حجم الشركة" />
              </SelectTrigger>
              <SelectContent>
                {SIZES.map((s) => (
                  <SelectItem key={s} value={s}>{s} موظف</SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errMsg(errors.size?.message)}
          </div>

          <div className="border-t border-[#E2E8F0] pt-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="fullName" className="text-sm">الاسم الكامل</Label>
                <Input
                  id="fullName"
                  placeholder="أحمد بن علي"
                  className="mt-1.5"
                  {...register("fullName")}
                />
                {errMsg(errors.fullName?.message)}
              </div>
              <div>
                <Label htmlFor="email" className="text-sm">البريد الإلكتروني</Label>
                <Input
                  id="email"
                  type="email"
                  dir="ltr"
                  placeholder="ahmed@company.dz"
                  className="mt-1.5 text-right"
                  {...register("email")}
                />
                {errMsg(errors.email?.message)}
              </div>
            </div>
          </div>

          <div>
            <Label htmlFor="phone" className="text-sm">رقم الهاتف</Label>
            <Input
              id="phone"
              type="tel"
              dir="ltr"
              placeholder="+213 38 00 00 00"
              className="mt-1.5 text-right"
              {...register("phone")}
            />
            {errMsg(errors.phone?.message)}
          </div>

          <div>
            <Label htmlFor="password" className="text-sm">كلمة المرور</Label>
            <div className="relative mt-1.5">
              <Input
                id="password"
                type={showPw ? "text" : "password"}
                placeholder="8 أحرف على الأقل"
                className="pl-10"
                {...register("password")}
              />
              <button
                type="button"
                onClick={() => setShowPw((s) => !s)}
                className="absolute inset-y-0 left-0 px-3 flex items-center text-[#94A3B8] hover:text-[#0F1E38]"
                aria-label="إظهار/إخفاء كلمة المرور"
              >
                {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {errMsg(errors.password?.message)}
          </div>

          <div>
            <label className="flex items-start gap-2 text-sm text-[#64748B] cursor-pointer">
              <Checkbox
                className="mt-0.5"
                onCheckedChange={(c) =>
                  setValue("terms", (c === true) as true, { shouldValidate: true })
                }
              />
              <span>
                أوافق على{" "}
                <a href="#" className="text-[#00C2BA] hover:underline">شروط الاستخدام</a>{" "}
                و{" "}
                <a href="#" className="text-[#00C2BA] hover:underline">سياسة الخصوصية</a>
              </span>
            </label>
            {errMsg(errors.terms?.message as string | undefined)}
          </div>

          <Button
            type="submit"
            disabled={submitting}
            className="w-full h-11 bg-[#00C2BA] hover:bg-[#009E97] text-[#0F1E38] font-bold shadow-lg shadow-[#00C2BA]/30"
          >
            {submitting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              "ابدأ التجربة المجانية — 14 يوم"
            )}
          </Button>
        </form>

        <p className="mt-6 text-center text-sm text-[#64748B]">
          لديك حساب؟{" "}
          <Link to="/login" className="font-semibold text-[#0F1E38] hover:text-[#00C2BA]">
            تسجيل الدخول
          </Link>
        </p>
      </div>
    </AuthSplitLayout>
  );
}
