"use client";

import { useMemo, useState } from "react";
import { Play, Plus, RefreshCw, Search, Sparkles, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PressStatsBar } from "@/components/admin/press/PressStatsBar";
import { PressLedgerList } from "@/components/admin/press/PressLedgerList";
import { PressDrawerForm } from "@/components/admin/press/PressDrawerForm";
import { getDomain } from "@/lib/press-helpers";
import {
  useAdminPressQuery,
  useDeletePressMutation,
  useUpdatePressMutation,
  type PressEntry,
  type PressTypeValue,
} from "@/hooks/use-press";

interface AdminPressClientProps {
  initialItems?: PressEntry[];
}

type TypeFilter = "ALL" | "ARTICLE" | "VIDEO";

export default function AdminPressClient({
  initialItems,
}: AdminPressClientProps) {
  const hasSeedItems = Boolean(initialItems && initialItems.length > 0);

  const initialDataUpdatedAt = useMemo(() => {
    if (!initialItems?.length) return undefined;
    const latest = initialItems.reduce((max, item) => {
      const ts = Date.parse(item.updatedAt);
      return Number.isFinite(ts) && ts > max ? ts : max;
    }, 0);
    return latest > 0 ? latest : undefined;
  }, [initialItems]);

  const {
    data: items = [],
    isLoading,
    isFetching,
    isError: isQueryError,
    error: queryError,
    refetch,
  } = useAdminPressQuery(
    {},
    hasSeedItems
      ? {
          initialData: initialItems,
          initialDataUpdatedAt,
        }
      : undefined,
  );

  const updatePress = useUpdatePressMutation();
  const deletePress = useDeletePressMutation();

  const [query, setQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<TypeFilter>("ALL");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<PressEntry | null>(null);
  const [defaultType, setDefaultType] = useState<PressTypeValue>("ARTICLE");

  const stats = useMemo(
    () => ({
      total: items.length,
      articles: items.filter((i) => i.type === "ARTICLE").length,
      videos: items.filter((i) => i.type === "VIDEO").length,
      broken: items.filter((i) => i.isBroken).length,
    }),
    [items],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter((item) => {
      const matchesType = typeFilter === "ALL" || item.type === typeFilter;
      const matchesQuery =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.outlet.toLowerCase().includes(q) ||
        (item.topic ?? "").toLowerCase().includes(q) ||
        getDomain(item.url).toLowerCase().includes(q) ||
        (item.summary ?? "").toLowerCase().includes(q);
      return matchesType && matchesQuery;
    });
  }, [items, typeFilter, query]);

  const isMutating = updatePress.isPending || deletePress.isPending;
  const actionError =
    updatePress.error?.message ||
    deletePress.error?.message ||
    (isQueryError
      ? queryError?.message || "Failed to sync press items."
      : null);

  function openCreate(nextType: PressTypeValue) {
    setEditingItem(null);
    setDefaultType(nextType);
    setDrawerOpen(true);
  }

  return (
    <div className="space-y-7">
      {/* Hero Header */}
      <section className="relative overflow-hidden rounded-[2rem] border border-rule/80 bg-gradient-to-br from-paper-subtle/80 via-paper to-paper-subtle/40 p-6 shadow-[0_18px_50px_-28px_rgba(0,0,0,0.28)] sm:p-8 md:flex md:items-end md:justify-between md:gap-6">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-16 h-52 w-52 rounded-full bg-accent/10 blur-3xl"
        />

        <div className="relative space-y-2.5">
          <div className="inline-flex items-center gap-2 rounded-full border border-rule/70 bg-paper/80 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.22em] text-ink-muted backdrop-blur-sm">
            <Sparkles className="h-3 w-3 text-accent" />
            <span>Syndication Desk · Live DB</span>
          </div>
          <h2 className="font-serif text-3xl tracking-tight text-ink sm:text-4xl">
            Press &amp; <span className="italic">Broadcasts</span>
          </h2>
          <p className="max-w-xl text-sm leading-relaxed text-ink-muted">
            Curate external articles, interviews, keynote recordings, and video
            appearances synced directly from PostgreSQL.
          </p>
        </div>

        <div className="relative mt-5 flex flex-wrap items-center gap-2.5 md:mt-0">
          <Button
            variant="outline"
            size="sm"
            onClick={() => refetch()}
            disabled={isFetching}
            className="h-10 cursor-pointer rounded-full border-rule/90 bg-paper/90 px-4 font-mono text-[10px] uppercase tracking-[0.16em] text-ink shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-ink hover:shadow-md"
          >
            <RefreshCw
              className={`mr-1.5 h-3 w-3 ${isFetching ? "animate-spin" : ""}`}
            />
            <span>{isFetching ? "Syncing" : "Sync"}</span>
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => openCreate("VIDEO")}
            className="h-10 cursor-pointer rounded-full border-rule/90 bg-paper/90 px-4 font-mono text-[10px] uppercase tracking-[0.16em] text-ink shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-ink hover:shadow-md"
          >
            <Play className="mr-1.5 h-3 w-3" />
            <span>Add Video</span>
          </Button>
          <Button
            size="sm"
            onClick={() => openCreate("ARTICLE")}
            className="h-10 cursor-pointer rounded-full bg-ink px-5 font-mono text-[10px] uppercase tracking-[0.16em] text-paper shadow-[0_10px_24px_-10px_rgba(0,0,0,0.65)] transition-all duration-200 hover:-translate-y-0.5 hover:bg-accent hover:shadow-lg"
          >
            <Plus className="mr-1.5 h-3.5 w-3.5" />
            <span>Add Article</span>
          </Button>
        </div>
      </section>

      {/* Error Banner */}
      {actionError && (
        <div className="flex items-center justify-between gap-4 rounded-3xl border border-red-300/90 bg-red-50/90 px-5 py-3.5 text-xs text-red-900 shadow-sm backdrop-blur-sm">
          <span>{actionError}</span>
          <button
            type="button"
            onClick={() => refetch()}
            className="cursor-pointer rounded-full border border-red-300 bg-white px-3.5 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-red-900 transition-colors hover:bg-red-100"
          >
            Retry
          </button>
        </div>
      )}

      {/* Stats */}
      <div className="rounded-[1.75rem] border border-rule/70 bg-paper/70 p-2 shadow-xs backdrop-blur-sm">
        <PressStatsBar {...stats} />
      </div>

      {/* Filter & Search Bar */}
      <section className="flex flex-col justify-between gap-3.5 rounded-[1.75rem] border border-rule/80 bg-paper-subtle/50 p-3 shadow-xs backdrop-blur-md lg:flex-row lg:items-center">
        <div
          className="flex flex-wrap items-center gap-1.5 rounded-full bg-paper/80 p-1 ring-1 ring-rule/60"
          role="tablist"
          aria-label="Filter press by format"
        >
          {(
            [
              { key: "ALL", label: "All Formats", count: stats.total },
              { key: "ARTICLE", label: "Articles", count: stats.articles },
              { key: "VIDEO", label: "Videos", count: stats.videos },
            ] as const
          ).map((tab) => {
            const active = typeFilter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setTypeFilter(tab.key)}
                className={`cursor-pointer rounded-full px-4 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] transition-all duration-200 ${
                  active
                    ? "bg-ink text-paper shadow-sm"
                    : "text-ink-muted hover:bg-paper-subtle hover:text-ink"
                }`}
              >
                {tab.label} ({tab.count})
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <div className="relative w-full lg:w-72">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-muted" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search headline, outlet, topic..."
              className="h-10 w-full rounded-full border border-rule/80 bg-paper pl-9 pr-8 text-xs text-ink shadow-inner placeholder:text-ink-muted/70 transition-colors focus:border-ink focus:outline-none"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 cursor-pointer rounded-full p-1 text-ink-muted hover:bg-paper-subtle hover:text-ink"
              >
                <X className="h-3 w-3" />
              </button>
            )}
          </div>
          <span className="hidden rounded-full border border-rule/70 bg-paper px-3 py-2 font-mono text-[10px] uppercase tracking-[0.14em] text-ink-muted sm:inline-block">
            {filtered.length} shown
          </span>
        </div>
      </section>

      {/* Ledger */}
      {isLoading && items.length === 0 ? (
        <div className="space-y-3 rounded-[2rem] border border-rule/80 bg-paper/60 p-5">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div
              key={idx}
              className="h-24 animate-pulse rounded-3xl border border-rule/60 bg-paper-subtle/60"
            />
          ))}
        </div>
      ) : (
        <div className="rounded-[2rem] border border-rule/75 bg-paper/60 p-2 shadow-xs">
          <PressLedgerList
            items={filtered}
            hasAnyItems={items.length > 0}
            isMutating={isMutating}
            onCreate={() => openCreate("ARTICLE")}
            onEdit={(item) => {
              setEditingItem(item);
              setDrawerOpen(true);
            }}
            onFeature={(id) => updatePress.mutate({ id, isFeatured: true })}
            onToggleStatus={(item) =>
              updatePress.mutate({
                id: item.id,
                status: item.status === "PUBLISHED" ? "DRAFT" : "PUBLISHED",
              })
            }
            onDelete={(id) => deletePress.mutate(id)}
          />
        </div>
      )}

      <PressDrawerForm
        open={drawerOpen}
        editingItem={editingItem}
        defaultType={defaultType}
        onClose={() => setDrawerOpen(false)}
      />
    </div>
  );
}
