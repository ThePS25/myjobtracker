import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { fetchAnalytics } from "@/lib/applications-api";
import { queryKeys } from "@/lib/query-keys";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const COLORS = [
  "#4f5ddb",
  "#1a1a18",
  "#6b6860",
  "#818cf8",
  "#c4a574",
  "#c23b2e",
  "#4a6fa5",
  "#8a7e6b",
];

export function AnalyticsPage() {
  const { data, isLoading, error } = useQuery({
    queryKey: queryKeys.analytics,
    queryFn: fetchAnalytics,
  });

  if (isLoading) {
    return (
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Analytics</h1>
        <p className="text-sm text-muted-foreground mt-2">Loading…</p>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Analytics</h1>
        <p className="text-sm text-destructive mt-2">
          {(error as Error)?.message || "Failed to load analytics"}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <p className="text-xs uppercase tracking-[0.16em] text-muted-foreground font-semibold">
          Insights
        </p>
        <h1 className="text-3xl font-semibold tracking-tight mt-1">Analytics</h1>
        <p className="text-sm text-muted-foreground mt-1.5">
          Simple insights on your application funnel
        </p>
      </motion.div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">This Month</p>
            <p className="text-2xl font-semibold mt-1 tabular-nums">
              {data.applicationsThisMonth}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Interview Conversion</p>
            <p className="text-2xl font-semibold mt-1 tabular-nums">
              {data.interviewConversionRate}%
            </p>
            <p className="text-[11px] text-muted-foreground mt-1">
              {data.totals.interviews} / {data.totals.appliedLike} reached interview+
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Offer Conversion</p>
            <p className="text-2xl font-semibold mt-1 tabular-nums">
              {data.offerConversionRate}%
            </p>
            <p className="text-[11px] text-muted-foreground mt-1">
              {data.totals.offers} / {data.totals.appliedLike} offers
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground">Sources Tracked</p>
            <p className="text-2xl font-semibold mt-1 tabular-nums">
              {data.bySource.length}
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Applications by Source</CardTitle>
          </CardHeader>
          <CardContent className="h-72">
            {data.bySource.length === 0 ? (
              <p className="text-sm text-muted-foreground">No data yet.</p>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.bySource}>
                  <XAxis
                    dataKey="source"
                    tick={{ fontSize: 11 }}
                    interval={0}
                    angle={-20}
                    textAnchor="end"
                    height={60}
                  />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="count" fill="#4f5ddb" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Applications by Status</CardTitle>
          </CardHeader>
          <CardContent className="h-72">
            {data.byStatus.length === 0 ? (
              <p className="text-sm text-muted-foreground">No data yet.</p>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={data.byStatus}
                    dataKey="count"
                    nameKey="status"
                    cx="50%"
                    cy="50%"
                    outerRadius={90}
                    label={(props) => {
                      const status = String(props.name ?? "");
                      const percent = Number(props.percent ?? 0);
                      return `${status} ${(percent * 100).toFixed(0)}%`;
                    }}
                  >
                    {data.byStatus.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
