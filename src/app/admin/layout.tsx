import { Suspense, type ReactNode } from "react";
import type { Metadata } from "next";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { requireAdmin, signOut } from "@/lib/auth";
import AdminQueryProvider from "@/components/admin/AdminQueryProvider";
import AdminNav from "@/components/admin/AdminSidebar";
import AdminTopbar from "@/components/admin/AdminTopbar";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";

export const instant = false;

export const metadata: Metadata = {
  title: {
    default: "Admin",
    template: "%s | Admin — GSIhetu",
  },
  robots: {
    index: false,
    follow: false,
    nocache: true,
    googleBot: {
      index: false,
      follow: false,
      noimageindex: true,
    },
  },
};

async function ProtectedAdminShell({ children }: { children: ReactNode }) {
  await connection();
  const session = await requireAdmin();

  const cookieStore = await cookies();
  const defaultOpen = cookieStore.get("sidebar_state")?.value !== "false";

  async function handleSignOut() {
    "use server";
    await signOut({ redirectTo: "/login" });
  }

  return (
    <AdminQueryProvider>
      <SidebarProvider defaultOpen={defaultOpen}>
        <div className="flex min-h-screen w-full bg-paper text-ink">
          <AdminNav
            user={{
              name: session.user.name,
              email: session.user.email,
              role: session.user.role,
            }}
            signOutAction={handleSignOut}
          />

          <SidebarInset className="min-w-0 flex-1 bg-paper">
            <AdminTopbar
              user={{
                name: session.user.name,
                email: session.user.email,
                role: session.user.role,
              }}
            />

            <main className="flex-1 px-6 py-8 sm:px-10 md:py-12">
              <div className="mx-auto max-w-6xl">{children}</div>
            </main>
          </SidebarInset>
        </div>
      </SidebarProvider>
    </AdminQueryProvider>
  );
}

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-paper font-mono text-xs uppercase tracking-[0.2em] text-ink-muted">
          Verifying session…
        </div>
      }
    >
      <ProtectedAdminShell>{children}</ProtectedAdminShell>
    </Suspense>
  );
}
