"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DropzoneUploader } from "@/components/DropZoneUploader";
import {
  clearSavedBookDraft,
  getBookDraftSnapshot,
  getServerBookDraftSnapshot,
  hasMeaningfulBookDraft,
  subscribeBookDraft,
  writeBookDraft,
  type BookDraft,
} from "@/lib/book-draft-store";
import type { MediaAsset } from "@/types/media";
import {
  useCreateBookMutation,
  useUpdateBookMutation,
  type BookPublishStatus,
  type BookRecord,
} from "@/hooks/use-books";

interface BookDrawerFormProps {
  open: boolean;
  editingBook: BookRecord | null;
  onClose: () => void;
}

const INPUT =
  "h-10 w-full rounded-2xl border border-rule bg-paper px-4 text-xs text-ink focus:border-ink focus:outline-none";

function toDateInputValue(iso: string | null) {
  return iso ? iso.slice(0, 10) : "";
}

function toMediaAsset(
  url: string | null,
  key: string | null,
): MediaAsset | null {
  if (!url) return null;
  return {
    provider: url.includes("res.cloudinary.com") ? "cloudinary" : "r2",
    key: key ?? url,
    url,
  };
}

function bookToDraft(book: BookRecord): BookDraft {
  return {
    title: book.title,
    subtitle: book.subtitle ?? "",
    slug: book.slug,
    synopsis: book.synopsis,
    publisher: book.publisher ?? "",
    imprint: book.imprint ?? "",
    edition: book.edition ?? "",
    isbn10: book.isbn10 ?? "",
    isbn13: book.isbn13 ?? "",
    pageCount: book.pageCount ? String(book.pageCount) : "",
    publishedDate: toDateInputValue(book.publishedDate),
    buyOrRefUrl: book.buyOrRefUrl ?? "",
    citationApa: book.citationApa ?? "",
    citationChicago: book.citationChicago ?? "",
    sourceRef: book.sourceRef ?? "",
    verifierNote: book.verifierNote ?? "",
    status: book.status,
    coverId: book.cover?.id ?? book.coverId ?? null,
    coverImageUrl: book.cover?.url ?? null,
    coverImageKey: book.cover?.id ?? book.coverId ?? null,
    coverAltText: book.cover?.altText ?? book.title,
  };
}

export function BookDrawerForm({
  open,
  editingBook,
  onClose,
}: BookDrawerFormProps) {
  const savedDraft = useSyncExternalStore(
    subscribeBookDraft,
    getBookDraftSnapshot,
    getServerBookDraftSnapshot,
  );
  const createBook = useCreateBookMutation();
  const updateBook = useUpdateBookMutation();

  const [state, setState] = useState<BookDraft>(() =>
    editingBook ? bookToDraft(editingBook) : savedDraft,
  );
  const [error, setError] = useState<string | null>(null);
  const [previousDrawer, setPreviousDrawer] = useState({ editingBook, open });

  if (
    previousDrawer.editingBook !== editingBook ||
    previousDrawer.open !== open
  ) {
    setPreviousDrawer({ editingBook, open });
    setState(editingBook ? bookToDraft(editingBook) : getBookDraftSnapshot());
    setError(null);
  }

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  const isSaving = createBook.isPending || updateBook.isPending;

  const stateRef = useRef<BookDraft>(state);
  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  function patchState(updater: (prev: BookDraft) => BookDraft) {
    const next = updater(stateRef.current);
    stateRef.current = next;
    setState(next);
    if (!editingBook) {
      writeBookDraft(next);
    }
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    const title = state.title.trim();
    const synopsis = state.synopsis.trim();
    if (!title || !synopsis) {
      setError("Title and synopsis are required.");
      return;
    }

    const payload = {
      title,
      subtitle: state.subtitle.trim() || null,
      slug: state.slug.trim() || undefined,
      synopsis,
      publisher: state.publisher.trim() || null,
      imprint: state.imprint.trim() || null,
      edition: state.edition.trim() || null,
      isbn10: state.isbn10.trim() || null,
      isbn13: state.isbn13.trim() || null,
      pageCount: state.pageCount ? Number(state.pageCount) : null,
      publishedDate: state.publishedDate || null,
      buyOrRefUrl: state.buyOrRefUrl.trim() || null,
      status: state.status,
      coverId: state.coverImageUrl ? state.coverId : null,
      coverUrl: state.coverImageUrl,
      coverAltText: state.coverImageUrl ? (state.coverAltText ?? title) : null,
    };

    if (editingBook) {
      updateBook.mutate(
        { id: editingBook.id, ...payload },
        { onSuccess: onClose, onError: (err) => setError(err.message) },
      );
    } else {
      createBook.mutate(payload, {
        onSuccess: () => {
          clearSavedBookDraft();
          onClose();
        },
        onError: (err) => setError(err.message),
      });
    }
  }

  return (
    <div
      className={`fixed inset-0 z-50 flex justify-end transition-opacity duration-500 ease-in-out ${
        open
          ? "pointer-events-auto opacity-100"
          : "pointer-events-none opacity-0"
      }`}
      role="dialog"
      aria-modal={open}
      aria-hidden={!open}
      aria-labelledby="book-drawer-title"
    >
      <div
        onClick={onClose}
        className="absolute inset-0 bg-black/40 backdrop-blur-[2px]"
      />
      <div
        className={`relative flex h-full w-full max-w-lg flex-col rounded-l-3xl border-l border-rule bg-paper shadow-2xl transition-transform duration-500 ease-in-out ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between border-b border-rule/80 bg-paper-subtle/40 px-6 py-4">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-muted">
              Catalog Desk
            </p>
            <h3 id="book-drawer-title" className="font-serif text-xl text-ink">
              {editingBook ? "Edit Volume" : "Add Book"}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="cursor-pointer rounded-full p-2 text-ink-muted hover:bg-paper-subtle hover:text-ink"
            aria-label="Close drawer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex flex-1 flex-col justify-between overflow-y-auto px-6 py-6"
        >
          <div className="space-y-4">
            {error && (
              <p className="rounded-2xl border border-red-300 bg-red-50 px-4 py-2.5 text-xs text-red-800">
                {error}
              </p>
            )}

            <div className="rounded-2xl border border-rule/80 bg-paper-subtle/30 p-3">
              <DropzoneUploader
                initialAsset={toMediaAsset(state.coverImageUrl, state.coverId)}
                onUploaded={(asset) =>
                  patchState((p) => ({
                    ...p,
                    coverId: null,
                    coverImageUrl: asset.url,
                    coverImageKey: asset.key,
                    coverAltText: p.coverAltText ?? p.title.trim(),
                  }))
                }
                onClear={() =>
                  patchState((p) => ({
                    ...p,
                    coverId: null,
                    coverImageUrl: null,
                    coverImageKey: null,
                    coverAltText: null,
                  }))
                }
              />
            </div>

            <input
              required
              value={state.title}
              onChange={(e) =>
                patchState((p) => ({ ...p, title: e.target.value }))
              }
              placeholder="Title *"
              className={`${INPUT} font-serif text-base`}
            />
            <input
              value={state.subtitle}
              onChange={(e) =>
                patchState((p) => ({ ...p, subtitle: e.target.value }))
              }
              placeholder="Subtitle"
              className={INPUT}
            />

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <input
                value={state.publisher}
                onChange={(e) =>
                  patchState((p) => ({ ...p, publisher: e.target.value }))
                }
                placeholder="Publisher"
                className={INPUT}
              />
              <input
                value={state.imprint}
                onChange={(e) =>
                  patchState((p) => ({ ...p, imprint: e.target.value }))
                }
                placeholder="Imprint"
                className={INPUT}
              />
              <input
                value={state.edition}
                onChange={(e) =>
                  patchState((p) => ({ ...p, edition: e.target.value }))
                }
                placeholder="Edition"
                className={INPUT}
              />
              <input
                type="date"
                value={state.publishedDate}
                onChange={(e) =>
                  patchState((p) => ({ ...p, publishedDate: e.target.value }))
                }
                className={`${INPUT} font-mono`}
              />
              <input
                value={state.isbn13}
                onChange={(e) =>
                  patchState((p) => ({ ...p, isbn13: e.target.value }))
                }
                placeholder="ISBN-13"
                className={`${INPUT} font-mono`}
              />
              <input
                value={state.isbn10}
                onChange={(e) =>
                  patchState((p) => ({ ...p, isbn10: e.target.value }))
                }
                placeholder="ISBN-10"
                className={`${INPUT} font-mono`}
              />
              <input
                type="number"
                min={1}
                value={state.pageCount}
                onChange={(e) =>
                  patchState((p) => ({ ...p, pageCount: e.target.value }))
                }
                placeholder="Page Count"
                className={`${INPUT} font-mono`}
              />
              <select
                value={state.status}
                onChange={(e) =>
                  patchState((p) => ({
                    ...p,
                    status: e.target.value as BookPublishStatus,
                  }))
                }
                className={`${INPUT} font-mono uppercase`}
              >
                <option value="DRAFT">Draft</option>
                <option value="FACT_CHECKED">Fact Checked</option>
                <option value="PUBLISHED">Published</option>
                <option value="ARCHIVED">Archived</option>
              </select>
            </div>

            <input
              value={state.slug}
              onChange={(e) =>
                patchState((p) => ({ ...p, slug: e.target.value }))
              }
              placeholder="Slug (optional)"
              className={`${INPUT} font-mono`}
            />
            <input
              value={state.buyOrRefUrl}
              onChange={(e) =>
                patchState((p) => ({ ...p, buyOrRefUrl: e.target.value }))
              }
              placeholder="Edition / Purchase URL"
              className={`${INPUT} font-mono`}
            />
            <textarea
              required
              rows={5}
              value={state.synopsis}
              onChange={(e) =>
                patchState((p) => ({ ...p, synopsis: e.target.value }))
              }
              placeholder="Synopsis *"
              className="w-full rounded-2xl border border-rule bg-paper px-4 py-3 text-xs leading-relaxed text-ink focus:border-ink focus:outline-none"
            />
          </div>

          <div className="mt-6 flex items-center justify-between gap-3 border-t border-rule/80 pt-4">
            {!editingBook && hasMeaningfulBookDraft(state) ? (
              <button
                type="button"
                onClick={() => {
                  clearSavedBookDraft();
                  setState(getBookDraftSnapshot());
                }}
                className="cursor-pointer font-mono text-[10px] uppercase tracking-[0.16em] text-ink-muted hover:text-red-700"
              >
                Clear Draft
              </button>
            ) : (
              <span />
            )}
            <div className="flex items-center gap-2.5">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={onClose}
                className="h-9 cursor-pointer rounded-full border-rule px-5 font-mono text-[10px] uppercase tracking-[0.16em]"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                disabled={isSaving}
                className="h-9 cursor-pointer rounded-full bg-ink px-6 font-mono text-[10px] uppercase tracking-[0.16em] text-paper hover:bg-accent disabled:opacity-60"
              >
                {isSaving ? "Saving..." : "Save Volume"}
              </Button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
