import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { auth, prisma, requireAdmin } from "@/lib/auth";
import {
  Prisma,
  type AuditAction,
  type PublishStatus,
} from "../../../../../generated/prisma/client";

const updateBookSchema = z.object({
  title: z.string().trim().min(1).max(240).optional(),
  slug: z.string().trim().max(160).optional(),
  subtitle: z.string().trim().max(300).nullable().optional(),
  synopsis: z.string().trim().min(1).max(4000).optional(),
  publisher: z.string().trim().max(160).nullable().optional(),
  imprint: z.string().trim().max(160).nullable().optional(),
  edition: z.string().trim().max(120).nullable().optional(),
  isbn10: z.string().trim().max(32).nullable().optional(),
  isbn13: z.string().trim().max(32).nullable().optional(),
  pageCount: z.number().int().positive().max(10000).nullable().optional(),
  publishedDate: z.string().nullable().optional(),
  buyOrRefUrl: z.string().trim().url().nullable().optional().or(z.literal("")),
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

function parseDate(value: string | null | undefined): Date | null {
  if (!value) return null;
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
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
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === "P2002") return 409;
    if (err.code === "P2003") return 400;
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
      "Forbidden: Only ADMIN accounts can publish or delete books.",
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

    const book = await prisma.book.findFirst({
      where: { OR: [{ id }, { slug: id }] },
      include: {
        cover: { select: { id: true, url: true, altText: true } },
      },
    });

    if (!book || (book.status !== "PUBLISHED" && !isAdminSession)) {
      return NextResponse.json({ error: "Book not found." }, { status: 404 });
    }

    return NextResponse.json({ data: book });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to load book.";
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
    const parsed = updateBookSchema.safeParse(json);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid update payload." },
        { status: 400 },
      );
    }

    const existing = await prisma.book.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Book not found." }, { status: 404 });
    }

    const input = parsed.data;
    const nextStatus = input.status ?? existing.status;
    if (nextStatus === "PUBLISHED" && existing.status !== "PUBLISHED") {
      assertPublishAdminRole(session.user?.role);
    }

    const nextTitle = input.title ?? existing.title;
    const now = new Date();

    const updated = await prisma.$transaction(async (tx) => {
      let nextCoverId: string | null | undefined =
        input.coverId !== undefined ? input.coverId : undefined;

      if (input.coverUrl !== undefined) {
        if (input.coverUrl) {
          const altText =
            input.coverAltText?.trim() || nextTitle || "Book cover";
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

      const record = await tx.book.update({
        where: { id },
        data: {
          title: nextTitle,
          slug: input.slug ?? existing.slug,
          subtitle:
            input.subtitle !== undefined ? input.subtitle : existing.subtitle,
          synopsis: input.synopsis ?? existing.synopsis,
          publisher:
            input.publisher !== undefined
              ? input.publisher
              : existing.publisher,
          imprint:
            input.imprint !== undefined ? input.imprint : existing.imprint,
          edition:
            input.edition !== undefined ? input.edition : existing.edition,
          isbn10:
            input.isbn10 !== undefined ? input.isbn10 || null : existing.isbn10,
          isbn13:
            input.isbn13 !== undefined ? input.isbn13 || null : existing.isbn13,
          pageCount:
            input.pageCount !== undefined
              ? input.pageCount
              : existing.pageCount,
          publishedDate:
            input.publishedDate !== undefined
              ? parseDate(input.publishedDate)
              : existing.publishedDate,
          buyOrRefUrl:
            input.buyOrRefUrl !== undefined
              ? input.buyOrRefUrl || null
              : existing.buyOrRefUrl,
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
          entityType: "BOOK",
          entityId: record.id,
          action: resolveAuditAction(existing.status, nextStatus),
          fromStatus: existing.status,
          toStatus: nextStatus,
          note: input.note ?? `Updated volume "${record.title}"`,
          snapshot: existing as unknown as Prisma.InputJsonValue,
          actorId: session.user.id,
        },
      });

      return record;
    });

    return NextResponse.json({ data: updated });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to update book.";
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

    const existing = await prisma.book.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Book not found." }, { status: 404 });
    }

    await prisma.$transaction(async (tx) => {
      await tx.auditLog.create({
        data: {
          entityType: "BOOK",
          entityId: existing.id,
          action: "UNPUBLISH",
          fromStatus: existing.status,
          toStatus: "ARCHIVED",
          note: `Deleted volume "${existing.title}"`,
          snapshot: existing as unknown as Prisma.InputJsonValue,
          actorId: session.user.id,
        },
      });

      await tx.book.delete({ where: { id } });
    });

    return NextResponse.json({ ok: true, id });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to delete book.";
    return NextResponse.json(
      { error: message },
      { status: getErrorStatus(err, message) },
    );
  }
}
