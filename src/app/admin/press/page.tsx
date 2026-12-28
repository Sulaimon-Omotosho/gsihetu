import type { Metadata } from "next";
import { connection } from "next/server";
import { prisma, requireAdmin } from "@/lib/auth";
import AdminPressClient from "@/components/admin/AdminPressClient";

export const metadata: Metadata = {
  title: "Press & Broadcasts",
};

export default async function AdminPressPage() {
  await connection();
  await requireAdmin();

  const items = await prisma.pressItem.findMany({
    orderBy: [
      { isFeatured: "desc" },
      { publishedDate: "desc" },
      { updatedAt: "desc" },
    ],
    select: {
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
      status: true,
      updatedAt: true,
      thumbnail: {
        select: {
          url: true,
        },
      },
    },
  });

  return (
    <AdminPressClient
      items={items.map((item) => ({
        id: item.id,
        slug: item.slug,
        type: String(item.type).toUpperCase() === "VIDEO" ? "VIDEO" : "ARTICLE",
        title: item.title,
        outlet: item.outlet,
        url: item.url,
        summary: item.summary,
        topic: item.topic,
        publishedDate: item.publishedDate
          ? item.publishedDate.toISOString()
          : null,
        durationSec: item.durationSec,
        isFeatured: item.isFeatured,
        isBroken: item.isBroken,
        httpStatus: item.httpStatus,
        status: String(item.status),
        updatedAt: item.updatedAt.toISOString(),
        thumbnailUrl: item.thumbnail?.url ?? null,
      }))}
    />
  );
}
