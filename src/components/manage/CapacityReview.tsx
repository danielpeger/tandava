import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { data as backendData } from "@/lib/backend";
import { capacityReview, classTime, REVIEW_DAYS } from "@/lib/capacityReview";

export function CapacityReview({ studioId, profileId }: { studioId: string; profileId: string }) {
  const { t } = useTranslation("manage");
  const query = useQuery({
    queryKey: ["studio-classes-ahead", studioId, REVIEW_DAYS, profileId],
    queryFn: async () => {
      const { data, error } = await backendData.getStudioClassesAhead(studioId, REVIEW_DAYS);
      if (error || !data) throw new Error("Class data unavailable");
      return data;
    },
    retry: false,
  });
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 60_000);
    return () => window.clearInterval(timer);
  }, []);

  const rows = capacityReview(query.data ?? [], now).slice(0, 5);
  return (
    <section aria-labelledby="capacity-title" className="space-y-4 rounded-2xl border bg-card p-5 sm:p-6">
      <div className="space-y-1">
        <h2 id="capacity-title" className="text-xl font-semibold">{t("capacityReview.title")}</h2>
        <p className="text-sm text-muted-foreground">
          {t("capacityReview.body", { days: REVIEW_DAYS })}
        </p>
      </div>
      {query.isLoading ? <p role="status">{t("capacityReview.loading")}</p> : query.isError ? (
        <div role="alert" className="space-y-2">
          <p>{t("capacityReview.loadError")}</p>
          <Button variant="outline" onClick={() => void query.refetch()}>{t("capacityReview.tryAgain")}</Button>
        </div>
      ) : rows.length ? (
        <ul className="divide-y">
          {rows.map(row => (
            <li key={row.id} className="flex flex-col gap-2 py-3 text-sm sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0 break-words">
                <p className="font-semibold">{row.class_name}</p>
                <time className="text-muted-foreground" dateTime={row.starts_at}>{classTime(row)}</time>
              </div>
              <div className="flex flex-wrap gap-x-4 gap-y-1 tabular-nums sm:justify-end">
                <span>{t("capacityReview.booked", { count: row.booked })}</span>
                <span>{t("capacityReview.capacity", { capacity: row.capacity ?? t("capacityReview.unknown") })}</span>
                <span className="font-medium">{t("capacityReview.waitlist", { count: row.waitlisted })}</span>
              </div>
            </li>
          ))}
        </ul>
      ) : <p>{t("capacityReview.empty")}</p>}
      <Link className="inline-block text-sm font-medium text-primary underline underline-offset-4" to="/manage/schedule">
        {t("capacityReview.reviewSchedule")}
      </Link>
    </section>
  );
}
