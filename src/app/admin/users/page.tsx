import type { Metadata } from "next";
import { connection } from "next/server";
import { prisma, requireAdmin } from "@/lib/auth";
import AdminUsersClient, {
  type UserRow,
} from "@/components/admin/AdminUsersClient";

export const metadata: Metadata = {
  title: "Users & Roles",
};

export default async function AdminUsersPage() {
  await connection();
  const session = await requireAdmin();
  const canManage = session.user.role === "ADMIN";

  const users = await prisma.user.findMany({
    orderBy: [{ isActive: "desc" }, { role: "asc" }, { createdAt: "desc" }],
    select: {
      id: true,
      email: true,
      name: true,
      firstName: true,
      lastName: true,
      image: true,
      role: true,
      isActive: true,
      emailVerified: true,
      createdAt: true,
      accounts: {
        where: { provider: "google" },
        select: { id: true },
        take: 1,
      },
      _count: {
        select: {
          posts: true,
          books: true,
          press: true,
          auditLogs: true,
        },
      },
    },
  });

  const rows: UserRow[] = users.map((u) => ({
    id: u.id,
    email: u.email,
    name: u.name,
    firstName: u.firstName,
    lastName: u.lastName,
    image: u.image,
    role: u.role,
    isActive: u.isActive,
    emailVerified: u.emailVerified ? u.emailVerified.toISOString() : null,
    hasGoogleAccount: u.accounts.length > 0,
    createdAt: u.createdAt.toISOString(),
    counts: u._count,
  }));

  return (
    <AdminUsersClient
      users={rows}
      currentUserId={session.user.id}
      canManage={canManage}
    />
  );
}
