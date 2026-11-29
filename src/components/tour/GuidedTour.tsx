/**
 * GuidedTour — Reusable guided tour component
 *
 * Shows a floating modal with step-by-step guidance as users navigate
 * role-specific flows. Uses DemoContext tourStep for state.
 *
 * In demo mode: tour content explains the platform to evaluating studio owners
 * In production: same component can be used for staff training with different copy
 */

import { useState, useEffect, useCallback } from "react";
import { useTranslation } from "react-i18next";
import { useLocation, useNavigate } from "react-router-dom";
import { useRoleTours } from "./useRoleTours";
import { Button } from "@/components/ui/button";
import {
  ChevronRight,
  ChevronLeft,
  X,
  Lightbulb,
  MapPin,
} from "lucide-react";

// ============================================================================
// TOUR STEP TYPES
// ============================================================================

export interface TourStep {
  /** Route pattern this step applies to (exact match or startsWith) */
  route: string;
  /** Step title */
  title: string;
  /** Descriptive body text */
  body: string;
  /** Optional hint about what to try */
  hint?: string;
  /** Icon component */
  icon?: typeof Lightbulb;
}

export interface TourConfig {
  /** Unique tour ID for localStorage persistence */
  id: string;
  /** Tour name shown in header */
  name: string;
  /** Steps in order */
  steps: TourStep[];
}

// Role tour copy lives in public/locales/*/common.json (`tour.configs.*`).

// ============================================================================
// TOUR COMPONENT
// ============================================================================

interface GuidedTourProps {
  tour: TourConfig;
  currentStep: number;
  onStepChange: (step: number) => void;
  onDismiss: () => void;
}

export function GuidedTour({ tour, currentStep, onStepChange, onDismiss }: GuidedTourProps) {
  const { t } = useTranslation("common");
  const location = useLocation();
  const navigate = useNavigate();
  const step = tour.steps[currentStep];
  const goToStep = (index: number) => {
    const destination = tour.steps[index];
    if (!destination) return;
    onStepChange(index);
    navigate(destination.route);
  };

  if (!step) return null;

  const isFirst = currentStep === 0;
  const isLast = currentStep === tour.steps.length - 1;
  const isOnCorrectPage = location.pathname === step.route || location.pathname.startsWith(step.route + "/");

  return (
    <div className="fixed bottom-6 start-6 z-[120] w-[380px] max-w-[calc(100vw-3rem)]">
      <div className="bg-card border border-border rounded-2xl shadow-xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-2.5 bg-primary/5 border-b border-border">
          <div className="flex items-center gap-2">
            <MapPin className="w-3.5 h-3.5 text-primary" />
            <span className="text-xs font-medium text-primary">{tour.name}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground">
              {currentStep + 1} / {tour.steps.length}
            </span>
            <button
              aria-label={t("tour.chrome.closeAria")}
              onClick={onDismiss}
              className="text-muted-foreground hover:text-foreground transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Progress bar */}
        <div className="h-1 bg-muted">
          <div
            className="h-full bg-primary transition-all duration-300"
            style={{ width: `${((currentStep + 1) / tour.steps.length) * 100}%` }}
          />
        </div>

        {/* Content */}
        <div className="p-4 max-h-[50dvh] overflow-y-auto">
          <p className="text-xs text-muted-foreground mb-2">{t("tour.chrome.sampleDataNote")}</p>
          <h3 className="font-semibold mb-1.5">{step.title}</h3>
          <p className="text-sm text-muted-foreground leading-relaxed mb-3">{step.body}</p>

          {step.hint && (
            <div className="flex items-start gap-2 p-2.5 rounded-lg bg-primary/5 mb-3">
              <Lightbulb className="w-3.5 h-3.5 text-primary shrink-0 mt-0.5" />
              <p className="text-xs text-primary">{step.hint}</p>
            </div>
          )}

          {!isOnCorrectPage && (
            <p className="text-xs text-amber-600 mb-3">
              <button className="underline min-h-11" onClick={() => navigate(step.route)}>
                {t("tour.chrome.openPageCta")}
              </button>
            </p>
          )}
        </div>

        {/* Navigation */}
        <div className="flex items-center justify-between px-4 pb-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => goToStep(currentStep - 1)}
            disabled={isFirst}
            className="text-xs"
          >
            <ChevronLeft className="w-3.5 h-3.5 me-1" />
            {t("tour.chrome.previous")}
          </Button>

          {isLast ? (
            <Button size="sm" onClick={onDismiss} className="text-xs">
              {t("tour.chrome.finishTour")}
            </Button>
          ) : (
            <Button
              size="sm"
              onClick={() => goToStep(currentStep + 1)}
              className="text-xs"
            >
              {t("tour.chrome.next")}
              <ChevronRight className="w-3.5 h-3.5 ms-1" />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// TOUR LAUNCHER — Shown once per role on first visit
// ============================================================================

interface TourLauncherProps {
  tour: TourConfig;
  onStart: () => void;
  onSkip: () => void;
}

export function TourLauncher({ tour, onStart, onSkip }: TourLauncherProps) {
  const { t } = useTranslation("common");
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-background/80 backdrop-blur-sm">
      <div className="bg-card border border-border rounded-2xl shadow-xl w-[420px] max-w-[calc(100vw-2rem)] p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
            <MapPin className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h2 className="font-semibold">{tour.name}</h2>
            <p className="text-xs text-muted-foreground">
              {t("tour.chrome.stops", { count: tour.steps.length })}
            </p>
          </div>
        </div>

        <p className="text-sm text-muted-foreground leading-relaxed mb-4">{t("tour.chrome.launcherIntro")}</p>

        <div className="space-y-1.5 mb-6">
          {tour.steps.map((step, i) => (
            <div key={i} className="flex items-center gap-2 text-sm">
              <div className="w-5 h-5 rounded-full bg-muted flex items-center justify-center text-xs font-medium">
                {i + 1}
              </div>
              <span className="text-muted-foreground">{step.title}</span>
            </div>
          ))}
        </div>

        <div className="flex items-center justify-between">
          <Button variant="ghost" size="sm" onClick={onSkip}>
            {t("tour.chrome.skipTour")}
          </Button>
          <Button size="sm" onClick={onStart}>
            {t("tour.chrome.startTour")}
            <ChevronRight className="w-3.5 h-3.5 ms-1" />
          </Button>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// HOOK — Manages tour state with localStorage persistence
// ============================================================================

export function useTour(role: string | null) {
  const roleTours = useRoleTours();
  const tour = role ? roleTours[role] ?? null : null;
  const [step, setStep] = useState<number | null>(null);
  const [showLauncher, setShowLauncher] = useState(false);

  // Check if this tour has been seen before
  useEffect(() => {
    if (!tour) return;
    const seen = localStorage.getItem(`${tour.id}-seen`);
    if (!seen) {
      // Small delay so the page renders first
      const timer = setTimeout(() => setShowLauncher(true), 800);
      return () => clearTimeout(timer);
    }
  }, [tour]);

  const startTour = useCallback(() => {
    setShowLauncher(false);
    setStep(0);
  }, []);

  const skipTour = useCallback(() => {
    if (tour) localStorage.setItem(`${tour.id}-seen`, "true");
    setShowLauncher(false);
    setStep(null);
  }, [tour]);

  const dismissTour = useCallback(() => {
    if (tour) localStorage.setItem(`${tour.id}-seen`, "true");
    setStep(null);
  }, [tour]);

  const changeStep = useCallback((newStep: number) => {
    setStep(newStep);
  }, []);

  return {
    tour,
    step,
    showLauncher,
    startTour,
    skipTour,
    dismissTour,
    changeStep,
  };
}
