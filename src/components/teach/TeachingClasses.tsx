import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { data } from "@/lib/backend";
import { useAuth } from "@/contexts/AuthContext";
import { trackCheckin } from "@/lib/funnel";
import { TeachLayout } from "@/components/teach/TeachLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import type { TeachingClass } from "@/lib/backend/types";
import { Link } from "react-router-dom";
import { canScanPasses } from "@/lib/native/scanner";
import { getIntlLocale } from "@/i18n";

function classTime(value: string, timeZone: string, language: string) {
  return new Intl.DateTimeFormat(getIntlLocale(language), {
    weekday: "long", month: "short", day: "numeric", hour: "numeric", minute: "2-digit",
    hour12: true,
    timeZone: timeZone || "UTC",
  }).format(new Date(value));
}

export function TeachingClasses({ title }: { title: string }) {
  const { t, i18n } = useTranslation("common");
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selected, setSelected] = useState<TeachingClass | null>(null);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const inFlight = useRef(false);
  const classes = useQuery({
    queryKey: ["teaching-classes", user?.id], enabled: Boolean(user), retry: 1,
    queryFn: async () => {
      const result = await data.getMyTeachingClasses();
      if (result.error) throw new Error(result.error.message);
      return result.data ?? [];
    },
  });
  const roster = useQuery({
    queryKey: ["teaching-roster", user?.id, selected?.occurrence_id],
    enabled: Boolean(user && selected), retry: 1,
    queryFn: async () => {
      const result = await data.getTeachingRoster(selected!.occurrence_id);
      if (result.error) throw new Error(result.error.message);
      return result.data ?? [];
    },
  });

  const checkIn = async (bookingId: string) => {
    if (inFlight.current || !selected) return;
    inFlight.current = true;
    setPendingId(bookingId);
    try {
      const result = await data.checkInTeachingBooking(bookingId);
      if (result.error) throw new Error(result.error.message);
      if (!result.data || result.data.id !== bookingId || result.data.status !== "checked_in")
        throw new Error(t("teach.attendanceError"));
      trackCheckin();
      // Show only attendance acknowledged by the server, even if the refresh then fails.
      queryClient.setQueryData<typeof roster.data>(["teaching-roster", user?.id, selected.occurrence_id],
        rows => rows?.map(row => row.booking_id === bookingId ? { ...row, status: "checked_in" } : row));
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["teaching-roster", user?.id, selected.occurrence_id] }),
        queryClient.invalidateQueries({ queryKey: ["teaching-classes", user?.id] }),
      ]);
      toast({ title: t("teach.attendanceRecorded") });
    } catch (error) {
      const refreshed = await roster.refetch();
      if (!refreshed.error && refreshed.data?.some(row => row.booking_id === bookingId && row.status === "checked_in")) {
        trackCheckin();
        await queryClient.invalidateQueries({ queryKey: ["teaching-classes", user?.id] });
        toast({ title: t("teach.attendanceConfirmed") });
      } else {
        toast({ title: t("teach.checkInFailed"), description: error instanceof Error ? error.message : t("teach.refreshBeforeRetry"), variant: "destructive" });
      }
    } finally {
      inFlight.current = false;
      setPendingId(null);
    }
  };

  return <TeachLayout>
    <div className="space-y-6">
      <div><h1 className="text-2xl font-bold">{title}</h1>
        <p className="text-muted-foreground">{t("teach.assignedNext14")}</p></div>
      {canScanPasses() && <Button asChild size="lg" className="w-full"><Link to="/scan">{t("teach.scanPassesAtDoor")}</Link></Button>}
      {classes.isPending ? <p role="status">{t("teach.loadingClasses")}</p>
        : classes.error ? <div role="alert"><p>{t("teach.loadScheduleFailed")}</p><Button onClick={() => classes.refetch()}>{t("teach.retrySchedule")}</Button></div>
        : !classes.data?.length ? <p>{t("teach.noAssignedClasses")}</p>
        : classes.data.map(cls => <Card key={cls.occurrence_id}>
          <CardHeader><CardTitle>{cls.offering_name}{cls.is_cancelled ? t("teach.cancelledSuffix") : ""}</CardTitle></CardHeader>
          <CardContent className="space-y-2">
            <p>{cls.studio_name} · {[cls.location_name, cls.room].filter(Boolean).join(" · ")}</p>
            <p>{classTime(cls.starts_at, cls.studio_timezone, i18n.language)}</p>
            <p>{t("teach.bookedCheckedIn", { booked: cls.booked, capacity: cls.capacity, checkedIn: cls.checked_in })}</p>
            <Button onClick={() => setSelected(cls)} disabled={cls.is_cancelled}>{t("teach.viewRosterFor", { name: cls.offering_name })}</Button>
          </CardContent>
        </Card>)}
    </div>
    <Dialog open={Boolean(selected)} onOpenChange={open => { if (!open && !inFlight.current) setSelected(null); }}>
      <DialogContent onEscapeKeyDown={event => { if (inFlight.current) event.preventDefault(); }} onPointerDownOutside={event => { if (inFlight.current) event.preventDefault(); }}>
        <DialogHeader><DialogTitle>{t("teach.rosterTitle", { name: selected?.offering_name ?? "" })}</DialogTitle>
          <DialogDescription>{t("teach.checkInWindow")}</DialogDescription></DialogHeader>
        <Button variant="outline" disabled={pendingId !== null || roster.isFetching} onClick={() => roster.refetch()}>{t("teach.refreshRoster")}</Button>
        {roster.isPending ? <p role="status">{t("teach.loadingRoster")}</p>
          : roster.error ? <div role="alert"><p>{t("teach.loadRosterFailed")}</p><Button onClick={() => roster.refetch()}>{t("teach.retryRoster")}</Button></div>
          : !roster.data?.length ? <p>{t("teach.noAttendees")}</p>
          : <ul className="space-y-3 max-h-[60vh] overflow-auto">{roster.data.map(attendee => <li key={attendee.booking_id} className="flex items-center justify-between gap-4">
            <span>{attendee.student_name}</span>
            {attendee.status === "confirmed"
              ? <Button aria-label={t("teach.checkInName", { name: attendee.student_name })} disabled={pendingId !== null} onClick={() => checkIn(attendee.booking_id)}>{pendingId === attendee.booking_id ? t("teach.recording") : t("teach.checkIn")}</Button>
              : <span>{attendee.status === "checked_in" ? t("teach.checkedIn") : t("teach.waitlisted")}</span>}
          </li>)}</ul>}
      </DialogContent>
    </Dialog>
  </TeachLayout>;
}
