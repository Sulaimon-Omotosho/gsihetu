import { NextRequest, NextResponse } from "next/server";
import {
  Prisma,
  PressType,
  PublishStatus,
} from "../../../../../generated/prisma/client";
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

const thumbnailInputSchema = z.object({
  url: z.string().trim().url("Thumbnail must be a valid URL"),
  altText: z.string().trim().nullable().optional(),
  credit: z.string().trim().nullable().optional(),
  focalPoint: z.string().trim().nullable().optional(),
  mimeType: z.string().trim().nullable().optional(),
  sizeBytes: z.number().int().nonnegative().nullable().optional(),
});

const updatePressSchema = z.object({
  title: z.string().trim().min(1).optional(),
  type: z.enum(["ARTICLE", "VIDEO"]).optional(),
  outlet: z.string().trim().min(1).optional(),
  url: z.string().trim().url().optional(),
  summary: z.string().trim().nullable().optional(),
  topic: z.string().trim().nullable().optional(),
  publishedDate: z.string().trim().nullable().optional(),
  durationSec: z.number().int().positive().nullable().optional(),
  isFeatured: z.boolean().optional(),
  isBroken: z.boolean().optional(),
  citationApa: z.string().trim().nullable().optional(),
  citationChicago: z.string().trim().nullable().optional(),
  sourceRef: z.string().trim().nullable().optional(),
  verifierNote: z.string().trim().nullable().optional(),
  status: z.enum(["DRAFT", "FACT_CHECKED", "PUBLISHED", "ARCHIVED"]).optional(),
  thumbnailId: z.string().trim().nullable().optional(),
  thumbnail: thumbnailInputSchema.nullable().optional(),
});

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

export async function PATCH(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const session = await requireAdmin();
  const { id } = await context.params;
  const body = await req.json().catch(() => null);
  const parsed = updatePressSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid update payload" },
      { status: 400 },
    );
  }

  const existing = await prisma.pressItem.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json(
      { error: "Press item not found" },
      { status: 404 },
    );
  }

  const data = parsed.data;
  const nextStatus = (data.status ?? existing.status) as PublishStatus;
  const altFallback = data.title ?? existing.title;

  try {
    const updated = await prisma.$transaction(async (tx) => {
      if (data.isFeatured) {
        await tx.pressItem.updateMany({
          where: { isFeatured: true, NOT: { id } },
          data: { isFeatured: false },
        });
      }

      let resolvedThumbnailId: string | null | undefined = data.thumbnailId;
      if (data.thumbnail !== undefined) {
        if (data.thumbnail === null) {
          resolvedThumbnailId = null;
        } else {
          const asset = await tx.mediaAsset.upsert({
            where: { url: data.thumbnail.url },
            create: {
              url: data.thumbnail.url,
              altText: data.thumbnail.altText?.trim() || altFallback,
              credit: data.thumbnail.credit?.trim() || null,
              focalPoint: data.thumbnail.focalPoint?.trim() || "object-top",
              mimeType: data.thumbnail.mimeType ?? null,
              sizeBytes: data.thumbnail.sizeBytes ?? null,
            },
            update: {
              altText: data.thumbnail.altText?.trim() || altFallback,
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
          resolvedThumbnailId = asset.id;
        }
      }

      return tx.pressItem.update({
        where: { id },
        data: {
          ...(data.title !== undefined ? { title: data.title } : {}),
          ...(data.type !== undefined ? { type: data.type as PressType } : {}),
          ...(data.outlet !== undefined ? { outlet: data.outlet } : {}),
          ...(data.url !== undefined ? { url: data.url } : {}),
          ...(data.summary !== undefined ? { summary: data.summary } : {}),
          ...(data.topic !== undefined ? { topic: data.topic } : {}),
          ...(data.publishedDate !== undefined
            ? {
                publishedDate: data.publishedDate
                  ? new Date(data.publishedDate)
                  : null,
              }
            : {}),
          ...(data.durationSec !== undefined
            ? { durationSec: data.durationSec }
            : {}),
          ...(data.isFeatured !== undefined
            ? { isFeatured: data.isFeatured }
            : {}),
          ...(data.isBroken !== undefined ? { isBroken: data.isBroken } : {}),
          ...(data.citationApa !== undefined
            ? { citationApa: data.citationApa }
            : {}),
          ...(data.citationChicago !== undefined
            ? { citationChicago: data.citationChicago }
            : {}),
          ...(data.sourceRef !== undefined
            ? { sourceRef: data.sourceRef }
            : {}),
          ...(data.verifierNote !== undefined
            ? { verifierNote: data.verifierNote }
            : {}),
          ...(resolvedThumbnailId !== undefined
            ? { thumbnailId: resolvedThumbnailId }
            : {}),
          status: nextStatus,
          ...(nextStatus === PublishStatus.PUBLISHED && !existing.publishedAt
            ? { publishedAt: new Date(), publishedById: session.user.id }
            : {}),
        },
        select: pressSelect,
      });
    });

    return NextResponse.json({ item: serializePressItem(updated) });
  } catch (err) {
    if (
      err instanceof Prisma.PrismaClientKnownRequestError &&
      err.code === "P2002"
    ) {
      return NextResponse.json(
        { error: "Another press item already uses that URL." },
        { status: 409 },
      );
    }
    return NextResponse.json(
      { error: "Failed to update press item." },
      { status: 500 },
    );
  }
}

export async function DELETE(
  _req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  await requireAdmin();
  const { id } = await context.params;

  const existing = await prisma.pressItem.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json(
      { error: "Press item not found" },
      { status: 404 },
    );
  }

  await prisma.pressItem.delete({ where: { id } });
  return NextResponse.json({ ok: true, id });
}
