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

const createWordSchema = z.object({
  title: z.string().trim().min(1, "Title is required").max(240),
  slug: z.string().trim().max(160).optional().nullable(),
  subtitle: z.string().trim().max(300).optional().nullable(),
  excerpt: z.string().trim().max(800).optional().nullable(),
  bodyMarkdown: z.string().min(1, "Body content is required"),
  pullQuote: z.string().trim().max(600).optional().nullable(),
  category: z.string().trim().max(120).optional().nullable(),
  tags: z.array(z.string().trim().min(1)).max(20).optional(),
  authorName: z.string().trim().min(1).max(140).optional(),
  outletName: z.string().trim().max(160).optional().nullable(),
  canonicalUrl: z.string().trim().url().optional().nullable().or(z.literal("")),
  citationApa: z.string().trim().max(1000).optional().nullable(),
  citationChicago: z.string().trim().max(1000).optional().nullable(),
  sourceRef: z.string().trim().max(300).optional().nullable(),
  verifierNote: z.string().trim().max(1000).optional().nullable(),
  status: z.enum(["DRAFT", "FACT_CHECKED", "PUBLISHED", "ARCHIVED"]).optional(),
  scheduledFor: z.string().datetime().optional().nullable(),
  coverId: z.string().trim().min(1).optional().nullable(),
  note: z.string().trim().max(500).optional(),
  coverUrl: z.string().trim().url().optional().nullable(),
  coverAltText: z.string().trim().max(240).optional().nullable(),
  coverMimeType: z.string().trim().max(100).optional().nullable(),
  coverSizeBytes: z.number().int().nonnegative().optional().nullable(),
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

function estimateReadingTime(htmlOrMarkdown: string): number {
  const plain = htmlOrMarkdown
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (!plain) return 1;
  const words = plain.split(" ").length;
  return Math.max(1, Math.ceil(words / 220));
}

function deriveExcerpt(
  excerpt: string | null | undefined,
  body: string,
): string {
  if (excerpt && excerpt.trim()) return excerpt.trim();
  const plain = body
    .replace(/<[^>]+>/g, " ")
    .replace(/[#*_`>\-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return plain.slice(0, 220) || "Archived essay.";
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

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = req.nextUrl;
    const requestedScope = searchParams.get("scope");
    const q = searchParams.get("q")?.trim() ?? "";
    const category = searchParams.get("category")?.trim() ?? "";
    const tag = searchParams.get("tag")?.trim() ?? "";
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

    const where: Prisma.BlogPostWhereInput = {};

    if (!isAdminScope) {
      where.status = "PUBLISHED";
    } else if (
      statusParam &&
      statusParam !== "ALL" &&
      VALID_STATUSES.includes(statusParam as PublishStatus)
    ) {
      where.status = statusParam as PublishStatus;
    }

    if (category) {
      where.category = { equals: category, mode: "insensitive" };
    }

    if (tag) {
      where.tags = { has: tag };
    }

    if (q) {
      where.OR = [
        { title: { contains: q, mode: "insensitive" } },
        { slug: { contains: q, mode: "insensitive" } },
        { excerpt: { contains: q, mode: "insensitive" } },
        { authorName: { contains: q, mode: "insensitive" } },
      ];
    }

    const posts = await prisma.blogPost.findMany({
      where,
      orderBy: isAdminScope
        ? [{ updatedAt: "desc" }]
        : [{ publishedAt: "desc" }, { createdAt: "desc" }],
      select: {
        id: true,
        slug: true,
        title: true,
        subtitle: true,
        excerpt: true,
        pullQuote: true,
        category: true,
        tags: true,
        readingTimeMin: true,
        viewCount: true,
        authorName: true,
        outletName: true,
        canonicalUrl: true,
        citationApa: true,
        citationChicago: true,
        status: true,
        publishedAt: true,
        scheduledFor: true,
        createdAt: true,
        updatedAt: true,
        coverId: true,
        cover: {
          select: { id: true, url: true, altText: true },
        },
      },
    });

    return NextResponse.json({ data: posts });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to load words.";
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
    const parsed = createWordSchema.safeParse(json);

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

    const baseSlug = toSlug(input.slug || input.title) || `essay-${Date.now()}`;

    const existingSlug = await prisma.blogPost.findUnique({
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
          input.coverAltText?.trim() ||
          input.title.trim() ||
          "Blog cover image";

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

      const post = await tx.blogPost.create({
        data: {
          slug,
          title: input.title,
          subtitle: input.subtitle ?? null,
          excerpt: deriveExcerpt(input.excerpt, input.bodyMarkdown),
          bodyMarkdown: input.bodyMarkdown,
          pullQuote: input.pullQuote ?? null,
          category: input.category ?? null,
          tags: input.tags ?? [],
          readingTimeMin: estimateReadingTime(input.bodyMarkdown),
          authorName:
            input.authorName ?? session.user.name ?? "Dr. Godswill Ihetu",
          outletName: input.outletName ?? null,
          canonicalUrl: input.canonicalUrl || null,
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
          authorId: session.user.id,
          publishedById: status === "PUBLISHED" ? session.user.id : null,
        },
        include: {
          cover: { select: { id: true, url: true, altText: true } },
        },
      });

      await tx.auditLog.create({
        data: {
          entityType: "BLOG_POST",
          entityId: post.id,
          action: status === "PUBLISHED" ? "PUBLISH" : "CREATE",
          fromStatus: null,
          toStatus: status,
          note: input.note ?? `Created essay "${post.title}"`,
          snapshot: post as unknown as Prisma.InputJsonValue,
          actorId: session.user.id,
        },
      });

      return post;
    });

    return NextResponse.json({ data: created }, { status: 201 });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to create essay.";
    return NextResponse.json(
      { error: message },
      { status: getErrorStatus(err, message) },
    );
  }
}
