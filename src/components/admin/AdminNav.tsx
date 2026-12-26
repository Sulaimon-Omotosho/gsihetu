"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  FileText,
  Image as ImageIcon,
  LayoutDashboard,
  LogOut,
  Newspaper,
  ShieldCheck,
  Users,
} from "lucide-react";
import type { Role } from "../../../generated/prisma/client";

interface NavItem {
  label: string;
  href: string;
  icon: typeof LayoutDashboard;
  roles: Role[];
}

const NAV_ITEMS: NavItem[] = [
  {
    label: "Overview",
    href: "/admin",
    icon: LayoutDashboard,
    roles: ["EDITOR", "APPROVER", "ADMIN"],
  },
  {
    label: "Blog Posts",
    href: "/admin/words",
    icon: FileText,
    roles: ["EDITOR", "APPROVER", "ADMIN"],
  },
  {
    label: "Books",
    href: "/admin/books",
    icon: BookOpen,
    roles: ["EDITOR", "APPROVER", "ADMIN"],
  },
  {
    label: "Press & Media",
    href: "/admin/press",
    icon: Newspaper,
    roles: ["EDITOR", "APPROVER", "ADMIN"],
  },
  {
    label: "Media Library",
    href: "/admin/media",
    icon: ImageIcon,
    roles: ["EDITOR", "APPROVER", "ADMIN"],
  },
  {
    label: "Audit & Approvals",
    href: "/admin/approvals",
    icon: ShieldCheck,
    roles: ["APPROVER", "ADMIN"],
  },
  {
    label: "Users & Roles",
    href: "/admin/users",
    icon: Users,
    roles: ["ADMIN"],
  },
];

interface AdminNavProps {
  user: {
    name?: string | null;
    email?: string | null;
    role: Role;
  };
  signOutAction: () => Promise<void>;
}

export default function AdminNav({ user, signOutAction }: AdminNavProps) {
  const pathname = usePathname();
  const visibleItems = NAV_ITEMS.filter((item) =>
    item.roles.includes(user.role),
  );

  const isActive = (href: string) => {
    if (href === "/admin") return pathname === "/admin";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <aside className="flex w-full shrink-0 flex-col justify-between border-b border-rule bg-paper-subtle/60 md:min-h-screen md:w-64 md:border-b-0 md:border-r">
      <div>
        {/* Desk Brand Header */}
        <div className="border-b border-rule px-6 py-6">
          <Link href="/" className="block">
            <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-ink-muted">
              Archive Desk
            </p>
            <p className="mt-1 font-serif text-xl tracking-tight text-ink">
              Dr. Godswill Ihetu
            </p>
          </Link>
        </div>

        {/* Role-Filtered Navigation */}
        <nav aria-label="Admin navigation" className="px-3 py-5">
          <ul className="flex gap-1 overflow-x-auto md:flex-col md:space-y-1 md:overflow-visible">
            {visibleItems.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.href);

              return (
                <li key={item.href} className="shrink-0">
                  <Link
                    href={item.href}
                    className={`flex items-center gap-3 px-3.5 py-2.5 text-xs uppercase tracking-[0.14em] transition-colors ${
                      active
                        ? "border-l-2 border-accent bg-ink text-paper"
                        : "border-l-2 border-transparent text-ink-muted hover:border-ink/30 hover:bg-paper hover:text-ink"
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5 shrink-0" />
                    <span>{item.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>

      {/* Session Footer + Sign Out */}
      <div className="border-t border-rule px-6 py-5">
        <div className="mb-4 space-y-1">
          <div className="flex items-center justify-between gap-2">
            <span className="truncate text-xs font-medium text-ink">
              {user.name || "Editorial Member"}
            </span>
            <span className="border border-rule bg-paper px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.14em] text-accent">
              {user.role}
            </span>
          </div>
          {user.email && (
            <p className="truncate font-mono text-[11px] text-ink-muted">
              {user.email}
            </p>
          )}
        </div>

        <form action={signOutAction}>
          <button
            type="submit"
            className="flex w-full cursor-pointer items-center justify-center gap-2 border border-rule bg-paper px-4 py-2.5 font-mono text-[11px] uppercase tracking-[0.16em] text-ink transition-colors hover:border-ink hover:bg-ink hover:text-paper"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </form>
      </div>
    </aside>
  );
}
