"use client";

import { useEffect, useMemo, useState, useTransition } from "react";
import {
  CheckCircle2,
  Pencil,
  Power,
  Search,
  Shield,
  UserPlus,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  toggleUserActiveAction,
  upsertUserAction,
} from "@/app/admin/users/actions";
import Image from "next/image";

export interface UserRow {
  id: string;
  email: string;
  name: string | null;
  firstName: string | null;
  lastName: string | null;
  image: string | null;
  role: "EDITOR" | "APPROVER" | "ADMIN";
  isActive: boolean;
  emailVerified: string | null;
  hasGoogleAccount: boolean;
  createdAt: string;
  counts: {
    posts: number;
    books: number;
    press: number;
    auditLogs: number;
  };
}

interface AdminUsersClientProps {
  users: UserRow[];
  currentUserId: string;
  canManage: boolean;
}

type RoleFilter = "ALL" | "ADMIN" | "APPROVER" | "EDITOR" | "INACTIVE";

function formatDate(iso: string) {
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(iso));
}

function getInitials(user: UserRow) {
  const source =
    user.name ||
    [user.firstName, user.lastName].filter(Boolean).join(" ") ||
    user.email;
  return source
    .split(/[\s@]+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export default function AdminUsersClient({
  users,
  currentUserId,
  canManage,
}: AdminUsersClientProps) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<RoleFilter>("ALL");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<UserRow | null>(null);
  const [feedbackError, setFeedbackError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    if (!drawerOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setDrawerOpen(false);
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [drawerOpen]);

  const counts = useMemo(
    () => ({
      ALL: users.length,
      ADMIN: users.filter((u) => u.role === "ADMIN" && u.isActive).length,
      APPROVER: users.filter((u) => u.role === "APPROVER" && u.isActive).length,
      EDITOR: users.filter((u) => u.role === "EDITOR" && u.isActive).length,
      INACTIVE: users.filter((u) => !u.isActive).length,
    }),
    [users],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return users.filter((user) => {
      const matchesFilter =
        filter === "ALL" ||
        (filter === "INACTIVE"
          ? !user.isActive
          : user.isActive && user.role === filter);

      const matchesQuery =
        !q ||
        user.email.toLowerCase().includes(q) ||
        (user.name ?? "").toLowerCase().includes(q) ||
        (user.firstName ?? "").toLowerCase().includes(q) ||
        (user.lastName ?? "").toLowerCase().includes(q) ||
        user.role.toLowerCase().includes(q);

      return matchesFilter && matchesQuery;
    });
  }, [users, filter, query]);

  function openCreate() {
    setEditingUser(null);
    setFeedbackError(null);
    setDrawerOpen(true);
  }

  function openEdit(user: UserRow) {
    setEditingUser(user);
    setFeedbackError(null);
    setDrawerOpen(true);
  }

  function handleSave(formData: FormData) {
    setFeedbackError(null);
    startTransition(async () => {
      const res = await upsertUserAction(formData);
      if (res?.error) {
        setFeedbackError(res.error);
        return;
      }
      setDrawerOpen(false);
    });
  }

  function handleToggleActive(user: UserRow) {
    setFeedbackError(null);
    startTransition(async () => {
      const res = await toggleUserActiveAction(user.id, !user.isActive);
      if (res?.error) {
        setFeedbackError(res.error);
      }
    });
  }

  return (
    <div className="space-y-9">
      {/* Masthead */}
      <section className="flex flex-col justify-between gap-6 border-b border-rule pb-8 md:flex-row md:items-end">
        <div className="space-y-2">
          <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-ink-muted">
            Access Control · Roster
          </p>
          <h2 className="font-serif text-3xl tracking-tight text-ink sm:text-4xl">
            Users & <span className="italic">Roles</span>
          </h2>
          <p className="max-w-xl text-sm leading-relaxed text-ink-muted">
            Pre-provision invite-only Google OAuth accounts, assign editorial
            authorities, and suspend or reinstate desk access.
          </p>
        </div>

        {canManage && (
          <Button
            size="sm"
            onClick={openCreate}
            className="h-9 cursor-pointer rounded-none bg-ink px-4 font-mono text-[11px] uppercase tracking-[0.14em] text-paper hover:bg-accent"
          >
            <UserPlus className="mr-1.5 h-3.5 w-3.5" />
            <span>Add User</span>
          </Button>
        )}
      </section>

      {/* Compact Role Strip */}
      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: "Active Admins", value: counts.ADMIN },
          { label: "Approvers", value: counts.APPROVER },
          { label: "Editors", value: counts.EDITOR },
          { label: "Suspended", value: counts.INACTIVE },
        ].map((card) => (
          <div
            key={card.label}
            className="border border-rule bg-paper-subtle/40 px-4 py-3.5"
          >
            <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-ink-muted">
              {card.label}
            </p>
            <p className="mt-1 font-serif text-2xl text-ink">{card.value}</p>
          </div>
        ))}
      </section>

      {feedbackError && !drawerOpen && (
        <p className="border border-red-300 bg-red-50 px-4 py-3 text-xs text-red-800">
          {feedbackError}
        </p>
      )}

      {/* Filter & Search Bar */}
      <section className="flex flex-col justify-between gap-4 border-b border-rule pb-4 lg:flex-row lg:items-center">
        <div
          role="tablist"
          aria-label="Filter users by role or status"
          className="flex flex-wrap gap-1"
        >
          {(
            [
              { key: "ALL", label: "All Accounts" },
              { key: "ADMIN", label: "Admins" },
              { key: "APPROVER", label: "Approvers" },
              { key: "EDITOR", label: "Editors" },
              { key: "INACTIVE", label: "Suspended" },
            ] as const
          ).map((tab) => {
            const active = filter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setFilter(tab.key)}
                className={`cursor-pointer border px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] transition-colors ${
                  active
                    ? "border-ink bg-ink text-paper"
                    : "border-transparent text-ink-muted hover:border-rule hover:bg-paper-subtle/60 hover:text-ink"
                }`}
              >
                {tab.label} ({counts[tab.key]})
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-muted" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search name, email, role..."
            className="h-9 w-full border border-rule bg-paper pl-9 pr-3 text-xs text-ink placeholder:text-ink-muted/70 focus:border-ink focus:outline-none"
          />
        </div>
      </section>

      {/* Roster Table */}
      <section className="border border-rule bg-paper">
        <div className="overflow-x-auto">
          <table className="w-full min-w-190 border-collapse text-left">
            <thead>
              <tr className="border-b border-rule bg-paper-subtle/40 font-mono text-[10px] uppercase tracking-[0.18em] text-ink-muted">
                <th className="px-6 py-3 font-medium">Member</th>
                <th className="px-4 py-3 font-medium">Role</th>
                <th className="px-4 py-3 font-medium">Auth & Status</th>
                <th className="px-4 py-3 font-medium">Output</th>
                <th className="px-4 py-3 font-medium">Added</th>
                {canManage && (
                  <th className="px-6 py-3 text-right font-medium">Actions</th>
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-rule">
              {filtered.map((user) => {
                const isSelf = user.id === currentUserId;
                const totalContributions =
                  user.counts.posts + user.counts.books + user.counts.press;

                return (
                  <tr
                    key={user.id}
                    className="group transition-colors hover:bg-paper-subtle/40"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3.5">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden border border-rule bg-paper-subtle/70 font-mono text-[10px] uppercase text-ink">
                          {user.image ? (
                            <Image
                              src={user.image}
                              alt={user.name ?? user.email}
                              width={36}
                              height={36}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            getInitials(user)
                          )}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <p className="truncate font-serif text-base text-ink">
                              {user.name ||
                                [user.firstName, user.lastName]
                                  .filter(Boolean)
                                  .join(" ") ||
                                "Invited Member"}
                            </p>
                            {isSelf && (
                              <span className="border border-rule px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.14em] text-ink-muted">
                                You
                              </span>
                            )}
                          </div>
                          <p className="truncate font-mono text-[10px] text-ink-muted">
                            {user.email}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-4 py-4">
                      <span
                        className={`inline-flex items-center gap-1 border px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.14em] ${
                          user.role === "ADMIN"
                            ? "border-ink/20 bg-ink text-paper"
                            : user.role === "APPROVER"
                              ? "border-accent/40 bg-paper text-accent"
                              : "border-rule bg-paper-subtle text-ink-muted"
                        }`}
                      >
                        <Shield className="h-2.5 w-2.5" />
                        {user.role}
                      </span>
                    </td>

                    <td className="px-4 py-4">
                      <div className="flex flex-col gap-1">
                        <span
                          className={`inline-flex w-fit items-center gap-1 font-mono text-[10px] uppercase tracking-[0.14em] ${
                            user.isActive ? "text-ink" : "text-red-700"
                          }`}
                        >
                          <CheckCircle2 className="h-3 w-3" />
                          {user.isActive ? "Active" : "Suspended"}
                        </span>
                        <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-ink-muted">
                          {user.hasGoogleAccount
                            ? "Google Linked"
                            : "Pre-provisioned"}
                        </span>
                      </div>
                    </td>

                    <td className="px-4 py-4 font-mono text-[10px] text-ink-muted">
                      {totalContributions} items · {user.counts.auditLogs} logs
                    </td>

                    <td className="px-4 py-4 font-mono text-[11px] text-ink-muted">
                      {formatDate(user.createdAt)}
                    </td>

                    {canManage && (
                      <td className="px-6 py-4 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => openEdit(user)}
                            className="inline-flex cursor-pointer items-center gap-1 border border-rule bg-paper px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-ink hover:border-ink"
                          >
                            <Pencil className="h-3 w-3" />
                            Edit
                          </button>

                          <button
                            type="button"
                            disabled={isPending || isSelf}
                            onClick={() => handleToggleActive(user)}
                            title={
                              isSelf
                                ? "Cannot suspend your own active account"
                                : user.isActive
                                  ? "Suspend access"
                                  : "Restore access"
                            }
                            className="inline-flex cursor-pointer items-center gap-1 border border-rule bg-paper px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-ink-muted hover:border-ink hover:text-ink disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            <Power className="h-3 w-3" />
                            {user.isActive ? "Suspend" : "Activate"}
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Slow Slide-Over Add / Edit User Drawer */}
      <div
        className={`fixed inset-0 z-50 flex justify-end transition-opacity duration-500 ease-in-out ${
          drawerOpen
            ? "pointer-events-auto opacity-100"
            : "pointer-events-none opacity-0"
        }`}
        role="dialog"
        aria-modal={drawerOpen}
        aria-hidden={!drawerOpen}
        aria-labelledby="user-drawer-title"
      >
        <div
          onClick={() => setDrawerOpen(false)}
          className="absolute inset-0 bg-black/40 backdrop-blur-[1px]"
        />

        <div
          className={`relative flex h-full w-full max-w-lg flex-col border-l border-rule bg-paper transition-transform duration-500 ease-in-out ${
            drawerOpen ? "translate-x-0" : "translate-x-full"
          }`}
        >
          <div className="flex items-center justify-between border-b border-rule px-6 py-4">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-muted">
                Access Control
              </p>
              <h3
                id="user-drawer-title"
                className="font-serif text-xl text-ink"
              >
                {editingUser ? "Edit Member" : "Invite & Add User"}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              className="cursor-pointer p-1.5 text-ink-muted hover:text-ink"
              aria-label="Close drawer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <form
            key={editingUser?.id ?? "new-user"}
            action={handleSave}
            className="flex flex-1 flex-col justify-between overflow-y-auto px-6 py-6"
          >
            <div className="space-y-5">
              {editingUser && (
                <input type="hidden" name="id" value={editingUser.id} />
              )}

              {feedbackError && (
                <p className="border border-red-300 bg-red-50 px-3 py-2 text-xs text-red-800">
                  {feedbackError}
                </p>
              )}

              <div className="space-y-1.5">
                <label
                  htmlFor="user-email"
                  className="block font-mono text-[10px] uppercase tracking-[0.18em] text-ink-muted"
                >
                  Google Email Address *
                </label>
                <input
                  id="user-email"
                  name="email"
                  type="email"
                  required
                  defaultValue={editingUser?.email ?? ""}
                  placeholder="editor@gsihetu-archive.org"
                  className="h-10 w-full border border-rule bg-paper px-3 font-mono text-xs text-ink focus:border-ink focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label
                    htmlFor="user-first-name"
                    className="block font-mono text-[10px] uppercase tracking-[0.18em] text-ink-muted"
                  >
                    First Name
                  </label>
                  <input
                    id="user-first-name"
                    name="firstName"
                    defaultValue={editingUser?.firstName ?? ""}
                    placeholder="First name"
                    className="h-9 w-full border border-rule bg-paper px-3 text-xs text-ink focus:border-ink focus:outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="user-last-name"
                    className="block font-mono text-[10px] uppercase tracking-[0.18em] text-ink-muted"
                  >
                    Last Name
                  </label>
                  <input
                    id="user-last-name"
                    name="lastName"
                    defaultValue={editingUser?.lastName ?? ""}
                    placeholder="Last name"
                    className="h-9 w-full border border-rule bg-paper px-3 text-xs text-ink focus:border-ink focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="user-display-name"
                  className="block font-mono text-[10px] uppercase tracking-[0.18em] text-ink-muted"
                >
                  Display Name (Fallback)
                </label>
                <input
                  id="user-display-name"
                  name="name"
                  defaultValue={editingUser?.name ?? ""}
                  placeholder="Optional override if different from first/last"
                  className="h-9 w-full border border-rule bg-paper px-3 text-xs text-ink focus:border-ink focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="user-role"
                  className="block font-mono text-[10px] uppercase tracking-[0.18em] text-ink-muted"
                >
                  Desk Role
                </label>
                <select
                  id="user-role"
                  name="role"
                  defaultValue={editingUser?.role ?? "EDITOR"}
                  className="h-9 w-full border border-rule bg-paper px-3 font-mono text-xs uppercase text-ink focus:border-ink focus:outline-none"
                >
                  <option value="EDITOR">Editor (Draft & Curate)</option>
                  <option value="APPROVER">Approver (Verify & Publish)</option>
                  <option value="ADMIN">Admin (Full Desk & Roster)</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="user-note"
                  className="block font-mono text-[10px] uppercase tracking-[0.18em] text-ink-muted"
                >
                  Audit Note
                </label>
                <input
                  id="user-note"
                  name="note"
                  placeholder="Reason for provisioning or role update"
                  className="h-9 w-full border border-rule bg-paper px-3 text-xs text-ink focus:border-ink focus:outline-none"
                />
              </div>

              <label className="flex cursor-pointer items-center gap-3 border border-rule bg-paper-subtle/50 px-4 py-3">
                <input
                  type="checkbox"
                  name="isActive"
                  defaultChecked={editingUser ? editingUser.isActive : true}
                  className="h-4 w-4 accent-ink"
                />
                <span className="text-xs text-ink">
                  <strong>Active Account</strong> — allow Google OAuth sign-in
                  to the admin portal
                </span>
              </label>
            </div>

            <div className="mt-8 flex items-center justify-end gap-3 border-t border-rule pt-4">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setDrawerOpen(false)}
                className="h-9 cursor-pointer rounded-none border-rule px-4 font-mono text-[10px] uppercase tracking-[0.16em]"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                disabled={isPending}
                className="h-9 cursor-pointer rounded-none bg-ink px-5 font-mono text-[10px] uppercase tracking-[0.16em] text-paper hover:bg-accent disabled:opacity-60"
              >
                {isPending
                  ? "Saving..."
                  : editingUser
                    ? "Save Changes"
                    : "Provision User"}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
