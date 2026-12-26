import { NextResponse } from "next/server";
import { auth, prisma } from "@/lib/auth";
import { quickCreateSchema } from "@/lib/admin-schemas";

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id || !session.user.isActive) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const parsed = quickCreateSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", issues: parsed.error.flatten() },
      { status: 400 },
    );
  }

  const data = parsed.data;
  const actorId = session.user.id;

  if (data.kind === "post") {
    const record = await prisma.$transaction(async (tx) => {
      const created = await tx.blogPost.create({
        data: {
          title: data.title,
          slug: data.slug,
          excerpt: data.excerpt,
          bodyMarkdown: "",
          category: data.category || null,
          sourceRef: data.sourceRef || null,
          status: "DRAFT",
          authorId: actorId,
        },
      });
      await tx.auditLog.create({
        data: {
          entityType: "BLOG_POST",
          entityId: created.id,
          action: "CREATE",
          toStatus: "DRAFT",
          note: "Quick-created draft from /admin overview",
          snapshot: created,
          actorId,
        },
      });
      return created;
    });
    return NextResponse.json({ id: record.id, kind: "post" }, { status: 201 });
  }

  if (data.kind === "book") {
    const record = await prisma.$transaction(async (tx) => {
      const created = await tx.book.create({
        data: {
          title: data.title,
          slug: data.slug,
          synopsis: data.synopsis,
          publisher: data.publisher || null,
          sourceRef: data.sourceRef || null,
          status: "DRAFT",
          createdById: actorId,
        },
      });
      await tx.auditLog.create({
        data: {
          entityType: "BOOK",
          entityId: created.id,
          action: "CREATE",
          toStatus: "DRAFT",
          note: "Quick-created draft from /admin overview",
          snapshot: created,
          actorId,
        },
      });
      return created;
    });
    return NextResponse.json({ id: record.id, kind: "book" }, { status: 201 });
  }

  const record = await prisma.$transaction(async (tx) => {
    const created = await tx.pressItem.create({
      data: {
        title: data.title,
        slug: data.slug,
        outlet: data.outlet,
        url: data.url,
        type: data.type,
        sourceRef: data.sourceRef || null,
        status: "DRAFT",
        createdById: actorId,
      },
    });
    await tx.auditLog.create({
      data: {
        entityType: "PRESS_ITEM",
        entityId: created.id,
        action: "CREATE",
        toStatus: "DRAFT",
        note: "Quick-created draft from /admin overview",
        snapshot: created,
        actorId,
      },
    });
    return created;
  });

  return NextResponse.json({ id: record.id, kind: "press" }, { status: 201 });
}
