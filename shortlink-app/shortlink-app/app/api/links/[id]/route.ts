import { NextResponse } from "next/server";
import { eq, and, ne } from "drizzle-orm";
import { getSession } from "@/lib/auth";
import { getDatabase } from "@/lib/d1";
import { links } from "@/db/schema";
import { updateLinkSchema } from "@/lib/validations";

type Params = { params: Promise<{ id: string }> };

// ─── GET /api/links/:id ───────────────────────────────────────────────────────
export async function GET(_req: Request, { params }: Params) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const db = getDatabase();
  const [link] = await db
    .select()
    .from(links)
    .where(eq(links.id, Number(id)))
    .limit(1);

  if (!link) {
    return NextResponse.json({ success: false, error: "Link not found" }, { status: 404 });
  }

  return NextResponse.json({ success: true, data: link });
}

// ─── PUT /api/links/:id ───────────────────────────────────────────────────────
export async function PUT(request: Request, { params }: Params) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const db = getDatabase();

  // Check exists
  const [existing] = await db
    .select()
    .from(links)
    .where(eq(links.id, Number(id)))
    .limit(1);

  if (!existing) {
    return NextResponse.json({ success: false, error: "Link not found" }, { status: 404 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ success: false, error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = updateLinkSchema.safeParse(body);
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

  const updates = parsed.data;

  // Check slug uniqueness if slug is being updated
  if (updates.slug && updates.slug !== existing.slug) {
    const [slugConflict] = await db
      .select({ id: links.id })
      .from(links)
      .where(and(eq(links.slug, updates.slug), ne(links.id, Number(id))))
      .limit(1);

    if (slugConflict) {
      return NextResponse.json(
        { success: false, error: "Slug already in use", details: { slug: ["Slug already in use"] } },
        { status: 409 }
      );
    }
  }

  const [updated] = await db
    .update(links)
    .set({
      ...updates,
      updatedAt: new Date().toISOString(),
    })
    .where(eq(links.id, Number(id)))
    .returning();

  return NextResponse.json({ success: true, data: updated, message: "Link updated" });
}

// ─── DELETE /api/links/:id ────────────────────────────────────────────────────
export async function DELETE(_req: Request, { params }: Params) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const db = getDatabase();

  const [existing] = await db
    .select({ id: links.id })
    .from(links)
    .where(eq(links.id, Number(id)))
    .limit(1);

  if (!existing) {
    return NextResponse.json({ success: false, error: "Link not found" }, { status: 404 });
  }

  await db.delete(links).where(eq(links.id, Number(id)));

  return NextResponse.json({ success: true, message: "Link deleted" });
}
