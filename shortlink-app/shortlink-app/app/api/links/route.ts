import { NextResponse } from "next/server";
import { eq, like, and, desc, asc, or, sql, gte, lte } from "drizzle-orm";
import { getSession } from "@/lib/auth";
import { getDatabase } from "@/lib/d1";
import { links } from "@/db/schema";
import { createLinkSchema, linksQuerySchema } from "@/lib/validations";
import { generateSlug } from "@/lib/utils";

// ─── GET /api/links ───────────────────────────────────────────────────────────
export async function GET(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }

  const url = new URL(request.url);
  const rawQuery = Object.fromEntries(url.searchParams.entries());
  const query = linksQuerySchema.parse(rawQuery);

  const db = getDatabase();
  const { page, pageSize, search, status, sortBy, sortOrder, dateFrom, dateTo } = query;

  // Build WHERE conditions
  const conditions = [];

  if (search) {
    conditions.push(
      or(
        like(links.slug, `%${search}%`),
        like(links.originalUrl, `%${search}%`)
      )
    );
  }

  if (status !== "all") {
    conditions.push(eq(links.status, status));
  }

  if (dateFrom) {
    conditions.push(gte(links.createdAt, dateFrom));
  }

  if (dateTo) {
    conditions.push(lte(links.createdAt, dateTo + "T23:59:59"));
  }

  const where = conditions.length > 0 ? and(...conditions) : undefined;

  // Build ORDER BY
  const orderCol =
    sortBy === "clicks"
      ? links.clicks
      : sortBy === "slug"
      ? links.slug
      : sortBy === "updatedAt"
      ? links.updatedAt
      : links.createdAt;

  const orderDir = sortOrder === "asc" ? asc(orderCol) : desc(orderCol);

  const [rows, countResult] = await Promise.all([
    db
      .select()
      .from(links)
      .where(where)
      .orderBy(orderDir)
      .limit(pageSize)
      .offset((page - 1) * pageSize),
    db
      .select({ count: sql<number>`count(*)` })
      .from(links)
      .where(where),
  ]);

  const total = countResult[0]?.count ?? 0;

  return NextResponse.json({
    success: true,
    data: {
      items: rows,
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
    },
  });
}

// ─── POST /api/links ──────────────────────────────────────────────────────────
export async function POST(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ success: false, error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = createLinkSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        success: false,
        error: "Validation failed",
        details: parsed.error.flatten().fieldErrors,
      },
      { status: 422 }
    );
  }

  const { originalUrl, slug: rawSlug, status } = parsed.data;
  const db = getDatabase();

  // Determine slug
  let slug = rawSlug || "";
  if (!slug) {
    // Auto-generate unique slug
    let attempts = 0;
    while (attempts < 10) {
      const candidate = generateSlug(6);
      const existing = await db
        .select({ id: links.id })
        .from(links)
        .where(eq(links.slug, candidate))
        .limit(1);
      if (!existing.length) {
        slug = candidate;
        break;
      }
      attempts++;
    }
    if (!slug) {
      return NextResponse.json(
        { success: false, error: "Failed to generate unique slug" },
        { status: 500 }
      );
    }
  } else {
    // Check slug uniqueness
    const existing = await db
      .select({ id: links.id })
      .from(links)
      .where(eq(links.slug, slug))
      .limit(1);
    if (existing.length) {
      return NextResponse.json(
        { success: false, error: "Slug already in use", details: { slug: ["Slug already in use"] } },
        { status: 409 }
      );
    }
  }

  const [created] = await db
    .insert(links)
    .values({ originalUrl, slug, status })
    .returning();

  return NextResponse.json(
    { success: true, data: created, message: "Link created" },
    { status: 201 }
  );
}

// ─── DELETE /api/links (bulk) ─────────────────────────────────────────────────
export async function DELETE(request: Request) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ success: false, error: "Invalid JSON" }, { status: 400 });
  }

  const { ids } = body as { ids: number[] };
  if (!Array.isArray(ids) || ids.length === 0) {
    return NextResponse.json(
      { success: false, error: "Provide an array of ids" },
      { status: 400 }
    );
  }

  const db = getDatabase();

  for (const id of ids) {
    await db.delete(links).where(eq(links.id, id));
  }

  return NextResponse.json({ success: true, message: `Deleted ${ids.length} link(s)` });
}
