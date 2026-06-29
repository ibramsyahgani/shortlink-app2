"use client";

import { ExternalLink, TrendingUp } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { buildShortUrl } from "@/lib/utils";
import type { Link } from "@/types";

interface TopLink extends Link {
  percentage: number;
}

interface TopLinksTableProps {
  links: TopLink[];
}

export function TopLinksTable({ links }: TopLinksTableProps) {
  if (!links.length) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <TrendingUp className="w-4 h-4" />
            Top 10 Links
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground text-center py-8">
            No click data yet.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-base flex items-center gap-2">
          <TrendingUp className="w-4 h-4" />
          Top 10 Links by Clicks
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {links.map((link, i) => (
          <div key={link.id} className="flex items-center gap-3">
            <span className="text-xs font-bold text-muted-foreground w-5 text-right">
              {i + 1}
            </span>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5">
                <a
                  href={buildShortUrl(link.slug)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm font-medium text-primary hover:underline truncate"
                >
                  /{link.slug}
                </a>
                <ExternalLink className="w-3 h-3 text-muted-foreground shrink-0" />
              </div>
              <div className="mt-1 h-1.5 w-full rounded-full bg-muted overflow-hidden">
                <div
                  className="h-full bg-primary rounded-full transition-all"
                  style={{ width: `${link.percentage}%` }}
                />
              </div>
            </div>
            <span className="text-sm font-semibold tabular-nums whitespace-nowrap">
              {link.clicks.toLocaleString()}
            </span>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
