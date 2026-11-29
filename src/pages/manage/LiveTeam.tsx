/**
 * /manage/teachers on a real studio: the owner's team list.
 *
 * Add a person by name and email. They get an invite email, choose a password, and sign in
 * to the Tandava Studio app with that email. All reads and writes go through the
 * `onboarding` edge function, which only answers an active owner.
 */
import { useCallback, useEffect, useId, useState } from "react";
import { ManageLayout } from "@/components/manage/ManageLayout";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { api } from "@/lib/backend";
import { Link } from "react-router-dom";
import { CalendarClock, History, Loader2, Mail, UserPlus } from "lucide-react";

import {
  TEAM_ROLE_IDS, TEAM_STEP_KEYS,
  assignmentNoteKey, offboardingLines, teamStatusKey,
  type AssignmentNoteKey, type OffboardingLineKey, type TeamEvent, type TeamMember,
} from "@/lib/team";
import { useTranslation } from "react-i18next";
import type { TFunction } from "i18next";

const SELECTABLE_ROLES = TEAM_ROLE_IDS.filter((r) => r !== "sub");

function roleLabel(role: string, t: TFunction<"manage">) {
  const key = `pages.liveTeam.roles.${role}.label` as const;
  if (role === "owner" || TEAM_ROLE_IDS.includes(role as (typeof TEAM_ROLE_IDS)[number])) {
    return t(key);
  }
  return role;
}

function roleDescription(role: string, t: TFunction<"manage">) {
  return t(`pages.liveTeam.roles.${role}.description`);
}

function formatAssignmentNote(note: AssignmentNoteKey, t: TFunction<"manage">) {
  if (note.key === "upcoming") return t("pages.liveTeam.assignment.upcoming", { count: note.count });
  if (note.key === "noneYetPending") return t("pages.liveTeam.assignment.noneYetPending");
  return t("pages.liveTeam.assignment.noneYet");
}

function formatOffboardingLine(line: OffboardingLineKey, t: TFunction<"manage">) {
  switch (line.key) {
    case "loseAccess":
      return t("pages.liveTeam.offboarding.loseAccess", { who: line.who });
    case "handoverClasses":
      return t("pages.liveTeam.offboarding.handoverClasses", { count: line.count });
    case "noUpcomingClasses":
      return t("pages.liveTeam.offboarding.noUpcomingClasses");
    case "recordsStay":
      return t("pages.liveTeam.offboarding.recordsStay");
    case "historyRecorded":
      return t("pages.liveTeam.offboarding.historyRecorded");
  }
}

export default function LiveTeam() {
  const { t } = useTranslation("manage");
  const { toast } = useToast();
  const [team, setTeam] = useState<TeamMember[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [history, setHistory] = useState<TeamEvent[]>([]);
  const [turningOff, setTurningOff] = useState<TeamMember | null>(null);
  const [roleChange, setRoleChange] = useState<{ member: TeamMember; role: string } | null>(null);

  const load = useCallback(async () => {
    const { data, error } = await api.invoke<{ staff: TeamMember[] }>("onboarding", { step: "staff_list" });
    if (error) { setLoadError(error.message); setTeam([]); return; }
    setLoadError(null);
    setTeam(data?.staff ?? []);
    const log = await api.invoke<{ history: TeamEvent[] }>("onboarding", { step: "staff_history" });
    setHistory(log.data?.history ?? []);
  }, []);
  useEffect(() => { void load(); }, [load]);

  const act = async (member: TeamMember, step: "staff_set_active" | "staff_set_role" | "staff_resend", data: Record<string, unknown>, done: string) => {
    setBusyId(member.id);
    const { error } = await api.invoke("onboarding", { step, data: { staffId: member.id, ...data } });
    setBusyId(null);
    if (error) { toast({ title: t("pages.liveTeam.thatDidnTWork"), description: error.message, variant: "destructive" }); return; }
    toast({ title: done });
    void load();
  };

  return (
    <ManageLayout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">{t("nav.teachers")}</h1>
            <p className="text-sm text-muted-foreground mt-1">{t("pages.liveTeam.teachersAndFrontDeskWhoSignInTo")}</p>
          </div>
          <Button size="sm" onClick={() => setOpen(true)}>
            <UserPlus className="h-4 w-4 me-2" />
            {t("pages.liveTeam.addTeamMember")}
          </Button>
        </div>

        <Card>
          <CardContent className="pt-6">
            <p className="text-sm font-medium mb-2">{t("pages.liveTeam.howYourTeamGetsIn")}</p>
            <ol className="list-decimal ps-5 space-y-1 text-sm text-muted-foreground">
              {TEAM_STEP_KEYS.map((step) => <li key={step}>{t(`pages.liveTeam.steps.${step}`)}</li>)}
            </ol>
            <p className="text-xs text-muted-foreground mt-3">{t("pages.liveTeam.noEmailAskThemToCheckSpamOr")}</p>
          </CardContent>
        </Card>

        {team === null ? (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" />{t("pages.liveTeam.loadingTeam")}
          </div>
        ) : loadError ? (
          <p role="alert" className="text-sm text-destructive">
            {t("pages.liveTeam.loadTeamError")}: {loadError}
          </p>
        ) : (
          <div className="space-y-3">
            {team.map((member) => {
              const statusKey = teamStatusKey(member);
              const isOwner = member.role === "owner";
              const note = assignmentNoteKey(member);
              return (
                <Card key={member.id} data-testid="team-member">
                  <CardContent className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-medium truncate">{member.name || member.email}</p>
                      <p className="text-sm text-muted-foreground truncate">{member.email}</p>
                      {note && (
                        <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1.5">
                          <CalendarClock className="h-3.5 w-3.5" aria-hidden="true" />
                          {formatAssignmentNote(note, t)}
                          {member.upcomingClasses === 0 && (
                            <Link to="/manage/schedule" className="text-primary hover:underline">
                              {t("pages.liveTeam.assignInSchedule")}
                            </Link>
                          )}
                        </p>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      {isOwner || !member.isActive ? (
                        <Badge variant="secondary">{roleLabel(member.role, t)}</Badge>
                      ) : (
                        <Select value={member.role} onValueChange={(role) => role !== member.role && setRoleChange({ member, role })}>
                          <SelectTrigger
                            className="h-8 w-[8.5rem]"
                            aria-label={t("pages.liveTeam.roleFor", { who: member.name || member.email })}
                          >
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {SELECTABLE_ROLES.map((value) => (
                              <SelectItem key={value} value={value}>{roleLabel(value, t)}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      )}
                      <Badge variant={statusKey === "active" ? "default" : "outline"}>
                        {t(`pages.liveTeam.status.${statusKey}`)}
                      </Badge>
                      {!isOwner && statusKey === "inviteSent" && (
                        <Button variant="outline" size="sm" disabled={busyId === member.id}
                          onClick={() => act(
                            member,
                            "staff_resend",
                            {},
                            t("pages.liveTeam.toastInviteResent", { email: member.email }),
                          )}>
                          <Mail className="h-4 w-4 me-1.5" />{t("pages.liveTeam.resendInvite")}
                        </Button>
                      )}
                      {!isOwner && (
                        <Button variant="ghost" size="sm" disabled={busyId === member.id}
                          onClick={() => member.isActive
                            ? setTurningOff(member)
                            : act(
                              member,
                              "staff_set_active",
                              { active: true },
                              t("pages.liveTeam.toastBackOnTeam", { who: member.name || member.email }),
                            )}>
                          {member.isActive ? t("pages.liveTeam.turnOff") : t("pages.liveTeam.turnOn")}
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
            {team.length <= 1 && (
              <p className="text-sm text-muted-foreground">{t("pages.liveTeam.itSJustYouSoFarAddYour")}</p>
            )}
          </div>
        )}
      </div>
      {history.length > 0 && (
        <Card className="mt-6">
          <CardContent className="pt-6">
            <p className="text-sm font-medium mb-3 flex items-center gap-2">
              <History className="h-4 w-4" aria-hidden="true" />{t("pages.liveTeam.teamHistory")}
            </p>
            <ul className="space-y-2" data-testid="team-history">
              {history.map((event) => (
                <li key={event.id} className="text-sm">
                  <span>{event.description}</span>
                  <span className="block text-xs text-muted-foreground">
                    {new Date(event.at).toLocaleString()} · {t("pages.liveTeam.historyByPrefix")}{" "}
                    {event.by || t("pages.liveTeam.historyTheOwner")}
                  </span>
                </li>
              ))}
            </ul>
            <p className="text-xs text-muted-foreground mt-3">{t("pages.liveTeam.everyAddRoleChangeAndRemovalIsRecorded")}</p>
          </CardContent>
        </Card>
      )}

      <Dialog open={turningOff !== null} onOpenChange={(next) => !next && setTurningOff(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              {t("pages.liveTeam.turnOffTitle", { who: turningOff?.name || turningOff?.email })}
            </DialogTitle>
            <DialogDescription>{t("pages.liveTeam.turnOffDescription")}</DialogDescription>
          </DialogHeader>
          <ul className="list-disc ps-5 space-y-1.5 text-sm text-muted-foreground">
            {turningOff && offboardingLines(turningOff).map((line) => (
              <li key={line.key}>{formatOffboardingLine(line, t)}</li>
            ))}
          </ul>
          <DialogFooter>
            <Button variant="outline" onClick={() => setTurningOff(null)}>{t("shared.cancel")}</Button>
            <Button variant="destructive" onClick={() => {
              const member = turningOff!;
              setTurningOff(null);
              void act(
                member,
                "staff_set_active",
                { active: false },
                t("pages.liveTeam.toastNoAccess", { who: member.name || member.email }),
              );
            }}>{t("pages.liveTeam.turnOffAccess")}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={roleChange !== null} onOpenChange={(next) => !next && setRoleChange(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>
              {t("pages.liveTeam.changeRoleTitle", { role: roleChange ? roleLabel(roleChange.role, t) : "" })}
            </DialogTitle>
            <DialogDescription>
              {roleChange && t("pages.liveTeam.changeRoleDescription", {
                who: roleChange.member.name || roleChange.member.email,
                ability: roleDescription(roleChange.role, t),
              })}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRoleChange(null)}>{t("shared.cancel")}</Button>
            <Button onClick={() => {
              const change = roleChange!;
              setRoleChange(null);
              void act(
                change.member,
                "staff_set_role",
                { role: change.role },
                t("pages.liveTeam.toastNowRole", {
                  who: change.member.name || change.member.email,
                  role: roleLabel(change.role, t),
                }),
              );
            }}>{t("pages.liveTeam.changeRole")}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AddDialog open={open} onOpenChange={setOpen} onAdded={load} />
    </ManageLayout>
  );
}

function AddDialog({ open, onOpenChange, onAdded }: { open: boolean; onOpenChange: (open: boolean) => void; onAdded: () => void }) {
  const { t } = useTranslation("manage");
  const { toast } = useToast();
  const nameId = useId(); const emailId = useId(); const roleId = useId();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("teacher");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    if (!name.trim() || !/^\S+@\S+\.\S+$/.test(email.trim())) {
      setError(t("pages.liveTeam.invalidNameEmail"));
      return;
    }
    setSaving(true);
    const { data, error: apiError } = await api.invoke<{ emailed?: number }>("onboarding", {
      step: "staff_add", data: { staff: [{ name: name.trim(), email: email.trim(), role }] },
    });
    setSaving(false);
    if (apiError) { setError(apiError.message); return; }
    toast({
      title: t("pages.liveTeam.toastAdded", { name: name.trim() }),
      description: data?.emailed
        ? t("pages.liveTeam.toastInviteEmailed", { email: email.trim() })
        : t("pages.liveTeam.toastExistingAccount", { email: email.trim() }),
    });
    setName(""); setEmail(""); setRole("teacher");
    onOpenChange(false);
    onAdded();
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{t("pages.liveTeam.addTeamMember")}</DialogTitle>
          <DialogDescription>{t("pages.liveTeam.addDialogDescription")}</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4" noValidate>
          <div className="space-y-1.5">
            <Label htmlFor={nameId}>{t("pages.liveTeam.fullName")}</Label>
            <Input id={nameId} value={name} onChange={(e) => setName(e.target.value)} autoComplete="off" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor={emailId}>{t("pages.campaigns.email")}</Label>
            <Input id={emailId} type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="off" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor={roleId}>{t("pages.liveTeam.role")}</Label>
            <Select value={role} onValueChange={setRole}>
              <SelectTrigger id={roleId}><SelectValue /></SelectTrigger>
              <SelectContent>
                {TEAM_ROLE_IDS.map((value) => (
                  <SelectItem key={value} value={value}>{roleLabel(value, t)}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="text-xs text-muted-foreground">{roleDescription(role, t)}</p>
          </div>
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>{t("shared.cancel")}</Button>
            <Button type="submit" disabled={saving}>
              {saving && <Loader2 className="h-4 w-4 animate-spin me-2" />}{t("pages.liveTeam.sendInvite")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}