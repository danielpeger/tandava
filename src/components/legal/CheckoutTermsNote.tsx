/**
 * One line shown next to anything that starts a payment: what the buyer
 * agrees to and where refunds are explained (LP-9).
 */
import { Link } from "react-router-dom";
import { LEGAL_PUBLISHED } from "@/content/legal";
import { useTranslation } from "react-i18next";

export function CheckoutTermsNote({ className = "" }: { className?: string }) {
  const { t } = useTranslation("common");
  if (!LEGAL_PUBLISHED) return null;
  return (
    <p className={`text-xs text-muted-foreground ${className}`}>
      {t("checkoutLegal.prefix")}{" "}
      <Link target="_blank" rel="noopener noreferrer" to="/terms" className="underline hover:text-foreground">{t("checkoutLegal.terms")}</Link>. {t("checkoutLegal.renewal")}{" "}
      {t("checkoutLegal.refundsPrefix")}
      <Link target="_blank" rel="noopener noreferrer" to="/refunds" className="underline hover:text-foreground">{t("checkoutLegal.refundPolicy")}</Link>
      {t("checkoutLegal.suffix")}
    </p>
  );
}
