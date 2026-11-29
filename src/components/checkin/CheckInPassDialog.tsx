import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import QRCode from "qrcode";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { passFor } from "@/lib/checkin/pass";

/** Real, scannable check-in pass for one booking. Shown from My Schedule. */
export function CheckInPassDialog({ bookingId, title, when, onClose }: {
  bookingId: string | null; title: string; when: string; onClose: () => void;
}) {
  const { t } = useTranslation("common");
  const [src, setSrc] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    setSrc(null); setFailed(false);
    if (!bookingId) return;
    let live = true;
    QRCode.toDataURL(passFor(bookingId), { errorCorrectionLevel: "M", margin: 2, width: 640 })
      .then(url => { if (live) setSrc(url); })
      .catch(() => { if (live) setFailed(true); });
    return () => { live = false; };
  }, [bookingId]);
  return (
    <Dialog open={Boolean(bookingId)} onOpenChange={open => { if (!open) onClose(); }}>
      <DialogContent className="max-w-sm">
        <DialogHeader>
          <DialogTitle>Check-in pass</DialogTitle>
          <DialogDescription>{title} · {when}. Show this at the front desk. Check-in opens 60 minutes before class.</DialogDescription>
        </DialogHeader>
        <div className="flex justify-center rounded-xl bg-white p-4">
          {src ? (
            <img
              src={src}
              alt={t("checkInPass.qrAlt", { title })}
              className="h-64 w-64"
              data-testid="checkin-pass-qr"
            />
          ) : failed ? (
            <p role="alert" className="text-sm text-destructive">
              {t("checkInPass.drawFailed")}
            </p>
          ) : (
            <p role="status" className="text-sm text-muted-foreground">
              {t("checkInPass.drawing")}
            </p>
          )}
        </div>
        <p className="text-center text-xs text-muted-foreground">{t("checkInPass.brightnessTip")}</p>
      </DialogContent>
    </Dialog>
  );
}
