"use client";

// import Link from "next/link";
// import { ArrowUpRight, Plus } from "lucide-react";
// import { Button } from "@/components/ui/button";
import { usePathname } from "next/navigation";
import type { Role } from "../../../generated/prisma/client";
import { SidebarTrigger } from "@/components/ui/sidebar";

const ROUTE_META: { prefix: string; label: string; kicker: string }[] = [
  { prefix: "/admin/words", label: "Blog Posts", kicker: "Editorial" },
  { prefix: "/admin/books", label: "Books", kicker: "Catalog" },
  { prefix: "/admin/press", label: "Press & Media", kicker: "Coverage" },
  { prefix: "/admin/media", label: "Media Library", kicker: "Assets" },
  {
    prefix: "/admin/approvals",
    label: "Audit & Approvals",
    kicker: "Governance",
  },
  { prefix: "/admin/users", label: "Users & Roles", kicker: "Access" },
  { prefix: "/admin", label: "Overview", kicker: "Archive Desk" },
];

interface AdminTopbarProps {
  user: {
    name?: string | null;
    email?: string | null;
    role: Role;
  };
}

export default function AdminTopbar({ user }: AdminTopbarProps) {
  const pathname = usePathname();

  const current =
    ROUTE_META.find((item) =>
      item.prefix === "/admin"
        ? pathname === "/admin"
        : pathname === item.prefix || pathname.startsWith(`${item.prefix}/`),
    ) ?? ROUTE_META[ROUTE_META.length - 1];

  return (
    <header className="sticky top-0 z-30 flex h-16 w-full shrink-0 items-center justify-between shadow-2xl bg-paper/90 px-4 backdrop-blur-md sm:px-8">
      {/* Left: Sidebar toggle + Editorial desk title */}
      <div className="flex min-w-0 items-center gap-3">
        <SidebarTrigger className="h-8 w-8 cursor-pointer rounded-none text-ink hover:bg-paper-subtle hover:text-gray-400" />
        <span className="h-5 w-px bg-rule" aria-hidden="true" />

        <div className="flex min-w-0 items-baseline gap-2.5">
          {/* <Link
            href="/admin"
            className="shrink-0 font-serif text-lg font-medium tracking-tight text-ink transition-colors hover:text-accent"
          >
            GSIhetu
          </Link> */}
          {/* <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-muted">
            /
          </span> */}
          <div className="flex min-w-0 items-baseline gap-2">
            <span className="hidden font-mono text-[10px] uppercase tracking-[0.18em] text-ink-muted md:inline">
              {current.kicker}
            </span>
            <h1 className="truncate font-serif text-base text-ink sm:text-lg">
              {current.label}
            </h1>
          </div>
        </div>
      </div>

      {/* Right: Role indicator + Quick desk utilities */}
      <div className="flex shrink-0 items-center gap-2 sm:gap-3">
        <span className="hidden border border-rule bg-paper-subtle/70 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.16em] text-accent sm:inline-block">
          {user.role}
        </span>
        {/* 
        <Button
          variant="outline"
          size="sm"
          nativeButton={false}
          render={<Link href="/admin/words" />}
          className="hidden h-8 rounded-none border-rule bg-paper px-3 font-mono text-[10px] uppercase tracking-[0.16em] text-ink hover:border-ink hover:bg-ink hover:text-paper md:inline-flex"
        >
          <Plus className="mr-1.5 h-3 w-3" />
          <span>New Entry</span>
        </Button>

        <Button
          variant="ghost"
          size="sm"
          nativeButton={false}
          render={<Link href="/" target="_blank" rel="noopener noreferrer" />}
          className="h-8 gap-1 rounded-none px-2.5 font-mono text-[10px] uppercase tracking-[0.16em] text-ink-muted hover:bg-transparent hover:text-ink"
        >
          <span className="hidden sm:inline">View Site</span>
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Button> */}
      </div>
    </header>
  );
}
