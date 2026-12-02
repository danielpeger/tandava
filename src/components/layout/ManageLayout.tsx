import { ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { cn } from "@/lib/utils";
import { useManageStudio } from "@/hooks/useManageStudio";
import {
  LayoutDashboard,
  Calendar,
  Users,
  UserCheck,
  CreditCard,
  BarChart3,
  Settings,
  Sparkles,
  FileBarChart,
  CalendarDays,
} from "lucide-react";

interface ManageLayoutProps {
  children: ReactNode;
}

const navigation = [
  { nameKey: "dashboard", href: "/manage", icon: LayoutDashboard },
  { nameKey: "schedule", href: "/manage/schedule", icon: Calendar },
  { nameKey: "students", href: "/manage/students", icon: Users },
  { nameKey: "teachers", href: "/manage/teachers", icon: UserCheck },
  { nameKey: "events", href: "/manage/events", icon: CalendarDays },
  { nameKey: "offerings", href: "/manage/offerings", icon: Sparkles },
  { nameKey: "financials", href: "/manage/financials", icon: CreditCard },
  { nameKey: "reports", href: "/manage/reports", icon: FileBarChart },
  { nameKey: "analytics", href: "/manage/analytics", icon: BarChart3 },
  { nameKey: "settings", href: "/manage/settings", icon: Settings },
] as const;

export function ManageLayout({ children }: ManageLayoutProps) {
  const { t } = useTranslation("manage");
  const location = useLocation();
  const { studioName } = useManageStudio();

  const isActive = (href: string) => {
    if (href === "/manage") return location.pathname === "/manage";
    return location.pathname.startsWith(href);
  };

  return (
    <div className="flex min-h-[100vh] bg-background">
      <aside className="w-64 border-e border-border bg-card/50 p-4 flex flex-col">
        <div className="mb-6">
          <h2 className="text-lg font-bold tracking-tight">{t("nav.studioManager")}</h2>
          <p className="text-xs text-muted-foreground">{studioName}</p>
        </div>

        <nav className="space-y-1 flex-1">
          {navigation.map((item) => (
            <Link
              key={item.nameKey}
              to={item.href}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-xl transition-all duration-200",
                isActive(item.href)
                  ? "bg-primary text-primary-foreground"
                  : "text-muted-foreground hover:text-foreground hover:bg-secondary",
              )}
            >
              <item.icon className="h-4 w-4" />
              {t(`nav.${item.nameKey}`)}
            </Link>
          ))}
        </nav>
      </aside>

      <main className="flex-1 p-8 overflow-auto">{children}</main>
    </div>
  );
}