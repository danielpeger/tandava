/** Wording and small rules for the owner's Team page. Pure, so it is easy to test. */

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: string;
  isActive: boolean;
  canSub: boolean;
  pending: boolean;
  upcomingClasses: number;
}

export interface TeamEvent { id: string; action: string; description: string; by: string; who: string; at: string }

export type TeamStatusKey = "off" | "inviteSent" | "active";

export function teamStatusKey(member: Pick<TeamMember, "isActive" | "pending">): TeamStatusKey {
  if (!member.isActive) return "off";
  return member.pending ? "inviteSent" : "active";
}

/** @deprecated Use teamStatusKey + i18n in UI */
export function statusOf(member: Pick<TeamMember, "isActive" | "pending">): "Off" | "Invite sent" | "Active" {
  const key = teamStatusKey(member);
  if (key === "off") return "Off";
  if (key === "inviteSent") return "Invite sent";
  return "Active";
}

export type AssignmentNoteKey =
  | { key: "upcoming"; count: number }
  | { key: "noneYetPending" }
  | { key: "noneYet" };

/** Role line for one person, including the two "nothing yet" states. */
export function assignmentNoteKey(
  member: Pick<TeamMember, "role" | "isActive" | "pending" | "upcomingClasses">,
): AssignmentNoteKey | null {
  if (!member.isActive) return null;
  if (member.role !== "teacher") return null;
  if (member.upcomingClasses > 0) return { key: "upcoming", count: member.upcomingClasses };
  return member.pending ? { key: "noneYetPending" } : { key: "noneYet" };
}

/** @deprecated Use assignmentNoteKey + i18n in UI */
export function assignmentNote(member: Pick<TeamMember, "role" | "isActive" | "pending" | "upcomingClasses">): string | null {
  const note = assignmentNoteKey(member);
  if (!note) return null;
  if (note.key === "upcoming") {
    return `${note.count} upcoming ${note.count === 1 ? "class" : "classes"}`;
  }
  if (note.key === "noneYetPending") return "No classes assigned yet. You can assign them before they sign in.";
  return "No classes assigned yet";
}

export type OffboardingLineKey =
  | { key: "loseAccess"; who: string }
  | { key: "handoverClasses"; count: number }
  | { key: "noUpcomingClasses" }
  | { key: "recordsStay" }
  | { key: "historyRecorded" };

/** What the owner is told before turning someone off. Plain facts, no surprises afterwards. */
export function offboardingLines(
  member: Pick<TeamMember, "name" | "email" | "upcomingClasses">,
): OffboardingLineKey[] {
  const who = member.name || member.email;
  return [
    { key: "loseAccess", who },
    member.upcomingClasses > 0
      ? { key: "handoverClasses", count: member.upcomingClasses }
      : { key: "noUpcomingClasses" },
    { key: "recordsStay" },
    { key: "historyRecorded" },
  ];
}

/** @deprecated Use offboardingLines + i18n in UI */
export function offboardingSummary(member: Pick<TeamMember, "name" | "email" | "upcomingClasses">): string[] {
  const who = member.name || member.email;
  return [
    `${who} loses access to your studio right away, on the web and in the Tandava Studio app.`,
    member.upcomingClasses > 0
      ? `${member.upcomingClasses} upcoming ${member.upcomingClasses === 1 ? "class" : "classes"} they were due to teach will show "No teacher set". Pick a new teacher in Schedule.`
      : "They have no upcoming classes to hand over.",
    "Their past classes, check-ins and pay history stay in your records.",
    "The change is written to your team history with your name and the time.",
  ];
}

export const TEAM_ROLE_IDS = ["teacher", "front_desk", "admin", "sub"] as const;
export type TeamRoleId = (typeof TEAM_ROLE_IDS)[number];

/** Shown on the page; copy lives in i18n under pages.liveTeam.steps.* */
export const TEAM_STEP_KEYS = ["addMember", "acceptInvite", "signInApp"] as const;

/** @deprecated Use TEAM_ROLE_IDS + i18n */
export const TEAM_ROLES: [string, string, string][] = [
  ["teacher", "Teacher", "Sees their own classes and checks in their students."],
  ["front_desk", "Front desk", "Checks people in at the door and looks up members."],
  ["admin", "Admin", "Manages schedule, members and settings with you."],
  ["sub", "Substitute", "A teacher who can cover classes."],
];

/** @deprecated Use TEAM_STEP_KEYS + i18n */
export const TEAM_STEPS = [
  "Tap Add team member. Enter their name, email and role.",
  "They get an email from Tandava. They tap Accept invite and choose a password.",
  "They open the Tandava Studio app and sign in with that email and password.",
] as const;