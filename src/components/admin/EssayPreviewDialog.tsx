"use client";

import { Archive, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  useDeleteWordMutation,
  useUpdateWordMutation,
  useWordQuery,
} from "@/hooks/use-words";
import Image from "next/image";

interface EssayPreviewDialogProps {
  essayId: string | null;
  onClose: () => void;
  onEdit: (id: string) => void;
  canPublishOrDelete: boolean;
}

export default function EssayPreviewDialog({
  essayId,
  onClose,
  onEdit,
  canPublishOrDelete,
}: EssayPreviewDialogProps) {
  const {
    data: record,
    isLoading,
    error,
  } = useWordQuery(essayId ?? "", "admin", {
    enabled: Boolean(essayId),
  });
  const updateWord = useUpdateWordMutation();
  const deleteWord = useDeleteWordMutation();

  const isPublished = record?.status === "PUBLISHED";
  const isArchived = record?.status === "ARCHIVED";
  const isMutating = updateWord.isPending || deleteWord.isPending;
  const coverAlt =
    record?.cover?.altText ?? record?.cover?.alt ?? record?.title;

  return (
    <Dialog open={Boolean(essayId)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="flex max-h-[88vh] w-[92vw] max-w-4xl flex-col overflow-hidden rounded-3xl! border border-rule bg-paper p-0 pb-3 text-ink shadow-2xl shadow-black/15 sm:max-w-4xl">
        <DialogHeader className="shrink-0 border-b border-rule/80 bg-paper-subtle/50 px-6 py-5 text-left sm:px-8">
          <div className="flex flex-wrap items-center gap-2">
            {record && (
              <span className="rounded-full border border-accent/25 bg-accent/10 px-3 py-0.5 font-mono text-[10px] uppercase tracking-[0.16em] text-accent">
                {record.status.replace("_", " ")}
              </span>
            )}
            <DialogDescription className="flex flex-wrap items-center gap-2.5 font-mono text-[10px] uppercase tracking-[0.14em] text-ink-muted">
              {record && (
                <>
                  <span>{record.authorName}</span>
                  <span aria-hidden="true">·</span>
                  <span>{record.readingTimeMin} min read</span>
                </>
              )}
            </DialogDescription>
          </div>
          <DialogTitle className="mt-2 font-serif text-2xl font-normal tracking-tight text-ink sm:text-3xl">
            {record?.title ?? "Loading preview…"}
          </DialogTitle>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto px-6 py-6 sm:px-8">
          {isLoading ? (
            <div className="space-y-4">
              <div className="h-44 animate-pulse rounded-2xl bg-paper-subtle" />
              <div className="h-4 w-2/3 animate-pulse rounded-full bg-paper-subtle" />
              <div className="h-28 animate-pulse rounded-2xl bg-paper-subtle/70" />
            </div>
          ) : error ? (
            <p className="rounded-2xl border border-red-300/80 bg-red-50 px-4 py-3 text-xs text-red-800">
              {error.message}
            </p>
          ) : record ? (
            <article className="space-y-6">
              {record.cover?.url && (
                <div className="aspect-video w-full overflow-hidden rounded-2xl border border-rule bg-paper-subtle">
                  <Image
                    src={record.cover.url}
                    alt={coverAlt ?? record.title}
                    width={800}
                    height={450}
                    className="h-full w-full object-cover"
                  />
                </div>
              )}
              {record.excerpt && (
                <p className="rounded-2xl border-l-2 border-accent bg-paper-subtle/50 px-5 py-3.5 font-serif text-base italic text-ink-muted">
                  {record.excerpt}
                </p>
              )}
              <div
                className="prose prose-neutral max-w-none font-serif text-ink"
                dangerouslySetInnerHTML={{
                  __html: record.bodyMarkdown ?? "<p></p>",
                }}
              />
            </article>
          ) : null}
        </div>

        <DialogFooter className="shrink-0 border-t border-rule/80 bg-paper/95 px-6 py-3.5 sm:justify-between sm:px-8">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onClose}
            className="h-9 cursor-pointer rounded-full! border-rule/90 px-5 font-mono text-[10px] uppercase tracking-[0.16em]"
          >
            Close
          </Button>
          <div className="flex flex-wrap items-center gap-2">
            {record && !isPublished && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  const id = record.id;
                  onClose();
                  onEdit(id);
                }}
                className="h-9 cursor-pointer rounded-full! border-rule/90 px-5 font-mono text-[10px] uppercase tracking-[0.16em]"
              >
                Edit Draft
              </Button>
            )}

            {canPublishOrDelete && record && !isPublished && (
              <Button
                type="button"
                size="sm"
                disabled={isMutating}
                onClick={() =>
                  updateWord.mutate(
                    { id: record.id, status: "PUBLISHED" },
                    { onSuccess: onClose },
                  )
                }
                className="h-9 cursor-pointer rounded-full! bg-accent px-5 font-mono text-[10px] uppercase tracking-[0.16em] text-paper hover:bg-accent-hover disabled:opacity-60"
              >
                {updateWord.isPending ? "Publishing..." : "Publish Now"}
              </Button>
            )}

            {canPublishOrDelete && record && isPublished && !isArchived && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={isMutating}
                onClick={() =>
                  updateWord.mutate(
                    { id: record.id, status: "ARCHIVED" },
                    { onSuccess: onClose },
                  )
                }
                className="h-9 cursor-pointer rounded-full! border-rule/90 px-5 font-mono text-[10px] uppercase tracking-[0.16em] text-ink hover:bg-paper-subtle disabled:opacity-60"
              >
                <Archive className="mr-1.5 h-3.5 w-3.5" />
                {updateWord.isPending ? "Archiving..." : "Archive"}
              </Button>
            )}

            {canPublishOrDelete && record && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={isMutating}
                onClick={() =>
                  deleteWord.mutate(record.id, { onSuccess: onClose })
                }
                className="h-9 cursor-pointer rounded-full! border-red-300/80 px-5 font-mono text-[10px] uppercase tracking-[0.16em] text-red-700 hover:bg-red-50 disabled:opacity-60"
              >
                <Trash2 className="mr-1.5 h-3.5 w-3.5" />
                {deleteWord.isPending ? "Deleting..." : "Delete"}
              </Button>
            )}
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
