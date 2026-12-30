import { useState } from "react";
import { TeachLayout } from "@/components/teach/TeachLayout";
import { SEOHead } from "@/components/seo/SEOHead";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useTranslation } from "react-i18next";
import { useLocale } from "@/contexts/LocaleContext";
import { Clock, Save, Calendar } from "lucide-react";

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

interface TimeSlot {
  start: string;
  end: string;
  enabled: boolean;
}

const defaultAvailability: Record<string, TimeSlot> = {
  Monday: { start: "06:00", end: "12:00", enabled: true },
  Tuesday: { start: "06:00", end: "14:00", enabled: true },
  Wednesday: { start: "06:00", end: "12:00", enabled: true },
  Thursday: { start: "06:00", end: "14:00", enabled: true },
  Friday: { start: "07:00", end: "11:00", enabled: true },
  Saturday: { start: "08:00", end: "13:00", enabled: true },
  Sunday: { start: "00:00", end: "00:00", enabled: false },
};

export default function TeachAvailability() {

  const { t } = useTranslation("common");
  const { getDayName } = useLocale();
  const dayIndex: Record<string, number> = {
    Sunday: 0, Monday: 1, Tuesday: 2, Wednesday: 3, Thursday: 4, Friday: 5, Saturday: 6,
  };
  const { toast } = useToast();
  const [availability, setAvailability] = useState(defaultAvailability);
  const [subAvailable, setSubAvailable] = useState(true);
  const [subRadius, setSubRadius] = useState("any");

  const toggleDay = (day: string) => {
    setAvailability((prev) => ({
      ...prev,
      [day]: { ...prev[day], enabled: !prev[day].enabled },
    }));
  };

  const updateTime = (day: string, field: "start" | "end", value: string) => {
    setAvailability((prev) => ({
      ...prev,
      [day]: { ...prev[day], [field]: value },
    }));
  };

  const handleSave = () => {
    toast({
      title: t("pages.teach.availability.availabilitySaved"),
      description: t("pages.teach.availability.yourWeeklyAvailabilityHasBeenUpdated"),
    });
  };

  return (
    <TeachLayout>
      <SEOHead title={t("demo.pages.teach_availability.title")} noindex />

      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">{t("demo.pages.teach_availability.title")}</h1>
            <p className="text-muted-foreground">{t("pages.teach.availability.setYourWeeklyTeachingAvailability")}</p>
          </div>
          <Button onClick={handleSave}>
            <Save className="h-4 w-4 me-2" />{t("pages.account.saveChanges")}</Button>
        </div>

        {/* Weekly Schedule */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              {t("pages.teach.availability.weeklySchedule")}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {DAYS.map((day) => {
              const slot = availability[day];
              return (
                <div key={day} className="flex items-center gap-4 py-3 border-b last:border-0">
                  <Switch checked={slot.enabled} onCheckedChange={() => toggleDay(day)} />
                  <span className="w-28 font-medium">{getDayName(dayIndex[day], "long")}</span>
                  {slot.enabled ? (
                    <div className="flex items-center gap-2">
                      <input
                        type="time"
                        value={slot.start}
                        onChange={(e) => updateTime(day, "start", e.target.value)}
                        className="px-3 py-1.5 rounded-md border bg-background text-sm"
                      />
                      <span className="text-muted-foreground">{t("pages.teach.availability.to")}</span>
                      <input
                        type="time"
                        value={slot.end}
                        onChange={(e) => updateTime(day, "end", e.target.value)}
                        className="px-3 py-1.5 rounded-md border bg-background text-sm"
                      />
                    </div>
                  ) : (
                    <span className="text-sm text-muted-foreground">{t("pages.teach.availability.unavailable")}</span>
                  )}
                </div>
              );
            })}
          </CardContent>
        </Card>

        {/* Sub Preferences */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
              {t("pages.teach.availability.subPreferences")}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-medium">{t("pages.teach.availability.availableForSubs")}</p>
                <p className="text-sm text-muted-foreground">{t("pages.teach.availability.otherTeachersCanSeeYouAsAvailableFor")}</p>
              </div>
              <Switch checked={subAvailable} onCheckedChange={setSubAvailable} />
            </div>

            {subAvailable && (
              <div className="space-y-2">
                <p className="text-sm font-medium">{t("pages.teach.availability.subRadius")}</p>
                <div className="flex gap-2">
                  {["any", "same-studio", "same-style"].map((option) => (
                    <Badge
                      key={option}
                      variant={subRadius === option ? "default" : "outline"}
                      className="cursor-pointer"
                      onClick={() => setSubRadius(option)}
                    >
                      {option === "any" ? t("pages.teach.availability.anyClass") : option === "same-studio" ? t("pages.teach.availability.sameStudioOnly") : t("pages.teach.availability.sameStyleOnly")}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </TeachLayout>
  );
}
