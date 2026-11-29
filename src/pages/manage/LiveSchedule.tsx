/**
 * /manage/schedule on the live backend: the studio's weekly classes (schedule
 * rules). Saving a rule regenerates the next 8 weeks (00036/00037). Classes
 * that already have bookings keep their time, so nobody is moved silently.
 */
import { useState, type ReactNode } from "react";
import { ManageLayout } from "@/components/manage/ManageLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useStudioCatalog } from "@/hooks/useStudioCatalog";
import {
  WEEKDAYS, dayLabel, formatTime, pickableLocations, recurrenceNote, ruleEndTime, ruleFromForm, ruleToForm, rulesByDay,
  type CatalogRule, type RuleForm, type Weekday,
} from "@/lib/hosted/catalog";
import { Link } from "react-router-dom";
import { Loader2, Pencil, Plus } from "lucide-react";
import { UpcomingClasses } from "@/components/manage/UpcomingClasses";
import { useTranslation } from "react-i18next";

const NO_TEACHER = "none";

function Field({ label, id, children }: { label: string; id?: string; children: ReactNode }) {

  const { t } = useTranslation("manage");
  return <div className="space-y-1.5"><Label htmlFor={id}>{label}</Label>{children}</div>;
}

export default function LiveSchedule() {

  const { t } = useTranslation("manage");
  const { toast } = useToast();
  const { studio, catalog, staff, isLoading, error, noStudio, save } = useStudioCatalog();
  const [editing, setEditing] = useState<{ id?: string; form: RuleForm } | null>(null);
  const [saving, setSaving] = useState(false);

  const offerings = catalog?.offerings ?? [];
  const activeOfferings = offerings.filter((o) => o.is_active !== false);
  const locations = catalog?.locations ?? [];
  const openLocations = pickableLocations(locations);
  const primaryLocation = openLocations.find((l) => l.is_primary) ?? openLocations[0];
  const offeringName = (id: string) => offerings.find((o) => o.id === id)?.name ?? t("pages.liveSchedule.fallbackOfferingName");
  const teacherName = (id: string | null) => (id ? staff.find((s) => s.profile_id === id)?.name ?? t("pages.liveSchedule.fallbackTeacherName") : null);

  const startNew = () =>
    setEditing({
      form: {
        offeringId: activeOfferings[0]?.id ?? "",
        day: "monday",
        start: "09:00",
        teacherId: "",
        locationId: primaryLocation?.id ?? "",
        isActive: true,
      },
    });

  const setForm = (key: keyof RuleForm, value: unknown) =>
    setEditing((e) => (e ? { ...e, form: { ...e.form, [key]: value } } : e));

  const submit = async () => {
    if (!editing) return;
    const { patch, errors } = ruleFromForm(editing.form, offerings);
    if (errors) {
      toast({ title: t("shared.checkDetails"), description: errors.join(" "), variant: "destructive" });
      return;
    }
    setSaving(true);
    const err = await save("schedule_rules", { ...patch, ...(editing.id ? { id: editing.id } : {}) });
    setSaving(false);
    if (err) {
      toast({ title: t("shared.notSaved"), description: err, variant: "destructive" });
      return;
    }
    toast({ title: t("pages.liveSchedule.scheduleSaved"), description: t("pages.liveSchedule.theNext8WeeksAreUpdated") });
    setEditing(null);
  };

  const editingOffering = editing ? offerings.find((o) => o.id === editing.form.offeringId) : undefined;

  let body: ReactNode;
  if (isLoading) {
    body = <div className="flex justify-center py-16"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>;
  } else if (noStudio) {
    body = <p className="text-sm text-muted-foreground">{t("pages.liveSchedule.onlyAStudioOwnerOrAdminCanEdit")}</p>;
  } else if (error || !catalog) {
    body = <p className="text-sm text-destructive">{t("pages.liveSchedule.couldNotLoadYourScheduleRefreshToTry")}</p>;
  } else if (activeOfferings.length === 0 && catalog.rules.length === 0) {
    body = (
      <p className="text-sm text-muted-foreground">
        {t("pages.liveSchedule.addClassFirstBefore")}
        <Link className="underline" to="/manage/offerings">{t("pages.liveOfferings.classesAndPricing")}</Link>
        {t("pages.liveSchedule.addClassFirstAfter")}
      </p>
    );
  } else {
    const groups = rulesByDay(catalog.rules);
    body = (
      <div className="space-y-5">
        {groups.length === 0 && <p className="text-sm text-muted-foreground">{t("pages.liveSchedule.nothingOnTheWeeklyScheduleYet")}</p>}
        {groups.map((g) => (
          <section key={g.day} className="space-y-2">
            <h2 className="text-sm font-medium text-muted-foreground">{dayLabel(g.day)}</h2>
            {g.rules.map((r: CatalogRule) => (
              <Card key={r.id} className={r.is_active === false ? "opacity-60" : undefined}>
                <CardContent className="p-3 flex items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-medium">
                      {t("pages.liveSchedule.timeRange", { start: formatTime(r.start_time), end: formatTime(r.end_time) })} · {offeringName(r.offering_id)}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {[recurrenceNote(r.recurrence), teacherName(r.teacher_id), locations.length > 1 ? locations.find((l) => l.id === r.location_id)?.name : null]
                        .filter(Boolean).join(" · ") || t("pages.liveSchedule.noTeacherSet")}
                    </p>
                  </div>
                  <div className="flex items-center gap-1">
                    {r.is_active === false && <Badge variant="secondary">{t("shared.off")}</Badge>}
                    <Button variant="ghost" size="icon" className="h-7 w-7" aria-label={t("pages.liveSchedule.editClassTime")}
                      onClick={() => setEditing({ id: r.id, form: ruleToForm(r) })}>
                      <Pencil className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </section>
        ))}
      </div>
    );
  }

  return (
    <ManageLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">{t("pages.liveSchedule.weeklySchedule")}</h1>
            <p className="text-sm text-muted-foreground mt-1">{t("pages.liveSchedule.classesRepeatEveryWeekAndAreBookable8")}</p>
          </div>
          {catalog && activeOfferings.length > 0 && (
            <Button size="sm" onClick={startNew}><Plus className="h-4 w-4 me-2" />{t("pages.liveSchedule.addWeeklyClass")}</Button>
          )}
        </div>
        {studio && catalog && <UpcomingClasses studioId={studio.studio_id} />}
        {body}
      </div>

      <Dialog open={editing !== null} onOpenChange={(open) => { if (!open) setEditing(null); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editing?.id ? t("pages.liveSchedule.editWeeklyClass") : t("pages.liveSchedule.addWeeklyClass")}</DialogTitle>
            <DialogDescription>{t("pages.liveSchedule.weeklyClassDialogDescription")}</DialogDescription>
          </DialogHeader>
          {editing && (
            <div className="space-y-4">
              <Field label={t("pages.liveSchedule.fieldClass")}>
                <Select value={editing.form.offeringId} onValueChange={(v) => setForm("offeringId", v)}>
                  <SelectTrigger><SelectValue placeholder={t("pages.liveSchedule.pickAClass")} /></SelectTrigger>
                  <SelectContent>
                    {offerings
                      .filter((o) => o.is_active !== false || o.id === editing.form.offeringId)
                      .map((o) => <SelectItem key={o.id} value={o.id}>{o.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </Field>
              <div className="grid grid-cols-2 gap-3">
                <Field label={t("pages.liveSchedule.fieldDay")}>
                  <Select value={editing.form.day} onValueChange={(v) => setForm("day", v as Weekday)}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {WEEKDAYS.map((d) => <SelectItem key={d} value={d}>{dayLabel(d)}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </Field>
                <Field label={t("pages.liveSchedule.fieldStarts")} id="f-starts">
                  <Input id="f-starts" type="time" value={editing.form.start} onChange={(e) => setForm("start", e.target.value)} />
                </Field>
              </div>
              {editingOffering && /^\d{2}:\d{2}$/.test(editing.form.start) && (
                <p className="text-xs text-muted-foreground">
                  {t("pages.liveSchedule.endsAt", {
                    time: formatTime(ruleEndTime(editing.form.start, editingOffering.duration_minutes)),
                    minutes: editingOffering.duration_minutes,
                  })}
                </p>
              )}
              <Field label={t("pages.liveSchedule.fieldTeacher")}>
                <Select value={editing.form.teacherId || NO_TEACHER} onValueChange={(v) => setForm("teacherId", v === NO_TEACHER ? "" : v)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value={NO_TEACHER}>{t("pages.liveSchedule.noTeacherSet")}</SelectItem>
                    {staff.map((s) => <SelectItem key={s.profile_id} value={s.profile_id}>{s.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </Field>
              {pickableLocations(locations, editing.id ? editing.form.locationId : undefined).length > 1 && (
                <Field label={t("pages.liveSchedule.fieldLocation")}>
                  <Select value={editing.form.locationId} onValueChange={(v) => setForm("locationId", v)}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {pickableLocations(locations, editing.id ? editing.form.locationId : undefined)
                        .map((l) => <SelectItem key={l.id} value={l.id}>{l.name}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </Field>
              )}
              <div className="flex items-center justify-between">
                <Label htmlFor="rule-active">{t("pages.liveSchedule.onTheSchedule")}</Label>
                <Switch id="rule-active" checked={editing.form.isActive} onCheckedChange={(v) => setForm("isActive", v)} />
              </div>
              {editing.id && !editing.form.isActive && (
                <p className="text-xs text-muted-foreground">{t("pages.liveSchedule.futureClassesNobodyBookedAreCancelledBookedOnes")}</p>
              )}
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditing(null)}>{t("shared.cancel")}</Button>
            <Button onClick={submit} disabled={saving}>
              {saving && <Loader2 className="h-4 w-4 me-2 animate-spin" />}{t("shared.save")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </ManageLayout>
  );
}
