import { Suspense } from "react";
import { connection } from "next/server";
import { prisma, requireAdmin } from "@/lib/auth";
import AdminOverviewClient from "@/components/admin/AdminOverviewClient";

export const metadata = {
  title: "Overview | Archive Admin",
};

async function AdminOverviewContent() {
  await connection();
  const session = await requireAdmin();

  const [posts, books, press, draftPosts, factCheckedPosts, brokenPress] =
    await Promise.all([
      prisma.blogPost.count(),
      prisma.book.count(),
      prisma.pressItem.count(),
      prisma.blogPost.count({ where: { status: "DRAFT" } }),
      prisma.blogPost.count({ where: { status: "FACT_CHECKED" } }),
      prisma.pressItem.count({ where: { isBroken: true } }),
    ]);

  return (
    <AdminOverviewClient
      initialCounts={{
        posts,
        books,
        press,
        draftPosts,
        factCheckedPosts,
        brokenPress,
      }}
      userRole={session.user.role}
      userName={session.user.name}
    />
  );
}

export default function AdminOverviewPage() {
  return (
    <Suspense
      fallback={
        <div className="py-16 font-mono text-xs uppercase tracking-[0.18em] text-ink-muted">
          Loading desk counts…
        </div>
      }
    >
      <AdminOverviewContent />
    </Suspense>
  );
}
