import { useState } from "react";
import { ManageLayout } from "@/components/manage/ManageLayout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useToast } from "@/hooks/use-toast";
import {
  ArrowLeft, Mail, Phone, Calendar, UserCheck, DollarSign, Clock, Flame,
  CreditCard, PauseCircle, XCircle, RefreshCw, Package, StickyNote, Shield,
  Plus, X, Gift, FileText, CheckCircle2, AlertCircle, Filter,
} from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";

// --- Mock Data ---
function buildMember(t: (key: string) => string) {
  return {
  id: "3", firstName: "Simone", lastName: "Pham",
  email: "simone.pham@example.com", phone: "+1 512-555-0103",
  joinedAt: "2023-08-10", tags: ["VIP", "Referred by Anjali"],
  membership: {
    type: "Unlimited Monthly", status: "active" as const, billing: "Monthly",
    price: 149, renewalDate: "2026-02-15", classesUsed: 14, classesAllowed: "Unlimited",
  },
  isPaused: false, totalClasses: 142, currentStreak: 12,
  lifetimeRevenue: 4280, lastVisit: "2 days ago",
  };
}

function buildClassPacks(t: (key: string) => string) {
  return [
  { id: "1", name: "10-Class Workshop Pack", remaining: 6, total: 10, expires: "2026-04-15" },
  { id: "2", name: "5-Class Intro Pack", remaining: 0, total: 5, expires: "2025-12-01" },
];
}

function buildPurchaseHistory(t: (key: string) => string) {
  return [
  { id: "1", date: "2026-02-01", item: "Unlimited Monthly Renewal", amount: 149, type: "membership" },
  { id: "2", date: "2026-01-10", item: "10-Class Workshop Pack", amount: 220, type: "pack" },
  { id: "3", date: "2026-01-01", item: "Unlimited Monthly Renewal", amount: 149, type: "membership" },
  { id: "4", date: "2025-12-01", item: "Unlimited Monthly Renewal", amount: 149, type: "membership" },
];
}

function buildBookings(t: (key: string) => string) {
  return [
  { id: "1", date: "2026-02-06", time: "7:00 AM", className: "Morning Vinyasa", teacher: "Camila Reyes", status: "confirmed" as const },
  { id: "2", date: "2026-02-04", time: "12:00 PM", className: "Power Yoga", teacher: "Tasha Greene", status: "confirmed" as const },
  { id: "3", date: "2026-02-02", time: "7:00 AM", className: "Morning Vinyasa", teacher: "Camila Reyes", status: "checked_in" as const },
  { id: "4", date: "2026-01-31", time: "6:00 PM", className: "Evening Vinyasa", teacher: "Camila Reyes", status: "checked_in" as const },
  { id: "5", date: "2026-01-29", time: "4:30 PM", className: "Yin Restore", teacher: "Mei Tanaka", status: "cancelled" as const },
  { id: "6", date: "2026-01-27", time: "7:00 AM", className: "Morning Vinyasa", teacher: "Camila Reyes", status: "checked_in" as const },
  { id: "7", date: "2026-01-25", time: "9:30 AM", className: "Gentle Flow", teacher: "Daniel Nguyen", status: "no_show" as const },
  { id: "8", date: "2026-01-22", time: "7:00 AM", className: "Morning Vinyasa", teacher: "Camila Reyes", status: "late_cancel" as const },
];
}

function buildTransactions(t: (key: string) => string) {
  return [
  { id: "1", date: "2026-02-01", description: t("pages.memberDetail.unlimitedMonthlyFeb2026"), amount: 149, status: "completed" as const },
  { id: "2", date: "2026-01-10", description: t("pages.memberDetail.s10ClassWorkshopPack"), amount: 220, status: "completed" as const },
  { id: "3", date: "2026-01-01", description: t("pages.memberDetail.unlimitedMonthlyJan2026"), amount: 149, status: "completed" as const },
  { id: "4", date: "2025-12-01", description: t("pages.memberDetail.unlimitedMonthlyDec2025"), amount: 149, status: "completed" as const },
  { id: "5", date: "2025-11-15", description: t("pages.memberDetail.lateCancellationFee"), amount: 15, status: "completed" as const },
  { id: "6", date: "2025-11-01", description: t("pages.memberDetail.unlimitedMonthlyNov2025"), amount: 149, status: "completed" as const },
  { id: "7", date: "2025-10-01", description: t("pages.memberDetail.unlimitedMonthlyOct2025"), amount: 149, status: "refunded" as const },
];
}

const paymentMethods = [
  { id: "1", type: "Visa", last4: "4242", expiry: "08/27", isDefault: true },
  { id: "2", type: "Mastercard", last4: "8888", expiry: "03/26", isDefault: false },
];

const statusStyles: Record<string, string> = {
  confirmed: "bg-primary/20 text-primary", checked_in: "bg-accent-sage/20 text-accent-sage",
  cancelled: "bg-muted text-muted-foreground", no_show: "bg-destructive/10 text-destructive",
  late_cancel: "bg-accent-gold/20 text-accent-gold", completed: "bg-accent-sage/20 text-accent-sage",
  failed: "bg-destructive/10 text-destructive", refunded: "bg-accent-gold/20 text-accent-gold",
  active: "bg-accent-sage/20 text-accent-sage", paused: "bg-accent-gold/20 text-accent-gold",
};
const statusLabel = (s: string) => s.replace("_", " ");
const fmtDate = (d: string, opts?: Intl.DateTimeFormatOptions) =>
  new Date(d).toLocaleDateString("en-US", opts ?? { month: "short", day: "numeric", year: "numeric" });

// --- Component ---
export default function MemberDetail() {
  const { t } = useTranslation("manage");
  const member = buildMember(t);
  const classPacks = buildClassPacks(t);
  const purchaseHistory = buildPurchaseHistory(t);
  const bookings = buildBookings(t);
  const transactions = buildTransactions(t);
  const { id: routeId } = useParams<{ id: string }>();
  const { toast } = useToast();
  const [pauseOpen, setPauseOpen] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);
  const [pauseReason, setPauseReason] = useState("");
  const [pauseDuration, setPauseDuration] = useState("");
  const [cancelReason, setCancelReason] = useState("");
  const [cancelTiming, setCancelTiming] = useState("end_of_period");
  const [isPaused, setIsPaused] = useState(member.isPaused);
  const [bookingFilter, setBookingFilter] = useState("all");
  const [notes, setNotes] = useState("Simone is a dedicated practitioner who prefers morning classes. Interested in teacher training program starting Q3. Has a mild shoulder injury, so avoid deep chaturangas.");
  const [memberTags, setMemberTags] = useState([...member.tags]);
  const [newTag, setNewTag] = useState("");
  const [waiverSigned, setWaiverSigned] = useState(true);

  const filteredBookings = bookingFilter === "all" ? bookings : bookings.filter((b) => b.status === bookingFilter);

  const handlePause = () => {
    if (!pauseDuration) return;
    setIsPaused(true); setPauseOpen(false); setPauseReason(""); setPauseDuration("");
    toast({ title: t("pages.memberDetail.membershipPaused"), description: `Paused for ${pauseDuration}. Will resume automatically.` });
  };
  const handleResume = () => {
    setIsPaused(false);
    toast({ title: t("pages.memberDetail.membershipResumed"), description: t("pages.memberDetail.membershipIsNowActiveAgain") });
  };
  const handleCancel = () => {
    setCancelOpen(false); setCancelReason("");
    toast({ title: t("pages.memberDetail.membershipCancelled"), description: cancelTiming === "immediate" ? "Cancelled immediately." : "Will cancel at end of billing period." });
  };
  const handleAddTag = () => {
    if (newTag.trim() && !memberTags.includes(newTag.trim())) {
      setMemberTags([...memberTags, newTag.trim()]); setNewTag("");
      toast({ title: t("pages.memberDetail.tagAdded") });
    }
  };
  const handleRemoveTag = (tag: string) => {
    setMemberTags(memberTags.filter((t) => t !== tag));
    toast({ title: t("pages.memberDetail.tagRemoved") });
  };

  return (
    <ManageLayout>
      <div className="space-y-6">
        {/* Back link */}
        <Link to="/manage/students" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft className="h-4 w-4" /> Back to Students
        </Link>

        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
          <div className="flex items-start gap-4">
            <Avatar className="h-16 w-16 shrink-0">
              <AvatarFallback className="bg-primary/10 text-foreground text-lg font-semibold">
                {member.firstName[0]}{member.lastName[0]}
              </AvatarFallback>
            </Avatar>
            <div className="space-y-1.5">
              <h1 className="text-2xl font-bold tracking-tight">{member.firstName} {member.lastName}</h1>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
                <span className="flex items-center gap-1.5"><Mail className="h-3.5 w-3.5" />{member.email}</span>
                <span className="flex items-center gap-1.5"><Phone className="h-3.5 w-3.5" />{member.phone}</span>
                <span className="flex items-center gap-1.5">
                  <Calendar className="h-3.5 w-3.5" />
                  Member since {fmtDate(member.joinedAt, { month: "long", year: "numeric" })}
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5 pt-0.5">
                {memberTags.map((tag) => <Badge key={tag} variant="outline" className="text-xs">{tag}</Badge>)}
              </div>
            </div>
          </div>
          <div className="flex gap-2 shrink-0">
            <Button variant="outline" size="sm" onClick={() => toast({ title: t("pages.memberDetail.emailOpened"), description: `Composing email to ${member.email}` })}>
              <Mail className="h-4 w-4 me-2" />{t("pages.campaigns.email")}</Button>
            <Button variant="outline" size="sm" onClick={() => toast({ title: t("pages.memberDetail.checkedIn"), description: `${member.firstName} checked in successfully.` })}>
              <UserCheck className="h-4 w-4 me-2" />Check In
            </Button>
            <Button variant="outline" size="sm" onClick={() => toast({ title: t("pages.memberDetail.noteAdded") })}>
              <StickyNote className="h-4 w-4 me-2" />Add Note
            </Button>
          </div>
        </div>

        {/* Overview Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardContent className="pt-5 pb-4 px-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">{t("pages.memberDetail.totalClasses")}</p>
                  <p className="text-2xl font-bold mt-1">{member.totalClasses}</p>
                </div>
                <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center">
                  <Calendar className="h-5 w-5 text-primary" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-5 pb-4 px-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">{t("pages.memberDetail.currentStreak")}</p>
                  <p className="text-2xl font-bold mt-1">{member.currentStreak} <span className="text-sm font-normal text-muted-foreground">{t("pages.memberDetail.weeks")}</span></p>
                </div>
                <div className="h-10 w-10 rounded-xl bg-accent-coral/20 flex items-center justify-center">
                  <Flame className="h-5 w-5 text-accent-coral" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-5 pb-4 px-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">{t("pages.memberDetail.lifetimeRevenue")}</p>
                  <p className="text-2xl font-bold mt-1">${member.lifetimeRevenue.toLocaleString()}</p>
                </div>
                <div className="h-10 w-10 rounded-xl bg-accent-gold/20 flex items-center justify-center">
                  <DollarSign className="h-5 w-5 text-accent-gold" />
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-5 pb-4 px-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">{t("pages.memberDetail.lastVisit")}</p>
                  <p className="text-2xl font-bold mt-1">{member.lastVisit}</p>
                </div>
                <div className="h-10 w-10 rounded-xl bg-accent-sage/20 flex items-center justify-center">
                  <Clock className="h-5 w-5 text-accent-sage" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* MemberSourceStrip waits for this page to load the routed member's
            real details (backlog W7-11): next to the fixture member it would
            show a real person's source under someone else's name. */}

        {/* Tabs */}
        <Tabs defaultValue="membership" className="space-y-6">
          <TabsList>
            <TabsTrigger value="membership">{t("pages.memberDetail.membership")}</TabsTrigger>
            <TabsTrigger value="bookings">{t("pages.attributionSources.bookings")}</TabsTrigger>
            <TabsTrigger value="notes">{t("pages.memberDetail.notes")}</TabsTrigger>
            <TabsTrigger value="billing">{t("pages.memberDetail.billing")}</TabsTrigger>
          </TabsList>

          {/* ======== MEMBERSHIP TAB ======== */}
          <TabsContent value="membership" className="space-y-6">
            <Card>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">{t("pages.memberDetail.currentMembership")}</CardTitle>
                  <Badge className={`text-xs capitalize ${statusStyles[isPaused ? "paused" : member.membership.status]}`}>
                    {isPaused ? "paused" : member.membership.status}
                  </Badge>
                </div>
                {isPaused && (
                  <CardDescription className="text-accent-gold">{t("pages.memberDetail.pausedSinceFeb42026ScheduledToResume")}</CardDescription>
                )}
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {[
                    { label: "Plan", val: member.membership.type },
                    { label: "Billing Cycle", val: member.membership.billing },
                    { label: "Price", val: `$${member.membership.price}/mo` },
                    { label: "Next Renewal", val: fmtDate(member.membership.renewalDate) },
                  ].map((f) => (
                    <div key={f.label}>
                      <p className="text-xs text-muted-foreground">{f.label}</p>
                      <p className="text-sm font-medium mt-0.5">{f.val}</p>
                    </div>
                  ))}
                </div>
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <p className="text-xs text-muted-foreground">{t("pages.memberDetail.classesThisCycle")}</p>
                    <p className="text-xs font-medium">{member.membership.classesUsed} / {member.membership.classesAllowed}</p>
                  </div>
                  <Progress value={70} className="h-2" />
                </div>
                <Separator />
                <div className="flex flex-wrap gap-2">
                  {isPaused ? (
                    <Button size="sm" onClick={handleResume}><RefreshCw className="h-4 w-4 me-2" />Resume Membership</Button>
                  ) : (
                    <Button variant="outline" size="sm" onClick={() => setPauseOpen(true)}><PauseCircle className="h-4 w-4 me-2" />Pause Membership</Button>
                  )}
                  <Button variant="outline" size="sm" onClick={() => setCancelOpen(true)}><XCircle className="h-4 w-4 me-2" />Cancel Membership</Button>
                  <Button variant="outline" size="sm" onClick={() => toast({ title: t("pages.memberDetail.changePlan"), description: t("pages.memberDetail.planSelectionWouldOpenHere") })}>
                    <RefreshCw className="h-4 w-4 me-2" />Change Plan
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Class Packs */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center gap-2"><Package className="h-5 w-5 text-muted-foreground" />{t("pages.financials.classPacks")}</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {classPacks.map((pack) => (
                  <div key={pack.id} className="p-3 rounded-xl bg-secondary/30 flex items-center justify-between">
                    <div className="space-y-1">
                      <p className="text-sm font-medium">{pack.name}</p>
                      <p className="text-xs text-muted-foreground">Expires {fmtDate(pack.expires)}</p>
                    </div>
                    <div className="text-end">
                      <p className="text-sm font-semibold">{pack.remaining}/{pack.total} <span className="text-xs font-normal text-muted-foreground">{t("pages.memberDetail.remaining")}</span></p>
                      <Badge className={`text-[10px] mt-0.5 ${pack.remaining > 0 ? "bg-accent-sage/20 text-accent-sage" : "bg-muted text-muted-foreground"}`}>
                        {pack.remaining > 0 ? "active" : "used up"}
                      </Badge>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Purchase History */}
            <Card>
              <CardHeader className="pb-3"><CardTitle className="text-lg">{t("pages.memberDetail.purchaseHistory")}</CardTitle></CardHeader>
              <CardContent className="p-0">
                <div className="hidden md:grid grid-cols-[1fr,2fr,1fr,1fr] gap-4 px-4 py-3 border-b border-border text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  <span>{t("pages.campaigns.date")}</span><span>{t("pages.memberDetail.item")}</span><span>{t("pages.financials.amount")}</span><span>{t("pages.campaigns.type")}</span>
                </div>
                {purchaseHistory.map((p) => (
                  <div key={p.id} className="grid md:grid-cols-[1fr,2fr,1fr,1fr] gap-4 px-4 py-3 border-b border-border last:border-0 items-center">
                    <p className="text-sm text-muted-foreground">{fmtDate(p.date, { month: "short", day: "numeric" })}</p>
                    <p className="text-sm font-medium">{p.item}</p>
                    <p className="text-sm font-semibold">${p.amount}</p>
                    <Badge variant="outline" className="text-[10px] w-fit capitalize">{p.type}</Badge>
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>

          {/* ======== BOOKINGS TAB ======== */}
          <TabsContent value="bookings" className="space-y-4">
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-muted-foreground" />
              <Select value={bookingFilter} onValueChange={setBookingFilter}>
                <SelectTrigger className="w-44 h-9"><SelectValue placeholder={t("pages.memberDetail.filterByStatus")} /></SelectTrigger>
                <SelectContent>
                  {["all", "confirmed", "checked_in", "cancelled", "no_show", "late_cancel"].map((v) => (
                    <SelectItem key={v} value={v}>{v === "all" ? "All Statuses" : statusLabel(v)}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Card>
              <CardContent className="p-0">
                <div className="hidden md:grid grid-cols-[1fr,1fr,2fr,1.5fr,1fr] gap-4 px-4 py-3 border-b border-border text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  <span>{t("pages.campaigns.date")}</span><span>{t("pages.campaigns.time")}</span><span>{t("pages.memberDetail.class")}</span><span>{t("pages.memberDetail.teacher")}</span><span>{t("pages.financials.status")}</span>
                </div>
                {filteredBookings.map((b) => (
                  <div key={b.id} className="grid md:grid-cols-[1fr,1fr,2fr,1.5fr,1fr] gap-4 px-4 py-3 border-b border-border last:border-0 items-center">
                    <p className="text-sm text-muted-foreground">{fmtDate(b.date, { month: "short", day: "numeric" })}</p>
                    <p className="text-sm">{b.time}</p>
                    <p className="text-sm font-medium">{b.className}</p>
                    <p className="text-sm text-muted-foreground">{b.teacher}</p>
                    <Badge className={`text-[10px] w-fit capitalize ${statusStyles[b.status]}`}>{statusLabel(b.status)}</Badge>
                  </div>
                ))}
                {filteredBookings.length === 0 && (
                  <p className="text-sm text-muted-foreground text-center py-8">{t("pages.memberDetail.noBookingsMatchThisFilter")}</p>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* ======== NOTES TAB ======== */}
          <TabsContent value="notes" className="space-y-6">
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center gap-2"><FileText className="h-5 w-5 text-muted-foreground" />Studio Notes</CardTitle>
                <CardDescription>{t("pages.memberDetail.privateNotesVisibleOnlyToStudioStaff")}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={5} placeholder={t("pages.memberDetail.addNotesAboutThisStudent")} />
                <Button size="sm" onClick={() => toast({ title: t("pages.memberDetail.notesSaved"), description: t("pages.memberDetail.studentNotesUpdatedSuccessfully") })}>Save Notes</Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3"><CardTitle className="text-lg">{t("pages.memberDetail.internalTags")}</CardTitle></CardHeader>
              <CardContent className="space-y-3">
                <div className="flex flex-wrap gap-2">
                  {memberTags.map((tag) => (
                    <Badge key={tag} variant="outline" className="text-xs flex items-center gap-1 pe-1">
                      {tag}
                      <button onClick={() => handleRemoveTag(tag)} className="ms-1 hover:text-destructive transition-colors"><X className="h-3 w-3" /></button>
                    </Badge>
                  ))}
                </div>
                <div className="flex gap-2">
                  <Input value={newTag} onChange={(e) => setNewTag(e.target.value)} placeholder={t("pages.memberDetail.addATag")} className="max-w-xs" onKeyDown={(e) => e.key === "Enter" && handleAddTag()} />
                  <Button size="sm" variant="outline" onClick={handleAddTag}><Plus className="h-4 w-4 me-1" />{t("shared.add")}</Button>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center gap-2"><Shield className="h-5 w-5 text-muted-foreground" />Waiver Status</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between p-3 rounded-xl bg-secondary/30">
                  <div className="flex items-center gap-2">
                    {waiverSigned ? <CheckCircle2 className="h-5 w-5 text-accent-sage" /> : <AlertCircle className="h-5 w-5 text-destructive" />}
                    <div>
                      <p className="text-sm font-medium">{waiverSigned ? "Liability Waiver Signed" : "Waiver Not Signed"}</p>
                      <p className="text-xs text-muted-foreground">{waiverSigned ? "Signed on Aug 10, 2023" : "Send a reminder to complete the waiver."}</p>
                    </div>
                  </div>
                  <Button variant="outline" size="sm" onClick={() => { setWaiverSigned(!waiverSigned); toast({ title: waiverSigned ? "Waiver marked as unsigned" : "Waiver marked as signed" }); }}>
                    {waiverSigned ? "Revoke" : "Mark Signed"}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* ======== BILLING TAB ======== */}
          <TabsContent value="billing" className="space-y-6">
            <Card>
              <CardHeader className="pb-3"><CardTitle className="text-lg">{t("pages.memberDetail.transactionHistory")}</CardTitle></CardHeader>
              <CardContent className="p-0">
                <div className="hidden md:grid grid-cols-[1fr,2fr,1fr,1fr] gap-4 px-4 py-3 border-b border-border text-xs font-medium text-muted-foreground uppercase tracking-wider">
                  <span>{t("pages.campaigns.date")}</span><span>{t("pages.audienceSegments.description")}</span><span>{t("pages.financials.amount")}</span><span>{t("pages.financials.status")}</span>
                </div>
                {transactions.map((tx) => (
                  <div key={tx.id} className="grid md:grid-cols-[1fr,2fr,1fr,1fr] gap-4 px-4 py-3 border-b border-border last:border-0 items-center">
                    <p className="text-sm text-muted-foreground">{fmtDate(tx.date)}</p>
                    <p className="text-sm font-medium">{tx.description}</p>
                    <p className="text-sm font-semibold">${tx.amount.toFixed(2)}</p>
                    <Badge className={`text-[10px] w-fit capitalize ${statusStyles[tx.status]}`}>{tx.status}</Badge>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">{t("pages.memberDetail.paymentMethods")}</CardTitle>
                  <Button variant="outline" size="sm" onClick={() => toast({ title: t("pages.memberDetail.addPaymentMethod"), description: t("pages.memberDetail.paymentFormWouldOpenHere") })}>
                    <Plus className="h-4 w-4 me-1" />{t("shared.add")}</Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-2">
                {paymentMethods.map((pm) => (
                  <div key={pm.id} className="flex items-center justify-between p-3 rounded-xl bg-secondary/30">
                    <div className="flex items-center gap-3">
                      <CreditCard className="h-5 w-5 text-muted-foreground" />
                      <div>
                        <p className="text-sm font-medium">{pm.type} ending in {pm.last4}</p>
                        <p className="text-xs text-muted-foreground">Expires {pm.expiry}</p>
                      </div>
                    </div>
                    {pm.isDefault && <Badge className="text-[10px] bg-primary/20 text-primary">Default</Badge>}
                  </div>
                ))}
              </CardContent>
            </Card>

            <div className="grid md:grid-cols-2 gap-4">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg flex items-center gap-2"><Gift className="h-5 w-5 text-muted-foreground" />Gift Card Balance</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-2xl font-bold">$25.00</p>
                  <p className="text-xs text-muted-foreground mt-1">{t("pages.memberDetail.fromGiftCardGc4829")}</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg flex items-center gap-2"><DollarSign className="h-5 w-5 text-muted-foreground" />Account Credit</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-2xl font-bold">$0.00</p>
                  <p className="text-xs text-muted-foreground mt-1">{t("pages.memberDetail.noCreditsOnFile")}</p>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>

      {/* ======== PAUSE DIALOG ======== */}
      <Dialog open={pauseOpen} onOpenChange={setPauseOpen}>
        <DialogContent className="sm:max-w-md rounded-2xl">
          <DialogHeader>
            <DialogTitle>Pause Membership</DialogTitle>
            <DialogDescription>
              Temporarily pause {member.firstName}'s {member.membership.type} membership. Billing will be suspended during the pause period.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>{t("pages.memberDetail.pauseDuration")}</Label>
              <Select value={pauseDuration} onValueChange={setPauseDuration}>
                <SelectTrigger><SelectValue placeholder={t("pages.memberDetail.selectDuration")} /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="1 week">{t("pages.memberDetail.s1Week")}</SelectItem>
                  <SelectItem value="2 weeks">{t("pages.memberDetail.s2Weeks")}</SelectItem>
                  <SelectItem value="1 month">{t("pages.memberDetail.s1Month")}</SelectItem>
                  <SelectItem value="2 months">{t("pages.memberDetail.s2Months")}</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {pauseDuration && (
              <div className="p-3 rounded-xl bg-secondary/50 text-sm">
                <p className="text-muted-foreground">{t("pages.memberDetail.scheduledResumeDate")}</p>
                <p className="font-medium mt-0.5">
                  {new Date(Date.now() + (pauseDuration === "1 week" ? 7 : pauseDuration === "2 weeks" ? 14 : pauseDuration === "1 month" ? 30 : 60) * 86400000)
                    .toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}
                </p>
              </div>
            )}
            <div className="space-y-2">
              <Label>{t("pages.memberDetail.reasonOptional")}</Label>
              <Textarea value={pauseReason} onChange={(e) => setPauseReason(e.target.value)} placeholder={t("pages.memberDetail.travelInjuryPersonalReasons")} rows={3} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setPauseOpen(false)}>{t("shared.cancel")}</Button>
            <Button onClick={handlePause} disabled={!pauseDuration}><PauseCircle className="h-4 w-4 me-2" />Pause Membership</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ======== CANCEL DIALOG ======== */}
      <Dialog open={cancelOpen} onOpenChange={setCancelOpen}>
        <DialogContent className="sm:max-w-md rounded-2xl">
          <DialogHeader>
            <DialogTitle>Cancel Membership</DialogTitle>
            <DialogDescription>
              Cancel {member.firstName}'s {member.membership.type} membership. This action can be reversed by creating a new membership.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>{t("pages.memberDetail.effectiveDate")}</Label>
              <Select value={cancelTiming} onValueChange={setCancelTiming}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="end_of_period">{t("pages.memberDetail.endOfCurrentBillingPeriodFeb152026")}</SelectItem>
                  <SelectItem value="immediate">{t("pages.memberDetail.immediately")}</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {cancelTiming === "immediate" && (
              <div className="p-3 rounded-xl bg-destructive/10 border border-destructive/20 text-sm">
                <div className="flex items-center gap-2 text-destructive font-medium">
                  <AlertCircle className="h-4 w-4" />Early cancellation fee: $25.00
                </div>
                <p className="text-muted-foreground mt-1">{t("pages.memberDetail.cancellingBeforeTheEndOfTheBillingPeriod")}</p>
              </div>
            )}
            <div className="space-y-2">
              <Label>{t("pages.inventory.reason")}</Label>
              <Textarea value={cancelReason} onChange={(e) => setCancelReason(e.target.value)} placeholder={t("pages.memberDetail.whyIsThisMembershipBeingCancelled")} rows={3} />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCancelOpen(false)}>Keep Membership</Button>
            <Button variant="destructive" onClick={handleCancel}><XCircle className="h-4 w-4 me-2" />Confirm Cancellation</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </ManageLayout>
  );
}
