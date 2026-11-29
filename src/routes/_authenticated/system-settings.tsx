import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { 
  Settings2, 
  Mail, 
  ShieldCheck, 
  Database, 
  Server,
  Save,
  RefreshCw,
  AlertTriangle,
  Globe,
  HardDrive,
  CheckCircle2
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/system-settings")({
  head: () => ({ meta: [{ title: "إعدادات النظام — NUMID-HR" }] }),
  component: SystemSettingsPage,
});

function SystemSettingsPage() {
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = () => {
    setIsSaving(true);
    setTimeout(() => {
      setIsSaving(false);
      toast.success("تم حفظ إعدادات النظام بنجاح");
    }, 800);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900">إعدادات النظام (System Settings)</h1>
          <p className="text-sm text-slate-500 mt-1">إعدادات البنية التحتية، الأمان، والبريد الإلكتروني الخاصة بالمنصة</p>
        </div>
        <Button 
          onClick={handleSave} 
          disabled={isSaving}
          className="bg-slate-900 hover:bg-slate-800 text-white shadow-md"
        >
          {isSaving ? <RefreshCw className="h-4 w-4 ml-2 animate-spin" /> : <Save className="h-4 w-4 ml-2" />}
          {isSaving ? "جاري الحفظ..." : "حفظ التغييرات"}
        </Button>
      </div>

      <div className="grid lg:grid-cols-4 gap-6 items-start">
        <Tabs defaultValue="general" dir="rtl" className="col-span-1 lg:col-span-4 flex flex-col lg:flex-row gap-6">
          <Card className="p-2 h-fit lg:w-64 shrink-0">
            <TabsList className="flex flex-col h-auto w-full bg-transparent p-0 space-y-1">
              <TabsTrigger 
                value="general" 
                className="w-full justify-start gap-3 py-2.5 px-3 rounded-lg data-[state=active]:bg-indigo-50 data-[state=active]:text-indigo-700 data-[state=active]:shadow-none"
              >
                <Settings2 className="h-4 w-4" />
                إعدادات عامة
              </TabsTrigger>
              <TabsTrigger 
                value="smtp" 
                className="w-full justify-start gap-3 py-2.5 px-3 rounded-lg data-[state=active]:bg-indigo-50 data-[state=active]:text-indigo-700 data-[state=active]:shadow-none"
              >
                <Mail className="h-4 w-4" />
                إعدادات البريد (SMTP)
              </TabsTrigger>
              <TabsTrigger 
                value="security" 
                className="w-full justify-start gap-3 py-2.5 px-3 rounded-lg data-[state=active]:bg-indigo-50 data-[state=active]:text-indigo-700 data-[state=active]:shadow-none"
              >
                <ShieldCheck className="h-4 w-4" />
                الأمان والوصول
              </TabsTrigger>
              <TabsTrigger 
                value="database" 
                className="w-full justify-start gap-3 py-2.5 px-3 rounded-lg data-[state=active]:bg-indigo-50 data-[state=active]:text-indigo-700 data-[state=active]:shadow-none"
              >
                <Database className="h-4 w-4" />
                قواعد البيانات والنسخ
              </TabsTrigger>
              <TabsTrigger 
                value="server" 
                className="w-full justify-start gap-3 py-2.5 px-3 rounded-lg data-[state=active]:bg-indigo-50 data-[state=active]:text-indigo-700 data-[state=active]:shadow-none"
              >
                <Server className="h-4 w-4" />
                حالة الخوادم (Health)
              </TabsTrigger>
            </TabsList>
          </Card>

          <div className="flex-1 min-w-0">
            {/* General Settings */}
            <TabsContent value="general" className="mt-0 space-y-6">
              <Card className="p-6 border border-slate-200">
                <h3 className="text-lg font-bold text-slate-900 mb-5">إعدادات المنصة الأساسية</h3>
                <div className="grid sm:grid-cols-2 gap-5">
                  <div className="space-y-1.5">
                    <Label>اسم المنصة</Label>
                    <Input defaultValue="NUMID-HR" />
                  </div>
                  <div className="space-y-1.5">
                    <Label>الرابط الأساسي (Base URL)</Label>
                    <div className="relative">
                      <Globe className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                      <Input defaultValue="https://app.numid-hr.dz" className="pl-9 text-left" dir="ltr" />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <Label>البريد الإلكتروني للدعم الفني</Label>
                    <Input defaultValue="support@numid-hr.dz" className="text-left" dir="ltr" />
                  </div>
                  <div className="space-y-1.5">
                    <Label>لغة النظام الافتراضية</Label>
                    <Input defaultValue="العربية (Arabic)" readOnly className="bg-slate-50 text-slate-500" />
                  </div>
                </div>

                <div className="mt-8 border-t border-slate-100 pt-6">
                  <h4 className="font-semibold text-slate-900 mb-4">وضع الصيانة (Maintenance Mode)</h4>
                  <div className="flex items-center justify-between p-4 rounded-xl border border-rose-100 bg-rose-50/50">
                    <div>
                      <p className="font-semibold text-rose-900">تفعيل وضع الصيانة</p>
                      <p className="text-sm text-rose-700 mt-1">عند التفعيل، لن يتمكن المستخدمون من الدخول للنظام (باستثناء مدراء النظام).</p>
                    </div>
                    <Switch />
                  </div>
                </div>
              </Card>
            </TabsContent>

            {/* SMTP Settings */}
            <TabsContent value="smtp" className="mt-0">
              <Card className="p-6 border border-slate-200">
                <div className="flex items-center justify-between mb-5">
                  <h3 className="text-lg font-bold text-slate-900">مزود خدمة البريد (SMTP)</h3>
                  <Button variant="outline" size="sm" onClick={() => toast.success("تم إرسال رسالة اختبار بنجاح")}>
                    إرسال رسالة اختبار
                  </Button>
                </div>
                <div className="grid sm:grid-cols-2 gap-5">
                  <div className="space-y-1.5">
                    <Label>خادم SMTP (Host)</Label>
                    <Input defaultValue="smtp.mailgun.org" className="text-left" dir="ltr" />
                  </div>
                  <div className="space-y-1.5">
                    <Label>منفذ SMTP (Port)</Label>
                    <Input defaultValue="587" className="text-left" dir="ltr" />
                  </div>
                  <div className="space-y-1.5">
                    <Label>اسم المستخدم (Username)</Label>
                    <Input defaultValue="postmaster@mg.numid-hr.dz" className="text-left" dir="ltr" />
                  </div>
                  <div className="space-y-1.5">
                    <Label>كلمة المرور (Password)</Label>
                    <Input type="password" defaultValue="********" className="text-left" dir="ltr" />
                  </div>
                  <div className="space-y-1.5 sm:col-span-2">
                    <Label>بريد الإرسال الافتراضي (From Email)</Label>
                    <Input defaultValue="noreply@numid-hr.dz" className="text-left" dir="ltr" />
                  </div>
                </div>
              </Card>
            </TabsContent>

            {/* Security */}
            <TabsContent value="security" className="mt-0 space-y-6">
              <Card className="p-6 border border-slate-200">
                <h3 className="text-lg font-bold text-slate-900 mb-5">سياسات الأمان العامة</h3>
                
                <div className="space-y-4">
                  <div className="flex items-center justify-between py-3 border-b border-slate-100">
                    <div>
                      <p className="font-semibold text-slate-900">الإلزام بالمصادقة الثنائية (2FA)</p>
                      <p className="text-sm text-slate-500">إجبار جميع مستخدمي النظام على تفعيل 2FA</p>
                    </div>
                    <Switch />
                  </div>
                  
                  <div className="flex items-center justify-between py-3 border-b border-slate-100">
                    <div>
                      <p className="font-semibold text-slate-900">تسجيل الدخول من جهاز واحد</p>
                      <p className="text-sm text-slate-500">منع المستخدم من تسجيل الدخول من أكثر من جهاز في نفس الوقت</p>
                    </div>
                    <Switch defaultChecked />
                  </div>

                  <div className="flex items-center justify-between py-3">
                    <div>
                      <p className="font-semibold text-slate-900">حظر عناوين IP المشبوهة تلقائياً</p>
                      <p className="text-sm text-slate-500">بعد 5 محاولات تسجيل دخول فاشلة</p>
                    </div>
                    <Switch defaultChecked />
                  </div>
                </div>
              </Card>
            </TabsContent>

            {/* Database & Backups */}
            <TabsContent value="database" className="mt-0 space-y-6">
              <Card className="p-6 border border-slate-200">
                <div className="flex items-center justify-between mb-5">
                  <h3 className="text-lg font-bold text-slate-900">النسخ الاحتياطي (Backups)</h3>
                  <Button variant="outline" size="sm" onClick={() => toast.info("جاري بدء النسخ الاحتياطي اليدوي...")}>
                    <HardDrive className="h-4 w-4 ml-2" />
                    نسخ احتياطي الآن
                  </Button>
                </div>
                
                <div className="p-4 rounded-xl border border-emerald-200 bg-emerald-50 flex items-start gap-3 mb-6">
                  <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-bold text-emerald-900">النسخ الاحتياطي التلقائي مفعل</p>
                    <p className="text-sm text-emerald-700 mt-1">يتم أخذ نسخة احتياطية مشفرة لقاعدة البيانات والملفات المرفقة يومياً في الساعة 03:00 صباحاً.</p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <Label>مزود التخزين السحابي (Backup Storage)</Label>
                    <Input defaultValue="AWS S3 (eu-west-3)" readOnly className="bg-slate-50" />
                  </div>
                  <div className="space-y-1.5">
                    <Label>الاحتفاظ بالنسخ (Retention Period)</Label>
                    <Input defaultValue="30 يوماً" readOnly className="bg-slate-50" />
                  </div>
                </div>
              </Card>
            </TabsContent>

            {/* Server Health */}
            <TabsContent value="server" className="mt-0">
              <Card className="p-6 border border-slate-200">
                <h3 className="text-lg font-bold text-slate-900 mb-5">حالة الخوادم والموارد</h3>
                
                <div className="grid sm:grid-cols-3 gap-4 mb-8">
                  <div className="p-4 rounded-xl border border-slate-100 bg-slate-50">
                    <p className="text-sm text-slate-500 font-medium mb-1">استهلاك المعالج (CPU)</p>
                    <p className="text-2xl font-bold text-emerald-600">24%</p>
                    <div className="w-full h-1.5 bg-slate-200 rounded-full mt-3">
                      <div className="h-full bg-emerald-500 rounded-full" style={{ width: '24%' }} />
                    </div>
                  </div>
                  <div className="p-4 rounded-xl border border-slate-100 bg-slate-50">
                    <p className="text-sm text-slate-500 font-medium mb-1">الذاكرة (RAM)</p>
                    <p className="text-2xl font-bold text-amber-500">68%</p>
                    <div className="w-full h-1.5 bg-slate-200 rounded-full mt-3">
                      <div className="h-full bg-amber-500 rounded-full" style={{ width: '68%' }} />
                    </div>
                  </div>
                  <div className="p-4 rounded-xl border border-slate-100 bg-slate-50">
                    <p className="text-sm text-slate-500 font-medium mb-1">مساحة التخزين</p>
                    <p className="text-2xl font-bold text-emerald-600">41%</p>
                    <div className="w-full h-1.5 bg-slate-200 rounded-full mt-3">
                      <div className="h-full bg-emerald-500 rounded-full" style={{ width: '41%' }} />
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-sm text-slate-600">
                  <AlertTriangle className="h-4 w-4 text-amber-500" />
                  <span>تنبيه: استهلاك الذاكرة قد يتجاوز 80% في أوقات الذروة. يُنصح بترقية الخادم قريباً.</span>
                </div>
              </Card>
            </TabsContent>
          </div>
        </Tabs>
      </div>
    </div>
  );
}
