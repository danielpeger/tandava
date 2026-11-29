import { ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";
import { ClipboardCheck, ListOrdered } from "lucide-react";
import { useTranslation } from "react-i18next";

interface StaffLayoutProps {
  children: ReactNode;
}

const navigation = [
  { nameKey: "checkIn", href: "/staff/checkin", icon: ClipboardCheck },
  { nameKey: "waitlist", href: "/staff/waitlist", icon: ListOrdered },
] as const;

export function StaffLayout({ children }: StaffLayoutProps) {
  const location = useLocation();
  const { t } = useTranslation("common");

  const isActive = (href: string) => location.pathname.startsWith(href);

  return (
    <div className="min-h-screen bg-background">
      {/* Top bar (staff gets a simpler horizontal nav) */}
      <header className="sticky top-0 z-50 w-full border-b border-border bg-card/95 backdrop-blur-md">
        <div className="container flex h-14 items-center gap-6">
          <h2 className="text-sm font-bold tracking-tight">{t("staffNav.title")}</h2>

          <nav className="flex items-center gap-1 ms-4">
            {navigation.map((item) => (
              <Link
                key={item.nameKey}
                to={item.href}
                className={cn(
                  "flex items-center gap-2 px-4 py-1.5 text-sm font-medium rounded-full transition-all",
                  isActive(item.href)
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:text-foreground hover:bg-secondary"
                )}
              >
                <item.icon className="h-4 w-4" />
                {t(`staffNav.${item.nameKey}`)}
              </Link>
            ))}
          </nav>
        </div>
      </header>

      <main className="container py-6">{children}</main>
    </div>
  );
}