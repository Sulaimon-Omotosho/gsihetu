import { NextRequest, NextResponse } from "next/server";
import {
  Prisma,
  PressType,
  PublishStatus,
} from "../../../../generated/prisma/client";
import { z } from "zod";
import { prisma, requireAdmin } from "@/lib/auth";

const pressSelect = {
  id: true,
  slug: true,
  type: true,
  title: true,
  outlet: true,
  url: true,
  summary: true,
  topic: true,
  publishedDate: true,
  durationSec: true,
  isFeatured: true,
  isBroken: true,
  httpStatus: true,
  citationApa: true,
  citationChicago: true,
  sourceRef: true,
  verifierNote: true,
  status: true,
  thumbnailId: true,
  updatedAt: true,
  thumbnail: {
    select: {
      id: true,
      url: true,
      altText: true,
      credit: true,
      focalPoint: true,
    },
  },
} satisfies Prisma.PressItemSelect;

const mediaUrlSchema = z
  .string()
  .trim()
  .refine(
    (val) => val.startsWith("/") || /^https?:\/\//i.test(val),
    "Thumbnail must be a valid URL or /path",
  );

const thumbnailInputSchema = z.object({
  url: mediaUrlSchema,
  altText: z.string().trim().nullable().optional(),
  credit: z.string().trim().nullable().optional(),
  focalPoint: z.string().trim().nullable().optional(),
  mimeType: z.string().trim().nullable().optional(),
  sizeBytes: z.number().int().nonnegative().nullable().optional(),
});

const durationSecSchema = z.preprocess((val) => {
  if (val === "" || val === null || val === undefined) return null;
  const num = typeof val === "number" ? val : Number(val);
  if (!Number.isFinite(num) || num <= 0) return null;
  return Math.trunc(num);
}, z.number().int().positive().nullable().optional());

const createPressSchema = z.object({
  title: z.string().trim().min(1, "Title is required"),
  slug: z.string().trim().optional(),
  type: z.enum(["ARTICLE", "VIDEO"]).default("ARTICLE"),
  outlet: z.string().trim().min(1, "Outlet is required"),
  url: z.string().trim().url("Must be a valid URL"),
  summary: z.string().trim().nullable().optional(),
  topic: z.string().trim().nullable().optional(),
  publishedDate: z.string().trim().nullable().optional(),
  durationSec: durationSecSchema,
  isFeatured: z.boolean().optional(),
  citationApa: z.string().trim().nullable().optional(),
  citationChicago: z.string().trim().nullable().optional(),
  sourceRef: z.string().trim().nullable().optional(),
  verifierNote: z.string().trim().nullable().optional(),
  status: z
    .enum(["DRAFT", "FACT_CHECKED", "PUBLISHED", "ARCHIVED"])
    .default("DRAFT"),
  thumbnailId: z.string().trim().nullable().optional(),
  thumbnail: thumbnailInputSchema.nullable().optional(),
});

function toSlug(input: string) {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

function serializePressItem(
  item: Prisma.PressItemGetPayload<{ select: typeof pressSelect }>,
) {
  return {
    ...item,
    publishedDate: item.publishedDate ? item.publishedDate.toISOString() : null,
    updatedAt: item.updatedAt.toISOString(),
    thumbnailUrl: item.thumbnail?.url ?? null,
  };
}

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const scope = searchParams.get("scope");
  const typeParam = searchParams.get("type");
  const statusParam = searchParams.get("status");
  const q = searchParams.get("q")?.trim().toLowerCase();

  const where: Prisma.PressItemWhereInput = {};

  if (scope === "public") {
    where.status = PublishStatus.PUBLISHED;
    where.isBroken = false;
  } else {
    await requireAdmin();
    if (statusParam && statusParam in PublishStatus) {
      where.status = PublishStatus[statusParam as keyof typeof PublishStatus];
    }
  }

  if (typeParam && typeParam in PressType) {
    where.type = PressType[typeParam as keyof typeof PressType];
  }

  if (q) {
    where.OR = [
      { title: { contains: q, mode: "insensitive" } },
      { outlet: { contains: q, mode: "insensitive" } },
      { topic: { contains: q, mode: "insensitive" } },
      { summary: { contains: q, mode: "insensitive" } },
    ];
  }

  const rows = await prisma.pressItem.findMany({
    where,
    orderBy: [
      { isFeatured: "desc" },
      { publishedDate: "desc" },
      { updatedAt: "desc" },
    ],
    select: pressSelect,
  });

  return NextResponse.json({
    items: rows.map(serializePressItem),
  });
}

export async function POST(req: NextRequest) {
  const session = await requireAdmin();
  const body = await req.json().catch(() => null);
  const parsed = createPressSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid press payload" },
      { status: 400 },
    );
  }

  const data = parsed.data;
  const parsedPublishedDate = data.publishedDate
    ? new Date(data.publishedDate)
    : null;
  if (parsedPublishedDate && Number.isNaN(parsedPublishedDate.getTime())) {
    return NextResponse.json(
      { error: "Invalid publishedDate value." },
      { status: 400 },
    );
  }

  const baseSlug = toSlug(data.slug || data.title) || `press-${Date.now()}`;
  const slug = `${baseSlug}-${Math.random().toString(36).slice(2, 6)}`;
  const isPublished = data.status === "PUBLISHED";
  const normalizedDurationSec =
    data.type === "VIDEO" ? (data.durationSec ?? null) : null;

  try {
    const created = await prisma.$transaction(async (tx) => {
      if (data.isFeatured) {
        await tx.pressItem.updateMany({
          where: { isFeatured: true },
          data: { isFeatured: false },
        });
      }

      let thumbnailId: string | null = data.thumbnailId ?? null;
      if (data.thumbnail) {
        const cleanUrl = data.thumbnail.url.trim();
        const asset = await tx.mediaAsset.upsert({
          where: { url: cleanUrl },
          create: {
            url: cleanUrl,
            altText: data.thumbnail.altText?.trim() || data.title,
            credit: data.thumbnail.credit?.trim() || null,
            focalPoint: data.thumbnail.focalPoint?.trim() || "object-top",
            mimeType: data.thumbnail.mimeType ?? null,
            sizeBytes: data.thumbnail.sizeBytes ?? null,
          },
          update: {
            altText: data.thumbnail.altText?.trim() || data.title,
            credit: data.thumbnail.credit?.trim() || null,
            focalPoint: data.thumbnail.focalPoint?.trim() || "object-top",
            ...(data.thumbnail.mimeType
              ? { mimeType: data.thumbnail.mimeType }
              : {}),
            ...(data.thumbnail.sizeBytes !== undefined
              ? { sizeBytes: data.thumbnail.sizeBytes }
              : {}),
          },
          select: { id: true },
        });
        thumbnailId = asset.id;
      }

      const pressType =
        data.type === "ARTICLE" ? PressType.ARTICLE : PressType.VIDEO_INTERVIEW;
      const publishStatus = PublishStatus[data.status];

      return tx.pressItem.create({
        data: {
          slug,
          type: pressType,
          title: data.title,
          outlet: data.outlet,
          url: data.url,
          summary: data.summary ?? null,
          topic: data.topic ?? null,
          publishedDate: parsedPublishedDate,
          durationSec: normalizedDurationSec,
          isFeatured: Boolean(data.isFeatured),
          citationApa: data.citationApa ?? null,
          citationChicago: data.citationChicago ?? null,
          sourceRef: data.sourceRef ?? null,
          verifierNote: data.verifierNote ?? null,
          status: publishStatus,
          publishedAt: isPublished ? new Date() : null,
          publishedById: isPublished ? session.user.id : null,
          createdById: session.user.id,
          thumbnailId,
        },
        select: pressSelect,
      });
    });

    return NextResponse.json(
      { item: serializePressItem(created) },
      { status: 201 },
    );
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError) {
      if (err.code === "P2002") {
        return NextResponse.json(
          { error: "A press item with this URL or slug already exists." },
          { status: 409 },
        );
      }
      if (err.code === "P2003") {
        return NextResponse.json(
          { error: "Invalid thumbnail or user reference." },
          { status: 400 },
        );
      }
    }
    console.error("POST /api/press failed:", err);
    return NextResponse.json(
      { error: "Failed to create press item." },
      { status: 500 },
    );
  }
}
