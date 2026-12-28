"use server";

import { revalidatePath } from "next/cache";
import type { Prisma } from "@prisma/client";
import { prisma, requireAdmin } from "@/lib/auth";

export type PressTypeValue = "ARTICLE" | "VIDEO";

function normalizeUrl(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

function toSlug(input: string) {
  return input
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 80);
}

export async function upsertPressAction(formData: FormData) {
  const session = await requireAdmin();

  const id = String(formData.get("id") ?? "").trim();
  const title = String(formData.get("title") ?? "").trim();
  const outlet = String(formData.get("outlet") ?? "").trim();
  const rawUrl = String(formData.get("url") ?? "").trim();
  const typeRaw = String(formData.get("type") ?? "ARTICLE").toUpperCase();
  const topic = String(formData.get("topic") ?? "").trim();
  const publishedDateRaw = String(formData.get("publishedDate") ?? "").trim();
  const durationRaw = String(formData.get("durationSec") ?? "").trim();
  const summary = String(formData.get("summary") ?? "").trim();
  const statusRaw = String(formData.get("status") ?? "PUBLISHED").toUpperCase();
  const isFeatured = formData.get("isFeatured") === "on";

  if (!title) {
    return { error: "Headline or video title is required." };
  }

  if (!outlet) {
    return { error: "Outlet or channel name is required." };
  }

  const url = normalizeUrl(rawUrl);
  if (!url) {
    return { error: "Enter a valid http:// or https:// link." };
  }

  const urlConflict = await prisma.pressItem.findFirst({
    where: {
      url,
      ...(id ? { NOT: { id } } : {}),
    },
    select: { id: true },
  });

  if (urlConflict) {
    return { error: "That URL is already in the press archive." };
  }

  const type = typeRaw === "VIDEO" ? ("VIDEO" as const) : ("ARTICLE" as const);
  const status: "DRAFT" | "PUBLISHED" =
    statusRaw === "DRAFT" || statusRaw === "PUBLISHED"
      ? statusRaw
      : "PUBLISHED";

  const parsedDate = publishedDateRaw ? new Date(publishedDateRaw) : null;
  const publishedDate =
    parsedDate && !Number.isNaN(parsedDate.getTime())
      ? parsedDate
      : status === "PUBLISHED"
        ? new Date()
        : null;

  const parsedDuration = durationRaw ? Number.parseInt(durationRaw, 10) : null;
  const durationSec =
    type === "VIDEO" && parsedDuration && Number.isFinite(parsedDuration)
      ? parsedDuration
      : null;

  const payload = {
    type,
    title,
    outlet,
    url,
    summary: summary || null,
    topic: topic || null,
    publishedDate,
    durationSec,
    isFeatured,
    status,
    publishedAt: status === "PUBLISHED" ? new Date() : null,
  };

  await prisma.$transaction(async (tx) => {
    if (isFeatured) {
      await tx.pressItem.updateMany({
        where: id ? { NOT: { id } } : undefined,
        data: { isFeatured: false },
      });
    }

    if (id) {
      await tx.pressItem.update({
        where: { id },
        data: payload,
      });
    } else {
      const baseSlug = toSlug(`${outlet}-${title}`) || `press-${Date.now()}`;
      const slugConflict = await tx.pressItem.findFirst({
        where: { slug: baseSlug },
        select: { id: true },
      });
      const slug = slugConflict
        ? `${baseSlug}-${Date.now().toString().slice(-4)}`
        : baseSlug;

      await tx.pressItem.create({
        data: {
          ...payload,
          slug,
          createdById: session.user.id,
        },
      });
    }
  });

  revalidatePath("/admin/press");
  revalidatePath("/admin");
  revalidatePath("/press");
  revalidatePath("/");
  return { ok: true };
}

export async function togglePressStatusAction(
  id: string,
  status: "DRAFT" | "PUBLISHED",
) {
  await requireAdmin();

  await prisma.pressItem.update({
    where: { id },
    data: {
      status,
      publishedAt: status === "PUBLISHED" ? new Date() : null,
    },
  });

  revalidatePath("/admin/press");
  revalidatePath("/admin");
  revalidatePath("/press");
  return { ok: true };
}

export async function setFeaturedPressAction(id: string) {
  await requireAdmin();

  await prisma.$transaction([
    prisma.pressItem.updateMany({
      data: { isFeatured: false },
    }),
    prisma.pressItem.update({
      where: { id },
      data: { isFeatured: true, status: "PUBLISHED", publishedAt: new Date() },
    }),
  ]);

  revalidatePath("/admin/press");
  revalidatePath("/admin");
  revalidatePath("/press");
  revalidatePath("/");
  return { ok: true };
}

export async function deletePressAction(id: string) {
  await requireAdmin();

  await prisma.pressItem.delete({
    where: { id },
  });

  revalidatePath("/admin/press");
  revalidatePath("/admin");
  revalidatePath("/press");
  return { ok: true };
}
