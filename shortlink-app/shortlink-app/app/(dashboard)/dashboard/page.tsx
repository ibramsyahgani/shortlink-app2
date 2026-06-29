"use client";

import { useEffect, useState } from "react";
import { Link2, MousePointerClick, CheckCircle2, XCircle, Clock } from "lucide-react";
import { DashboardShell } from "@/components/dashboard/shell";
import { StatCard } from "@/components/dashboard/stat-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { buildShortUrl, formatDateTime } from "@/lib/utils";
import type { DashboardStats } from "@/types";

export default function DashboardPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/analytics")
      .then((r) => r.json())
      .then((d) => {
        if (d.success) {
          setStats({
            totalLinks: d.data.totalLinks,
            totalClicks: d.data.totalClicks,
            activeLinks: d.data.activeLinks,
            inactiveLinks: d.data.inactiveLinks,
            recentLinks: d.data.topLinks.slice(0, 5),
          });
        }
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardShell title="Dashboard">
      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Links"
          value={stats?.totalLinks ?? 0}
          icon={Link2}
          color="blue"
          loading={loading}
        />
        <StatCard
          title="Total Clicks"
          value={stats?.totalClicks ?? 0}
          icon={MousePointerClick}
          color="green"
          loading={loading}
        />
        <StatCard
          title="Active Links"
          value={stats?.activeLinks ?? 0}
          icon={CheckCircle2}
          color="purple"
          loading={loading}
        />
        <StatCard
          title="Inactive Links"
          value={stats?.inactiveLinks ?? 0}
          icon={XCircle}
          color="orange"
          loading={loading}
        />
      </div>

      {/* Recent Links */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Clock className="w-4 h-4" />
            Recent Links
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-3">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-12 w-full rounded-lg" />
              ))}
            </div>
          ) : !stats?.recentLinks.length ? (
            <p className="text-sm text-muted-foreground text-center py-8">
              No links yet. Create your first short link!
            </p>
          ) : (
            <div className="space-y-2">
              {stats.recentLinks.map((link) => (
                <div
                  key={link.id}
                  className="flex items-center justify-between p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <a
                        href={buildShortUrl(link.slug)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm font-medium text-primary hover:underline"
                      >
                        /{link.slug}
                      </a>
                      <Badge
                        variant={link.status === "active" ? "success" : "secondary"}
                        className="text-xs"
                      >
                        {link.status}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground truncate mt-0.5">
                      {link.originalUrl}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 ml-4 shrink-0">
                    <div className="text-right">
                      <p className="text-sm font-semibold">{link.clicks.toLocaleString()}</p>
                      <p className="text-xs text-muted-foreground">clicks</p>
                    </div>
                    <p className="text-xs text-muted-foreground hidden sm:block">
                      {formatDateTime(link.createdAt)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </DashboardShell>
  );
}
