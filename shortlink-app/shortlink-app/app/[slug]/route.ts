import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { getDatabase } from "@/lib/d1";
import { links, clickLogs } from "@/db/schema";
import { getClientIp } from "@/lib/utils";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const db = getDatabase();

  const [link] = await db
    .select()
    .from(links)
    .where(eq(links.slug, slug))
    .limit(1);

  if (!link || link.status === "inactive") {
    // Return not found — Next.js will render the not-found page
    return NextResponse.rewrite(new URL("/not-found", request.url));
  }

  // Increment click counter (fire-and-forget is fine for analytics)
  const ip = getClientIp(request);
  const userAgent = request.headers.get("user-agent") ?? undefined;
  const referer = request.headers.get("referer") ?? undefined;
  const country = request.headers.get("cf-ipcountry") ?? undefined;

  // Run both in parallel
  await Promise.all([
    db
      .update(links)
      .set({ clicks: link.clicks + 1, updatedAt: new Date().toISOString() })
      .where(eq(links.id, link.id)),
    db.insert(clickLogs).values({
      linkId: link.id,
      ipAddress: ip,
      userAgent,
      referer,
      country,
    }),
  ]);

  return NextResponse.redirect(link.originalUrl, { status: 302 });
}
