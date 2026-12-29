import { NextResponse } from "next/server";
import { prisma, requireAdmin } from "@/lib/auth";

export async function GET() {
  await requireAdmin();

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

  return NextResponse.json({
    data: {
      stats: {
        publishedPosts,
        draftPosts,
        pendingApprovals: 0,
        booksCount,
        pressCount,
        activeUsers,
      },
      recentPosts: recentPosts.map((post) => ({
        id: post.id,
        title: post.title,
        status: String(post.status),
        slug: post.slug,
        updatedAt: post.updatedAt.toISOString(),
      })),
      recentAudit: recentAudit.map((entry) => ({
        id: entry.id,
        action: String(entry.action),
        entityType: String(entry.entityType),
        actorName: entry.actor?.name || entry.actor?.email || "System",
        createdAt: entry.createdAt.toISOString(),
      })),
    },
  });
}
