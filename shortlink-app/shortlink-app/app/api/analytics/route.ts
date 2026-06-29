import { NextResponse } from "next/server";
import { desc, sql, eq } from "drizzle-orm";
import { getSession } from "@/lib/auth";
import { getDatabase } from "@/lib/d1";
import { links, clickLogs } from "@/db/schema";
import { getLast30Days } from "@/lib/utils";

export async function GET() {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }

  const db = getDatabase();

  const [
    totalClicksResult,
    totalLinksResult,
    activeLinksResult,
    inactiveLinksResult,
    topLinks,
    recentActivity,
    clicksByDateRaw,
  ] = await Promise.all([
    // Total clicks
    db.select({ total: sql<number>`sum(${links.clicks})` }).from(links),
    // Total links
    db.select({ count: sql<number>`count(*)` }).from(links),
    // Active links
    db
      .select({ count: sql<number>`count(*)` })
      .from(links)
      .where(eq(links.status, "active")),
    // Inactive links
    db
      .select({ count: sql<number>`count(*)` })
      .from(links)
      .where(eq(links.status, "inactive")),
    // Top 10 most clicked
    db.select().from(links).orderBy(desc(links.clicks)).limit(10),
    // Recent click activity (last 20)
    db
      .select()
      .from(clickLogs)
      .orderBy(desc(clickLogs.createdAt))
      .limit(20),
    // Clicks by date (last 30 days)
    db
      .select({
        date: sql<string>`date(${clickLogs.createdAt})`,
        clicks: sql<number>`count(*)`,
      })
      .from(clickLogs)
      .groupBy(sql`date(${clickLogs.createdAt})`)
      .orderBy(sql`date(${clickLogs.createdAt})`),
  ]);

  const totalClicks = totalClicksResult[0]?.total ?? 0;
  const totalLinks = totalLinksResult[0]?.count ?? 0;
  const totalClicksNum = Number(totalClicks);

  // Fill in missing dates for the chart
  const dateMap = new Map<string, number>();
  clicksByDateRaw.forEach((row) => dateMap.set(row.date, Number(row.clicks)));

  const clicksByDate = getLast30Days().map((date) => ({
    date,
    clicks: dateMap.get(date) ?? 0,
  }));

  const mostActiveLink = topLinks[0] ?? null;

  // Calculate percentage for top links
  const topLinksWithPercentage = topLinks.map((link) => ({
    ...link,
    percentage:
      totalClicksNum > 0
        ? Math.round((link.clicks / totalClicksNum) * 100)
        : 0,
  }));

  return NextResponse.json({
    success: true,
    data: {
      totalClicks: totalClicksNum,
      totalLinks: Number(totalLinks),
      activeLinks: Number(activeLinksResult[0]?.count ?? 0),
      inactiveLinks: Number(inactiveLinksResult[0]?.count ?? 0),
      topLinks: topLinksWithPercentage,
      recentActivity,
      clicksByDate,
      mostActiveLink,
    },
  });
}
