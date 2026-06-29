"use client";

import { MousePointerClick, Globe, Monitor } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDateTime } from "@/lib/utils";
import type { ClickLog } from "@/types";

interface RecentActivityProps {
  activity: ClickLog[];
}

export function RecentActivity({ activity }: RecentActivityProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base flex items-center gap-2">
          <MousePointerClick className="w-4 h-4" />
          Recent Click Activity
        </CardTitle>
      </CardHeader>
      <CardContent>
        {!activity.length ? (
          <p className="text-sm text-muted-foreground text-center py-8">
            No recent activity.
          </p>
        ) : (
          <div className="space-y-3">
            {activity.map((log) => (
              <div
                key={log.id}
                className="flex items-start gap-3 py-2 border-b border-border last:border-0"
              >
                <div className="w-7 h-7 rounded-full bg-muted flex items-center justify-center shrink-0 mt-0.5">
                  <MousePointerClick className="w-3.5 h-3.5 text-muted-foreground" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-medium">Link #{log.linkId}</span>
                    {log.country && (
                      <span className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Globe className="w-3 h-3" />
                        {log.country}
                      </span>
                    )}
                  </div>
                  {log.userAgent && (
                    <p className="text-xs text-muted-foreground truncate flex items-center gap-1 mt-0.5">
                      <Monitor className="w-3 h-3 shrink-0" />
                      {log.userAgent}
                    </p>
                  )}
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {formatDateTime(log.createdAt)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
