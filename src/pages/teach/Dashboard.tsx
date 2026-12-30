import { useAuth } from "@/contexts/AuthContext";
import { TeachingClasses } from "@/components/teach/TeachingClasses";
import { useState } from "react";
import { TeachLayout } from "@/components/teach/TeachLayout";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Calendar,
  DollarSign,
  Repeat2,
  Clock,
  ArrowRight,
  Users,
  Heart,
  ChevronRight,
  ClipboardCheck,
  Video,
  Wifi,
  Search,
  UserCheck,
} from "lucide-react";
import type { DeliveryMode } from "@/types/database";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { useLocale } from "@/contexts/LocaleContext";

// Mock data for instructor dashboard
interface UpcomingClass {
  id: string;
  name: string;
  date: string;
  time: string;
  room: string;
  booked: number;
  capacity: number;
  isToday: boolean;
  deliveryMode?: DeliveryMode;
  isStartingSoon?: boolean;
  checkedIn?: number;
}

interface BookedStudent {
  id: string;
  name: string;
  avatar?: string;
  membershipType: string;
  checkedIn: boolean;
}

const upcomingClasses: UpcomingClass[] = [
  {
    id: "1",
    name: "Morning Vinyasa",
    date: "Today",
    time: "7:00 AM",
    room: "Main Studio",
    booked: 22,
    capacity: 25,
    isToday: true,
    deliveryMode: "hybrid",
    isStartingSoon: true,
    checkedIn: 18,
  },
  {
    id: "2",
    name: "Evening Vinyasa",
    date: "Today",
    time: "6:00 PM",
    room: "Main Studio",
    booked: 18,
    capacity: 25,
    isToday: true,
  },
  {
    id: "3",
    name: "Morning Vinyasa",
    date: "Wednesday",
    time: "7:00 AM",
    room: "Main Studio",
    booked: 19,
    capacity: 25,
    isToday: false,
    deliveryMode: "hybrid",
  },
  {
    id: "4",
    name: "Virtual Flow",
    date: "Wednesday",
    time: "6:00 PM",
    room: "Online",
    booked: 35,
    capacity: 50,
    isToday: false,
    deliveryMode: "virtual",
  },
  {
    id: "5",
    name: "Community Flow",
    date: "Saturday",
    time: "11:00 AM",
    room: "Main Studio",
    booked: 20,
    capacity: 25,
    isToday: false,
  },
];

// Mock students for check-in
const mockStudents: Record<string, BookedStudent[]> = {
  "1": [
    { id: "s1", name: "Caleb Mendoza", membershipType: "Unlimited", checkedIn: true },
    { id: "s2", name: "Margot Jensen", membershipType: "Unlimited", checkedIn: true },
    { id: "s3", name: "Colleen Bui", membershipType: "10-Pack", checkedIn: true },
    { id: "s4", name: "Mateo Salazar", membershipType: "Unlimited", checkedIn: true },
    { id: "s5", name: "Hector Gutierrez", membershipType: "Drop-in", checkedIn: true },
    { id: "s6", name: "Diego Okonkwo", membershipType: "Unlimited", checkedIn: true },
    { id: "s7", name: "Jamal Iyer", membershipType: "Unlimited", checkedIn: true },
    { id: "s8", name: "Ravi Petrov", membershipType: "10-Pack", checkedIn: true },
    { id: "s9", name: "Imani Moss", membershipType: "Unlimited", checkedIn: true },
    { id: "s10", name: "Renee Washington", membershipType: "Drop-in", checkedIn: true },
    { id: "s11", name: "Kristen Kowalski", membershipType: "Unlimited", checkedIn: true },
    { id: "s12", name: "Shannon Jaramillo", membershipType: "10-Pack", checkedIn: true },
    { id: "s13", name: "Desmond Abbott", membershipType: "Unlimited", checkedIn: true },
    { id: "s14", name: "Linh Nakamura", membershipType: "Unlimited", checkedIn: true },
    { id: "s15", name: "Nadia Villarreal", membershipType: "Unlimited", checkedIn: true },
    { id: "s16", name: "Simone Oyelaran", membershipType: "Drop-in", checkedIn: true },
    { id: "s17", name: "Kiara Hsu", membershipType: "Unlimited", checkedIn: true },
    { id: "s18", name: "Bea Lozano", membershipType: "10-Pack", checkedIn: true },
    { id: "s19", name: "Talia Thibodeaux", membershipType: "Unlimited", checkedIn: false },
    { id: "s20", name: "Wes Gallo", membershipType: "Unlimited", checkedIn: false },
    { id: "s21", name: "Freya Ibarra", membershipType: "10-Pack", checkedIn: false },
    { id: "s22", name: "Leila Ellison", membershipType: "Drop-in", checkedIn: false },
  ],
  "2": [
    { id: "s30", name: "Sakura Pham", membershipType: "Unlimited", checkedIn: false },
    { id: "s31", name: "Tobias Sato", membershipType: "10-Pack", checkedIn: false },
    { id: "s32", name: "Meredith Quintero", membershipType: "Unlimited", checkedIn: false },
    { id: "s33", name: "Joanna Cardenas", membershipType: "Unlimited", checkedIn: false },
    { id: "s34", name: "Divya Cardenas", membershipType: "Drop-in", checkedIn: false },
    { id: "s35", name: "Dani Rocha", membershipType: "Unlimited", checkedIn: false },
    { id: "s36", name: "Daniela Farouk", membershipType: "10-Pack", checkedIn: false },
    { id: "s37", name: "Rafael Dominguez", membershipType: "Unlimited", checkedIn: false },
    { id: "s38", name: "Ingrid Hartley", membershipType: "Unlimited", checkedIn: false },
    { id: "s39", name: "Rhea Lindgren", membershipType: "Drop-in", checkedIn: false },
    { id: "s40", name: "Alana Becker", membershipType: "Unlimited", checkedIn: false },
    { id: "s41", name: "Hollis Ramaswamy", membershipType: "10-Pack", checkedIn: false },
    { id: "s42", name: "Felix Novak", membershipType: "Unlimited", checkedIn: false },
    { id: "s43", name: "Minh Sorensen", membershipType: "Unlimited", checkedIn: false },
    { id: "s44", name: "Elliot Kim", membershipType: "10-Pack", checkedIn: false },
    { id: "s45", name: "Jiwoo Alvarez", membershipType: "Drop-in", checkedIn: false },
    { id: "s46", name: "Nate Tran", membershipType: "Unlimited", checkedIn: false },
    { id: "s47", name: "Kenji Delacroix", membershipType: "Unlimited", checkedIn: false },
  ],
};

const pendingSubRequests = [
  {
    id: "1",
    className: "Morning Vinyasa",
    date: "Feb 12",
    time: "7:00 AM",
    status: "pending",
    requestedAt: "2 days ago",
  },
];

const openSubOpportunities = [
  {
    id: "1",
    className: "Gentle Flow",
    teacher: "Daniel Nguyen",
    date: "Feb 10",
    time: "9:30 AM",
    pay: 75,
  },
  {
    id: "2",
    className: "Yin Restore",
    teacher: "Mei Tanaka",
    date: "Feb 14",
    time: "4:30 PM",
    pay: 65,
  },
];

const earningsSummary = {
  total: 1850,
  basePay: 1650,
  tips: 145,
  subs: 55,
  classesThisPeriod: 22,
  periodStart: "Jan 16",
  periodEnd: "Jan 31",
};

// Studio setting: tips enabled (in production this would come from studio settings)
const TIPS_ENABLED = false;

function DemoTeachDashboard() {

  const { t } = useTranslation("common");
  const { formatDate } = useLocale();
  const { toast } = useToast();

  const demoDate = (value: string) => {
    if (value === "Today") return t("pages.teach.demo.today");
    if (value === "Wednesday") return t("pages.teach.demo.wednesday");
    if (value === "Saturday") return t("pages.teach.demo.saturday");
    if (value === "Yesterday") return t("pages.teach.demo.yesterday");
    if (value === "Feb 10") return t("pages.teach.demo.feb10");
    if (value === "Feb 12") return t("pages.teach.demo.feb12");
    if (value === "Feb 14") return t("pages.teach.demo.feb14");
    if (value === "Jan 16") return t("pages.teach.demo.jan16");
    if (value === "Jan 31") return t("pages.teach.demo.jan31");
    if (value === "Jan 28") return t("pages.teach.demo.jan28");
    return value;
  };
  const demoRoom = (value: string) => {
    if (value === "Main Studio") return t("pages.teach.demo.mainStudio");
    if (value === "Online") return t("pages.teach.demo.online");
    return value;
  };
  const demoMembership = (value: string) => {
    if (value === "Unlimited") return t("pages.teach.demo.unlimited");
    if (value === "10-Pack") return t("pages.teach.demo.tenPack");
    if (value === "Drop-in") return t("pages.teach.demo.dropIn");
    return value;
  };
  const [checkInClassId, setCheckInClassId] = useState<string | null>(null);
  const [students, setStudents] = useState<Record<string, BookedStudent[]>>(mockStudents);
  const [searchQuery, setSearchQuery] = useState("");

  const checkInClass = upcomingClasses.find((c) => c.id === checkInClassId);
  const classStudents = checkInClassId ? (students[checkInClassId] ?? []) : [];
  const filteredStudents = classStudents.filter((s) =>
    s.name.toLowerCase().includes(searchQuery.toLowerCase())
  );
  const checkedInCount = classStudents.filter((s) => s.checkedIn).length;

  const toggleStudentCheckIn = (studentId: string) => {
    if (!checkInClassId) return;
    setStudents((prev) => ({
      ...prev,
      [checkInClassId]: (prev[checkInClassId] ?? []).map((s) =>
        s.id === studentId ? { ...s, checkedIn: !s.checkedIn } : s
      ),
    }));
  };

  const checkInAll = () => {
    if (!checkInClassId) return;
    setStudents((prev) => ({
      ...prev,
      [checkInClassId]: (prev[checkInClassId] ?? []).map((s) => ({ ...s, checkedIn: true })),
    }));
    toast({ title: t("pages.teach.dashboard.allStudentsCheckedIn") });
  };

  return (
    <TeachLayout>
      <div className="space-y-6">
        {/* Page Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">{t("teachNav.dashboard")}</h1>
            <p className="text-sm text-muted-foreground mt-1">
              {formatDate(new Date(), { weekday: "long", month: "long", day: "numeric" })}
            </p>
          </div>
        </div>

        {/* Today's Classes - Prominent on mobile for check-in */}
        {upcomingClasses.filter(c => c.isToday).length > 0 && (
          <Card className="border-foreground/15 bg-accent/10">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg flex items-center gap-2">
                <ClipboardCheck className="h-5 w-5 text-foreground" />
                {t("pages.teach.dashboard.todaysClasses")}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {upcomingClasses.filter(c => c.isToday).map((cls) => {
                const clsStudents = students[cls.id] ?? [];
                const clsCheckedIn = clsStudents.filter((s) => s.checkedIn).length;
                return (
                  <div
                    key={cls.id}
                    className={`p-4 rounded-xl border transition-colors ${
                      cls.isStartingSoon
                        ? 'bg-accent/20 border-foreground/15 shadow-sm'
                        : 'bg-card border-border'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <span className="text-lg font-bold">{cls.time}</span>
                        {cls.isStartingSoon && (
                          <Badge className="bg-accent text-accent-foreground text-[10px] animate-pulse">
                            {t("pages.teach.dashboard.startingSoon")}
                          </Badge>
                        )}
                      </div>
                      <div className="flex items-center gap-1 text-sm text-muted-foreground">
                        <Users className="h-4 w-4" />
                        <span>{t("pages.teach.dashboard.checkedInCount", { checkedIn: clsCheckedIn, booked: cls.booked })}</span>
                      </div>
                    </div>
                    <p className="font-medium">{cls.name}</p>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground mt-1">
                      <span>{demoRoom(cls.room)}</span>
                      {cls.deliveryMode === 'hybrid' && (
                        <span className="flex items-center gap-1 text-foreground">
                          <Wifi className="h-3 w-3" /> {t("pages.teach.dashboard.plusOnline")}
                        </span>
                      )}
                      {cls.deliveryMode === 'virtual' && (
                        <span className="flex items-center gap-1 text-info">
                          <Video className="h-3 w-3" />{t("deliveryMode.virtual")}</span>
                      )}
                    </div>
                    <div className="flex gap-2 mt-3">
                      <Button
                        size="sm"
                        className="flex-1"
                        onClick={() => {
                          setCheckInClassId(cls.id);
                          setSearchQuery("");
                        }}
                      >
                        <ClipboardCheck className="h-4 w-4 me-2" />
                        {t("pages.teach.dashboard.checkInStudents", { checkedIn: clsCheckedIn, booked: cls.booked })}
                      </Button>
                      {(cls.deliveryMode === 'virtual' || cls.deliveryMode === 'hybrid') && (
                        <Button size="sm" variant="outline" onClick={() => toast({ title: t("pages.teach.dashboard.streamStarting"), description: t("pages.teach.dashboard.virtualClassStreamIsBeingPrepared") })}>
                          <Video className="h-4 w-4 me-2" />
                          {t("pages.teach.dashboard.startStream")}
                        </Button>
                      )}
                    </div>
                  </div>
                );
              })}
            </CardContent>
          </Card>
        )}

        {/* Check-in Dialog */}
        <Dialog open={!!checkInClassId} onOpenChange={(open) => { if (!open) setCheckInClassId(null); }}>
          <DialogContent className="max-w-lg max-h-[80vh] flex flex-col">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <ClipboardCheck className="h-5 w-5 text-foreground" />
                {t("pages.teach.dashboard.checkInTitle", { name: checkInClass?.name ?? "" })}
              </DialogTitle>
              <p className="text-sm text-muted-foreground">
                {t("pages.teach.dashboard.checkInMeta", { time: checkInClass?.time ?? "", room: demoRoom(checkInClass?.room ?? ""), checkedIn: checkedInCount, total: classStudents.length })}
              </p>
            </DialogHeader>

            <div className="flex items-center gap-2 mt-2">
              <div className="relative flex-1">
                <Search className="absolute start-2.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder={t("pages.teach.dashboard.searchStudents")}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="ps-9 h-9"
                />
              </div>
              <Button variant="outline" size="sm" onClick={checkInAll}>
                <UserCheck className="h-4 w-4 me-1" />{t("pages.teach.dashboard.checkInAll")}</Button>
            </div>

            <div className="flex-1 overflow-y-auto mt-3 space-y-1 min-h-0">
              {filteredStudents.map((student) => (
                <button
                  key={student.id}
                  onClick={() => toggleStudentCheckIn(student.id)}
                  className={`w-full flex items-center gap-3 p-2.5 rounded-lg transition-colors text-start ${
                    student.checkedIn
                      ? "bg-accent-mint/10 border border-accent-mint/40"
                      : "bg-secondary/30 hover:bg-secondary/60 border border-transparent"
                  }`}
                >
                  <Checkbox
                    checked={student.checkedIn}
                    className="pointer-events-none"
                  />
                  <Avatar className="h-8 w-8">
                    <AvatarFallback className="text-[10px] font-medium">
                      {student.name.split(" ").map((n) => n[0]).join("")}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{student.name}</p>
                    <p className="text-[10px] text-muted-foreground">{demoMembership(student.membershipType)}</p>
                  </div>
                  {student.checkedIn && (
                    <Badge className="text-[10px] bg-accent-mint/30 text-foreground border-0 shrink-0">
                      {t("pages.teach.dashboard.checkedInBadge")}
                    </Badge>
                  )}
                </button>
              ))}
              {filteredStudents.length === 0 && (
                <p className="text-sm text-muted-foreground text-center py-4">{t("pages.teach.dashboard.noStudentsMatchYourSearch")}</p>
              )}
            </div>
          </DialogContent>
        </Dialog>

        {/* Quick Actions - Desktop */}
        <div className="hidden sm:flex flex-wrap gap-2">
          <Button variant="outline" size="sm" asChild>
            <Link to="/teach/schedule">
              <Calendar className="h-4 w-4 me-2" />
              {t("pages.teach.dashboard.viewSchedule")}
            </Link>
          </Button>
          <Button variant="outline" size="sm" asChild>
            <Link to="/teach/subs">
              <Repeat2 className="h-4 w-4 me-2" />
              {t("pages.teach.dashboard.requestSub")}
            </Link>
          </Button>
          <Button variant="outline" size="sm" asChild>
            <Link to="/teach/earnings">
              <DollarSign className="h-4 w-4 me-2" />
              {t("pages.teach.dashboard.viewEarnings")}
            </Link>
          </Button>
        </div>

        {/* Mobile Quick Actions */}
        <div className="grid grid-cols-3 gap-2 sm:hidden">
          <Link
            to="/teach/schedule"
            className="flex flex-col items-center gap-1.5 p-3 rounded-xl bg-primary/10 hover:bg-primary/20 transition-colors"
          >
            <Calendar className="h-5 w-5 text-primary" />
            <span className="text-[10px] font-medium">{t("nav.schedule")}</span>
          </Link>
          <Link
            to="/teach/subs"
            className="flex flex-col items-center gap-1.5 p-3 rounded-xl bg-accent-gold/10 hover:bg-accent-gold/20 transition-colors"
          >
            <Repeat2 className="h-5 w-5 text-accent-gold" />
            <span className="text-[10px] font-medium">{t("teachNav.subs")}</span>
          </Link>
          <Link
            to="/teach/earnings"
            className="flex flex-col items-center gap-1.5 p-3 rounded-xl bg-accent-mint/15 hover:bg-accent-mint/30 transition-colors"
          >
            <DollarSign className="h-5 w-5 text-foreground" />
            <span className="text-[10px] font-medium">{t("demo.pages.teach_earnings.title")}</span>
          </Link>
        </div>

        {/* Key Metrics */}
        <div className={`grid grid-cols-2 ${TIPS_ENABLED ? 'lg:grid-cols-4' : 'lg:grid-cols-3'} gap-4`}>
          <Card>
            <CardContent className="pt-5 pb-4 px-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">{t("pages.teach.dashboard.classesThisWeek")}</p>
                  <p className="text-2xl font-bold mt-1">5</p>
                </div>
                <div className="h-10 w-10 rounded-xl bg-primary/10 flex items-center justify-center">
                  <Calendar className="h-5 w-5 text-primary" />
                </div>
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                {t("pages.teach.dashboard.todayCount", { count: upcomingClasses.filter((c) => c.isToday).length })}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-5 pb-4 px-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">{t("pages.teach.dashboard.periodEarnings")}</p>
                  <p className="text-2xl font-bold mt-1">
                    ${earningsSummary.total.toLocaleString()}
                  </p>
                </div>
                <div className="h-10 w-10 rounded-xl bg-accent-mint/30 flex items-center justify-center">
                  <DollarSign className="h-5 w-5 text-foreground" />
                </div>
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                {t("pages.teach.dashboard.classesCount", { count: earningsSummary.classesThisPeriod })}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-5 pb-4 px-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">{t("pages.teach.dashboard.openSubOpps")}</p>
                  <p className="text-2xl font-bold mt-1">
                    {openSubOpportunities.length}
                  </p>
                </div>
                <div className="h-10 w-10 rounded-xl bg-accent-gold/20 flex items-center justify-center">
                  <Repeat2 className="h-5 w-5 text-accent-gold" />
                </div>
              </div>
              <p className="text-xs text-accent-gold mt-2">{t("pages.teach.dashboard.availableToClaim")}</p>
            </CardContent>
          </Card>

          {TIPS_ENABLED && (
            <Card>
              <CardContent className="pt-5 pb-4 px-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">{t("pages.teach.dashboard.tipsThisPeriod")}</p>
                    <p className="text-2xl font-bold mt-1">
                      ${earningsSummary.tips}
                    </p>
                  </div>
                  <div className="h-10 w-10 rounded-xl bg-accent-coral/20 flex items-center justify-center">
                    <Heart className="h-5 w-5 text-accent-coral" />
                  </div>
                </div>
                <p className="text-xs text-muted-foreground mt-2">{t("pages.teach.dashboard.s3TipsReceived")}</p>
              </CardContent>
            </Card>
          )}
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          {/* Upcoming Classes */}
          <div className="lg:col-span-2 space-y-4">
            <Card>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">{t("pages.instructorDetail.upcomingClasses")}</CardTitle>
                  <Button variant="ghost" size="sm" asChild>
                    <Link to="/teach/schedule" className="text-xs">
                      {t("pages.teach.dashboard.viewFullSchedule")} <ArrowRight className="h-3 w-3 ms-1" />
                    </Link>
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-2">
                {upcomingClasses.map((cls) => (
                  <div
                    key={cls.id}
                    className={`flex items-center justify-between p-3 rounded-xl transition-colors ${
                      cls.isToday
                        ? "bg-accent/20 border border-foreground/10"
                        : "bg-secondary/50 hover:bg-secondary"
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="text-center shrink-0 w-20">
                        <p className="text-xs text-muted-foreground">{demoDate(cls.date)}</p>
                        <p className="text-sm font-semibold">{cls.time}</p>
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium truncate">{cls.name}</p>
                        <p className="text-xs text-muted-foreground">{demoRoom(cls.room)}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Users className="h-3 w-3" />
                        <span>
                          {cls.booked}/{cls.capacity}
                        </span>
                      </div>
                      {cls.isToday && (
                        <Badge className="text-[10px] bg-accent text-accent-foreground border-0">
                          {t("pages.teach.demo.today")}
                        </Badge>
                      )}
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Recent Tips - only show if tips enabled */}
            {TIPS_ENABLED && (
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Heart className="h-4 w-4 text-accent-coral" />
                    {t("pages.teach.dashboard.recentTips")}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  {[
                    { id: "1", from: t("pages.teach.demo.anonymous"), amount: 20, className: "Morning Vinyasa", date: t("pages.teach.demo.today") },
                    { id: "2", from: "Wren S.", amount: 15, className: "Evening Vinyasa", date: t("pages.teach.demo.yesterday") },
                    { id: "3", from: "Caleb D.", amount: 10, className: "Community Flow", date: t("pages.teach.demo.jan28") },
                  ].map((tip) => (
                    <div
                      key={tip.id}
                      className="flex items-center justify-between p-3 rounded-xl bg-secondary/30"
                    >
                      <div>
                        <p className="text-sm font-medium">{tip.from}</p>
                        <p className="text-xs text-muted-foreground">
                          {tip.className} - {tip.date}
                        </p>
                      </div>
                      <span className="text-sm font-semibold text-foreground">
                        +${tip.amount}
                      </span>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            {/* Pending Sub Requests */}
            {pendingSubRequests.length > 0 && (
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Clock className="h-4 w-4 text-accent-gold" />
                    {t("pages.teach.dashboard.pendingSubRequests")}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  {pendingSubRequests.map((req) => (
                    <div
                      key={req.id}
                      className="p-3 rounded-xl border border-accent-gold/30 bg-accent-gold/5"
                    >
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-medium">{req.className}</p>
                        <Badge
                          variant="outline"
                          className="text-[10px] border-accent-gold/50 text-accent-gold"
                        >{t("status.pending")}</Badge>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">
                        {t("pages.teach.dashboard.dateAtTime", { date: demoDate(req.date), time: req.time })}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {t("pages.teach.dashboard.requestedWhen", { when: t("pages.teach.demo.twoDaysAgo") })}
                      </p>
                    </div>
                  ))}
                  <Button
                    variant="ghost"
                    size="sm"
                    className="w-full mt-2"
                    asChild
                  >
                    <Link to="/teach/subs">
                      {t("pages.teach.dashboard.manageRequests")} <ChevronRight className="h-3 w-3 ms-1" />
                    </Link>
                  </Button>
                </CardContent>
              </Card>
            )}

            {/* Open Sub Opportunities */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Repeat2 className="h-4 w-4 text-primary" />
                  {t("pages.teach.dashboard.subOpportunities")}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {openSubOpportunities.map((opp) => (
                  <div
                    key={opp.id}
                    className="p-3 rounded-xl bg-secondary/50 hover:bg-secondary transition-colors cursor-pointer"
                  >
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium">{opp.className}</p>
                      <span className="text-xs font-semibold text-foreground">
                        ${opp.pay}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1">
                      {t("pages.teach.dashboard.forTeacher", { teacher: opp.teacher })}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {t("pages.teach.dashboard.dateAtTime", { date: demoDate(opp.date), time: opp.time })}
                    </p>
                  </div>
                ))}
                <Button
                  variant="ghost"
                  size="sm"
                  className="w-full mt-2"
                  asChild
                >
                  <Link to="/teach/subs">
                    {t("pages.teach.dashboard.viewAll")} <ChevronRight className="h-3 w-3 ms-1" />
                  </Link>
                </Button>
              </CardContent>
            </Card>

            {/* Earnings Summary */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-lg">{t("pages.teach.dashboard.currentPeriod")}</CardTitle>
                <p className="text-xs text-muted-foreground">
                  {demoDate(earningsSummary.periodStart)} – {demoDate(earningsSummary.periodEnd)}
                </p>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">{t("pages.teach.dashboard.basePay")}</span>
                  <span className="text-sm font-medium">
                    ${earningsSummary.basePay.toLocaleString()}
                  </span>
                </div>
                {TIPS_ENABLED && (
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">{t("pages.teach.dashboard.tips")}</span>
                    <span className="text-sm font-medium">
                      ${earningsSummary.tips}
                    </span>
                  </div>
                )}
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">{t("pages.teach.dashboard.subClasses")}</span>
                  <span className="text-sm font-medium">
                    ${earningsSummary.subs}
                  </span>
                </div>
                <div className="pt-3 border-t border-border">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold">{t("pages.teach.dashboard.total")}</span>
                    <span className="text-lg font-bold">
                      ${(TIPS_ENABLED ? earningsSummary.total : earningsSummary.total - earningsSummary.tips).toLocaleString()}
                    </span>
                  </div>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full mt-2"
                  asChild
                >
                  <Link to="/teach/earnings">
                    {t("pages.teach.dashboard.viewDetails")} <ChevronRight className="h-3 w-3 ms-1" />
                  </Link>
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </TeachLayout>
  );
}

export default function TeachDashboard() {

  const { t } = useTranslation("common");
  const { isDemoMode } = useAuth();
  return isDemoMode ? <DemoTeachDashboard /> : <TeachingClasses title={t("pages.teach.dashboard.teachingDashboard")} />;
}
