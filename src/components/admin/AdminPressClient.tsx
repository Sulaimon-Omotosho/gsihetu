"use client";

import Link from "next/link";
import { useEffect, useMemo, useState, useTransition } from "react";
import {
  AlertTriangle,
  ArrowUpRight,
  ExternalLink,
  FileText,
  Newspaper,
  Pencil,
  Play,
  Plus,
  Search,
  Star,
  Trash2,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  deletePressAction,
  setFeaturedPressAction,
  togglePressStatusAction,
  upsertPressAction,
  type PressTypeValue,
} from "@/app/admin/press/actions";

export interface PressEntry {
  id: string;
  slug: string;
  type: PressTypeValue;
  title: string;
  outlet: string;
  url: string;
  summary: string | null;
  topic: string | null;
  publishedDate: string | null;
  durationSec: number | null;
  isFeatured: boolean;
  isBroken: boolean;
  httpStatus: number | null;
  status: string;
  updatedAt: string;
  thumbnailUrl: string | null;
}

interface AdminPressClientProps {
  items: PressEntry[];
}

type TypeFilter = "ALL" | "ARTICLE" | "VIDEO";

function getDomain(rawUrl: string): string {
  try {
    return new URL(rawUrl).hostname.replace(/^www\./, "");
  } catch {
    return rawUrl;
  }
}

function getYouTubeId(rawUrl: string): string | null {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.hostname.includes("youtu.be")) {
      return parsed.pathname.slice(1) || null;
    }
    if (parsed.hostname.includes("youtube.com")) {
      return parsed.searchParams.get("v");
    }
    return null;
  } catch {
    return null;
  }
}

function formatDate(iso: string | null) {
  if (!iso) return "Undated";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "Undated";
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(d);
}

function formatDuration(sec: number | null) {
  if (!sec || sec <= 0) return null;
  const mins = Math.floor(sec / 60);
  const rem = sec % 60;
  return `${mins}:${String(rem).padStart(2, "0")}`;
}

function toDateInput(iso: string | null) {
  if (!iso) return "";
  return iso.slice(0, 10);
}

export default function AdminPressClient({ items }: AdminPressClientProps) {
  const [query, setQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<TypeFilter>("ALL");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<PressEntry | null>(null);
  const [draftType, setDraftType] = useState<PressTypeValue>("ARTICLE");
  const [draftUrl, setDraftUrl] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const counts = useMemo(
    () => ({
      ALL: items.length,
      ARTICLE: items.filter((i) => i.type === "ARTICLE").length,
      VIDEO: items.filter((i) => i.type === "VIDEO").length,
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

  useEffect(() => {
    if (!drawerOpen) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDrawerOpen(false);
    };

    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [drawerOpen]);

  function openCreate(defaultType: PressTypeValue = "ARTICLE") {
    setEditingItem(null);
    setDraftType(defaultType);
    setDraftUrl("");
    setFormError(null);
    setDrawerOpen(true);
  }

  function openEdit(item: PressEntry) {
    setEditingItem(item);
    setDraftType(item.type);
    setDraftUrl(item.url);
    setFormError(null);
    setDrawerOpen(true);
  }

  function handleSave(formData: FormData) {
    setFormError(null);
    startTransition(async () => {
      const res = await upsertPressAction(formData);
      if (res?.error) {
        setFormError(res.error);
        return;
      }
      setDrawerOpen(false);
    });
  }

  function handleToggleStatus(item: PressEntry) {
    const next = item.status === "PUBLISHED" ? "DRAFT" : "PUBLISHED";
    startTransition(async () => {
      await togglePressStatusAction(item.id, next);
    });
  }

  function handleFeature(id: string) {
    startTransition(async () => {
      await setFeaturedPressAction(id);
    });
  }

  function handleDelete(id: string) {
    startTransition(async () => {
      await deletePressAction(id);
    });
  }

  const previewYtId = draftType === "VIDEO" ? getYouTubeId(draftUrl) : null;

  return (
    <div className="space-y-9">
      {/* Masthead */}
      <section className="flex flex-col justify-between gap-6 border-b border-rule pb-8 md:flex-row md:items-end">
        <div className="space-y-2">
          <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-ink-muted">
            Syndication Desk · Coverage
          </p>
          <h2 className="font-serif text-3xl tracking-tight text-ink sm:text-4xl">
            Press & <span className="italic">Broadcasts</span>
          </h2>
          <p className="max-w-xl text-sm leading-relaxed text-ink-muted">
            Curate external articles, interviews, keynote recordings, and video
            appearances for the public archive.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Button
            variant="outline"
            size="sm"
            onClick={() => openCreate("VIDEO")}
            className="h-9 cursor-pointer rounded-none border-rule bg-paper px-3.5 font-mono text-[10px] uppercase tracking-[0.16em] text-ink hover:border-ink"
          >
            <Play className="mr-1.5 h-3 w-3" />
            <span>Add Video</span>
          </Button>
          <Button
            size="sm"
            onClick={() => openCreate("ARTICLE")}
            className="h-9 cursor-pointer rounded-none bg-ink px-4 font-mono text-[10px] uppercase tracking-[0.16em] text-paper hover:bg-accent"
          >
            <Plus className="mr-1.5 h-3.5 w-3.5" />
            <span>Add Article</span>
          </Button>
        </div>
      </section>

      {/* Filter & Search Bar */}
      <section className="flex flex-col justify-between gap-4 border-b border-rule pb-4 lg:flex-row lg:items-center">
        <div
          className="flex flex-wrap gap-1"
          role="tablist"
          aria-label="Filter press by format"
        >
          {(
            [
              { key: "ALL", label: "All Formats" },
              { key: "ARTICLE", label: "Articles" },
              { key: "VIDEO", label: "Videos" },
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
            placeholder="Search headline, outlet, topic..."
            className="h-9 w-full border border-rule bg-paper pl-9 pr-3 text-xs text-ink placeholder:text-ink-muted/70 focus:border-ink focus:outline-none"
          />
        </div>
      </section>

      {/* Editorial Ledger */}
      <section className="border border-rule bg-paper">
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
            <Newspaper className="mb-3 h-6 w-6 text-ink-muted/60" />
            <p className="font-serif text-xl text-ink">No press links found</p>
            <p className="mt-1 max-w-xs text-xs text-ink-muted">
              {items.length === 0
                ? "Add an external article or video recording to populate the press archive."
                : "Try clearing your search or switching format tabs."}
            </p>
            {items.length === 0 && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => openCreate("ARTICLE")}
                className="mt-5 cursor-pointer rounded-none border-rule font-mono text-[10px] uppercase tracking-[0.16em]"
              >
                Add First Link
              </Button>
            )}
          </div>
        ) : (
          <ul className="divide-y divide-rule">
            {filtered.map((item) => {
              const domain = getDomain(item.url);
              const ytId =
                item.type === "VIDEO" ? getYouTubeId(item.url) : null;
              const durationLabel = formatDuration(item.durationSec);

              return (
                <li
                  key={item.id}
                  className="group flex flex-col justify-between gap-5 px-6 py-5 transition-colors hover:bg-paper-subtle/40 lg:flex-row lg:items-center"
                >
                  <div className="flex min-w-0 items-start gap-4">
                    <div className="relative mt-0.5 flex h-12 w-16 shrink-0 items-center justify-center overflow-hidden border border-rule bg-paper-subtle/60">
                      {item.thumbnailUrl ? (
                        <img
                          src={item.thumbnailUrl}
                          alt={item.title}
                          className="h-full w-full object-cover"
                        />
                      ) : ytId ? (
                        <img
                          src={`https://img.youtube.com/vi/${ytId}/mqdefault.jpg`}
                          alt={item.title}
                          className="h-full w-full object-cover"
                        />
                      ) : item.type === "VIDEO" ? (
                        <Play className="h-4 w-4 text-accent" />
                      ) : (
                        <FileText className="h-4 w-4 text-ink-muted" />
                      )}
                    </div>

                    <div className="min-w-0 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-ink-muted">
                        <span className="border border-rule bg-paper px-2 py-0.5 text-accent">
                          {item.type}
                        </span>
                        {item.isFeatured && (
                          <span className="inline-flex items-center gap-1 border border-accent/40 bg-paper px-2 py-0.5 text-accent">
                            <Star className="h-2.5 w-2.5 fill-current" />
                            Featured
                          </span>
                        )}
                        {item.isBroken && (
                          <span className="inline-flex items-center gap-1 border border-red-300 bg-red-50 px-2 py-0.5 text-red-700">
                            <AlertTriangle className="h-2.5 w-2.5" />
                            Link Issue
                            {item.httpStatus ? ` (${item.httpStatus})` : ""}
                          </span>
                        )}
                        <span>{item.outlet}</span>
                        <span>· {domain}</span>
                        {durationLabel && <span>· {durationLabel}</span>}
                        {item.topic && <span>· {item.topic}</span>}
                        <span>· {formatDate(item.publishedDate)}</span>
                      </div>

                      <h3 className="font-serif text-lg leading-snug text-ink group-hover:text-accent">
                        {item.title}
                      </h3>

                      {item.summary && (
                        <p className="line-clamp-2 max-w-2xl text-xs leading-relaxed text-ink-muted">
                          {item.summary}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-2.5 lg:justify-end">
                    <span
                      className={`border px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.14em] ${
                        item.status === "PUBLISHED"
                          ? "border-ink/20 bg-ink text-paper"
                          : "border-rule bg-paper-subtle text-ink-muted"
                      }`}
                    >
                      {item.status}
                    </span>

                    <Button
                      variant="ghost"
                      size="sm"
                      nativeButton={false}
                      render={
                        <Link
                          href={item.url}
                          target="_blank"
                          rel="noopener noreferrer"
                        />
                      }
                      className="h-8 rounded-none px-2.5 font-mono text-[10px] uppercase tracking-[0.14em] text-ink-muted hover:text-ink"
                    >
                      <span>Open</span>
                      <ArrowUpRight className="ml-1 h-3.5 w-3.5" />
                    </Button>

                    {!item.isFeatured && (
                      <button
                        type="button"
                        disabled={isPending}
                        onClick={() => handleFeature(item.id)}
                        className="cursor-pointer border border-rule bg-paper px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-ink-muted hover:border-ink hover:text-accent disabled:opacity-50"
                      >
                        Feature
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => openEdit(item)}
                      className="inline-flex cursor-pointer items-center gap-1 border border-rule bg-paper px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-ink hover:border-ink"
                    >
                      <Pencil className="h-3 w-3" />
                      Edit
                    </button>

                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() => handleToggleStatus(item)}
                      className="cursor-pointer border border-rule bg-paper px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-ink-muted hover:border-ink hover:text-ink disabled:opacity-50"
                    >
                      {item.status === "PUBLISHED" ? "Unpublish" : "Publish"}
                    </button>

                    <button
                      type="button"
                      disabled={isPending}
                      onClick={() => handleDelete(item.id)}
                      className="cursor-pointer p-1.5 text-ink-muted transition-colors hover:text-red-700 disabled:opacity-50"
                      aria-label={`Delete ${item.title}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {/* Slow Slide-Over Add / Edit Drawer */}
      <div
        className={`fixed inset-0 z-50 flex justify-end transition-opacity duration-500 ease-in-out ${
          drawerOpen
            ? "pointer-events-auto opacity-100"
            : "pointer-events-none opacity-0"
        }`}
        role="dialog"
        aria-modal={drawerOpen}
        aria-hidden={!drawerOpen}
        aria-labelledby="press-drawer-title"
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
                Syndication Desk
              </p>
              <h3
                id="press-drawer-title"
                className="font-serif text-xl text-ink"
              >
                {editingItem ? "Edit Press Link" : "Add Press Link"}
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
            key={editingItem?.id ?? `new-${draftType}`}
            action={handleSave}
            className="flex flex-1 flex-col justify-between overflow-y-auto px-6 py-6"
          >
            <div className="space-y-5">
              {editingItem && (
                <input type="hidden" name="id" value={editingItem.id} />
              )}

              {formError && (
                <p className="border border-red-300 bg-red-50 px-3 py-2 text-xs text-red-800">
                  {formError}
                </p>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label
                    htmlFor="press-type"
                    className="block font-mono text-[10px] uppercase tracking-[0.18em] text-ink-muted"
                  >
                    Format *
                  </label>
                  <select
                    id="press-type"
                    name="type"
                    value={draftType}
                    onChange={(e) =>
                      setDraftType(
                        e.target.value === "VIDEO" ? "VIDEO" : "ARTICLE",
                      )
                    }
                    className="h-9 w-full border border-rule bg-paper px-3 font-mono text-xs uppercase text-ink focus:border-ink focus:outline-none"
                  >
                    <option value="ARTICLE">Online Article</option>
                    <option value="VIDEO">Video / Broadcast</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="press-status"
                    className="block font-mono text-[10px] uppercase tracking-[0.18em] text-ink-muted"
                  >
                    Status
                  </label>
                  <select
                    id="press-status"
                    name="status"
                    defaultValue={editingItem?.status ?? "PUBLISHED"}
                    className="h-9 w-full border border-rule bg-paper px-3 font-mono text-xs uppercase text-ink focus:border-ink focus:outline-none"
                  >
                    <option value="PUBLISHED">Published</option>
                    <option value="DRAFT">Draft</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="press-title"
                  className="block font-mono text-[10px] uppercase tracking-[0.18em] text-ink-muted"
                >
                  Headline / Title *
                </label>
                <input
                  id="press-title"
                  name="title"
                  required
                  defaultValue={editingItem?.title ?? ""}
                  placeholder={
                    draftType === "VIDEO"
                      ? "Keynote Address on African Energy Security"
                      : "Dr. Godswill Ihetu on Energy Transition"
                  }
                  className="h-10 w-full border border-rule bg-paper px-3 font-serif text-base text-ink focus:border-ink focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="press-url"
                  className="block font-mono text-[10px] uppercase tracking-[0.18em] text-ink-muted"
                >
                  URL (Article or Video) *
                </label>
                <div className="relative">
                  <input
                    id="press-url"
                    name="url"
                    type="url"
                    required
                    value={draftUrl}
                    onChange={(e) => setDraftUrl(e.target.value)}
                    placeholder="https://www.youtube.com/watch?v=... or https://..."
                    className="h-9 w-full border border-rule bg-paper pl-3 pr-9 font-mono text-xs text-ink focus:border-ink focus:outline-none"
                  />
                  <ExternalLink className="pointer-events-none absolute right-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-muted" />
                </div>
              </div>

              {previewYtId && (
                <div className="overflow-hidden border border-rule bg-paper-subtle/50">
                  <img
                    src={`https://img.youtube.com/vi/${previewYtId}/hqdefault.jpg`}
                    alt="Video thumbnail preview"
                    className="aspect-video w-full object-cover"
                  />
                  <p className="border-t border-rule px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-ink-muted">
                    YouTube Thumbnail Preview
                  </p>
                </div>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label
                    htmlFor="press-outlet"
                    className="block font-mono text-[10px] uppercase tracking-[0.18em] text-ink-muted"
                  >
                    Outlet / Channel *
                  </label>
                  <input
                    id="press-outlet"
                    name="outlet"
                    required
                    defaultValue={editingItem?.outlet ?? ""}
                    placeholder="BusinessDay, Channels TV, YouTube"
                    className="h-9 w-full border border-rule bg-paper px-3 text-xs text-ink focus:border-ink focus:outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="press-date"
                    className="block font-mono text-[10px] uppercase tracking-[0.18em] text-ink-muted"
                  >
                    Publication Date
                  </label>
                  <input
                    id="press-date"
                    name="publishedDate"
                    type="date"
                    defaultValue={toDateInput(
                      editingItem?.publishedDate ?? null,
                    )}
                    className="h-9 w-full border border-rule bg-paper px-3 font-mono text-xs text-ink focus:border-ink focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <label
                    htmlFor="press-topic"
                    className="block font-mono text-[10px] uppercase tracking-[0.18em] text-ink-muted"
                  >
                    Topic
                  </label>
                  <input
                    id="press-topic"
                    name="topic"
                    defaultValue={editingItem?.topic ?? ""}
                    placeholder="Energy Policy, Leadership"
                    className="h-9 w-full border border-rule bg-paper px-3 text-xs text-ink focus:border-ink focus:outline-none"
                  />
                </div>

                {draftType === "VIDEO" && (
                  <div className="space-y-1.5">
                    <label
                      htmlFor="press-duration"
                      className="block font-mono text-[10px] uppercase tracking-[0.18em] text-ink-muted"
                    >
                      Duration (seconds)
                    </label>
                    <input
                      id="press-duration"
                      name="durationSec"
                      type="number"
                      min={1}
                      defaultValue={editingItem?.durationSec ?? ""}
                      placeholder="1840"
                      className="h-9 w-full border border-rule bg-paper px-3 font-mono text-xs text-ink focus:border-ink focus:outline-none"
                    />
                  </div>
                )}
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="press-summary"
                  className="block font-mono text-[10px] uppercase tracking-[0.18em] text-ink-muted"
                >
                  Summary / Quote
                </label>
                <textarea
                  id="press-summary"
                  name="summary"
                  rows={4}
                  defaultValue={editingItem?.summary ?? ""}
                  placeholder="Short context or pull-quote for the press archive."
                  className="w-full border border-rule bg-paper px-3 py-2 text-xs leading-relaxed text-ink focus:border-ink focus:outline-none"
                />
              </div>

              <label className="flex cursor-pointer items-center gap-3 border border-rule bg-paper-subtle/50 px-4 py-3">
                <input
                  type="checkbox"
                  name="isFeatured"
                  defaultChecked={editingItem?.isFeatured ?? false}
                  className="h-4 w-4 accent-ink"
                />
                <span className="text-xs text-ink">
                  Pin as <strong>Featured Press</strong> spotlight item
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
                {isPending ? "Saving..." : "Save Link"}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
