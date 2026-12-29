import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { auth, prisma, requireAdmin } from "@/lib/auth";
import {
  Prisma,
  type AuditAction,
  type PublishStatus,
} from "../../../../../generated/prisma/client";

const updateWordSchema = z.object({
  title: z.string().trim().min(1).max(240).optional(),
  slug: z.string().trim().max(160).optional(),
  subtitle: z.string().trim().max(300).nullable().optional(),
  excerpt: z.string().trim().max(800).optional(),
  bodyMarkdown: z.string().min(1).optional(),
  pullQuote: z.string().trim().max(600).nullable().optional(),
  category: z.string().trim().max(120).nullable().optional(),
  tags: z.array(z.string().trim().min(1)).max(20).optional(),
  authorName: z.string().trim().min(1).max(140).optional(),
  outletName: z.string().trim().max(160).nullable().optional(),
  canonicalUrl: z.string().trim().url().nullable().optional().or(z.literal("")),
  citationApa: z.string().trim().max(1000).nullable().optional(),
  citationChicago: z.string().trim().max(1000).nullable().optional(),
  sourceRef: z.string().trim().max(300).nullable().optional(),
  verifierNote: z.string().trim().max(1000).nullable().optional(),
  status: z.enum(["DRAFT", "FACT_CHECKED", "PUBLISHED", "ARCHIVED"]).optional(),
  scheduledFor: z.string().datetime().nullable().optional(),
  coverId: z.string().trim().min(1).nullable().optional(),
  coverUrl: z.string().trim().url().nullable().optional(),
  coverAltText: z.string().trim().max(240).nullable().optional(),
  coverMimeType: z.string().trim().max(100).nullable().optional(),
  coverSizeBytes: z.number().int().nonnegative().nullable().optional(),
  note: z.string().trim().max(500).optional(),
});

function estimateReadingTime(htmlOrMarkdown: string): number {
  const plain = htmlOrMarkdown
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (!plain) return 1;
  return Math.max(1, Math.ceil(plain.split(" ").length / 220));
}

function resolveAuditAction(
  fromStatus: PublishStatus,
  toStatus: PublishStatus,
): AuditAction {
  if (fromStatus !== toStatus) {
    if (toStatus === "PUBLISHED") return "PUBLISH";
    if (fromStatus === "PUBLISHED") return "UNPUBLISH";
    if (toStatus === "FACT_CHECKED") return "VERIFY";
  }
  return "UPDATE";
}

function getErrorStatus(err: unknown, message: string): number {
  if (
    err instanceof Prisma.PrismaClientKnownRequestError &&
    err.code === "P2003"
  ) {
    return 400;
  }
  const lower = message.toLowerCase();
  if (lower.includes("unauthorized") || lower.includes("unauthenticated")) {
    return 401;
  }
  if (lower.includes("forbidden")) {
    return 403;
  }
  return 500;
}

function assertPublishAdminRole(role: unknown) {
  if (String(role ?? "").toUpperCase() !== "ADMIN") {
    throw new Error(
      "Forbidden: Only ADMIN accounts can publish or delete essays.",
    );
  }
}

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await context.params;
    const session = await auth();
    const isAdminSession =
      Boolean(session?.user?.id) &&
      ["ADMIN", "APPROVER", "EDITOR"].includes(
        String(session?.user?.role ?? "").toUpperCase(),
      );

    const post = await prisma.blogPost.findFirst({
      where: {
        OR: [{ id }, { slug: id }],
      },
      include: {
        cover: { select: { id: true, url: true, altText: true } },
      },
    });

    if (!post) {
      return NextResponse.json({ error: "Essay not found." }, { status: 404 });
    }

    if (post.status !== "PUBLISHED" && !isAdminSession) {
      return NextResponse.json({ error: "Essay not found." }, { status: 404 });
    }

    if (post.status === "PUBLISHED" && !isAdminSession) {
      await prisma.blogPost.update({
        where: { id: post.id },
        data: { viewCount: { increment: 1 } },
      });
    }

    return NextResponse.json({ data: post });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to load essay.";
    return NextResponse.json(
      { error: message },
      { status: getErrorStatus(err, message) },
    );
  }
}

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const session = await requireAdmin();
    const { id } = await context.params;
    const json = await req.json();
    const parsed = updateWordSchema.safeParse(json);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid update payload." },
        { status: 400 },
      );
    }

    const existing = await prisma.blogPost.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Essay not found." }, { status: 404 });
    }

    const input = parsed.data;
    if (input.slug && input.slug !== existing.slug) {
      const slugTaken = await prisma.blogPost.findUnique({
        where: { slug: input.slug },
        select: { id: true },
      });
      if (slugTaken && slugTaken.id !== id) {
        return NextResponse.json(
          { error: "Another essay already uses that slug." },
          { status: 409 },
        );
      }
    }

    const nextStatus = input.status ?? existing.status;
    if (nextStatus === "PUBLISHED" && existing.status !== "PUBLISHED") {
      assertPublishAdminRole(session.user?.role);
    }

    const nextTitle = input.title ?? existing.title;
    const nextBody = input.bodyMarkdown ?? existing.bodyMarkdown;
    const now = new Date();

    const updated = await prisma.$transaction(async (tx) => {
      let nextCoverId: string | null | undefined =
        input.coverId !== undefined ? input.coverId : undefined;

      if (input.coverUrl !== undefined) {
        if (input.coverUrl) {
          const altText =
            input.coverAltText?.trim() || nextTitle || "Blog cover image";

          const media = await tx.mediaAsset.upsert({
            where: { url: input.coverUrl },
            update: {
              altText,
              ...(input.coverMimeType ? { mimeType: input.coverMimeType } : {}),
              ...(typeof input.coverSizeBytes === "number"
                ? { sizeBytes: input.coverSizeBytes }
                : {}),
            },
            create: {
              url: input.coverUrl,
              altText,
              mimeType: input.coverMimeType ?? null,
              sizeBytes: input.coverSizeBytes ?? null,
            },
            select: { id: true },
          });

          nextCoverId = media.id;
        } else if (input.coverId === undefined) {
          nextCoverId = null;
        }
      }

      const record = await tx.blogPost.update({
        where: { id },
        data: {
          title: nextTitle,
          slug: input.slug ?? existing.slug,
          subtitle:
            input.subtitle !== undefined ? input.subtitle : existing.subtitle,
          excerpt: input.excerpt ?? existing.excerpt,
          bodyMarkdown: nextBody,
          readingTimeMin:
            input.bodyMarkdown !== undefined
              ? estimateReadingTime(nextBody)
              : existing.readingTimeMin,
          pullQuote:
            input.pullQuote !== undefined
              ? input.pullQuote
              : existing.pullQuote,
          category:
            input.category !== undefined ? input.category : existing.category,
          tags: input.tags ?? existing.tags,
          authorName: input.authorName ?? existing.authorName,
          outletName:
            input.outletName !== undefined
              ? input.outletName
              : existing.outletName,
          canonicalUrl:
            input.canonicalUrl !== undefined
              ? input.canonicalUrl || null
              : existing.canonicalUrl,
          citationApa:
            input.citationApa !== undefined
              ? input.citationApa
              : existing.citationApa,
          citationChicago:
            input.citationChicago !== undefined
              ? input.citationChicago
              : existing.citationChicago,
          sourceRef:
            input.sourceRef !== undefined
              ? input.sourceRef
              : existing.sourceRef,
          verifierNote:
            input.verifierNote !== undefined
              ? input.verifierNote
              : existing.verifierNote,
          ...(nextCoverId !== undefined ? { coverId: nextCoverId } : {}),
          scheduledFor:
            input.scheduledFor !== undefined
              ? input.scheduledFor
                ? new Date(input.scheduledFor)
                : null
              : existing.scheduledFor,
          status: nextStatus,
          ...(nextStatus === "PUBLISHED" && existing.status !== "PUBLISHED"
            ? { publishedAt: now, publishedById: session.user.id }
            : nextStatus === "DRAFT" && existing.status === "PUBLISHED"
              ? { publishedAt: null }
              : {}),
          ...(nextStatus === "FACT_CHECKED"
            ? { verifiedById: session.user.id, verifiedAt: now }
            : {}),
        },
        include: {
          cover: { select: { id: true, url: true, altText: true } },
        },
      });

      await tx.auditLog.create({
        data: {
          entityType: "BLOG_POST",
          entityId: record.id,
          action: resolveAuditAction(existing.status, nextStatus),
          fromStatus: existing.status,
          toStatus: nextStatus,
          note: input.note ?? `Updated essay "${record.title}"`,
          snapshot: existing as unknown as Prisma.InputJsonValue,
          actorId: session.user.id,
        },
      });

      return record;
    });

    return NextResponse.json({ data: updated });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to update essay.";
    return NextResponse.json(
      { error: message },
      { status: getErrorStatus(err, message) },
    );
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const session = await requireAdmin();
    assertPublishAdminRole(session.user?.role);

    const { id } = await context.params;

    const existing = await prisma.blogPost.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Essay not found." }, { status: 404 });
    }

    await prisma.$transaction(async (tx) => {
      await tx.auditLog.create({
        data: {
          entityType: "BLOG_POST",
          entityId: existing.id,
          action: "UNPUBLISH",
          fromStatus: existing.status,
          toStatus: "ARCHIVED",
          note: `Deleted essay "${existing.title}"`,
          snapshot: existing as unknown as Prisma.InputJsonValue,
          actorId: session.user.id,
        },
      });

      await tx.blogPost.delete({ where: { id } });
    });

    return NextResponse.json({ ok: true, id });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to delete essay.";
    return NextResponse.json(
      { error: message },
      { status: getErrorStatus(err, message) },
    );
  }
}
