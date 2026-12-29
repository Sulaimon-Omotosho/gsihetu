import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { auth, prisma, requireAdmin } from "@/lib/auth";
import {
  Prisma,
  type PublishStatus,
} from "../../../../generated/prisma/client";

const VALID_STATUSES: PublishStatus[] = [
  "DRAFT",
  "FACT_CHECKED",
  "PUBLISHED",
  "ARCHIVED",
];

const createBookSchema = z.object({
  title: z.string().trim().min(1, "Title is required").max(240),
  slug: z.string().trim().max(160).optional().nullable(),
  subtitle: z.string().trim().max(300).optional().nullable(),
  synopsis: z.string().trim().min(1, "Synopsis is required").max(4000),
  publisher: z.string().trim().max(160).optional().nullable(),
  imprint: z.string().trim().max(160).optional().nullable(),
  edition: z.string().trim().max(120).optional().nullable(),
  isbn10: z.string().trim().max(32).optional().nullable(),
  isbn13: z.string().trim().max(32).optional().nullable(),
  pageCount: z.number().int().positive().max(10000).optional().nullable(),
  publishedDate: z.string().optional().nullable(),
  buyOrRefUrl: z.string().trim().url().optional().nullable().or(z.literal("")),
  citationApa: z.string().trim().max(1000).optional().nullable(),
  citationChicago: z.string().trim().max(1000).optional().nullable(),
  sourceRef: z.string().trim().max(300).optional().nullable(),
  verifierNote: z.string().trim().max(1000).optional().nullable(),
  status: z.enum(["DRAFT", "FACT_CHECKED", "PUBLISHED", "ARCHIVED"]).optional(),
  scheduledFor: z.string().datetime().optional().nullable(),
  coverId: z.string().trim().min(1).optional().nullable(),
  coverUrl: z.string().trim().url().optional().nullable(),
  coverAltText: z.string().trim().max(240).optional().nullable(),
  coverMimeType: z.string().trim().max(100).optional().nullable(),
  coverSizeBytes: z.number().int().nonnegative().optional().nullable(),
  note: z.string().trim().max(500).optional(),
});

function toSlug(input: string) {
  return input
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 120);
}

function parseDate(value: string | null | undefined): Date | null {
  if (!value) return null;
  const parsed = new Date(value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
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

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = req.nextUrl;
    const requestedScope = searchParams.get("scope");
    const q = searchParams.get("q")?.trim() ?? "";
    const statusParam = searchParams.get("status")?.trim().toUpperCase() ?? "";

    let isAdminScope = false;
    if (requestedScope === "admin") {
      await requireAdmin();
      isAdminScope = true;
    } else if (!requestedScope) {
      const session = await auth();
      isAdminScope =
        Boolean(session?.user?.id) &&
        ["ADMIN", "APPROVER", "EDITOR"].includes(
          String(session?.user?.role ?? "").toUpperCase(),
        );
    }

    const where: Prisma.BookWhereInput = {};
    if (!isAdminScope) {
      where.status = "PUBLISHED";
    } else if (
      statusParam &&
      statusParam !== "ALL" &&
      VALID_STATUSES.includes(statusParam as PublishStatus)
    ) {
      where.status = statusParam as PublishStatus;
    }

    if (q) {
      where.OR = [
        { title: { contains: q, mode: "insensitive" } },
        { subtitle: { contains: q, mode: "insensitive" } },
        { publisher: { contains: q, mode: "insensitive" } },
        { imprint: { contains: q, mode: "insensitive" } },
        { isbn10: { contains: q, mode: "insensitive" } },
        { isbn13: { contains: q, mode: "insensitive" } },
      ];
    }

    const books = await prisma.book.findMany({
      where,
      orderBy: [
        { publishedDate: "desc" },
        { updatedAt: "desc" },
        { title: "asc" },
      ],
      select: {
        id: true,
        slug: true,
        title: true,
        subtitle: true,
        synopsis: true,
        publisher: true,
        imprint: true,
        edition: true,
        isbn10: true,
        isbn13: true,
        pageCount: true,
        publishedDate: true,
        buyOrRefUrl: true,
        citationApa: true,
        citationChicago: true,
        sourceRef: true,
        verifierNote: true,
        status: true,
        publishedAt: true,
        scheduledFor: true,
        coverId: true,
        createdAt: true,
        updatedAt: true,
        cover: {
          select: { id: true, url: true, altText: true },
        },
      },
    });

    return NextResponse.json({ data: books });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to load books.";
    return NextResponse.json(
      { error: message },
      { status: getErrorStatus(err, message) },
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await requireAdmin();
    const json = await req.json();
    const parsed = createBookSchema.safeParse(json);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid payload." },
        { status: 400 },
      );
    }

    const input = parsed.data;
    const status: PublishStatus = input.status ?? "DRAFT";
    if (status === "PUBLISHED") {
      assertPublishAdminRole(session.user?.role);
    }

    const baseSlug = toSlug(input.slug || input.title) || `book-${Date.now()}`;
    const existingSlug = await prisma.book.findUnique({
      where: { slug: baseSlug },
      select: { id: true },
    });
    const slug = existingSlug
      ? `${baseSlug}-${Date.now().toString().slice(-4)}`
      : baseSlug;

    const now = new Date();

    const created = await prisma.$transaction(async (tx) => {
      let resolvedCoverId: string | null = input.coverId ?? null;

      if (input.coverUrl) {
        const altText =
          input.coverAltText?.trim() || input.title.trim() || "Book cover";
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
        resolvedCoverId = media.id;
      }

      const book = await tx.book.create({
        data: {
          slug,
          title: input.title,
          subtitle: input.subtitle ?? null,
          synopsis: input.synopsis,
          publisher: input.publisher ?? null,
          imprint: input.imprint ?? null,
          edition: input.edition ?? null,
          isbn10: input.isbn10 || null,
          isbn13: input.isbn13 || null,
          pageCount: input.pageCount ?? null,
          publishedDate: parseDate(input.publishedDate),
          buyOrRefUrl: input.buyOrRefUrl || null,
          citationApa: input.citationApa ?? null,
          citationChicago: input.citationChicago ?? null,
          sourceRef: input.sourceRef ?? null,
          verifierNote: input.verifierNote ?? null,
          status,
          publishedAt: status === "PUBLISHED" ? now : null,
          scheduledFor: input.scheduledFor
            ? new Date(input.scheduledFor)
            : null,
          coverId: resolvedCoverId,
          createdById: session.user.id,
          publishedById: status === "PUBLISHED" ? session.user.id : null,
        },
        include: {
          cover: { select: { id: true, url: true, altText: true } },
        },
      });

      await tx.auditLog.create({
        data: {
          entityType: "BOOK",
          entityId: book.id,
          action: status === "PUBLISHED" ? "PUBLISH" : "CREATE",
          fromStatus: null,
          toStatus: status,
          note: input.note ?? `Created volume "${book.title}"`,
          snapshot: book as unknown as Prisma.InputJsonValue,
          actorId: session.user.id,
        },
      });

      return book;
    });

    return NextResponse.json({ data: created }, { status: 201 });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to create book.";
    return NextResponse.json(
      { error: message },
      { status: getErrorStatus(err, message) },
    );
  }
}
