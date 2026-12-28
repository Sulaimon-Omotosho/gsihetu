"use server";

import { revalidatePath } from "next/cache";
import { prisma, requireAdmin } from "@/lib/auth";

function toSlug(input: string) {
  return input
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 80);
}

export async function upsertBookAction(formData: FormData) {
  const session = await requireAdmin();

  const id = String(formData.get("id") ?? "").trim();
  const title = String(formData.get("title") ?? "").trim();
  const subtitle = String(formData.get("subtitle") ?? "").trim();
  const rawSlug = String(formData.get("slug") ?? "").trim();
  const publisher = String(formData.get("publisher") ?? "").trim();
  const imprint = String(formData.get("imprint") ?? "").trim();
  const edition = String(formData.get("edition") ?? "").trim();
  const isbn10 = String(formData.get("isbn10") ?? "").trim();
  const isbn13 = String(formData.get("isbn13") ?? "").trim();
  const pageCountRaw = String(formData.get("pageCount") ?? "").trim();
  const publishedDateRaw = String(formData.get("publishedDate") ?? "").trim();
  const buyOrRefUrl = String(formData.get("buyOrRefUrl") ?? "").trim();
  const synopsis = String(formData.get("synopsis") ?? "").trim();
  const statusRaw = String(formData.get("status") ?? "DRAFT").toUpperCase();

  if (!title) {
    return { error: "Book title is required." };
  }

  if (!synopsis) {
    return { error: "Synopsis is required." };
  }

  const parsedPages = pageCountRaw ? Number.parseInt(pageCountRaw, 10) : null;
  const pageCount =
    parsedPages && Number.isFinite(parsedPages) ? parsedPages : null;

  const parsedDate = publishedDateRaw ? new Date(publishedDateRaw) : null;
  const publishedDate =
    parsedDate && !Number.isNaN(parsedDate.getTime()) ? parsedDate : null;

  const status: "PUBLISHED" | "DRAFT" =
    statusRaw === "PUBLISHED" || statusRaw === "DRAFT" ? statusRaw : "DRAFT";

  const baseSlug = toSlug(rawSlug || title) || `book-${Date.now()}`;

  const conflict = await prisma.book.findFirst({
    where: {
      slug: baseSlug,
      ...(id ? { NOT: { id } } : {}),
    },
    select: { id: true },
  });

  const slug = conflict
    ? `${baseSlug}-${Date.now().toString().slice(-4)}`
    : baseSlug;

  const payload = {
    title,
    subtitle: subtitle || null,
    slug,
    synopsis,
    publisher: publisher || null,
    imprint: imprint || null,
    edition: edition || null,
    isbn10: isbn10 || null,
    isbn13: isbn13 || null,
    pageCount,
    publishedDate,
    buyOrRefUrl: buyOrRefUrl || null,
    status,
    publishedAt: status === "PUBLISHED" ? new Date() : null,
  };

  if (id) {
    await prisma.book.update({
      where: { id },
      data: payload,
    });
  } else {
    await prisma.book.create({
      data: {
        ...payload,
        createdById: session.user.id,
      },
    });
  }

  revalidatePath("/admin/books");
  revalidatePath("/admin");
  revalidatePath("/books");
  revalidatePath("/");
  return { ok: true };
}

export async function setMainBookAction(id: string) {
  await requireAdmin();

  await prisma.book.update({
    where: { id },
    data: {
      status: "PUBLISHED",
      publishedAt: new Date(),
    },
  });

  revalidatePath("/admin/books");
  revalidatePath("/admin");
  revalidatePath("/books");
  revalidatePath("/");
  return { ok: true };
}

export async function deleteBookAction(id: string) {
  await requireAdmin();

  await prisma.book.delete({
    where: { id },
  });

  revalidatePath("/admin/books");
  revalidatePath("/admin");
  revalidatePath("/books");
  return { ok: true };
}
