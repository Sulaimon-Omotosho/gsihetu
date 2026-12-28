"use server";

import { revalidatePath } from "next/cache";
import { prisma, requireAdmin } from "@/lib/auth";
import type { Prisma, Role } from "../../../../generated/prisma/client";

const VALID_ROLES: Role[] = ["EDITOR", "APPROVER", "ADMIN"];

function normalizeRole(raw: string): Role {
  const upper = raw.trim().toUpperCase();
  return VALID_ROLES.includes(upper as Role) ? (upper as Role) : "EDITOR";
}

function buildDisplayName(
  firstName: string | null,
  lastName: string | null,
  name: string | null,
): string | null {
  const combined = [firstName, lastName].filter(Boolean).join(" ").trim();
  return combined || name || null;
}

async function assertSuperAdmin() {
  const session = await requireAdmin();
  if (session.user.role !== "ADMIN") {
    throw new Error("Only administrators can manage user accounts and roles.");
  }
  return session;
}

export async function upsertUserAction(
  formData: FormData,
): Promise<{ ok?: true; error?: string }> {
  const session = await assertSuperAdmin();

  const id = String(formData.get("id") ?? "").trim();
  const email = String(formData.get("email") ?? "")
    .trim()
    .toLowerCase();
  const firstName = String(formData.get("firstName") ?? "").trim() || null;
  const lastName = String(formData.get("lastName") ?? "").trim() || null;
  const rawName = String(formData.get("name") ?? "").trim() || null;
  const role = normalizeRole(String(formData.get("role") ?? "EDITOR"));
  const isActive = formData.get("isActive") === "on";
  const note = String(formData.get("note") ?? "").trim() || null;

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { error: "Enter a valid email address." };
  }

  const displayName = buildDisplayName(firstName, lastName, rawName);

  const conflict = await prisma.user.findFirst({
    where: {
      email,
      ...(id ? { NOT: { id } } : {}),
    },
    select: { id: true },
  });

  if (conflict) {
    return { error: "An account with this email already exists." };
  }

  if (id) {
    const prior = await prisma.user.findUnique({ where: { id } });
    if (!prior) {
      return { error: "User record not found." };
    }

    if (id === session.user.id && !isActive) {
      return { error: "You cannot deactivate your own active session." };
    }

    if (
      prior.role === "ADMIN" &&
      prior.isActive &&
      (role !== "ADMIN" || !isActive)
    ) {
      const otherAdmins = await prisma.user.count({
        where: {
          id: { not: id },
          role: "ADMIN",
          isActive: true,
        },
      });
      if (otherAdmins === 0) {
        return {
          error: "At least one active administrator must remain on the desk.",
        };
      }
    }

    await prisma.$transaction(async (tx) => {
      const updated = await tx.user.update({
        where: { id },
        data: {
          email,
          firstName,
          lastName,
          name: displayName,
          role,
          isActive,
        },
      });

      await tx.auditLog.create({
        data: {
          entityType: "USER",
          entityId: updated.id,
          action: "UPDATE",
          note: note ?? `Updated role (${role}) / active (${isActive})`,
          snapshot: {
            email: prior.email,
            name: prior.name,
            firstName: prior.firstName,
            lastName: prior.lastName,
            role: prior.role,
            isActive: prior.isActive,
          } as Prisma.InputJsonValue,
          actorId: session.user.id,
        },
      });
    });
  } else {
    await prisma.$transaction(async (tx) => {
      const created = await tx.user.create({
        data: {
          email,
          firstName,
          lastName,
          name: displayName,
          role,
          isActive,
        },
      });

      await tx.auditLog.create({
        data: {
          entityType: "USER",
          entityId: created.id,
          action: "CREATE",
          note: note ?? `Provisioned ${role} account`,
          snapshot: {
            email: created.email,
            role: created.role,
            isActive: created.isActive,
          } as Prisma.InputJsonValue,
          actorId: session.user.id,
        },
      });
    });
  }

  revalidatePath("/admin/users");
  revalidatePath("/admin");
  revalidatePath("/admin/approvals");
  return { ok: true };
}

export async function toggleUserActiveAction(
  id: string,
  nextActive: boolean,
): Promise<{ ok?: true; error?: string }> {
  const session = await assertSuperAdmin();

  if (id === session.user.id && !nextActive) {
    return { error: "You cannot deactivate your own account." };
  }

  const prior = await prisma.user.findUnique({ where: { id } });
  if (!prior) {
    return { error: "User record not found." };
  }

  if (prior.role === "ADMIN" && prior.isActive && !nextActive) {
    const otherAdmins = await prisma.user.count({
      where: {
        id: { not: id },
        role: "ADMIN",
        isActive: true,
      },
    });
    if (otherAdmins === 0) {
      return {
        error: "At least one active administrator must remain on the desk.",
      };
    }
  }

  await prisma.$transaction(async (tx) => {
    await tx.user.update({
      where: { id },
      data: { isActive: nextActive },
    });

    await tx.auditLog.create({
      data: {
        entityType: "USER",
        entityId: id,
        action: "UPDATE",
        note: nextActive
          ? "Activated user account"
          : "Deactivated user account",
        snapshot: {
          email: prior.email,
          role: prior.role,
          isActive: prior.isActive,
        } as Prisma.InputJsonValue,
        actorId: session.user.id,
      },
    });
  });

  revalidatePath("/admin/users");
  revalidatePath("/admin");
  revalidatePath("/admin/approvals");
  return { ok: true };
}
