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
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from "@/components/ui/sidebar";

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

interface AdminSidebarProps {
  user: {
    name?: string | null;
    email?: string | null;
    role: Role;
  };
  signOutAction: () => Promise<void>;
}

export default function AdminSidebar({
  user,
  signOutAction,
}: AdminSidebarProps) {
  const pathname = usePathname();
  const visibleItems = NAV_ITEMS.filter((item) =>
    item.roles.includes(user.role),
  );

  const isActive = (href: string) => {
    if (href === "/admin") return pathname === "/admin";
    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <Sidebar
      collapsible="icon"
      className="border-r border-rule bg-paper-subtle/60"
    >
      {/* Desk Brand Header */}
      <SidebarHeader className="border-b border-rule px-4 py-4 group-data-[collapsible=icon]:px-2">
        <Link href="/" className="block overflow-hidden">
          {/* <p className="truncate font-mono text-[10px] uppercase tracking-[0.22em] text-ink-muted group-data-[collapsible=icon]:hidden">
            Archive Desk
          </p> */}
          <p className="mt-1 truncate font-serif text-lg tracking-tight text-ink group-data-[collapsible=icon]:mt-0 group-data-[collapsible=icon]:text-center">
            <span className="group-data-[collapsible=icon]:hidden">
              GSIhetu
            </span>
            <span className="hidden group-data-[collapsible=icon]:inline">
              GI
            </span>
          </p>
        </Link>
      </SidebarHeader>

      {/* Role-Filtered Navigation */}
      <SidebarContent className="px-1 py-4">
        <SidebarGroup>
          {/* <SidebarGroupLabel className="font-mono text-[10px] uppercase tracking-[0.18em] text-ink-muted">
            Navigation
          </SidebarGroupLabel> */}
          <SidebarGroupContent>
            <SidebarMenu>
              {visibleItems.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.href);

                return (
                  <SidebarMenuItem key={item.href}>
                    <SidebarMenuButton
                      // asChild
                      isActive={active}
                      tooltip={item.label}
                      className={`rounded-none text-xs uppercase tracking-[0.14em] transition-colors ${
                        active
                          ? "border-l-2 border-accent bg-ink text-black hover:bg-ink hover:text-paper"
                          : "border-l-2 border-transparent text-ink-muted hover:border-black hover:bg-paper hover:text-ink"
                      }`}
                    >
                      <Link
                        href={item.href}
                        className="flex w-full items-center gap-2 py-2"
                      >
                        <Icon className="h-3.5 w-3.5 shrink-0" />
                        <span>{item.label}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      {/* Session Footer + Sign Out */}
      <SidebarFooter className="border-t border-rule px-4 py-4 group-data-[collapsible=icon]:px-2">
        <div className="mb-3 space-y-1 overflow-hidden group-data-[collapsible=icon]:hidden">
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
            title="Sign Out"
            className="flex w-full cursor-pointer items-center justify-center gap-2 border border-rule bg-paper px-3 py-2 font-mono text-[11px] uppercase tracking-[0.16em] text-ink transition-colors hover:border-ink hover:bg-ink hover:text-paper group-data-[collapsible=icon]:px-0"
          >
            <LogOut className="h-3.5 w-3.5 shrink-0" />
            <span className="group-data-[collapsible=icon]:hidden">
              Sign Out
            </span>
          </button>
        </form>
      </SidebarFooter>

      {/* Clickable edge rail to toggle open/collapsed on desktop */}
      <SidebarRail />
    </Sidebar>
  );
}
