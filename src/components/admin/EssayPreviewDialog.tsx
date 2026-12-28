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

  return (
    <Dialog open={Boolean(essayId)} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="flex max-h-[88vh] w-[92vw] max-w-4xl flex-col overflow-hidden rounded-2xl border-rule bg-paper p-0 pb-3 text-ink shadow-2xl sm:max-w-4xl">
        <DialogHeader className="shrink-0 border-b border-rule/80 bg-paper-subtle/30 px-6 py-4 text-left">
          <DialogTitle className="font-serif text-2xl font-normal text-ink">
            {record?.title ?? "Loading preview…"}
          </DialogTitle>
          <DialogDescription className="flex flex-wrap items-center gap-3 font-mono text-[10px] uppercase tracking-[0.14em] text-ink-muted">
            {record && (
              <>
                <span>{record.status.replace("_", " ")}</span>
                <span>·</span>
                <span>{record.authorName}</span>
                <span>·</span>
                <span>{record.readingTimeMin} min read</span>
              </>
            )}
          </DialogDescription>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto px-6 py-6">
          {isLoading ? (
            <p className="font-mono text-xs text-ink-muted">Fetching draft…</p>
          ) : error ? (
            <p className="rounded-lg border border-red-300/80 bg-red-50 px-3.5 py-2 text-xs text-red-800">
              {error.message}
            </p>
          ) : record ? (
            <article className="space-y-5">
              {record.excerpt && (
                <p className="border-l-2 border-accent pl-4 font-serif text-base italic text-ink-muted">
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

        <DialogFooter className="shrink-0 border-t border-rule/80 bg-paper/95 px-6 py-3 sm:justify-between">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onClose}
            className="h-8 cursor-pointer rounded-lg border-rule/90 px-4 font-mono text-[10px] uppercase tracking-[0.16em]"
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
                className="h-8 cursor-pointer rounded-lg border-rule/90 px-4 font-mono text-[10px] uppercase tracking-[0.16em]"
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
                className="h-8 cursor-pointer rounded-lg bg-accent px-5 font-mono text-[10px] uppercase tracking-[0.16em] text-paper hover:bg-accent-hover disabled:opacity-60"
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
                className="h-8 cursor-pointer rounded-lg border-rule/90 px-4 font-mono text-[10px] uppercase tracking-[0.16em] text-ink hover:bg-paper-subtle disabled:opacity-60"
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
                className="h-8 cursor-pointer rounded-lg border-red-300/80 px-4 font-mono text-[10px] uppercase tracking-[0.16em] text-red-700 hover:bg-red-50 disabled:opacity-60"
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
