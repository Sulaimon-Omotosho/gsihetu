"use client";

import Link from "next/link";
import {
  AlertTriangle,
  ArrowUpRight,
  FileText,
  Newspaper,
  Pencil,
  Play,
  Star,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import type { PressEntry } from "@/hooks/use-press";
import {
  formatPressDate,
  formatPressDuration,
  getDomain,
  getYouTubeId,
} from "@/lib/press-helpers";

interface PressLedgerListProps {
  items: PressEntry[];
  hasAnyItems: boolean;
  isMutating: boolean;
  onCreate: () => void;
  onEdit: (item: PressEntry) => void;
  onFeature: (id: string) => void;
  onToggleStatus: (item: PressEntry) => void;
  onDelete: (id: string) => void;
}

export function PressLedgerList({
  items,
  hasAnyItems,
  isMutating,
  onCreate,
  onEdit,
  onFeature,
  onToggleStatus,
  onDelete,
}: PressLedgerListProps) {
  return (
    <section className="overflow-hidden rounded-3xl border border-rule/90 bg-paper shadow-2xs">
      {items.length === 0 ? (
        <div className="flex flex-col items-center justify-center px-6 py-16 text-center">
          <Newspaper className="mb-3 h-6 w-6 text-ink-muted/60" />
          <p className="font-serif text-xl text-ink">No press links found</p>
          <p className="mt-1 max-w-xs text-xs text-ink-muted">
            {!hasAnyItems
              ? "Add an external article or video recording to populate the press archive."
              : "Try clearing your search or switching format tabs."}
          </p>
          {!hasAnyItems && (
            <Button
              variant="outline"
              size="sm"
              onClick={onCreate}
              className="mt-5 cursor-pointer rounded-full border-rule font-mono text-[10px] uppercase tracking-[0.16em]"
            >
              Add First Link
            </Button>
          )}
        </div>
      ) : (
        <ul className="divide-y divide-rule/70">
          {items.map((item) => {
            const domain = getDomain(item.url);
            const ytId = item.type === "VIDEO" ? getYouTubeId(item.url) : null;
            const durationLabel = formatPressDuration(item.durationSec);

            return (
              <li
                key={item.id}
                className="group flex flex-col justify-between gap-5 px-6 py-5 transition-colors hover:bg-paper-subtle/35 lg:flex-row lg:items-center"
              >
                <div className="flex min-w-0 items-start gap-4">
                  <div className="relative mt-0.5 flex h-12 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-rule/80 bg-paper-subtle/60">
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
                      <span className="rounded-full border border-rule bg-paper px-2.5 py-0.5 text-accent">
                        {item.type}
                      </span>
                      {item.isFeatured && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-accent/40 bg-accent/10 px-2.5 py-0.5 text-accent">
                          <Star className="h-2.5 w-2.5 fill-current" />
                          Featured
                        </span>
                      )}
                      {item.isBroken && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-red-300 bg-red-50 px-2.5 py-0.5 text-red-700">
                          <AlertTriangle className="h-2.5 w-2.5" />
                          Link Issue
                          {item.httpStatus ? ` (${item.httpStatus})` : ""}
                        </span>
                      )}
                      <span>{item.outlet}</span>
                      <span>· {domain}</span>
                      {durationLabel && <span>· {durationLabel}</span>}
                      {item.topic && <span>· {item.topic}</span>}
                      <span>· {formatPressDate(item.publishedDate)}</span>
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

                <div className="flex shrink-0 flex-wrap items-center gap-2 lg:justify-end">
                  <span
                    className={`rounded-full border px-3 py-0.5 font-mono text-[10px] uppercase tracking-[0.14em] ${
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
                    className="h-8 rounded-full px-3 font-mono text-[10px] uppercase tracking-[0.14em] text-ink-muted hover:text-ink"
                  >
                    <span>Open</span>
                    <ArrowUpRight className="ml-1 h-3.5 w-3.5" />
                  </Button>

                  {!item.isFeatured && (
                    <button
                      type="button"
                      disabled={isMutating}
                      onClick={() => onFeature(item.id)}
                      className="cursor-pointer rounded-full border border-rule bg-paper px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-ink-muted hover:border-ink hover:text-accent disabled:opacity-50"
                    >
                      Feature
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => onEdit(item)}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-rule bg-paper px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-ink hover:border-ink"
                  >
                    <Pencil className="h-3 w-3" />
                    Edit
                  </button>

                  <button
                    type="button"
                    disabled={isMutating}
                    onClick={() => onToggleStatus(item)}
                    className="cursor-pointer rounded-full border border-rule bg-paper px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-ink-muted hover:border-ink hover:text-ink disabled:opacity-50"
                  >
                    {item.status === "PUBLISHED" ? "Unpublish" : "Publish"}
                  </button>

                  <button
                    type="button"
                    disabled={isMutating}
                    onClick={() => onDelete(item.id)}
                    className="cursor-pointer rounded-full p-1.5 text-ink-muted transition-colors hover:bg-red-50 hover:text-red-700 disabled:opacity-50"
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
  );
}
