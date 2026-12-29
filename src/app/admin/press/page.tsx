import { Suspense } from "react";
import { connection } from "next/server";
import { requireAdmin } from "@/lib/auth";
import AdminPressClient from "@/components/admin/AdminPressClient";

async function AdminPressGate() {
  await connection();
  await requireAdmin();
  return <AdminPressClient />;
}

export default function AdminPressPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-6 p-6 sm:p-8">
          <div className="h-36 animate-pulse rounded-[2rem] border border-rule/70 bg-paper-subtle/50" />
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div
                key={idx}
                className="h-24 animate-pulse rounded-3xl border border-rule/70 bg-paper-subtle/40"
              />
            ))}
          </div>
          <div className="h-72 animate-pulse rounded-[2rem] border border-rule/70 bg-paper-subtle/30" />
        </div>
      }
    >
      <AdminPressGate />
    </Suspense>
  );
}
