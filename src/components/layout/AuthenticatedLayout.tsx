import { useState, type ReactNode } from "react";
import { Link, Outlet, useRouterState, useNavigate } from "@tanstack/react-router";
import {
  LayoutDashboard,
  Users,
  Clock,
  Wallet,
  FileText,
  TrendingUp,
  UserPlus,
  AlertCircle,
  Sparkles,
  BarChart3,
  HeartPulse,
  Settings,
  CreditCard,
  Bell,
  Menu,
  ChevronsLeft,
  ChevronsRight,
  LogOut,
  Languages,
  Building2,
} from "lucide-react";
import { signOut } from "@/lib/api/auth";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from "@/components/ui/sheet";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

import { useRole, type Role } from "@/lib/role-context";
import iconPng from "../../icon.png";

type NavItem = {
  to: string;
  label: string;
  icon: typeof LayoutDashboard;
  roles: Role[];
};

export const NAV_ITEMS: NavItem[] = [
  { to: "/dashboard", label: "لوحة التحكم", icon: LayoutDashboard, roles: ["ceo", "hr", "employee", "admin"] },
  { to: "/employees", label: "الموظفون", icon: Users, roles: ["hr"] },
  { to: "/attendance", label: "الحضور والانصراف", icon: Clock, roles: ["hr", "employee"] },
  { to: "/payroll", label: "الرواتب", icon: Wallet, roles: ["hr"] },
  { to: "/requests", label: "الطلبات", icon: FileText, roles: ["hr", "employee"] },
  { to: "/performance", label: "الأداء", icon: TrendingUp, roles: ["ceo", "hr", "employee"] },
  { to: "/recruitment", label: "التوظيف", icon: UserPlus, roles: ["hr"] },
  { to: "/complaints", label: "الشكاوى", icon: AlertCircle, roles: ["hr"] },
  { to: "/ai-assistant", label: "المساعد الذكي", icon: Sparkles, roles: ["hr", "employee"] },
  { to: "/reports", label: "التقارير", icon: BarChart3, roles: ["ceo", "hr"] },
  { to: "/org-health", label: "الصحة التنظيمية", icon: HeartPulse, roles: ["ceo", "hr"] },
  { to: "/settings", label: "الإعدادات", icon: Settings, roles: ["hr"] },
  { to: "/subscription", label: "الاشتراك", icon: CreditCard, roles: ["hr"] },
  { to: "/tenants", label: "إدارة الشركات", icon: Building2, roles: ["admin"] },
  { to: "/system-subscriptions", label: "الاشتراكات العامة", icon: CreditCard, roles: ["admin"] },
  { to: "/system-settings", label: "إعدادات النظام", icon: Settings, roles: ["admin"] },
];

function Logo({ collapsed }: { collapsed?: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <img src={iconPng} alt="NUMID-HR Logo" className="relative h-10 w-10 shrink-0 object-contain" />
      {!collapsed && (
        <div className="flex flex-col leading-tight">
          <span className="text-xl font-bold text-sidebar-foreground">NUMID-HR</span>
          <span className="text-[10px] text-sidebar-foreground/50">NUMID-HR</span>
        </div>
      )}
    </div>
  );
}

function SidebarNav({
  collapsed,
  onNavigate,
}: {
  collapsed: boolean;
  onNavigate?: () => void;
}) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { role } = useRole();

  const visibleItems = NAV_ITEMS.filter((item) => item.roles.includes(role));

  return (
    <nav className="flex flex-col gap-1 px-3">
      {visibleItems.map((item) => {
        const active = pathname === item.to || pathname.startsWith(item.to + "/");
        const Icon = item.icon;
        return (
          <Link
            key={item.to}
            to={item.to}
            onClick={onNavigate}
            className={cn(
              "group relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-all",
              "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground",
              active &&
                "bg-sidebar-accent text-sidebar-foreground font-semibold",
              collapsed && "justify-center px-2",
            )}
            title={collapsed ? item.label : undefined}
          >
            {active && (
              <span className="absolute inset-y-1.5 right-0 w-1 rounded-full bg-accent" />
            )}
            <Icon className="h-5 w-5 shrink-0" />
            {!collapsed && <span className="truncate">{item.label}</span>}
          </Link>
        );
      })}
    </nav>
  );
}

function SidebarContent({
  collapsed,
  onToggle,
  onNavigate,
}: {
  collapsed: boolean;
  onToggle?: () => void;
  onNavigate?: () => void;
}) {
  const { role } = useRole();
  const navigate = useNavigate();
  const roleInfo = {
    ceo: { name: "عمر الكسار", title: "المدير التنفيذي", init: "عك" },
    hr: { name: "أحمد بن علي", title: "مدير الموارد البشرية", init: "أع" },
    employee: { name: "سارة معروف", title: "موظف", init: "سم" },
    admin: { name: "مدير النظام", title: "إدارة NUMID-HR", init: "أن" }
  };
  const currentUser = roleInfo[role];

  const handleSignOut = async () => {
    await signOut();
    navigate({ to: "/login" });
  };

  return (
    <div className="flex h-full flex-col bg-sidebar text-sidebar-foreground">
      <div className="flex items-center justify-between px-5 py-5 border-b border-sidebar-border">
        <Logo collapsed={collapsed} />
        {onToggle && (
          <button
            onClick={onToggle}
            className="hidden lg:flex h-7 w-7 items-center justify-center rounded-md text-sidebar-foreground/60 hover:bg-sidebar-accent hover:text-sidebar-foreground transition-colors"
            aria-label="طي/فتح القائمة"
          >
            {collapsed ? <ChevronsLeft className="h-4 w-4" /> : <ChevronsRight className="h-4 w-4" />}
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto py-4">
        <SidebarNav collapsed={collapsed} onNavigate={onNavigate} />
      </div>

      <div className="border-t border-sidebar-border p-3">
        <div
          className={cn(
            "flex items-center gap-3 rounded-lg p-2",
            collapsed && "justify-center",
          )}
        >
          <Avatar className="h-9 w-9 ring-2 ring-accent/30">
            <AvatarFallback className="bg-accent text-accent-foreground font-bold">
              {currentUser.init}
            </AvatarFallback>
          </Avatar>
          {!collapsed && (
            <div className="flex-1 min-w-0">
              <div className="text-sm font-semibold truncate">{currentUser.name}</div>
              <div className="text-[11px] text-sidebar-foreground/50 truncate">
                {currentUser.title}
              </div>
            </div>
          )}
          {!collapsed && (
            <button
              onClick={handleSignOut}
              className="text-sidebar-foreground/50 hover:text-destructive transition-colors"
              aria-label="تسجيل الخروج"
            >
              <LogOut className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function Breadcrumbs() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const current = NAV_ITEMS.find(
    (i) => pathname === i.to || pathname.startsWith(i.to + "/"),
  );
  return (
    <nav className="flex items-center gap-2 text-sm text-muted-foreground">
      <Link to="/dashboard" className="hover:text-foreground transition-colors">
        NUMID-HR
      </Link>
      <span className="text-muted-foreground/40">/</span>
      <span className="text-foreground font-medium">
        {current?.label ?? "الرئيسية"}
      </span>
    </nav>
  );
}

function Header({ onOpenMobile }: { onOpenMobile: () => void }) {
  const [lang, setLang] = useState<"ar" | "fr">("ar");
  const { role } = useRole();
  const navigate = useNavigate();
  const roleInfo = {
    ceo: { name: "عمر الكسار", title: "المدير التنفيذي", init: "عك" },
    hr: { name: "أحمد بن علي", title: "مدير الموارد البشرية", init: "أع" },
    employee: { name: "سارة معروف", title: "موظف", init: "سم" },
    admin: { name: "مدير النظام", title: "إدارة NUMID-HR", init: "أن" }
  };
  const currentUser = roleInfo[role];

  const handleSignOut = async () => {
    await signOut();
    navigate({ to: "/login" });
  };

  return (
    <header className="sticky top-0 z-30 h-16 flex items-center justify-between gap-4 bg-surface border-b border-border px-4 lg:px-6 shadow-sm">
      <div className="flex items-center gap-3">
        <button
          onClick={onOpenMobile}
          className="lg:hidden h-9 w-9 rounded-md flex items-center justify-center hover:bg-muted"
          aria-label="فتح القائمة"
        >
          <Menu className="h-5 w-5" />
        </button>
        <Breadcrumbs />
      </div>

      <div className="flex items-center gap-2">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setLang((l) => (l === "ar" ? "fr" : "ar"))}
          className="gap-1.5 text-sm font-semibold"
        >
          <Languages className="h-4 w-4" />
          <span className={cn(lang === "ar" && "text-accent")}>ع</span>
          <span className="text-muted-foreground">|</span>
          <span className={cn(lang === "fr" && "text-accent")}>FR</span>
        </Button>

        <button
          className="relative h-9 w-9 rounded-md flex items-center justify-center hover:bg-muted transition-colors"
          aria-label="الإشعارات"
        >
          <Bell className="h-5 w-5" />
          <Badge
            className="absolute -top-1 -right-1 h-5 min-w-5 px-1 text-[10px] bg-destructive text-destructive-foreground border-2 border-surface"
          >
            3
          </Badge>
        </button>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="flex items-center gap-2 rounded-full hover:bg-muted p-1 pr-3 transition-colors">
              <Avatar className="h-8 w-8">
                <AvatarFallback className="bg-primary text-primary-foreground text-xs font-bold">
                  {currentUser.init}
                </AvatarFallback>
              </Avatar>
              <div className="hidden md:flex flex-col items-start leading-tight">
                <span className="text-xs font-semibold">{currentUser.name}</span>
                <span className="text-[10px] text-muted-foreground">
                  {currentUser.title}
                </span>
              </div>
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-40">
            <DropdownMenuItem onClick={handleSignOut} className="text-destructive focus:text-destructive">
              <LogOut className="h-4 w-4 ml-2" />
              تسجيل الخروج
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}

export function AuthenticatedLayout({ children }: { children?: ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  return (
    <div className="flex min-h-screen w-full bg-background">
      {/* Desktop sidebar (right side in RTL = visually on the right) */}
      <aside
        className={cn(
          "hidden lg:block shrink-0 transition-[width] duration-300 ease-in-out",
          collapsed ? "w-[72px]" : "w-[260px]",
        )}
      >
        <div className="fixed top-0 bottom-0 right-0 z-40" style={{ width: collapsed ? 72 : 260 }}>
          <SidebarContent
            collapsed={collapsed}
            onToggle={() => setCollapsed((c) => !c)}
          />
        </div>
      </aside>

      {/* Mobile sheet sidebar */}
      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetTrigger asChild>
          <span className="hidden" />
        </SheetTrigger>
        <SheetContent
          side="right"
          className="p-0 w-[280px] bg-sidebar border-sidebar-border"
        >
          <SheetTitle className="sr-only">القائمة</SheetTitle>
          <SidebarContent
            collapsed={false}
            onNavigate={() => setMobileOpen(false)}
          />
        </SheetContent>
      </Sheet>

      <div className="flex-1 flex flex-col min-w-0">
        <Header onOpenMobile={() => setMobileOpen(true)} />
        <main className="flex-1 overflow-y-auto p-6">
          <div key={pathname} className="page-fade-in">
            {children ?? <Outlet />}
          </div>
        </main>
      </div>
    </div>
  );
}
