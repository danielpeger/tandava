/**
 * Booking Confirmation Email Template
 *
 * Sent immediately after a successful class/workshop/appointment booking.
 * Includes all details the member needs to attend.
 */

import { useTranslation } from "react-i18next";
import {
  EmailLayout,
  EmailHeading,
  EmailText,
  EmailButton,
  EmailDivider,
  EmailInfoRow,
  emailColors,
} from "../EmailLayout";

interface BookingConfirmationEmailProps {
  // Studio info
  studioName: string;
  studioLogo?: string;
  studioAddress: string;
  // Member info
  memberName: string;
  // Booking details
  bookingType: "class" | "workshop" | "appointment";
  title: string;
  instructor: string;
  dateTime: string;
  duration: string;
  location: string;
  spotNumber?: number;
  // Links
  calendarLink: string;
  manageBookingLink: string;
  directionsLink?: string;
  // Policy
  cancellationPolicy: string;
}

export function BookingConfirmationEmail({
  studioName,
  studioLogo,
  studioAddress,
  memberName,
  bookingType,
  title,
  instructor,
  dateTime,
  duration,
  location,
  spotNumber,
  calendarLink,
  manageBookingLink,
  directionsLink,
  cancellationPolicy,
}: BookingConfirmationEmailProps) {
  const { t } = useTranslation("email");
  const typeLabel = t(`bookingConfirmation.${bookingType}`);

  return (
    <EmailLayout
      studioName={studioName}
      studioLogo={studioLogo}
      studioAddress={studioAddress}
      previewText={t("bookingConfirmation.previewBooked", { title, dateTime })}
    >
      {/* Success indicator */}
      <table width="100%" cellPadding="0" cellSpacing="0">
        <tr>
          <td align="center" style={{ paddingBottom: "16px" }}>
            <div
              style={{
                display: "inline-block",
                width: "56px",
                height: "56px",
                backgroundColor: `${emailColors.accent.sage}33`,
                borderRadius: "50%",
                textAlign: "center" as const,
                lineHeight: "56px",
                fontSize: "28px",
              }}
            >
              {/* Checkmark */}
              &#x2713;
            </div>
          </td>
        </tr>
      </table>

      <EmailHeading as="h1">{t("bookingConfirmation.youreBooked")}</EmailHeading>

      <EmailText>
        {t("bookingConfirmation.greeting", { name: memberName, type: typeLabel.toLowerCase() })}
      </EmailText>

      {/* Booking details card */}
      <table
        width="100%"
        cellPadding="0"
        cellSpacing="0"
        style={{
          backgroundColor: "#F9FAFB",
          borderRadius: "12px",
          marginBottom: "24px",
        }}
      >
        <tr>
          <td style={{ padding: "20px" }}>
            {/* Type badge */}
            <span
              style={{
                display: "inline-block",
                padding: "4px 12px",
                backgroundColor: emailColors.primary,
                color: "#FFFFFF",
                borderRadius: "9999px",
                fontSize: "12px",
                fontWeight: "600",
                marginBottom: "12px",
              }}
            >
              {typeLabel}
            </span>

            <EmailHeading as="h2">{title}</EmailHeading>

            <EmailInfoRow label={t("bookingConfirmation.instructor")} value={instructor} />
            <EmailInfoRow label={t("bookingConfirmation.dateTime")} value={dateTime} />
            <EmailInfoRow label={t("bookingConfirmation.duration")} value={duration} />
            <EmailInfoRow label={t("bookingConfirmation.location")} value={location} />
            {spotNumber && (
              <EmailInfoRow label={t("bookingConfirmation.spotNumber")} value={`#${spotNumber}`} />
            )}
          </td>
        </tr>
      </table>

      {/* Action buttons */}
      <EmailButton href={calendarLink}>{t("bookingConfirmation.addToCalendar")}</EmailButton>

      {directionsLink && (
        <EmailButton href={directionsLink} variant="secondary">
          {t("bookingConfirmation.getDirections")}
        </EmailButton>
      )}

      <EmailDivider />

      {/* What to bring section */}
      <EmailHeading as="h3">{t("bookingConfirmation.whatToBring")}</EmailHeading>
      <EmailText muted>{t("bookingConfirmation.whatToBringText")}</EmailText>

      <EmailDivider />

      {/* Cancellation policy */}
      <EmailText small muted>
        <strong>{t("bookingConfirmation.cancellationPolicy")}</strong> {cancellationPolicy}
      </EmailText>

      <EmailText small muted>
        {t("bookingConfirmation.needChanges")}{" "}
        <a href={manageBookingLink} style={{ color: emailColors.primary }}>
          {t("bookingConfirmation.manageBooking")}
        </a>
      </EmailText>
    </EmailLayout>
  );
}

// Example usage data for preview/testing
export const bookingConfirmationEmailExample: BookingConfirmationEmailProps = {
  studioName: "Oxatl Yoga",
  studioAddress: "East 6th Street, Austin, TX",
  memberName: "Lucia",
  bookingType: "class",
  title: "Power Vinyasa Flow",
  instructor: "Brooke Sandoval",
  dateTime: "Thursday, Dec 12 at 6:00 PM",
  duration: "60 minutes",
  location: "Main Studio, Room A",
  spotNumber: 12,
  calendarLink: "#",
  manageBookingLink: "#",
  directionsLink: "#",
  cancellationPolicy:
    "Free cancellation up to 2 hours before class. Late cancellations may result in a $10 fee or loss of a class credit.",
};
