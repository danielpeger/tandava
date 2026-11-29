/**
 * DEMO PANEL — For the live demo site only.
 *
 * This floating side panel lets visitors switch between roles and shows
 * contextual information about what they're seeing. It only renders when
 * VITE_DEMO_MODE=true.
 *
 * HOW TO REMOVE:
 * Delete this file and remove the <DemoPanel /> from App.tsx.
 * Or just set VITE_DEMO_MODE=false — the panel won't render.
 */

import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { STUDIO_SIGNUP_HREF } from "@/lib/audience";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  ChevronLeft,
  Github,
  ExternalLink,
  User,
  Shield,
  GraduationCap,
  Headphones,
  Users,
  Info,
  Code2,
  Rocket,
  X,
  ShieldCheck,
  MapPin,
} from "lucide-react";
import { useDemo, DEMO_MODE_ENABLED } from "@/contexts/DemoContext";
import type { UserRole } from "@/types/database";
import { cn } from "@/lib/utils";
import { GuidedTour, TourLauncher, useTour } from "@/components/tour/GuidedTour";

const ROLE_ICONS: Record<UserRole, typeof User> = {
  owner: Shield,
  admin: Headphones,
  teacher: GraduationCap,
  front_desk: Users,
  student: User,
  platform_admin: ShieldCheck,
};

const ROLE_COLORS: Record<UserRole, string> = {
  owner: "bg-accent-gold/20 text-accent-gold border-accent-gold/30",
  admin: "bg-primary/20 text-primary border-primary/30",
  teacher: "bg-accent/40 text-foreground border-foreground/20",
  front_desk: "bg-accent-coral/20 text-accent-coral border-accent-coral/30",
  student: "bg-accent-mint/25 text-foreground border-accent-mint",
  platform_admin: "bg-primary text-primary-foreground border-primary",
};

// Where each role should land when selected
const ROLE_DESTINATIONS: Record<UserRole, string> = {
  owner: "/manage",
  admin: "/manage",
  teacher: "/teach",
  front_desk: "/staff/checkin",
  student: "/home",
  platform_admin: "/admin",
};

type DemoPageCopy = { title: string; description: string; techNote: string };

function pathToDemoPageKey(pathname: string): string {
  if (pathname === "/") return "root";
  return pathname.replace(/^\//, "").replace(/\//g, "_");
}

function resolveDemoPageKey(currentPath: string, pages: Record<string, unknown>): string {
  const direct = pathToDemoPageKey(currentPath);
  if (pages[direct]) return direct;
  const candidates = Object.keys(pages)
    .filter((k) => k !== "root")
    .map((key) => ({ key, path: "/" + key.replace(/_/g, "/") }))
    .sort((a, b) => b.path.length - a.path.length);
  for (const { key, path } of candidates) {
    if (currentPath.startsWith(path)) return key;
  }
  if (currentPath === "/") return "root";
  return "fallback";
}

export function DemoPanel() {
  if (!DEMO_MODE_ENABLED) return null;
  return <DemoPanelInner />;
}

function DemoTourOverlay({ role }: { role: string }) {
  const { tour, step, showLauncher, startTour, skipTour, dismissTour, changeStep } = useTour(role);

  if (!tour) return null;

  return (
    <>
      {showLauncher && (
        <TourLauncher tour={tour} onStart={startTour} onSkip={skipTour} />
      )}
      {step !== null && (
        <GuidedTour
          tour={tour}
          currentStep={step}
          onStepChange={changeStep}
          onDismiss={dismissTour}
        />
      )}
    </>
  );
}

function DemoPanelInner() {
  const { t } = useTranslation("common");
  const { activePersona, personas, switchPersona, panelOpen, setPanelOpen } = useDemo();
  const location = useLocation();
  const navigate = useNavigate();
  const [showTechNotes, setShowTechNotes] = useState(false);

  const demoPages = useMemo(
    () => t("demo.pages", { returnObjects: true }) as Record<string, DemoPageCopy>,
    [t],
  );

  const currentPath = location.pathname;
  const pageKey = resolveDemoPageKey(currentPath, demoPages);
  const pageContext: DemoPageCopy =
    pageKey === "fallback"
      ? (t("demo.fallback", { returnObjects: true }) as DemoPageCopy)
      : {
          title: t(`demo.pages.${pageKey}.title`),
          description: t(`demo.pages.${pageKey}.description`),
          techNote: t(`demo.pages.${pageKey}.techNote`),
        };

  const RoleIcon = ROLE_ICONS[activePersona.role] ?? User;

  // Handle role switch — update demo context AND navigate to the role's home
  const handleRoleSwitch = (role: UserRole) => {
    switchPersona(role);
    const destination = ROLE_DESTINATIONS[role] ?? "/home";
    navigate(destination);
  };

  // Restart tour for current role
  const handleRestartTour = () => {
    const tourId = `tour-${activePersona.role}`;
    localStorage.removeItem(`${tourId}-seen`);
    // Force re-render by toggling a state
    window.location.reload();
  };

  if (!panelOpen) {
    return (
      <>
        <DemoTourOverlay role={activePersona.role} />
        <button
          onClick={() => setPanelOpen(true)}
          className="fixed end-0 top-1/2 -translate-y-1/2 z-[100] bg-primary text-primary-foreground px-2 py-4 rounded-s-xl shadow-lg hover:px-3 transition-all"
          title={t("demo.panel.openTitle")}
        >
          <ChevronLeft className="h-4 w-4" />
          <span className="text-[10px] font-bold tracking-wider" style={{ writingMode: 'vertical-rl' }}>
            {t("demo.panel.labelVertical")}
          </span>
        </button>
      </>
    );
  }

  return (
    <>
    <DemoTourOverlay role={activePersona.role} />
    <div className="fixed end-0 top-0 bottom-0 w-80 z-[100] bg-card border-s border-border shadow-2xl overflow-y-auto">
      {/* Header */}
      <div className="sticky top-0 bg-card/95 backdrop-blur-md border-b border-border p-4 z-10">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
              <span className="text-sm font-bold text-primary-foreground">T</span>
            </div>
            <div>
              <p className="text-sm font-bold">{t("demo.panel.brandTitle")}</p>
              <Badge variant="outline" className="text-[9px] mt-0.5">{t("demo.panel.interactiveBadge")}</Badge>
            </div>
          </div>
          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setPanelOpen(false)}>
            <X className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <div className="p-4 space-y-5">
        {/* Role Switcher */}
        <div>
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
            {t("demo.panel.viewingAs")}
          </p>
          <div className="space-y-1.5">
            {personas.map((persona) => {
              const Icon = ROLE_ICONS[persona.role] ?? User;
              const isActive = persona.role === activePersona.role;
              return (
                <button
                  key={persona.role}
                  onClick={() => handleRoleSwitch(persona.role)}
                  className={cn(
                    "flex items-center gap-3 w-full p-2.5 rounded-xl text-start transition-all text-sm",
                    isActive
                      ? `border ${ROLE_COLORS[persona.role] ?? "border-border"}`
                      : "hover:bg-secondary text-muted-foreground hover:text-foreground"
                  )}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className={cn("font-medium text-xs", isActive && "text-foreground")}>{persona.label}</p>
                    <p className="text-[10px] text-muted-foreground truncate">{persona.name}</p>
                  </div>
                  {isActive && (
                    <Badge variant="outline" className="text-[9px] shrink-0">{t("demo.panel.active")}</Badge>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        <Separator />

        {/* Current Page Context */}
        <div>
          <div className="flex items-center gap-1.5 mb-2">
            <Info className="h-3.5 w-3.5 text-primary" />
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              {t("demo.panel.whatYoureSeeing")}
            </p>
          </div>
          <Card>
            <CardContent className="p-3 space-y-2">
              <p className="text-sm font-semibold">{pageContext.title}</p>
              <p className="text-xs text-muted-foreground leading-relaxed">{pageContext.description}</p>

              {/* Role access note */}
              <div className="pt-1">
                <div className="flex items-center gap-1.5">
                  <RoleIcon className="h-3 w-3 text-muted-foreground" />
                  <p className="text-[10px] text-muted-foreground">
                    {activePersona.role === 'student'
                      ? t("demo.panel.studentAccessNote")
                      : t("demo.panel.roleAccessNote", { role: activePersona.label })}
                  </p>
                </div>
              </div>

              {/* Tech notes toggle */}
              <button
                onClick={() => setShowTechNotes(!showTechNotes)}
                className="flex items-center gap-1.5 text-[10px] text-primary hover:underline pt-1"
              >
                <Code2 className="h-3 w-3" />
                {showTechNotes ? t("demo.panel.hideTech") : t("demo.panel.showTech")}
              </button>
              {showTechNotes && (
                <div className="p-2 rounded-lg bg-secondary/50 text-[10px] text-muted-foreground leading-relaxed">
                  {pageContext.techNote}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        <Separator />

        {/* Access for current role */}
        <div>
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
            {t("demo.panel.roleCanAccess", { role: activePersona.label })}
          </p>
          <div className="flex flex-wrap gap-1">
            {activePersona.canAccess.map((item) => (
              <Badge key={item} variant="secondary" className="text-[10px]">
                {item}
              </Badge>
            ))}
          </div>
        </div>

        <Separator />

        {/* Your own studio */}
        <div>
          <div className="flex items-center gap-1.5 mb-2">
            <Rocket className="h-3.5 w-3.5 text-primary" />
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              {t("demo.panel.yourStudio")}
            </p>
          </div>
          <div className="space-y-2">
            <p className="text-[11px] text-muted-foreground leading-relaxed">
              {t("demo.panel.yourStudioBody")}
            </p>
            <Button asChild size="sm" className="w-full text-xs">
              <Link to={STUDIO_SIGNUP_HREF}>{t("demo.panel.setUpStudio")}</Link>
            </Button>
            <p className="text-[10px] text-muted-foreground pt-1">
              {t("demo.panel.selfHostPrompt")} <Link to="/open-source" className="underline underline-offset-2">{t("demo.panel.openSource")}</Link>.
            </p>
          </div>
        </div>

        <Separator />

        {/* Tour */}
        <div>
          <Button
            variant="outline"
            size="sm"
            className="w-full text-xs"
            onClick={handleRestartTour}
          >
            <MapPin className="h-3.5 w-3.5 me-1.5" />
            {t("demo.panel.restartTour", { role: activePersona.label })}
          </Button>
        </div>

        <Separator />

        {/* Links */}
        <div className="space-y-2">
          <a
            href="https://github.com/TaylorONeal/tandava"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 p-2.5 rounded-xl bg-secondary/50 hover:bg-secondary transition-colors text-sm font-medium"
          >
            <Github className="h-4 w-4" />
            <span className="flex-1">{t("demo.panel.viewGithub")}</span>
            <ExternalLink className="h-3 w-3 text-muted-foreground" />
          </a>
          <a
            href="https://github.com/TaylorONeal/tandava/tree/main/docs"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 p-2.5 rounded-xl bg-secondary/50 hover:bg-secondary transition-colors text-sm font-medium"
          >
            <Info className="h-4 w-4" />
            <span className="flex-1">{t("demo.panel.documentation")}</span>
            <ExternalLink className="h-3 w-3 text-muted-foreground" />
          </a>
        </div>

        {/* Footer */}
        <div className="pt-2 pb-4">
          <p className="text-[10px] text-muted-foreground text-center leading-relaxed">
            {t("demo.panel.footer")}
          </p>
        </div>
      </div>
    </div>
    </>
  );
}
