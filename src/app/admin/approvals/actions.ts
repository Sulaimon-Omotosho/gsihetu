"use server";

import { revalidatePath } from "next/cache";
import { prisma, requireAdmin } from "@/lib/auth";
import type {
  AuditAction,
  EntityType,
  Prisma,
  PublishStatus,
} from "../../../../generated/prisma/client";

export type ApprovalEntityType = EntityType;
export type ApprovalDecision = "VERIFY" | "PUBLISH" | "UNPUBLISH";

async function assertApprover() {
  const session = await requireAdmin();
  if (session.user.role !== "APPROVER" && session.user.role !== "ADMIN") {
    throw new Error("Only approvers or admins can record approval actions.");
  }
  return session;
}

export async function decideApprovalAction(input: {
  entityType: Extract<EntityType, "BLOG_POST" | "BOOK" | "PRESS_ITEM">;
  entityId: string;
  decision: ApprovalDecision;
  note?: string;
}): Promise<{ ok: true }> {
  const session = await assertApprover();
  const { entityType, entityId, decision } = input;
  const note = input.note?.trim() || null;

  const auditAction: AuditAction =
    decision === "VERIFY"
      ? "VERIFY"
      : decision === "PUBLISH"
        ? "PUBLISH"
        : "UNPUBLISH";

  const nextStatus: PublishStatus =
    decision === "VERIFY"
      ? "FACT_CHECKED"
      : decision === "PUBLISH"
        ? "PUBLISHED"
        : "DRAFT";

  await prisma.$transaction(async (tx) => {
    if (entityType === "BLOG_POST") {
      const prior = await tx.blogPost.findUnique({ where: { id: entityId } });
      if (!prior) throw new Error("Essay not found.");

      const fromStatus = prior.status;

      await tx.blogPost.update({
        where: { id: entityId },
        data: {
          status: nextStatus,
          ...(decision === "PUBLISH" ? { publishedAt: new Date() } : {}),
        },
      });

      await tx.auditLog.create({
        data: {
          entityType: "BLOG_POST",
          entityId,
          action: auditAction,
          fromStatus,
          toStatus: nextStatus,
          note,
          snapshot: prior as unknown as Prisma.InputJsonValue,
          actorId: session.user.id,
        },
      });
    } else if (entityType === "BOOK") {
      const prior = await tx.book.findUnique({ where: { id: entityId } });
      if (!prior) throw new Error("Book not found.");

      const fromStatus = prior.status;
      const now = new Date();

      await tx.book.update({
        where: { id: entityId },
        data: {
          status: nextStatus,
          ...(decision === "VERIFY"
            ? { verifiedById: session.user.id, verifiedAt: now }
            : decision === "PUBLISH"
              ? {
                  publishedAt: now,
                  publishedById: session.user.id,
                  verifiedById: prior.verifiedById ?? session.user.id,
                  verifiedAt: prior.verifiedAt ?? now,
                }
              : {}),
        },
      });

      await tx.auditLog.create({
        data: {
          entityType: "BOOK",
          entityId,
          action: auditAction,
          fromStatus,
          toStatus: nextStatus,
          note,
          snapshot: prior as unknown as Prisma.InputJsonValue,
          actorId: session.user.id,
        },
      });
    } else {
      const prior = await tx.pressItem.findUnique({ where: { id: entityId } });
      if (!prior) throw new Error("Press item not found.");

      const fromStatus = prior.status;
      const now = new Date();

      await tx.pressItem.update({
        where: { id: entityId },
        data: {
          status: nextStatus,
          ...(decision === "VERIFY"
            ? { verifiedById: session.user.id, verifiedAt: now }
            : decision === "PUBLISH"
              ? {
                  publishedAt: now,
                  publishedById: session.user.id,
                  verifiedById: prior.verifiedById ?? session.user.id,
                  verifiedAt: prior.verifiedAt ?? now,
                }
              : {}),
        },
      });

      await tx.auditLog.create({
        data: {
          entityType: "PRESS_ITEM",
          entityId,
          action: auditAction,
          fromStatus,
          toStatus: nextStatus,
          note,
          snapshot: prior as unknown as Prisma.InputJsonValue,
          actorId: session.user.id,
        },
      });
    }
  });

  revalidatePath("/admin/approvals");
  revalidatePath("/admin");
  revalidatePath("/admin/words");
  revalidatePath("/admin/books");
  revalidatePath("/admin/press");
  return { ok: true };
}
