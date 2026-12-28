import type { Metadata } from "next";
import { connection } from "next/server";
import { prisma, requireAdmin } from "@/lib/auth";
import AdminOverviewClient from "@/components/admin/AdminOverviewClient";

export const metadata: Metadata = {
  title: "Overview",
};

export default async function AdminOverviewPage() {
  await connection();
  const session = await requireAdmin();

  const [
    publishedPosts,
    draftPosts,
    booksCount,
    pressCount,
    activeUsers,
    recentPosts,
    recentAudit,
  ] = await Promise.all([
    prisma.blogPost.count({ where: { status: "PUBLISHED" } }),
    prisma.blogPost.count({ where: { status: "DRAFT" } }),
    prisma.book.count(),
    prisma.pressItem.count(),
    prisma.user.count({ where: { isActive: true } }),
    prisma.blogPost.findMany({
      take: 6,
      orderBy: { updatedAt: "desc" },
      select: {
        id: true,
        title: true,
        status: true,
        slug: true,
        updatedAt: true,
      },
    }),
    prisma.auditLog.findMany({
      take: 6,
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        action: true,
        entityType: true,
        createdAt: true,
        actor: {
          select: {
            name: true,
            email: true,
          },
        },
      },
    }),
  ]);

  const pendingApprovals = 0; // Wire to your exact approval status/enum when ready

  return (
    <AdminOverviewClient
      user={{
        name: session.user.name,
        role: session.user.role,
      }}
      stats={{
        publishedPosts,
        draftPosts,
        pendingApprovals,
        booksCount,
        pressCount,
        activeUsers,
      }}
      recentPosts={recentPosts.map((post) => ({
        id: post.id,
        title: post.title,
        status: String(post.status),
        slug: post.slug,
        updatedAt: post.updatedAt.toISOString(),
      }))}
      recentAudit={recentAudit.map((entry) => ({
        id: entry.id,
        action: entry.action,
        entityType: entry.entityType,
        actorName: entry.actor?.name || entry.actor?.email || "System",
        createdAt: entry.createdAt.toISOString(),
      }))}
    />
  );
}
