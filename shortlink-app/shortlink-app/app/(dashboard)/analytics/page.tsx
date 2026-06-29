"use client";

import { useEffect, useState } from "react";
import {
  MousePointerClick, Link2, CheckCircle2, XCircle, Zap,
} from "lucide-react";
import { DashboardShell } from "@/components/dashboard/shell";
import { StatCard } from "@/components/dashboard/stat-card";
import { ClicksChart } from "@/components/analytics/clicks-chart";
import { TopLinksTable } from "@/components/analytics/top-links";
import { RecentActivity } from "@/components/analytics/recent-activity";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { buildShortUrl } from "@/lib/utils";
import type { AnalyticsSummary } from "@/types";

export default function AnalyticsPage() {
  const [data, setData] = useState<AnalyticsSummary | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/analytics")
      .then((r) => r.json())
      .then((d) => { if (d.success) setData(d.data); })
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardShell title="Analytics">
      {/* Summary stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Clicks" value={data?.totalClicks ?? 0} icon={MousePointerClick} color="blue" loading={loading} />
        <StatCard title="Total Links" value={data?.totalLinks ?? 0} icon={Link2} color="green" loading={loading} />
        <StatCard title="Active Links" value={data?.activeLinks ?? 0} icon={CheckCircle2} color="purple" loading={loading} />
        <StatCard title="Inactive Links" value={data?.inactiveLinks ?? 0} icon={XCircle} color="orange" loading={loading} />
      </div>

      {/* Most active link */}
      {loading ? (
        <Skeleton className="h-20 w-full rounded-lg" />
      ) : data?.mostActiveLink ? (
        <Card className="border-primary/20 bg-primary/5">
          <CardHeader className="pb-3">
            <CardTitle className="text-base flex items-center gap-2">
              <Zap className="w-4 h-4 text-primary" />
              Most Active Link
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between flex-wrap gap-3">
              <div>
                <a
                  href={buildShortUrl(data.mostActiveLink.slug)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-lg font-bold text-primary hover:underline"
                >
                  /{data.mostActiveLink.slug}
                </a>
                <p className="text-sm text-muted-foreground mt-0.5 max-w-md truncate">
                  {data.mostActiveLink.originalUrl}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <Badge variant="success">{data.mostActiveLink.status}</Badge>
                <div className="text-right">
                  <p className="text-2xl font-bold">
                    {data.mostActiveLink.clicks.toLocaleString()}
                  </p>
                  <p className="text-xs text-muted-foreground">total clicks</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      ) : null}

      {/* Line chart */}
      {loading ? (
        <Skeleton className="h-80 w-full rounded-lg" />
      ) : data ? (
        <ClicksChart data={data.clicksByDate} />
      ) : null}

      {/* Bottom section: top links + recent activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {loading ? (
          <>
            <Skeleton className="h-96 rounded-lg" />
            <Skeleton className="h-96 rounded-lg" />
          </>
        ) : data ? (
          <>
            <TopLinksTable links={data.topLinks} />
            <RecentActivity activity={data.recentActivity} />
          </>
        ) : null}
      </div>
    </DashboardShell>
  );
}
