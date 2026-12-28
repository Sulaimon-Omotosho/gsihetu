"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, useTransition } from "react";
import {
  ArrowRight,
  BookOpen,
  Check,
  CheckCheck,
  Clock,
  FileText,
  History,
  Image as ImageIcon,
  Newspaper,
  Search,
  ShieldCheck,
  Undo2,
  UserCheck,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  decideApprovalAction,
  type ApprovalDecision,
  type ApprovalEntityType,
} from "@/app/admin/approvals/actions";

export interface PendingItem {
  id: string;
  entityType: "BLOG_POST" | "BOOK" | "PRESS_ITEM";
  title: string;
  subtitle: string | null;
  status: "DRAFT" | "FACT_CHECKED";
  updatedAt: string;
  href: string;
}

export interface AuditLogEntry {
  id: string;
  entityType: ApprovalEntityType;
  entityId: string;
  action: string;
  fromStatus: string | null;
  toStatus: string | null;
  note: string | null;
  snapshot: unknown;
  actorName: string;
  actorEmail: string | null;
  createdAt: string;
}

interface AdminApprovalsClientProps {
  pendingItems: PendingItem[];
  auditLogs: AuditLogEntry[];
  canApprove: boolean;
}

type EntityFilter = "ALL" | ApprovalEntityType;

function formatDateTime(iso: string) {
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(iso));
}

function getEntityIcon(entityType: ApprovalEntityType) {
  if (entityType === "BOOK") return BookOpen;
  if (entityType === "PRESS_ITEM") return Newspaper;
  if (entityType === "MEDIA_ASSET") return ImageIcon;
  if (entityType === "USER") return UserCheck;
  return FileText;
}

function getEntityLabel(entityType: ApprovalEntityType) {
  if (entityType === "BOOK") return "Book";
  if (entityType === "PRESS_ITEM") return "Press Item";
  if (entityType === "MEDIA_ASSET") return "Media Asset";
  if (entityType === "USER") return "User";
  return "Blog Post";
}

export default function AdminApprovalsClient({
  pendingItems,
  auditLogs,
  canApprove,
}: AdminApprovalsClientProps) {
  const [entityFilter, setEntityFilter] = useState<EntityFilter>("ALL");
  const [query, setQuery] = useState("");
  const [activeLog, setActiveLog] = useState<AuditLogEntry | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [noteById, setNoteById] = useState<Record<string, string>>({});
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
      ALL: auditLogs.length,
      BLOG_POST: auditLogs.filter((l) => l.entityType === "BLOG_POST").length,
      BOOK: auditLogs.filter((l) => l.entityType === "BOOK").length,
      PRESS_ITEM: auditLogs.filter((l) => l.entityType === "PRESS_ITEM").length,
      MEDIA_ASSET: auditLogs.filter((l) => l.entityType === "MEDIA_ASSET")
        .length,
      USER: auditLogs.filter((l) => l.entityType === "USER").length,
    }),
    [auditLogs],
  );

  const filteredLogs = useMemo(() => {
    const q = query.trim().toLowerCase();
    return auditLogs.filter((log) => {
      const matchesEntity =
        entityFilter === "ALL" || log.entityType === entityFilter;
      const matchesQuery =
        !q ||
        log.action.toLowerCase().includes(q) ||
        log.actorName.toLowerCase().includes(q) ||
        log.entityId.toLowerCase().includes(q) ||
        (log.note ?? "").toLowerCase().includes(q) ||
        (log.fromStatus ?? "").toLowerCase().includes(q) ||
        (log.toStatus ?? "").toLowerCase().includes(q);
      return matchesEntity && matchesQuery;
    });
  }, [auditLogs, entityFilter, query]);

  function openSnapshot(log: AuditLogEntry) {
    setActiveLog(log);
    setDrawerOpen(true);
  }

  function handleDecision(item: PendingItem, decision: ApprovalDecision) {
    setActionError(null);
    const key = `${item.entityType}:${item.id}`;
    startTransition(async () => {
      try {
        await decideApprovalAction({
          entityType: item.entityType,
          entityId: item.id,
          decision,
          note: noteById[key],
        });
        setNoteById((prev) => {
          const next = { ...prev };
          delete next[key];
          return next;
        });
      } catch (err) {
        setActionError(
          err instanceof Error ? err.message : "Failed to record decision.",
        );
      }
    });
  }

  return (
    <div className="space-y-10">
      {/* Masthead */}
      <section className="flex flex-col justify-between gap-6 border-b border-rule pb-8 md:flex-row md:items-end">
        <div className="space-y-2">
          <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-ink-muted">
            Governance Desk · Verification
          </p>
          <h2 className="font-serif text-3xl tracking-tight text-ink sm:text-4xl">
            Audit & <span className="italic">Approvals</span>
          </h2>
          <p className="max-w-xl text-sm leading-relaxed text-ink-muted">
            Verify drafts through fact-checking, publish approved records, and
            inspect immutable audit snapshots across the archive.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="border border-rule bg-paper-subtle/50 px-4 py-2 text-right">
            <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-ink-muted">
              Queue
            </p>
            <p className="font-serif text-2xl leading-none text-ink">
              {pendingItems.length}
            </p>
          </div>
          <div className="border border-rule bg-paper-subtle/50 px-4 py-2 text-right">
            <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-ink-muted">
              Audit Events
            </p>
            <p className="font-serif text-2xl leading-none text-ink">
              {auditLogs.length}
            </p>
          </div>
        </div>
      </section>

      {actionError && (
        <p className="border border-red-300 bg-red-50 px-4 py-3 text-xs text-red-800">
          {actionError}
        </p>
      )}

      {/* Pending Verification & Publication Queue */}
      <section className="border border-rule bg-paper">
        <div className="flex items-center justify-between border-b border-rule px-6 py-4">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-muted">
              Sign-Off Queue
            </p>
            <h3 className="mt-0.5 font-serif text-xl text-ink">
              Drafts & Fact-Checked Items
            </h3>
          </div>
          <span className="inline-flex items-center gap-1.5 border border-rule bg-paper-subtle/60 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-ink-muted">
            <ShieldCheck className="h-3.5 w-3.5 text-accent" />
            {canApprove ? "Approver Access" : "Read-Only"}
          </span>
        </div>

        {pendingItems.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-12 text-center">
            <Check className="mb-2.5 h-6 w-6 text-accent/70" />
            <p className="font-serif text-lg text-ink">All clear</p>
            <p className="mt-1 max-w-sm text-xs text-ink-muted">
              No drafts or fact-checked records are waiting for verification.
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-rule">
            {pendingItems.map((item) => {
              const Icon = getEntityIcon(item.entityType);
              const noteKey = `${item.entityType}:${item.id}`;

              return (
                <li
                  key={noteKey}
                  className="flex flex-col gap-4 px-6 py-5 transition-colors hover:bg-paper-subtle/35 lg:flex-row lg:items-center lg:justify-between"
                >
                  <div className="min-w-0 space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-ink-muted">
                      <span className="inline-flex items-center gap-1 border border-accent/40 bg-paper px-2 py-0.5 text-accent">
                        <Icon className="h-3 w-3" />
                        {getEntityLabel(item.entityType)}
                      </span>
                      <span className="border border-rule bg-paper-subtle px-2 py-0.5 text-ink">
                        {item.status.replace("_", " ")}
                      </span>
                      <span>· {formatDateTime(item.updatedAt)}</span>
                    </div>

                    <Link
                      href={item.href}
                      className="block truncate font-serif text-lg text-ink hover:text-accent"
                    >
                      {item.title}
                    </Link>

                    {item.subtitle && (
                      <p className="truncate text-xs text-ink-muted">
                        {item.subtitle}
                      </p>
                    )}
                  </div>

                  {canApprove && (
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                      <input
                        type="text"
                        value={noteById[noteKey] ?? ""}
                        onChange={(e) =>
                          setNoteById((prev) => ({
                            ...prev,
                            [noteKey]: e.target.value,
                          }))
                        }
                        placeholder="Verification or audit note..."
                        className="h-8 w-full border border-rule bg-paper px-3 text-xs text-ink placeholder:text-ink-muted/70 focus:border-ink focus:outline-none sm:w-52"
                      />
                      <div className="flex flex-wrap items-center gap-2">
                        {item.status === "DRAFT" && (
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            disabled={isPending}
                            onClick={() => handleDecision(item, "VERIFY")}
                            className="h-8 cursor-pointer rounded-none border-rule px-3 font-mono text-[10px] uppercase tracking-[0.14em] text-ink hover:border-ink"
                          >
                            <CheckCheck className="mr-1 h-3 w-3" />
                            Fact-Check
                          </Button>
                        )}
                        {item.status === "FACT_CHECKED" && (
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            disabled={isPending}
                            onClick={() => handleDecision(item, "UNPUBLISH")}
                            className="h-8 cursor-pointer rounded-none border-rule px-3 font-mono text-[10px] uppercase tracking-[0.14em] text-ink-muted hover:border-ink hover:text-ink"
                          >
                            <Undo2 className="mr-1 h-3 w-3" />
                            To Draft
                          </Button>
                        )}
                        <Button
                          type="button"
                          size="sm"
                          disabled={isPending}
                          onClick={() => handleDecision(item, "PUBLISH")}
                          className="h-8 cursor-pointer rounded-none bg-ink px-3.5 font-mono text-[10px] uppercase tracking-[0.14em] text-paper hover:bg-accent"
                        >
                          <Check className="mr-1 h-3 w-3" />
                          Publish
                        </Button>
                      </div>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {/* Filter & Search Bar for Audit Log */}
      <section className="space-y-4">
        <div className="flex flex-col justify-between gap-4 border-b border-rule pb-4 lg:flex-row lg:items-center">
          <div
            role="tablist"
            aria-label="Filter audit logs by entity type"
            className="flex flex-wrap gap-1"
          >
            {(
              [
                { key: "ALL", label: "All Records" },
                { key: "BLOG_POST", label: "Essays" },
                { key: "BOOK", label: "Books" },
                { key: "PRESS_ITEM", label: "Press" },
                { key: "MEDIA_ASSET", label: "Media" },
                { key: "USER", label: "Users" },
              ] as const
            ).map((tab) => {
              const active = entityFilter === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setEntityFilter(tab.key)}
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
              placeholder="Search actor, action, note, ID..."
              className="h-9 w-full border border-rule bg-paper pl-9 pr-3 text-xs text-ink placeholder:text-ink-muted/70 focus:border-ink focus:outline-none"
            />
          </div>
        </div>

        {/* Immutable Audit Ledger */}
        <div className="border border-rule bg-paper">
          {filteredLogs.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
              <Clock className="mb-3 h-6 w-6 text-ink-muted/60" />
              <p className="font-serif text-xl text-ink">
                No audit events recorded
              </p>
              <p className="mt-1 max-w-xs text-xs text-ink-muted">
                Creates, verifications, publications, and rollbacks will appear
                here chronologically.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-185 border-collapse text-left">
                <thead>
                  <tr className="border-b border-rule bg-paper-subtle/40 font-mono text-[10px] uppercase tracking-[0.18em] text-ink-muted">
                    <th className="px-6 py-3 font-medium">Event</th>
                    <th className="px-4 py-3 font-medium">Transition</th>
                    <th className="px-4 py-3 font-medium">Actor</th>
                    <th className="px-4 py-3 font-medium">Timestamp</th>
                    <th className="px-6 py-3 text-right font-medium">
                      Snapshot
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-rule">
                  {filteredLogs.map((log) => {
                    const Icon = getEntityIcon(log.entityType);
                    const hasSnapshot =
                      log.snapshot !== null && log.snapshot !== undefined;

                    return (
                      <tr
                        key={log.id}
                        className="group transition-colors hover:bg-paper-subtle/40"
                      >
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <Icon className="h-3.5 w-3.5 shrink-0 text-ink-muted" />
                            <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-accent">
                              {log.action.replaceAll("_", " ")}
                            </span>
                            <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-muted">
                              · {getEntityLabel(log.entityType)}
                            </span>
                          </div>
                          {log.note && (
                            <p className="mt-1 max-w-md text-xs text-ink">
                              {log.note}
                            </p>
                          )}
                          <p className="mt-0.5 font-mono text-[10px] text-ink-muted">
                            ID: {log.entityId}
                          </p>
                        </td>

                        <td className="px-4 py-4">
                          {log.fromStatus || log.toStatus ? (
                            <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-ink-muted">
                              <span>{log.fromStatus ?? "NONE"}</span>
                              <ArrowRight className="h-3 w-3 text-ink-muted/60" />
                              <span className="text-ink">
                                {log.toStatus ?? "NONE"}
                              </span>
                            </span>
                          ) : (
                            <span className="font-mono text-[10px] text-ink-muted">
                              —
                            </span>
                          )}
                        </td>

                        <td className="px-4 py-4">
                          <p className="text-xs font-medium text-ink">
                            {log.actorName}
                          </p>
                          {log.actorEmail && (
                            <p className="font-mono text-[10px] text-ink-muted">
                              {log.actorEmail}
                            </p>
                          )}
                        </td>

                        <td className="px-4 py-4 font-mono text-[11px] text-ink-muted">
                          {formatDateTime(log.createdAt)}
                        </td>

                        <td className="px-6 py-4 text-right">
                          {hasSnapshot ? (
                            <button
                              type="button"
                              onClick={() => openSnapshot(log)}
                              className="inline-flex cursor-pointer items-center gap-1.5 border border-rule bg-paper px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-ink transition-colors hover:border-ink hover:bg-ink hover:text-paper"
                            >
                              <History className="h-3 w-3" />
                              Inspect
                            </button>
                          ) : (
                            <span className="font-mono text-[10px] text-ink-muted">
                              None
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>

      {/* Slow Slide-Over Snapshot Inspector Drawer */}
      <div
        className={`fixed inset-0 z-50 flex justify-end transition-opacity duration-500 ease-in-out ${
          drawerOpen
            ? "pointer-events-auto opacity-100"
            : "pointer-events-none opacity-0"
        }`}
        role="dialog"
        aria-modal={drawerOpen}
        aria-hidden={!drawerOpen}
        aria-labelledby="snapshot-drawer-title"
      >
        <div
          onClick={() => setDrawerOpen(false)}
          className="absolute inset-0 bg-black/40 backdrop-blur-[1px]"
        />

        <div
          className={`relative flex h-full w-full max-w-xl flex-col border-l border-rule bg-paper transition-transform duration-500 ease-in-out ${
            drawerOpen ? "translate-x-0" : "translate-x-full"
          }`}
        >
          <div className="flex items-center justify-between border-b border-rule px-6 py-4">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-muted">
                Audit Snapshot
              </p>
              <h3
                id="snapshot-drawer-title"
                className="font-serif text-xl text-ink"
              >
                {activeLog
                  ? `${activeLog.action.replaceAll("_", " ")} · ${getEntityLabel(activeLog.entityType)}`
                  : "Record Snapshot"}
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

          {activeLog && (
            <div className="flex-1 space-y-6 overflow-y-auto px-6 py-6">
              <div className="grid grid-cols-2 gap-4 border border-rule bg-paper-subtle/40 p-4 text-xs">
                <div>
                  <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-ink-muted">
                    Actor
                  </p>
                  <p className="mt-1 font-medium text-ink">
                    {activeLog.actorName}
                  </p>
                </div>
                <div>
                  <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-ink-muted">
                    Timestamp
                  </p>
                  <p className="mt-1 font-mono text-[11px] text-ink">
                    {formatDateTime(activeLog.createdAt)}
                  </p>
                </div>
                <div>
                  <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-ink-muted">
                    Entity ID
                  </p>
                  <p className="mt-1 truncate font-mono text-[11px] text-ink">
                    {activeLog.entityId}
                  </p>
                </div>
                <div>
                  <p className="font-mono text-[9px] uppercase tracking-[0.18em] text-ink-muted">
                    Status Change
                  </p>
                  <p className="mt-1 font-mono text-[11px] uppercase text-ink">
                    {activeLog.fromStatus ?? "NONE"} →{" "}
                    {activeLog.toStatus ?? "NONE"}
                  </p>
                </div>
              </div>

              {activeLog.note && (
                <div className="space-y-1.5">
                  <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-ink-muted">
                    Review Note
                  </p>
                  <p className="border-l-2 border-accent pl-3 text-sm leading-relaxed text-ink">
                    {activeLog.note}
                  </p>
                </div>
              )}

              <div className="space-y-2">
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-ink-muted">
                  Prior Record State (JSON)
                </p>
                <pre className="max-h-105 overflow-auto border border-rule bg-paper-subtle/60 p-4 font-mono text-[11px] leading-relaxed text-ink">
                  {JSON.stringify(activeLog.snapshot, null, 2)}
                </pre>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
