import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { prisma, requireAdmin } from "@/lib/auth";
import { extractVideoMeta } from "@/lib/press-helpers";

const schema = z.object({
  url: z.string().trim().url(),
  title: z.string().trim().optional(),
});

async function resolveThumbnailUrl(rawUrl: string): Promise<string | null> {
  const meta = extractVideoMeta(rawUrl);

  if (meta?.provider === "youtube") {
    const hd = await fetch(meta.thumbnailUrl, { method: "HEAD" }).catch(
      () => null,
    );
    if (hd?.ok) return meta.thumbnailUrl;
    return meta.fallbackThumbnailUrl ?? null;
  }

  if (meta?.provider === "dailymotion") {
    return meta.thumbnailUrl;
  }

  if (meta?.provider === "vimeo") {
    const res = await fetch(
      `https://vimeo.com/api/oembed.json?url=${encodeURIComponent(rawUrl)}`,
    ).catch(() => null);
    if (!res?.ok) return null;
    const data = (await res.json().catch(() => null)) as {
      thumbnail_url?: string;
    } | null;
    return data?.thumbnail_url ?? null;
  }

  return null;
}

export async function POST(req: NextRequest) {
  await requireAdmin();
  const body = await req.json().catch(() => null);
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid video URL." }, { status: 400 });
  }

  const thumbUrl = await resolveThumbnailUrl(parsed.data.url);
  if (!thumbUrl) {
    return NextResponse.json(
      { error: "Could not detect a video thumbnail for this URL." },
      { status: 404 },
    );
  }

  const asset = await prisma.mediaAsset.upsert({
    where: { url: thumbUrl },
    create: {
      url: thumbUrl,
      altText: parsed.data.title || "Video press thumbnail",
      focalPoint: "object-center",
    },
    update: {},
    select: {
      id: true,
      url: true,
      altText: true,
      credit: true,
      focalPoint: true,
    },
  });

  return NextResponse.json({ asset });
}
