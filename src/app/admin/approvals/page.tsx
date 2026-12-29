import type { Metadata } from "next";
import { connection } from "next/server";
import { prisma, requireAdmin } from "@/lib/auth";
import AdminApprovalsClient, {
  type PendingItem,
} from "@/components/admin/AdminApprovalsClient";
import type { PublishStatus } from "../../../../generated/prisma/client";

const PENDING_STATUSES: PublishStatus[] = ["DRAFT", "FACT_CHECKED"];

export const metadata: Metadata = {
  title: "Audit & Approvals",
};

export default async function AdminApprovalsPage() {
  await connection();
  const session = await requireAdmin();
  const canApprove =
    session.user.role === "APPROVER" || session.user.role === "ADMIN";

  const [pendingPosts, pendingBooks, pendingPress, logs] = await Promise.all([
    prisma.blogPost.findMany({
      where: { status: { in: PENDING_STATUSES } },
      orderBy: { updatedAt: "desc" },
      select: {
        id: true,
        title: true,
        slug: true,
        status: true,
        updatedAt: true,
      },
    }),
    prisma.book.findMany({
      where: { status: { in: PENDING_STATUSES } },
      orderBy: { updatedAt: "desc" },
      select: {
        id: true,
        title: true,
        publisher: true,
        status: true,
        updatedAt: true,
      },
    }),
    prisma.pressItem.findMany({
      where: { status: { in: PENDING_STATUSES } },
      orderBy: { updatedAt: "desc" },
      select: {
        id: true,
        title: true,
        outlet: true,
        status: true,
        updatedAt: true,
      },
    }),
    prisma.auditLog.findMany({
      take: 100,
      orderBy: { createdAt: "desc" },
      select: {
        id: true,
        entityType: true,
        entityId: true,
        action: true,
        fromStatus: true,
        toStatus: true,
        note: true,
        snapshot: true,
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

  const pendingItems: PendingItem[] = [
    ...pendingPosts.map((post) => ({
      id: post.id,
      entityType: "BLOG_POST" as const,
      title: post.title,
      subtitle: `/words/${post.slug}`,
      status: post.status as "DRAFT" | "FACT_CHECKED",
      updatedAt: post.updatedAt.toISOString(),
      href: "/admin/words",
    })),
    ...pendingBooks.map((book) => ({
      id: book.id,
      entityType: "BOOK" as const,
      title: book.title,
      subtitle: book.publisher,
      status: book.status as "DRAFT" | "FACT_CHECKED",
      updatedAt: book.updatedAt.toISOString(),
      href: "/admin/books",
    })),
    ...pendingPress.map((item) => ({
      id: item.id,
      entityType: "PRESS_ITEM" as const,
      title: item.title,
      subtitle: item.outlet,
      status: item.status as "DRAFT" | "FACT_CHECKED",
      updatedAt: item.updatedAt.toISOString(),
      href: "/admin/press",
    })),
  ].sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : -1));

  return (
    <AdminApprovalsClient
      canApprove={canApprove}
      pendingItems={pendingItems}
      auditLogs={logs.map((log) => ({
        id: log.id,
        entityType: log.entityType,
        entityId: log.entityId,
        action: String(log.action),
        fromStatus: log.fromStatus ? String(log.fromStatus) : null,
        toStatus: log.toStatus ? String(log.toStatus) : null,
        note: log.note,
        snapshot: log.snapshot,
        actorName: log.actor?.name || log.actor?.email || "Unknown User",
        actorEmail: log.actor?.email ?? null,
        createdAt: log.createdAt.toISOString(),
      }))}
    />
  );
}
