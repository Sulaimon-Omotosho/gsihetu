import { Suspense } from "react";
import type { Metadata } from "next";
import { connection } from "next/server";
import {
  dehydrate,
  HydrationBoundary,
  QueryClient,
} from "@tanstack/react-query";
import { prisma, requireAdmin } from "@/lib/auth";
import { overviewKeys } from "@/lib/queries/overview-keys";
import type { OverviewData } from "@/hooks/use-overview";
import AdminOverviewClient from "@/components/admin/AdminOverviewClient";

export const metadata: Metadata = {
  title: "Overview",
};

async function AdminOverviewContent() {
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

  const initialData: OverviewData = {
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
  };

  const queryClient = new QueryClient();
  queryClient.setQueryData(overviewKeys.detail, initialData);

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <AdminOverviewClient
        user={{
          name: session.user.name,
          role: String(session.user.role),
        }}
        initialData={initialData}
      />
    </HydrationBoundary>
  );
}

export default function AdminOverviewPage() {
  return (
    <Suspense
      fallback={
        <div className="h-72 animate-pulse rounded-3xl border border-rule bg-paper-subtle/60" />
      }
    >
      <AdminOverviewContent />
    </Suspense>
  );
}
