import { useState } from "react";
import { ManageLayout } from "@/components/manage/ManageLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DollarSign,
  Users,
  Calendar,
  TrendingUp,
  TrendingDown,
  Download,
  ArrowRight,
  Clock,
  UserCheck,
  UserMinus,
  CreditCard,
  Repeat,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useTranslation } from "react-i18next";

export default function ReportsManage() {

  const { t } = useTranslation("manage");
  const { toast } = useToast();
  const [period, setPeriod] = useState("this_month");

  return (
    <ManageLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">{t("nav.reports")}</h1>
            <p className="text-sm text-muted-foreground mt-1">{t("pages.reports.studioPerformanceAndAnalytics")}</p>
          </div>
          <div className="flex items-center gap-2">
            <Select value={period} onValueChange={setPeriod}>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="this_week">{t("pages.analyticsHub.thisWeek")}</SelectItem>
                <SelectItem value="this_month">{t("pages.analyticsHub.thisMonth")}</SelectItem>
                <SelectItem value="last_month">{t("pages.analyticsHub.lastMonth")}</SelectItem>
                <SelectItem value="this_quarter">{t("pages.analyticsHub.thisQuarter")}</SelectItem>
                <SelectItem value="this_year">{t("pages.analyticsHub.thisYear")}</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" size="sm" onClick={() => toast({ title: t("pages.auditLogs.exported"), description: t("pages.reports.reportDataExportedToCsv") })}>
              <Download className="h-4 w-4 me-2" />{t("shared.export")}</Button>
          </div>
        </div>

        {/* Revenue Overview */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardContent className="pt-5 pb-4 px-4">
              <div className="flex items-center justify-between">
                <DollarSign className="h-5 w-5 text-accent-gold" />
                <Badge className="text-[10px] bg-accent-sage/20 text-accent-sage">
                  <TrendingUp className="h-3 w-3 me-1" /> +8%
                </Badge>
              </div>
              <p className="text-2xl font-bold mt-2">$18,420</p>
              <p className="text-xs text-muted-foreground">{t("pages.financialAnalytics.totalRevenue")}</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-5 pb-4 px-4">
              <div className="flex items-center justify-between">
                <Repeat className="h-5 w-5 text-primary" />
                <Badge className="text-[10px] bg-accent-sage/20 text-accent-sage">
                  <TrendingUp className="h-3 w-3 me-1" /> +3%
                </Badge>
              </div>
              <p className="text-2xl font-bold mt-2">$14,100</p>
              <p className="text-xs text-muted-foreground">{t("pages.reports.recurringRevenue")}</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-5 pb-4 px-4">
              <div className="flex items-center justify-between">
                <CreditCard className="h-5 w-5 text-accent-coral" />
                <Badge className="text-[10px] bg-accent-sage/20 text-accent-sage">
                  <TrendingUp className="h-3 w-3 me-1" /> +12%
                </Badge>
              </div>
              <p className="text-2xl font-bold mt-2">$3,200</p>
              <p className="text-xs text-muted-foreground">{t("pages.reports.packSales")}</p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-5 pb-4 px-4">
              <div className="flex items-center justify-between">
                <DollarSign className="h-5 w-5 text-muted-foreground" />
                <Badge className="text-[10px] bg-destructive/10 text-destructive">
                  <TrendingDown className="h-3 w-3 me-1" /> -2%
                </Badge>
              </div>
              <p className="text-2xl font-bold mt-2">$1,120</p>
              <p className="text-xs text-muted-foreground">{t("pages.reports.dropInRevenue")}</p>
            </CardContent>
          </Card>
        </div>

        <div className="grid lg:grid-cols-2 gap-6">
          {/* Attendance Metrics */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">{t("pages.reports.attendance")}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-secondary/50 text-center">
                  <Calendar className="h-5 w-5 text-primary mx-auto" />
                  <p className="text-2xl font-bold mt-2">142</p>
                  <p className="text-xs text-muted-foreground">{t("pages.memberDetail.totalClasses")}</p>
                </div>
                <div className="p-4 rounded-xl bg-secondary/50 text-center">
                  <Users className="h-5 w-5 text-primary mx-auto" />
                  <p className="text-2xl font-bold mt-2">{t("pages.reports.s2486")}</p>
                  <p className="text-xs text-muted-foreground">{t("pages.demoDashboard.totalBookings")}</p>
                </div>
                <div className="p-4 rounded-xl bg-secondary/50 text-center">
                  <UserCheck className="h-5 w-5 text-accent-sage mx-auto" />
                  <p className="text-2xl font-bold mt-2">87%</p>
                  <p className="text-xs text-muted-foreground">{t("pages.demoDashboard.checkInRate")}</p>
                </div>
                <div className="p-4 rounded-xl bg-secondary/50 text-center">
                  <UserMinus className="h-5 w-5 text-destructive mx-auto" />
                  <p className="text-2xl font-bold mt-2">3.2%</p>
                  <p className="text-xs text-muted-foreground">{t("pages.reports.noShowRate")}</p>
                </div>
              </div>

              <div className="pt-2">
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider mb-3">{t("pages.reports.topClassesByAttendance")}</p>
                <div className="space-y-2">
                  {[
                    { name: "Morning Vinyasa", teacher: "Camila Reyes", avg: 22, capacity: 25 },
                    { name: "Hot Vinyasa", teacher: "Tasha Greene", avg: 27, capacity: 30 },
                    { name: "Weekend Power", teacher: "Tasha Greene", avg: 26, capacity: 30 },
                    { name: "Community Flow", teacher: "Camila Reyes", avg: 21, capacity: 25 },
                    { name: "Sunday Slow", teacher: "Mei Tanaka", avg: 17, capacity: 20 },
                  ].map((cls, i) => (
                    <div key={i} className="flex items-center justify-between p-2.5 rounded-xl bg-secondary/30">
                      <div>
                        <p className="text-sm font-medium">{cls.name}</p>
                        <p className="text-xs text-muted-foreground">{cls.teacher}</p>
                      </div>
                      <div className="text-end">
                        <p className="text-sm font-semibold">{cls.avg}/{cls.capacity}</p>
                        <p className="text-xs text-muted-foreground">{Math.round((cls.avg / cls.capacity) * 100)}% fill</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Teacher Performance */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">{t("pages.reports.teacherPerformance")}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                {[
                  { name: "Camila Reyes", classes: 22, revenue: 8750, avgAttendees: 21, rating: 4.9 },
                  { name: "Tasha Greene", classes: 18, revenue: 9200, avgAttendees: 26, rating: 4.8 },
                  { name: "Daniel Nguyen", classes: 16, revenue: 4800, avgAttendees: 14, rating: 4.7 },
                  { name: "Mei Tanaka", classes: 12, revenue: 3900, avgAttendees: 15, rating: 4.9 },
                ].map((teacher, i) => (
                  <div key={i} className="p-3 rounded-xl bg-secondary/50">
                    <div className="flex items-center justify-between mb-2">
                      <p className="text-sm font-semibold">{teacher.name}</p>
                      <Badge variant="outline" className="text-xs">
                        {teacher.rating} rating
                      </Badge>
                    </div>
                    <div className="grid grid-cols-3 gap-2 text-center">
                      <div>
                        <p className="text-sm font-bold">{teacher.classes}</p>
                        <p className="text-[10px] text-muted-foreground">{t("pages.liveOfferings.classes")}</p>
                      </div>
                      <div>
                        <p className="text-sm font-bold">${teacher.revenue.toLocaleString()}</p>
                        <p className="text-[10px] text-muted-foreground">{t("pages.demoDashboard.revenue")}</p>
                      </div>
                      <div>
                        <p className="text-sm font-bold">{teacher.avgAttendees}</p>
                        <p className="text-[10px] text-muted-foreground">{t("pages.reports.avgStudents")}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Membership Breakdown */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-lg">{t("pages.reports.membershipBreakdown")}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {[
                { type: "Unlimited Monthly", count: 89, revenue: 13261, trend: "+5" },
                { type: "8x Monthly", count: 34, revenue: 3740, trend: "+2" },
                { type: "4x Monthly", count: 28, revenue: 2240, trend: "-1" },
                { type: "Class Packs", count: 156, revenue: 3200, trend: "+18" },
              ].map((membership, i) => (
                <div key={i} className="flex items-center justify-between p-3 rounded-xl bg-secondary/50">
                  <div>
                    <p className="text-sm font-medium">{membership.type}</p>
                    <p className="text-xs text-muted-foreground">{membership.count} active</p>
                  </div>
                  <div className="text-end">
                    <p className="text-sm font-semibold">${membership.revenue.toLocaleString()}</p>
                    <p className={`text-xs ${membership.trend.startsWith('+') ? 'text-accent-sage' : 'text-destructive'}`}>
                      {membership.trend} this month
                    </p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Payroll Summary */}
          <Card>
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg">{t("pages.reports.payrollSummary")}</CardTitle>
                <Button variant="ghost" size="sm" className="text-xs">
                  View Details <ArrowRight className="h-3 w-3 ms-1" />
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="p-4 rounded-xl bg-secondary/50 text-center mb-4">
                <p className="text-xs text-muted-foreground uppercase tracking-wider">{t("pages.reports.totalPayrollThisMonth")}</p>
                <p className="text-3xl font-bold mt-1">$5,230</p>
                <p className="text-xs text-muted-foreground mt-1">{t("pages.reports.s68ClassesAcross4Teachers")}</p>
              </div>

              {[
                { name: "Camila Reyes", hours: 22, amount: 1650, type: "$75/class" },
                { name: "Tasha Greene", hours: 18, amount: 1840, type: "40% share" },
                { name: "Daniel Nguyen", hours: 16, amount: 960, type: "$60/class" },
                { name: "Mei Tanaka", hours: 12, amount: 780, type: "$65/class" },
              ].map((entry, i) => (
                <div key={i} className="flex items-center justify-between p-2.5 rounded-xl bg-secondary/30">
                  <div>
                    <p className="text-sm font-medium">{entry.name}</p>
                    <p className="text-xs text-muted-foreground">{entry.hours} classes · {entry.type}</p>
                  </div>
                  <p className="text-sm font-semibold">${entry.amount.toLocaleString()}</p>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </ManageLayout>
  );
}
