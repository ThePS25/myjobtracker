import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Briefcase,
  Heart,
  Send,
  Terminal,
  Users,
  Trophy,
  XCircle,
  Ghost,
  AlertTriangle,
  Calendar,
  Clock,
  ArrowUpRight,
  Plus,
} from "lucide-react";
import { fetchDashboard } from "@/lib/applications-api";
import { queryKeys } from "@/lib/query-keys";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatDate, statusBadgeVariant } from "@/lib/format";
import type { ApplicationStatus } from "@/types";
import { useAuthStore } from "@/stores/auth-store";
import { cn } from "@/lib/utils";

const cardMeta = [
  { key: "total", label: "Total", icon: Briefcase, tone: "text-foreground" },
  { key: "wishlist", label: "Wishlist", icon: Heart, tone: "text-rose-600 dark:text-rose-300" },
  { key: "applied", label: "Applied", icon: Send, tone: "text-sky-700 dark:text-sky-300" },
  { key: "oaPending", label: "OA Pending", icon: Terminal, tone: "text-amber-700 dark:text-amber-300" },
  { key: "interviews", label: "Interviews", icon: Users, tone: "text-indigo-700 dark:text-indigo-300" },
  { key: "offers", label: "Offers", icon: Trophy, tone: "text-emerald-700 dark:text-emerald-300" },
  { key: "rejections", label: "Rejections", icon: XCircle, tone: "text-red-700 dark:text-red-300" },
  { key: "ghosted", label: "Ghosted", icon: Ghost, tone: "text-zinc-600 dark:text-zinc-300" },
] as const;

function getAppFromReminder(reminder: {
  applicationId:
    | string
    | { _id: string; companyName: string; role: string; status?: string };
}) {
  if (typeof reminder.applicationId === "object" && reminder.applicationId) {
    return reminder.applicationId;
  }
  return null;
}

export function DashboardPage() {
  const user = useAuthStore((s) => s.user);
  const { data, isLoading, error } = useQuery({
    queryKey: queryKeys.dashboard,
    queryFn: fetchDashboard,
  });

  if (isLoading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-8 w-48 bg-muted rounded-md" />
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="h-24 rounded-xl bg-muted" />
          ))}
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="surface-panel p-6">
        <h1 className="text-xl font-semibold">Dashboard</h1>
        <p className="text-destructive text-sm mt-2">
          {(error as Error)?.message ||
            "Failed to load dashboard. Is the backend running?"}
        </p>
      </div>
    );
  }

  const firstName = user?.name?.split(" ")[0] || "there";

  return (
    <div className="space-y-8">
      <motion.div
        className="flex flex-wrap items-end justify-between gap-4"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
      >
        <div>
          <p className="text-xs uppercase tracking-[0.16em] text-muted-foreground font-semibold">
            Overview
          </p>
          <h1 className="text-3xl font-semibold tracking-tight mt-1">
            Good to see you, {firstName}
          </h1>
          <p className="text-sm text-muted-foreground mt-1.5">
            {data.cards.total} applications in motion ·{" "}
            {data.overdueFollowUps.length} overdue follow-up
            {data.overdueFollowUps.length === 1 ? "" : "s"}
          </p>
        </div>
        <Button asChild>
          <Link to="/applications/new">
            <Plus className="h-4 w-4" />
            Add application
          </Link>
        </Button>
      </motion.div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {cardMeta.map(({ key, label, icon: Icon, tone }, i) => (
          <motion.div
            key={key}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: i * 0.035 }}
          >
            <div className="stat-tile surface-panel p-4">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs text-muted-foreground font-medium">
                    {label}
                  </p>
                  <p className="text-[1.75rem] font-semibold mt-1 tabular-nums tracking-tight">
                    {data.cards[key]}
                  </p>
                </div>
                <div className={cn("rounded-lg bg-muted p-2", tone)}>
                  <Icon className="h-4 w-4" />
                </div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {data.overdueFollowUps.length > 0 && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          <Card className="border-destructive/30 bg-destructive/[0.04]">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-destructive text-sm">
                <AlertTriangle className="h-4 w-4" />
                Overdue follow-ups need attention
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {data.overdueFollowUps.map((item) => {
                const app = getAppFromReminder(item);
                return (
                  <Link
                    key={item._id}
                    to={app ? `/applications/${app._id}` : "/applications"}
                    className="group flex items-center justify-between rounded-lg border border-border/80 bg-card px-3.5 py-2.5 text-sm hover:border-destructive/40 transition-colors"
                  >
                    <div>
                      <p className="font-medium">
                        {app?.companyName || "Application"} — {app?.role || ""}
                      </p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {item.notes || "No reminder notes"}
                      </p>
                    </div>
                    <span className="text-xs text-destructive font-semibold flex items-center gap-1">
                      {formatDate(item.nextFollowUpDate)}
                      <ArrowUpRight className="h-3.5 w-3.5 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </span>
                  </Link>
                );
              })}
            </CardContent>
          </Card>
        </motion.div>
      )}

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-1 border-border/80 shadow-none">
          <CardHeader className="flex-row items-center justify-between space-y-0">
            <CardTitle className="text-sm flex items-center gap-2">
              <Briefcase className="h-4 w-4 text-accent" />
              Recent
            </CardTitle>
            <Link
              to="/applications"
              className="text-xs text-muted-foreground hover:text-foreground"
            >
              View all
            </Link>
          </CardHeader>
          <CardContent className="space-y-2">
            {data.recentApplications.length === 0 && (
              <p className="text-sm text-muted-foreground py-6 text-center">
                No applications yet.
              </p>
            )}
            {data.recentApplications.map((app) => (
              <Link
                key={app._id}
                to={`/applications/${app._id}`}
                className="block rounded-lg border border-transparent hover:border-border hover:bg-muted/40 px-3 py-2.5 transition-all"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-medium truncate">
                    {app.companyName}
                  </p>
                  <Badge
                    variant={statusBadgeVariant(
                      app.status as ApplicationStatus
                    )}
                  >
                    {app.status}
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground mt-0.5">{app.role}</p>
              </Link>
            ))}
          </CardContent>
        </Card>

        <Card className="border-border/80 shadow-none">
          <CardHeader>
            <CardTitle className="text-sm flex items-center gap-2">
              <Calendar className="h-4 w-4 text-accent" />
              Upcoming interviews
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {data.upcomingInterviews.length === 0 && (
              <p className="text-sm text-muted-foreground py-6 text-center">
                Nothing in the next 14 days.
              </p>
            )}
            {data.upcomingInterviews.map((iv) => (
              <Link
                key={iv._id}
                to={`/applications/${iv.applicationId._id}`}
                className="block rounded-lg border border-transparent hover:border-border hover:bg-muted/40 px-3 py-2.5 transition-all"
              >
                <p className="text-sm font-medium">
                  {iv.applicationId.companyName}
                </p>
                <p className="text-xs text-muted-foreground mt-0.5">
                  {iv.roundName} · {formatDate(iv.date)}
                  {iv.time ? ` · ${iv.time}` : ""}
                </p>
              </Link>
            ))}
          </CardContent>
        </Card>

        <Card className="border-border/80 shadow-none">
          <CardHeader>
            <CardTitle className="text-sm flex items-center gap-2">
              <Clock className="h-4 w-4 text-accent" />
              Upcoming follow-ups
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {data.upcomingFollowUps.length === 0 && (
              <p className="text-sm text-muted-foreground py-6 text-center">
                Clear for the next 7 days.
              </p>
            )}
            {data.upcomingFollowUps.map((item) => {
              const app = getAppFromReminder(item);
              return (
                <Link
                  key={item._id}
                  to={app ? `/applications/${app._id}` : "/applications"}
                  className="block rounded-lg border border-transparent hover:border-border hover:bg-muted/40 px-3 py-2.5 transition-all"
                >
                  <p className="text-sm font-medium">
                    {app?.companyName || "Application"}
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {app?.role} · {formatDate(item.nextFollowUpDate)}
                  </p>
                </Link>
              );
            })}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
