import { describe, expect, it } from "vitest";
import {
  assignmentNote, assignmentNoteKey, offboardingLines, offboardingSummary, statusOf, teamStatusKey,
} from "./team";

describe("team page wording", () => {
  it("names the three statuses an owner sees", () => {
    expect(teamStatusKey({ isActive: true, pending: true })).toBe("inviteSent");
    expect(teamStatusKey({ isActive: true, pending: false })).toBe("active");
    expect(teamStatusKey({ isActive: false, pending: false })).toBe("off");
    expect(statusOf({ isActive: true, pending: true })).toBe("Invite sent");
    expect(statusOf({ isActive: true, pending: false })).toBe("Active");
    expect(statusOf({ isActive: false, pending: false })).toBe("Off");
  });

  it("shows a not-yet-assigned state for a teacher with no classes", () => {
    expect(assignmentNoteKey({ role: "teacher", isActive: true, pending: false, upcomingClasses: 0 })?.key).toBe("noneYet");
    expect(assignmentNoteKey({ role: "teacher", isActive: true, pending: true, upcomingClasses: 0 })?.key).toBe("noneYetPending");
    expect(assignmentNoteKey({ role: "teacher", isActive: true, pending: false, upcomingClasses: 1 })).toEqual({ key: "upcoming", count: 1 });
    expect(assignmentNoteKey({ role: "front_desk", isActive: true, pending: false, upcomingClasses: 0 })).toBeNull();
    expect(assignmentNoteKey({ role: "teacher", isActive: false, pending: false, upcomingClasses: 3 })).toBeNull();
    expect(assignmentNote({ role: "teacher", isActive: true, pending: false, upcomingClasses: 0 })).toBe("No classes assigned yet");
    expect(assignmentNote({ role: "teacher", isActive: true, pending: true, upcomingClasses: 0 })).toContain("before they sign in");
    expect(assignmentNote({ role: "teacher", isActive: true, pending: false, upcomingClasses: 1 })).toBe("1 upcoming class");
  });

  it("tells the owner what turning someone off does, including class handover", () => {
    const lines = offboardingSummary({ name: "Devon Park", email: "d@studio.example", upcomingClasses: 3 });
    expect(lines[0]).toContain("loses access to your studio right away");
    expect(lines[1]).toContain("3 upcoming classes");
    expect(lines.join(" ")).toContain("team history");
    expect(offboardingSummary({ name: "", email: "d@studio.example", upcomingClasses: 0 })[1]).toContain("no upcoming classes");

    const structured = offboardingLines({ name: "Devon Park", email: "d@studio.example", upcomingClasses: 3 });
    expect(structured[0]).toEqual({ key: "loseAccess", who: "Devon Park" });
    expect(structured[1]).toEqual({ key: "handoverClasses", count: 3 });
    expect(offboardingLines({ name: "", email: "d@studio.example", upcomingClasses: 0 })[1]).toEqual({ key: "noUpcomingClasses" });
  });
});